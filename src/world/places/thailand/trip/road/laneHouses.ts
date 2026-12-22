// The buildings along Nan's village lane (lane.ts says where; the user's photos of Sapan): each built round the origin
// facing +z (the road), in meters, with the box it fills for the collisions. What makes them Nan and not a storybook:
// low, dark and lived in. Boards gone brown, plaster stained at its foot, corrugated roofs in faded red, blue and rust
// with deep eaves, open undersides full of firewood.
import { BufferAttribute, BufferGeometry, Color } from 'three'
import { surfaces } from '../../../../engine3d/surface'
import { fbm, hash } from '../../../../engine3d/noise'
import type { PartOpts } from '../../../../engine3d/geo'
import { scooterParts, wheelParts, SCOOTER_WHEELS } from '../vehicles/locals'

export const RAW = '#8C6B50'
export const FRAME = '#4E382D'
const INSIDE = '#2F2725'
export const THATCH = '#A58D5E'
export const WALL = '#A7A39B'

/** The lane's kit: its woods show their grain, its plaster and concrete their stains. */
export const K = surfaces({
  [RAW]: ['wood'], [FRAME]: ['wood'], [THATCH]: ['straw'], [WALL]: ['earth'], '#B9B5AD': ['earth'], '#9A958D': ['earth'],
  '#7A4E3C': ['wood'], '#8A6248': ['wood'], '#6B4032': ['wood'], '#A07C58': ['wood'], '#93705A': ['wood'],
  '#6E4A38': ['wood'], '#7A3A30': ['wood'], '#8A5A3E': ['wood'], '#5A4034': ['wood'], '#7F7A74': ['earth'],
})
const { P, bake } = K

export interface Built {
  parts: BufferGeometry[]
  /** The box it fills: across, deep, tall, and where its middle is. */
  solid: { w: number; d: number; h: number; x: number; z: number }
}
export const fills = (w: number, d: number, h: number, x = 0, z = 0) => ({ w, d, h, x, z })

/** A sheet of corrugated tin (or wavy tile) `w` across and `len` down its slope (+z), weathered: every strip its own
 *  tone, dirt washed down to its lower edge, rust in blots. `colors`: one, or several in turn across it (an awning). */
export function tin(w: number, len: number, colors: string[], o: PartOpts & { rust?: number } = {}) {
  const C = Math.max(4, Math.round(w / 0.13))
  const R = 5
  const pos = new Float32Array((C + 1) * (R + 1) * 3)
  const idx: number[] = []
  for (let r = 0; r <= R; r++)
    for (let c = 0; c <= C; c++) {
      const i = r * (C + 1) + c
      pos.set([-w / 2 + (w * c) / C, c % 2 ? 0.035 : -0.035, -len / 2 + (len * r) / R], i * 3)
      if (r < R && c < C) idx.push(i, i + C + 1, i + 1, i + 1, i + C + 1, i + C + 2)
    }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  const out = bake(g, colors[0], o, true)
  const col = out.attributes.color
  const base = colors.map((c) => new Color(c))
  const RUST = new Color('#7A4632')
  const k = new Color()
  const seed = Math.round(w * 37 + len * 91)
  for (let r = 0; r <= R; r++)
    for (let c = 0; c <= C; c++) {
      const strip = Math.floor(c / 6)
      k.copy(base[strip % base.length]).multiplyScalar((c % 2 ? 1.06 : 0.66) * (0.86 + 0.24 * hash(strip, 3, seed)) * (1.04 - 0.2 * (r / R) ** 2))
      const blot = fbm(c * 0.09 + seed, r * 0.5, seed)
      if (o.rust) k.lerp(RUST, Math.min(0.85, Math.max(0, (blot + o.rust - 0.35) * 2.2)))
      col.setXYZ(r * (C + 1) + c, k.r, k.g, k.b)
    }
  return out
}

/** A gable roof, its ridge along x: two corrugated slopes over a w x d house whose walls end at `y`, deep eaves, the
 *  barge boards at its ends, and the gable's own triangles in `wall`. */
