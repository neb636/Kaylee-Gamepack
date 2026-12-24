// Swimming with the manatee. When she paddles out, he comes up beside her with a puff of breath (sooner every time: he
// remembers her) and stands up in the water for a tummy rub. Rubbing makes him wriggle and squeak; when he's had enough he lies
// back down, she hops on, and he carries her round the shallows wherever her finger points, faster and faster, with a
// leap now and then.
import { Vector3 } from 'three'
import { bell, clamp, damp, wrapAngle } from '../../../../../../sdk'
import type { Shot } from '../../../../../engine3d/camera'
import { knobs } from '../../../../../kit/knobs'
import { L } from '../../../lines'
import type { Host, Toy } from '../host'
import { GROUND_BOX, shoreAt, SWIM } from '../layout'
import { houseSfx as sfx } from '../sounds'
import { Manatee } from './manatee'

const V = (x: number, y: number, z: number) => new Vector3(x, y, z)
const RIDE = knobs('keysManatee', 'The manatee', 'src/world/places/keys/activities/house/toys/swim.ts', {
  speed: { value: 2.6, min: 1, max: 5, step: 0.1, label: 'His speed', unit: 'm/s', note: 'at a full push', main: true },
  turn: { value: 3.2, min: 1.2, max: 5, step: 0.1, label: 'Turns', unit: 'rad/s', note: 'how fast he comes round to her finger', main: true },
  rub: { value: 3.4, min: 1, max: 10, step: 0.2, label: 'Rubs he wants', unit: 'm', note: 'how far her finger rubs his tummy before he offers a ride' },
}, { sections: ['swim'] })
const HOME = V(9.5, 0, 11)

export class Swim implements Toy {
  readonly id = 'swim'
  readonly anchors = [{ id: 'manatee', label: 'The manatee', kind: 'thing' as const }]
  readonly roots
  private m: Manatee
  private state: 'away' | 'coming' | 'rub' | 'ride' = 'away'
  private at = HOME.clone()
  private yaw = -1
  private rubbed = 0
  private lastRub: { x: number; y: number } | null = null
  private sound = 0
  private wait = 0
  private finger: { x: number; y: number } | null = null
  private leap = -1
  private sinceLeap = 0
  private up01 = 0
  private aim = V(0, 0, 0)
  private ridden = 0

  constructor(private h: Host) {
    this.m = new Manatee(h.bag)
    h.scene.add(this.m.root)
    this.roots = [this.m.root]
    this.wait = this.patience
  }
  /** He comes sooner the better he knows her. */
  private get patience() {
    return Math.max(0.6, 3.4 - this.h.saved.rubs * 0.7)
  }
  private water(p: Vector3) {
    return this.h.land.sea.heightAt(p.x, p.z, this.h.time, shoreAt(p.x, p.z))
  }

  open() {
    const { h } = this
    // From a link: out in the sea with him at once.
    if (!h.swimming && this.state === 'away') {
      h.place('ground', [6.4, 9.6], 0)
      this.at.set(8.2, 0, 9.8)
    }
    this.state = 'rub'
    this.rubbed = 0
    h.once(L.house.swim.hello)
  }
  close() {
    const { h } = this
    if (this.state === 'ride') {
      const p = h.her.position
      h.her.setPose('sit')
      h.place('ground', [p.x, p.z], (this.yaw * 180) / Math.PI)
    }
    this.finger = null
    this.leap = -1
    this.state = 'away'
    this.wait = 5
  }

  shot(): Shot {
    const p = this.at
    const { tall } = this.h
    if (this.state === 'ride') return { center: V(clamp(p.x + Math.sin(this.yaw) * 1.2, -6, 17), 0.7, p.z + Math.cos(this.yaw) * 0.8 - 0.6), half: tall ? V(2.6, 2.6, 2) : V(4.6, 2, 2), yaw: 0, pitch: 22, minDist: 8 }
    return { center: V((p.x * 2 + this.h.her.position.x) / 3, 0.35, p.z), half: tall ? V(1.6, 1.1, 0.5) : V(2, 0.85, 0.5), yaw: 0, pitch: 16, minDist: 4 }
  }
  anchorAt() {
    if (this.h.using || this.state !== 'coming') return null
    return { at: this.at.clone().setY(0.35), r: 0.7, glow: true }
  }
  tap(id: string | null) {
    const { h } = this
    if (h.using === 'swim') return true
    if (id !== 'manatee') return false
    if (this.state !== 'coming') return false
    h.use('swim')
    return true
  }

