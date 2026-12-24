// The morning mail: Skipper flies in and drops a parcel on the porch, and it waits there until she opens it. Each of the
// first ones brings something new to play with (a paint, a rainbow egg, a song, something silly to lift); after that
// they're surprises: a flood of rubber ducks, or bubbles to pop.
import { Group, Vector3, type Object3D } from 'three'
import { bell, damp, type Line } from '../../../../../../sdk'
import { merge, P, sculpt, solid } from '../../../../../engine3d/geo'
import { L } from '../../../lines'
import type { Host, Toy } from '../host'
import { FLOOR, PARCEL } from '../layout'
import { houseSfx as sfx } from '../sounds'
import type { Lift } from './lift'
import type { Mail } from './mail'
import type { Noodle } from './noodle'
import type { Paint } from './paint'
import type { Shot } from '../../../../../engine3d/camera'

const V = (x: number, y: number, z: number) => new Vector3(x, y, z)
type Gift = 'paint' | 'egg' | 'song' | 'melon' | 'ducks' | 'bubbles'
/** What the first parcels bring, in order (paint.ts, tunes.ts, noodle.ts and lift.ts count parcels the same way). */
const FIRST: Gift[] = ['paint', 'egg', 'song', 'melon', 'paint']
const giftAt = (n: number): Gift => FIRST[n] ?? ((n - FIRST.length) % 2 ? 'bubbles' : 'ducks')
const LINES: Record<Gift, Line> = L.house.parcel

interface Bit {
  o: Object3D
  v: Vector3
  life: number
  bubble: boolean
}

export class Parcel implements Toy {
  readonly id = 'parcel'
  readonly anchors = [{ id: 'parcel', label: 'Open the parcel', kind: 'thing' as const }]
  readonly roots
  private box = new Group()
  private lid: Group
  private state: 'none' | 'carried' | 'waiting' | 'open' = 'none'
  private openT = 0
  private drop = 0
  private bits: Bit[] = []
  private ducks: Group[] = []
  private bubbles: Group[] = []
  private prize = new Group()

  constructor(private h: Host) {
    const { bag, scene } = h
    this.box.add(solid(merge([P.rbox(0.56, 0.38, 0.5, 0.04, '#CDBBFF', { at: [0, 0.19, 0] }), P.box(0.09, 0.385, 0.51, '#FFFDF8', { at: [0, 0.19, 0] }), P.box(0.57, 0.385, 0.09, '#FFFDF8', { at: [0, 0.19, 0] })]), bag))
    this.lid = new Group()
    this.lid.position.set(0, 0.38, -0.26)
    this.lid.add(solid(merge([P.rbox(0.62, 0.1, 0.56, 0.03, '#B79CF6', { at: [0, 0.04, 0.26] }), P.box(0.09, 0.105, 0.565, '#FFFDF8', { at: [0, 0.041, 0.26] }), ...[-1, 1].map((s) => P.torus(0.085, 0.028, '#FF7FB4', { at: [s * 0.085, 0.14, 0.26], rot: [0, 0, s * -0.35], scale: [1.2, 0.8, 1] })), P.sphere(0.045, '#FF4F9A', { at: [0, 0.115, 0.26] }, 12)]), bag))
    this.box.add(this.lid)
    this.box.userData.pick = 'parcel'
    this.box.visible = false
    scene.add(this.box, this.prize)
    this.roots = [this.box]
    // Yesterday's parcel, not opened yet: it's still on the porch.
    if (h.saved.parcels < h.saved.day - 1) this.land()
  }
  private land() {
    this.state = 'waiting'
    this.box.visible = true
    this.box.position.set(PARCEL[0], FLOOR, PARCEL[1])
    this.lid.rotation.x = 0
    this.box.scale.setScalar(1)
  }

