import { Group } from 'three'
import { bell } from '../../../../sdk'
import type { Bag } from '../../../engine3d/dispose'
import { merge, P, solid } from '../../../engine3d/geo'
import { PAL } from '../../../engine3d/toon'

const head = 0.2
const radius = 0.15
const deck = head + 0.035

export const PIN = { deck, top: 0.5, size: 1.5, diameter: radius * 2 }

export interface FloatingPin {
  root: Group
  mini: Group
}

/** Krabi's pink pointer. Attach the destination toy at mini's origin, feet on the deck.
 *  A floating tap target only, so it never blocks travel or the camera. */
export function floatingPin(bag: Bag, floor: string, size: number): FloatingPin {
  const root = new Group()
  const c = PAL.hotpink
  root.add(solid(merge([
    P.cone(0.09, 0.19, c, { at: [0, 0.095, 0], rot: [Math.PI, 0, 0] }, 16),
    P.sphere(0.016, '#FFFFFF', { at: [0, 0.004, 0] }, 6),
    P.cyl(radius, radius * 0.8, 0.06, c, { at: [0, head, 0] }, 28),
    P.cyl(radius * 0.84, radius * 0.84, 0.014, floor, { at: [0, deck - 0.004, 0] }, 28),
  ]), bag))
  const mini = new Group()
  mini.position.y = deck
  root.add(mini)
  root.scale.setScalar(size)
  return { root, mini }
}

/** The city and coast boards use the same half-second hop and turn. */
export function animatePin(pin: FloatingPin, t: number, yaw: number, lift: number, size: number, k: number) {
  const { root, mini } = pin
  const x = root.position.x
  const b = bell(k)
  root.position.y = lift + Math.sin(t * 2.2 + x * 3) * 0.03 + b * 0.14
  root.rotation.y = yaw + Math.sin(t * 0.9 + x) * 0.25
  root.scale.set(size * (1 + 0.1 * b), size * (k > 0.5 ? 1 : 1 - 0.12 * b), size * (1 + 0.1 * b))
  mini.rotation.y = k < 1 ? k * k * (3 - 2 * k) * Math.PI * 2 : 0
}
