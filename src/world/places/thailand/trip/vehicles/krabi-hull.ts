// The Krabi longtail's hull: long and narrow, painted blue below the water with a white line over it, brown planks, a
// bright rail, and at the bow a tall flat board that sweeps up and leans out over the sea. The family's boat
// (longtail.ts) and the ones resting at the beach (`restingLongtail`) share it. Bow at +z, the waterline at y = 0.
import type { BufferGeometry } from 'three'
import { loft, P, type LoftRing } from '../../../../engine3d/geo'
import { PAL } from '../../../../engine3d/toon'

export interface HullPaint {
  /** Under the water, the line above it, the planks, the rail along the top, the inside and the floor. */
  bottom: string
  line: string
  side: string
  rail: string
  inside: string
  floor: string
}

/** The hull and its prow, `len` m from the stern to where the prow's board starts to rise (6.4 = the family's). */
export function krabiHull(c: HullPaint, len = 6.4): BufferGeometry[] {
  const s = len / 6.4
  // One section: the keel, up the right side over the rail, down inside to the floor, and back.
  const ring = (z: number, w: number, keel: number, top: number, floor: number): LoftRing => {
    const y = (k: number) => keel + (top - keel) * k
    const t = Math.min(0.08, w * 0.35)
    const right: [number, number][] = [
      [w * 0.74, y(0.18)],
      [w * 0.9, y(0.38)],
      [w * 0.93, y(0.47)],
      [w, y(0.86)],
      [w + 0.03, y(0.88)],
      [w + 0.03, top],
      [w - t, top],
      [w - t * 1.2, floor],
    ]
    const pts: [number, number][] = [[0, keel], ...right, ...[...right].reverse().map(([x, yy]) => [-x, yy] as [number, number])]
    return { z: z * s, pts: pts.map(([x, yy]) => [x * s, yy * s]) }
  }
  const half = [c.bottom, c.bottom, c.line, c.side, c.rail, c.rail, c.rail, c.inside]
  const hull = loft(
    [
      ring(-3.2, 0.5, 0.02, 0.78, 0.48),
      ring(-2.5, 0.6, -0.12, 0.7, 0.47),
      ring(-1, 0.65, -0.18, 0.66, 0.47),
      ring(0.8, 0.65, -0.18, 0.68, 0.47),
      ring(2, 0.55, -0.1, 0.8, 0.47),
      ring(2.6, 0.4, 0.02, 0.97, 0.49),
      ring(2.62, 0.39, 0.03, 0.98, 0.92),
      ring(3.05, 0.23, 0.24, 1.18, 1.12),
      ring(3.45, 0.075, 0.56, 1.45, 1.4),
    ],
    [...half, c.floor, ...[...half].reverse()],
  )
  // The prow's board, side on: [forward, up]. It rises from the stem, a little wider toward its flat top.
  const board = (pts: [number, number][], thick: number, color: string) => P.prism(pts.map(([z, y]) => [z * s, y * s]), thick * s, color, { rot: [0, -Math.PI / 2, 0] })
  return [
    hull,
    board([[3.2, 0.42], [3.5, 0.62], [3.84, 1.4], [4.18, 2.5], [3.76, 2.62], [3.5, 1.8], [3.25, 1.25]], 0.15, c.side),
    // A line down its front edge and its top, in the rail's color.
    board([[3.47, 0.6], [3.52, 0.6], [3.87, 1.4], [4.2, 2.49], [4.14, 2.51], [3.8, 1.41]], 0.07, c.rail),
    board([[4.22, 2.48], [4.24, 2.55], [3.76, 2.69], [3.74, 2.61]], 0.19, c.rail),
  ]
}

/** A longtail resting at the beach, nobody in it: the hull, a canopy on posts, the engine with its pole lifted out of
 *  the water, the ribbons on its prow and two little flags at the stern. */
export function restingLongtail(c: HullPaint, canopy: string, len = 7.6): BufferGeometry[] {
  const s = len / 6.4
  const at = (x: number, y: number, z: number): [number, number, number] => [x * s, y * s, z * s]
  const parts = krabiHull(c, len)
  for (const z of [-1.6, -0.5, 0.6, 1.6]) parts.push(P.box(1.12 * s, 0.07, 0.3, c.floor, { at: at(0, 0.62, z) }))
  // The canopy: a shallow curve of three boards, on six posts.
  for (const [x, y, tilt] of [[0, 1.98, 0], [-0.5, 1.92, 0.24], [0.5, 1.92, -0.24]] as const) parts.push(P.rbox((x ? 0.42 : 0.66) * s, 0.06, 3.7 * s, 0.03, canopy, { at: at(x, y, -0.5), rot: [0, 0, tilt] }))
  for (const x of [-0.56, 0.56]) for (const z of [-2.1, -0.5, 1.1]) parts.push(P.cyl(0.03, 0.03, 1.25 * s, '#E9E3D8', { at: at(x, 1.28, z) }, 5))
  parts.push(
    P.cyl(0.07, 0.09, 0.4 * s, '#5E5468', { at: at(0, 0.8, -2.85) }, 8),
    P.rbox(0.42 * s, 0.36 * s, 0.6 * s, 0.07, '#7E86A6', { at: at(0, 1.08, -2.9) }),
    P.cyl(0.045, 0.045, 3 * s, '#5E5468', { at: at(0, 1.12, -4.6), rot: [Math.PI / 2 + 0.04, 0, 0] }, 6),
  )
  // Ribbons knotted round the prow's neck, their ends hanging.
  for (const [i, color] of [PAL.hotpink, PAL.butter, '#5FA7E8'].entries()) {
    // (Each knot is a little narrower than the one under it: they overlap, and level sides flicker.)
    parts.push(P.box((0.24 - i * 0.02) * s, 0.09 * s, (0.42 - i * 0.02) * s, color, { at: at(0, 1.52 + i * 0.09, 3.68 + i * 0.03), rot: [-0.3, 0, 0] }))
    for (const x of [-1, 1]) parts.push(P.box(0.03, (0.55 + i * 0.08) * s, 0.1 * s, color, { at: at(x * (0.13 + i * 0.012), 1.22, 3.62 + (i - 1) * 0.1), rot: [0, 0, x * 0.12] }))
  }
  for (const [x, color] of [[-0.42, PAL.butter], [0.42, '#5FB4E8']] as const) parts.push(P.cyl(0.015, 0.015, 1 * s, '#E9E3D8', { at: at(x, 1.2, -2.6) }, 4), P.box(0.02, 0.24 * s, 0.36 * s, color, { at: at(x, 1.56, -2.8) }))
  return parts
}
