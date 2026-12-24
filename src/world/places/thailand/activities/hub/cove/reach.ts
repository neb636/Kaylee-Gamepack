// The model's two shoulder frames turn forward under her hair. Express a reach
// in body space, then swivel the actual hoof toward it in that shoulder's frame.
import { Quaternion } from 'three'
import type { Avatar } from '../../../characters/avatar'
import { v } from './shapes'

export function reach(k: Avatar, i: 0 | 1) {
  const rig = k.rig
  const arm = i ? rig.armR : rig.armL
  const hand = rig.hands![i]
  const from = arm.worldToLocal(hand.getWorldPosition(v())).normalize()
  const inverse = new Quaternion().copy(arm.parent!.quaternion).invert()
  const to = v()
  return (x: number, y: number, z: number) => {
    to.set(x, y, z).applyQuaternion(inverse).normalize()
    arm.quaternion.setFromUnitVectors(from, to)
  }
}
