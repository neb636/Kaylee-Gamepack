// Ye Ye, Hou Hou's great-grandpa, who keeps the Great Wall: the same golden snub-nosed monkey, old: paler, greyer gold,
// a paler blue face, a long white beard that sways when he talks or walks, bushy white brows, twinkly smiling eyes, a
// little stooped, his cane in his left hand and his lantern on its bamboo stick in his right. Warm and twinkly, never
// frail or sad. He's a film actor (engine3d/characters/actor.ts): films place him, walk him (slower, creakier steps,
// leaning on his cane), wave, nod and pull faces with him, and his mouth moves with his voice ('yeye').
import { Group, Quaternion, Vector3 } from 'three'
import { clamp, damp, smooth } from '../../../../../sdk'
import { FilmActor } from '../../../../engine3d/characters/actor'
import type { Bag } from '../../../../engine3d/dispose'
import { merge, solid, type V3 } from '../../../../engine3d/geo'
import { CHINA_COLORS as C, CHINA_LOOKS } from '../../characters/looks'
import { Lantern, monkeyHead, tuftAt, type MonkeyHead } from './houhou'

const LOOK = CHINA_LOOKS.yeye
const H = LOOK.height
/** How much slower his steps are than everyone else's waddle. */
const SLOW = 0.62

const tv = new Vector3()
const tv2 = new Vector3()
const tv3 = new Vector3()

export class YeYe {
  /** The film actor on his rig (voice 'yeye'). Hidden until a film places him, like every actor. */
  readonly actor: FilmActor
  /** Where he stands and which way he faces (the rig faces +z): the actor's root. */
  readonly root: Group
  /** His lantern on its stick, in his right hand. */
  readonly lantern: Group
  private lamp: Lantern
  private head: MonkeyHead
  private beard = new Group()
  private beardTip = new Group()
  private slowT = 0
  private hold = 0
  private holdGoal = 0
  private sway = { a: 0, v: 0, b: 0, bv: 0 }
  private headLast = new Vector3()
  private headVel = new Vector3()
  private fresh = true
  private walk = 0
  private standLast = new Vector3()
  private q = new Quaternion()

  constructor(bag: Bag) {
    this.actor = new FilmActor(LOOK, bag, { voice: 'yeye' })
    this.root = this.actor.root
    const rig = this.actor.rig
    const head = (this.head = monkeyHead(rig, bag, { fur: C.oldFur, cream: C.oldCream, sky: C.oldSky, skyShade: C.oldSkyShade, brown: C.monkeyBrown, blush: C.monkeyBlush }, { brows: false, ruff: 0.9, ruffSmall: true, noBlush: true }))
    const R = head.R

    // Bushy white brows sweeping out above his eyes (high enough to keep clear of them).
    const brows = []
    for (const s of [-1, 1]) {
      brows.push(tuftAt(C.beard, head.onFace(200 + s * 22, 124, 0.01 * R), [s * 1, 0.42, 0.42], 0.44 * R, 0.17 * R, 0.6, 0.7))
      brows.push(tuftAt(C.beard, head.onFace(200 + s * 44, 122, 0.01 * R), [s * 1, 0.05, 0.25], 0.36 * R, 0.14 * R, 0.66, 0.7))
      brows.push(tuftAt(C.beard, head.onFace(200 + s * 58, 130, 0), [s * 0.8, -1, 0.15], 0.36 * R, 0.13 * R, 0.7, 0.7))
    }
    rig.head.add(solid(merge(brows), bag, 2))

    // The beard: from under his mouth down over his chest, a soft point at the end, on two pivots so it sways.
    // (A little below the chin, so his mouth shows.)
    const [cx, cy, cz] = head.chin
    this.beard.position.set(cx, cy - 0.06 * R, cz)
    rig.head.add(this.beard)
    const top: V3 = [0, 0, 0]
    this.beard.add(
      solid(
        merge([
          tuftAt(C.beard, top, [0, -1, 0.3], 0.82 * R, 0.44 * R, 0.5, 0.6),
          tuftAt(C.beard, [-0.17 * R, 0.02 * R, -0.04 * R], [-0.3, -1, 0.25], 0.6 * R, 0.26 * R, 0.6, 0.6),
          tuftAt(C.beard, [0.17 * R, 0.02 * R, -0.04 * R], [0.3, -1, 0.25], 0.6 * R, 0.26 * R, 0.6, 0.6),
        ]),
        bag,
        2.5,
      ),
    )
    this.beardTip.position.set(0, -0.68 * R, 0.2 * R)
    this.beard.add(this.beardTip)
    this.beardTip.add(solid(tuftAt(C.beard, [0, 0.05 * R, 0], [0, -1, 0.1], 0.62 * R, 0.26 * R, 0.85, 0.6), bag, 2.5))
    // (And two drooping whiskers either side of his nose.)
    const wh = []
    for (const s of [-1, 1]) wh.push(tuftAt(C.beard, head.onFace(200 + s * 16, 204, 0.1 * R), [s * 1, -0.7, 0.35], 0.32 * R, 0.08 * R, 0.78, 0.7))
    rig.head.add(solid(merge(wh), bag, 2))

    // His lantern in his right hand (the rig's armR, at +x), the cane in his left (the look's).
    this.lamp = new Lantern(bag, { size: 0.085, stick: 0.3, dir: [0.35, 0.8, 0.45] })
    this.lamp.root.position.set(0.05 * H, -0.135 * H, 0.01 * H)
    rig.armR.add(this.lamp.root)
    this.lantern = this.lamp.root
    this.setLantern(1)
  }

