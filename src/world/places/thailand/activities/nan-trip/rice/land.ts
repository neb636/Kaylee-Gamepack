// The lie of the land round the farm, the same in every look: the hill behind it, and where the trees and hedges stand.
// The looks only differ in what they're made of (round toy shapes in farm.ts, real leaves in golden/plants.ts).
import { CHANNEL, inTerrace, RISE, TERRACES } from './layout'

/** Where the hill starts rising, behind the back paddies. */
export const HILL_Z = CHANNEL.z0

/** A steady random number, 0..1, for the i-th thing. */
export const rnd = (i: number, j = 0) => {
  const s = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453
  return s - Math.floor(s)
}

/** The hill's height behind the farm (and the flat ground in front of it). */
export function hillY(x: number, z: number) {
  const d = HILL_Z - z
  if (d <= 0) return RISE
  const s = (a: number, b: number, v: number) => {
    const k = Math.min(1, Math.max(0, (v - a) / (b - a)))
    return k * k * (3 - 2 * k)
  }
  return RISE + 2.4 * s(0, 7, d) + 2.2 * s(6, 18, d) + 0.55 * Math.sin(x * 0.33 + 1) * s(1, 6, d) + 0.25 * Math.sin(x * 0.9 + z * 0.4) * s(2, 8, d)
}

/** A rice hill's flat top, across (radius). */
const CROWN = 1.5
/** The rice steps (TERRACES): how far each step is set in from the one below, and how high the k-th one is. */
export const stepIn = (t: { r: number; steps: number }) => (t.r - CROWN) / t.steps
export const stepY = (k: number) => 0.32 + k * 0.42

/** Where a spot on the n-th rice hill really lies: the hill is built round, then pushed out of round, so its steps follow
 *  the land's lumps like real contour terraces. */
export function contour(n: number, x: number, z: number): [number, number] {
  const t = TERRACES[n]
  const dx = x - t.x
  const dz = z - t.z
  const a = Math.atan2(dz, dx)
  const f = 1 + 0.1 * Math.sin(3 * a + n * 2) + 0.05 * Math.sin(5 * a + 1 + n)
  return [t.x + dx * f, t.z + dz * f * 0.7]
}

/** A tree: where its foot is and how big it is (about 1.75 m tall at 1). `i`: its number, for its color. */
export interface Tree { i: number; x: number; y: number; z: number; s: number }
/** A bush: where its foot is and how big round. */
export interface Bush { i: number; x: number; y: number; z: number; r: number }

/** The trees on the hill, clear of the café's spot and the pipe. */
export function hillTrees(): Tree[] {
  const out: Tree[] = []
  for (let i = 0; i < 34; i++) {
    const x = -14 + rnd(i, 11) * 28
    const z = HILL_Z - 1.6 - rnd(i, 12) * 12
    if ((x < -4.5 && z > -13 && z < -3) || (Math.abs(x) < 1.4 && z > HILL_Z - 4)) continue
    out.push({ i, x, y: hillY(x, z), z, s: 0.8 + rnd(i, 13) * 0.7 })
  }
  return out
}

/** The trees on the n-th rice hill's crown (before `contour`). */
export function crownTrees(n: number): Tree[] {
  const t = TERRACES[n]
  const shift = stepIn(t) * 0.7 * (t.steps - 1)
  return [0, 1, 2, 3].map((i) => {
    const a = (i / 4) * Math.PI * 2 + n
    return { i, x: t.x + t.back[0] * shift + Math.cos(a) * CROWN * 0.45, y: stepY(t.steps - 1), z: t.z + t.back[1] * shift + Math.sin(a) * CROWN * 0.45, s: 0.8 + rnd(i, 60 + n) * 0.5 }
  })
}

/** The bushes along the hill's foot, behind the fence. */
export function backHedge(): Bush[] {
  const out: Bush[] = []
  for (let i = 0; i < 16; i++) {
    const x = -9 + i * 1.2 + (rnd(i, 21) - 0.5) * 0.6
    if (Math.abs(x) < 1.0) continue
    const z = HILL_Z - 0.55 - rnd(i, 22) * 0.6
    out.push({ i, x, y: hillY(x, z), z, r: 0.35 + rnd(i, 23) * 0.25 })
  }
  return out
}

/** The hedge in front, beyond the lane. */
export function frontHedge(): Bush[] {
  const out: Bush[] = []
  for (let i = 0; i < 22; i++) {
    const x = -13 + i * 1.25 + (rnd(i, 31) - 0.5) * 0.5
    if (Math.abs(x) < 0.8 || inTerrace(x, 7.5, 0.5)) continue
    out.push({ i, x, y: 0, z: 7.3 + rnd(i, 33) * 0.4, r: 0.38 + rnd(i, 32) * 0.22 })
  }
  return out
}
