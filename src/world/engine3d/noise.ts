// Seeded randomness for building worlds (moved here from Thailand's road kit, trip/road/build.ts, so any country can
// grow hills and scatter plants the same way): a seeded random number, a hash of a grid cell, and smooth value noise.

/** A seeded random 0..1 (mulberry32). */
export function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** A grid cell's own random 0..1 (the same every time for the same cell and seed). */
export function hash(ix: number, iz: number, seed: number) {
  let h = Math.imul(ix, 374761393) + Math.imul(iz, 668265263) + Math.imul(seed, 2246822519)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

/** Smooth value noise, -1..1, a few octaves. */
export function fbm(x: number, z: number, seed: number) {
  let sum = 0
  let amp = 1
  let norm = 0
  for (let o = 0; o < 3; o++) {
    const ix = Math.floor(x)
    const iz = Math.floor(z)
    const fx = x - ix
    const fz = z - iz
    const ux = fx * fx * (3 - 2 * fx)
    const uz = fz * fz * (3 - 2 * fz)
    const a = hash(ix, iz, seed + o)
    const b = hash(ix + 1, iz, seed + o)
    const c = hash(ix, iz + 1, seed + o)
    const d = hash(ix + 1, iz + 1, seed + o)
    sum += amp * (a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz)
    norm += amp
    amp *= 0.5
    x *= 2.03
    z *= 2.03
  }
  return (sum / norm) * 2 - 1
}
