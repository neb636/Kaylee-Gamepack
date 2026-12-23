// The storm's shower over the terrace (`hill`): long pale drops in one draw, falling through the picture from just in
// front of the table out over the bay. Only seen while it rains, and nothing she could touch or bump into.
import { DynamicDrawUsage, InstancedMesh, Matrix4, MeshBasicMaterial } from 'three'
import type { Bag } from '../../../../../engine3d/dispose'
import { P } from '../../../../../engine3d/geo'
import { rng } from '../../../trip/plants'

const N = 240
const TOP = 9
const TALL = 12
const m = new Matrix4()

export interface Rain {
  mesh: InstancedMesh
  /** `hard` 0..1: how many of the drops fall. */
  update(t: number, hard: number): void
}

export function buildRain(bag: Bag): Rain {
  const R = rng(20261223)
  const drops = Array.from({ length: N }, () => {
    const z = 2.5 - R() * 15
    return { x: (R() * 2 - 1) * (5 + (2.5 - z) * 0.7), z, at: R() * TALL, v: 13 + R() * 5 }
  })
  const mat = bag.add(new MeshBasicMaterial({ color: '#E3F1FF', transparent: true, opacity: 0.55, depthWrite: false, fog: false }))
  const mesh = bag.add(new InstancedMesh(bag.add(P.box(0.014, 0.42, 0.014, '#FFFFFF')), mat, N))
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  mesh.frustumCulled = false
  mesh.userData.castShadow = false
  mesh.renderOrder = 3
  mesh.visible = false
  return {
    mesh,
    update(t, hard) {
      mesh.visible = hard > 0.01
      if (!mesh.visible) return
      mesh.count = Math.ceil(N * hard)
      for (let i = 0; i < mesh.count; i++) {
        const d = drops[i]
        mesh.setMatrixAt(i, m.makeTranslation(d.x, TOP - ((d.at + t * d.v) % TALL), d.z))
      }
      mesh.instanceMatrix.needsUpdate = true
    },
  }
}
