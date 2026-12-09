// Hou Hou in 3D: a lively, fluffy golden monkey boy carrying Ye Ye's festival lantern along the Great Wall.
// Built on the chibi rig (engine3d/characters/animal.ts) with a FilmActor (`actor`: engine3d/characters/actor.ts) so
// every film can place, walk, hop, wave and pull faces with him while his mouth moves with his voice ('houhou').
//
// Rebuilt from scratch with true 3D monkey anatomy:
// - Sculpted pear-shaped chibi monkey head with a 3D golden brow ridge (widow's-peak V dip), recessed heart-shaped
//   warm peachy-cream eye mask, rosy puffy cheeks and a seamless protruding rounded monkey snout (no pasted flat decals
//   or black-outlined muzzle balls).
// - Voluminous windswept golden crown hair crest (sunny gold tips, bouncing on a spring), fluffy cheek ruffs below the
//   ears, and big forward-cupped monkey ears on spring pivots.
// - Big glossy multi-layered eyes (white sclera, warm amber-brown iris, deep pupil, twin catchlights, dark upper lash
//   arc, and joyful curved happy-arc eyes when cheering).
// - Sculpted golden torso with a vertex-blended butter-cream belly and fluffy chest tufts, curved monkey arms with
//   fingered hands (left hand gripping the bamboo staff), springy two-bone monkey legs with 4-toed monkey feet, and a
//   long S-curled golden tail with a fluffy cream-gold tip.
// - An ornate Chinese festival red-silk lantern with 8 ribs, tiered gold collars and a lucky-knot silk tassel hanging
//   from an arched bamboo staff.
import { AdditiveBlending, BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, Euler, Group, Matrix4, Mesh, MeshBasicMaterial, QuadraticBezierCurve3, Quaternion, ShaderMaterial, SphereGeometry, TubeGeometry, Vector3, type Object3D } from 'three'
import { bell, clamp, damp, smooth, smoothstep, span } from '../../../../../sdk'
import { knobs } from '../../../../kit/knobs'
import { FilmActor } from '../../../../engine3d/characters/actor'
import type { Rig } from '../../../../engine3d/characters/animal'
import type { Bag } from '../../../../engine3d/dispose'
import { bake, merge, P, sculpt, solid, solidMix, type PartOpts, type V3 } from '../../../../engine3d/geo'
import { makeHull, outlineMaterial } from '../../../../engine3d/outline'
import { toon } from '../../../../engine3d/toon'
import { CHINA_COLORS as C, CHINA_LOOKS } from '../../characters/looks'

/** What he's doing this frame. */
export interface RunPose {
  /** 'run' along the wall, 'stand' (films, the summit), 'kite' hanging from the dragon kite's string. */
  mode: 'run' | 'stand' | 'kite'
  /** Forward speed (m/s): how fast his legs go. */
  speed: number
  /** In the air (a jump or off a cart roof), and how fast he's rising (m/s, negative falling). */
  air: boolean
  vy: number
  /** How far through a roll he is (0 not rolling .. 1 done). */
  roll: number
  /** How far through a second jump's flip he is (0 none .. 1 done). Optional: films and the lab leave it out. */
  flip?: number
  /** A lane hop: which way (-1 left, 1 right, 0 none) and how far through (0..1). */
  hop: number
  hopK: number
  /** A bump: what kind and how far through it (0..1). */
  hit: 'none' | 'stumble' | 'bonk'
  hitK: number
  /** How big the lantern's flame is (0 an ember .. 1 full). */
  flame: number
  /** Looking back over his shoulder (0 no .. 1 right round), when Feng Feng is close behind. */
  lookBack: number
}

/** A pose that just stands there (films, the lab). */
export const STANDING: RunPose = { mode: 'stand', speed: 0, air: false, vy: 0, roll: 0, hop: 0, hopK: 0, hit: 'none', hitK: 0, flame: 1, lookBack: 0 }

const FILE = 'src/world/places/china/activities/wall/houhou.ts'
/** How his run looks (the feel lab, ?feel=1 on a run link): read every frame. */
export const STRIDE = knobs('wallHouHou', "Hou Hou's run", FILE, {
  cadence: { value: 3.0, min: 1.5, max: 6, step: 0.05, label: 'Strides', unit: '/s', note: 'how fast his legs go at 8 m/s (a stride is two steps)', main: true },
  cadenceUp: { value: 0.16, min: 0, max: 0.5, step: 0.01, label: 'Faster when fast', unit: '/s per m/s', note: 'extra strides a second for each m/s over 8' },
  stride: { value: 0.15, min: 0.04, max: 0.25, step: 0.005, label: 'Stride', unit: 'm', note: 'how far each foot reaches forward and back', main: true },
  bounce: { value: 0.07, min: 0, max: 0.15, step: 0.005, label: 'Bounce', unit: 'm', note: 'how high his body bobs each step', main: true },
  lean: { value: 0.4, min: 0, max: 0.8, step: 0.01, label: 'Lean', unit: 'rad', note: 'how far he leans into the run', main: true },
  arms: { value: 1.05, min: 0, max: 1.8, step: 0.05, label: 'Arm pump', unit: 'rad', note: 'how far his free arm swings' },
}, { sections: ['leg1', 'leg2', 'kite', 'leg3'] })

const LOOK = CHINA_LOOKS.houhou
const H = LOOK.height
/** To the top of his head (not counting the crest): matches Runner's hitbox. */
export const MONKEY_HEIGHT = 0.95
/** His body sits on athletic two-bone monkey legs. */
const RISE = 0.042
/** His hips (body-local, the -x one; the other mirrored). */
const HIP: V3 = [0.094 * H, 0.175 * H, 0.004 * H]
/** Where the hand holding the kite string is (root-local, the rig facing +z), hanging from the dragon kite in 'kite'. */
export const KITE_GRIP: V3 = [0.13, 0.65, -0.04]
/** The middle of the ball he rolls up into (root-local): the somersault turns about it. */
const BALL: V3 = [0, 0.34, 0.29]
/** ...and its radius (he shrinks a little into it, so the whole somersault stays under a banner at 0.68 m). */
const BALL_R = 0.39
const BALL_SHRINK = 0.2

// Rich warm golden-monkey palette (inspired by classic Pixar/Pop-Mart chibi golden monkeys).
const GOLD_FUR = '#F5A623'
const GOLD_BRIGHT = '#FFD464'
const GOLD_DEEP = '#D87E18'
const CREAM_FLUFF = '#FFF1CC'
const SKIN = '#FFE2C7'
const SKIN_SHADE = '#F3BA97'
const SKIN_PAW = '#FAD0AF'
const EAR_INNER = '#F6AA8E'
const EAR_DEEP = '#E2876B'
const BLUSH_PINK = '#FF9498'
const EYE_OUTER = '#2D1409'
const IRIS_DARK = '#632B0E'
const IRIS_AMBER = '#D47824'
const PUPIL_INK = '#1B0D08'
const BROW_CHESTNUT = '#5B2810'
const NOSE_ROSE = '#C76554'
const NOSTRIL_INK = '#4E2016'
const MOUTH_CAVITY = '#681E2B'
const TONGUE_PINK = '#FF8B9B'
const TEETH_WHITE = '#FFFDF7'

const tv = new Vector3()
const tv2 = new Vector3()
const tv3 = new Vector3()
const tv4 = new Vector3()
const tv5 = new Vector3()
const tq = new Quaternion()
const tm = new Matrix4()
const UP = new Vector3(0, 1, 0)
const DOWN = new Vector3(0, -1, 0)
/** Where knees bend toward: forward and slightly out for a lively monkey stance. */
const KNEE = new Vector3(0, 0.7, 1).normalize()

// ---------------------------------------------------------------- shared shapes (Hou Hou & Ye Ye)

/** Euler angles (XYZ) that turn +y to point along (x, y, z). */
function along(x: number, y: number, z: number): V3 {
  const e = new Euler().setFromQuaternion(new Quaternion().setFromUnitVectors(UP, new Vector3(x, y, z).normalize()))
  return [e.x, e.y, e.z]
}

/** A soft teardrop of fur: round at its root (-y), narrowing to a rounded tip (+y), a little flat front to back. */
export function furTuft(color: string, o: PartOpts, point = 0.66, flat = 0.55): BufferGeometry {
  const g = new SphereGeometry(1, 22, 16)
  const pos = g.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const t = (pos.getY(i) + 1) / 2
    pos.setXYZ(i, pos.getX(i) * (1 - point * t ** 1.4), pos.getY(i), pos.getZ(i) * flat * (1 - 0.3 * t))
  }
  g.computeVertexNormals()
  return bake(g, color, o, true)
}

/** A fur tuft growing out of `from` (meters) along a direction, `len` long and `w` wide. */
export function tuftAt(color: string, from: V3, dir: V3, len: number, w: number, point = 0.66, flat = 0.55) {
  const d = new Vector3(...dir).normalize()
  const at: V3 = [from[0] + d.x * len * 0.4, from[1] + d.y * len * 0.4, from[2] + d.z * len * 0.4]
  return furTuft(color, { at, rot: along(d.x, d.y, d.z), scale: [w, len / 2, w] }, point, flat)
}

/** A curved, windswept fur plume painted smoothly from `rootCol` to `tipCol` (for crown hair locks and cheek ruffs). */
function furPlume(
  rootCol: string,
  tipCol: string,
  o: PartOpts,
  opts: { bendX?: number; bendZ?: number; point?: number; flat?: number; seg?: number } = {},
): BufferGeometry {
  const bendX = opts.bendX ?? 0
  const bendZ = opts.bendZ ?? 0
  const point = opts.point ?? 0.78
  const flat = opts.flat ?? 0.58
  const g = sculpt(rootCol, opts.seg ?? 28, (p) => {
    const t = (p.y + 1) / 2
    const taper = 1 - point * t ** 1.35
    p.x = p.x * taper + bendX * t * t
    p.z = p.z * flat * (1 - 0.35 * t) + bendZ * t * t
  })
  const pos = g.attributes.position
  const col = g.attributes.color
  const c0 = new Color(rootCol)
  const c1 = new Color(tipCol)
  const c = new Color()
  for (let i = 0; i < pos.count; i++) {
    const t = clamp((pos.getY(i) + 1) / 2, 0, 1)
    c.copy(c0).lerp(c1, smoothstep(0.15, 0.92, t))
    col.setXYZ(i, c.r, c.g, c.b)
  }
  return g.applyMatrix4(new Matrix4().compose(new Vector3(...(o.at ?? [0, 0, 0])), new Quaternion().setFromEuler(new Euler(...(o.rot ?? [0, 0, 0]), o.order ?? 'XYZ')), new Vector3(...(o.scale ?? [1, 1, 1]))))
}

// ---- Ye Ye's legacy head builder (kept exported so yeye.ts works untouched) ----

const FACE_RING = 'M200 114 C188 96 160 92 138 102 C108 116 94 148 98 180 C102 220 146 250 200 250 C254 250 298 220 302 180 C306 148 292 116 262 102 C240 92 212 96 200 114Z'
const MASK = 'M200 134 C188 118 164 114 146 122 C122 134 112 156 114 180 C118 212 152 234 200 234 C248 234 282 212 286 180 C288 156 278 134 254 122 C236 114 212 118 200 134Z'

export const MONKEY_HEAD: V3 = [1.1, 0.95, 1.0]
const S = MONKEY_HEAD
const FACE_K = 0.9
const BROW_UP = 8

const fromPuppet = (x: number, y: number, xs = 1): [number, number] => [((x - 200) / 128) * xs * S[0] * FACE_K, (-(y - 150) / 100) * S[1] * FACE_K]

function pathPoints(d: string, map: (x: number, y: number) => [number, number]) {
  const n = d.match(/-?\d+(\.\d+)?/g)!.map(Number)
  const out: [number, number][] = []
  let x0 = n[0]
  let y0 = n[1]
  for (let i = 2; i + 5 < n.length; i += 6) {
    const [x1, y1, x2, y2, x3, y3] = n.slice(i, i + 6)
    for (let k = 1; k <= 16; k++) {
      const t = k / 16
      const u = 1 - t
      out.push(map(u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3, u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3))
    }
    x0 = x3
    y0 = y3
  }
  return out
}

