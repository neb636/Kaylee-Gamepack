// Where everything is on the truck ride up Khaothong Hill, from the real place (land.ts: the road and the hill, traced
// from satellite pictures and height surveys). East is +x, north is -z, as on a map. All of it is `SCALE` of its real
// size, heights too, so the slopes and the bends are the real ones and the ride is a short one. No three.js here.
//
//   the lot     off the coast road: rows of parked cars, the waiting shelter along its north side, a cream building on
//               the east. Visitors leave their cars here and the hill's own truck takes them up
//   the road    leaves along the lot's south side and climbs east through the jungle, bends north past a few red-roofed
//               huts to a hairpin, then runs back south along the ridge
//   the top     the road bends left along the ridge and runs level beside the cafe, as in the user's photos: the jungle's red
//               bank on the left; on the right a pavilion with trees through its roof, then the long plank deck, its
//               rail, banana leaves and the bay far below; at the end a thatched hut and the path on
import { clamp, smoothstep } from '../../../../../../sdk/math'
import { Road, type RoadPoint } from '../../../trip/road/road'
import type { ClearSpot, RoadLook } from '../../../trip/road/build'
import { HEIGHTS, HILL_ROAD, LAND } from './land'

export const SCALE = 0.7
/** Half the road's width. (The real one is about 5 m across. This one is wider for its size: two trucks pass on it.) */
export const HALF = 3.4
/** The truck's side of the road (Thailand keeps left), and the side of the truck that comes down. */
export const LANE = 1.3
export const DOWN_LANE = -(HALF - 1.2)

/** The coast road runs north and south past the lot. */
export const COAST_X = -11.5

function points(): RoadPoint[] {
  const pts = HILL_ROAD.map(([x, z, y]): RoadPoint => [x * SCALE, z * SCALE, y * SCALE])
  // (The hairpin a little rounder than the real one, so the truck can swing round it.)
  const tip = pts.findIndex(([, z]) => z < -260 * SCALE)
  pts.splice(tip - 1, 4, [280.6, -174, pts[tip - 1][2]], [282.2, -184.5, pts[tip][2]], [291.5, -189, pts[tip + 1][2]], [301.5, -180, pts[tip + 2][2]])
  return [[COAST_X, 0.6, pts[0][2]], ...pts]
}
export const hillRoad = () => new Road(points(), HALF)

export const LOT_Y = HILL_ROAD[0][2] * SCALE
/** The lot's asphalt (x and z from, to). */
export const LOT = { x0: -4, x1: 31, z0: -43, z1: -8 }
export const SHELTER = { x: 14, z: -38.6, w: 23, d: 6 }
export const HOUSE = { x: 26.5, z: -21, w: 7.5, d: 15 }
/** Where the truck waits, facing west along the shelter. */
export const PARKED: [number, number] = [9.4, -31.4]
export type Who = 'kaylee' | 'ji' | 'nick'
/** Where everyone waits in the lot, behind the truck (x, z, facing). */
export const WAIT: Record<Who, [number, number, number]> = {
  kaylee: [PARKED[0] + 4.1, PARKED[1] + 1.0, -35],
  ji: [PARKED[0] + 5.3, PARKED[1] + 0.2, -25],
  nick: [PARKED[0] + 6.6, PARKED[1] + 0.7, -35],
}
/** How far across the road the truck stops at the top, and where everyone hops down . */
export const STOP_LAT = 0.9
export const DOWN: Record<Who, [number, number]> = { kaylee: [-4.9, -0.4], ji: [-5.4, -1.5], nick: [-4.4, 0.7] }
/** Then up onto the deck (the same way round): Kaylee leading, Mom and Dad either side behind her. */
export const ON_DECK: Record<Who, [number, number]> = { kaylee: [-2, -6.1], ji: [-4.7, -6.95], nick: [-4.3, -4.6] }
/** Rows of parked cars: x of each, z of the row (their noses to the north). */
export const ROWS = [
  { z: -21.4, x: [6, 9, 12, 15, 18] },
  { z: -12.6, x: [7.5, 10.5, 13.5, 19.5] },
]

/** The truck's way out of the lot: along the shelter, down past the cars, and left onto the hill's road. */
export function exitRoad(road: Road) {
  const s = road.locate(14, -1).s
  const a = road.spotAt(s - 5, LANE)
  const b = road.spotAt(s, LANE)
  const y = LOT_Y
  const path = new Road([[PARKED[0], PARKED[1], y], [5.4, -31.2, y], [2.4, -29.4, y], [0.6, -25.5, y], [0.3, -18, y], [0.4, -11, y], [2.2, -5.6, y], [a.x, a.z, a.y], [b.x, b.z, b.y]], 1.25)
  return { path, joins: s }
}