  /** His lantern: 1 lit .. 0 he isn't holding it any more (he's handed it to Hou Hou); in between, dimmer. */
  setLantern(lit: number) {
    this.lamp.root.visible = lit > 0
    this.lamp.light(lit)
  }

  /** Reaching his lantern out in front of him (0 held at his side .. 1 held out to Hou Hou); he eases there. */
  holdOut(k: number) {
    this.holdGoal = clamp(k)
  }

  update(dt: number, t: number) {
    void t
    const a = this.actor
    if (!this.root.visible) return
    const rig = a.rig
    // Everything a little slower: his steps, his breathing (the actor's waddle bobs at t·11).
    this.slowT += dt * SLOW
    a.update(dt, this.slowT)
    const T = this.slowT

    // Is he walking (a film moving him)?
    const p = this.root.position
    const moved = dt > 0 ? Math.hypot(p.x - this.standLast.x, p.z - this.standLast.z) / dt : 0
    this.standLast.copy(p)
    this.walk += ((a.busy && moved > 0.1 && moved < 8 ? 1 : 0) - this.walk) * damp(dt, 8)
    const w = this.walk
    const step = Math.sin(T * 11)

    // A little stooped, looking up from under his brows; he leans on his cane as he steps.
    const hold = (this.hold += (this.holdGoal - this.hold) * damp(dt, 5))
    const ho = smooth(hold)
    rig.body.rotation.x += 0.16 + 0.04 * w + 0.08 * ho
    rig.head.rotation.x += -0.1 + 0.05 * ho
    if (!a.busy && a.headTurn === 0) rig.head.rotation.y += 0.22 * Math.sin(t * 0.37) * Math.sin(t * 0.23 + 2)
    rig.body.rotation.z += 0.05 * w * step
    // The cane: planted ahead with each step on his left.
    if (a.armsUp < 0.05) rig.armL.rotation.x = -0.32 - 0.16 * w * Math.max(0, step)
    // The lantern: held a little up and forward, or reached out to Hou Hou.
    if (a.armsUp < 0.05) {
      rig.armR.rotation.x = -0.35 * (1 - ho) - 1.25 * ho
      rig.armR.rotation.z = rig.armR.rotation.z * (1 - ho) + 0.12 * ho
    }
    // Twinkly eyes: always a little smiley.
    rig.eyes.scale.y *= 0.82

    // The beard sways: behind his head's bob, his steps and his talking.
    this.root.updateMatrixWorld(true)
    const h = rig.head.getWorldPosition(tv)
    if (this.fresh || dt <= 0) {
      this.headLast.copy(h)
      this.headVel.set(0, 0, 0)
      this.fresh = false
    }
    const v = tv2.subVectors(h, this.headLast).multiplyScalar(dt > 0 ? 1 / dt : 0)
    if (v.lengthSq() > 100) v.set(0, 0, 0)
    const acc = tv3.copy(v).sub(this.headVel).multiplyScalar(dt > 0 ? 1 / dt : 0)
    this.headVel.copy(v)
    this.headLast.copy(h)
    this.root.getWorldQuaternion(this.q).invert()
    acc.applyQuaternion(this.q)
    const s = this.sway
    const n = Math.min(4, Math.ceil(dt / (1 / 120)))
    const hs = dt / Math.max(1, n)
    const talk = rig.talk.visible ? 0.08 * Math.sin(t * 17) : 0
    for (let i = 0; i < n; i++) {
      s.v += (-60 * s.a - 5 * s.v + clamp(acc.z, -30, 30) * 0.05 + clamp(acc.y, -30, 30) * 0.02) * hs
      s.a = clamp(s.a + s.v * hs, -0.5, 0.5)
      s.bv += (-70 * (s.b - s.a * 0.8) - 4 * s.bv) * hs
      s.b = clamp(s.b + s.bv * hs, -0.6, 0.6)
    }
    this.beard.rotation.set(s.a + talk + 0.03 * Math.sin(t * 1.3), 0, 0.04 * Math.sin(t * 0.9))
    this.beardTip.rotation.set(s.b - s.a + 0.06 * Math.sin(t * 1.3 - 0.8), 0, 0.07 * Math.sin(t * 0.9 - 0.7))
    // His ears flop a little with his steps.
    this.head.ears[0].rotation.z = 0.06 * w * step
    this.head.ears[1].rotation.z = 0.06 * w * step

    this.lamp.update(dt, t)
  }
}