function reach(pts: [number, number][], cx: number, cy: number) {
  const N = 360
  const table = new Float32Array(N)
  for (let k = 0; k < N; k++) {
    const a = (k / N) * Math.PI * 2
    const dx = Math.cos(a)
    const dy = Math.sin(a)
    let best = 0
    for (let i = 0; i < pts.length; i++) {
      const [ax, ay] = pts[i]
      const [bx, by] = pts[(i + 1) % pts.length]
      const ex = bx - ax
      const ey = by - ay
      const den = dx * ey - dy * ex
      if (Math.abs(den) < 1e-9) continue
      const t = ((ax - cx) * ey - (ay - cy) * ex) / den
      const s = ((ax - cx) * dy - (ay - cy) * dx) / den
      if (t > 0 && s >= 0 && s <= 1) best = Math.max(best, t)
    }
    table[k] = best
  }
  return (a: number) => {
    const f = ((((a / (Math.PI * 2)) % 1) + 1) % 1) * N
    const i = Math.floor(f)
    return table[i % N] + (table[(i + 1) % N] - table[i % N]) * (f - i)
  }
}
const oval = (rx: number, ry: number) => (a: number) => 1 / Math.hypot(Math.cos(a) / rx, Math.sin(a) / ry)

function facePatch(R: number, hc: number, color: string, cx: number, cy: number, radius: (a: number) => number, off: number) {
  const rings = 14
  const around = 72
  const pos: number[] = []
  const nor: number[] = []
  const index: number[] = []
  const n = new Vector3()
  const put = (x: number, y: number) => {
    const q = Math.min(0.985, (x / S[0]) ** 2 + (y / S[1]) ** 2)
    const z = Math.sqrt(1 - q) * S[2]
    n.set(x / S[0] ** 2, y / S[1] ** 2, z / S[2] ** 2).normalize()
    pos.push((x + n.x * off) * R, hc + (y + n.y * off) * R, (z + n.z * off) * R)
    nor.push(n.x, n.y, n.z)
  }
  put(cx, cy)
  for (let j = 1; j <= rings; j++) {
    for (let i = 0; i < around; i++) {
      const a = (i / around) * Math.PI * 2
      const r = (radius(a) * j) / rings
      put(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
    }
  }
  const at = (j: number, i: number) => 1 + (j - 1) * around + (i % around)
  for (let i = 0; i < around; i++) {
    index.push(0, at(1, i), at(1, i + 1))
    for (let j = 1; j < rings; j++) index.push(at(j, i), at(j + 1, i), at(j + 1, i + 1), at(j, i), at(j + 1, i + 1), at(j, i + 1))
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3))
  g.setIndex(index)
  return bake(g, color, {}, true)
}

export interface MonkeyPaint {
  fur: string
  cream: string
  sky: string
  skyShade: string
  brown: string
  blush: string
}

export interface MonkeyHead {
  ears: [Group, Group]
  tuft: Group
  brows: Group | null
  center: number
  R: number
  onFace(px: number, py: number, lift?: number): V3
  chin: V3
}

export interface MonkeyHeadOpts {
  brows?: boolean
  ruff?: number
  ruffSmall?: boolean
  noBlush?: boolean
  noShade?: boolean
}

/** Ye Ye's head builder (kept intact for yeye.ts). */
export function monkeyHead(rig: Rig, bag: Bag, c: MonkeyPaint, opts: MonkeyHeadOpts = {}): MonkeyHead {
  const { R, headY } = rig.face
  const hc = headY + 0.1 * R
  const at = (x: number, y: number, z: number): V3 => [x * R, hc + y * R, z * R]
  rig.head.remove(rig.head.children[0])
  const lined: BufferGeometry[] = [P.sphere(R, c.fur, { at: at(0, 0, 0), scale: S }, 48)]
  const plain: BufferGeometry[] = []

  const ring = pathPoints(FACE_RING, (x, y) => fromPuppet(x, y, 1.08))
  const mask = pathPoints(MASK, (x, y) => fromPuppet(x, y, 1.08))
  plain.push(facePatch(R, hc, c.cream, 0, -0.2, reach(ring, 0, -0.2), 0.006))
  plain.push(facePatch(R, hc, c.sky, 0, -0.24, reach(mask, 0, -0.24), 0.012))
  if (!opts.noShade) plain.push(facePatch(R, hc, c.skyShade, 0, -0.6, oval(0.5, 0.13), 0.016))
  if (!opts.noBlush)
    for (const s of [-1, 1]) {
      const [bx, by] = fromPuppet(200 + s * 74, 208)
      plain.push(facePatch(R, hc, c.blush, bx, by, oval(0.17, 0.105), 0.022))
    }
  const [, my] = fromPuppet(200, 208)
  const headZ = (y: number) => Math.sqrt(1 - (y / S[1]) ** 2) * S[2]
  const mr: V3 = [0.37, 0.27, 0.19]
  const mz = headZ(my) + 0.1 - mr[2]
  lined.push(P.sphere(mr[0] * R, c.cream, { at: at(0, my, mz), scale: [1, mr[1] / mr[0], mr[2] / mr[0]] }, 32))
  const muzzleZ = (y: number) => mz + mr[2] * Math.sqrt(Math.max(0, 1 - ((y - my) / mr[1]) ** 2))
  const [, ny] = fromPuppet(200, 192)
  const nz = muzzleZ(ny) + 0.012
  lined.push(P.sphere(0.135 * R, c.sky, { at: at(0, ny, nz), scale: [1, 0.72, 0.55] }, 24))
  for (const s of [-1, 1]) plain.push(P.sphere(0.026 * R, c.brown, { at: at(s * 0.048, ny - 0.012, nz + 0.068), scale: [1, 0.8, 0.45] }, 10))
  const [, sy] = fromPuppet(200, 216)
  for (const m of [rig.mouth, rig.talk]) m.position.set(0, hc + sy * R, (muzzleZ(sy) + 0.008) * R)
  rig.face.mouth = [0, hc + sy * R, (muzzleZ(sy) + 0.008) * R]
  const [, ey] = fromPuppet(242, 168)
  const eyeX = rig.face.R * 0.36
  const was = rig.eyes.position.y
  rig.eyes.position.y = hc + ey * R
  const surf = Math.sqrt(1 - (eyeX / R / S[0]) ** 2 - (ey / S[1]) ** 2) * S[2]
  const old = Math.sqrt(1 - (eyeX / R) ** 2 - ((was - rig.face.headY) / R) ** 2) + 0.04
  rig.eyes.position.z = (surf + 0.005 - old) * R

  const ruff = opts.ruff ?? 1
  const cheek: [number, number, number][] = opts.ruffSmall
    ? [[46, 0.22, 0.17], [27, 0.29, 0.19], [-36, 0.17, 0.13], [-52, 0.19, 0.14], [-67, 0.16, 0.12]]
    : [[28, 0.24, 0.17], [6, 0.33, 0.2], [-18, 0.37, 0.21], [-42, 0.34, 0.2], [-64, 0.25, 0.17]]
  for (const s of [-1, 1]) {
    for (const [deg, len, w] of cheek) {
      const a = (deg * Math.PI) / 180
      const x = s * Math.cos(a) * S[0] * 0.86
      const y = Math.sin(a) * S[1] * 0.86
      lined.push(tuftAt(c.fur, at(x, y, 0.08), [s * Math.cos(a - 0.12), Math.sin(a - 0.12), 0.15], len * R * ruff, w * R * ruff, 0.7, 0.6))
    }
  }

  const ears = [-1, 1].map((s) => {
    const g = new Group()
    g.position.set(...at(s * 0.95, -0.12, -0.04))
    const turn: V3 = [0, s * 0.72, 0]
    const ear = solidMix(
      [P.sphere(0.35 * R, c.fur, { at: [s * 0.2 * R, 0, 0], rot: turn, scale: [1, 1.1, 0.4] }, 28)],
      [P.sphere(0.21 * R, c.cream, { at: [s * 0.24 * R, -0.01 * R, 0.1 * R], rot: turn, scale: [1, 1.15, 0.3] }, 20)],
      bag,
      2.5,
    )
    g.add(ear)
    rig.head.add(g)
    return g
  }) as [Group, Group]

  const tuft = new Group()
  tuft.position.set(...at(0.02, 0.84, 0.18))
  const flick = (x: number, len: number, lean: number) => furTuft(c.fur, { at: [x * R + Math.sin(lean) * len * 0.42, Math.cos(lean) * len * 0.42, -0.06 * R], rot: [-0.35, 0, -lean], scale: [0.15 * R, len / 2, 0.15 * R] }, 0.78, 0.6)
  tuft.add(solid(merge([flick(-0.13, 0.3 * R, -0.5), flick(0.02, 0.42 * R, 0.05), flick(0.16, 0.28 * R, 0.55)]), bag, 2.5))
  rig.head.add(tuft)

  let brows: Group | null = null
  if (opts.brows !== false) {
    brows = new Group()
    for (const s of [-1, 1]) {
      const pts = [fromPuppet(200 + s * 60, 143 - BROW_UP), fromPuppet(200 + s * 43, 131 - BROW_UP), fromPuppet(200 + s * 26, 141 - BROW_UP)].map(([x, y]) => {
        const z = Math.sqrt(Math.max(0, 1 - (x / S[0]) ** 2 - (y / S[1]) ** 2)) * S[2] + 0.03
        return new Vector3(x * R, hc + y * R, z * R)
      })
      const tube = new TubeGeometry(new QuadraticBezierCurve3(pts[0], pts[1], pts[2]), 12, 0.035 * R, 8, false)
      brows.add(solidMix([], [bake(tube, c.brown, {}, true), ...[pts[0], pts[2]].map((p) => P.sphere(0.035 * R, c.brown, { at: [p.x, p.y, p.z] }, 8))], bag, 0))
    }
    rig.head.add(brows)
  }

  rig.head.add(solidMix(lined, plain, bag, 2.5))
  const g = rig.head.children[rig.head.children.length - 1]
  rig.head.children.splice(rig.head.children.length - 1, 1)
  rig.head.children.unshift(g)
  const onFace = (px: number, py: number, lift = 0): V3 => {
    const [x, y] = fromPuppet(px, py)
    const z = Math.sqrt(Math.max(0, 1 - (x / S[0]) ** 2 - (y / S[1]) ** 2)) * S[2]
    return [x * R, hc + y * R, z * R + lift]
  }
  const chin = at(0, my - mr[1] * 0.75, mz + mr[2] * 0.6)
  return { ears, tuft, brows, center: hc, R, onFace, chin }
}

// ---------------------------------------------------------------- Hou Hou's bespoke 3D sculpt

interface HouHeadRig {
  ears: [Group, Group]
  crest: Group
  brows: [Group, Group]
  browBaseY: number
  happyEyes: Group
  center: number
  R: number
}

/**
 * Evaluates the sculpted 3D surface of Hou Hou's skull at normalized sphere direction `(ux, uy, uz)`:
 * - Pear-shaped chibi monkey cranium with full, cuddly lower cheeks
 * - Raised 3D golden brow ridge with a widow's-peak V dip between the brows
 * - Gently recessed heart-shaped eye sockets
 * - Seamless protruding rounded monkey snout/muzzle (no separate outlined ball!)
 */
function skullSurface(ux: number, uy: number, uz: number, out: Vector3) {
  const front = smoothstep(-0.08, 0.35, uz)
  // Full lower cheeks tapering gently toward the crown.
  const cheekSwell = Math.exp(-(((uy + 0.24) / 0.36) ** 2))
  const crownTaper = 1 - 0.06 * Math.max(0, uy)
  let x = ux * (1.09 * crownTaper + 0.14 * cheekSwell * (0.4 + 0.6 * front))
  let y = uy * 0.97
  let z = uz * 1.02

  if (uz > -0.15) {
    // Heart-shaped upper eye mask (two tilted lobes -> natural widow's-peak V dip at x = 0).
    const ax = Math.abs(ux)
    const lx = (ax - 0.33) / 0.39
    const ly = (uy - 0.08 + 0.12 * ax) / 0.35
    const lobeD = Math.hypot(lx, ly)
    const browRidge = Math.exp(-(((lobeD - 1.04) / 0.18) ** 2)) * smoothstep(-0.05, 0.32, uy) * front
    const socket = smoothstep(0.95, 0.55, lobeD) * smoothstep(-0.15, 0.15, uy) * front

    // Seamless rounded monkey muzzle swelling forward below the eyes.
    const mx = ux / 0.44
    const my = (uy + 0.35) / 0.31
    const m2 = mx * mx + my * my
    const muzzle = Math.exp(-m2 * 1.15) * front
    // Upturned little nose tip swell at the top of the muzzle.
    const noseTip = Math.exp(-((ux / 0.18) ** 2) - (((uy + 0.18) / 0.13) ** 2)) * front

    z += 0.052 * browRidge - 0.032 * socket + 0.235 * muzzle + 0.045 * noseTip
    y += 0.025 * noseTip - 0.015 * muzzle
    x *= 1 + 0.03 * muzzle
  }
  return out.set(x, y, z)
}