export function roof(w: number, d: number, y: number, pitch: number, color: string, wall: string, o: { over?: number; rust?: number; z?: number } = {}) {
  const over = o.over ?? 0.85
  const z0 = o.z ?? 0
  const run = d / 2 + over
  const len = run / Math.cos(pitch)
  const rise = Math.tan(pitch)
  const peak = rise * (d / 2)
  const mid = y + peak - rise * (run / 2)
  const W = w + 1.3
  const parts: BufferGeometry[] = []
  for (const s of [-1, 1]) {
    // (The slope runs down +z: the back one is turned round.)
    parts.push(tin(W, len, [color], { at: [0, mid + 0.1, z0 + (s * run) / 2], rot: [pitch, s > 0 ? 0 : Math.PI, 0], order: 'YXZ', rust: o.rust }))
    parts.push(P.box(W - 0.06, 0.05, len - 0.06, FRAME, { at: [0, mid, z0 + (s * run) / 2], rot: [s * pitch, 0, 0] }))
    for (const x of [-W / 2, W / 2]) parts.push(P.box(0.07, 0.2, len, FRAME, { at: [x, mid + 0.03, z0 + (s * run) / 2], rot: [s * pitch, 0, 0] }))
    parts.push(P.prism([[-d / 2, 0], [d / 2, 0], [0, peak]], 0.1, wall, { at: [s * (w / 2 - 0.05), y, z0], rot: [0, Math.PI / 2, 0] }))
  }
  parts.push(P.cyl(0.13, 0.13, W, `#${new Color(color).multiplyScalar(0.8).getHexString()}`, { at: [0, y + peak + 0.12, z0], rot: [0, 0, Math.PI / 2] }, 7))
  return parts
}

/** Upright boards over a w x d box of wall from `y` up `h`: battens on the front and the two ends. */
function boards(w: number, d: number, y: number, h: number, color: string) {
  const parts = [P.box(w, h, d, color, { at: [0, y + h / 2, 0] })]
  const dark = `#${new Color(color).multiplyScalar(0.72).getHexString()}`
  for (let k = 1; k < w / 0.42; k++) parts.push(P.box(0.045, h, 0.03, dark, { at: [-w / 2 + k * 0.42, y + h / 2, d / 2 + 0.01] }))
  for (const s of [-1, 1]) for (let k = 1; k < d / 0.42; k++) parts.push(P.box(0.03, h, 0.045, dark, { at: [s * (w / 2 + 0.01), y + h / 2, -d / 2 + k * 0.42] }))
  for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) parts.push(P.box(0.16, h, 0.16, FRAME, { at: [x, y + h / 2, z] }))
  return parts
}

/** A wooden window on the front: dark inside, two plank leaves, one or both swung open. */
function window(x: number, y: number, z: number, w: number, h: number, leaf: string, open = true) {
  const parts = [P.box(w + 0.16, h + 0.16, 0.08, FRAME, { at: [x, y, z] }), P.box(w, h, 0.1, INSIDE, { at: [x, y, z + 0.01] })]
  for (const s of [-1, 1]) {
    const o: PartOpts = open ? { at: [x + s * (w * 0.5 + w * 0.2), y, z + 0.2], rot: [0, s * -0.95, 0] } : { at: [x + s * w * 0.25, y, z + 0.08] }
    parts.push(P.box(w * 0.49, h, 0.05, leaf, o))
  }
  return parts
}

/** A door standing open on a dark room. */
const door = (x: number, y: number, z: number, leaf: string) => [
  P.box(1.12, 2, 0.08, FRAME, { at: [x, y + 1, z] }),
  P.box(0.94, 1.88, 0.1, INSIDE, { at: [x, y + 0.94, z + 0.01] }),
  P.box(0.9, 1.86, 0.05, leaf, { at: [x + 0.72, y + 0.93, z + 0.34], rot: [0, -0.8, 0] }),
]

/** Firewood stacked on the ground, its cut ends out. */
function woodpile(x: number, z: number, n: number) {
  const parts: BufferGeometry[] = []
  for (let r = 0; r < 3; r++) for (let k = 0; k < n - r; k++) parts.push(P.cyl(0.13, 0.13, 1, k % 3 ? RAW : '#A07C58', { at: [x + (k + r * 0.5) * 0.27, 0.14 + r * 0.23, z], rot: [Math.PI / 2, 0, 0] }, 6))
  return parts
}
const jar = (x: number, z: number, r = 0.42) => [P.sphere(r, '#7B4C38', { at: [x, r * 0.95, z], scale: [1, 1.12, 1] }, 12), P.cyl(r * 0.72, r * 0.6, 0.12, '#5E3A2C', { at: [x, r * 1.98, z] }, 12)]

