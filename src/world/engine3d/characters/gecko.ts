// A gecko for the shared chibi rig (2026-12-13, from the user's reference picture of a little orange gecko), for a
// look with `sculpted` (Tuk the fire dancer is the first; the plain gecko stays in animal.ts). A bare body that any
// gecko can wear clothes over: a smooth head, broad at the cheeks, tapering into a rounded snout with the nostrils near
// its tip; big eyes on raised sockets; a long gentle smile where the skin of the upper face meets the cream jaw, which
// hinges to talk (the rig's `beak`); a cream throat down a slim neck into a cream belly; a pear of a body on short
// sturdy legs with splayed toes and dark rounded claws; hands to match; and a long thick tail out of the hips that
// curls up, cream underneath, with pale bars over its top. Small dark freckles lie flush on the skin.
//
// Every part is one skin (a `loft` over a surface), so there are no joint balls, and a marking is a patch of the same
// surface lifted a hair off it. Colors come from the look: `fur` the skin, `light` the jaw, throat, belly and the
// underside of the tail, `dark` the freckles and claws, `cap` the crown of the head, `mane` the top of the tail from
// root to tip, `ear` the tail's bars.
//
// Body coordinates are in heights H (body-local, feet at 0), head coordinates in head radii R from the head's middle
// (head-local: the pivot is the bottom of the neck), arm coordinates in H from the shoulder pivot (the arm hangs -y).
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, Matrix4, Vector3 } from 'three'
import { P, sculpt, type V3 } from '../geo'
import type { Look } from './look'

/** The sculpted gecko's proportions on the rig (animal.ts frameOf): the head's radius and its middle above the neck
 *  pivot (H), the eyes on it (R; `eyeX` times the look's eye spacing; `eyeYaw`: how far round to its side each eye
 *  faces, radians: a snouted head carries them on its front corners), the shoulders and the tail's root (H). */
export const GECKO = {
  R: 0.235,
  headY: 0.24,
  eyeX: 0.525,
  eyeYaw: 0.42,
  eyeY: 0.1,
  eyeSize: 0.32,
  shoulder: [0.108, 0.432, 0] as V3,
  tail: [0, 0.2, -0.085] as V3,
}

const MOUTH = '#B8475F'
const TONGUE = '#FF8FA8'
/** What the claws and the smile's line are darkened toward. */
const INK = '#3A2233'

