// The wild trees of the Nan hills, after the family's photos of the drive (Doi Phu Kha and Sapan in the rains): feathery trees
// with hanging fronds, layered domes of glossy leaves, slim pale teak with big leaves and sky between, thickets down to the
// ground, tall ones standing out of the canopy. Crowns of painted sprays (engine3d/sprays.ts); far off, photos of
// themselves (engine3d/impostor.ts). Each about its real size in meters, no wider than the tree it stands in for
// (greens.ts), which is what forest.ts fits in beside the road.
import type { MeshToonMaterial } from 'three'
import { limb, plant } from '../../../../engine3d/foliage'
import { fadeOut, type CardKind, type CardLook } from '../../../../engine3d/impostor'
import { rng } from '../../../../engine3d/noise'
import type { V3 } from '../../../../engine3d/plants'
import { sprays, sprayToon, withSprays, type Clump } from '../../../../engine3d/sprays'
import { landHaze } from './greens'

const BARK = '#5E4C3F'
const PALE = '#9C9183'

interface Tree {
  /** The trunk's joints, and how thick it is at its foot and top. */
  trunk: V3[]
  thick: [number, number]
  bark: string
  clumps: Clump[]
  /** Bare twigs, each from one spot to another. */
  twigs?: [V3, V3][]
  seed: number
  sway?: number
}

/** A tree: its trunk, a branch to each clump from the trunk below it, and the clumps. */
function tree(t: Tree) {
  const n = t.trunk.length - 1
  const thick = (i: number) => t.thick[0] + ((t.thick[1] - t.thick[0]) * i) / n
  const wood = t.trunk.slice(1).map((p, i) => limb(t.trunk[i], p, thick(i) * (i ? 1 : 1.3), thick(i + 1), t.bark, 6))
  for (const c of t.clumps) {
    // (From the trunk about a meter and a half under it.)
    const y = Math.max(t.trunk[1][1] * 0.8, c.at[1] - 1.5 - Math.hypot(c.at[0], c.at[2]) * 0.3)
    let i = 0
    while (i < n - 1 && t.trunk[i + 1][1] < y) i++
    const [a, b] = [t.trunk[i], t.trunk[i + 1]]
    const k = Math.min(1, Math.max(0, (y - a[1]) / (b[1] - a[1])))
    const from: V3 = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]
    wood.push(limb(from, [c.at[0] * 0.92, c.at[1] - c.r * 0.15, c.at[2] * 0.92], Math.max(0.05, t.thick[1] * 0.7), 0.03, t.bark, 4))
  }
  for (const [a, b] of t.twigs ?? []) wood.push(limb(a, b, 0.035, 0.012, t.bark, 3))
  return plant([...wood.map(withSprays), sprays(t.clumps, { seed: t.seed, sway: t.sway ?? 0.08 })])
}

/** A ragged, feathery tree: tiers of hanging fronds, leaning, bare twigs out of its top. */
function feathery() {
  const rand = rng(11)
  const clumps: Clump[] = []
  const tiers: [number, number, number, number][] = [[3.5, 2.5, 5, 1.35], [4.9, 2.35, 5, 1.4], [6.2, 1.7, 4, 1.3], [7.4, 0.8, 2, 1.15]]
  tiers.forEach(([y, out, n, r], k) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + k * 0.9 + (rand() - 0.5) * 0.5
      const o = out * (0.7 + rand() * 0.45)
      clumps.push({ at: [Math.cos(a) * o + 0.1 * k, y + (rand() - 0.5) * 0.9, Math.sin(a) * o], r: r * (0.85 + rand() * 0.3), flat: 0.72, kind: 'feather', n: 22, size: 1, droop: 0.5, light: 0.8 + rand() * 0.34 })
    }
  })
  return tree({
    trunk: [[0, -0.4, 0], [0.1, 1.6, 0.05], [0.25, 3.6, 0], [0.2, 5.6, 0.1], [0.35, 7.2, 0]], thick: [0.27, 0.08], bark: BARK, clumps, seed: 12, sway: 0.1,
    twigs: [[[0.3, 7, 0], [1.3, 8.9, 0.3]], [[1, 8.3, 0.2], [1.6, 8.7, 0.1]], [[0.3, 7, 0], [-0.5, 8.8, -0.4]]],
  })
}

