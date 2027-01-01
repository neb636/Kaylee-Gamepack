// What the garden on the island is made of: the raised bed inside its picket fence, the flower arch, the fairy lights,
// the seed packets and the watering can, the bunny in its burrow, butterflies, a rainbow, and everything that grows.
import { Color, Group, Mesh, MeshBasicMaterial, Quaternion, Vector3, type BufferGeometry } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import { P as PLAIN, merge as mergePlain, type V3 } from '../../../../engine3d/geo'
import { toon } from '../../../../engine3d/toon'
import { outline } from './house'
import { K, RAINBOW, SOIL, WOOD } from './kit'
import { beachBall } from '../samet-trip/sandcastle/props'
import { ARCH, BALL, BASKET_AT, BURROW, CAN_AT, FENCE, GARDEN, LANTERN, PACKETS, packetAt, PLOTS, SANDCASTLE, SEEDS, STOOLS, TRAILS, type Seed } from './layout'
import { gloss } from './tools'

const { P, merge, solid } = K
type G = BufferGeometry
const V = (x: number, y: number, z: number) => new Vector3(x, y, z)
const GREEN = ['#5DBB6C', '#7DD07F', '#4CA863']

/** A leaf growing from `at` toward `a` (radians, 0 = +z), lifted `lift`, `len` long. */
function leaf(at: V3, a: number, lift: number, len: number, wide: number, c: string): G {
  const d = [Math.sin(a) * Math.cos(lift), Math.sin(lift), Math.cos(a) * Math.cos(lift)]
  return P.sphere(1, c, { at: [at[0] + (d[0] * len) / 2, at[1] + (d[1] * len) / 2, at[2] + (d[2] * len) / 2], rot: [-lift, a, 0], order: 'YXZ', scale: [wide / 2, wide * 0.13, len / 2] }, 10)
}
/** A stick from one point to another. */
function stick(a: V3, b: V3, r: number, c: string): G {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2])
  const n = d.length()
  return P.cyl(r, r, n, c, {}, 6).applyQuaternion(new Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2)
}
const eyes = (y: number, z: number, gap: number, r: number): G[] => [-1, 1].flatMap((s) => [P.sphere(r, '#2B2330', { at: [s * gap, y, z] }, 8), P.sphere(r * 0.35, '#FFFFFF', { at: [s * gap + r * 0.3, y + r * 0.4, z + r * 0.8] }, 5), P.sphere(r * 1.1, '#FF9CC3', { at: [s * gap * 1.75, y - r * 1.5, z - r * 0.4], scale: [1.2, 0.7, 0.4] }, 7)])
/** Turned to look up at her, who sees the bed from above. */
const tipped = (parts: G[], a: number): G[] => parts.map((g) => g.rotateX(-a))

// ---------------------------------------------------------------- what grows

/** One kind of plant: its stem and leaves, and the flower or fruit on top of it (`head`, at height `y`). */
export interface Grown {
  body: G
  head: G
  y: number
}
/** Every look a kind comes in (a tulip's color, what a magic seed turns out to be). */
export const LOOKS: Record<Seed, number> = { tulip: 4, sunflower: 1, strawberry: 1, carrot: 1, melon: 1, magic: 3 }
/** The ones she eats (the rest go in the basket). */
export const FOOD: readonly Seed[] = ['strawberry', 'carrot', 'melon']

