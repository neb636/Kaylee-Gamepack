// The Nan trip's four roads, as data in meters (plan: nan-trip.md in git history, "The mountain road"). Same verb on each
// (steer the Pajero), and each one deepens it:
// - city: the village lane into Nan town, past its shops, over the river, the school and the little market, and up the
//   hill; short; songthaews and scooters.
// - valley: through the rice fields of Pua to the mushroom farm; chickens on the road, a songthaew coming the other
//   way (keep left!), a buffalo that ambles across (Mom stops for it).
// - sky: up Doi Phu Kha in steep S-bends, into the cloud (white all round, the headlights on) and out above it into the
//   sunshine, with blind bends (beep before the bend, and the car coming beeps back)
//   and a monkey on the rail.
// - three: the hairpins down to Santi Suk (count the bends: one, two, three); from the viewpoint at the end the road
//   below is a giant 3.
// On each drive the weather (rain, sun or cloud) and who's on the road are rolled afresh (rollDrive): the roads stay the
// same, the traffic and the animals move about and change, and a link can state the weather (`weather`).
// Pure (no three.js). Control points are [x, z, y]; for the 3, z runs
// down the page as you look at it from above (the top of the 3 is at -z).
import { Road, type RoadPoint } from '../../../trip/road/road'
import type { ClearSpot, RoadLook } from '../../../trip/road/build'
import type { MoverKind, MoverPlan, TrafficPlan } from '../../../trip/road/traffic'

export const ROAD_IDS = ['city', 'valley', 'sky', 'three'] as const
export type RoadId = (typeof ROAD_IDS)[number]
export const WEATHERS = ['rain', 'sun', 'cloud'] as const
export type Weather = (typeof WEATHERS)[number]
export type LandmarkKind = 'market' | 'mushrooms' | 'cafe' | 'salt' | 'viewpoint' | 'raceground'

export interface NanRoad {
  id: RoadId
  icon: string
  /** For Dad (the end card's buttons say it out loud with pictures). */
  name: string
  road: Road
  look: RoadLook
  /** The weathers this road can have (one is rolled for each drive; the first is the most likely). */
  weather: Weather[]
  /** Who can be rolled onto the road as extra oncoming traffic. */
  extras: MoverKind[]
  /** The cloud she drives into (heights in meters). */
  cloud?: { y0: number; y1: number }
  traffic: TrafficPlan
  /** Blind bends (s of each bend), with a car coming round. */
  blind: number[]
  /** The bends she counts (the 3). */
  count: number[]
  /** What's at the end of the road. */
  landmark: LandmarkKind
}

/** Half the road's width: two lanes of four meters (a toy's proportions, room to steer). */
export const HALF = 4
/** Her lane's middle: on the left (Thailand keeps left). */
export const LANE_LAT = HALF / 2

function city(): NanRoad {
  const points: RoadPoint[] = [[0, -20, 1.4], [0, 0, 1.1], [3, 40, 0.4], [1, 70, 0.8], [-2, 95, 0.8], [-5, 125, 1.1], [-2, 160, 2.3], [8, 195, 4], [14, 225, 5.2], [14, 250, 5.4]]
  const road = new Road(points, HALF)
  const at = (i: number) => road.sOfPoint(i)
  return {
    id: 'city',
    icon: '🧺',
    name: 'Nan town to the market',
    road,
    // The village lane into Nan town (lane.ts, from the user's photos): shops, the school, the hamlet up the hill, green
    // hills close behind the houses.
    look: {
      hills: { near: 0.3, far: 24 },
      wall: 34,
      river: { s: (at(3) + at(4)) / 2, width: 18 },
      trees: 120,
      seed: 11,
      jungle: true,
      lane: true,
    },
    // (Grey and green: Nan in the rainy season. A link can still ask for sun.)
    weather: ['cloud', 'rain'],
    extras: ['songthaew', 'scooter'],
    traffic: {
      movers: [
        { kind: 'songthaew', when: 10, from: 110, speed: 5 },
        { kind: 'scooter', when: 70, from: 175, speed: 5.5 },
        { kind: 'songthaew', when: 120, from: 225, speed: 5 },
      ],
      buffalo: [],
      chickens: [at(2)],
      monkeys: [],
    },
    blind: [],
    count: [],
    landmark: 'market',
  }
}

