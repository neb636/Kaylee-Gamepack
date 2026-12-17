// #/world/characters/<id>?<state>: the character lab, for Dad and for whoever builds the next character. Every 3D
// character in every 3D country (Thailand's family, trips' extras, crowds and critters; the Poles and Canada's friends
// and wildlife), switched by country (`country=`, default All), on a turntable in a plain studio:
// pick one or line several up, pose them, play their actions in slow motion and film them, play any line they say in
// their own voice, dress Kaylee, change the light, the backdrop and the lens, and export a PNG. Everything you set is
// in the address bar, so a link opens the same view. Not something Kaylee plays: World.tsx loads it lazily, so only
// this route downloads three.js.
//
// Inside DimSum (M5, src/world/labs/bridge/): Export becomes Save (a PNG in qa-output/lab) and Attach (on the lab
// agent's prompt); Ask agent fills that prompt with who's on stage and attaches the studio's picture; Contact sheet runs
// `qa.art-pass` for the selected character. When a modelled character's GLB changes (an agent's turn, Dad's recolor),
// the studio is built again in the same pose and camera with the old model on the left of the new one. A change to
// the lab's own code or a look (a hot update) builds it again too.
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { shareLab } from '../../../labs/share'
import { askAgent, callLabOrThrow, dataUrlBytes, offers, savePng, setHereFile, useLabEvent, useLabHost, useLabSaved } from '../../../labs/bridge/host'
import { COMPOSER, LAB_EVENTS, LAB_METHODS, type LabTurn, type RunResult, type SavedNote } from '../../../labs/bridge/protocol'
import { use, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { stopSpeaking, useTimers } from '../../../../sdk'
import type { Wearable } from '../characters/looks'
import { kayleeReady } from '../characters/model'
import { dadReady } from '../characters/dad-model'
import { momReady } from '../characters/mom-model'
import type { Pose } from '../characters/types'
import { EXPRESSIONS } from '../../../engine3d/characters/expressions'
import { formatEye, parseEye } from '../../../engine3d/characters/look'
import { View3D, type RenderMode } from '../../../engine3d/View3D'
import { castById, castIn, countryOf, COUNTRIES, sourceOf, type Country } from './catalog'
import { MODELS, modelAt, releaseModel, reloadModel, shownNow, type Shown } from './models'
import { DadColorsStore } from './dadColors'
import { BACKDROPS, LeftPanel, LineBar, RightPanel, Toolbar, TopRight, type LabApi } from './Panels'
import { Studio, type Action, type Hideable, type ShotKind, type StudioView, type Tool } from './studio'
import { Card, IconButton, Toast } from '../../../labs/ui'
import '../../../labs/lab.css'

const DEFAULTS: StudioView = {
  ids: ['kaylee'],
  selected: 'kaylee',
  pose: 'stand',
  pace: 'still',
  wear: [],
  look: '',
  phone: true,
  eye: '',
  expression: 'neutral',
  strength: 1,
  wind: 0,
  spin: false,
  spinSecs: 8,
  steps: false,
  slow: false,
  tool: 'select',
  shot: 'body',
  zoom: 1,
  yaw: 0,
  pitch: 8,
  fov: 30,
  bg: BACKDROPS[0].color,
  hide: [],
  country: 'all',
}

const num = (v: string | undefined, d: number) => (v !== undefined && v !== '' && !isNaN(+v) ? +v : d)
const list = (v: string | undefined) => (v ? v.split(',').filter(Boolean) : [])

/** The view a link describes (anything missing: the defaults). */
function fromLink(id: string | undefined, p: Record<string, string>): StudioView {
  const selected = castById(id)?.id ?? DEFAULTS.selected
  const lineup = list(p.lineup).filter((x) => castById(x))
  const ids = lineup.length ? (lineup.includes(selected) ? lineup : [selected, ...lineup]) : [selected]
  return {
    ids,
    selected,
    pose: (p.pose as Pose) ?? DEFAULTS.pose,
    pace: p.pace === 'walk' || p.pace === 'run' ? p.pace : DEFAULTS.pace,
    wear: list(p.wear) as Wearable[],
    look: p.look ?? '',
    eye: formatEye(parseEye(p.eye ?? '')),
    expression: EXPRESSIONS.find((key) => key === p.expression) ?? 'neutral',
    strength: Math.max(0, Math.min(1, num(p.strength, 1))),
    phone: p.phone !== '0',
    wind: num(p.wind, DEFAULTS.wind),
    spin: p.spin === '1',
    spinSecs: num(p.secs, DEFAULTS.spinSecs),
    steps: p.steps === '1',
    slow: p.slow === '1',
    tool: (['select', 'pan', 'look'].includes(p.tool) ? p.tool : DEFAULTS.tool) as Tool,
    shot: (['body', 'face', 'lineup'].includes(p.shot) ? p.shot : ids.length > 1 ? 'lineup' : 'body') as ShotKind,
    zoom: num(p.zoom, DEFAULTS.zoom),
    yaw: num(p.yaw, DEFAULTS.yaw),
    pitch: num(p.pitch, DEFAULTS.pitch),
    fov: num(p.fov, DEFAULTS.fov),
    bg: BACKDROPS.find((b) => b.id === p.bg)?.color ?? DEFAULTS.bg,
    hide: list(p.hide) as Hideable[],
    country: (COUNTRIES.find((c) => c.id === p.country)?.id ?? DEFAULTS.country) as Country | 'all',
  }
}

/** The link for a view: only what differs from the defaults. */
function toLink(v: StudioView) {
  const p: Record<string, string> = {}
  if (v.ids.length > 1) p.lineup = v.ids.join(',')
  if (v.pose !== DEFAULTS.pose) p.pose = v.pose
  if (v.pace !== DEFAULTS.pace) p.pace = v.pace
  if (v.wear.length) p.wear = v.wear.join(',')
  if (v.look) p.look = v.look
  if (!v.phone) p.phone = '0'
  if (v.eye) p.eye = v.eye
  if (v.expression !== 'neutral') p.expression = v.expression
  if (v.strength !== 1) p.strength = String(v.strength)
  if (v.wind) p.wind = String(v.wind)
  if (v.spin) p.spin = '1'
  if (v.spinSecs !== DEFAULTS.spinSecs) p.secs = String(v.spinSecs)
  if (v.steps) p.steps = '1'
  if (v.slow) p.slow = '1'
  if (v.tool !== DEFAULTS.tool) p.tool = v.tool
  if (v.shot !== (v.ids.length > 1 ? 'lineup' : 'body')) p.shot = v.shot
  if (v.zoom !== DEFAULTS.zoom) p.zoom = String(v.zoom)
  if (v.yaw !== DEFAULTS.yaw) p.yaw = String(v.yaw)
  if (v.pitch !== DEFAULTS.pitch) p.pitch = String(v.pitch)
  if (v.fov !== DEFAULTS.fov) p.fov = String(v.fov)
  if (v.bg !== DEFAULTS.bg) p.bg = BACKDROPS.find((b) => b.color === v.bg)?.id ?? 'studio'
  if (v.hide.length) p.hide = v.hide.join(',')
  if (v.country !== DEFAULTS.country) p.country = v.country
  const q = Object.entries(p)
    .map(([k, val]) => `${k}=${encodeURIComponent(val).replace(/%2C/g, ',')}`)
    .join('&')
  return `#/world/characters/${encodeURIComponent(v.selected)}${q ? `?${q}` : ''}`
}

const wide = () => typeof window === 'undefined' || window.matchMedia('(min-width: 901px)').matches

/** New each time this file runs again (a hot update of it or of anything it uses: a look, the studio, a model). */
const GENERATION = Symbol('character lab code')

/** DimSum's `files.changed` and a run's end, as the page hears them. */
interface FileChanges {
  changed: string[]
  deleted: string[]
  unknown?: boolean
}
interface RunEvent {
  taskId: string
  state: string
  error?: string
  changedFiles?: (string | { path: string })[]
}

export default function CharacterLab({ id, params = {} }: { id?: string; params?: Record<string, string> }) {
  // Kaylee and Mom are modelled vinyl toys: their GLBs load before the studio builds anyone (World.tsx's Suspense).
  const timers = useTimers()
  use(kayleeReady())
  use(momReady())
  use(dadReady())
  const [view, setView] = useState(() => fromLink(id, params))
  const [mode, setMode] = useState<RenderMode>('webgl')
  const [film, setFilm] = useState<string[]>([])
  const [loop, setLoopState] = useState(false)
  const loopRef = useRef(loop)
  loopRef.current = loop
  /** The last action, kept when the studio is built again. */
  const lastAction = useRef<Action | undefined>(undefined)
  const rebuild = () => {
    lastAction.current = studio.current?.lastAction
    setStudioKey((k) => k + 1)
  }
  const [left, setLeft] = useState(wide)
  const [right, setRight] = useState(() => wide() || view.expression !== 'neutral')
  const [toast, setToast] = useState<string | null>(null)
  const studio = useRef<Studio | null>(null)
  const viewRef = useRef(view)
  viewRef.current = view
  const written = useRef('')
  const searchRef = useRef<HTMLInputElement>(null)
  const canvasRef = useRef<HTMLDivElement>(null)
  // Inside DimSum: Save, Attach, Ask agent, Contact sheet, and models that reload.
  const framed = useLabHost().status === 'framed'
  const canSave = framed && offers(LAB_METHODS.savePng)
  const canAsk = framed && (offers(LAB_METHODS.ask) || offers(COMPOSER.setDraft))
  const canSheet = framed && offers(LAB_METHODS.run)
  // A new key builds the studio again (a model reloaded, the code changed); the models from before a change stand beside.
  const [studioKey, setStudioKey] = useState(0)
  const [befores, setBefores] = useState<Map<string, GLTF>>(() => new Map())
  const beforesRef = useRef(befores)
  beforesRef.current = befores
  const shown = useRef(new Map<string, Shown>())
  const generation = useRef(GENERATION)
  /** Models no longer shown (a before replaced or hidden): their textures go once the studio has let them go. */
  const retired = useRef<GLTF[]>([])
  // Dad's colors: one store for as long as the lab is open, fed the events here (the panel comes and goes).
  const toastRef = useRef<(text: string) => void>(() => undefined)
  const [dadColors] = useState(() => new DadColorsStore((text) => toastRef.current(text)))


  // (Picking someone else drops the eyes being tried on the last one.)
  const set = useCallback((patch: Partial<StudioView>) => setView((v) => ({ ...v, ...(patch.selected && patch.selected !== v.selected ? { eye: '' } : {}), ...patch })), [])

  // The address bar follows the view (replaceState: no hashchange, so the route doesn't remount).
  useEffect(() => {
    studio.current?.apply(view)
    const hash = toLink(view)
    if (location.hash !== hash) history.replaceState(history.state, '', hash)
    written.current = location.hash
  }, [view])
  // The agent's `lab` chip names the selected character's source file.
  const source = sourceOf(castById(view.selected) ?? castIn('all')[0])
  useEffect(() => {
    if (framed) setHereFile(source)
  }, [framed, source])
  useEffect(() => () => setHereFile(undefined), [])
  // A link opened while the lab is up (typed, or from another tab): start over from it.
  useEffect(() => {
    if (written.current && location.hash !== written.current) setView(fromLink(id, params))
  }, [id, JSON.stringify(params)])
  useEffect(() => () => stopSpeaking(), [])

  // The code changed under the lab (a hot update): build the studio again from the new code, in the same view.
  useEffect(() => {
    if (generation.current === GENERATION) return
    generation.current = GENERATION
    rebuild()
  })
  // The models as shown (and the bytes they came from), so a change on disk is told from a second report of it.
  useEffect(() => {
    if (!framed) return
    for (const id of Object.keys(MODELS)) if (!shown.current.has(id)) void shownNow(id).then((s) => void (shown.current.has(id) || shown.current.set(id, s)), () => undefined)
  }, [framed])
  const reloading = useRef(Promise.resolve())
  /** Loads these characters' GLBs again; any that changed stand beside the model they replace. */
  const reloadModels = (ids: string[]) => {
    reloading.current = reloading.current.then(async () => {
      const changed: string[] = []
      const next = new Map(beforesRef.current)
      for (const id of ids) {
        const was = shown.current.get(id)
        const now = await reloadModel(id, was).catch((error: unknown) => {
          console.warn(`Character lab: ${id}'s model didn't load again:`, error)
          return null
        })
        if (!now) continue
        shown.current.set(id, now)
        // The before it replaces (two changes in a row) is no longer shown.
        const gone = next.get(id)
        if (gone) retired.current.push(gone)
        if (was) next.set(id, was.gltf)
        changed.push(id)
      }
      if (!changed.length) return
      setBefores(next)
      rebuild()
      showToast(`${changed.map((id) => castById(id)?.name ?? id).join(', ')}: the new model${changed.length > 1 ? 's' : ''}, beside the one before`)
    })
  }
  const modelsIn = (files: string[]) => [...new Set(files.map(modelAt).filter((id): id is string => !!id))]
  useLabEvent<FileChanges>(LAB_EVENTS.files, ({ changed, unknown }) => {
    const ids = unknown ? Object.keys(MODELS) : modelsIn(changed)
    if (ids.length) reloadModels(ids)
    dadColors.filesChanged(changed, unknown)
  })
  // The agent's turn or a run ended: what it changed loads again (files.changed may not have reached this page).
  useLabEvent<LabTurn>(LAB_EVENTS.turnFinished, (turn) => {
    const files = (turn.changedFiles ?? []).filter((f) => f.kind !== 'deleted').map((f) => f.path)
    const ids = modelsIn(files)
    if (ids.length) reloadModels(ids)
    dadColors.filesChanged(files)
  })
  useLabEvent<RunEvent>(LAB_EVENTS.taskFinished, (run) => {
    const ids = run.state === 'succeeded' ? modelsIn((run.changedFiles ?? []).map((f) => (typeof f === 'string' ? f : f.path))) : []
    if (ids.length) reloadModels(ids)
    if (run.taskId === 'dad.texture') dadColors.recolored(run)
  })
  useLabSaved((n: SavedNote) => {
    if (n.method === LAB_METHODS.saveColors) dadColors.saved(n.result)
  })
  const hideBefore = () => {
    retired.current.push(...befores.values())
    setBefores(new Map())
    studio.current?.setBefore(new Map())
  }
  // Once the studio has let them go (built again, or the befores hidden), retired models free their textures.
  useEffect(() => {
    const shownNow = new Set([...befores.values(), ...[...shown.current.values()].map((s) => s.gltf)])
    for (const gltf of retired.current.splice(0)) if (!shownNow.has(gltf)) releaseModel(gltf)
  }, [befores, studioKey])

  const toastTimer = useRef(0)
  const showToast = useCallback((text: string) => {
    setToast(text)
    clearTimeout(toastTimer.current)
    toastTimer.current = timers.later(() => setToast(null), 1800)
  }, [])
  toastRef.current = showToast

  const select = useCallback(
    (to: string) =>
      setView((v) => {
        if (v.ids.includes(to)) return { ...v, selected: to, eye: to === v.selected ? v.eye : '' }
        // Not on stage: they take the selected one's place (a lineup stays a lineup).
        const ids = v.ids.length > 1 ? v.ids.map((x) => (x === v.selected ? to : x)) : [to]
        return { ...v, ids, selected: to, zoom: 1, eye: to === v.selected ? v.eye : '' }
      }),
    [],
  )
  const toggleLineup = useCallback(
    (to: string) =>
      setView((v) => {
        if (v.ids.includes(to)) {
          if (v.ids.length < 2) return v
          const ids = v.ids.filter((x) => x !== to)
          return { ...v, ids, selected: v.selected === to ? ids[0] : v.selected, shot: ids.length < 2 && v.shot === 'lineup' ? 'body' : v.shot }
        }
        return { ...v, ids: [...v.ids, to], shot: v.ids.length === 1 && v.shot === 'body' ? 'lineup' : v.shot, zoom: 1 }
      }),
    [],
  )
  // ← → step through the country's cast (all of it on All).
  const step = useCallback(
    (dir: 1 | -1) => {
      const cast = castIn(viewRef.current.country)
      const i = cast.findIndex((c) => c.id === viewRef.current.selected)
      select(cast[i < 0 ? 0 : (i + dir + cast.length) % cast.length].id)
    },
    [select],
  )
  const setCountry = useCallback(
    (to: Country | 'all') => {
      const sel = castById(viewRef.current.selected)
      set({ country: to })
      if (to !== 'all' && sel && countryOf(sel) !== to) select(castIn(to)[0].id)
    },
    [set, select],
  )
  const setLoop = (on: boolean) => {
    setLoopState(on)
    if (studio.current) studio.current.loop = on
  }

  const entry = castById(view.selected) ?? castIn('all')[0]
  const lab: LabApi = useMemo(() => ({ view, set, select, toggleLineup, step, setCountry, entry, studio, toast: showToast, dadColors }), [view, set, select, toggleLineup, step, setCountry, entry, showToast, dadColors])

  // Keys: ⌘K searches, ← → step through the cast.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLInputElement
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setLeft(true)
        searchRef.current?.focus()
        searchRef.current?.select()
      } else if (!typing && e.key === 'ArrowLeft') step(-1)
      else if (!typing && e.key === 'ArrowRight') step(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [step])

  // Two fingers pinch to zoom, a mouse wheel or trackpad zooms too.
  useEffect(() => {
    const el = canvasRef.current
    if (!el) return
    const pts = new Map<number, { x: number; y: number }>()
    let start = 0
    const gap = () => {
      const [a, b] = [...pts.values()]
      return Math.hypot(a.x - b.x, a.y - b.y)
    }
    const down = (e: PointerEvent) => {
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (pts.size === 2) start = gap()
    }
    const move = (e: PointerEvent) => {
      if (!pts.has(e.pointerId)) return
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (pts.size === 2 && start > 0) studio.current?.pinchZoom(gap() / start)
    }
    const up = (e: PointerEvent) => {
      if (!pts.delete(e.pointerId)) return
      if (pts.size < 2 && start > 0) {
        start = 0
        studio.current?.pinchZoom(null)
      }
    }
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      studio.current?.wheel(e.deltaY)
    }
    el.addEventListener('pointerdown', down, true)
    window.addEventListener('pointermove', move, true)
    window.addEventListener('pointerup', up, true)
    window.addEventListener('pointercancel', up, true)
    el.addEventListener('wheel', wheel, { passive: false })
    return () => {
      el.removeEventListener('pointerdown', down, true)
      window.removeEventListener('pointermove', move, true)
      window.removeEventListener('pointerup', up, true)
      window.removeEventListener('pointercancel', up, true)
      el.removeEventListener('wheel', wheel)
    }
  }, [])

  const make = useCallback(
    (renderer: ConstructorParameters<typeof Studio>[0]) => {
      const s = new Studio(renderer)
      s.setBefore(beforesRef.current)
      s.apply(viewRef.current)
      // Built again (a model reloaded, the code changed): Repeat and the last action carry on.
      s.resume(lastAction.current, loopRef.current)
      s.onOrbit = (o) => setView((v) => ({ ...v, ...o }))
      s.onFilm = setFilm
      s.onPick = select
      return s
    },
    [select, studioKey],
  )

  const pngName = () => `${view.ids.length > 1 ? view.ids.join('-') : view.selected}-${view.pose}`
  // Inside DimSum: the PNG into qa-output/lab, or onto the agent's prompt.
  const onSave = () => {
    const url = studio.current?.snapshot()
    if (!url) return
    savePng(pngName(), dataUrlBytes(url)).then((path) => showToast(`Saved ${path}`), (error: unknown) => showToast(`Couldn’t save: ${error instanceof Error ? error.message : String(error)}`))
  }
  const onAttach = () => {
    const url = studio.current?.snapshot()
    if (!url) return
    askAgent('', { attach: { name: pngName(), data: dataUrlBytes(url) } }).then(
      () => showToast('Attached to the agent’s prompt'),
      (error: unknown) => showToast(`Couldn’t attach: ${error instanceof Error ? error.message : String(error)}`),
    )
  }
  // Ask agent: who's on stage and how, their files, and the studio's picture. The `lab` chip carries the link.
  const onAsk = () => {
    const url = studio.current?.snapshot()
    const who = view.ids.map((id) => castById(id)).filter((e) => !!e)
    const sel = castById(view.selected) ?? who[0]
    const angle = view.yaw ? `, turned ${Math.round(view.yaw)}°` : ''
    const lines = [
      `Character lab: ${who.length > 1 ? `${who.map((e) => `${e.name} (${e.id})`).join(', ')}, ${sel ? `${sel.name} selected` : ''}` : sel ? `${sel.name} (${sel.id})` : view.selected}, ${view.pose}${view.expression === 'neutral' ? '' : `, ${view.expression} (${Math.round(view.strength * 100)}%)`}${angle}${view.shot === 'face' ? ', the face' : ''}.`,
      `Source: ${sel ? sourceOf(sel) : '?'}${MODELS[view.selected] ? ` · model ${MODELS[view.selected].file}` : ''}`,
      `Lab link: ${location.origin}${location.pathname}${location.hash}`,
      ...(url ? ['(The studio as it is now is attached.)'] : []),
    ]
    askAgent(lines.join('\n'), url ? { attach: { name: pngName(), data: dataUrlBytes(url) } } : {}).then(
      () => showToast('In the agent’s prompt: add to it, then Send'),
      (error: unknown) => showToast(`Couldn’t reach the agent: ${error instanceof Error ? error.message : String(error)}`),
    )
  }
  // A contact sheet of the selected character (and the lineup): every side, the face; it shows in DimSum's drawer.
  const onSheet = () => {
    const lineup = view.ids.filter((id) => id !== view.selected)
    callLabOrThrow<RunResult>(LAB_METHODS.run, { taskId: 'qa.art-pass', args: { id: view.selected, ...(lineup.length ? { lineup: lineup.join(',') } : {}) } }).then(
      (r) => showToast('error' in r ? `No contact sheet: ${r.error}` : 'refused' in r ? `No contact sheet: missing ${r.missing.join(', ')}` : 'Contact sheet: building first, then photos (in the drawer below)'),
      (error: unknown) => showToast(`No contact sheet: ${error instanceof Error ? error.message : String(error)}`),
    )
  }

  const onExport = () => {
    const url = studio.current?.snapshot()
    if (!url) return
    const a = document.createElement('a')
    a.href = url
    a.download = `${view.ids.length > 1 ? view.ids.join('-') : view.selected}-${view.pose}.png`
    a.click()
    showToast('PNG saved')
  }
  const onShare = () => {
    void shareLab(location.href, 'Link').then(showToast, error => showToast(String(error)))
  }

  const hint = view.tool === 'pan' ? 'Drag to pan · pinch or scroll to zoom' : view.tool === 'look' ? 'Move the pointer: they look at it' : 'Tap someone to say hi · drag to orbit · pinch or scroll to zoom'

  return (
    <div className={`cast-lab${left ? '' : ' no-left'}${right ? '' : ' no-right'}`}>
      <LeftPanel lab={lab} onClose={() => setLeft(false)} onPicked={() => !wide() && setLeft(false)} searchRef={searchRef} />
      <main className="cl-stage">
        <div className="cl-canvas" ref={canvasRef} style={{ background: view.bg }}>
          {mode === 'webgl' ? (
            <View3D key={studioKey} make={make} name="The character lab" qaKey="__thaiCastQA" onMode={setMode} worldRef={studio} anchors={() => null} />
          ) : (
            <div className="cl-empty">The 3D view stopped (the iPad took the GPU back). Reload the page to wake it.</div>
          )}
        </div>
        {!left && (
          <Card style={{ position: 'absolute', top: 0, left: 0, zIndex: 6 }}>
            <IconButton icon="panel" label="Show the cast" onClick={() => setLeft(true)} />
          </Card>
        )}
        <Toolbar lab={lab} onExport={onExport} framed={canSave ? { onSave, onAttach: canAsk ? onAttach : undefined, onSheet: canSheet ? onSheet : undefined } : undefined} />
        <TopRight lab={lab} onShare={onShare} onAsk={canAsk ? onAsk : undefined} panelHidden={!right} openPanel={() => setRight(true)} />
        {befores.size > 0 && (
          <Card className="cl-before" role="status">
            <span>
              <b>Before</b> on the left · <b>now</b> on the right
            </span>
            <button className="cl-sub" onClick={hideBefore}>
              Hide before
            </button>
          </Card>
        )}
        {toast && <Toast>{toast}</Toast>}
        <div className="cl-hint">{hint}</div>
        <LineBar lab={lab} />
      </main>
      <RightPanel lab={lab} film={film} loop={loop} setLoop={setLoop} onClose={() => setRight(false)} />
    </div>
  )
}
