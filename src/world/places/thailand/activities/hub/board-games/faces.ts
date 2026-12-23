// The default look is a 200px JPEG from the original table studio.
// Only a wardrobe change needs the live rig and a readback from the house renderer.
import { Color, Scene, Vector3 } from 'three'
import type { Rig } from '../../../../../engine3d/characters/animal'
import { photoCamera } from '../../../../../engine3d/photo'
import { makeLights } from '../../../../../engine3d/toon'
import type { House } from '../house'
import original from './portraits/default.jpg'
export { original }

/** A camera in front of a rig's face (along the way it faces), framing the head. */
function faceCam(rig: Rig) {
  rig.root.updateMatrixWorld(true)
  const { R, headY } = rig.face
  const head = rig.head.localToWorld(new Vector3(0, headY, 0))
  const scale = rig.head.getWorldScale(new Vector3()).y
  const r = R * scale
  const dir = new Vector3(0, 0, 1).transformDirection(rig.root.matrixWorld).setY(0).normalize()
  // fov 30: the head fills about 80% of the picture.
  const d = (r * 1.3) / Math.tan((15 * Math.PI) / 180)
  return photoCamera(30, head.x + dir.x * d, head.y + r * 0.25, head.z + dir.z * d, head.x, head.y - r * 0.05, head.z)
}

/** One face in the little studio: `rig` stands at the origin facing the camera on a pastel background. */
function studio(house: House, rig: Rig): string {
  const scene = new Scene()
  scene.background = new Color('#EFE6FF')
  const lights = makeLights(scene)
  scene.add(rig.root)
  rig.root.updateMatrixWorld(true)
  const at = rig.head.localToWorld(new Vector3(0, rig.face.headY, 0))
  lights.follow(at.x, at.y, at.z)
  const img = house.snap(faceCam(rig), { w: 200, h: 200 }, scene)
  scene.remove(rig.root)
  return img
}

/** Kaylee's face in today's look: the real Kaylee, borrowed for the picture and put straight back where she was. */
export function kayleeFace(house: House): string {
  const rig = house.kaylee.rig
  const root = rig.root
  const parent = root.parent
  const pos = root.position.clone()
  const rot = root.rotation.clone()
  root.position.set(0, 0, 0)
  root.rotation.set(0, 0, 0)
  try {
    return studio(house, rig)
  } finally {
    root.position.copy(pos)
    root.rotation.copy(rot)
    parent?.add(root)
    root.updateMatrixWorld(true)
  }
}