function tulip(c: string, inside: string): Grown {
  const petals: G[] = [P.sphere(0.1, inside, { at: [0, 0.14, 0], scale: [1, 1.2, 1] }, 12), P.sphere(0.115, c, { at: [0, 0.08, 0], scale: [1, 0.75, 1] }, 14)]
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2
    petals.push(P.sphere(1, i % 2 ? c : new Color(c).lerp(new Color('#FFFFFF'), 0.22).getStyle(), { at: [Math.sin(a) * 0.088, 0.17 + (i % 2) * 0.015, Math.cos(a) * 0.088], rot: [0.06, a, 0], order: 'YXZ', scale: [0.078, 0.165, 0.036] }, 14))
  }
  return { body: merge([P.cyl(0.024, 0.032, 0.44, GREEN[0], { at: [0, 0.22, 0] }, 8), leaf([0, 0.02, 0], 1.3, 1.05, 0.36, 0.13, GREEN[1]), leaf([0, 0.02, 0], -1.5, 1.1, 0.32, 0.12, GREEN[2]), leaf([0, 0.02, 0], 0.1, 0.9, 0.24, 0.11, GREEN[0])]), head: merge(petals).scale(1.15, 1.15, 1.15), y: 0.42 }
}
function sunflower(): Grown {
  const f: G[] = []
  for (let k = 0; k < 2; k++)
    for (let i = 0; i < 13; i++) {
      const a = ((i + k * 0.5) / 13) * Math.PI * 2
      f.push(P.sphere(1, k ? '#FFB92E' : '#FFD84D', { at: [Math.sin(a) * 0.23, Math.cos(a) * 0.23, -0.02 * k], rot: [0, 0, -a], scale: [0.055, 0.13, 0.025] }, 8))
    }
  f.push(P.sphere(0.185, '#A8693C', { scale: [1, 1, 0.42] }, 20), ...eyes(0.025, 0.075, 0.062, 0.022), smile(0.05, 0.082, -0.03))
  return { body: merge([P.cyl(0.03, 0.042, 0.84, GREEN[2], { at: [0, 0.42, 0] }, 8), leaf([0, 0.22, 0], 1.3, 0.35, 0.34, 0.2, GREEN[1]), leaf([0, 0.38, 0], -1.4, 0.4, 0.32, 0.19, GREEN[0]), leaf([0, 0.55, 0], 1.6, 0.5, 0.24, 0.15, GREEN[1])]), head: merge(tipped(f, 0.5)), y: 0.88 }
}
const smile = (r: number, z: number, y: number): G => P.torus(r, 0.009, '#5A3420', { at: [0, y + r * 0.4, z], rot: [0, 0, Math.PI] }, Math.PI)
function strawberry(): Grown {
  const berries: G[] = []
  for (const [x, y, z, s] of [[-0.17, 0.02, 0.17, 1], [0.15, 0, 0.2, 1.1], [0.0, 0.12, 0.05, 1.15]] as const) {
    berries.push(P.sphere(0.115 * s, '#FF4B6E', { at: [x, y, z], scale: [1, 1.05, 1] }, 14), P.cone(0.1 * s, 0.13 * s, '#FF4B6E', { at: [x, y - 0.1 * s, z], rot: [Math.PI, 0, 0] }, 14))
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4
      const h = 0.05 - (i / 9) * 0.13
      const r = 0.114 * Math.cos(h * 6)
      berries.push(P.sphere(0.011, '#FFE48A', { at: [x + Math.sin(a) * r * s, y + h * s, z + Math.cos(a) * r * s] }, 5))
    }
    for (let i = 0; i < 5; i++) berries.push(leaf([x, y + 0.115 * s, z], i * 1.257, 0.1, 0.1, 0.05, '#4CA863'))
  }
  const body: G[] = []
  for (let i = 0; i < 9; i++) body.push(leaf([0, 0.06, 0], i * 0.7, 0.35 + (i % 3) * 0.3, 0.32, 0.2, GREEN[i % 3]))
  body.push(P.sphere(0.035, '#FFFFFF', { at: [-0.2, 0.24, -0.05], scale: [1.4, 0.6, 1.4] }, 8), P.sphere(0.018, '#FFD84D', { at: [-0.2, 0.265, -0.05] }, 6))
  return { body: merge(body), head: merge(berries), y: 0.17 }
}
/** The carrot stands in the soil up to its shoulders: pulled out, there's all of it. */
function carrot(): Grown {
  const top: G[] = []
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9
    const t = 0.16 + (i % 3) * 0.07
    const tip: V3 = [Math.sin(a) * t, 0.36 + (i % 2) * 0.1, Math.cos(a) * t]
    top.push(stick([0, 0.08, 0], tip, 0.013, GREEN[2]))
    for (let k = 1; k <= 4; k++) for (const s of [-1, 1]) top.push(leaf([(tip[0] * k) / 4, 0.08 + ((tip[1] - 0.08) * k) / 4, (tip[2] * k) / 4], a + s * 1.1, 0.5, 0.1, 0.055, GREEN[k % 2]))
  }
  const root: G[] = [P.sphere(0.14, '#FF8A3D', { at: [0, 0.03, 0], scale: [1, 0.75, 1] }, 16), P.cone(0.138, 0.46, '#FF8A3D', { at: [0, -0.21, 0], rot: [Math.PI, 0, 0] }, 16)]
  for (const [y, r] of [[-0.02, 0.137], [-0.12, 0.1], [-0.23, 0.066]]) root.push(P.torus(r, 0.007, '#E86F26', { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] }, Math.PI * 1.3))
  return { body: merge(top), head: merge(root), y: 0.03 }
}
function melon(): Grown {
  const m: G[] = [P.sphere(0.25, '#86D977', { scale: [1.18, 0.95, 1] }, 24)]
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI + 0.39
    m.push(P.torus(0.237, 0.03, '#2F9B55', { rot: [0, a, 0], scale: [1.18, 0.98, 1.02] }, Math.PI))
  }
  m.push(...eyes(0.05, 0.245, 0.075, 0.024), smile(0.05, 0.252, -0.02))
  return {
    body: merge([stick([0.2, 0.1, -0.1], [-0.3, 0.04, -0.2], 0.018, GREEN[2]), stick([-0.3, 0.04, -0.2], [-0.38, 0.02, 0.1], 0.016, GREEN[2]), stick([0, 0.4, -0.02], [0.05, 0.5, -0.06], 0.02, GREEN[2]), leaf([-0.3, 0.05, -0.18], -2.2, 0.4, 0.24, 0.2, GREEN[1]), leaf([-0.36, 0.05, 0.08], -0.8, 0.4, 0.22, 0.18, GREEN[0]), leaf([0.28, 0.08, -0.14], 1.9, 0.5, 0.24, 0.2, GREEN[1]), leaf([0.04, 0.46, -0.04], 0.9, 0.4, 0.2, 0.15, GREEN[0])]),
    head: merge(tipped(m, 0.4)), y: 0.23,
  }
}
/** A magic seed grows a lollipop, a star flower or a tree of hearts. */
function magic(look: number): Grown {
  if (look === 0) {
    const pop: G[] = [P.cyl(0.25, 0.25, 0.1, '#FFFFFF', { rot: [Math.PI / 2, 0, 0] }, 28)]
    for (let i = 0; i < 30; i++) {
      const a = i * 0.52
      const r = 0.03 + i * 0.0072
      pop.push(P.sphere(0.034, RAINBOW[Math.floor(i / 2) % 6], { at: [Math.cos(a) * r, Math.sin(a) * r, 0.045], scale: [1, 1, 0.5] }, 8))
    }
    return { body: merge([P.cyl(0.026, 0.026, 0.66, '#FFFFFF', { at: [0, 0.33, 0] }, 10), leaf([0, 0.05, 0], 1.4, 0.7, 0.28, 0.15, '#8FE3C8'), leaf([0, 0.05, 0], -1.4, 0.7, 0.28, 0.15, '#8FE3C8')]), head: merge(tipped(pop, 0.45)), y: 0.72 }
  }
  if (look === 1) {
    const s: G[] = [P.prism(outline('star', 0.32), 0.1, '#FFD24A'), P.prism(outline('star', 0.22), 0.13, '#FFE993'), ...eyes(0.02, 0.07, 0.06, 0.022), smile(0.04, 0.072, -0.04)]
    for (let i = 0; i < 5; i++) s.push(P.sphere(0.05, RAINBOW[i], { at: [Math.sin((i + 0.5) * 1.257) * 0.27, Math.cos((i + 0.5) * 1.257) * 0.27, 0] }, 9))
    return { body: merge([P.cyl(0.026, 0.036, 0.66, '#9A83EE', { at: [0, 0.33, 0] }, 8), leaf([0, 0.12, 0], 1.3, 0.5, 0.3, 0.17, '#C3B1FF'), leaf([0, 0.24, 0], -1.4, 0.5, 0.28, 0.16, '#C3B1FF')]), head: merge(tipped(s, 0.45)), y: 0.76 }
  }
  const spots: V3[] = [[0, 0.36, 0], [-0.24, 0.16, 0.04], [0.25, 0.18, 0.03], [-0.1, 0.02, 0.2], [0.13, 0.0, 0.2]]
  return {
    body: merge([P.cyl(0.035, 0.055, 0.5, WOOD.pale, { at: [0, 0.25, 0] }, 8), ...spots.map((p) => stick([0, 0.4, 0], [p[0], p[1] + 0.52, p[2]], 0.016, WOOD.pale)), ...[0, 1, 2, 3, 4, 5].map((i) => leaf([0, 0.5, 0], i * 1.05, 0.3 + (i % 2) * 0.5, 0.26, 0.16, i % 2 ? '#8FE3C8' : '#FFB8D8'))]),
    head: merge(spots.flatMap((p, i) => tipped([P.prism(outline('heart', 0.135), 0.08, ['#FF6FA5', '#FF9CC3', '#C39BFF', '#FF8FB8', '#FFB98A'][i])], 0.35).map((g) => g.translate(...p)))), y: 0.52,
  }
}
const GROW: Record<Seed, (look: number) => Grown> = {
  tulip: (k) => tulip(['#FF6FA5', '#B892FF', '#FFC83D', '#FF8A5C'][k], ['#FF4F8E', '#8F6BE0', '#F2A21E', '#F0633A'][k]),
  sunflower, strawberry, carrot, melon, magic,
}

