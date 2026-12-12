// Thailand's toy maps float in the sky: the shared pieces live in the 3D engine (engine3d/board.ts), so other
// countries' maps (Canada's) use the same sky, tray, framing and entrance.
import { trayParts as baseTray } from '../../../engine3d/board'
import { P } from '../../../engine3d/geo'
export * from '../../../engine3d/board'

/** A fine line of gold and a pink flower at each corner of Thailand's four trays.
 * Stay inside the existing rim and merge the trim with the rest of the tray. */
export function trayParts(w: number, d: number, top: number, rim = 0.34, k = 1) {
  const parts = baseTray(w, d, top, rim, k)
  const x = (w + rim) / 2 - 0.02, z = (d + rim) / 2 - 0.02
  const gold = '#EBB16C'
  for (const side of [-1, 1]) {
    parts.push(P.box(w - rim, 0.025 * k, rim * 0.18, gold, { at: [0, top, side * z] }))
    parts.push(P.box(rim * 0.18, 0.025 * k, d - rim, gold, { at: [side * x, top, 0] }))
    for (const end of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const a = Math.PI * 2 * i / 5
        parts.push(P.cyl(rim * 0.25, rim * 0.25, k * 0.055, '#FF94B9', {
          at: [side * x + rim * 0.32 * Math.sin(a), top, end * z + rim * 0.32 * Math.cos(a)],
        }, 8))
      }
      parts.push(P.cyl(rim * 0.23, rim * 0.23, k * 0.055, '#FFDC76', { at: [side * x, top + k * 0.02, end * z] }, 10))
    }
  }
  return parts
}
