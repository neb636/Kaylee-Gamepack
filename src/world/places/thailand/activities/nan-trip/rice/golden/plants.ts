// Everything that grows round the farm in the golden look (engine3d/foliage.ts): the trees on the hill, the hedges, the
// grass on every bank and lip, the daisies, the banana plant, the bamboo and the nursery's seedlings. Real leaves, each
// kind one shape drawn many times. (The other looks' plants are round toy shapes, in farm.ts.)
import { Group, SphereGeometry, CylinderGeometry, type BufferGeometry } from 'three'
import type { Bag } from '../../../../../../engine3d/dispose'
import { blade, crown, daisy, limb, plant, planted, tuft, woody, type Lobe, type Spot } from '../../../../../../engine3d/foliage'
import { rng } from '../../../../../../engine3d/noise'
import { BOARDWALK, CHANNEL_HALF, FARM, inTerrace, NURSERY, PADDIES, RISE, RISER_Z, TERRACES, WALLOW, type V3 } from '../layout'

const LEAVES = ['#8FBE50', '#80B44C', '#9FC957', '#B0CF5E', '#78AE54']
const GRASSES = ['#A3C95A', '#97BF54', '#B6D268', '#8EB855']
const BARK = '#8A5A3C'
const PETALS = ['#FFFFFF', '#FF9CC2', '#FFE07A', '#FFFFFF', '#E9BDFF']

/** Three trees, about 2 m tall: a forked trunk under a heap of leafy lobes. */
function trees() {
  const make = (seed: number, lobes: Lobe[], forks: V3[], lean: number) =>
    plant([
      limb([0, -0.1, 0], [lean * 0.5, 0.55, 0], 0.13, 0.085, BARK),
      ...forks.map((f) => limb([lean * 0.5, 0.5, 0], f, 0.07, 0.035, BARK, 5)),
      crown(lobes, { leaf: 0.17, seed, cover: 0.95, sway: 0.018 }),
    ])
  return [
    make(1, [{ at: [0.05, 1.42, 0], r: 0.56 }, { at: [0.48, 1.12, 0.14], r: 0.4 }, { at: [-0.44, 1.14, 0.1], r: 0.42 }, { at: [0.02, 1.08, 0.36], r: 0.38 }], [[0.4, 1.0, 0.1], [-0.35, 1.0, 0.05], [0.05, 1.2, 0]], 0.06),
    make(2, [{ at: [-0.08, 1.6, 0], r: 0.46 }, { at: [0.3, 1.28, 0.1], r: 0.42 }, { at: [-0.38, 1.18, 0.16], r: 0.38 }, { at: [0.08, 1.02, 0.28], r: 0.34 }], [[0.25, 1.1, 0.08], [-0.3, 1.05, 0.1]], -0.1),
    make(3, [{ at: [0, 1.3, 0], r: 0.5, s: [1.25, 0.9, 1.1] }, { at: [0.6, 1.06, 0.05], r: 0.34 }, { at: [-0.58, 1.1, -0.05], r: 0.36 }], [[0.45, 0.95, 0.05], [-0.42, 0.95, 0], [0, 1.1, 0]], 0.02),
  ]
}

/** Two bushes, about 1 m across, with round leaves: they stand near the camera. */
function bushes() {
  return [
    crown([{ at: [0, 0.3, 0], r: 0.4, s: [1.15, 0.95, 1] }, { at: [0.38, 0.2, 0.08], r: 0.29 }, { at: [-0.36, 0.22, 0.1], r: 0.31 }], { leaf: 0.15, seed: 21, fine: true, cover: 1.25, sway: 0.012 }),
    crown([{ at: [0.08, 0.34, 0], r: 0.38 }, { at: [-0.3, 0.2, 0.05], r: 0.31, s: [1.15, 1, 1] }, { at: [0.36, 0.16, 0.14], r: 0.25 }], { leaf: 0.15, seed: 22, fine: true, cover: 1.25, sway: 0.012 }),
  ]
}

const pick = <T,>(list: T[], k: number) => list[Math.floor(k * list.length) % list.length]

/** Draws each shape at its share of the spots. */
function mix(geos: BufferGeometry[], spots: Spot[], bag: Bag, root: Group, shade = true) {
  geos.forEach((g, k) => root.add(planted(g, spots.filter((_, i) => i % geos.length === k), bag, { shade })))
}

