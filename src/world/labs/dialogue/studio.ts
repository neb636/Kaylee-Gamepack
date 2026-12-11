// The dialogue lab's tools inside DimSum (.dimsum/extensions/lab/), for you: Edit a line in place (`lab.saveLine`, into
// its lines.ts), save a character's levers (`lab.saveCast`, into cast.json), Plan what Record would record and roughly
// what it costs (`lab.plan`, the free voice.plan task), then Record it (`lab.run`: the extension asks for a missing key,
// DimSum asks you to confirm, and the run shows in the drawer under the lab with Cancel). After a recording each new
// take plays beside the one it replaced (speech.ts keepBefore / sayBefore). Lines that changed since the table read
// (since this branch left main, like `table-read.mjs --changed`) are marked: heard lines are locked, changed ones go in
// the next table read. While the lab's agent is working, an Edit or a lever Save waits for its turn to end ("Saves when
// the agent finishes", M4); when a turn ends, the lines, casts and clips it changed load again. Opened plainly (Pages,
// the iPad) none of this shows and the lab is as it was.
import { useEffect, useRef, useState } from 'react'
import { forgetClips, keepBefore, type Line } from '../../../sdk/speech'
import { findLine, lineProblem } from '../bake/lines'
import { askAgent, callLabOrThrow, offers, useLabEvent, useLabHost } from '../bridge/host'
import {
  COMPOSER,
  LAB_EVENTS,
  LAB_METHODS,
  LINE_PLACES,
  QUEUED_NOTE,
  isQueued,
  type CastPatch,
  type CastPlace,
  type LabTurn,
  type LinePlace,
  type PlanResult,
  type Queued,
  type RunResult,
  type SaveCastResult,
  type SaveLineResult,
  type VoicePlan,
} from '../bridge/protocol'
import { keyOf, type LineTools } from './parts'
import { straighten, type Script, type ScriptLine } from './script'

/** A recording (or another voice.record run) of one place, as the page last heard it. */
export interface RunView {
  id: string
  state: string
  label?: string
  /** 0-1. */
  progress?: number
  error?: string
  /** Lines it kept a take of, to play beside the new one. */
  kept?: number
}
export interface PlanView {
  busy: boolean
  plan?: VoicePlan
  error?: string
}
/** New since the table read, or new words (`was`: the ones heard). */
export type LineMark = { kind: 'new' | 'changed'; was?: string }

interface Run {
  id: string
  taskId: string
  state: string
  error?: string
  args?: Record<string, unknown>
  progress?: { value?: number; label?: string }
  changedFiles?: string[]
}
interface FileChanges {
  changed: string[]
  deleted: string[]
  unknown?: boolean
}

const kept: Record<string, RunView> = import.meta.env.DEV ? ((globalThis as { __kayleeLabRuns?: Record<string, RunView> }).__kayleeLabRuns ??= {}) : {}
const message = (error: unknown) => (error instanceof Error ? error.message : String(error))
/**
 * The words each line was last recorded with in this lab (place:key → text), so a second rewording (A → B → C) keeps
 * B's take as C's Before, not A's (the table read's), whose clip the first recording pruned. Kept for the browser
 * session, so a hot update or a reload of the frame keeps it.
 */
const TAKEN = 'kaylee.lab.taken'
const taken = (): Record<string, string> => {
  try {
    return JSON.parse(sessionStorage.getItem(TAKEN) ?? '{}') as Record<string, string>
  } catch {
    return {}
  }
}
const remember = (words: Record<string, string>) => {
  try {
    sessionStorage.setItem(TAKEN, JSON.stringify({ ...taken(), ...words }))
  } catch {
    // no storage: the Before falls back to the table read's words
  }
}
/** The recording each place is making: the words it takes for each line, remembered once it succeeds. */
const recording: Record<string, Record<string, string>> = {}
const isLinePlace = (place: string): place is LinePlace => (LINE_PLACES as readonly string[]).includes(place)
/** Which place a lines.ts or a cast.json belongs to: `world`, a country, or `sdk` (Sparkle's, every place). */
function placeOfFile(path: string): string | undefined {
  if (path === 'src/world/lines.ts') return 'world'
  if (path === 'src/sdk/cast.json') return 'sdk'
  return path.match(/^src\/world\/places\/([^/]+)\/(?:lines\.ts|cast\.json)$/)?.[1]
}