export interface PlantPart {
  root: Group
  body: Group
  head: Group
  y: number
}
/** Plants, each kind's shapes made once and shared. */
export class Nursery {
  private made = new Map<string, { body: Group; head: Group; y: number }>()
  constructor(private bag: Bag) {}
  grow(kind: Seed, look: number): PlantPart {
    const key = `${kind}${look}`
    let m = this.made.get(key)
    if (!m) {
      const g = GROW[kind](look)
      m = { body: solid(g.body, this.bag), head: solid(g.head, this.bag), y: g.y }
      this.made.set(key, m)
    }
    const root = new Group()
    const body = m.body.clone()
    const head = m.head.clone()
    head.position.y = m.y
    root.add(body, head)
    return { root, body, head, y: m.y }
  }
}
/** The first two leaves out of the soil. */
export const sprout = (bag: Bag) => solid(merge([P.cyl(0.018, 0.024, 0.16, '#9BE08C', { at: [0, 0.08, 0] }, 7), leaf([0, 0.15, 0], 1.45, 0.45, 0.19, 0.13, '#8BDA80'), leaf([0, 0.15, 0], -1.45, 0.45, 0.19, 0.13, '#A6E594')]), bag)

// ---------------------------------------------------------------- the place

const PACKET: Record<Seed, string> = { tulip: '#FFC2DA', sunflower: '#FFE9A3', strawberry: '#FFB3BE', carrot: '#FFD3AE', melon: '#BDEBC2', magic: '#D9CCFF' }
const EDGE: Record<Seed, string> = { tulip: '#FF6FA5', sunflower: '#FFB92E', strawberry: '#FF4B6E', carrot: '#FF8A3D', melon: '#3FA35E', magic: '#9A83EE' }
/** A little sack of seeds, what grows from them standing in it. Its bottom at y = 0. */
export function packet(kind: Seed, nursery: Nursery, bag: Bag): Group {
  const g = new Group()
  g.add(solid(merge([P.sphere(0.21, PACKET[kind], { at: [0, 0.19, 0], scale: [1.12, 0.95, 0.9] }, 20), P.torus(0.17, 0.045, EDGE[kind], { at: [0, 0.35, 0], rot: [Math.PI / 2, 0, 0] }), P.cyl(0.16, 0.16, 0.03, SOIL, { at: [0, 0.35, 0] }, 18), P.prism(outline('heart', 0.085), 0.04, EDGE[kind], { at: [0, 0.18, 0.19], rot: [-0.05, 0, 0] })]), bag))
  const p = nursery.grow(kind, kind === 'magic' ? 1 : 0)
  // (What it's a picture of: the flower or fruit itself, big enough to know at a glance.)
  const s = { tulip: 0.95, sunflower: 0.72, strawberry: 1, carrot: 1, melon: 0.72, magic: 0.72 }[kind]
  p.head.scale.setScalar(s)
  p.head.position.set(0, { tulip: 0.42, sunflower: 0.56, strawberry: 0.48, carrot: 0.62, melon: 0.5, magic: 0.56 }[kind], kind === 'strawberry' ? -0.1 : 0)
  if (kind === 'carrot') {
    p.body.scale.setScalar(0.55)
    p.body.position.y = 0.62
  }
  p.root.remove(p.body)
  g.add(p.head)
  if (kind === 'carrot') g.add(p.body)
  return g
}
/** The watering can: its handle at the middle (where her finger is), its spout toward -x. */
export function wateringCan(bag: Bag): Group {
  const g = new Group()
  g.add(
    gloss([
      P.cyl(0.2, 0.235, 0.36, '#FF8FB8', { at: [0, 0, 0] }, 26), P.torus(0.2, 0.022, '#FFFFFF', { at: [0, 0.18, 0], rot: [Math.PI / 2, 0, 0] }), P.torus(0.235, 0.022, '#FF5FA0', { at: [0, -0.17, 0], rot: [Math.PI / 2, 0, 0] }),
      P.cyl(0.18, 0.18, 0.02, '#8FD0FF', { at: [0, 0.14, 0] }, 22),
      stick([-0.17, -0.08, 0], [-0.5, 0.17, 0], 0.045, '#FF5FA0'), P.cyl(0.115, 0.05, 0.1, '#FFE08A', { at: [-0.54, 0.2, 0], rot: [0, 0, 0.92] }, 18),
      P.torus(0.17, 0.028, '#FF5FA0', { at: [0.22, 0.03, 0], rot: [0, 0, -Math.PI / 2] }, Math.PI), P.torus(0.17, 0.026, '#FF5FA0', { at: [0, 0.18, 0] }, Math.PI),
      P.prism(outline('heart', 0.1), 0.05, '#FFFFFF', { at: [0, 0, 0.21] }),
    ], bag),
  )
  return g
}
function basket(bag: Bag): Group {
  const g = new Group()
  const parts: G[] = [P.cyl(0.36, 0.28, 0.34, WOOD.deck, { at: [0, 0.18, 0] }, 22), P.cyl(0.32, 0.32, 0.02, '#7A5236', { at: [0, 0.345, 0] }, 22)]
  for (let k = 0; k < 4; k++) for (let i = 0; i < 16; i++) {
    const a = ((i + (k % 2) * 0.5) / 16) * Math.PI * 2
    const r = 0.285 + k * 0.022
    parts.push(P.sphere(0.055, k % 2 ? WOOD.pale : WOOD.post, { at: [Math.sin(a) * r, 0.06 + k * 0.085, Math.cos(a) * r], rot: [0, a, 0], scale: [1.1, 0.7, 0.5] }, 7))
  }
  parts.push(P.torus(0.355, 0.035, WOOD.pale, { at: [0, 0.36, 0], rot: [Math.PI / 2, 0, 0] }), P.torus(0.34, 0.028, WOOD.post, { at: [0, 0.34, -0.03], rot: [-0.25, 0, 0] }, Math.PI), P.prism(outline('heart', 0.12), 0.05, '#FF6FA5', { at: [0, 0.2, 0.36], rot: [-0.2, 0, 0] }))
  g.add(solid(merge(parts), bag))
  return g
}
/** The bunny, sitting up: its feet at y = 0, looking toward +z. Its ears turn by themselves. */
function bunny(bag: Bag) {
  const g = new Group()
  const c = '#FFFFFF'
  g.add(solid(merge([P.sphere(0.2, c, { at: [0, 0.18, 0], scale: [1, 1.05, 0.95] }, 18), P.sphere(0.13, '#FFE9F1', { at: [0, 0.17, 0.1], scale: [1, 1.1, 0.8] }, 14), P.sphere(0.2, c, { at: [0, 0.47, 0.03], scale: [1.08, 0.94, 0.98] }, 20), ...eyes(0.49, 0.205, 0.085, 0.03), P.sphere(0.026, '#FF7FA8', { at: [0, 0.445, 0.232], scale: [1.2, 0.8, 0.7] }, 8), ...[-1, 1].flatMap((s) => [P.sphere(0.06, c, { at: [s * 0.1, 0.27, 0.16], scale: [0.9, 1.1, 1] }, 10), P.sphere(0.085, c, { at: [s * 0.12, 0.04, 0.12], scale: [0.9, 0.6, 1.4] }, 10)])]), bag))
  const ears = [-1, 1].map((s) => {
    const e = solid(merge([P.sphere(1, c, { at: [0, 0.17, 0], scale: [0.062, 0.2, 0.045] }, 14), P.sphere(1, '#FFB3CF', { at: [0, 0.17, 0.022], scale: [0.036, 0.15, 0.034] }, 12)]), bag)
    e.position.set(s * 0.09, 0.6, 0)
    e.rotation.z = -s * 0.16
    g.add(e)
    return e
  })
  return { g, ears }
}

