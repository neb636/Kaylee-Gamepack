// The dialogue lab's shared pieces: the player (one line, or a run of lines read through like a table read), a line's
// row, a speaker's color and voice label, and the notes the copy buttons put on the clipboard for an agent.
import { useCallback, useEffect, useRef, useState } from 'react'
import { hasBefore, hasClip, lineMs, say, sayBefore, stopSpeaking, unlockSpeech, type Line } from '../../../sdk/speech'
import { useTimers } from '../../../sdk/timers'
import { PROVIDER_NAME, providerOf } from '../../../sdk/voice-request'
import { Icon, IconButton } from '../ui'
import { useLabSaved } from '../bridge/host'
import { LAB_METHODS, QUEUED_NOTE } from '../bridge/protocol'
import { humanize, LOOSE, straighten, WORLD, type ScriptLine, type Speaker } from './script'
import type { LineMark } from './studio'

// ---------------------------------------------------------------- who
const COLORS = ['#ff5fa2', '#7b61ff', '#18a0fb', '#14ae5c', '#f24822', '#ffa629', '#9747ff', '#0fa958', '#e2558f', '#5b8def', '#c2410c', '#0891b2']
/** A speaker's color, the same in every view (from their id). */
export function colorOf(id: string) {
  let h = 0
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return COLORS[h % COLORS.length]
}
export const nameOf = (s: Speaker | undefined, id: string) => s?.name ?? humanize(id)
/** "coral" for an OpenAI voice; "ElevenLabs" for one (its id means nothing to read). */
export const voiceLabel = (s?: Speaker) => (!s ? 'no voice' : providerOf(s.config) === 'elevenlabs' ? 'ElevenLabs' : s.voice)
/** "OpenAI coral" / "ElevenLabs HwyeF…" for notes. */
export const voiceNote = (s?: Speaker) => (s ? `${PROVIDER_NAME[providerOf(s.config)]} ${s.voice}` : 'no voice')

export function ProviderBadge({ speaker, small }: { speaker?: Speaker; small?: boolean }) {
  if (!speaker) return null
  const p = providerOf(speaker.config)
  return <span className={`dl-badge ${p}${small ? ' small' : ''}`}>{PROVIDER_NAME[p]}</span>
}

export function Avatar({ id, speaker, size = 28 }: { id: string; speaker?: Speaker; size?: number }) {
  const name = nameOf(speaker, id)
  return (
    <span className="dl-avatar" style={{ width: size, height: size, fontSize: size * 0.44, background: colorOf(id) }} aria-hidden>
      {name.charAt(0).toUpperCase()}
    </span>
  )
}

export const seconds = (ms: number) => (ms ? `${(ms / 1000).toFixed(1)}s` : '')

// ---------------------------------------------------------------- the player
export interface Take {
  key: string
  line: Line
  /** A longer breath before it: the scene moves on to its next part. */
  newPart?: boolean
}

/** Plays one line, or reads a list through (skipping unrecorded ones), scrolling each into view. */
export function usePlayer() {
  const [playing, setPlaying] = useState<string | null>(null)
  const [running, setRunning] = useState(false)
  const run = useRef(0)
  const timers = useTimers()
  const rows = useRef(new Map<string, HTMLElement>())

  const stop = useCallback(() => {
    run.current++
    stopSpeaking()
    setPlaying(null)
    setRunning(false)
  }, [])
  useEffect(() => stop, [stop])

  async function playOne(take: Take, before = false) {
    const key = before ? `${take.key}:before` : take.key
    if (playing === key) return stop()
    unlockSpeech()
    const mine = ++run.current
    setRunning(false)
    setPlaying(key)
    await (before ? sayBefore(take.line) : say(take.line))
    if (run.current === mine) setPlaying(null)
  }

  async function playAll(takes: Take[]) {
    if (running) return stop()
    unlockSpeech()
    const mine = ++run.current
    setRunning(true)
    let first = true
    for (const t of takes) {
      if (run.current !== mine) return
      if (!hasClip(t.line)) continue
      // A breath between lines; a longer one where the scene moves to its next part.
      if (!first) await timers.wait(t.newPart ? 700 : 300)
      if (run.current !== mine) return
      first = false
      setPlaying(t.key)
      rows.current.get(t.key)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
      await say(t.line)
    }
    if (run.current === mine) {
      setPlaying(null)
      setRunning(false)
    }
  }

  const rowRef = (key: string) => (el: HTMLElement | null) => void (el ? rows.current.set(key, el) : rows.current.delete(key))
  return { playing, running, playOne, playAll, stop, rowRef }
}
export type Player = ReturnType<typeof usePlayer>