  /** The camera on the spot where parcels land. */
  porch(): Shot {
    const { h } = this
    return { center: V(PARCEL[0] + 0.5, FLOOR + 1.15, PARCEL[1]), half: h.tall ? V(1.7, 1.7, 0.8) : V(2.6, 1.35, 0.8), yaw: 0, pitch: 12, minDist: 7 }
  }

  /** In he flies with it, from over the sea, and lets go above the porch. */
  deliver() {
    const { h } = this
    // (Her second morning with one still unopened: it's already here.)
    if (this.state === 'waiting') return
    this.state = 'carried'
    this.box.visible = false
    const mail = h.toy<Mail>('mail')
    mail.busy = true
    mail.bird.release()
    mail.bird.place(9, 6.5, 16, -120)
    mail.bird.flying = true
    // She sees it come: the porch, with him flying in over the rail.
    h.after(1.1, () => h.glance(this.porch(), 5))
    h.after(1.6, () => {
      mail.bird.flyTo(PARCEL[0], FLOOR + 1.7, PARCEL[1] + 1.4, 2.3, -90, 0.5)
      this.box.visible = true
      sfx.squawk()
      sfx.wings()
    })
    h.after(3.95, () => {
      if (this.state !== 'carried') return
      this.land()
      this.box.position.y = FLOOR + 1.2
      this.drop = 0.001
      h.say(L.skipper.mail[(h.saved.parcels) % L.skipper.mail.length])
      mail.goHome(2.2)
    })
  }