/**
 * The land's plants. `hillY`: the ground's height behind the farm (farm.ts). `clear` says where the camera must see
 * through (the pipe, the café).
 */
export function farmPlants(bag: Bag, hillY: (x: number, z: number) => number, HILL_Z: number): Group {
  const root = new Group()
  const rand = rng(77)

  // ---- Trees: framing the farm left and right, low and open in the middle so the valley and the sky show ----
  const wood: Spot[] = []
  const tree = (x: number, z: number, s: number, y = hillY(x, z)) => wood.push({ at: [x, y, z], s, turn: rand() * 6.3, c: pick(LEAVES, rand()) })
  for (const [x, z, s] of [
    // Behind the hut. (None further left: the camera behind the café's deck looks through there.)
    [-4.6, -8.6, 1.2], [-4.4, -11.4, 1.5], [-6.0, -10.6, 1.6],
    // The open middle: small ones, further off.
    [-2.7, -9.6, 0.95], [0.9, -10.6, 0.85], [2.6, -8.9, 1.05],
    // The right side, behind the bamboo and the wallow.
    [4.6, -8.4, 1.2], [6.9, -6.4, 1.45], [8.6, -5.2, 1.6], [8.0, -8.8, 1.75], [10.6, -6.6, 1.8], [12.6, -4.8, 1.6], [12.2, -9.0, 1.9],
    // Beside the farm.
    [-8.6, 0.4, 1.3], [8.9, -1.6, 1.3], [9.2, 2.2, 1.2],
    // In front on the right, out of sight from the farm's own camera: its leafy shade falls across the lane.
    [8.3, 7.9, 2.1],
  ] as const) if (!inTerrace(x, z, 0.4)) tree(x, z, s, z > HILL_Z ? (z < RISER_Z ? RISE : 0) : undefined)
  mix(trees(), wood.splice(0), bag, root)
  // The wood beyond the brow: only its crowns show.
  for (let i = 0; i < 26; i++) {
    const x = -17 + i * 1.36 + (rand() - 0.5) * 0.9
    const z = -13 - rand() * 4.5
    if (x < -8 || (Math.abs(x - 0.5) < 2.6 && rand() < 0.6)) continue
    tree(x, z, 1.1 + rand() * 0.7)
  }
  // A few on each rice hill's crown.
  for (const [n, t] of TERRACES.entries())
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + n
      const shift = ((t.r - 1.5) / t.steps) * 0.7 * (t.steps - 1)
      tree(t.x + t.back[0] * shift + Math.cos(a) * 0.9, t.z + t.back[1] * shift * 0.7 + Math.sin(a) * 0.6, 1.1 + rand() * 0.6, 0.2 + (t.steps - 1) * 0.42)
    }
  mix(trees(), wood, bag, root, false)

  // ---- Hedges: along the fence at the hill's foot, and in front of the lane ----
  const hedge: Spot[] = []
  const bloom: Spot[] = []
  const bush = (x: number, y: number, z: number, s: number, flowers: number) => {
    hedge.push({ at: [x, y - 0.06 * s, z], s: [s * 1.1, s, s], turn: rand() * 6.3, c: pick(LEAVES, rand()) })
    const c = pick(PETALS, rand())
    for (let k = 0; k < flowers; k++) bloom.push({ at: [x + (rand() - 0.5) * s * 0.8, y + s * (0.26 + rand() * 0.24), z + s * (0.22 + rand() * 0.1)], s: 0.2 + rand() * 0.06, turn: (rand() - 0.5) * 0.8, lean: [(rand() - 0.5) * 0.5, 0.2], c })
  }
  for (let i = 0; i < 20; i++) {
    const x = -9.6 + i * 1.03 + (rand() - 0.5) * 0.5
    if (Math.abs(x + 0.1) < 0.75) continue
    const z = HILL_Z - 0.35 - rand() * 0.5
    bush(x, hillY(x, z), z, 0.72 + rand() * 0.5, i % 3 === 0 ? 4 : 0)
  }
  for (let i = 0; i < 24; i++) {
    const x = -13 + i * 1.12 + (rand() - 0.5) * 0.5
    if (Math.abs(x) < 0.75 || inTerrace(x, 7.5, 0.5)) continue
    bush(x, 0, 7.15 + rand() * 0.5, 0.95 + rand() * 0.45, i % 2 ? 5 : 2)
  }
  mix(bushes(), hedge, bag, root)

  // ---- Grass: hanging over every bank's edge, along the paths and the posts, and in drifts on the open ground ----
  const grass: Spot[] = []
  const sprout = (x: number, z: number, y: number, s: number, lean?: [number, number]) => grass.push({ at: [x, y - 0.01, z], s: [s * 1.15, s, s * 1.15], turn: rand() * 6.3, lean, c: pick(GRASSES, rand()) })
  for (const p of PADDIES) {
    const row = (n: number, f: (k: number) => [number, number], lean: [number, number]) => {
      for (let i = 0; i < n; i++) {
        const [x, z] = f((i + rand()) / n)
        // (Not over its gate.)
        if (Math.abs(x - p.gate[0]) < 0.42 && Math.abs(z - p.gate[2]) < 0.42) continue
        if (rand() < 0.22) continue
        sprout(x, z, p.top, 0.075 + rand() * 0.07, [lean[0] * rand(), lean[1] * rand()])
      }
    }
    const out = 0.09
    row(46, (k) => [p.x0 + (p.x1 - p.x0) * k, p.z0 - out], [0, 0.5])
    row(40, (k) => [p.x0 + (p.x1 - p.x0) * k, p.z1 + out], [0, -0.2])
    row(30, (k) => [p.x0 - out, p.z0 + (p.z1 - p.z0) * k], [-0.4, 0])
    row(30, (k) => [p.x1 + out, p.z0 + (p.z1 - p.z0) * k], [0.4, 0])
  }
  // The step's lip, the channel's banks, the boardwalk's edges, the lane.
  for (let i = 0; i < 130; i++) {
    const x = -8.5 + (i / 130) * 17 + rand() * 0.1
    if (Math.abs(x) < 0.45 || Math.abs(Math.abs(x) - 3.1) < 0.5) continue
    sprout(x, RISER_Z - 0.06 - rand() * 0.07, RISE, 0.08 + rand() * 0.08, [0, 0.5 * rand()])
    if (i % 2) sprout(x, RISER_Z + 0.07 + rand() * 0.05, 0, 0.07 + rand() * 0.09)
  }
  for (let i = 0; i < 110; i++) {
    const z = HILL_Z + 0.4 + rand() * (11.5 - HILL_Z)
    if (z > BOARDWALK.z0 - 0.08 && z < BOARDWALK.z1 + 0.08) continue
    if (Math.abs(z) < 0.5) continue
    const side = i % 2 ? 1 : -1
    if (PADDIES.some((p) => Math.abs(z - p.gate[2]) < 0.4)) continue
    sprout(side * (CHANNEL_HALF + 0.06 + rand() * 0.06), z, z < RISER_Z ? RISE : 0, 0.07 + rand() * 0.08, [-side * -0.35 * rand(), 0])
  }
  for (let i = 0; i < 170; i++) {
    const x = -9 + rand() * 18
    if (Math.abs(x) < 0.4) continue
    const z = pick([BOARDWALK.z1 + 0.07, 5.62, 6.58, BOARDWALK.z0 - 0.05], rand()) + (rand() - 0.5) * 0.08
    sprout(x, z, 0, 0.07 + rand() * 0.09)
  }
  // Drifts on the open ground: a few thick spots, thin between.
  const open = (x: number, z: number, pad: number) =>
    !(Math.abs(x) < FARM.x + pad && z > FARM.back - pad && z < BOARDWALK.z1 + pad) && Math.abs(x) > 0.5 && !inTerrace(x, z, 0.2) && Math.hypot(x - WALLOW.x, (z - WALLOW.z) * 1.2) > WALLOW.r * 1.35 && !(z > 5.55 && z < 6.65) && !(Math.abs(z) < 0.45)
  const top = (x: number, z: number) => (z < HILL_Z ? hillY(x, z) : z < RISER_Z ? RISE : 0)
  for (let i = 0; i < 46; i++) {
    const cx = -11 + rand() * 22
    const cz = -8.5 + rand() * 17.5
    for (let k = 0; k < 13; k++) {
      const a = rand() * 6.3
      const r = Math.sqrt(rand()) * 0.75
      const x = cx + Math.cos(a) * r
      const z = cz + Math.sin(a) * r
      if (open(x, z, 0.1)) sprout(x, z, top(x, z), 0.08 + rand() * 0.09)
    }
  }
  mix([tuft(5), tuft(6, 8), tuft(8, 10)], grass, bag, root, false)

  // ---- Daisies, in little families ----
  for (let i = 0; i < 34; i++) {
    const cx = -9 + rand() * 18
    const cz = -7 + rand() * 14.6
    const c = pick(PETALS, rand())
    for (let k = 0; k < 4; k++) {
      const x = cx + (rand() - 0.5) * 0.5
      const z = cz + (rand() - 0.5) * 0.4
      if (open(x, z, 0.12)) bloom.push({ at: [x, top(x, z), z], s: 0.17 + rand() * 0.08, turn: (rand() - 0.5) * 1.2, c })
    }
  }
  // (And along the banks nobody wades over: the outer ones.)
  for (const [x, z] of [[-4.5, 1.75], [-4.48, 2.6], [4.5, 1.2], [4.52, 2.8], [-4.5, -1.5], [4.5, -2.9], [-1.4, 3.32], [2.6, 3.3], [3.4, -0.72], [-1.2, -0.72]]) for (let k = 0; k < 3; k++) bloom.push({ at: [x + (rand() - 0.5) * 0.22, z < RISER_Z ? RISE : 0, z + (rand() - 0.5) * 0.12], s: 0.15 + rand() * 0.06, turn: (rand() - 0.5) * 1.2, c: pick(PETALS, rand()) })
  mix([daisy(6), daisy(7)], bloom, bag, root, false)
  return root
}

