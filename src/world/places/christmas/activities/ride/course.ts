// Santa's Sleigh Ride, the way there as numbers (no three.js, so the page and the checks can read it): a snowy lane, a
// frozen river, a flight over the village, the big tree. `s` is meters along the way (the world's -z), `lat` meters to
// the right of its middle. Presents, gates, snowmen and chimneys all stand at an (s, lat).
export const LANE_END = 205
/** Where the frozen river ends and Santa's sleigh waits. */
export const SLEIGH = 404
/** The first and last meter of the steered flight. */
export const FLY = { from: SLEIGH + 6, to: 850, y: 7.4 }
export const TREE_S = 905
/** How far from the middle she can steer, on foot and in the sleigh. */
export const RANGE = 3.1
export const FLY_RANGE = 5
/** The way's edge: snowbanks start here. */
export const HALF = 4

export const cx = (s: number) => 6 * Math.sin(s / 47)
export const dcx = (s: number) => (6 / 47) * Math.cos(s / 47)
/** The lane rolls gently up and down; the river and the square are flat. */
export const base = (s: number) => (s > 0 && s < LANE_END ? 1.1 * (1 - Math.cos((s / LANE_END) * Math.PI * 6)) : 0)

/** The same scatter every time (the trees, the houses, the snow). */
export function rng(seed: number) {
  let a = seed >>> 0
  return () => ((a = (a * 1664525 + 1013904223) >>> 0) / 4294967296)
}

/** The ground beside the way: a snowbank, then hills that grow further out. */
export function ground(s: number, lat: number) {
  const a = Math.abs(lat)
  const bank = a < HALF ? 0 : 0.55 * Math.min(1, (a - HALF) / 1.2)
  const far = Math.max(0, a - 13)
  // Round the big tree it opens into a flat square.
  const k = Math.min(1, Math.max(0, (Math.hypot(s - TREE_S, lat) - 15) / 9))
  return base(s) + k * k * (3 - 2 * k) * (bank + Math.min(16, far * 0.16 * (1 + 0.6 * Math.sin(s / 23 + lat / 9)) + far * far * 0.0016))
}

export type WearId = 'r' | 's' | 'h' | 'a' | 'w' | 'c'
/** A pair of arches: she runs through the left one or the right one, and wears what floats in it. Both are lovely. */
export const GATES: { s: number; left: WearId; right: WearId }[] = [
  { s: 52, left: 'r', right: 's' },
  { s: 128, left: 'a', right: 'h' },
  { s: 262, left: 'w', right: 'c' },
]
export const WEAR_IDS = 'rshawc'

/** The giant cookie: one bite and she's as tall as the houses for a while. */
export const COOKIE = 322
export const GIANT_S = 7
/** The candy bridge over the river, with the toy train on it. */
export const BRIDGE = 292

/** Trails of presents that swing from side to side: s of the first, how many, from lat to lat. */
const TRAILS: [number, number, number, number][] = [
  [16, 5, -1.6, -1.6], [36, 3, 1.8, 1.8], [62, 5, 1.6, -1.8], [88, 5, -2.4, 2.4], [112, 3, 2.2, 2.2],
  [140, 5, -2, 1.2], [166, 4, 2.4, 2.4], [186, 4, 0, -2.4],
  [212, 5, -2.4, 2.4], [236, 5, 2.4, -2], [274, 4, -2.2, -2.2], [298, 5, 2, 0],
  [332, 9, -2.4, 2.4], [374, 6, 2, 0],
]
export const PRESENTS = TRAILS.flatMap(([s, n, a, b]) => Array.from({ length: n }, (_, i) => ({ s: s + i * 3.6, lat: n === 1 ? a : a + ((b - a) * i) / (n - 1) })))

/** Snowmen standing on the way (she can go round them or bop them), then the wall of them that giant her plows through. */
export const SNOWMEN: { s: number; lat: number; big?: boolean }[] = [
  { s: 44, lat: -1.6 }, { s: 80, lat: 1.9 }, { s: 104, lat: -1 }, { s: 158, lat: 2.1 }, { s: 178, lat: -2 },
  ...[340, 350, 360].flatMap((s, i) => (i % 2 ? [-2.9, 0, 2.9] : [-1.6, 1.6]).map((lat) => ({ s, lat, big: true }))),
]
/** Snowballs rolling at her down the river: where they start, and where across. */
export const SNOWBALLS = [{ s: 226, lat: 1.8 }, { s: 250, lat: -1.6 }, { s: 288, lat: 1.2 }, { s: 312, lat: -2 }]
/** Penguins skating across the river: they weave to and fro. */
export const SKATERS = [{ s: 243, lat: 0 }, { s: 281, lat: 0.6 }, { s: 380, lat: -0.5 }]

