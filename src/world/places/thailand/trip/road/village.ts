import { box } from '../../../../engine3d/collisions'
// The Nan look's villages (build.ts, `look.villages`; Dad's photo of a village in the hills): houses scattered beside the
// road and up the slope, wooden on stilts or plastered on the ground, under tin roofs in pink, blue, red, teal and
// silver; a water jar by the steps, a pink bougainvillea, a banana or two. In town (`town`): two-storey shophouses
// shoulder to shoulder facing the road behind a pavement, each open below on what it sells, under a striped awning, with
// pots of green out front. A mesh per stretch of houses.
import { BufferGeometry, Color, Group, Matrix4, Mesh, Vector3 } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import { planted, type Spot } from '../../../../engine3d/foliage'
import type { V3 } from '../../../../engine3d/geo'
import { surfaces } from '../../../../engine3d/surface'
import { rng, type HeightField } from './build'
import type { Clear } from './forest'
import { bush } from './greens'
import { LAND, LandSheet, landToon } from './land'
import type { Road } from './road'

/** A village: `n` houses round `s` (meters along the road), on its left (`side` 1) or right (-1), from `near` to `far`
 *  meters from the road's middle. `town`: shophouses in a row along the road instead. */
export interface Village {
  s: number
  side: number
  n: number
  near?: number
  far?: number
  town?: boolean
}

const K = surfaces({
  '#A77B5C': ['wood', '#9C7050'], '#C98F6B': ['wood', '#B98058'], '#8A6248': ['wood'], '#7A5A48': ['wood'], '#5E4636': ['wood'],
  '#B7AFA6': ['earth', '#A9A29C'],
})
const { P, merge, solid } = K

const WALLS = ['#A77B5C', '#EFE6D8', '#DCE6EA', '#C98F6B', '#BCD3DE', '#F0DDC0', '#A77B5C']
const ROOFS = ['#D9849F', '#5B83B8', '#B9584C', '#4F9C92', '#BFC3CC', '#C98A54', '#8E5A4A']
const DARK = '#4A3A40'
const STILT = '#7A5A48'
const FRAME = '#5E4636'
const GLASS = '#9CC3D6'
const BLOOM = ['#E8589A', '#F07FB4', '#F2A3C6']

/** A gable roof of ribbed tin over a w x d house whose walls end at `y`, its ridge along x. */
function tinRoof(w: number, d: number, y: number, pitch: number, color: string, over = 0.6): BufferGeometry[] {
  const run = d / 2 + over
  const slope = run / Math.cos(pitch)
  const mid = y + Math.tan(pitch) * (d / 2 - run / 2)
  const rib = `#${new Color(color).multiplyScalar(0.8).getHexString()}`
  const parts: BufferGeometry[] = []
  for (const side of [-1, 1]) {
    parts.push(P.box(w + 0.9, 0.09, slope, color, { at: [0, mid + 0.05, (side * run) / 2], rot: [side * pitch, 0, 0] }))
    const n = Math.round((w + 0.9) / 0.55)
    for (let i = 0; i <= n; i++) parts.push(P.box(0.07, 0.05, slope, rib, { at: [-(w + 0.9) / 2 + (i / n) * (w + 0.9), mid + 0.12, (side * run) / 2], rot: [side * pitch, 0, 0] }))
    // The eave's board, in shade.
    parts.push(P.box(w + 0.9, 0.14, 0.06, FRAME, { at: [0, y - Math.tan(pitch) * over + 0.02, side * (run - 0.02)] }))
  }
  parts.push(P.box(w + 1, 0.12, 0.3, rib, { at: [0, y + Math.tan(pitch) * (d / 2) + 0.12, 0] }))
  return parts
}