/** The banana plant: a fat pale stem of wrapped leaves, big arching paddles with torn edges, its purple flower. */
export function bananaPlant(bag: Bag): Group {
  const parts: BufferGeometry[] = [limb([0, 0, 0], [0.03, 0.7, 0], 0.15, 0.11, '#B9C46C', 10), limb([0.03, 0.68, 0], [0.02, 1.36, 0], 0.11, 0.07, '#A8C65C', 10), limb([0.2, 0, 0.1], [0.27, 0.62, 0.14], 0.08, 0.045, '#AFC765', 8)]
  const LEAF = ['#7FBF3C', '#6CAF3A', '#93CB47', '#79B640']
  for (let k = 0; k < 8; k++) {
    const g = blade({ len: 1.2 + (k % 3) * 0.18, wide: 0.36, lift: [1.45, 0.95, 0.6, 1.15, 0.35][k % 5], droop: [0.9, 1.7, 1.6, 1.8, 1.3][k % 5], seed: 50 + k, color: LEAF[k % 4], rib: '#DCE88E', torn: 0.34, seg: 11, sway: 0.06 })
    g.rotateY((k / 8) * Math.PI * 2 + 0.3).translate(0.02, 1.28 + (k % 2) * 0.05, 0)
    parts.push(g)
  }
  for (let k = 0; k < 2; k++) {
    const g = blade({ len: 0.62, wide: 0.24, lift: 1.2, droop: 1.3, seed: 70 + k, color: '#A9D655', rib: '#E3EC9C', seg: 7 })
    g.rotateY(1 + k * 2.6).translate(0.27, 0.6, 0.14)
    parts.push(g)
  }
  parts.push(limb([0.05, 1.3, 0.05], [0.26, 1.14, 0.27], 0.03, 0.025, '#9DB85A', 6))
  parts.push(woody(new SphereGeometry(0.1, 12, 9), '#A2486F', { at: [0.27, 0.95, 0.28], scale: [1, 1.7, 1] }))
  for (let k = 0; k < 7; k++) parts.push(woody(new SphereGeometry(0.045, 8, 6), '#CFDF6B', { at: [0.25 + Math.cos(k * 1.5) * 0.065, 1.17 - Math.floor(k / 4) * 0.07, 0.26 + Math.sin(k * 1.5) * 0.065], scale: [0.7, 1.7, 0.7] }))
  return planted(plant(parts), [{ at: [0, 0, 0], s: 1, c: '#FFFFFF' }], bag)
}

