// Noodle, her pink corn snake, on her driftwood tree. Hold an egg up to her and she follows it with her nose; close
// enough and her mouth opens wide, down it goes, and a fat bump slides all the way along her to the tip of her tail.
// Two or three eggs make two or three bumps, and after that comes the burp. Drag Noodle herself over to the unicorn (or
// tap her) and she rides on her shoulders, all over the house and into the sea. She's a little bigger, with one more
// rainbow band, every day.
import { Group, Vector3, type Object3D } from 'three'
import { clamp, damp } from '../../../../../../sdk'
import type { Shot } from '../../../../../engine3d/camera'
import { merge, P, sculpt, solid } from '../../../../../engine3d/geo'
import { stick } from '../../../../thailand/trip/plants'
import { L } from '../../../lines'
import type { Host, Toy } from '../host'
import { FLOOR, TREE } from '../layout'
import { houseSfx as sfx } from '../sounds'
import { BANDS, Snake, type Bump } from './snake'

const V = (x: number, y: number, z: number) => new Vector3(x, y, z)
/** How she's draped on the tree, from her nose to her tail (from the foot of the tree). */
const DRAPE = [V(0.36, 1.5, 0.34), V(0.3, 1.36, 0.22), V(0.12, 1.29, 0.13), V(-0.24, 1.25, 0.12), V(-0.5, 1.14, 0.1), V(-0.44, 0.98, 0.13), V(-0.1, 0.93, 0.14), V(0.3, 0.9, 0.12), V(0.52, 0.77, 0.1), V(0.42, 0.63, 0.13), V(0.08, 0.6, 0.15), V(-0.24, 0.56, 0.14), V(-0.44, 0.44, 0.13), V(-0.38, 0.3, 0.15), V(-0.24, 0.27, 0.17)]
const N = DRAPE.length
/** The same body on the unicorn: over her shoulders and round her neck, the head peeking up beside her cheek (from her
 *  feet, facing +z). */
const SHOULDERS = [V(-0.34, 0.86, 0.24), V(-0.33, 0.76, 0.2), V(-0.3, 0.68, 0.12), V(-0.24, 0.63, -0.02), V(-0.12, 0.62, -0.17), V(0.04, 0.62, -0.2), V(0.18, 0.62, -0.12), V(0.26, 0.57, 0.03), V(0.25, 0.47, 0.15), V(0.14, 0.38, 0.25), V(-0.01, 0.34, 0.275), V(-0.15, 0.32, 0.26), V(-0.23, 0.27, 0.22), V(-0.24, 0.21, 0.21), V(-0.21, 0.17, 0.23)]
const EGG_HOME = [V(-0.12, 0.62, 0), V(0.1, 0.62, -0.04), V(0, 0.62, 0.11)]
const BASKET = V(TREE.x + 0.66, FLOOR, TREE.z + 0.82)
const RAINBOW = 3

interface Egg {
  g: Group
  rainbow: boolean
  state: 'home' | 'held' | 'falling'
  home: Vector3
  v: number
}

export class Noodle implements Toy {
  readonly id = 'noodle'
  readonly anchors = [
    { id: 'noodle', label: 'Noodle the snake', kind: 'thing' as const },
    { id: 'noodle:eggs', label: 'Eggs', kind: 'thing' as const },
  ]
  readonly roots: Object3D[]
  readonly snake: Snake
  private eggs: Egg[] = []
  private bumps: (Bump & { rainbow: boolean; note: number })[] = []
  private held: Egg | null = null
  /** Dragging Noodle herself. */
  private lifting = false
  private liftAt = new Vector3()
  /** 0 on the tree .. 1 on the unicorn. */
  private k: number
  private look = new Vector3()
  private nose = new Vector3()
  private reach = new Vector3()
  private pts = DRAPE.map((p) => p.clone())
  private wiggle = 0
  private flick = 2
  private downX = 0
  private moved = false
  private fed = 0
  private asked = false
  private base = V(TREE.x, FLOOR, TREE.z)
  private shine = 0