  anchorAt() {
    const { h } = this
    if (h.using || this.state !== 'waiting' || h.floor === 'roof') return null
    return { at: this.box.position.clone().add(V(0, 0.25, 0)), r: 0.42, glow: true, prio: 4 }
  }
  tap(id: string | null, x: number, y: number) {
    const { h } = this
    if (this.pop(x, y)) return true
    if (id !== 'parcel' || this.state !== 'waiting') return false
    return h.walkTo('house', [PARCEL[0] + 0.75, PARCEL[1] + 0.1], () => this.unwrap())
  }
  /** A bubble under her finger pops. */
  private pop(x: number, y: number) {
    for (const b of this.bits) {
      if (b.life <= 0) continue
      const s = this.h.onScreen(b.o.position)
      if (!s || Math.hypot(s.x - x, s.y - y) > 46) continue
      if (b.bubble) {
        b.life = 0
        sfx.bubble()
        this.h.sparkle.burst(b.o.position.x, b.o.position.y, b.o.position.z, 9, 0.9, 0.9, 0.05)
      } else {
        b.v.set((Math.random() - 0.5) * 2, 3.4, Math.random())
        sfx.quack()
      }
      return true
    }
    return false
  }
  private unwrap() {
    const { h } = this
    if (this.state !== 'waiting') return
    this.state = 'open'
    this.openT = 0
    h.her.faceToward(PARCEL[0], PARCEL[1])
    const gift = giftAt(h.saved.parcels)
    sfx.unwrap()
    h.holdStamp(5)
    h.after(0.45, () => {
      const p = this.box.position
      sfx.chime()
      h.sparkle.burst(p.x, p.y + 0.5, p.z, 60, 2, 3, 0.06)
      h.her.react('hop')
      h.keep({ parcels: h.saved.parcels + 1 })
      h.say(LINES[gift])
      if (gift === 'paint') h.toy<Paint>('paint').stock()
      else if (gift === 'egg') h.toy<Noodle>('noodle').gift()
      else if (gift === 'melon') h.toy<Lift>('lift').stock()
      else if (gift === 'ducks') this.flood()
      else if (gift === 'bubbles') this.blow()
      this.show(gift)
    })
    h.after(3.6, () => {
      this.box.visible = false
      this.prize.clear()
      this.state = 'none'
      const p = this.box.position
      h.sparkle.burst(p.x, p.y + 0.3, p.z, 24, 1.4, 1.6, 0.05)
    })
  }
  /** The present itself floats up out of the box. */
  private show(gift: Gift) {
    const { bag } = this.h
    this.prize.clear()
    const parts = {
      paint: () => { const c = this.h.saved.parcels > 2 ? '#FF9166' : '#62D9B4'; return [P.cyl(0.2, 0.18, 0.3, '#F3F0F8', {}, 22), P.cyl(0.203, 0.195, 0.1, c, {}, 22), P.cyl(0.185, 0.185, 0.03, c, { at: [0, 0.15, 0] }, 22), P.capsule(0.025, 0.08, c, { at: [0.08, 0.08, 0.175] })] },
      egg: () => [sculpt('#FFF8EC', 20, (p) => p.set(p.x * 0.17 * (1 - 0.16 * p.y), p.y * 0.22, p.z * 0.17 * (1 - 0.16 * p.y))), ...['#FF8FB8', '#FFD35E', '#8FE3C8', '#A9D6FF', '#CDBBFF'].map((c, i) => P.torus(0.168 - Math.abs(i - 2) * 0.026 + (i < 2 ? 0.01 : 0), 0.02, c, { at: [0, (i - 2) * 0.075, 0], rot: [Math.PI / 2, 0, 0] }))],
      song: () => [P.sphere(0.12, '#FF4F9A', { at: [-0.13, -0.15, 0], scale: [1.2, 0.85, 0.7] }), P.sphere(0.12, '#FF4F9A', { at: [0.17, -0.1, 0], scale: [1.2, 0.85, 0.7] }), P.box(0.035, 0.42, 0.035, '#FF4F9A', { at: [-0.02, 0.06, 0] }), P.box(0.035, 0.42, 0.035, '#FF4F9A', { at: [0.28, 0.11, 0] }), P.box(0.33, 0.09, 0.04, '#FF4F9A', { at: [0.13, 0.3, 0], rot: [0, 0, 0.16] })],
      melon: () => melonParts(0.24),
      ducks: () => duckParts(1.7),
      bubbles: () => [P.sphere(0.2, '#DFF6FF', {}), P.sphere(0.05, '#FFFFFF', { at: [-0.07, 0.09, 0.15] })],
    }[gift]()
    this.prize.add(solid(merge(parts), bag))
  }
  private flood() {
    for (let i = 0; i < 22; i++) this.h.after(i * 0.07, () => {
      const g = this.ducks[i] ?? (this.ducks[i] = solid(merge(duckParts(1)), this.h.bag))
      this.toss(g, false)
      if (i % 7 === 0) sfx.quack()
    })
  }
  private blow() {
    for (let i = 0; i < 18; i++) this.h.after(i * 0.12, () => {
      const g = this.bubbles[i] ?? (this.bubbles[i] = solid(merge([P.sphere(0.15, ['#DFF6FF', '#FFE3F0', '#EDE6FF'][i % 3], {}, 16), P.sphere(0.035, '#FFFFFF', { at: [-0.05, 0.07, 0.11] }, 8)]), this.h.bag, false))
      this.toss(g, true)
      sfx.bubble()
    })
  }
  private toss(o: Object3D, bubble: boolean) {
    o.position.set(PARCEL[0], FLOOR + 0.5, PARCEL[1])
    o.rotation.y = Math.random() * 6
    this.h.scene.add(o)
    const a = Math.random() * Math.PI * 2
    this.bits.push({ o, bubble, life: bubble ? 14 : 16, v: bubble ? V(Math.cos(a) * 0.7, 0.6 + Math.random() * 0.5, Math.sin(a) * 0.35 + 0.2) : V(Math.cos(a) * 2, 3.4 + Math.random() * 1.6, Math.sin(a) * 0.9) })
  }