/** The bamboo's leaves, for the canes farm.ts stands up: sprays of narrow blades near each cane's top. `tops`: where
 *  each cane ends and how tall it is. */
export function bambooLeaves(bag: Bag, tops: { at: V3; h: number }[]): Group {
  const rand = rng(31)
  // One spray: seven narrow leaves from a twig.
  const spray = plant([
    limb([0, 0, 0], [0, 0.05, 0.22], 0.012, 0.006, '#A9BE5C', 4),
    ...Array.from({ length: 8 }, (_, k) => {
      const g = blade({ len: 0.3 + (k % 3) * 0.06, wide: 0.07, lift: 0.5 - (k % 4) * 0.22, droop: 1.1, seed: 90 + k, seg: 3, thin: true, sway: 0.05 })
      return g.rotateY((k - 3.5) * 0.42).translate(0, 0.04, 0.05 + (k % 4) * 0.05)
    }),
  ])
  const spots: Spot[] = []
  for (const t of tops)
    for (let n = 0; n < 13; n++) {
      const k = n / 13
      spots.push({ at: [t.at[0] * (1 - k * 0.5) + (rand() - 0.5) * 0.1, t.at[1] - k * t.h * 0.62, t.at[2] * (1 - k * 0.5) + (rand() - 0.5) * 0.1], s: 0.9 + rand() * 0.6, turn: rand() * 6.3, lean: [(rand() - 0.5) * 0.4, (rand() - 0.5) * 0.4], c: pick(['#9FCB4B', '#8DBE45', '#B2D657'], rand()) })
    }
  return planted(spray, spots, bag)
}

