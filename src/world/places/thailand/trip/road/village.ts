import { box } from '../../../../engine3d/collisions'
// The Nan look's villages (build.ts, `look.villages`; Dad's photo of a village in the hills): houses scattered beside the
// road and up the slope, wooden on stilts or plastered on the ground, under tin roofs in pink, blue, red, teal and
// silver; a water jar by the steps, a pink bougainvillea, a banana or two. A mesh per stretch of houses. (Nan town's own
// lane is built by hand: lane.ts.)
import { BufferGeometry, Color, Group, Matrix4, Vector3 } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import { planted, type Spot } from '../../../../engine3d/foliage'
import { surfaces } from '../../../../engine3d/surface'
import { rng, type HeightField } from './build'
import type { Clear } from './forest'
import { GREENS, HIBISCUS } from './garden'
import { blossoms, bush } from './greens'
import type { Road } from './road'

/** A village: `n` houses round `s` (meters along the road), on its left (`side` 1) or right (-1), from `near` to `far`
 *  meters from the road's middle. */
export interface Village {
  s: number
  side: number
  n: number
  near?: number
  far?: number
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

/** All the villages, and the spots each house keeps clear of trees. `wet`: green bushes with a few flowers by the
 *  houses, like the town's, not bougainvillea pink all over. */
export function buildVillages(road: Road, field: HeightField, villages: Village[], seed: number, bag: Bag, wet = false) {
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
  const flowers: Spot[] = []
  const pot = (lx: number, ly: number, lz: number, size: number, c: string, x: number, y: number, z: number, yaw: number) => {
    const at = new Vector3(lx, ly, lz).applyMatrix4(m.makeRotationY(yaw).setPosition(x, y, z))
    green.push({ at: [at.x, at.y, at.z], s: size, turn: rand() * 6.3, c })
  }
  for (const v of villages) {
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
        if (rand() < 0.7) {
          pot(-3.4, -0.1, 2.2, 0.8 + rand() * 0.4, wet ? GREENS[i % GREENS.length] : BLOOM[i % 3], p.x, y, p.z, yaw)
          if (wet) flowers.push({ ...green[green.length - 1], c: HIBISCUS[i % 3] })
        }
        if (rand() < 0.6) pot(3.4, -0.1, 1.2, 0.8 + rand() * 0.4, '#5F9A4E', p.x, y, p.z, yaw)
      }
      clears.push({ x: p.x, z: p.z, r: 5.5 })
      i++
    }
  }
  const root = new Group()
  for (const block of blocks.values()) root.add(solid(merge(block), bag))
  root.add(planted(bush(33), green, bag))
  if (flowers.length) root.add(planted(blossoms(), flowers, bag, { shade: false }))
  return { root, clears }
}
