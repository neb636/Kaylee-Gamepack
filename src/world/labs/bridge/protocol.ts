// The messages between the lab page and its DimSum extension (.dimsum/extensions/lab/), shared by both sides. Pure
// types and constants only: the extension imports this file too, and it can't pull in the game.
//
// page → extension:
// - `lab.here`: where the lab is, so a reload or a restart opens it there again (and the agent's `lab` chip says so).
// - `lab.saveKnobs`: the feel lab's Save, baked into the source (bake/knobs.ts).
// The page also calls DimSum's own `composer.setDraft` and `composer.focus` ("Ask agent"), on the lab's agent.
// Later milestones add `lab.saveLine`, `lab.plan`, `lab.run` here, and the extension → page calls `lab.reloadAssets`,
// `lab.navigate` and `lab.snapshot` (reports/kaylee-lab-build-plan.md §3.3).
import type { KnobEdit, KnobRefused } from '../bake/knobs'
export type { KnobEdit, KnobRefused }

/** The lab's tabs (labs/LabBar.tsx). */
export const LAB_TABS = ['characters', 'camera', 'feel', 'dialogue'] as const
export type LabTabId = (typeof LAB_TABS)[number]

/** `lab.here`: the page moved. `path` is what LocalPreview's `path` would open (`/#/world/characters/kaylee?pose=wave`). */
export interface LabHere {
  path: string
  tab?: LabTabId
  /** A short name for where it is, for people ("Feel · thailand/boat-trip"). */
  label: string
}

/** The longest `path` the extension keeps: a deep link with every knob in it stays well under this. */
export const MAX_PATH = 4000

export const LAB_METHODS = { here: 'lab.here', saveKnobs: 'lab.saveKnobs' } as const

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