/** The nursery's seedlings: rows of bright young rice. */
export function seedlings(bag: Bag): Group {
  const rand = rng(13)
  const spots: Spot[] = []
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 12; j++) spots.push({ at: [-NURSERY.w / 2 + 0.14 + i * 0.144 + (rand() - 0.5) * 0.03, 0.14, -NURSERY.d / 2 + 0.14 + j * 0.13 + (rand() - 0.5) * 0.03], s: [0.2, 0.24 + rand() * 0.08, 0.2], turn: rand() * 6.3, c: pick(['#A9E04E', '#98D848', '#BCE85C'], rand()) })
  return planted(tuft(17, 7), spots, bag)
}

/** A rice plant's leaves, 1 m tall (hills.ts scales, leans and colors it): long blades rising and arching out. */
export function riceBlades(): BufferGeometry {
  return plant(
    Array.from({ length: 15 }, (_, k) => {
      const g = blade({ len: 0.95 + ((k * 37) % 10) * 0.022, wide: 0.05, lift: k < 3 ? 1.53 : 1.47 - (k % 4) * 0.07, droop: k < 3 ? 0.4 : 0.8 + (k % 3) * 0.4, seed: 200 + k, seg: 4, thin: true, sway: 0.02 })
      return g.rotateY((k / 15) * Math.PI * 2 + (k % 2) * 0.3).translate(Math.sin(k * 2.4) * 0.03, 0, Math.cos(k * 2.4) * 0.03)
    }),
  )
}

/** The grain heads on a 1 m plant: four heavy plumes bending over, small plump grains in pairs all along them. */
export function riceHeads(): BufferGeometry {
  const parts: BufferGeometry[] = []
  for (let k = 0; k < 4; k++) {
    const turn = (k / 4) * Math.PI * 2 + 0.5
    const dx = Math.sin(turn)
    const dz = Math.cos(turn)
    for (let j = 0; j < 7; j++) {
      const a = 0.2 + j * 0.36
      const out = 0.03 + (1 - Math.cos(a)) * 0.13
      const y = 0.88 + Math.sin(a) * 0.14
      const s = (j % 2 ? 1 : -1) * 0.016
      parts.push(woody(new SphereGeometry(0.034 - j * 0.0015, 5, 3), j % 2 ? '#FFFFFF' : '#F1E6D2', { at: [dx * out + dz * s, y, dz * out - dx * s], scale: [0.85, 1.5, 0.85], tint: 1, sway: 0.02 }))
    }
  }
  return plant(parts)
}

/** What's left after the sickle: short cut stalks, 1 m tall (scaled to a few centimeters). */
export function riceStubble(): BufferGeometry {
  return plant(Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2
    return woody(new CylinderGeometry(0.018, 0.022, 1, 5), '#FFFFFF', { at: [Math.sin(a) * 0.06, 0.5, Math.cos(a) * 0.06], tint: 1 })
  }))
}
