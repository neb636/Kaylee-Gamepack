// The flamingos the island is named for, standing in the shallows in front of the stairs: they dip for shrimp, swap legs, and
// a tap sets off a little dance down the line. Far out, two dolphins leap past now and then (the spyglass looks their way).
import { Group, Vector3 } from 'three'
import { bell, damp } from '../../../../../../sdk'
import { merge, P, sculpt, solid } from '../../../../../engine3d/geo'
import { L } from '../../../lines'
import type { Host, Toy } from '../host'
import { groundAt } from '../layout'
import { houseSfx as sfx } from '../sounds'

const PINK = '#FF8DB8'
const DEEP = '#F0669F'
const BIRDS = [{ x: -0.5, z: 9.8, s: 1, face: 0.5 }, { x: 0.7, z: 9.3, s: 0.86, face: -0.6 }, { x: 1.7, z: 9.9, s: 1.06, face: -0.2 }]

interface Bird {
  root: Group
  body: Group
  neck: Group
  legs: Group[]
  dip: number
  dance: number
  next: number
}

export class Flamingos implements Toy {
  readonly id = 'flamingos'
  readonly anchors = BIRDS.map((_, i) => ({ id: `flamingo:${i}`, label: 'Flamingo', kind: 'thing' as const }))
  readonly roots
  private birds: Bird[]
  private dolphins: Group[]
  private called = false
  private leap = 0

  constructor(private h: Host) {
    this.birds = BIRDS.map((b, i) => this.bird(b, i))
    this.roots = this.birds.map((b) => b.root)
    this.dolphins = [0, 1].map(() => {
      const g = solid(merge([
        sculpt('#8FB3DC', 22, (p) => p.set(p.x * 0.42 * (1 - 0.35 * p.z), p.y * 0.42 * (1 - 0.35 * p.z), p.z * 1.5)),
        P.capsule(0.11, 0.3, '#8FB3DC', { at: [0, -0.06, 1.55], rot: [Math.PI / 2, 0, 0] }), P.cone(0.24, 0.55, '#7FA3CF', { at: [0, 0.5, -0.1], rot: [-0.5, 0, 0], scale: [0.35, 1, 1] }, 14),
        ...[-1, 1].map((s) => P.sphere(0.36, '#7FA3CF', { at: [s * 0.3, 0, -1.55], scale: [1, 0.16, 0.6], rot: [0, s * 0.5, 0] }, 14)), P.sphere(0.3, '#E8F1FB', { at: [0, -0.2, 0.3], scale: [0.95, 0.8, 3] }, 16),
        ...[-1, 1].map((s) => P.sphere(0.045, '#2B2330', { at: [s * 0.3, 0.05, 1.02] }, 8)),
      ]), h.bag)
      g.scale.setScalar(1.6)
      h.scene.add(g)
      return g
    })
  }
  private bird(b: (typeof BIRDS)[number], i: number): Bird {
    const { bag, scene } = this.h
    const root = new Group()
    root.position.set(b.x, groundAt(b.x, b.z), b.z)
    root.rotation.y = b.face
    root.scale.setScalar(b.s)
    root.userData.pick = `flamingo:${i}`
    const legs = [-1, 1].map((s) => {
      const g = new Group()
      g.position.set(s * 0.055, 0.74, 0)
      g.add(solid(merge([P.capsule(0.015, 0.7, DEEP, { at: [0, -0.36, 0] }), P.sphere(0.027, DEEP, { at: [0, -0.36, 0] }, 10), P.sphere(0.05, DEEP, { at: [0, -0.73, 0.03], scale: [0.9, 0.25, 1.3] }, 10)]), bag))
      root.add(g)
      return g
    })
    const body = new Group()
    body.position.y = 0.86
    body.add(solid(merge([
      sculpt(PINK, 24, (p) => p.set(p.x * 0.17, p.y * 0.17 + 0.03 * p.z * p.z, p.z * 0.27)),
      ...[-1, 1].map((s) => sculpt('#FFB3D0', 18, (p) => p.set(s * 0.13 + p.x * 0.06, 0.03 + p.y * 0.12, -0.05 + p.z * 0.22))),
      P.cone(0.09, 0.2, DEEP, { at: [0, 0.06, -0.3], rot: [-1.9, 0, 0], scale: [1, 1, 0.6] }, 14),
    ]), bag))
    root.add(body)
    // An S of a neck, pivoting at the chest: overlapping balls along a curve, then the head and its dipped bill.
    const neck = new Group()
    neck.position.set(0, 0.04, 0.2)
    const parts = Array.from({ length: 22 }, (_, n) => {
      const k = n / 21
      return P.sphere(0.047 - 0.012 * k, PINK, { at: [0, k * 0.56, 0.1 * Math.sin(k * Math.PI * 2) + 0.05 * k] }, 10)
    })
    parts.push(P.sphere(0.078, PINK, { at: [0, 0.6, 0.09], scale: [0.9, 0.92, 1.12] }, 18), P.capsule(0.03, 0.06, '#FFF6EA', { at: [0, 0.575, 0.185], rot: [Math.PI / 2 + 0.5, 0, 0] }), P.sphere(0.03, '#3E3145', { at: [0, 0.538, 0.228], scale: [0.9, 1.4, 0.9] }, 10))
    for (const s of [-1, 1]) parts.push(P.sphere(0.021, '#FFFFFF', { at: [s * 0.058, 0.62, 0.12] }, 12), P.sphere(0.0145, '#33233B', { at: [s * 0.068, 0.621, 0.129] }, 10), P.sphere(0.005, '#FFFFFF', { at: [s * 0.077, 0.628, 0.139] }, 6))
    neck.add(solid(merge(parts), bag))
    body.add(neck)
    scene.add(root)
    return { root, body, neck, legs, dip: 0, dance: -1, next: 3 + i * 2.7 }
  }