/** The house in the photo: painted plaster below, dark boards above, a row of vent blocks between, a big wavy tile roof. */
export function twoTone(plaster: string, wood: string, tile: string): Built {
  const w = 8
  const d = 5.6
  const L = 2.3
  const U = 2.2
  const f = d / 2
  const parts = [
    P.box(w + 0.5, 1.2, d + 1.4, WALL, { at: [0, -0.5, 0.3] }),
    P.box(w, L, d, plaster, { at: [0, L / 2, 0] }),
    // Mud splashed up its foot, and the vent blocks under the floor above.
    P.box(w + 0.04, 0.35, d + 0.04, `#${new Color(plaster).lerp(new Color('#7A5A44'), 0.55).getHexString()}`, { at: [0, 0.17, 0] }),
    P.box(w + 0.06, 0.26, d + 0.06, '#8FA39C', { at: [0, L - 0.06, 0] }),
    ...Array.from({ length: 22 }, (_, k) => P.box(0.2, 0.14, 0.04, INSIDE, { at: [-w / 2 + 0.3 + k * 0.352, L - 0.06, f + 0.03] })),
    ...boards(w, d, L + 0.07, U, wood),
    ...door(-w * 0.12, 0.05, f, RAW),
    ...window(-w * 0.34, 1.25, f, 1.3, 1.05, RAW, false),
    ...window(w * 0.24, 1.25, f, 1.4, 1.05, RAW),
    ...window(-w * 0.24, L + 1.2, f, 1, 1, '#5A4034'),
    ...window(w * 0.2, L + 1.2, f, 1, 1, '#5A4034', false),
    ...roof(w, d, L + U, 0.5, tile, '#D9D2C4', { over: 0.95, rust: 0.08 }),
    ...jar(w * 0.42, f + 0.75),
    ...jar(w * 0.42 - 0.95, f + 0.7, 0.36),
  ]
  // A lean-to in rusty tin on its left.
  parts.push(tin(3.2, 3.4, ['#8E5646'], { at: [-w / 2 - 1.3, 2.15, 0.2], rot: [0, 0, 0.16], rust: 0.35 }))
  for (const z of [-1.2, 1.6]) parts.push(P.box(0.14, 1.95, 0.14, FRAME, { at: [-w / 2 - 2.6, 0.95, z] }))
  parts.push(...woodpile(-w / 2 - 2.3, 0.4, 7))
  return { parts, solid: fills(w + 3, d + 1.6, 6.4, -1.4, 0.4) }
}

/** A board house on posts, its floor `lift` off the ground: a deep porch and its rail, steps, tin overhead, firewood
 *  and a jar underneath. */
export function plankHouse(wood: string, tile: string, lift: number): Built {
  const w = 6.8
  const d = 4.6
  const f = d / 2
  const h = 2.4
  const parts: BufferGeometry[] = []
  for (const x of [-w / 2 + 0.2, -w / 6, w / 6, w / 2 - 0.2]) for (const z of [-f + 0.2, f - 0.2, f + 1.6]) parts.push(P.box(0.24, lift + 1, 0.24, z > f ? RAW : WALL, { at: [x, (lift - 1) / 2, z] }))
  parts.push(P.box(w + 0.1, 0.16, d + 1.9, RAW, { at: [0, lift, 0.9] }), ...boards(w, d, lift + 0.06, h, wood).map((g) => g))
  parts.push(...door(-w * 0.1, lift + 0.08, f, '#5A4034'), ...window(w * 0.27, lift + 1.4, f, 1.1, 0.95, RAW), ...window(-w * 0.35, lift + 1.4, f, 0.9, 0.95, RAW, false))
  // The porch: posts up to the eave, a rail of uprights, the steps down.
  for (const x of [-w / 2 + 0.1, w / 6, w / 2 - 0.1]) parts.push(P.box(0.13, h, 0.13, FRAME, { at: [x, lift + h / 2, f + 1.65] }))
  parts.push(P.box(w * 0.72, 0.09, 0.09, FRAME, { at: [w * 0.14, lift + 0.95, f + 1.65] }))
  for (let k = 0; k < 14; k++) parts.push(P.box(0.06, 0.85, 0.05, RAW, { at: [-w * 0.21 + (k * w * 0.7) / 13, lift + 0.52, f + 1.65] }))
  const n = Math.max(2, Math.round(lift / 0.3))
  for (let k = 0; k < n; k++) parts.push(P.box(1.05, 0.08, 0.32, RAW, { at: [-w * 0.35, lift - 0.12 - (k * lift) / n, f + 1.95 + k * 0.26] }))
  parts.push(...roof(w, d, lift + h, 0.48, tile, wood, { over: 0.7, rust: tile === '#B9BDBE' ? 0.22 : 0.05 }))
  parts.push(tin(w + 1, 2.3, [tile], { at: [0, lift + h - 0.18, f + 1.35], rot: [0.2, 0, 0], rust: 0.15 }), P.box(w + 0.9, 0.05, 2.2, FRAME, { at: [0, lift + h - 0.27, f + 1.35], rot: [0.2, 0, 0] }))
  if (lift > 1.2) parts.push(...woodpile(w * 0.05, 0.3, 8), P.box(1.1, 0.7, 0.8, '#4A6A88', { at: [-w * 0.3, 0.35, -0.6] }))
  parts.push(...jar(w * 0.44, f + 2.4))
  return { parts, solid: fills(w + 0.6, d + 2.6, lift + h + 1.9, 0, 1) }
}

