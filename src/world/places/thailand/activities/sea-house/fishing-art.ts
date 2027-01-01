// What fishing off the jetty is made of: her bamboo rod and its line, the unicorn float, the raft with four snacks, the
// paddling pool, the board with everyone she has met, and the golden fish on top of it. Who lives in the sea:
// sea-pets.ts. How it plays: fishing.ts.
import { Color, CylinderGeometry, Group, InstancedMesh, type Material, Matrix4, Mesh, MeshBasicMaterial, MeshToonMaterial, PlaneGeometry, Quaternion, RingGeometry, Vector3, type BufferGeometry } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import { toon } from '../../../../engine3d/toon'
import { outline } from './house'
import { K, RAINBOW, WOOD } from './kit'
import { haloMat } from './jobs'
import { FISH_BOARD, FISH_SEAT, RAFT, SEA_PETS, SEA_Y, SNACKS, snackAt, TUB, type Snack } from './layout'
import { portrait } from './sea-pets'
import { gloss } from './tools'

const { P, merge, solid } = K
type G = BufferGeometry
const V = (x: number, y: number, z: number) => new Vector3(x, y, z)
const UP = V(0, 1, 0)
const PINK = '#FF8FB8'
const GOLD = '#FFC83D'

// ---------------------------------------------------------------- a bendy thing: the rod, the line

const a = new Vector3()
const b = new Vector3()
const d = new Vector3()
const q = new Quaternion()
const m = new Matrix4()
const s = new Vector3()

/** A rod or a string laid along a curve every frame: short round pieces, all one draw call. */
export class Strand {
  readonly mesh: InstancedMesh
  constructor(private n: number, private r: (u: number) => number, color: (u: number) => string, bag: Bag) {
    this.mesh = bag.add(new InstancedMesh(bag.add(new CylinderGeometry(0.86, 1, 1, 8)), toon('#ffffff'), n))
    for (let i = 0; i < n; i++) this.mesh.setColorAt(i, new Color(color((i + 0.5) / n)))
    this.mesh.frustumCulled = false
    this.mesh.userData.castShadow = false
  }
  /** `at(u, out)`: its point at u (0 the thick end .. 1). */
  lay(at: (u: number, out: Vector3) => void) {
    at(0, a)
    for (let i = 0; i < this.n; i++) {
      at((i + 1) / this.n, b)
      const len = d.subVectors(b, a).length() || 1e-4
      q.setFromUnitVectors(UP, d.divideScalar(len))
      const r = this.r((i + 0.5) / this.n)
      m.compose(a.add(b).multiplyScalar(0.5), q, s.set(r, len * 1.03, r))
      this.mesh.setMatrixAt(i, m)
      a.copy(b)
    }
    this.mesh.instanceMatrix.needsUpdate = true
  }
}

// ---------------------------------------------------------------- the snacks

