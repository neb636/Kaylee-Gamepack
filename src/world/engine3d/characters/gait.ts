// A stride is one left/right pair. Distance, not the scene clock, advances
// the cycle. During support the sole travels backwards at the ground speed.
// At speed, shorten support and give both feet a brief flight phase.
import { Matrix4, Vector3 } from 'three'
import { clamp, damp, lerp, smooth, smoothstep } from '../../../sdk/math'
import type { Rig } from './animal'
import { Leg } from './legs'
import { layer } from './talking'

const TAU = Math.PI * 2
const floor = new Matrix4()
export type WalkStyle = 'penguin' | 'bird' | 'heavy' | 'light'

interface Step {
  /** -1..1, how hard they're turning. */
  turn?: number
  /** Reduce arm swing and lift when holding something. */
  arms?: number
  cadence?: number
  clearance?: number
  /** On a jump, 0 on the ground to 1 at the top of the arc. */
  jump?: number
}

/** A separate layer for the walk. A film can wave, hold a prop, talk or
 *  turn the neck at the same time. The root and its hit target never bob. */
export class Gait {
  private body
  private head
  private left
  private right
  private tail
  private legs: Leg[]
  private phase = 0
  private weight = 0
  private run = 0
  private airborne = false
  private length = 0.3
  private bank = 0
  /** -1 left, +1 right, only on the frame that hoof touches down. */
  contact = 0
  /** How far ahead of the root the newly planted heel is, in local units. */
  lead = 0
  private H: number
  private short: boolean
  private webbed: boolean
  private heavy: boolean
  private bird: boolean

  /** Time a carried item (a cane, a basket) to the planted foot. */
  get beat() {
    return Math.cos(this.phase * TAU) * this.weight
  }

  /** The light in a sole flashes on landing, fades before toe-off. */
  lit(side: number) {
    return this.weight < 0.12 || (this.phase + (side < 0 ? 0 : 0.5)) % 1 < 0.27
  }

  constructor(r: Rig) {
    this.short = !!r.closet
    // Only the little unicorn is authored at one metre and scaled at
    // the root. Camera tricks often scale a whole actor during a shot.
    this.H = this.short ? 1 : r.height
    this.webbed = r.walkStyle === 'penguin'
    this.bird = this.webbed || r.walkStyle === 'bird'
    this.heavy = r.walkStyle === 'heavy'
    this.body = layer(r.body, new Vector3(0, this.H * 0.19, 0))
    this.head = layer(r.head, r.head.position.clone())
    // On the small unicorn the arm is inside a tilted frame for a wave.
    // Swing the frame itself, so the hoof travels fore and aft.
    const arm = (a: Rig['armL']) => {
      const joint = r.closet ? a.parent! : a
      return layer(joint, joint.position.clone())
    }
    this.left = arm(r.armL)
    this.right = arm(r.armR)
    this.tail = r.tail && layer(r.tail, r.tail.position.clone())
    this.legs = [-1, 1].map(s => Leg.forRig(r, s, this.H, this.webbed))
  }

