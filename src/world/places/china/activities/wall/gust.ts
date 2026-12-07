// Feng Feng, the wind: a puffy white-and-lilac cloud toy, about 0.9 m across, with rosy cheeks, two shiny dot eyes, a
// little mouth and a wispy tail curling behind. Giggly, never scary: she blows the festival lanterns out for fun (puffed
// cheeks, pursed lips, swirls of air rushing out ahead of her), and at the summit she's sorry (she droops, shrinks and
// looks down). She faces +z like every film actor (a film turns her with root.rotation.y) and blows along +z. Her mouth
// moves with her voice ('fengfeng', the way engine3d/characters/face.ts moves everyone's).
import { CatmullRomCurve3, Group, TubeGeometry, Vector3, type BufferGeometry } from 'three'
import { bell, clamp, damp, smooth, span, speechLevel } from '../../../../../sdk'
import type { Bag } from '../../../../engine3d/dispose'
import { bake, merge, P, solid, solidMix, type V3 } from '../../../../engine3d/geo'
import { Tail } from './houhou'

const WHITE = '#FFFFFF'
const SOFT = '#F4EEFF'
const LILAC = '#E3D6FA'
const INK = '#3B2A4C'
const CHEEK = '#FFB0C6'
const MOUTH = '#8A3A5A'
const TONGUE = '#FF8FA8'

/** Her puffs: where (m), how big, and their shade (top white, bottom lilac). */
const PUFFS: [number, number, number, number, string][] = [
  [0, 0, 0, 0.3, WHITE],
  [-0.13, 0.2, -0.03, 0.2, WHITE],
  [0.14, 0.22, -0.05, 0.18, WHITE],
  [0.01, 0.31, -0.1, 0.15, WHITE],
  [-0.31, 0.02, -0.04, 0.18, SOFT],
  [0.32, 0.0, -0.04, 0.17, SOFT],
  [-0.17, -0.17, -0.01, 0.17, LILAC],
  [0.16, -0.18, -0.01, 0.16, LILAC],
  [0, -0.21, -0.08, 0.16, LILAC],
  [0, 0.06, -0.2, 0.22, SOFT],
]

/** The face, on the front of the middle puff (radius 0.3). */
const EYE_Y = 0.055
const EYE_X = 0.118
const MOUTH_Y = -0.085
const onBall = (x: number, y: number, r = 0.3): V3 => [x, y, Math.sqrt(Math.max(0, r * r - x * x - y * y))]

/** One gust of air flying out: a swirl (0), a cotton puff (1) or a streak of wind (2). */
interface Gust {
  mesh: Group
  kind: 0 | 1 | 2
  roll: number
  t: number
  life: number
  dir: Vector3
  spin: number
  size: number
}

const SWIRLS = 6
const BALLS = 6
const STREAKS = 6

export class FengFeng {
  /** Where she floats and which way she faces (+z, the way she blows). Hidden until a film shows her. */
  readonly root = new Group()
  private body = new Group()
  private puffs: Group[] = []
  private eyes = new Group()
  private eyeDots: Group[] = []
  private happy: Group[] = []
  private cheekPuffs: Group[] = []
  private smile: Group
  private open: Group
  private pursed: Group
  private tail: Tail
  private tailP: number[]
  private tailY: number[]
  private gusts: Gust[] = []
  private nextGust = 0
  private puffGoal = 0
  private puffK = 0
  private sorryGoal = 0
  private sorryK = 0
  private giggleT = 9
  private level = 0
  private blinkAt = 2.4
  private time = 0

