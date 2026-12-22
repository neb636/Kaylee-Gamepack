// The mainland behind the pier, like Railay and Ao Nang: pale sand sloping into clear green shallows, wooden longtails
// resting with their bows to the beach, coconut palms, a low belt of trees, and limestone cliffs right behind. Farther
// along, away from the pier, mangroves grow down to the water. The pier itself is here too.
import { BufferAttribute, BufferGeometry, Group, Mesh, MeshToonMaterial, Vector3 } from 'three'
import { box, type Solid } from '../../../../../engine3d/collisions'
import type { Bag } from '../../../../../engine3d/dispose'
import { crown, planted, type Spot } from '../../../../../engine3d/foliage'
import { merge, P, solid } from '../../../../../engine3d/geo'
import { surfaces } from '../../../../../engine3d/surface'
import { PAL, toonGradient } from '../../../../../engine3d/toon'
import { palmGeo, rng } from '../../../trip/plants'
import { restingLongtail, type HullPaint } from '../../../trip/vehicles/krabi-hull'
import { karst } from './karst'
import { PIER, RAFT, SHORE_Z, type Rock } from './layout'

const SAND = '#FBE7B8'
const WOOD = '#D59A6E'
const POST = '#8C6A55'

/** The cliffs behind the beach (on land). Low straight behind the pier, so Dad's look over the bay sees past them. */
const CLIFFS: Rock[] = [
  { x: -205, z: SHORE_Z + 50, r: 28, h: 46 },
  { x: -158, z: SHORE_Z + 46, r: 22, h: 52 },
  { x: -118, z: SHORE_Z + 48, r: 24, h: 40 },
  { x: -80, z: SHORE_Z + 42, r: 18, h: 44 },
  { x: -48, z: SHORE_Z + 40, r: 17, h: 30 },
  { x: -24, z: SHORE_Z + 46, r: 16, h: 36 },
  { x: 5, z: SHORE_Z + 50, r: 18, h: 25 },
  { x: 36, z: SHORE_Z + 44, r: 17, h: 35 },
  { x: 68, z: SHORE_Z + 46, r: 21, h: 44 },
  { x: 112, z: SHORE_Z + 48, r: 24, h: 38 },
  { x: 154, z: SHORE_Z + 46, r: 22, h: 52 },
  { x: 204, z: SHORE_Z + 52, r: 28, h: 44 },
]

const PLANKS = { floor: '#D9A873', inside: '#8F4E33', line: '#FFFFFF' }
const BOATS: { x: number; yaw: number; canopy: string; paint: HullPaint }[] = [
  { x: -12.5, yaw: 0.16, canopy: '#F3E9D2', paint: { ...PLANKS, bottom: '#2F7FAE', side: '#A9552F', rail: '#EE8347' } },
  { x: -20, yaw: 0.05, canopy: '#4C8FD6', paint: { ...PLANKS, bottom: '#2F7FAE', side: '#B4643F', rail: PAL.butter } },
  { x: -28, yaw: -0.12, canopy: '#F3E9D2', paint: { ...PLANKS, bottom: '#3E9C86', side: '#8F4E33', rail: PAL.sky } },
  { x: -39, yaw: 0.2, canopy: '#58B79A', paint: { ...PLANKS, bottom: '#2F7FAE', side: '#A9552F', rail: PAL.hotpink } },
  { x: 14, yaw: -0.14, canopy: '#4C8FD6', paint: { ...PLANKS, bottom: '#2F7FAE', side: '#A9552F', rail: '#EE8347' } },
  { x: 24, yaw: 0.1, canopy: '#F3E9D2', paint: { ...PLANKS, bottom: '#3E9C86', side: '#B4643F', rail: PAL.pink } },
]
const BOAT_LEN = 7.6
const BOAT_Z = SHORE_Z - 1.6
/** Things on the shore a boat can bump into. */
export const SHORE_SOLIDS: Solid[] = BOATS.flatMap((b) => {
  // The hull, and the engine's pole lifted out behind it (krabi-hull.ts: its tip is 6.1 m back on a 6.4 m boat).
  const tip = (6.1 / 6.4) * BOAT_LEN
  const mid = (BOAT_LEN / 2 + tip) / 2
  return [
    box('resting longtail', b.x, BOAT_Z, 0.8, BOAT_LEN / 2, -1, 2, b.yaw),
    box('resting longtail pole', b.x - Math.sin(b.yaw) * mid, BOAT_Z - Math.cos(b.yaw) * mid, 0.08, (tip - BOAT_LEN / 2) / 2, -1, 2, b.yaw),
  ]
})

/** How far the sand reaches out past (or stops short of) the straight shore at `x`: never into the boats' water. */
const wander = (x: number) => 1.1 + 0.7 * Math.sin(x * 0.06) + 0.5 * Math.sin(x * 0.17 + 1)