  constructor(private h: Host) {
    const { bag, scene } = h
    this.k = h.saved.riding ? 1 : 0
    // The tree: driftwood in a round pot with pebbles, three arms for her to lie along.
    const tree = new Group()
    tree.position.copy(this.base)
    const wood = (a: [number, number, number], b: [number, number, number], r0: number, r1: number) => [stick(V(...a), V(...b), r0, r1, '#D8B596', 10), P.sphere(r1, '#D8B596', { at: b }, 10)]
    const trunk = solid(merge([
      P.cyl(0.34, 0.26, 0.24, '#CDBBFF', { at: [0, 0.12, 0] }, 28), P.torus(0.335, 0.03, '#E6DCFF', { at: [0, 0.24, 0], rot: [Math.PI / 2, 0, 0] }), P.cyl(0.31, 0.31, 0.03, '#F4E4D0', { at: [0, 0.235, 0] }, 24),
      ...wood([0.02, 0.2, 0], [-0.03, 0.75, 0], 0.075, 0.062), ...wood([-0.03, 0.75, 0], [0.04, 1.34, -0.02], 0.062, 0.03),
      ...wood([-0.02, 0.45, 0], [-0.5, 0.42, 0.04], 0.045, 0.028), ...wood([0, 0.5, 0], [0.56, 0.6, 0.04], 0.045, 0.026), ...wood([-0.02, 0.76, 0], [0.55, 0.8, 0.04], 0.042, 0.024),
      ...wood([-0.02, 0.84, 0], [-0.55, 0.92, 0.04], 0.042, 0.024), ...wood([0, 1.1, 0], [-0.52, 1.14, 0.04], 0.038, 0.02), ...wood([0.02, 1.14, 0], [0.32, 1.22, 0.08], 0.034, 0.02),
    ]), bag)
    tree.add(trunk)
    tree.userData.pick = 'noodle:tree'
    scene.add(tree)
    this.snake = new Snake(bag, 'noodle')
    scene.add(this.snake.root)
    // The eggs, in a basket on a little stool.
    const stool = solid(merge([P.cyl(0.26, 0.24, 0.05, '#FFFDF8', { at: [0, 0.4, 0] }, 24), ...[0, 2.1, 4.2].map((r) => P.cyl(0.025, 0.03, 0.4, '#D9A877', { at: [Math.sin(r) * 0.16, 0.2, Math.cos(r) * 0.16] }, 8)), P.cyl(0.25, 0.19, 0.14, '#F2C48E', { at: [0, 0.49, 0] }, 24), P.torus(0.245, 0.022, '#DDA56B', { at: [0, 0.56, 0], rot: [Math.PI / 2, 0, 0] }), P.torus(0.22, 0.016, '#DDA56B', { at: [0, 0.49, 0], rot: [Math.PI / 2, 0, 0] })]), bag)
    stool.position.copy(BASKET)
    stool.userData.pick = 'noodle:eggs'
    scene.add(stool)
    EGG_HOME.forEach((home, i) => {
      const rainbow = i === 2 && h.saved.parcels >= RAINBOW - 1
      this.eggs.push(this.egg(home.clone().add(BASKET), rainbow))
    })
    this.roots = [tree, this.snake.root, stool]
    this.h.scene.updateMatrixWorld()
    this.look.set(TREE.x, FLOOR + 1.3, 6)
  }

  private egg(home: Vector3, rainbow: boolean): Egg {
    const g = new Group()
    const shell = (c: string) => sculpt(c, 20, (p) => p.set(p.x * 0.082 * (1 - 0.16 * p.y), p.y * 0.105, p.z * 0.082 * (1 - 0.16 * p.y)))
    const dots = rainbow ? BANDS.slice(0, 5).map((c, i) => P.torus(0.081 - Math.abs(i - 2) * 0.012 + (i < 2 ? 0.004 : 0), 0.011, c, { at: [0, (i - 2) * 0.036, 0], rot: [Math.PI / 2, 0, 0] })) : [[0.5, 0.03], [2.4, -0.03], [4.3, 0.04], [5.5, -0.045]].map(([a, y]) => P.sphere(0.017, '#FFB7CF', { at: [Math.sin(a) * 0.073, y, Math.cos(a) * 0.073], scale: [1, 1, 1] }, 10))
    g.add(solid(merge([shell('#FFF8EC'), ...dots]), this.h.bag))
    g.position.copy(home)
    this.h.scene.add(g)
    return { g, rainbow, state: 'home', home, v: 0 }
  }

