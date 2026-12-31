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
export const ROOM: Rect = [-4.8, 4.8, -3.6, 1.8]
export const WALL_H = 2.6
export const WALL_T = 0.16
/** The front wall's middle line. */
export const FRONT_Z = ROOM[3] + WALL_T / 2
/** The roof: how high its ridge is over the walls, how far it hangs over them. */
export const RIDGE_H = 1.6
export const EAVE = 0.5
/** The door in the front wall, and the two windows beside it (x middle, y middle, width, height). */
export const DOOR = { x: 0, w: 1.5, h: 2.1 }
export const WINDOWS = [
  { x: -2.8, y: 1.5, w: 1.75, h: 1.15 },
  { x: 2.8, y: 1.5, w: 1.75, h: 1.15 },
]

export const PORCH: Rect = [-6.8, 7.8, 1.8, 4.9]
export const SIDE: Rect = [4.8, 7.8, -3.6, 1.8]
export const JETTY: Rect = [-13.2, -6.8, 2.7, 4.2]
/** The little sand island at the jetty's end. */
export const ISLET = { x: -17, z: 3.2, r: 4.4 }
export const DECKS: Rect[] = [PORCH, SIDE, JETTY]

/** The sea's top, how deep she floats in it, and its sandy bed. */
export const SEA_Y = -1.15
export const SWIM_Y = SEA_Y - 0.44
export const BED_Y = -3.3
/** Where she may swim. */
export const SWIM: Rect = [-6.2, 12.2, 5.4, 12.4]

/** The diving board (its root on the deck, its tip over the sea) and the ladder up. */
export const BOARD = { x: 6.5, z0: 4.4, z1: 6.7, y: 0.42 }
export const BOARD_AT: XZ = [6.5, 4.1]
export const LADDER = { x: 3.4, z: 4.9 }
export const LADDER_DECK: XZ = [3.4, 4.5]
export const LADDER_SEA: XZ = [3.4, 5.8]
/** Where a dive or a cannonball lands. */
export const DIVE_AT: XZ = [6.5, 8.3]

/** Dad's coffee run, round and round the porch. */
export const ZOOM_LOOP: XZ[] = [[-3.6, 3.0], [6.9, 3.4], [6.9, 2.9], [-3.4, 3.0], [-3.4, 4.2], [3.0, 4.2], [7.0, 3.2], [-2, 2.8], [-3.4, 4.2], [2, 3.3], [-3.5, 3.0]]
/** Mom and Dad's bench: its middle, how far along it each of them sits, and where Kaylee stands to talk to them. */
export const BENCH = { x: -5.85, z: 2.6, face: 30, w: 1.55, seat: 0.51 }
const along = (d: number): XZ => [BENCH.x + Math.cos((BENCH.face * Math.PI) / 180) * d, BENCH.z - Math.sin((BENCH.face * Math.PI) / 180) * d]
export const MOM_SEAT = along(-0.38)
export const DAD_SEAT = along(0.38)
export const BENCH_AT: XZ = [-4.9, 3.5]

// ---------------------------------------------------------------- fixing the house

export const JOBS = ['deck', 'roof', 'paint', 'windows'] as const
export type Job = (typeof JOBS)[number]

/** The planks missing from the porch (x middle); each runs from z0 to z1. */
export const GAPS = [-3.9, -2.45, 1.55, 2.75, 4.2]
export const GAP = { w: 0.46, z0: 2.35, z1: 4.55 }

/** The five holes in the roof's front slope: their shape, how far along the ridge, how far down the slope (m). */
export const HOLES = [
  { shape: 'heart', x: -2.7, d: 2.4 },
  { shape: 'star', x: -1.35, d: 1.2 },
  { shape: 'moon', x: 0, d: 2.4 },
  { shape: 'flower', x: 1.35, d: 1.2 },
  { shape: 'round', x: 2.7, d: 2.4 },
] as const
export type Shape = (typeof HOLES)[number]['shape']

/** The bulbs of the string lights along the porch. */
export const BULBS = 11

// ---------------------------------------------------------------- living in it

