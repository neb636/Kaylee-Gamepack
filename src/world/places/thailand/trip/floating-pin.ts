import { Group, Vector3, type PerspectiveCamera } from 'three'
import { bell } from '../../../../sdk'
import type { Bag } from '../../../engine3d/dispose'
import { merge, P, solid } from '../../../engine3d/geo'
import { PAL } from '../../../engine3d/toon'

const head = 0.2
const radius = 0.15
const deck = head + 0.035

export const PIN = { deck, top: 0.5, size: 1.5, diameter: radius * 2 }

/** How tall every floating pin looks, tip to deck (CSS px): the same on the Thailand, Bangkok and Krabi boards however
 *  big the board is and however far the camera backs off to fit it on the screen. A phone gets the smaller one, like
 *  the tap targets (88 px on an iPad, 64 on a phone). */
export const PIN_PX = { pad: 46, phone: 34 }

const look = new Vector3()
const off = new Vector3()
const at = new Vector3()
const scale = new Vector3()

/** Screen px per world unit at `at` (`h`: the view's height in px; the projection already covers just the view). */
export function pxPerUnit(camera: PerspectiveCamera, at: Vector3, h: number) {
  const depth = off.copy(at).sub(camera.position).dot(camera.getWorldDirection(look))
  return (camera.projectionMatrix.elements[5] * h) / 2 / Math.max(0.05, depth)
}

/** How tall a pin looks now, tip to deck (px): for QA. */
export function pinPx(camera: PerspectiveCamera, pin: Group, h: number) {
  pin.getWorldPosition(at)
  pin.getWorldScale(scale)
  return Math.round(pxPerUnit(camera, at, h) * deck * scale.y)
}

/** The size (as `floatingPin` takes it) that makes a pin at `at` PIN_PX tall from this camera. `w`, `h`: the view (px). */
export function screenPinSize(camera: PerspectiveCamera, at: Vector3, w: number, h: number) {
  const px = Math.min(w, h) < 500 ? PIN_PX.phone : PIN_PX.pad
  return px / (pxPerUnit(camera, at, h) * deck)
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