function valley(): NanRoad {
  const points: RoadPoint[] = [[0, -20, 0], [0, 0, 0], [6, 40, 0.5], [22, 80, 1], [28, 120, 1.5], [18, 160, 2], [0, 195, 2.5], [-12, 235, 3], [-10, 275, 3.5], [5, 315, 4], [25, 350, 5], [32, 390, 6], [25, 430, 7], [15, 460, 7], [12, 490, 7]]
  const road = new Road(points, HALF)
  const at = (i: number) => road.sOfPoint(i)
  return {
    id: 'valley',
    icon: '🍄',
    name: 'Through the rice fields to the mushroom farm',
    road,
    // Pua's valley: paddies either side, a village by the road and more across the fields at the foot of the hills.
    look: {
      hills: { near: 0.5, far: 22 },
      wall: 55,
      paddies: true,
      trees: 260,
      seed: 23,
      jungle: true,
      middle: 'dashed',
      // (By the village and just before the farm; the rice keeps the rest.)
      garden: [
        { kind: 'hedge', from: 163, to: 176, lat: -(HALF + 5), size: 1.05, bloom: 0.5 },
        { kind: 'hedge', from: 188, to: 204, lat: -(HALF + 5), size: 1.1, bloom: 0.5 },
        { kind: 'bananas', s: 159, lat: -(HALF + 7) },
        { kind: 'spiky', s: 177, lat: -(HALF + 7.5) },
        { kind: 'palm', s: 192, lat: -(HALF + 9) },
        { kind: 'bananas', s: 209, lat: -(HALF + 7) },
        { kind: 'hedge', from: 474, to: 488, lat: HALF + 5, size: 1, bloom: 0.4 },
        { kind: 'bananas', s: 470, lat: HALF + 8 },
        { kind: 'palm', s: 480, lat: HALF + 10 },
      ],
      villages: [
        { s: at(5), side: -1, n: 4, near: 14, far: 30 },
        { s: at(3), side: 1, n: 3, near: 78, far: 110 },
        { s: at(10), side: 1, n: 6, near: 78, far: 125 },
        { s: at(12), side: -1, n: 4, near: 80, far: 120 },
      ],
    },
    weather: ['cloud', 'rain', 'sun'],
    extras: ['songthaew', 'scooter', 'tuktuk'],
    traffic: {
      movers: [
        { kind: 'songthaew', when: at(3), from: at(6) + 10, speed: 6 },
        { kind: 'scooter', when: at(8), from: at(11), speed: 6 },
      ],
      buffalo: [at(8)],
      chickens: [at(3) + 10, at(11)],
      monkeys: [],
    },
    blind: [],
    count: [],
    landmark: 'mushrooms',
  }
}

function sky(): NanRoad {
  // Switchbacks up the mountain's face, climbing about a meter in every six, into the cloud and above it.
  const points: RoadPoint[] = [
    [0, -20, 0], [0, 0, 0], [5, 35, 5], [25, 60, 10], [50, 72, 15],
    [68, 88, 20], [62, 112, 25], [38, 124, 30], [8, 130, 35], [-20, 140, 40],
    [-36, 160, 45], [-31, 184, 50], [-8, 198, 55], [22, 206, 60], [48, 220, 65],
    [60, 244, 70], [50, 266, 75], [25, 280, 80], [0, 292, 85], [-15, 315, 88],
    [-18, 345, 91], [-14, 378, 92],
  ]
  const road = new Road(points, HALF)
  const at = (i: number) => road.sOfPoint(i)
  return {
    id: 'sky',
    icon: '☁️',
    name: 'Up Doi Phu Kha into the clouds',
    road,
    // Doi Phu Kha: deep wet forest all the way up, a few houses and their gardens at the foot.
    look: {
      hills: { near: 8, far: 34 },
      wall: 70,
      trees: 420,
      seed: 37,
      jungle: true,
      middle: 'solid',
      villages: [{ s: at(1), side: -1, n: 3, near: 16, far: 34 }],
      // (The village's, then a flowering thicket at three level spots on the way up. None at the blind bends.)
      garden: [
        { kind: 'hedge', from: 14, to: 34, lat: -(HALF + 5), size: 1.05, bloom: 0.5 },
        { kind: 'bananas', s: 39, lat: -(HALF + 7) },
        { kind: 'spiky', s: 21, lat: -(HALF + 8) },
        { kind: 'palm', s: 36, lat: -(HALF + 9.5) },
        { kind: 'hedge', from: 24, to: 36, lat: HALF + 5.2, size: 1, bloom: 0.4 },
        { kind: 'hedge', from: 230, to: 244, lat: HALF + 5.2, size: 1.1, bloom: 0.5 },
        { kind: 'bananas', s: 249, lat: HALF + 7 },
        { kind: 'hedge', from: 438, to: 452, lat: HALF + 5.2, size: 1.1, bloom: 0.5 },
        { kind: 'hedge', from: 552, to: 564, lat: -(HALF + 5.2), size: 1, bloom: 0.4 },
      ],
    },
    weather: ['rain', 'cloud', 'sun'],
    extras: ['scooter', 'songthaew'],
    cloud: { y0: 38, y1: 62 },
    traffic: {
      movers: [
        { kind: 'car', when: at(5) - 55, from: at(5) + 40, speed: 5, blind: at(5) },
        { kind: 'car', when: at(15) - 55, from: at(15) + 40, speed: 5, blind: at(15) },
        { kind: 'songthaew', when: at(17), from: at(21), speed: 5.5 },
      ],
      buffalo: [],
      chickens: [at(2)],
      monkeys: [{ s: at(9) + 6, side: 0 }],
    },
    blind: [at(5), at(15)],
    count: [],
    landmark: 'cafe',
  }
}

