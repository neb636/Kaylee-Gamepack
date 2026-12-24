// The manatee: a big round grey-lilac friend with a paddle tail, flippers, whiskers and a sleepy smile. Built facing +z,
// lying along the water, his middle at the origin. The swim toy (swim.ts) says where he is; this says how he moves.
import { Group } from 'three'
import { Blink, setLids } from '../../../../../engine3d/characters/blink'
import { toyEyes } from '../../../../../engine3d/characters/toyEyes'
import type { Bag } from '../../../../../engine3d/dispose'
import { merge, P, sculpt, solid } from '../../../../../engine3d/geo'
import { damp } from '../../../../../../sdk/math'

const SKIN = '#B7AFCB'
const SOFT = '#D9D2E6'

export class Manatee {
  readonly root = new Group()
  /** Standing up in the water, his tummy out for a rub: 0..1. */
  up = 0
  /** Being tickled: 0..1. */
  tickle = 0
  /** How fast he's swimming (m/s). */
  speed = 0
  private body = new Group()
  private head = new Group()
  private tail = new Group()
  private flips: Group[] = []
  private eyes: Group
  private blink = new Blink()
  private stood = 0
  private phase = 0

  constructor(bag: Bag) {
    this.root.add(this.body)
    // A fat bean: widest behind the flippers, tapering to the tail; a paler tummy laid along underneath.
    const fat = (z: number) => 0.56 * Math.sqrt(Math.max(0, 1 - ((z + 0.05) / 1.02) ** 2)) ** (z < 0 ? 1.35 : 0.8)
    this.body.add(solid(merge([
      sculpt(SKIN, 34, (p) => { const z = p.z, r = Math.hypot(p.x, p.y) || 1; const f = fat(z); p.set((p.x / r) * f * 1.02, (p.y / r) * f * 0.92, z * 1.08 - 0.06) }),
      sculpt(SOFT, 26, (p) => p.set(p.x * 0.45, -0.17 + p.y * 0.375, p.z * 0.8 + 0.02)),
      // Two soft creases across his back.
      ...[-0.42, -0.62].map((z) => P.torus(fat(z) * 0.955, 0.012, '#A29ABA', { at: [0, 0.01, z * 1.08 - 0.06], scale: [1.02, 0.94, 1] }, Math.PI)),
    ]), bag))
    this.tail.position.set(0, 0.02, -0.92)
    this.tail.add(solid(sculpt(SKIN, 24, (p) => p.set(p.x * 0.4 * (1 + 0.25 * -p.z), p.y * 0.06, -0.3 + p.z * 0.42)), bag))
    this.body.add(this.tail)
    for (const s of [-1, 1]) {
      const f = new Group()
      f.position.set(s * 0.43, -0.2, 0.42)
      f.add(solid(merge([sculpt(SKIN, 20, (p) => p.set(s * (0.2 + p.x * s * 0.27), p.y * 0.06, p.z * 0.14 - 0.04)), ...[-0.05, 0, 0.05].map((z) => P.sphere(0.02, '#F3EEF8', { at: [s * 0.44, 0.012, z - 0.04], scale: [0.9, 0.6, 0.9] }, 8))]), bag))
      this.flips.push(f)
      this.body.add(f)
    }
    this.head.position.set(0, 0.08, 0.86)
    const skull = solid(sculpt(SKIN, 28, (p) => p.set(p.x * 0.36, p.y * 0.33, p.z * 0.36)), bag)
    this.head.add(skull)
    this.eyes = toyEyes(this.head, bag, 'manatee', { R: 0.35, x: 0.19, y: 0.1, size: 0.085, yaw: 0.42 })
    // The big soft muzzle: two pillows, nostrils on top, whisker dots, a smile under it.
    const smile = P.torus(0.1, 0.012, '#6D6388', { at: [0, -0.13, 0.4], rot: [0.25, 0, Math.PI + 0.35] }, Math.PI - 0.7)
    this.head.add(solid(merge([
      ...[-1, 1].map((s) => P.sphere(0.165, SOFT, { at: [s * 0.095, -0.05, 0.28], scale: [1, 0.86, 0.9] }, 20)),
      P.sphere(0.13, SKIN, { at: [0, 0.055, 0.3], scale: [1.2, 0.6, 0.9] }, 16),
      ...[-1, 1].map((s) => P.sphere(0.022, '#7F7599', { at: [s * 0.052, 0.085, 0.405], scale: [1, 0.7, 0.6] }, 10)),
      ...[-1, 1].flatMap((s) => [[0.13, -0.02], [0.17, -0.07], [0.11, -0.09]].map(([x, y]) => P.sphere(0.011, '#9C92B4', { at: [s * x, y, 0.415 - Math.abs(x - 0.09) * 0.55] }, 6))),
      ...[-1, 1].map((s) => P.sphere(0.055, '#FFB0CB', { at: [s * 0.265, -0.045, 0.2], scale: [0.5, 0.72, 1], rot: [0, s * 0.8, 0] }, 12)),
      smile,
    ]), bag, false))
    this.body.add(this.head)
    this.root.traverse((o) => (o.userData.pick ??= 'manatee'))
  }

  update(dt: number, t: number) {
    this.phase += dt * (1.4 + this.speed * 2.2)
    const p = this.phase
    const w = this.tickle
    this.stood += (this.up - this.stood) * damp(dt, 4)
    const k = this.stood
    this.body.rotation.z = Math.sin(t * 13) * 0.1 * w
    this.body.rotation.x = Math.sin(p) * 0.05 - 1.12 * k
    this.body.position.y = 0.12 * k
    this.body.scale.set(1 + Math.sin(t * 15) * 0.02 * w, 1 - Math.sin(t * 15) * 0.03 * w, 1)
    this.tail.rotation.x = Math.sin(p) * (0.28 + Math.min(0.3, this.speed * 0.12)) + w * Math.sin(t * 12) * 0.3
    this.flips.forEach((f, i) => {
      const s = i ? 1 : -1
      // Tickled, they paddle.
      f.rotation.z = s * (-0.35 - this.stood * 0.35 + Math.sin(p + i) * 0.16 + w * Math.sin(t * 16 + i * 2) * 0.35)
      f.rotation.y = s * (0.35 + Math.sin(p * 0.9) * 0.14)
    })
    this.head.rotation.x = -0.12 + Math.sin(p * 0.8) * 0.06 + 1.02 * k
    this.head.rotation.z = Math.sin(t * 0.9) * 0.05
    setLids(this.eyes, w > 0.5 ? 0.12 : this.blink.update(dt))
  }
}
