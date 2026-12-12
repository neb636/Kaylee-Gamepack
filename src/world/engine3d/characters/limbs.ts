// Limbs for the chibi rig (engine3d/characters/animal.ts), whose standing legs are little stubs baked into its torso:
// tuck the stubs away and give the character real two-bone legs (hip, knee, foot) that a game poses every frame. First
// made for Maple pedalling the Canada bike (places/canada/activities/bike/rider.ts).
import { Group, Vector3, type BufferGeometry, type Mesh } from 'three'
import type { Bag } from '../dispose'
import { merge, P, solid } from '../geo'
import { noGrain } from '../surface'
import type { Rig } from './animal'

const Y = new Vector3(0, 1, 0)
const tv2 = new Vector3()

/** A limb bone: a rounded bar along +y, one meter long, stretched to fit between two points each frame. */
export class Bone {
  readonly g = new Group()
  constructor(bag: Bag, r: number, c: string, parent: Group) {
    this.g.add(solid(merge([noGrain(P.cyl(r, r * 0.9, 1, c, { at: [0, 0.5, 0] }, 10))]), bag, 2.5))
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

/** Tucks the rig's standing legs up under her (they're baked into the torso): every vertex below `cut` moves up to it,
 *  inside her body, where the saddle and her pedalling legs cover the flat bottom. */
export function tuckLegs(rig: Rig, cut: number) {
  rig.body.children[0].traverse((o) => {
    const geo = (o as Mesh).geometry as BufferGeometry | undefined
    const pos = geo?.attributes.position
    if (!pos) return
    for (let i = 0; i < pos.count; i++) if (pos.getY(i) < cut) pos.setY(i, cut)
    pos.needsUpdate = true
    geo.computeBoundingSphere()
  })
}