export interface GardenArt {
  bed: Group
  root: Group
  can: Group
  packets: Record<Seed, Group>
  basket: Group
  bunny: { g: Group; ears: Group[] }
  butterflies: { g: Group; wings: [Mesh, Mesh] }[]
  rainbow: Mesh
  /** The mushroom stools, the lantern by the arch, the snail on the edge of the bed, the sandcastle and the beach ball:
   *  they answer a tap. */
  pokes: Record<'stool0' | 'stool1' | 'lantern' | 'snail' | 'castle' | 'ball', Group>
  /** The fairy lights (0 = off, 1 = glowing). */
  glow(k: number): void
}

export function buildGarden(bag: Bag, nursery: Nursery): GardenArt {
  const root = new Group()
  const parts: G[] = []
  const { x: gx, z: gz, w, d, h } = GARDEN
  // ---------------------------------------------------------------- the bed: soil in a frame of logs
  parts.push(P.rbox(w - 0.1, h, d - 0.1, 0.05, SOIL, { at: [gx, h / 2, gz] }))
  // A ring of turned earth round each hole, so she sees where the seeds go.
  for (const [x, z] of PLOTS) parts.push(P.torus(0.24, 0.085, '#A97450', { at: [x, h, z], rot: [Math.PI / 2, 0, 0], scale: [1, 0.9, 0.75] }), P.cyl(0.21, 0.21, 0.02, '#5C3B2A', { at: [x, h + 0.005, z], scale: [1, 1, 0.9] }, 20))
  for (const s of [-1, 1]) {
    const c = s < 0 ? '#FFB8D0' : '#FFD9E6'
    parts.push(P.rbox(w + 0.14, h + 0.1, 0.13, 0.05, c, { at: [gx, (h + 0.1) / 2, gz + (s * d) / 2] }), P.rbox(0.13, h + 0.1, d, 0.05, c, { at: [gx + (s * w) / 2, (h + 0.1) / 2, gz] }))
    for (const t of [-1, 1]) parts.push(P.cyl(0.1, 0.1, h + 0.22, WOOD.white, { at: [gx + (s * w) / 2, (h + 0.22) / 2, gz + (t * d) / 2] }, 12), P.sphere(0.12, '#FF8FB8', { at: [gx + (s * w) / 2, h + 0.27, gz + (t * d) / 2] }, 12))
  }
  // ---------------------------------------------------------------- the shelf of packets
  const sw = PACKETS.step * SEEDS.length + 0.1
  parts.push(P.rbox(sw, 0.07, 0.5, 0.03, WOOD.pale, { at: [gx, PACKETS.y - 0.035, PACKETS.z] }), P.rbox(sw - 0.1, 0.16, 0.05, 0.02, '#8FE3C8', { at: [gx, PACKETS.y - 0.14, PACKETS.z + 0.2] }))
  for (const x of [-1, 0, 1]) parts.push(P.rbox(0.09, PACKETS.y - 0.05, 0.42, 0.02, WOOD.post, { at: [gx + (x * (sw - 0.2)) / 2, (PACKETS.y - 0.05) / 2, PACKETS.z] }))
  // In free play the whole bed and shelf can bring her to the garden.
  const bed = solid(merge(parts.splice(0)), bag)
  root.add(bed)
  // ---------------------------------------------------------------- the picket fence
  for (const [[ax, az], [bx, bz]] of FENCE) {
    const L = Math.hypot(bx - ax, bz - az)
    const n = Math.round(L / 0.27)
    const turn = Math.abs(bx - ax) > Math.abs(bz - az) ? 0 : Math.PI / 2
    for (const y of [0.24, 0.5]) parts.push(P.rbox(L, 0.07, 0.045, 0.02, WOOD.white, { at: [(ax + bx) / 2, y, (az + bz) / 2], rot: [0, turn, 0] }))
    for (let i = 0; i <= n; i++) {
      const at: V3 = [ax + ((bx - ax) * i) / n, 0, az + ((bz - az) * i) / n]
      parts.push(P.prism([[-0.075, 0], [0.075, 0], [0.075, 0.6], [0, 0.72], [-0.075, 0.6]], 0.05, i % 2 ? '#FFFFFF' : '#FFE3EE', { at, rot: [0, turn, 0] }))
    }
  }
  // ---------------------------------------------------------------- the arch, with roses climbing over it
  // (Built across z, its outside toward +x, then turned to face the jetty.)
  const arch: G[] = []
  const R = ARCH.w / 2
  const up = ARCH.h - R
  for (const dx of [-0.16, 0.16]) {
    for (const s of [-1, 1]) arch.push(P.cyl(0.05, 0.05, up, WOOD.white, { at: [dx, up / 2, s * R] }, 8))
    arch.push(P.torus(R, 0.05, WOOD.white, { at: [dx, up, 0], rot: [0, Math.PI / 2, 0] }, Math.PI))
  }
  for (let i = 0; i <= 56; i++) {
    const s = (i / 56) * (2 * up + Math.PI * R)
    const [z, y] = s < up ? [-R, s] : s > up + Math.PI * R ? [R, 2 * up + Math.PI * R - s] : [-Math.cos((s - up) / R) * R, up + Math.sin((s - up) / R) * R]
    const dx = Math.sin(i * 2.3) * 0.17
    arch.push(P.sphere(0.2, GREEN[i % 3], { at: [dx, y + 0.05, z], scale: [1.05, 0.85, 0.95] }, 9))
    if (i % 3 || y < 0.25) continue
    // A rose on the outside, its five petals round a yellow heart.
    const c = ['#FF7FB3', '#FFFFFF', '#FFC2DA', '#C39BFF'][(i / 3) % 4]
    for (let p = 0; p < 5; p++) arch.push(P.sphere(0.075, c, { at: [0.34, y + 0.06 + Math.sin(p * 1.257) * 0.078, z + Math.cos(p * 1.257) * 0.082], scale: [0.6, 1, 1] }, 8))
    arch.push(P.sphere(0.054, '#FFD84D', { at: [0.385, y + 0.06, z] }, 8))
  }
  for (const g of arch) parts.push(g.rotateY((-ARCH.face * Math.PI) / 180).translate(ARCH.x, 0, ARCH.z))
  // Pastel stones lie flush enough to walk straight over. Keep the forks continuous with the main path.
  const trails = [
    ['#C8B6F6', '#FFB5CF', '#9EE5D5', '#FFDA9F'],
    ['#FFA4C7', '#F6C3DF', '#D6B7FA'],
    ['#84D7DA', '#B2E5FB', '#A3E6D1'],
  ]
  for (const [path, points] of TRAILS.entries()) {
    const colors = trails[path]
    let stone = 0
    for (let j = 1; j < points.length; j++) {
      const [ax, az] = points[j - 1]
      const [dx, dz] = [points[j][0] - ax, points[j][1] - az]
      const count = Math.max(1, Math.round(Math.hypot(dx, dz) / 1.15))
      // Each bend belongs to its outgoing leg. Only the main trail includes both endpoints.
      const last = !path && j === points.length - 1 ? count : count - 1
      for (let i = path && j === 1 ? 1 : 0; i <= last; i++) {
        const x = ax + dx * i / count
        const z = az + dz * i / count
        const size = path ? 0.34 : 0.45
        const turn = stone * 2.4
        parts.push(P.cyl(size, size + 0.035, 0.05, colors[stone % colors.length], { at: [x, 0.01, z], scale: [1, 1, 0.81], rot: [0, turn, 0] }, 14))
        // Flower and sea-star inlays let her recognize either loop coming back the other way.
        if (path && stone % 3 === 0) {
          const mark = path === 1 ? 'flower' : 'star'
          parts.push(P.prism(outline(mark, 0.18), 0.01, '#FFFAE8', { at: [x, 0.036, z], rot: [-Math.PI / 2, 0, turn] }))
        }
        stone++
      }
    }
  }
  // Low flowers frame the fence without extending across either way in.
  const daisies: V3[] = []
  for (const [x, z] of [[-28.1, 0.7], [-30.9, -0.2], [-35.4, -3.2], [-21.9, 0.9], [-28.8, -4.9]]) {
    for (const side of [-1, 0, 1]) daisies.push([x + side * 0.28, 0, z + Math.abs(side) * 0.2])
  }
  const [[x0, z1], [, z0]] = FENCE[0]
  const [bx, bz] = FENCE[2][0]
  for (const [[ax, az], [ex, ez]] of FENCE) {
    const count = Math.round(Math.hypot(ex - ax, ez - az) / 0.8)
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count
      const offset = 0.32 + (i % 2) * 0.1
      daisies.push([ax + t * (ex - ax) + Math.sign(ez - az) * offset, 0, az + t * (ez - az) - Math.sign(ex - ax) * offset])
    }
  }
  daisies.forEach(([x, , z], i) => {
    const c = ['#FFFFFF', '#FFB8D8', '#FFE08A', '#C7B5FF'][i % 4]
    const y = 0.3 + (i % 3) * 0.07
    parts.push(P.cyl(0.013, 0.016, y, GREEN[0], { at: [x, y / 2, z] }, 5), leaf([x, 0.04, z], i, 0.7, 0.2, 0.1, GREEN[1]), leaf([x, 0.04, z], i + 2.6, 0.7, 0.2, 0.1, GREEN[2]))
    for (let p = 0; p < 6; p++) parts.push(P.sphere(0.05, c, { at: [x + Math.cos(p * 1.047) * 0.07, y + Math.sin(p * 1.047) * 0.05, z + 0.02 - Math.sin(p * 1.047) * 0.05], scale: [1, 0.7, 1] }, 6))
    parts.push(P.sphere(0.042, i % 4 === 2 ? '#FF8F3D' : '#FFD84D', { at: [x, y + 0.02, z + 0.035] }, 7))
  })
  // ---------------------------------------------------------------- the burrow
  parts.push(P.sphere(0.4, '#EBD0A0', { at: [BURROW[0], 0.0, BURROW[1]], scale: [1.1, 0.35, 0.85] }, 18), P.cyl(0.25, 0.25, 0.02, '#6B4632', { at: [BURROW[0], 0.145, BURROW[1] + 0.02], scale: [1.05, 1, 0.8] }, 20))
  // ---------------------------------------------------------------- the posts of the fairy lights
  const ends = [V(x0, 2.35, z1), V(x0, 2.5, z0), V(bx, 2.5, bz)]
  for (const p of ends) parts.push(P.cyl(0.05, 0.065, p.y, WOOD.white, { at: [p.x, p.y / 2, p.z] }, 8), P.sphere(0.09, '#FF8FB8', { at: [p.x, p.y + 0.05, p.z] }, 10))
  const bulbs: G[] = []
  for (let k = 0; k < 2; k++) {
    const [a, b] = [ends[k], ends[k + 1]]
    const n = k ? 18 : 2
    let was: V3 | null = null
    for (let i = 0; i <= n; i++) {
      const p = a.clone().lerp(b, i / n)
      p.y -= Math.sin((i / n) * Math.PI) * 0.45
      const at: V3 = [p.x, p.y, p.z]
      if (was) parts.push(stick(was, at, 0.012, '#5E5468'))
      if (i && i < n) bulbs.push(PLAIN.sphere(0.075, RAINBOW[i % 6], { at: [p.x, p.y - 0.08, p.z], scale: [1, 1.25, 1] }, 10))
      was = at
    }
  }
  root.add(solid(merge(parts), bag))
  const bulbMat = bag.add(new MeshBasicMaterial({ vertexColors: true }))
  const string = new Mesh(bag.add(mergePlain(bulbs)), bulbMat)
  string.userData.castShadow = false
  root.add(string)

  // ---------------------------------------------------------------- the things she uses
  const packets = {} as Record<Seed, Group>
  SEEDS.forEach((s, i) => {
    const g = packet(s, nursery, bag)
    const [x, z] = packetAt(i)
    g.position.set(x, PACKETS.y, z)
    root.add(g)
    packets[s] = g
  })
  const can = wateringCan(bag)
  can.position.set(CAN_AT[0], CAN_Y, CAN_AT[1])
  const bk = basket(bag)
  bk.position.set(BASKET_AT[0], 0, BASKET_AT[1])
  const bun = bunny(bag)
  bun.g.position.set(BURROW[0], -0.9, BURROW[1])
  bun.g.visible = false
  root.add(can, bk, bun.g)

  // ---------------------------------------------------------------- butterflies and the rainbow
  const wing = bag.add(mergePlain([PLAIN.sphere(1, '#FFFFFF', { at: [0.1, 0, -0.045], scale: [0.1, 0.012, 0.09] }, 12), PLAIN.sphere(1, '#FFFFFF', { at: [0.075, 0, 0.075], scale: [0.07, 0.012, 0.065] }, 12)]))
  const butterflies = ['#FF8FB8', '#8FD0FF', '#FFD24A', '#C39BFF', '#FF9A6B'].map((c) => {
    const g = new Group()
    const mat = toon(c)
    const wings: [Mesh, Mesh] = [new Mesh(wing, mat), new Mesh(wing, mat)]
    wings[1].scale.x = -1
    g.add(...wings, solid(P.capsule(0.016, 0.13, '#4A3A5E', { rot: [Math.PI / 2, 0, 0] }), bag))
    g.visible = false
    g.scale.setScalar(1.25)
    root.add(g)
    return { g, wings }
  })
  const bow = new Mesh(bag.add(mergePlain(RAINBOW.map((c, i) => PLAIN.torus(3.6 - i * 0.17, 0.09, c, {}, Math.PI, 48, 6)))), bag.add(new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false })))
  bow.position.set(gx, -0.05, z0 - 0.5)
  bow.userData.castShadow = false
  bow.visible = false
  root.add(bow)

  // ---------------------------------------------------------------- things to poke
  const poke = (at: V3, list: G[]) => {
    const g = solid(merge(list), bag)
    g.position.set(...at)
    root.add(g)
    return g
  }
  const stool = (k: 0 | 1) => {
    const c = ['#FF7F9E', '#B79BFF'][k]
    const [x, z, s] = STOOLS[k]
    const top: G[] = [P.cyl(0.14, 0.18, 0.34, WOOD.white, { at: [0, 0.17, 0] }, 16), P.sphere(0.36, c, { at: [0, 0.32, 0], scale: [1, 0.55, 1] }, 22)]
    for (let i = 0; i < 6; i++) top.push(P.sphere(0.062, '#FFFFFF', { at: [Math.sin(i * 1.047) * 0.25, 0.455, Math.cos(i * 1.047) * 0.25], scale: [1, 0.5, 1] }, 9))
    top.push(P.sphere(0.07, '#FFFFFF', { at: [0, 0.51, 0], scale: [1, 0.35, 1] }, 9))
    const g = poke([x, 0.03, z], top.map((q) => q.scale(s, s, s)))
    g.userData.pick = `poke:stool${k}`
    return g
  }
  const lantern = poke([LANTERN[0], 0.03, LANTERN[1]], [P.cyl(0.05, 0.07, 0.9, WOOD.post, { at: [0, 0.45, 0] }, 8), P.rbox(0.26, 0.32, 0.26, 0.04, '#FFE08A', { at: [0, 1.06, 0] }), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => P.cyl(0.018, 0.018, 0.34, WOOD.dark, { at: [a * 0.13, 1.06, b * 0.13] }, 6))), P.cone(0.25, 0.18, '#FF8FB8', { at: [0, 1.31, 0], rot: [0, 0.785, 0] }, 4), P.sphere(0.04, '#FFC83D', { at: [0, 1.42, 0] }, 8)])
  lantern.userData.pick = 'poke:lantern'
  const snail = poke([gx - w / 2, h + 0.11, gz - 0.35], [P.capsule(0.05, 0.2, '#FFE0B8', { at: [0, 0.04, 0.03], rot: [Math.PI / 2, 0, 0] }), P.sphere(0.115, '#C39BFF', { at: [0, 0.13, -0.02], scale: [0.75, 1, 1] }, 16), P.torus(0.06, 0.02, '#FF8FB8', { at: [0.075, 0.13, -0.02], rot: [0, Math.PI / 2, 0] }), P.torus(0.06, 0.02, '#FF8FB8', { at: [-0.075, 0.13, -0.02], rot: [0, Math.PI / 2, 0] }), P.sphere(0.058, '#FFE0B8', { at: [0, 0.1, 0.17] }, 10), ...[-1, 1].flatMap((s) => [stick([s * 0.02, 0.13, 0.18], [s * 0.045, 0.22, 0.2], 0.009, '#FFE0B8'), P.sphere(0.021, '#2B2330', { at: [s * 0.045, 0.225, 0.202] }, 7)])])
  snail.userData.pick = 'poke:snail'

  // ---------------------------------------------------------------- down by the water: a sandcastle, a beach ball
  const [SAND, WET] = ['#F0D49C', '#DDB878']
  const keep: G[] = [P.cyl(0.72, 0.84, 0.16, WET, { at: [0, 0.06, 0], scale: [1, 1, 0.8] }, 28), P.rbox(0.86, 0.34, 0.5, 0.05, SAND, { at: [0, 0.3, 0] }), P.cyl(0.24, 0.3, 0.62, SAND, { at: [0, 0.72, -0.05] }, 18), P.cone(0.3, 0.34, '#FF9CC3', { at: [0, 1.2, -0.05] }, 18), P.cyl(0.012, 0.012, 0.36, WOOD.white, { at: [0, 1.5, -0.05] }, 6), P.prism([[0, 0.09], [0.24, 0], [0, -0.09]], 0.02, '#8FD0FF', { at: [0.01, 1.58, -0.05] }), P.sphere(0.13, WET, { at: [0, 0.2, 0.25], scale: [1, 1.3, 0.2] }, 14)]
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const [x, z] = [sx * 0.46, sz * 0.27]
    keep.push(P.cyl(0.16, 0.2, 0.52, SAND, { at: [x, 0.38, z] }, 16))
    for (let i = 0; i < 5; i++) keep.push(P.box(0.07, 0.09, 0.07, SAND, { at: [x + Math.sin(i * 1.257) * 0.12, 0.68, z + Math.cos(i * 1.257) * 0.12], rot: [0, i * 1.257, 0] }))
  }
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9 - 2.7
    keep.push(P.sphere(0.07, ['#FFB8D0', '#FFFFFF', '#C7B5FF'][i % 3], { at: [Math.sin(a) * 0.74, 0.15, Math.cos(a) * 0.6], scale: [1, 0.55, 0.9] }, 9))
  }
  const castle = poke([SANDCASTLE[0], 0.03, SANDCASTLE[1]], keep)
  castle.userData.pick = 'poke:castle'
  const ball = new Group()
  const toy = beachBall(bag).root
  toy.scale.setScalar(1.25)
  ball.add(toy)
  ball.position.set(BALL[0], 0.03, BALL[1])
  ball.userData.pick = 'poke:ball'
  root.add(ball)

  return {
    root, bed, can, packets, basket: bk, bunny: bun, butterflies, rainbow: bow, pokes: { stool0: stool(0), stool1: stool(1), lantern, snail, castle, ball },
    glow: (k) => bulbMat.color.setScalar(0.86 + k * 0.5),
  }
}
/** How high the can's middle is where it stands. */
export const CAN_Y = 0.24