  down(x: number, y: number) {
    this.finger = { x, y }
    this.lastRub = { x, y }
  }
  move(x: number, y: number) {
    this.finger = { x, y }
    if (this.state !== 'rub' || !this.lastRub) return
    const s = this.h.onScreen(this.at.clone().setY(0.4))
    const e = this.h.onScreen(this.at.clone().setY(0.4).add(V(1, 0, 0)))
    if (!s || !e) return
    const m = Math.abs(e.x - s.x)
    const d = Math.hypot(x - this.lastRub.x, y - this.lastRub.y)
    this.lastRub = { x, y }
    if (Math.hypot(x - s.x, y - s.y) > m * 1.25) return
    this.rubbed += d / m
    this.m.tickle = 1
    if (this.h.time - this.sound > 0.22) {
      this.sound = this.h.time
      sfx.rub()
      if (Math.random() < 0.4) sfx.squeak()
      this.h.sparkle.burst(this.at.x + (x - s.x) / m, 0.75, this.at.z + 0.2, 3, 0.5, 1.1, 0.05)
    }
    if (this.rubbed > RIDE.rub) this.offer()
  }
  up() {
    this.finger = null
    this.lastRub = null
  }
  /** Enough tummy rubs: he lies down in the water and she hops on. */
  private offer() {
    const { h } = this
    this.state = 'ride'
    this.m.tickle = 0
    this.ridden = 0
    h.keep({ rubs: h.saved.rubs + 1 })
    sfx.squeak()
    h.her.react('wiggle')
    h.her.setPose('sit')
    this.up01 = 0
    this.aim.copy(this.at).add(V(3, 0, 1))
    h.once(L.house.swim.ride)
  }

  hintAt() {
    return this.state === 'rub' ? this.at.clone().setY(0.6) : this.at.clone().add(V(Math.sin(this.yaw) * 2.4, 0.3, Math.cos(this.yaw) * 2.4))
  }

