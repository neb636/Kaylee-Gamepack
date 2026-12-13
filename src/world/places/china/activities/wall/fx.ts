// What flies about on the Great Wall: the fireball that leaps from his lantern up to each tower's beacon, sparkles when
// he scoops a lantern, oranges and bits when he bonks a basket, the beacon fires and smoke columns of Ye Ye's memory,
// fireworks, and her sky lanterns floating up at the end. Each kind is one instanced mesh (engine3d/floaters.ts,
// particles.ts), so all of it costs a handful of draws.
import { AdditiveBlending, BoxGeometry, DynamicDrawUsage, Group, IcosahedronGeometry, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, OctahedronGeometry, Quaternion, SphereGeometry, Vector3 } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import { Floaters } from '../../../../engine3d/floaters'
import { Particles } from '../../../../engine3d/particles'
import { damp } from '../../../../../sdk/math'
import { Stroke } from './stroke'
import { lanternShape } from './lanterns'

const FIRE = ['#FFD45E', '#FFA63D', '#FF7B39']
const GOLD = ['#FFE27A', '#FFFFFF', '#FFC0DA']

/** A fireball on its way from his lantern to a beacon. */
interface Ball {
  from: Vector3
  to: Vector3
  t: number
  dur: number
  done: () => void
}

/** A sky lantern rising: where it set off, how long ago, its sway. */
interface Sky {
  x: number
  y: number
  z: number
  t: number
  rise: number
  sway: number
  phase: number
  scale: number
}

const SKY_MAX = 160
const m4 = new Matrix4()
const q = new Quaternion()
const v = new Vector3()
const sc = new Vector3()
const up = new Vector3(0, 1, 0)

export class WallFx {
  readonly root = new Group()
  /** Gold twinkles: a lantern scooped, a tower lit. */
  readonly sparkles: Floaters
  /** Oranges bouncing off when he bonks a basket of them. */
  readonly oranges: Floaters
  /** Bits: hay, bamboo, brick crumbs, drum flakes. */
  readonly bits: Floaters
  /** Boards flying apart when he chops a gate, and chest lids. */
  readonly planks: Floaters
  /** Beacon fire flickers (the memory's signal fires and the summit beacon). */
  readonly fire: Floaters
  /** Smoke columns (the memory's signals). */
  readonly smoke: Floaters
  /** Fireworks in the night sky. */
  readonly fireworks: Particles
  private ribbons: Stroke[]
  private trailK = 0
  private slash = new Group()
  private cuts: Stroke[]
  private cutT = 1
  private balls: Ball[] = []
  private ballMesh: Mesh
  private ballCore: Mesh
  /** The beacons burning now (the memory), and how long each has burned. */
  private beacons: { at: Vector3; t: number; smoke: boolean }[] = []
  private sky: Sky[] = []
  private lead?: Sky
  readonly windTarget = new Vector3()
  private skyMesh: InstancedMesh
  private time = 0

