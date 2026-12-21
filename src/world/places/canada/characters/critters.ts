// Canada's little forest animals, built from shapes in the toon look, shared by the games that meet them: Mountain
// Bike's trail (activities/bike/) and Campfire Night's clearing (activities/campfire/). A porcupine who puffs his
// quills, a spring peeper whose throat balloons when he peeps, a white-tailed deer who grazes and flags her tail, a
// barred owl whose head turns all the way round, and a little brown bat who hangs upside down and yawns.
//
// Each one has idle life of its own and a reaction (`poke`, plus the campfire's own: `balloon`, `freeze`, `spin`,
// `yawn`); the world places them and says when. `shine` is where their eyes are, so a night scene can make them shine
// back at a flashlight (activities/campfire/shade.ts).
import { Euler, Group, Quaternion, Vector3, type Object3D } from 'three'
import { bell, clamp, span } from '../../../../sdk'
import { aperture, Blink, setLids } from '../../../engine3d/characters/blink'
import { Expressions } from '../../../engine3d/characters/expressions'
import { inkEyes, type InkLids } from '../../../engine3d/characters/inkLids'
import { toyEyes, type EyePatch } from '../../../engine3d/characters/toyEyes'
import type { Bag } from '../../../engine3d/dispose'
import { merge, P, sculpt, solid, solidMix, type V3 } from '../../../engine3d/geo'
import { PAL } from '../../../engine3d/toon'

/** Pink cheeks at (±x, y, z). */
export const cheeks = (x: number, y: number, z: number, r = 0.04) => [P.sphere(r, PAL.pink, { at: [x, y, z], scale: [1, 0.6, 0.4] }), P.sphere(r, PAL.pink, { at: [-x, y, z], scale: [1, 0.6, 0.4] })]

/** Where a critter's eyes are (in `parent`'s space) and how big, for the eyes that shine back at a light at night. */
export interface Shine {
  parent: Object3D
  at: [V3, V3]
  r: number
}
const shineOf = (parent: Object3D, x: number, y: number, z: number, r: number): Shine => ({
  parent,
  at: [
    [x, y, z],
    [-x, y, z],
  ],
  r,
})

/** Something with a little action: `t` counts up from 0 while it plays. */
export abstract class Critter {
  readonly root = new Group()
  abstract readonly height: number
  private ink?: InkLids
  protected t = -1
  protected phase = Math.random() * 6
  poke() {
    this.t = 0
  }
  get busy() {
    return this.t >= 0
  }
  protected inkEyes(parent: Group, bag: Bag, x: number, y: number, z: number, r: number) {
    this.ink = inkEyes(parent, bag, x, y, z, r)
    return this.ink
  }
  protected tick(dt: number, len: number) {
    this.ink?.update(dt)
    if (this.t < 0) return -1
    this.t += dt
    if (this.t > len) this.t = -1
    return this.t < 0 ? -1 : this.t / len
  }
  abstract update(dt: number, t: number): void
}

/** Sits round and sleepy (on a branch, or at the foot of a tree) on four little feet, his quills lying back along him
 *  like a coat, his nose twitching; poked, his quills puff right up and out and he rolls up into a prickly ball. */