function three(): NanRoad {
  // A 3 drawn on the hill (seen from above, the top of the 3 at -z): in from the top left, round the top bowl, back in
  // to the middle in a tight hairpin, round the bigger bottom bowl and out to the lay-by at the bottom left. Downhill
  // all the way, about 70 meters.
  const arc = (cx: number, cz: number, r: number, from: number, to: number, step: number) => {
    const out: [number, number][] = []
    for (let a = from; a <= to + 1e-6; a += step) out.push([cx + r * Math.cos((a * Math.PI) / 180), cz + r * Math.sin((a * Math.PI) / 180)])
    return out
  }
  const flat: [number, number][] = [
    [-58, -36], [-48, -58],
    ...arc(0, -60, 40, -150, 90, 30),
    [-11, -18], [-17, -10], [-11, -2],
    ...arc(0, 40, 42, -90, 150, 30),
    [-46, 50], [-56, 42], [-62, 36],
  ]
  // Heights fall evenly along the way.
  let len = 0
  const cum = flat.map((p, i) => (i ? (len += Math.hypot(p[0] - flat[i - 1][0], p[1] - flat[i - 1][1])) : 0))
  const points: RoadPoint[] = flat.map(([x, z], i) => [x, z, 72 - (70 * cum[i]) / len])
  const road = new Road(points, HALF)
  // The three bends to count: the top bowl's far side, the hairpin in the middle, the bottom bowl's far side.
  const near = (x: number, z: number) => road.locate(x, z).s
  return {
    id: 'three',
    icon: '3️⃣',
    name: 'The "number 3" road, down the hairpins',
    road,
    // (Its ends bend away sharply, so from the viewpoint the road below is a 3 and nothing more.)
    look: {
      hills: { near: 4, far: 26 },
      wall: 40,
      trees: 340,
      seed: 53,
      jungle: true,
      middle: 'solid',
      runOn: 0.5,
      villages: [{ s: 30, side: -1, n: 3, near: 18, far: 36 }],
      // (Flowering thickets where the road runs level with the land beside it, and by the house at the hairpin.)
      garden: [
        { kind: 'hedge', from: 92, to: 106, lat: HALF + 5.2, size: 1.05, bloom: 0.5 },
        { kind: 'bananas', s: 111, lat: HALF + 7 },
        { kind: 'hedge', from: 154, to: 168, lat: HALF + 5.2, size: 1.1, bloom: 0.5 },
        { kind: 'hedge', from: 206, to: 216, lat: -(HALF + 5.2), size: 1, bloom: 0.5 },
        { kind: 'palm', s: 220, lat: -(HALF + 9) },
        { kind: 'spiky', s: 203, lat: -(HALF + 7.5) },
        { kind: 'hedge', from: 284, to: 298, lat: HALF + 5.2, size: 1.1, bloom: 0.5 },
        { kind: 'bananas', s: 303, lat: HALF + 7 },
        { kind: 'hedge', from: 366, to: 380, lat: HALF + 5.2, size: 1.05, bloom: 0.4 },
      ],
    },
    weather: ['sun', 'cloud', 'rain'],
    extras: ['scooter', 'songthaew'],
    traffic: {
      movers: [{ kind: 'scooter', when: near(40, -60), from: near(36.4, 19), speed: 5 }],
      buffalo: [],
      chickens: [],
      monkeys: [{ s: near(20, -94.6), side: 0 }],
    },
    blind: [],
    count: [near(40, -60), near(-17, -10), near(42, 40)],
    landmark: 'viewpoint',
  }
}

const BUILDERS: Record<RoadId, () => NanRoad> = { city, valley, sky, three }
const built = new Map<RoadId, NanRoad>()
/** A road (built once per visit). */
export function nanRoad(id: RoadId): NanRoad {
  let r = built.get(id)
  if (!r) built.set(id, (r = BUILDERS[id]()))
  return r
}

/** One drive's roll of the dice: the weather (unless the link states it) and who's on the road. */
export interface DriveRoll {
  weather: Weather
  traffic: TrafficPlan
  /** Where along the road she starts (m). */
  from: number
}

/** The weather and the traffic for one drive: the road's own plan, moved about and changed a little each time (the blind
 *  bends' cars stay, they're the beeping lesson; the valley's buffalo always crosses), with an extra on the road now and
 *  then, flocks of chickens here or there. */
