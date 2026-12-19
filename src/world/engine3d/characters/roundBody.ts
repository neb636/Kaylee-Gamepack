// A shirt and sleeves shared by round-bodied animals on the chibi rig.
import { LatheGeometry, Vector2 } from 'three'
import { bake, merge, P, sculpt, type V3 } from '../geo'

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
export function roundTop(color: string, H: number, round: V3, wrap?: string) {
  const top = turned(color, TOP)
  if (!wrap) return top.scale(H * round[0], H, H * round[2])

  // The shorter lapel ends beneath the long one. Wrap both around the
  // shirt's taper, then tuck the lower end into the belt.
  const lapel = (side: number, end: number, lift: number) => sculpt(wrap, 24, p => {
    const y = end + (0.534 - end) * (p.y + 1) / 2
    const x = side * (y - 0.418) * 0.85 + p.x * 0.021
    const z = Math.sqrt(Math.max(0, topRadius(y) ** 2 - x * x))
    p.set(x, y, z + lift + 0.008 * p.z)
  })
  const belt = turned(wrap, [
    [0.16, 0.289], [0.171, 0.289], [0.174, 0.295], [0.173, 0.335], [0.17, 0.339], [0.16, 0.339],
  ])
  const buckle = P.rbox(0.058, 0.048, 0.015, 0.007, '#FFE290', { at: [0, 0.314, 0.176] })
  return merge([top, lapel(1, 0.413, 0.001), lapel(-1, 0.322, 0.005), belt, buckle])
    .scale(H * round[0], H, H * round[2])
}

export function roundSleeve(color: string, H: number, s: number) {
  const sleeve = turned(color, [
    [0.051, -0.088], [0.068, -0.093], [0.072, -0.092], [0.074, -0.088],
    [0.074, -0.078], [0.072, -0.075], [0.073, -0.045], [0.073, 0],
    [0.071, 0.017], [0.065, 0.033], [0.054, 0.049], [0.035, 0.063], [0.019, 0.07], [0, 0.073],
  ])
  return sleeve.rotateX(-0.09).translate(0, 0, 0.002).rotateZ(s * ARM_ANGLE).scale(H, H, H)
}
