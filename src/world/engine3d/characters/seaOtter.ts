// Ollie shares the otters' proportions but keeps her short swimming tail.
import { P, type V3 } from '../geo'
import type { Look } from './look'

export function seaOtterTail({ height: H, fur }: Look, root: V3) {
  const tail = P.sphere(1, fur, {}, 24)
  const pos = tail.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const t = (1 + pos.getY(i)) / 2
    pos.setXYZ(i,
      root[0] + H * (pos.getX(i) * (0.13 - 0.09 * t) + 0.10 * t * t),
      root[1] + H * (pos.getZ(i) * (0.054 - 0.03 * t) - 0.125 * t),
      root[2] + H * (0.045 - 0.45 * t))
  }
  tail.computeVertexNormals()
  return tail
}