/** How far before the road's end the truck stops: level with the start of the open deck, the rest of it ahead. */
export const STOP_BACK = 23
/** The top's own axes, from where the truck stops: x on along the road, z to its right (toward the bay). The last
 *  stretch of road is straight and level, so everything up there is laid out in them. */
export function topOf(road: Road) {
  const stop = road.length - STOP_BACK
  const o = road.sampleAt(stop)
  const at = (x: number, z: number) => ({ x: o.x + o.tx * x - o.lx * z, z: o.z + o.tz * x - o.lz * z })
  const local = (x: number, z: number) => ({ x: (x - o.x) * o.tx + (z - o.z) * o.tz, z: -(x - o.x) * o.lx - (z - o.z) * o.lz })
  return { stop, y: o.y, face: Math.atan2(-o.lx, -o.lz), at, local }
}
/** The way up is a film (ride.ts) that shows three pieces of the road, not all of it: how far along the road each one
 *  starts, and how many seconds it lasts. The chase takes the double bend and the start of the steep part; the view out
 *  of the back is on the steepest straight, where the road drops away behind to the sea; and the last meters at the top
 *  (`back`: how far before the stop). */
export const CLIMB = {
  chase: { from: 112, speed: 25, dur: 4.4 },
  inside: { from: 228, speed: 17, dur: 4.8 },
  arrive: { back: 40, dur: 3 },
}
/** The chase camera: how far behind the truck, how far left of the road's middle and how high, from its first frame to
 *  its last. It follows the road itself, so it never cuts a corner through the trees. */
export const CHASE = { from: { back: 10, lat: 0.2, up: 3 }, to: { back: 6.6, lat: 2.6, up: 1.7 } }
/** The camera waiting at the top, in the top's axes (and meters above the lane): it rises a little as the truck stops. */
export const WELCOME = { from: { x: 11, z: 1.6, up: 1.3 }, to: { x: 9.5, z: 2.4, up: 2.3 } }

/** The deck beside the road, in the top's axes (x and z from, to), the pavilion over its first part, the hut past its end. */
export const DECK = { floor: 0.2, x0: -27, x1: 18, z0: 3.75, z1: 8.9 }
/** The restaurant's open doorway, past the end of the lane where the stone path goes, facing back toward the truck. */
export const DOOR = { x: 31.6, z: 2 }
/** The restaurant itself: its front wall just past the doorway's mat. */
export const HOUSE_TOP = { x: 33, w: 8.4, d: 5, gap: 2.6 }
/** Where everyone may walk up there (x and z from, to) and how high it is: the open deck, one step down to the gravel lane
 *  on its left, and the stone path from the lane's end to the door. The lane is the only way there: the deck ends at a
 *  rail. The walk starts well past the pavilion, so the camera has room behind the family. */
export const FLOORS = [
  { id: 'deck', x0: -5.8, x1: DECK.x1 - 0.6, z0: DECK.z0, z1: DECK.z1 - 0.37, y: DECK.floor },
  { id: 'lane', x0: -5.8, x1: 24.6, z0: -3.9, z1: DECK.z0, y: 0.04 },
  { id: 'path', x0: 24.6, x1: DOOR.x + 0.2, z0: DOOR.z - 1.2, z1: DOOR.z + 1.2, y: 0.1 },
]
/** The floor under a spot, or null where nobody walks. */
export const floorAt = (x: number, z: number) => FLOORS.find((f) => x >= f.x0 && x <= f.x1 && z >= f.z0 && z <= f.z1)?.y ?? null
export const PAVILION = { x: -20.5, z: 6.5, w: 13, d: 5 }
export const HUT = { x: 23, z: 8.4, y: -0.9 }
/** The lower terrace with its white tables, down the slope among the bananas. */
export const LOWER = { x: 9, z: 19, y: -5, w: 15, d: 6 }

/** The ground up there: level under the road and the deck, falling away to the bay past the rail, and the jungle's bank
 *  going up on the left. */
function topGround(x: number, z: number, y: number, top: number) {
  if (z > 0) {
    const out = Math.max(0, z - DECK.z1)
    const low = top - 0.35 - 0.5 * Math.min(out, 24) - 0.28 * Math.max(0, out - 24)
    return out ? Math.min(y, low) : top - 0.35
  }
  // (Behind the red bank's face, which top.ts draws.)
  return x < -9 || z > -7 ? Math.min(y, top - 0.3) : Math.max(y, top + Math.min(3, (-z - 7) * 0.9 + 0.9))
}

