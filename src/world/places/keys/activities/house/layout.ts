// The beach house on Flamingo Key, in meters: one source of truth for what's built, where she can walk, what she can tap
// and where she stands to use it. Pure data (no three.js).
//
// Axes: +x is right as seen from the sea, +y up, +z toward the sea (and the camera). The sea's surface is y = 0. The house
// stands on stilts, its floor at FLOOR, wide open toward the porch and the sea like a dollhouse.
//
//        x -8.4      -5                                               7.4
//   z -4.2 +----------+----------------------------------------------+
//          | bath     | coffee | Noodle | paint wall | wardrobe | bed |
//          | house    |        | 's tree|            |          |     |
//   z 0    +==front===+   (open)                                      +
//          | porch       radio     stairs        railing      ladder |
//   z 2.2  +-------------------[ ]------------------------------------+
//             lifting   sand    foot                 sea . . . . . . .
import type { XZ } from '../../../../engine3d/nav'

export const FLOOR = 1.5
export const ROOM = { x0: -5, x1: 7.4, z0: -4.2, z1: 0 }
export const WING = { x0: -8.4, x1: -5 }
export const PORCH = { x0: -8.4, x1: 7.4, z0: 0, z1: 2.2 }
export const WALL_H = 2.6

/** The tin roof over the main room: the ridge runs along x, its front half slopes down toward the sea. */
export const ROOF = { x0: -5.3, x1: 7.7, eaveZ: 0.8, backZ: -4.8, ridgeZ: -2, eave: FLOOR + 2.6, slope: 0.5 }
/** The front half's height at z. */
export const roofAt = (z: number) => ROOF.eave + (ROOF.eaveZ - z) * ROOF.slope
export const RIDGE = roofAt(ROOF.ridgeZ)

/** Stairs from the porch down to the sand. */
export const STAIRS = { x: -1.2, w: 1.5, z0: PORCH.z1, z1: 4.4, n: 6 }
/** Which step is loose until she fixes it (counted from the top). */
export const LOOSE_STEP = 3
export const LADDER = { x: 6.75, z: 1.45 }
/** The painted chute down the tin roof, and where it drops her in the sea. */
export const SLIDE = { x: 4.4, w: 1.1, from: [4.4, -1.6] as XZ, lands: [4.7, 9.4] as XZ }
/** The spyglass on the ridge. */
export const SPYGLASS: XZ = [1.7, -1.7]

/** The back of the main room, left to right: x middles, and how much room each thing takes. */
export const COFFEE = { x: -3.75, z: -3.8, w: 2, d: 0.62, h: 0.92, stand: [-3.75, -2.95] as XZ }
export const TREE = { x: -1.95, z: -3.3, r: 0.42, stand: [-2.95, -2.7] as XZ }
/** The wardrobe's middle at the floor; it faces the porch. Her rug is on its right (wardrobe/plugin.ts places it). */
export const WARDROBE = { x: 3.45, z: -3.86, turn: 0 }
export const BED = { x: 6.3, z: -3.4, w: 2, d: 1.25, h: 0.5, stand: [5.6, -2.25] as XZ }
export const RADIO = { x: -4.35, z: 0.6, h: 0.7, stand: [-3.55, 1.2] as XZ, rug: { x: -3.35, z: 1.15, r: 0.62 } }
export const LIFT = { x: -5.6, z: 6, stand: [-5.6, 6] as XZ }
/** Where the pelican sits, and where a parcel lands. */
export const PERCH = { x: 8.5, y: 1.75, z: 3 }
/** The porch's posts, and how thick they are at her height. */
export const POSTS = { xs: [-4.95, STAIRS.x - 1.05, STAIRS.x + 1.05 + 2.3, ROOM.x1 - 0.1], z: 0.62, r: 0.08 }
/** Noodle's eggs, on a stool by her tree. */
export const STOOL = { x: TREE.x + 0.66, z: TREE.z + 0.82, r: 0.27 }
/** Three flamingos on the wet sand. */
export const BIRDS = [{ x: -0.5, z: 9.8, s: 1, face: 0.5 }, { x: 0.7, z: 9.3, s: 0.86, face: -0.6 }, { x: 1.7, z: 9.9, s: 1.06, face: -0.2 }]
export const PARCEL: XZ = [0.6, 0.35]

/** The walls she paints: the middle of each one's bottom edge, its size, and where she stands. All face the sea. */
export const WALLS = {
  room: { x: 0.62, y: FLOOR + 0.42, z: ROOM.z0 + 0.12, w: 3.1, h: 2.05, stand: [2.42, -3.05] as XZ },
  bed: { x: 6.3, y: FLOOR + 1.12, z: ROOM.z0 + 0.12, w: 1.96, h: 1.4, stand: [5.15, -2.2] as XZ },
  front: { x: -6.7, y: FLOOR + 0.42, z: 0.09, w: 3.1, h: 2.05, stand: [-5.2, 1.1] as XZ },
} as const
export type WallId = keyof typeof WALLS
export const WALL_IDS = Object.keys(WALLS) as WallId[]

/** What's broken when she gets the house: where each piece goes, and where it has fallen (middles). */
export const stepAt = (i: number): [number, number, number] => {
  const k = (i + 0.5) / STAIRS.n
  return [STAIRS.x, FLOOR - (FLOOR - 0.35) * ((i + 1) / (STAIRS.n + 1)), STAIRS.z0 + (STAIRS.z1 - STAIRS.z0) * k]
}
export const FIXES = {
  step: { at: stepAt(LOOSE_STEP), fallen: [-2.75, 0.62, 4.3] as [number, number, number], stand: [-0.3, 4.85] as XZ, floor: 'ground' },
  rail: { at: [2.5, FLOOR + 0.42, PORCH.z1 - 0.06] as [number, number, number], fallen: [1.0, FLOOR + 0.13, 1.5] as [number, number, number], stand: [3.85, 1.35] as XZ, floor: 'house' },
  roof: { at: [-1.4, roofAt(-0.6) + 0.03, -0.6] as [number, number, number], fallen: [0.35, roofAt(0) + 0.05, 0] as [number, number, number], stand: [-2.7, -0.7] as XZ, floor: 'roof' },
} as const
export type FixId = keyof typeof FIXES
export const FIX_IDS = Object.keys(FIXES) as FixId[]
export type FloorId = 'ground' | 'house' | 'roof'

// ---------------------------------------------------------------- the land

const ease = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return k * k * (3 - 2 * k)
}
/** Where the front shore runs: a wide beach left of the stairs, and a cove that comes in under the porch's right end. */
const frontShore = (x: number) => 9 - 4.7 * ease(-0.4, 3.6, x) - 17 * ease(8, 17, x) - 9 * ease(-11, -22, x)
/** Meters to the shore: positive at sea, negative on land. */
export function shoreAt(x: number, z: number) {
  const s = (frontShore(x + 0.05) - frontShore(x - 0.05)) / 0.1
  const front = (z - frontShore(x)) / Math.hypot(1, s)
  const back = Math.hypot(x * 0.8, z + 6) - 24
  return Math.max(front, back)
}
/** The ground's height (negative under the sea). */
export function groundAt(x: number, z: number) {
  const s = shoreAt(x, z)
  return s > 0 ? -Math.min(2.4, 0.19 * s + 0.002 * s * s) : Math.min(0.42, -s * 0.13)
}
/** She floats from this deep, and may swim this far from the sand. */
export const SWIM = { deep: 0.48, far: 15 }
export const GROUND_BOX = { x0: -13, x1: 20, z0: 2.5, z1: 25 }
