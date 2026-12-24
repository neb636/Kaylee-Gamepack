// A frothy pretend coffee. One verb, three things to do it with: hold the pink pot over the cup and it pours, hold the
// milk jug over it and the foam grows, shake the star shaker over it and stars fall in. Keep pouring and it's a
// fountain. Then the cup goes up to her nose: a long slurp, and a foam mustache.
import { Group, Vector3, type Object3D } from 'three'
import { damp } from '../../../../../../sdk'
import type { Shot } from '../../../../../engine3d/camera'
import { merge, P, sculpt, solid } from '../../../../../engine3d/geo'
import type { XZ } from '../../../../../engine3d/nav'
import { Particles } from '../../../../../engine3d/particles'
import { L } from '../../../lines'
import type { Host, Toy } from '../host'
import { COFFEE, FLOOR } from '../layout'
import { houseSfx as sfx } from '../sounds'

const V = (x: number, y: number, z: number) => new Vector3(x, y, z)
const TOP = FLOOR + COFFEE.h
const CUP = V(COFFEE.x + 0.04, TOP, COFFEE.z + 0.1)
const TOOLS = [
  { id: 'pot', home: V(COFFEE.x - 0.48, TOP, COFFEE.z + 0.06), spout: V(0.2, 0.2, 0) },
  { id: 'milk', home: V(COFFEE.x + 0.48, TOP, COFFEE.z + 0.06), spout: V(0.13, 0.16, 0) },
  { id: 'stars', home: V(COFFEE.x + 0.78, TOP, COFFEE.z + 0.06), spout: V(0, 0.2, 0) },
] as const
type Tool = (typeof TOOLS)[number]['id'] | 'cup'
const COCOA = '#C98A5E'

export class Coffee implements Toy {
  readonly id = 'coffee'
  readonly anchors = [{ id: 'coffee', label: 'Make a frothy coffee', kind: 'thing' as const }]
  readonly roots: Object3D[]
  private things = new Map<Tool, Group>()
  private drink: Object3D
  private foam: Group
  private starsOn: Object3D[] = []
  private mustache: Group
  private drops: Particles
  private held: Tool | null = null
  private finger = new Vector3()
  /** How full it is and how much foam is on it (0..1), and stars shaken on. */
  private full = 0
  private froth = 0
  private stars = 0
  private over = 0
  private tick = 0
  private lastX = 0
  private shaken = 0
  private sip = -1
  private mouthT = 0
  private cups = 0