  constructor(bag: Bag) {
    this.root.visible = false
    this.root.add(this.body)

    // The cloud: soft balls, each breathing a little on its own.
    for (const [x, y, z, r, c] of PUFFS) {
      const g = new Group()
      g.position.set(x, y, z)
      g.add(solid(P.sphere(r, c, {}, 28), bag, 3))
      this.body.add(g)
      this.puffs.push(g)
    }
    // Cheeks that puff up when she blows, the rosy blush on them.
    for (const s of [-1, 1]) {
      const g = new Group()
      g.position.set(...onBall(s * 0.16, -0.075, 0.22))
      g.add(solidMix([P.sphere(0.1, WHITE, {}, 22)], [P.sphere(0.06, CHEEK, { at: [s * 0.01, -0.004, 0.084], scale: [1.3, 0.8, 0.35] }, 16)], bag, 2.5))
      this.body.add(g)
      this.cheekPuffs.push(g)
    }

    // The eyes: shiny dots (two highlights each), and happy arcs for a giggle.
    this.eyes.position.set(0, EYE_Y, 0)
    this.body.add(this.eyes)
    for (const s of [-1, 1]) {
      const [x, , z] = onBall(s * EYE_X, EYE_Y, 0.302)
      const dot = new Group()
      dot.position.set(x, 0, z)
      dot.add(
        solidMix(
          [],
          [P.sphere(0.064, INK, { scale: [0.86, 1.12, 0.42] }, 20), P.sphere(0.023, WHITE, { at: [0.018, 0.03, 0.024], scale: [1, 1, 0.5] }, 12), P.sphere(0.011, WHITE, { at: [-0.021, -0.024, 0.025], scale: [1, 1, 0.5] }, 8)],
          bag,
          0,
        ),
      )
      this.eyes.add(dot)
      this.eyeDots.push(dot)
      const arc = new Group()
      arc.position.set(x, -0.005, z + 0.004)
      arc.add(solidMix([], [P.torus(0.042, 0.011, INK, { rot: [0, 0, 0.15] }, Math.PI * 0.8)], bag, 0))
      arc.rotation.z = Math.PI * 0.1
      arc.visible = false
      this.eyes.add(arc)
      this.happy.push(arc)
    }

    // The mouth: a little smile (a frown when she's sorry), open when she talks or giggles, a pursed "o" when she blows.
    const [, , mz] = onBall(0, MOUTH_Y, 0.302)
    this.smile = new Group()
    this.smile.position.set(0, MOUTH_Y + 0.016, mz)
    this.smile.add(solidMix([], [P.torus(0.04, 0.01, MOUTH, { rot: [0, 0, Math.PI * 1.1] }, Math.PI * 0.8)], bag, 0))
    this.open = new Group()
    this.open.position.set(0, MOUTH_Y - 0.004, mz - 0.004)
    this.open.add(solidMix([], [P.sphere(0.048, MOUTH, { scale: [1, 0.8, 0.35] }, 16), P.sphere(0.028, TONGUE, { at: [0, -0.017, 0.008], scale: [1, 0.6, 0.4] }, 12)], bag, 0))
    this.open.visible = false
    this.pursed = new Group()
    this.pursed.position.set(0, MOUTH_Y, mz + 0.01)
    this.pursed.add(solid(P.torus(0.022, 0.013, '#E87A9A', {}), bag, 1.5))
    this.pursed.visible = false
    this.body.add(this.smile, this.open, this.pursed)

    // The wispy tail, curling up behind her.
    const lens = [0.09, 0.09, 0.08, 0.07, 0.06, 0.05, 0.045, 0.04]
    this.tail = new Tail(bag, SOFT, lens, 0.062, 0.014)
    this.tail.root.position.set(0, -0.1, -0.3)
    this.body.add(this.tail.root)
    this.tailP = lens.map(() => 0)
    this.tailY = lens.map(() => 0)

    // The air she blows: swirls and cotton puffs, reused.
    for (let i = 0; i < SWIRLS + BALLS + STREAKS; i++) {
      const kind = i < SWIRLS ? 0 : i < SWIRLS + BALLS ? 1 : 2
      const geo = kind === 0 ? swirlGeo() : kind === 1 ? P.sphere(1, i % 2 ? WHITE : SOFT, {}, 14) : P.capsule(0.011, 0.3, WHITE, { rot: [Math.PI / 2, 0, 0] })
      const mesh = solid(geo, bag, 2)
      mesh.rotation.order = 'ZYX'
      mesh.visible = false
      this.root.add(mesh)
      this.gusts.push({ mesh, kind, roll: 0, t: 9, life: 1, dir: new Vector3(), spin: 0, size: 1 })
    }
  }

