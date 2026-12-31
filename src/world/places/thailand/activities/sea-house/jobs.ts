// Fixing the sea house: one close-up per job, each fixed with her own finger, in any order.
//   deck      slide a candy-colored plank into each gap in the porch, then hammer its two nails flat
//   roof      five holes, five pieces of colored glass: put each in the hole its own shape (they glow at the party)
//   paint     dip the roller in a pot and roll paint over the old front wall, every stroke hers
//   windows   rub the dried salt off with a soapy sponge; the flower box blooms, and somebody looks out
//   lights    the last one, once all four are done: light the bulbs along the porch while the sun goes down
import { Group, Mesh, MeshBasicMaterial, Plane, PlaneGeometry, Quaternion, Raycaster, Vector3, type PerspectiveCamera } from 'three'
import { clamp, type Line } from '../../../../../sdk'
import type { Shot } from '../../../../engine3d/camera'
import type { Bag } from '../../../../engine3d/dispose'
import { DragPlane, Flights, nearestSlot } from '../../../../engine3d/drag'
import type { Floaters } from '../../../../engine3d/floaters'
import { setGlow } from '../../../../engine3d/glow'
import { radialAlpha, softTexture } from '../../../../engine3d/softTexture'
import { PAL, toon } from '../../../../engine3d/toon'
import { knobs } from '../../../../kit/knobs'
import type { Avatar } from '../../characters/avatar'
import { L } from '../../lines'
import type { AnchorSpot } from '../../trip/legs/stage'
import { glassShape, plank, type House } from './house'
import { K, PAINTS, WOOD } from './kit'
import { BULBS, FRONT_Z, GAP, GAPS, HOLES, WALL_H, WINDOWS, type Job, type XZ } from './layout'
import type { Scenery } from './scenery'
import { sfx } from './sounds'

const { P, merge, solid } = K
const V = (x: number, y: number, z: number) => new Vector3(x, y, z)

/** How the fixing feels under her finger (?feel=1). */
export const FIX = knobs('seaHouseFix', 'Fixing the house', 'src/world/places/thailand/activities/sea-house/jobs.ts', {
  roller: { value: 0.3, min: 0.15, max: 0.6, step: 0.01, label: 'Roller width', unit: 'm', note: 'half as wide as the stripe it paints', main: true },
  sponge: { value: 0.24, min: 0.1, max: 0.5, step: 0.01, label: 'Sponge size', unit: 'm', note: 'how much salt one rub takes off', main: true },
  snap: { value: 95, min: 40, max: 180, step: 5, label: 'Snap', unit: 'px', note: 'how close a plank or a glass shape must be to jump into place', main: true },
  hits: { value: 1, min: 1, max: 4, step: 1, label: 'Hammer hits', note: 'taps to drive a nail in', main: true },
}, { sections: ['deck', 'roof', 'paint', 'windows'] })

export interface Ctx {
  /** The job's own things: thrown away when she's out of its close-up. */
  bag: Bag
  /** What stays on the house afterwards (the nails, the bulbs' glow). */
  keep: Bag
  house: House
  sea: Scenery
  k: Avatar
  root: Group
  stars: Floaters
  drops: Floaters
  flights: Flights
  cam: PerspectiveCamera
  /** The canvas in CSS pixels. */
  size(): { w: number; h: number }
  say(l: Line): void
  later(s: number, f: () => void): void
  /** Walks her along the porch, round whatever stands on it. */
  walk(to: XZ, then?: () => void): void
  /** The job's work is done: the world celebrates and takes her out of the close-up. */
  finish(after: number): void
  /** The sky (0 day .. 1 sunset). */
  dusk(k: number): void
  savePaint(url: string, color: string): void
}

export interface Work {
  id: Job | 'lights'
  shot(tall: boolean): Shot
  step(dt: number, t: number): void
  /** True when the finger has hold of something (the camera stays put). */
  down(x: number, y: number): boolean
  move(x: number, y: number): void
  up(): void
  tap(id: string | null, x: number, y: number): void
  anchor(id: string): AnchorSpot | null
  hint(): Vector3 | null
  leave(): void
  qa(): Record<string, unknown>
}

const ray = new Raycaster()
const plane = new Plane()
function onPlane(c: Ctx, x: number, y: number, normal: Vector3, through: Vector3, out = new Vector3()): Vector3 | null {
  const { w, h } = c.size()
  ray.setFromCamera({ x: (x / w) * 2 - 1, y: -(y / h) * 2 + 1 } as never, c.cam)
  plane.setFromNormalAndCoplanarPoint(normal, through)
  return ray.ray.intersectPlane(plane, out)
}
function screen(c: Ctx, p: Vector3) {
  const { w, h } = c.size()
  const v = p.clone().project(c.cam)
  return { x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * h }
}
const UP = V(0, 1, 0)
const OUT = V(0, 0, 1)

// ================================================================ the porch

export class DeckWork implements Work {
  readonly id = 'deck'
  private i = 0
  private loose: Group | null = null
  private held = false
  private grab = V(0, 0, 0)
  private nails: { g: Group; hits: number; x: number; z: number }[] = []
  private hammer: Group
  private swing = { t: 1, x: 0, z: 0 }
  private spot = V(0, 0.05, 0)
  private outline: Mesh
  private flip = { t: 1, dir: 1 }
  private hits = 0
  private busy = false