  constructor(bag: Bag) {
    this.ribbons = [new Stroke(bag, '#FF729D', 10), new Stroke(bag, '#FFE98F', 10)]
    this.cuts = [new Stroke(bag, '#FF972B'), new Stroke(bag, '#FFFBC8')]
    this.slash.add(...this.cuts.map((line) => line.mesh))
    this.root.add(this.slash, ...this.ribbons.map((line) => line.mesh))
    const twinkle = new OctahedronGeometry(0.5, 0)
    this.sparkles = new Floaters(twinkle, GOLD, 80, bag, -0.6, 2.2)
    this.oranges = new Floaters(new SphereGeometry(0.5, 10, 8), ['#FF9B36', '#FFAD4A'], 40, bag, 11, 0.4, { roll: true })
    this.bits = new Floaters(new IcosahedronGeometry(0.5, 0), ['#F4D36E', '#B8CF6A', '#C98E6A', '#E8483F'], 60, bag, 9, 0.6)
    this.planks = new Floaters(new BoxGeometry(1.5, 0.45, 0.12), ['#F6E1B4', '#EDD3A0', '#E2C48C'], 30, bag, 12, 0.5, { roll: true })
    this.fire = new Floaters(new IcosahedronGeometry(0.5, 0), FIRE, 140, bag, -3.2, 1.2)
    this.smoke = new Floaters(new IcosahedronGeometry(0.5, 1), ['#E9E4F0', '#D8D2E2', '#F4EFF6'], 160, bag, -1.4, 0.6, { roll: false, opacity: 0.8, grow: 1.8 })
    this.fireworks = new Particles({ kind: 'spray', count: 420, colors: ['#FF8FC8', '#FFD45E', '#B79CFF', '#7FE0C4', '#FF6B6B', '#FFFFFF'], gravity: 2.2 }, bag)
    this.root.add(this.sparkles.mesh, this.oranges.mesh, this.bits.mesh, this.planks.mesh, this.fire.mesh, this.smoke.mesh, this.fireworks.mesh)

    // The fireball: a hot core in a soft glow.
    this.ballMesh = new Mesh(bag.add(new SphereGeometry(0.32, 16, 12)), bag.add(new MeshBasicMaterial({ color: '#FF9A3C', transparent: true, opacity: 0.55, blending: AdditiveBlending, depthWrite: false })))
    this.ballCore = new Mesh(bag.add(new SphereGeometry(0.16, 12, 10)), bag.add(new MeshBasicMaterial({ color: '#FFF1B8' })))
    this.ballMesh.add(this.ballCore)
    this.ballMesh.visible = false
    this.root.add(this.ballMesh)

    // Sky lanterns: the little lantern, bigger, glowing (unlit material: they're lights in the dark).
    const geo = bag.add(lanternShape(2.6))
    this.skyMesh = bag.add(new InstancedMesh(geo, bag.add(new MeshBasicMaterial({ vertexColors: true })), SKY_MAX))
    this.skyMesh.instanceMatrix.setUsage(DynamicDrawUsage)
    this.skyMesh.count = 0
    this.skyMesh.frustumCulled = false
    this.root.add(this.skyMesh)
  }

  /** A fireball from `from` to `to` over `dur` s, arcing up; `done` when it lands. */
  fireball(from: Vector3, to: Vector3, dur: number, done: () => void) {
    this.balls.push({ from: from.clone(), to: to.clone(), t: 0, dur, done })
  }
  get flying() {
    return this.balls.length > 0
  }

  /** A tower lit: a ring of gold twinkles and a puff of fire at its beacon. */
  lit(at: Vector3) {
    this.sparkles.ring(at, 18, 3.2, 0.9, 0.22)
    this.fire.burst(at, 14, 2.4, 2, 0.7, 0.32)
  }

  /** He scooped a lantern here. */
  twinkle(at: Vector3) {
    this.sparkles.burst(at, 3, 1.6, 1.2, 0.45, 0.11)
  }

  /** Two strokes of silk trail the moving lantern, growing longer with each landing. */
  trail(dt: number, hand: Vector3, chain: number, surge: number) {
    const goal = Math.max(surge, Math.min(1, chain * 0.28))
    this.trailK += (goal - this.trailK) * damp(dt, goal ? 16 : 9)
    for (let j = 0; j < this.ribbons.length; j++) {
      const line = this.ribbons[j]
      const p = line.path
      const front = p[0]
      if (this.trailK < 0.015 || front.distanceToSquared(hand) > 6) {
        line.mesh.visible = false
        for (const v of p) v.copy(hand)
        continue
      }
      // Propagate the sample gradually down the strip, at the same speed at 30 and 60 Hz.
      const steps = Math.max(1, Math.ceil(dt * 90))
      const rate = Math.min(1, dt * line.n / ((0.09 + this.trailK * 0.11 + j * 0.03) * steps))
      for (let k = 0; k < steps; k++) {
        for (let i = line.n; i > 0; i--) p[i].lerp(p[i - 1], rate)
        front.lerp(hand, 1 / (steps - k))
      }
      line.draw((j === 0 ? 0.073 : 0.034) * (0.5 + this.trailK), (j === 0 ? 0.68 : 0.96) * this.trailK)
    }
  }

