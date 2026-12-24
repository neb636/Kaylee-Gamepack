// A reindeer: a round toy on four legs, big antlers, a jingle collar. It faces -z (the way the sleigh goes). The legs
// gallop from their hips, the head nods a beat behind, the ears flick. No red noses: these are Santa's own (their
// names are in lines.ts).
import { Group, Mesh, MeshBasicMaterial } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import { merge, P, sculpt, solid, type V3 } from '../../../../engine3d/geo'
import { C, type Parts } from './props'

const COATS = ['#B9825A', '#A8714E', '#C99A72', '#9A6A52']

function antler(s: number): Parts {
  const c = '#F0D9B8'
  const seg = (a: V3, b: V3, r: number): Parts => {
    const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]
    const len = Math.hypot(...d)
    return [P.capsule(r, len, c, { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], rot: [Math.asin(d[2] / len), 0, -Math.atan2(d[0], d[1])] })]
  }
  const p: V3[] = [[s * 0.07, 0, 0], [s * 0.2, 0.16, 0.04], [s * 0.27, 0.36, 0.03], [s * 0.2, 0.54, -0.05]]
  return [...seg(p[0], p[1], 0.034), ...seg(p[1], p[2], 0.031), ...seg(p[2], p[3], 0.027), ...seg(p[1], [s * 0.24, 0.27, -0.14], 0.025), ...seg(p[2], [s * 0.4, 0.46, 0.0], 0.025), ...seg(p[2], [s * 0.3, 0.47, -0.12], 0.022)]
}

export class Reindeer {
  readonly root = new Group()
  private body = new Group()
  private neck = new Group()
  private ears: Group[] = []
  private legs: Group[] = []
  private lids: Group
  private hopT = -1
  private phase: number
  /** 0 standing .. 1 a full gallop. */
  run = 0

