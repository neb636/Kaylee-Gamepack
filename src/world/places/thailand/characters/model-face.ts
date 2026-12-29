import { Vector3, type Group, type Mesh } from 'three'
import type { ExpressionPose } from '../../../engine3d/characters/expressions'
import { layer } from '../../../engine3d/characters/talking'

/** The adults have sculpted brows. Pivot each at its own centre and follow
 *  the receding forehead as it rises. */
export function sculptedBrows(head: Group, size: number) {
  const brows = ['brow_L', 'brow_R'].map(name => {
    const mesh = head.getObjectByName(name) as Mesh
    mesh.geometry.computeBoundingBox()
    const centre = mesh.geometry.boundingBox!.getCenter(new Vector3()).multiply(mesh.scale).add(mesh.position)
    return layer(mesh, centre)
  })
  return (left: ExpressionPose, right = left) => {
    for (let i = 0; i < 2; i++) {
      const p = i ? right : left
      const up = size * (p.brow + p.ask * (i ? 1 : -0.28))
      const b = brows[i]
      b.set(0, 0, p.slope * (i ? -0.74 : 0.74))
      b.group.position.y += up
      b.group.position.z -= up * 0.28
    }
  }
}
