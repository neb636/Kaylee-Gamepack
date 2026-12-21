// The vet's calf. Shapes are in head radii from the centre of the skull.
import { CatmullRomCurve3, Vector3 } from 'three'
import { P, sculpt, type V3 } from '../geo'
import type { Frame } from './animal'
import type { Look } from './look'
import { skin } from './otter'

const bell = (x: number) => Math.exp(-x * x)
const width = (y: number) => 0.98 + 0.115 * bell((y + 0.42) / 0.45) + 0.14 * bell((y + 1) / 0.31)
const cheek = (x: number, y: number) => 0.085 * bell((Math.abs(x) - 0.53) / 0.29) * bell((y + 0.26) / 0.23)
const front = (x: number, y: number) => Math.sqrt(1 - (x / width(y)) ** 2 - y * y) * (1 + cheek(x, y))

// A cupped fan with a rolled rim. Double the edge of the pink lining so the two
// colours meet cleanly on the same surface. Pull the lower lobe in towards the chin.
function ear(look: Look, side: number) {
  const profile = [
    [0.06, -0.21], [0.52, -0.18], [0.84, -0.12], [0.96, -0.06], [1, 0.03],
    [0.98, 0.11], [0.93, 0.16], [0.86, 0.18], [0.78, 0.16], [0.73, 0.12],
    [0.73, 0.12], [0.64, 0.06], [0.46, 0.014], [0.22, -0.01], [0.05, -0.014],
  ]
  const rings = profile.map(([r, z]) => Array.from({ length: 64 }, (_, j) => {
    const a = j * Math.PI / 32
    const u = r * Math.cos(a), v = r * Math.sin(a)
    const fold = bell((u - 0.46) / 0.21) * Math.max(0, -v) ** 3
    const x = 1.17 + 0.68 * u * (1 + 0.14 * v) + 0.12 * v
    return new Vector3(side * x, 0.08 + 0.92 * v + 0.13 * fold, z - 0.21 * u - 0.12 * fold)
  }))
  return skin(rings, (_, i) => i < 10 ? look.fur : look.ear ?? look.dark)
}

const tip: V3 = [-0.84, -0.32, 1.54]

/** The clinic's tissue, sniffle and shower follow the same point as the model. */
export function calfTrunkTip({ R, headY }: Pick<Frame, 'R' | 'headY'>): V3 {
  return [tip[0] * R, headY + tip[1] * R, tip[2] * R]
}

// Sweep one taper round the bend. The last rings flare, then turn in towards
// the two nostrils. Shallow folds follow the curve instead of crossing it.
function trunk(look: Look) {
  const path = new CatmullRomCurve3([
    new Vector3(0, -0.06, 0.82), new Vector3(-0.01, -0.22, 1.08),
    new Vector3(-0.14, -0.51, 1.26), new Vector3(-0.42, -0.68, 1.38),
    new Vector3(-0.72, -0.61, 1.43), new Vector3(-0.83, -0.43, 1.48), new Vector3(...tip),
  ])
  const steps = 48
  const { normals, binormals } = path.computeFrenetFrames(steps, false)
  const rings = path.getSpacedPoints(steps).map((p, i) => {
    const t = i / steps
    const fold = 0.008 * Math.sin(16 * Math.PI * t) * Math.sin(Math.PI * t)
    const r = 0.119 + 0.167 * (1 - t) ** 2 + fold + 0.033 * bell((t - 0.97) / 0.044)
    return Array.from({ length: 24 }, (_, j) => {
      const a = j * Math.PI / 12
      return p.clone().addScaledVector(normals[i], r * Math.cos(a)).addScaledVector(binormals[i], r * Math.sin(a))
    })
  })
  const end = new Vector3(...tip)
  const axis = path.getTangent(1)
  const lip = rings[steps]
  for (const r of [0.87, 0.65, 0.22]) {
    rings.push(lip.map(p => p.clone().lerp(end, 1 - r).addScaledVector(axis, 0.014)))
  }
  const across = new Vector3(0, 1, 0).cross(axis).normalize()
  const holes = [-1, 1].map(s => {
    const center = end.clone().addScaledVector(axis, 0.014).addScaledVector(across, s * 0.061)
    return P.sphere(0.04, '#63577D', { scale: [1, 1.16, 0.28] }, 14)
      .lookAt(axis).translate(center.x, center.y, center.z)
  })
  return { tube: skin(rings, () => look.fur), holes }
}

export function elephantCalfHead(look: Look, { R, headY }: Frame) {
  const skull = sculpt(look.fur, 52, p => {
    p.x *= width(p.y)
    if (p.z > 0) p.z *= 1 + cheek(p.x, p.y)
  })
  const { tube, holes } = trunk(look)
  const outlined = [skull, ear(look, -1), ear(look, 1), tube]
  for (const g of [...outlined, ...holes]) g.scale(R, R, R).translate(0, headY, 0)

  // A grin wrapped around the chin, with lifted corners visible past the curl.
  const y = -0.55, z = front(0, y)
  const grin = sculpt('#48202B', 36, p => {
    const dx = 0.44 * p.x
    const dy = 0.09 * p.y + (0.157 - 0.045 * p.y) * p.x ** 2
    p.set(dx, dy, front(dx, y + dy) - z + 0.004 + 0.019 * p.z)
  })
  const tongue = sculpt('#EC808A', 24, p => {
    const dx = 0.185 * p.x
    const dy = -0.052 + 0.032 * p.y + 0.027 * p.x ** 2
    p.set(dx, dy, front(dx, y + dy) - z + 0.018 + 0.011 * p.z)
  })
  const mouth: V3 = [0, headY + y * R, z * R]
  return { outlined, plain: holes, eyesOn: [skull], mouth, rest: [grin, tongue].map(g => g.scale(R, R, R)) }
}