export class Porcupine extends Critter {
  private eyes: Group
  private acting: Expressions
  private lids = new Blink()
  get blink() {
    return 1 - aperture(this.eyes)
  }
  readonly height = 0.8
  private flat: Group
  private erect: Group
  private nose = new Group()
  private body = new Group()
  readonly shine: Shine
  constructor(bag: Bag, eye?: EyePatch) {
    super()
    const fur = '#664239'
    const face = '#C58B61'
    const snout = '#FFE0AF'
    const foot = '#4A3A33'
    this.root.add(this.body)
    // A round, low body (an egg lying down), a pale face at the front, little round ears and four stubby feet.
    const C: V3 = [0, 0.27, -0.04]
    const R: V3 = [0.3, 0.26, 0.34]
    this.body.add(
      solidMix(
        [
          P.sphere(1, fur, { at: C, scale: R }),
          sculpt(face, 24, p => { p.x *= 1 - 0.16 * p.y }, { at: [0, 0.27, 0.205], scale: [0.238, 0.208, 0.18] }),
          ...[1, -1].map((s) => P.sphere(0.073, fur, { at: [s * 0.188, 0.423, 0.19], scale: [1, 1, 0.55] })),
          ...[
            [0.14, 0.13],
            [0.15, -0.17],
          ].flatMap(([x, z]) => [1, -1].map((s) => P.sphere(0.059, foot, { at: [s * x, 0.04, z], scale: [1, 0.65, 1.3] }))),
        ],
        [...cheeks(0.151, 0.235, 0.342, 0.036), ...[1, -1].map((s) => P.sphere(0.046, '#F2B8A0', { at: [s * 0.188, 0.423, 0.222], scale: [1, 1, 0.4] }))],
        bag,
      ),
    )
    // The snout and nose on their own, so they twitch (sniff sniff).
    this.nose.position.set(0, 0.22, 0.36)
    this.eyes = toyEyes(this.body, bag, 'porcupine', { R: 0.21, x: 0.093, y: 0.302, size: 0.045 }, eye)
    this.acting = new Expressions({ eyes: this.eyes })
    this.nose.add(solidMix([P.sphere(0.093, snout, { at: [0, 0, 0.02], scale: [1.05, 0.85, 0.9] })], [P.sphere(0.033, PAL.ink, { at: [0, 0.025, 0.09], scale: [1.3, 0.95, 0.8] })], bag))
    this.body.add(this.nose)
    // His quills: cream with a dark tip, standing out of his back and sides (not his face or tummy). Two coats from the
    // same spots: lying back along him (resting), and standing straight out (puffed), so a poke can pop him up.
    const coat = (puffed: boolean) => {
      const spikes = []
      const up = new Vector3(0, 1, 0)
      const back = new Vector3(0, 0.25, -1)
      const n = new Vector3()
      const d = new Vector3()
      const e = new Euler()
      const q = new Quaternion()
      const N = 142
      for (let i = 0; i < N; i++) {
        // A golden-angle spiral over the whole egg, keeping the back, the top and the sides.
        const y = 1 - (2 * (i + 0.5)) / N
        const r = Math.sqrt(1 - y * y)
        const a = i * 2.39996
        const u = new Vector3(Math.cos(a) * r, y, Math.sin(a) * r)
        if (u.y < -0.15 || u.z > 0.45 || (u.z > 0.1 && u.y < 0.35)) continue
        n.set(u.x / R[0], u.y / R[1], u.z / R[2]).normalize()
        d.copy(n)
        if (!puffed) d.multiplyScalar(0.63).addScaledVector(back, 0.82)
        d.normalize()
        e.setFromQuaternion(q.setFromUnitVectors(up, d))
        const len = (0.16 + (i % 3) * 0.032) * (puffed ? 1.15 : 1)
        const base = [u.x * R[0] * 0.92, u.y * R[1] * 0.92, u.z * R[2] * 0.92]
        const mid = (k: number) => [base[0] + d.x * len * k, base[1] + d.y * len * k, base[2] + d.z * len * k] as V3
        // (A tapering cream shaft, then a dark point that carries the taper on.)
        spikes.push(P.cyl(0.018, 0.049, len * 0.7, i % 2 ? '#E9B677' : '#FFE1A8', { at: mid(0.35), rot: [e.x, e.y, e.z] }, 6))
        spikes.push(P.cone(0.018, len * 0.3, '#603934', { at: mid(0.85), rot: [e.x, e.y, e.z] }, 6))
      }
      const g = solid(merge(spikes), bag)
      g.position.set(...C)
      this.body.add(g)
      return g
    }
    this.flat = coat(false)
    this.erect = coat(true)
    this.erect.visible = false
    this.shine = shineOf(this.body, 0.093, 0.302, 0.38, 0.041)
  }
  update(dt: number, t: number) {
    const k = this.tick(dt, 1.6)
    const puff = k < 0 ? 0 : bell(span(k, 0, 1)) ** 0.5
    setLids(this.eyes, this.lids.update(dt))
    this.acting.set('surprised', puff, 0, puff * 0.65)
    this.acting.update(dt)
    // Puffed, the standing coat pops up (with a little overshoot) and he curls round into a ball.
    const up = puff > 0.25
    this.flat.visible = !up
    this.erect.visible = up
    this.erect.scale.setScalar(0.8 + 0.3 * puff)
    this.body.scale.set(1 + puff * 0.1, 1 + puff * 0.12 + Math.sin(t * 1.8 + this.phase) * 0.02, 1 - puff * 0.08)
    this.body.rotation.x = puff * 0.25
    // Sniff sniff: his nose wiggles in little bursts (still while he's puffed).
    const sniff = Math.max(0, Math.sin(t * 0.9 + this.phase)) ** 6 * (1 - puff)
    this.nose.position.y = 0.22 + Math.sin(t * 22) * 0.008 * sniff
    this.nose.scale.setScalar(1 + Math.sin(t * 22) * 0.06 * sniff)
  }
}

/** A spring peeper (the little tan frog with a dark X on his back) on a rock: his throat puffs up in a round bubble
 *  when he peeps; poked, or when she splashes past, he jumps (a crouch, a big arc and a plop). `balloon()`: his throat
 *  blows up into a bubble bigger than his head and holds it (a flashlight on him). */
