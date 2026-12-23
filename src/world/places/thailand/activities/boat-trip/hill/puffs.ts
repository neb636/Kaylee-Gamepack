// Clouds with faces (`hill`): Pui, the little grey cloud who lost her color, and the animals that puff up out of
// coconut milk (a whale, a bunny, an elephant, a chick). Each is a heap of soft balls in one mesh with a material of its
// own, so it takes on the color of the paint near it, and a pair of the house's eyes.
import { Color, Group, Mesh, MeshToonMaterial, Vector3, type BufferGeometry } from 'three'
import { bell, clamp, damp, speechLevel } from '../../../../../../sdk'
import { Blink, setLids } from '../../../../../engine3d/characters/blink'
import { toyEyes, type ToyFace } from '../../../../../engine3d/characters/toyEyes'
import type { Bag } from '../../../../../engine3d/dispose'
import { merge, P, solid } from '../../../../../engine3d/geo'
import { toonGradient } from '../../../../../engine3d/toon'
import type { CloudKind } from './paint'

const PINK = '#FF9FBF'
type V = [number, number, number]
/** A soft ball: where, how big, and how white (its underside a touch cooler). */
const ball = (at: V, r: number, scale: V = [1, 1, 1], c = '#FFFFFF') => P.sphere(r, c, { at, scale }, 16)
const COOL = '#E9E6F8'

/** Balls close together along a line, thinner toward the end: a smooth trunk. */
function chain(pts: V[], r0: number, r1: number) {
  const out: BufferGeometry[] = []
  const n = (pts.length - 1) * 4
  for (let i = 0; i <= n; i++) {
    const k = Math.min(pts.length - 2, Math.floor(i / 4))
    const f = i / 4 - k
    out.push(ball([0, 1, 2].map((a) => pts[k][a] + (pts[k + 1][a] - pts[k][a]) * f) as V, r0 + ((r1 - r0) * i) / n))
  }
  return out
}

interface Shape {
  /** The ball the face is on (its center at the origin). */
  R: number
  body: BufferGeometry[]
  /** Details that keep their own color (a beak, pink ears). */
  extra?: BufferGeometry[]
  /** The face ball's own stretch. */
  stretch: V
  face: ToyFace
  eye: { x: number; y: number; size: number }
  /** Under the eyes: where the mouth is. */
  mouth: V
}

