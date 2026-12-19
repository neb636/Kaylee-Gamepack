// A shirt and sleeves shared by round-bodied animals on the chibi rig.
import { LatheGeometry, Vector2 } from 'three'
import { bake, P, type V3 } from '../geo'

export const ARM_ANGLE = 0.43

export function turned(color: string, profile: [number, number][]) {
  const g = new LatheGeometry(profile.map(([r, y]) => new Vector2(r, y)), 40)
  return bake(g, color, {}, true)
}

// The top's outline from hem to neck, as [radius, height].
const TOP: [number, number][] = [
  [0.132, 0.245], [0.157, 0.24], [0.164, 0.24], [0.167, 0.243],
  [0.169, 0.257], [0.167, 0.261], [0.166, 0.29], [0.165, 0.35],
  [0.16, 0.413], [0.151, 0.453], [0.135, 0.493], [0.105, 0.528], [0.068, 0.551], [0, 0.566],
]

/** How far the top reaches from its middle at a height above the hem, for buttons that sit on the cloth. */
export function topRadius(y: number) {
  const i = TOP.findIndex((p, k) => k > 4 && p[1] >= y)
  const [[r0, y0], [r1, y1]] = [TOP[i - 1], TOP[i]]
  return r0 + (r1 - r0) * (y - y0) / (y1 - y0)
}

// A removable top for this rounder belly, separate from the animal. The last
// few rings at the hem and cuffs fold back inside the fabric.
export function roundTop(color: string, H: number, round: V3) {
  const top = turned(color, TOP)
  return top.scale(H * round[0], H, H * round[2])
}

// A folded hood draped behind the shoulders, with two ties resting on the chest.
export function foldedHood(color: string, H: number, round: V3) {
  const parts = [
    P.sphere(1, color, { at: [0, 0.423, -0.128], rot: [0.32, 0, 0], scale: [0.167, 0.125, 0.092] }, 24),
    P.torus(0.151, 0.038, color, { at: [0, 0.504, -0.026], rot: [1.46, 0, 0], scale: [1, 1.13, 1] }),
  ]
  for (const s of [-1, 1]) {
    const cord = '#A75B28'
    parts.push(
      P.capsule(0.009, 0.122, cord, { at: [s * 0.032, 0.433, 0.162], rot: [-0.15, 0, s * 0.12] }),
      P.sphere(0.014, cord, { at: [s * 0.038, 0.37, 0.169], scale: [1, 1.24, 1] }, 12),
    )
  }
  return parts.map(g => g.scale(...round).scale(H, H, H))
}

export function roundSleeve(color: string, H: number, s: number, long = false) {
  const sleeve = turned(color, [
    [0.051, -0.088], [0.068, -0.093], [0.072, -0.092], [0.074, -0.088],
    [0.074, -0.078], [0.072, -0.075], [0.073, -0.045], [0.073, 0],
    [0.071, 0.017], [0.065, 0.033], [0.054, 0.049], [0.035, 0.063], [0.019, 0.07], [0, 0.073],
  ])
  if (long) sleeve.scale(1.03, 1.45, 1.07).translate(0, -0.006, 0.007)
  return sleeve.rotateX(long ? -0.14 : -0.09).translate(0, 0, 0.002).rotateZ(s * ARM_ANGLE).scale(H, H, H)
}
