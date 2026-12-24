// Where everything is on the truck ride up Khaothong Hill, from the real place (land.ts: the road and the hill, traced
// from satellite pictures and height surveys). East is +x, north is -z, as on a map. All of it is `SCALE` of its real
// size, heights too, so the slopes and the bends are the real ones and the ride is a short one. No three.js here.
//
//   the lot     off the coast road: rows of parked cars, the ticket station along its north side, a cream building on
//               the east. Visitors leave their cars here and the hill's own truck takes them up
//   the road    leaves along the lot's south side and climbs east through the jungle, bends north past a few red-roofed
//               huts to a hairpin, then runs back south along the ridge
//   the top     the road bends left along the ridge and runs level to the cafe, as in the user's photos and the picture
//               from the air: the jungle's bank on the left, tables under umbrellas at its foot; on the right a bed of
//               staked trees, first with the view deck behind it, then with the long thatched hall down the slope. Stone
//               slabs lead to the cafe's sign and the ivy tree. There you turn right, toward the bay: a landing, and the
//               stairs DOWN between the hall and the round hut to the terrace. The restaurant is below the lane.
import { clamp, lerp, smoothstep } from '../../../../../../sdk/math'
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
/** The ticket station (station.ts): the left end of its front, how long it is and how deep. */
export const STATION = { x: 10.5, z: -35.6, w: 19.4, d: 6 }
export const HOUSE = { x: 26.5, z: -21, w: 7.5, d: 15 }
/** Where the truck waits, facing west, past the station's front. */
export const PARKED: [number, number] = [9.4, -31.4]
/** Who rides up. (Aunt Joy isn't on the rest of the trip: she surprises them in the lot and comes to see the sunset.) */
export const WHO = ['kaylee', 'ji', 'nick', 'joy'] as const
export type Who = (typeof WHO)[number]
/** Where everyone waits in the lot, behind the truck (x, z, facing). */
export const WAIT: Record<Who, [number, number, number]> = {
  kaylee: [PARKED[0] + 4.1, PARKED[1] + 1.0, 14],
  ji: [PARKED[0] + 5.3, PARKED[1] + 0.2, 26],
  nick: [PARKED[0] + 6.6, PARKED[1] + 0.7, 18],
  joy: [PARKED[0] + 7.8, PARKED[1] + 1.1, 12],
}
/** Where Aunt Joy jumps out from: just outside the station, off to the right. */
export const JOY_FROM: [number, number] = [PARKED[0] + 12, PARKED[1] - 2]
/** How far across the road the truck stops at the top, and where everyone hops down . */
export const STOP_LAT = 0.9
export const DOWN: Record<Who, [number, number]> = { kaylee: [-4.9, -0.4], ji: [-5.4, -1.5], nick: [-4.4, 0.7], joy: [-5.8, 0.4] }
/** Then up onto the deck (the same way round): Kaylee leading, Aunt Joy beside her, Mom and Dad either side behind. (Near
 *  enough that nobody has to close up at once: Dad did, and hid her from the camera.) */
export const ON_DECK: Record<Who, [number, number]> = { kaylee: [-1.6, -7.2], ji: [-4.1, -8], nick: [-2.9, -6], joy: [-2.2, -8.2] }
/** Rows of parked cars: x of each, z of the row (their noses to the north). The front row stops short of the lot's camera. */
export const ROWS = [
  { z: -21.4, x: [6, 9, 12] },
  { z: -12.6, x: [7.5, 10.5, 13.5, 19.5] },
]

/** The truck's way out of the lot: past the station, down past the cars, and left onto the hill's road. */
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
  chase: { from: 112, speed: 20, dur: 5.5 },
  inside: { from: 228, speed: 13.6, dur: 6 },
  arrive: { back: 40, dur: 3.75 },
}
/** The chase camera: how far behind the truck, how far left of the road's middle and how high, from its first frame to
 *  its last. It follows the road itself, so it never cuts a corner through the trees. */
export const CHASE = { from: { back: 10, lat: 0.2, up: 3 }, to: { back: 6.6, lat: 2.6, up: 1.7 } }
/** The camera waiting at the top, in the top's axes (and meters above the lane): it rises a little as the truck stops. */
export const WELCOME = { from: { x: 11, z: 1.6, up: 1.3 }, to: { x: 9.5, z: 2.4, up: 2.3 } }

/** The view deck beside the lane, in the top's axes (x and z from, to): planks, a counter along the rail with its benches, and the bay. It goes nowhere. */
export const DECK = { floor: 0.2, x0: -6.6, x1: 8, z0: 5.3, z1: 10.4 }
/** The long wooden counter along the deck's rail, where people sit and look out (as in the user's photo): how deep it is,
 *  how high, and the row of benches pulled up to it. */