/** Builds Hou Hou's sculpted head, windswept golden fur crest, cheek ruffs, cupped ears, glossy amber eyes and smile. */
function buildHouHouHead(rig: Rig, bag: Bag): HouHeadRig {
  const R = rig.face.R * 1.03
  const hc = rig.face.headY + 0.11 * R
  const at = (x: number, y: number, z: number): V3 => [x * R, hc + y * R, z * R]

  // Remove ONLY animal.ts's default head mesh (children[0]), keeping rig.eyes, rig.mouth and rig.talk parented to rig.head!
  rig.head.remove(rig.head.children[0])
  while (rig.eyes.children.length) rig.eyes.remove(rig.eyes.children[0])
  while (rig.mouth.children.length) rig.mouth.remove(rig.mouth.children[0])
  while (rig.talk.children.length) rig.talk.remove(rig.talk.children[0])

  // ---- 1. Sculpted & vertex-painted skull (96 segments: ultra-smooth heart-mask border even in extreme close-ups!) ----
  const skull = P.sphere(1, GOLD_FUR, {}, 96)
  const pos = skull.attributes.position
  const col = skull.attributes.color
  const cFur = new Color(GOLD_FUR)
  const cBright = new Color(GOLD_BRIGHT)
  const cDeep = new Color(GOLD_DEEP)
  const cFluff = new Color(CREAM_FLUFF)
  const cSkin = new Color(SKIN)
  const cSkinShade = new Color(SKIN_SHADE)
  const cBlush = new Color(BLUSH_PINK)
  const cTmp = new Color()
  const p = new Vector3()
  const surf = new Vector3()

  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i).normalize()
    const ux = p.x
    const uy = p.y
    const uz = p.z

    // Base fur shading: sunny golden crown, rich honey mid, warm cream-gold lower cheek edge, deeper amber nape.
    cTmp.copy(cFur)
    cTmp.lerp(cBright, smoothstep(0.3, 0.95, uy) * 0.45)
    cTmp.lerp(cDeep, smoothstep(0.1, -0.75, uz) * 0.3 + smoothstep(-0.38, -0.95, uy) * 0.22)
    const jawFluff = smoothstep(-0.12, -0.58, uy) * smoothstep(0.38, 0.9, Math.abs(ux)) * smoothstep(-0.1, 0.55, uz)
    cTmp.lerp(cFluff, jawFluff * 0.55)

    // Wide, adorable heart-shaped upper face + rounded muzzle skin mask on the front of the head.
    if (uz > 0.05) {
      const ax = Math.abs(ux)
      // Wide heart lobes framing big chibi eyes, with a crisp widow's-peak V dip at ux = 0!
      const dLobe = Math.hypot((ax - 0.345) / 0.415, (uy - 0.055 + 0.14 * ax) / 0.375)
      // Lower muzzle oval.
      const dMuz = Math.hypot(ux / 0.48, (uy + 0.36) / 0.315)
      const k1 = clamp(1.12 - dLobe, 0, 1)
      const k2 = clamp(1.12 - dMuz, 0, 1)
      const d = 1.12 - Math.hypot(k1, k2)
      const frontGate = smoothstep(0.12, 0.42, uz)

      // Soft cream-white fur halo right around the heart face (like Ref 1 & Ref 2!).
      const halo = smoothstep(1.13, 0.97, d) * frontGate
      const skinMask = smoothstep(0.99, 0.90, d) * frontGate

      cTmp.lerp(cFluff, halo * 0.85)

      if (skinMask > 0.001) {
        const faceCol = cSkin.clone()
        const browShadow = smoothstep(0.78, 0.99, dLobe) * smoothstep(0.08, 0.4, uy)
        const chinShadow = smoothstep(-0.46, -0.66, uy)
        faceCol.lerp(cSkinShade, clamp(browShadow * 0.38 + chinShadow * 0.35, 0, 0.55))
        // Rosy pink blush on the puffy outer cheeks!
        const blush = Math.exp(-(((ax - 0.53) / 0.15) ** 2) - (((uy + 0.25) / 0.105) ** 2))
        faceCol.lerp(cBlush, blush * 0.76)
        cTmp.lerp(faceCol, skinMask)
      }
    }

    skullSurface(ux, uy, uz, surf)
    pos.setXYZ(i, surf.x * R, hc + surf.y * R, surf.z * R)
    col.setXYZ(i, cTmp.r, cTmp.g, cTmp.b)
  }
  skull.computeVertexNormals()
  // Weld seam normals so toon bands wrap with zero seam line.
  {
    const nrm = skull.attributes.normal
    const sum = new Map<string, Vector3>()
    const key = (i: number) => `${Math.round(pos.getX(i) * 1e4)},${Math.round(pos.getY(i) * 1e4)},${Math.round(pos.getZ(i) * 1e4)}`
    for (let i = 0; i < pos.count; i++) {
      const k = key(i)
      const n = sum.get(k)
      if (n) n.add(p.fromBufferAttribute(nrm, i))
      else sum.set(k, new Vector3().fromBufferAttribute(nrm, i))
    }
    for (let i = 0; i < pos.count; i++) {
      const n = p.copy(sum.get(key(i))!).normalize()
      nrm.setXYZ(i, n.x, n.y, n.z)
    }
  }

  const headLined: BufferGeometry[] = [skull]
  const headPlain: BufferGeometry[] = []

  // ---- 2. Soft, rounded cheek fluff tufts just below the ears (no upper-temple dinosaur sawteeth!) ----
  for (const s of [-1, 1]) {
    const ruffs: [V3, V3, V3, number][] = [
      // Two soft, plush cheek-ruff puffs flaring gently outward below each ear (like Ref 1 & Ref 4)!
      [[s * 0.96, -0.31, 0.06], [0.08, s * 0.22, -s * 1.44], [0.24, 0.28, 0.26], -s * 0.14],
      [[s * 0.86, -0.46, 0.08], [0.12, s * 0.24, -s * 1.74], [0.22, 0.25, 0.24], -s * 0.14],
    ]
    for (const [pAt, rot, sc, bx] of ruffs) {
      headLined.push(
        furPlume(
          GOLD_FUR,
          '#FFC247',
          { at: at(pAt[0], pAt[1], pAt[2]), rot, scale: [sc[0] * R, sc[1] * R, sc[2] * R] },
          { bendX: bx, point: 0.48, flat: 0.82, seg: 26 },
        ),
      )
    }
  }

  // ---- 3. Cute upturned snub monkey nose (plain: NO harsh black outline circle around the nose!) ----
  const nosePos = skullSurface(0, -0.175, Math.sqrt(1 - 0.175 ** 2), new Vector3())
  const ny = nosePos.y
  const nz = nosePos.z
  headPlain.push(
    sculpt(
      NOSE_ROSE,
      24,
      (q) => {
        // Heart/button monkey nose: wider at the top nostrils, soft rounded point below.
        q.x *= 1.15 + 0.28 * q.y
        q.z *= 0.65
      },
      { at: at(0, ny, nz + 0.015), rot: [-0.25, 0, 0], scale: [0.105 * R, 0.072 * R, 0.068 * R] },
    ),
  )
  // Soft bridge shine + two bean-shaped dark nostrils.
  headPlain.push(P.sphere(0.026 * R, '#F9BEB0', { at: at(-0.024, ny + 0.024, nz + 0.056), scale: [1.5, 0.65, 0.35] }, 10))
  for (const s of [-1, 1]) {
    headPlain.push(
      P.sphere(0.026 * R, NOSTRIL_INK, { at: at(s * 0.046, ny - 0.008, nz + 0.055), rot: [0.2, s * 0.25, -s * 0.42], scale: [1.15, 0.72, 0.45] }, 12),
    )
  }

  rig.head.add(solidMix(headLined, headPlain, bag, 2.5))

  // ---- 4. Soft, flowing windswept golden crown crest (rounded plush locks sweeping into a single cohesive wave!) ----
  const crest = new Group()
  crest.position.set(...at(0, 0.83, 0.01))
  const plumes: BufferGeometry[] = [
    // Hero windswept golden wave: plush rounded base, soft curved tip sweeping gracefully toward +x!
    furPlume(GOLD_FUR, GOLD_BRIGHT, { at: [0.0, 0.17 * R, 0.02 * R], rot: [-0.16, -0.06, -0.26], scale: [0.36 * R, 0.48 * R, 0.38 * R] }, { bendX: 0.42, bendZ: -0.22, point: 0.68, flat: 0.86, seg: 32 }),
    // Soft companion wave tucked smoothly under the right curve (+x).
    furPlume(GOLD_FUR, GOLD_BRIGHT, { at: [0.22 * R, 0.08 * R, -0.02 * R], rot: [-0.16, -0.1, -0.54], scale: [0.27 * R, 0.35 * R, 0.30 * R] }, { bendX: 0.34, bendZ: -0.16, point: 0.66, flat: 0.84, seg: 26 }),
    // Soft rounded counter-tuft on the left (-x) nestled into the root of the hero wave.
    furPlume(GOLD_FUR, '#FFC64C', { at: [-0.19 * R, 0.07 * R, -0.01 * R], rot: [-0.14, 0.08, 0.22], scale: [0.26 * R, 0.32 * R, 0.30 * R] }, { bendX: 0.20, bendZ: -0.16, point: 0.66, flat: 0.84, seg: 24 }),
  ]
  crest.add(solid(merge(plumes), bag, 2.5))
  rig.head.add(crest)

  // ---- 5. Big forward-cupped monkey ears (on spring pivots!) ----
  const ears = [-1, 1].map((s) => {
    const g = new Group()
    g.position.set(...at(s * 0.98, -0.04, -0.03))
    const turn: V3 = [0.04, s * 0.46, -s * 0.12]
    const outer = sculpt(
      GOLD_FUR,
      34,
      (q) => {
        const r2 = Math.min(1, q.x * q.x + q.y * q.y)
        q.x *= 0.96 + 0.1 * q.y
        q.z = q.z * 0.34 + (q.z > 0 ? -0.14 * (1 - r2) + 0.12 * r2 : 0.06 * r2)
      },
      { at: [s * 0.23 * R, 0.02 * R, 0], rot: turn, scale: [0.40 * R, 0.43 * R, 0.39 * R] },
    )
    const inner = sculpt(
      EAR_INNER,
      26,
      (q) => {
        const r2 = Math.min(1, q.x * q.x + q.y * q.y)
        q.x *= 0.94 + 0.08 * q.y
        q.z = q.z * 0.16 - 0.08 * (1 - r2)
      },
      { at: [s * 0.245 * R, 0.015 * R, 0.078 * R], rot: turn, scale: [0.27 * R, 0.30 * R, 0.26 * R] },
    )
    const concha = P.sphere(0.115 * R, EAR_DEEP, { at: [s * 0.195 * R, -0.03 * R, 0.088 * R], rot: turn, scale: [0.85, 1.05, 0.22] }, 16)
    g.add(solidMix([outer], [inner, concha], bag, 2.5))
    rig.head.add(g)
    return g
  }) as [Group, Group]

  // ---- 6. BIG liquid-glossy chibi monkey eyes (no top white gap, no floating lash thorn in 3/4 view!) ----
  const eyeY = hc - 0.015 * R
  const eyeX = 0.38 * R
  const eyeSurf = skullSurface(0.38 / 1.12, -0.015, Math.sqrt(1 - 0.34 ** 2), new Vector3())
  const eyeZ = eyeSurf.z * R
  rig.eyes.position.set(0, eyeY, eyeZ)

  const eyeLined: BufferGeometry[] = []
  const eyePlain: BufferGeometry[] = []
  for (const s of [-1, 1]) {
    const yaw = s * 0.29
    const ex = s * eyeX
    const rot: V3 = [-0.03, yaw, -s * 0.04]
    const fwd = (d: number): V3 => [ex + Math.sin(yaw) * d, 0, Math.cos(yaw) * d]

    // Rich dark-espresso outer eye contour (fills cleanly to the upper lid like Ref 2 & Maple — no top white gap!).
    const eyeR = 0.242 * R
    eyeLined.push(P.sphere(eyeR, EYE_OUTER, { at: fwd(-0.035 * R), rot, scale: [0.9, 1.04, 0.38] }, 32))

    // Delicate outer-lower white sclera crescent tucked cleanly inside the eye!
    const sclAt = fwd(-0.008 * R)
    sclAt[0] += s * 0.022 * R
    sclAt[1] -= 0.018 * R
    eyePlain.push(P.sphere(0.224 * R, '#FFFFFF', { at: sclAt, rot, scale: [0.87, 0.96, 0.33] }, 28))

    // Warm chocolate-chestnut iris!
    const inShift = -s * 0.01 * R
    const irisAt = fwd(0.014 * R)
    irisAt[0] += inShift
    irisAt[1] += 0.006 * R
    eyePlain.push(P.sphere(0.214 * R, IRIS_DARK, { at: irisAt, rot, scale: [0.88, 1.01, 0.3] }, 30))

    // Glowing golden-amber lower iris crescent!
    const ambAt = fwd(0.036 * R)
    ambAt[0] += inShift
    ambAt[1] -= 0.04 * R
    eyePlain.push(P.sphere(0.168 * R, IRIS_AMBER, { at: ambAt, rot, scale: [0.85, 0.72, 0.23] }, 24))

    // Deep velvety dark pupil center.
    const pupAt = fwd(0.046 * R)
    pupAt[0] += inShift
    pupAt[1] += 0.012 * R
    eyePlain.push(P.sphere(0.158 * R, PUPIL_INK, { at: pupAt, rot, scale: [0.86, 0.98, 0.25] }, 26))

    // Big sparkling upper-left catchlight + warm lower-right glint!
    const hi1 = fwd(0.095 * R)
    hi1[0] += -0.058 * R
    hi1[1] += 0.084 * R
    eyePlain.push(P.sphere(0.064 * R, '#FFFFFF', { at: hi1, rot, scale: [1, 1.05, 0.28] }, 16))

    const hi2 = fwd(0.093 * R)
    hi2[0] += 0.064 * R
    hi2[1] -= 0.068 * R
    eyePlain.push(P.sphere(0.029 * R, '#FFFFFF', { at: hi2, rot, scale: [1, 1, 0.28] }, 12))
  }
  rig.eyes.add(solidMix(eyeLined, eyePlain, bag, 1.8))

  // ---- 6b. Joyful curved happy-arc eyes (^ ^), shown whenever FilmActor pulls 'happy' (never half-squashed eyes!) ----
  const happyEyes = new Group()
  happyEyes.position.set(0, eyeY, eyeZ)
  const happyParts: BufferGeometry[] = []
  for (const s of [-1, 1]) {
    const yaw = s * 0.29
    const ex = s * eyeX
    const pts = [-1, 0, 1].map((k) => {
      const lx = ex + k * 0.185 * R
      const ly = (k === 0 ? 0.13 : -0.035) * R
      const lz = Math.cos(yaw) * 0.06 * R + Math.sin(yaw) * (lx - ex)
      return new Vector3(lx, ly, lz)
    })
    const arc = new TubeGeometry(new QuadraticBezierCurve3(pts[0], pts[1], pts[2]), 16, 0.032 * R, 8, false)
    happyParts.push(
      bake(arc, '#3D190A', {}, true),
      P.sphere(0.032 * R, '#3D190A', { at: [pts[0].x, pts[0].y, pts[0].z] }, 8),
      P.sphere(0.032 * R, '#3D190A', { at: [pts[2].x, pts[2].y, pts[2].z] }, 8),
    )
  }
  happyEyes.add(solidMix([], happyParts, bag, 0))
  happyEyes.visible = false
  rig.head.add(happyEyes)

  // ---- 7. Expressive sculpted eyebrows (clear above his big eyes!) ----
  const browBaseY = hc + 0.32 * R
  const brows = [-1, 1].map((s) => {
    const g = new Group()
    const bx = s * 0.385 * R
    const bSurf = skullSurface((s * 0.385) / 1.12, 0.32, Math.sqrt(Math.max(0.05, 1 - 0.34 ** 2 - 0.32 ** 2)), new Vector3())
    g.position.set(bx, browBaseY, bSurf.z * R + 0.022 * R)
    const yaw = s * 0.28
    const p0 = new Vector3(-s * 0.145 * R, -0.01 * R, Math.sin(yaw) * (-s * 0.145 * R))
    const p1 = new Vector3(0, 0.052 * R, 0.02 * R)
    const p2 = new Vector3(s * 0.16 * R, -0.032 * R, Math.sin(yaw) * (s * 0.16 * R) - 0.01 * R)
    const tube = new TubeGeometry(new QuadraticBezierCurve3(p0, p1, p2), 12, 0.027 * R, 8, false)
    g.add(
      solidMix(
        [],
        [
          bake(tube, BROW_CHESTNUT, {}, true),
          P.sphere(0.026 * R, BROW_CHESTNUT, { at: [p0.x, p0.y, p0.z] }, 8),
          P.sphere(0.023 * R, BROW_CHESTNUT, { at: [p2.x, p2.y, p2.z] }, 8),
        ],
        bag,
        0,
      ),
    )
    rig.head.add(g)
    return g
  }) as [Group, Group]

  // ---- 8. Joyful sculpted monkey grin (parted happy smile with cute little upper teeth & pink tongue!) ----
  const mSurf = skullSurface(0, -0.39, Math.sqrt(1 - 0.39 ** 2), new Vector3())
  const mouthPos: V3 = [0, hc + mSurf.y * R, mSurf.z * R + 0.008 * R]
  rig.face.mouth = mouthPos
  rig.face.R = R
  rig.face.headY = hc
  for (const m of [rig.mouth, rig.talk]) {
    m.position.set(...mouthPos)
    m.rotation.x = 0.18
  }

  // Sculpted D-shaped cheerful monkey grin: upturned corners, warm cavity, neat little white upper teeth, pink tongue.
  const grinCavity = sculpt(MOUTH_CAVITY, 28, (q) => {
    const x = q.x
    // Upturned smile corners: top edge curves gently up with x^2, bottom rounds into a happy D-cup.
    const top = 0.04 + 0.09 * x * x
    const bot = -0.11 + 0.07 * x * x
    const mid = (top + bot) / 2
    const half = (top - bot) / 2
    q.x *= 0.215 * R
    q.y = (mid + q.y * half) * R
    q.z *= 0.045 * R
  })
  const teeth = sculpt(TEETH_WHITE, 20, (q) => {
    const x = q.x
    q.x *= 0.145 * R
    q.y = (0.028 + 0.05 * x * x + q.y * 0.024) * R
    q.z = (0.012 + q.z * 0.028) * R
  })
  const tongue = P.sphere(0.095 * R, TONGUE_PINK, { at: [0, -0.068 * R, 0.014 * R], scale: [1.35, 0.45, 0.35] }, 18)
  // Crisp smile lip corners curving upward above the grin.
  const lipPts = [
    new Vector3(-0.235 * R, 0.095 * R, -0.018 * R),
    new Vector3(-0.11 * R, 0.042 * R, 0.018 * R),
    new Vector3(0, 0.036 * R, 0.026 * R),
    new Vector3(0.11 * R, 0.042 * R, 0.018 * R),
    new Vector3(0.235 * R, 0.095 * R, -0.018 * R),
  ]
  const lipTube = new TubeGeometry(new CatmullRomCurve3(lipPts), 20, 0.014 * R, 7, false)
  rig.mouth.add(solidMix([], [grinCavity, teeth, tongue, bake(lipTube, BROW_CHESTNUT, {}, true)], bag, 0))

  // Voice-driven expression: opens his happy grin smoothly on syllables and perks his brows!
  rig.open = true
  rig.expression = (level) => {
    const accent = Math.sqrt(level)
    rig.mouth.scale.set(1 + 0.08 * level, 0.88 + 0.95 * level, 1)
    for (let i = 0; i < 2; i++) {
      const s = i === 0 ? -1 : 1
      brows[i].position.y = browBaseY + accent * 0.028 * R
      brows[i].rotation.z = s * (-0.06 * accent)
    }
  }

  return { ears, crest, brows, browBaseY, happyEyes, center: hc, R }
}