/** A little painted bungalow: a porch under the front of its gable, wine-red window frames, pots on the step. */
export function pinkHouse(paint: string, tile: string): Built {
  const w = 7
  const d = 5
  const f = d / 2
  const h = 2.7
  const TRIM = '#7A3E55'
  const parts = [
    P.box(w + 0.6, 1, d + 2.2, WALL, { at: [0, -0.35, 0.8] }),
    P.box(w, h, d, paint, { at: [0, h / 2, 0] }),
    P.box(w + 0.04, 0.4, d + 0.04, `#${new Color(paint).lerp(new Color('#6B4A40'), 0.5).getHexString()}`, { at: [0, 0.2, 0] }),
    ...door(-w * 0.04, 0.14, f, '#5A4034'),
    // Tall narrow windows in threes, with bars.
    ...[-0.36, 0.3].flatMap((k) => [
      P.box(1.9, 1.5, 0.08, TRIM, { at: [w * k, 1.5, f] }),
      ...[-0.6, 0, 0.6].flatMap((x) => [P.box(0.46, 1.32, 0.1, '#6F7F88', { at: [w * k + x, 1.5, f + 0.01] }), P.box(0.04, 1.32, 0.12, TRIM, { at: [w * k + x, 1.5, f + 0.02] })]),
    ]),
    ...roof(w, d, h, 0.46, tile, FRAME, { over: 0.8, rust: 0.1 }),
    tin(w + 1.2, 2.2, [tile], { at: [0, h - 0.12, f + 1.2], rot: [0.18, 0, 0], rust: 0.2 }),
    P.box(w + 1.1, 0.05, 2.1, FRAME, { at: [0, h - 0.2, f + 1.2], rot: [0.18, 0, 0] }),
    ...[-w / 2 + 0.1, 0.4, w / 2 - 0.1].map((x) => P.box(0.14, h - 0.35, 0.14, '#D9D2C4', { at: [x, (h - 0.35) / 2 + 0.1, f + 1.75] })),
    // A long bench, a red water cooler.
    P.box(1.7, 0.09, 0.45, RAW, { at: [w * 0.3, 0.6, f + 0.8] }), P.box(0.1, 0.45, 0.4, RAW, { at: [w * 0.3 - 0.7, 0.37, f + 0.8] }), P.box(0.1, 0.45, 0.4, RAW, { at: [w * 0.3 + 0.7, 0.37, f + 0.8] }),
    P.cyl(0.24, 0.22, 0.6, '#B9443C', { at: [-w * 0.42, 0.45, f + 1.1] }, 12),
  ]
  return { parts, solid: fills(w + 0.8, d + 2.6, h + 1.6, 0, 0.9) }
}

/** The rice barn: a small box of split bamboo up on stout posts, silver tin gone rusty, wood stacked under it. */
export function barn(): Built {
  const w = 3.6
  const d = 3.2
  const lift = 1.5
  const h = 1.8
  const parts: BufferGeometry[] = []
  for (const x of [-w / 2 + 0.2, w / 2 - 0.2]) for (const z of [-d / 2 + 0.2, d / 2 - 0.2]) parts.push(P.box(0.28, lift + 1, 0.28, WALL, { at: [x, (lift - 1) / 2, z] }))
  parts.push(P.box(w + 1, 0.14, d + 1.1, RAW, { at: [0, lift, 0] }), P.box(w, h, d, '#93705A', { at: [0, lift + h / 2, 0] }))
  for (let k = 1; k < 7; k++) parts.push(P.box(w + 0.03, 0.05, d + 0.03, FRAME, { at: [0, lift + (k * h) / 7, 0] }))
  for (let k = 0; k <= 6; k++) parts.push(P.box(0.06, h, 0.04, RAW, { at: [-w / 2 + (k * w) / 6, lift + h / 2, d / 2 + 0.03] }))
  parts.push(...roof(w, d, lift + h, 0.42, '#B9BDBE', '#93705A', { over: 0.9, rust: 0.3 }), ...woodpile(-1.1, 0.2, 7))
  parts.push(P.box(0.7, 0.6, 0.6, '#3E6E9A', { at: [1.1, 0.3, 0.6] }), P.sphere(0.4, '#5E5A55', { at: [1, 0.3, -0.6], scale: [1, 0.8, 1] }, 9))
  return { parts, solid: fills(w + 1.2, d + 1.4, 4.4) }
}

