// The Bangkok map's ground. Bangkok is flat, so the board is one low slab of city with the Chao Phraya cut through it
// (the real river, geo.ts): its long S past the old town and Chinatown, then the big loop round Bang Krachao. The top
// is painted like a poster map printed on warm paper: the city lot after lot in soft pastels (each district leaning
// to two of them) with warm white little streets between, a short shadow beside every lot that stands up as a block
// (diorama.ts), the real main roads in white, the khlongs in blue, the parks and their lakes, Thonburi
// and the south built up too but leafy (gardens and trees speckled through their streets, thickest along the khlongs
// and out toward the edges), Bang Mot's one orchard in soft striped green, Bang Krachao's jungle inside the loop, a
// pale promenade along both banks, a long afternoon shadow behind every tower and a soft one under every toy. The river is the
// Thailand map's Sea in the Chao Phraya's own teal, foaming a thin white line along both banks.
import { BufferAttribute, BufferGeometry, CanvasTexture, Mesh, MeshToonMaterial, SRGBColorSpace } from 'three'
import type { Bag } from '../../../../../engine3d/dispose'
import { toonGradient } from '../../../../../engine3d/toon'
import { smoothstep } from '../../../../../../sdk/math'
import { distance } from '../map/field'
import { Sea } from '../map/terrain'
import { ISLANDS, KHLONGS, PARKS, ROADS, WATER, type LonLat } from './geo'
import { BOARD, CLIFF_W, DEG_M, JUNGLE, LEVEL, ll, RIVER_FAT, SKYTRAIN, SPOTS, toX, toZ, type XZ } from './layout'

/** Field cells per meter, ground mesh cells per meter, painted pixels per meter. */
const RES = 64
const MESH = 44
const TEX = 300
/** How far the field runs past the board (m). */
const PAD = 0.3

const C = {
  wet: [206, 238, 242],
  quay: [255, 238, 212],
  quayLow: [246, 212, 184],
  walk: [255, 251, 240],
  park: [178, 234, 160],
  jungle: [158, 226, 160],
  jungleDeep: [134, 212, 150],
} satisfies Record<string, [number, number, number]>

/** The Chao Phraya, as a toy: pale by the banks, a bright teal down the middle. */
const RIVER = { shallow: '#B9EEF0', mid: '#62CDE6', deep: '#41BADF', light: '#93E6F4' }
/** The Sea's bands are sized for a whole coast: the river is narrow, so its distances are stretched to fit them. */
const SEA_STRETCH = 5

/** The lakes in the parks (painted): [lon, lat, east-west radius, north-south radius (degrees)]. Lumphini's lake, and
 *  Benjakitti's long one. */
export const LAKES: [number, number, number, number][] = [
  [100.5428, 13.7302, 0.0026, 0.0012],
  [100.5578, 13.7292, 0.0015, 0.003],
]

export interface Field {
  /** Meters inside the land (negative: out on the water). */
  land(x: number, z: number): number
  /** The ground's height there (the river bed under the water). */
  height(x: number, z: number): number
  /** Meters to the nearest main road, khlong or skytrain pillar line (nothing is planted on them). */
  clear(x: number, z: number): number
  /** In a park? */
  park(x: number, z: number): boolean
  /** In Bang Krachao's jungle (inside the river's loop)? */
  jungle(x: number, z: number): boolean
  /** Meters to the nearest khlong (the trees crowd along them). */
  khlong(x: number, z: number): number
}

/** The city is a patchwork of districts: each a big soft patch of one pastel, its little streets all leaning one way
 *  (like the real street grid does, part of town by part of town). Out west in Thonburi and south past the river's loop
 *  they were orchards once; now they're built up too, only leafier (`leafy()`). Bang Mot's orange orchard is the one
 *  patch still green with rows of trees (`inOrchard()`). */
export interface District {
  x: number
  z: number
  /** Which way its streets lean (radians). */
  turn: number
  /** Which pastel it is (an index: BLOCKS here, the roofs in diorama.ts). */
  k: number
}
/** How far apart a district's little streets are (m): the houses stand in the squares between them. */
export const BLOCK = 0.085

let districts: District[] | null = null
function allDistricts() {
  if (districts) return districts
  const out: District[] = []
  let seed = 5
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280)
  const W = BOARD.x1 - BOARD.x0
  const D = BOARD.z1 - BOARD.z0
  for (let i = 0; i < 4000 && out.length < 60; i++) {
    const x = BOARD.x0 + rnd() * W
    const z = BOARD.z0 + rnd() * D
    const turn = (rnd() - 0.5) * 1.1
    if (out.some((o) => Math.hypot(o.x - x, o.z - z) < 0.62)) continue
    out.push({ x, z, turn, k: out.length })
  }
  districts = out
  return out
}
/** The district a spot is in. */
export function districtAt(x: number, z: number): District {
  const all = allDistricts()
  let best = all[0]
  let bestD = Infinity
  for (const o of all) {
    const d = (o.x - x) ** 2 + (o.z - z) ** 2
    if (d < bestD) {
      bestD = d
      best = o
    }
  }
  return best
}
/** A spot in its district's own street grid: which square it's in ([column, row]) and where in it (0..1 each way). */
export function blockOf(o: District, x: number, z: number) {
  const [c, sn] = [Math.cos(o.turn), Math.sin(o.turn)]
  const u = (x * c + z * sn) / BLOCK
  const v = (-x * sn + z * c) / BLOCK
  return { iu: Math.floor(u), iv: Math.floor(v), fu: u - Math.floor(u), fv: v - Math.floor(v) }
}
/** The middle of a square of a district's street grid. */
export function blockMid(o: District, iu: number, iv: number): XZ {
  const [c, sn] = [Math.cos(o.turn), Math.sin(o.turn)]
  const [u, v] = [(iu + 0.5) * BLOCK, (iv + 0.5) * BLOCK]
  return [u * c - v * sn, u * sn + v * c]
}