/** Builds Hou Hou's sculpted pear-shaped golden monkey torso with a soft vertex-blended butter-cream belly. */
function buildHouHouBody(rig: Rig, bag: Bag) {
  rig.body.remove(rig.body.children[0])

  const torso = sculpt(GOLD_FUR, 52, (p) => {
    const t = (p.y + 1) / 2 // 0 bottom .. 1 top
    // Smooth rounded shoulders at the top meeting the neck & arm roots, swelling softly into a cute chibi monkey tummy.
    const pear = 1.07 - 0.14 * t ** 1.4 + 0.08 * Math.sin(Math.PI * t)
    p.x *= 0.158 * H * pear
    p.z = p.z * 0.148 * H * pear + (p.z > 0 ? 0.014 * H * Math.sin(Math.PI * t) : 0)
    p.y = (0.165 + 0.375 * t) * H
  })
  const pos = torso.attributes.position
  const col = torso.attributes.color
  const cFur = new Color(GOLD_FUR)
  const cDeep = new Color(GOLD_DEEP)
  const cCream = new Color(CREAM_FLUFF)
  const c = new Color()
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) / H
    const y = pos.getY(i) / H
    const z = pos.getZ(i) / H
    c.copy(cFur)
    c.lerp(cDeep, smoothstep(0.02, -0.12, z) * 0.26 + smoothstep(0.24, 0.16, y) * 0.2)
    // Soft heart/oval butter-cream chest & belly fur patch!
    const dBelly = Math.hypot(x / 0.105, (y - 0.345) / 0.145)
    const belly = smoothstep(1.04, 0.78, dBelly) * smoothstep(0.03, 0.085, z)
    c.lerp(cCream, belly * 0.96)
    col.setXYZ(i, c.r, c.g, c.b)
  }

  rig.body.add(solid(torso, bag, 2.5))
}

/** Builds sculpted, curved monkey arms emerging smoothly out of his shoulders with cute fingered monkey hands! */
function buildHouHouArms(rig: Rig, bag: Bag) {
  for (const [pivot, s] of [
    [rig.armL, -1],
    [rig.armR, 1],
  ] as const) {
    // Tucked smoothly inside the upper shoulder contour with a rounded shoulder cap so there is NEVER a shoulder notch!
    pivot.position.set(s * 0.112 * H, 0.452 * H, 0.008 * H)
    while (pivot.children.length) pivot.remove(pivot.children[0])

    const p0 = new Vector3(0, 0, 0)
    const p1 = new Vector3(s * 0.056 * H, -0.068 * H, -0.006 * H)
    const p2 = new Vector3(s * 0.082 * H, -0.15 * H, 0.028 * H)
    const curve = new QuadraticBezierCurve3(p0, p1, p2)
    const segs = 18
    const ring = 14
    const verts = (segs + 1) * (ring + 1)
    const armGeo = new BufferGeometry()
    const pos = new Float32Array(verts * 3)
    const nor = new Float32Array(verts * 3)
    const n = new Vector3()
    const b = new Vector3()
    const tan = new Vector3()
    const pt = new Vector3()
    for (let j = 0; j <= segs; j++) {
      const u = j / segs
      curve.getPoint(u, pt)
      curve.getTangent(u, tan).normalize()
      if (j === 0) n.set(0, 0, 1)
      n.addScaledVector(tan, -n.dot(tan)).normalize()
      b.crossVectors(tan, n)
      const r = (0.048 - 0.012 * u) * H
      for (let i = 0; i <= ring; i++) {
        const th = (i / ring) * Math.PI * 2
        const cx = Math.cos(th)
        const sx = Math.sin(th)
        const nx = n.x * cx + b.x * sx
        const ny = n.y * cx + b.y * sx
        const nz = n.z * cx + b.z * sx
        const idx = (j * (ring + 1) + i) * 3
        pos[idx] = pt.x + nx * r
        pos[idx + 1] = pt.y + ny * r
        pos[idx + 2] = pt.z + nz * r
        nor[idx] = nx
        nor[idx + 1] = ny
        nor[idx + 2] = nz
      }
    }
    const index: number[] = []
    for (let j = 0; j < segs; j++) {
      for (let i = 0; i < ring; i++) {
        const a = j * (ring + 1) + i
        const b2 = a + ring + 1
        index.push(a, a + 1, b2, b2, a + 1, b2 + 1)
      }
    }
    armGeo.setAttribute('position', new BufferAttribute(pos, 3))
    armGeo.setAttribute('normal', new BufferAttribute(nor, 3))
    armGeo.setIndex(index)

    // Cute warm peachy-tan monkey hand with palm, opposable thumb and 3 chubby curled fingers!
    const hx = p2.x
    const hy = p2.y - 0.012 * H
    const hz = p2.z + 0.008 * H
    const handLined: BufferGeometry[] = [
      // Round shoulder ball at pivot origin ensures zero notch at any arm angle!
      P.sphere(0.048 * H, GOLD_FUR, { at: [0, 0, 0] }, 16),
      bake(armGeo, GOLD_FUR, {}, true),
      P.sphere(0.041 * H, SKIN_PAW, { at: [hx, hy, hz], scale: [0.95, 1.05, 0.85] }, 20),
    ]
    const handPlain: BufferGeometry[] = [
      P.capsule(0.013 * H, 0.022 * H, SKIN_PAW, { at: [hx - s * 0.028 * H, hy + 0.004 * H, hz + 0.024 * H], rot: [0.65, 0, s * 0.55] }),
      ...[-1, 0, 1].map((k) =>
        P.capsule(0.0125 * H, 0.024 * H, SKIN_PAW, {
          at: [hx + k * 0.015 * H, hy - 0.026 * H, hz + (0.016 - Math.abs(k) * 0.003) * H],
          rot: [0.55, 0, -s * 0.15],
        }),
      ),
    ]

    pivot.add(solidMix(handLined, handPlain, bag, 2.4))
  }
}

