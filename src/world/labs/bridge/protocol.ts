// The messages between the lab page and its DimSum extension (.dimsum/extensions/lab/), shared by both sides. Pure
// types and constants only: the extension imports this file too, and it can't pull in the game.
//
// page → extension: `lab.here` (where the lab is, so a reload or a restart opens it there again).
// Later milestones add `lab.save*`, `lab.plan`, `lab.run` here, and the extension → page calls `lab.reloadAssets`,
// `lab.navigate` and `lab.snapshot` (reports/kaylee-lab-build-plan.md §3.3).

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

export const LAB_METHODS = { here: 'lab.here' } as const

/** Whether `path` is a same-origin path the frame may open: starts with one `/`, no scheme, no control characters. */
export function isLabPath(path: unknown): path is string {
  return typeof path === 'string' && path.length <= MAX_PATH && /^\/(?![/\\])/.test(path) && !/[\u0000-\u001f\u007f]/.test(path)
}
