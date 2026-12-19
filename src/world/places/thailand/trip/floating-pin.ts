import { Group, Vector3, type PerspectiveCamera } from 'three'
import { bell } from '../../../../sdk'
import type { Bag } from '../../../engine3d/dispose'
import { merge, P, solid } from '../../../engine3d/geo'
import { PAL } from '../../../engine3d/toon'

const head = 0.2
const radius = 0.15
const deck = head + 0.035

export const PIN = { deck, top: 0.5, size: 1.5, diameter: radius * 2 }

/** How tall every floating pin looks on screen (CSS px), from its tip to the far rim of its disc: the same on the
 *  Thailand, Bangkok and Krabi boards however big the board is and however far the camera backs off to fit it on the
 *  screen. A phone gets the smaller one, like the tap targets (88 px on an iPad, 64 on a phone). */
export const PIN_PX = { pad: 44, phone: 32 }

const away = new Vector3()
const tip = new Vector3()
const rim = new Vector3()
const at = new Vector3()
const scale = new Vector3()

/** How tall (px) a pin of `size` at `at` looks from this camera: its tip and the far rim of its disc, projected. Seen
 *  from higher up the cone looks shorter but the disc's oval taller, so this is the outline she sees from any pitch.
 *  `w`, `h`: the view (px; the projection already covers just the view). */
export function pinOutlinePx(camera: PerspectiveCamera, at: Vector3, size: number, w: number, h: number) {
  camera.updateMatrixWorld()
  camera.getWorldDirection(away).setY(0)
  if (away.lengthSq() < 1e-6) away.set(0, 0, -1)
  away.normalize()
  tip.copy(at).project(camera)
  rim.copy(at).addScaledVector(away, radius * size)
  rim.y += deck * size
  rim.project(camera)
  return Math.hypot(((rim.x - tip.x) * w) / 2, ((rim.y - tip.y) * h) / 2)
}

/** How tall a pin looks now (px, as PIN_PX measures it): for QA. */
export function pinPx(camera: PerspectiveCamera, pin: Group, w: number, h: number) {
  pin.getWorldPosition(at)
  pin.getWorldScale(scale)
  return Math.round(pinOutlinePx(camera, at, scale.y, w, h))
}

/** The pin's PIN_PX on this screen. */
export function pinTargetPx(w: number, h: number) {
  return Math.min(w, h) < 500 ? PIN_PX.phone : PIN_PX.pad
}

/** The size (as `floatingPin` takes it) that makes a pin at `at` PIN_PX tall from this camera. `w`, `h`: the view (px). */
export function screenPinSize(camera: PerspectiveCamera, at: Vector3, w: number, h: number) {
  return pinTargetPx(w, h) / Math.max(1e-3, pinOutlinePx(camera, at, 1, w, h))
}

export interface FloatingPin {
  root: Group
  mini: Group
}

/** Each pin's size this frame (as `floatingPin` takes it), so it looks PIN_PX tall. Once she has picked a place the
 *  sizes hold still, so the camera's dive closes in on the pin like on everything else. */
export class PinSizes {
  private sizes = new Map<string, number>()

  /** `at`: where the pin floats; `hold`: keep the size it had (she picked a place). */
  update(id: string, camera: PerspectiveCamera, at: Vector3, w: number, h: number, hold = false) {
    const had = this.sizes.get(id)
    if (hold && had !== undefined) return had
    const size = screenPinSize(camera, at, w, h)
    this.sizes.set(id, size)
    return size
  }

  /** The size the pin had last frame (PIN.size before its first). */
  of(id: string) {
    return this.sizes.get(id) ?? PIN.size
  }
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