export class Peeper extends Critter {
  private eyes: Group
  private acting: Expressions
  private lids = new Blink()
  get blink() {
    return 1 - aperture(this.eyes)
  }
  readonly height = 0.4
  private body = new Group()
  private throat: Group
  private peepT = -1
  private nextPeep = 1.5
  private bigT = -1
  /** Counts up one per peep (the world plays it when it changes and she's near). */
  peeps = 0
  readonly shine: Shine
  constructor(bag: Bag, eye?: EyePatch) {
    super()
    this.root.add(this.body)
    const tan = '#EAB35D'
    const dark = '#8E6440'
    this.body.add(
      solidMix(
        [
          P.sphere(0.16, tan, { at: [0, 0.117, -0.035], scale: [1.08, 0.74, 1.05] }),
          P.sphere(0.15, tan, { at: [0, 0.174, 0.064], scale: [1.28, 0.72, 0.93] }, 24),
          ...[-1, 1].flatMap(s => [
            P.sphere(0.083, tan, { at: [s * 0.083, 0.232, 0.119], scale: [1, 1, 0.88] }),
            P.sphere(0.077, '#CE8846', { at: [s * 0.15, 0.059, -0.065], scale: [1, 0.73, 1.45] }),
            P.capsule(0.026, 0.067, tan, { at: [s * 0.11, 0.061, 0.101], rot: [-0.52, 0, s * 0.12] }),
            ...[-1, 0, 1].map(i => P.sphere(0.016, '#FFD686', { at: [s * 0.116 + i * 0.027, 0.012, 0.147 - i*i*0.008], scale: [1, 0.76, 1.65] }, 10)),
          ]),
        ],
        [
          ...cheeks(0.13, 0.166, 0.165, 0.026),
          ...[-1, 1].map(s => P.sphere(0.006, dark, { at: [s * 0.024, 0.206, 0.196] }, 8)),
          // Follow the curve of the snout and the peeper's signature dorsal X.
          sculpt(dark, 18, p => {
            p.y += 4 * p.x ** 2
            p.z -= 1.5 * p.x ** 2
          }, { at: [0, 0.153, 0.201], scale: [0.064, 0.004, 0.005] }),
          ...[-1, 1].map(s => sculpt(dark, 14, p => {
            p.x += s * p.z * 4
            p.y += 5 * p.z - 3.7 * p.z ** 2
          }, { at: [0, 0.219, -0.121], scale: [0.014, 0.006, 0.067] })),
        ],
        bag,
      ),
    )
    this.eyes = toyEyes(this.body, bag, 'peeper', { R: 0.083, x: 0.083, y: 0.239, size: 0.036 }, eye)
    this.acting = new Expressions({ eyes: this.eyes })
    this.throat = solid(merge([P.sphere(0.077, '#FFF0C8', { at: [0, 0, 0] }, 14)]), bag)
    this.throat.position.set(0, 0.079, 0.129)
    this.body.add(this.throat)
    this.shine = shineOf(this.body, 0.083, 0.239, 0.194, 0.034)
  }
  /** His throat blows up into a huge bubble (two big peeps), then goes down. */
  balloon() {
    if (this.bigT < 0 && this.t < 0) {
      this.bigT = 0
      this.peeps++
    }
  }
  get ballooning() {
    return this.bigT >= 0
  }
  update(dt: number, t: number) {
    const k = this.tick(dt, 1.1)
    const air = k < 0 ? 0 : span(k, 0.15, 0.78)
    this.body.position.y = Math.sin(Math.PI * air) * 0.9
    this.body.rotation.y = air * Math.PI * 2
    this.body.rotation.x = k < 0 ? 0 : -Math.sin(Math.PI * air) * 0.5
    // A crouch before the jump, a squash when he lands.
    const sq = k < 0 ? 0 : k < 0.15 ? bell(k / 0.3) * 0.3 : k > 0.78 ? bell((k - 0.78) / 0.44) * 0.28 : -0.08
    this.body.scale.set(1 + sq, 1 - sq, 1 + sq)
    // Peep: the throat bubble swells up and down twice.
    this.nextPeep -= dt
    if (this.nextPeep < 0 && this.peepT < 0 && k < 0 && this.bigT < 0) {
      this.peepT = 0
      this.peeps++
      this.nextPeep = 2.4 + Math.random() * 2.5
    }
    let bub = 0
    if (this.peepT >= 0) {
      this.peepT += dt
      bub = bell(span(this.peepT, 0, 0.5)) + bell(span(this.peepT, 0.55, 1.05))
      if (this.peepT > 1.1) this.peepT = -1
    }
    // The big balloon: up fast, held with a wobble, a second big peep, and down.
    let big = 0
    if (this.bigT >= 0) {
      this.bigT += dt
      const b = this.bigT
      big = b < 0.25 ? span(b, 0, 0.25) : b < 1.6 ? 1 - 0.18 * bell(span(b, 0.75, 1.15)) : 1 - span(b, 1.6, 1.95)
      if (b > 1.95) this.bigT = -1
    }
    const s = big > 0 ? 0.55 + big * 1.15 : clamp(0.55 + bub * 1.1, 0.55, 1.6)
    this.throat.scale.setScalar(s + Math.sin(t * (big > 0 ? 18 : 9) + this.phase) * 0.03)
    setLids(this.eyes, this.lids.update(dt))
    this.acting.set(k >= 0 ? 'delighted' : 'surprised', k >= 0 ? Math.sin(Math.PI * air) : Math.max(bub * 0.58, big), 0, -big)
    this.acting.update(dt)
    // (A ballooned throat pushes his chin up a little.)
    this.body.rotation.x -= big * 0.18
  }
}

