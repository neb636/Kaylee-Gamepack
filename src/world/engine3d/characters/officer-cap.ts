// The navy peaked cap (the `officer-cap` extra): the boat captain's, the airport officer's and the postman's.
// A band sunk into the head all the way round, a wider crown with a softly domed top, a gold badge, and a solid peak
// that grows out of the band: each slice of the peak starts inside the band, so there is never a gap between the two.
import { Matrix4, type BufferGeometry } from 'three'
import { P, sculpt, type V3 } from '../geo'

const BAND = '#3E4C8A'
const CROWN = '#4A5A9C'
const PEAK = '#2B3566'
const GOLD = '#FFC83D'

/** How far round the band the peak reaches to each side of the front (radians). */
const HALF = 1.12

/** The cap for a head of radius `R` whose middle is at `headY`, worn tipped back a touch so the face stays clear. */
export function officerCap(R: number, headY: number): BufferGeometry[] {
  // Cap coordinates are in head radii: y 0 is the band's bottom edge (inside the head), +z the front.
  const worn = new Matrix4().makeTranslation(0, headY + 0.56 * R, -0.01 * R).multiply(new Matrix4().makeRotationX(-0.12))
  const at = (x: number, y: number, z: number): V3 => [x * R, y * R, z * R]
  const parts = [
    P.cyl(0.67 * R, 0.73 * R, 0.44 * R, BAND, { at: at(0, 0.22, 0) }, 48),
    P.cyl(0.81 * R, 0.69 * R, 0.13 * R, CROWN, { at: at(0, 0.475, -0.01) }, 48),
    P.sphere(0.8 * R, CROWN, { at: at(0, 0.53, -0.01), scale: [1, 0.1, 1] }, 48),
    // The peak: a ball pushed into a crescent. Going across it (x) goes round the band; going back to front (z) goes
    // from inside the band out to the rim, which dips as it goes.
    sculpt(PEAK, 56, (p) => {
      const a = p.x * HALF
      const across = Math.sqrt(Math.max(0, 1 - p.x * p.x))
      // (0 at the root, 1 at the rim, whatever the ball's width is here.)
      const out = across > 1e-4 ? (p.z / across + 1) / 2 : 0
      const reach = 0.39 * across ** 1.15
      const r = 0.62 + (0.08 + reach) * out
      const thick = 0.032 * Math.sign(p.y) * Math.min(1, Math.abs(p.y) * 1.5) ** 0.6
      const y = 0.205 - 0.66 * reach * out ** 1.25 + thick
      p.set(Math.sin(a) * r * R, y * R, Math.cos(a) * r * R)
    }),
    P.sphere(0.11 * R, GOLD, { at: at(0, 0.335, 0.69), scale: [1, 1, 0.5] }, 24),
  ]
  for (const g of parts) g.applyMatrix4(worn)
  return parts
}
