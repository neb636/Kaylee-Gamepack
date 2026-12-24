// Working out on the beach: she holds a bamboo bar, and a finger pulls it up over her head. What hangs on it changes: two
// coconuts go up easily, beach balls float it, a watermelon makes her knees shake, and Skipper himself rides up on it
// shouting for more. Let it go at the top and everything flies off, bounces, and hops back on as the next silly thing.
import { Group, Vector3, type Object3D } from 'three'
import { clamp, damp, smoothstep } from '../../../../../../sdk'
import type { Shot } from '../../../../../engine3d/camera'
import { merge, P, solid } from '../../../../../engine3d/geo'
import { L } from '../../../lines'
import type { Host, Toy } from '../host'
import { LIFT } from '../layout'
import { houseSfx as sfx } from '../sounds'
import type { Mail } from './mail'
import { melonParts } from './parcel'

const V = (x: number, y: number, z: number) => new Vector3(x, y, z)
type Load = 'coconuts' | 'balls' | 'skipper' | 'melons'
/** How heavy each is: how far behind her finger the bar lags, and how much she shakes. */
const HEAVY: Record<Load, number> = { balls: 0.05, coconuts: 0.35, melons: 0.8, skipper: 1 }
/** The parcel that brings the watermelons. */
const MELON_PARCEL = 4
const LOW = 0.5
/** All the way up it balances on her horn. */
const HIGH = 1.4

export class Lift implements Toy {
  readonly id = 'lift'
  readonly anchors = [{ id: 'lift', label: 'Lift the bar', kind: 'thing' as const }]
  readonly roots: Object3D[]
  private bar: Group
  private loads = new Map<Load, Object3D[]>()
  private now: Load = 'coconuts'
  private order: Load[] = []
  /** The bar's height over the sand, and where her finger wants it. */
  private y = 0.17
  private want = 0.17
  private grab: { y: number; from: number } | null = null
  private flying: { o: Object3D; v: Vector3; t: number }[] = []
  private lifts = 0
  private note = 0
  private ground: number
  private tilt = 0

  constructor(private h: Host) {
    const { bag, scene } = h
    this.ground = h.land.groundY(LIFT.x, LIFT.z)
    this.bar = solid(merge([P.cyl(0.032, 0.032, 1.9, '#E8C98F', { rot: [0, 0, Math.PI / 2] }, 14), ...[-0.62, -0.3, 0.3, 0.62].map((x) => P.torus(0.034, 0.011, '#C9A25F', { at: [x, 0, 0], rot: [0, Math.PI / 2, 0] })), ...[-0.18, 0.18].map((x) => P.cyl(0.042, 0.042, 0.2, '#FF8FB8', { at: [x, 0, 0], rot: [0, 0, Math.PI / 2] }, 14))]), bag)
    this.bar.userData.pick = 'lift'
    scene.add(this.bar)
    const coconut = () => solid(merge([P.sphere(0.17, '#8A6444', {}, 20), ...[0, 2.1, 4.2].map((a) => P.sphere(0.024, '#5C3F2C', { at: [Math.sin(a) * 0.045, 0.045 * Math.cos(a) + 0.03, 0.155] }, 8))]), bag)
    const ball = () => solid(merge(['#FF7FB4', '#FFFDF8', '#74C4FA', '#FFFDF8', '#FFD64F', '#FFFDF8'].map((c, i) => wedge(0.24, c, i))), bag)
    const melon = () => solid(merge(melonParts(0.2)), bag)
    for (const [id, make] of [['coconuts', coconut], ['balls', ball], ['melons', melon]] as const) {
      const pair = [make(), make()]
      pair.forEach((o, i) => {
        o.position.x = i ? 0.95 : -0.95
        o.visible = false
        o.userData.pick = 'lift'
        this.bar.add(o)
      })
      this.loads.set(id, pair)
    }
    // A stripy towel, and two forked sticks the bar rests on.
    scene.add(solid(merge([...['#A9EBD6', '#FFFDF8', '#A9EBD6', '#FFFDF8', '#A9EBD6'].map((c, i) => P.box(0.3, 0.02, 1.1, c, { at: [LIFT.x + (i - 2) * 0.3, this.ground + 0.015, LIFT.z] }))]), bag, false))
    this.roots = [this.bar]
    this.stock()
    this.load('coconuts')
    this.place()
  }
  /** Which loads take turns (the melons come in a parcel). */
  stock() {
    this.order = this.h.saved.parcels >= MELON_PARCEL ? ['coconuts', 'balls', 'melons', 'skipper'] : ['coconuts', 'balls', 'skipper']
  }
  private load(id: Load) {
    this.now = id
    for (const [k, pair] of this.loads) for (const o of pair) o.visible = k === id
    if (id === 'skipper') this.h.toy<Mail>('mail').sitAt(LIFT.x + 0.72, this.ground + 0.2, LIFT.z)
  }
  private place() {
    this.bar.position.set(LIFT.x, this.ground + this.y, LIFT.z + 0.24 - 0.2 * smoothstep(1.05, HIGH, this.y))
  }

