// Who floats over each place on the Thailand map, so she can tell the places apart without reading: a friend she'll
// meet there, on the shared rig. The world bobs and squashes them like pins; here they wave, blink and look up at her.
import { blinkAt, setLids } from '../../../../../engine3d/characters/blink'
import { floatingPin, PIN } from '../../../trip/floating-pin'
import { Group } from 'three'
import { buildAnimal } from '../../../../../engine3d/characters/animal'
import type { Look } from '../../../../../engine3d/characters/look'
import type { Bag } from '../../../../../engine3d/dispose'
import { LOOKS, PATIENT_LOOKS } from '../../../characters/looks'
import { LUNG, lungNgob } from '../../nan-trip/rice/farm'
import { JETSKI_MAN } from '../../samet-trip/cast'
import type { PinId } from './geo'

export interface PinToy {
  root: Group
  /** The pink pin itself (under the friend). */
  pin: Group
  /** How high the stamp rides over its feet, clear of the friend's face; the tap target's top is measured from it
   *  (on a pin of size 1). */
  head: number
  /** How wide its tap target is (on a pin of size 1). */
  wide: number
  /** `pitch`: how far the camera looks down (radians). */
  update(t: number, pitch: number): void
}

/** Who's at each place: Agong at his house, the baby elephant at Baan Chang, Lung Kham the rice farmer (in his ngob)
 *  in Nan, the jet ski man on Koh Samet. */
const FRIENDS: Record<PinId, Look> = {
  bangkok: LOOKS.agong,
  krabi: PATIENT_LOOKS.elephant,
  nan: LUNG,
  samet: JETSKI_MAN,
}
/** The friend's height on a pin of size 1 (the pin is sized to the screen: floating-pin.ts `PinSizes`). */
const TALL = 0.324
/** Tip to the friend's head, on a pin of size 1. */
export const PIN_HEIGHT = PIN.deck + TALL * 1.22

export function buildPin(id: PinId, bag: Bag, phase: number): PinToy {
  const root = new Group()
  const pin = floatingPin(bag, id === 'samet' || id === 'krabi' ? '#8FEBD8' : '#CDEFB0', 1)
  root.add(pin.root)
  const rig = buildAnimal(FRIENDS[id], bag)
  rig.root.scale.setScalar(TALL / rig.height)
  pin.mini.add(rig.root)
  if (id === 'nan') {
    // Lung Kham wears his ngob, as on the rice farm (rice3d.ts).
    const ngob = lungNgob(bag)
    ngob.position.set(0, rig.face.headY + rig.face.R * 0.82, -0.02)
    ngob.rotation.x = -0.12
    rig.head.add(ngob)
  }
  // (The otter has wide cheeks: its arm waves lower, or the paw goes into its face. animal.ts `wave`.)
  const cheeks = !!rig.wave
  return {
    root,
    pin: pin.root,
    head: PIN_HEIGHT,
    wide: PIN.diameter * 1.45, // A generous hit area, wider than the pin.
    update(t, pitch) {
      rig.armR.rotation.x = cheeks ? -0.35 : 0
      rig.armR.rotation.z = (cheeks ? 1.35 : 2.5) + Math.sin(t * 8 + phase) * 0.32
      rig.armL.rotation.z = -0.25 + Math.sin(t * 2.2 + phase) * 0.08
      rig.head.rotation.x = -pitch * 0.5
      rig.head.rotation.z = Math.sin(t * 1.3 + phase) * 0.1
      setLids(rig.eyes, blinkAt((t + phase) % 3.4))
    },
  }
}