/** A window with its frame, a cross bar, a sill, and wooden shutters folded back. */
function shutters(x: number, y: number, z: number, w: number, h: number, color: string): BufferGeometry[] {
  return [
    P.box(w + 0.14, h + 0.14, 0.06, '#FBF6EE', { at: [x, y, z] }),
    P.box(w, h, 0.08, GLASS, { at: [x, y, z + 0.01] }),
    P.box(0.05, h, 0.1, '#FBF6EE', { at: [x, y, z + 0.01] }),
    P.box(w, 0.05, 0.1, '#FBF6EE', { at: [x, y + h * 0.12, z + 0.01] }),
    P.box(w + 0.3, 0.08, 0.2, '#FBF6EE', { at: [x, y - h / 2 - 0.09, z + 0.07] }),
    ...[-1, 1].flatMap((s) => [
      P.box(w * 0.5, h, 0.05, color, { at: [x + s * (w * 0.76 + 0.04), y, z + 0.06], rot: [0, s * -0.22, 0] }),
      ...[-0.3, -0.1, 0.1, 0.3].map((k) => P.box(w * 0.38, 0.05, 0.03, `#${new Color(color).multiplyScalar(0.8).getHexString()}`, { at: [x + s * (w * 0.76 + 0.04), y + k * h, z + 0.11], rot: [0, s * -0.22, 0] })),
    ]),
  ]
}

/** One house round the origin facing +z: on stilts or not, a ribbed tin roof, a porch, a door and shuttered windows, a
 *  jar by the steps. */
function house(rand: () => number): BufferGeometry[] {
  const w = 4.8 + rand() * 2.2
  const d = 3.9 + rand() * 1.2
  const raised = rand() < 0.6
  const lift = raised ? 1.4 : 0.2
  const h = 2.5
  const wall = WALLS[Math.floor(rand() * WALLS.length)]
  const roof = ROOFS[Math.floor(rand() * ROOFS.length)]
  const wood = wall === '#A77B5C' || wall === '#C98F6B'
  const leaf = ['#5F8F86', '#7A9A5E', '#5B83B8', '#8A6248'][Math.floor(rand() * 4)]
  const parts: BufferGeometry[] = []
  if (raised) for (const x of [-w / 2 + 0.3, 0, w / 2 - 0.3]) for (const z of [-d / 2 + 0.3, d / 2 - 0.3]) parts.push(P.box(0.22, lift + 1, 0.22, STILT, { at: [x, (lift + 1) / 2 - 1, z] }))
  else parts.push(P.box(w + 0.3, 1.2, d + 0.3, '#B7AFA6', { at: [0, -0.4, 0] }))
  parts.push(P.box(w, h, d, wall, { at: [0, lift + h / 2, 0] }))
  // Planks and corner posts on the wooden ones.
  if (wood) for (let i = 1; i < 6; i++) parts.push(P.box(w + 0.03, 0.035, d + 0.03, '#7A5A48', { at: [0, lift + (i / 6) * h, 0] }))
  for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) parts.push(P.box(0.18, h, 0.18, wood ? FRAME : '#FBF6EE', { at: [x, lift + h / 2, z] }))
  const pitch = 0.52
  parts.push(...tinRoof(w, d, lift + h, pitch, roof))
  const peak = Math.tan(pitch) * (d / 2)
  for (const x of [-w / 2 + 0.05, w / 2 - 0.05]) parts.push(P.prism([[-d / 2, 0], [d / 2, 0], [0, peak]], 0.1, wall, { at: [x, lift + h, 0], rot: [0, Math.PI / 2, 0] }))
  // The door, open on a dark room; the windows; the porch with its rail and little roof.
  const dx = -w * 0.2
  parts.push(P.box(1.1, 1.95, 0.06, FRAME, { at: [dx, lift + 0.97, d / 2 + 0.01] }), P.box(0.9, 1.8, 0.08, DARK, { at: [dx, lift + 0.9, d / 2 + 0.02] }), P.box(0.5, 1.8, 0.06, leaf, { at: [dx + 0.68, lift + 0.9, d / 2 + 0.22], rot: [0, -0.9, 0] }))
  parts.push(...shutters(w * 0.22, lift + 1.45, d / 2 + 0.01, 0.8, 0.85, leaf))
  parts.push(P.box(w, 0.1, 1.2, '#8A6248', { at: [0, lift - 0.02, d / 2 + 0.6] }))
  for (const x of [-w / 2 + 0.1, w / 2 - 0.1]) parts.push(P.box(0.12, lift + 2.2, 0.12, FRAME, { at: [x, (lift + 2.2) / 2, d / 2 + 1.1] }))
  parts.push(P.box(w + 0.6, 0.07, 1.6, roof, { at: [0, lift + 2.3, d / 2 + 0.75], rot: [0.22, 0, 0] }))
  if (raised) {
    parts.push(P.box(w * 0.62, 0.08, 0.08, FRAME, { at: [w * 0.18, lift + 0.8, d / 2 + 1.1] }))
    for (let i = 0; i < 6; i++) parts.push(P.box(0.05, 0.8, 0.05, FRAME, { at: [w * (-0.12 + i * 0.12), lift + 0.4, d / 2 + 1.1] }))
    for (let i = 0; i < 4; i++) parts.push(P.box(1, 0.09, 0.34, STILT, { at: [dx, lift - 0.3 - i * 0.36, d / 2 + 1.3 + i * 0.3] }))
  }
  parts.push(P.sphere(0.42, '#8C5A3C', { at: [w * 0.38, 0.4, d / 2 + 1.7], scale: [1, 1.1, 1] }, 12), P.cyl(0.3, 0.26, 0.1, '#6E452E', { at: [w * 0.38, 0.85, d / 2 + 1.7] }, 12))
  return parts
}

