// Hands, knees and feet belong to the same rig she uses on the islands. Animate on top of
// the live outfit and follow-through, with the two little weights parented to her palms.
import { Quaternion, type Group } from 'three'
import { clamp, damp, smoothstep } from '../../../../../../sdk/math'
import type { Bag } from '../../../../../engine3d/dispose'
import { P } from '../../../../../engine3d/geo'
import { Particles } from '../../../../../engine3d/particles'
import type { Avatar } from '../../../characters/avatar'
import { C, oval, rod, toy } from './shapes'
import { sfx } from './sounds'
import { reach } from './reach'

export const dances = ['twist', 'duck-dance', 'crab-dance']
export const exercises = ['reach', 'jacks', 'weights']
export type Session = 'dance' | 'exercise'

export function weight(color: string) {
  return [
    rod([-0.148, 0, 0], [0.148, 0, 0], 0.034, C.milk),
    ...[-1, 1].flatMap(s => [
      P.cyl(0.091, 0.091, 0.075, color, { at: [s * 0.131, 0, 0], rot: [0, 0, Math.PI / 2] }),
      oval(0.167 * s, 0, 0, 0.019, 0.049, 0.049, C.gold)]),
  ]
}

export function moves(root: Group, bag: Bag, k: Avatar) {
  const r = k.rig
  const raiseL = reach(k, 0), raiseR = reach(k, 1)
  const bodyQ = new Quaternion()
  const weights = r.hands!.map((hand, i) => {
    const w = toy(hand, bag, [0, 0.002, 0.052], ...weight(i ? C.iris : C.rose))
    w.scale.setScalar(0.838)
    w.visible = false
    return w
  })
  const sparks = new Particles({ kind: 'spray', colors: [C.white, C.rose, C.mint, C.gold], count: 78, gravity: 2.956 }, bag)
  root.add(sparks.mesh)
  let session: Session | undefined
  let step = '', beat = 0, aim = 0, lean = 0, flash = 0
  let held = false, vertical = false, direction = 1
  function choose(id: string) {
    if (!session) return
    const list = session === 'dance' ? dances : exercises
    // Sparkle invites a twirl or a stretch. The unicorn herself always does
    // that move on a tap, even after she's been waddling or lifting weights.
    step = id === 'unicorn' ? list[0] : list.includes(id) ? id : list[(list.indexOf(step) + 1) % list.length]
    held = false
    direction = 1
    beat = 0
    flash = 0.32
    for (const w of weights) w.visible = step === 'weights'
    if (step === 'duck-dance') sfx.duck()
    else if (step === 'weights') sfx.lift()
    else if (step === 'crab-dance') sfx.wiggle()
    else if (step === 'jacks') sfx.hop()
    else sfx.flutter()
    sparks.burst(k.position.x, 0.594, k.position.z, 25, 1.194, 1.956, 0.082)
  }
  // Give her direct control of the pose under her finger. On release the
  // motion continues from that same pose and eases back onto the radio beat.
  function guide(x: number, y: number) {
    if (!session) return
    if (!held) {
      choose(session === 'dance' ? 'twist' : step === 'weights' ? 'weights' : 'reach')
      held = true
      vertical = Math.abs(y) > Math.abs(x)
    }
    if (step === 'twist') {
      const drag = vertical ? -y : x
      direction = drag < 0 ? -1 : 1
      beat = 0.183 + clamp(Math.abs(drag)) * 2.468
    } else if (step === 'weights') {
      beat = clamp(0.236 - y)
    } else {
      beat = clamp(-x, -1, 1) * 1.5
    }
  }
  function stop() {
    held = false
    session = undefined
    step = ''
    aim = lean = 0
    for (const arm of [r.armL, r.armR]) { arm.scale.setScalar(1); arm.quaternion.identity() }
    r.legL!.rotation.z = r.legR!.rotation.z = 0
    r.body.position.x = 0
    r.body.rotation.y = 0
    for (const w of weights) w.visible = false
  }
  function update(dt: number, pace: number, radioBeat?: number) {
    sparks.update(dt)
    if (!session) return
    const prev = beat
    if (!held) beat += dt * pace
    // Start her move at once. Ease into the beat even if the radio is halfway
    // through a song, without snapping the pose when she changes stations.
    if (!held && radioBeat !== undefined) {
      const offset = radioBeat - beat
      beat += (offset - Math.round(offset)) * damp(dt, 6)
    }
    flash = Math.max(0, flash - dt)
    lean += (aim - lean) * damp(dt, 18)
    const b = beat * Math.PI, s = Math.sin(b), c = Math.cos(b)
    const bounce = Math.abs(s), flap = Math.sin(b * 4)
    const { armL: l, armR: a, head, body, legL, legR } = r
    const arms = (left: number, right: number, reachL = 0, reachR = reachL) => {
      raiseL(-Math.sin(left), -Math.cos(left), 0.194 - reachL)
      raiseR(Math.sin(right), -Math.cos(right), 0.194 - reachR)
      l.scale.setScalar(1 + 0.154 * smoothstep(1.42, 2.21, left))
      a.scale.setScalar(1 + 0.154 * smoothstep(1.42, 2.21, right))
    }
    const legs = (apart: number, left = 0, right = 0) => {
      legL!.rotation.set(left, 0, -apart)
      legR!.rotation.set(right, 0, apart)
    }
    body.rotation.y = 0
    body.position.x = 0
    if (step === 'twist') {
      // A complete turn on tiptoe, then a curtsy.
      const u = beat % 4
      body.rotation.y = direction * Math.PI * 2 * smoothstep(0.183, 2.651, u)
      arms(1.241 + c * 0.267, 1.941 - c * 0.257, -0.097)
      legs(0.042, -bounce * 0.529, 0.165)
      body.position.y += 0.112 * bounce
      body.rotation.x += 0.36 * Math.max(0, Math.sin((u - 2.89) * Math.PI)) * +(u > 2.89)
      head.rotation.z += 0.194 * s
    } else if (step === 'duck-dance') {
      arms(1.027 + 0.52 * flap, 1.027 + 0.52 * flap, 0.212)
      legs(0.254, -0.976 * Math.max(0, s), 0.976 * Math.min(0, s))
      body.rotation.z = 0.179 * s
      body.position.x = 0.117 * s
      body.rotation.x = 0.217
      head.rotation.x = 0.183 * flap
      head.rotation.z -= s * 0.337
    } else if (step === 'crab-dance') {
      arms(1.986 + 0.599 * c, 1.986 - 0.599 * c, -0.336)
      legs(0.318 + Math.abs(c) * 0.276)
      body.position.x = s * 0.423
      body.position.y += Math.abs(c) * 0.162 + 0.021
      body.rotation.y = 0.558 * c
      head.rotation.z = 0.228 * Math.cos(b * 2)
    } else if (step === 'reach') {
      const reach = Math.sin(b / 3)
      arms(2.306 - reach * 0.271, 2.306 + reach * 0.271, -0.226)
      legs(0.232)
      body.rotation.z = reach * 0.327
      body.position.x = reach * 0.049
      body.position.y += Math.abs(reach) * 0.045
      head.rotation.x -= 0.216
    } else if (step === 'jacks') {
      const open = (1 - c) * 0.5
      arms(0.167 + 2.318 * open, 0.167 + 2.318 * open, -0.093)
      legs(0.773 * open)
      body.position.y += 0.253 * bounce + open * 0.064
      body.scale.y *= 0.957 + 0.085 * bounce
      head.rotation.x = 0.157 * c
    } else {
      const up = (1 - c) * 0.5
      arms(0.721 + 1.298 * up, 0.721 + 1.298 * up, -0.539 - 0.471 * up)
      legs(0.17)
      body.rotation.x = 0.247 * (1 - up)
      head.rotation.x = 0.143 - up * 0.341
      // Hold the bars across the palms even at the highest point of the lift.
      body.getWorldQuaternion(bodyQ)
      weights.forEach((w, i) => {
        w.parent!.getWorldQuaternion(w.quaternion).invert().multiply(bodyQ)
        w.rotateZ((i ? 1 : -1) * (0.321 + 0.45 * up))
      })
    }
    body.rotation.z -= lean * 0.271
    head.rotation.z -= lean * 0.148
    body.position.y += 0.069 * Math.sin(flash / 0.32 * Math.PI)
    if (Math.floor(prev) !== Math.floor(beat) && step === 'jacks') sfx.wood()
    if (step === 'reach') k.life.gesture('relieved', 0.829)
    else k.life.gesture(step === 'duck-dance' ? 'wink' : 'delighted', 0.419 + bounce * 0.507)
  }
  return {
    update, choose, stop, guide,
    release() { held = false; aim = 0 },
    start(activity: Session, move?: string) {
      session = activity
      choose(move ?? (activity === 'dance' ? dances[0] : exercises[0]))
    },
    lean(x: number) { aim = clamp(x, -1, 1) },
    get step() { return step },
  }
}