/** A dense dome in layers, like stacked plates of glossy leaves with deep shade between. */
function dome() {
  const rand = rng(21)
  const clumps: Clump[] = []
  const tiers: [number, number, number, number][] = [[3.1, 2.75, 7, 1.25], [4.5, 2.5, 6, 1.3], [5.8, 1.8, 5, 1.25], [6.9, 0.75, 3, 1.15]]
  tiers.forEach(([y, out, n, r], k) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + k * 0.55 + (rand() - 0.5) * 0.35
      const o = out * (0.86 + rand() * 0.24)
      clumps.push({ at: [Math.cos(a) * o, y + (rand() - 0.5) * 0.6, Math.sin(a) * o], r: r * (0.88 + rand() * 0.26), flat: 0.55, kind: 'glossy', n: 16, size: 0.98, droop: 0.2, light: 0.86 + rand() * 0.3 })
    }
  })
  return tree({ trunk: [[0, -0.4, 0], [-0.1, 1.4, 0], [0.15, 2.8, 0.1], [0, 5.4, 0]], thick: [0.3, 0.1], bark: BARK, clumps, seed: 22, sway: 0.05 })
}

/** Teak and its like: a slim pale trunk, loose clumps of big leaves up it, the sky showing through. */
function teak() {
  const rand = rng(31)
  const clumps: Clump[] = []
  for (let i = 0; i < 15; i++) {
    const t = i / 14
    const a = i * 2.4 + rand() * 0.6
    const o = (2.3 - t * 1.75) * (0.65 + rand() * 0.5)
    clumps.push({ at: [Math.cos(a) * o, 3.7 + t * 4.5 + (rand() - 0.5) * 0.5, Math.sin(a) * o], r: 1.2 - t * 0.25 + rand() * 0.2, flat: 0.75, kind: 'round', n: 10, size: 1.05, droop: 0.32, light: 0.88 + rand() * 0.34, core: i % 2 === 0 })
  }
  return tree({ trunk: [[0, -0.4, 0], [0.06, 2.4, 0], [-0.05, 5, 0.08], [0.05, 8, 0]], thick: [0.2, 0.07], bark: PALE, clumps, seed: 32, sway: 0.09 })
}

/** A wide, uneven tree of small leaves: most of the canopy. */
function spreading() {
  const rand = rng(41)
  const clumps: Clump[] = []
  const heads: [number, number, number, number][] = [[0.3, 6.6, 0.2, 1.75], [2.1, 5.5, 0.7, 1.6], [-1.9, 5.9, -0.6, 1.6], [0.1, 4.7, 2.1, 1.5], [-0.3, 4.9, -2.1, 1.45], [1.6, 4.0, -1.6, 1.3], [-2.2, 4.0, 1.3, 1.35]]
  for (const [x, y, z, r] of heads) {
    clumps.push({ at: [x, y, z], r, flat: 0.8, kind: 'small', n: 24, size: 0.85, droop: 0.22, light: 0.9 + rand() * 0.24 })
    for (let i = 0; i < 2; i++) {
      const a = rand() * 6.28
      clumps.push({ at: [x + Math.cos(a) * r * 0.8, y + (rand() - 0.35) * r * 0.9, z + Math.sin(a) * r * 0.8], r: r * 0.55, flat: 0.8, kind: 'small', n: 8, size: 1.3, droop: 0.28, light: 0.86 + rand() * 0.34, core: false })
    }
  }
  return tree({ trunk: [[0, -0.4, 0], [0.1, 1.8, 0], [0.2, 3.4, 0.1], [0.3, 5.4, 0.1]], thick: [0.32, 0.12], bark: BARK, clumps, seed: 42, sway: 0.07 })
}

/** A tall one standing out of the canopy: a long bare trunk, an open flat-topped crown. */
function emergent() {
  const rand = rng(51)
  const clumps: Clump[] = []
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4 + rand() * 0.4
    const o = 3.3 * Math.sqrt(i / 14) * (0.85 + rand() * 0.25)
    clumps.push({ at: [Math.cos(a) * o, 12.9 - o * 0.45 + (rand() - 0.5) * 1.1, Math.sin(a) * o], r: 1.25 + rand() * 0.35, flat: 0.55, kind: i % 3 ? 'small' : 'feather', n: 12, size: 1.2, droop: 0.25, light: 0.9 + rand() * 0.3, core: i % 2 === 0 })
  }
  for (const [x, y, z] of [[1.4, 9.4, 0.5], [-1.2, 8.3, -0.6]] as V3[]) clumps.push({ at: [x, y, z], r: 0.95, flat: 0.6, kind: 'small', n: 9, size: 1.2, core: false })
  return tree({ trunk: [[0, -0.4, 0], [0.2, 4, 0.1], [-0.1, 8, 0], [0.1, 11.6, 0.1]], thick: [0.4, 0.16], bark: PALE, clumps, seed: 52, sway: 0.1 })
}

