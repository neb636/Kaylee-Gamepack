// Santa: a big soft vinyl toy built on the shared rig's pivots (engine3d/characters/animal.ts), so the shared face gives
// him his blinks, his looks and a mouth that moves with his voice. His beard and moustache wag as he talks, his hat's
// pompom swings, and a laugh shakes his tummy.
import { Group, Mesh, MeshBasicMaterial, CircleGeometry } from 'three'
import type { Rig } from '../../../../engine3d/characters/animal'
import { addEyes, eyeProps } from '../../../../engine3d/characters/eyes'
import { FaceLife } from '../../../../engine3d/characters/face'
import type { Bag } from '../../../../engine3d/dispose'
import { blobShadow, merge, P, sculpt, solid, type V3 } from '../../../../engine3d/geo'
import { C, type Parts } from './props'

const R = 0.3
const HEAD = 0.3
const FUR = '#FFFFFF'

/** A roll of white fur: a ring of soft lumps. */
function fur(rx: number, rz: number, y: number, r: number, n: number, z = 0, tilt = 0): Parts {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2
    const [x, zz] = [Math.cos(a) * rx, Math.sin(a) * rz]
    return P.sphere(r * (0.94 + 0.12 * (i % 2)), FUR, { at: [x, y - zz * Math.sin(tilt), z + zz], rot: [0, -a, 0], scale: [0.95, 0.95, 1.25] }, 10)
  })
}

export class Santa {
  readonly root = new Group()
  readonly rig: Rig
  readonly life: FaceLife
  readonly height = 1.95
  private pom = new Group()
  private beard = new Group()
  private tash = new Group()
  private waveT = -1
  private laughT = -1
  private hopT = -1
  private phase = 1.3
  /** Both arms up (a cheer), or holding the reins out in front, 0..1. */
  cheer = 0
  reins = 0
  sitting = false