  constructor(private c: Ctx) {
    c.house.lights.visible = false
    c.house.rails.visible = false
    this.hammer = solid(merge([P.cyl(0.045, 0.055, 0.75, WOOD.pale, { at: [0, 0.38, 0] }, 10), P.rbox(0.42, 0.2, 0.2, 0.06, '#9B7BFF', { at: [0, 0.8, 0] }), P.cyl(0.11, 0.11, 0.08, '#FFE08A', { at: [0.23, 0.8, 0], rot: [0, 0, Math.PI / 2] }, 14), P.cyl(0.11, 0.11, 0.08, '#FFE08A', { at: [-0.23, 0.8, 0], rot: [0, 0, Math.PI / 2] }, 14)]), c.bag)
    this.hammer.visible = false
    c.root.add(this.hammer)
    this.outline = new Mesh(c.bag.add(new PlaneGeometry(GAP.w + 0.12, GAP.z1 - GAP.z0 + 0.18).rotateX(-Math.PI / 2)), c.bag.add(new MeshBasicMaterial({ color: PAL.hotpink, transparent: true, opacity: 0.5, depthWrite: false })))
    this.outline.renderOrder = 3
    c.root.add(this.outline)
    this.next()
  }
  private get gx() {
    return GAPS[Math.min(this.i, GAPS.length - 1)]
  }
  private get gz() {
    return (GAP.z0 + GAP.z1) / 2
  }
  private next() {
    const { c } = this
    const p = plank(this.i, c.bag)
    this.loose = p
    this.busy = false
    this.spot.set(this.gx + 1.05, 0.13, this.gz + 0.05)
    c.root.add(p)
    c.flights.add(p, V(this.gx + 1.6, 3.2, this.gz), this.spot, { dur: 0.5, arc: 0.2, then: () => sfx.plank() })
    p.rotation.y = 0.16
    this.outline.visible = true
    this.outline.position.set(this.gx, 0.03, this.gz)
    // Kaylee stands on the other side of the gap, watching.
    c.walk([this.gx - 0.95, 3.9], () => c.k.face(0.5))
  }
  shot(tall: boolean): Shot {
    return { center: V(this.gx + 0.1, 0.35, 3.45), half: tall ? V(1.75, 0.9, 1.5) : V(2.5, 0.9, 1.5), yaw: 8, pitch: 42, minDist: 4 }
  }
  down(x: number, y: number) {
    const p = this.loose
    if (!p || this.busy) return false
    const at = onPlane(this.c, x, y, UP, V(0, 0.15, 0))
    if (!at || Math.abs(at.x - p.position.x) > 0.75 || Math.abs(at.z - p.position.z) > 1.6) return false
    // (Still on its way down to her: she catches it.)
    this.c.flights.cancel(p)
    this.grab.copy(at).sub(p.position)
    this.held = true
    setGlow(p, PAL.hotpink)
    sfx.pop()
    return true
  }
  move(x: number, y: number) {
    const p = this.loose
    if (!this.held || !p) return
    const at = onPlane(this.c, x, y, UP, V(0, 0.15, 0))
    if (!at) return
    p.position.set(clamp(at.x - this.grab.x, this.gx - 2, this.gx + 2), 0.22, clamp(at.z - this.grab.z, 1.9, 5))
    p.rotation.y *= 0.8
    const a = screen(this.c, p.position)
    const b = screen(this.c, V(this.gx, 0, this.gz))
    if (Math.hypot(a.x - b.x, a.y - b.y) < FIX.snap * 0.6) this.drop()
  }
  up() {
    if (!this.held || !this.loose) return
    const a = screen(this.c, this.loose.position)
    const b = screen(this.c, V(this.gx, 0, this.gz))
    if (Math.hypot(a.x - b.x, a.y - b.y) < FIX.snap * 1.3) this.drop()
    else {
      this.held = false
      setGlow(this.loose, null)
      this.c.flights.add(this.loose, this.loose.position.clone(), this.spot, { dur: 0.3, arc: 0.15 })
    }
  }
  private drop() {
    const { c } = this
    const p = this.loose!
    this.held = false
    this.busy = true
    setGlow(p, null)
    p.rotation.y = 0
    c.flights.add(p, p.position.clone(), V(this.gx, 0, this.gz), {
      dur: 0.18, arc: 0.06,
      then: () => {
        sfx.plank()
        c.drops.burst(V(this.gx, 0.1, this.gz), 8, 1.2, 1.4, 0.5, 0.07)
        this.outline.visible = false
        for (const z of [GAP.z0 + 0.3, GAP.z1 - 0.3]) {
          const g = solid(merge([P.cyl(0.03, 0.03, 0.3, '#A9A7BC', { at: [0, -0.13, 0] }, 8), P.cyl(0.115, 0.1, 0.055, '#FFD84D', { at: [0, 0.03, 0] }, 16)]), c.keep)
          g.position.set(this.gx, 0.24, z)
          c.root.add(g)
          this.nails.push({ g, hits: 0, x: this.gx, z })
        }
        if (this.i === 0) c.say(L.seaHouse.nails)
      },
    })
  }
  private hit(n: (typeof this.nails)[number]) {
    if (n.hits >= FIX.hits) return
    n.hits++
    this.hits++
    this.swing = { t: 0, x: n.x, z: n.z }
    this.c.later(0.11, () => {
      sfx.hammer()
      n.g.position.y = 0.24 - (0.215 * n.hits) / FIX.hits
      n.g.scale.set(1.25, 0.7, 1.25)
      this.c.stars.burst(V(n.x, 0.25, n.z), 5, 1.3, 1.6, 0.45, 0.09)
      // The third plank is a cheeky one: hit one end and the other flips up and tosses her in the air.
      if (this.i === 2 && this.nails.every((q) => q.hits <= 1) && this.nails.filter((q) => q.hits).length === 1 && this.flip.t >= 1 && n.hits === 1) {
        this.flip = { t: 0, dir: n.z > this.gz ? 1 : -1 }
        sfx.boing()
        const k = this.c.k
        k.hopTo(k.position.clone(), 0.9, 1.5, () => sfx.giggle())
      }
      if (this.nails.every((q) => q.hits >= FIX.hits)) this.c.later(0.25, () => this.fixed())
    })
  }
  private fixed() {
    const { c } = this
    if (!this.nails.length) return
    c.house.planks[this.i].visible = true
    if (this.loose) c.root.remove(this.loose)
    for (const n of this.nails) {
      // The nails' heads stay, little gold dots.
      n.g.position.y = 0.025
      n.g.scale.set(0.6, 0.4, 0.6)
      c.house.planks[this.i].attach(n.g)
    }
    this.nails = []
    this.loose = null
    sfx.note(this.i * 2)
    c.stars.burst(V(this.gx, 0.3, this.gz), 14, 1.8, 2.2, 0.8, 0.13)
    // She tests it: up onto the new plank and a bounce.
    c.k.stop()
    c.k.hopTo(V(this.gx, 0, 3.7), 0.4, 0.5, () => sfx.thump())
    this.i++
    if (this.i >= GAPS.length) c.finish(0.8)
    else c.later(0.75, () => this.next())
  }
  tap(id: string | null) {
    if (id?.startsWith('nail:')) {
      const n = this.nails[Number(id.slice(5))]
      if (n) this.hit(n)
    } else if (id === 'work:plank' && this.loose && !this.busy) this.drop()
    else if (id === 'family:kaylee') this.c.k.react('hop')
  }
  step(dt: number, t: number) {
    const s = this.swing
    s.t = Math.min(1, s.t + dt / 0.34)
    this.hammer.visible = s.t < 1
    if (s.t < 1) {
      this.hammer.position.set(s.x + 0.72, 0.28, s.z)
      // (Swinging from her right: the head comes down on the nail.)
      this.hammer.rotation.z = 0.5 + (s.t < 0.33 ? (s.t / 0.33) * 1.07 : 1.07 - ((s.t - 0.33) / 0.67) * 0.9)
    }
    for (const n of this.nails) n.g.scale.lerp(V(1, 1, 1), 1 - Math.exp(-dt * 14))
    this.flip.t = Math.min(1, this.flip.t + dt / 0.8)
    if (this.loose && this.busy) this.loose.rotation.x = this.flip.t < 1 ? this.flip.dir * Math.sin(this.flip.t * Math.PI) * 0.22 * (1 - this.flip.t * 0.4) : 0
    const m = this.outline.material as MeshBasicMaterial
    m.opacity = 0.35 + 0.25 * Math.sin(t * 5)
  }
  anchor(id: string): AnchorSpot | null {
    if (id.startsWith('nail:')) {
      const n = this.nails[Number(id.slice(5))]
      return n && n.hits < FIX.hits ? { at: V(n.x, 0.26, n.z), r: 0.3, glow: true, max: 110, prio: 4 } : null
    }
    if (id === 'work:plank') return this.loose && !this.busy ? { at: this.loose.position.clone(), r: 0.34, max: 130, prio: 3 } : null
    return null
  }
  hint() {
    const n = this.nails.find((q) => q.hits < FIX.hits)
    return n ? V(n.x, 0.3, n.z) : this.loose ? this.loose.position.clone() : null
  }
  leave() {
    this.c.house.lights.visible = true
    this.c.house.rails.visible = true
    if (this.loose) this.c.root.remove(this.loose)
    for (const n of this.nails) this.c.root.remove(n.g)
    this.c.root.remove(this.hammer, this.outline)
    // Planks already nailed stay nailed until she leaves the house; a half-done porch starts again.
    if (this.i < GAPS.length) this.c.house.planks.forEach((p) => (p.visible = false))
  }
  qa() {
    return { plank: this.i, nails: this.nails.map((n) => n.hits), hits: this.hits }
  }
}

