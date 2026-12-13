// The messages between the lab page and its DimSum extension (.dimsum/extensions/lab/), shared by both sides. Pure
// types and constants only: the extension imports this file too, and it can't pull in the game.
//
// page → extension:
// - `lab.here`: where the lab is, so a reload or a restart opens it there again (and the agent's `lab` chip says so).
// - `lab.saveKnobs`: the feel lab's Save, baked into the source (bake/knobs.ts).
// - `lab.saveLine`, `lab.saveCast`: the dialogue lab's Edit and lever Save (bake/lines.ts, bake/cast.ts).
// - `lab.baseLines`: a lines.ts as it was where the branch left main, so the lab marks lines changed since the table read.
// - `lab.plan`: runs the free `voice.plan` task and answers its plan (how many lines, which, roughly what it costs).
// - `lab.run`: a paid task (`voice.record`, `sfx.make`): the extension asks for missing keys first, DimSum asks the
//   person to confirm, and the run shows in the drawer under the frame. The page never gets `tasks.run` itself.
// - `lab.ask`: "Ask agent" (M4): the extension fills the lab agent's prompt, puts the `lab` chip on it and shows the
//   agent pane (unfolding it if it was folded away). Never sent: the person presses Send. Without it (an older
//   extension) the page calls DimSum's own `composer.setDraft` and `composer.focus`.
// - `lab.saveColors` (M5): Dad's texture colors into dad-colors.json (the character lab's Colors), queued like the
//   other saves. `lab.run` then takes `dad.texture` to recolor his GLB, and `qa.art-pass` for a contact sheet.
// - `lab.savePng` (M5): a PNG from the page (the character lab's Export, the camera lab's picture) into qa-output/lab/.
// - `lab.ask` (M5) also attaches a picture: the page's own (`attach`) or the frame as shown (`capture`).
// The page hears `task.*`, `files.changed` for lines, casts, clips and models, and its agent's `agent.turn.finished`
// (M4).
//
// extension → page (M4):
// - `lab.navigate` {path}: open another lab link in place (`lab.show`, for the agent to show the person something).
// - `lab.saved` (a notification): a save that waited for the agent's turn to end went in; its result.
// A save sent while the agent is working (or waiting for the person) answers `{ queued: true }` and goes in once the
// turn ends, so the turn's Undo never takes it too.
// Later milestones add `lab.reloadAssets` and `lab.snapshot` (reports/kaylee-lab-build-plan.md §3.3).
import type { CastPatch, CastRefusal } from '../bake/cast'
import type { KnobEdit, KnobRefused } from '../bake/knobs'
import type { LineRefusal } from '../bake/lines'
export type { CastPatch, KnobEdit, KnobRefused }

/** The lab's tabs (labs/LabBar.tsx). */
export const LAB_TABS = ['characters', 'camera', 'feel', 'dialogue'] as const
export type LabTabId = (typeof LAB_TABS)[number]