  open() {
    const { h } = this
    h.place('ground', LIFT.stand, 0)
    this.want = this.y = LOW
    h.once(L.house.lift.open)
    this.lifts = 0
  }
  close() {
    this.grab = null
    this.want = 0.17
    if (this.now === 'skipper') {
      this.h.toy<Mail>('mail').goHome()
      this.load('coconuts')
    }
    for (const f of this.flying) f.t = 99
  }
  shot(): Shot {
    return { center: V(LIFT.x, this.ground + 0.98, LIFT.z), half: this.h.tall ? V(1.35, 1.35, 0.4) : V(2.1, 1.08, 0.4), yaw: 0, pitch: 7, minDist: 4 }
  }
  anchorAt() {
    if (this.h.using || this.h.floor === 'roof') return null
    return { at: V(LIFT.x, this.ground + 0.25, LIFT.z + 0.2), r: 0.5 }
  }
  tap(id: string | null) {
    const { h } = this
    if (h.using === 'lift') return true
    if (id !== 'lift') return false
    return h.walkTo('ground', LIFT.stand, () => h.use('lift'))
  }
  private worldY(x: number, y: number) {
    return this.h.onPlane(x, y, V(LIFT.x, 0, LIFT.z + 0.24)).y - this.ground
  }
  down(x: number, y: number) {
    if (this.flying.length) return
    this.grab = { y: this.worldY(x, y), from: this.want }
  }
  move(x: number, y: number) {
    if (!this.grab) return
    this.want = clamp(this.grab.from + this.worldY(x, y) - this.grab.y, LOW - 0.12, HIGH + 0.02)
  }
  up() {
    if (!this.grab) return
    this.grab = null
    // Let go up high: whee, off it all flies. Lower down she just eases it back.
    if (this.y > HIGH - 0.22) this.fling()
    this.want = LOW
  }
  private fling() {
    const { h } = this
    this.lifts++
    sfx.whee()
    h.her.react('hop')
    h.sparkle.burst(LIFT.x, this.ground + 1.6, LIFT.z, 40, 2.4, 2.4, 0.06)
    if (this.now === 'skipper') {
      const mail = h.toy<Mail>('mail')
      mail.bird.flying = true
      mail.goHome(2)
      sfx.squawk()
    } else {
      this.loads.get(this.now)!.forEach((o, i) => {
        h.scene.attach(o)
        this.flying.push({ o, v: V((i ? 1 : -1) * 1.1, 4.4 + i * 0.4, 0.5), t: 0 })
      })
    }
    const next = this.order[(this.order.indexOf(this.now) + 1) % this.order.length]
    h.after(2, () => {
      this.flying = this.flying.filter((f) => {
        this.bar.attach(f.o)
        return false
      })
      for (const pair of this.loads.values()) pair.forEach((o, i) => (o.position.set(i ? 0.95 : -0.95, 0, 0), o.rotation.set(0, 0, 0)))
      if (h.using === 'lift') {
        this.load(next)
        sfx.pop()
      } else this.load('coconuts')
    })
  }
  hintAt() {
    return this.bar.position.clone().add(V(0.2, 0.05, 0.1))
  }