export const COUNTER = { d: 0.52, h: 1.08, bench: { z: DECK.z1 - 1.08, w: 1.75, d: 0.36, n: 6 } }
/** The waiting pavilion, back along the lane before the deck. */
export const PAVILION = { x: -20.5, z: 6.5, w: 13, d: 5 }
/** How far below the lane the restaurant's floor is, and the terrace beyond it. */
export const LOW = -2.2
export const TERRACE = { y: -2.32, x0: 20.5, x1: 34, z0: 16, z1: 22.8 }
/** The long thatched dining hall: its floor's middle, length and depth. Its ridge is about level with her eyes on the lane. */
export const HALL = { x: 17.2, z: 10.5, w: 14.6, d: 5.6, eave: 0.42, rise: 2.1 }
/** The round thatched hut on the other side of the stairs (the bar), and the white-roofed kitchen behind it. */
export const HUT = { x: 33.2, z: 12.4, r: 4.3, eave: 0.42, rise: 3.3 }
export const KITCHEN = { x: 41, z: 10.4, w: 7.5, d: 6.4 }
/** The landing off the end of the lane, and the stairs down from it toward the bay. */
export const LANDING = { y: 0.15, x0: 25, x1: 28.9, z0: 3.4, z1: 8.2 }
export const STAIRS = { x0: 25.5, x1: 28.3, z0: 8.2, z1: 12.2, n: 8 }
/** The sign at the end of the lane, facing whoever comes up it, and the great ivy tree behind it. */
export const SIGN = { x: 28.9, z: -0.7, yaw: -Math.PI / 2 + 0.08 }
export const IVY = { x: 30.9, z: 1.6, r: 0.85 }
/** The way she's taken when she taps the sign: past the truck (wide of it, so its roof never fills the picture), along the
 *  middle of the slabs, then onto the landing. */
export const WAY = [{ x: 6, z: 2.3 }, { x: 13, z: -0.4 }, { x: 23.4, z: 0.3 }, { x: 26.9, z: 4.2 }]
/** Where the walk ends: out on the terrace, the whole bay ahead. */
export const DOOR = { x: 26.9, z: 17.6 }
/** Where everyone may walk (x and z from, to) and how high it is. */
export const FLOORS = [
  { id: 'deck', x0: DECK.x0 + 0.5, x1: DECK.x1 - 0.5, z0: DECK.z0, z1: DECK.z1 - 0.5, y: DECK.floor },
  { id: 'slabs', x0: -5.8, x1: 1.9, z0: 3.4, z1: DECK.z0, y: 0.08 },
  { id: 'lane', x0: -5.8, x1: 27.4, z0: -3.9, z1: 3.4, y: 0.05 },
  { id: 'landing', x0: LANDING.x0, x1: LANDING.x1, z0: LANDING.z0, z1: LANDING.z1, y: LANDING.y },
  { id: 'stairs', x0: STAIRS.x0, x1: STAIRS.x1, z0: STAIRS.z0, z1: STAIRS.z1, y: LANDING.y },
  { id: 'foot', x0: 25.1, x1: 29.2, z0: STAIRS.z1, z1: TERRACE.z0, y: LOW },
  { id: 'terrace', x0: TERRACE.x0 + 0.5, x1: TERRACE.x1 - 0.5, z0: TERRACE.z0, z1: TERRACE.z1 - 0.5, y: TERRACE.y },
]
/** The top of the stairs' tread `i` (0: the first one down). */
export const treadY = (i: number) => LANDING.y + ((LOW - LANDING.y) * (i + 1)) / (STAIRS.n + 1)
/** The floor under a spot (the stairs' own treads), or null where nobody walks. */
export function floorAt(x: number, z: number) {
  const f = FLOORS.find((q) => x >= q.x0 && x <= q.x1 && z >= q.z0 && z <= q.z1)
  if (!f) return null
  return f.id === 'stairs' ? treadY(Math.min(STAIRS.n - 1, Math.floor(((z - STAIRS.z0) / (STAIRS.z1 - STAIRS.z0)) * STAIRS.n))) : f.y
}
/** The same without the steps, for the camera: the lane's level, a ramp down the stairs, the terrace's level. */
export const levelAt = (x: number, z: number) => (x < TERRACE.x0 ? DECK.floor : lerp(DECK.floor, LOW, smoothstep(STAIRS.z0 - 0.5, STAIRS.z1 + 0.5, z)))
/** The big patio far down the slope, with its orange bean bags (where the painting is), and the roof between it and the terrace. */
export const PATIO = { x: 9, z: 23, y: -6.8, w: 19, d: 7 }
export const MIDDLE = { x: 27, z: 27, y: -4.4, w: 14, d: 5.5 }

