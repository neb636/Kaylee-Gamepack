// The old olive tree's picture (assets/olive-tree.webp, the one picture in this level that is not drawn by hand: the
// user preferred it, 2026-12-02) and its three boughs, measured on it. The boughs are the rake's combing paths.
export type Pt = [number, number]

/** The tree picture's size. Its foot stands on the bottom edge. */
export const TREE_W = 1000
export const TREE_H = 843
/** Each bough from the trunk outward, in the picture's pixels. */
export const BRANCHES: Pt[][] = [
  [[430, 510], [340, 466], [262, 440], [190, 413], [132, 372], [84, 322]],
  [[592, 350], [566, 262], [516, 200], [452, 156], [382, 122]],
  [[598, 476], [680, 449], [760, 431], [830, 398], [880, 356], [918, 300]],
]

/** A small seeded random, so the drawn scenery (scenes.tsx) is the same every time. */
export function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
