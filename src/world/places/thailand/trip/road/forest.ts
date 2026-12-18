import { disc } from '../../../../engine3d/collisions'
// The Nan look's forest (build.ts, `look.jungle`; Dad's photos of the hills round Nan, 2026-10-28): the hillsides deep in
// a lumpy broadleaf canopy, like heads of broccoli packed side by side, every crown its own green (lime, olive, deep
// green), with now and then one in pink (Chomphu Phu Kha, the flower of Doi Phu Kha) or gold (ratchaphruek). Close to
// the road: clumps of bamboo arching over, banana plants with big paddle leaves, round shrubs and tufts of tall grass;
// further off the big trees, tall ones poking up through the canopy; far off a simpler canopy without outlines. Near the
// road the trees stay short enough that the camera behind the Pajero sees over them. Palms by the villages and out in
// the paddies.
//
// The plants and the way they're drawn (an InstancedMesh per kind per tile, outlines near the road) are the engine's
// forest kit (engine3d/forest.ts); this file decides where Nan's grow.
import { Color, Matrix4, Quaternion, Vector3, type Group } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import { forestKinds, instancePlants, type Placed, type PlantKinds } from '../../../../engine3d/forest'
import { fbm, rng, type HeightField, type RoadLook } from './build'
import type { Road } from './road'

/** Somewhere to keep clear of plants: `r` meters round (x, z), or (`across`) a strip `w` meters either side of a line
 *  through (x, z) running across `t` (a river). */
export interface Clear {
  x: number
  z: number
  r: number
  across?: { tx: number; tz: number; w: number }
}

type KindId = keyof PlantKinds