  update(dt: number, t: number) {
    const { h } = this
    const on = h.using === 'lift'
    const heavy = HEAVY[this.now]
    this.y += (this.want - this.y) * damp(dt, on ? 15 - 9.5 * heavy : 8)
    const high = clamp((this.y - LOW) / (HIGH - LOW))
    if (on && this.grab) {
      const n = Math.floor(high * 8)
      if (n !== this.note) {
        if (n > this.note) sfx.lift(high)
        if (n === 5 && heavy > 0.7) {
          sfx.grunt()
          if (this.now === 'skipper') h.once(L.skipper.lifted)
        }
        this.note = n
      }
    }
    // The heavier it is, the more it teeters.
    this.tilt += ((this.now === 'skipper' && on ? -0.12 : 0) + Math.sin(t * 5) * 0.05 * high * heavy - this.tilt) * damp(dt, 6)
    this.bar.rotation.z = this.tilt
    this.place()
    if (on) this.bar.position.x += Math.sin(t * 27) * 0.012 * high * heavy
    const mail = h.toy<Mail>('mail')
    if (this.now === 'skipper' && on && !mail.bird.busy && mail.busy && !mail.bird.flying) mail.bird.pos.set(LIFT.x + 0.72, this.bar.position.y + 0.02 + this.tilt * 0.72, this.bar.position.z)
    for (const f of this.flying) {
      f.t += dt
      f.v.y -= 8 * dt
      f.o.position.addScaledVector(f.v, dt)
      f.o.rotation.x += dt * 5
      const g = this.ground + 0.17
      if (f.o.position.y < g && f.v.y < 0) {
        f.o.position.y = g
        f.v.y *= this.now === 'balls' ? -0.78 : -0.42
        f.v.x *= 0.7
        if (this.now === 'balls') sfx.boing()
        else sfx.nut()
      }
    }
  }
  /** Both hooves on the bar, however high it is; knees bent under a heavy one. */
  pose(_: number, t: number) {
    const { h } = this
    if (h.using !== 'lift') return
    const high = clamp((this.y - LOW) / (HIGH - LOW))
    const { rig, root } = h.her
    const up = 0.55 + 2.25 * high
    rig.armL.rotation.set(-0.12, 0, -up)
    rig.armR.rotation.set(-0.12, 0, up)
    const shake = HEAVY[this.now] * high
    root.position.y = this.ground - 0.02
    rig.body.position.y -= 0.05 * shake
    rig.body.rotation.z = Math.sin(t * 27) * 0.025 * shake
    rig.head.rotation.x = -0.3 * high
    h.her.life.gesture(shake > 0.5 ? 'surprised' : 'delighted', high * 0.8)
  }
  qa() {
    return { load: this.now, y: +this.y.toFixed(2), lifts: this.lifts, bar: this.h.onScreen(this.bar.position), top: this.h.onScreen(V(LIFT.x, this.ground + HIGH + 0.2, LIFT.z + 0.24)) }
  }
}

/** One stripe of a beach ball. */
function wedge(r: number, c: string, i: number) {
  const g = P.sphere(r, c, {}, 24)
  const pos = g.attributes.position
  const idx = g.index!
  const keep: number[] = []
  for (let k = 0; k < idx.count; k += 3) {
    const [a, b, d] = [idx.getX(k), idx.getX(k + 1), idx.getX(k + 2)]
    const x = (pos.getX(a) + pos.getX(b) + pos.getX(d)) / 3
    const y = (pos.getY(a) + pos.getY(b) + pos.getY(d)) / 3
    if (Math.floor(((Math.atan2(y, x) + Math.PI) / (Math.PI * 2)) * 6) % 6 === i) keep.push(a, b, d)
  }
  g.setIndex(keep)
  return g
}