/**
 * The tools, and what they know. `refresh(place)` loads a place's script again from the files as they are now;
 * `loaded()` lists the places loaded.
 */
export function useStudio(refresh: (place: string) => void, loaded: () => string[]) {
  const framed = useLabHost().status === 'framed'
  const canEdit = framed && offers(LAB_METHODS.saveLine)
  const canCast = framed && offers(LAB_METHODS.saveCast)
  const canRecord = framed && offers(LAB_METHODS.plan) && offers(LAB_METHODS.run)
  const canAsk = framed && offers(COMPOSER.setDraft)
  const [bases, setBases] = useState<Record<string, string | null>>({})
  const [plans, setPlans] = useState<Record<string, PlanView>>({})
  // Recordings outlive a hot update (a recording rewrites voice-map.json, which Vite hot-updates, remounting the lab).
  const [runs, setRuns] = useState<Record<string, RunView>>(() => ({ ...kept }))
  useEffect(() => void Object.assign(kept, runs), [runs])
  const [, setVersion] = useState(0)
  const bump = () => setVersion((v) => v + 1)
  const asked = useRef(new Set<string>())
  // Each place's words changed this many times (lines.ts or cast.json): a plan asked before a change is stale.
  const revs = useRef(new Map<string, number>())

  /** A lines.ts where the branch left main, fetched once per place. */
  const wantBase = (place: string) => {
    if (!framed || !offers(LAB_METHODS.baseLines) || !isLinePlace(place) || asked.current.has(place)) return
    asked.current.add(place)
    void callLabOrThrow<{ text: string | null }>(LAB_METHODS.baseLines, { place }).then(
      ({ text }) => setBases((b) => ({ ...b, [place]: text })),
      () => asked.current.delete(place),
    )
  }

  /** Whether the line is new or reworded since the table read (undefined: as heard, or not known yet). */
  const mark = (script: Script, line: ScriptLine): LineMark | undefined => {
    const base = bases[script.place]
    if (base === undefined) return undefined
    if (base === null) return { kind: 'new' }
    const found = findLine(base, keyOf(line))
    if (found.ok) return found.text === line.text ? undefined : { kind: 'changed', was: found.text }
    // A line moved to a new key with the same words was heard all the same; onDevice and built lines aren't compared.
    return found.reason === 'no-key' && !base.includes(line.text) ? { kind: 'new' } : undefined
  }

  /** Whether the lab can write this line itself (one string literal), or why it goes to the agent. */
  const editable = (script: Script, line: ScriptLine): { ok: true; sparkle: boolean } | { ok: false; message: string } => {
    const found = findLine(script.source, keyOf(line))
    return found.ok ? { ok: true, sparkle: found.speaker === undefined || found.speaker === 'sparkle' } : { ok: false, message: found.message }
  }

  /** Saves new words into lines.ts; resolves an error to show, or undefined once saved. */
  const saveLine = async (script: Script, line: ScriptLine, words: string): Promise<string | undefined> => {
    const to = straighten(words.trim())
    const can = editable(script, line)
    if (!can.ok) return `${can.message}: Ask agent`
    const problem = lineProblem(to, can.sparkle)
    if (problem) return problem.message
    if (!isLinePlace(script.place)) return `${script.place} has no lines.ts`
    try {
      const r = await callLabOrThrow<SaveLineResult | Queued>(LAB_METHODS.saveLine, { place: script.place, key: keyOf(line), from: line.text, to })
      // It goes in when the agent's turn ends; files.changed loads the script again then.
      if (isQueued(r)) return QUEUED_NOTE
      if (!r.saved) return r.found !== undefined ? `It says “${r.found}” in the file now: reload and try again` : r.message
      setPlans((p) => ({ ...p, [script.place]: { busy: false } }))
      refresh(script.place)
      return undefined
    } catch (error) {
      return message(error)
    }
  }

  /** Saves a character's levers into cast.json; resolves an error, or undefined once saved. */
  const saveCast = async (place: CastPlace, speaker: string, patch: CastPatch, from: CastPatch): Promise<string | undefined> => {
    try {
      const r = await callLabOrThrow<SaveCastResult | Queued>(LAB_METHODS.saveCast, { place, speaker, patch, from })
      if (isQueued(r)) return QUEUED_NOTE
      if (!r.saved) return r.message
      const touched = place === 'sdk' ? loaded() : [place]
      setPlans((p) => Object.fromEntries(Object.entries(p).filter(([k]) => !touched.includes(k))))
      for (const p of touched) refresh(p)
      return undefined
    } catch (error) {
      return message(error)
    }
  }

  /** What Record would record in `place`. */
  const plan = async (place: string) => {
    setPlans((p) => ({ ...p, [place]: { busy: true } }))
    const rev = revs.current.get(place) ?? 0
    try {
      const r = await callLabOrThrow<PlanResult>(LAB_METHODS.plan, { place })
      // The words changed while it counted: Plan again.
      if ((revs.current.get(place) ?? 0) !== rev) return setPlans((p) => ({ ...p, [place]: { busy: false } }))
      setPlans((p) => ({ ...p, [place]: 'plan' in r ? { busy: false, plan: r.plan } : { busy: false, error: r.error } }))
    } catch (error) {
      setPlans((p) => ({ ...p, [place]: { busy: false, error: message(error) } }))
    }
  }

  /**
   * Records the planned lines of `place`. First it keeps each one's take now (a reworded line: its old words' take),
   * to play beside the new one; then the extension checks the keys and DimSum asks you to confirm.
   */
  const record = async (place: string, scripts: Script[]) => {
    const planned = plans[place]?.plan
    if (!planned?.count) return
    const last = taken()
    const words: Record<string, string> = {}
    const pairs: { line: Line; from?: Line }[] = planned.lines.map((l) => {
      const line = { text: l.text, voice: l.voice }
      if (l.why !== 'new') return { line }
      for (const s of scripts)
        for (const sl of s.lines) {
          if (sl.text !== l.text || sl.speaker !== l.voice) continue
          const k = `${s.place}:${keyOf(sl)}`
          words[k] = sl.text
          // Its last take in this lab, else the words the table read heard.
          const was = last[k] ?? mark(s, sl)?.was
          if (was && was !== sl.text) return { line, from: { text: was, voice: l.voice } }
        }
      return { line }
    })
    recording[place] = words
    const kept = await keepBefore(pairs).catch(() => 0)
    setRuns((r) => ({ ...r, [place]: { id: '', state: 'asking', kept } }))
    try {
      const r = await callLabOrThrow<RunResult>(LAB_METHODS.run, { taskId: 'voice.record', args: { place } })
      if ('runId' in r) setRuns((x) => ({ ...x, [place]: { ...x[place], id: r.runId, state: x[place]?.id === r.runId ? x[place].state : r.state, kept } }))
      else if ('refused' in r) setRuns((x) => ({ ...x, [place]: { id: '', state: 'failed', error: `Not recorded: set ${r.missing.join(' and ')} in DimSum's Settings ▸ Secrets` } }))
      else setRuns((x) => ({ ...x, [place]: { id: '', state: 'failed', error: r.error } }))
    } catch (error) {
      setRuns((x) => ({ ...x, [place]: { id: '', state: 'failed', error: message(error) } }))
    }
  }

  // Recordings: ours, one an agent started, or one still going after the page reloaded (DimSum sends the runs going).
  const heard = (run: Run) => {
    if (run.taskId !== 'voice.record' || typeof run.args?.place !== 'string') return
    const place = run.args.place
    setRuns((r) => ({
      ...r,
      [place]: { ...r[place], id: run.id, state: run.state, label: run.progress?.label, progress: run.progress?.value, error: run.error },
    }))
    if (run.state === 'succeeded') {
      // The plan is spent; the new takes are in (voice-map.json hot-updates speech.ts).
      setPlans((p) => ({ ...p, [place]: { busy: false } }))
      if (recording[place]) remember(recording[place])
      delete recording[place]
      forgetClips((run.changedFiles ?? []).filter((f) => f.endsWith('.mp3')))
      bump()
    }
  }
  useLabEvent<Run>(LAB_EVENTS.taskStarted, heard)
  useLabEvent<Run>(LAB_EVENTS.taskProgress, heard)
  useLabEvent<Run>(LAB_EVENTS.taskFinished, heard)
  const filesChanged = ({ changed, deleted, unknown }: FileChanges) => {
    const all = [...changed, ...deleted]
    const clips = changed.filter((f) => f.endsWith('.mp3'))
    if (clips.length) forgetClips(clips)
    const places = new Set(all.map(placeOfFile).filter((p): p is string => !!p))
    if (unknown || places.has('sdk')) for (const p of loaded()) places.add(p)
    places.delete('sdk')
    for (const p of places) if (loaded().includes(p)) refresh(p)
    // A plan counted the words and voices as they were: a changed lines.ts or cast.json (a save that waited for the
    // agent's turn, or the agent's own edit) makes it stale, and Record records from the files, so Plan again.
    // A plan still counting is dropped when it answers.
    for (const p of places) revs.current.set(p, (revs.current.get(p) ?? 0) + 1)
    if (places.size) setPlans((x) => Object.fromEntries(Object.entries(x).filter(([k]) => !places.has(k) || x[k].busy)))
    if (clips.length || all.some((f) => f.endsWith('voice-map.json'))) bump()
  }
  useLabEvent<FileChanges>(LAB_EVENTS.files, filesChanged)
  // The agent's turn ended (or its Undo ran: that's files.changed): what it changed loads again, the same way. A turn
  // can change what files.changed didn't report to this page (a reload in between, or a file it doesn't watch).
  useLabEvent<LabTurn>(LAB_EVENTS.turnFinished, (turn) => {
    const files = turn.changedFiles ?? []
    if (!files.length) return
    filesChanged({ changed: files.filter((f) => f.kind !== 'deleted').map((f) => f.path), deleted: files.filter((f) => f.kind === 'deleted').map((f) => f.path) })
  })

  // A new page (after a reload) learns its bases again.
  useEffect(() => {
    if (!framed) asked.current.clear()
  }, [framed])

  return {
    framed,
    canEdit,
    canCast,
    canRecord,
    canAsk,
    wantBase,
    mark,
    editable,
    saveLine,
    saveCast,
    plan,
    record,
    plans,
    runs,
    ask: askAgent,
  }
}
export type Studio = ReturnType<typeof useStudio>

/** A line row's tools inside DimSum: its mark, and Edit (or Ask agent, with `askText`, when the lab can't write it). */
export function toolsFor(studio: Studio, script: Script, line: ScriptLine, askText: () => string, toast: (message: string) => void): LineTools | undefined {
  if (!studio.canEdit) return undefined
  const can = studio.editable(script, line)
  const ask = () =>
    void studio.ask(`${askText()}\nThen record it: Plan and Record in the dialogue lab, or the voice.record task.`).then(
      () => toast('In the agent’s prompt: add to it, then Send'),
      (error: unknown) => toast(`Couldn’t reach the agent: ${message(error)}`),
    )
  return {
    mark: studio.mark(script, line),
    edit: can.ok ? { ok: true, save: (to) => studio.saveLine(script, line, to) } : { ok: false, why: can.message, ...(studio.canAsk ? { ask } : {}) },
  }
}