/** A thicket: a heap of leaves down to the ground, big heart-shaped ones climbing over small ones. */
function thicket() {
  const clumps: Clump[] = [
    { at: [0, 0.75, 0], r: 0.85, flat: 0.95, kind: 'small', n: 14, size: 1, droop: 0.3 },
    { at: [0.72, 0.5, 0.3], r: 0.62, kind: 'round', n: 11, size: 1.1, droop: 0.5, light: 1.12 },
    { at: [-0.66, 0.5, -0.3], r: 0.64, kind: 'small', n: 11, size: 1.1, droop: 0.4, light: 0.92 },
    { at: [-0.1, 0.55, 0.62], r: 0.5, kind: 'round', n: 9, size: 1.15, droop: 0.5, light: 1.05 },
    { at: [0.2, 1.3, -0.2], r: 0.48, kind: 'round', n: 9, size: 1.1, droop: 0.4, light: 1.15 },
    { at: [0.1, 0.45, -0.65], r: 0.5, kind: 'small', n: 9, size: 1.15, droop: 0.4 },
  ]
  return plant([sprays(clumps, { seed: 62, sway: 0.03 })])
}

/** What covers the ground under the trees and up to the verge: ferns and soft leafy weeds, knee high. */
function brush() {
  const clumps: Clump[] = [
    { at: [0, 0.16, 0], r: 0.5, flat: 0.7, kind: 'feather', n: 9, size: 1.25, droop: 0.35, core: false },
    { at: [0.5, 0.12, 0.25], r: 0.36, flat: 0.7, kind: 'small', n: 7, size: 1.3, droop: 0.3, light: 1.1, core: false },
    { at: [-0.4, 0.12, -0.35], r: 0.38, flat: 0.7, kind: 'feather', n: 7, size: 1.3, droop: 0.3, light: 0.95, core: false },
    { at: [-0.3, 0.1, 0.5], r: 0.32, flat: 0.7, kind: 'round', n: 6, size: 1.2, droop: 0.3, light: 1.05, core: false },
  ]
  return plant([sprays(clumps, { seed: 72, sway: 0.03 })])
}

/** Rainy-season greens, as light as the sunlit tops: the ramp and the crown's own shade take them down from there. */
export const WILD_GREENS = ['#5C9A46', '#4B8742', '#6C9F45', '#3F7B45', '#7AA64A', '#528F4C', '#88AC50', '#467F3C', '#639A44']

export type WildId = 'feathery' | 'dome' | 'teak' | 'spreading' | 'emergent' | 'thicket' | 'brush'
const whole = new Map<string, MeshToonMaterial>()
const once = (key: string, more: MeshToonMaterial['onBeforeCompile']) => {
  const had = whole.get(key)
  if (had) return had
  const m = sprayToon(key, more)
  whole.set(key, m)
  return m
}
export function wildKinds(): Record<WildId, CardKind> {
  const kind = (geo: CardKind['geo'], o: { px: number; from: number; to: number; bark?: string; shade?: boolean }): CardKind => {
    const look: CardLook = { px: o.px, from: o.from, to: o.to, bark: o.bark ?? BARK, haze: landHaze }
    return {
      geo, look, shade: o.shade,
      mat: () => once('nan', landHaze),
      fading: () => once(`nan|${o.from}-${o.to}`, (sh, renderer) => {
        landHaze(sh, renderer)
        fadeOut(sh, look)
      }),
    }
  }
  const t = { px: 288, from: 44, to: 60 }
  return {
    feathery: kind(feathery(), { ...t }),
    dome: kind(dome(), { ...t }),
    teak: kind(teak(), { ...t, bark: PALE }),
    spreading: kind(spreading(), { ...t }),
    emergent: kind(emergent(), { ...t, bark: PALE, shade: false }),
    thicket: kind(thicket(), { px: 128, from: 32, to: 44, shade: false }),
    brush: kind(brush(), { px: 64, from: 24, to: 34, shade: false }),
  }
}