// ================================================================ the roof

export class RoofWork implements Work {
  readonly id = 'roof'
  private pieces: { g: Group; k: number; home: Vector3; done: boolean }[]
  private scaffold: Group
  private held = -1
  private drag = new DragPlane()
  private ring: Mesh
  private wrong = 0
  private wob = new Map<number, number>()
  private lean = new Quaternion().setFromAxisAngle(V(1, 0, 0), 0.95)
  private landed = 0
  private Y = 2.06
  private Z = 3.35

  constructor(private c: Ctx) {
    c.house.lights.visible = false
    // A swing of planks on ropes in front of the roof, with the glass on it.
    this.scaffold = solid(merge([P.rbox(7.2, 0.09, 0.62, 0.03, WOOD.pale, {}), P.rbox(7.2, 0.1, 0.08, 0.03, PAL.pink, { at: [0, 0.02, 0.31] }), ...[-3.4, 3.4].map((x) => P.cyl(0.03, 0.03, 6, '#F3E3C3', { at: [x, 3, 0] }, 6))]), c.bag)
    this.scaffold.position.set(0, this.Y - 0.06, this.Z)
    c.root.add(this.scaffold)
    const order = [3, 0, 4, 1, 2]
    this.pieces = order.map((k, i) => {
      const g = glassShape(HOLES[k].shape, 0.42, c.bag)
      const home = V((i - 2) * 1.12 - 0.35, this.Y + 0.38, this.Z - 0.05)
      g.position.copy(home)
      g.quaternion.copy(this.lean)
      c.root.add(g)
      return { g, k, home, done: false }
    })
    this.ring = new Mesh(c.bag.add(new PlaneGeometry(1.5, 1.5)), c.bag.add(new MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0, depthWrite: false })))
    this.ring.visible = false
    c.k.stop()
    c.k.place(3.0, this.Y, this.Z, 200)
  }
  shot(tall: boolean): Shot {
    return { center: V(0, 2.95, 1.9), half: tall ? V(3.25, 1.5, 1.6) : V(3.9, 1.35, 1.6), yaw: 0, pitch: 34, minDist: 5 }
  }
  down(x: number, y: number) {
    const near = nearestSlot(this.pieces.filter((p) => !p.done).map((p) => ({ key: p, ...screen(this.c, p.g.position) })), x, y, 85)
    if (!near) return false
    this.held = this.pieces.indexOf(near.key)
    this.c.flights.cancel(near.key.g)
    this.drag.through(this.c.cam, near.key.g.position)
    setGlow(near.key.g, PAL.hotpink)
    sfx.pop()
    return true
  }
  private holes() {
    return HOLES.map((_, i) => ({ key: i, ...screen(this.c, this.c.house.holeAt[i]) })).filter((h) => !this.c.house.shapes[h.key].visible)
  }
  move(x: number, y: number) {
    const p = this.pieces[this.held]
    if (!p) return
    const { w, h } = this.c.size()
    this.drag.at(this.c.cam, x, y - 24, w, h, p.g.position)
    const near = nearestSlot(this.holes(), x, y - 24, FIX.snap * 0.45)
    if (near && near.key === p.k) this.fit(p)
  }
  up() {
    const p = this.pieces[this.held]
    if (!p) return
    const at = screen(this.c, p.g.position)
    const near = nearestSlot(this.holes(), at.x, at.y, FIX.snap)
    if (near && near.key === p.k) return this.fit(p)
    this.held = -1
    setGlow(p.g, null)
    if (near) {
      // The wrong hole: it bounces off, giggling.
      this.wrong++
      sfx.boing()
      this.c.k.react('wiggle')
    } else sfx.fwip()
    this.c.flights.add(p.g, p.g.position.clone(), p.home, { dur: 0.45, arc: 0.9, then: () => this.wob.set(p.k, 0) })
  }
  private fit(p: (typeof this.pieces)[number]) {
    this.held = -1
    p.done = true
    setGlow(p.g, null)
    const at = this.c.house.holeAt[p.k].clone()
    at.y += 0.06
    p.g.quaternion.copy(this.c.house.tilt)
    this.c.flights.add(p.g, p.g.position.clone(), at, {
      dur: 0.22, arc: 0.25,
      then: () => {
        this.c.root.remove(p.g)
        this.c.house.shapes[p.k].visible = true
        sfx.shingle()
        const n = ++this.landed
        sfx.note(n * 2)
        this.c.stars.burst(at, 16, 2, 2, 0.9, 0.15)
        this.c.k.react('hop')
        if (n === this.pieces.length) this.c.finish(0.9)
      },
    })
  }
  tap(id: string | null) {
    if (id?.startsWith('glass:')) {
      const p = this.pieces[Number(id.slice(6))]
      if (p && !p.done) {
        // Tapped, not carried: it turns over and shows where it wants to go.
        this.wob.set(p.k, 0)
        this.c.stars.burst(this.c.house.holeAt[p.k], 8, 1, 1, 0.8, 0.12)
        sfx.shingle()
      }
    } else if (id === 'family:kaylee') this.c.k.react('hop')
  }
  step(dt: number, t: number) {
    for (const [k, v] of this.wob) {
      const p = this.pieces.find((q) => q.k === k)!
      const n = v + dt / 0.7
      const s = 1 + Math.sin(n * 16) * 0.14 * (1 - n)
      p.g.scale.setScalar(n >= 1 ? 1 : s)
      if (n >= 1) this.wob.delete(k)
      else this.wob.set(k, n)
    }
    this.pieces.forEach((p, i) => {
      if (!p.done && i !== this.held && !this.c.flights.has(p.g)) p.g.position.y = p.home.y + Math.sin(t * 2 + i) * 0.03
    })
    this.c.k.lookAt(0, 3, 1)
  }
  anchor(id: string): AnchorSpot | null {
    if (!id.startsWith('glass:')) return null
    const i = Number(id.slice(6))
    const p = this.pieces[i]
    return p && !p.done ? { at: p.g.position.clone(), r: 0.45, max: 140, prio: 4 } : null
  }
  hint() {
    return this.pieces.find((p) => !p.done)?.g.position.clone() ?? null
  }
  leave() {
    this.c.house.lights.visible = true
    this.c.root.remove(this.scaffold)
    for (const p of this.pieces) this.c.root.remove(p.g)
    // (A piece still on its way into its hole doesn't count: only what landed.)
    if (this.landed < this.pieces.length) this.c.house.shapes.forEach((s) => (s.visible = false))
    this.c.k.lookAway()
    this.c.k.place(2.2, 0, 3.6, 0)
  }
  qa() {
    const { c } = this
    return { placed: this.pieces.filter((p) => p.done).length, wrong: this.wrong, pieces: this.pieces.map((p) => ({ k: p.k, done: p.done, at: screen(c, p.g.position), to: screen(c, c.house.holeAt[p.k]) })) }
  }
}

