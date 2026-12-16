// A shirt and sleeves shared by round-bodied animals on the chibi rig.
import { LatheGeometry, Vector2 } from 'three'
import { bake, type V3 } from '../geo'

export const ARM_ANGLE = 0.43

export function turned(color: string, profile: [number, number][]) {
  const g = new LatheGeometry(profile.map(([r, y]) => new Vector2(r, y)), 40)
  return bake(g, color, {}, true)
}

// A removable top for this rounder belly, separate from the animal. The last
// few rings at the hem and cuffs fold back inside the fabric.
export function roundTop(color: string, H: number, round: V3) {
  const top = turned(color, [
    [0.132, 0.245], [0.157, 0.24], [0.164, 0.24], [0.167, 0.243],
    [0.169, 0.257], [0.167, 0.261], [0.166, 0.29], [0.165, 0.35],
    [0.16, 0.413], [0.151, 0.453], [0.135, 0.493], [0.105, 0.528], [0.068, 0.551], [0, 0.566],
  ])
  return top.scale(H * round[0], H, H * round[2])
}

export function roundSleeve(color: string, H: number, s: number) {
  const sleeve = turned(color, [
    [0.051, -0.088], [0.068, -0.093], [0.072, -0.092], [0.074, -0.088],
    [0.074, -0.078], [0.072, -0.075], [0.073, -0.045], [0.073, 0],
    [0.071, 0.017], [0.065, 0.033], [0.054, 0.049], [0.035, 0.063], [0.019, 0.07], [0, 0.073],
  ])
  return sleeve.rotateX(-0.09).translate(0, 0, 0.002).rotateZ(s * ARM_ANGLE).scale(H, H, H)
}