function strawberry(): G[] {
  const parts: G[] = [P.sphere(0.15, '#FF4B6E', { at: [0, 0.02, 0], scale: [1, 0.95, 1] }, 20), P.cone(0.137, 0.19, '#FF4B6E', { at: [0, -0.115, 0], rot: [Math.PI, 0, 0] }, 20)]
  for (let i = 0; i < 22; i++) {
    const t = i * 2.4
    const y = 0.07 - (i / 22) * 0.2
    const r = y > -0.03 ? 0.147 * Math.sqrt(Math.max(0, 1 - (y / 0.17) ** 2)) : 0.137 * (1 - (-0.02 - y) / 0.19)
    parts.push(P.sphere(0.0115, '#FFE48A', { at: [Math.sin(t) * r, y, Math.cos(t) * r] }, 6))
  }
  for (let i = 0; i < 6; i++) parts.push(P.sphere(1, i % 2 ? '#5DBB6C' : '#7DD07F', { scale: [0.033, 0.013, 0.075], at: [0, 0, 0.07] }, 8).rotateX(-0.1).rotateY(i * 1.047).translate(0, 0.16, 0))
  parts.push(P.cyl(0.012, 0.014, 0.07, '#4CA863', { at: [0, 0.19, 0] }, 6))
  return parts
}
function donut(): G[] {
  const parts: G[] = [P.torus(0.115, 0.066, '#E9B06A', { rot: [Math.PI / 2, 0, 0] }, Math.PI * 2, 28, 12), P.torus(0.115, 0.069, '#FF8FC4', { at: [0, 0.018, 0], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.9] }, Math.PI * 2, 28, 12)]
  for (let i = 0; i < 16; i++) {
    const t = i * 2.4
    const r = 0.085 + (i % 3) * 0.03
    parts.push(P.capsule(0.009, 0.026, ['#FFFFFF', '#FFE08A', '#8FD0FF', '#8FE3C8'][i % 4], { at: [Math.cos(t) * r, 0.083 - Math.abs(r - 0.115) * 0.35, Math.sin(t) * r], rot: [Math.PI / 2, 0, t * 2] }))
  }
  return parts
}
function shrimp(): G[] {
  const parts: G[] = []
  for (let i = 0; i < 7; i++) {
    const t = -0.5 + i * 0.52
    const r = 0.075 - i * 0.0068
    parts.push(P.sphere(r, i % 2 ? '#FF9E7A' : '#FFB898', { at: [Math.cos(t) * 0.11, Math.sin(t) * 0.11, 0], rot: [0, 0, t], scale: [1, 0.72, 0.95] }, 14))
    if (i && i < 6) parts.push(P.capsule(0.008, 0.045, '#FF7F5A', { at: [Math.cos(t) * 0.045, Math.sin(t) * 0.045, 0.02], rot: [0, 0, t + Math.PI / 2] }))
  }
  const t = -0.5 + 7 * 0.52
  for (const k of [-0.5, 0, 0.5]) parts.push(P.sphere(1, '#FF6F4E', { at: [Math.cos(t) * 0.12 - 0.01, Math.sin(t) * 0.12 - 0.02, k * 0.06], rot: [k, 0, 0.5], scale: [0.03, 0.06, 0.018] }, 8))
  for (const z of [-1, 1]) parts.push(P.sphere(0.018, '#2B2330', { at: [0.125, -0.075, z * 0.055] }, 8), P.capsule(0.005, 0.13, '#FF6F4E', { at: [0.16, -0.0, z * 0.045], rot: [0, 0, -0.5] }))
  return parts.map((g) => g.translate(0, 0.0, 0).scale(1.18, 1.18, 1.18))
}
const star = (): G[] => [
  P.prism(outline('star', 0.19), 0.075, '#FFD24A'),
  P.prism(outline('star', 0.115), 0.1, '#FFF0A8'),
  ...[0, 1, 2, 3, 4].map((i) => P.sphere(0.03, RAINBOW[i], { at: [Math.sin(i * 1.257) * 0.17, Math.cos(i * 1.257) * 0.17, 0] }, 10)),
]
const SNACK: Record<Snack, () => G[]> = { strawberry, donut: () => donut().map((g) => g.rotateX(0.75)), shrimp, star: () => star().map((g) => g.rotateX(-0.35)) }

// ---------------------------------------------------------------- the float

/** A little unicorn that bobs on the water: pink and white, a gold horn, two ears. Its waterline is at y = 0. */
function float(bag: Bag) {
  const parts: G[] = [
    P.sphere(0.165, '#FFFFFF', { at: [0, 0.02, 0] }, 24),
    P.sphere(0.169, PINK, { at: [0, 0.026, 0], scale: [1, 1, 1] }, 24).applyMatrix4(new Matrix4().makeScale(1, 0.98, 1)),
    P.torus(0.166, 0.022, '#FFFFFF', { at: [0, 0.01, 0], rot: [Math.PI / 2, 0, 0] }, Math.PI * 2, 30, 8),
    P.cone(0.046, 0.22, GOLD, { at: [0, 0.285, 0.02], rot: [0.12, 0, 0] }, 14),
    ...[0, 1, 2].map((i) => P.torus(0.037 - i * 0.0105, 0.0075, '#FFF0B8', { at: [0, 0.22 + i * 0.05, 0.012 + i * 0.006], rot: [Math.PI / 2 + 0.2, 0, 0] }, Math.PI * 2, 14, 6)),
    ...[-1, 1].flatMap((k) => [
      P.cone(0.042, 0.1, PINK, { at: [k * 0.1, 0.19, -0.01], rot: [0, 0, k * -0.35] }, 10),
      P.sphere(0.023, '#2B2330', { at: [k * 0.062, 0.075, 0.145] }, 10),
      P.sphere(0.0085, '#FFFFFF', { at: [k * 0.062 + 0.008, 0.085, 0.165] }, 6),
      P.sphere(0.024, '#FF5F98', { at: [k * 0.108, 0.035, 0.127], scale: [1, 0.65, 0.4] }, 8),
    ]),
  ]
  const g = solid(merge(parts), bag)
  g.userData.castShadow = false
  return g
}