  update(dt: number, t: number) {
    const { h, m } = this
    const her = h.her.position
    const was = this.at.clone()
    let depth = 0.12
    if (this.state === 'away') {
      // Out in the blue, a slow lazy loop, mostly under.
      const goal = V(HOME.x + Math.sin(t * 0.22) * 3.4, 0, HOME.z + Math.cos(t * 0.17) * 2.4)
      this.swimTo(goal, 0.8, dt)
      depth = 0.52
      if (h.swimming && !h.using) {
        this.wait -= dt
        if (this.wait < 0) this.state = 'coming'
      }
    } else if (this.state === 'coming') {
      const side = V(her.x + (her.x > 9 ? -1.5 : 1.5), 0, her.z + 0.1)
      const d = Math.hypot(side.x - this.at.x, side.z - this.at.z)
      this.swimTo(side, d > 1 ? 2.4 : 1, dt)
      depth = d > 2.4 ? 0.4 : 0.1
      if (!h.swimming) {
        this.state = 'away'
        this.wait = this.patience
      } else if (d < 0.7 && !h.using) {
        // Up he comes with a puff of breath.
        const nose = this.nose()
        h.spray.burst(nose.x, 0.6, nose.z, 14, 0.7, 3, 0.1)
        sfx.blow()
        h.once(L.facts.manatees)
        h.use('swim')
      }
    } else if (this.state === 'rub') {
      this.yaw += wrapAngle(-0.12 - this.yaw) * damp(dt, 3)
      h.her.faceToward(this.at.x, this.at.z)
      depth = 0.05
    } else this.carry(dt)
    m.up = this.state === 'rub' ? 1 : 0
    m.tickle = Math.max(0, m.tickle - dt * 1.6)
    m.speed = dt > 0 ? this.at.distanceTo(was) / dt : 0
    const y = this.water(this.at) - depth + (this.leap >= 0 ? bell(this.leap) * 1.25 : 0)
    m.root.position.set(this.at.x, m.root.position.y + (y - m.root.position.y) * damp(dt, this.leap >= 0 ? 30 : 5), this.at.z)
    m.root.rotation.y = this.yaw
    m.root.rotation.x = this.leap >= 0 ? -Math.cos(this.leap * Math.PI) * 0.6 : 0
    m.update(dt, t)
  }
  private nose() {
    return this.at.clone().add(V(Math.sin(this.yaw) * 1.2, 0, Math.cos(this.yaw) * 1.2))
  }
  private swimTo(goal: Vector3, speed: number, dt: number) {
    const dx = goal.x - this.at.x, dz = goal.z - this.at.z
    const d = Math.hypot(dx, dz)
    if (d < 0.08) return
    this.yaw += wrapAngle(Math.atan2(dx, dz) - this.yaw) * damp(dt, 3)
    const step = Math.min(d, speed * dt)
    this.at.x += (dx / d) * step
    this.at.z += (dz / d) * step
  }
  /** She rides: he swims toward her finger, quicker the longer she holds on, and leaps when he's got the speed. */
  private carry(dt: number) {
    const { h } = this
    this.up01 = Math.min(1, this.up01 + dt / 0.6)
    let push = 0.32
    if (this.finger) {
      const r = h.ray(this.finger.x, this.finger.y)
      const t = -r.origin.y / r.direction.y
      if (t > 0) this.aim.copy(r.origin).addScaledVector(r.direction, t)
      const d = Math.hypot(this.aim.x - this.at.x, this.aim.z - this.at.z)
      push = clamp(0.35 + d / 3.5)
      if (d > 0.5) this.yaw += clamp(wrapAngle(Math.atan2(this.aim.x - this.at.x, this.aim.z - this.at.z) - this.yaw), -RIDE.turn * dt, RIDE.turn * dt)
      this.ridden += dt
    }
    const v = RIDE.speed * push * (1 + 0.3 * clamp(this.ridden / 12))
    const nx = this.at.x + Math.sin(this.yaw) * v * dt
    const nz = this.at.z + Math.cos(this.yaw) * v * dt
    const s = shoreAt(nx, nz)
    // (Inside the water she can swim in, so she can always swim on when she gets off.)
    const inside = nx > GROUND_BOX.x0 + 1 && nx < GROUND_BOX.x1 - 1 && nz > GROUND_BOX.z0 + 1 && nz < GROUND_BOX.z1 - 1
    if (inside && s > 4 && s < SWIM.far - 1.8 && Math.hypot(nx - 8.5, nz - 3) > 1.6) {
      this.at.x = nx
      this.at.z = nz
    } else {
      // Too shallow, or the edge: he turns along it by himself, toward the middle of the bay.
      this.yaw += clamp(wrapAngle(Math.atan2(7.5 - this.at.x, 15.5 - this.at.z) - this.yaw), -4 * dt, 4 * dt)
      this.at.x += (7.5 - this.at.x) * dt * 0.12
      this.at.z += (15.5 - this.at.z) * dt * 0.12
    }
    this.sinceLeap += dt
    if (this.leap >= 0) {
      this.leap += dt / 0.95
      if (this.leap >= 1) {
        this.leap = -1
        h.spray.burst(this.at.x, 0.1, this.at.z, 40, 2.8, 3.8, 0.2)
        h.sparkle.burst(this.at.x, 0.9, this.at.z, 20, 1.8, 2, 0.06)
        sfx.splash(1.3)
        h.her.react('wiggle')
      }
    } else if (this.finger && push > 0.75 && this.sinceLeap > 5) {
      this.sinceLeap = 0
      this.leap = 0
      sfx.whee()
      h.spray.burst(this.at.x, 0.1, this.at.z, 20, 1.8, 2.6, 0.15)
    }
    if (Math.random() < dt * 9 * push) {
      const back = this.at.clone().sub(this.nose()).multiplyScalar(0.9).add(this.at)
      h.spray.burst(back.x, 0.02, back.z, 2, 0.6, 1.1, 0.1)
    }
  }
  pose(dt: number) {
    void dt
    if (this.state !== 'ride') return
    // Sitting on his back, from wherever she was floating.
    const { h, m } = this
    const seat = m.root.localToWorld(V(0, 0.5, 0.12))
    const p = h.her.root.position
    if (this.up01 < 1) p.lerp(seat, this.up01).add(V(0, bell(this.up01) * 0.12, 0))
    else p.copy(seat)
    h.her.root.rotation.y = this.yaw
    h.her.face(this.yaw)
  }
  qa() {
    return { state: this.state, rubbed: +this.rubbed.toFixed(1), rubs: this.h.saved.rubs, at: this.h.onScreen(this.at.clone().setY(0.4)), x: +this.at.x.toFixed(1), z: +this.at.z.toFixed(1), leaping: this.leap >= 0 }
  }
}