export function PlayAll({ player, takes }: { player: Player; takes: Take[] }) {
  return (
    <button className="dl-play" onClick={() => void player.playAll(takes)} disabled={!takes.some((t) => hasClip(t.line))}>
      <Icon name={player.running ? 'pause' : 'play'} size={15} fill />
      {player.running ? 'Stop' : 'Play all'}
    </button>
  )
}

// ---------------------------------------------------------------- a line
/** Inside DimSum (studio.ts): whether the line changed since the table read, and Edit, or Ask agent when the lab can't
 *  write it itself (onDevice, a template, a line built in code). */
export interface LineTools {
  mark?: LineMark
  edit: { ok: true; save: (to: string) => Promise<string | undefined> } | { ok: false; why: string; ask?: () => void }
}

export function LineRow({
  take,
  line,
  who,
  player,
  onCopy,
  tools,
}: {
  take: Take
  line: ScriptLine
  /** The speaker column (the scene view); the character view leaves it out. */
  who?: { id: string; speaker?: Speaker; onOpen: () => void }
  player: Player
  onCopy: () => void
  tools?: LineTools
}) {
  const recorded = hasClip(line.line)
  const ms = lineMs(line.line)
  const on = player.playing === take.key
  const [draft, setDraft] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  // Waiting for the agent's turn to end (M4): the editor stays open with the new words until the extension says how
  // that save went (lab.saved). The line's text changing meanwhile may be the agent's own edit, so it doesn't count.
  const [queued, setQueued] = useState<string | null>(null)
  useLabSaved((note) => {
    if (queued === null || note.method !== LAB_METHODS.saveLine || note.params.key !== keyOf(line) || note.params.to !== queued) return
    setQueued(null)
    if (note.result.saved) {
      setDraft(null)
      setError('')
    } else setError(note.result.found !== undefined ? `It says “${note.result.found}” in the file now: reload and try again` : note.result.message)
  })
  const ab = hasBefore(line.line)
  const edit = tools?.edit
  // Closing the editor doesn't take back a save that waits: it still goes in when the turn ends.
  const close = () => {
    setDraft(null)
    setQueued(null)
  }
  const save = async () => {
    if (!edit?.ok || draft === null) return
    if (draft.trim() === line.text) return setDraft(null)
    setBusy(true)
    const problem = await edit.save(draft)
    setBusy(false)
    if (problem === QUEUED_NOTE) setQueued(straighten(draft.trim()))
    else if (problem) setError(problem)
    else {
      setDraft(null)
      setError('')
    }
  }
  return (
    <div className={`dl-row${who ? '' : ' no-who'}${tools ? ' tools' : ''}`} ref={player.rowRef(take.key)}>
      {who && (
        <button className="dl-who" style={{ color: colorOf(who.id) }} onClick={who.onOpen} title="Open this character">
          {nameOf(who.speaker, who.id)}
          <span className="dl-voice">{voiceLabel(who.speaker)}</span>
        </button>
      )}
      <div className="dl-body">
        {draft !== null ? (
          <form
            className="dl-edit"
            onSubmit={(e) => {
              e.preventDefault()
              void save()
            }}
          >
            <textarea
              aria-label="The line's new words"
              value={draft}
              rows={Math.min(4, Math.ceil(draft.length / 70) + 1)}
              autoFocus
              // The words that wait are the ones that go in: no changing them meanwhile (Cancel lets them go).
              disabled={busy || queued !== null}
              onChange={(e) => {
                setDraft(e.target.value)
                setError('')
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  void save()
                } else if (e.key === 'Escape') close()
              }}
            />
            <div className="dl-edit-row">
              <button type="submit" className="cl-btn primary" disabled={busy || queued !== null || !draft.trim()}>
                {busy ? 'Saving…' : queued !== null ? 'Waiting…' : 'Save'}
              </button>
              <button type="button" className="cl-btn" disabled={busy} onClick={close}>
                Cancel
              </button>
              <span className={`cl-sub${error ? ' dl-flag' : ''}`} role={error ? 'alert' : undefined}>
                {error || (queued !== null ? `${QUEUED_NOTE}.` : `Into ${keyOf(line)}. Then Plan and Record to hear it.`)}
              </span>
            </div>
          </form>
        ) : (
          <button className={`dl-line${on ? ' on' : ''}${recorded ? '' : ' mute'}`} onClick={() => void player.playOne(take)} disabled={!recorded}>
            <span className="dl-text">
              {line.text}
              {line.note && <span className="dl-when">{line.note}</span>}
              {tools?.mark && (
                <span className="dl-flag changed" title={tools.mark.was ? `The table read heard: “${tools.mark.was}”` : 'Not in the last table read'}>
                  {tools.mark.kind === 'new' ? 'new' : 'changed'} since table read
                </span>
              )}
            </span>
            <span className="dl-meta">
              {recorded ? (
                <>
                  <Icon name={on ? 'volume' : 'play'} size={13} fill={!on} />
                  <span className={ms > 3000 ? 'dl-long' : ''}>{seconds(ms)}</span>
                </>
              ) : (
                <span className="dl-flag">not recorded</span>
              )}
            </span>
          </button>
        )}
        {ab && draft === null && (
          <div className="dl-ab" role="group" aria-label="Before and after">
            <span className="cl-sub">Re-recorded:</span>
            <button className={`dl-chip${player.playing === `${take.key}:before` ? ' on' : ''}`} onClick={() => void player.playOne(take, true)}>
              <Icon name="play" size={11} fill /> Before
            </button>
            <button className={`dl-chip${on ? ' on' : ''}`} onClick={() => void player.playOne(take)} disabled={!recorded}>
              <Icon name="play" size={11} fill /> After
            </button>
          </div>
        )}
      </div>
      {draft === null && (
        <span className="dl-copy-line">
          {edit?.ok && (
            <IconButton
              icon="pen"
              label={`Edit this line: ${line.text}`}
              tip="Edit the words"
              small
              onClick={() => {
                setDraft(line.text)
                setError('')
              }}
            />
          )}
          {edit && !edit.ok && edit.ask && <IconButton icon="sparkles" label={`Ask the agent to change this line: ${line.text}`} tip={`Ask agent (${edit.why})`} small onClick={edit.ask} />}
          <IconButton icon="copy" label={`Copy this line for an agent: ${line.text}`} tip="Copy for an agent" small onClick={onCopy} />
        </span>
      )}
    </div>
  )
}