// ---------------------------------------------------------------- the golden fish

function goldenFish(bag: Bag) {
  const base = gloss([P.cyl(0.13, 0.15, 0.06, '#FF8FB8', { at: [0, 0.03, 0] }, 24), P.cyl(0.095, 0.12, 0.06, '#FFFFFF', { at: [0, 0.085, 0] }, 24), P.cyl(0.03, 0.05, 0.08, GOLD, { at: [0, 0.15, 0] }, 14)], bag)
  const fish = gloss([
    P.sphere(0.15, '#FFD04A', { scale: [1.15, 0.85, 0.5] }, 24),
    P.prism([[-0.12, 0], [-0.29, 0.13], [-0.25, 0], [-0.29, -0.13]], 0.05, '#FFC02E'),
    P.prism([[-0.07, 0.1], [0.06, 0.115], [-0.03, 0.2], [-0.11, 0.17]], 0.04, '#FFC02E'),
    P.sphere(0.024, '#2B2330', { at: [0.09, 0.03, 0.062] }, 8),
    P.cone(0.022, 0.13, '#FFF0B8', { at: [0.135, 0.13, 0], rot: [0, 0, -0.65] }, 10),
    P.prism(outline('heart', 0.045), 0.03, '#FF6FA5', { at: [-0.01, -0.005, 0.07] }),
  ], bag)
  fish.position.set(0, 0.31, 0)
  const g = new Group()
  g.add(base, fish)
  return g
}

// ---------------------------------------------------------------- all of it

/** How high the board's medals hang, and its top. */
const BOARD_Y = 0.98
const BOARD_H = 0.98
/** Where the golden fish stands. */
export const CUP_AT = V(FISH_BOARD.x, BOARD_Y + BOARD_H / 2 + 0.12, FISH_BOARD.z)
/** The middle of one of the board's pictures. */
export const medalAt = (i: number, out = new Vector3()) => out.set(FISH_BOARD.x + ((i % 4) - 1.5) * 0.335, BOARD_Y + (i < 4 ? 0.195 : -0.215), FISH_BOARD.z + 0.07)
/** The water in the paddling pool. */
export const TUB_Y = 0.27

export interface FishingArt {
  root: Group
  rod: Strand
  line: Strand
  float: Group
  /** What's on the hook: one of each, only one showing. */
  hook: Record<Snack, Group>
  raft: Group
  /** The snacks on the raft. */
  snacks: Record<Snack, Group>
  tub: Group
  tubWater: Mesh
  board: Group
  medals: { root: Group; disc: Group; face: Mesh<BufferGeometry, Material>; glow: Mesh }[]
  cup: Group
  /** Rings on the water: one under the float, a few that spread out and fade. */
  ring: Mesh
  ripples: { mesh: Mesh; t: number; big: number }[]
  /** Lights a medal (she's met them) or leaves it a shadow. */
  light(i: number, on: boolean): void
}

