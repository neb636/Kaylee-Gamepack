// The little monkey on the boats to Koh Samet. Head measurements are in head radii.
import { CatmullRomCurve3, MathUtils, TubeGeometry, Vector3 } from 'three'
import { bake, P, sculpt, type V3 } from '../geo'
import type { SpeciesKit } from './kit'
import type { Look } from './look'
import { skin } from './otter'
import { roundClothes, roundCoat } from './roundCoat'

const bell = (x: number) => Math.exp(-x * x)
const width = (y: number) => 1.05 + 0.08 * bell((y + 0.52) / 0.35)
const muzzle = (x: number, y: number) =>
  0.20 * bell(x / 0.42) * bell((y + 0.29) / 0.28) +
  0.15 * bell(x / 0.72) * bell((y + 0.51) / 0.26)
const front = (x: number, y: number) => Math.sqrt(1 - (x / width(y)) ** 2 - y * y) + muzzle(x, y)

// Trace half the mask from the widow's peak around the eye, into the cheek and down to the chin.
// Rings run from the middle of the face to the back of the skull. Double the boundary ring so the
// two colors meet cleanly without a ridge between the eyes or a separate ball for the muzzle.
function head(look: Look) {
  const edge = new CatmullRomCurve3([
    [0, 0.405], [0.18, 0.56], [0.37, 0.6], [0.58, 0.53], [0.735, 0.35],
    [0.79, 0.1], [0.75, -0.095], [0.66, -0.215], [0.755, -0.36],
    [0.72, -0.52], [0.54, -0.65], [0.27, -0.72], [0, -0.735],
  ].map(([x, y]) => new Vector3(x, y, 0)))
  const half = edge.getPoints(40)
  const outline = [...half, ...half.slice(1, -1).reverse().map(p => new Vector3(-p.x, p.y, 0))]
  const rings: Vector3[][] = []
  for (let i = 1; i < 40; i++) {
    const ring = outline.map(({ x, y }) => {
      const r = Math.hypot(x, y)
      const seam = Math.asin(r)
      const angle = i <= 16 ? seam * i / 16 : seam + (Math.PI - seam) * (i - 16) / 24
      const k = Math.sin(angle) / r
      const z = Math.cos(angle)
      const h = y * k
      const w = x * k * width(h)
      return new Vector3(w, h, z + muzzle(w, h) * MathUtils.smoothstep(z, 0, 0.5))
    })
    rings.push(ring)
    if (i === 16) rings.push(ring)
  }
  return skin(rings, (_, i) => i < 16 ? look.light : look.fur)
}

// A thick rolled rim curls into a peach cup with a small pink hollow.
function ear(look: Look, s: number) {
  const profile = [
    [0.06, -0.17], [0.26, -0.135], [0.37, -0.06], [0.4, 0.03], [0.38, 0.115],
    [0.32, 0.167], [0.26, 0.16], [0.26, 0.16], [0.22, 0.12], [0.155, 0.09],
    [0.155, 0.09], [0.11, 0.07], [0.04, 0.06],
  ]
  const rings = profile.map(([r, z]) => Array.from({ length: 32 }, (_, j) => {
    const a = j * Math.PI / 16
    const fold = s * Math.cos(a)
    return new Vector3(r * Math.cos(a) + s * 0.09 * bell((z - 0.09) / 0.025) * Math.max(0, -fold) ** 6, r * Math.sin(a), z)
  }))
  return skin(rings, (_, i) => i < 7 ? look.fur : i < 10 ? look.light : look.ear ?? look.light)
    .rotateY(s * 0.62).translate(s * 1.045, -0.105, 0)
}

export const sametMonkeyKit: SpeciesKit = {
  ...roundCoat,
  clothes: roundClothes('monkey'),
  head(look, { R, headY }, { hatted }) {
    const skull = head(look)
    const outlined = [skull, ear(look, -1), ear(look, 1)]
    if (!hatted) {
      // Sweep the crown up and back into soft tapered locks.
      for (const s of [-1, 0, 1]) {
        outlined.push(sculpt(look.fur, 20, p => {
          const t = (p.y + 1) / 2
          p.x *= 1.15 - 0.8 * t
          p.z -= 0.8 * t * t
        }, { at: [s * 0.17, 0.84 - 0.07 * Math.abs(s), 0.39], rot: [0, 0, -s * 0.43], scale: [0.2, 0.26, 0.24] }))
      }
    }
    outlined.push(sculpt('#C37662', 20, p => { p.x *= 1 + 0.35 * p.y },
      { at: [0, -0.193, front(0, -0.193)], scale: [0.078, 0.05, 0.05] }))
    for (const g of outlined) g.scale(R, R, R).translate(0, headY, 0)

    const lip = -0.43
    const z = front(0, lip)
    const smile = sculpt(look.dark, 24, p => {
      const x = p.x * 0.19
      const y = p.y * 0.016 + p.x ** 2 * 0.05
      p.set(x, y, front(x, lip + y) - z + 0.005 + p.z * 0.012)
    }, { scale: [R, R, R] })
    return { outlined, eyesOn: [skull], mouth: [0, headY + lip * R, z * R], rest: [smile], expressive: true }
  },
  tail({ height: H, fur }) {
    const root: V3 = [0, 0.22 * H, -0.12 * H]
    const curve = new CatmullRomCurve3([
      new Vector3(...root), new Vector3(0.1, 0.185, -0.25).multiplyScalar(H),
      new Vector3(0.26, 0.18, -0.29).multiplyScalar(H), new Vector3(0.36, 0.23, -0.22).multiplyScalar(H),
      new Vector3(0.35, 0.3, -0.15).multiplyScalar(H),
    ])
    const tip = curve.getPoint(1)
    return { root, parts: [bake(new TubeGeometry(curve, 20, 0.033 * H, 10), fur, {}, true),
      P.sphere(0.052 * H, fur, { at: [tip.x, tip.y, tip.z] })] }
  },
}