// ================================================================ the paint

export class PaintWork implements Work {
  readonly id = 'paint'
  private color: string
  private roller = new Group()
  private drum: Group
  private last: Vector3 | null = null
  private down_ = false
  private speed = 0
  private part = 0
  private tall = false
  private ending = -1
  private dip = 1
  private painted = 0
  /** The color of a stroke that isn't saved yet. */
  private fresh: string | null = null
  private rolled = 0

  constructor(private c: Ctx, color: string, private again: boolean) {
    this.color = PAINTS.includes(color as (typeof PAINTS)[number]) ? color : PAINTS[0]
    c.house.lights.visible = false
    c.house.rails.visible = false
    this.drum = solid(P.cyl(0.13, 0.13, 0.58, '#FFFFFF', { rot: [0, 0, Math.PI / 2] }, 18), c.bag)
    this.roller.add(this.drum, solid(merge([P.cyl(0.022, 0.022, 0.42, '#8A8A92', { at: [0.34, -0.14, 0.05], rot: [0.2, 0, 0] }, 8), P.cyl(0.022, 0.022, 0.4, '#8A8A92', { at: [0.17, -0.34, 0.09], rot: [0, 0, Math.PI / 2] }, 8), P.cyl(0.05, 0.06, 0.5, PAL.hotpink, { at: [0, -0.62, 0.12], rot: [0.12, 0, 0] }, 12)]), c.bag))
    this.roller.position.set(1.2, 1.3, FRONT_Z + 0.35)
    c.root.add(this.roller)
    this.wet()
    this.pots()
    c.walk([-1.4, 2.6])
  }
  private wet() {
    const m = this.drum.children[0] as Mesh
    m.material = toon(this.color === 'rainbow' ? '#FFB6DA' : this.color)
  }
  /** The pots stand in front of the part of the wall she's painting. */
  private pots() {
    const cx = this.tall ? (this.part ? 2.5 : -2.5) : 0
    const gap = this.tall ? 0.72 : 1.05
    this.c.sea.pots.forEach((p, i) => {
      p.position.set(cx + (i - 2.5) * gap, 0, 3.55)
      p.scale.setScalar(this.tall ? 1.15 : 1.4)
    })
  }
  shot(tall: boolean): Shot {
    if (tall !== this.tall) {
      this.tall = tall
      this.pots()
    }
    if (tall) return { center: V(this.part ? 2.5 : -2.5, 1.0, FRONT_Z + 0.6), half: V(2.6, 1.7, 0.7), yaw: 0, pitch: 9, minDist: 5 }
    return { center: V(0, 1.1, FRONT_Z + 0.6), half: V(4.95, 1.7, 0.7), yaw: 0, pitch: 9, minDist: 6 }
  }
  private at(x: number, y: number) {
    return onPlane(this.c, x, y, OUT, V(0, 0, FRONT_Z + 0.06))
  }
  private pot(x: number, y: number) {
    const near = nearestSlot(this.c.sea.pots.map((p, i) => ({ key: i, ...screen(this.c, p.position.clone().setY(0.25)) })), x, y, 52)
    return near?.key ?? -1
  }
  private pick(i: number) {
    this.color = PAINTS[i]
    this.wet()
    this.dip = 0
    sfx.splash()
    const p = this.c.sea.pots[i].position
    this.c.drops.burst(p.clone().setY(0.6), 10, 1.4, 2.6, 0.7, 0.1, i === 5 ? -1 : i)
  }
  down(x: number, y: number) {
    if (this.ending >= 0) return true
    const p = this.pot(x, y)
    if (p >= 0) {
      this.pick(p)
      return true
    }
    const at = this.at(x, y)
    if (!at || at.y > WALL_H + 0.3 || at.y < -0.2) return false
    this.down_ = true
    this.last = at.clone()
    this.stroke(at)
    return true
  }
  move(x: number, y: number) {
    if (!this.down_) return
    const at = this.at(x, y)
    if (at) this.stroke(at)
    // Painting it again on a tall screen: roll off the inner edge and the other half slides in.
    const { w } = this.c.size()
    if (this.again && this.tall && (this.part ? x < w * 0.1 : x > w * 0.9)) this.turn()
  }
  /** To the other half of the wall (a tall screen shows one at a time). */
  private turn() {
    this.part = 1 - this.part
    this.down_ = false
    this.last = null
    this.pots()
    sfx.whoosh()
  }
  private stroke(at: Vector3) {
    const a = this.last ?? at
    const y = clamp(at.y, 0, WALL_H)
    const d = Math.hypot(at.x - a.x, y - a.y)
    this.rolled += d
    this.fresh = this.color
    this.painted += this.c.house.paint.roll(a.x, a.y, at.x, y, FIX.roller, this.color)
    this.speed = Math.min(1, this.speed + d * 1.4)
    this.drum.rotation.x += (y - a.y) * 7 + d
    this.last = at.clone().setY(y)
    this.roller.position.set(at.x, y, FRONT_Z + 0.2)
    if (Math.random() < d * 5) this.c.drops.emit(V(at.x, y, FRONT_Z + 0.2), V((Math.random() - 0.5) * 1.6, 1 + Math.random(), 0.8 + Math.random()), 0.6, 0.07, this.color === 'rainbow' ? -1 : PAINTS.indexOf(this.color as never))
    this.check()
  }
  /** How much of the old paint is left in the half she's on. */
  private check() {
    const wall = this.c.house.paint
    if (this.again || this.ending >= 0) return
    const dry = wall.dry()
    if (this.tall) {
      const here = dry.filter((p) => (this.part ? p.x > 0 : p.x <= 0)).length
      const there = dry.length - here
      if (here < 22 && there > 22) return this.turn()
    }
    if (wall.done > 0.87) {
      this.ending = 0
      this.down_ = false
      sfx.whoosh()
    }
  }
  up() {
    this.down_ = false
    this.last = null
    this.keep()
  }
  /** Painting it again: the house is the color she last rolled on (not one she only dipped in), round the sides too. */
  private keep() {
    if (!this.again || !this.fresh) return
    this.c.house.sidePaint(this.fresh)
    this.c.savePaint(this.c.house.paint.save(), this.fresh)
    this.fresh = null
  }
  tap(id: string | null) {
    if (id === 'family:kaylee') this.c.k.react('hop')
    if (id?.startsWith('pot:') && this.dip > 0.5) this.pick(Number(id.slice(4)))
  }
  step(dt: number, t: number) {
    const { c } = this
    this.speed *= Math.exp(-dt * 5)
    if (this.down_ && this.speed > 0.04) sfx.roll(this.speed)
    this.dip = Math.min(1, this.dip + dt / 0.4)
    if (!this.down_) {
      this.roller.position.y += (1.25 + Math.sin(t * 2) * 0.05 - this.roller.position.y) * dt * 3
      this.roller.position.z += (FRONT_Z + 0.55 - this.roller.position.z) * dt * 6
    }
    this.roller.rotation.z = Math.sin(this.dip * Math.PI) * 0.6
    c.sea.pots.forEach((p, i) => (p.rotation.z = PAINTS[i] === this.color ? Math.sin(t * 4) * 0.05 : 0))
    // Kaylee runs along beside the roller, never under it.
    const k = c.k
    if (!k.walking && this.last) {
      const x = this.last.x > k.position.x ? this.last.x - 1.7 : this.last.x + 1.7
      if (Math.abs(this.last.x - k.position.x) < 1.1 || Math.abs(this.last.x - k.position.x) > 3) c.walk([clamp(x, this.tall && this.part ? 0.2 : -4.8, this.tall && !this.part ? -0.2 : 4.8), 2.6])
      else k.lookAt(this.last.x, this.last.y, this.last.z)
    }
    // The last bits paint themselves, dot by dot, then the sides of the house too.
    if (this.ending >= 0 && this.ending < 9) {
      this.ending += dt
      const dry = c.house.paint.dry()
      for (const p of dry.sort((a, b) => a.x - b.x).slice(0, 4)) {
        c.house.paint.roll(p.x - 0.05, p.y, p.x + 0.05, p.y, 0.24, this.color)
        c.stars.burst(V(p.x, p.y, FRONT_Z + 0.3), 2, 0.8, 1, 0.5, 0.1)
      }
      if (!dry.length || this.ending > 2.5) {
        this.ending = 9
        c.house.sidePaint(this.color)
        c.savePaint(c.house.paint.save(), this.color)
        c.finish(0.5)
      }
    }
  }
  anchor(id: string): AnchorSpot | null {
    if (!id.startsWith('pot:')) return null
    const p = this.c.sea.pots[Number(id.slice(4))]
    return { at: p.position.clone().setY(0.3), r: 0.4, max: 96, prio: 2 }
  }
  hint() {
    const dry = this.c.house.paint.dry()
    const p = dry[Math.floor(dry.length / 2)]
    return p ? V(p.x, p.y, FRONT_Z + 0.1) : null
  }
  leave() {
    const { c } = this
    this.keep()
    c.house.lights.visible = true
    c.house.rails.visible = true
    c.root.remove(this.roller)
    c.k.lookAway()
    parkPots(c.sea)
    c.sea.pots.forEach((p) => (p.rotation.z = 0))
  }
  qa() {
    return { painted: +this.c.house.paint.done.toFixed(2), rolled: +this.rolled.toFixed(1), color: this.color, part: this.part }
  }
}
/** The pots wait at the end of the porch until she wants them. */
export function parkPots(sea: Scenery) {
  sea.pots.forEach((p, i) => {
    p.position.set(5.35 + (i % 3) * 0.52, 0, 0.35 + Math.floor(i / 3) * 0.55)
    p.scale.setScalar(1)
  })
}