const shapes: Record<CloudKind | 'pui', () => Shape> = {
  pui: () => ({
    R: 0.5,
    body: [ball([0, 0, 0], 0.5, [1.1, 0.95, 1]), ball([-0.48, -0.12, -0.06], 0.31), ball([0.48, -0.12, -0.06], 0.31), ball([-0.24, 0.33, -0.12], 0.3), ball([0.2, 0.4, -0.12], 0.27), ball([-0.2, -0.33, -0.04], 0.28, [1.2, 0.8, 1], COOL), ball([0.24, -0.33, -0.04], 0.28, [1.2, 0.8, 1], COOL), ball([0.02, 0.62, -0.12], 0.13)],
    stretch: [1.1, 0.95, 1], face: 'fengfeng', eye: { x: 0.185, y: 0.03, size: 0.105 }, mouth: [0, -0.15, 0.49],
  }),
  whale: () => ({
    R: 0.62,
    body: [
      ball([0, 0, 0], 0.62, [1.12, 0.95, 1]), ball([0.62, -0.02, -0.12], 0.52), ball([1.12, 0.06, -0.18], 0.38), ball([1.46, 0.2, -0.2], 0.25), ball([1.64, 0.42, -0.2], 0.18),
      ball([1.44, 0.64, -0.2], 0.24, [1.3, 0.62, 0.8]), ball([1.9, 0.62, -0.2], 0.24, [1.3, 0.62, 0.8]), ball([-0.56, -0.34, 0.12], 0.2, [1.4, 0.6, 1]), ball([0.5, -0.4, 0.2], 0.2, [1.4, 0.6, 1]),
      ball([-0.03, 0.72, -0.05], 0.08), ball([-0.12, 0.88, -0.05], 0.1), ball([0.1, 0.9, -0.05], 0.1),
    ],
    stretch: [1.12, 0.95, 1], face: 'tuque', eye: { x: 0.27, y: 0.0, size: 0.11 }, mouth: [0, -0.2, 0.59],
  }),
  bunny: () => ({
    R: 0.5,
    body: [ball([0, 0, 0], 0.5, [1.06, 0.95, 1]), ball([-0.2, 0.62, -0.05], 0.15, [1, 2.4, 0.8]), ball([0.23, 0.6, -0.05], 0.15, [1, 2.3, 0.8]), ball([0, -0.62, -0.1], 0.42, [1.05, 1, 1]), ball([-0.24, -0.98, 0.1], 0.18, [1, 0.7, 1.4], COOL), ball([0.24, -0.98, 0.1], 0.18, [1, 0.7, 1.4], COOL), ball([-0.4, -0.5, 0.08], 0.15), ball([0.4, -0.5, 0.08], 0.15), ball([0.4, -0.76, -0.3], 0.17)],
    extra: [P.sphere(0.075, PINK, { at: [-0.2, 0.64, 0.07], scale: [1, 2.9, 0.4] }, 12), P.sphere(0.075, PINK, { at: [0.23, 0.62, 0.07], scale: [1, 2.8, 0.4] }, 12), P.sphere(0.04, PINK, { at: [0, -0.06, 0.5], scale: [1.2, 0.85, 0.7] }, 10)],
    stretch: [1.06, 0.95, 1], face: 'tuque', eye: { x: 0.19, y: 0.04, size: 0.1 }, mouth: [0, -0.17, 0.47],
  }),
  elephant: () => ({
    R: 0.52,
    body: [
      ball([0, 0, 0], 0.52), ball([-0.62, 0.06, -0.12], 0.4, [1, 1.1, 0.45]), ball([0.62, 0.06, -0.12], 0.4, [1, 1.1, 0.45]), ball([0.1, -0.5, -0.42], 0.58, [1.15, 1, 1]), ball([-0.28, -1.0, -0.2], 0.22, [1, 1.1, 1], COOL), ball([0.42, -1.0, -0.2], 0.22, [1, 1.1, 1], COOL),
      ...chain([[0, -0.12, 0.5], [0, -0.35, 0.62], [0.05, -0.56, 0.68], [0.18, -0.68, 0.73], [0.32, -0.6, 0.77]], 0.165, 0.1),
    ],
    extra: [P.sphere(0.24, PINK, { at: [-0.62, 0.04, 0.03], scale: [1, 1.1, 0.25] }, 14), P.sphere(0.24, PINK, { at: [0.62, 0.04, 0.03], scale: [1, 1.1, 0.25] }, 14)],
    stretch: [1, 1, 1], face: 'tuque', eye: { x: 0.21, y: 0.07, size: 0.1 }, mouth: [0.0, -0.33, 0.44],
  }),
  chick: () => ({
    R: 0.5,
    body: [ball([0, 0, 0], 0.5, [1.05, 0.98, 1]), ball([-0.5, -0.12, -0.02], 0.2, [0.6, 1, 1]), ball([0.5, -0.12, -0.02], 0.2, [0.6, 1, 1]), ball([-0.05, 0.52, -0.02], 0.09), ball([0.07, 0.56, -0.02], 0.08), ball([0, -0.34, 0], 0.36, [1.1, 0.6, 1], COOL)],
    extra: [P.cone(0.1, 0.17, '#FFB13D', { at: [0, -0.09, 0.54], rot: [Math.PI / 2, 0, 0], scale: [1.2, 1, 0.75] }), ...[-1, 1].map((s) => P.capsule(0.03, 0.12, '#FFB13D', { at: [s * 0.15, -0.58, 0.05] }))],
    stretch: [1.05, 0.98, 1], face: 'tuque', eye: { x: 0.2, y: 0.06, size: 0.1 }, mouth: [0, -0.2, 0.47],
  }),
}


export class Puff {
  readonly root = new Group()
  private body = new Group()
  private mat: MeshToonMaterial
  private eyes: Group
  private lips: Mesh
  private smile: Group
  private blink = new Blink()
  private color = new Color('#FFFFFF')
  /** The color it's turning into. */
  readonly goal = new Color('#FFFFFF')
  /** Its size once it has puffed up. */
  size = 1
  private grow = 1
  private hopT = 1
  private wiggleT = 1
  private munchT = 1
  private phase = Math.random() * 9
  /** Mouth held open: begging for a fry, or winding up for a sneeze. */
  gape = 0
  /** Her smile turned down (Pui without her color). */
  sad = false
  private open = 0
  readonly R: number