// ---------------------------------------------------------------- notes for an agent
/** Where a country's lines live in the repo. */
export const linesFile = (place: string) => (place === WORLD ? 'src/world/lines.ts' : `src/world/places/${place}/lines.ts`)
/** Where a speaker's cast.json entry lives. */
export const castFile = (s: Speaker, place: string) => (s.global ? 'src/sdk/cast.json' : `src/world/places/${place}/cast.json`)
/** The line's key in lines.ts: the lab files the country's loose lines (trophy, passport...) under LOOSE, which isn't
 *  in the file. */
export const keyOf = (l: ScriptLine) => (l.path[0] === LOOSE ? l.path.slice(1) : l.path).join('.')
export const quote = (t: string) => `"${t.replace(/"/g, '\\"')}"`

/** The part of the scene a line belongs to: its path inside the group, minus list positions and its own key
 *  (`mall.barber` + ['mall','barber','chair','sit'] → "Chair"). */
export function partOf(l: ScriptLine, group: string): string {
  const inner = l.path.slice(group.split('.').length, -1).filter((p) => !/^\d+$/.test(p))
  return inner.map(humanize).join(' › ')
}

/** One line, ready to paste to an agent with what you'd like instead. */
export function lineNote(l: ScriptLine, s: Speaker | undefined, where: { place: string; placeName: string; game: string; part: string }): string {
  return [
    `Country: ${where.placeName}`,
    `Mini-game: ${where.game}${where.part ? ` › ${where.part}` : ''}`,
    `Character: ${nameOf(s, l.speaker)} (${l.speaker}, voice: ${voiceNote(s)})`,
    ...(l.note ? [`When it plays: ${l.note}`] : []),
    `Where: ${linesFile(where.place)} → ${keyOf(l)}`,
    `Line: ${quote(l.text)}`,
    `Change: `,
  ].join('\n')
}