/** An open hut under a shaggy thatched roof, a split-bamboo deck to sit on, a red cloth over the rail. */
export function hut(): Built {
  const w = 5
  const d = 3.6
  const h = 2.2
  const parts: BufferGeometry[] = []
  for (const x of [-w / 2, 0, w / 2]) for (const z of [-d / 2, d / 2]) parts.push(P.cyl(0.09, 0.11, h + 1.2, RAW, { at: [x, h / 2 - 0.4, z] }, 7))
  parts.push(P.box(w, 0.12, d, RAW, { at: [0, 0.65, 0] }), P.box(w, 0.07, 0.07, RAW, { at: [0, 1.25, -d / 2] }), P.box(1.5, 0.5, 0.05, '#A83A36', { at: [-w * 0.24, 1.02, -d / 2 + 0.06] }))
  // The thatch: three courses a side, each lapping over the one below, ragged at its edge.
  const pitch = 0.62
  for (const s of [-1, 1])
    for (let k = 0; k < 4; k++) {
      const z = s * (0.4 + k * 0.66)
      parts.push(P.box(w + 1.5 - k * 0.04, 0.2, 1.05, THATCH, { at: [0, h + 1.75 - Math.abs(z) * Math.tan(pitch) + (3 - k) * 0.03, z], rot: [s * pitch, 0, 0] }))
      if (k === 3) for (let i = 0; i < 16; i++) parts.push(P.box(0.36, 0.12, 0.5 + (i % 4) * 0.07, THATCH, { at: [-w / 2 - 0.6 + i * 0.41, h + 1.75 - (Math.abs(z) + 0.6) * Math.tan(pitch), z + s * 0.6], rot: [s * (pitch + 0.15), 0, 0] }))
    }
  parts.push(P.cyl(0.24, 0.24, w + 1.4, THATCH, { at: [0, h + 1.72, 0], rot: [0, 0, Math.PI / 2] }, 8))
  return { parts, solid: fills(w + 0.6, d + 0.6, 4) }
}

/** The little shops' awnings: wavy sheets in two colors, side by side. */
const AWNINGS = [['#8E3B3E', '#5C7A78'], ['#4F6F86', '#4F6F86'], ['#93473C', '#93473C'], ['#5C7A66', '#A8A69C']]
const ROOFS = ['#6A4A40', '#77706A', '#7E4038', '#57636A']
const GOODS = ['#C94F3F', '#D9A23E', '#4F8FA8', '#E4DCCB', '#6E9A4E', '#D47A94', '#7C62A0']

/** A roadside shop: a dark timber front open wide on shelves of everything, a wavy tin awning on grey posts over the
 *  apron, packs of water, an orange top-up machine, a freezer, a bench of pots; the backing for its sign on top. */