/** A strip along the whole shore: rows of [meters from the waterline (+ = inland), height, opacity]. */
function strip(rows: [number, number, number][]) {
  const pos: number[] = []
  const rgba: number[] = []
  const index: number[] = []
  const N = 140
  for (let i = 0; i <= N; i++) {
    const x = -350 + i * 5
    rows.forEach(([d, y, a], j) => {
      pos.push(x, y, SHORE_Z - 1.2 + wander(x) + d)
      rgba.push(1, 1, 1, a)
      if (i < N && j < rows.length - 1) {
        const k = i * rows.length + j
        index.push(k, k + 1, k + rows.length, k + 1, k + rows.length + 1, k + rows.length)
      }
    })
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setAttribute('color', new BufferAttribute(new Float32Array(rgba), 4))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

export function buildShore(bag: Bag): Group {
  const root = new Group()
  const kit = surfaces({ [WOOD]: ['wood', '#C08A5E'], [POST]: ['wood', '#8A5E48'], [SAND]: ['earth', '#FBEBCB'] })

  // ---- The sand, and the sea thinning out over it: pale green, then a line of foam ----
  root.add(kit.solid(kit.bake(strip([[-10, -1.4, 1], [-4, -0.5, 1], [0, 0, 1], [3, 0.42, 1], [6, 0.8, 1], [170, 0.8, 1]]), SAND, {}, true), bag, false))
  const over = (rows: [number, number, number][], color: string, order: number) => {
    const m = new Mesh(bag.add(strip(rows)), bag.add(new MeshToonMaterial({ color, vertexColors: true, gradientMap: toonGradient(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -order })))
    m.renderOrder = order
    m.userData.castShadow = false
    root.add(m)
  }
  over([[-26, 0.012, 0], [-14, 0.012, 0.2], [-6, 0.012, 0.5], [-1, 0.012, 0.8], [0.4, 0.07, 0.85]], '#DDEBC2', 1)
  over([[-1.3, 0.02, 0], [-0.8, 0.02, 0.5], [-0.1, 0.03, 0.9], [0.25, 0.06, 0]], '#FFFFFF', 2)

  // ---- The pier: posts, planks, a tyre or two for the boats, a little tiled roof at the land end ----
  const len = PIER.z1 - PIER.z0
  const parts: BufferGeometry[] = [
    kit.P.box(PIER.w, 0.16, len, WOOD, { at: [PIER.x, 0.95, (PIER.z0 + PIER.z1) / 2] }),
    ...Array.from({ length: Math.floor(len / 0.6) }, (_, i) => P.box(PIER.w + 0.02, 0.02, 0.05, '#A06F4A', { at: [PIER.x, 1.035, PIER.z0 + 0.3 + i * 0.6] })),
  ]
  for (const s of [-1, 1]) {
    parts.push(kit.P.box(0.14, 0.2, len, POST, { at: [PIER.x + s * (PIER.w / 2 - 0.2), 0.78, (PIER.z0 + PIER.z1) / 2] }))
    for (let z = PIER.z0 + 0.5; z < PIER.z1; z += 3) {
      const x = PIER.x + s * (PIER.w / 2 - 0.2)
      parts.push(kit.P.cyl(0.14, 0.14, 1.7, POST, { at: [x, 0.05, z] }, 7), P.cyl(0.165, 0.175, 0.34, '#5E7F6C', { at: [x, 0.08, z] }, 7))
    }
  }
  for (const z of [PIER.z0 + 3.5, PIER.z0 + 9.5]) parts.push(P.torus(0.27, 0.1, '#3A3140', { at: [PIER.x + PIER.w / 2 + 0.08, 0.62, z], rot: [0, Math.PI / 2, 0] }))
  const roofZ = PIER.z1 - 4
  const [rw, rl, rise, eave] = [1.95, 4.4, 1.15, 3.15]
  for (const s of [-1, 1]) {
    for (const k of [-1, 1]) parts.push(kit.P.cyl(0.1, 0.1, 2.3, POST, { at: [PIER.x + s * 1.25, 2.15, roofZ + k * 1.7] }, 8))
    const slope = Math.atan2(rise, rw)
    const wide = Math.hypot(rise, rw)
    parts.push(P.box(wide, 0.12, rl, '#E9783C', { at: [PIER.x + (s * rw) / 2, eave + rise / 2, roofZ], rot: [0, 0, -s * slope] }))
    // Rows of tiles, and a white board along each gable.
    for (let k = 1; k < 5; k++) parts.push(P.box(0.06, 0.05, rl + 0.02, '#C95F2E', { at: [PIER.x + s * rw * (k / 5), eave + rise * (1 - k / 5) + 0.08, roofZ], rot: [0, 0, -s * slope] }))
    for (const k of [-1, 1]) parts.push(P.box(wide + 0.1, 0.18, 0.08, '#FFF7EA', { at: [PIER.x + (s * rw) / 2, eave + rise / 2, roofZ + k * (rl / 2 + 0.03)], rot: [0, 0, -s * slope] }))
    parts.push(P.box(0.5, 0.1, 3.2, '#C99A66', { at: [PIER.x + s * 1.05, 1.42, roofZ] }), P.box(0.1, 0.36, 3, POST, { at: [PIER.x + s * 1.05, 1.2, roofZ] }))
  }
  parts.push(P.cyl(0.1, 0.1, rl + 0.1, '#C95F2E', { at: [PIER.x, eave + rise + 0.05, roofZ], rot: [Math.PI / 2, 0, 0] }, 8))
  // A lifebuoy hung on a post.
  parts.push(P.torus(0.27, 0.085, PAL.hotpink, { at: [PIER.x + 1.25, 2.1, roofZ - 1.82] }), ...[0, 1, 2, 3].map((k) => P.box(0.2, 0.12, 0.2, '#FFFFFF', { at: [PIER.x + 1.25 + Math.sin(k * 1.571) * 0.27, 2.1 + Math.cos(k * 1.571) * 0.27, roofZ - 1.82] })))
  // The canoe's raft, out by the cave.
  parts.push(P.rbox(2.6, 0.3, 3.4, 0.1, WOOD, { at: [RAFT.x + 2.0, 0.12, RAFT.z + 0.6] }))

  // ---- The longtails, bows to the sand, each on a rope to a stake up the beach ----
  for (const b of BOATS) {
    for (const g of restingLongtail(b.paint, b.canopy, BOAT_LEN)) parts.push(g.rotateX(-0.03).rotateY(b.yaw).translate(b.x, 0.05, BOAT_Z))
    const bow = new Vector3(b.x + Math.sin(b.yaw) * 4.3, 1.75, BOAT_Z + Math.cos(b.yaw) * 4.3)
    const stake = new Vector3(bow.x + 1.6, 0.95, SHORE_Z + 6.8)
    const mid = bow.clone().add(stake).multiplyScalar(0.5).setY(1.05)
    parts.push(rope(bow, mid), rope(mid, stake), P.cyl(0.06, 0.06, 0.7, POST, { at: [stake.x, 0.95, stake.z] }, 5))
  }

  // ---- Coconut palms at the back of the sand, in twos and threes, leaning toward the water ----
  const R = rng(20261205)
  for (let i = 0; i < 16; i++) {
    const x = -150 + i * 20 + ((i * 37) % 9)
    for (let k = 0; k < (i % 3 === 1 ? 1 : 2 + (i % 2)); k++) {
      const px = x + 4 + k * 3.2 + R() * 2
      if (Math.abs(px - PIER.x) < 6) continue // clear of the pier's roof
      parts.push(...palmGeo(R, new Vector3(px, 0.7, SHORE_Z + 7 + R() * 4), 7 + R() * 4, new Vector3((R() - 0.5) * 0.6, 0, -0.5 - R() * 0.6), 1.5))
    }
  }
  root.add(kit.solid(kit.merge(parts), bag))

  // ---- The cliffs behind (in two halves, so the one off screen isn't drawn) ----
  for (const s of [-1, 1]) {
    const half = solid(merge(CLIFFS.filter((c) => (c.x < 0 ? -1 : 1) === s).flatMap((c) => karst(c, { face: Math.PI + (c.x % 7) * 0.09, seg: 10, among: CLIFFS }))), bag, false)
    half.children[0].userData.castShadow = false
    root.add(half)
  }

  // ---- The belt of trees between the sand and the cliffs, and the mangroves at the water ----
  const rand = rng(722)
  const greens = ['#3F8A4B', '#4C8F50', '#6BA150', '#57934D', '#357648']
  const belt: Spot[] = Array.from({ length: 62 }, (_, i) => {
    const back = i % 2
    return { at: [-140 + i * 4.5 + rand() * 2, 1.4 + back * 1.6, SHORE_Z + 14 + back * 6 + rand() * 3], s: [3 + rand() * 1.6, 2.2 + rand() * 1.8 + back * 1.6, 3 + rand()], turn: rand() * 6.28, c: greens[i % 5] }
  })
  const mangroves: Spot[] = []
  for (const s of [-1, 1])
    for (let i = 0; i < 24; i++) {
      const x = s * (56 + i * 4 + rand() * 2)
      mangroves.push({ at: [x, 1, SHORE_Z + 3 + (i % 3) * 3 + rand()], s: [2.6 + rand(), 1.5 + rand() * 0.8, 2.3], turn: rand() * 6.28, c: ['#5E9A4C', '#4B8B4A', '#79A955'][i % 3] })
    }
  root.add(planted(crown([{ at: [0, 0, 0], r: 1 }], { seed: 7, leaf: 0.31, cover: 0.9, core: [5, 8] }), [...belt, ...mangroves], bag, { shade: false }))
  return root
}

function rope(a: Vector3, b: Vector3) {
  const d = b.clone().sub(a)
  const len = d.length()
  return P.cyl(0.025, 0.025, len, '#F4EBDA', { at: [(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2], rot: [Math.acos(d.y / len), Math.atan2(d.x, d.z), 0], order: 'YXZ' }, 4)
}