  /** A single sweeping brush mark timed to his hand, followed by a fan of gold sparks. */
  chop(at: Vector3, heading: number) {
    this.slash.position.copy(at)
    this.slash.rotation.y = heading
    this.cutT = 0
    this.sparkles.ring(at, 18, 4.7, 0.48, 0.21)
    this.bits.burst(at, 8, 3.8, 3, 0.55, 0.12, 0)
  }

  private slashFrame(dt: number) {
    if (this.cutT >= 1) return
    this.cutT = Math.min(1, this.cutT + dt / 0.26)
    const k = this.cutT
    for (let j = 0; j < this.cuts.length; j++) {
      const line = this.cuts[j]
      for (let i = 0; i <= line.n; i++) {
        const u = (i / line.n) * 2 - 1
        const a = u * 1.35 + (1 - k) * 0.55 - 0.65
        const r = 0.78 + k * 0.68 + 0.04 * j
        line.path[i].set(Math.cos(a) * r - 0.62, Math.sin(a) * r + 0.15, 0.29 - 0.45 * k)
      }
      line.draw(j ? 0.058 : 0.118, (1 - k * k) * (j ? 1 : 0.85))
    }
  }

  /** A drum threw him: a ring of sparkles off its skin. */
  boing(at: Vector3) {
    this.sparkles.ring(at, 10, 2.6, 0.45, 0.14)
  }

  /** A bonk popped this (by look): oranges, hay, bamboo, bricks. */
  pop(look: string, at: Vector3) {
    if (look === 'boards') this.planks.burst(at, 5, 2.4, 3, 0.9, 0.5)
    if (look === 'oranges' || look === 'baskets') this.oranges.burst(at, look === 'oranges' ? 9 : 6, 3.2, 4.2, 1.4, 0.24)
    const c = look === 'cart' ? 0 : look === 'bamboo' ? 1 : look === 'bricks' ? 2 : look === 'drum' || look === 'banner' || look === 'lanterns' || look === 'chests' ? 3 : 0
    this.bits.burst(at, 8, 2.6, 3.2, 0.9, 0.13, c)
  }

  /** A beacon fire burning at `at` (the memory's signals; `smoke`: a column of smoke too). */
  beacon(at: Vector3, smoke = true) {
    this.beacons.push({ at: at.clone(), t: 0, smoke })
    this.fire.burst(at, 16, 2.2, 3, 0.8, 0.36)
  }
  clearBeacons() {
    this.beacons.length = 0
  }

  /** A firework bursting at `at`. */
  firework(at: Vector3, color = -1) {
    const c = color >= 0 ? color : Math.floor(Math.random() * 6)
    for (let i = 0; i < 70; i++) {
      // Even round a ball, so it reads as a firework, not a puff.
      const a = (i / 70) * Math.PI * 2 * 7.3
      const b = Math.acos(1 - (2 * (i + 0.5)) / 70)
      const sp = 7 + (i % 3)
      this.fireworks.emit(at.x, at.y, at.z, Math.sin(b) * Math.cos(a) * sp, Math.cos(b) * sp, Math.sin(b) * Math.sin(a) * sp, 1.5, 0.32, c)
    }
  }