/** The huts by the bend, and the white one above the hairpin with the solar panels behind it. */
export const HUTS: { x: number; z: number; yaw: number; roof: string; w: number }[] = [
  { x: 259.5, z: -172.5, yaw: 1.9, roof: '#B4534A', w: 5 },
  { x: 263, z: -163, yaw: 1.8, roof: '#A94B45', w: 4.4 },
  { x: 264.5, z: -151, yaw: 1.7, roof: '#BC5C4E', w: 5 },
  { x: 272.5, z: -201, yaw: 0.6, roof: '#EEF0F4', w: 4.2 },
]
export const SOLAR = { x: 254, z: -224, w: 18, d: 9 }

const G = (i: number, j: number) => HEIGHTS[clamp(j, 0, LAND.nz - 1) * LAND.nx + clamp(i, 0, LAND.nx - 1)]
/** How high the real land is (the game's meters; under the sea it's below 0). */
export function land(x: number, z: number) {
  const u = (x / SCALE - LAND.x0) / LAND.cell
  const v = clamp((z / SCALE - LAND.z0) / LAND.cell, 0, LAND.nz - 1)
  // (West of the map is all sea.)
  if (u < 0) return Math.max(-3, G(0, Math.round(v)) + u * 6) * SCALE
  const i = Math.floor(Math.min(u, LAND.nx - 1))
  const j = Math.floor(v)
  const fu = Math.min(u, LAND.nx - 1) - i
  const fv = v - j
  return ((G(i, j) * (1 - fu) + G(i + 1, j) * fu) * (1 - fv) + (G(i, j + 1) * (1 - fu) + G(i + 1, j + 1) * fu) * fv) * SCALE
}

/** 1 inside a rectangle, easing to 0 over `soft` meters outside it. */
const inside = (x: number, z: number, x0: number, x1: number, z0: number, z1: number, soft: number) =>
  1 - smoothstep(0, soft, Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1)))

/** How the land is drawn (trip/road/build.ts): the real heights, with the lot, the coast road and the turnaround flat. */
export function hillLook(road: Road): RoadLook {
  const top = topOf(road)
  // (Where the camera stands at the top, behind the truck and to the left.)
  const eye = top.at(-16, -5)
  const deck = [-23, -16, -8, 0, 8, 16].map((x) => ({ ...top.at(x, 6.5), r: 5 }))
  return {
    hills: { near: 0, far: 0 },
    trees: 0,
    seed: 27,
    jungle: true,
    signs: false,
    oneLane: '#8D8A94',
    land,
    shape: (x, z, h, d) => {
      // (Beside the road the road's own height wins: it climbs past the lot on a bank.)
      const off = smoothstep(HALF + 1.2, HALF + 5, d)
      let y = h + (LOT_Y - 0.12 - h) * inside(x, z, LOT.x0 - 1, LOT.x1 + 1, LOT.z0 - 4, LOT.z1 - 1, 10) * off
      y += (LOT_Y - 0.12 - y) * inside(x, z, COAST_X - 6, COAST_X + 7, -400, 400, 9) * (z > 4 || z < -4 ? 1 : off)
      const p = top.local(x, z)
      const k = inside(p.x, p.z, -28, 34, -14, 70, 12)
      return k ? y + (topGround(p.x, p.z, y, top.y) - y) * k : y
    },
    clears: [
      { x: 13, z: -24, r: 27 },
      { x: COAST_X, z: 0, r: 0, across: { tx: 1, tz: 0, w: 7 } },
      ...deck,
      { ...top.at(24, 5), r: 8 },
      { ...top.at(HOUSE_TOP.x + 1.5, DOOR.z), r: 7.5 },
      { ...top.at(LOWER.x - 4, LOWER.z), r: 4.5 },
      { ...top.at(LOWER.x + 4, LOWER.z), r: 4.5 },
      { ...eye, r: 7 },
      ...HUTS.map((h) => ({ x: h.x, z: h.z, r: 4.5 })),
      { x: SOLAR.x, z: SOLAR.z, r: 9 },
    ],
  }
}
/** The slope below the deck: its plants stay low, so the whole bay shows over them from the road. */
export const viewOf = (road: Road): ClearSpot[] => {
  const { stop } = topOf(road)
  return [-16, -4, 8, 23].flatMap((ds) => [
    { s: stop + ds, lat: -17, r: 13, low: 0.2 },
    { s: stop + ds, lat: -40, r: 22, low: -5 },
    { s: stop + ds, lat: -72, r: 34, low: -13 },
    { s: stop + ds, lat: -120, r: 50, low: -24 },
  ])
}
