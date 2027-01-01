import { disc } from '../../../../engine3d/collisions'
// The Nan look's forest (build.ts, `look.jungle`; Dad's photos of the hills round Nan, 2026-10-28): the hillsides deep in
// a lumpy broadleaf canopy, like heads of broccoli packed side by side, every crown its own green (lime, olive, deep
// green), wet through from the rain; no trees in blossom. Close to
// the road: clumps of bamboo arching over, banana plants with big paddle leaves, round shrubs and tufts of tall grass;
// further off the big trees, tall ones poking up through the canopy; far off a simpler canopy. Near the
// road the trees stay short enough that the camera behind the Pajero sees over them. Palms by the villages and out in
// the paddies.
//
// The plants are greens.ts (real leaves in the first rows, simple canopies behind) and the way they're drawn (an
// InstancedMesh per kind per tile) is the engine's forest kit (engine3d/forest.ts); this file decides where they grow.
import { Color, Matrix4, Quaternion, Vector3, type BufferGeometry, type Group } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import { instancePlants, type Placed, type PlantKind } from '../../../../engine3d/forest'
import { CardPlants } from '../../../../engine3d/impostor'
import { fbm, rng, type HeightField, type RoadLook } from './build'
import { nanKinds, smallTiles, type NanKinds } from './greens'
import type { Road } from './road'
import { WILD_GREENS, wildKinds, type WildId } from './wild'

/** Somewhere to keep clear of plants: `r` meters round (x, z), or (`across`) a strip `w` meters either side of a line
 *  through (x, z) running across `t` (a river). */
export interface Clear {
  x: number
  z: number
  r: number
  across?: { tx: number; tz: number; w: number }
}
/** Where a camera passes over: plants grow, but nothing taller than `top` (world Y). */
export interface Low {
  x: number
  z: number
  r: number
  top: number
}

type KindId = keyof NanKinds
/** A plant is as solid as what's drawn below a car's bonnet (BONNET, m off the ground), up to just over its roof (ROOF).
 *  Its whole crown as a solid was an invisible wall meters out from a banana's stem. */
const BONNET = 1.2
const ROOF = 2.5
/** How far out a plant's drawn shape reaches (m, at its real size), counting only what's below `top`. */
function reachBelow(geo: BufferGeometry, top: number) {
  const p = geo.attributes.position
  let r = 0
  for (let i = 0; i < p.count; i++) if (p.getY(i) < top) r = Math.max(r, Math.hypot(p.getX(i), p.getZ(i)))
  return r
}
const WET = new Color('#24482F')

/** Ground tiles (m): each kind of plant is one InstancedMesh per tile, so the tiles out of view aren't drawn. */
const TILE = 160
/** `span`: the part of the road she drives (s from, to); past it (the road running on) only the simple canopy. `bunds`:
 *  where a palm may stand among the rice fields (paddies.ts). `inReach`: can a car on the road touch something `r` wide
 *  here? Only those plants are solid. */