/** Builds one cute flat-soled peachy-tan monkey foot with 4 chubby monkey toes and a fluffy golden ankle cuff! */
function buildMonkeyFoot(bag: Bag, side: number): Group {
  const g = new Group()
  // Flat-bottomed foot pad sitting strictly above y = -0.030 so its outline never clips under the ground plane!
  const footPad = sculpt(
    SKIN_PAW,
    26,
    (q) => {
      // Flatten the underside cleanly so the sole rests flush on the ground.
      if (q.y < 0) q.y *= 0.42
      // Wider at the toes (+z), narrower at the heel (-z).
      const fwd = (q.z + 1) / 2
      q.x *= 0.82 + 0.34 * fwd
    },
    { at: [0, -0.013, 0.024], scale: [0.052 * H, 0.032 * H, 0.072 * H] },
  )
  // Four cute chubby monkey toes fanned across the front of the foot!
  const toes = [-1.5, -0.5, 0.5, 1.5].map((k) => {
    const isBigToe = k * side < -1 // inner big toe slightly plumper
    const r = (isBigToe ? 0.0185 : 0.0155) * H
    const a = k * 0.16
    return P.sphere(
      r,
      SKIN_PAW,
      {
        at: [Math.sin(a) * 0.078 * H, -0.015, 0.022 + Math.cos(a) * 0.068 * H],
        rot: [0, a, 0],
        scale: [0.92, 0.78, 1.25],
      },
      14,
    )
  })
  // Fluffy golden fur cuff at the ankle joint.
  const cuff = P.torus(0.038 * H, 0.013 * H, GOLD_FUR, { at: [0, 0.008, 0.002], rot: [Math.PI / 2 + 0.08, 0, 0], scale: [1.05, 1.1, 0.9] })
  g.add(solidMix([footPad, cuff], toes, bag, 2.4))
  return g
}

// ---------------------------------------------------------------- the ornate Chinese festival lantern

const GLOW_VERT = `
varying float vF;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vec3 n = normalize(normalMatrix * normal);
  vF = max(dot(n, normalize(-mv.xyz)), 0.0);
  gl_Position = projectionMatrix * mv;
}`
const GLOW_FRAG = `
uniform vec3 uColor;
uniform float uK;
varying float vF;
void main() {
  gl_FragColor = vec4(uColor, pow(vF, 2.6) * uK);
  #include <colorspace_fragment>
}`

/**
 * Ye Ye's Moon Festival lantern: a plump 8-ribbed crimson silk palace lantern with tiered imperial-gold cloud caps,
 * a lucky-knot bead and a flowing crimson silk tassel, hanging from the tip of an arched bamboo staff!
 * `root` is where the hand grips the bamboo handle; the staff arches upward and outward along `dir` so the hanging
 * lantern swings freely in clear air beside him (never clipping into his hand or bleaching it white).
 */
export class Lantern {
  readonly root = new Group()
  /** The warm glow inside and round the paper (the fireball leaps from here). */
  readonly flame: Mesh
  private tip = new Group()
  private swing = new Group()
  private tassel = new Group()
  private paper: MeshBasicMaterial
  private glow: ShaderMaterial
  private len: number
  private p = new Vector3()
  private v = new Vector3()
  private tipLast = new Vector3()
  private fresh = true
  private lit = 1
  private size: number
  private spin = 0
  /** Air flowing past (world m/s), for a lantern carried in place (the lab's treadmill). */
  readonly wind = new Vector3()

  constructor(bag: Bag, opts: { size: number; stick: number; dir: V3 }) {
    const s = opts.size
    this.size = s
    const d = new Vector3(...opts.dir).normalize()
    const end = d.clone().multiplyScalar(opts.stick)
    // Graceful arched bamboo staff: rises from the gripped handle (with a neat short handle butt below the fist), then
    // curves outward to a cute upturned scroll tip where the silk cord hangs!
    const butt = new Vector3(-d.x * 0.045, -0.048, -d.z * 0.045)
    const mid = new Vector3(end.x * 0.36, end.y * 0.76, end.z * 0.36)
    const tipEnd = end.clone()
    const curlTip = end.clone().add(new Vector3(d.x * 0.022, 0.016, d.z * 0.022))
    const staffCurve = new CatmullRomCurve3([butt, new Vector3(0, 0, 0), mid, tipEnd, curlTip])
    const staffTube = bake(new TubeGeometry(staffCurve, 24, 0.0125, 10, false), '#C78E4E', {}, true)
    const nodes = [0.22, 0.52, 0.8].map((u) => {
      const np = staffCurve.getPoint(u)
      const nt = staffCurve.getTangent(u)
      return P.cyl(0.0155, 0.0155, 0.011, '#8C5828', { at: [np.x, np.y, np.z], rot: along(nt.x, nt.y, nt.z) }, 10)
    })
    const tipWrap = P.torus(0.015, 0.0055, C.lanternRed, { at: [tipEnd.x, tipEnd.y, tipEnd.z], rot: [Math.PI / 2, 0, 0] })
    const buttCap = P.sphere(0.014, '#8C5828', { at: [butt.x, butt.y, butt.z] }, 10)
    const tipFinial = P.sphere(0.015, C.lanternGold, { at: [curlTip.x, curlTip.y, curlTip.z] }, 10)
    this.root.add(solid(merge([staffTube, ...nodes, tipWrap, buttCap, tipFinial]), bag, 1.6))

    this.tip.position.copy(tipEnd)
    this.root.add(this.tip)
    this.tip.add(this.swing)

    const cord = 0.042
    const capH = 0.24 * s
    const bodyRY = 0.98 * s
    const cy = -(cord + capH + bodyRY)
    this.len = -cy

    // Top crimson silk cord, gold hanging ring, and ornate tiered top & bottom imperial-gold lotus caps!
    const topCapY = cy + bodyRY + capH * 0.38
    const botCapY = cy - bodyRY - capH * 0.38
    this.swing.add(
      solid(
        merge([
          // Silk hanging cord + gold ring at top
          P.cyl(0.005, 0.005, cord, '#C81E2B', { at: [0, -cord / 2, 0] }, 8),
          P.torus(0.14 * s, 0.045 * s, C.lanternGold, { at: [0, -cord + 0.04 * s, 0] }),
          // Top tiered gold collar + flared lotus rim
          P.cyl(0.36 * s, 0.54 * s, capH * 0.65, '#E59A18', { at: [0, topCapY + capH * 0.32, 0] }, 18),
          P.cyl(0.58 * s, 0.66 * s, capH * 0.6, C.lanternGold, { at: [0, topCapY - capH * 0.12, 0] }, 18),
          P.torus(0.63 * s, 0.055 * s, '#FFF0A6', { at: [0, topCapY - capH * 0.36, 0], rot: [Math.PI / 2, 0, 0] }),
          // Bottom tiered gold collar + flared rim
          P.torus(0.63 * s, 0.055 * s, '#FFF0A6', { at: [0, botCapY + capH * 0.36, 0], rot: [Math.PI / 2, 0, 0] }),
          P.cyl(0.66 * s, 0.56 * s, capH * 0.6, C.lanternGold, { at: [0, botCapY + capH * 0.12, 0] }, 18),
          P.cyl(0.52 * s, 0.34 * s, capH * 0.55, '#E59A18', { at: [0, botCapY - capH * 0.28, 0] }, 18),
        ]),
        bag,
        1.6,
      ),
    )

    // Flowing lucky-knot & crimson silk tassel on a secondary sway pivot below the bottom cap!
    this.tassel.position.set(0, botCapY - capH * 0.52, 0)
    this.tassel.add(
      solid(
        merge([
          // Short gold link + crimson lucky-knot medallion + gold collar
          P.cyl(0.045 * s, 0.045 * s, 0.22 * s, C.lanternGold, { at: [0, -0.1 * s, 0] }, 8),
          P.sphere(0.16 * s, '#D91E2A', { at: [0, -0.24 * s, 0], scale: [1.15, 0.95, 0.65] }, 14),
          P.torus(0.11 * s, 0.04 * s, C.lanternGold, { at: [0, -0.39 * s, 0], rot: [Math.PI / 2, 0, 0] }),
          // Multi-plume flowing crimson silk tassel fringe
          P.cone(0.24 * s, 0.78 * s, '#E52531', { at: [0, -0.74 * s, 0], rot: [Math.PI, 0, 0] }, 14),
          P.cyl(0.16 * s, 0.25 * s, 0.52 * s, '#C81926', { at: [0, -0.66 * s, 0] }, 14),
        ]),
        bag,
        1.5,
      ),
    )
    this.swing.add(this.tassel)

    // Plump 8-ribbed palace silk body: vivid festival vermilion-crimson silk with a warm golden-amber candle heart!
    const paper = sculpt(
      C.lanternRed,
      36,
      (q) => {
        const lon = Math.atan2(q.z, q.x)
        const lat = Math.sqrt(Math.max(0, 1 - q.y * q.y))
        const puff = 1 + 0.055 * Math.cos(lon * 8) * lat
        q.x *= 1.08 * puff
        q.z *= 1.08 * puff
        q.y *= 0.98
      },
      { at: [0, cy, 0], scale: [s, s, s] },
    )
    const pos = paper.attributes.position
    const col = paper.attributes.color
    const cRim = new Color('#B01422')
    const cCrimson = new Color('#EE2424')
    const cWarm = new Color('#FF6E24')
    const cCore = new Color('#FFD662')
    const cRib = new Color('#960E1C')
    const cc = new Color()
    for (let i = 0; i < pos.count; i++) {
      const y = clamp((pos.getY(i) - cy) / (0.98 * s), -1, 1)
      const lon = Math.atan2(pos.getZ(i), pos.getX(i))
      const eq = Math.max(0, 1 - y * y)
      cc.copy(cRim).lerp(cCrimson, smoothstep(0, 0.3, eq))
      cc.lerp(cWarm, eq ** 1.8 * 0.72)
      cc.lerp(cCore, eq ** 4.2 * 0.62)
      const rib = smooth(span(Math.cos(lon * 8), 0.76, 0.98)) * smoothstep(0.02, 0.25, eq)
      cc.lerp(cRib, rib * 0.82)
      col.setXYZ(i, cc.r, cc.g, cc.b)
    }
    this.paper = bag.add(new MeshBasicMaterial({ vertexColors: true }))
    const paperMesh = new Mesh(bag.add(paper), this.paper)
    const hull = makeHull(paper, 1.8)
    bag.add(hull.geometry)
    this.swing.add(paperMesh, hull)

    // Soft warm candle halo around the paper (controlled radius so it glows warmly without bleaching nearby hands).
    this.glow = bag.add(
      new ShaderMaterial({
        vertexShader: GLOW_VERT,
        fragmentShader: GLOW_FRAG,
        uniforms: { uColor: { value: new Color('#FF8E2B') }, uK: { value: 1 } },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    )
    this.flame = new Mesh(bag.add(new SphereGeometry(1, 20, 14)), this.glow)
    this.flame.position.set(0, cy, 0)
    this.flame.scale.setScalar(1.85 * s)
    this.flame.renderOrder = 2
    this.swing.add(this.flame)
    this.light(1)
  }

  /** How bright the flame is: 0 an ember .. 1 full. */
  light(k: number) {
    this.lit = clamp(k)
    const g = 0.44 + 0.56 * this.lit
    this.paper.color.setRGB(g, g * (0.88 + 0.12 * this.lit), g * (0.88 + 0.12 * this.lit))
    this.glow.uniforms.uK.value = 0.06 + 0.28 * this.lit
    this.flame.scale.setScalar(this.size * (1.15 + 0.78 * this.lit))
  }

  /** Swings the lantern from where the stick's tip is now (call after the hand is posed). */
  update(dt: number, t: number) {
    if (dt <= 0) return
    const tip = this.tip.getWorldPosition(tv)
    const L = this.len
    if (this.fresh || this.p.distanceToSquared(tip) > 4 || this.tipLast.distanceToSquared(tip) > 4) {
      this.p.set(tip.x, tip.y - L, tip.z)
      this.v.set(0, 0, 0)
      this.tipLast.copy(tip)
      this.fresh = false
    }
    const tipV = tv3.subVectors(tip, this.tipLast).multiplyScalar(1 / dt)
    const n = Math.min(4, Math.ceil(dt / (1 / 60)))
    const h = dt / n
    for (let i = 0; i < n; i++) {
      tv2.copy(this.v).sub(this.wind).multiplyScalar(-0.5)
      tv2.y -= 9.8
      tv2.addScaledVector(tv4.subVectors(this.v, tipV), -2.4)
      this.v.addScaledVector(tv2, h)
      this.p.addScaledVector(this.v, h)
      tv4.copy(this.tipLast).lerp(tip, (i + 1) / n)
      tv2.subVectors(this.p, tv4)
      if (tv2.y > -0.25 * L) tv2.y = -0.25 * L
      tv2.normalize()
      this.p.copy(tv4).addScaledVector(tv2, L)
      tv5.subVectors(this.v, tipV)
      this.v.copy(tipV).add(tv5.addScaledVector(tv2, -tv5.dot(tv2)))
    }
    this.tipLast.copy(tip)
    tv2.subVectors(this.p, tip).normalize()
    this.tip.getWorldQuaternion(tq).invert()
    tv2.applyQuaternion(tq)
    this.swing.quaternion.setFromUnitVectors(DOWN, tv2)
    this.spin = Math.sin(t * 0.9) * 0.35
    this.swing.rotateY(this.spin)
    // Gentle secondary follow-through flutter on the silk tassel!
    this.tassel.rotation.set(Math.sin(t * 3.1) * 0.08 + clamp(-this.wind.z * 0.025, -0.35, 0.35), 0, Math.cos(t * 2.4) * 0.08)
  }

  /** Starts it hanging straight down again (after a cut). */
  settle() {
    this.fresh = true
  }
}

// ---------------------------------------------------------------- poses & smooth tubes

class Pose {
  y = 0
  z = 0
  px = 0
  py = 0
  pz = 0
  sq = 0
  hx = 0
  hy = 0
  hz = 0
  lx = 0
  lz = 0
  rx = 0
  rz = 0
  ax = 0
  ay = 0
  az = 0
  ap = 0
  bx = 0
  by = 0
  bz = 0
  bp = 0
  tp = 0
  ty = 0
  tc = 0
  tw = 0
}
type Key = keyof Pose
const KEYS = Object.keys(new Pose()) as Key[]

const STATES = ['stand', 'run', 'air', 'roll', 'kite'] as const
type State = (typeof STATES)[number]

/** A running foot through one stride (`psi` 0..2π, landing at 0): forward of the hip, up off the ground, toe pitch. */
function runFoot(psi: number, S: number, lift: number): [number, number, number] {
  const sigma = 0.36
  const u = ((psi / (Math.PI * 2)) % 1 + 1) % 1
  const land = 0.55 * S
  const off = -S
  if (u < sigma) {
    const s = u / sigma
    return [land + (off - land) * s, 0, 0.55 * s * s]
  }
  const s = (u - sigma) / (1 - sigma)
  const z = off + (land - off) * (3 * s * s - 2 * s * s * s) + 0.35 * S * Math.sin(Math.PI * s) * s
  const y = lift * Math.sin(Math.PI * s ** 0.7)
  return [z, y, 0.9 * (1 - s) ** 2 - 0.35 * s * s]
}

/**
 * ONE smooth tube through a row of points (`pts`, moved every frame), its outline the same geometry drawn as an ink
 * hull: no beads, no rings where pieces meet. Supports optional two-tone color blending (e.g. a golden tail with a
 * fluffy cream-gold tip!) and custom radius profiles.
 */
export class Hose {
  readonly root = new Group()
  readonly pts: Vector3[] = []
  private geo: BufferGeometry
  private n = new Vector3()
  private b = new Vector3()
  private tan = new Vector3()
  private c = new Vector3()
  private rows: number

  constructor(
    bag: Bag,
    color: string,
    readonly along: number,
    private ring = 10,
    private caps = 0,
    px = 2.5,
    tipColor?: string,
  ) {
    this.rows = along + 1 + 2 * caps
    const verts = this.rows * (ring + 1)
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array(verts * 3), 3))
    g.setAttribute('normal', new BufferAttribute(new Float32Array(verts * 3), 3))
    if (tipColor) {
      const rgb = new Float32Array(verts * 3)
      const c0 = new Color(color)
      const c1 = new Color(tipColor)
      const cc = new Color()
      for (let row = 0; row < this.rows; row++) {
        const u = clamp((row - caps) / Math.max(1, along), 0, 1)
        cc.copy(c0).lerp(c1, smoothstep(0.68, 0.88, u))
        for (let i = 0; i <= ring; i++) rgb.set([cc.r, cc.g, cc.b], (row * (ring + 1) + i) * 3)
      }
      g.setAttribute('color', new BufferAttribute(rgb, 3))
    }
    const index: number[] = []
    for (let j = 0; j < this.rows - 1; j++)
      for (let i = 0; i < ring; i++) {
        const a = j * (ring + 1) + i
        const b2 = a + ring + 1
        index.push(a, a + 1, b2, b2, a + 1, b2 + 1)
      }
    g.setIndex(index)
    this.geo = bag.add(g)
    const mesh = new Mesh(g, tipColor ? toon('#ffffff', true) : toon(color))
    const hull = new Mesh(g, outlineMaterial(px))
    hull.userData.hull = px
    hull.raycast = () => {}
    mesh.frustumCulled = hull.frustumCulled = false
    this.root.add(mesh, hull)
    for (let j = 0; j <= along; j++) this.pts.push(new Vector3())
  }

