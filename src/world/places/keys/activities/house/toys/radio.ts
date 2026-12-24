// Dancing on the porch. The radio plays; her unicorn bops to the beat by herself, and when a finger drags her she swings,
// spins and leaps after it: fast circles spin her, a pull up makes her jump. Noodle sways along, Skipper hops on his
// post, and the lights over the porch flash with the beat.
import { Group, Vector3 } from 'three'
import { bell, clamp, damp } from '../../../../../../sdk'
import type { Shot } from '../../../../../engine3d/camera'
import { merge, P, solid } from '../../../../../engine3d/geo'
import { L } from '../../../lines'
import type { Host, Toy } from '../host'
import { FLOOR, RADIO } from '../layout'
import { houseSfx as sfx } from '../sounds'
import { Player, tunesAt } from '../tunes'
import type { Mail } from './mail'

const V = (x: number, y: number, z: number) => new Vector3(x, y, z)
const RUG = RADIO.rug

export class Radio implements Toy {
  readonly id = 'radio'
  readonly anchors = [{ id: 'radio', label: 'Radio', kind: 'thing' as const }]
  readonly roots
  readonly player = new Player()
  private box = new Group()
  private dial: Group
  private song = 0
  private finger: Vector3 | null = null
  private at = V(RUG.x, FLOOR, RUG.z)
  private vx = 0
  private spin = 0
  private turn = 0
  private air = -1
  private lastBeat = -1
  private side = 1
  private danced = 0
  private downOn = false

  constructor(private h: Host) {
    this.box.position.set(RADIO.x, FLOOR + RADIO.h, RADIO.z)
    this.box.rotation.y = 0.3
    this.box.add(solid(merge([
      P.rbox(0.46, 0.28, 0.17, 0.07, '#FF8FB8', { at: [0, 0.15, 0] }), P.cyl(0.095, 0.095, 0.02, '#FFFDF8', { at: [-0.1, 0.15, 0.085], rot: [Math.PI / 2, 0, 0] }, 24),
      ...[0.075, 0.048, 0.02].map((r) => P.torus(r, 0.006, '#E9A9C4', { at: [-0.1, 0.15, 0.096] })), P.torus(0.12, 0.018, '#FFFDF8', { at: [0, 0.27, 0], scale: [1.3, 0.8, 1] }, Math.PI),
      P.capsule(0.007, 0.36, '#C3C7CD', { at: [0.2, 0.44, -0.04], rot: [0, 0, -0.3] }), P.sphere(0.02, '#FFC83D', { at: [0.257, 0.62, -0.04] }, 10),
    ]), h.bag))
    this.dial = solid(merge([P.cyl(0.05, 0.05, 0.035, '#FFC83D', { rot: [Math.PI / 2, 0, 0] }, 20), P.box(0.012, 0.045, 0.01, '#FFFDF8', { at: [0, 0.018, 0.02] })]), h.bag)
    this.dial.position.set(0.12, 0.15, 0.095)
    this.box.add(this.dial)
    this.box.userData.pick = 'radio'
    h.scene.add(this.box)
    this.roots = [this.box]
  }

  open() {
    const { h } = this
    h.place('house', [RUG.x, RUG.z], 0)
    this.at.set(RUG.x, FLOOR, RUG.z)
    this.turn = this.spin = 0
    this.play(this.song)
    h.once(L.house.radio.open)
    this.danced = 0
  }
  close() {
    this.player.stop()
    this.finger = null
    this.h.her.rig.body.rotation.z = 0
  }
  private play(i: number) {
    this.song = i % tunesAt(this.h.saved.parcels)
    this.lastBeat = -1
    this.player.play(this.song)
  }
  shot(): Shot {
    return { center: V(RUG.x - 0.25, FLOOR + 0.86, RUG.z - 0.2), half: this.h.tall ? V(1.35, 1.3, 0.6) : V(2.2, 1.0, 0.6), yaw: 8, pitch: 24, minDist: 4 }
  }
  anchorAt() {
    if (this.h.floor !== 'house') return null
    if (this.h.using && this.h.using !== 'radio') return null
    return { at: this.box.position.clone().add(V(0, 0.18, 0)), r: 0.26, prio: 3 }
  }
  tap(id: string | null) {
    const { h } = this
    if (h.using === 'radio') {
      if (id === 'radio') {
        sfx.radio()
        this.play(this.song + 1)
      } else {
        this.air = 0
        sfx.boing()
      }
      return true
    }
    if (id !== 'radio') return false
    return h.walkTo('house', [RUG.x, RUG.z], () => h.use('radio'))
  }
  down(x: number, y: number, id?: string) {
    this.downOn = id === 'radio'
    if (!this.downOn) this.finger = this.h.onPlane(x, y, V(RUG.x, FLOOR, RUG.z))
  }
  move(x: number, y: number) {
    if (this.downOn) return
    const p = this.h.onPlane(x, y, V(RUG.x, FLOOR, RUG.z))
    if (this.finger) {
      const dx = p.x - this.finger.x
      const dy = p.y - this.finger.y
      this.spin = clamp(this.spin + dx * 5.5, -16, 16)
      this.danced += Math.hypot(dx, dy)
      if (dy > 0.13 && this.air < 0) {
        this.air = 0
        sfx.fwip()
      }
      if (this.danced > 14) this.h.once(L.house.radio.next)
    }
    this.finger = p
  }
  up() {
    this.finger = null
  }
  hintAt() {
    return this.h.her.position.clone().add(V(0.2, 0.6, 0.2))
  }