const clamp01 = (x: number) => Math.max(0, Math.min(1, x))
/** 0 at `a`, 1 at `b`, eased (`a` may be the bigger one). */
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
/** A smooth curve through [x, y] knots, flat beyond its ends. */
function curve(k: readonly (readonly [number, number])[]) {
  const n = k.length
  const m = k.map((_, i) => {
    const a = k[Math.max(0, i - 1)], b = k[Math.min(n - 1, i + 1)]
    return (b[1] - a[1]) / (b[0] - a[0])
  })
  return (x: number) => {
    if (x <= k[0][0]) return k[0][1]
    if (x >= k[n - 1][0]) return k[n - 1][1]
    let i = 0
    while (x > k[i + 1][0]) i++
    const h = k[i + 1][0] - k[i][0], t = (x - k[i][0]) / h, t2 = t * t, t3 = t2 * t
    return (2 * t3 - 3 * t2 + 1) * k[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * k[i + 1][1] + (t3 - t2) * h * m[i + 1]
  }
}
/** Rounds a shape's end off: 1 until `from`, down to 0 at `to` like the end of a ball. */
const round = (x: number, from: number, to: number) => Math.sqrt(Math.max(0, 1 - clamp01((x - from) / (to - from)) ** 2))
/** The same numbers every build (freckles stay where they are). */
function dice(seed: number) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** A surface: `u` along it (0..1), `v` round it (0..1, wrapping). */
type Surf = (u: number, v: number, out: Vector3) => Vector3
type Paint = (u: number, v: number, p: Vector3, out: Color) => void
const flat = (c: string): Paint => {
  const col = new Color(c)
  return (_u, _v, _p, out) => void out.copy(col)
}

/** One closed skin over a surface: `nu` rows along it, `nv` points round each, both ends closed, smooth-shaded.
 *  `paint` colors each point, so a color edge follows the mesh. */
function loft(surf: Surf, nu: number, nv: number, paint: Paint): BufferGeometry {
  const n = (nu + 1) * nv
  const pos = new Float32Array((n + 2) * 3)
  const rgb = new Float32Array((n + 2) * 3)
  const p = new Vector3()
  const c = new Color()
  const ends = [new Vector3(), new Vector3()]
  for (let i = 0; i <= nu; i++) {
    for (let j = 0; j < nv; j++) {
      surf(i / nu, j / nv, p)
      const k = (i * nv + j) * 3
      pos[k] = p.x
      pos[k + 1] = p.y
      pos[k + 2] = p.z
      paint(i / nu, j / nv, p, c)
      rgb[k] = c.r
      rgb[k + 1] = c.g
      rgb[k + 2] = c.b
      if (i === 0) ends[0].addScaledVector(p, 1 / nv)
      if (i === nu) ends[1].addScaledVector(p, 1 / nv)
    }
  }
  ends.forEach((e, k) => {
    pos.set([e.x, e.y, e.z], (n + k) * 3)
    paint(k, 0, e, c)
    rgb.set([c.r, c.g, c.b], (n + k) * 3)
  })
  const index: number[] = []
  for (let i = 0; i < nu; i++) {
    for (let j = 0; j < nv; j++) {
      const a = i * nv + j, b = i * nv + ((j + 1) % nv), d = (i + 1) * nv + ((j + 1) % nv), e = (i + 1) * nv + j
      index.push(a, b, d, a, d, e)
    }
  }
  const last = nu * nv
  for (let j = 0; j < nv; j++) {
    index.push(n, (j + 1) % nv, j)
    index.push(n + 1, last + j, last + ((j + 1) % nv))
  }
  // Facing out, whichever way the surface winds.
  let vol = 0
  const a = new Vector3(), b = new Vector3(), d = new Vector3()
  for (let i = 0; i < index.length; i += 3) {
    a.fromArray(pos, index[i] * 3)
    b.fromArray(pos, index[i + 1] * 3)
    d.fromArray(pos, index[i + 2] * 3)
    vol += a.dot(b.cross(d))
  }
  if (vol < 0) for (let i = 0; i < index.length; i += 3) [index[i + 1], index[i + 2]] = [index[i + 2], index[i + 1]]
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(pos, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  g.setAttribute('color', new BufferAttribute(rgb, 3))
  return g
}

/** A point of a surface, the way out of it there, and how fast it runs along and round. */
function frameAt(surf: Surf, u: number, v: number) {
  const e = 2e-3
  const p = surf(u, v, new Vector3())
  const du = surf(Math.min(1, u + e), v, new Vector3()).sub(surf(Math.max(0, u - e), v, new Vector3())).multiplyScalar(1 / (Math.min(1, u + e) - Math.max(0, u - e)))
  const dv = surf(u, v + e, new Vector3()).sub(surf(u, v - e, new Vector3())).multiplyScalar(0.5 / e)
  const n = new Vector3().crossVectors(du, dv).normalize()
  // (Out: away from the middle of the ring it is on.)
  const mid = surf(u, v + 0.5, new Vector3()).add(p).multiplyScalar(0.5)
  if (n.dot(mid.sub(p)) > 0) n.negate()
  return { p, n, du, dv }
}

/** A marking lying flush on a surface: a round patch `r` meters across its half (longer by `stretch` one way, turned
 *  by `turn`), every point of it on the surface itself, `off` above it. `rings`: how many rounds of points (a long
 *  patch on a tight curve needs a few, to bend with it). It is laid out in meters on the surface's own slope there, so
 *  it stays round where the surface runs steep or askew. */
function spot(surf: Surf, u: number, v: number, r: number, color: string, off: number, stretch = 1, turn = 0, seg = 14, rings = 1): BufferGeometry {
  const { p, n, du, dv } = frameAt(surf, u, v)
  const e1 = du.clone().normalize(), e2 = new Vector3().crossVectors(n, e1).normalize()
  const guu = du.dot(du), guv = du.dot(dv), gvv = dv.dot(dv)
  const det = Math.max(1e-12, guu * gvv - guv * guv)
  const d = new Vector3()
  const pos: number[] = [p.x + n.x * off, p.y + n.y * off, p.z + n.z * off]
  const q = new Vector3()
  for (let j = 1; j <= rings; j++) {
    for (let k = 0; k < seg; k++) {
      const a = (k / seg) * Math.PI * 2
      const x = (Math.cos(a) * r * stretch * j) / rings, y = (Math.sin(a) * r * j) / rings
      const along = x * Math.cos(turn) - y * Math.sin(turn), across = x * Math.sin(turn) + y * Math.cos(turn)
      d.copy(e1).multiplyScalar(along).addScaledVector(e2, across)
      const bu = du.dot(d), bv = dv.dot(d)
      surf(clamp01(u + (gvv * bu - guv * bv) / det), v + (guu * bv - guv * bu) / det, q)
      pos.push(q.x + n.x * off, q.y + n.y * off, q.z + n.z * off)
    }
  }
  const index: number[] = []
  const a = new Vector3().fromArray(pos, 3).sub(p), b = new Vector3().fromArray(pos, 6).sub(p)
  const out = a.cross(b).dot(n) > 0
  const tri = (i: number, j: number, k: number) => (out ? index.push(i, j, k) : index.push(i, k, j))
  const at = (j: number, k: number) => 1 + (j - 1) * seg + (k % seg)
  for (let k = 0; k < seg; k++) {
    tri(0, at(1, k), at(1, k + 1))
    for (let j = 1; j < rings; j++) {
      tri(at(j, k), at(j + 1, k), at(j + 1, k + 1))
      tri(at(j, k), at(j + 1, k + 1), at(j, k + 1))
    }
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setIndex(index)
  g.computeVertexNormals()
  const count = pos.length / 3
  const rgb = new Float32Array(count * 3)
  const c = new Color(color)
  for (let i = 0; i < count; i++) rgb.set([c.r, c.g, c.b], i * 3)
  g.setAttribute('color', new BufferAttribute(rgb, 3))
  return g
}

const SIDE = new Vector3(1, 0, 0)
/** A surface swept along a path: at `t` along it, `section(t, angle)` gives a point of the outline as [across, up].
 *  Up starts square to the path in the plane it leaves in, and is carried along it without twisting, so a path may
 *  turn any way (the tail's curl). */
function sweep(path: (t: number, out: Vector3) => Vector3, section: (t: number, a: number) => [number, number]): Surf {
  const STEPS = 160
  const ups: Vector3[] = []
  const a = new Vector3(), b = new Vector3()
  const heading = (t: number, out: Vector3) => out.copy(path(Math.min(1, t + 0.01), a).sub(path(Math.max(0, t - 0.01), b)).normalize())
  const ahead = new Vector3()
  for (let i = 0; i <= STEPS; i++) {
    heading(i / STEPS, ahead)
    const up = i ? ups[i - 1].clone() : new Vector3().crossVectors(ahead, SIDE)
    ups.push(up.addScaledVector(ahead, -up.dot(ahead)).normalize())
  }
  const c = new Vector3(), up = new Vector3(), side = new Vector3()
  return (u, v, out) => {
    const t = clamp01(u)
    path(t, c)
    heading(t, ahead)
    const k = t * STEPS, i = Math.min(STEPS - 1, Math.floor(k))
    up.copy(ups[i]).lerp(ups[i + 1], k - i)
    up.addScaledVector(ahead, -up.dot(ahead)).normalize()
    side.crossVectors(up, ahead)
    const [x, y] = section(t, v * Math.PI * 2)
    return out.copy(c).addScaledVector(side, x).addScaledVector(up, y)
  }
}
const along = (pts: V3[], H = 1) => {
  const c = new CatmullRomCurve3(pts.map((p) => new Vector3(p[0] * H, p[1] * H, p[2] * H)))
  return (t: number, out: Vector3) => c.getPointAt(clamp01(t), out)
}
/** Swells a point smoothly out over balls under the skin (radius `ball`), easing back into the surface over `blend`
 *  beyond each: an eye's socket. */
function swell(p: Vector3, balls: Vector3[], ball: number, blend: number) {
  for (const c of balls) {
    const d = p.distanceTo(c)
    const h = Math.max(blend - Math.abs(d - ball), 0) / blend
    const r = Math.max(d, ball) + h * h * blend * 0.25
    if (d > 1e-6 && r > d) p.sub(c).multiplyScalar(r / d).add(c)
  }
}
const mix = (a: string, b: string, k: number) => '#' + new Color(a).lerp(new Color(b), k).getHexString()
/** A toe or finger: a short rounded lobe from `at` along `dir`, with a dark rounded claw on its end. */
function digit(skin: string, claw: string, at: Vector3, dir: Vector3, len: number, r: number, parts: BufferGeometry[]) {
  const m = new Matrix4().lookAt(new Vector3(), dir, Math.abs(dir.y) > 0.9 ? new Vector3(0, 0, 1) : new Vector3(0, 1, 0))
  // (lookAt points -z down `dir`.)
  const lobe = sculpt(skin, 18, (p) => {
    const t = (1 - p.z) / 2
    const k = 0.82 + 0.3 * Math.sin(t * Math.PI * 0.9)
    p.set(p.x * r * k, p.y * r * 0.86 * k, -t * len)
  })
  parts.push(lobe.applyMatrix4(m).translate(at.x, at.y, at.z))
  const nail = sculpt(claw, 18, (p) => {
    const t = (1 - p.z) / 2
    const k = 1 - 0.45 * t * t
    p.set(p.x * r * 0.74 * k, (p.y * 0.7 - 0.12 * t) * r * k, -(t * 0.95 - 0.3) * r * 1.5)
  })
  const tip = at.clone().addScaledVector(dir, len * 0.93)
  parts.push(nail.applyMatrix4(m).translate(tip.x, tip.y, tip.z))
}

// ---- The body ----

const BODY_FOOT = 0.105
const BODY_TOP = 0.56
const BODY_R = curve([[0.105, 0.13], [0.16, 0.158], [0.23, 0.17], [0.31, 0.162], [0.39, 0.143], [0.432, 0.126], [0.47, 0.105], [0.5, 0.087], [0.535, 0.066], [0.56, 0.05]])
const BODY_Z = curve([[0.105, 0], [0.22, 0.018], [0.35, 0.01], [0.5, -0.004]])
/** The arms' pivots: each is inside the body's skin, so the ball an arm starts as shows only as a soft shoulder (H). */
const SHOULDERS = [-1, 1].map((s) => new Vector3(s * GECKO.shoulder[0], GECKO.shoulder[1], GECKO.shoulder[2]))
/** How far round from the front the cream belly reaches at a height (radians). */
const BELLY = curve([[0.105, 1.2], [0.2, 0.98], [0.35, 0.84], [0.5, 0.86]])
const bodyY = (u: number) => BODY_FOOT + (BODY_TOP - BODY_FOOT) * (1 - Math.cos((u * Math.PI) / 2))
/** The pear: `v` 0 is the front (+z), `grow(y)` scales it out or in at a height (clothes). */
const bodySurf = (H: number, grow: (y: number) => number = () => 1): Surf => (u, v, out) => {
  const y = bodyY(u)
  const a = v * Math.PI * 2
  // (The top closes inside the neck, which comes up out of it.)
  const r = BODY_R(y) * round(y, BODY_FOOT + 0.075, BODY_FOOT - 1e-4) * round(y, BODY_TOP - 0.03, BODY_TOP) * grow(y)
  const c = Math.cos(a)
  return out.set(Math.sin(a) * r * H, y * H, (c * r * (c > 0 ? 1.06 : 1) + BODY_Z(y)) * H)
}
/** How far a turn `v` is from the front, in radians. */
const turned = (v: number) => Math.abs(((v + 0.5) % 1) - 0.5) * Math.PI * 2

/** One leg and its foot, `s` -1 the left: a sturdy thigh out of the hip, bending forward into a flat foot. */
function legSurf(H: number, s: number, grow: (t: number) => number = () => 1): Surf {
  const path = along([[s * 0.09, 0.215, 0], [s * 0.093, 0.13, 0.004], [s * 0.096, 0.072, 0.01], [s * 0.099, 0.042, 0.032], [s * 0.105, 0.03, 0.066], [s * 0.115, 0.027, 0.106]], H)
  const wide = curve([[0, 0.084], [0.35, 0.071], [0.6, 0.054], [0.8, 0.052], [1, 0.048]])
  const high = curve([[0, 0.082], [0.35, 0.069], [0.6, 0.05], [0.8, 0.032], [1, 0.025]])
  return sweep(path, (t, a) => {
    const e = round(t, 0.86, 1) * round(t, 0.24, 0) * grow(t)
    const sn = Math.sin(a)
    return [Math.cos(a) * wide(t) * e * H, sn * high(t) * e * (sn < 0 && t > 0.6 ? 0.86 : 1) * H]
  })
}

/** The body, legs and feet, bare, or in the look's outfit cut to fit them: a top (a dress gets a skirt, a polo, shirt
 *  or blouse a collar) and shorts with little cuffs. */
export function geckoBody(look: Look) {
  const H = look.height
  const outlined: BufferGeometry[] = []
  const plain: BufferGeometry[] = []
  const fur = new Color(look.fur), cream = new Color(look.light)
  const claw = mix(look.dark, INK, 0.7)
  const soft = mix(look.dark, look.fur, 0.42)
  const body = bodySurf(H)
  outlined.push(loft(body, 44, 60, (u, v, _p, out) => {
    out.copy(fur).lerp(cream, smooth(0.1, -0.06, turned(v) - BELLY(bodyY(u))))
  }))
  const rnd = dice(11)
  // Freckles over the back and sides (never on the belly).
  const made: Vector3[] = []
  const q = new Vector3()
  for (let i = 0; i < 400 && made.length < 50; i++) {
    const u = 0.3 + rnd() * 0.56, v = 0.5 + (rnd() - 0.5) * 0.62
    const at = body(u, v, new Vector3())
    if (SHOULDERS.some((c) => at.distanceTo(q.copy(c).multiplyScalar(H)) < 0.07 * H)) continue
    if (made.some((m) => m.distanceTo(at) < 0.03 * H)) continue
    made.push(at)
    plain.push(spot(body, u, v, (0.0045 + rnd() * 0.0035) * H, look.dark, 0.0012 * H, 1 + rnd() * 0.25, rnd() * Math.PI))
  }
  for (const s of [-1, 1]) {
    const leg = legSurf(H, s)
    outlined.push(loft(leg, 30, 30, flat(look.fur)))
    for (const [t, v] of [[0.34, 0.05], [0.44, 0.93], [0.52, 0.12]]) plain.push(spot(leg, t, s > 0 ? v : 0.5 - v, 0.0058 * H, look.dark, 0.0012 * H, 1.15, t * 9))
    // (And a couple of bigger, softer ones on the thigh.)
    for (const [t, v] of [[0.37, 0.985], [0.47, 0.035]]) plain.push(spot(leg, t, s > 0 ? v : 0.5 - v, 0.0115 * H, soft, 0.001 * H, 1.15, t * 5, 18, 2))
    // Three toes splayed out from the front of the foot.
    for (const k of [-1, 0, 1]) {
      const turn = s * 0.24 + k * 0.5
      const dir = new Vector3(Math.sin(turn), -0.04, Math.cos(turn)).normalize()
      digit(look.fur, claw, new Vector3((s * 0.108 + k * 0.018) * H, 0.027 * H, (0.082 - Math.abs(k) * 0.008) * H), dir, 0.055 * H, 0.023 * H, outlined)
    }
  }
  const o = look.outfit
  if (o) {
    const hem = o.kind === 'dress' ? 0.14 : o.shorts ? 0.25 : 0.215
    outlined.push(loft(bodySurf(H, (y) => (y > hem && y < 0.5 ? 1.07 : 0.9)), 70, 60, flat(o.color)))
    if (o.kind === 'dress') outlined.push(P.cyl(0.145 * H, 0.215 * H, 0.15 * H, o.color, { at: [0, 0.215 * H, 0.008 * H] }, 48))
    if (o.shorts) {
      outlined.push(loft(bodySurf(H, (y) => (y < 0.265 ? 1.05 : 0.9)), 70, 60, flat(o.shorts)))
      for (const s of [-1, 1]) outlined.push(loft(legSurf(H, s, (t) => (t < 0.36 ? 1.14 : 0.85)), 50, 30, flat(o.shorts)))
    }
    if (o.kind === 'polo' || o.kind === 'shirt' || o.kind === 'blouse') {
      outlined.push(P.torus(0.088 * H, 0.016 * H, o.kind === 'blouse' ? '#FFFFFF' : o.color, { at: [0, 0.497 * H, -0.002 * H], rot: [Math.PI / 2, 0, 0] }))
    }
  }
  return { outlined, plain }
}

// ---- An arm, hanging from its shoulder ----

/** How far the arm leans out from straight down (the rig's arms all do: things worn on them, and held in them, are
 *  placed for it). */
const ARM_LEAN = 0.35

/** One arm and its hand, `s` -1 the left: one skin from the shoulder to a mitt of a hand, three short fingers with
 *  claws like the toes. A top's short sleeve goes over it. */
export function geckoArm(look: Look, s: number) {
  const H = look.height
  const parts: BufferGeometry[] = []
  const lean = new Matrix4().makeRotationZ(s * ARM_LEAN)
  const put = (g: BufferGeometry) => parts.push(g.applyMatrix4(lean))
  // (From a ball round the pivot, most of it inside the body, tapering all the way to the wrist; the hand is flat,
  // its palm to the body, no wider than the forearm.)
  const path = along([[0, 0.04, 0], [0, 0, 0], [s * 0.001, -0.06, 0], [s * 0.003, -0.115, 0.002], [s * 0.004, -0.16, 0.005], [s * 0.004, -0.196, 0.008]], H)
  const wide = curve([[0, 0.044], [0.17, 0.044], [0.4, 0.04], [0.64, 0.034], [0.84, 0.032], [1, 0.028]])
  const deep = curve([[0, 0.044], [0.17, 0.044], [0.4, 0.04], [0.64, 0.035], [0.84, 0.041], [1, 0.036]])
  const arm = (grow: (t: number) => number = () => 1) => sweep(path, (t, a) => {
    const e = round(t, 0.86, 1) * round(t, 0.17, 0) * grow(t)
    return [Math.cos(a) * wide(t) * e * H, Math.sin(a) * deep(t) * e * H]
  })
  const skin = arm()
  put(loft(skin, 26, 28, flat(look.fur)))
  const marks: BufferGeometry[] = []
  for (const [t, v] of [[0.38, 0.02], [0.52, 0.94], [0.64, 0.06]]) marks.push(spot(skin, t, s > 0 ? v : 0.5 - v, 0.0055 * H, look.dark, 0.0012 * H, 1.15, t * 7))
  const claw = mix(look.dark, INK, 0.7)
  const digits: BufferGeometry[] = []
  for (const k of [-1, 0, 1]) {
    const a = 0.12 + k * 0.5
    digit(look.fur, claw, new Vector3(s * 0.004 * H, -0.176 * H, (0.007 + k * 0.017) * H), new Vector3(0, -Math.cos(a), Math.sin(a)), 0.042 * H, 0.0175 * H, digits)
  }
  digits.forEach(put)
  const o = look.outfit
  if (o) put(loft(arm((t) => (t < 0.48 ? 1.24 : 0.8)), 50, 30, flat(o.color)))
  return { outlined: parts, plain: marks.map((g) => g.applyMatrix4(lean)) }
}

// ---- The tail ----

const TAIL_TWIST = -1.4

/** The tail (body-local; animal.ts pivots it at GECKO.tail): out of the hips, low behind, then curling up and over to
 *  one side so it shows from the front. */
export function geckoTail(look: Look) {
  const H = look.height
  const path = along([[0, 0.21, -0.06], [-0.008, 0.16, -0.2], [-0.04, 0.11, -0.32], [-0.1, 0.1, -0.44], [-0.17, 0.14, -0.54], [-0.225, 0.255, -0.585], [-0.26, 0.39, -0.555], [-0.3, 0.5, -0.5], [-0.365, 0.545, -0.46], [-0.425, 0.5, -0.44], [-0.45, 0.43, -0.44]], H)
  const r = curve([[0, 0.1], [0.14, 0.092], [0.35, 0.072], [0.6, 0.05], [0.85, 0.027], [1, 0.012]])
  const surf = sweep(path, (t, a) => {
    const e = round(t, 0.965, 1)
    return [Math.cos(a) * r(t) * e * H, Math.sin(a) * r(t) * 0.94 * e * H]
  })
  const fur = new Color(look.fur), cream = new Color(look.light)
  const tops = (look.mane?.length ? look.mane : [look.cap ?? look.fur]).map((c) => new Color(c))
  const top = new Color()
  const twist = (t: number) => TAIL_TWIST * smooth(0.22, 0.62, t)
  const tail = loft(surf, 90, 30, (t, v, _p, out) => {
    // (The path's own up is the tail's underside where it leaves the hips; up the curl the tail turns over, so its
    // cream side faces forward there and the bars run up its outer edge, as in the picture.)
    const back = -Math.sin(v * Math.PI * 2 + twist(t))
    const k = clamp01((t - 0.18) / 0.6) * (tops.length - 1)
    const i = Math.min(tops.length - 2, Math.floor(k))
    if (tops.length > 1) top.copy(tops[i]).lerp(tops[i + 1], k - i)
    else top.copy(tops[0])
    out.copy(fur).lerp(top, smooth(0.03, 0.2, t)).lerp(cream, smooth(-0.2, -0.4, back))
  })
  // The bars: a pale dash up each flank, from the cream edge toward the ridge, smaller toward the tip.
  const bars: BufferGeometry[] = []
  for (let k = 0; k < 11; k++) {
    const t = 0.16 + k * 0.072
    for (const flank of [Math.PI + 0.42, Math.PI * 2 - 0.42]) {
      const v = (flank - twist(t)) / (Math.PI * 2)
      bars.push(spot(surf, t, v, r(t) * 0.16 * H, look.ear ?? look.light, 0.0012 * H, 3, Math.PI / 2, 14, 3))
    }
  }
  return { tail, bars }
}

// ---- The head, the neck and the jaw ----

/** How far the jaw drops at rest and how much further the voice swings it (radians: top, bottom), like a bill. */
export interface JawSwing {
  rest: [number, number]
  talk: [number, number]
}

export function geckoHead(look: Look, f: { H: number; R: number; headY: number; eyeX: number; eyeY: number }) {
  const { H, R, headY } = f
  const ex = f.eyeX / R
  const ey = f.eyeY / R
  const fur = new Color(look.fur), cream = new Color(look.light), pink = new Color(MOUTH)
  const crown = new Color(look.cap ?? look.fur)
  const nose = new Color(mix(look.fur, look.cap ?? look.fur, 0.3)).lerp(new Color('#F26A6A'), 0.25)

  // The head's outline along it (R; z from the back of the skull to the tip of the snout): its half-width, its top,
  // its underside, and the height it is widest at, which is the lip from the corner of the mouth forward.
  const Z0 = -1, Z1 = 1.75, CORNER = 0.55
  // (Behind the eyes the skull is one ball: the outlines stay level and `cap` rounds them off, over the crown and
  // down into the nape.)
  const W = curve([[-1, 1.0], [-0.3, 1.04], [0.3, 1.03], [0.55, 0.92], [0.8, 0.65], [1.05, 0.5], [1.3, 0.42], [1.55, 0.37], [1.75, 0.33]])
  const TOP = curve([[-1, 0.99], [-0.15, 1.01], [0.25, 0.96], [0.5, 0.8], [0.75, 0.51], [1.0, 0.31], [1.3, 0.18], [1.55, 0.11], [1.75, 0.07]])
  const BOT = curve([[-1, -0.8], [0, -0.84], [0.5, -0.8], [1.0, -0.69], [1.75, -0.6]])
  const MID = curve([[-1, -0.06], [0.1, -0.08], [0.35, -0.2], [0.55, -0.32], [0.9, -0.38], [1.35, -0.4], [1.75, -0.38]])
  /** Where the cream of the jaw and throat stops: the lip, then from the corner of the mouth down to the neck. */
  const creamTop = (z: number) => (z >= CORNER ? MID(z) : MID(CORNER) - 0.26 * (CORNER - z))
  const SNOUT = 0.34
  const cap = (z: number) => round(z, Z0 + 0.97, Z0) * round(z, Z1 - SNOUT, Z1)
  const zOf = (u: number) => Z0 + (Z1 - Z0) * (0.5 - 0.5 * Math.cos(Math.PI * u))
  const uOf = (z: number) => Math.acos(1 - (2 * (z - Z0)) / (Z1 - Z0)) / Math.PI
  // The raised sockets: the skin swells smoothly over a ball behind each eye.
  // (The middle of each eye's picture is the point of its ball that faces the way the eye does.)
  const BALL = 0.44, BLEND = 0.36, EYE_Z = 0.84
  const balls = [-1, 1].map((s) => new Vector3(s * (ex - BALL * Math.sin(GECKO.eyeYaw)), ey, EYE_Z - BALL * Math.cos(GECKO.eyeYaw)))
  const local = (p: Vector3) => p.set(p.x * R, headY + p.y * R, p.z * R)
  const edge = (c: number) => Math.sign(c) * Math.abs(c) ** 0.9

  /** The head above the lip, and all of it behind the corner of the mouth; under the lip, the roof of the mouth. */
  const upper: Surf = (u, v, out) => {
    const z = zOf(u), a = v * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), e = cap(z), mid = MID(z)
    let y: number
    if (s >= 0) y = mid + (TOP(z) - mid) * e * s ** 0.9
    else {
      const whole = 1 - smooth(CORNER - 0.1, CORNER - 0.02, z)
      y = mid - (mid - BOT(z)) * e * whole * (-s) ** 0.88 + (1 - whole) * 0.04 * e * -s
    }
    out.set(W(z) * e * edge(c), y, z)
    if (s >= 0) swell(out, balls, BALL, BLEND)
    return local(out)
  }
  /** The jaw: its skin lies a hair over the head's own from well behind the corner of the mouth (so shut, the cheek
   *  and throat run on without a step), its back end closing inside the head; its rim tucks in under the lip, and its
   *  top is the floor of the mouth. */
  const J0 = -0.2, J1 = Z1 - 0.05, OVER = 1.003
  const zJaw = (u: number) => J0 + (J1 - J0) * (0.5 - 0.5 * Math.cos(Math.PI * u))
  const lower: Surf = (u, v, out) => {
    const z = zJaw(u), a = v * Math.PI * 2, c = Math.cos(a), s = Math.sin(a)
    const e = cap(z + 0.05) * round(z, CORNER - 0.2, J0)
    const mid = MID(z) + 0.004
    const y = s < 0 ? mid - (MID(z) - BOT(z)) * OVER * e * (-s) ** 0.88 : mid - 0.04 * e * s
    // (The rim tucks in under the lip toward the front; at the corner of the mouth it is flush with the cheek.)
    const tuck = OVER - (OVER - 0.975) * smooth(CORNER + 0.02, CORNER + 0.3, z)
    return local(out.set((tuck + (OVER - tuck) * clamp01(-s * 3)) * W(z) * e * edge(c), y, z))
  }

  const outlined: BufferGeometry[] = []
  const plain: BufferGeometry[] = []
  outlined.push(loft(upper, 90, 64, (u, v, p, out) => {
    const z = zOf(u), s = Math.sin(v * Math.PI * 2), y = (p.y - headY) / R
    // Purple-pink over the crown and down the back of the head, and a warm blush on the tip of the snout.
    out.copy(fur).lerp(crown, clamp01(smooth(0.28, 0.85, y) * (1 - smooth(0.2, 0.8, z)) + smooth(-0.05, -0.75, z) * smooth(-0.85, 0.3, y) * 0.9))
    if (s < -1e-6) {
      out.lerp(cream, smooth(-0.6, -0.25, z) * smooth(0.09, -0.09, y - creamTop(z)))
      out.lerp(pink, smooth(0.55, 0.85, smooth(CORNER - 0.3, CORNER + 0.02, z)) * smooth(0.25, 0.4, -s))
    } else out.lerp(nose, 0.42 * smooth(1.0, 1.5, z) * smooth(0, 0.3, s))
  }))
  // The neck, from inside the chest up into the skull: slim, a little wider at both ends, the cream of the belly
  // running up its front into the throat.
  const neckPath = along([[0, -0.085 * H, 0.004 * H], [0, -0.01 * H, 0.001 * H], [0, 0.06 * H, -0.018 * H], [0, headY - 0.45 * R, -0.26 * R]])
  const NECK_R = curve([[-0.085, 0.086], [-0.03, 0.081], [0, 0.074], [0.035, 0.068], [0.07, 0.07], [0.13, 0.09]])
  const mid = new Vector3()
  const neck = sweep(neckPath, (t, a) => {
    const r = NECK_R(neckPath(t, mid).y / H) * H
    return [Math.cos(a) * r, Math.sin(a) * r * 0.96]
  })
  outlined.push(loft(neck, 16, 40, (u, _v, p, out) => {
    neckPath(u, mid)
    const turn = Math.atan2(Math.abs(p.x), p.z - mid.z)
    out.copy(fur).lerp(cream, smooth(0.1, -0.06, turn - (0.86 + 0.62 * smooth(0, 0.075 * H, p.y))))
  }))

  // Freckles: a few bigger, softer ones over the crown, then many small ones, thick over the crown, round the eyes
  // and down the snout, none on the eyes themselves.
  const rnd = dice(5)
  const made: { p: Vector3; r: number }[] = []
  const q = new Vector3()
  const softer = mix(look.dark, look.cap ?? look.fur, 0.4)
  for (let i = 0; i < 4000 && made.length < 150; i++) {
    const big = made.length < 12
    const z = big ? -0.8 + rnd() * 1.05 : -0.9 + rnd() * 2.35
    const v = big ? 0.12 + rnd() * 0.26 : (0.04 + rnd() * 0.92) * 0.5
    const r = (big ? 0.04 + rnd() * 0.016 : 0.016 + rnd() * 0.015) * R
    const u = uOf(z)
    upper(u, v, q)
    const y = (q.y - headY) / R
    if (balls.some((b) => Math.hypot(q.x / R - b.x, (y - b.y - 0.04) / 1.12, q.z / R - b.z) < BALL + 0.12)) continue
    if (z > 1.42) continue
    if (!big && y < 0.1 && z < 0.2 && rnd() < 0.6) continue
    if (made.some((m) => m.p.distanceTo(q) < m.r + r + (big ? 0.1 : 0.045) * R)) continue
    made.push({ p: q.clone(), r })
    plain.push(spot(upper, u, v, r, big ? softer : look.dark, (big ? 0.005 : 0.006) * R, 1 + rnd() * 0.25, rnd() * Math.PI, big ? 14 : 10, big ? 2 : 1))
  }
  // The nostrils, near the tip of the snout.
  const nostril = mix(look.fur, INK, 0.72)
  for (const s of [-1, 1]) plain.push(spot(upper, uOf(1.68), 0.25 + s * 0.1, 0.03 * R, nostril, 0.007 * R, 1.4, 0.3 * s))

  // The smile: one fine dark line along the upper lip, round the front of the snout and back past each corner of the
  // mouth, where it turns up a little.
  const N = 80, TIP = 0.3, END = CORNER - 0.1
  const line: { p: Vector3; r: number }[] = []
  for (let i = 0; i <= N; i++) {
    const k = (i / N) * 2 - 1, a = Math.abs(k)
    // (Round the tip by angle, so the points go evenly round it, then straight back.)
    const z = a < TIP ? Z1 - SNOUT + SNOUT * Math.cos(Math.max(0.04, (a / TIP) * (Math.PI / 2))) : Z1 - SNOUT - (Z1 - SNOUT - END) * ((a - TIP) / (1 - TIP))
    const up = 0.003 + 0.007 * smooth(CORNER + 0.14, END, z)
    line.push({ p: upper(uOf(z), k < 0 ? 0.5 - up : up, new Vector3()), r: 0.017 * R * Math.sqrt(1 - a ** 6) })
  }
  const ahead = new Vector3(), side = new Vector3(), out2 = new Vector3()
  const UP = new Vector3(0, 1, 0)
  const lip = loft((u, v, out) => {
    const i = Math.round(u * N)
    const at = line[i]
    ahead.copy(line[Math.min(N, i + 1)].p).sub(line[Math.max(0, i - 1)].p).normalize()
    // (The lip is the head's widest line, so the way out of it is level.)
    out2.crossVectors(ahead, UP).normalize()
    if (out2.x * at.p.x + out2.z * Math.max(0, at.p.z - (Z1 - SNOUT) * R) < 0) out2.negate()
    side.crossVectors(ahead, out2).normalize()
    const a = v * Math.PI * 2
    return out.copy(at.p).addScaledVector(out2, (0.2 + Math.cos(a) * 0.6) * at.r).addScaledVector(side, Math.sin(a) * at.r)
  }, N, 8, flat(mix(look.fur, INK, 0.78)))

  const jaw = [loft(lower, 50, 64, (u, v, p, out) => {
    // (Behind the corner of the mouth it wears the cheek's own colors.)
    const z = zJaw(u)
    out.copy(fur).lerp(cream, Math.max(smooth(CORNER - 0.08, CORNER + 0.04, z), smooth(0.09, -0.09, (p.y - headY) / R - creamTop(z))))
    out.lerp(pink, smooth(0.12, 0.3, Math.sin(v * Math.PI * 2)))
  })]
  const jawPlain = [P.sphere(R, TONGUE, { at: [0, headY + (MID(1.15) - 0.04) * R, 1.15 * R], scale: [0.24, 0.05, 0.4] }, 36)]
  const hinge: V3 = [0, headY + MID(CORNER - 0.15) * R, (CORNER - 0.15) * R]
  const swing: JawSwing = look.open ? { rest: [0, 0.1], talk: [0, 0.2] } : { rest: [0, 0], talk: [0, 0.25] }
  return { outlined, plain, top: [] as BufferGeometry[], topPlain: [lip], jaw, jawPlain, hinge, swing, mouth: [0, headY + MID(1.65) * R, 1.67 * R] as V3 }
}
