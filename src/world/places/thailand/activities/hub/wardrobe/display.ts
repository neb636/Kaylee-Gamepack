import { Box3, Group, Vector3 } from 'three'
import type { Bag } from '../../../../../engine3d/dispose'
import { buildClosetItem } from '../../../characters/closet'

/** Where each of her pivots is in her body (model meters), so a thing on the shelf is put together like on her. */
const PIVOTS: Record<string, [number, number, number]> = { head: [0, 0.44, 0.04], body: [0, 0, 0], legL: [-0.072, 0.16, 0.03], legR: [0.072, 0.16, 0.03], armL: [-0.11, 0.4, 0.04], armR: [0.11, 0.4, 0.04] }

/** The wardrobe and the little beach house rail show the same clothes she puts on. */
export function shelfItem(id: string, bag: Bag, room: { w: number; h: number }) {
  const w = buildClosetItem(id, bag, 0)
  const model = new Group()
  if (w) {
    for (const [key, g] of Object.entries(w) as [string, Group | null | undefined][]) {
      if (!g) continue
      const holderAt = new Group()
      holderAt.position.set(...PIVOTS[key])
      holderAt.add(g)
      model.add(holderAt)
    }
  }
  model.traverse((o) => o.userData.upright && o.rotation.set(0, 0, 0))
  model.traverse((o) => typeof o.userData.shelfTilt === 'number' && (o.rotation.x = o.userData.shelfTilt))
  // Stand it on its base, centered, no bigger than the shelf has room for.
  model.updateMatrixWorld(true)
  const box = new Box3().setFromObject(model)
  const size = box.getSize(new Vector3())
  const k = Math.min(2, room.w / Math.max(size.x, size.z * 0.8, 1e-3), room.h / Math.max(size.y, 1e-3))
  const center = box.getCenter(new Vector3())
  model.position.set(-center.x * k, -box.min.y * k, -center.z * k)
  model.scale.setScalar(k)
  return model
}