/** A spot inside a square of a district's street grid, from the square's own 0..1 coordinates. */
export function inBlock(o: District, iu: number, iv: number, fu: number, fv: number): XZ {
  const [c, sn] = [Math.cos(o.turn), Math.sin(o.turn)]
  const [u, v] = [(iu + fu) * BLOCK, (iv + fv) * BLOCK]
  return [u * c - v * sn, u * sn + v * c]
}

/** A cheap wobble (about -1..1) so painted edges aren't ruler-straight. */
const wobble = (x: number, z: number) => 0.5 * Math.sin(x * 7.3 + z * 3.1) + 0.3 * Math.sin(x * 3.7 - z * 5.9) + 0.2 * Math.sin(x * 13.1 + z * 11.3)
/** Bang Mot's orange orchard: the one patch of the old orchards left on the board, round the orchard toy. Green, with
 *  rows of trees. */
export function inOrchard(x: number, z: number) {
  const [dx, dz] = [x - SPOTS.orchard[0], z - SPOTS.orchard[1]]
  return dx * dx + dz * dz < 0.25 && Math.hypot(dx, dz) < 0.42 + wobble(x * 1.6 + 0.3, z * 1.6 - 0.8) * 0.08
}
/** A square's own number (0..1), the same every visit. */
const hashOf = (iu: number, iv: number, k: number, salt = 0) => Math.abs(Math.sin(iu * 12.9898 + iv * 78.233 + k * 37.7 + salt * 19.19) * 43758.5453) % 1

/** How far out a spot is (0..1): 0 in the middle of town, 1 at the board's west edge or its south edge. Thonburi and the
 *  south (orchards until not long ago) are built up now, but leafier the further out you go. */
export const outward = (x: number, z: number) => Math.max(smoothstep(toX(100.503), BOARD.x0 + 0.15, x), smoothstep(toZ(13.68), BOARD.z1 - 0.12, z))

/** How leafy a square must be to have a tree in its yard, or to be a garden of big trees. */
const LEAF = { yard: 0.53, lawn: 0.62 }
const leafCache = new Map<number, number>()
/** Is this square of a district's street grid leafy (a garden, a few big trees, a patch of green between the roofs)?
 *  0 if not, else how leafy (0..1). Leafy squares come in little clumps, more of them along the khlongs and further out
 *  (the real Thonburi from the air: city, speckled with green). The middle of town stays built up. */
export function leafy(o: District, iu: number, iv: number): number {
  const key = (o.k * 4096 + (iu & 2047)) * 4096 + (iv & 2047)
  const hit = leafCache.get(key)
  if (hit !== undefined) return hit
  const [x, z] = blockMid(o, iu, iv)
  const out = outward(x, z)
  // (Nearer the middle than this, no square can score high enough: paint() leans on that to skip the middle of town.)
  if (out < 0.24 || inOrchard(x, z)) {
    leafCache.set(key, 0)
    return 0
  }
  const nearKhlong = 1 - smoothstep(0.03, 0.16, buildField().khlong(x, z))
  // (Patches a few squares across, not one square here and one there: a map of confetti isn't a city.)
  const clump = 0.6 * wobble(x * 2.6 + 1.7, z * 2.6 - 0.4) + 0.4 * wobble(x * 1.1 - 3.1, z * 1.1 + 2.3)
  const score = out * 0.6 + (clump * 0.35 + nearKhlong * 0.3) * (0.25 + out * 0.75) + (hashOf(iu, iv, o.k, 1) - 0.5) * 0.2
  const v = score < LEAF.yard ? 0 : score < LEAF.lawn ? 0.3 : 1
  leafCache.set(key, v)
  return v
}
/** Is this spot of a garden square (a leafy one with a lawn) on its lawn? The lawn fills the square with round corners,
 *  short of the little streets round it, except where the next square is a garden too: there it runs on across the
 *  street into the next garden, so gardens side by side make one patch of green. */
export function lawnAt(o: District, iu: number, iv: number, fu: number, fv: number) {
  const R = 0.2
  const M = 0.065
  const du = Math.min(fu, 1 - fu)
  const dv = Math.min(fv, 1 - fv)
  const nu = fu < 0.5 ? iu - 1 : iu + 1
  const nv = fv < 0.5 ? iv - 1 : iv + 1
  const mu = leafy(o, nu, iv) > 0.5 ? 0 : M
  const mv = leafy(o, iu, nv) > 0.5 ? 0 : M
  if (du < mu || dv < mv) return false
  if (mu === 0 && mv === 0) return leafy(o, nu, nv) > 0.5 || du > M || dv > M || Math.hypot(M - du, M - dv) > M
  if (mu === 0 || mv === 0) return true
  return Math.hypot(Math.max(0, mu + R - du), Math.max(0, mv + R - dv)) < R
}
/** The big trees in a leafy square, in its own 0..1 coordinates: [u, v, radius] (one, two or three crowns). */
const crownCache = new Map<number, [number, number, number][]>()
export function crowns(o: District, iu: number, iv: number): [number, number, number][] {
  const key = (o.k * 4096 + (iu & 2047)) * 4096 + (iv & 2047)
  const hit = crownCache.get(key)
  if (hit) return hit
  const h = hashOf(iu, iv, o.k, 2)
  const n = h < 0.3 ? 1 : h < 0.75 ? 2 : 3
  const out: [number, number, number][] = []
  for (let i = 0; i < n; i++) {
    const a = hashOf(iu, iv, o.k, 3 + i)
    const b = hashOf(iu, iv, o.k, 7 + i)
    const r = n === 1 ? 0.27 : n === 2 ? 0.21 : 0.18
    out.push([n === 1 ? 0.5 + (a - 0.5) * 0.12 : 0.3 + a * 0.4, n === 1 ? 0.5 + (b - 0.5) * 0.12 : 0.26 + ((i + b * 0.6) / n) * 0.62, r * (0.85 + a * 0.3)])
  }
  crownCache.set(key, out)
  return out
}