  constructor(bag: Bag) {
    const body = new Group()
    const torso: Parts = [
      // Coat: a round tummy over short legs.
      sculpt(C.red, 34, (p) => { const k = p.y > 0 ? 1 - 0.36 * p.y * p.y : 1; p.set(p.x * 0.6 * k, p.y * 0.66, p.z * 0.56 * k + (p.y < 0.3 ? 0.05 * (1 - Math.abs(p.y)) * (p.z > 0 ? 1 : 0) : 0)) }, { at: [0, 0.86, 0] }),
      ...fur(0.5, 0.46, 0.45, 0.095, 18, 0.01),
      // The fur down his front, the belt and its buckle.
      ...[0, 1, 2, 3, 4].map((i) => P.sphere(0.075, FUR, { at: [0, 0.98 + i * 0.09, 0.565 - i * i * 0.0135 - i * 0.012], scale: [1.1, 0.95, 0.6] }, 10)),
      P.torus(0.592, 0.062, C.ink, { at: [0, 0.8, 0.015], rot: [Math.PI / 2, 0, 0], scale: [1, 0.96, 1.25] }),
      P.rbox(0.27, 0.22, 0.05, 0.03, C.gold, { at: [0, 0.8, 0.645] }), P.rbox(0.15, 0.11, 0.06, 0.02, C.ink, { at: [0, 0.8, 0.652] }),
    ]
    body.add(solid(merge(torso), bag))
    const leg = (s: number) => {
      const g = solid(merge([P.capsule(0.17, 0.14, C.deep, { at: [0, -0.12, 0] }), ...fur(0.17, 0.17, -0.2, 0.06, 9), P.capsule(0.155, 0.1, C.ink, { at: [0, -0.29, 0.01] }), P.sphere(0.17, C.ink, { at: [0, -0.35, 0.09], scale: [0.95, 0.62, 1.35] }, 14)]), bag)
      g.position.set(s * 0.23, 0.44, 0)
      body.add(g)
      return g
    }
    const legL = leg(-1)
    const legR = leg(1)
    const arm = (s: number) => {
      const g = new Group()
      g.add(solid(merge([
        P.capsule(0.135, 0.36, C.red, { at: [s * 0.05, -0.2, 0], rot: [0, 0, s * 0.18] }),
        ...fur(0.12, 0.12, -0.42, 0.06, 9).map((p) => p.translate(s * 0.09, 0, 0)),
        P.sphere(0.13, C.green, { at: [s * 0.1, -0.53, 0], scale: [0.95, 1.05, 0.95] }, 14), P.sphere(0.055, C.green, { at: [s * 0.03, -0.47, 0.1] }, 10),
      ]), bag))
      g.position.set(s * 0.47, 1.22, 0)
      body.add(g)
      return g
    }
    const armL = arm(-1)
    const armR = arm(1)

    // ---- The head: a round rosy face, most of it beard.
    const head = new Group()
    head.position.set(0, 1.34, 0.02)
    body.add(head)
    const skin = P.sphere(R, C.skin, { at: [0, HEAD, 0], scale: [1.04, 1, 0.98] }, 34)
    const face = skin.clone()
    head.add(solid(merge([
      skin,
      ...[-1, 1].flatMap((s) => [P.sphere(0.07, C.skin, { at: [s * 0.31, HEAD - 0.02, 0] }, 12), P.sphere(0.075, '#FF9E9E', { at: [s * 0.175, HEAD - 0.045, 0.222], scale: [1, 0.72, 0.4], rot: [0, s * 0.6, 0] }, 12)]),
      P.sphere(0.062, '#FF9A8C', { at: [0, HEAD - 0.015, 0.31], scale: [1.12, 0.95, 0.95] }, 14),
      // Hair at the back and sides.
      ...[-1, 1].flatMap((s) => [0, 1, 2].map((i) => P.sphere(0.105, FUR, { at: [s * (0.29 - i * 0.07), HEAD - 0.02 + i * 0.0, -0.09 - i * 0.075] }, 12))),
      P.sphere(0.15, FUR, { at: [0, HEAD - 0.04, -0.225], scale: [1.6, 1, 0.8] }, 14),
    ]), bag))
    // The beard: a big curly bib, on a hinge under his nose.
    const curls: Parts = [sculpt(FUR, 26, (p) => p.set(p.x * 0.27 * (1 + 0.28 * p.y), p.y * 0.27, p.z * 0.16), { at: [0, -0.17, 0.17], rot: [-0.12, 0, 0] })]
    for (const [n, y, rx, z, r] of [[7, -0.02, 0.29, 0.13, 0.085], [6, -0.14, 0.27, 0.19, 0.09], [5, -0.26, 0.2, 0.2, 0.088], [3, -0.37, 0.11, 0.18, 0.082]] as const)
      for (let i = 0; i < n; i++) {
        const u = (i / (n - 1)) * 2 - 1
        curls.push(P.sphere(r, FUR, { at: [u * rx, y - 0.015 * (i % 2), z + 0.1 * (1 - u * u)], scale: [1, 1.05, 0.9] }, 12))
      }
    curls.push(P.sphere(0.06, FUR, { at: [0.02, -0.46, 0.2] }, 10))
    this.beard.add(solid(merge(curls), bag))
    this.beard.position.set(0, HEAD - 0.12, 0.02)
    head.add(this.beard)
    this.tash.add(solid(merge([-1, 1].flatMap((s) => [
      P.sphere(0.085, FUR, { at: [s * 0.075, -0.005, 0.0], scale: [1.35, 0.8, 0.75], rot: [0, s * 0.35, -s * 0.25] }, 14), P.sphere(0.055, FUR, { at: [s * 0.185, -0.03, -0.045], scale: [1.2, 0.8, 0.8], rot: [0, s * 0.6, s * 0.35] }, 12), P.sphere(0.03, FUR, { at: [s * 0.245, 0.0, -0.08] }, 8),
    ])), bag))
    this.tash.position.set(0, HEAD - 0.085, 0.305)
    head.add(this.tash)
    // His mouth, under the moustache: dark and round, it opens with his voice.
    const mouth = new Group()
    const talk = new Group()
    const dark = bag.add(new MeshBasicMaterial({ color: '#7A2745' }))
    const pink = bag.add(new MeshBasicMaterial({ color: '#FF8FA8' }))
    const o = (r: number, mat: MeshBasicMaterial, y: number, z: number, sx: number, sy: number) => {
      const m = new Mesh(bag.add(new CircleGeometry(r, 20)), mat)
      m.position.set(0, y, z)
      m.scale.set(sx, sy, 1)
      return m
    }
    mouth.add(o(0.045, dark, 0, 0, 1.2, 0.55))
    talk.add(o(0.072, dark, -0.012, 0, 1.05, 1), o(0.042, pink, -0.045, 0.002, 1.1, 0.7))
    for (const m of [mouth, talk]) {
      m.position.set(0, HEAD - 0.178, 0.348)
      m.rotation.x = 0.1
      head.add(m)
    }
    talk.visible = false

    const eyes = new Group()
    const look = eyeProps({ style: 'round', color: '#5A86D8', width: 0.95, height: 0.9, iris: 1.05, irisX: 0.5, cheek: 0.16, hood: 0.05, lashes: false, brow: null })
    eyes.position.set(0, HEAD + 0.055, 0)
    addEyes(eyes, look, [face], { x: 0.108, y: HEAD + 0.055, size: 0.052, R, yaw: (x) => Math.asin(Math.max(-1, Math.min(1, x / R))) }, bag)
    head.add(eyes)
    face.dispose()
    // Bushy brows and the little glasses halfway down his nose.
    head.add(solid(merge([
      ...[-1, 1].flatMap((s) => [P.sphere(0.052, FUR, { at: [s * 0.1, HEAD + 0.158, 0.252], scale: [1.35, 0.62, 0.7], rot: [0, s * 0.4, s * 0.12] }, 12), P.sphere(0.036, FUR, { at: [s * 0.165, HEAD + 0.148, 0.222], scale: [1.2, 0.7, 0.8], rot: [0, s * 0.6, -s * 0.35] }, 10)]),
    ]), bag, false))

    // The hat: a floppy cone that falls to one side, and its pompom on a string of its own.
    const hat: Parts = [...fur(0.29, 0.29, 0, 0.082, 15)]
    const path: [V3, number][] = [[[0, 0.02, 0], 0.285], [[0, 0.15, -0.02], 0.25], [[0.03, 0.27, -0.05], 0.19], [[0.12, 0.36, -0.08], 0.135], [[0.23, 0.37, -0.1], 0.095], [[0.32, 0.31, -0.1], 0.065]]
    for (let i = 0; i < path.length; i++) {
      const [at, r] = path[i]
      hat.push(P.sphere(r, C.red, { at }, 20))
      if (i + 1 < path.length) for (const k of [0.33, 0.66]) {
        const [b, q] = path[i + 1]
        hat.push(P.sphere(r + (q - r) * k, C.red, { at: [at[0] + (b[0] - at[0]) * k, at[1] + (b[1] - at[1]) * k, at[2] + (b[2] - at[2]) * k] }, 18))
      }
    }
    const hatG = solid(merge(hat), bag)
    hatG.position.set(0, HEAD + 0.205, -0.025)
    hatG.rotation.x = -0.16
    this.pom.position.set(0.33, 0.3, -0.1)
    this.pom.add(solid(merge([P.capsule(0.05, 0.05, C.red, { at: [0.01, -0.04, 0] }), P.sphere(0.1, FUR, { at: [0.015, -0.14, 0] }, 14)]), bag))
    hatG.add(this.pom)
    head.add(hatG)

    this.root.add(blobShadow(0.62, bag), body)
    this.rig = {
      root: this.root, body, head, eyes, mouth, talk, open: false, armL, armR, tail: null, mane: null, height: this.height, radius: 0.55, phone: null,
      face: { R, headY: HEAD, mouth: [0, HEAD - 0.178, 0.348] }, legL, legR,
    }
    this.life = new FaceLife(this.rig, 'santa')
  }

