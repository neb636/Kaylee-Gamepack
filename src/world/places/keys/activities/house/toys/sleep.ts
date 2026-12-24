// Bedtime: she hops into bed, and the blanket comes up as her finger pulls it. All the way up, her eyes close, and the
// camera drifts out over the sea while the sun goes down, the stars come out and the porch lights glow; then it's
// morning, and a new day (toys/parcel.ts brings the mail). Her first night earns the stamp.
import { BufferAttribute, type Group, Mesh, PlaneGeometry, Vector3 } from 'three'
import { clamp, damp, smoothstep } from '../../../../../../sdk'
import type { Shot } from '../../../../../engine3d/camera'
import { merge, P, solid } from '../../../../../engine3d/geo'
import { toon } from '../../../../../engine3d/toon'
import { L } from '../../../lines'
import type { Host, Toy } from '../host'
import { BED, FLOOR } from '../layout'
import { houseSfx as sfx } from '../sounds'
import type { Parcel } from './parcel'

const V = (x: number, y: number, z: number) => new Vector3(x, y, z)
const TOP = FLOOR + BED.h + 0.02
/** Where the blanket starts (her feet) and how far up it goes (her chin). */
const FOOT = BED.x - BED.w / 2 + 0.05
const CHIN = BED.x + 0.42
/** How long the night lasts (s): the sun down, the stars, the sun up. */
const NIGHT = 11.5
const COLS = 26
const ROWS = 12

export class Sleep implements Toy {
  readonly id = 'sleep'
  readonly anchors = [{ id: 'sleep', label: 'Your bed', kind: 'thing' as const }]
  readonly roots
  /** 0 folded at her feet .. 1 up to her chin. */
  private pull = 0.12
  private want = 0.12
  private grab: { x: number; from: number } | null = null
  private quilt: Mesh
  private roll: Group
  private inBed = false
  /** Seconds into the night, or -1. */
  private night = -1
  private stars = 0
  private from = 0
  private zzz = 0
  private base: Float32Array

  constructor(private h: Host) {
    const { bag, scene } = h
    const geo = bag.add(new PlaneGeometry(1, 1, COLS, ROWS).rotateX(-Math.PI / 2))
    // A patchwork quilt: squares of pastel, each corner of a square its own color (hard edges, no fades).
    const flat = geo.toNonIndexed()
    geo.dispose()
    bag.add(flat)
    const pos = flat.attributes.position
    const colors = ['#FFC4DB', '#CDBBFF', '#FFF0F6', '#A9EBD6', '#FFE3A8', '#BFE3FF']
    const rgb = new Float32Array(pos.count * 3)
    const paints = colors.map((c) => { const m = toon(c).color; return [m.r, m.g, m.b] })
    for (let i = 0; i < pos.count; i += 3) {
      const cx = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3 + 0.5
      const cz = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3 + 0.5
      const c = paints[(Math.floor(cx * 6.5) * 2 + Math.floor(cz * 4) * 3) % colors.length]
      for (let j = 0; j < 3; j++) rgb.set(c, (i + j) * 3)
    }
    flat.setAttribute('color', new BufferAttribute(rgb, 3))
    this.base = (pos.array as Float32Array).slice()
    this.quilt = new Mesh(flat, toon('#ffffff', true))
    this.quilt.frustumCulled = false
    this.quilt.userData.pick = 'sleep'
    // The turned-back edge she pulls.
    this.roll = solid(merge([P.capsule(0.075, BED.d - 0.1, '#FFFFFF', { rot: [Math.PI / 2, 0, 0] }), ...[-0.36, -0.12, 0.12, 0.36].map((z) => P.sphere(0.03, '#FF9CC4', { at: [0.01, 0.066, z], scale: [1, 0.6, 1] }, 12))]), bag)
    this.roll.userData.pick = 'sleep'
    scene.add(this.quilt, this.roll)
    this.roots = [this.quilt, this.roll]
    this.drape()
  }

  private get edge() {
    return FOOT + (CHIN - FOOT) * this.pull
  }
  /** Lays the quilt over the bed (and over her tummy and legs when she's in it). */
  private drape() {
    const pos = this.quilt.geometry.attributes.position as BufferAttribute
    const len = Math.max(0.12, this.edge - FOOT)
    const k = this.inBed ? 1 : 0
    for (let i = 0; i < pos.count; i++) {
      const u = this.base[i * 3] + 0.5
      const v = this.base[i * 3 + 2]
      const x = FOOT + u * len
      const side = Math.abs(v) * 2
      const body = 0.36 * k * Math.exp(-((v / 0.19) ** 2)) * (1 - smoothstep(CHIN - 0.05, CHIN + 0.2, x)) * smoothstep(FOOT + 0.1, FOOT + 0.45, x)
      const hang = smoothstep(0.86, 1, side) * 0.2
      const puff = 0.014 * Math.sin(u * 40 * len) * Math.sin(v * 24)
      pos.setXYZ(i, x, TOP + 0.045 + body + puff - hang, BED.z + v * (BED.d + 0.06))
    }
    pos.needsUpdate = true
    this.quilt.geometry.computeVertexNormals()
    this.roll.position.set(this.edge, TOP + 0.09, BED.z)
  }

