// Hand-built parts for the Great Wall's cast that the chibi rig has no shape for (engine3d/characters/animal.ts):
// a monkey's face and head (`monkeyHead`: the sky-blue mask in a cream ring, the snub nose on a cream muzzle, brown
// brows, drawn from the 2D puppet's own shapes in puppets/HouHou.tsx and lying flush on a wide head; Ye Ye wears it,
// yeye.ts), fur tufts (`tuftAt`: Ye Ye's beard and whiskers), Ye Ye's red paper lantern on its stick (`Lantern`: it
// swings on a real pendulum and glows with the flame), and a tail as one smooth tube (`Tail` on a `Hose`: Feng Feng's
// wisp, gust.ts).
//
// Hou Hou himself is in monkey/ (houhou.ts poses him, build.ts builds him, his own lantern included).
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, Euler, Group, Mesh, MeshBasicMaterial, Quaternion, ShaderMaterial, SphereGeometry, Vector3 } from 'three'
import { clamp, smooth, span } from '../../../../../sdk'
import type { Rig } from '../../../../engine3d/characters/animal'
import { retraceEyes } from '../../../../engine3d/characters/eyes'
import type { Bag } from '../../../../engine3d/dispose'
import { bake, merge, P, solid, solidMix, type PartOpts, type V3 } from '../../../../engine3d/geo'
import { toon } from '../../../../engine3d/toon'
import { CHINA_COLORS as C } from '../../characters/looks'

const tv = new Vector3()
const tv2 = new Vector3()
const tv3 = new Vector3()
const tv4 = new Vector3()
const tv5 = new Vector3()
const tq = new Quaternion()
const UP = new Vector3(0, 1, 0)
const DOWN = new Vector3(0, -1, 0)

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
 *  mouth stay (they blink and talk) and move onto the new face. */
export function monkeyHead(rig: Rig, bag: Bag, c: MonkeyPaint, opts: MonkeyHeadOpts = {}): MonkeyHead {
  const { R, headY } = rig.face
  /** (The head ball sits a little higher than the rig's, so the eyes are low on the face like the puppet's.) */
  const hc = headY + 0.1 * R
  const at = (x: number, y: number, z: number): V3 => [x * R, hc + y * R, z * R]
  rig.head.remove(rig.head.children[0])
  const main: BufferGeometry[] = [P.sphere(R, c.fur, { at: at(0, 0, 0), scale: S }, 48)]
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
  main.push(P.sphere(mr[0] * R, c.cream, { at: at(0, my, mz), scale: [1, mr[1] / mr[0], mr[2] / mr[0]] }, 32))
  const muzzleZ = (y: number) => mz + mr[2] * Math.sqrt(Math.max(0, 1 - ((y - my) / mr[1]) ** 2))
  const [, ny] = fromPuppet(200, 192)
  const nz = muzzleZ(ny) + 0.012
  main.push(P.sphere(0.135 * R, c.sky, { at: at(0, ny, nz), scale: [1, 0.72, 0.55] }, 24))
  for (const s of [-1, 1]) plain.push(P.sphere(0.026 * R, c.brown, { at: at(s * 0.048, ny - 0.012, nz + 0.068), scale: [1, 0.8, 0.45] }, 10))
  // The mouth (the rig's, moved onto the muzzle under the nose).
  const [, sy] = fromPuppet(200, 216)
  for (const m of [rig.mouth, rig.talk]) m.position.set(0, hc + sy * R, (muzzleZ(sy) + 0.008) * R)
  rig.face.mouth = [0, hc + sy * R, (muzzleZ(sy) + 0.008) * R]
  // The eyes (the rig's): low on the face, sitting on the mask.
  const [ex, ey] = fromPuppet(242, 168)
  const eyeX = rig.face.R * 0.36
  const was = rig.eyes.position.y
  rig.eyes.position.y = hc + ey * R + (was - rig.face.headY - 0.05 * R)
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
      main.push(tuftAt(c.fur, at(x, y, 0.08), [s * Math.cos(a - 0.12) * 1.0, Math.sin(a - 0.12), 0.15], len * R * ruff, w * R * ruff, 0.7, 0.6))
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
    )
    g.add(ear)
    rig.head.add(g)
    return g
  }) as [Group, Group]

  // The tuft on top: three flicks of fur, the middle one tallest, leaning back a little.
  const tuft = new Group()
  tuft.position.set(...at(0.02, 0.84, 0.18))
  const flick = (x: number, len: number, lean: number) => furTuft(c.fur, { at: [x * R + Math.sin(lean) * len * 0.42, Math.cos(lean) * len * 0.42, -0.06 * R], rot: [-0.35, 0, -lean], scale: [0.15 * R, len / 2, 0.15 * R] }, 0.78, 0.6)
  tuft.add(solid(merge([flick(-0.13, 0.3 * R, -0.5), flick(0.02, 0.42 * R, 0.05), flick(0.16, 0.28 * R, 0.55)]), bag))
  rig.head.add(tuft)

  const face = [...main, ...plain]
  rig.head.add(solidMix(main, plain, bag))
  // The rig's painted eyes go onto the new face, where they've moved to.
  retraceEyes(rig.eyes, face)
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
  return { ears, tuft, center: hc, R, onFace, chin }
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
      ),
    )
    this.tip.position.copy(end)
    this.root.add(this.tip)
    this.tip.add(this.swing)
    const cord = 0.035
    const capH = 0.28 * s
    const cy = -(cord + capH + 1.1 * s)
    this.len = -cy
    // The cord, the gold caps, the tassel.
    this.swing.add(
      solid(
        merge([
          P.cyl(0.004, 0.004, cord, C.ink, { at: [0, -cord / 2, 0] }, 5),
          P.cyl(0.55 * s, 0.62 * s, capH, C.lanternGold, { at: [0, cy + 1.1 * s + capH / 2 - 0.02 * s, 0] }, 14),
          P.cyl(0.62 * s, 0.55 * s, capH, C.lanternGold, { at: [0, cy - 1.1 * s - capH / 2 + 0.02 * s, 0] }, 14),
          P.cyl(0.08 * s, 0.08 * s, 0.5 * s, C.lanternGold, { at: [0, cy - 1.1 * s - capH - 0.25 * s, 0] }, 6),
          P.cone(0.22 * s, 0.7 * s, C.lanternRed, { at: [0, cy - 1.1 * s - capH - 0.75 * s, 0], rot: [Math.PI, 0, 0] }, 10),
        ]),
        bag,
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
    this.swing.add(paperMesh)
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

/**
 * ONE smooth tube through a row of points (`pts`, moved every frame):
 * no beads, no rings where pieces meet. Its corners are moved on the CPU (a few hundred). `caps` closes each end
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

  constructor(bag: Bag, color: string, readonly along: number, private ring = 10, private caps = 0) {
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
    mesh.frustumCulled = false
    this.root.add(mesh)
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
  private joints: Vector3[]
  private lens: number[]
  private q = new Quaternion()
  private qe = new Quaternion()
  private e = new Euler(0, 0, 0, 'YXZ')

  constructor(bag: Bag, color: string, lens: number[], private r0: number, private r1: number) {
    this.lens = lens
    this.joints = Array.from({ length: lens.length + 1 }, () => new Vector3())
    this.hose = new Hose(bag, color, 30)
    this.root = this.hose.root
    this.tip = solid(P.sphere(1, color, {}, 14), bag)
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
    this.tip.scale.setScalar(this.r1)
  }
}