  constructor(private h: Host) {
    const { bag, scene } = h
    const add = (id: Tool, parts: Parameters<typeof merge>[0], at: Vector3) => {
      const g = new Group()
      g.add(solid(merge(parts), bag))
      g.position.copy(at)
      g.userData.pick = 'coffee'
      scene.add(g)
      this.things.set(id, g)
      return g
    }
    add('pot', [sculpt('#FF8FB8', 26, (p) => p.set(p.x * 0.15 * (1 - 0.18 * p.y), 0.15 + p.y * 0.15, p.z * 0.15 * (1 - 0.18 * p.y))), P.cyl(0.09, 0.1, 0.03, '#FFFDF8', { at: [0, 0.3, 0] }, 20), P.sphere(0.028, '#FFC83D', { at: [0, 0.335, 0] }, 12), P.cyl(0.022, 0.04, 0.17, '#FF8FB8', { at: [0.17, 0.17, 0], rot: [0, 0, -0.7] }, 12), P.torus(0.075, 0.02, '#FFFDF8', { at: [-0.15, 0.17, 0], scale: [0.9, 1.2, 1] })], TOOLS[0].home)
    add('milk', [P.cyl(0.075, 0.095, 0.17, '#A9D6FF', { at: [0, 0.085, 0] }, 24), P.cyl(0.068, 0.068, 0.02, '#FFFDF8', { at: [0, 0.165, 0] }, 24), P.cone(0.035, 0.07, '#A9D6FF', { at: [0.085, 0.145, 0], rot: [0, 0, -1.1] }, 12), P.torus(0.05, 0.015, '#A9D6FF', { at: [-0.095, 0.09, 0] })], TOOLS[1].home)
    add('stars', [P.cyl(0.055, 0.06, 0.15, '#FFE38A', { at: [0, 0.075, 0] }, 20), sculpt('#CDBBFF', 18, (p) => p.set(p.x * 0.058, 0.15 + Math.max(0, p.y) * 0.05, p.z * 0.058)), ...[0, 1.3, 2.6, 3.9, 5.2].map((a) => P.sphere(0.008, '#7E6BC9', { at: [Math.sin(a) * 0.028, 0.196, Math.cos(a) * 0.028] }, 6))], TOOLS[2].home)
    const cup = add('cup', [P.cyl(0.13, 0.1, 0.17, '#FFFDF8', { at: [0, 0.095, 0] }, 28), P.cyl(0.115, 0.115, 0.012, '#EADFEF', { at: [0, 0.176, 0] }, 28), P.torus(0.055, 0.018, '#FFFDF8', { at: [0.145, 0.1, 0] }), P.cyl(0.18, 0.13, 0.025, '#CDBBFF', { at: [0, 0.012, 0] }, 28), P.sphere(0.03, '#FF8FB8', { at: [-0.025, 0.1, 0.112], scale: [1, 1, 0.4] }, 12), P.sphere(0.03, '#FF8FB8', { at: [0.025, 0.1, 0.112], scale: [1, 1, 0.4] }, 12)], CUP)
    this.drink = solid(P.cyl(0.113, 0.1, 0.02, COCOA, {}, 26), bag, false)
    this.foam = solid(merge([P.sphere(0.075, '#FFFBF2', { at: [0, 0.01, 0], scale: [1.1, 0.75, 1.1] }, 18), ...[0, 1.05, 2.1, 3.15, 4.2, 5.25].map((a) => P.sphere(0.042, '#FFFBF2', { at: [Math.sin(a) * 0.046, 0.012, Math.cos(a) * 0.046], scale: [1, 0.7, 1] }, 12)), P.sphere(0.045, '#FFFFFF', { at: [0.005, 0.066, 0] }, 12)]), bag)
    cup.add(this.drink, this.foam)
    const cols = ['#FF8FB8', '#FFC83D', '#8FE3C8', '#A9D6FF', '#CDBBFF']
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4
      const s = solid(P.sphere(0.014, cols[i % 5], { scale: [1, 0.7, 1] }, 8), bag, false)
      s.position.set(Math.sin(a) * 0.022 * Math.sqrt(i + 1), 0.075 - 0.0075 * i, Math.cos(a) * 0.022 * Math.sqrt(i + 1))
      s.visible = false
      this.foam.add(s)
      this.starsOn.push(s)
    }
    // The foam mustache: two curls under her nose, on her head so it goes where she goes.
    this.mustache = solid(merge([-1, 1].flatMap((s) => [P.sphere(0.034, '#FFFDF6', { at: [s * 0.03, 0, 0], scale: [1.15, 0.75, 0.7] }, 14), P.sphere(0.022, '#FFFDF6', { at: [s * 0.068, 0.008, -0.008], scale: [1, 0.8, 0.7] }, 12), P.sphere(0.012, '#FFFDF6', { at: [s * 0.09, 0.02, -0.016] }, 10)])), bag, false)
    this.mustache.visible = false
    h.her.rig.head.add(this.mustache)
    this.drops = new Particles({ kind: 'spray', count: 140, colors: [COCOA, '#FFFBF2', '#FFC83D', '#FF8FB8'], gravity: 7 }, bag)
    scene.add(this.drops.mesh)
    this.roots = [...this.things.values()]
    this.level()
  }

  stand() {
    return { floor: 'house' as const, at: [COFFEE.stand[0] - 0.86, COFFEE.stand[1] - 0.22] as XZ }
  }
  open() {
    const { h } = this
    h.her.faceToward(COFFEE.x, COFFEE.z)
    h.once(L.house.coffee.open)
  }
  close() {
    this.letGo()
  }
  shot(): Shot {
    return { center: V(COFFEE.x + (this.h.tall ? 0.02 : -0.1), TOP + 0.24, COFFEE.z + 0.1), half: this.h.tall ? V(1.04, 0.7, 0.2) : V(1.45, 0.62, 0.2), yaw: 20, pitch: 13, minDist: 2 }
  }
  anchorAt() {
    if (this.h.using || this.h.floor !== 'house') return null
    return { at: V(COFFEE.x, TOP + 0.18, COFFEE.z + 0.2), r: 0.5 }
  }
  tap(id: string | null) {
    if (this.h.using === 'coffee') return true
    if (id !== 'coffee') return false
    return this.h.walkTo('house', this.stand().at, () => this.h.use('coffee'))
  }

  down(x: number, y: number) {
    if (this.sip >= 0) return
    let best: Tool | null = null
    let d0 = 90
    for (const [id, g] of this.things) {
      const s = this.h.onScreen(g.position.clone().add(V(0, 0.13, 0)))
      const d = s ? Math.hypot(s.x - x, s.y - y) : 1e9
      if (d < d0) [best, d0] = [id, d]
    }
    this.held = best
    if (!best) return
    sfx.pop()
    this.lastX = x
    this.move(x, y)
  }
  move(x: number, y: number) {
    if (!this.held) return
    this.finger.copy(this.h.onPlane(x, y, V(CUP.x, TOP, CUP.z + 0.16)))
    this.finger.y = Math.max(TOP, this.finger.y - 0.1)
    if (this.held === 'stars') {
      this.shaken += Math.abs(x - this.lastX)
      this.lastX = x
    }
  }
  up() {
    this.letGo()
  }
  private letGo() {
    if (this.held) sfx.thump()
    this.held = null
  }

  hintAt() {
    return this.things.get(this.full < 0.7 ? 'pot' : this.froth < 0.5 ? 'milk' : 'cup')!.position.clone().add(V(0, 0.16, 0.05))
  }
  private level() {
    this.drink.visible = this.full > 0.02
    this.drink.position.y = 0.05 + 0.13 * Math.min(1, this.full)
    this.foam.visible = this.froth > 0.03 && this.full > 0.1
    this.foam.scale.setScalar(0.35 + 0.8 * this.froth)
    this.foam.position.y = this.drink.position.y + 0.012
    this.starsOn.forEach((s, i) => (s.visible = i < this.stars))
  }

  update(dt: number, t: number) {
    const { h } = this
    this.drops.update(dt)
    this.tick -= dt
    for (const def of TOOLS) {
      const g = this.things.get(def.id)!
      const mine = this.held === def.id
      // Over the cup it tips by itself, the spout above the middle.
      const near = mine && Math.abs(this.finger.x - CUP.x) < 0.42 && this.finger.y > TOP + 0.1
      const goal = mine ? (near && def.id !== 'stars' ? V(CUP.x - def.spout.x - 0.05, Math.max(this.finger.y, TOP + 0.26), CUP.z + 0.02) : this.finger) : def.home
      g.position.lerp(goal, damp(dt, mine ? 22 : 10))
      const tip = near ? (def.id === 'stars' ? Math.PI - 0.5 : -0.95) : 0
      g.rotation.z += (tip - g.rotation.z) * damp(dt, 12)
      if (!near || this.sip >= 0) continue
      if (def.id === 'pot') this.pour(dt)
      else if (def.id === 'milk') this.steam(dt)
      else if (this.shaken > 46) {
        this.shaken = 0
        this.shake(g.position)
      }
    }
    // The cup: carried up to her, or back on the counter.
    const cup = this.things.get('cup')!
    const face = h.her.rig.head.localToWorld(V(0, 0.12, 0.34))
    if (this.sip >= 0) {
      this.sip += dt
      cup.position.lerp(face.clone().add(V(0, -0.16, 0)), damp(dt, 12))
      cup.rotation.x += ((this.sip > 0.35 ? -0.75 : 0) - cup.rotation.x) * damp(dt, 8)
      this.full = Math.max(0, this.full - dt * 0.7)
      this.level()
      if (this.sip > 1.7) this.done()
    } else {
      const mine = this.held === 'cup'
      cup.position.lerp(mine ? this.finger : CUP, damp(dt, mine ? 20 : 9))
      cup.rotation.x += -cup.rotation.x * damp(dt, 9)
      cup.rotation.z = mine ? Math.sin(t * 9) * 0.05 : 0
      // Close to her, or lifted right up: she drinks it.
      const lifted = mine && (this.finger.y > TOP + 0.52 || cup.position.distanceTo(face) < 0.5)
      if (lifted && this.full > 0.05) {
        this.sip = 0
        this.held = null
        h.her.faceToward(COFFEE.x + 0.5, 0)
        h.after(0.35, () => sfx.slurp())
      }
    }
    this.mouthT = Math.max(0, this.mouthT - dt)
    this.mustache.visible = this.mouthT > 0
    this.mustache.scale.setScalar(Math.min(1, this.mouthT * 3) * 1.25)
  }
  private pour(dt: number) {
    const { h } = this
    const was = this.full
    this.full = Math.min(1.02, this.full + dt * 0.42)
    const y = TOP + 0.42
    this.drops.emit(CUP.x + (Math.random() - 0.5) * 0.02, y, CUP.z, 0, -1, 0, 0.26, 0.05, 0)
    this.drops.emit(CUP.x, y - 0.1, CUP.z, 0, -1.2, 0, 0.2, 0.045, 0)
    if (this.tick < 0) {
      this.tick = 0.12
      sfx.pour(Math.min(1, this.full))
    }
    if (was < 0.7 && this.full >= 0.7 && this.froth < 0.2) h.once(L.house.coffee.foam)
    if (this.full >= 1) {
      // Right over the top: a coffee fountain.
      this.over += dt
      if (this.over > 0.25) {
        for (let i = 0; i < 3; i++) this.drops.emit(CUP.x, TOP + 0.2, CUP.z, (Math.random() - 0.5) * 1.6, 2.2 + Math.random() * 1.6, 0.3 + Math.random() * 0.7, 0.9, 0.055, i === 0 ? 1 : 0)
        if (this.over - dt <= 0.25) {
          sfx.fountain()
          sfx.whee()
          h.her.react('hop')
          h.after(0.5, () => sfx.giggle())
        }
      }
    } else this.over = 0
    this.level()
  }
  private steam(dt: number) {
    const { h } = this
    if (this.full < 0.12) this.full = 0.12
    const was = this.froth
    this.froth = Math.min(1.5, this.froth + dt * 0.4)
    this.drops.emit(CUP.x, TOP + 0.4, CUP.z, 0, -1, 0, 0.25, 0.05, 1)
    if (this.tick < 0) {
      this.tick = 0.14
      sfx.froth()
      if (this.froth > 0.9) this.drops.burst(CUP.x, TOP + 0.3, CUP.z, 2, 0.5, 1, 0.05, 1)
    }
    if (was < 0.75 && this.froth >= 0.75) h.once(L.house.coffee.drink)
    this.level()
  }
  private shake(at: Vector3) {
    sfx.shake()
    for (let i = 0; i < 4; i++) this.drops.emit(at.x + (Math.random() - 0.5) * 0.08, at.y - 0.05, CUP.z, 0, -0.5, 0, 0.4, 0.045, 2 + (i % 2))
    if (Math.abs(at.x - CUP.x) < 0.25) this.stars = Math.min(this.starsOn.length, this.stars + 1)
    this.level()
  }
  private done() {
    const { h } = this
    this.sip = -1
    this.cups++
    this.mouthT = this.froth > 0.1 ? 14 : 0
    this.full = this.froth = this.over = 0
    this.stars = 0
    this.level()
    sfx.ahh()
    h.her.faceToward(COFFEE.x + 0.6, 6)
    h.her.showOff('cute')
    h.after(0.5, () => sfx.giggle())
    const f = h.her.position
    h.sparkle.burst(f.x, f.y + 1, f.z + 0.2, 20, 1.2, 1.6, 0.05)
    h.after(2.4, () => h.using === 'coffee' && h.her.faceToward(COFFEE.x, COFFEE.z))
  }
  /** The mustache sits under her nose. */
  pose() {
    if (this.mustache.visible) this.mustache.position.set(0, 0.115, 0.305)
  }
  qa() {
    const at = Object.fromEntries([...this.things].map(([id, g]) => [id, this.h.onScreen(g.position.clone().add(V(0, 0.12, 0)))]))
    return { full: +this.full.toFixed(2), froth: +this.froth.toFixed(2), stars: this.stars, cups: this.cups, mustache: this.mustache.visible, over: this.h.onScreen(CUP.clone().add(V(0, 0.34, 0.1))), mouth: this.h.onScreen(CUP.clone().add(V(0, 0.72, 0.1))), at }
  }
}