  /** Rings round the points, `r0` wide at the first and `r1` at the last (or `profile(u)` when provided). */
  skin(r0: number, r1: number, profile?: (u: number) => number) {
    const pos = this.geo.attributes.position as BufferAttribute
    const nor = this.geo.attributes.normal as BufferAttribute
    const { along, ring, caps } = this
    let row = 0
    const rAt = (u: number) => (profile ? profile(u) : r0 + (r1 - r0) * u)
    const rStart = rAt(0)
    const rEnd = rAt(1)
    const put = (center: Vector3, r: number, out: number) => {
      const side = Math.sqrt(Math.max(0, 1 - out * out))
      for (let i = 0; i <= ring; i++) {
        const th = (i / ring) * Math.PI * 2
        const cx = Math.cos(th)
        const sx = Math.sin(th)
        const nx = this.n.x * cx + this.b.x * sx
        const ny = this.n.y * cx + this.b.y * sx
        const nz = this.n.z * cx + this.b.z * sx
        const v = row * (ring + 1) + i
        pos.setXYZ(v, center.x + nx * r, center.y + ny * r, center.z + nz * r)
        nor.setXYZ(v, nx * side + this.tan.x * out, ny * side + this.tan.y * out, nz * side + this.tan.z * out)
      }
      row++
    }
    for (let j = 0; j <= along; j++) {
      const a = this.pts[Math.max(0, j - 1)]
      const c = this.pts[Math.min(along, j + 1)]
      this.tan.subVectors(c, a).normalize()
      if (j === 0) {
        this.n.set(0, 1, 0)
        if (Math.abs(this.tan.y) > 0.9) this.n.set(1, 0, 0)
      }
      this.n.addScaledVector(this.tan, -this.n.dot(this.tan)).normalize()
      this.b.crossVectors(this.tan, this.n)
      const r = rAt(j / along)
      if (j === 0)
        for (let k = 0; k < caps; k++) {
          const th = ((k + 0.15) / caps) * (Math.PI / 2)
          put(this.c.copy(this.pts[0]).addScaledVector(this.tan, -rStart * Math.cos(th)), rStart * Math.sin(th), -Math.cos(th))
        }
      put(this.pts[j], r, 0)
      if (j === along)
        for (let k = caps - 1; k >= 0; k--) {
          const th = ((k + 0.15) / caps) * (Math.PI / 2)
          put(this.c.copy(this.pts[along]).addScaledVector(this.tan, rEnd * Math.cos(th)), rEnd * Math.sin(th), Math.cos(th))
        }
    }
    pos.needsUpdate = true
    nor.needsUpdate = true
  }
}

/**
 * A tail as ONE smooth tube (a `Hose`) through a chain of joints that a pose bends every frame. Segment i turns on the
 * one before it (`p` lifts it, `y` swings it to the side); the chain starts along -z.
 * Supports optional `tipColor` and `profile` for Hou Hou's fluffy cream-tipped monkey tail while remaining 100%
 * backwards-compatible with Feng Feng's wispy cloud tail (`gust.ts`).
 */
export class Tail {
  readonly root: Group
  private hose: Hose
  private tip: Group | null
  private joints: Vector3[]
  private lens: number[]
  private q = new Quaternion()
  private qe = new Quaternion()
  private e = new Euler(0, 0, 0, 'YXZ')

  constructor(
    bag: Bag,
    color: string,
    lens: number[],
    private r0: number,
    private r1: number,
    tipColor?: string,
    private profile?: (u: number) => number,
  ) {
    this.lens = lens
    this.joints = Array.from({ length: lens.length + 1 }, () => new Vector3())
    this.hose = new Hose(bag, color, 34, 14, tipColor ? 4 : 0, 2.5, tipColor)
    this.root = this.hose.root
    if (tipColor) {
      this.tip = null
    } else {
      this.tip = solid(P.sphere(1, color, {}, 14), bag, 2.5)
      this.root.add(this.tip)
    }
  }

  /** Bends it: `p[i]`, `y[i]` for each segment (radians). */
  set(p: number[], y: number[]) {
    const J = this.joints
    J[0].set(0, 0, 0)
    this.q.identity()
    for (let i = 0; i < this.lens.length; i++) {
      this.e.set(p[i], y[i], 0)
      this.q.multiply(this.qe.setFromEuler(this.e))
      J[i + 1].set(0, 0, -this.lens[i]).applyQuaternion(this.q).add(J[i])
    }
    const m = J.length - 1
    const pts = this.hose.pts
    const along = this.hose.along
    for (let j = 0; j <= along; j++) {
      const u = (j / along) * m
      const k = Math.min(m - 1, Math.floor(u))
      const t = u - k
      const p0 = J[Math.max(0, k - 1)]
      const p1 = J[k]
      const p2 = J[k + 1]
      const p3 = J[Math.min(m, k + 2)]
      const t2 = t * t
      const t3 = t2 * t
      const out = pts[j]
      for (const c of ['x', 'y', 'z'] as const)
        out[c] = 0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3)
    }
    this.hose.skin(this.r0, this.r1, this.profile)
    if (this.tip) {
      this.tip.position.copy(pts[along])
      this.tip.scale.setScalar(this.r1)
    }
  }
}

// ---------------------------------------------------------------- Hou Hou

const LEG_ROWS = 18
const LEG_R = [0.068 * H, 0.042 * H]
const LEG_IN = 0.055 * H
/** Longer, expressive 9-segment monkey tail that sweeps out in a proud S-curve! */
const TAIL = [0.10, 0.078, 0.074, 0.070, 0.064, 0.058, 0.052, 0.046, 0.040]
/** Gentle rise at the base, sweeping up and tightening into a playful monkey curl at the cream tip! */
const CURL = [0, 0.18, 0.28, 0.38, 0.50, 0.68, 0.88, 1.08, 1.22]
/** Tail radius profile: sturdy base, sleek mid-curve, and a slightly plumper fluffy cream tip brush! */
const tailProfile = (u: number) => 0.034 - 0.01 * smoothstep(0, 0.55, u) + 0.007 * Math.sin(Math.PI * clamp((u - 0.58) / 0.42, 0, 1)) - 0.006 * u ** 5

export class HouHou {
  /** The film actor on his rig: films place, walk, hop, wave and pull faces with him; his mouth moves with 'houhou'. */
  readonly actor: FilmActor
  /** Where he stands and which way he faces (the rig faces +z): the actor's root. */
  readonly root: Group
  readonly rig: Rig
  /** The flame's glow in his lantern (where the fire leaps from to light a tower). */
  readonly flame: Mesh
  /** The lantern on its stick, in his left hand (rig.armL): hide it until Ye Ye hands his over. */
  readonly lantern: Object3D
  /** The rig's blob shadow (shown when he stands; the run has the world's own). */
  readonly shadow: Object3D
  /** Pretend air streaming past (m/s, along his back): the lab runs him on a treadmill, and the lantern still trails. */
  treadmill = 0
  private lamp: Lantern
  private head: HouHeadRig
  private t = 0
  private phase = 0
  private w: Record<State, number> = { stand: 1, run: 0, air: 0, roll: 0, kite: 0 }
  private poses: Record<State, Pose> = { stand: new Pose(), run: new Pose(), air: new Pose(), roll: new Pose(), kite: new Pose() }
  private out = new Pose()
  private legHose: Hose[] = []
  private feet: Group[] = []
  private thigh = 0.095
  private shin = 0.095
  private tail: Tail
  private tailA: { p: number; y: number }[] = []
  private tailFresh = true
  private tailP: number[] = TAIL.map(() => 0)
  private tailY: number[] = TAIL.map(() => 0)
  private stars: Group
  private ear = [
    { a: 0, v: 0 },
    { a: 0, v: 0 },
  ]
  private crestA = { a: 0, v: 0 }
  private last = new Vector3()
  private vel = new Vector3()
  private velLocal = new Vector3()
  private acc = new Vector3()
  private headLast = new Vector3()
  private headVel = new Vector3()
  private headAcc = 0
  private fresh = true
  private wasAir = false
  private landT = 9
  private takeT = 9
  private lastHit: RunPose['hit'] = 'none'
  private walkPhase = 0
  private standLast = new Vector3()
  private squintT = 0