export function shop(rand: () => number, i: number): Built {
  const w = 7
  const d = 5
  const f = d / 2
  const h = 2.9 + (i % 3) * 0.18
  const wood = ['#6E4A38', '#5A4034', '#7A4E3C'][i % 3]
  const cloth = AWNINGS[i % AWNINGS.length]
  const parts = [
    P.box(w, 0.9, d + 0.3, WALL, { at: [0, -0.32, 0] }),
    // The back and sides, the shelves inside.
    P.box(w, h, 0.2, INSIDE, { at: [0, h / 2, -f + 1.6] }),
    P.box(w, h, 1.6, wood, { at: [0, h / 2, -f + 0.8] }),
    ...[-1, 1].map((s) => P.box(0.22, h, d, wood, { at: [s * (w / 2 - 0.1), h / 2, 0] })),
    P.box(w, 0.5, 0.18, wood, { at: [0, h - 0.25, f] }),
    ...[-w / 6, w / 6].map((x) => P.box(0.18, h, 0.18, FRAME, { at: [x, h / 2, f] })),
    ...[0.75, 1.4, 2.05].flatMap((y, r) => [
      P.box(w - 0.6, 0.06, 0.5, RAW, { at: [0, y, -f + 1.95] }),
      ...Array.from({ length: 12 }, (_, k) => P.box(0.38, 0.28 + ((k * 7 + r) % 4) * 0.07, 0.3, GOODS[(k * 3 + r * 2 + i) % GOODS.length], { at: [-w / 2 + 0.65 + k * 0.52, y + 0.2, -f + 1.95] })),
    ]),
    ...roof(w - 0.4, d, h, 0.4, ROOFS[i % ROOFS.length], wood, { over: 0.55, rust: 0.12 }),
  ]
  // A cut-out trim hanging under the eave.
  const trim: [number, number][] = [[-w / 2, 0.24]]
  for (let k = 0; k <= 34; k++) trim.push([-w / 2 + (k * w) / 34, k % 2 ? -0.1 : 0.06])
  trim.push([w / 2, 0.24])
  parts.push(P.prism(trim, 0.05, wood, { at: [0, h - 0.02, f + 0.6] }))
  // The awning.
  parts.push(tin(w + 0.3, 2.75, cloth, { at: [0, h - 0.62, f + 1.28], rot: [0.2, 0, 0], rust: 0.12 }), P.box(w + 0.2, 0.05, 2.65, INSIDE, { at: [0, h - 0.7, f + 1.28], rot: [0.2, 0, 0] }))
  for (const x of [-w / 2 + 0.15, 0.6, w / 2 - 0.15]) parts.push(P.box(0.13, h - 0.85, 0.13, '#8E9292', { at: [x, (h - 0.85) / 2, f + 2.4] }))
  if ([0, 2, 3, 5, 7].includes(i)) {
    parts.push(P.box(4.4, 1.42, 0.08, '#CFCBC2', { at: [-0.4, 3.62, f + 0.75] }))
    for (const x of [-2.2, 1.4]) parts.push(P.box(0.08, 1.3, 0.08, FRAME, { at: [x, 3.1, f + 0.66] }))
  }
  // Out front, a different mix at each.
  const water = (x: number) => {
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) parts.push(P.rbox(0.44, 0.34, 0.36, 0.06, k % 2 ? '#BCD3DC' : '#A9C6D4', { at: [x + k * 0.47, 0.32 + r * 0.36, f + 0.5] }))
  }
  const topUp = (x: number) => parts.push(P.box(0.72, 1.45, 0.55, '#D0572E', { at: [x, 0.86, f + 1] }), P.box(0.74, 0.4, 0.57, '#2F5E9A', { at: [x, 1.76, f + 1] }), P.box(0.46, 0.34, 0.03, '#CFE0E4', { at: [x, 1.25, f + 1.29] }), P.box(0.5, 0.16, 0.03, '#F2E6CF', { at: [x, 0.8, f + 1.29] }))
  const freezer = (x: number) => parts.push(P.rbox(1.35, 0.85, 0.7, 0.06, '#D8DBDA', { at: [x, 0.56, f + 0.7] }), P.box(1.36, 0.22, 0.71, '#3E7FB4', { at: [x, 0.62, f + 0.71] }), P.box(1.2, 0.05, 0.6, '#7E97A2', { at: [x, 1.0, f + 0.7] }))
  const table = (x: number) => {
    parts.push(P.box(1.9, 0.08, 0.95, RAW, { at: [x, 0.78, f + 0.7] }), ...[-0.85, 0.85].map((k) => P.box(0.08, 0.76, 0.8, FRAME, { at: [x + k, 0.4, f + 0.7] })))
    for (let k = 0; k < 6; k++) parts.push(P.sphere(0.26, ['#D99A3A', '#7E9E4A', '#C2543C'][k % 3], { at: [x - 0.7 + k * 0.28, 0.9, f + 0.55 + (k % 2) * 0.32], scale: [1, 0.7, 1] }, 8))
  }
  ;[() => (water(-3), topUp(-1)), () => (freezer(-2.2), table(1.9)), () => (table(-2.2), water(1.4)), () => (freezer(-2.2), topUp(1.6))][i % 4]()
  // A bench for the pots (lane.ts plants them), the pots, and things hung up under the awning.
  parts.push(P.box(1.5, 0.08, 0.4, RAW, { at: [2.6, 0.42, f + 2] }), ...[2.05, 3.15].map((x) => P.box(0.08, 0.42, 0.36, RAW, { at: [x, 0.21, f + 2] })))
  for (const [x, y, r] of [[2.3, 0.62, 0.2], [2.9, 0.6, 0.17], [-3.1, 0.22, 0.22]]) parts.push(P.cyl(r, r * 0.72, 0.36, '#A05A40', { at: [x, y, f + 2] }, 10))
  for (let k = 0; k < 5; k++) if (rand() < 0.75) parts.push(P.sphere(0.13 + rand() * 0.07, GOODS[(k + i) % GOODS.length], { at: [-2.6 + k * 1.1, h - 1.22, f + 0.9], scale: [1, 1.35, 1] }, 8))
  // A broom, a red plastic stool.
  parts.push(P.cyl(0.18, 0.21, 0.42, '#B9443C', { at: [0.2, 0.23, f + 1.7] }, 8))
  return { parts, solid: fills(w + 0.3, d + 2.6, h + 1.3, 0, 1.25) }
}