export function buildForest(road: Road, field: HeightField, look: RoadLook, clears: Clear[], span: [number, number], bunds: [number, number][], bag: Bag, inReach: (x: number, z: number, r: number) => boolean, lows: Low[] = []): { root: Group; cards?: CardPlants } {
  const rand = rng(look.seed * 97 + 13)
  const K: Record<KindId, PlantKind> = smallTiles(nanKinds({ rooted: look.rootedLeaves }), look.plantTile)
  const race = look.race !== undefined
  // (A rooted crown is a little slimmer. Plants are still fitted in by the ordinary one, so each stands where it always has.)
  const fit: Record<KindId, PlantKind> = look.rootedLeaves ? nanKinds() : K
  // (Beside a race track the plants begin past the karts' grass.)
  const half = road.half + (look.race ?? 0)
  const placed = new Map<KindId, Placed[]>()
  const q = new Quaternion()
  const up = new Vector3(0, 1, 0)
  const blocked = (x: number, z: number, r: number) =>
    clears.some((c) => (c.across ? Math.abs((x - c.x) * c.across.tx + (z - c.z) * c.across.tz) < c.across.w + r : Math.hypot(x - c.x, z - c.z) < c.r + r))
  /** Plants one, `k` times its size, its top kept under `cap` meters (a smaller one, or none if it would be tiny). */
  const plant = (id: KindId, x: number, z: number, k: number, cap = Infinity) => {
    const kind = K[id]
    const y = field.at(x, z)
    if (id !== 'fern' && id !== 'shrub') for (const l of lows) if (Math.hypot(x - l.x, z - l.z) < l.r) cap = Math.min(cap, l.top)
    if (y + kind.h * k > cap) k = (cap - y) / kind.h
    if (k < 0.5) return false
    const c = new Color(kind.colors[Math.floor(rand() * kind.colors.length)])
    c.offsetHSL((rand() - 0.5) * 0.03, 0, (rand() - 0.5) * 0.07)
    // (The rainy season: deep and dark, wet through, like the photos.)
    c.lerp(WET, 0.38)
    q.setFromAxisAngle(up, rand() * Math.PI * 2)
    const list = placed.get(id) ?? []
    const sy = k * (0.9 + rand() * 0.2)
    // (The far crowns have no trunks to speak of: they sit down on the hill, or they'd float on its crest.)
    const sink = id === 'far' ? 3 : id === 'canopy' ? 2 : 0.15
    // Every plant near the road must fit beside it, with room to spare: its whole width, from the ground or its crown up.
    if (id !== 'fern' && field.dist(x, z) < half + 18) {
      const { geo } = fit[id]
      if (!geo.boundingBox) geo.computeBoundingBox()
      const { min, max } = geo.boundingBox!
      const radius = k * Math.hypot(Math.max(-min.x, max.x), Math.max(-min.z, max.z))
      const base = y - sink * k
      const crown = disc(id, x, z, radius, base + Math.max(min.y, id === 'near' || id === 'near2' || id === 'mid' ? 2.5 : id === 'tall' ? 8 : 0) * sy, base + max.y * sy)
      const trunk = disc('stem', x, z, 0.45 * k, base, base + max.y * sy)
      if (!bag.collisions.fits(crown) || !bag.collisions.fits(trunk)) return false
      // What she bumps into is what's drawn at a car's height: stems and bushes. Leaves brush past, on purpose.
      const low = k * reachBelow(geo, (BONNET + sink * k) / sy)
      if (low > 0 && inReach(x, z, low)) bag.collisions.add(disc(id, x, z, low, base, Math.min(y + ROOF, base + max.y * sy)))
    }
    list.push({ m: new Matrix4().compose(new Vector3(x, y - sink * k, z), q, new Vector3(k, sy, k)), c })
    placed.set(id, list)
    return true
  }
  /** How tall a plant may be here: near the road low enough for the camera behind the Pajero to see over it. */
  const capAt = (x: number, z: number, d: number) => field.roadY(x, z) + 7 + Math.max(0, d - half - 6) * 1.5
  const bigTree = (d: number): KindId => {
    // (Spent, not used: it keeps every plant where it has always stood.)
    rand()
    // (Leaves you can count in the first rows, bigger clumps of them behind.)
    const id: KindId = d > half + (race ? 8 : 18) ? 'mid' : rand() < 0.5 ? 'near' : 'near2'
    return d > 24 && rand() < 0.16 ? 'tall' : id
  }

  const x1 = field.x0 + (field.nx - 1) * field.cell
  const z1 = field.z0 + (field.nz - 1) * field.cell
  // The grass itself: short tufts in drifts over the shoulder and the first of the open ground, each the color of the
  // ground it stands on, so it reads as deeper grass and not as plants.
  const tone = new Color()
  for (let s = Math.max(0, span[0] - 30); s < Math.min(road.length, span[1] + 40); s += 0.5)
    for (const side of [1, -1])
      for (let k = 0; k < (race ? 1 : 4); k++) {
        const out = 0.75 + rand() * rand() * 9
        const p = road.spotAt(s + rand() * 0.5, side * (road.half + out))
        if (fbm(p.x / 5, p.z / 5, look.seed + 61) < 0.12 - (out < 2 ? 0.25 : 0)) continue
        const d = field.dist(p.x, p.z)
        if (d < road.half + 0.6 || blocked(p.x, p.z, 0.5)) continue
        if (look.paddies && field.paddyAt(d) && out > (side > 0 ? 4.2 : 7.4)) continue
        const y = out < 2.2 ? road.sampleAt(s).y - 0.12 - out * 0.08 : field.at(p.x, p.z)
        const tall = 0.22 + rand() * 0.26 + (out > 3 ? rand() * 0.18 : 0)
        q.setFromAxisAngle(up, rand() * 6.3)
        const list = placed.get('tuft') ?? []
        list.push({ m: new Matrix4().compose(new Vector3(p.x, y - 0.04, p.z), q, new Vector3(tall * 1.5, tall, tall * 1.5)), c: field.colorAt(p.x, p.z, tone).clone().offsetHSL((rand() - 0.5) * 0.02, 0.02, (rand() - 0.4) * 0.05) })
        placed.set('tuft', list)
      }
  // A palm here and there on the bunds between the rice fields.
  for (const [x, z] of bunds) {
    if (blocked(x, z, 2)) continue
    if (rand() < 0.4) plant('palm', x, z, 0.75 + rand() * 0.4, capAt(x, z, field.dist(x, z)))
    else if (rand() < 0.3) plant('banana', x, z, 0.8 + rand() * 0.4)
  }

  // Close in (every 5 m): the full plants.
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
      // (A race goes by fast: one row of real leaves along the track, the simple canopy behind it.)
      if (race && seen && d > half + 11 && !field.paddyAt(d)) {
        if (rand() < (d < 40 ? 0.34 : 0.18) && !(field.open(x, z) && d > 60)) plant('canopy', x, z, 1.05 + rand() * 0.6, cap)
        continue
      }
      if (d < half + 5.5) {
        const r = rand()
        if (r < 0.28 && d > half + 2.6 && !field.paddyAt(d)) plant('fern', x, z, 0.6 + rand() * 0.6)
        if (r > 0.55 && d > half + 4.2 && !field.paddyAt(d)) plant(rand() < 0.75 ? 'shrub' : 'banana', x + rand() - 0.5, z + rand() - 0.5, 0.7 + rand() * 0.5)
        continue
      }
      if (field.paddyAt(d)) continue
      // (Where the road runs on past her part of it, only the simple canopy: she only glimpses it.)
      if (!seen) {
        if (rand() < 0.55 && !field.open(x, z)) plant('canopy', x, z, 0.8 + rand() * 0.6, cap)
        continue
      }
      if (field.open(x, z) && d > 60) {
        if (rand() < 0.03) plant('mid', x, z, 0.8 + rand() * 0.5)
        continue
      }
      if (d < 38) {
        // (The first row by the road: more bananas, bamboo and bushes; then the big trees.)
        const edge = d < half + 12 ? 1 : 0.5
        const r = rand()
        if (r < 0.12 * edge + 0.04) plant('bamboo', x, z, 0.75 + rand() * 0.5, cap) || plant('banana', x, z, 1 + rand() * 0.3)
        else if (r < (race ? 0.18 : 0.26) * edge + 0.06) plant('banana', x, z, 0.8 + rand() * 0.4)
        else if (r < 0.36 * edge + 0.08) plant('shrub', x, z, 0.8 + rand() * 0.6)
        else {
          const t = bigTree(d)
          if (!plant(t, x, z, 0.75 + rand() * 0.55, cap)) plant(rand() < 0.5 ? 'banana' : 'shrub', x, z, 0.9 + rand() * 0.4)
        }
        // (Undergrowth between the trees.)
        if (rand() < (race ? 0.3 : 0.12)) plant('shrub', x + (rand() - 0.5) * G, z + (rand() - 0.5) * G, 0.7 + rand() * 0.5)
        if (d < half + 16) for (let k = 0; k < (race ? 1 : 2); k++) plant('fern', x + (rand() - 0.5) * G, z + (rand() - 0.5) * G, 0.7 + rand() * 0.8)
      } else if (d < 46) {
        const t = bigTree(d)
        plant(rand() < 0.1 ? 'bamboo' : t, x, z, 0.8 + rand() * 0.6, cap)
      } else if (rand() < 0.55) {
        const t = bigTree(d)
        plant(t === 'tall' ? 'tall' : 'canopy', x, z, 0.85 + rand() * 0.6)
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
      const size = 0.85 + rand() * 0.6
      bigTree(d)
      plant('far', x, z, size)
    }

  const counts = Object.fromEntries([...placed].map(([id, l]) => [id, l.length]))
  // (Each plant was fitted in by its ordinary shape, so it stands where it always has; only what's drawn there changes.)
  let cards: CardPlants | undefined
  if (look.cards) {
    const wild = new Map<WildId, Placed[]>()
    const pick = rng(look.seed * 31 + 3)
    const grow = (id: WildId, p: Placed) => {
      const list = wild.get(id)
      if (list) list.push(p)
      else wild.set(id, [p])
    }
    const into = (from: KindId, kinds: WildId[], k = 1) => {
      for (const p of placed.get(from) ?? []) {
        const c = new Color(WILD_GREENS[Math.floor(pick() * WILD_GREENS.length)]).offsetHSL((pick() - 0.5) * 0.03, 0, (pick() - 0.5) * 0.06)
        grow(kinds[Math.floor(pick() * kinds.length)], { m: p.m.clone().scale(new Vector3(k, k, k)), c })
      }
      placed.delete(from)
    }
    into('near', ['feathery', 'dome', 'spreading'])
    into('near2', ['feathery', 'dome', 'teak'])
    into('mid', ['feathery', 'teak', 'teak', 'spreading', 'dome'])
    into('canopy', ['feathery', 'dome', 'teak', 'spreading', 'spreading'])
    into('far', ['dome', 'feathery', 'spreading', 'spreading'], 1.15)
    into('tall', ['emergent'])
    into('fern', ['brush'], 1.2)
    /** Calls `at` on a jittered grid, thicker in drifts. */
    const scatter = (G: number, share: number, seed: number, at: (x: number, z: number) => void) => {
      for (let gz = field.z0; gz < z1; gz += G)
        for (let gx = field.x0; gx < x1; gx += G) {
          const x = gx + pick() * G
          const z = gz + pick() * G
          const s = field.roadS(x, z)
          if (pick() < share + fbm(x / 14, z / 14, look.seed + seed) * 0.7 && s > span[0] - 30 && s < span[1] + 50 && !blocked(x, z, 1.5)) at(x, z)
        }
    }
    // (What covers the ground is soft: the car brushes through it.)
    scatter(1.6, 0.8, 77, (x, z) => {
      const d = field.dist(x, z)
      if (d < half + 1.9 || d > 32) return
      const k = (0.7 + pick() * 0.7) * (d < half + 3.5 ? 0.55 : d < half + 6 ? 0.85 : 1.2)
      const c = new Color(WILD_GREENS[Math.floor(pick() * WILD_GREENS.length)]).offsetHSL((pick() - 0.5) * 0.04, 0, (pick() - 0.5) * 0.08)
      grow('brush', { m: new Matrix4().compose(new Vector3(x, field.at(x, z) - 0.05, z), q.setFromAxisAngle(up, pick() * 6.28), new Vector3(k, k * (0.8 + pick() * 0.5), k)), c })
    })
    // (Thickets are as solid as the bushes, and `plant` keeps them clear of the road.)
    scatter(3.2, 0.5, 78, (x, z) => {
      const d = field.dist(x, z)
      if (d > half + 6.5 && d < 52) plant('shrub', x, z, 0.9 + pick() * 1.1)
    })
    into('shrub', ['thicket'])
    cards = new CardPlants(bag)
    const kinds = wildKinds()
    for (const id of Object.keys(kinds) as WildId[]) {
      const list = wild.get(id)
      if (list) cards.add(id, kinds[id], list)
      else kinds[id].geo.dispose()
    }
    for (const [id, list] of wild) counts[id] = list.length
  }
  const root = instancePlants(placed, K, bag, TILE)
  root.userData.counts = counts
  if (cards) root.add(cards.root)
  return { root, cards }
}