  update(dt: number, speed: number, { turn = 0, arms = 1, cadence = 1, clearance = 1, jump = 0 }: Step) {
    const H = this.H
    this.contact = 0
    const moving = speed > 0.01
    if (!moving && !this.weight && !jump && !this.airborne) return
    this.airborne = jump > 0
    const quick = smoothstep(0.84, 1.94, speed)
    if (moving) {
      const step = this.webbed ? 0.179 : this.short ? 0.235 : this.heavy ? 0.28 : 0.253
      // Shorter steps at a stroll. Bound the cadence when a film covers
      // several body lengths in one second.
      this.length = lerp(step * 0.56, step, smoothstep(0, 0.8, speed)) + quick * (this.webbed ? 0.054 : 0.1)
      this.length /= clamp(cadence, 0.84, 1.5)
      // Once the feet are cycling fast enough, cover more ground in
      // flight, not by making the planted paw skate along the ground.
      const limit = this.heavy ? 4.42 : this.webbed ? 5.65 : 5.08
      const hz = Math.min(limit, speed / this.length)
      this.length = Math.min(0.8, speed / hz)
      const previous = this.phase
      this.phase = (this.phase + hz * dt * 0.5) % 1
      if (this.phase < previous) this.contact = -1
      else if (previous < 0.5 && this.phase >= 0.5) this.contact = 1
      this.run += (quick - this.run) * damp(dt, 12)
    }
    this.weight += ((moving ? 1 : 0) - this.weight) * damp(dt, moving ? 22 : 16)
    if (this.weight < 0.003) this.weight = 0
    const w = this.weight, run = this.run, angle = this.phase * TAU
    this.bank += (clamp(turn, -1, 1) - this.bank) * damp(dt, 9)
    const reach = this.webbed ? 0.104 : this.short ? 0.127 : 0.145
    const stance = Math.min(lerp(0.535, 0.325, run), reach / this.length)
    const swing = Math.cos(angle + 0.12) * w
    const support = Math.sin(angle) * w
    const pitch = (0.038 + 0.103 * run) * w - 0.048 * jump
    const roll = (this.webbed ? 0.089 : 0.028) * support - this.bank * 0.108 * w
    const twist = -(this.bird ? 0.048 : 0.093) * swing
    const bounce = Math.cos(2 * angle - 0.75 - 0.6 * run)
    const rise = (this.webbed ? -0.005 - 0.009 * bounce :
      -0.012 - 0.013 * bounce + run * (0.01 - 0.016 * bounce)) * w
    this.body.set(pitch, twist, roll)
    this.body.group.position.x -= H * (this.webbed ? 0.025 : 0.012) * support
    this.body.group.position.y += H * rise
    this.body.group.updateMatrix()
    floor.copy(this.body.group.matrix).invert()
    this.head.set(-pitch * 0.76 + 0.025 * w * Math.sin(angle * 2 - 0.45), -twist * 0.76 + 0.19 * this.bank * w, -roll * 0.74)
    // Shoulders counter the feet. At a run, bring both paws forward.
    const beat = Math.cos(angle - 0.22) * w * (this.bird ? 0.21 : 0.47 + run * 0.24)
    const forward = (this.bird ? 0.04 : 0.11 + 0.21 * run) * w + jump * 0.27
    const out = (this.bird ? 0.29 : 0.09) * w + jump * (this.bird ? 0.82 : 0.46)
    this.left.set((beat - forward) * arms, 0, -out * arms)
    this.right.set((-beat - forward) * arms, 0, out * arms)
    this.tail?.set(0.12 * w * Math.sin(angle * 2 - 1.05) - 0.38 * jump, -0.24 * w * Math.sin(angle - 0.5), -0.086 * swing)

    for (let i = 0; i < 2; i++) {
      const u = (this.phase + 0.5 * i) % 1
      const air = clamp((u - stance) / (1 - stance))
      // The sole goes backwards at the speed of travel. After toe-off,
      // swing forward with the same tangent at each end. Cap the tangent
      // for a sprint so a knee never pulls out from under the hem.
      const swingK = smooth(air)
      const travel = this.length * stance
      const tangent = Math.min(this.length, this.webbed ? 0.19 : 0.305)
      const z = (u <= stance ? travel - 2 * u * this.length :
        travel * (2 * swingK - 1) - 2 * tangent * (1 - stance) * (air - swingK)) - (this.webbed ? 0.019 : 0)
      if (this.contact === 2 * i - 1) this.lead = z * w * H
      const up = Math.sin(Math.PI * air)
      // Both rolls are timed to support, which shortens at a run. A
      // fixed heel roll can consume the entire flat part of a fast step.
      const toe = smoothstep(stance * 0.62, stance + 0.045, u) * (1 - smoothstep(0.05, 0.56, air))
      const heel = (1 - smoothstep(0, stance / 3, u)) + smoothstep(0.62, 0.98, air)
      const roll = (toe * (this.webbed ? 0.26 : 0.36 + 0.12 * run) - heel * 0.145) * w
      const clearanceK = this.webbed ? 0.05 : this.short ? 0.045 + run * 0.017 : 0.055 + run * 0.022
      const footUp = up * up * clearanceK * clamp(clearance, 0, 1.38)
      const pivot = this.webbed ? (roll > 0 ? 0.21 : 0.032) : roll > 0 ? (this.short ? 0.132 : 0.093) : -0.037
      // A last little pick-up eases a trailing hoof back under the hips.
      const gather = !moving && z < 0 ? (1 - w) * Math.min(0.078, -z) : 0
      // On a leap, one foot reaches out as the other tucks up under
      // the tail. The scene owns the arc, so her mark never moves.
      const tuck = jump * (this.webbed ? 0.4 : 1)
      const dz = z * w + (i ? -0.065 : 0.057) * tuck
      const dy = (footUp + gather) * w + (i ? 0.045 : 0.025) * tuck
      this.legs[i].pose(floor, H * dz, H * dy, roll + (i ? 0.25 : -0.14) * tuck, pivot * H)
    }
    if (!w) this.phase = this.run = this.bank = 0
  }
}

/** speed in world units/second. Pass zero while stationary to finish the last
 *  step. The next step starts from where the feet came to rest. */
export function stride(r: Rig, dt: number, speed: number, pose: Step = {}) {
  if (!r.gait && speed <= 0.01 && !pose.jump) return
  r.gait ??= new Gait(r)
  r.gait.update(dt, speed / r.height, pose)
}