/** The city's lots, the colors of a printed city map redone in the app's pastels: rose, blush, lavender, lilac, peach,
 *  coral, butter, mint, sky, and cream lots to keep it breathing. */
const LOT = {
  rose: [246, 176, 196],
  blush: [252, 210, 218],
  lavender: [206, 190, 242],
  lilac: [182, 160, 228],
  peach: [252, 202, 164],
  coral: [245, 160, 144],
  butter: [252, 226, 150],
  mint: [172, 226, 202],
  sky: [174, 212, 242],
  cream: [255, 240, 222],
} satisfies Record<string, [number, number, number]>
/** How far each lot's color is faded toward a light cream (0: full color, 1: all cream): a quiet print the towers and
 *  toys stand out on, not a quilt. (A light cream, not the warmer paper: the blues and lavenders would go grey.) */
const PAPER = [255, 249, 240]
const FADE = 0.6
/** A block's walls are faded this share as much as its top. */
const WALL_FADE = 0.45
/** The purples stand out most on the warm paper: they're faded further. */
const SOFTER: Partial<Record<keyof typeof LOT, number>> = { lavender: 0.14, lilac: 0.18 }
const faded = (name: keyof typeof LOT, less = 1): [number, number, number] => {
  const t = Math.min(1, FADE + (SOFTER[name] ?? 0)) * less
  return [0, 1, 2].map((j) => Math.round(LOT[name][j] + (PAPER[j] - LOT[name][j]) * t)) as [number, number, number]
}
/** Each district leans to two of the colors (its own patch you can see from far off), with the others sprinkled in. */
const MOODS: (keyof typeof LOT)[][] = [
  ['rose', 'peach'],
  ['lavender', 'sky'],
  ['butter', 'coral'],
  ['mint', 'sky'],
  ['peach', 'butter'],
  ['lilac', 'blush'],
  ['sky', 'mint'],
  ['coral', 'rose'],
]
const ANY: (keyof typeof LOT)[] = ['rose', 'blush', 'lavender', 'lilac', 'peach', 'coral', 'butter', 'mint', 'sky']
/** A lot: one, two or four squares of a district's street grid with no little street between them, in one color. */
export interface Lot {
  u0: number
  v0: number
  u1: number
  v1: number
  col: [number, number, number]
  /** Its color less faded, for its walls when it stands up as a block (diorama.ts): the light shades them, and a
   *  shaded pale pastel would go grey. */
  wall: [number, number, number]
  /** What's printed inside it: 0 nothing, 1 a paler roof, 2 thin lines (a row of houses). */
  print: number
}
/** How wide the little streets between lots are (a square is 1). */
const STREET = 0.075
const lotCache = new Map<number, Lot>()
/** The lot a square of a district's street grid belongs to. The grid goes in twos: each pair of squares by a pair is
 *  one big lot, two long ones, or four little ones (a leafy square is always a lot of its own). */
export function lotOf(o: District, iu: number, iv: number): Lot {
  const key = (o.k * 4096 + (iu & 2047)) * 4096 + (iv & 2047)
  const hit = lotCache.get(key)
  if (hit) return hit
  const [su, sv] = [Math.floor(iu / 2), Math.floor(iv / 2)]
  const [bu, bv] = [su * 2, sv * 2]
  let [u0, u1, v0, v1] = [iu, iu + 1, iv, iv + 1]
  const mode = hashOf(su, sv, o.k, 11)
  const green = [0, 1].some((a) => [0, 1].some((b) => leafy(o, bu + a, bv + b) > 0))
  if (!green) {
    if (mode < 0.3) [u0, u1, v0, v1] = [bu, bu + 2, bv, bv + 2]
    else if (mode < 0.5) [u0, u1] = [bu, bu + 2]
    else if (mode < 0.7) [v0, v1] = [bv, bv + 2]
  }
  const h = hashOf(u0, v0, o.k, 13)
  const mood = MOODS[o.k % MOODS.length]
  const name = h < 0.38 ? mood[0] : h < 0.58 ? mood[1] : h < 0.88 ? 'cream' : ANY[Math.floor(hashOf(u0, v0, o.k, 14) * ANY.length)]
  const p = hashOf(u0, v0, o.k, 15)
  const lot: Lot = { u0, v0, u1, v1, col: faded(name), wall: faded(name, WALL_FADE), print: p < 0.3 ? 1 : p < 0.55 && u1 - u0 + v1 - v0 > 2 ? 2 : 0 }
  for (let a = u0; a < u1; a++) for (let b = v0; b < v1; b++) lotCache.set((o.k * 4096 + (a & 2047)) * 4096 + (b & 2047), lot)
  return lot
}