  update(dt: number) {
    const { h } = this
    this.player.update(dt)
    this.dial.rotation.z += dt * (this.player.now >= 0 ? 1.5 : 0)
    const pulse = this.player.now >= 0 ? 1 - this.player.phase : 0
    this.box.scale.set(1 + pulse * 0.05, 1 - pulse * 0.04, 1)
    if (h.using !== 'radio') return
    const n = this.player.beats
    if (n !== this.lastBeat) {
      this.lastBeat = n
      this.side = -this.side
      if (n % 4 === 0) h.sparkle.burst(this.at.x, FLOOR + 0.1, this.at.z, 7, 1.1, 1.2, 0.045)
      h.toy<Mail>('mail').dance(n)
    }
    const gx = this.finger ? clamp(this.finger.x, RUG.x - 1.1, RUG.x + 1.2) : RUG.x
    this.vx = (gx - this.at.x) * 7
    this.at.x += (gx - this.at.x) * damp(dt, 7)
    if (this.air >= 0) {
      this.air += dt / 0.62
      if (this.air >= 1) {
        this.air = -1
        sfx.thump()
        h.sparkle.burst(this.at.x, FLOOR + 0.05, this.at.z, 16, 1.6, 1.4, 0.05)
      }
    }
    this.spin *= Math.exp(-dt * 2.1)
    this.turn += this.spin * dt
    if (Math.abs(this.spin) < 0.6) this.turn += -Math.atan2(Math.sin(this.turn), Math.cos(this.turn)) * damp(dt, 5)
  }
  /** Her dance, on top of how she stands: hips on the beat, hooves up one after the other, arms out in a spin. */
  pose(_: number, t: number) {
    const { h } = this
    if (h.using !== 'radio') return
    const { rig } = h.her
    const beat = bell(this.player.phase)
    const fast = clamp(Math.abs(this.spin) / 9)
    const root = h.her.root
    root.position.set(this.at.x, FLOOR + (this.air >= 0 ? bell(this.air) * 0.7 : 0) + beat * 0.045, this.at.z)
    root.rotation.y = this.turn + this.side * 0.28 * (1 - fast)
    rig.body.rotation.z = this.side * 0.1 * beat * (1 - fast) - clamp(this.vx * 0.08, -0.35, 0.35)
    rig.head.rotation.z = -this.side * 0.12 * beat
    const up = Math.max(fast, this.air >= 0 ? bell(this.air) : 0)
    const groove = 0.9 + 0.75 * Math.sin(t * 6)
    rig.armL.rotation.set(-0.35 - 0.7 * fast, 0, -(this.side > 0 ? groove + 0.5 : 0.7) * (1 - up) - 2.1 * up)
    rig.armR.rotation.set(-0.35 - 0.7 * fast, 0, (this.side < 0 ? groove + 0.5 : 0.7) * (1 - up) + 2.1 * up)
    if (rig.legL && rig.legR) {
      rig.legL.rotation.x = this.side > 0 ? -0.45 * beat : 0
      rig.legR.rotation.x = this.side < 0 ? -0.45 * beat : 0
    }
  }
  qa() {
    return { song: this.player.now, beats: this.player.beats, songs: tunesAt(this.h.saved.parcels), danced: +this.danced.toFixed(1), her: this.h.onScreen(this.at.clone().setY(FLOOR + 0.6)) }
  }
}