  wave() { this.waveT = 0 }
  laugh() { this.laughT = 0 }
  hop() { this.hopT = 0 }

  update(dt: number, t: number) {
    const { body, head, armL, armR, legL, legR } = this.rig
    const step = (v: number, dur: number) => (v < 0 ? v : v + dt / dur >= 1 ? -1 : v + dt / dur)
    this.waveT = step(this.waveT, 1.8)
    this.laughT = step(this.laughT, 1.7)
    this.hopT = step(this.hopT, 0.6)
    const bell = (v: number) => (v < 0 ? 0 : Math.sin(v * Math.PI))
    const wave = Math.min(1, bell(this.waveT) * 1.8)
    const laugh = bell(this.laughT)
    const talk = this.life.speaking
    const ho = laugh * Math.sin(t * 24)
    const up = bell(this.hopT)
    body.position.y = up * 0.35 + laugh * 0.025 * Math.abs(Math.sin(t * 12)) + (this.sitting ? -0.32 : 0)
    body.scale.set(1 + 0.012 * Math.sin(t * 2.1) + ho * 0.018, 1 + 0.016 * Math.sin(t * 2.1 + 1) - ho * 0.016, 1 + 0.02 * Math.sin(t * 2.1) + ho * 0.03)
    body.rotation.z = Math.sin(t * 1.3) * 0.02
    head.rotation.set(-0.12 * laugh + 0.05 * Math.sin(t * 1.7), 0.08 * Math.sin(t * 0.9), 0.04 * Math.sin(t * 1.1) + 0.1 * wave)
    const c = this.cheer
    armL.rotation.set(-1.25 * this.reins - 0.35 * laugh, 0, -(0.22 + c * (2.35 + 0.12 * Math.sin(t * 9 + this.phase))))
    armR.rotation.set(-1.25 * this.reins - 0.35 * laugh, 0, 0.22 + Math.max(c * (2.35 + 0.12 * Math.sin(t * 9)), wave * (2.3 + 0.35 * Math.sin(t * 11))))
    const sit = this.sitting ? -1.35 : 0
    if (legL && legR) legL.rotation.x = legR.rotation.x = sit
    // The beard and the moustache wag with his voice; the pompom swings after everything.
    this.beard.rotation.x = 0.2 * talk + 0.05 * ho + 0.012 * Math.sin(t * 2)
    this.tash.rotation.z = 0.05 * talk * Math.sin(t * 19)
    this.tash.position.y = HEAD - 0.085 + 0.022 * talk
    this.pom.rotation.set(0.12 * Math.sin(t * 2.7), 0, 0.22 * Math.sin(t * 2.2) + 0.35 * ho + 0.4 * up)
    if (laugh > 0.05) this.life.gesture('delighted', laugh)
    this.life.update(dt)
  }
}