  update(dt: number, t: number) {
    const mail = this.h.toy<Mail>('mail')
    if (this.state === 'carried' && this.box.visible) {
      // Hanging from his feet on its bow.
      this.box.position.copy(mail.bird.pos).add(V(0, -0.62, 0))
      this.box.rotation.z = Math.sin(t * 5) * 0.12
    }
    if (this.drop > 0) {
      this.drop += dt
      const k = Math.min(1, this.drop / 0.75)
      const fall = k < 0.55 ? 1 - (k / 0.55) ** 2 : bell((k - 0.55) / 0.45) * 0.22
      this.box.position.y = FLOOR + 1.2 * fall
      this.box.rotation.z *= 0.8
      if (k >= 1) {
        this.drop = 0
        this.box.rotation.z = 0
        sfx.thump()
      }
    }
    if (this.state === 'waiting' && !this.drop) {
      // It jiggles now and then: open me.
      const j = Math.max(0, Math.sin(t * 1.6) - 0.86) * 7
      this.box.rotation.z = Math.sin(t * 34) * 0.05 * j
    }
    if (this.state === 'open') {
      this.openT += dt
      this.lid.rotation.x += ((this.openT > 0.4 ? -2 : Math.sin(t * 40) * 0.06) - this.lid.rotation.x) * damp(dt, 14)
      const k = Math.min(1, Math.max(0, this.openT - 0.45) / 0.7)
      this.prize.position.copy(this.box.position).add(V(0, 0.3 + k * 0.75, 0))
      this.prize.scale.setScalar(Math.max(0.01, k))
      this.prize.rotation.y = t * 1.6
    }
    for (const b of [...this.bits]) {
      b.life -= dt
      if (b.bubble) {
        b.o.position.addScaledVector(b.v, dt)
        b.o.position.x += Math.sin(t * 1.4 + b.o.rotation.y) * dt * 0.25
        b.v.multiplyScalar(Math.exp(-dt * 0.35))
        b.v.y = Math.max(b.v.y, 0.1)
      } else {
        b.v.y -= 9 * dt
        b.o.position.addScaledVector(b.v, dt)
        const p = b.o.position
        const floor = p.z < 2.15 ? FLOOR : -3
        if (p.y < floor && b.v.y < 0) {
          p.y = floor
          b.v.y *= -0.45
          b.v.x *= 0.6
          b.v.z *= 0.6
        }
        if (p.z < 0 && b.v.z < 0) b.v.z *= -1
      }
      b.o.scale.setScalar(Math.max(0.01, Math.min(1, b.life * 1.5)))
      if (b.life <= 0) {
        b.o.removeFromParent()
        this.bits.splice(this.bits.indexOf(b), 1)
      }
    }
  }
  qa() {
    return { state: this.state, opened: this.h.saved.parcels, bits: this.bits.length, bit: this.bits[0] && this.h.onScreen(this.bits[0].o.position), next: giftAt(this.h.saved.parcels) }
  }
}

export const melonParts = (r: number) => [
  P.sphere(r, '#5FC48A', { scale: [1.22, 1, 1] }, 26),
  ...[0, 1, 2, 3, 4, 5].map((i) => P.torus(r * 1.004, r * 0.05, '#2F9E6E', { rot: [(i / 6) * Math.PI, 0, 0], scale: [1.22, 1, 1] })),
]
const duckParts = (k: number) => [
  P.sphere(0.1 * k, '#FFD64F', { at: [0, 0.08 * k, 0], scale: [0.95, 0.78, 1.2] }, 16), P.sphere(0.066 * k, '#FFD64F', { at: [0, 0.185 * k, 0.055 * k] }, 14), P.cone(0.03 * k, 0.06 * k, '#FF9A52', { at: [0, 0.178 * k, 0.13 * k], rot: [Math.PI / 2, 0, 0], scale: [1.4, 1, 0.6] }, 10),
  ...[-1, 1].map((s) => P.sphere(0.012 * k, '#2B2330', { at: [s * 0.03 * k, 0.2 * k, 0.108 * k] }, 8)), P.cone(0.04 * k, 0.07 * k, '#FFD64F', { at: [0, 0.12 * k, -0.12 * k], rot: [-0.9, 0, 0] }, 10),
]