/** The district a spot is painted in (the edges between districts wobble a little). */
export function districtPainted(x: number, z: number) {
  return districtAt(x + wobble(x * 2.2, z * 2.2) * 0.03, z + wobble(z * 2.2, x * 2.2) * 0.03)
}
/** A spot of a district's street grid (in squares) on the board. */
export function gridAt(o: District, u: number, v: number): XZ {
  return inBlock(o, 0, 0, u, v)
}
/** A lot's block: its corners on the board (inside the little streets round it), front-left first and round. */
export function lotCorners(o: District, L: Lot): XZ[] {
  const [a0, a1, b0, b1] = [L.u0 + STREET, L.u1 - STREET, L.v0 + STREET, L.v1 - STREET]
  return [gridAt(o, a0, b0), gridAt(o, a1, b0), gridAt(o, a1, b1), gridAt(o, a0, b1)]
}
/** Every lot of plain city on the board once, with its district: walked a half square apart, leaving out the water,
 *  the parks, the jungle, the orchard and the leafy squares (their trees are painted on the lot). */
export function cityLots(): { o: District; lot: Lot }[] {
  const f = buildField()
  const seen = new Set<Lot>()
  const out: { o: District; lot: Lot }[] = []
  for (let z = BOARD.z0 + BLOCK / 4; z < BOARD.z1; z += BLOCK / 2)
    for (let x = BOARD.x0 + BLOCK / 4; x < BOARD.x1; x += BLOCK / 2) {
      if (f.land(x, z) < 0.04 || f.park(x, z) || f.jungle(x, z) || inOrchard(x, z)) continue
      const o = districtPainted(x, z)
      const b = blockOf(o, x, z)
      if (leafy(o, b.iu, b.iv) > 0) continue
      const lot = lotOf(o, b.iu, b.iv)
      if (seen.has(lot)) continue
      seen.add(lot)
      out.push({ o, lot })
    }
  return out
}

const JUNGLE_M = JUNGLE.map(([lon, lat, r]) => [toX(lon), toZ(lat), r * DEG_M] as const)

// The field, worked out once a visit (it's the same every time).
let built: { field: Field; sea: Float32Array; w: number; h: number; x0: number; z0: number } | null = null

function build() {
  if (built) return built
  const x0 = BOARD.x0 - PAD
  const z0 = BOARD.z0 - PAD
  const w = Math.ceil((BOARD.x1 - BOARD.x0 + PAD * 2) * RES)
  const h = Math.ceil((BOARD.z1 - BOARD.z0 + PAD * 2) * RES)
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d', { willReadFrequently: true })!
  const px = ([lon, lat]: LonLat): [number, number] => [(toX(lon) - x0) * RES, (toZ(lat) - z0) * RES]
  const trace = (ring: LonLat[], close: boolean) => {
    g.beginPath()
    ring.forEach((p, i) => (i ? g.lineTo(...px(p)) : g.moveTo(...px(p))))
    if (close) g.closePath()
  }
  /** What's white on the canvas now, as a mask. */
  const mask = () => {
    const rgba = g.getImageData(0, 0, w, h).data
    const m = new Uint8Array(w * h)
    for (let i = 0; i < m.length; i++) m[i] = rgba[i * 4] > 127 ? 1 : 0
    return m
  }
  const clearAll = () => {
    g.fillStyle = '#000'
    g.fillRect(0, 0, w, h)
    g.fillStyle = g.strokeStyle = '#fff'
  }
  // ---- The water: the river's rings, less its islands.
  clearAll()
  for (const ring of WATER) {
    trace(ring, true)
    g.fill()
  }
  g.fillStyle = '#000'
  for (const ring of ISLANDS) {
    trace(ring, true)
    g.fill()
  }
  const wet = mask()
  const dry = new Uint8Array(wet.length)
  for (let i = 0; i < wet.length; i++) dry[i] = 1 - wet[i]
  const toWet = distance(wet, w, h)
  const toDry = distance(dry, w, h)
  const raw = new Float32Array(wet.length)
  for (let i = 0; i < raw.length; i++) raw[i] = (dry[i] ? Math.sqrt(toWet[i]) - 0.5 : 0.5 - Math.sqrt(toDry[i])) / RES - RIVER_FAT
  // Smoothed a little (the real banks are frilly with piers and docks: a toy river's are soft).
  const land = new Float32Array(raw.length)
  const tmp = new Float32Array(raw.length)
  const blur = (src: Float32Array, dst: Float32Array, step: number, n: number) => {
    for (let i = 0; i < src.length; i++) {
      let sum = 0
      let cnt = 0
      for (let k = -n; k <= n; k++) {
        const j = i + k * step
        if (j < 0 || j >= src.length) continue
        sum += src[j]
        cnt++
      }
      dst[i] = sum / cnt
    }
  }
  blur(raw, tmp, 1, 3)
  blur(tmp, land, w, 3)
  // ---- The lines nothing stands on: the main roads, the khlongs, under the skytrain.
  clearAll()
  g.lineWidth = 1.5
  for (const l of [...ROADS, ...KHLONGS, SKYTRAIN]) {
    trace(l, false)
    g.stroke()
  }
  const toLine = distance(mask(), w, h)
  // ---- The khlongs on their own (the trees crowd along them).
  clearAll()
  for (const l of KHLONGS) {
    trace(l, false)
    g.stroke()
  }
  const toKhlong = distance(mask(), w, h)
  // ---- The parks.
  clearAll()
  for (const ring of PARKS) {
    trace(ring, true)
    g.fill()
  }
  const park = mask()
  c.width = c.height = 0

  const at = (a: Float32Array, x: number, z: number) => {
    const fx0 = Math.max(0, Math.min(w - 1.001, (x - x0) * RES - 0.5))
    const fz0 = Math.max(0, Math.min(h - 1.001, (z - z0) * RES - 0.5))
    const ix = Math.floor(fx0)
    const iz = Math.floor(fz0)
    const fx = fx0 - ix
    const fz = fz0 - iz
    const i = iz * w + ix
    return (a[i] * (1 - fx) + a[i + 1] * fx) * (1 - fz) + (a[i + w] * (1 - fx) + a[i + w + 1] * fx) * fz
  }
  const cell = (x: number, z: number) => Math.max(0, Math.min(h - 1, Math.floor((z - z0) * RES))) * w + Math.max(0, Math.min(w - 1, Math.floor((x - x0) * RES)))
  const field: Field = {
    land: (x, z) => at(land, x, z),
    height: (x, z) => {
      const up = smoothstep(-CLIFF_W, 0.006, at(land, x, z))
      return LEVEL.floor + (LEVEL.land - LEVEL.floor) * up
    },
    clear: (x, z) => Math.sqrt(toLine[cell(x, z)]) / RES,
    park: (x, z) => park[cell(x, z)] === 1,
    jungle: (x, z) => at(land, x, z) > 0.02 && JUNGLE_M.some(([jx, jz, r]) => Math.hypot(x - jx, z - jz) < r + wobble(x * 3, z * 3) * 0.03),
    khlong: (x, z) => Math.sqrt(toKhlong[cell(x, z)]) / RES,
  }
  // The river's own picture: how far out from the bank each spot is.
  const sea = new Float32Array(land.length)
  for (let i = 0; i < sea.length; i++) sea[i] = Math.max(0, -land[i]) * SEA_STRETCH
  built = { field, sea, w, h, x0, z0 }
  return built
}