export function buildFishing(bag: Bag): FishingArt {
  const root = new Group()
  const quiet = (o: Group) => (o.traverse((x) => (x.userData.castShadow = false)), o)

  // ---------------------------------------------------------------- the rod, the line, the float
  const rod = new Strand(11, (u) => 0.03 * (1 - u * 0.72), (u) => (u < 0.2 ? '#FF6FA5' : u > 0.92 ? '#FF6FA5' : Math.floor(u * 11) % 3 === 0 ? '#C9973F' : '#EBC46C'), bag)
  const line = new Strand(18, () => 0.0095, () => '#FFFFFF', bag)
  const bob = float(bag)
  const hook = {} as Record<Snack, Group>
  for (const k of SNACKS) {
    hook[k] = quiet(solid(merge(SNACK[k]()), bag))
    hook[k].visible = false
    root.add(hook[k])
  }
  root.add(rod.mesh, line.mesh, bob)

  // ---------------------------------------------------------------- the raft: planks between two pink floats, a leaf under each snack
  const raft = new Group()
  raft.position.set(RAFT.x, SEA_Y, RAFT.z)
  const w = RAFT.step * SNACKS.length
  const boards: G[] = []
  for (let i = 0; i < 4; i++) boards.push(P.rbox(w + 0.1, 0.06, 0.17, 0.02, [WOOD.deck, WOOD.pale, WOOD.deckB, WOOD.pale][i], { at: [(i % 2) * 0.03, 0.09, -0.285 + i * 0.19] }))
  for (const k of [-1, 1]) {
    boards.push(P.capsule(0.13, 0.62, PINK, { at: [k * (w / 2 + 0.06), 0.06, 0], rot: [Math.PI / 2, 0, 0] }))
    for (const z of [-0.2, 0.2]) boards.push(P.torus(0.131, 0.022, '#FFFFFF', { at: [k * (w / 2 + 0.06), 0.06, z] }, Math.PI * 2, 20, 6))
  }
  SNACKS.forEach((_, i) => {
    const x = (i - (SNACKS.length - 1) / 2) * RAFT.step
    for (let k = 0; k < 6; k++) boards.push(P.sphere(1, k % 2 ? '#7DD07F' : '#63C177', { at: [0, 0, 0.17], scale: [0.105, 0.014, 0.17] }, 12).rotateX(-0.12).rotateY(k * 1.047 + 0.3).translate(x, 0.135, 0))
  })
  raft.add(quiet(solid(merge(boards), bag)))
  const snacks = {} as Record<Snack, Group>
  SNACKS.forEach((k, i) => {
    const g = quiet(solid(merge(SNACK[k]()), bag))
    g.position.set(snackAt(i)[0] - RAFT.x, SNACK_Y, 0)
    g.scale.setScalar(SNACK_BIG)
    raft.add(g)
    snacks[k] = g
  })
  root.add(raft)

  // ---------------------------------------------------------------- the paddling pool
  const tub = new Group()
  tub.position.set(TUB.x, 0, TUB.z)
  const R = TUB.r
  const pool: G[] = [P.cyl(R - 0.05, R - 0.05, 0.05, '#BFEAF7', { at: [0, 0.03, 0] }, 32)]
  ;['#8FD0FF', '#FFFFFF', PINK].forEach((c, i) => pool.push(P.torus(R - 0.075, 0.075, c, { at: [0, 0.075 + i * 0.115, 0], rot: [Math.PI / 2, 0, 0] }, Math.PI * 2, 40, 12)))
  for (let i = 0; i < 9; i++) pool.push(P.sphere(0.034, ['#FFFFFF', '#FFE08A', '#8FE3C8'][i % 3], { at: [Math.sin(i * 0.698) * (R - 0.018), 0.305, Math.cos(i * 0.698) * (R - 0.018)] }, 9))
  tub.add(solid(merge(pool), bag))
  const tubWater = new Mesh(bag.add(new CylinderGeometry(R - 0.08, R - 0.08, 0.012, 32)), bag.add(new MeshToonMaterial({ color: '#7FDDF0', transparent: true, opacity: 0.82, gradientMap: (toon('#ffffff') as MeshToonMaterial).gradientMap })))
  tubWater.position.y = TUB_Y
  tubWater.userData.castShadow = false
  tub.add(tubWater)
  tub.userData.pick = 'tub'
  root.add(tub)

  // ---------------------------------------------------------------- the board
  const board = new Group()
  board.userData.pick = 'fishboard'
  const { x: bx, z: bz, w: bw } = FISH_BOARD
  const frame: G[] = [P.rbox(bw, BOARD_H, 0.05, 0.02, '#CDEFF6', { at: [bx, BOARD_Y, bz] })]
  // Waves painted along its foot.
  for (let i = 0; i < 9; i++) frame.push(P.sphere(0.1, '#9ADDEB', { at: [bx + (i - 4) * 0.155, BOARD_Y - BOARD_H / 2 + 0.05, bz + 0.012], scale: [1, 0.72, 0.16] }, 12))
  for (const k of [-1, 1]) {
    frame.push(P.cyl(0.045, 0.055, BOARD_Y + BOARD_H / 2 + 0.1, WOOD.post, { at: [bx + k * (bw / 2), (BOARD_Y + BOARD_H / 2 + 0.1) / 2, bz] }, 10), P.sphere(0.075, PINK, { at: [bx + k * (bw / 2), BOARD_Y + BOARD_H / 2 + 0.13, bz] }, 12))
    frame.push(P.rbox(bw + 0.06, 0.075, 0.1, 0.025, WOOD.white, { at: [bx, BOARD_Y + (k * BOARD_H) / 2, bz] }))
  }
  // Its shelf on top, with a gold star where a golden fish could stand.
  frame.push(P.rbox(0.5, 0.055, 0.24, 0.02, WOOD.white, { at: [bx, CUP_AT.y - 0.03, bz] }), P.prism(outline('star', 0.085), 0.012, GOLD, { at: [bx, CUP_AT.y, bz], rot: [-Math.PI / 2, 0, 0] }))
  board.add(solid(merge(frame), bag))
  const shadow = bag.add(new MeshBasicMaterial({ color: '#8FB6C9' }))
  const halo = haloMat(bag)
  const medals = SEA_PETS.map((kind, i) => {
    const g = new Group()
    medalAt(i, g.position)
    const disc = solid(merge([P.cyl(0.152, 0.152, 0.025, '#FFFFFF', { rot: [Math.PI / 2, 0, 0], at: [0, 0, -0.028] }, 30), P.cyl(0.134, 0.134, 0.012, ['#FFE3EE', '#E3F4FF', '#FFF3CF', '#E8E0FF'][(i + (i >> 2)) % 4], { rot: [Math.PI / 2, 0, 0], at: [0, 0, -0.014] }, 30)]), bag)
    const shape = portrait(kind, kind === 'ray' ? 1.1 : 0)
    shape.computeBoundingBox()
    const size = shape.boundingBox!.getSize(new Vector3())
    const k = 0.25 / Math.max(size.x, size.y * 0.95)
    shape.scale(k, k, k)
    const face = new Mesh<BufferGeometry, Material>(bag.add(shape), shadow)
    face.position.z = 0.04
    face.userData.castShadow = false
    const glow = new Mesh(bag.add(new PlaneGeometry(0.62, 0.62)), halo)
    glow.position.z = 0.02
    glow.visible = false
    g.add(disc, face, glow)
    g.userData.pick = `medal:${kind}`
    board.add(g)
    return { root: g, disc, face, glow }
  })
  root.add(board)
  const cup = goldenFish(bag)
  cup.position.copy(CUP_AT)
  cup.userData.pick = 'cup'
  root.add(cup)

  // ---------------------------------------------------------------- a cushion to sit on, a bamboo stand for the rod
  const [sx, sz] = FISH_SEAT
  const side: G[] = [P.rbox(0.62, 0.1, 0.46, 0.045, '#C7B5FF', { at: [sx, 0.05, sz - 0.14] }), ...[-1, 1].flatMap((i) => [-1, 1].map((k) => P.sphere(0.035, '#FFFFFF', { at: [sx + i * 0.29, 0.06, sz - 0.14 + k * 0.21] }, 8)))]
  root.add(solid(merge(side), bag))

  // ---------------------------------------------------------------- rings on the water
  const ringMat = bag.add(new MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.7, depthWrite: false }))
  const flat = bag.add(new RingGeometry(0.9, 1, 40).rotateX(-Math.PI / 2))
  const ring = new Mesh(flat, ringMat)
  ring.renderOrder = 2
  const ripples = Array.from({ length: 7 }, () => {
    const mesh = new Mesh(flat, bag.add(ringMat.clone()))
    mesh.visible = false
    mesh.renderOrder = 2
    root.add(mesh)
    return { mesh, t: 1, big: 1 }
  })
  root.add(ring)
  for (const r of [ring, ...ripples.map((x) => x.mesh)]) r.userData.castShadow = false

  const bright = toon('#ffffff', true)
  return { root, rod, line, float: bob, hook, raft, snacks, tub, tubWater, board, medals, cup, ring, ripples, light: (i, on) => (medals[i].face.material = on ? bright : shadow) }
}
/** How high a snack lies on the raft, and how big. */
export const SNACK_Y = 0.32
export const SNACK_BIG = 1.15