  /** A new day's rainbow egg from a parcel. */
  gift() {
    this.eggs[2].g.removeFromParent()
    this.eggs[2] = this.egg(EGG_HOME[2].clone().add(BASKET), true)
  }

  private get fat() {
    return 0.05 + 0.0035 * Math.min(6, this.h.saved.day - 1) + 0.0008 * Math.min(10, this.h.saved.eggs)
  }

  stand() {
    return { floor: 'house' as const, at: TREE.stand }
  }
  open() {
    const { h } = this
    if (h.saved.riding) this.swap(false)
    h.her.faceToward(TREE.x, TREE.z + 0.4)
    h.once(L.house.noodle.open)
    this.fed = 0
  }
  close() {
    if (this.held) this.drop()
    this.lifting = false
    this.h.her.lookAway()
  }

  shot(): Shot {
    return { center: V(TREE.x - 0.02, FLOOR + (this.h.tall ? 0.95 : 0.86), TREE.z + 0.2), half: this.h.tall ? V(1.15, 1.1, 0.4) : V(1.5, 0.82, 0.4), yaw: 14, pitch: 6, minDist: 3 }
  }

  anchorAt(id: string) {
    const { h } = this
    if (id === 'noodle:eggs') return null
    if (h.using === 'noodle') return null
    if (h.saved.riding) return { at: this.pts[0].clone(), r: 0.16, max: 80, prio: 3 }
    if (h.floor !== 'house') return null
    return { at: V(TREE.x, FLOOR + 0.95, TREE.z + 0.1), r: 0.5 }
  }

  tap(id: string | null) {
    const { h } = this
    if (h.using === 'noodle') {
      if (id === 'noodle' || id === 'noodle:tree') {
        this.wiggle = 1
        this.snake.tongueT = 0.5
        sfx.hiss()
      } else if (id?.startsWith('family') || id === 'kaylee') this.swap(true)
      return true
    }
    if (id !== 'noodle' && id !== 'noodle:tree' && id !== 'noodle:eggs') return false
    // (Riding, she's fed at her tree all the same: a tap on it or on the eggs goes there.)
    if (h.saved.riding && id === 'noodle') {
      // A tap on her while she rides: she looks round, and gives the unicorn's cheek a lick.
      this.wiggle = 1
      this.snake.tongueT = 0.5
      sfx.hiss()
      h.her.react('wiggle')
      sfx.giggle()
      if (h.floor === 'house' && Math.hypot(h.her.position.x - TREE.x, h.her.position.z - TREE.z) < 1.7) h.use('noodle')
      return true
    }
    return h.walkTo('house', TREE.stand, () => h.use('noodle'))
  }

  /** Off the tree onto her shoulders, or back. */
  private swap(on: boolean) {
    const { h } = this
    h.keep({ riding: on })
    // Turned round, so she can see who's on her shoulders.
    if (on) h.her.faceToward(h.her.position.x + 1.5, 6)
    this.wiggle = 1
    if (on) {
      sfx.slither()
      h.her.react('wiggle')
      sfx.giggle()
      h.once(L.facts.snakes)
      h.after(0.9, () => h.using === 'noodle' && h.use(null))
    }
  }