/** The kitchen's fixed things along the back wall. */
export const FRIDGE = { x: -4.2, z: -3.12, w: 0.95, d: 0.8, h: 1.95 }
export const COUNTER = { x0: -3.62, x1: -1.2, z: -3.18, d: 0.78, h: 0.86 }
export const COFFEE = { x: -2.95, z: -3.18 }
export const FRIDGE_AT: XZ = [-3.05, -2.3]
export const COFFEE_AT: XZ = [-2.15, -2.35]

/** The half-height wall between the living room and the bedroom. */
export const DIVIDER = { x: 1.55, z0: -3.6, z1: -0.7, h: 1.15, t: 0.12 }

export const SHOWER = { x: 7.05, z: -2.75 }
export const SHOWER_AT: XZ = [7.05, -2.5]
/** The hammock hangs on the islet. */
export const HAMMOCK = { x: -17.2, z: 2.0, len: 2.3 }
export const HAMMOCK_AT: XZ = [-17.2, 3.0]
export const RADIO = { x: 5.25, z: 2.15 }

/** Furniture she can restyle and move: where it starts, which way it faces (quarter turns), its footprint. */
export const ITEMS = {
  rug: { x: -1.9, z: 0.1, r: 0, w: 2.4, d: 1.7, flat: true },
  sofa: { x: 0.2, z: -3.0, r: 0, w: 1.9, d: 0.95 },
  table: { x: -1.9, z: -0.1, r: 0, w: 0.95, d: 0.95 },
  tv: { x: -4.2, z: 0.35, r: 0, w: 1.06, d: 0.95 },
  bed: { x: 3.75, z: -2.45, r: 0, w: 1.6, d: 2.2 },
  lamp: { x: 2.55, z: -3.2, r: 0, w: 0.5, d: 0.5 },
  tank: { x: 4.05, z: 0.85, r: 0, w: 1.2, d: 0.6 },
  shelf: { x: 2.35, z: -1.0, r: 0, w: 1.15, d: 0.45 },
  plant: { x: 4.45, z: -0.6, r: 0, w: 0.55, d: 0.55 },
  // ---- from the moving box, one surprise after another ----
  teddy: { x: -0.7, z: -1.6, r: 0, w: 0.7, d: 0.6 },
  slide: { x: -3.2, z: -1.35, r: 0, w: 0.7, d: 1.5 },
  gum: { x: -4.35, z: -1.5, r: 0, w: 0.5, d: 0.5 },
  castle: { x: 2.3, z: 1.15, r: 0, w: 0.9, d: 0.7 },
  disco: { x: 0.5, z: -0.9, r: 0, w: 0.6, d: 0.6 },
  beanbag: { x: -2.6, z: 1.25, r: 0, w: 0.85, d: 0.85 },
} as const satisfies Record<string, { x: number; z: number; r: number; w: number; d: number; flat?: boolean }>
export type ItemId = keyof typeof ITEMS
export const ITEM_IDS = Object.keys(ITEMS) as ItemId[]
/** What comes out of the moving box, in order. */
export const BOXED: ItemId[] = ['beanbag', 'teddy', 'gum', 'slide', 'disco', 'castle']
export const MOVING_BOX = { x: 1.0, z: 0.35 }
/** How many looks each thing (and the walls and the floor) has. */
export const STYLES = 5

// ---------------------------------------------------------------- the sea

/** The treasures on the sea bed. Each one she brings up goes on the shelf in her room. */
export const SHELLS: { x: number; z: number; kind: 'conch' | 'scallop' | 'starfish' | 'pearl' | 'crown' | 'bottle' }[] = [
  { x: 4.7, z: 7.9, kind: 'scallop' },
  { x: 7.6, z: 9.0, kind: 'starfish' },
  { x: 1.4, z: 8.6, kind: 'conch' },
  { x: 10.4, z: 7.4, kind: 'bottle' },
  { x: -1.9, z: 7.6, kind: 'pearl' },
  { x: 4.4, z: 10.8, kind: 'crown' },
]

/** The parts of the sea house that open from a link and where she stands. */
export const START: XZ = [-8.2, 3.45]
