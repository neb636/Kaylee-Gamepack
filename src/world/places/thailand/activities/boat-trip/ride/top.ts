// The top of Khaothong Hill, laid out from the user's photos of the walk in and the picture of it from the air. The truck
// drops you on a gravel lane that runs level along the ridge. On its left, the jungle on its bank, motorbikes, and wooden
// tables under cream umbrellas. On its right, a bed of trees held up by bamboo stakes: first with the bare view deck and
// its string of bulbs behind it, then with the long thatched dining hall behind it, down the slope, its ridge at eye
// level. Staggered stone slabs lead to the cafe's sign, its boulders and the great ivy tree. There you turn right, toward
// the bay, onto a white landing, and the stairs go down between the hall and the round thatched hut to the wooden floor and
// the tiled terrace. Far below: the big patio with the orange bean bags, where the painting is (hill.ts).
//
// Everything is laid out in the top's own axes (layout.ts, topOf): x on along the lane, z to its right.
import { BufferAttribute, BufferGeometry, Color, Group, Matrix4, Mesh, MeshBasicMaterial, type MeshToonMaterial } from 'three'
import { box, disc } from '../../../../../engine3d/collisions'
import type { Bag } from '../../../../../engine3d/dispose'
import { blade, limb, plant as joinPlant } from '../../../../../engine3d/foliage'
import { fbm } from '../../../../../engine3d/noise'
import { surfaces } from '../../../../../engine3d/surface'
import type { HeightField } from '../../../trip/road/build'
import type { Road } from '../../../trip/road/road'
import { bankAt, BED, bedEnd, bedY, COUNTER, DECK, HALL, HUT, IVY, KITCHEN, LANDING, LOW, MIDDLE, PATIO, PAVILION, SIGN, STAIRS, TERRACE, topOf, treadY } from './layout'
import { bench, CREAM, lamp, pavilion, picture, PLANK } from './parts'
import type { RideKinds } from './set'

/** The deck's pale painted planks, and the weathered wood along the top of the rails. */
const PALE = ['#EADDC0', '#E3D4B4', '#EFE4CB']
const CAP = '#A08468'
const BOARD = '#8F7660'
const GRAVEL = '#B3B1B4'
/** Old palm thatch, gone grey-brown in the sun. */
const THATCH = ['#A8947A', '#95816A', '#B8A58A', '#87745F']
const STONE = ['#E2DDD2', '#D8D2C6', '#EAE5DA']
const TABLE = '#F7F8FA'
const POLE = '#9A7E62'
const TEAK = '#C07A45'
/** The counter's benches: dark, oiled wood. */
const SEAT = '#6E4A38'
const TILE = ['#D28F68', '#C98560', '#DA9A74']
const ORANGE = '#F28A3C'

/** The planks have their grain and the gravel its grit (engine3d/surface.ts). The thatch stays plain: straw on this many
 *  small leaves shimmers as the camera moves. */
const { P, merge, solid } = surfaces({
  ...Object.fromEntries([...PALE, CAP, BOARD, TEAK, SEAT, POLE, ...PLANK, '#BFAE86', '#CDBD96', '#D6C7A2', '#D6C7AC', '#D9CDB8'].map((c) => [c, ['wood', c] as ['wood', string]])),
  [GRAVEL]: ['earth'],
})
/** Parts built round the origin, turned to `yaw` and moved. */
const place = (parts: BufferGeometry[], x: number, y: number, z: number, yaw = 0) =>
  merge(parts).applyMatrix4(new Matrix4().makeRotationY(yaw).setPosition(x, y, z))

/** The cafe's sign: a yellow sun going down behind navy islands, its name, and a thin line under it. */
function cafeSign(g: CanvasRenderingContext2D, W: number, H: number) {
  g.fillStyle = '#F6F5F0'
  g.fillRect(0, 0, W, H)
  const sea = H * 0.58
  g.save()
  g.beginPath()
  g.rect(0, 0, W, sea)
  g.clip()
  g.fillStyle = '#F2C53D'
  g.beginPath()
  g.ellipse(W * 0.51, sea - H * 0.05, W * 0.315, H * 0.31, 0, 0, Math.PI * 2)
  g.fill()
  g.fillStyle = '#22386B'
  for (const [x, w, h] of [[0.24, 0.41, 0.15], [0.585, 0.13, 0.085], [0.76, 0.085, 0.045], [0.865, 0.06, 0.028], [0.945, 0.04, 0.018]]) {
    g.beginPath()
    g.moveTo((x - w / 2) * W, sea)
    g.bezierCurveTo((x - w * 0.42) * W, sea - h * 1.15 * H, (x - w * 0.2) * W, sea - h * H, x * W, sea - h * H)
    g.bezierCurveTo((x + w * 0.3) * W, sea - h * H, (x + w * 0.36) * W, sea - h * 0.9 * H, (x + w / 2) * W, sea)
    g.fill()
  }
  g.restore()
  g.fillStyle = '#22386B'
  g.fillRect(W * 0.03, sea - H * 0.006, W * 0.94, H * 0.012)
  g.textAlign = 'center'
  g.font = `600 ${H * 0.125}px "Avenir Next", "Helvetica Neue", sans-serif`
  g.fillText('KHAOTHONG HILL', W / 2, H * 0.715, W * 0.93)
  g.fillRect(W * 0.04, H * 0.785, W * 0.35, H * 0.01)
  g.fillRect(W * 0.61, H * 0.785, W * 0.35, H * 0.01)
  g.font = `600 ${H * 0.05}px "Avenir Next", "Helvetica Neue", sans-serif`
  g.fillText('EST. 2020', W / 2, H * 0.807)
}

/** A white table on wooden legs (its foot at the origin). */
const table = (x: number, y: number, z: number, yaw = 0) =>
  place([P.rbox(1.15, 0.06, 0.8, 0.03, TABLE, { at: [0, 0.78, 0] }), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => P.box(0.07, 0.76, 0.07, '#A8744E', { at: [a * 0.46, 0.38, b * 0.3] })))], x, y, z, yaw)
const stool = (x: number, y: number, z: number) =>
  place([P.cyl(0.24, 0.24, 0.07, '#A5673F', { at: [0, 0.56, 0] }, 14), ...[0, 1, 2].map((k) => P.cyl(0.03, 0.035, 0.56, '#7E4E33', { at: [Math.sin(k * 2.1) * 0.17, 0.28, Math.cos(k * 2.1) * 0.17], rot: [-Math.cos(k * 2.1) * 0.16, 0, Math.sin(k * 2.1) * 0.16] }, 6))], x, y, z)
/** A white chair: a round seat and a hoop for a back. */
const chair = (x: number, y: number, z: number, yaw: number) =>
  place([P.cyl(0.26, 0.26, 0.06, TABLE, { at: [0, 0.45, 0] }, 12), P.cyl(0.2, 0.24, 0.44, '#DCDFE8', { at: [0, 0.22, 0] }, 8), P.torus(0.26, 0.035, TABLE, { at: [0, 0.62, -0.2] }, Math.PI)], x, y, z, yaw)