// ================================================================ the windows

export class WindowWork implements Work {
  readonly id = 'windows'
  private i = 0
  private sponge: Group
  private down_ = false
  private last = V(0, 0, 0)
  private speed = 0
  private friend: Group
  private pop = 0
  private busy = 0
  private rubs = 0

  constructor(private c: Ctx) {
    c.house.lights.visible = false
    c.house.rails.visible = false
    this.sponge = solid(merge([P.rbox(0.46, 0.3, 0.2, 0.09, '#FFD84D', {}), P.rbox(0.46, 0.3, 0.07, 0.03, '#6CCB9F', { at: [0, 0, 0.11] }), ...[0, 1, 2, 3, 4].map((i) => P.sphere(0.035, '#F2B92E', { at: [-0.15 + i * 0.075, (i % 2) * 0.1 - 0.05, -0.09] }, 6)), P.sphere(0.028, '#2B2330', { at: [-0.08, 0.04, 0.15] }, 8), P.sphere(0.028, '#2B2330', { at: [0.08, 0.04, 0.15] }, 8), P.torus(0.05, 0.012, '#2B2330', { at: [0, -0.01, 0.15], rot: [0, 0, Math.PI] }, Math.PI)]), c.bag)
    c.root.add(this.sponge)
    // Who's inside, waving: a little tokay gecko on the glass.
    const g = '#8FA9E8'
    this.friend = solid(merge([P.sphere(0.2, g, { at: [0, 0.32, 0], scale: [1.15, 0.85, 0.8] }), P.sphere(0.08, '#FFF6C9', { at: [-0.14, 0.43, 0.08] }, 12), P.sphere(0.08, '#FFF6C9', { at: [0.14, 0.43, 0.08] }, 12), P.sphere(0.036, '#2B2330', { at: [-0.13, 0.44, 0.14] }, 8), P.sphere(0.036, '#2B2330', { at: [0.13, 0.44, 0.14] }, 8), P.capsule(0.13, 0.22, g, { at: [0, 0.05, 0] }), P.torus(0.08, 0.014, '#5C6FB5', { at: [0, 0.31, 0.15], rot: [0, 0, Math.PI] }, Math.PI), ...[[-0.24, 0.2], [0.24, 0.2]].flatMap(([x, y]) => [P.capsule(0.035, 0.2, g, { at: [x * 0.8, y - 0.06, 0.04], rot: [0, 0, x < 0 ? 0.9 : -0.9] }), P.sphere(0.055, '#FFB067', { at: [x * 1.25, y + 0.03, 0.06] }, 8)]), ...[0, 1, 2, 3, 4, 5].map((i) => P.sphere(0.025, '#FF9A6B', { at: [Math.cos(i * 2.2) * 0.13, 0.36 + Math.sin(i * 2.2) * 0.08, 0.135] }, 6))]), c.bag)
    this.friend.visible = false
    c.root.add(this.friend)
    this.stand()
  }
  private stand() {
    const w = WINDOWS[this.i]
    this.sponge.position.set(w.x + 0.6, w.y - 0.2, FRONT_Z + 0.3)
    this.c.walk([w.x - 1.35, 2.9], () => this.c.k.face(2.4))
  }
  shot(tall: boolean): Shot {
    const w = WINDOWS[this.i]
    return { center: V(w.x - (tall ? 0 : 0.35), 1.2, FRONT_Z + 0.3), half: tall ? V(1.35, 1.25, 0.5) : V(2.1, 1.15, 0.5), yaw: 0, pitch: 5, minDist: 3.4 }
  }
  private at(x: number, y: number) {
    return onPlane(this.c, x, y, OUT, V(0, 0, FRONT_Z + 0.1))
  }
  down(x: number, y: number) {
    const at = this.at(x, y)
    if (!at || this.busy) return false
    this.down_ = true
    this.last.copy(at)
    this.rub(at)
    return true
  }
  move(x: number, y: number) {
    if (!this.down_ || this.busy) return
    const at = this.at(x, y)
    if (at) this.rub(at)
  }
  private rub(at: Vector3) {
    const w = WINDOWS[this.i]
    const g = this.c.house.grime[this.i]
    const d = at.distanceTo(this.last)
    const n = Math.max(1, Math.ceil(d / 0.1))
    let fresh = false
    for (let k = 1; k <= n; k++) {
      const x = this.last.x + ((at.x - this.last.x) * k) / n
      const y = this.last.y + ((at.y - this.last.y) * k) / n
      fresh = g.art.rub(x - w.x, y - w.y, FIX.sponge) || fresh
    }
    this.rubs += d
    this.speed = Math.min(1, this.speed + d * 1.5)
    this.last.copy(at)
    this.sponge.position.set(clamp(at.x, w.x - 1.1, w.x + 1.1), clamp(at.y, w.y - 0.8, w.y + 0.8), FRONT_Z + 0.22)
    if (Math.random() < 0.25 + d * 3) this.c.drops.emit(V(at.x + (Math.random() - 0.5) * 0.3, at.y, FRONT_Z + 0.3), V((Math.random() - 0.5) * 0.7, 0.5 + Math.random() * 0.6, 0.4), 0.9, 0.09 + Math.random() * 0.08, 6)
    if (g.art.clean > 0.86) this.clean()
  }
  private clean() {
    const { c } = this
    const w = WINDOWS[this.i]
    const g = c.house.grime[this.i]
    this.busy = 1
    this.down_ = false
    g.art.wipe()
    g.mesh.visible = false
    sfx.squeak()
    sfx.note(4 + this.i * 3)
    c.stars.burst(V(w.x, w.y, FRONT_Z + 0.3), 18, 2, 1.4, 0.9, 0.14)
    this.friend.position.set(w.x + (this.i ? -0.3 : 0.3), w.y - w.h / 2 - 0.45, FRONT_Z - 0.14)
    this.friend.visible = true
    this.pop = 0.001
    c.later(0.35, () => sfx.gecko())
    c.k.react('hop')
    if (this.i === WINDOWS.length - 1) return c.finish(1.7)
    c.later(1.7, () => {
      this.friend.visible = false
      this.pop = 0
      this.busy = 0
      this.i++
      this.stand()
    })
  }
  up() {
    this.down_ = false
  }
  tap(id: string | null) {
    if (id === 'family:kaylee') this.c.k.react('hop')
  }
  step(dt: number, t: number) {
    this.speed *= Math.exp(-dt * 5)
    if (this.down_ && this.speed > 0.05) sfx.scrub(this.speed)
    this.sponge.rotation.z = Math.sin(t * (this.down_ ? 18 : 3)) * (this.down_ ? 0.18 : 0.08)
    if (!this.down_) this.sponge.position.z += (FRONT_Z + 0.4 - this.sponge.position.z) * dt * 6
    if (this.pop) {
      this.pop = Math.min(1, this.pop + dt / 0.35)
      const w = WINDOWS[this.i]
      this.friend.position.y = w.y - w.h / 2 - 0.45 + this.pop * 0.55 + Math.sin(t * 9) * 0.02
      this.friend.rotation.z = Math.sin(t * 7) * 0.14
      const b = this.c.house.blooms[this.i]
      b.scale.setScalar(Math.max(0.001, Math.min(1, this.pop * 1.1)) * (1 + Math.sin(t * 10) * 0.04))
    }
  }
  anchor() {
    return null
  }
  hint() {
    const w = WINDOWS[this.i]
    return this.busy ? null : V(w.x, w.y, FRONT_Z + 0.1)
  }
  leave() {
    const { c } = this
    c.house.lights.visible = true
    c.house.rails.visible = true
    c.root.remove(this.sponge, this.friend)
    c.house.blooms.forEach((b, i) => b.scale.setScalar(c.house.grime[i].art.clean > 0.86 ? 1 : 0.001))
  }
  qa() {
    return { window: this.i, clean: this.c.house.grime.map((g) => +g.art.clean.toFixed(2)), rubs: +this.rubs.toFixed(1) }
  }
}