  constructor(readonly n: number, bag: Bag) {
    const coat = COATS[n % 4]
    const cream = '#F7E6CF'
    this.phase = n * 1.7
    this.body.add(solid(merge([
      sculpt(coat, 26, (p) => p.set(p.x * 0.33 * (1 - 0.1 * p.z), p.y * 0.33, p.z * 0.56), { at: [0, 0, 0.02] }),
      P.sphere(0.24, cream, { at: [0, -0.1, -0.02], scale: [1.05, 0.95, 1.9] }, 16),
      P.sphere(0.12, cream, { at: [0, 0.12, 0.58], scale: [0.8, 1, 0.9] }, 12),
      // The red blanket with its gold edge.
      sculpt(C.red, 22, (p) => p.set(p.x * 0.352, Math.max(-0.1, p.y) * 0.355, p.z * 0.3), { at: [0, 0.015, 0.05] }), P.torus(0.345, 0.02, C.gold, { at: [0, 0.01, -0.12] }, Math.PI), P.torus(0.345, 0.02, C.gold, { at: [0, 0.01, 0.24] }, Math.PI),
    ]), bag))
    this.neck.add(solid(merge([
      P.capsule(0.155, 0.26, coat, { at: [0, 0.15, -0.06], rot: [-0.4, 0, 0] }), P.sphere(0.17, cream, { at: [0, 0.0, -0.12], scale: [1, 1.2, 0.9] }, 14),
      sculpt(coat, 26, (p) => p.set(p.x * 0.235, p.y * 0.225, p.z * 0.25), { at: [0, 0.44, -0.18] }),
      P.sphere(0.155, cream, { at: [0, 0.375, -0.4], scale: [1.08, 0.88, 1.05] }, 18), P.sphere(0.062, '#4A2F2A', { at: [0, 0.445, -0.54], scale: [1.25, 0.85, 0.8] }, 14), P.sphere(0.016, '#FFFFFF', { at: [0.02, 0.475, -0.575] }, 6),
      ...[-1, 1].map((s) => P.sphere(0.05, '#FFB0B8', { at: [s * 0.18, 0.375, -0.33], scale: [0.5, 0.75, 1] }, 10)),
      ...[-1, 1].flatMap((s) => antler(s).map((g) => g.translate(0, 0.62, -0.14))),
      // The collar of bells.
      P.torus(0.19, 0.04, C.red, { at: [0, 0.12, -0.08], rot: [Math.PI / 2 - 0.4, 0, 0] }), ...[-1, 0, 1].map((k) => P.sphere(0.052, C.gold, { at: [k * 0.12, 0.05, -0.27 + Math.abs(k) * 0.04] }, 12)),
    ]), bag))
    const eyes = new Group()
    eyes.position.set(0, 0.47, -0.27)
    const ink = bag.add(new MeshBasicMaterial({ color: '#2B1B22' }))
    const shine = bag.add(new MeshBasicMaterial({ color: '#FFFFFF' }))
    for (const s of [-1, 1]) {
      const e = new Mesh(bag.add(P.sphere(0.052, '#fff', { scale: [0.7, 1.15, 0.8] }, 14)), ink)
      e.position.set(s * 0.165, 0, -0.045)
      const w = new Mesh(bag.add(P.sphere(0.017, '#fff', {}, 8)), shine)
      w.position.set(s * 0.196, 0.022, -0.068)
      eyes.add(e, w)
    }
    this.lids = eyes
    this.neck.add(eyes)
    for (const s of [-1, 1]) {
      const e = new Group()
      e.position.set(s * 0.19, 0.55, -0.11)
      e.add(solid(merge([P.sphere(0.1, coat, { at: [s * 0.09, 0.01, 0], scale: [1.2, 0.55, 0.4], rot: [0, 0, s * 0.2] }, 12), P.sphere(0.06, '#FFC2B8', { at: [s * 0.1, 0.01, -0.025], scale: [1.2, 0.5, 0.35], rot: [0, 0, s * 0.2] }, 10)]), bag, false))
      this.neck.add(e)
      this.ears.push(e)
    }
    this.neck.position.set(0, 0.14, -0.4)
    this.body.add(this.neck)
    for (const z of [-0.34, 0.38]) for (const s of [-1, 1]) {
      const l = solid(merge([P.capsule(0.082, 0.3, coat, { at: [0, -0.16, 0] }), P.capsule(0.062, 0.16, cream, { at: [0, -0.42, 0] }), P.cyl(0.07, 0.085, 0.12, '#4A332E', { at: [0, -0.55, -0.01] }, 12)]), bag)
      l.position.set(s * 0.19, -0.12, z)
      this.body.add(l)
      this.legs.push(l)
    }
    this.body.position.y = 0.73
    this.root.add(this.body)
  }
  hop() { this.hopT = 0 }
  update(dt: number, t: number) {
    if (this.hopT >= 0 && (this.hopT += dt / 0.6) >= 1) this.hopT = -1
    const h = this.hopT < 0 ? 0 : Math.sin(this.hopT * Math.PI)
    const w = t * 9 + this.phase
    const r = this.run
    this.legs.forEach((l, i) => (l.rotation.x = r * 0.75 * Math.sin(w + (i > 1 ? 2.1 : 0) + (i % 2) * 0.5) - h * (i > 1 ? -0.6 : 0.6)))
    this.body.position.y = 0.73 + r * 0.07 * Math.sin(w + 0.8) + h * 0.4
    this.body.rotation.x = r * 0.07 * Math.cos(w) + h * 0.15
    this.neck.rotation.set(0.06 * Math.sin(t * 1.4 + this.phase) + r * 0.13 * Math.sin(w - 0.7) - h * 0.25, (1 - r) * 0.22 * Math.sin(t * 0.6 + this.phase), 0)
    this.ears.forEach((e, i) => (e.rotation.z = (i ? 1 : -1) * (0.12 * Math.sin(t * 1.9 + this.phase) + 0.5 * Math.max(0, Math.sin(t * 1.1 + this.phase * 2 + i) - 0.93) * 10 * 0.6)))
    this.lids.scale.y = Math.sin(t * 0.9 + this.phase * 3) > 0.988 ? 0.1 : 1
  }
}