/** The school: long and low under a dark red hipped roof, a veranda along its front, blue doors. */
export function school(): Built {
  const w = 20
  const d = 6
  const f = d / 2
  const h = 3
  const parts = [P.box(w + 0.6, 1, d + 2.6, WALL, { at: [0, -0.35, 0.9] }), P.box(w, h, d, '#D8CDB6', { at: [0, h / 2, 0] }), P.box(w + 0.04, 0.9, d + 0.04, '#8FA9A6', { at: [0, 0.45, 0] })]
  for (let k = 0; k < 5; k++) {
    const x = -w / 2 + 2 + k * 4
    parts.push(P.box(1, 2.1, 0.08, '#4A6E8C', { at: [x - 0.9, 1.2, f + 0.01] }), P.box(1.6, 1.1, 0.08, '#E4DED0', { at: [x + 0.7, 1.75, f + 0.01] }), P.box(1.46, 0.96, 0.1, '#5E6E76', { at: [x + 0.7, 1.75, f + 0.01] }), P.box(0.05, 0.96, 0.12, '#E4DED0', { at: [x + 0.7, 1.75, f + 0.01] }))
  }
  for (let k = 0; k <= 5; k++) parts.push(P.box(0.22, h - 0.3, 0.22, '#D8CDB6', { at: [-w / 2 + 0.2 + k * ((w - 0.4) / 5), (h - 0.3) / 2, f + 1.9] }))
  parts.push(...roof(w, d, h, 0.44, '#6E3F3A', '#D8CDB6', { over: 0.7 }))
  parts.push(tin(w + 1.3, 2.5, ['#6E3F3A'], { at: [0, h - 0.12, f + 1.45], rot: [0.16, 0, 0] }), P.box(w + 1.2, 0.05, 2.4, FRAME, { at: [0, h - 0.2, f + 1.45], rot: [0.16, 0, 0] }))
  return { parts, solid: fills(w + 0.6, d + 2.8, h + 1.8, 0, 0.9) }
}

/** The market: one long open shed under rusty tin, tables of fruit and greens in crates, faded tarps, a scale. */
export function market(rand: () => number): Built {
  const w = 13
  const d = 4.6
  const h = 2.7
  const HEAPS = ['#D99A3A', '#7E9E4A', '#C2543C', '#5E8A44', '#C9B04A', '#8A5A86', '#A9BE62']
  const parts = [P.box(w + 0.6, 0.6, d + 0.8, WALL, { at: [0, -0.2, 0] }), P.box(w, 1.5, 0.08, '#4F7C8C', { at: [0, 1.6, -d / 2] })]
  for (let k = 0; k <= 4; k++) for (const z of [-d / 2, d / 2]) parts.push(P.box(0.15, h, 0.15, FRAME, { at: [-w / 2 + (k * w) / 4, h / 2, z] }))
  parts.push(...roof(w, d, h, 0.3, '#A08478', '#8A6248', { over: 0.7, rust: 0.3 }))
  for (let k = 0; k < 4; k++) {
    const x = -w / 2 + 1.65 + (k * w) / 4
    parts.push(P.box(2.7, 0.08, 1.7, RAW, { at: [x, 0.8, 0.9] }), P.box(2.6, 0.62, 0.05, ['#7E93A0', '#A8685C', '#6F8F72', '#B09A62'][k], { at: [x, 0.48, 1.72] }), ...[-1.2, 1.2].map((a) => P.box(0.1, 0.8, 1.5, FRAME, { at: [x + a, 0.4, 0.9] })))
    for (let c = 0; c < 8; c++) {
      const cx = x - 0.98 + (c % 4) * 0.66
      const cz = c < 4 ? 1.32 : 0.55
      const y = c < 4 ? 0.95 : 1.05
      const color = HEAPS[Math.floor(rand() * HEAPS.length)]
      parts.push(P.box(0.6, 0.2, 0.66, '#A07C58', { at: [cx, y, cz] }))
      for (const [a, b, e] of [[-0.14, 0.13, -0.15], [0.14, 0.13, -0.14], [-0.14, 0.13, 0.15], [0.14, 0.13, 0.15], [0, 0.24, 0]]) parts.push(P.sphere(0.15, color, { at: [cx + a, y + b, cz + e] }, 6))
    }
    parts.push(P.sphere(0.12, '#F0E2BE', { at: [x, 2.2, 0.9] }, 8))
  }
  return { parts, solid: fills(w + 0.6, d + 1, 4) }
}