export function rollDrive(id: RoadId, weather?: Weather | '', rand: () => number = Math.random, trip: { to?: string; stops?: readonly string[] } = {}): DriveRoll {
  const r = nanRoad(id)
  const len = r.road.length
  // The sky road a second time (to the café after the salt village, or the other way round): the family already
  // climbed through the cloud, so this time the drive starts up above it, on the sunny top of the road.
  const other = trip.to === 'salt' ? 'rice' : trip.to === 'rice' ? 'salt' : ''
  let from = 4
  if (id === 'sky' && r.cloud && other && trip.stops?.includes(other)) {
    const y = r.cloud.y1 + 3
    while (from < len - 160 && r.road.sampleAt(from).y < y) from += 2
  }
  const pick = <T,>(xs: readonly T[]) => xs[Math.floor(rand() * xs.length) % xs.length]
  // (The road's usual weather a bit more often than the others.)
  const w = weather && (WEATHERS as readonly string[]).includes(weather) ? weather : rand() < 0.45 ? r.weather[0] : pick(r.weather)
  const t = r.traffic
  const movers: MoverPlan[] = t.movers.map((m) => {
    if (m.blind !== undefined) return m
    const d = (rand() - 0.5) * 30
    return { ...m, kind: rand() < 0.5 ? m.kind : pick(r.extras), when: clampS(m.when + d, len), from: clampS(m.from + d, len), speed: m.speed * (0.85 + rand() * 0.3) }
  })
  // Now and then one more coming the other way, somewhere clear of the blind bends.
  if (rand() < 0.6) {
    const when = 30 + rand() * (len - 140)
    if (!r.blind.some((b) => Math.abs(b - when - 45) < 50)) movers.push({ kind: pick(r.extras), when, from: when + 45 + rand() * 20, speed: 5 + rand() * 1.5 })
  }
  // (Only what's still ahead of where she starts.)
  const ahead = movers.filter((m) => m.when > from + 15)
  ahead.sort((a, b) => a.when - b.when)
  const chickens = t.chickens.filter(() => rand() < 0.75).map((s) => clampS(s + (rand() - 0.5) * 24, len))
  if (rand() < 0.5) chickens.push(clampS(25 + rand() * (len - 90), len))
  return {
    weather: w,
    from,
    traffic: {
      movers: ahead,
      buffalo: t.buffalo.map((s) => clampS(s + (rand() - 0.5) * 30, len)).filter((s) => s > from + 40),
      chickens: chickens.filter((s) => s > from + 20).sort((a, b) => a - b),
      monkeys: t.monkeys.filter((_, i) => i === 0 || rand() < 0.6).map((m) => ({ ...m, s: clampS(m.s + (rand() - 0.5) * 16, len) })).filter((m) => m.s > from + 20),
    },
  }
}
const clampS = (s: number, len: number) => Math.max(15, Math.min(len - 45, s))

/** Clear space for the stop, market and the shot around the parked Pajero. */
export function driveClearings(r: NanRoad) {
  const half = r.road.half
  const clear: ClearSpot[] = [{ s: r.road.length - 16, lat: half + 9, r: r.id === 'city' ? 24 : 17 }]
  // (And where the camera stands to look round at the stop, past the parked Pajero: see `shot`.)
  if (r.id !== 'three') {
    const car = r.road.spotAt(r.road.length - 14, half - 1.4)
    const l = r.road.spotAt(r.road.length - 16, half + 9)
    const yaw = Math.atan2(car.x - l.x, car.z - l.z) + 25 * Math.PI / 180
    for (let k = 6; k <= 42; k += 6) {
      const at = r.road.locate((car.x + l.x) / 2 + Math.sin(yaw) * k, (car.z + l.z) / 2 + Math.cos(yaw) * k)
      clear.push({ s: at.s, lat: at.lat, r: 8 })
    }
    // (And under its swing there, from behind the Pajero round to that spot: only low plants, or it flies through a
    // crown and the screen goes dark green. Nearer in with the iPad sideways, further out upright.)
    const c = { x: (car.x + l.x) / 2, z: (car.z + l.z) / 2 }
    const back = r.road.spotAt(r.road.length - 40, 0)
    const from = Math.atan2(back.x - c.x, back.z - c.z)
    const turn = Math.atan2(Math.sin(yaw - from), Math.cos(yaw - from))
    const N = Math.ceil(Math.abs(turn) / 0.2)
    for (let i = 0; i <= N; i++)
      for (const k of [23, 31, 39]) {
        const a = from + (turn * i) / N
        const at = r.road.locate(c.x + Math.sin(a) * k, c.z + Math.cos(a) * k)
        clear.push({ s: at.s, lat: at.lat, r: 9, low: 3.5 })
      }
  }
  return clear
}