/** A white-tailed deer among the trees: grazing, her head coming up now and then to look round, ears twitching. Poked,
 *  she lifts her white tail like a flag and bounds off through the trees, stops, and a while later wanders back.
 *  `freeze()`: her head comes up with a mouthful of leaves and she stands stock still, ears up, staring (a light on
 *  her at night), then goes back to grazing. */
export class Deer extends Critter {
  private lids: InkLids
  get blink() {
    return 1 - this.lids.open
  }
  readonly height = 1.5
  private body = new Group()
  private neck = new Group()
  private tail = new Group()
  private ears: Group[] = []
  private legs: Group[] = []
  private leaves: Group
  private frozeT = -1
  /** How far she's bounded off (m along her heading), and how far she means to go. */
  away = 0
  private goal = 0
  private graze = 0
  private nextLook = 3
  readonly shine: Shine
  constructor(bag: Bag) {
    super()
    const fur = '#D88B50'
    const light = '#F3E2C8'
    const dark = '#5A3E2C'
    this.root.add(this.body)
    this.body.position.y = 0.78
    // A soft barrel of a body with a deep chest and round haunches, her pale tummy underneath.
    this.body.add(
      solidMix(
        [
          P.sphere(0.34, fur, { at: [0, 0, -0.02], scale: [0.78, 0.74, 1.35] }),
          P.sphere(0.22, fur, { at: [0, 0.04, 0.28], scale: [1, 1.05, 1] }),
          ...[1, -1].map((s) => P.sphere(0.16, fur, { at: [s * 0.1, 0.03, -0.3], scale: [1, 1.15, 1.1] })),
        ],
        [
          P.sphere(0.24, light, { at: [0, -0.12, 0.02], scale: [0.85, 0.63, 1.4] }),
          ...[-1, 1].flatMap(s => [[0.246, 0.09, 0], [0.255, 0.04, -0.125], [0.215, 0.12, -0.18], [0.248, 0.08, -0.29]].map(
            ([x, y, z]) => P.sphere(0.033, light, { at: [s*x, y, z], scale: [0.65, 0.85, 1.14] }, 10))),
        ],
        bag,
      ),
    )
    // Slim legs (a little thicker at the top), dark hooves.
    for (const [x, z] of [
      [0.13, 0.3],
      [-0.13, 0.3],
      [0.13, -0.32],
      [-0.13, -0.32],
    ]) {
      const g = new Group()
      g.position.set(x, -0.08, z)
      g.add(solid(merge([
        sculpt(fur, 18, p => {
          p.x *= 1 + 0.34 * p.y
          p.z = p.z * (1 + 0.36 * p.y) + (z > 0 ? 0 : 0.32 * p.y)
        }, { at: [0, -0.159, 0], scale: [0.093, 0.274, 0.105] }),
        P.cyl(0.055, 0.049, 0.32, fur, { at: [0, -0.48, z > 0 ? 0 : -0.018], rot: [z > 0 ? 0 : -0.1, 0, 0] }),
        P.sphere(0.068, dark, { at: [0, -0.651, 0.018], scale: [1, 0.78, 1.32] }, 14),
      ]), bag))
      this.body.add(g)
      this.legs.push(g)
    }
    // The neck grows up out of her chest; the head is big and round (a chibi deer), with a soft muzzle.
    this.neck.position.set(0, 0.1, 0.34)
    this.body.add(this.neck)
    this.neck.add(
      solidMix(
        [
          P.capsule(0.12, 0.24, fur, { at: [0, 0.18, 0.06], rot: [0.35, 0, 0] }),
          sculpt(fur, 26, p => { p.x *= 1 - 0.12 * p.y }, { at: [0, 0.465, 0.14], scale: [0.262, 0.24, 0.22] }),
          P.sphere(0.11, fur, { at: [0, 0.39, 0.3], scale: [0.85, 0.75, 1.1] }),
        ],
        [
          // A pale throat patch and a pale muzzle, both on her (not floating in front).
          P.sphere(0.105, light, { at: [0, 0.19, 0.16], scale: [0.8, 1.54, 0.43], rot: [0.6, 0, 0] }),
          P.sphere(0.112, light, { at: [0, 0.373, 0.343], scale: [1.08, 0.73, 0.87] }),
          P.sphere(0.045, PAL.ink, { at: [0, 0.415, 0.432], scale: [1.25, 0.9, 0.8] }),
          ...cheeks(0.173, 0.415, 0.305, 0.041),
          ...[-1, 1].flatMap(s => [
            P.sphere(0.029, light, { at: [s * 0.117, 0.578, 0.299], scale: [1.24, 0.53, 0.55], rot: [0, s * 0.45, -s * 0.19] }),
            P.sphere(0.043, '#A75B36', { at: [s * 0.032, 0.665, 0.23], scale: [1, 1.66, 0.8], rot: [0.34, 0, -0.55] }),
          ]),
        ],
        bag,
      ),
    )
    this.lids = this.inkEyes(this.neck, bag, 0.119, 0.492, 0.309, 0.049)
    // Her ears: big, soft and pink inside, pointing up and out, their bases tucked into the top of her head. Each group's
    // pivot sits on the head, so a twitch swings the ear from where it joins.
    for (const s of [1, -1]) {
      const e = new Group()
      e.position.set(s * 0.153, 0.62, 0.1)
      const at = (k: number, z = 0): V3 => [s * Math.cos(0.5) * k, Math.sin(0.5) * k, z]
      e.add(solidMix([P.sphere(0.1, fur, { at: at(0.09), rot: [0, 0, s * 0.5], scale: [1.54, 0.82, 0.45] })], [P.sphere(0.07, '#FFD0D8', { at: at(0.1, 0.036), rot: [0, 0, s * 0.5], scale: [1.51, 0.78, 0.2] })], bag))
      this.neck.add(e)
      this.ears.push(e)
    }
    // A mouthful of leaves, sticking out each side of her mouth (only while she's frozen mid-chew).
    const leaf = (x: number, y: number, z: number, ry: number, rz: number, col: string) => P.sphere(0.06, col, { at: [x, y, z], rot: [0, ry, rz], scale: [1.5, 0.22, 0.75] }, 8)
    this.leaves = solid(merge([leaf(0.1, 0.33, 0.37, 0.5, -0.5, '#7DBA5C'), leaf(-0.09, 0.325, 0.38, -0.4, 0.45, '#9CCB62'), leaf(0.02, 0.31, 0.41, 0.1, 0.1, '#E2603F')]), bag)
    this.leaves.visible = false
    this.neck.add(this.leaves)
    // The tail: brown on top, white underneath (it flips up and the white shows).
    this.tail.position.set(0, 0.12, -0.46)
    this.tail.add(solidMix([P.sphere(0.09, fur, { at: [0, -0.06, -0.04], scale: [1, 1.5, 0.6] })], [P.sphere(0.085, '#FFFFFF', { at: [0, -0.06, -0.075], scale: [1, 1.45, 0.4] })], bag))
    this.body.add(this.tail)
    this.shine = shineOf(this.neck, 0.119, 0.492, 0.36, 0.047)
  }
  /** Off she bounds (unless she already is). */
  poke() {
    if (this.t >= 0) return
    this.t = 0
    this.goal = this.away + 7
  }
  /** Stock still with a mouthful of leaves (unless she's bounding). */
  freeze() {
    if (this.t >= 0) return
    this.frozeT = 0
  }
  get frozen() {
    return this.frozeT >= 0
  }
  update(dt: number, t: number) {
    const k = this.tick(dt, 3.4)
    const bounding = k >= 0 && k < 0.6
    const flag = k < 0 ? 0 : bell(span(k, 0, 1)) ** 0.4
    if (bounding) this.away += (this.goal - this.away) * (1 - Math.exp(-dt * 2.2))
    // A while after, she wanders slowly back.
    if (k < 0 && this.away > 0) this.away = Math.max(0, this.away - dt * 0.6)
    const walk = k < 0 && this.away > 0
    // Bounding: big arcs, legs tucked then stretched; walking back, a slow step.
    const bt = (t * 7.5) % (Math.PI * 2)
    const hop = bounding ? Math.abs(Math.sin(bt)) * 0.5 : 0
    this.body.position.y = 0.78 + hop
    this.body.rotation.x = bounding ? -Math.cos(bt) * 0.25 : 0
    this.legs.forEach((g, i) => {
      const front = i < 2
      g.rotation.x = bounding ? (front ? -1 : 1) * (0.3 + 0.5 * Math.cos(bt)) : walk ? Math.sin(t * 5 + i * 1.6) * 0.35 : 0
    })
    // Frozen: head up at once, staring, ears straight up, not a twitch (3 s), then she chews and goes back to grazing.
    let froze = 0
    if (this.frozeT >= 0) {
      this.frozeT += dt
      froze = this.frozeT < 2.6 ? 1 : 1 - span(this.frozeT, 2.6, 3.2)
      if (this.frozeT > 3.2) this.frozeT = -1
    }
    if (froze > 0.05) this.lids.pose(1)
    this.leaves.visible = froze > 0.05
    // Grazing: head down to the grass, then up to look round.
    this.nextLook -= dt
    if (this.nextLook < 0) this.nextLook = 3 + Math.random() * 3
    const lookUp = this.nextLook < 1.4 || k >= 0 || froze > 0
    this.graze += ((lookUp ? 0 : 1) - this.graze) * (1 - Math.exp(-dt * (froze > 0 ? 14 : 3)))
    this.neck.rotation.x = 1.25 * this.graze - 0.15 * (1 - this.graze) + Math.sin(t * 8) * 0.03 * this.graze - 0.1 * froze
    this.neck.rotation.y = (1 - this.graze) * Math.sin(t * 0.8 + this.phase) * 0.35 * (1 - froze)
    // (Positive swings an ear up: a twitch, back when she bounds, straight up when she freezes.)
    this.ears.forEach((e, i) => (e.rotation.z = (i ? -1 : 1) * ((Math.max(0, Math.sin(t * 2.3 + i * 3 + this.phase)) ** 12 * 0.35 - flag * 0.3) * (1 - froze) + 0.5 * froze)))
    this.tail.rotation.x = -0.15 - flag * 1.9 + Math.sin(t * 3) * 0.06 * (1 - froze) - froze * 0.9
    this.walkBack = walk
  }
  /** Walking home (she faces back the way she came). */
  walkBack = false
}