  constructor(readonly kind: CloudKind | 'pui', bag: Bag, private voice?: string) {
    const s = shapes[kind]()
    this.R = s.R
    this.mat = bag.add(new MeshToonMaterial({ vertexColors: true, gradientMap: toonGradient(), fog: false }))
    const mesh = new Mesh(bag.add(merge(s.body)), this.mat)
    this.body.add(mesh)
    if (s.extra) this.body.add(solid(merge(s.extra), bag))
    this.eyes = toyEyes(this.body, bag, s.face, { R: s.R, x: s.eye.x, y: s.eye.y, size: s.eye.size, face: [P.sphere(s.R, '#fff', { scale: s.stretch }, 24)] })
    this.lips = new Mesh(bag.add(merge([P.sphere(0.075, '#7A2E4E', { scale: [1, 1, 0.45] }, 14), P.sphere(0.05, '#FF7FA5', { at: [0, -0.028, 0.017], scale: [1, 0.6, 0.4] }, 10)])), bag.add(new MeshToonMaterial({ vertexColors: true, gradientMap: toonGradient(), fog: false })))
    this.lips.position.set(...s.mouth)
    // Closed, it's a smile: a little arc.
    this.smile = solid(P.torus(0.07, 0.014, '#7A2E4E', { rot: [0, 0, Math.PI * 1.12] }, Math.PI * 0.76), bag)
    this.smile.position.copy(this.lips.position)
    this.smile.position.y += 0.05
    if (kind !== 'chick') this.body.add(this.lips, this.smile)
    // Rosy cheeks.
    for (const x of [-1, 1]) {
      const c = solid(P.sphere(0.075, PINK, { scale: [1.2, 0.7, 0.3] }, 10), bag)
      c.position.set(x * s.eye.x * 1.75, s.eye.y - 0.15, s.R * 0.83)
      c.rotation.y = x * 0.55
      this.body.add(c)
    }
    this.root.add(this.body)
    this.root.userData.castShadow = false
  }

  /** Puffs up from nothing. */
  pop() {
    this.grow = 0
  }
  hop() {
    this.hopT = 0
  }
  wiggle() {
    if (this.wiggleT > 0.8) this.wiggleT = 0
  }
  munch() {
    this.munchT = 0
  }
  get color3() {
    return this.color
  }
  setColor(c: Color) {
    this.goal.copy(c)
    this.color.copy(c)
  }

  update(dt: number, t: number) {
    this.color.lerp(this.goal, damp(dt, 2.4))
    this.mat.color.copy(this.color)
    // (Clouds glow a little: light comes through them.)
    this.mat.emissive.copy(this.color).multiplyScalar(0.24)
    this.grow = Math.min(1, this.grow + dt / 0.75)
    this.hopT = Math.min(1, this.hopT + dt / 0.6)
    this.wiggleT = Math.min(1, this.wiggleT + dt / 0.7)
    this.munchT = Math.min(1, this.munchT + dt / 1.1)
    // Puffs up past its size and settles, like dough.
    const g = this.grow
    const puff = g >= 1 ? 1 : 1 - Math.exp(-5.5 * g) * Math.cos(g * 11)
    const breath = Math.sin(t * 1.7 + this.phase) * 0.022
    const jump = bell(this.hopT)
    const chew = this.munchT < 1 ? Math.abs(Math.sin(this.munchT * Math.PI * 4)) : 0
    this.body.scale.set(1 + breath - jump * 0.09 + chew * 0.05, 1 - breath + jump * 0.13 - chew * 0.05, 1 + breath)
    this.body.position.y = jump * 0.32
    this.body.rotation.z = Math.sin(t * 1.1 + this.phase) * 0.035 + (this.wiggleT < 1 ? Math.sin(this.wiggleT * Math.PI * 6) * 0.16 * (1 - this.wiggleT) : 0)
    this.root.scale.setScalar(Math.max(0.001, this.size * puff))
    setLids(this.eyes, this.wiggleT < 0.8 || this.munchT < 1 ? 0.25 : this.blink.update(dt))
    const say = this.voice ? speechLevel(this.voice) : 0
    const want = Math.max(say, this.gape, chew * 0.8)
    this.open += (want - this.open) * damp(dt, 20)
    this.lips.visible = this.open > 0.12
    this.smile.visible = !this.lips.visible
    this.smile.rotation.z += ((this.sad ? Math.PI : 0) - this.smile.rotation.z) * damp(dt, 8)
    this.lips.scale.set(0.95 + this.open * 0.25, clamp(0.25 + this.open * 1.05), 1)
  }

  /** The middle of its mouth, in the world. */
  mouthAt(out = new Vector3()) {
    return this.lips.getWorldPosition(out)
  }
  /** Turned to face the camera. */
  faceTo(eye: Vector3) {
    this.root.rotation.y = Math.atan2(eye.x - this.root.position.x, eye.z - this.root.position.z)
  }
}