  /** `n` sky lanterns rising from round `at` (spread `r` m). */
  launch(at: Vector3, n: number, r = 2.2, bigPuff = false) {
    // Keep room for fresh lanterns even after a very rich run or eight rapid taps.
    n = Math.min(n, 20)
    if (this.sky.length + n > SKY_MAX) this.sky.splice(0, this.sky.length + n - SKY_MAX)
    for (let i = 0; i < n && this.sky.length < SKY_MAX; i++) {
      const a = Math.random() * Math.PI * 2
      const d = i ? Math.sqrt(Math.random()) * r : 0
      const lantern = {
        x: at.x + Math.cos(a) * d, y: at.y + Math.random() * 0.3, z: at.z + Math.sin(a) * d,
        t: -i * Math.min(0.12, 0.96 / n), rise: (bigPuff ? 2.6 : 1.7) + Math.random() * 0.7,
        sway: i ? 0.4 + Math.random() * 0.5 : 0.1, phase: Math.random() * 6,
        scale: i ? 0.33 + Math.random() * 0.55 : 0.87,
      }
      if (!i) {
        this.lead = lantern
        this.windTarget.copy(at)
      }
      this.sky.push(lantern)
    }
  }
  get skyCount() {
    return this.sky.length
  }
  clearSky() {
    this.sky.length = 0
  }

  update(dt: number) {
    this.slashFrame(dt)
    const t = (this.time += dt)
    // Fireballs: an arc up and over, trailing fire.
    let shown = false
    for (let i = this.balls.length - 1; i >= 0; i--) {
      const b = this.balls[i]
      b.t += dt
      const k = Math.min(1, b.t / b.dur)
      const e = k * k * (3 - 2 * k)
      v.lerpVectors(b.from, b.to, e)
      v.y += Math.sin(k * Math.PI) * (2 + b.from.distanceTo(b.to) * 0.15)
      if (!shown) {
        this.ballMesh.position.copy(v)
        this.ballMesh.scale.setScalar(1 + Math.sin(t * 40) * 0.12)
        shown = true
      }
      this.fire.emit(v, sc.set((Math.random() - 0.5) * 0.6, 0.4, (Math.random() - 0.5) * 0.6), 0.35, 0.2)
      if (k >= 1) {
        this.balls.splice(i, 1)
        b.done()
      }
    }
    this.ballMesh.visible = shown

    // Beacons: flames licking up, smoke rising.
    for (const b of this.beacons) {
      b.t += dt
      if (Math.random() < dt * 30) this.fire.emit(v.copy(b.at).add(sc.set((Math.random() - 0.5) * 0.7, 0, (Math.random() - 0.5) * 0.7)), sc.set((Math.random() - 0.5) * 0.4, 1.6, (Math.random() - 0.5) * 0.4), 0.6, 0.34)
      if (b.smoke && Math.random() < dt * 9) this.smoke.emit(v.copy(b.at).add(sc.set(0, 0.8, 0)), sc.set((Math.random() - 0.5) * 0.5 + 0.4, 2.2, (Math.random() - 0.5) * 0.5), 4, 0.9)
    }

    // Sky lanterns: up and away, swaying, never gone (they're stars of the finale).
    let n = 0
    for (const s of this.sky) {
      s.t += dt
      if (s.t < 0) continue
      // The breath catches them as it reaches the parapet, then they drift up on their own.
      const lift = Math.max(0, s.t - 0.19)
      const y = s.y + s.rise * s.t + 0.8 * (1 - Math.exp(-lift * 5))
      v.set(s.x + Math.sin(t * 0.7 + s.phase) * s.sway, y, s.z + Math.cos(t * 0.6 + s.phase) * s.sway * 0.6 + s.t * 0.5)
      if (this.lead === s) this.windTarget.copy(v)
      q.setFromAxisAngle(up, t * 0.3 + s.phase)
      sc.setScalar(s.scale * Math.min(1, s.t * 3))
      m4.compose(v, q, sc)
      this.skyMesh.setMatrixAt(n++, m4)
    }
    this.skyMesh.count = n
    this.skyMesh.instanceMatrix.needsUpdate = true

    this.sparkles.update(dt)
    this.oranges.update(dt)
    this.bits.update(dt)
    this.planks.update(dt)
    this.fire.update(dt)
    this.smoke.update(dt)
    this.fireworks.update(dt)
  }
}