/** An elephant ear: big pale green hearts on tall stalks. */
export function taro() {
  const parts: BufferGeometry[] = []
  for (let k = 0; k < 6; k++) {
    const a = k * 2.4
    const [out, h] = [0.16 + (k % 3) * 0.13, 0.75 + ((k * 5) % 6) * 0.13]
    const [x, z] = [Math.sin(a) * out, Math.cos(a) * out]
    parts.push(limb([x * 0.2, -0.1, z * 0.2], [x, h, z], 0.035, 0.022, '#A9BE62', 5))
    parts.push(blade({ len: 0.95 + (k % 2) * 0.15, wide: 0.74, lift: 1.25 - (k % 3) * 0.3, droop: 0.9, seed: 700 + k, color: k % 2 ? '#FFFFFF' : '#E4EFCB', rib: '#F1F5B8', seg: 5, thin: true, sway: 0.06 }).rotateY(a).translate(x, h, z))
  }
  return joinPlant(parts)
}

/** A rail from (x, z) at height y to another: cream posts, two bars and a weathered cap. It slopes with its ends. */
function rail(a: [number, number, number], b: [number, number, number], h = 1.02): BufferGeometry[] {
  const [dx, dy, dz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]
  const flat = Math.hypot(dx, dz)
  const rot: [number, number, number] = [0, Math.atan2(-dz, dx), Math.atan2(dy, flat)]
  const at = (up: number): [number, number, number] => [a[0] + dx / 2, a[1] + dy / 2 + up, a[2] + dz / 2]
  const n = Math.max(1, Math.round(flat / 1.7))
  return [
    P.rbox(Math.hypot(flat, dy) + 0.1, 0.07, 0.17, 0.025, CAP, { at: at(h + 0.03), rot }),
    P.box(Math.hypot(flat, dy), 0.075, 0.06, CREAM, { at: at(h * 0.5), rot }),
    ...Array.from({ length: n + 1 }, (_, i) => P.box(0.1, h, 0.1, CREAM, { at: [a[0] + (dx * i) / n, a[1] + (dy * i) / n + h / 2, a[2] + (dz * i) / n] })),
  ]
}

/** A bench at the counter: a dark wooden seat on a cream frame, a bar round its foot. */
const counterBench = (w: number, d: number) => [
  ...[-1, 1].map((s) => P.rbox(w, 0.06, d / 2 - 0.01, 0.012, SEAT, { at: [0, 0.47, (s * d) / 4] })),
  ...[-1, 1].flatMap((a) => [P.box(0.06, 0.44, 0.06, CREAM, { at: [a * (w / 2 - 0.05), 0.22, -d / 2 + 0.04] }), P.box(0.06, 0.44, 0.06, CREAM, { at: [a * (w / 2 - 0.05), 0.22, d / 2 - 0.04] }), P.box(0.05, 0.05, d - 0.1, CREAM, { at: [a * (w / 2 - 0.05), 0.06, 0] })]),
  ...[-1, 1].map((s) => P.box(w - 0.1, 0.05, 0.05, CREAM, { at: [0, 0.06, s * (d / 2 - 0.04)] })),
]

/** One bunch of palm leaves lying on a roof, its tip down the slope (`tilt`: how steep, 90° hangs straight), facing `yaw`. */
const bunch = (i: number, x: number, y: number, z: number, yaw: number, tilt: number, k = 1) => {
  const wob = Math.sin(i * 12.9)
  return P.cone(0.24 * k, (0.95 + 0.3 * wob) * k, THATCH[(i * 7 + Math.floor(i / 5)) % 4], { at: [x, y, z], rot: [Math.PI / 2 + tilt + wob * 0.06, yaw + wob * 0.16, 0], order: 'YXZ', scale: [1, 1, 0.34] }, 5)
}

/** A long thatched roof, its ridge along x: rows of palm leaves down both sides, the lowest hanging off the eave. (0 is the eave.) */
function thatchLong(w: number, d: number, rise: number, rows = 6): BufferGeometry[] {
  const out: BufferGeometry[] = [P.prism([[-d / 2, 0], [d / 2, 0], [0, rise]], w - 0.3, THATCH[3], { rot: [0, Math.PI / 2, 0] })]
  const tilt = Math.atan2(rise, d / 2)
  let i = 0
  for (const s of [-1, 1]) for (let k = 0; k < rows; k++) {
    const u = k / rows
    const n = Math.round(w / 0.33)
    for (let j = 0; j < n; j++) out.push(bunch(i++, -w / 2 + ((j + 0.5 * (1 + (k % 2) * 0.8)) * w) / n, rise * u + (k ? 0.1 : -0.12), s * ((d / 2) * (1 - u) + (k ? 0.02 : 0.1)), s > 0 ? 0 : Math.PI, k ? tilt : 1.15))
  }
  for (const s of [-1, 1]) for (let j = 0; j < 16; j++) {
    const u = (j + 0.5) / 16
    out.push(bunch(i++, s * (w / 2 - 0.08), rise * (1 - Math.abs(u * 2 - 1)) - 0.22, (u - 0.5) * d, s * (Math.PI / 2), 1.3, 0.9))
  }
  out.push(P.rbox(w + 0.1, 0.24, 0.62, 0.11, THATCH[2], { at: [0, rise + 0.06, 0] }))
  return out
}

/** A round thatched roof with a pointed top. (0 is the eave.) */
function thatchRound(r: number, rise: number, rows = 8): BufferGeometry[] {
  const out: BufferGeometry[] = [P.cone(r, rise, THATCH[3], { at: [0, rise / 2, 0] }, 28)]
  const tilt = Math.atan2(rise, r)
  let i = 0
  for (let k = 0; k < rows; k++) {
    const r0 = r * (1 - k / rows)
    const n = Math.max(6, Math.round((r0 * 6.28) / 0.35))
    for (let j = 0; j < n; j++) {
      const a = ((j + 0.5 * (k % 2)) / n) * Math.PI * 2
      out.push(bunch(i++, Math.sin(a) * (r0 + 0.05), (rise * k) / rows + (k ? 0.1 : -0.12), Math.cos(a) * (r0 + 0.05), a, k ? tilt : 1.1))
    }
  }
  out.push(P.cone(0.3, 0.8, THATCH[1], { at: [0, rise + 0.2, 0] }, 8))
  return out
}

/** Four bamboo poles leaning in on a young tree, two rings of sticks tying them. */
function stakes(seed: number): BufferGeometry[] {
  const out: BufferGeometry[] = []
  const lean = 0.24
  for (let k = 0; k < 4; k++) {
    const a = k * (Math.PI / 2) + 0.6 + seed
    out.push(P.cyl(0.035, 0.05, 2.7, POLE, { at: [Math.sin(a) * 0.42, 1.28, Math.cos(a) * 0.42], rot: [-lean, a, 0], order: 'YXZ' }, 6))
    for (const [y, r] of [[0.85, 0.54], [2.2, 0.2]])
      out.push(P.cyl(0.035, 0.035, r * 2 + 0.35, POLE, { at: [Math.sin(a) * r * 0.75, y + (k % 2) * 0.07, Math.cos(a) * r * 0.75], rot: [0, a, Math.PI / 2], order: 'YXZ' }, 6))
  }
  return out
}