  down(x: number, y: number) {
    this.downX = x
    this.moved = false
    // The nearest egg to her finger, or Noodle.
    let best: Egg | null = null
    let d0 = 74
    for (const e of this.eggs) {
      // (Swallowed: the next one hasn't popped up in the basket yet.)
      if (!e.g.visible) continue
      const s = this.h.onScreen(e.g.position)
      const d = s ? Math.hypot(s.x - x, s.y - y) : 1e9
      if (d < d0) [best, d0] = [e, d]
    }
    if (best) {
      best.state = 'held'
      this.held = best
      sfx.pop()
      this.move(x, y)
      return
    }
    const near = this.pts.some((p) => { const s = this.h.onScreen(p); return s && Math.hypot(s.x - x, s.y - y) < 46 })
    if (near) {
      this.lifting = true
      this.liftAt.copy(this.pts[0])
      this.wiggle = 0.6
    }
  }
  move(x: number, y: number) {
    if (Math.abs(x - this.downX) > 12) this.moved = true
    if (this.held) this.held.g.position.copy(this.h.onPlane(x, y, V(TREE.x, FLOOR + 1, TREE.z + 0.42)))
    else if (this.lifting) this.liftAt.copy(this.h.onPlane(x, y, V(TREE.x, FLOOR + 1, TREE.z + 0.4)))
  }
  up() {
    if (this.held) this.drop()
    if (this.lifting) {
      this.lifting = false
      const p = this.h.her.position
      if (this.moved && Math.hypot(this.liftAt.x - p.x, this.liftAt.y - p.y - 0.75) < 0.62) this.swap(true)
      else if (this.moved) sfx.boing()
    }
  }
  private drop() {
    const e = this.held!
    this.held = null
    e.state = 'falling'
    e.v = 0
  }
  private swallow(e: Egg) {
    const { h } = this
    this.held = null
    this.fed++
    this.bumps.push({ at: 0, size: 1, rainbow: e.rainbow, note: 0 })
    this.snake.gape = 1
    e.g.visible = false
    sfx.gulp()
    h.keep({ eggs: h.saved.eggs + 1 })
    h.after(1.5, () => {
      e.g.visible = true
      e.state = 'home'
      e.g.position.copy(e.home)
      e.g.scale.setScalar(0.01)
      sfx.pop()
    })
    if (this.fed === 2) h.after(2.6, () => {
      if (h.using !== 'noodle') return
      this.asked = true
      h.once(L.house.noodle.ride)
    })
  }

  hintAt() {
    // Once Sparkle has asked for a ride, the finger is on Noodle herself.
    return this.bumps.length ? null : this.asked && !this.h.saved.riding ? this.nose : this.eggs[0].g.position
  }

  update(dt: number, t: number) {
    const { h, snake } = this
    const goal = h.saved.riding ? 1 : 0
    this.k += (goal - this.k) * damp(dt, 4.5)
    if (Math.abs(goal - this.k) < 0.002) this.k = goal
    for (const e of this.eggs) {
      if (e.state === 'home') {
        const s = e.g.scale.x + (1 - e.g.scale.x) * damp(dt, 9)
        e.g.scale.setScalar(s)
      } else if (e.state === 'falling') {
        // It bounces once off the floor and rolls home.
        e.v -= 9 * dt
        e.g.position.y += e.v * dt
        e.g.rotation.z += dt * 6
        if (e.g.position.y < FLOOR + 0.1) {
          sfx.boing()
          e.g.position.copy(e.home)
          e.g.rotation.z = 0
          e.g.scale.setScalar(0.3)
          e.state = 'home'
        }
      }
    }
    // Her nose follows the egg; within reach she stretches for it and opens wide.
    let open = 0
    const held = this.held
    if (held && this.k < 0.1) {
      const d = held.g.position.distanceTo(this.nose)
      open = clamp(1.5 - d / 0.42)
      this.look.lerp(held.g.position, damp(dt, 10))
      if (d < 0.17) this.swallow(held)
    } else {
      const p = h.her.position
      const at = this.k > 0.5 ? this.look.clone().set(p.x + Math.sin(h.her.root.rotation.y) * 3, p.y + 0.9 + Math.sin(t * 0.7) * 0.4, p.z + Math.cos(h.her.root.rotation.y) * 3 + 0.4) : V(TREE.x + Math.sin(t * 0.5) * 1.2, FLOOR + 1.5 + Math.sin(t * 0.8) * 0.3, 4)
      this.look.lerp(at, damp(dt, 4))
    }
    if (this.bumps.length && this.bumps[this.bumps.length - 1].at < 0.05) open = 0.7
    snake.gape += (open - snake.gape) * damp(dt, 12)
    for (const b of [...this.bumps]) {
      b.at += dt * (b.at < 0.08 ? 0.09 : 0.19)
      b.size = 1 - 0.75 * clamp((b.at - 0.55) / 0.4)
      const n = Math.floor(b.at * 9)
      if (n > b.note) {
        b.note = n
        sfx.bump(b.at)
        this.wiggle = Math.max(this.wiggle, 0.35)
      }
      if (b.at > 0.93) {
        this.bumps.splice(this.bumps.indexOf(b), 1)
        const tail = this.pts[N - 1]
        h.sparkle.burst(tail.x, tail.y, tail.z, b.rainbow ? 60 : 18, b.rainbow ? 2 : 1.1, b.rainbow ? 2.4 : 1.4, 0.05)
        this.wiggle = 1
        if (b.rainbow) {
          this.shine = 6
          sfx.chime()
        } else sfx.plink()
        if (!this.bumps.length && this.fed >= 3) {
          this.fed = 0
          h.after(0.5, () => {
            sfx.burp()
            this.snake.gape = 1
            this.wiggle = 1
            h.her.react('hop')
            sfx.giggle()
          })
        }
      }
    }
    this.wiggle = Math.max(0, this.wiggle - dt * 0.9)
    this.shine = Math.max(0, this.shine - dt)
    snake.paint(Math.min(10, h.saved.day - 1 + (this.shine > 0 ? 8 : 0)))
    this.flick -= dt
    if (this.flick < 0) {
      this.flick = 3 + Math.random() * 4
      snake.tongueT = 0.5
    }
  }

