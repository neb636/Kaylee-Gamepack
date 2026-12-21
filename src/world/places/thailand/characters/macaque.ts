// Wild macaques use the scooter rider's coat and face. The seat stays at y=0
// while a scene hops or flips the whole animal around its own pivot.
import { Group } from 'three'
import { buildAnimal, hipsOf } from '../../../engine3d/characters/animal'
import { FaceLife } from '../../../engine3d/characters/face'
import type { Look } from '../../../engine3d/characters/look'
import type { Bag } from '../../../engine3d/dispose'

type Coat = Pick<Look, 'height' | 'fur' | 'light' | 'dark' | 'ear' | 'eye'>

export function seatedMacaque(bag: Bag, look: Coat, { pivot = 0, shadow = true } = {}) {
  const rig = buildAnimal({ species: 'monkey', ...look }, bag)
  const { root, armL, armR, head, tail, face, legL, legR } = rig
  if (!tail || !legL || !legR) throw new Error('A seated macaque needs its tail and both hips')
  root.children[0].visible = shadow
  const body = new Group()
  body.position.y = pivot
  root.add(body)
  body.add(rig.body)
  rig.body.position.y = -hipsOf(rig) - pivot
  armL.rotation.x = armR.rotation.x = -0.48

  // Fold the legs forward and lift them just enough for the heels to rest
  // on the ledge. Keep the soles in place when the back leans forward.
  for (const leg of [legL, legR]) {
    leg.position.y += 0.061 * rig.height
    leg.rotation.set(-1.48, 0, Math.sign(leg.position.x) * 0.16)
  }
  const hip = legL.position.y + rig.body.position.y
  const lean = (angle: number) => {
    body.rotation.x = angle
    legL.rotation.x = legR.rotation.x = -1.48 - angle
    body.position.y = pivot + hip * (1 - Math.cos(angle)) + legL.position.z * Math.sin(angle)
  }
  return { root, body, armL, armR, head, tail, face, life: new FaceLife(rig), lean }
}
