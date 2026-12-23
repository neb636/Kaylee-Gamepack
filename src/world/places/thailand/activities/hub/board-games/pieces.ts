// Static models for the 3D cover on the home shelf. At the table the counters
// are drawn by Board and the same pips turn with the die in the felt tray.
import type { BufferGeometry } from 'three'
import { P } from '../../../../../engine3d/geo'
import { PAL } from '../../../../../engine3d/toon'
import { PIPS } from './art/die'
import type { CousinId } from './list'

export function dieParts() {
  const side = .07, h = side * .51, gap = side * .26
  const parts = [P.rbox(side, side, side, .014, PAL.hotpink)]
  for (const [i, face] of PIPS.entries()) {
    for (const [a,b] of face) {
      const x = a * gap, y = b * gap
      const at: [number,number,number] = i === 0 || i === 5 ? [x, i === 0 ? h : -h, y]
        : i === 1 || i === 4 ? [x, y, i === 1 ? h : -h] : [i === 2 ? h : -h, x, y]
      const scale: [number,number,number] = i === 0 || i === 5 ? [1,.35,1] : i === 1 || i === 4 ? [1,1,.35] : [.35,1,1]
      parts.push(P.sphere(side * .085, '#FFFFFF', { at, scale }, 8))
    }
  }
  return parts
}

/** A pawn topped with its player's face. */
export function pawnParts(who: 'kaylee' | CousinId): BufferGeometry[] {
  // Built facing +x, then turned three-quarters toward the front, so the camera (front right) sees the face.
  return pawnFacingX(who).map((p) => p.rotateY(-0.95))
}
function pawnFacingX(who: 'kaylee' | CousinId): BufferGeometry[] {
  const base = [P.cyl(0.024, 0.028, 0.01, '#FFFFFF', { at: [0, 0.005, 0] }, 14)]
  const head = (c: string) => P.sphere(0.024, c, { at: [0, 0.07, 0] }, 14)
  // Big dark eyes with a glint each, and rosy cheeks.
  const eyes = [-1, 1].flatMap((s) => [P.sphere(0.0048, PAL.ink, { at: [0.0205, 0.074, s * 0.0095] }, 8), P.sphere(0.0017, '#FFFFFF', { at: [0.0243, 0.0762, s * 0.0085] }, 5), P.sphere(0.0048, '#FF9CC4', { at: [0.0185, 0.0655, s * 0.0155], scale: [0.5, 0.7, 1] }, 6)])
  const body = (c: string) => P.cone(0.022, 0.06, c, { at: [0, 0.035, 0] }, 14)
  if (who === 'kaylee')
    return [...base, body('#FF9CC4'), head('#D9C2FF'), ...eyes, P.sphere(0.01, '#F2E6FF', { at: [0.02, 0.064, 0] }, 8), P.cone(0.006, 0.03, PAL.gold, { at: [0.008, 0.103, 0], rot: [0, 0, -0.3] }, 8), P.sphere(0.012, '#8A5A3C', { at: [-0.014, 0.08, 0] }, 8), ...[-1, 1].map((s) => P.cone(0.007, 0.016, '#D9C2FF', { at: [-0.004, 0.095, s * 0.014] }, 6))]
  if (who === 'bb')
    return [...base, body('#FF8FB8'), head('#8E93B5'), ...eyes, P.sphere(0.011, '#C8CBE0', { at: [0.02, 0.064, 0] }, 8), ...[-1, 1].map((s) => P.cone(0.005, 0.022, PAL.cream, { at: [-0.002, 0.094, s * 0.016], rot: [s * 0.6, 0, 0] }, 6)), P.sphere(0.009, PAL.hotpink, { at: [-0.012, 0.09, 0.012] }, 8), P.sphere(0.009, PAL.hotpink, { at: [-0.012, 0.09, 0.024] }, 8)]
  const fox = '#FF9A4D'
  const ears = [-1, 1].map((s) => P.cone(0.009, 0.022, fox, { at: [-0.002, 0.095, s * 0.013] }, 6))
  const snout = P.sphere(0.01, '#FFF2E6', { at: [0.02, 0.064, 0] }, 8)
  if (who === 'gan') return [...base, body('#6FA8E8'), head(fox), ...eyes, snout, ...ears, P.sphere(0.02, '#3D6FD1', { at: [-0.004, 0.085, 0], scale: [1.1, 0.5, 1.1] }, 10), P.box(0.02, 0.004, 0.022, '#3D6FD1', { at: [-0.024, 0.083, 0] })]
  return [...base, body('#8FE3C8'), head(fox), ...eyes, snout, ...ears, ...[-1, 1].map((s) => P.torus(0.006, 0.0018, '#2E9E6A', { at: [0.022, 0.075, s * 0.009], rot: [0, Math.PI / 2, 0] }))]
}