/** The houses she flies over: fly near a chimney and a present drops in. */
export const CHIMNEYS = [-1.5, 2.6, 3.6, -0.5, -4, -3, 2, 4.2, 0, -4.2, -1, 3.4, -2.6, 0].map((lat, i) => ({ s: FLY.from + 48 + i * 28.5, lat }))
/** Little gold stars in the sky between them. */
export const STARS = CHIMNEYS.slice(0, -1).flatMap((c, i) => [0.3, 0.5, 0.7].map((k) => ({ s: c.s + 28.5 * k, lat: c.lat + (CHIMNEYS[i + 1].lat - c.lat) * k })))

/** Houses along the lane and the river, outside the snowbanks. */
export const LANE_HOUSES = Array.from({ length: 34 }, (_, i) => {
  const R = rng(i * 7919 + 5)
  R()
  const side = i % 2 ? 1 : -1
  return { s: 8 + i * 12 + R() * 3, lat: side * (8.8 + R() * 1.6), look: Math.floor(R() * 6), size: 1.05 + R() * 0.3 }
}).filter((h) => Math.abs(h.s - BRIDGE) > 9 && h.s < SLEIGH - 6)

/** The sleeping village either side of the flight: a loose street of cottages, turn and turn about, and now and then one
 *  up the hill behind, so each stands in its own snow and the glowing chimneys in the middle are what she sees. */
export const VILLAGE = [-1, 1].flatMap((side) => {
  const R = rng(side < 0 ? 311 : 742)
  const out: { s: number; lat: number; look: number; size: number; yaw: number }[] = []
  for (let i = 0, s = FLY.from + (side < 0 ? 24 : 34); s < TREE_S - 26; i++, s += 20) {
    const look = i + (side < 0 ? 0 : 3)
    out.push({ s: s + R() * 5, lat: side * (12.5 + R() * 2.5), look: look % 6, size: 1 + R() * 0.25, yaw: side * -0.35 + R() * 0.4 - 0.2 })
    if (i % 2) out.push({ s: s + 9 + R() * 4, lat: side * (24 + R() * 5), look: (look + 2) % 6, size: 1 + R() * 0.2, yaw: side * -0.35 + R() * 0.4 - 0.2 })
  }
  return out
})

/** How the story starts: the wind tips the sleigh, and the presents tumble off it onto the lane. Santa comes over the
 *  houses from the right and flies on up the lane ahead of her: where he is `t` seconds in. */
export const SPILL = { run: 3.9, gone: 10.5, drop: 0.75, high: 5.4 }
/** Slow over the first presents so she sees them fall, then away up the lane faster than she runs. */
const spillS = (t: number) => 7 + 6 * t + 1.7 * Math.max(0, t - 2.8) ** 2
export function spillAt(t: number) {
  const k = Math.min(1, Math.max(0, t / 1.4))
  const s = spillS(t)
  const up = Math.max(0, t - 5)
  return { s, lat: 13 * (1 - k * k * (3 - 2 * k)), y: base(s) + SPILL.high + 3 * (1 - k) + up * up * 0.6, v: 6 + 3.4 * Math.max(0, t - 2.8) }
}
/** When the sleigh lets go of the present that lands at `s`. */
export function spillTime(s: number) {
  const t = (s - 7) / 6
  return t <= 2.8 ? t : 2.8 + (Math.sqrt(36 + 6.8 * (s - spillS(2.8))) - 6) / 3.4
}

/** The arches' posts, across from the middle of the way, and how wide they are. */
export const ARCH = { posts: [-3.55, -0.45, 0.45, 3.55], r: 0.13 } as const
/** Half of her, going between two posts. */
export const HER_R = 0.3
/** Where she may be across the way at `s`, coming from `was`: the two arches' middle posts part the way, so in the last
 *  few meters she slides round to the side she's on instead of running through a post. */
export function partWay(s: number, lat: number, was: number) {
  for (const g of GATES) {
    const d = g.s - s
    if (d < -0.7 || d > 4.5) continue
    const k = Math.min(1, (4.5 - d) / 3.4)
    const free = (ARCH.posts[2] + ARCH.r + HER_R + 0.06) * k * k * (3 - 2 * k)
    return was >= 0 ? Math.max(free, lat) : Math.min(-free, lat)
  }
  return lat
}