/** What a shop sells, heaped on its table and drawn on its sign (no writing: nobody here reads yet). */
const GOODS: { heap: string[]; sign: (at: V3) => BufferGeometry[] }[] = [
  { heap: ['#F2A03D', '#E8604A', '#F4C84A'], sign: ([x, y, z]) => [P.sphere(0.2, '#F2A03D', { at: [x, y, z], scale: [1, 1, 0.3] }, 10), P.box(0.05, 0.12, 0.04, '#5F8F4A', { at: [x, y + 0.22, z] })] },
  { heap: ['#7FA85A', '#A9C46A', '#5F8F4A'], sign: ([x, y, z]) => [-0.16, 0, 0.16].map((k) => P.sphere(0.16, '#7FB060', { at: [x + k, y + (k ? 0 : 0.1), z], scale: [0.6, 1.1, 0.3] }, 8)) },
  { heap: ['#F07FB4', '#F6D36A', '#FFFFFF'], sign: ([x, y, z]) => [...[0, 1, 2, 3, 4].map((k) => P.sphere(0.11, '#F07FB4', { at: [x + Math.sin(k * 1.257) * 0.15, y + Math.cos(k * 1.257) * 0.15, z], scale: [1, 1, 0.4] }, 8)), P.sphere(0.09, '#F6C84A', { at: [x, y, z + 0.03], scale: [1, 1, 0.5] }, 8)] },
  { heap: ['#6FA8C8', '#E9A2BE', '#C9B8E8'], sign: ([x, y, z]) => [P.sphere(0.24, '#6FA8C8', { at: [x, y, z], scale: [1.2, 0.6, 0.3] }, 10), P.cone(0.15, 0.22, '#6FA8C8', { at: [x + 0.34, y, z], rot: [0, 0, Math.PI / 2], scale: [1, 1, 0.3] }, 6)] },
  { heap: ['#F6EBD8', '#D9A868', '#B97B4A'], sign: ([x, y, z]) => [P.sphere(0.26, '#F6EBD8', { at: [x, y - 0.02, z], scale: [1, 0.62, 0.3] }, 10), P.box(0.56, 0.06, 0.08, '#C95A50', { at: [x, y + 0.09, z] })] },
]

/** A two-storey shophouse round the origin facing +z, the shop open below under a striped awning, someone's home above:
 *  plaster with shuttered windows, or old teak with a balcony and a tin gable. */