  anchorAt(id: string) {
    if (this.h.using || this.h.floor === 'roof') return null
    const b = this.birds[Number(id.slice(9))]
    return { at: b.root.position.clone().add(new Vector3(0, 0.95, 0)), r: 0.42 }
  }
  tap(id: string | null) {
    if (this.h.using || !id?.startsWith('flamingo:')) return false
    const first = Number(id.slice(9))
    sfx.honk()
    this.birds.forEach((b, i) => this.h.after(Math.abs(i - first) * 0.18, () => {
      b.dance = 0
      sfx.dip(i * 2)
    }))
    return true
  }
  update(dt: number, t: number) {
    this.birds.forEach((b, i) => {
      b.next -= dt
      if (b.next < 0) {
        b.dip = 1
        b.next = 5 + Math.random() * 6
      }
      b.dip = Math.max(0, b.dip - dt / 2.4)
      if (b.dance >= 0) {
        b.dance += dt / 1.8
        if (b.dance > 1) b.dance = -1
      }
      const d = b.dance >= 0 ? Math.sin(b.dance * Math.PI) : 0
      const down = Math.min(1, bell(b.dip) * 1.5) * (1 - d)
      const k = damp(dt, 8)
      b.neck.rotation.x += (Math.sin(t * 1.1 + i) * 0.05 + down * 2.35 + d * Math.sin(t * 16) * 0.25 - b.neck.rotation.x) * k
      b.body.rotation.x += (down * 0.4 - b.body.rotation.x) * k
      b.body.rotation.z = d * Math.sin(t * 11) * 0.22
      b.body.position.y = 0.86 + d * Math.abs(Math.sin(t * 11)) * 0.07
      // One leg tucked up, then the other.
      const tuck = Math.sin(t * 0.21 + i * 2) > 0 ? 0 : 1
      b.legs.forEach((leg, n) => (leg.rotation.x += ((d ? Math.max(0, Math.sin(t * 11 + n * Math.PI)) * d * 1.1 : n === tuck ? 1.25 : 0) - leg.rotation.x) * k))
      b.legs.forEach((leg, n) => (leg.scale.y += ((n === tuck && !d ? 0.55 : 1) - leg.scale.y) * k))
    })
    // The dolphins: a leap every few seconds, one behind the other.
    this.leap += dt / 7
    this.dolphins.forEach((g, i) => {
      const run = this.leap - i * 0.07
      const n = Math.floor(run)
      const k = (run - n) / 0.24
      g.visible = k > 0 && k < 1
      if (!g.visible) return
      const way = n % 2 ? -1 : 1
      const x0 = (((n * 7) % 5) - 2) * 4
      g.position.set(x0 + way * (k - 0.5) * 9, bell(k) * 3.4 - 0.9, 42 + i * 3)
      g.rotation.set(0, (way * Math.PI) / 2, 0)
      g.rotateX((k - 0.5) * 2.1)
      if (this.h.using === 'spyglass' && k < 0.06 && i === 0 && !this.called) {
        this.called = true
        sfx.dolphin()
      } else if (k > 0.5 && i === 0) this.called = false
    })
    if (this.h.using === 'spyglass' && this.dolphins[0].visible) this.h.once(L.house.dolphins)
  }
  qa() {
    return { dolphins: this.dolphins[0].visible }
  }
}