// ================================================================ the lights

export const LIT = ['#FF9CC3', '#FFE08A', '#8FE3C8', '#8FD0FF', '#C7B5FF']
export class LightsWork implements Work {
  readonly id = 'lights'
  private lit = new Set<number>()
  private tall = false
  private half = 0
  constructor(private c: Ctx) {
    c.walk([-0.6, 3.7], () => c.k.face(0))
  }
  shot(tall: boolean): Shot {
    this.tall = tall
    const n = this.lit.size
    if (tall) return { center: V(this.half ? 3.9 : -2.9, 1.75, 3.4), half: V(3.7, 2.1, 1.8), yaw: 0, pitch: 6, minDist: 6 }
    return { center: V(0.5, 1.75, 3), half: V(7.4 - n * 0.02, 2.0, 1.8), yaw: 0, pitch: 6, minDist: 6 }
  }
  private near(x: number, y: number) {
    const s = nearestSlot(this.c.house.bulbs.map((b, i) => ({ key: i, ...screen(this.c, b.at) })).filter((q) => !this.lit.has(q.key)), x, y, 58)
    return s?.key ?? -1
  }
  private light(i: number) {
    if (i < 0 || this.lit.has(i)) return
    const { c } = this
    this.lit.add(i)
    const n = this.lit.size
    lightBulb(c.house, i, c.keep)
    sfx.note(n - 1)
    c.stars.burst(c.house.bulbs[i].at, 9, 1.4, 1, 0.8, 0.13)
    c.dusk(n / BULBS)
    if (this.tall && !this.half && [...Array(BULBS).keys()].filter((q) => q < BULBS / 2).every((q) => this.lit.has(q))) this.half = 1
    if (n === BULBS) c.finish(0.8)
  }
  down(x: number, y: number) {
    this.light(this.near(x, y))
    return true
  }
  move(x: number, y: number) {
    this.light(this.near(x, y))
  }
  up() {}
  tap(id: string | null, x: number, y: number) {
    if (id?.startsWith('bulb:')) this.light(Number(id.slice(5)))
    else if (id === 'family:kaylee') this.c.k.react('hop')
    else this.light(this.near(x, y))
  }
  step(_dt: number, t: number) {
    this.c.house.bulbs.forEach((b, i) => b.mesh.scale.setScalar(this.lit.has(i) ? 1.15 + Math.sin(t * 3 + i) * 0.08 : 1 + Math.max(0, Math.sin(t * 4 - i * 0.7)) * 0.22))
  }
  anchor(id: string): AnchorSpot | null {
    if (!id.startsWith('bulb:')) return null
    const i = Number(id.slice(5))
    return this.lit.has(i) ? null : { at: this.c.house.bulbs[i].at.clone(), r: 0.3, max: 72, prio: 4 }
  }
  hint() {
    const i = [...Array(BULBS).keys()].find((q) => !this.lit.has(q))
    return i === undefined ? null : this.c.house.bulbs[i].at.clone()
  }
  leave() {}
  qa() {
    return { lit: this.lit.size }
  }
}
const litMats = new Map<string, MeshBasicMaterial>()
export function lightBulb(house: House, i: number, bag: Bag) {
  const c = LIT[i % LIT.length]
  const b = house.bulbs[i]
  let m = litMats.get(c)
  if (!m) litMats.set(c, (m = new MeshBasicMaterial({ color: c })))
  b.mesh.material = m
  if (b.mesh.children.length) return
  // A soft halo round it.
  const halo = new Mesh(bag.add(new PlaneGeometry(0.95, 0.95)), haloMat(bag))
  halo.renderOrder = 4
  b.mesh.add(halo)
}
const halos = new WeakMap<Bag, MeshBasicMaterial>()
export function haloMat(bag: Bag) {
  let m = halos.get(bag)
  if (!m) {
    const map = bag.add(softTexture(64, 64, [255, 226, 160], (x, y) => radialAlpha(Math.hypot(x - 32, y - 32), 32, [[0, 0.75], [0.35, 0.28], [1, 0]])))
    m = bag.add(new MeshBasicMaterial({ map, transparent: true, depthWrite: false }))
    halos.set(bag, m)
  }
  return m
}

export const workLine = (id: Job | 'lights'): Line => L.seaHouse[id]