function shophouse(rand: () => number, i: number): BufferGeometry[] {
  const w = 4.45
  const d = 7
  const f = d / 2
  const teak = rand() < 0.3
  const wall = teak ? '#A77B5C' : ['#F3E7D3', '#F2D6C4', '#D5E3E6', '#F1D3DA', '#DDE6CF', '#F0DDAE', '#DAD3EA'][Math.floor(rand() * 7)]
  const cloth = ['#D9688F', '#5B83B8', '#4F9C92', '#DE9A4E', '#C2584E', '#8E78BE'][Math.floor(rand() * 6)]
  const leaf = ['#5F8F86', '#7A9A5E', '#8A6248', '#6C8FB5', '#B4746E'][Math.floor(rand() * 5)]
  const goods = GOODS[(i + Math.floor(rand() * 2)) % GOODS.length]
  const trim = teak ? FRAME : '#FBF6EE'
  const h = 5.7 + rand() * 1.1
  const S = 2.85
  const parts: BufferGeometry[] = [
    // Upstairs, and the shop below: walls either side, a lit back wall, a tiled floor.
    P.box(w, h - S, d, wall, { at: [0, S + (h - S) / 2, 0] }),
    ...[-1, 1].map((s) => P.box(0.3, S, d, wall, { at: [s * (w / 2 - 0.15), S / 2, 0] })),
    P.box(w, S, 0.2, '#C9A070', { at: [0, S / 2, f - 2.6] }),
    P.box(w - 0.6, 0.16, 3, '#C9BFB4', { at: [0, 0.08, f - 1.3] }),
    P.box(w, 0.32, 0.12, trim, { at: [0, S, f + 0.03] }),
    ...[-1, 1].map((s) => P.box(0.2, h, 0.14, trim, { at: [s * (w / 2 - 0.1), h / 2, f + 0.03] })),
    // Shelves of tins and jars along the back.
    ...[0.9, 1.55, 2.2].flatMap((y, r) => [P.box(w - 0.8, 0.06, 0.4, '#8A6248', { at: [0, y, f - 2.3] }), ...Array.from({ length: 6 }, (_, k) => P.box(0.3, 0.26 + ((k + r) % 3) * 0.08, 0.24, [...goods.heap, cloth, '#F6EBD8'][(k * 2 + r) % 5], { at: [-1.5 + k * 0.6, y + 0.18, f - 2.25] }))]),
    P.sphere(0.14, '#FFE9B0', { at: [0, 2.45, f - 1.2] }, 8),
  ]
  // Upstairs: two shuttered windows, or a balcony and its doors.
  if (teak) {
    for (let k = 1; k < 5; k++) parts.push(P.box(w - 0.4, 0.035, 0.05, '#7A5A48', { at: [0, S + (k / 5) * (h - S), f + 0.02] }))
    parts.push(P.box(w - 0.3, 0.12, 0.9, '#8A6248', { at: [0, S + 0.3, f + 0.45] }), P.box(w - 0.3, 0.08, 0.08, FRAME, { at: [0, S + 1.1, f + 0.86] }))
    for (let k = 0; k <= 9; k++) parts.push(P.box(0.05, 0.8, 0.05, FRAME, { at: [-w / 2 + 0.2 + (k / 9) * (w - 0.4), S + 0.72, f + 0.86] }))
    for (const x of [-0.95, 0.95]) parts.push(...shutters(x, S + 1.45, f + 0.02, 0.62, 1.4, leaf))
    parts.push(...tinRoof(w - 0.5, d, h, 0.4, ROOFS[Math.floor(rand() * ROOFS.length)], 0.5))
    for (const x of [-w / 2 + 0.3, w / 2 - 0.3]) parts.push(P.prism([[-d / 2, 0], [d / 2, 0], [0, Math.tan(0.4) * (d / 2)]], 0.1, wall, { at: [x, h, 0], rot: [0, Math.PI / 2, 0] }))
  } else {
    for (const x of [-1.02, 1.02]) parts.push(...shutters(x, S + 1.55, f + 0.02, 0.72, 1.15, leaf))
    // The parapet: a cornice, and a raised middle on every other one.
    parts.push(P.box(w + 0.12, 0.2, d + 0.2, trim, { at: [0, h, 0] }), P.box(w, 0.5, 0.2, wall, { at: [0, h + 0.3, f - 0.05] }), P.box(w + 0.08, 0.1, 0.3, trim, { at: [0, h + 0.58, f - 0.05] }))
    if (rand() < 0.5) parts.push(P.prism([[-1, 0], [1, 0], [0.7, 0.5], [0, 0.72], [-0.7, 0.5]], 0.2, wall, { at: [0, h + 0.6, f - 0.05] }), P.sphere(0.16, trim, { at: [0, h + 0.88, f + 0.05], scale: [1, 1, 0.4] }, 10))
    if (rand() < 0.45) parts.push(P.rbox(0.8, 0.5, 0.4, 0.05, '#E4E2E0', { at: [w * 0.26, S + 0.5, f + 0.25] }), P.cyl(0.17, 0.17, 0.05, '#A9A6A6', { at: [w * 0.22, S + 0.5, f + 0.46], rot: [Math.PI / 2, 0, 0] }, 12))
  }
  // The awning: strips of cloth sloping out over the pavement, a scalloped edge, two poles.
  const N = 8
  for (let k = 0; k < N; k++) {
    const x = -w / 2 + 0.2 + ((k + 0.5) / N) * (w - 0.4)
    const c = k % 2 ? '#FBF3E6' : cloth
    parts.push(P.box((w - 0.4) / N, 0.05, 1.5, c, { at: [x, S - 0.32, f + 0.72], rot: [0.33, 0, 0] }), P.cyl((w - 0.4) / N / 2, (w - 0.4) / N / 2, 0.04, c, { at: [x, S - 0.62, f + 1.43], rot: [Math.PI / 2, 0, 0] }, 10))
  }
  // Its sign: a board with a picture.
  parts.push(P.rbox(1.7, 0.66, 0.1, 0.08, FRAME, { at: [0, S + 0.24, f + (teak ? 0.95 : 0.14)] }), P.rbox(1.56, 0.54, 0.1, 0.07, '#FBF0D8', { at: [0, S + 0.24, f + (teak ? 0.98 : 0.17)] }), ...goods.sign([0, S + 0.24, f + (teak ? 1.05 : 0.24)]))
  // Out front: a table heaped with what it sells, in crates.
  parts.push(P.box(2.5, 0.1, 0.9, '#8A6248', { at: [-0.5, 0.78, f + 0.1] }), P.box(2.4, 0.7, 0.75, cloth, { at: [-0.5, 0.38, f + 0.1] }))
  for (let k = 0; k < 4; k++) {
    const x = -1.42 + k * 0.62
    const c = goods.heap[k % 3]
    parts.push(P.box(0.55, 0.16, 0.6, '#C98F6B', { at: [x, 0.9, f + 0.12] }))
    for (const [a, y, b] of [[-0.13, 0.99, -0.13], [0.13, 0.99, -0.12], [-0.12, 0.99, 0.14], [0.13, 0.99, 0.13], [0, 1.12, 0]]) parts.push(P.sphere(0.145, c, { at: [x + a, y, f + 0.12 + b] }, 5))
  }
  // Paper lanterns under some awnings, a stool by some doors.
  if (rand() < 0.5) for (const x of [-1.3, 0, 1.3]) parts.push(P.sphere(0.19, x ? '#F07FB4' : '#F6C84A', { at: [x, S - 0.88, f + 1.15], scale: [1, 1.15, 1] }, 10))
  if (rand() < 0.6) parts.push(P.cyl(0.19, 0.16, 0.42, ['#D9688F', '#5B83B8', '#4F9C92'][Math.floor(rand() * 3)], { at: [1.35, 0.24, f + 0.6] }, 10))
  return parts
}