/** A barred owl on a branch: round and fluffy, grey-brown with pale bars on his chest, a pale face disc round two big
 *  dark eyes, a little yellow beak and his feet curled round the branch. He blinks slowly and bobs. `spin()`: his head
 *  goes all the way round (a full turn, the owl's trick) and back to the front. His root sits where his feet grip the
 *  branch. */
export class Owl extends Critter {
  readonly height = 0.62
  private body = new Group()
  private head = new Group()
  private eyes: Group
  private wings: Group[] = []
  private blinkIn = 2
  private blinkT = -1
  readonly shine: Shine
  constructor(bag: Bag, eye?: EyePatch) {
    super()
    const fur = '#875942'
    const light = '#FFE5BD'
    const bar = '#A86F49'
    this.root.add(this.body)
    // The body, a soft egg, with pale bars across the chest.
    this.body.add(
      solidMix(
        [P.sphere(0.2, fur, { at: [0, 0.22, 0], scale: [1, 1.12, 0.92] })],
        [
          // His pale chest, with soft brown streaks down it (the barred owl's).
          P.sphere(0.16, light, { at: [0, 0.201, 0.078], scale: [0.97, 1.11, 0.86] }, 24),
          ...[-1, 1].flatMap(s => [
            ...[0, 1].map(i => P.sphere(0.016, bar, { at: [s * 0.048, 0.291 - i * 0.041, 0.188 + 0.014*i], scale: [2.69, 0.73, 0.68], rot: [0, s*0.3, s*0.26] }, 12)),
            ...[0, 1].map(i => P.sphere(0.015, bar, { at: [s * (0.04 + 0.048*i), 0.155 + 0.014*i, 0.206 - i*0.017], scale: [0.81, 2.15, 0.71], rot: [0.22, 0, s*0.19] }, 12)),
          ]),
          P.sphere(0.014, bar, { at: [0, 0.107, 0.194], scale: [0.8, 2.2, 0.7], rot: [0.48, 0, 0] }),
          // The tail, and his toes curled over the front of the branch.
          ...[1, -1].flatMap((s) => [0.025, 0.05].map((dx) => P.capsule(0.015, 0.046, '#E8B84A', { at: [s * dx, 0.019, 0.09], rot: [Math.PI / 2 - 0.4, 0, 0] }))),
        ],
        bag,
      ),
    )
    this.body.add(solid(P.cone(0.09, 0.14, fur, { at: [0, 0.07, -0.16], rot: [-2.4, 0, 0] }, 8), bag))
    for (const s of [1, -1]) {
      const w = new Group()
      w.position.set(s * 0.15, 0.32, -0.02)
      w.add(solidMix([P.sphere(0.1, '#714436', { at: [s * 0.015, -0.1, -0.01], rot: [0, 0, s * 0.12], scale: [0.68, 1.4, 1.27] })], [...[0, 1].map((i) => P.sphere(0.02, bar, { at: [s * 0.067, -0.07 - i * 0.058, 0.04], scale: [0.55, 0.69, 2.5] }, 8))], bag))
      this.body.add(w)
      this.wings.push(w)
    }
    // The head: a round ball with a pale face disc, big eyes (the barred owl's are dark), a little beak.
    this.head.position.set(0, 0.42, 0.01)
    this.body.add(this.head)
    this.head.add(
      solidMix(
        [P.sphere(0.206, fur, { at: [0, 0.058, 0], scale: [1.11, 0.87, 0.94] }, 26)],
        [
          ...[-1, 1].flatMap(s => [
            P.sphere(0.114, light, { at: [s * 0.081, 0.051, 0.135], scale: [1, 1.05, 0.61], rot: [0, s * 0.29, 0] }, 22),
            P.sphere(0.026, bar, { at: [s * 0.056, 0.192, 0.109], scale: [0.68, 1.32, 0.62], rot: [-0.88, 0, s * 0.35] }),
          ]),
          P.sphere(0.024, '#FFBD42', { at: [0, 0.025, 0.204], scale: [1, 1, 0.9] }),
          P.cone(0.023, 0.046, '#FFAA32', { at: [0, 0, 0.206], rot: [Math.PI, 0, 0] }, 12),
        ],
        bag,
      ),
    )
    this.eyes = toyEyes(this.head, bag, 'barred-owl', { R: 0.2, x: 0.085, y: 0.065, size: 0.052 }, eye)
    this.shine = shineOf(this.head, 0.085, 0.065, 0.213, 0.05)
  }
  /** His head goes all the way round. */
  spin() {
    if (this.t < 0) this.t = 0
  }
  update(dt: number, t: number) {
    const k = this.tick(dt, 1.5)
    // A full turn, slow out and quick back to the front, with a little stop at the back (the funny bit).
    const turn = k < 0 ? 0 : k < 0.45 ? 0.5 * span(k, 0, 0.45) ** 1.2 : k < 0.6 ? 0.5 : 0.5 + 0.5 * span(k, 0.6, 1) ** 0.8
    this.head.rotation.y = turn * Math.PI * 2 + (k < 0 ? Math.sin(t * 0.7 + this.phase) * 0.3 : 0)
    this.head.rotation.z = k < 0 ? Math.sin(t * 0.45) * 0.08 : 0
    this.body.position.y = Math.max(0, Math.sin(t * 1.4 + this.phase)) * 0.01
    this.body.scale.set(1, 1 + Math.sin(t * 2 + this.phase) * 0.015, 1)
    this.wings.forEach((w, i) => (w.rotation.z = (i ? -1 : 1) * (0.05 + (k >= 0 ? 0.25 * bell(k) : 0))))
    // A slow owl blink.
    this.blinkIn -= dt
    if (this.blinkIn < 0) {
      this.blinkT = 0
      this.blinkIn = 2.5 + Math.random() * 3
    }
    let lid = 0
    if (this.blinkT >= 0) {
      this.blinkT += dt / 0.45
      lid = bell(Math.min(1, this.blinkT))
      if (this.blinkT >= 1) this.blinkT = -1
    }
    setLids(this.eyes, 1 - 0.93 * lid)
  }
  /** 0 open .. 1 shut, for the night eyes (they go dark with the blink). */
  get blink() {
    return 1 - aperture(this.eyes)
  }
}

