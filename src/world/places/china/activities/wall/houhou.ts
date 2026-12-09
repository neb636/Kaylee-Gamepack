// Hou Hou in 3D: the golden snub-nosed monkey from China's 2D puppet (puppets/HouHou.tsx), on the chibi rig
// (engine3d/characters/animal.ts, his look in characters/looks.ts), carrying Ye Ye's lantern. He is a film actor
// (`actor`: engine3d/characters/actor.ts) on the same rig, so a film can place him, walk him, hop him, wave and pull faces,
// and his mouth moves with his voice. The world hands him a pose every frame (`RunPose`) and he eases into it.
//
// What the rig has no shape for is built here: his face (the sky-blue mask in a cream ring, the snub nose on a cream
// muzzle, brown brows, drawn from the puppet's own shapes and lying flush on a wide head), his fluffy Monkey-King look
// (a full golden cheek ruff in two tones, a swept-up five-spike crest with a sun-gold middle, and the golden circlet
// with its swirls and red bead), pink-lined ears that flop on springs, legs that really run (two bones
// inside, one smooth tube outside: no joints to see), a long tail on a chain of segments that streams and whips with a
// cream puff at its tip, Ye
// Ye's red paper lantern on its stick (it swings on a real pendulum and glows with the flame), and little dizzy stars
// for a bonk. Ye Ye's head is built here too (yeye.ts).
//
// The run is Subway Surfers fast: a bouncy chibi scamper whose stride follows his speed, arms pumping, the tail streaming
// behind; a lean and a skip across lanes; a tuck going up and legs reaching down to land; a somersault in a tight ball
// that stays under the banners; a windmill stumble; a silly bonk with stars (never sad, never hurt); hanging from the
// dragon kite by one hand. Each pose is a set of numbers; the ones he's in are blended by weights that ease, so he flows
// from one into the next. The run's feel is on knobs (`?feel=1`).
import { AdditiveBlending, Box3, BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, Euler, Group, Matrix4, Mesh, MeshBasicMaterial, QuadraticBezierCurve3, Quaternion, ShaderMaterial, SphereGeometry, TubeGeometry, Vector3, type Object3D } from 'three'
import { bell, clamp, damp, smooth, span } from '../../../../../sdk'
import { knobs } from '../../../../kit/knobs'
import { FilmActor } from '../../../../engine3d/characters/actor'
import type { Rig } from '../../../../engine3d/characters/animal'
import { raccoonTummy } from '../../../../engine3d/characters/raccoon'
import type { Bag } from '../../../../engine3d/dispose'
import { bake, merge, P, solid, solidMix, type PartOpts, type V3 } from '../../../../engine3d/geo'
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
/** To the top of his head (not counting the tuft): the rig's 0.92 m, on legs a little longer than its stubs. */
export const MONKEY_HEIGHT = 0.95
/** His body sits this much higher than the rig's, on two-bone legs instead of the stubs. */
const RISE = 0.04
/** His hips (body-local, the -x one; the other mirrored). */
const HIP: V3 = [0.085 * H, 0.17 * H, 0.004 * H]
/** Where the hand holding the kite string is (root-local, the rig facing +z), hanging from the dragon kite in 'kite'. */
export const KITE_GRIP: V3 = [0.125, 0.62, -0.045]
/** The middle of the ball he rolls up into (root-local): the somersault turns about it. */
const BALL: V3 = [0, 0.34, 0.29]
/** ...and its radius (he shrinks a little into it, so the whole somersault stays under a banner at 0.68 m). */
const BALL_R = 0.39
const BALL_SHRINK = 0.2

const tv = new Vector3()
const tv2 = new Vector3()
const tv3 = new Vector3()
const tv4 = new Vector3()
const tv5 = new Vector3()
const tq = new Quaternion()
const tm = new Matrix4()
const UP = new Vector3(0, 1, 0)
const DOWN = new Vector3(0, -1, 0)
/** Where knees bend toward: forward, and up when the feet come up in front (a tuck). */
const KNEE = new Vector3(0, 0.7, 1).normalize()

// ---------------------------------------------------------------- shapes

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

/** The puppet's face shapes (puppets/HouHou.tsx, viewBox units): the cream ring and the sky-blue mask inside it. */
const FACE_RING = 'M200 114 C188 96 160 92 138 102 C108 116 94 148 98 180 C102 220 146 250 200 250 C254 250 298 220 302 180 C306 148 292 116 262 102 C240 92 212 96 200 114Z'
const MASK = 'M200 134 C188 118 164 114 146 122 C122 134 112 156 114 180 C118 212 152 234 200 234 C248 234 282 212 286 180 C288 156 278 134 254 122 C236 114 212 118 200 134Z'

/** How the head ball is squashed: wide and a little low, like the puppet's (rx 128, ry 100). */
export const MONKEY_HEAD: V3 = [1.1, 0.95, 1.0]
const S = MONKEY_HEAD
/** How big the puppet's face is drawn on the 3D head. */
const FACE_K = 0.9
/** How far the brows sit above the puppet's (viewBox units). */
const BROW_UP = 8

/** A puppet point (viewBox) to the head's face, in head radii from the head's middle. `xs` widens it like the puppet
 *  widens its face ring (scale 1.08 about x 200). */
const fromPuppet = (x: number, y: number, xs = 1): [number, number] => [((x - 200) / 128) * xs * S[0] * FACE_K, (-(y - 150) / 100) * S[1] * FACE_K]

/** An SVG path of cubic curves (M ... C ... Z) as points. */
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

/** How far a shape reaches from (cx, cy) at each angle (the shape must be star-shaped around it). */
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
      // Ray (cx, cy) + t (dx, dy) against the edge a + s (b - a).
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

/** A flat patch lying on the head (the face ring, the mask, blush): it spreads from (cx, cy) (head radii from the
 *  head's middle, seen from the front) out to `radius(angle)`, `off` radii above the fur, so its edge follows a ring. */