/** The pavement in front of a row of shophouses, its edge a low curb painted red and white. */
function pavement(road: Road, field: HeightField, v: Village, bag: Bag) {
  const sheet = new LandSheet()
  const from = Math.max(0, v.s - 3)
  const to = v.s + (v.n - 1) * SHOP_EVERY + 3
  const stone = new Color('#B9B1AC')
  const paint = [new Color('#F4EEE6'), new Color('#C9574F')]
  const l0 = road.half + 2.9
  const l1 = road.half + 6.2
  let last: number[] = []
  for (let s = from; s <= to; s++) {
    const row = [l0, (l0 + l1) / 2, l1].map((l) => {
      const p = road.spotAt(s, v.side * l)
      return sheet.corner(p.x, field.at(p.x, p.z) + 0.16, p.z, stone, LAND.paving, l - l0, s)
    })
    if (last.length) for (let j = 0; j < 2; j++) v.side > 0 ? sheet.quad(last[j], row[j], last[j + 1], row[j + 1]) : sheet.quad(last[j + 1], row[j + 1], last[j], row[j])
    last = row
    if (s >= to) break
    const c = paint[Math.floor(s / 2) % 2]
    const at = (k: number, l: number, y: number) => {
      const p = road.spotAt(k, v.side * l)
      return sheet.corner(p.x, field.at(p.x, p.z) + y, p.z, c, LAND.ground)
    }
    const e = [at(s, l0 - 0.16, -0.1), at(s + 1, l0 - 0.16, -0.1), at(s, l0 - 0.13, 0.19), at(s + 1, l0 - 0.13, 0.19), at(s, l0 + 0.08, 0.19), at(s + 1, l0 + 0.08, 0.19)]
    for (const j of [0, 2]) v.side > 0 ? sheet.quad(e[j], e[j + 1], e[j + 2], e[j + 3]) : sheet.quad(e[j + 2], e[j + 3], e[j], e[j + 1])
  }
  return new Mesh(bag.add(sheet.into(new BufferGeometry())), landToon())
}
/** Meters from one shophouse to the next. */
const SHOP_EVERY = 4.5