/** A strip of ground (`y(x, z)`), its colors running between greens or earth. */
function ground(x0: number, x1: number, z0: (x: number) => number, z1: (x: number) => number, y: (x: number, z: number, u: number) => number, paint: (c: Color, x: number, u: number, n: number) => void) {
  const [nx, nv] = [Math.round((x1 - x0) * 1.5), 8]
  const pos: number[] = []
  const col: number[] = []
  const idx: number[] = []
  const c = new Color()
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nv; j++) {
    const x = x0 + ((x1 - x0) * i) / nx
    const u = j / nv
    const z = z0(x) + (z1(x) - z0(x)) * u
    pos.push(x, y(x, z, u), z)
    paint(c, x, u, fbm(x / 1.7, z / 1.7, 41))
    col.push(c.r, c.g, c.b)
    if (i < nx && j < nv) {
      const a = i * (nv + 1) + j
      idx.push(a, a + 1, a + nv + 1, a + 1, a + nv + 2, a + nv + 1)
    }
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  g.setAttribute('color', new BufferAttribute(new Float32Array(col), 3))
  return g
}

/** The bank along the lane's left side: red earth at its foot, green where the jungle hangs over it. */
const bank = () => {
  const [low, high, green] = [new Color('#7E4E3C'), new Color('#96604A'), new Color('#4E7342')]
  return ground(-10, 34, (x) => bankAt(x) - 3, bankAt, (x, z, u) => {
    const [k, up] = [Math.min(1, (x + 10) / 6, (34 - x) / 4), 1 - u]
    return -0.12 + k * up ** 0.8 * (2.1 + 0.35 * fbm(x / 5, 0, 12)) + 0.25 * Math.sin(up * Math.PI) * fbm(x / 2.2, z, 41)
  }, (c, _x, u, n) => (1 - u > 0.4 + n * 0.3 ? c.copy(green) : c.copy(low).lerp(high, 0.5 + n * 0.6)))
}

/** The cafe's little white cart (facing +x) and a motorbike. */
const cart = (x: number, z: number) =>
  place([
    P.box(1.7, 0.1, 1.1, '#E6E8EE', { at: [0, 0.62, 0] }),
    ...[-0.5, 0.5].flatMap((b) => [0.35, 0.65].map((y) => P.box(1.7, 0.06, 0.06, TABLE, { at: [0, 0.62 + y, b] }))),
    ...[-0.82, 0, 0.82].flatMap((a) => [-0.5, 0.5].map((b) => P.box(0.06, 0.7, 0.06, TABLE, { at: [a, 0.97, b] }))),
    ...[-0.55, 0.55].map((b) => P.cyl(0.3, 0.3, 0.14, '#39343F', { at: [-0.2, 0.3, b], rot: [Math.PI / 2, 0, 0] }, 14)),
  ], x, 0, z)
const motorbike = (x: number, z: number, color: string, yaw: number) =>
  place([
    ...[-0.58, 0.58].map((a) => P.torus(0.24, 0.075, '#39343F', { at: [a, 0.31, 0] })),
    P.rbox(0.8, 0.3, 0.26, 0.12, color, { at: [-0.1, 0.56, 0] }), P.rbox(0.72, 0.12, 0.28, 0.06, '#3E3A46', { at: [-0.25, 0.77, 0] }),
    P.rbox(0.16, 0.62, 0.3, 0.07, color, { at: [0.44, 0.66, 0], rot: [0, 0, 0.3] }), P.box(0.05, 0.05, 0.62, '#3E3A46', { at: [0.36, 1.0, 0] }), P.sphere(0.1, '#FFF6D8', { at: [0.52, 0.86, 0] }, 8),
  ], x, 0, z, yaw)

/** A cream umbrella over a round wooden table with its stools. */
const umbrella = (x: number, z: number, y = 0): BufferGeometry[] => [
  P.cyl(0.045, 0.045, 2.7, TEAK, { at: [x, y + 1.35, z] }, 7), P.cone(1.75, 0.6, '#FBF6E8', { at: [x, y + 2.75, z] }, 8), P.cyl(1.75, 1.72, 0.12, '#F1E8D2', { at: [x, y + 2.4, z] }, 8),
]
/** A long wooden table and its round stools, as in the hall. */
const longTable = (x: number, y: number, z: number, yaw = 0) => place([
  P.rbox(1.9, 0.07, 0.8, 0.025, PLANK[2], { at: [0, 0.76, 0] }), ...[-0.75, 0.75].flatMap((a) => [-0.28, 0.28].map((b) => P.box(0.08, 0.74, 0.08, PLANK[1], { at: [a, 0.37, b] }))),
  ...[-0.5, 0.5].flatMap((a) => [-0.75, 0.75].map((b) => stool(a, 0, b))),
], x, y, z, yaw)
/** The black-framed bench with its red-brown seat. */
const frameBench = (x: number, z: number, yaw: number) => place([
  P.rbox(1.9, 0.07, 0.5, 0.02, '#A8553A', { at: [0, 0.46, 0] }), P.rbox(2.0, 0.08, 0.14, 0.02, '#D9783C', { at: [0, 0.92, -0.27] }),
  ...[-0.95, 0.95].flatMap((a) => [P.box(0.07, 0.9, 0.07, '#39343F', { at: [a, 0.45, -0.27] }), P.box(0.07, 0.68, 0.07, '#39343F', { at: [a, 0.34, 0.25] }), P.box(0.07, 0.07, 0.56, '#39343F', { at: [a, 0.68, 0] }), P.box(0.07, 0.06, 0.56, '#39343F', { at: [a, 0.04, 0] })]),
], x, 0.04, z, yaw)

type Plant = (id: keyof RideKinds, x: number, y: number, z: number, k: number, trunk?: number, squash?: number) => void