/** How far left of the lane the jungle's bank starts: further back behind the tables. */
export const bankAt = (x: number) => -4.75 - 2.5 * smoothstep(8, 10.5, x) * (1 - smoothstep(21.5, 24.5, x))
/** The bed on the lane's right: flat in front of the deck, then a green slope down to the back of the hall. */
export const BED = { x0: 2.6, x1: 40, z0: 3.45 }
export const bedEnd = (x: number) => lerp(DECK.z0, 8, smoothstep(8, 10, x))
export function bedY(x: number, z: number) {
  const u = clamp((z - BED.z0) / (bedEnd(x) - BED.z0), 0, 1)
  return 0.06 + 0.13 * Math.sin(Math.min(1, u * 2.5) * Math.PI * 0.5) - smoothstep(8, 10, x) * 2.35 * smoothstep(0.12, 1, u)
}

/** The ground up there: level under the lane and the deck, falling away to the bay past the rail; past the deck, a shelf
 *  lower down for the restaurant (top.ts draws the slope to it); and the jungle's bank going up on the left. */
function topGround(x: number, z: number, y: number, top: number) {
  if (z > 0) {
    const fall = (out: number, k: number) => k * clamp(out, 0, 14) + 0.35 * Math.max(0, out - 14)
    const deck = -0.35 - fall(z - DECK.z1, 0.8)
    const shelf = -0.35 - 2.75 * smoothstep(1.5, 6.5, z) - fall(z - lerp(13.5, 22, smoothstep(18, 21, x)), 1.2)
    const low = top + lerp(deck, shelf, smoothstep(8, 11, x))
    return z < DECK.z1 && x < 8 ? low : Math.min(y, low)
  }
  // (Behind the bank's face, which top.ts draws.)
  const back = bankAt(x) - 2.25
  return x < -9 || z > back ? Math.min(y, top - 0.3) : Math.max(y, top + Math.min(3, (back - z) * 0.9 + 0.9))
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

/** The meters of ground the plants that cast shadows are drawn by at a time (greens.ts, smallTiles). */
export const PLANT_TILE = 20

/** How the land is drawn (trip/road/build.ts): the real heights, with the lot, the coast road and the turnaround flat. */
export function hillLook(road: Road): RoadLook {
  const top = topOf(road)
  // (Where the camera stands at the top, behind the truck and to the left.)
  const eye = top.at(-16, -5)
  const deck = [-23, -16, -8, 0, 8].map((x) => ({ ...top.at(x, 6.5), r: 5 }))
  // The restaurant and everything round it, the lane's end, and the patio down the slope.
  const cafe = ([[14, -4, 5], [21, -4, 5], [27, -1, 5], [13, 10, 6], [20, 10, 6], [27, 8, 6], [33, 12, 7], [41, 10, 7], [24, 19, 6], [31, 19, 6], [4, 23, 7], [13, 23, 7], [-1, 15, 5], [6, 15, 5], [14, 17, 4], [23, 27, 5], [31, 27, 5]] as const).map(([x, z, r]) => ({ ...top.at(x, z), r }))
  return {
    hills: { near: 0, far: 0 },
    trees: 0,
    seed: 27,
    jungle: true,
    signs: false,
    oneLane: '#8D8A94',
    plantTile: PLANT_TILE,
    rootedLeaves: true,
    // (Up at the cafe the deck, the bed and the landing are the edge.)
    rails: (s) => s < top.stop - 30,
    land,
    shape: (x, z, h, d) => {
      // (Beside the road the road's own height wins: it climbs past the lot on a bank.)
      const off = smoothstep(HALF + 1.2, HALF + 5, d)
      let y = h + (LOT_Y - 0.12 - h) * inside(x, z, LOT.x0 - 1, LOT.x1 + 1, LOT.z0 - 4, LOT.z1 - 1, 10) * off
      y += (LOT_Y - 0.12 - y) * inside(x, z, COAST_X - 6, COAST_X + 7, -400, 400, 9) * (z > 4 || z < -4 ? 1 : off)
      const p = top.local(x, z)
      const k = inside(p.x, p.z, -28, 50, -14, 70, 12)
      return k ? y + (topGround(p.x, p.z, y, top.y) - y) * k : y
    },
    clears: [
      { x: 13, z: -24, r: 27 },
      { x: COAST_X, z: 0, r: 0, across: { tx: 1, tz: 0, w: 7 } },
      ...deck,
      ...cafe,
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