/** The lab tab a link opens, if it's a lab link at all (World.tsx decides the same from the route). */
export function tabOf(hash: string): LabTabId | undefined {
  const [path, query = ''] = hash.replace(/^#/, '').split('?')
  const [, first, second] = path.split('/')
  if (first !== 'world') return undefined
  if (second === 'characters' || second === 'dialogue') return second
  const params = new URLSearchParams(query)
  if (second && second !== 'lab' && params.has('cam')) return 'camera'
  if (params.has('feel')) return 'feel'
  return undefined
}

/**
 * One lab on its own, without the lab bar: `?lab=solo` before the #, where hash changes and reloads keep it. DimSum's
 * lab tabs open the page this way (each lab is its own tab there). Only the frame's address has it: `lab.here`, and so
 * every link, QR code and note made from it, is the plain path.
 */
export const SOLO = 'lab=solo'
export const isSolo = (search: string = location.search) => new URLSearchParams(search).get('lab') === 'solo'
export function soloPath(path: string): string {
  const [page, hash] = split(plainPath(path))
  return `${page}${page.includes('?') ? '&' : '?'}${SOLO}${hash}`
}
export function plainPath(path: string): string {
  const [page, hash] = split(path)
  const [name, query = ''] = page.split('?')
  const rest = query.split('&').filter((q) => q && q !== SOLO).join('&')
  return `${name}${rest ? `?${rest}` : ''}${hash}`
}
const split = (path: string): [page: string, hash: string] => {
  const at = path.indexOf('#')
  return at < 0 ? [path, ''] : [path.slice(0, at), path.slice(at)]
}
/** Where a lab opens when nothing says where: the place you last had it (labs/LabBar.tsx `LabStart`). */
export const labStart = (tab: LabTabId) => `/#/world/lab/${tab}`

/** `lab.here`: the page moved. `path` is what LocalPreview's `path` would open (`/#/world/characters/kaylee?pose=wave`). */
export interface LabHere {
  path: string
  tab?: LabTabId
  /** A short name for where it is, for people ("Feel · thailand/boat-trip"). */
  label: string
  /** The source file of what's shown, when the lab knows it (a character's look or model code), for the agent (M5). */
  file?: string
}

/** The longest `path` the extension keeps: a deep link with every knob in it stays well under this. */
export const MAX_PATH = 4000

export const LAB_METHODS = {
  here: 'lab.here',
  saveKnobs: 'lab.saveKnobs',
  saveLine: 'lab.saveLine',
  saveCast: 'lab.saveCast',
  baseLines: 'lab.baseLines',
  plan: 'lab.plan',
  run: 'lab.run',
  ask: 'lab.ask',
  saveColors: 'lab.saveColors',
  savePng: 'lab.savePng',
} as const

/** The page's own methods, which the extension calls (M4). */
export const PAGE_METHODS = {
  navigate: 'lab.navigate',
  saved: 'lab.saved',
} as const

/** `lab.ask`: words to add to the lab agent's prompt (below what's there; none: only the picture), where the lab is
 *  now, and a picture to attach: the page's own (`attach`, a PNG) or the frame as it's shown (`capture`) (M5). */
export interface AskParams {
  text: string
  here?: LabHere
  capture?: boolean
  attach?: PngParams
}
/** A PNG from the page: `name` without `.png` (letters, digits, - and _), and its bytes. */
export interface PngParams {
  name: string
  data: Uint8Array
}
/** The most a PNG from the page may weigh (a 2x iPad canvas is a few MB). */
export const MAX_PNG = 25 * 1024 * 1024
/** A file name the lab may write into qa-output/lab (no path, nothing that climbs out). */
export const isPngName = (name: unknown): name is string => typeof name === 'string' && /^[A-Za-z0-9][\w-]{0,79}$/.test(name)
/** A name made safe for `isPngName` (the lab's export names come from cast ids, poses and screen sizes). */
export const pngName = (name: string) => (name.replace(/[^\w-]+/g, '-').replace(/^[^A-Za-z0-9]+/, '').slice(0, 80) || 'lab')
/** Whether `bytes` start like a PNG. */
export const isPngBytes = (bytes: unknown): bytes is Uint8Array =>
  bytes instanceof Uint8Array && bytes.length > 8 && bytes.length <= MAX_PNG && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47
export type SavePngResult = { path: string } | { error: string }
/** The longest Ask the extension takes (a feel note with every knob is a few KB). */
export const MAX_ASK = 20000

/** A direct save that waits: the agent is working, so it goes in when the turn ends (`lab.saved` says how it went). */
export interface Queued {
  queued: true
}
export const isQueued = (r: unknown): r is Queued => !!r && typeof r === 'object' && (r as Queued).queued === true
/** What the lab says about a queued save. */
export const QUEUED_NOTE = 'Saves when the agent finishes'

/** `lab.saved`: a queued save went in (or was refused), once the agent's turn ended. */
export type SavedNote =
  | { method: typeof LAB_METHODS.saveKnobs; result: SaveKnobsResult }
  | { method: typeof LAB_METHODS.saveLine; params: SaveLineParams; result: SaveLineResult }
  | { method: typeof LAB_METHODS.saveCast; params: SaveCastParams; result: SaveCastResult }
  | { method: typeof LAB_METHODS.saveColors; params: SaveColorsParams; result: SaveColorsResult }

/** A file an agent turn changed (DimSum's CheckpointChange). */
export interface TurnFile {
  path: string
  kind: 'added' | 'modified' | 'deleted'
}
/** What the page needs of DimSum's AgentTurn (`agent.turn.finished` carries the whole turn). */
export interface LabTurn {
  id: string
  index?: number
  outcome?: 'completed' | 'interrupted' | 'failed'
  changedFiles?: TurnFile[]
}
/** The events the page hears (DimSum's bridge events: runs, and changed lines, casts and clips). */
export const LAB_EVENTS = {
  taskStarted: 'task.started',
  taskProgress: 'task.progress',
  taskFinished: 'task.finished',
  files: 'files.changed',
  turnFinished: 'agent.turn.finished',
} as const
export const LAB_FILE_GLOBS = ['src/**/lines.ts', 'src/**/cast.json', 'src/**/voice/*.mp3', 'src/**/voice-map.json', 'src/**/*.glb', 'src/world/places/thailand/characters/models/dad-colors.json'] as const

/** DimSum's composer methods the page may call: it fills in the lab agent's prompt and puts the cursor there; only the
 *  person sends it. (The `lab` chip is the extension's: it follows `lab.here`.) */
export const COMPOSER = { setDraft: 'composer.setDraft', focus: 'composer.focus' } as const

/** `lab.saveKnobs`: what went into the source, and what didn't (with why). */
export interface SaveKnobsResult {
  saved: KnobEdit[]
  refused: KnobRefused[]
}

/** The most knobs one Save sends (every knob in a scene is a few dozen). */
export const MAX_KNOB_EDITS = 200

/** A game source file a knob may be saved into: `src/...` .ts or .tsx, no `..` and no odd characters. */
export function isKnobFile(file: unknown): file is string {
  return typeof file === 'string' && file.length <= 300 && /^src\/[\w./-]+\.tsx?$/.test(file) && !file.split('/').some((p) => p === '..' || p === '.' || p === '')
}

/** A knobs() group id or a knob's key. */
export const isKnobName = (name: unknown): name is string => typeof name === 'string' && /^[A-Za-z_$][\w$]{0,99}$/.test(name)

/** Whether `path` is a same-origin path the frame may open: starts with one `/`, no scheme, no control characters. */
export function isLabPath(path: unknown): path is string {
  return typeof path === 'string' && path.length <= MAX_PATH && /^\/(?![/\\])/.test(path) && !/[\u0000-\u001f\u007f]/.test(path)
}

// ---------------------------------------------------------------- dialogue: lines, casts, plans and recordings

/** The folders with spoken lines generate-voice records, one at a time (`--only=`): the shell, the world map and every
 *  country. scripts/bake.test.mjs checks this against the folders and .dimsum/tasks.json. */
export const VOICE_PLACES = ['shell', 'world', 'australia', 'canada', 'china', 'egypt', 'italy', 'peru', 'poles', 'thailand'] as const
export type VoicePlace = (typeof VOICE_PLACES)[number]
/** The ones with a lines.ts (the shell's voice-lines.json is written by hand). */
export const LINE_PLACES = VOICE_PLACES.filter((p) => p !== 'shell') as Exclude<VoicePlace, 'shell'>[]
export type LinePlace = (typeof LINE_PLACES)[number]
export const linesFileOf = (place: LinePlace) => (place === 'world' ? 'src/world/lines.ts' : `src/world/places/${place}/lines.ts`)
/** `sdk` is src/sdk/cast.json (Sparkle): she speaks in every folder, so a change there re-records her everywhere. */
export type CastPlace = Exclude<LinePlace, 'world'> | 'sdk'
export const CAST_PLACES = ['sdk', ...LINE_PLACES.filter((p) => p !== 'world')] as CastPlace[]
export const castFileOf = (place: CastPlace) => (place === 'sdk' ? 'src/sdk/cast.json' : `src/world/places/${place}/cast.json`)

/** A line's key in its lines.ts: dotted names and list positions (`mall.barber.open`, `race.count.2`). */
export const isLineKey = (key: unknown): key is string => typeof key === 'string' && key.length <= 200 && /^[\w$-]+(\.[\w$-]+)*$/.test(key)
/** A cast.json speaker id. */
export const isSpeakerId = (id: unknown): id is string => typeof id === 'string' && /^[a-z][a-z0-9_-]{0,39}$/i.test(id)

/** `lab.saveLine`: line `key` of `place`'s lines.ts goes from `from` (the words the lab showed) to `to`. */
export interface SaveLineParams {
  place: LinePlace
  key: string
  from: string
  to: string
}
export type SaveLineResult = { saved: true; changed: boolean } | { saved: false; reason: LineRefusal | 'no-file' | 'failed'; message: string; found?: string }

/** `lab.saveCast`: `speaker`'s levers in `place`'s cast.json; `from` is what the lab showed (a lever changed since is refused). */
export interface SaveCastParams {
  place: CastPlace
  speaker: string
  patch: CastPatch
  from?: CastPatch
}
export type SaveCastResult = { saved: true; changed: boolean } | { saved: false; reason: CastRefusal | 'no-file' | 'failed'; message: string }

/** One line `voice.record` would record (scripts/generate-voice.mjs --plan). */
export interface PlannedLine {
  folder: string
  voice: string
  provider: 'openai' | 'elevenlabs'
  text: string
  /** Its clip-to-be, from the repo's root. */
  file: string
  /** New words (or a new line), its speaker's settings changed, or its clip is missing. */
  why: 'new' | 'settings' | 'missing'
  /** Its clip now, when it has one (a settings change records over it). */
  was?: string
}
/** What `voice.plan` found: generate-voice's qa-output/lab/voice-plan-<place>.json. */
export interface VoicePlan {
  run: string | null
  only: string[] | null
  count: number
  openai: number
  elevenlabs: number
  seconds: number
  usd: number
  elevenCredits: number
  transcribe: boolean
  renamed: number
  removed: number
  lines: PlannedLine[]
}
export type PlanResult = { plan: VoicePlan; runId: string } | { error: string; runId?: string }

/** The tasks the page may ask for, through `lab.run` only: the paid ones (DimSum confirms each), Dad's recolor and a
 *  character's contact sheet (M5). */
export const RUN_TASKS = ['voice.record', 'sfx.make', 'dad.texture', 'qa.art-pass'] as const
export type RunTaskId = (typeof RUN_TASKS)[number]
export type RunParams =
  | { taskId: 'voice.record'; args: { place: VoicePlace } }
  | { taskId: 'sfx.make'; args: { folder: string; ids?: string } }
  | { taskId: 'dad.texture'; args: Record<string, never> }
  | { taskId: 'qa.art-pass'; args: { id: string; lineup?: string; actions?: string } }
export type RunResult = { runId: string; state: string } | { refused: 'secrets'; missing: string[] } | { error: string }

/** The tasks that build dist/ first (`before: build`) and `verify`, which builds it too: one at a time in a worktree. */
export const BUILDS = ['build', 'reel', 'qa.art-pass', 'qa.screens'] as const
export const VERIFY = 'verify'
/** A cast id (the character lab's), as qa.art-pass takes it. */
export const isCastId = (id: unknown): id is string => typeof id === 'string' && /^[a-z0-9-]{1,60}$/.test(id)
export const isCastIds = (ids: unknown): ids is string => typeof ids === 'string' && ids.length <= 400 && /^[a-z0-9-]+(,[a-z0-9-]+)*$/.test(ids)

// ---------------------------------------------------------------- characters: Dad's colors (M5)

/** dad-colors.json: the color each of Dad's texture families goes to (scripts/dad-texture.mjs --colors). */
export const DAD_COLORS_FILE = 'src/world/places/thailand/characters/models/dad-colors.json'
export const DAD_FAMILIES = ['mint', 'shirt', 'lilac', 'khaki', 'hair', 'pink', 'cream', 'horn'] as const
export type DadFamily = (typeof DAD_FAMILIES)[number]
export type DadColors = Partial<Record<DadFamily, string>>
export const isHexColor = (c: unknown): c is string => typeof c === 'string' && /^#[0-9A-Fa-f]{6}$/.test(c)
/** `lab.saveColors`: the families to change (`to`) and what the lab showed for them (`from`; a family changed since is refused). */
export interface SaveColorsParams {
  to: DadColors
  from: DadColors
}
export type SaveColorsResult = { saved: true; changed: boolean } | { saved: false; reason: 'changed' | 'not-json' | 'no-file' | 'failed'; message: string }

/** A sound-effects folder `sfx.make` may run in (tasks.json's pattern). */
export const isSfxFolder = (folder: unknown): folder is string =>
  typeof folder === 'string' && folder.length <= 200 && /^src\/world\/places\/[a-z0-9/-]+$/.test(folder) && !folder.split('/').some((p) => p === '' || p === '..')
export const isSfxIds = (ids: unknown): ids is string => typeof ids === 'string' && ids.length <= 400 && /^[a-z0-9_-]+(,[a-z0-9_-]+)*$/.test(ids)