export function buildField(): Field {
  return build().field
}

/** The river, the size of the board: calm water, a thin white line along both banks. */
export function buildSea(bag: Bag) {
  const b = build()
  const W = BOARD.x1 - BOARD.x0
  const D = BOARD.z1 - BOARD.z0
  return new Sea(
    { data: b.sea, w: b.w, h: b.h, x0: b.x0, z0: b.z0, x1: b.x0 + b.w / RES, z1: b.z0 + b.h / RES },
    { w: W, d: D, cx: (BOARD.x0 + BOARD.x1) / 2, cz: (BOARD.z0 + BOARD.z1) / 2 },
    bag,
    RIVER,
    { rings: 0, dashes: 0 },
  )
}

export interface GroundInput {
  /** Soft shadows painted under things: [x, z, radius]. */
  shadows: [number, number, number][]
  /** Paved squares painted under the places and the big toys: [x, z, radius]. */
  plazas: [number, number, number][]
  /** The long afternoon shadows the towers throw across the map: [x, z, how wide the tower is, how tall]. */
  casts: [number, number, number, number][]
  /** Wide stretches of khlong (the floating market's): [x, z, radius east-west, radius north-south]. */
  basins: [number, number, number, number][]
  /** The city's blocks standing up off the paper (diorama.ts): their corners and how tall. Each throws a short
   *  shadow across the street. */
  blocks: { at: XZ[]; h: number }[]
}

/** Which way the afternoon shadows fall on the board (east and a little south), and how long for a meter of tower. */
const SUN = { x: 0.86, z: 0.5, len: 0.8 }
/** How long a block's shadow is for a meter of block (longer than a tower's: the blocks are low). */
const BLOCK_SUN = 1.6

// The painted top, once a visit (the same every time).
let painted: HTMLCanvasElement | null = null
let paintedFor = ''

/** The land: one mesh shaped by the field, with its painted top. */
export function buildGround(bag: Bag, input: GroundInput) {
  const f = buildField()
  const W = BOARD.x1 - BOARD.x0
  const D = BOARD.z1 - BOARD.z0
  const nx = Math.round(W * MESH)
  const nz = Math.round(D * MESH)
  const pos = new Float32Array((nx + 1) * (nz + 1) * 3)
  const uv = new Float32Array((nx + 1) * (nz + 1) * 2)
  let i = 0
  for (let r = 0; r <= nz; r++) {
    const z = BOARD.z0 + (r / nz) * D
    for (let c = 0; c <= nx; c++, i++) {
      const x = BOARD.x0 + (c / nx) * W
      pos.set([x, f.height(x, z), z], i * 3)
      uv.set([c / nx, 1 - r / nz], i * 2)
    }
  }
  const index = new Uint32Array(nx * nz * 6)
  let k = 0
  for (let r = 0; r < nz; r++)
    for (let c = 0; c < nx; c++) {
      const a = r * (nx + 1) + c
      const b = a + nx + 1
      index.set([a, b, a + 1, a + 1, b, b + 1], k)
      k += 6
    }
  const geo = bag.add(new BufferGeometry())
  geo.setAttribute('position', new BufferAttribute(pos, 3))
  geo.setAttribute('uv', new BufferAttribute(uv, 2))
  geo.setIndex(new BufferAttribute(index, 1))
  geo.computeVertexNormals()
  const key = `${input.shadows.length}/${input.plazas.length}/${input.casts.length}/${input.basins.length}/${input.blocks.length}`
  if (!painted || paintedFor !== key) {
    painted = paint(f, input)
    paintedFor = key
  }
  const tex = bag.add(new CanvasTexture(painted))
  tex.colorSpace = SRGBColorSpace
  tex.anisotropy = 4
  const mat = bag.add(new MeshToonMaterial({ map: tex, gradientMap: toonGradient() }))
  return new Mesh(geo, mat)
}

