// Where everything is at the sea house (meters; +x right, +z toward the camera; the house floor and every deck are at
// y = 0, all one floor to walk on). Pure data, no three.js: the builder, the walking grid and the camera read it.
//
//                 +-----------------------------------+--------+
//                 | kitchen   sofa  |  shelf    bed   | shower |
//                 | tv   table      |        fishtank |  pots  |      side deck
//        jetty    +-------[ door ]--------------------+        |
//   ~~~ ==========|  porch (paint, windows, planks)            |
//                 +---------------------------ladder---board---+
//                               the sea to swim in
export type XZ = [number, number]
/** [x0, x1, z0, z1] */
export type Rect = [number, number, number, number]

/** The room inside (between the walls' inner faces). */
export const ROOM: Rect = [-5.7, 5.7, -4.57, 1.8]
export const WALL_H = 2.6
export const WALL_T = 0.16
/** The front wall's middle line. */
export const FRONT_Z = ROOM[3] + WALL_T / 2
/** The roof: how high its ridge is over the walls, how far it hangs over them. */
export const RIDGE_H = 1.88
export const EAVE = 0.5
/** The door in the front wall, and the two windows beside it (x middle, y middle, width, height). */
export const DOOR = { x: 0, w: 1.7, h: 2.1 }
export const WINDOWS = [
  { x: -3.32, y: 1.5, w: 1.95, h: 1.15 },
  { x: 3.32, y: 1.5, w: 1.95, h: 1.15 },
]

/** Deep enough to run about on: 4.6 m from the wall to the rail, with everything that stands on it at its edges. */
export const PORCH: Rect = [-7.8, 9.1, 1.8, 6.4]
export const SIDE: Rect = [ROOM[1], PORCH[1], ROOM[2], 1.8]
export const JETTY: Rect = [-13.2, PORCH[0], 2.7, 5.0]
/** The little sand island at the jetty's end. */
export const ISLET = { x: -17, z: 3.2, r: 4.4 }
export const DECKS: Rect[] = [PORCH, SIDE, JETTY]

/** The sea's top, how deep she floats in it, and its sandy bed. */
export const SEA_Y = -1.15
export const SWIM_Y = SEA_Y - 0.44
export const BED_Y = -3.3
/** Where she may swim. */
export const SWIM: Rect = [-7.2, 13.2, 6.9, 13.9]

/** The diving board (its root on the deck, its tip over the sea) and the ladder up. */
export const BOARD = { x: 7.7, z0: 5.9, z1: 8.2, y: 0.42 }
export const BOARD_AT: XZ = [7.7, 5.1]
export const LADDER = { x: 4.2, z: PORCH[3] }
export const LADDER_DECK: XZ = [4.2, 5.95]
export const LADDER_SEA: XZ = [4.2, 7.3]
/** Where a dive or a cannonball lands. */
export const DIVE_AT: XZ = [7.7, 9.8]

/** Dad's coffee run, round and round the porch. */
export const ZOOM_LOOP: XZ[] = [[-4.4, 3.0], [7.4, 3.4], [7.4, 4.4], [-4.4, 4.6], [-4.4, 5.6], [3.0, 5.6], [7.2, 3.2], [-2.4, 2.9], [-4.4, 5.2], [2.4, 3.6], [-4.4, 3.0]]
/** Mom and Dad's bench: its middle, how far along it each of them sits, and where Kaylee stands to talk to them. */
export const BENCH = { x: -6.85, z: 2.6, face: 30, w: 1.55, seat: 0.51 }
const along = (d: number): XZ => [BENCH.x + Math.cos((BENCH.face * Math.PI) / 180) * d, BENCH.z - Math.sin((BENCH.face * Math.PI) / 180) * d]
export const MOM_SEAT = along(-0.38)
export const DAD_SEAT = along(0.38)
export const BENCH_AT: XZ = [-5.8, 3.7]

// ---------------------------------------------------------------- fixing the house

export const JOBS = ['deck', 'roof', 'paint', 'windows'] as const
export type Job = (typeof JOBS)[number]

/** The planks missing from the porch (x middle); each runs from z0 to z1. */
export const GAPS = [-3.9, -2.45, 1.55, 2.75, 4.2]
export const GAP = { w: 0.46, z0: 2.35, z1: 4.55 }

/** The five holes in the roof's front slope: their shape, how far along the ridge, how far down the slope (m). */
export const HOLES = [
  { shape: 'heart', x: -2.7, d: 2.9 },
  { shape: 'star', x: -1.35, d: 1.7 },
  { shape: 'moon', x: 0, d: 2.9 },
  { shape: 'flower', x: 1.35, d: 1.7 },
  { shape: 'round', x: 2.7, d: 2.9 },
] as const
export type Shape = (typeof HOLES)[number]['shape']

/** The bulbs of the string lights along the porch. */
export const BULBS = 11

// ---------------------------------------------------------------- living in it

/** The kitchen's fixed things along the back wall. */
export const FRIDGE = { x: -5.1, z: -4.09, w: 0.95, d: 0.8, h: 1.95 }
export const COUNTER = { x0: -4.52, x1: -2.1, z: -4.15, d: 0.78, h: 0.86 }
export const COFFEE = { x: -3.85, z: COUNTER.z }
export const SINK = { x: -2.65, z: COUNTER.z }
export const FRIDGE_AT: XZ = [-3.95, -3.27]
export const COFFEE_AT: XZ = [-3.05, -3.32]
/** The kitchen's floor, kept clear of furniture. */
export const KITCHEN: Rect = [ROOM[0], COUNTER.x1 + 0.1, ROOM[2], -2.97]

