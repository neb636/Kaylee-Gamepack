// Where everything is on the truck ride up Khaothong Hill, from the real place (land.ts: the road and the hill, traced
// from satellite pictures and height surveys). East is +x, north is -z, as on a map. All of it is `SCALE` of its real
// size, heights too, so the slopes and the bends are the real ones and the ride is a short one. No three.js here.
//
//   the lot     off the coast road: rows of parked cars, the waiting shelter along its north side, a cream building on
//               the east. Visitors leave their cars here and the hill's own truck takes them up
//   the road    leaves along the lot's south side and climbs east through the jungle, bends north past a few red-roofed
//               huts to a hairpin, then runs back south along the ridge
//   the top     a gravel turnaround with a long waiting pavilion on the left, and the path on to the cafe
import { clamp, smoothstep } from '../../../../../../sdk/math'
import { Road, type RoadPoint } from '../../../trip/road/road'
import type { ClearSpot, RoadLook } from '../../../trip/road/build'
import { HEIGHTS, HILL_ROAD, LAND } from './land'

export const SCALE = 0.7
/** Half the road's width. (The real one is about 5 m across. Hers is wider for its size: room to steer.) */
export const HALF = 3.4
/** Her side of the road (Thailand keeps left), and how far to either side the truck may go. */
export const LANE = 1.3
export const SWAY = HALF - 1.15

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
/** How far across the road the truck stops at the top, and where everyone hops down (along from the truck, across the road). */
export const STOP_LAT = 0.9
export const DOWN: Record<Who, [number, number]> = { kaylee: [-5.5, 1.3], ji: [-5.9, 2.7], nick: [-4.3, 0.6] }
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

/** The turnaround at the top: the road's last meters. */
export const STOP_BACK = 9
export function topOf(road: Road) {
  const stop = road.length - STOP_BACK
  // The pavilion on the left (south) of the truck, its long open side to the road.
  const pavilion = road.spotAt(road.length - 8, HALF + 5.4)
  const end = road.sampleAt(road.length)
  return { stop, pavilion, y: end.y, end }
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
  const { x: px, z: pz } = top.pavilion
  // (Where the camera stands to look at the pavilion, across the road from it.)
  const eye = road.spotAt(top.stop - 13, -11)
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
      return y + (top.y - 0.1 - y) * inside(x, z, px - 15, px + 9, pz - 4, pz + 4, 9)
    },
    clears: [
      { x: 13, z: -24, r: 27 },
      { x: COAST_X, z: 0, r: 0, across: { tx: 1, tz: 0, w: 7 } },
      { x: px - 3, z: pz - 1, r: 10 },
      { x: px - 13, z: pz - 1, r: 6 },
      { x: top.end.x, z: top.end.z, r: 9 },
      { x: eye.x, z: eye.z, r: 11 },
      ...HUTS.map((h) => ({ x: h.x, z: h.z, r: 4.5 })),
      { x: SOLAR.x, z: SOLAR.z, r: 9 },
    ],
  }
}
/** Nothing more to keep clear by road. */
export const CLEAR: ClearSpot[] = []