  stand() {
    return { floor: 'house' as const, at: BED.stand }
  }
  open() {
    const { h } = this
    this.want = 0.12
    const her = h.her
    her.faceToward(BED.x, BED.z)
    sfx.boing()
    her.hopTo(V(BED.x - 0.42, TOP + 0.02, BED.z), 0.6, 0.55, () => {
      // (She changed her mind in the air.)
      if (h.using !== 'sleep') return
      this.lie()
      sfx.yawn()
      h.once(L.house.sleep.open)
    })
  }
  private lie() {
    const her = this.h.her
    her.stop()
    // On her back, her head on the pillow.
    her.place(BED.x - 0.42, TOP - 0.17, BED.z, -90)
    her.setPose('lie')
    this.inBed = true
  }
  close() {
    const { h } = this
    this.grab = null
    this.want = 0.12
    this.inBed = false
    this.night = -1
    h.her.setPose('stand')
    h.place('house', BED.stand, 0)
  }

  shot(): Shot {
    if (this.night >= 0 && this.night < NIGHT - 1.2) {
      const k = smoothstep(0, 5, this.night)
      return { center: V(0.4 + 3.6 * (1 - k), 3 + 2.2 * k, -1), half: this.h.tall ? V(5.2, 5.4, 1) : V(8.4, 4.4, 1), yaw: -14 + k * 20, pitch: 4 }
    }
    return { center: V(BED.x, FLOOR + 0.85, BED.z), half: this.h.tall ? V(1.12, 1.05, 0.5) : V(1.5, 0.82, 0.5), yaw: -8, pitch: 20, minDist: 3 }
  }
  anchorAt() {
    const { h } = this
    if (h.using === 'sleep') return null
    if (h.floor !== 'house') return null
    // It glows softly once the sun is low.
    return { at: V(BED.x - 0.1, TOP + 0.1, BED.z + 0.2), r: 0.5, glow: h.dayTime > 1.55 }
  }
  tap(id: string | null, x: number, y: number) {
    const { h } = this
    if (h.using === 'sleep') {
      if (this.night < 0) return true
      // While she sleeps, every tap lights a star.
      const at = h.onPlane(x, y, V(0, 4, 2))
      h.sparkle.burst(at.x, at.y, at.z, 16, 1.2, 1.2, 0.09)
      sfx.rung(this.stars++)
      return true
    }
    if (id !== 'sleep') return false
    return h.walkTo('house', BED.stand, () => h.use('sleep'))
  }

  down(x: number) {
    if (this.night >= 0 || !this.inBed) return
    this.grab = { x: this.worldX(x), from: this.pull }
  }
  private worldX(x: number) {
    const a = this.h.onScreen(V(FOOT, TOP, BED.z + 0.3))
    const b = this.h.onScreen(V(CHIN, TOP, BED.z + 0.3))
    return a && b ? (x - a.x) / (b.x - a.x) : 0
  }
  move(x: number) {
    if (!this.grab) return
    const was = this.want
    this.want = clamp(this.grab.from + this.worldX(x) - this.grab.x, 0.06, 1)
    if (Math.floor(was * 9) !== Math.floor(this.want * 9)) sfx.blanket()
    if (this.want > 0.94) {
      this.grab = null
      this.want = 1
      this.sleep()
    }
  }
  up() {
    this.grab = null
  }

  private sleep() {
    const { h } = this
    this.night = 0
    h.asleep(true)
    this.from = h.dayTime
    h.after(0.7, () => sfx.lullaby())
  }

  hintAt() {
    return this.night < 0 && this.inBed ? this.roll.position.clone().add(V(0, 0.1, 0.3)) : null
  }

  update(dt: number) {
    const { h } = this
    const k = damp(dt, 14)
    const moved = Math.abs(this.want - this.pull) > 0.001
    this.pull += (this.want - this.pull) * k
    if (moved || this.inBed) this.drape()
    if (this.night < 0) return
    const was = this.night
    this.night += dt
    const n = this.night
    // The sun goes down through gold to stars, waits, and comes up on a new morning.
    if (n < 5) h.dayTime = this.from + (3 - this.from) * smoothstep(0.6, 5, n)
    else if (n < 8.5) h.dayTime = 3
    else h.dayTime = n < 9.8 ? 3 - smoothstep(8.5, 9.8, n) : 2 * (1 - smoothstep(9.8, NIGHT, n))
    this.zzz -= dt
    if (n > 1 && n < 8.4 && this.zzz < 0) {
      this.zzz = 0.9
      h.sparkle.emit(BED.x + 0.6, TOP + 0.6, BED.z, -0.1, 0.9, 0.1, 1.6, 0.09, 3)
    }
    if (was < 8.6 && n >= 8.6) sfx.morning()
    if (n >= NIGHT) this.wake()
  }
  private wake() {
    const { h } = this
    h.keep({ day: h.saved.day + 1 })
    h.dayTime = 0
    this.want = 0.12
    h.asleep(false)
    h.use(null)
    h.her.react('hop')
    h.say(L.house.sleep.morning)
    h.toy<Parcel>('parcel').deliver()
    // (Time to see the mail land and open it first.)
    h.slept(16)
  }

  /** Eyes shut while she sleeps. */
  pose() {
    if (this.night > 0.3 && this.night < NIGHT - 1) this.h.her.life.gesture('relieved', 1)
  }
  qa() {
    return { pull: +this.pull.toFixed(2), inBed: this.inBed, night: +this.night.toFixed(1), edge: this.h.onScreen(this.roll.position.clone().add(V(0, 0, 0.3))), chin: this.h.onScreen(V(CHIN + 0.1, TOP, BED.z + 0.3)) }
  }
}