  constructor(bag: Bag) {
    this.actor = new FilmActor(LOOK, bag, { voice: 'houhou' })
    this.actor.place(0, 0, 0, 0)
    this.root = this.actor.root
    const rig = (this.rig = this.actor.rig)
    this.shadow = rig.root.children[0]

    // ---- 1. Sculpted head, windswept golden fur crest, cheek ruffs, cupped ears & soulful eyes ----
    this.head = buildHouHouHead(rig, bag)

    // ---- 2. Sculpted golden torso with vertex-blended cream tummy & chest fluff ----
    buildHouHouBody(rig, bag)

    // ---- 3. Curved monkey arms with wrist fur tufts & fingered hands ----
    buildHouHouArms(rig, bag)

    // ---- 4. Springy two-bone monkey legs & 4-toed peachy monkey feet ----
    const standHip = RISE + HIP[1]
    const reachDown = standHip - 0.032
    // Slightly longer than straight reachDown so knees always have a lively athletic monkey bend!
    this.thigh = reachDown * 0.565
    this.shin = reachDown * 0.565
    for (let i = 0; i < 2; i++) {
      const leg = new Hose(bag, GOLD_FUR, LEG_ROWS, 14, 4, 2.5)
      rig.root.add(leg.root)
      this.legHose.push(leg)
      const foot = buildMonkeyFoot(bag, i === 0 ? -1 : 1)
      rig.root.add(foot)
      this.feet.push(foot)
    }

    // ---- 5. Long S-curled golden tail with a fluffy cream-gold tip! ----
    if (rig.tail) rig.tail.visible = false
    this.tail = new Tail(bag, GOLD_FUR, TAIL, 0.034, 0.024, CREAM_FLUFF, tailProfile)
    this.tail.root.position.set(0, 0.215 * H, -0.092 * H)
    rig.body.add(this.tail.root)
    this.tailA = TAIL.map(() => ({ p: 0, y: 0 }))

    // ---- 6. Ye Ye's ornate red-silk festival lantern on an arched bamboo staff in his left hand (rig.armL, -x) ----
    this.lamp = new Lantern(bag, { size: 0.088, stick: 0.33, dir: [-0.72, 0.72, 0.36] })
    // Seated right inside his curled left monkey palm!
    this.lamp.root.position.set(-0.082 * H, -0.162 * H, 0.038 * H)
    rig.armL.add(this.lamp.root)
    this.lantern = this.lamp.root
    this.flame = this.lamp.flame

    // ---- 7. Dizzy stars for a bonk ----
    this.stars = new Group()
    const star: [number, number][] = Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2
      const r = i % 2 ? 0.45 : 1
      return [Math.cos(a) * r, Math.sin(a) * r]
    })
    const starGeo = P.prism(star, 0.35, C.lanternGold, { scale: [0.05, 0.05, 0.05] })
    for (let i = 0; i < 3; i++) {
      const s = solid(starGeo.clone(), bag, 1.5)
      s.position.set(Math.cos((i / 3) * Math.PI * 2) * 0.22, 0, Math.sin((i / 3) * Math.PI * 2) * 0.22)
      this.stars.add(s)
    }
    starGeo.dispose()
    this.stars.position.set(0, this.head.center + 1.18 * this.head.R, 0)
    this.stars.visible = false
    rig.head.add(this.stars)
  }

  /** The flame's place in the world (for the fireball). Works while the lantern is hidden too. */
  flameAt(out = new Vector3()) {
    return this.flame.getWorldPosition(out)
  }

  update(dt: number, p: RunPose) {
    const t = (this.t += dt)
    const rig = this.rig
    const a = this.actor
    if (!this.root.visible) return

    // ---- World motion (for lantern wind, tail lag and leaning into a lane hop) ----
    this.root.updateMatrixWorld(true)
    const at = this.root.getWorldPosition(tv)
    if (this.fresh || dt <= 0) {
      this.last.copy(at)
      this.vel.set(0, 0, 0)
      this.fresh = false
    } else {
      tv2.subVectors(at, this.last).multiplyScalar(1 / dt)
      if (tv2.lengthSq() > 900) tv2.set(0, 0, 0)
      this.acc.subVectors(tv2, this.vel).multiplyScalar(1 / dt)
      this.vel.lerp(tv2, damp(dt, 30))
      this.last.copy(at)
    }
    this.root.getWorldQuaternion(tq).invert()
    this.velLocal.copy(this.vel).applyQuaternion(tq)

    // ---- Which states he's in, eased ----
    const goal: Record<State, number> = { stand: 0, run: 0, air: 0, roll: 0, kite: 0 }
    if (p.mode === 'stand') goal.stand = 1
    else if (p.mode === 'kite') goal.kite = 1
    else if (p.roll > 0) goal.roll = 1
    else if (p.air) goal.air = 1
    else goal.run = 1
    let sum = 0
    for (const s of STATES) {
      const rate = s === 'stand' || s === 'kite' || this.w.stand > 0.02 || this.w.kite > 0.02 ? 6 : s === 'roll' ? 20 : 15
      this.w[s] += (goal[s] - this.w[s]) * damp(dt, rate)
      sum += this.w[s]
    }

    // Landing and take-off squash & stretch.
    if (p.mode === 'run' && p.air !== this.wasAir) {
      if (p.air) this.takeT = 0
      else this.landT = 0
    }
    this.wasAir = p.mode === 'run' && p.air
    this.landT += dt
    this.takeT += dt

    // ---- The actor: face life (blinks, voice mouth), and in charge when he stands ----
    a.update(dt, t)
    // A normal blink is <0.08s below 0.65; FilmActor's 'happy' expression holds scale.y < 0.65 for ~1s!
    // Swap to clean curved happy-arc eyes (^ ^) on any sustained happy squint or cheer (never half-squashed pancakes!).
    if (rig.eyes.scale.y < 0.65) this.squintT += dt
    else this.squintT = 0
    const showHappyArcs = !a.sillyNow && (this.squintT > 0.11 || a.armsUp > 0.4)
    this.head.happyEyes.visible = showHappyArcs
    if (!a.sillyNow) rig.eyes.visible = !showHappyArcs

    this.readStand(this.poses.stand, dt, t)

    // ---- Each pose he's in ----
    const speed = Math.max(0, p.speed)
    const cadence = STRIDE.cadence + STRIDE.cadenceUp * (speed - 8)
    if (this.w.run > 0.001 || this.w.air > 0.001) this.phase += dt * Math.PI * 2 * clamp(cadence, 1, 8) * (p.air ? 0.4 : 1)
    if (this.w.run > 0.001) this.runPose(this.poses.run, speed)
    if (this.w.air > 0.001) this.airPose(this.poses.air, p.vy)
    if (this.w.roll > 0.001) this.rollPose(this.poses.roll)
    if (this.w.kite > 0.001) this.kitePose(this.poses.kite, t)

    // ---- Blend ----
    const o = this.out
    for (const k of KEYS) {
      let v = 0
      for (const s of STATES) if (this.w[s] > 0.001) v += this.poses[s][k] * this.w[s]
      o[k] = v / Math.max(1e-4, sum)
    }

    // ---- Overlays: landing, lane hop, bump, glance back ----
    o.sq += 0.16 * bell(span(this.landT, 0, 0.2)) - 0.1 * bell(span(this.takeT, 0, 0.22))
    if (p.mode === 'run' && p.hop !== 0 && p.hopK < 1) {
      const e = bell(p.hopK)
      const side = Math.abs(this.velLocal.x) > 0.5 ? Math.sign(this.velLocal.x) : -p.hop
      o.pz -= side * 0.34 * e
      o.hz += side * 0.16 * e
      o.y += 0.08 * e
      o.ay += 0.06 * e
      o.by += 0.06 * e
    }
    o.pz -= clamp(this.velLocal.x * 0.012, -0.15, 0.15) * (1 - this.w.stand)
    if (p.hit !== this.lastHit && p.hit === 'bonk') a.pull('wow')
    this.lastHit = p.hit
    let stars = 0
    if (p.hit === 'stumble') {
      const k = clamp(p.hitK)
      const s = smooth(k)
      o.rx -= Math.PI * 4 * s
      o.lx += Math.PI * 4 * s
      o.rz += 0.5 * bell(k)
      o.lz -= 0.5 * bell(k)
      o.px += 0.32 * bell(span(k, 0, 0.45))
      o.pz += 0.2 * Math.sin(k * Math.PI * 4) * (1 - k)
      o.hz += 0.22 * Math.sin(k * Math.PI * 5) * (1 - k)
      o.hx -= 0.25 * bell(k)
    } else if (p.hit === 'bonk') {
      const k = clamp(p.hitK)
      const recoil = bell(span(k, 0, 0.32))
      const wob = (1 - k) * smooth(span(k, 0.05, 0.25))
      o.px -= 0.5 * recoil
      o.y += 0.05 * recoil
      o.rz += 1.0 * recoil
      o.lz -= 0.9 * recoil
      o.hz += 0.28 * Math.sin(k * Math.PI * 7) * wob
      o.hx += 0.16 * Math.sin(k * Math.PI * 7 + 1.4) * wob
      o.pz += 0.1 * Math.sin(k * Math.PI * 5) * wob
      stars = smooth(span(k, 0.04, 0.16)) * (1 - smooth(span(k, 0.8, 1)))
    }
    const lb = clamp(p.lookBack)
    o.hy += 1.25 * lb
    o.py += 0.32 * lb
    o.hz += 0.12 * lb
    o.hx -= 0.08 * lb

    // ---- Onto the rig ----
    rig.body.position.set(0, RISE + o.y, o.z)
    rig.body.rotation.set(o.px, o.py, o.pz)
    const sy = 1 - o.sq
    const sxz = 1 / Math.sqrt(Math.max(0.5, sy))
    rig.body.scale.set(sxz, sy, sxz)
    rig.head.rotation.set(o.hx, o.hy, o.hz)
    rig.armL.rotation.set(o.lx, 0, o.lz)
    rig.armR.rotation.set(o.rx, 0, o.rz)
    // Keep the arched bamboo staff tilted nicely upward and outward so the lantern hangs clearly away from his wrist.
    this.lamp.root.rotation.set(-0.65 * o.lx, 0, -0.82 * (o.lz + 0.24))

    // Somersault roll, double-jump flip, or hanging from the dragon kite.
    rig.root.position.set(0, 0, 0)
    rig.root.rotation.set(0, 0, 0)
    rig.root.scale.setScalar(1)
    if (p.mode === 'run' && p.roll > 0) {
      const ang = Math.PI * 2 * (0.2 * smooth(p.roll) + 0.8 * p.roll)
      const k = this.w.roll
      const sc = 1 - BALL_SHRINK * k
      this.pivot(BALL, ang, 0, sc, sc * (BALL[1] + (BALL_R - BALL[1]) * k))
    } else if (p.mode === 'run' && p.air && (p.flip ?? 0) > 0) {
      const f = p.flip!
      const sc = 1 - BALL_SHRINK * 0.6 * Math.sin(Math.PI * f)
      this.pivot(BALL, Math.PI * 2 * smooth(f), 0, sc)
    } else if (this.w.kite > 0.01) {
      const k = this.w.kite
      const trail = -clamp(this.velLocal.z * 0.035, -0.5, 0.5)
      const side = clamp(-this.velLocal.x * 0.03, -0.4, 0.4)
      this.pivot(KITE_GRIP, k * (trail + 0.1 * Math.sin(t * 1.7)), k * (side + 0.16 * Math.sin(t * 2.1)))
    }

    this.legs(o)
    this.tailUpdate(dt, t, o, p)
    this.springs(dt)
    this.stars.visible = stars > 0.01
    if (this.stars.visible) {
      this.stars.scale.setScalar(stars)
      this.stars.rotation.set(0.25, t * 7, 0.1 * Math.sin(t * 5))
      this.stars.children.forEach((s, i) => s.rotation.set(0, -t * 7, t * 4 + i))
    }
    this.shadow.visible = p.mode === 'stand'
    this.lamp.light(p.flame)
    this.root.getWorldQuaternion(tq)
    this.lamp.wind.set(0, 0, -this.treadmill).applyQuaternion(tq)
    this.lamp.update(dt, t)
  }

  private pivot(c: V3, x: number, z: number, s = 1, cy = c[1] * s) {
    const r = this.rig.root
    r.rotation.set(x, 0, z)
    r.scale.setScalar(s)
    tv3.set(...c).multiplyScalar(s).applyEuler(r.rotation)
    r.position.set(c[0] * s - tv3.x, cy - tv3.y, c[2] * s - tv3.z)
  }

  /** Standing pose: lively monkey stance, lantern held out clearly on its bamboo staff, proud S-curled tail showing! */
  private readStand(s: Pose, dt: number, t: number) {
    const r = this.rig
    const a = this.actor
    s.y = r.body.position.y
    s.z = 0
    s.px = r.body.rotation.x + 0.04
    s.py = r.body.rotation.y
    s.pz = r.body.rotation.z
    s.sq = 1 - r.body.scale.y
    s.hx = r.head.rotation.x - 0.03
    s.hy = r.head.rotation.y
    s.hz = r.head.rotation.z
    // Free right arm relaxed out with playful monkey energy.
    s.rx = r.armR.rotation.x - 0.14
    s.rz = r.armR.rotation.z + 0.16
    // Left arm holds the bamboo lantern staff out and slightly forward (when his lantern is visible!).
    const hasLamp = this.lantern.visible ? 1 : 0
    const hold = (1 - clamp(a.armsUp * 2)) * hasLamp
    s.lx = r.armL.rotation.x * (1 - hold) - 0.52 * hold - 0.12 * (1 - hasLamp)
    s.lz = r.armL.rotation.z * (1 - hold) - 0.36 * hold - 0.16 * (1 - hasLamp)
    if (!a.busy && a.headTurn === 0) s.hy += 0.28 * Math.sin(t * 0.43) * Math.sin(t * 0.19 + 1)

    const p = this.root.position
    const moved = dt > 0 ? Math.hypot(p.x - this.standLast.x, p.z - this.standLast.z) / dt : 0
    this.standLast.copy(p)
    const walk = a.busy && moved > 0.15 && moved < 8 ? 1 : 0
    this.walkPhase += (walk - this.walkPhase) * damp(dt, 10)
    const w = this.walkPhase
    const step = clamp(moved / 11, 0.03, 0.09) * w
    const phi = t * 11
    // Slight natural monkey stance width at the feet!
    s.ax = 0.016
    s.bx = 0.016
    s.az = 0.01 + step * Math.cos(phi)
    s.bz = 0.01 - step * Math.cos(phi)
    s.ay = 0.05 * w * Math.max(0, -Math.sin(phi))
    s.by = 0.05 * w * Math.max(0, Math.sin(phi))
    s.ap = -0.3 * w * Math.max(0, -Math.sin(phi))
    s.bp = -0.3 * w * Math.max(0, Math.sin(phi))
    // Big proud S-curled monkey tail sweeping well out past his right arm (+x) and curling up to shoulder height!
    s.tp = -0.18
    s.ty = -1.32
    s.tc = 0.66
    s.tw = 0.30
  }

  private runPose(s: Pose, speed: number) {
    const phi = this.phase
    const S = STRIDE.stride * clamp(speed / 9, 0.6, 1.3)
    const lift = 0.11 + 0.03 * clamp((speed - 8) / 3)
    const mid = phi - Math.PI * 0.36
    const [az, ay, ap] = runFoot(phi, S, lift)
    const [bz, by, bp] = runFoot(phi + Math.PI, S, lift)
    s.ax = 0.012
    s.bx = 0.012
    s.az = az
    s.ay = ay
    s.ap = ap
    s.bz = bz
    s.by = by
    s.bp = bp
    s.y = STRIDE.bounce * Math.sin(mid) ** 2
    s.z = -0.01
    s.sq = 0.07 * Math.abs(Math.cos(mid)) ** 6
    s.px = STRIDE.lean
    s.py = -0.12 * Math.cos(phi + 0.3)
    s.pz = 0.045 * Math.sin(phi)
    s.hx = -STRIDE.lean * 0.55 + 0.06 * Math.sin(2 * mid)
    s.hy = 0.1 * Math.cos(phi + 0.3)
    s.hz = -0.03 * Math.sin(phi)
    const arms = STRIDE.arms
    s.rx = -arms * Math.cos(phi - 0.25) - 0.15
    s.rz = 0.28 + 0.1 * Math.sin(phi)
    // Lantern held out high to his side where the chase camera clearly sees the glowing red lantern!
    s.lx = -0.35 + 0.12 * arms * Math.cos(phi - 0.25)
    s.lz = -1.05 + 0.08 * Math.sin(2 * phi)
    // Sweeps out sideways to his free side (opposite the lantern!) in a whipping S-curve so the chase camera sees both lantern and cream-tipped tail!
    s.tp = -0.34
    s.ty = -0.68
    s.tc = 0.36
    s.tw = 1.15
  }

  private airPose(s: Pose, vy: number) {
    const k = clamp(vy / 5, -1, 1)
    const up = smooth(Math.max(0, k))
    const down = smooth(Math.max(0, -k))
    const top = 1 - up - down
    s.ax = 0.016
    s.bx = 0.016
    s.az = 0.01 * up + 0.0 * top + 0.05 * down
    s.ay = 0.13 * up + 0.14 * top - 0.05 * down
    s.ap = 0.5 * up + 0.6 * top - 0.3 * down
    s.bz = -0.07 * up - 0.02 * top - 0.02 * down
    s.by = 0.07 * up + 0.13 * top - 0.04 * down
    s.bp = 0.9 * up + 0.6 * top - 0.3 * down
    s.y = 0.02 * up
    s.z = 0
    s.sq = -0.07 * up + 0.03 * top
    s.px = -0.08 * up + 0.22 * top + 0.12 * down
    s.py = 0
    s.pz = 0
    s.hx = -0.28 * up - 0.05 * top + 0.12 * down
    s.hy = 0
    s.hz = 0
    s.rx = -0.5 * up - 0.6 * top - 0.25 * down
    s.rz = 2.3 * up + 1.0 * top + 1.15 * down
    s.lx = -0.5 * up - 0.5 * top - 0.2 * down
    s.lz = -1.35 * up - 0.95 * top - 1.05 * down
    s.tp = -0.55 * up - 0.25 * top + 0.4 * down
    s.ty = 0
    s.tc = 0.45
    s.tw = 0.35
  }

  private rollPose(s: Pose) {
    s.y = -0.06
    s.z = -0.06
    s.px = 0.75
    s.py = 0
    s.pz = 0
    s.sq = 0.06
    s.hx = 0.8
    s.hy = 0
    s.hz = 0
    s.rx = -1.75
    s.rz = 0.12
    s.lx = -1.75
    s.lz = -0.12
    s.ax = 0.014
    s.bx = 0.014
    s.az = 0.1
    s.bz = 0.1
    s.ay = 0.16
    s.by = 0.16
    s.ap = 0.5
    s.bp = 0.5
    s.tp = 0.9
    s.ty = 0
    s.tc = 0.7
    s.tw = 0
  }

  private kitePose(s: Pose, t: number) {
    s.y = 0
    s.z = 0
    s.px = -0.05
    s.py = 0.1 * Math.sin(t * 0.8)
    s.pz = 0
    s.sq = -0.04
    s.hx = -0.32
    s.hy = 0.22 * Math.sin(t * 0.7)
    s.hz = 0.05 * Math.sin(t * 1.3)
    s.rx = -0.12
    s.rz = 2.9
    s.lx = -0.35
    s.lz = -0.6
    s.ax = 0.014
    s.bx = 0.014
    s.az = 0.06 * Math.sin(t * 4.2)
    s.bz = -0.06 * Math.sin(t * 4.2)
    s.ay = -0.03 + 0.03 * Math.max(0, Math.sin(t * 4.2))
    s.by = -0.03 + 0.03 * Math.max(0, -Math.sin(t * 4.2))
    s.ap = 0.5
    s.bp = 0.5
    s.tp = -1.15
    s.ty = 0.2
    s.tc = 0.5
    s.tw = 0.5
  }

  /** Two-bone legs from his hips to his feet, knees angled slightly outward & forward for an agile monkey stance. */
  private legs(o: Pose) {
    const b = this.rig.body
    tm.compose(b.position, b.quaternion, b.scale)
    for (let i = 0; i < 2; i++) {
      const s = i === 0 ? -1 : 1
      const hip = tv.set(s * HIP[0], HIP[1], HIP[2]).applyMatrix4(tm)
      const fx = i === 0 ? o.ax : o.bx
      const fy = i === 0 ? o.ay : o.by
      const fz = i === 0 ? o.az : o.bz
      const pitch = i === 0 ? o.ap : o.bp
      const foot = tv2.set(hip.x + s * fx, fy + 0.032, hip.z + fz)
      const d = tv3.subVectors(foot, hip)
      let len = d.length()
      const max = this.thigh + this.shin - 0.003
      if (len > max) {
        d.multiplyScalar(max / len)
        len = max
      }
      const T = this.thigh
      const Sh = this.shin
      const alongLen = (T * T - Sh * Sh + len * len) / (2 * len)
      const h = Math.sqrt(Math.max(0, T * T - alongLen * alongLen))
      const dir = d.clone().normalize()
      const fwd = KNEE.clone().addScaledVector(dir, -dir.dot(KNEE))
      if (fwd.lengthSq() < 1e-4) fwd.set(0, 1, 0)
      fwd.normalize()
      const knee = hip.clone().addScaledVector(dir, alongLen).addScaledVector(fwd, h)
      // Subtle outward monkey knee bow!
      knee.x += s * 0.022
      const end = hip.clone().add(d)
      const top = tv4.set(s * HIP[0] * 0.9, HIP[1] + LEG_IN, HIP[2]).applyMatrix4(tm)
      const mid = tv5.copy(knee).multiplyScalar(2).addScaledVector(top, -0.5).addScaledVector(end, -0.5)
      const leg = this.legHose[i]
      for (let j = 0; j <= LEG_ROWS; j++) {
        const u = j / LEG_ROWS
        const v = 1 - u
        leg.pts[j].set(0, 0, 0).addScaledVector(top, v * v).addScaledVector(mid, 2 * u * v).addScaledVector(end, u * u)
      }
      leg.skin(LEG_R[0], LEG_R[1])
      this.feet[i].position.copy(end)
      this.feet[i].rotation.set(pitch, -s * 0.1, 0)
    }
  }

  /** Whippy S-curved tail with lag and wave propagation. */
  private tailUpdate(dt: number, t: number, o: Pose, p: RunPose) {
    const n = TAIL.length
    const wave = this.w.run + this.w.air > 0.5 ? this.phase : t * 2.2
    const sideLag = clamp(-this.velLocal.x * 0.045, -0.7, 0.7)
    const upLag = clamp(-this.vel.y * 0.05, -0.5, 0.5) * (p.mode === 'stand' ? 0.3 : 1)
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1)
      // S-curve inflection in standing pose: rises out, dips gently mid-tail, then curls proudly up at the cream tip!
      const sCurve = this.w.stand * (i < 3 ? 0.14 : -0.05)
      const tp = (i === 0 ? o.tp + upLag : 0) + o.tc * CURL[i] + sCurve
      const ty = (i === 0 ? o.ty + sideLag : 0) + o.tw * (0.09 + 0.12 * f) * Math.sin(wave - i * 0.65)
      const s = this.tailA[i]
      const k = this.tailFresh ? 1 : damp(dt, 32 / (1 + 0.45 * i))
      s.p += (tp - s.p) * k
      s.y += (ty - s.y) * k
      this.tailP[i] = s.p
      this.tailY[i] = s.y
    }
    this.tailFresh = false
    this.tail.set(this.tailP, this.tailY)
  }

  /** Ears and windswept hair crest on springs: they flop and bounce with every step and hop! */
  private springs(dt: number) {
    if (dt <= 0) return
    const h = this.rig.head.getWorldPosition(tv)
    const v = tv2.subVectors(h, this.headLast).multiplyScalar(1 / dt)
    if (v.lengthSq() > 900) v.set(0, 0, 0)
    const accY = (v.y - this.headVel.y) / dt
    this.headAcc += (clamp(accY, -60, 60) - this.headAcc) * damp(dt, 40)
    this.headVel.copy(v)
    this.headLast.copy(h)
    const n = Math.min(4, Math.ceil(dt / (1 / 120)))
    const step = dt / n
    for (let k = 0; k < n; k++) {
      for (const e of this.ear) {
        e.v += (-170 * e.a - 9 * e.v + this.headAcc * 0.55) * step
        e.a = clamp(e.a + e.v * step, -0.45, 0.6)
      }
      const cr = this.crestA
      cr.v += (-145 * cr.a - 7.5 * cr.v + this.headAcc * 0.45) * step
      cr.a = clamp(cr.a + cr.v * step, -0.5, 0.6)
    }
    this.head.ears[0].rotation.z = this.ear[0].a
    this.head.ears[1].rotation.z = -this.ear[1].a
    this.head.crest.rotation.x = -0.16 * clamp(this.vel.length() / 10) - this.crestA.a
  }
}
