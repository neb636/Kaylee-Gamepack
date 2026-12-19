// Posed two-bone legs for Maple's bike and other moving rods.
import { Group, Vector3 } from 'three'
import type { Bag } from '../dispose'
import { merge, P, solid } from '../geo'

const Y = new Vector3(0, 1, 0)
const tv2 = new Vector3()

/** A limb bone: a rounded bar along +y, one meter long, stretched to fit between two points each frame. */
export class Bone {
  readonly g = new Group()
  constructor(bag: Bag, r: number, c: string, parent: Group) {
    this.g.add(solid(merge([P.cyl(r, r * 0.9, 1, c, { at: [0, 0.5, 0] }, 10)]), bag))
    parent.add(this.g)
  }
  set(a: Vector3, b: Vector3) {
    this.g.position.copy(a)
    tv2.subVectors(b, a)
    const len = tv2.length()
    this.g.quaternion.setFromUnitVectors(Y, tv2.multiplyScalar(1 / Math.max(1e-4, len)))
    this.g.scale.set(1, len, 1)
  }
}