export function buildTop(road: Road, field: HeightField, bag: Bag, plant: Plant) {
  const top = topOf(road)
  const solids = bag.collisions
  const root = new Group()
  root.name = 'hilltop'
  root.position.set(top.at(0, 0).x, top.y, top.at(0, 0).z)
  root.rotation.y = top.face
  root.updateMatrixWorld(true)
  const block = (id: string, x: number, z: number, hx: number, hz: number, y0: number, y1: number, yaw = 0) => {
    const p = top.at(x, z)
    solids.add(box(id, p.x, p.z, hx, hz, top.y + y0, top.y + y1, top.face + yaw))
  }
  const round = (id: string, x: number, z: number, r: number, y0: number, y1: number) => {
    const p = top.at(x, z)
    solids.add(disc(id, p.x, p.z, r, top.y + y0, top.y + y1))
  }
  const grow = (id: keyof RideKinds, x: number, z: number, k: number, trunk = 0, y?: number, squash = 1) => {
    const p = top.at(x, z)
    plant(id, p.x, y === undefined ? field.at(p.x, p.z) : top.y + y, p.z, k, trunk, squash)
  }
  const wob = (i: number, k = 5.3) => Math.abs(Math.sin(i * k))
  const out: BufferGeometry[] = []
  /** A rail and its solid. */
  const fence = (id: string, a: [number, number, number], b: [number, number, number]) => {
    out.push(...rail(a, b))
    block(id, (a[0] + b[0]) / 2, (a[2] + b[2]) / 2, Math.abs(b[0] - a[0]) / 2 + 0.07, Math.abs(b[2] - a[2]) / 2 + 0.07, Math.min(a[1], b[1]), Math.max(a[1], b[1]) + 1.1)
  }

  // ---- The gravel lane, wider at the tables' foot, and the stone slabs over it ----
  root.add(solid(merge([
    P.box(46.4, 0.1, 8.4, GRAVEL, { at: [6.2, -0.012, -0.65] }), P.box(13, 0.1, 2.5, GRAVEL, { at: [16, -0.012, -6.1] }),
    P.cyl(4.2, 4.2, 0.1, GRAVEL, { at: [-17, -0.013, -0.65] }, 28), P.box(8.4, 0.1, 2, GRAVEL, { at: [-1.8, -0.013, 4.35] }),
    ...Array.from({ length: 17 }, (_, i) => [-1, 1].map((s) => {
      const u = i / 16
      const x = 12.6 + i * 0.83
      const z = -0.75 + 0.9 * u * u + s * 0.87 + (i % 2 ? 0.42 : -0.2)
      // (Cut short where the landing's own slabs begin.)
      const cut = x > 24.4 ? Math.max(0, z + 0.81 - 1.77) : 0
      return P.rbox(0.64, 0.05, 1.62 - cut, 0.02, STONE[(i * 2 + s + 1) % 3], { at: [x, 0.045, z - cut / 2], rot: [0, -0.05 - 0.1 * u, 0] })
    })).flat(),
    // Off the slabs onto the landing, and from the truck onto the deck.
    ...[0, 1].flatMap((i) => [-1, 1].map((s) => P.rbox(1.6, 0.05, 0.62, 0.02, STONE[(i + s + 1) % 3], { at: [26.4 + s * 0.85, 0.045, 2.25 + i * 0.76] }))),
    ...[0, 1, 2].flatMap((i) => [-1, 1].map((s) => P.rbox(1.72, 0.07, 0.52, 0.02, STONE[(i + s + 1) % 3], { at: [-2.2 + s * 0.92 + (i % 2) * 0.3, 0.05, 3.72 + i * 0.6] }))),
  ]), bag, false))

  // ---- The view deck: pale planks, the rail round three sides, the long counter and its benches, bulbs on tall poles ----
  const { x0, x1, z0, z1, floor: F } = DECK
  const len = x1 - x0
  out.push(P.box(len, 0.24, z1 - z0, '#8E7258', { at: [(x0 + x1) / 2, 0.02, (z0 + z1) / 2] }))
  const rows = 11
  const w = (z1 - z0) / rows
  for (let j = 0; j < rows; j++) for (let i = 0; i < 3; i++)
    out.push(P.box(len / 3 - 0.015, 0.06, w - 0.04, PALE[(i + j * 2) % 3], { at: [x0 + ((i + 0.5) * len) / 3, F - 0.03, z0 + (j + 0.5) * w] }))
  for (let x = x0 + 1; x < x1; x += 3.2) out.push(P.box(0.2, 5, 0.2, CREAM, { at: [x, -2.4, z1 - 0.25] }))
  fence('deck rail', [x0, F, z1 - 0.1], [x1, F, z1 - 0.1])
  fence('deck near rail', [x0 + 0.05, F, z0 + 0.1], [x0 + 0.05, F, z1 - 0.1])
  fence('deck end rail', [x1 - 0.05, F, z0 + 0.1], [x1 - 0.05, F, z1 - 0.1])
  // The counter: three weathered boards on cream frames, running the whole length of the rail.
  const C = COUNTER
  const cz = z1 - 0.12 - C.d / 2
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++)
    out.push(P.rbox((len - 0.2) / 4 - 0.012, 0.075, C.d / 3 - 0.012, 0.015, i % 2 === j % 2 ? CAP : BOARD, { at: [x0 + 0.1 + ((i + 0.5) * (len - 0.2)) / 4, F + C.h, cz + (j - 1) * (C.d / 3)] }))
  block('deck counter', (x0 + x1) / 2, cz, len / 2 - 0.1, C.d / 2, 0, F + C.h + 0.05)
  const pitch = len / C.bench.n
  for (let i = 0; i < C.bench.n; i++) {
    const x = x0 + (i + 0.5) * pitch
    const front = cz - C.d / 2 + 0.06
    out.push(P.box(0.09, C.h, 0.09, CREAM, { at: [x - pitch / 2 + 0.12, F + C.h / 2, front] }), P.box(pitch, 0.08, 0.06, CREAM, { at: [x, F + C.h - 0.08, front] }))
    out.push(place(counterBench(C.bench.w, C.bench.d), x, F, C.bench.z))
    block('counter bench', x, C.bench.z, C.bench.w / 2, C.bench.d / 2, 0, F + 0.5)
  }
  // White tables along the green side, and the yellow stool.
  for (const [i, x] of [3.3, 5.7].entries()) {
    out.push(table(x, F, 5.95), i ? stool(x + 0.95, F, 5.95) : place([P.cyl(0.27, 0.27, 0.08, '#F5B32B', { at: [0, 0.52, 0] }, 18), ...[0, 1, 2, 3].map((k) => P.cyl(0.035, 0.03, 0.52, '#8A5A3C', { at: [Math.sin(k * 1.571 + 0.78) * 0.2, 0.25, Math.cos(k * 1.571 + 0.78) * 0.2] }, 6))], x + 0.95, F, 5.95))
    block('deck table', x, 5.95, 0.58, 0.4, 0, F + 0.8)
    round('deck stool', x + 0.95, 5.95, 0.25, 0, F + 0.6)
  }
  const poles = [x0 - 5.5, x0 + 0.1, x0 + 7.3, x1 - 0.1, x1 + 6.5]
  const poleZ = [z1 - 0.1, z1 - 0.1, z1 - 0.1, z1 - 0.1, 5.6]
  poles.forEach((x, i) => out.push(P.box(0.11, i === 4 ? 4.4 : 3.8, 0.11, CREAM, { at: [x, i === 4 ? 1.8 : F + 1.8, poleZ[i]] })))
  for (let i = 1; i < poles.length; i++) {
    const [a, b] = [poles[i - 1], poles[i]]
    const n = Math.round((b - a) / 0.6)
    const at = (u: number): [number, number, number] => [a + (b - a) * u, F + 3.65 - Math.sin(u * Math.PI) * 0.55, poleZ[i - 1] + (poleZ[i] - poleZ[i - 1]) * u]
    for (let k = 0; k < n; k++) {
      const [p, q] = [at(k / n), at((k + 1) / n)]
      const flat = Math.hypot(q[0] - p[0], q[2] - p[2])
      out.push(P.box(Math.hypot(flat, q[1] - p[1]), 0.03, 0.03, '#4A4252', { at: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], rot: [0, Math.atan2(p[2] - q[2], q[0] - p[0]), Math.atan2(q[1] - p[1], flat)] }))
      if (k) out.push(P.cyl(0.035, 0.035, 0.12, '#4A4252', { at: [p[0], p[1] - 0.08, p[2]] }, 6), P.sphere(0.075, '#FFE9A8', { at: [p[0], p[1] - 0.19, p[2]] }, 8))
    }
  }
  // Palm-leaf panels leaning on its near end, waiting to go on a roof.
  for (let i = 0; i < 6; i++) out.push(P.prism([[-0.55, 0], [0.55, 0], [0.42, 1.05], [0, 1.5], [-0.42, 1.05]], 0.08, THATCH[i % 4], { at: [x0 - 0.5 - (i % 2) * 0.14, -0.05, z0 + 0.4 + i * 0.68], rot: [-0.22, Math.PI / 2, 0], order: 'YXZ' }))

  // ---- The waiting pavilion before it, open to the lane, two old trees growing up through its roof ----
  const V = PAVILION
  out.push(place([
    ...pavilion(V.w, V.d, 8, { fringe: false }),
    ...Array.from({ length: 14 }, (_, i) => P.sphere(0.07, '#FFE9A8', { at: [-V.w / 2 + 0.6 + i * 0.9, 2.86 - Math.sin(((i % 5) / 4) * Math.PI) * 0.16, V.d / 2 - 0.05] }, 8)),
    bench(-3.4, -1.5, 3), bench(1.2, -1.5, 3),
  ], V.x, 0, V.z, Math.PI))
  block('top pavilion', V.x, V.z, V.w / 2, V.d / 2 - 0.1, 0, 3.8)
  const lamps: Group[] = []
  for (const x of [-4.4, 0, 4.4]) {
    const l = lamp(bag)
    l.position.set(V.x + x, 3.36, V.z - 1)
    root.add(l)
    lamps.push(l)
  }
  for (const x of [-4.2, 3.4]) {
    out.push(P.torus(0.5, 0.05, '#7A5A42', { at: [V.x + x, 0.23, V.z - 0.6], rot: [Math.PI / 2, 0, 0] }))
    grow('tall', V.x + x, V.z - 0.6, 0.66, 0, 0)
  }

  // ---- The left side: the bank under the jungle, motorbikes, then the tables under their umbrellas ----
  out.push(bank())
  for (let i = 0; i < 30; i++) {
    const x = -8 + i * 1.4
    const k = wob(i)
    const b = bankAt(x)
    grow('fern', x, b - 1.4 - k * 0.8, 0.8 + k * 0.5, 0, 1.0 + k * 0.6)
    // (Only low ferns by the truck: the camera that watches everyone hop down stands there.)
    if (x < 0.5) continue
    grow(i % 6 === 1 ? 'banana' : 'shrub', x + 0.6, b - 2.6 - k * 0.8, i % 6 === 1 ? 0.7 : 1 + k * 0.4, 0, 1.6)
    if (i % 4 === 2) grow(i % 8 === 2 ? 'near' : 'near2', x, b - 5.6 - k * 1.5, 0.95 + k * 0.3)
    if (i % 7 === 3) grow('bamboo', x, b - 4.2, 0.8)
  }
  block('red bank', -0.8, -7, 9.2, 1.9, 0, 1.8)
  block('red bank', 16, -9.6, 7.5, 1.9, 0, 1.8)
  block('red bank', 28.5, -7, 5, 1.9, 0, 1.8)
  out.push(cart(1.2, -4.6), motorbike(4.2, -4.5, '#3E3A46', 0.5), motorbike(5.6, -4.55, '#3B6FB8', 0.55), motorbike(7, -4.6, '#E8483F', 0.5))
  block('cart', 1.2, -4.6, 0.9, 0.6, 0, 1.4)
  block('motorbikes', 5.6, -4.55, 2.1, 0.6, 0, 1.2)
  for (const x of [11.6, 16.6, 20.6]) {
    out.push(...umbrella(x, -5.5), longTable(x, 0.04, -5.5))
    block('umbrella table', x, -5.5, 1, 1.05, 0, 2.9)
  }
  out.push(frameBench(24.4, -4.55, 0.25), stool(26, 0.04, -4.5))
  block('bench', 24.6, -4.55, 1.3, 0.45, 0, 1)
  out.push(place([P.box(0.9, 0.62, 0.05, '#33457F', { at: [0, 0.42, 0], rot: [-0.35, 0, 0] })], 27.6, 0, -4.5, -0.9))

  // ---- The bed on the right: low green cover, elephant ears, and the trees on their stakes ----
  const greens = [new Color('#4F7F3F'), new Color('#6FA34C')]
  out.push(ground(BED.x0, BED.x1, () => BED.z0, bedEnd, (x, z) => bedY(x, z), (c, _x, _u, n) => c.copy(greens[0]).lerp(greens[1], 0.5 + n * 0.8)))
  const onStairs = (x: number, z: number) => x > LANDING.x0 - 0.7 && x < LANDING.x1 + 0.7 && z > LANDING.z0 - 0.6
  const cover = (x: number, z: number, i: number) => {
    if (onStairs(x, z) || Math.hypot(x - IVY.x, z - IVY.z) < 1.2) return
    grow('shrub', x, z, 0.52 + wob(i) * 0.16, 0, bedY(x, z) - 0.02, 0.5)
  }
  for (let i = 0; i < 14; i++) cover(29.9 + Math.floor(i / 2) * 0.8, 3.1 + (i % 2) * 1.5, i)
  for (const z of [3.8, 4.5, 5]) cover(2.7, z, z * 3)
  for (const z of [3.9, 4.8, 5.7, 6.6]) cover(24.2, z, z * 3)
  for (let i = 0; i < 9; i++) cover(3.2 + i * 0.72, 3.95 + (i % 2) * 0.75, i)
  for (let i = 0; i < 36; i++) cover(9.6 + Math.floor(i / 2) * 0.87, 4.05 + (i % 2) * 1.35 + wob(i, 3.1) * 0.4, i)
  for (const [i, [x, z, k]] of ([[8.8, 4.85, 0.5], [11.4, 4.75, 0.52], [15.2, 4.6, 0.48], [18.7, 4.8, 0.52], [21.8, 4.9, 0.44], [10, -6.7, 0.5], [22.6, -6.3, 0.48]] as const).entries()) {
    const y = z > 0 ? bedY(x, z) : 0
    grow('tall', x, z, k, 0, y)
    out.push(place(stakes(i), x, y, z))
    round('staked tree', x, z, 0.6, y - 0.5, y + 6)
  }
  for (const [i, [x, z]] of ([[3.3, 4.7], [7.2, 4.6], [4.5, 4.9], [9.5, 5], [13.2, 5.2], [16.8, 5.3], [17.6, 4.5], [20.3, 5.2], [24.1, 4.1], [24.3, 5.6], [29.8, 4.2], [30.2, 5.6], [-7.4, 4.6]] as const).entries())
    grow('taro', x, z, 0.8 + wob(i) * 0.4, 0, x < 0 ? -0.1 : bedY(x, z))
  // A bench at the bed's edge, looking back over the lane.
  out.push(frameBench(13.3, 4.2, Math.PI))
  block('bench', 13.3, 4.2, 1.05, 0.35, 0, 1)

  // ---- The end of the lane: the sign, its boulders, and the great tree wrapped in ivy ----
  const S = 1.9
  out.push(place([
    P.box(S + 0.14, S + 0.14, 0.09, '#5E6455', { at: [0, 1.95, 0] }), ...[-1, 1].map((s) => P.box(0.08, 1.4, 0.08, CREAM, { at: [s * S * 0.46, 0.6, 0] })),
  ], SIGN.x, 0, SIGN.z, SIGN.yaw))
  block('cafe sign', SIGN.x, SIGN.z, S / 2 + 0.07, 0.1, 0, 3, SIGN.yaw)
  const sign = picture(bag, S, S, 220, cafeSign)
  sign.position.set(SIGN.x + Math.sin(SIGN.yaw) * 0.055, 1.95, SIGN.z + Math.cos(SIGN.yaw) * 0.055)
  sign.rotation.y = SIGN.yaw
  // (The end of the lane is in the trees' shade: the board keeps its own colors, so it's easy to spot from the truck.)
  sign.traverse((o) => {
    if (o instanceof Mesh) o.material = bag.add(new MeshBasicMaterial({ map: (o.material as MeshToonMaterial).map }))
  })
  root.add(sign)
  for (const [i, [x, z, r]] of ([[28.1, -3.1, 0.56], [28.15, -1.35, 0.68], [28.4, 0.35, 0.5]] as const).entries()) {
    out.push(P.sphere(r, ['#C98F56', '#BE834C', '#D09A63'][i], { at: [x, r * 0.5, z], scale: [0.85, 0.74, 1.12], rot: [0.1, i, 0.12] }, 9))
    round('boulder', x, z, r, 0, r * 1.2)
  }
  out.push(P.cyl(0.32, IVY.r * 1.15, 13, '#6A584A', { at: [IVY.x, 6, IVY.z] }, 11))
  round('ivy tree', IVY.x, IVY.z, IVY.r * 1.2, -1, 10)
  grow('tall', IVY.x, IVY.z, 1.12, 0, 0)
  for (let i = 0; i < 34; i++) {
    const a = i * 2.4
    const out = 0.7 - i * 0.012
    grow('shrub', IVY.x + Math.sin(a) * out, IVY.z + Math.cos(a) * out, 0.56 + wob(i) * 0.12, 0, -0.1 + i * 0.26)
  }
  for (const [i, [x, z]] of ([[29.6, -2.6], [29.8, -0.9], [29.4, -4.6], [30.6, -3.6], [32.6, 0.4], [31.4, -1.4]] as const).entries()) {
    grow('shrub', x, z, 0.75, 0, 0)
    grow(i % 2 ? 'taro' : 'fern', x + 0.3, z + 0.7, 1.1, 0, 0)
  }
  for (const [x, z, k] of [[33.5, -4.2, 0.95], [37, -1, 1], [35, -8, 1.1], [41, -4, 1.1], [45, 1, 1]] as const) grow('near', x, z, k)

  // ---- The landing and the stairs down, between their white rails ----
  const L = LANDING
  const T = STAIRS
  const [lx, lz] = [(L.x0 + L.x1) / 2, (L.z0 + L.z1) / 2]
  out.push(P.box(L.x1 - L.x0, 0.14, L.z1 - L.z0, '#B9A684', { at: [lx, L.y - 0.12, lz] }))
  for (let i = 0; i < 20; i++) out.push(P.box(L.x1 - L.x0, 0.05, 0.215, PALE[(i * 2) % 3], { at: [lx, L.y - 0.025, L.z0 + 0.12 + i * 0.24] }))
  for (const x of [L.x0 + 0.1, L.x1 - 0.1]) for (const z of [L.z0 + 0.3, L.z1 - 0.2]) out.push(P.box(0.16, 3, 0.16, CREAM, { at: [x, L.y - 1.6, z] }))
  fence('landing rail', [L.x0 + 0.05, L.y, L.z0 + 0.1], [L.x0 + 0.05, L.y, L.z1])
  fence('landing rail', [L.x1 - 0.05, L.y, L.z0 + 0.1], [L.x1 - 0.05, L.y, L.z1])
  const tx = (T.x0 + T.x1) / 2
  const run = (T.z1 - T.z0) / T.n
  for (let i = 0; i < T.n; i++) out.push(P.box(T.x1 - T.x0, 0.09, run - 0.03, PALE[i % 3], { at: [tx, treadY(i) - 0.045, T.z0 + (i + 0.5) * run] }))
  for (const x of [T.x0 - 0.06, T.x1 + 0.06]) {
    const slope = Math.atan2(L.y - LOW, T.z1 - T.z0)
    out.push(P.box(0.1, 0.3, Math.hypot(L.y - LOW, T.z1 - T.z0), CREAM, { at: [x, (L.y + LOW) / 2 - 0.12, (T.z0 + T.z1) / 2], rot: [slope, 0, 0] }))
    fence('stair rail', [x, L.y, T.z0], [x, LOW, T.z1])
  }
  // Red ginger in the green on both sides.
  for (let i = 0; i < 12; i++) {
    const [x, z] = [i % 2 ? 24.5 - wob(i) * 0.5 : 29.4 + wob(i) * 0.6, 4.4 + i * 0.27]
    out.push(P.cone(0.075, 0.34, '#E23B3F', { at: [x, bedY(x, z) + 0.75 + wob(i, 2) * 0.25, z] }, 6))
    if (i % 3 === 0) grow('fern', x, z, 0.8, 0, bedY(x, z))
  }

  // ---- The long thatched hall down the slope: open sides, cream posts, wooden tables ----
  const H = HALL
  out.push(P.box(H.w, 0.16, H.d, PLANK[0], { at: [H.x, LOW - 0.08, H.z] }))
  for (let i = 0; i < 9; i++) out.push(P.box(H.w, 0.03, 0.03, '#7E5F48', { at: [H.x, LOW + 0.004, H.z - H.d / 2 + 0.6 * (i + 0.5)] }))
  for (let i = 0; i <= 5; i++) for (const s of [-1, 1]) {
    const x = H.x + (i / 5 - 0.5) * (H.w - 0.4)
    out.push(P.box(0.15, H.eave - LOW + 0.2, 0.15, CREAM, { at: [x, (H.eave + LOW) / 2 + 0.05, H.z + s * (H.d / 2 - 0.15)] }), P.box(0.2, 5, 0.2, CREAM, { at: [x, LOW - 2.6, H.z + s * (H.d / 2 - 0.4)] }))
  }
  out.push(...rail([H.x - H.w / 2, LOW, H.z + H.d / 2 - 0.1], [H.x + H.w / 2 - 0.1, LOW, H.z + H.d / 2 - 0.1], 0.85))
  for (let i = 0; i < 5; i++) for (const z of [-1.5, 1.2]) out.push(longTable(H.x - 5.6 + i * 2.75, LOW, H.z + z))
  out.push(place(thatchLong(H.w + 0.9, H.d + 1.5, H.rise), H.x, H.eave, H.z))
  block('thatched hall', H.x, H.z, H.w / 2 + 0.4, H.d / 2 + 0.7, LOW, H.eave + H.rise)

  // ---- The round hut (the bar): the fridge and the cake counter at the foot of the stairs, the white kitchen behind ----
  const U = HUT
  // (Its floor runs in under the planks at the foot of the stairs: a little lower, or the two flicker.)
  const uy = LOW - 0.04
  out.push(P.cyl(U.r - 0.8, U.r - 0.8, U.eave - uy, '#D6C7AC', { at: [U.x, (U.eave + uy) / 2, U.z] }, 24), P.cyl(U.r + 0.1, U.r + 0.1, 0.16, PLANK[1], { at: [U.x, uy - 0.08, U.z] }, 24))
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + (i / 6) * Math.PI
    out.push(P.box(0.13, U.eave - uy, 0.13, CREAM, { at: [U.x + Math.sin(a) * (U.r - 0.5), (U.eave + uy) / 2, U.z + Math.cos(a) * (U.r - 0.5)] }))
  }
  out.push(place([
    P.rbox(0.9, 1.9, 0.75, 0.04, TABLE, { at: [0, 0.95, 0] }), P.box(0.74, 1.5, 0.04, '#5F7F8C', { at: [0, 1.0, 0.37] }),
    ...Array.from({ length: 12 }, (_, i) => P.cyl(0.055, 0.06, 0.24, ['#E8483F', '#6DB25A', '#FFB347', '#F7F8FA'][i % 4], { at: [-0.25 + (i % 4) * 0.165, 0.5 + Math.floor(i / 4) * 0.42, 0.4] }, 8)),
  ], 29.75, uy, 12.9, -Math.PI / 2))
  out.push(place([
    P.rbox(1.7, 0.75, 0.7, 0.04, CREAM, { at: [0, 0.38, 0] }), P.rbox(1.6, 0.5, 0.6, 0.03, '#CFE4EA', { at: [0, 1.0, 0] }), P.rbox(1.72, 0.06, 0.72, 0.02, PLANK[2], { at: [0, 1.28, 0] }),
    ...[-0.5, 0, 0.5].map((x, i) => P.cyl(0.15, 0.15, 0.14, ['#FF9DBF', '#8A5A3C', '#FFE08C'][i], { at: [x, 0.92, 0.28] }, 12)),
  ], 29.85, uy, 14.7, -Math.PI / 2))
  block('drinks fridge', 29.75, 12.9, 0.4, 0.5, LOW, LOW + 1.9)
  block('cake counter', 29.85, 14.7, 0.4, 0.9, LOW, LOW + 1.3)
  out.push(place(thatchRound(U.r, U.rise), U.x, U.eave, U.z))
  round('round hut', U.x, U.z, U.r - 0.8, LOW, U.eave)
  round('round hut roof', U.x, U.z, U.r, U.eave - 0.2, U.eave + U.rise)
  const Q = KITCHEN
  out.push(P.box(Q.w, 2.9, Q.d, '#D9CDB8', { at: [Q.x, LOW + 1.45, Q.z] }), P.box(Q.w + 0.8, 0.14, Q.d + 0.8, TABLE, { at: [Q.x, LOW + 3, Q.z] }))
  for (let i = 0; i < 9; i++) out.push(P.box(0.08, 0.08, Q.d + 0.8, '#DCDFE8', { at: [Q.x - Q.w / 2 + (i * Q.w) / 8, LOW + 3.1, Q.z] }))
  block('kitchen', Q.x, Q.z, Q.w / 2, Q.d / 2, LOW, LOW + 3.1)

  // ---- The wooden floor at the foot of the stairs, then the tiled terrace and the bay ----
  out.push(P.box(5, 0.16, TERRACE.z0 - T.z1 + 1, '#BFAE86', { at: [27.1, LOW - 0.09, (TERRACE.z0 + T.z1 - 1) / 2] }))
  for (let i = 0; i < 9; i++) out.push(P.box(5, 0.03, 0.5, i % 2 ? '#CDBD96' : '#D6C7A2', { at: [27.1, LOW - 0.015, T.z1 - 0.8 + i * 0.53] }))
  const M = TERRACE
  const [mw, md] = [M.x1 - M.x0, M.z1 - M.z0]
  out.push(P.box(mw, 0.3, md, '#B4714F', { at: [(M.x0 + M.x1) / 2, M.y - 0.19, (M.z0 + M.z1) / 2] }))
  const [cols, lines] = [15, 8]
  for (let i = 0; i < cols; i++) for (let j = 0; j < lines; j++) out.push(P.box(mw / cols - 0.03, 0.04, md / lines - 0.03, TILE[(i * 5 + j * 7) % 3], { at: [M.x0 + ((i + 0.5) * mw) / cols, M.y - 0.02, M.z0 + ((j + 0.5) * md) / lines] }))
  for (let x = M.x0 + 0.4; x <= M.x1; x += 3.2) for (const z of [M.z0 + 0.6, M.z1 - 0.4]) out.push(P.box(0.24, 7, 0.24, CREAM, { at: [x, M.y - 3.8, z] }))
  fence('terrace rail', [M.x0 + 0.1, M.y, M.z1 - 0.1], [M.x1 - 0.1, M.y, M.z1 - 0.1])
  fence('terrace side', [M.x0 + 0.1, M.y, M.z0 + 0.1], [M.x0 + 0.1, M.y, M.z1 - 0.1])
  fence('terrace side', [M.x1 - 0.1, M.y, M.z0 + 0.1], [M.x1 - 0.1, M.y, M.z1 - 0.1])
  // The menu on its stand, the two big fans, a table under an open umbrella and two umbrellas still shut.
  out.push(place([P.rbox(0.6, 0.09, 0.45, 0.03, TEAK, { at: [0, 0.05, 0] }), P.box(0.1, 1.1, 0.1, TEAK, { at: [0, 0.6, 0] }), P.rbox(0.62, 0.05, 0.46, 0.02, TEAK, { at: [0, 1.17, 0], rot: [0.4, 0, 0] }), P.box(0.5, 0.02, 0.36, '#FFFFFF', { at: [0, 1.205, 0.005], rot: [0.4, 0, 0] })], 24.7, M.y, 16.7, 2.7))
  round('menu stand', 24.7, 16.7, 0.35, M.y, M.y + 1.3)
  for (const [x, z, a] of [[24.95, 13.4, 1.7], [24.95, 14.7, 1.3]]) out.push(place([P.cyl(0.24, 0.27, 0.05, '#DCDFE8', { at: [0, 0.03, 0] }, 14), P.cyl(0.03, 0.03, 1.1, '#DCDFE8', { at: [0, 0.55, 0] }, 7), P.torus(0.3, 0.025, TABLE, { at: [0, 1.2, 0.05] }), P.cyl(0.27, 0.27, 0.03, '#C9D2E0', { at: [0, 1.2, 0.05], rot: [Math.PI / 2, 0, 0] }, 16), P.sphere(0.09, '#DCDFE8', { at: [0, 1.2, 0] }, 8)], x, LOW, z, a))
  block('fans', 24.9, 14.05, 0.2, 0.95, LOW, LOW + 1.5)
  out.push(...umbrella(31.4, 19.4, M.y), table(31.4, M.y, 19.4), ...[-1, 1].map((s) => stool(31.4 + s * 0.95, M.y, 19.4)))
  round('terrace table', 31.4, 19.4, 1.15, M.y, M.y + 1)
  out.push(table(22.4, M.y, 20.6), ...[-1, 1].map((s) => stool(22.4 + s * 0.9, M.y, 20.6)))
  round('terrace table', 22.4, 20.6, 1.1, M.y, M.y + 1)
  for (const [x, z] of [[24, 21.6], [29.2, 21.7]]) {
    out.push(P.cyl(0.04, 0.04, 2.8, TEAK, { at: [x, M.y + 1.4, z] }, 7), P.cone(0.24, 1.7, '#F6F1E6', { at: [x, M.y + 2, z] }, 9), P.cyl(0.32, 0.36, 0.14, '#C9C4BC', { at: [x, M.y + 0.07, z] }, 12))
    round('shut umbrella', x, z, 0.35, M.y, M.y + 2.8)
  }
  // White paper bunting from the hall to the hut.
  for (let i = 0; i < 9; i++) {
    const u = (i + 0.5) / 9
    out.push(P.prism([[-0.22, 0], [0.22, 0], [0.2, -0.3], [0, -0.46], [-0.2, -0.3]], 0.02, '#FFFFFF', { at: [24.95 + u * 4.3, 0.25 - Math.sin(u * Math.PI) * 0.3, 15.6], rot: [0.08, 0, 0] }))
  }

  // ---- Down the slope: the low roof under the terrace, and the big patio with its white tables and orange bean bags ----
  const N = MIDDLE
  out.push(P.box(N.w, 2, N.d - 1, '#F4F1EA', { at: [N.x, N.y - 1.2, N.z] }), P.box(N.w + 0.05, 0.9, N.d - 1.6, '#6E8C93', { at: [N.x, N.y - 0.9, N.z] }), place(thatchLong(N.w + 1, N.d + 1, 1.3, 3), N.x, N.y, N.z))
  const A = PATIO
  out.push(
    P.box(A.w, 0.3, A.d, '#B7A67C', { at: [A.x, A.y - 0.15, A.z] }), P.box(A.w, 0.05, 1.1, '#E4E2DE', { at: [A.x, A.y + 0.02, A.z + A.d / 2 - 0.6] }),
    ...[-0.7, 1.2].map((z) => P.box(A.w, 0.03, 0.07, TABLE, { at: [A.x, A.y + 0.01, A.z + z] })),
    // The thatch skirt round its edge.
    ...Array.from({ length: Math.round(A.w / 0.34) }, (_, i) => bunch(i, A.x - A.w / 2 + i * 0.34, A.y - 0.5, A.z + A.d / 2 + 0.45, 0, 1, 1.2)),
    P.box(A.w + 0.6, 0.12, 0.9, THATCH[0], { at: [A.x, A.y - 0.3, A.z + A.d / 2 + 0.2], rot: [0.4, 0, 0] }),
    ...rail([A.x - A.w / 2, A.y, A.z + A.d / 2 - 0.1], [A.x + A.w / 2, A.y, A.z + A.d / 2 - 0.1], 0.9), ...rail([A.x - A.w / 2, A.y, A.z - A.d / 2 + 0.1], [A.x + A.w / 2, A.y, A.z - A.d / 2 + 0.1], 0.9), ...rail([A.x - A.w / 2, A.y, A.z - A.d / 2], [A.x - A.w / 2, A.y, A.z + A.d / 2], 0.9),
  )
  for (let x = A.x - A.w / 2 + 0.5; x <= A.x + A.w / 2; x += 3) for (const s of [-1, 1]) out.push(P.box(0.24, 8, 0.24, '#CFC8BA', { at: [x, A.y - 4.2, A.z + s * (A.d / 2 - 0.5)] }))
  for (let i = 0; i < 6; i++) {
    const [x, z] = [A.x - 7.4 + i * 2.9, A.z - 2.1]
    out.push(table(x, A.y, z), chair(x - 0.95, A.y, z, Math.PI / 2), chair(x + 0.95, A.y, z, -Math.PI / 2))
  }
  for (let i = 0; i < 9; i++) out.push(P.sphere(0.6, i % 3 ? ORANGE : '#E97B2E', { at: [A.x - 7.8 + i * 1.85, A.y + 0.36, A.z + 0.3 + (i % 2) * 1], scale: [0.9, 0.72, 0.9] }, 12), P.sphere(0.36, i % 3 ? ORANGE : '#E97B2E', { at: [A.x - 7.8 + i * 1.85, A.y + 0.78, A.z + 0.02 + (i % 2) * 1] }, 10))

  // ---- Banana leaves under every rail ----
  for (let i = 0; i < 10; i++) grow('banana', x0 - 2.5 + i * 1.25, z1 + 1.1 + wob(i, 7.7) * 1.2, 0.62 + wob(i, 7.7) * 0.18, 0, -1.75 - wob(i, 3) * 0.5)
  for (let i = 0; i < 9; i++) grow('banana', 8.6 + (i % 5) * 3.4, i < 5 ? 15.4 + wob(i) * 1.5 : 17.2, 0.75 + wob(i, 3) * 0.2, 0, i < 5 ? -4.6 : -5.6)
  for (let i = 0; i < 10; i++) {
    const [x, z] = i < 5 ? [35.6 + (i % 2) * 1.6, 14.8 + i * 2] : [-4.5 + (i - 5) * 0.8, 15 + (i - 5) * 2.4]
    grow('banana', x, z, 1 + wob(i) * 0.2)
  }

  // The slope between the hall and the patio is all bananas.
  for (let i = 0; i < 26; i++) {
    const [x, z] = [-5 + ((i * 7) % 26) * 0.98, 13.8 + (i % 4) * 1.35 + wob(i, 2.3) * 0.6]
    const y = field.at(top.at(x, z).x, top.at(x, z).z) - top.y
    grow('banana', x, z, 0.85 + wob(i) * 0.3, 0, Math.min(y, -4.4))
    grow('shrub', x + 0.9, z + 0.5, 1.2, 0, Math.min(y, -4.4))
  }
  for (let i = 0; i < 16; i++) grow(i % 3 ? 'banana' : 'shrub', -1 + i * 2.4, 28.6 + wob(i) * 3 + (i > 8 ? 3 : 0), 1.1)

  root.add(solid(merge(out), bag))
  return { root, lamps }
}