/** The half-height wall between the living room and the bedroom. */
export const DIVIDER = { x: 1.85, z0: ROOM[2], z1: -1.67, h: 1.15, t: 0.12 }

export const SHOWER = { x: 8.35, z: -3.7 }
export const SHOWER_AT: XZ = [8.35, -3.45]
/** The hammock hangs on the islet. */
export const HAMMOCK = { x: -17.2, z: 2.0, len: 2.3 }
export const HAMMOCK_AT: XZ = [-17.2, 3.0]
export const RADIO = { x: 8.5, z: 2.3 }
/** The paint tins wait along the house's side wall (x, z of the first; a step along each way), out of her way. */
export const TINS = { x: 6.2, z: -0.1, dx: 0.54, dz: 0.56, cols: 2 }

/** Furniture she can restyle and move: where it starts, which way it faces (quarter turns), its footprint. */
export const ITEMS = {
  rug: { x: -2.37, z: -0.12, r: 0, w: 2.4, d: 1.7, flat: true },
  sofa: { x: 0.25, z: -3.94, r: 0, w: 1.9, d: 0.95 },
  table: { x: -2.3, z: -0.41, r: 0, w: 0.95, d: 0.95 },
  tv: { x: -5.09, z: 0.14, r: 0, w: 1.06, d: 0.95 },
  bed: { x: 4.59, z: -3.4, r: 0, w: 1.6, d: 2.2 },
  lamp: { x: 3.05, z: -4.14, r: 0, w: 0.5, d: 0.5 },
  tank: { x: 4.92, z: 0.72, r: 0, w: 1.2, d: 0.6 },
  shelf: { x: 2.85, z: -1.5, r: 0, w: 1.15, d: 0.45 },
  plant: { x: 5.34, z: -1.02, r: 0, w: 0.55, d: 0.55 },
  // ---- from the moving box, one surprise after another ----
  teddy: { x: -0.84, z: -2.23, r: 0, w: 0.7, d: 0.6 },
  slide: { x: -3.85, z: -1.87, r: 0, w: 0.7, d: 1.5 },
  gum: { x: -5.21, z: -2.1, r: 0, w: 0.5, d: 0.5 },
  castle: { x: 2.78, z: 1.09, r: 0, w: 0.9, d: 0.7 },
  disco: { x: 0.6, z: -1.39, r: 0, w: 0.6, d: 0.6 },
  beanbag: { x: -3.13, z: 1.22, r: 0, w: 0.85, d: 0.85 },
} as const satisfies Record<string, { x: number; z: number; r: number; w: number; d: number; flat?: boolean }>
export type ItemId = keyof typeof ITEMS
export const ITEM_IDS = Object.keys(ITEMS) as ItemId[]
/** The slide needs more floor in front than its own footprint: how far from its middle she lands and hops off. */
export const SLIDE_OUT = 1.15
/** How far a thing's floor reaches in front of its middle. */
export const frontOf = (id: ItemId) => (id === 'slide' ? SLIDE_OUT + 0.3 : ITEMS[id].d / 2)
/** The room before it grew (2026-12-31), for a house saved in it. */
const OLD_ROOM: Rect = [-4.8, 4.8, -3.6, 1.8]
/** Where a thing from the old, smaller room stands in this one. Each gap grows and none shrinks (a thing by the wall
 *  stays by the wall), so whatever fitted before still does. */
export function moveOut(id: ItemId, x: number, z: number): XZ {
  const along = (v: number, a: number, b: number, k: 0 | 2) => ROOM[k] + a + ((v - a - OLD_ROOM[k]) * (ROOM[k + 1] - ROOM[k] - a - b)) / (OLD_ROOM[k + 1] - OLD_ROOM[k] - a - b)
  const { w, d } = ITEMS[id]
  return [along(x, w / 2, w / 2, 0), along(z, d / 2, frontOf(id), 2)]
}
/** What comes out of the moving box, in order. */
export const BOXED: ItemId[] = ['beanbag', 'teddy', 'gum', 'slide', 'disco', 'castle']
export const MOVING_BOX = { x: 1.20, z: 0.12 }
/** How many looks each thing (and the walls and the floor) has. */
export const STYLES = 5

// ---------------------------------------------------------------- the sea

/** The treasures on the sea bed. Each one she brings up goes on the shelf in her room. */
export const SHELLS: { x: number; z: number; kind: 'conch' | 'scallop' | 'starfish' | 'pearl' | 'crown' | 'bottle' }[] = [
  { x: 4.7, z: 9.4, kind: 'scallop' },
  { x: 7.6, z: 10.9, kind: 'starfish' },
  { x: 1.4, z: 10.1, kind: 'conch' },
  { x: 10.9, z: 8.9, kind: 'bottle' },
  { x: -1.9, z: 9.1, kind: 'pearl' },
  { x: 4.4, z: 12.3, kind: 'crown' },
]

/** The parts of the sea house that open from a link and where she stands. */
export const START: XZ = [-9.4, 3.85]