function patch(R: number, hc: number, color: string, cx: number, cy: number, radius: (a: number) => number, off: number) {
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

/** A monkey face's paint: Hou Hou's, or Ye Ye's paler one. */
export interface MonkeyPaint {
  fur: string
  cream: string
  sky: string
  skyShade: string
  brown: string
  blush: string
}

/** The head built in place of the rig's: what moves on its own. */
export interface MonkeyHead {
  /** The ears, each on a pivot where it meets the head (they flop: rotation.z, + = down for both). */
  ears: [Group, Group]
  /** The tuft on top, pivoting at its root (rotation.x, + = back). */
  tuft: Group
  /** The brows (lifted by position.y), when the face has them. */
  brows: Group | null
  /** The middle of the head (head-local y) and the radius. */
  center: number
  R: number
  /** A point on the face (head-local meters) under a point of the 2D puppet's drawing (HouHou.tsx's 400-wide art),
   *  `lift` m out from the skin. */
  onFace(px: number, py: number, lift?: number): V3
  /** The bottom of the muzzle, under the mouth (head-local meters): where Ye Ye's beard grows from. */
  chin: V3
}

/** How a monkey's head differs from Ye Ye's (the old way: the whole ruff, rosy cheeks, a darker blue under the muzzle). */
export interface MonkeyHeadOpts {
  /** The puppet's brown brows (Ye Ye has bushy white ones of his own). */
  brows?: boolean
  /** How big the ruff's tufts are (1). */
  ruff?: number
  /** A small, quiet ruff: the tufts above the ears, and a few short ones along the jaw that stay clear of the ears. */
  ruffSmall?: boolean
  /** No rosy cheeks. */
  noBlush?: boolean
  /** No darker blue under the muzzle: one plain sky-blue mask. */
  noShade?: boolean
}

/** Takes the rig's monkey head off and builds the puppet's in its place, on the same head pivot: the rig's eyes and
 *  mouth stay (they blink and talk) and move onto the new face. `brows`: the puppet's brown brows (Ye Ye has bushy
 *  white ones of his own). */
export function monkeyHead(rig: Rig, bag: Bag, c: MonkeyPaint, opts: MonkeyHeadOpts = {}): MonkeyHead {
  const { R, headY } = rig.face
  /** (The head ball sits a little higher than the rig's, so the eyes are low on the face like the puppet's.) */
  const hc = headY + 0.1 * R
  const at = (x: number, y: number, z: number): V3 => [x * R, hc + y * R, z * R]
  rig.head.remove(rig.head.children[0])
  const lined: BufferGeometry[] = [P.sphere(R, c.fur, { at: at(0, 0, 0), scale: S }, 48)]
  const plain: BufferGeometry[] = []

  // The face: the cream ring, the sky-blue mask, a darker blue under it, rosy cheeks.
  const ring = pathPoints(FACE_RING, (x, y) => fromPuppet(x, y, 1.08))
  const mask = pathPoints(MASK, (x, y) => fromPuppet(x, y, 1.08))
  plain.push(patch(R, hc, c.cream, 0, -0.2, reach(ring, 0, -0.2), 0.006))
  plain.push(patch(R, hc, c.sky, 0, -0.24, reach(mask, 0, -0.24), 0.012))
  if (!opts.noShade) plain.push(patch(R, hc, c.skyShade, 0, -0.6, oval(0.5, 0.13), 0.016))
  if (!opts.noBlush)
    for (const s of [-1, 1]) {
      const [bx, by] = fromPuppet(200 + s * 74, 208)
      plain.push(patch(R, hc, c.blush, bx, by, oval(0.17, 0.105), 0.022))
    }
  // The cream muzzle with the snub nose on top of it (sky blue, two nostrils), like the puppet's.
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
  // The mouth (the rig's, moved onto the muzzle under the nose).
  const [, sy] = fromPuppet(200, 216)
  for (const m of [rig.mouth, rig.talk]) m.position.set(0, hc + sy * R, (muzzleZ(sy) + 0.008) * R)
  rig.face.mouth = [0, hc + sy * R, (muzzleZ(sy) + 0.008) * R]
  // The eyes (the rig's): low on the face, sitting on the mask.
  const [ex, ey] = fromPuppet(242, 168)
  const eyeX = rig.face.R * 0.36
  const was = rig.eyes.position.y
  rig.eyes.position.y = hc + ey * R
  const surf = Math.sqrt(1 - (eyeX / R / S[0]) ** 2 - (ey / S[1]) ** 2) * S[2]
  const old = Math.sqrt(1 - (eyeX / R) ** 2 - ((was - rig.face.headY) / R) ** 2) + 0.04
  rig.eyes.position.z = (surf + 0.005 - old) * R
  void ex

  // The golden cheek ruff: soft tufts fanning out round the lower half of the head, framing the face (Hou Hou's is
  // small: the tufts above his ears, and short ones along his jaw, none over his ears).
  const ruff = opts.ruff ?? 1
  const cheek: [number, number, number][] = opts.ruffSmall
    ? [
        [46, 0.22, 0.17],
        [27, 0.29, 0.19],
        [-36, 0.17, 0.13],
        [-52, 0.19, 0.14],
        [-67, 0.16, 0.12],
      ]
    : [
        [28, 0.24, 0.17],
        [6, 0.33, 0.2],
        [-18, 0.37, 0.21],
        [-42, 0.34, 0.2],
        [-64, 0.25, 0.17],
      ]
  for (const s of [-1, 1]) {
    for (const [deg, len, w] of cheek) {
      const a = (deg * Math.PI) / 180
      const x = s * Math.cos(a) * S[0] * 0.86
      const y = Math.sin(a) * S[1] * 0.86
      lined.push(tuftAt(c.fur, at(x, y, 0.08), [s * Math.cos(a - 0.12) * 1.0, Math.sin(a - 0.12), 0.15], len * R * ruff, w * R * ruff, 0.7, 0.6))
    }
  }

  // Big round ears low on the sides, cream inside, each on its own pivot (they flop).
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

  // The tuft on top: three flicks of fur, the middle one tallest, leaning back a little.
  const tuft = new Group()
  tuft.position.set(...at(0.02, 0.84, 0.18))
  const flick = (x: number, len: number, lean: number) => furTuft(c.fur, { at: [x * R + Math.sin(lean) * len * 0.42, Math.cos(lean) * len * 0.42, -0.06 * R], rot: [-0.35, 0, -lean], scale: [0.15 * R, len / 2, 0.15 * R] }, 0.78, 0.6)
  tuft.add(solid(merge([flick(-0.13, 0.3 * R, -0.5), flick(0.02, 0.42 * R, 0.05), flick(0.16, 0.28 * R, 0.55)]), bag, 2.5))
  rig.head.add(tuft)

  // The brows: brown arcs over the eyes, like the puppet's.
  let brows: Group | null = null
  if (opts.brows !== false) {
    brows = new Group()
    for (const s of [-1, 1]) {
      // (A little higher than the puppet's, clear of his eyes.)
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
  // (The new head goes first, where the rig's was.)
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

// ---------------------------------------------------------------- Hou Hou's own head

/**
 * Hou Hou's head, built from scratch on the rig's head pivot (Ye Ye keeps the shared `monkeyHead`): the same sky-blue
 * snub-nosed mask as the 2D puppet's, but a fluffy little Monkey King — a big golden cheek ruff, a swept-up five-spike
 * crest with a sun-gold middle, pink-lined ears, rosy cheeks on the cream ring, bigger eyes, and the golden circlet
 * with its two swirls and a red bead. The rig's eyes and mouth move onto the face (they still blink and talk).
 */
export function houHouHead(rig: Rig, bag: Bag): MonkeyHead {
  const { R, headY } = rig.face
  const hc = headY + 0.1 * R
  const at = (x: number, y: number, z: number): V3 => [x * R, hc + y * R, z * R]
  rig.head.remove(rig.head.children[0])
  const lined: BufferGeometry[] = [P.sphere(R, C.monkeyFur, { at: at(0, 0, 0), scale: S }, 48)]
  const plain: BufferGeometry[] = []

  // The face: the cream ring, the sky-blue mask, a pale sheen across its brow, rosy cheeks out on the cream.
  const ring = pathPoints(FACE_RING, (x, y) => fromPuppet(x, y, 1.08))
  const mask = pathPoints(MASK, (x, y) => fromPuppet(x, y, 1.08))
  plain.push(patch(R, hc, C.monkeyCream, 0, -0.2, reach(ring, 0, -0.2), 0.006))
  plain.push(patch(R, hc, C.monkeySky, 0, -0.24, reach(mask, 0, -0.24), 0.012))
  plain.push(patch(R, hc, C.monkeySkySheen, 0, 0.04, oval(0.44, 0.11), 0.016))
  for (const s of [-1, 1]) {
    const [bx, by] = fromPuppet(200 + s * 86, 204)
    plain.push(patch(R, hc, C.monkeyBlush, bx, by, oval(0.17, 0.11), 0.02))
  }
  // The cream muzzle with the snub nose on top of it (sky blue, two nostrils), a touch bigger than the old one.
  const [, my] = fromPuppet(200, 208)
  const headZ = (y: number) => Math.sqrt(1 - (y / S[1]) ** 2) * S[2]
  const mr: V3 = [0.4, 0.29, 0.2]
  const mz = headZ(my) + 0.1 - mr[2]
  lined.push(P.sphere(mr[0] * R, C.monkeyCream, { at: at(0, my, mz), scale: [1, mr[1] / mr[0], mr[2] / mr[0]] }, 32))
  const muzzleZ = (y: number) => mz + mr[2] * Math.sqrt(Math.max(0, 1 - ((y - my) / mr[1]) ** 2))
  const [, ny] = fromPuppet(200, 192)
  const nz = muzzleZ(ny) + 0.012
  lined.push(P.sphere(0.15 * R, C.monkeySky, { at: at(0, ny, nz), scale: [1, 0.72, 0.55] }, 24))
  for (const s of [-1, 1]) plain.push(P.sphere(0.028 * R, C.monkeyBrown, { at: at(s * 0.052, ny - 0.012, nz + 0.075), scale: [1, 0.8, 0.45] }, 10))
  // The mouth (the rig's, moved onto the muzzle under the nose).
  const [, sy] = fromPuppet(200, 216)
  for (const m of [rig.mouth, rig.talk]) m.position.set(0, hc + sy * R, (muzzleZ(sy) + 0.008) * R)
  rig.face.mouth = [0, hc + sy * R, (muzzleZ(sy) + 0.008) * R]
  // The eyes (the rig's): low on the face, sitting on the mask, and bigger than the rig's (the blink owns the group's
  // scale.y, so each eye grows in place).
  const [, ey] = fromPuppet(242, 168)
  const eyeX = rig.face.R * 0.36
  const was = rig.eyes.position.y
  rig.eyes.position.y = hc + ey * R
  const surf = Math.sqrt(1 - (eyeX / R / S[0]) ** 2 - (ey / S[1]) ** 2) * S[2]
  const old = Math.sqrt(1 - (eyeX / R) ** 2 - ((was - rig.face.headY) / R) ** 2) + 0.04
  rig.eyes.position.z = (surf + 0.005 - old) * R
  // Bigger eyes: the eye cluster grows about its own middle. (A plain scale on the merged eye parts would also grow
  // their baked depth and push them off the mask; the blink owns the group's scale.y, so each part grows in place.)
  const EYE_K = 1.22
  const eb = new Box3()
  for (const ch of rig.eyes.children)
    ch.traverse((o) => {
      const geo = (o as Mesh).geometry as BufferGeometry | undefined
      if (!geo) return
      geo.computeBoundingBox()
      eb.union(geo.boundingBox!)
    })
  const ec = eb.getCenter(new Vector3())
  for (const ch of rig.eyes.children) {
    ch.scale.multiplyScalar(EYE_K)
    ch.position.addScaledVector(ec, 1 - EYE_K)
  }

  // The golden cheek ruff, full and fluffy: two rings of tufts fanning round the face, alternating fur and a deeper
  // gold so it reads as layers, all clear of the ears.
  const cheek: [number, number, number][] = [
    [54, 0.24, 0.16],
    [34, 0.34, 0.2],
    [12, 0.4, 0.22],
    [-12, 0.42, 0.23],
    [-34, 0.38, 0.21],
    [-54, 0.3, 0.17],
    [-72, 0.22, 0.14],
  ]
  for (const s of [-1, 1]) {
    cheek.forEach(([deg, len, w], i) => {
      const a = (deg * Math.PI) / 180
      const x = s * Math.cos(a) * S[0] * 0.88
      const y = Math.sin(a) * S[1] * 0.88
      lined.push(tuftAt(i % 2 ? C.monkeyShade : C.monkeyFur, at(x, y, 0.06), [s * Math.cos(a - 0.14), Math.sin(a - 0.14), 0.18], len * R, w * R, 0.72, 0.58))
    })
  }

  // Big round ears low on the sides, warm pink inside, each on its own pivot (they flop).
  const ears = [-1, 1].map((s) => {
    const g = new Group()
    g.position.set(...at(s * 0.97, -0.1, -0.02))
    const turn: V3 = [0, s * 0.72, 0]
    const ear = solidMix(
      [P.sphere(0.4 * R, C.monkeyFur, { at: [s * 0.2 * R, 0, 0], rot: turn, scale: [1, 1.12, 0.42] }, 28)],
      [P.sphere(0.25 * R, C.monkeyEarPink, { at: [s * 0.24 * R, -0.01 * R, 0.11 * R], rot: turn, scale: [1, 1.15, 0.3] }, 20)],
      bag,
      2.5,
    )
    g.add(ear)
    rig.head.add(g)
    return g
  }) as [Group, Group]

  // The crest on top: five flicks swept up and back, the tall middle one sun-gold.
  const tuft = new Group()
  tuft.position.set(...at(0.02, 0.8, 0.14))
  const flick = (x: number, len: number, lean: number, color: string) =>
    furTuft(color, { at: [x * R + Math.sin(lean) * len * 0.42, Math.cos(lean) * len * 0.42, -0.05 * R], rot: [-0.34, 0, -lean], scale: [0.16 * R, len / 2, 0.16 * R] }, 0.78, 0.6)
  tuft.add(
    solid(
      merge([flick(-0.3, 0.28 * R, -0.85, C.monkeyFur), flick(-0.14, 0.42 * R, -0.4, C.monkeyFur), flick(0.02, 0.54 * R, 0.04, C.monkeyGold), flick(0.18, 0.4 * R, 0.48, C.monkeyFur), flick(0.32, 0.26 * R, 0.9, C.monkeyFur)]),
      bag,
      2.5,
    ),
  )
  rig.head.add(tuft)

  // The Monkey King's golden circlet: a band hugging the brow from ear to ear (a tube on the head's surface, dipping
  // at the front), two golden swirls and a red bead on it.
  const circlet = new Group()
  const bandPts: Vector3[] = []
  for (let i = 0; i <= 48; i++) {
    const a = -2.35 + (i / 48) * 4.7
    const y = 0.42 - 0.13 * Math.cos(a)
    const k = Math.sqrt(Math.max(0.2, 1 - (y / S[1]) ** 2))
    bandPts.push(new Vector3(Math.sin(a) * S[0] * k * 1.07 * R, hc + y * R, Math.cos(a) * S[2] * k * 1.07 * R))
  }
  const band = [bake(new TubeGeometry(new CatmullRomCurve3(bandPts), 64, 0.052 * R, 8, false), C.circletGold, {}, true)]
  const swirls: BufferGeometry[] = []
  for (const s of [-1, 1]) {
    const pts: Vector3[] = []
    const n = 40
    for (let i = 0; i <= n; i++) {
      const t = i / n
      const a = t * 2.2 * Math.PI * 2
      const r = 0.1 * R * t
      pts.push(new Vector3(s * (0.15 * R + r * Math.cos(a)), hc + 0.37 * R + r * Math.sin(a), 0.93 * R + 0.012 * R * t))
    }
    swirls.push(bake(new TubeGeometry(new CatmullRomCurve3(pts), 48, 0.017 * R, 6, false), C.circletGold, {}, true))
    swirls.push(P.sphere(0.019 * R, C.circletDeep, { at: [s * 0.15 * R, hc + 0.37 * R, 0.93 * R] }, 8))
  }
  swirls.push(P.sphere(0.038 * R, C.lanternRed, { at: [0, hc + 0.4 * R, 0.95 * R] }, 12))
  circlet.add(solidMix(band, swirls, bag, 2))
  rig.head.add(circlet)

  // The brows: brown arcs over the eyes, like the puppet's.
  const brows = new Group()
  for (const s of [-1, 1]) {
    const pts = [fromPuppet(200 + s * 60, 143 - BROW_UP), fromPuppet(200 + s * 43, 131 - BROW_UP), fromPuppet(200 + s * 26, 141 - BROW_UP)].map(([x, y]) => {
      const z = Math.sqrt(Math.max(0, 1 - (x / S[0]) ** 2 - (y / S[1]) ** 2)) * S[2] + 0.03
      return new Vector3(x * R, hc + y * R, z * R)
    })
    const tube = new TubeGeometry(new QuadraticBezierCurve3(pts[0], pts[1], pts[2]), 12, 0.035 * R, 8, false)
    brows.add(solidMix([], [bake(tube, C.monkeyBrown, {}, true), ...[pts[0], pts[2]].map((p) => P.sphere(0.035 * R, C.monkeyBrown, { at: [p.x, p.y, p.z] }, 8))], bag, 0))
  }
  rig.head.add(brows)

  rig.head.add(solidMix(lined, plain, bag, 2.5))
  // (The new head goes first, where the rig's was.)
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

// ---------------------------------------------------------------- the lantern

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
  gl_FragColor = vec4(uColor, pow(vF, 2.4) * uK);
  #include <colorspace_fragment>
}`

/**
 * Ye Ye's lantern: a red paper lantern with gold caps and a tassel, hanging by a cord from the end of a bamboo stick.
 * `root` is where the hand holds the stick (the stick runs along `dir`); the lantern hangs from its tip on a pendulum
 * that swings as the hand moves (and trails back in the wind when he runs). The paper glows from inside and `flame`, a
 * soft warm glow round it, grows with `lit` (0 an ember .. 1 full).
 */
export class Lantern {
  readonly root = new Group()
  /** The warm glow inside and round the paper (the fireball leaps from here). */
  readonly flame: Mesh
  private tip = new Group()
  private swing = new Group()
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
    // The stick: bamboo, a node or two, a little knob at the end.
    const end = d.clone().multiplyScalar(opts.stick)
    const rot = along(d.x, d.y, d.z)
    this.root.add(
      solid(
        merge([
          P.cyl(0.011, 0.013, opts.stick, C.stick, { at: [end.x / 2, end.y / 2, end.z / 2], rot }, 8),
          ...[0.35, 0.7].map((k) => P.cyl(0.015, 0.015, 0.012, '#A0703F', { at: [end.x * k, end.y * k, end.z * k], rot }, 8)),
          P.sphere(0.016, '#A0703F', { at: [end.x, end.y, end.z] }, 8),
        ]),
        bag,
        1.5,
      ),
    )
    this.tip.position.copy(end)
    this.root.add(this.tip)
    this.tip.add(this.swing)
    const cord = 0.035
    const capH = 0.28 * s
    const cy = -(cord + capH + 1.1 * s)
    this.len = -cy
    // The cord, the gold caps, a hanging loop, gold bands round the paper, the tassel with its bead.
    this.swing.add(
      solid(
        merge([
          P.cyl(0.004, 0.004, cord, C.ink, { at: [0, -cord / 2, 0] }, 5),
          P.torus(0.1 * s, 0.028 * s, C.lanternGold, { at: [0, cy + 1.1 * s + capH + 0.08 * s, 0] }),
          P.cyl(0.55 * s, 0.62 * s, capH, C.lanternGold, { at: [0, cy + 1.1 * s + capH / 2 - 0.02 * s, 0] }, 14),
          P.cyl(0.62 * s, 0.55 * s, capH, C.lanternGold, { at: [0, cy - 1.1 * s - capH / 2 + 0.02 * s, 0] }, 14),
          P.torus(0.924 * s, 0.05 * s, C.lanternGold, { at: [0, cy + 0.42 * s, 0], rot: [Math.PI / 2, 0, 0] }),
          P.torus(0.924 * s, 0.05 * s, C.lanternGold, { at: [0, cy - 0.42 * s, 0], rot: [Math.PI / 2, 0, 0] }),
          P.sphere(0.09 * s, C.lanternGold, { at: [0, cy - 1.1 * s - capH + 0.03 * s, 0] }, 10),
          P.cyl(0.08 * s, 0.08 * s, 0.5 * s, C.lanternGold, { at: [0, cy - 1.1 * s - capH - 0.25 * s, 0] }, 6),
          P.cone(0.22 * s, 0.7 * s, C.lanternRed, { at: [0, cy - 1.1 * s - capH - 0.75 * s, 0], rot: [Math.PI, 0, 0] }, 10),
        ]),
        bag,
        1.5,
      ),
    )
    // The paper: brightest round its middle where the flame shines through, deeper red at the caps, ribs down it.
    const paper = P.sphere(s, C.lanternRed, { at: [0, cy, 0], scale: [1, 1.1, 1] }, 28)
    const pos = paper.attributes.position
    const col = paper.attributes.color
    const deep = new Color('#D42A3A')
    const bright = new Color('#FF9450')
    const rib = new Color('#B81E30')
    const cc = new Color()
    for (let i = 0; i < pos.count; i++) {
      const y = (pos.getY(i) - cy) / (1.1 * s)
      const lon = Math.atan2(pos.getZ(i), pos.getX(i))
      cc.copy(deep).lerp(bright, Math.max(0, 1 - y * y) ** 1.6)
      cc.lerp(rib, smooth(span(Math.cos(lon * 8), 0.86, 0.98)) * 0.7)
      col.setXYZ(i, cc.r, cc.g, cc.b)
    }
    this.paper = bag.add(new MeshBasicMaterial({ vertexColors: true }))
    const paperMesh = new Mesh(bag.add(paper), this.paper)
    const hull = makeHull(paper, 1.5)
    bag.add(hull.geometry)
    this.swing.add(paperMesh, hull)
    // The glow.
    this.glow = bag.add(new ShaderMaterial({ vertexShader: GLOW_VERT, fragmentShader: GLOW_FRAG, uniforms: { uColor: { value: new Color('#FF9A3A') }, uK: { value: 1 } }, transparent: true, depthWrite: false, blending: AdditiveBlending }))
    this.flame = new Mesh(bag.add(new SphereGeometry(1, 20, 14)), this.glow)
    this.flame.position.set(0, cy, 0)
    this.flame.scale.setScalar(2.4 * s)
    this.flame.renderOrder = 2
    this.swing.add(this.flame)
    this.light(1)
  }

  /** How bright the flame is: 0 an ember .. 1 full. */
  light(k: number) {
    this.lit = clamp(k)
    const g = 0.42 + 0.58 * this.lit
    this.paper.color.setRGB(g, g * (0.9 + 0.1 * this.lit), g * (0.9 + 0.1 * this.lit))
    this.glow.uniforms.uK.value = 0.1 + 0.4 * this.lit
    this.flame.scale.setScalar(this.size * (1.25 + 1.05 * this.lit))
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
    // The hand's velocity, and the lantern's: the air drags it back the way it moves through the air, and its swing
    // (how it moves against the hand) dies down.
    const tipV = tv3.subVectors(tip, this.tipLast).multiplyScalar(1 / dt)
    const n = Math.min(4, Math.ceil(dt / (1 / 60)))
    const h = dt / n
    for (let i = 0; i < n; i++) {
      tv2.copy(this.v).sub(this.wind).multiplyScalar(-0.5)
      tv2.y -= 9.8
      tv2.addScaledVector(tv4.subVectors(this.v, tipV), -2.4)
      this.v.addScaledVector(tv2, h)
      this.p.addScaledVector(this.v, h)
      // On its cord: always `L` from the tip (the hand moves through the step), never swung up past level-ish.
      tv4.copy(this.tipLast).lerp(tip, (i + 1) / n)
      tv2.subVectors(this.p, tv4)
      if (tv2.y > -0.25 * L) tv2.y = -0.25 * L
      tv2.normalize()
      this.p.copy(tv4).addScaledVector(tv2, L)
      // (No speed along the cord: only the swing and the hand's own.)
      tv5.subVectors(this.v, tipV)
      this.v.copy(tipV).add(tv5.addScaledVector(tv2, -tv5.dot(tv2)))
    }
    this.tipLast.copy(tip)
    tv2.subVectors(this.p, tip).normalize()
    this.tip.getWorldQuaternion(tq).invert()
    tv2.applyQuaternion(tq)
    this.swing.quaternion.setFromUnitVectors(DOWN, tv2)
    // (It turns a little on its cord.)
    this.spin = Math.sin(t * 0.9) * 0.4
    this.swing.rotateY(this.spin)
  }
  /** Starts it hanging straight down again (after a cut). */
  settle() {
    this.fresh = true
  }
}

/** Takes the rig's little standing legs (baked into its torso, engine3d/characters/animal.ts) away, keeping the round
 *  bottom of the body: every corner that isn't on the torso's capsule shrinks to a point inside it. */
function dropStubs(rig: Rig, H: number) {
  const r = 0.155 * H
  const lo = 0.29 * H
  const hi = 0.39 * H
  rig.body.children[0].traverse((o) => {
    const geo = (o as Mesh).geometry as BufferGeometry | undefined
    const pos = geo?.attributes.position
    if (!pos) return
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i)
      const dy = y - clamp(y, lo, hi)
      const d = Math.hypot(pos.getX(i), dy, pos.getZ(i))
      if (Math.abs(d - r) > 0.004 * H && y < 0.25 * H) pos.setXYZ(i, 0, 0.3 * H, 0)
    }
    pos.needsUpdate = true
    geo.computeBoundingSphere()
  })
}

// ---------------------------------------------------------------- poses

/** Everything a pose sets: the body (offset, turn, squash), the head, the arms, each foot (across from under its hip, up
 *  off the ground, forward of the hip, toe pitch) and the tail (lift, swing to the side, curl, whip). */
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
  // Up behind first (the heel kicks up), then the knee drives through and the foot reaches out to land.
  const z = off + (land - off) * (3 * s * s - 2 * s * s * s) + 0.35 * S * Math.sin(Math.PI * s) * s
  const y = lift * Math.sin(Math.PI * s ** 0.7)
  return [z, y, 0.9 * (1 - s) ** 2 - 0.35 * s * s]
}

/**
 * ONE smooth tube through a row of points (`pts`, moved every frame), its outline the same geometry drawn as an ink
 * hull: no beads, no rings where pieces meet. Its corners are moved on the CPU (a few hundred). `caps` closes each end
 * with a round dome, for an end that can show.
 */
export class Hose {
  readonly root = new Group()
  /** The points it runs through: set them, then `skin`. */
  readonly pts: Vector3[] = []
  private geo: BufferGeometry
  private n = new Vector3()
  private b = new Vector3()
  private tan = new Vector3()
  private c = new Vector3()
  private rows: number

  constructor(bag: Bag, color: string, readonly along: number, private ring = 10, private caps = 0, px = 2.5) {
    this.rows = along + 1 + 2 * caps
    const verts = this.rows * (ring + 1)
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array(verts * 3), 3))
    g.setAttribute('normal', new BufferAttribute(new Float32Array(verts * 3), 3))
    const index: number[] = []
    for (let j = 0; j < this.rows - 1; j++)
      for (let i = 0; i < ring; i++) {
        const a = j * (ring + 1) + i
        const b2 = a + ring + 1
        index.push(a, a + 1, b2, b2, a + 1, b2 + 1)
      }
    g.setIndex(index)
    this.geo = bag.add(g)
    const mesh = new Mesh(g, toon(color))
    const hull = new Mesh(g, outlineMaterial(px))
    hull.raycast = () => {}
    mesh.frustumCulled = hull.frustumCulled = false
    this.root.add(mesh, hull)
    for (let j = 0; j <= along; j++) this.pts.push(new Vector3())
  }

  /** Rings round the points, `r0` wide at the first and `r1` at the last, their frames carried along (no twisting). */
  skin(r0: number, r1: number) {
    const pos = this.geo.attributes.position as BufferAttribute
    const nor = this.geo.attributes.normal as BufferAttribute
    const { along, ring, caps } = this
    let row = 0
    const put = (center: Vector3, r: number, out: number) => {
      // (`out`: how far the surface leans along the tube here, -1 the first dome's tip .. 1 the last one's.)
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
      const r = r0 + (r1 - r0) * (j / along)
      // The first dome, from its tip in to the first ring.
      if (j === 0) for (let k = 0; k < caps; k++) {
        const th = ((k + 0.15) / caps) * (Math.PI / 2)
        put(this.c.copy(this.pts[0]).addScaledVector(this.tan, -r0 * Math.cos(th)), r0 * Math.sin(th), -Math.cos(th))
      }
      put(this.pts[j], r, 0)
      // ...and the last one, out to its tip.
      if (j === along) for (let k = caps - 1; k >= 0; k--) {
        const th = ((k + 0.15) / caps) * (Math.PI / 2)
        put(this.c.copy(this.pts[along]).addScaledVector(this.tan, r1 * Math.cos(th)), r1 * Math.sin(th), Math.cos(th))
      }
    }
    pos.needsUpdate = true
    nor.needsUpdate = true
  }
}

/**
 * A tail as ONE smooth tube (a `Hose`) through a chain of joints that a pose bends every frame. Segment i turns on the
 * one before it (`p` lifts it, `y` swings it to the side); the chain starts along -z.
 */
export class Tail {
  readonly root: Group
  private hose: Hose
  private tip: Group
  private puff = 1
  private joints: Vector3[]
  private lens: number[]
  private q = new Quaternion()
  private qe = new Quaternion()
  private e = new Euler(0, 0, 0, 'YXZ')

  constructor(bag: Bag, color: string, lens: number[], private r0: number, private r1: number, tip?: { color: string; puff: number }) {
    this.lens = lens
    this.joints = Array.from({ length: lens.length + 1 }, () => new Vector3())
    this.hose = new Hose(bag, color, 30)
    this.root = this.hose.root
    this.puff = tip?.puff ?? 1
    this.tip = solid(P.sphere(1, tip?.color ?? color, {}, 14), bag, 2.5)
    this.root.add(this.tip)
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
    // Points along a Catmull-Rom curve through the joints.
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
      for (const c of ['x', 'y', 'z'] as const) out[c] = 0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3)
    }
    this.hose.skin(this.r0, this.r1)
    this.tip.position.copy(pts[along])
    this.tip.scale.setScalar(this.r1 * this.puff)
  }
}

// ---------------------------------------------------------------- Hou Hou

/** His legs: how many rings each tube has, how wide it is at the hip and the ankle, and how far up inside his body it
 *  starts (so it comes out of his round bottom with no edge). */
const LEG_ROWS = 18
const LEG_R = [0.064 * H, 0.05 * H]
const LEG_IN = 0.05 * H
/** His tail: segment lengths and radii, root to tip (the first one starts inside his body). */
const TAIL = [0.11, 0.068, 0.064, 0.06, 0.056, 0.052, 0.046, 0.04]
/** How much of a pose's curl each joint takes: a gentle bend, tightening into a curl at the tip (like the puppet's). */
const CURL = [0, 0.25, 0.35, 0.45, 0.55, 0.75, 1.0, 1.2]

export class HouHou {
  /** The film actor on his rig: films place, walk, hop, wave and pull faces with him; his mouth moves with 'houhou'. */
  readonly actor: FilmActor
  /** Where he stands and which way he faces (the rig faces +z): the actor's root, so the world and films move the same
   *  thing. */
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
  private head: MonkeyHead
  private t = 0
  private phase = 0
  private w: Record<State, number> = { stand: 1, run: 0, air: 0, roll: 0, kite: 0 }
  private poses: Record<State, Pose> = { stand: new Pose(), run: new Pose(), air: new Pose(), roll: new Pose(), kite: new Pose() }
  private out = new Pose()
  private legHose: Hose[] = []
  private feet: Group[] = []
  private thigh = 0.09
  private shin = 0.09
  private tail: Tail
  private tailA: { p: number; y: number }[] = []
  private tailP: number[] = TAIL.map(() => 0)
  private tailY: number[] = TAIL.map(() => 0)
  private stars: Group
  private ear = [
    { a: 0, v: 0 },
    { a: 0, v: 0 },
  ]
  private tuftA = { a: 0, v: 0 }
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

  constructor(bag: Bag) {
    this.actor = new FilmActor(LOOK, bag, { voice: 'houhou' })
    this.actor.place(0, 0, 0, 0)
    this.root = this.actor.root
    const rig = (this.rig = this.actor.rig)
    this.shadow = rig.root.children[0]

    // ---- His own head: the fluffy golden Monkey-King look (the sky-blue mask stays), on the rig's head pivot ----
    this.head = houHouHead(rig, bag)

    // ---- Body: the rig's stub legs taken away (his own legs run), a cream tummy with a little chest fluff ----
    dropStubs(rig, H)
    rig.body.add(solidMix([], [raccoonTummy(H, 1, 1, C.monkeyCream)], bag, 0))
    rig.body.add(
      solid(
        merge(
          [-0.12, -0.06, 0, 0.06, 0.12].map((x) =>
            tuftAt(C.monkeyCream, [x * H, 0.49 * H, (0.13 - Math.abs(x) * 0.12) * H], [x * 3.2, -0.85, 0.45], 0.062 * H, 0.04 * H, 0.72, 0.6),
          ),
        ),
        bag,
        2,
      ),
    )

    // ---- Legs: hip, knee, foot ----
    const standHip = RISE + HIP[1]
    const reachDown = standHip - 0.032
    this.thigh = reachDown * 0.53
    this.shin = reachDown * 0.53
    for (let i = 0; i < 2; i++) {
      // (Each leg is one smooth tube from inside his body, round the knee, into the foot: no joints to see.)
      const leg = new Hose(bag, C.monkeyFur, LEG_ROWS, 14, 4)
      rig.root.add(leg.root)
      this.legHose.push(leg)
      const f = new Group()
      f.add(solid(P.sphere(0.068 * H, C.monkeyCream, { at: [0, -0.012, 0.024], scale: [0.85, 0.55, 1.3] }, 18), bag, 2.5))
      rig.root.add(f)
      this.feet.push(f)
    }

    // ---- Tail: one smooth tube from the bottom of his back, bent by a chain of joints, a cream puff at its tip ----
    if (rig.tail) rig.tail.visible = false
    this.tail = new Tail(bag, C.monkeyFur, TAIL, 0.03, 0.019, { color: C.monkeyCream, puff: 2.2 })
    // (Rooted well inside his body, so it never comes away from his back however it swings.)
    this.tail.root.position.set(0, 0.215 * H, -0.085 * H)
    rig.body.add(this.tail.root)
    this.tailA = TAIL.map(() => ({ p: 0, y: 0 }))

    // ---- Ye Ye's lantern in his left hand (rig.armL, at -x) ----
    this.lamp = new Lantern(bag, { size: 0.074, stick: 0.24, dir: [-0.5, 0.8, 0.35] })
    this.lamp.root.position.set(-0.05 * H, -0.14 * H, 0.01 * H)
    rig.armL.add(this.lamp.root)
    this.lantern = this.lamp.root
    this.flame = this.lamp.flame

    // ---- Dizzy stars for a bonk ----
    this.stars = new Group()
    const star: [number, number][] = Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2
      const r = i % 2 ? 0.45 : 1
      return [Math.cos(a) * r, Math.sin(a) * r]
    })
    const starGeo = P.prism(star, 0.35, C.lanternGold, { scale: [0.05, 0.05, 0.05] })
    for (let i = 0; i < 3; i++) {
      const s = solid(starGeo.clone(), bag, 1.5)
      s.position.set(Math.cos((i / 3) * Math.PI * 2) * 0.2, 0, Math.sin((i / 3) * Math.PI * 2) * 0.2)
      this.stars.add(s)
    }
    starGeo.dispose()
    this.stars.position.set(0, this.head.center + 1.05 * this.head.R, 0)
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

    // ---- How he's moving in the world (for the lantern's wind, the tail's lag and leaning into a lane hop) ----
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

    // Landing and take-off: a squash and a stretch.
    if (p.mode === 'run' && p.air !== this.wasAir) {
      if (p.air) this.takeT = 0
      else this.landT = 0
    }
    this.wasAir = p.mode === 'run' && p.air
    this.landT += dt
    this.takeT += dt

    // ---- The actor: face life (blinks, the mouth with his voice), and in charge when he stands ----
    a.update(dt, t)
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

    // ---- What happens on top: landing, a lane hop, a bump, a glance back ----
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
    // (Leaning into any sideways rush, a little.)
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
    // (His hand keeps the stick near upright, whichever way his arm goes.)
    this.lamp.root.rotation.set(-0.6 * o.lx, 0, -0.85 * (o.lz + 0.3))

    // The somersault (about the middle of the ball he curls into) or the kite's swing (about his hand on the string).
    rig.root.position.set(0, 0, 0)
    rig.root.rotation.set(0, 0, 0)
    rig.root.scale.setScalar(1)
    if (p.mode === 'run' && p.roll > 0) {
      const ang = Math.PI * 2 * (0.2 * smooth(p.roll) + 0.8 * p.roll)
      const k = this.w.roll
      const sc = 1 - BALL_SHRINK * k
      this.pivot(BALL, ang, 0, sc, sc * (BALL[1] + (BALL_R - BALL[1]) * k))
    } else if (p.mode === 'run' && p.air && (p.flip ?? 0) > 0) {
      // The second jump's flip: a forward somersault, tucked a little at the top.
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

  /** Turns the rig about a point of the root (`x`: tips forward, `z`: to the side), keeping that point still (shrunk by
   *  `s` toward his feet, and at height `cy`). */
  private pivot(c: V3, x: number, z: number, s = 1, cy = c[1] * s) {
    const r = this.rig.root
    r.rotation.set(x, 0, z)
    r.scale.setScalar(s)
    tv3.set(...c).multiplyScalar(s).applyEuler(r.rotation)
    r.position.set(c[0] * s - tv3.x, cy - tv3.y, c[2] * s - tv3.z)
  }

  /** The actor's pose this frame (it's in charge when he stands), with the lantern held up and his own legs. */
  private readStand(s: Pose, dt: number, t: number) {
    const r = this.rig
    const a = this.actor
    s.y = r.body.position.y
    s.z = 0
    s.px = r.body.rotation.x
    s.py = r.body.rotation.y
    s.pz = r.body.rotation.z
    s.sq = 1 - r.body.scale.y
    s.hx = r.head.rotation.x
    s.hy = r.head.rotation.y
    s.hz = r.head.rotation.z
    s.rx = r.armR.rotation.x
    s.rz = r.armR.rotation.z
    // The lantern held a little forward and out (up with the other arm in a cheer).
    const hold = 1 - clamp(a.armsUp * 2)
    s.lx = r.armL.rotation.x * (1 - hold) - 0.62 * hold
    s.lz = r.armL.rotation.z * (1 - hold) - 0.3 * hold
    // Looking about when nobody tells him where to look.
    if (!a.busy && a.headTurn === 0) s.hy += 0.28 * Math.sin(t * 0.43) * Math.sin(t * 0.19 + 1)
    // Walking (a film walks him): his feet step with the actor's waddle (it bobs at t·11).
    const p = this.root.position
    const moved = dt > 0 ? Math.hypot(p.x - this.standLast.x, p.z - this.standLast.z) / dt : 0
    this.standLast.copy(p)
    const walk = a.busy && moved > 0.15 && moved < 8 ? 1 : 0
    this.walkPhase += (walk - this.walkPhase) * damp(dt, 10)
    const w = this.walkPhase
    const step = clamp(moved / 11, 0.03, 0.09) * w
    const phi = t * 11
    s.ax = 0
    s.bx = 0
    s.az = 0.01 + step * Math.cos(phi)
    s.bz = 0.01 - step * Math.cos(phi)
    s.ay = 0.05 * w * Math.max(0, -Math.sin(phi))
    s.by = 0.05 * w * Math.max(0, Math.sin(phi))
    s.ap = -0.3 * w * Math.max(0, -Math.sin(phi))
    s.bp = -0.3 * w * Math.max(0, Math.sin(phi))
    // The tail up behind him and curling over, swaying.
    s.tp = -0.15
    s.ty = -0.95
    s.tc = 0.72
    s.tw = 0.35
  }

  private runPose(s: Pose, speed: number) {
    const phi = this.phase
    const S = STRIDE.stride * clamp(speed / 9, 0.6, 1.3)
    const lift = 0.11 + 0.03 * clamp((speed - 8) / 3)
    const mid = phi - Math.PI * 0.36
    const [az, ay, ap] = runFoot(phi, S, lift)
    const [bz, by, bp] = runFoot(phi + Math.PI, S, lift)
    s.ax = 0.006
    s.bx = 0.006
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
    // (The lantern held out high to his side, where the camera behind him sees it, bobbing with his stride.)
    s.lx = -0.3 + 0.12 * arms * Math.cos(phi - 0.25)
    s.lz = -1.2 + 0.08 * Math.sin(2 * phi)
    s.tp = -0.15 - STRIDE.lean
    s.ty = 0
    s.tc = 0.3
    s.tw = 1
  }

  private airPose(s: Pose, vy: number) {
    const k = clamp(vy / 5, -1, 1)
    const up = smooth(Math.max(0, k))
    const down = smooth(Math.max(0, -k))
    const top = 1 - up - down
    // Going up: knees tucked high, arms flung up, looking up. Over the top: a little ball. Coming down: legs reach down
    // for the wall, arms out for balance, looking where he'll land.
    s.ax = 0.01
    s.bx = 0.01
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
    s.lz = -1.5 * up - 1.0 * top - 1.1 * down
    s.tp = -0.6 * up - 0.3 * top + 0.4 * down
    s.ty = 0
    s.tc = 0.45
    s.tw = 0.35
  }

  private rollPose(s: Pose) {
    // A tight ball: chin tucked, knees to his chest, arms round them, tail wrapped over.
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
    s.ax = 0.01
    s.bx = 0.01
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
    // Hanging from the kite's string by his right hand, the lantern out in his left, legs kicking happily.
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
    s.ax = 0
    s.bx = 0
    s.az = 0.06 * Math.sin(t * 4.2)
    s.bz = -0.06 * Math.sin(t * 4.2)
    s.ay = -0.03 + 0.03 * Math.max(0, Math.sin(t * 4.2))
    s.by = -0.03 + 0.03 * Math.max(0, -Math.sin(t * 4.2))
    s.ap = 0.5
    s.bp = 0.5
    s.tp = -1.25
    s.ty = 0.2
    s.tc = 0.5
    s.tw = 0.5
  }

  /** Two-bone legs from his hips to where the pose puts his feet, knees bending forward, each skinned as one tube. */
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
      const along = (T * T - Sh * Sh + len * len) / (2 * len)
      const h = Math.sqrt(Math.max(0, T * T - along * along))
      const dir = d.clone().normalize()
      const fwd = KNEE.clone().addScaledVector(dir, -dir.dot(KNEE))
      if (fwd.lengthSq() < 1e-4) fwd.set(0, 1, 0)
      fwd.normalize()
      const knee = hip.clone().addScaledVector(dir, along).addScaledVector(fwd, h)
      knee.x += s * 0.008
      const end = hip.clone().add(d)
      // The tube: from a little way up inside his body, bending round the knee (a curve, never a corner), down into
      // the foot.
      const top = tv4.set(s * HIP[0] * 0.92, HIP[1] + LEG_IN, HIP[2]).applyMatrix4(tm)
      const mid = tv5.copy(knee).multiplyScalar(2).addScaledVector(top, -0.5).addScaledVector(end, -0.5)
      const leg = this.legHose[i]
      for (let j = 0; j <= LEG_ROWS; j++) {
        const u = j / LEG_ROWS
        const v = 1 - u
        leg.pts[j].set(0, 0, 0).addScaledVector(top, v * v).addScaledVector(mid, 2 * u * v).addScaledVector(end, u * u)
      }
      leg.skin(LEG_R[0], LEG_R[1])
      this.feet[i].position.copy(end)
      this.feet[i].rotation.set(pitch, 0, 0)
    }
  }

  /** The tail: each segment eases toward the pose's shape a little later than the one before (a whip), and lags when
   *  he rushes sideways or up. */
  private tailUpdate(dt: number, t: number, o: Pose, p: RunPose) {
    const n = TAIL.length
    const wave = this.w.run + this.w.air > 0.5 ? this.phase : t * 2.2
    const sideLag = clamp(-this.velLocal.x * 0.045, -0.7, 0.7)
    const upLag = clamp(-this.vel.y * 0.05, -0.5, 0.5) * (p.mode === 'stand' ? 0.3 : 1)
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1)
      const tp = (i === 0 ? o.tp + upLag : 0) + o.tc * CURL[i]
      const ty = (i === 0 ? o.ty + sideLag : 0) + o.tw * (0.1 + 0.12 * f) * Math.sin(wave - i * 0.7)
      const s = this.tailA[i]
      const k = damp(dt, 32 / (1 + 0.45 * i))
      s.p += (tp - s.p) * k
      s.y += (ty - s.y) * k
      this.tailP[i] = s.p
      this.tailY[i] = s.y
    }
    this.tail.set(this.tailP, this.tailY)
  }

  /** Ears and tuft on springs: they flop when his head bounces. */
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
      const tf = this.tuftA
      tf.v += (-150 * tf.a - 8 * tf.v + this.headAcc * 0.4 + this.vel.length() * 0.0) * step
      tf.a = clamp(tf.a + tf.v * step, -0.5, 0.6)
    }
    this.head.ears[0].rotation.z = this.ear[0].a
    this.head.ears[1].rotation.z = -this.ear[1].a
    this.head.tuft.rotation.x = -0.15 * clamp(this.vel.length() / 10) - this.tuftA.a
  }
}