  /** Blowing: 0 not .. 1 cheeks puffed, lips pursed, air rushing out ahead of her (along +z). */
  puff(k: number) {
    this.puffGoal = clamp(k)
  }

  /** A giggle: a bouncy wiggle, happy eyes, mouth open. */
  giggle() {
    this.giggleT = 0
  }

  /** Sorry: 0 not .. 1 drooping, smaller, eyes down, a wobbly little frown. */
  sorry(k: number) {
    this.sorryGoal = clamp(k)
  }

  update(dt: number, t: number) {
    if (!this.root.visible) return
    this.time += dt
    const pk = (this.puffK += (this.puffGoal - this.puffK) * damp(dt, 9))
    const sk = (this.sorryK += (this.sorryGoal - this.sorryK) * damp(dt, 4))
    this.giggleT += dt
    const gk = this.giggleT < 1.4 ? bell(span(this.giggleT, 0, 1.4)) : 0
    const gb = this.giggleT < 1.4 ? Math.abs(Math.sin(this.giggleT * 19)) * (1 - this.giggleT / 1.4) : 0

    // Floating: a slow bob and a squish, a tilt with it; slower and lower when she's sorry.
    const calm = 1 - 0.6 * sk
    const bob = Math.sin(t * 1.7) * 0.05 * calm
    const squish = Math.sin(t * 3.4) * 0.035 * calm + 0.08 * gb
    const b = this.body
    b.position.set(0, bob - 0.1 * sk + 0.05 * gb, 0)
    // (Blowing: she draws back, then leans into it.)
    b.rotation.set(-0.12 * pk + 0.32 * sk + 0.04 * Math.sin(t * 1.1), 0.05 * Math.sin(t * 0.8), 0.06 * Math.sin(t * 1.3) * calm + 0.14 * gk * Math.sin(this.giggleT * 11))
    const size = 1 - 0.22 * sk
    b.scale.set(size * (1 - squish * 0.6 + 0.06 * pk), size * (1 + squish), size * (1 - squish * 0.6 + 0.06 * pk))
    // Each puff breathes on its own.
    this.puffs.forEach((p, i) => p.scale.setScalar(1 + 0.04 * Math.sin(t * 2.3 + i * 1.7)))

    // The face.
    for (const c of this.cheekPuffs) c.scale.setScalar(0.85 + 0.4 * smooth(pk))
    // Eyes: a blink now and then; squeezed when she blows; happy arcs in a giggle; looking down when sorry.
    let lid = 1
    if (this.time > this.blinkAt) {
      const k = (this.time - this.blinkAt) / 0.16
      lid = k < 1 ? 1 - bell(k) * 0.9 : 1
      if (k >= 1) this.blinkAt = this.time + 2.2 + ((Math.sin(this.time * 12.9898) * 43758.5453) % 1 + 1) % 1 * 2.5
    }
    const happy = gk > 0.15
    for (let i = 0; i < 2; i++) {
      this.eyeDots[i].visible = !happy
      this.happy[i].visible = happy
      this.eyeDots[i].scale.set(1, lid * (1 - 0.45 * pk) * (1 - 0.2 * sk), 1)
    }
    this.eyes.position.y = EYE_Y - 0.022 * sk
    this.eyes.rotation.x = 0.12 * sk

    // Mouth: her voice opens it (like everyone's face, engine3d/characters/face.ts).
    const target = speechLevel('fengfeng')
    this.level += (target - this.level) * (1 - Math.exp(-dt * (target > this.level ? 30 : 14)))
    const talk = Math.max(this.level, gk > 0.1 ? 0.5 + 0.5 * gb : 0)
    const blowing = pk > 0.4 && talk < 0.05
    this.pursed.visible = blowing
    this.pursed.scale.setScalar(0.7 + 0.5 * pk)
    this.open.visible = !blowing && talk > 0.04
    this.open.scale.set(0.6 + 0.5 * talk, 0.35 + 0.75 * talk, 1)
    this.smile.visible = !blowing && !this.open.visible
    // (Sorry turns the smile over into a wobbly frown.)
    this.smile.scale.set(1 - 0.2 * sk, 1 - 2 * smooth(sk), 1)
    this.smile.position.y = MOUTH_Y + 0.016 - 0.03 * smooth(sk) + 0.003 * Math.sin(t * 9) * sk

    // The tail: a wisp curling up and over, waving; it droops when she's sorry, streams back when she blows.
    const n = this.tailP.length
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1)
      const curl = (0.15 + 0.75 * f) * (1 - 0.6 * sk) * (1 - 0.35 * pk)
      this.tailP[i] = (i === 0 ? 0.1 - 0.7 * sk : 0) + curl + 0.16 * Math.sin(t * 2.4 - i * 0.7) * calm
      this.tailY[i] = 0.18 * Math.sin(t * 1.6 - i * 0.55) * (0.4 + f) * calm + 0.1 * gk * Math.sin(this.giggleT * 14 - i)
    }
    this.tail.set(this.tailP, this.tailY)

    // The air: swirls and puffs rushing out ahead of her while she blows.
    if (pk > 0.5) {
      this.nextGust -= dt
      while (this.nextGust <= 0) {
        this.nextGust += 0.085
        this.spawn(t)
      }
    }
    for (const g of this.gusts) {
      if (g.t >= g.life) continue
      g.t += dt
      const k = Math.min(1, g.t / g.life)
      const m = g.mesh
      m.visible = k < 1
      const d = 0.35 + 3.2 * (1 - (1 - k) ** 2)
      m.position.set(g.dir.x * d, MOUTH_Y + g.dir.y * d, 0.3 + g.dir.z * d)
      const fade = Math.max(1e-3, smooth(span(k, 0, 0.12)) * (1 - smooth(span(k, 0.6, 1))))
      if (g.kind === 2) m.scale.set(fade, fade, 0.4 + 1.6 * k)
      else m.scale.setScalar(g.size * (0.5 + 0.9 * k) * fade)
      // (A swirl turns over and over in its own plane as it flies, tipped at its own angle round the way it goes.)
      m.rotation.set(g.spin * g.t, 0, g.roll)
    }
  }

  private spawn(t: number) {
    // The next free one, swirls, puffs and streaks taking turns.
    const want = Math.floor(t * 11.7) % 3
    const g = this.gusts.find((x) => x.t >= x.life && x.kind === want) ?? this.gusts.find((x) => x.t >= x.life)
    if (!g) return
    const rnd = (k: number) => Math.sin(t * k) * 0.5 + 0.5
    const a = rnd(37.1) * Math.PI * 2
    const r = (g.kind === 2 ? 0.34 : 0.18) * rnd(53.7)
    g.dir.set(Math.cos(a) * r, Math.sin(a) * r * 0.7, 1).normalize()
    g.t = 0
    g.life = 0.55 + 0.25 * rnd(71.3)
    g.size = g.kind === 0 ? 2.4 : 0.08 + 0.06 * rnd(19.1)
    g.spin = g.kind === 0 ? (Math.sin(t * 13.3) > 0 ? 9 : -9) : 0
    g.roll = g.kind === 0 ? (rnd(29.3) - 0.5) * 2.2 : 0
    g.mesh.visible = true
  }
}

/** A swirl of air: a curl of ribbon spiralling out, upright along the way it flies (+z), seen side on from beside it. */
function swirlGeo(): BufferGeometry {
  const pts: Vector3[] = []
  for (let i = 0; i <= 24; i++) {
    const u = i / 24
    const a = u * Math.PI * 2 * 1.25
    const r = 0.025 + 0.085 * u
    pts.push(new Vector3(0.04 * u, Math.sin(a) * r, Math.cos(a) * r))
  }
  const tube = new TubeGeometry(new CatmullRomCurve3(pts), 48, 0.009, 6, false)
  const end = (p: Vector3) => P.sphere(0.009, WHITE, { at: [p.x, p.y, p.z] }, 8)
  return merge([bake(tube, WHITE, {}, true), end(pts[0]), end(pts[24])])
}