/** The washing: a bamboo pole on two forked sticks, shirts and a sarong over it. */
export function washing(): Built {
  const parts = [P.cyl(0.035, 0.035, 4.4, '#A07C58', { at: [0, 1.5, 0], rot: [0, 0, Math.PI / 2] }, 6), ...[-1.9, 1.9].map((x) => P.cyl(0.05, 0.06, 1.7, RAW, { at: [x, 0.75, 0] }, 6))]
  for (const [x, w, h, c] of [[-1.3, 0.55, 0.7, '#A8323A'], [-0.6, 0.6, 0.75, '#A8323A'], [0.2, 0.75, 1, '#5F8F9A'], [1.1, 0.7, 0.8, '#D9C9A6']] as const) parts.push(P.box(w, h, 0.04, c, { at: [x, 1.5 - h / 2, 0.03], rot: [0.05, 0, 0] }), P.box(w, h * 0.55, 0.03, c, { at: [x, 1.5 - h * 0.27, -0.05], rot: [-0.08, 0, 0] }))
  return { parts, solid: fills(4.2, 0.4, 1.6) }
}

/** A white family car, parked (facing +z): the one inside the school wall. */
export function parkedCar(): Built {
  const W = '#E6E8E8'
  const parts = [
    P.rbox(1.82, 0.72, 4.3, 0.2, W, { at: [0, 0.74, 0] }),
    P.rbox(1.62, 0.66, 2.5, 0.24, '#2E363B', { at: [0, 1.3, -0.3] }),
    P.rbox(1.56, 0.16, 2.2, 0.07, W, { at: [0, 1.62, -0.34] }),
    ...[-0.76, 0.76].flatMap((x) => [[0.86, 0.55], [-0.25, 0], [-1.42, -0.35]].map(([z, lean]) => P.box(0.1, 0.66, 0.12, W, { at: [x, 1.33, z], rot: [-lean, 0, 0] }))),
    P.rbox(1.6, 0.3, 0.1, 0.05, '#2A2E31', { at: [0, 0.68, 2.13] }),
    P.box(1.84, 0.16, 4.1, '#3A3E40', { at: [0, 0.42, 0] }),
    ...[-0.68, 0.68].flatMap((x) => [P.rbox(0.36, 0.14, 0.08, 0.04, '#F4F1E4', { at: [x, 0.9, 2.13] }), P.rbox(0.34, 0.16, 0.08, 0.04, '#A8323A', { at: [x, 0.95, -2.13] })]),
    P.box(0.5, 0.14, 0.03, '#D9DCD8', { at: [0, 0.55, 2.18] }),
    ...[-0.86, 0.86].flatMap((x) => [-1.35, 1.35].flatMap((z) => wheelParts(0.35, '#A9AEB2', 5, [x, 0.35, z]))),
  ]
  return { parts, solid: fills(2, 4.4, 1.8) }
}

/** A scooter on its stand. */
export function parkedScooter(i: number): Built {
  const S = SCOOTER_WHEELS
  const paint = ([['#8E2F36', '#5E2126'], ['#3A4A6A', '#28344C'], ['#3E4244', '#2A2D2F']] as [string, string][])[i % 3]
  return { parts: [...scooterParts(i, { basket: false, paint }), ...[S.front, S.rear].flatMap((z) => wheelParts(S.r, '#8E9292', 5, [0, S.r, z]))], solid: fills(0.8, 1.9, 1.5) }
}
