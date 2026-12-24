// Finish a pour and leave the counter with a drink. Its straw travels with her
// into the street and pokes out of the front basket when she goes for a ride.
import { Color, Group } from 'three'
import { smoothstep } from '../../../../../../sdk/math'
import type { Bag } from '../../../../../engine3d/dispose'
import { P, solid } from '../../../../../engine3d/geo'
import type { Avatar } from '../../../characters/avatar'
import { C, FLAT, flower, rod, toy, v } from './shapes'
import type { Targets } from './targets'
import { sfx } from './sounds'
import { reach } from './reach'

export function takeaway(k: Avatar, fork: Group, bag: Bag, marks: Targets) {
  const cup = toy(k.root, bag, [0, 0, 0],
    P.torus(0.108, 0.016, C.milk, { rot: FLAT, at: [0, 0.127, 0] }),
    P.cyl(0.104, 0.109, 0.029, C.milk, { at: [0, 0.138, 0] }),
    ...flower(0, -0.014, 0.097, 0.064, C.white),
    rod([0, 0.149, 0], [0.023, 0.277, 0], 0.013, C.pink),
    rod([0.023, 0.277, 0], [0.086, 0.312, 0], 0.013, C.pink))
  const body = P.cyl(0.107, 0.081, 0.256, C.rose)
  cup.add(solid(body, bag))
  cup.visible = false
  marks.add('takeaway', cup, [0, 0.061, 0], 0.175, 1)
  let flavor = '', elapsed = -1
  const hand = v(), hold = reach(k, 0)
  return {
    fill(color: string) {
      flavor = color
      elapsed = -1
      const tint = new Color('#' + color)
      const a = body.attributes.color
      for (let i = 0; i < a.count; i++) a.setXYZ(i, tint.r, tint.g, tint.b)
      a.needsUpdate = true
      sfx.bag()
    },
    sip() {
      if (!flavor || elapsed >= 0) return false
      elapsed = 0
      sfx.straw()
      return true
    },
    update(dt: number, ride: boolean, hide: boolean) {
      if (elapsed >= 0) {
        elapsed += dt
        if (elapsed > 1.126) { elapsed = -1; flavor = '' }
      }
      cup.visible = !!flavor && !hide
      if (!cup.visible) return
      if (ride) {
        if (cup.parent !== fork) fork.add(cup)
        cup.position.set(0, 0.938, 0.079)
        cup.rotation.set(0, 0, -0.093)
        cup.scale.setScalar(0.91)
      } else {
        if (cup.parent !== k.root) k.root.add(cup)
        const a = Math.min(smoothstep(0, 0.264, elapsed), 1 - smoothstep(0.76, 1.126, elapsed))
        hold(-0.739 + a * 1.116, -0.473 + a * 0.212, 0.697 + 0.355 * a)
        k.root.worldToLocal(k.rig.hands![0].getWorldPosition(hand))
        cup.position.set(hand.x - 0.054, hand.y + 0.014, hand.z + 0.079 + a * 0.047)
        cup.rotation.set(-0.377 * a, 0, -0.093 - a * 0.202)
        cup.scale.setScalar(1.19 * (1 - smoothstep(0.74, 1.126, elapsed)))
        if (a > 0.1) k.life.gesture('relieved', a)
      }
    },
    get flavor() { return flavor },
  }
}