/** A little brown bat hanging upside down under a branch, wrapped in his wings, swinging gently. `yawn()`: a huge
 *  upside-down yawn, eyes squeezed shut, his wings stretching open, then he wraps up again. His root is where his feet
 *  hold the branch (he hangs below it). */
export class Bat extends Critter {
  readonly height = 0.42
  private swing = new Group()
  private body = new Group()
  private mouth: Group
  private wings: Group[] = []
  private eyesG: Group
  readonly shine: Shine
  constructor(bag: Bag, eye?: EyePatch) {
    super()
    const fur = '#A56850'
    const wing = '#59354C'
    const pink = '#F2A7B8'
    this.root.add(this.swing)
    this.swing.add(this.body)
    // Upside down: his feet at the top (y 0), his head at the bottom.
    this.body.add(
      solidMix(
        [P.sphere(0.1, fur, { at: [0, -0.15, 0], scale: [0.9, 1.25, 0.85] }), P.sphere(0.123, fur, { at: [0, -0.31, 0.01], scale: [1.12, 0.92, 0.91] }, 22),
          P.sphere(0.073, '#E6A177', { at: [0, -0.162, 0.044], scale: [1, 1.41, 0.71] })],
        [
          // His big ears (they point down: he's upside down), pink inside; his little feet on the branch.
          ...[1, -1].flatMap(s => [
            sculpt(wing, 16, p => { p.x *= 1 + 0.44 * p.y }, { at: [s*0.104, -0.406, 0], scale: [0.055, 0.103, 0.034], rot: [0, 0, s*0.46] }),
            sculpt(pink, 16, p => { p.x *= 1 + 0.43 * p.y }, { at: [s*0.104, -0.41, 0.024], scale: [0.036, 0.076, 0.016], rot: [0, 0, s*0.46] }),
          ]),
          ...[1, -1].map((s) => P.capsule(0.012, 0.05, '#3A2A30', { at: [s * 0.03, -0.03, 0], rot: [0, 0, s * 0.2] })),
          P.sphere(0.048, '#F3BF95', { at: [0, -0.278, 0.11], scale: [1.1, 0.74, 0.55] }),
          P.sphere(0.018, wing, { at: [0, -0.296, 0.133], scale: [1.33, 0.85, 0.73] }),
          ...cheeks(0.086, -0.287, 0.096, 0.022),
        ],
        bag,
      ),
    )
    // Turn the drawing with his head so the brows point down, towards his ears.
    const face = new Group()
    face.position.y = -0.31
    face.rotation.z = Math.PI
    this.body.add(face)
    this.eyesG = toyEyes(face, bag, 'bat', { R: 0.123, x: 0.054, y: 0.017, size: 0.029, face: [P.sphere(0.123, fur, { at: [0, 0, 0.01], scale: [1.12, 0.92, 0.91] }, 22)] }, eye)
    // The yawning mouth: a pink open oval under his nose (above it, upside down).
    this.mouth = solid(merge([P.sphere(0.035, '#B84A6A', { at: [0, 0, 0], scale: [1, 1, 0.4] }), P.sphere(0.018, '#FF8FB0', { at: [0, -0.01, 0.006], scale: [1, 0.7, 0.4] })]), bag)
    this.mouth.position.set(0, -0.244, 0.112)
    this.mouth.scale.setScalar(0.01)
    this.body.add(this.mouth)
    // The wings, wrapped round him; they open like a cape when he yawns.
    // (Upside down, his shoulders are down by his head: the wings reach up along him from there.)
    for (const s of [1, -1]) {
      const w = new Group()
      w.position.set(s * 0.07, -0.24, 0.01)
      // Scalloped membrane and two raised folds sweep from the shoulder to the tips.
      w.add(solid(merge([
        sculpt(wing, 20, p => {
          p.x = p.x * (1 - 0.22 * p.y) - s * 0.38 * p.y
          p.y += 0.065 * Math.cos(8 * p.x) * (1 + p.y)
        }, { at: [s * 0.012, 0.112, 0.046], scale: [0.079, 0.119, 0.045] }),
        ...[-1, 1].map(i => P.sphere(0.012, '#804659', { at: [s * (0.01 + i*0.028), 0.109, 0.084], scale: [0.72, 8.1, 0.65], rot: [0, 0, s * (0.24 - i * 0.12)] }, 12)),
      ]), bag))
      this.body.add(w)
      this.wings.push(w)
    }
    this.shine = shineOf(this.body, 0.054, -0.327, 0.12, 0.029)
  }
  /** A big upside-down yawn. */
  yawn() {
    if (this.t < 0) this.t = 0
  }
  update(dt: number, t: number) {
    const k = this.tick(dt, 2)
    const y = k < 0 ? 0 : bell(span(k, 0, 0.85)) ** 0.6
    this.swing.rotation.z = Math.sin(t * 1.3 + this.phase) * 0.12 * (1 - y)
    this.swing.rotation.x = Math.sin(t * 0.9 + this.phase) * 0.05
    this.mouth.scale.set(0.6 + y * 0.9, 0.2 + y * 1.4, 1).multiplyScalar(y > 0.02 ? 1 : 0.01)
    setLids(this.eyesG, Math.max(0.1, 1 - y * 0.9))
    // A stretch: his wings open out to the sides, and he lengthens.
    this.wings.forEach((w, i) => {
      const s = i ? -1 : 1
      w.rotation.z = -s * (0.05 + y * 1.25)
      w.rotation.y = -s * y * 0.3
    })
    this.body.scale.set(1, 1 + y * 0.12, 1)
  }
  /** His eyes squeeze shut while he yawns (the night eyes too). */
  get blink() {
    return 1 - aperture(this.eyesG)
  }
}