  /** After the unicorn has moved this frame, so Noodle never lags behind her shoulders. */
  pose(dt: number, t: number) {
    const { h, snake } = this
    const root = h.her.rig.body
    root.updateWorldMatrix(true, false)
    const e = this.k * this.k * (3 - 2 * this.k)
    const sway = 0.012 + this.wiggle * 0.05
    for (let i = 0; i < N; i++) {
      const p = this.pts[i]
      p.copy(DRAPE[i]).add(this.base)
      if (e > 0) {
        root.localToWorld(this.reach.copy(SHOULDERS[i]))
        p.lerp(this.reach, e)
        p.y += Math.sin(Math.PI * e) * 0.35
      }
      const free = i / N
      p.x += Math.sin(t * (2 + this.wiggle * 9) - i * 0.8) * sway * (1 - e * 0.7) * (0.4 + free)
      p.y += Math.cos(t * (1.7 + this.wiggle * 8) - i * 0.7) * sway * 0.5 * (1 - e * 0.7)
    }
    // The neck: a stretch toward the egg (or the finger that lifts her).
    const to = this.lifting ? this.liftAt : this.held?.g.position
    this.nose.copy(DRAPE[0]).add(this.base)
    if (to && e < 0.2) {
      this.reach.copy(to).sub(this.nose)
      const d = this.reach.length()
      this.reach.multiplyScalar(this.lifting ? Math.min(1, 1.25 / d) : (Math.min(0.55, d) / Math.max(d, 1e-3)) * 0.86)
      for (let i = 0; i < 6; i++) this.pts[i].addScaledVector(this.reach, this.lifting ? (1 - i / 7) ** 1.2 : (1 - i / 6) ** 1.8)
    }
    this.nose.copy(this.pts[0])
    snake.lay(this.pts, this.fat * (1 - 0.22 * e), this.bumps, this.look, dt, { at: this.reach.copy(this.base).lerp(h.her.position, e), k: 1 })
  }

  qa() {
    return { riding: this.h.saved.riding, bumps: this.bumps.length, eggs: this.h.saved.eggs, nose: this.h.onScreen(this.nose), egg: this.h.onScreen(this.eggs[0].g.position), her: this.h.onScreen(this.h.her.position.clone().setY(this.h.her.position.y + 0.75)) }
  }
}