/** All the villages, and the spots each house keeps clear of trees. */
export function buildVillages(road: Road, field: HeightField, villages: Village[], seed: number, bag: Bag) {
  const rand = rng(seed * 13 + 3)
  // (A mesh per 40 m of houses, so the ones out of view aren't drawn.)
  const blocks = new Map<string, BufferGeometry[]>()
  const clears: Clear[] = []
  const m = new Matrix4()
  const put = (g: BufferGeometry[], x: number, y: number, z: number, yaw: number) => {
    const one = merge(g)
    one.computeBoundingBox()
    const { min, max } = one.boundingBox!
    const c = min.clone().lerp(max, 0.5).applyMatrix4(m.makeRotationY(yaw).setPosition(x, y, z))
    const house = box('village house', c.x, c.z, (max.x - min.x) / 2, (max.z - min.z) / 2, y + min.y, y + max.y, yaw)
    if (!bag.collisions.fits(house)) return false
    bag.collisions.add(house)
    one.applyMatrix4(m)
    const block = `${Math.round(x / 40)},${Math.round(z / 40)}`
    blocks.set(block, [...(blocks.get(block) ?? []), one])
    return true
  }
  // Bushes in pots by the shops, bougainvillea by the houses: real leaves.
  const green: Spot[] = []
  const pot = (lx: number, ly: number, lz: number, size: number, c: string, x: number, y: number, z: number, yaw: number) => {
    const at = new Vector3(lx, ly, lz).applyMatrix4(m.makeRotationY(yaw).setPosition(x, y, z))
    green.push({ at: [at.x, at.y, at.z], s: size, turn: rand() * 6.3, c })
  }
  for (const v of villages) {
    if (v.town) {
      // Shoulder to shoulder along the road, facing it.
      for (let i = 0; i < v.n; i++) {
        const s = v.s + i * SHOP_EVERY
        const p = road.spotAt(s, v.side * (road.half + 9))
        const t = road.sampleAt(s)
        const yaw = Math.atan2(-v.side * t.lx, -v.side * t.lz)
        const y = field.at(p.x, p.z)
        const potted = rand() < 0.65
        const g = shophouse(rand, i)
        if (potted) g.push(P.cyl(0.3, 0.22, 0.45, '#C2714E', { at: [1.85, 0.36, 3.95] }, 12))
        if (put(g, p.x, y, p.z, yaw) && potted) pot(1.85, 0.5, 3.95, 0.42, rand() < 0.35 ? BLOOM[i % 3] : '#5F9A4E', p.x, y, p.z, yaw)
        clears.push({ x: p.x, z: p.z, r: 5 })
      }
      continue
    }
    for (let i = 0, tries = 0; i < v.n && tries < v.n * 20; tries++) {
      const s = v.s + (rand() - 0.5) * v.n * 9
      const lat = v.side * ((v.near ?? road.half + 11) + rand() * ((v.far ?? 38) - (v.near ?? road.half + 11)))
      const p = road.spotAt(s, lat)
      if (field.dist(p.x, p.z) < road.half + 9) continue
      if (clears.some((c) => Math.hypot(c.x - p.x, c.z - p.z) < 8)) continue
      const t = road.sampleAt(s)
      // Facing the road, give or take.
      const yaw = Math.atan2(-v.side * t.lx, -v.side * t.lz) + (rand() - 0.5) * 0.5
      const y = field.at(p.x, p.z)
      if (put(house(rand), p.x, y, p.z, yaw)) {
        if (rand() < 0.7) pot(-3.4, -0.1, 2.2, 0.8 + rand() * 0.4, BLOOM[i % 3], p.x, y, p.z, yaw)
        if (rand() < 0.6) pot(3.4, -0.1, 1.2, 0.8 + rand() * 0.4, '#5F9A4E', p.x, y, p.z, yaw)
      }
      clears.push({ x: p.x, z: p.z, r: 5.5 })
      i++
    }
  }
  const root = new Group()
  for (const block of blocks.values()) root.add(solid(merge(block), bag))
  root.add(planted(bush(33), green, bag))
  for (const v of villages) if (v.town) root.add(pavement(road, field, v, bag))
  return { root, clears }
}