/** The districts' paper: creams and peaches close together (a map's print, not a quilt), and the orchard's greens. */
const BLOCKS: [number, number, number][] = [[255, 244, 226], [255, 238, 220], [255, 246, 214], [255, 240, 230]]
/** The leafy squares' paint: a big tree's dark rim, its leaves, its sunny top, and a garden's lawn. */
const CROWN = { rim: [118, 190, 126, 255], leaf: [156, 216, 146, 255], lit: [204, 242, 182, 255], lawn: [196, 234, 170, 255] }
/** The little streets between the lots: warm white, like the paper. */
const STREET_COL = [255, 250, 241, 255]
/** Half the width of the street where two districts meet (m). */
const SEAM = STREET * BLOCK
/** One painted pixel, in squares of the street grid. */
const PX = 1 / (BLOCK * TEX)
const ORCHARDS: [number, number, number][] = [[206, 238, 182], [215, 242, 190], [198, 234, 176]]

function paint(f: Field, { shadows, plazas, casts, basins, blocks }: GroundInput) {
  const W = BOARD.x1 - BOARD.x0
  const D = BOARD.z1 - BOARD.z0
  const w = Math.round(W * TEX)
  const h = Math.round(D * TEX)
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')!
  // The colors, worked out at half the texture's size (then drawn up smoothly: the lines go on at full size).
  const bw = Math.round(w / 2)
  const bh = Math.round(h / 2)
  const base = document.createElement('canvas')
  base.width = bw
  base.height = bh
  const bg = base.getContext('2d')!
  const img = bg.createImageData(bw, bh)
  const data = img.data
  /** Which district each spot of plain city is in (255: none: water, a park, the jungle). */
  const cells = new Uint8Array(bw * bh).fill(255)
  let o = 0
  for (let py = 0; py < bh; py++) {
    const z = BOARD.z0 + ((py + 0.5) / bh) * D
    for (let px = 0; px < bw; px++, o += 4) {
      const x = BOARD.x0 + ((px + 0.5) / bw) * W
      const d = f.land(x, z)
      const n = wobble(x * 2.2, z * 2.2)
      let col: [number, number, number]
      if (d < -CLIFF_W * 0.8) col = C.wet
      else if (d < 0) col = d < -CLIFF_W * 0.4 ? C.quayLow : C.quay
      else if (d < 0.03) col = C.walk
      else if (f.jungle(x, z)) col = n > 0.25 ? C.jungleDeep : C.jungle
      else if (f.park(x, z)) col = C.park
      else {
        // (A wobbly edge between one district and the next.)
        const dist = districtPainted(x, z)
        col = inOrchard(x, z) ? ORCHARDS[dist.k % ORCHARDS.length] : BLOCKS[dist.k % BLOCKS.length]
        cells[py * bw + px] = dist.k
      }
      data[o] = col[0]
      data[o + 1] = col[1]
      data[o + 2] = col[2]
      data[o + 3] = 255
    }
  }
  bg.putImageData(img, 0, 0)
  g.imageSmoothingEnabled = true
  g.drawImage(base, 0, 0, w, h)

  const P = ([x, z]: XZ): [number, number] => [(x - BOARD.x0) * TEX, (z - BOARD.z0) * TEX]
  const line = (pts: LonLat[]) => {
    g.beginPath()
    pts.forEach(([lon, lat], i) => (i ? g.lineTo(...P(ll(lon, lat))) : g.moveTo(...P(ll(lon, lat)))))
  }
  g.lineCap = g.lineJoin = 'round'
  let seed = 11
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280)

  // ---- Each district's little streets (pale lines, leaning its own way), the leafy squares' gardens and big trees, and
  // the orchard's rows of trees.
  {
    const over = document.createElement('canvas')
    over.width = w
    over.height = h
    const og = over.getContext('2d')!
    const oi = og.createImageData(w, h)
    const od = oi.data
    const all = allDistricts()
    const cs = all.map((d) => Math.cos(d.turn))
    const sn = all.map((d) => Math.sin(d.turn))
    /** Where on the half-size district map another district (1) or the city's edge (2: water, a park, the jungle) is
     *  next door, worked out once (the pixels near them are worked out exactly). */
    const near = new Uint8Array(bw * bh)
    for (let hy = 0; hy < bh; hy++)
      for (let hx = 0; hx < bw; hx++) {
        const k = cells[hy * bw + hx]
        let flag = 0
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            const [cx, cy] = [hx + dx, hy + dy]
            if (cx < 0 || cy < 0 || cx >= bw || cy >= bh) continue
            const n = cells[cy * bw + cx]
            if ((n === 255) !== (k === 255)) flag |= 2
            else if (n !== 255 && n !== k) flag |= 1
          }
        near[hy * bw + hx] = flag
      }
    /** The district at a spot (as the half-size map warps it) and how far it is (m) to the edge of the next one. */
    const seamAt = (x: number, z: number) => {
      const [wx, wz] = [x + wobble(x * 2.2, z * 2.2) * 0.03, z + wobble(z * 2.2, x * 2.2) * 0.03]
      let [a, b, da, db] = [0, 0, Infinity, Infinity]
      for (let j = 0; j < all.length; j++) {
        const d = (all[j].x - wx) ** 2 + (all[j].z - wz) ** 2
        if (d < da) [b, db, a, da] = [a, da, j, d]
        else if (d < db) [b, db] = [j, d]
      }
      return { k: a, d: (db - da) / (2 * Math.hypot(all[a].x - all[b].x, all[a].z - all[b].z)) }
    }
    /** How much of a pixel is past an edge d away (in squares): blended, so the leaning lots aren't jagged. */
    const cover = (d: number) => Math.min(1, Math.max(0, d / PX + 0.5))
    const last: { k: number; iu: number; iv: number; leaf: number; lot: Lot } = { k: -1, iu: 0, iv: 0, leaf: 0, lot: lotOf(all[0], 0, 0) }
    for (let py = 0; py < h; py++) {
      const z = BOARD.z0 + ((py + 0.5) / h) * D
      const row = Math.min(bh - 1, py >> 1) * bw
      for (let px = 0; px < w; px++) {
        const hx = Math.min(bw - 1, px >> 1)
        let k = cells[row + hx]
        const x = BOARD.x0 + ((px + 0.5) / w) * W
        // Near the banks (and the parks and the jungle), how much of this very pixel is city, so the lots meet the
        // promenade in a smooth line.
        let bankIn = 1
        const flag = near[row + hx]
        if (flag & 2) {
          if (f.park(x, z) || f.jungle(x, z)) continue
          bankIn = Math.min(1, Math.max(0, (f.land(x, z) - 0.03) * TEX + 0.5))
          if (bankIn <= 0) continue
          if (k === 255) k = seamAt(x, z).k
        } else if (k === 255) continue
        // Near where two districts meet, the district and how far it is to the street between them are worked out
        // for this very pixel (the district map is at half size: its edges would be stair steps).
        let seamIn = 1
        if (flag & 1) {
          const s = seamAt(x, z)
          k = s.k
          seamIn = Math.min(1, Math.max(0, (s.d - SEAM) * TEX + 0.5))
        }
        const u = (x * cs[k] + z * sn[k]) / BLOCK
        const v = (-x * sn[k] + z * cs[k]) / BLOCK
        const fu = u - Math.floor(u)
        const fv = v - Math.floor(v)
        const i = (py * w + px) * 4
        // (Only out west and down south can a square be leafy: see leafy(). Skipping the middle of town keeps this quick.)
        const out = outward(x, z) > 0.15
        if (inOrchard(x, z)) {
          // The orchard's rows: a soft stripe down every square (Bang Mot's orchards are ditch after ditch).
          const off = Math.abs(fu - 0.5)
          if (off > 0.16) continue
          od[i] = 150
          od[i + 1] = 212
          od[i + 2] = 146
          od[i + 3] = off > 0.1 ? 55 : 110
        } else {
          // The city printed like a poster map: lot after lot in solid pastels, warm white streets between them.
          const iu = Math.floor(u)
          const iv = Math.floor(v)
          // (The pixels of one square come one after another: ask once a square.)
          if (k !== last.k || iu !== last.iu || iv !== last.iv) {
            last.k = k
            last.iu = iu
            last.iv = iv
            last.leaf = out ? leafy(all[k], iu, iv) : 0
            last.lot = lotOf(all[k], iu, iv)
          }
          const leaf = last.leaf
          const edge = Math.min(fu, 1 - fu, fv, 1 - fv)
          if (leaf > 0) {
            // A leafy square: big trees, round and toon-flat with a darker rim and a sunny top-left, standing on a
            // garden's lawn (the leafiest) or in a yard (one or two trees on the lot's color). Where two gardens meet,
            // the little street between them is under the trees too.
            const lawn = leaf > 0.5 && lawnAt(all[k], iu, iv, fu, fv)
            let crown = -1
            if (edge > 0.06)
              for (const [cu, cv, r] of crowns(all[k], iu, iv)) {
                const d = Math.hypot(fu - cu, fv - cv) / r
                if (d >= 1) continue
                const lit = Math.hypot(fu - cu + r * 0.32, fv - cv + r * 0.34) / r < 0.42
                crown = Math.max(crown, d > 0.8 ? 1 : lit ? 3 : 2)
              }
            if (lawn || crown >= 0) {
              od.set(crown === 1 ? CROWN.rim : crown === 2 ? CROWN.leaf : crown === 3 ? CROWN.lit : CROWN.lawn, i)
              continue
            }
          }
          const L: Lot = last.lot
          const e = Math.min(u - L.u0, L.u1 - u, v - L.v0, L.v1 - v)
          // (Where the streets of two districts meet, there's a street.)
          const lotIn = cover(e - STREET) * seamIn
          od[i + 3] = 255 * bankIn
          if (lotIn <= 0) {
            od[i] = STREET_COL[0]
            od[i + 1] = STREET_COL[1]
            od[i + 2] = STREET_COL[2]
            continue
          }
          let r0 = L.col[0]
          let g0 = L.col[1]
          let b0 = L.col[2]
          // What's printed inside: a paler roof in the middle, or thin lines across it (a row of houses).
          if (L.print === 1) {
            const t = cover(e - 0.24) * 0.4
            r0 += (255 - r0) * t
            g0 += (255 - g0) * t
            b0 += (255 - b0) * t
          } else if (L.print === 2) {
            const along = (((L.u1 - L.u0 >= L.v1 - L.v0 ? u - L.u0 : v - L.v0) * 3) % 1) - 0.5
            const t = cover(Math.abs(along) - 0.45) * cover(e - 0.14) * 0.1
            r0 *= 1 - t
            g0 *= 1 - t * 1.2
            b0 *= 1 - t
          }
          od[i] = STREET_COL[0] + (r0 - STREET_COL[0]) * lotIn
          od[i + 1] = STREET_COL[1] + (g0 - STREET_COL[1]) * lotIn
          od[i + 2] = STREET_COL[2] + (b0 - STREET_COL[2]) * lotIn
        }
      }
    }
    og.putImageData(oi, 0, 0)
    g.drawImage(over, 0, 0)
    over.width = over.height = 0
  }

  // ---- The blocks' shadows across the streets, all falling the same way as the towers' (drawn solid on a sheet of
  // their own, then laid on see-through, so where two overlap it isn't darker).
  if (blocks.length) {
    const sheet = document.createElement('canvas')
    sheet.width = w
    sheet.height = h
    const sg = sheet.getContext('2d')!
    sg.fillStyle = '#6E4E78'
    const poly = (pts: [number, number][]) => {
      sg.beginPath()
      pts.forEach(([px, py], i) => (i ? sg.lineTo(px, py) : sg.moveTo(px, py)))
      sg.closePath()
      sg.fill()
    }
    for (const { at, h: tall } of blocks) {
      const len = tall * BLOCK_SUN
      const base = at.map((c) => P(c))
      const cast = at.map(([x, z]) => P([x + SUN.x * len, z + SUN.z * len]))
      poly(cast)
      for (let j = 0; j < 4; j++) poly([base[j], base[(j + 1) % 4], cast[(j + 1) % 4], cast[j]])
    }
    g.globalAlpha = 0.2
    g.drawImage(sheet, 0, 0)
    g.globalAlpha = 1
    sheet.width = sheet.height = 0
  }

  // ---- The parks: lighter and darker lawn, a pale path round each lake, the lakes.
  for (let n = 0; n < 2400; n++) {
    const x = BOARD.x0 + rnd() * W
    const z = BOARD.z0 + rnd() * D
    const jungle = f.jungle(x, z)
    if (!jungle && !f.park(x, z)) continue
    const [cx, cy] = P([x, z])
    g.fillStyle = jungle ? (rnd() > 0.5 ? 'rgba(74,170,112,0.28)' : 'rgba(196,244,170,0.3)') : rnd() > 0.5 ? 'rgba(120,206,128,0.3)' : 'rgba(214,248,186,0.4)'
    g.beginPath()
    g.ellipse(cx, cy, TEX * (0.014 + rnd() * 0.024), TEX * (0.012 + rnd() * 0.016), rnd() * 3, 0, Math.PI * 2)
    g.fill()
  }
  for (const [lon, lat, rx, ry] of LAKES) {
    const [cx, cy] = P(ll(lon, lat))
    g.fillStyle = '#FFFDF4'
    g.beginPath()
    g.ellipse(cx, cy, rx * DEG_M * TEX + 5, ry * DEG_M * TEX + 5, 0, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = '#8FD8F2'
    g.beginPath()
    g.ellipse(cx, cy, rx * DEG_M * TEX, ry * DEG_M * TEX, 0, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = '#BDEAFA'
    g.beginPath()
    g.ellipse(cx - 3, cy - 2, rx * DEG_M * TEX * 0.5, ry * DEG_M * TEX * 0.4, 0, 0, Math.PI * 2)
    g.fill()
  }

  // ---- Paved squares under the places and the big toys.
  for (const [x, z, r] of plazas) {
    const [cx, cy] = P([x, z])
    g.fillStyle = 'rgba(255,253,246,0.92)'
    g.beginPath()
    g.ellipse(cx, cy, r * TEX, r * TEX * 0.86, 0, 0, Math.PI * 2)
    g.fill()
  }

  // ---- The khlongs: pale banks, the water, a brighter middle.
  for (const k of KHLONGS) {
    line(k)
    g.strokeStyle = '#FFFDF4'
    g.lineWidth = TEX * 0.034
    g.stroke()
    g.strokeStyle = '#7FD6EC'
    g.lineWidth = TEX * 0.022
    g.stroke()
    g.strokeStyle = '#B4ECF6'
    g.lineWidth = TEX * 0.007
    g.stroke()
  }

  // ---- The floating market's wide water: pale banks, the khlong's blue, a brighter middle.
  for (const [x, z, rx, rz] of basins) {
    const [cx, cy] = P([x, z])
    for (const [grow, col] of [[0.022, '#FFFDF4'], [0, '#7FD6EC'], [-0.05, '#A9E6F3']] as const) {
      g.fillStyle = col
      g.beginPath()
      g.ellipse(cx, cy, (rx + grow) * TEX, (rz + grow * 0.8) * TEX, 0, 0, Math.PI * 2)
      g.fill()
    }
  }

  // ---- The main roads: a soft pink kerb, the cream road on it.
  for (const r of ROADS) {
    line(r)
    g.strokeStyle = 'rgba(236,178,170,0.85)'
    g.lineWidth = TEX * 0.05
    g.stroke()
  }
  for (const r of ROADS) {
    line(r)
    g.strokeStyle = '#FFFFFF'
    g.lineWidth = TEX * 0.036
    g.stroke()
  }

  // ---- The towers' long afternoon shadows, all falling the same way: the skyline stands up off the paper.
  for (const [x, z, wide, tall] of casts) {
    const len = tall * SUN.len
    const [ax, ay] = P([x, z])
    const [bx, by] = P([x + SUN.x * len, z + SUN.z * len])
    const grad = g.createLinearGradient(ax, ay, bx, by)
    grad.addColorStop(0, 'rgba(160,110,150,0.42)')
    grad.addColorStop(1, 'rgba(168,120,150,0)')
    g.strokeStyle = grad
    g.lineWidth = wide * TEX * 0.9
    g.lineCap = 'butt'
    g.beginPath()
    g.moveTo(ax, ay)
    g.lineTo(bx, by)
    g.stroke()
    g.lineCap = 'round'
  }

  // ---- Soft shadows under the towers, the trees and the toys.
  for (const [x, z, r] of shadows) {
    const [cx, cy] = P([x + r * 0.2, z + r * 0.28])
    const grad = g.createRadialGradient(cx, cy, 0, cx, cy, r * TEX)
    grad.addColorStop(0, 'rgba(150,110,150,0.3)')
    grad.addColorStop(0.6, 'rgba(150,110,150,0.14)')
    grad.addColorStop(1, 'rgba(150,110,150,0)')
    g.fillStyle = grad
    g.beginPath()
    g.ellipse(cx, cy, r * TEX, r * TEX * 0.8, 0, 0, Math.PI * 2)
    g.fill()
  }

  return c
}
