// The Tea Hill's layout, shared by the scenery (Scene.tsx) and the game (Hill.tsx) so the bushes she picks from stand
// where the hill is drawn. Everything is a fraction of the stage (0..1 across, 0..1 down), never px.

/** The top edge of the near terrace (the row she picks from): the bushes stand on it. */
export const NEAR = 0.74
/** Where the friends' feet are, on the path in front of the near row. */
export const PATH = 0.95
/** The terraces behind, near to far: the top edge of each, and how big its bushes are next to the near row's. */
export const TERRACES = [
  { y: 0.6, scale: 0.6 },
  { y: 0.5, scale: 0.44 },
  { y: 0.42, scale: 0.32 },
] as const
/** The old stone well (a tap says its fact) and the farmhouse with the drying trays, on the second terrace. */
export const WELL = { x: 0.84, y: 0.6 } as const
export const HOUSE = { x: 0.2, y: 0.5 } as const

/** A bush's drawing: its viewBox, and where tips can sprout in it (viewBox units; the bush's foot is the bottom middle). */
export const BUSH_W = 300
export const BUSH_H = 210
export const BUSH_TIPS: readonly (readonly [number, number])[] = [
  [150, 26],
  [84, 52],
  [218, 50],
  [40, 104],
  [262, 100],
]
/** A sprig's drawing (two leaves and a bud): the stem's foot is the bottom middle. */
export const SPRIG_W = 70
export const SPRIG_H = 90