/** Ground tiles (m): each kind of plant is one InstancedMesh per tile, so the tiles out of view aren't drawn. */
const TILE = 160
/** `span`: the part of the road she drives (s from, to); past it (the road running on) only the simple canopy. */
export function buildForest(road: Road, field: HeightField, look: RoadLook, clears: Clear[], span: [number, number], bag: Bag): Group {
  const rand = rng(look.seed * 97 + 13)
  const K = forestKinds()
  const half = road.half
  const placed = new Map<KindId, Placed[]>()
  const q = new Quaternion()
  const up = new Vector3(0, 1, 0)
  const blocked = (x: number, z: number, r: number) =>
    clears.some((c) => (c.across ? Math.abs((x - c.x) * c.across.tx + (z - c.z) * c.across.tz) < c.across.w + r : Math.hypot(x - c.x, z - c.z) < c.r + r))
  const bloom = look.bloom ?? 0
  /** Plants one, `k` times its size, its top kept under `cap` meters (a smaller one, or none if it would be tiny). */
  const plant = (id: KindId, x: number, z: number, k: number, cap = Infinity, color?: string) => {
    const kind = K[id]
    const y = field.at(x, z)
    if (y + kind.h * k > cap) k = (cap - y) / kind.h
    if (k < 0.5) return false
    const c = new Color(color ?? kind.colors[Math.floor(rand() * kind.colors.length)])
    c.offsetHSL((rand() - 0.5) * 0.03, 0, (rand() - 0.5) * 0.07)
    q.setFromAxisAngle(up, rand() * Math.PI * 2)
    const list = placed.get(id) ?? []
    const sy = k * (0.9 + rand() * 0.2)
    // Only reachable plants enter the index. Measure the shared geometry once per kind.
    if (id !== 'tuft' && field.dist(x, z) < half + 18) {
      if (!kind.geo.boundingBox) kind.geo.computeBoundingBox()
      const { min, max } = kind.geo.boundingBox!
      const radius = k * Math.hypot(Math.max(-min.x, max.x), Math.max(-min.z, max.z))
      const base = y - 0.15 * k
      const crown = disc(id, x, z, radius, base + Math.max(min.y, id === 'broadleaf' ? 2.5 : id === 'tall' ? 8 : 0) * sy, base + max.y * sy)
      const trunk = disc('stem', x, z, 0.45 * k, base, base + max.y * sy)
      if (!bag.collisions.fits(crown) || !bag.collisions.fits(trunk)) return false
      bag.collisions.add(crown)
      bag.collisions.add(trunk)
    }
    list.push({ m: new Matrix4().compose(new Vector3(x, y - 0.15 * k, z), q, new Vector3(k, sy, k)), c })
    placed.set(id, list)
    return true
  }
  /** How tall a plant may be here: near the road low enough for the camera behind the Pajero to see over it. */
  const capAt = (x: number, z: number, d: number) => field.roadY(x, z) + 7 + Math.max(0, d - half - 6) * 1.5
  const bigTree = (d: number) => {
    const r = rand()
    if (r < bloom * 0.6) return { id: 'broadleaf' as const, color: ['#FF9CC4', '#F7B0D0', '#FF86B8'][Math.floor(rand() * 3)] }
    if (r < bloom) return { id: 'broadleaf' as const, color: ['#FFD055', '#FFC93C'][Math.floor(rand() * 2)] }
    return { id: (d > 24 && rand() < 0.16 ? 'tall' : 'broadleaf') as KindId, color: undefined }
  }

  const x1 = field.x0 + (field.nx - 1) * field.cell
  const z1 = field.z0 + (field.nz - 1) * field.cell
  // Close in (every 5 m): the full plants, with outlines.
  const G = 5
  for (let gz = field.z0; gz < z1; gz += G)
    for (let gx = field.x0; gx < x1; gx += G) {
      const x = gx + rand() * G
      const z = gz + rand() * G
      const d = field.dist(x, z)
      if (d < half + 2 || d > 110) continue
      if (blocked(x, z, 2)) continue
      const cap = capAt(x, z, d)
      // The verge: tall grass, and bushes where the Pajero doesn't go. (Low things never hide the road: no cap.)
      const s = field.roadS(x, z)
      const seen = s > span[0] - 30 && s < span[1] + 50
      if (d < half + 5.5) {
        const r = rand()
        if (r < 0.5) plant('tuft', x, z, 0.8 + rand() * 0.6)
        if (r > 0.55 && d > half + 4.2 && !field.paddyAt(d)) plant(rand() < 0.75 ? 'shrub' : 'banana', x + rand() - 0.5, z + rand() - 0.5, 0.7 + rand() * 0.5)
        continue
      }
      if (field.paddyAt(d)) {
        // Out in the paddies, a palm here and there on the bunds.
        if (d > half + 8 && rand() < 0.012) plant('palm', x, z, 0.8 + rand() * 0.4, cap)
        continue
      }
      // (Where the road runs on past her part of it, only the simple canopy: she only glimpses it.)
      if (!seen) {
        if (rand() < 0.55 && !field.open(x, z)) plant('canopy', x, z, 0.8 + rand() * 0.6, cap)
        continue
      }
      if (field.open(x, z) && d > 60) {
        if (rand() < 0.03) plant('broadleaf', x, z, 0.8 + rand() * 0.5)
        continue
      }
      if (d < 38) {
        // (The first row by the road: more bananas, bamboo and bushes; then the big trees.)
        const edge = d < half + 12 ? 1 : 0.5
        const r = rand()
        if (r < 0.12 * edge + 0.04) plant('bamboo', x, z, 0.75 + rand() * 0.5, cap) || plant('banana', x, z, 1 + rand() * 0.3)
        else if (r < 0.26 * edge + 0.06) plant('banana', x, z, 0.8 + rand() * 0.4)
        else if (r < 0.36 * edge + 0.08) plant('shrub', x, z, 0.8 + rand() * 0.6)
        else {
          const t = bigTree(d)
          if (!plant(t.id, x, z, 0.75 + rand() * 0.55, cap, t.color)) plant(rand() < 0.5 ? 'banana' : 'shrub', x, z, 0.9 + rand() * 0.4)
        }
        // (Undergrowth between the trees.)
        if (rand() < 0.12) plant('shrub', x + (rand() - 0.5) * G, z + (rand() - 0.5) * G, 0.7 + rand() * 0.5)
      } else if (d < 56) {
        const t = bigTree(d)
        plant(rand() < 0.1 ? 'bamboo' : t.id, x, z, 0.8 + rand() * 0.6, cap, t.color)
      } else if (rand() < 0.55) {
        const t = bigTree(d)
        plant(t.id === 'tall' ? 'tall' : 'canopy', x, z, 0.85 + rand() * 0.6, Infinity, t.color)
      }
    }
  // Far off (every 10 m, out to where the haze takes over): the simple canopy.
  for (let gz = field.z0; gz < z1; gz += 10)
    for (let gx = field.x0; gx < x1; gx += 10) {
      const x = gx + rand() * 10
      const z = gz + rand() * 10
      const d = field.dist(x, z)
      if (d <= 110 || d > 230 || rand() < 0.2) continue
      if (field.open(x, z) || blocked(x, z, 4)) continue
      // (Thinner in patches, like the photos' hills.)
      if (fbm(x / 60, z / 60, look.seed + 31) < -0.45) continue
      plant('far', x, z, 0.85 + rand() * 0.6, Infinity, bigTree(d).color)
    }

  const root = instancePlants(placed, K, bag, TILE)
  root.userData.counts = Object.fromEntries([...placed].map(([id, l]) => [id, l.length]))
  return root
}
