// The base gecko on the shared chibi rig (every new gecko: Tuk and Kae are it, in their own colors and clothes). The
// jaw hinges to talk, the eyes follow rounded sockets and outfits fit over the bare body. Each marking is a patch
// lifted just off the same surface as the skin.
// Body coordinates are in heights H (body-local, feet at 0), head coordinates in head radii R from the head's middle
// (head-local: the pivot is the bottom of the neck), arm coordinates in H from the shoulder pivot (the arm hangs -y).
import { beginLeg } from './legs'
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, Matrix4, Vector3 } from 'three'
import { P, sculpt, type V3 } from '../geo'
import type { Look } from './look'

/** The sculpted gecko's proportions on the rig (animal.ts frameOf): the head's radius and its middle above the neck
 *  pivot (H), the eyes on it (R; `eyeX` times the look's eye spacing; `eyeYaw`: how far round to its side each eye
 *  faces, radians: a snouted head carries them on its front corners), the shoulders and the tail's root (H). */
export const GECKO = {
  R: 0.235,
  headY: 0.24,
  eyeX: 0.51,
  eyeYaw: 0.36,
  eyeY: 0.155,
  eyeSize: 0.28,
  shoulder: [0.096, 0.432, 0] as V3,
  tail: [0, 0.2, -0.085] as V3,
}

const MOUTH = '#B8475F'
const TONGUE = '#FF8FA8'
/** The back of the mouth: the pink deepens to this toward the throat, so an open mouth has an inside. */
const THROAT = '#7C2B4C'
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

/** Cloth over a shape, with an open hem: `outer(t)` is its outside from the top (0) down to the hem (1); there it
 *  turns in and runs back up `tuck` of the way along `inner` (the same shape, closer to the skin), so the edge is a
 *  soft rolled rim with the body standing inside it, not a lid. `TURN` of the rows are the outside. */
const TURN = 0.84
function hemmed(outer: Surf, inner: Surf, tuck: number): Surf {
  const a = new Vector3(), b = new Vector3()
  return (u, v, out) => {
    if (u <= TURN) return outer(u / TURN, v, out)
    const k = (u - TURN) / (1 - TURN)
    outer(1, v, a)
    inner(1 - tuck * k, v, b)
    return out.copy(a).lerp(b, k * (2 - k))
  }
}
/** Cloth's color: its own outside, a shade darker where it turns in under the hem (the body's shadow inside it). */
const cloth = (color: string): Paint => {
  const c = new Color(color), dark = new Color(mix(color, INK, 0.34))
  return (u, _v, _p, out) => void out.copy(c).lerp(dark, smooth(TURN, TURN + 0.07, u))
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

const BODY_FOOT = 0.13
const BODY_TOP = 0.56
// (Slim, like the fire dancers: the chest a little wider than the waist, the hips no wider than the legs need.)
const BODY_R = curve([[0.13, 0.09], [0.17, 0.104], [0.215, 0.11], [0.29, 0.098], [0.35, 0.1], [0.4, 0.108], [0.432, 0.108], [0.47, 0.098], [0.5, 0.087], [0.535, 0.066], [0.56, 0.05]])
const BODY_Z = curve([[0.105, 0], [0.22, 0.004], [0.35, 0.004], [0.5, -0.004]])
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
function legSurf(H: number, s: number, grow: (t: number) => number = () => 1, room: (t: number, a: number) => number = () => 1): Surf {
  const path = along([[s * 0.062, 0.215, 0], [s * 0.068, 0.13, 0.004], [s * 0.073, 0.072, 0.01], [s * 0.077, 0.042, 0.032], [s * 0.084, 0.03, 0.066], [s * 0.094, 0.027, 0.106]], H)
  const wide = curve([[0, 0.06], [0.35, 0.054], [0.6, 0.046], [0.8, 0.049], [1, 0.047]])
  const high = curve([[0, 0.078], [0.35, 0.062], [0.6, 0.046], [0.8, 0.032], [1, 0.025]])
  return sweep(path, (t, a) => {
    const e = round(t, 0.86, 1) * round(t, 0.24, 0) * grow(t) * room(t, a)
    const sn = Math.sin(a)
    return [Math.cos(a) * wide(t) * e * H, sn * high(t) * e * (sn < 0 && t > 0.6 ? 0.86 : 1) * H]
  })
}

/** A top's own outline (H): off the shoulders, straight down past the waist, a little wider at the hem. Its top end
 *  closes inside the neck. */
const TOP_Y = 0.517
const TOP_R = curve([[0.19, 0.129], [0.226, 0.1265], [0.27, 0.121], [0.33, 0.117], [0.39, 0.1185], [0.432, 0.1195], [0.468, 0.108], [0.5, 0.092], [0.517, 0.058]])
/** A top, from the neck (`t` 0) to its hem at `hemY` (1). `k`: 1 its outside, less the same shape closer to the skin
 *  (what the hem turns in to). */
const topSurf = (H: number, hemY: number, k: number): Surf => (t, v, out) => {
  const a = v * Math.PI * 2, c = Math.cos(a)
  // (More rows where the shoulders round over than down the straight sides.)
  // (At the back the hem rides up over the root of the tail.)
  const hem = hemY + (hemY > 0.21 ? 0.042 * smooth(-0.45, -1, c) : 0)
  const y = TOP_Y + (hem - TOP_Y) * t ** 0.82
  // Soft folds: nothing at the chest, opening toward the hem, and the hem itself not quite level.
  const low = smooth(0.4, hem, y)
  const fold = 1 + 0.024 * low * (0.6 * Math.cos(5 * a + 0.5) + 0.4 * Math.cos(3 * a - 1.1))
  const r = TOP_R(y) * fold * (1 - (1 - k) * smooth(0.46, 0.38, y))
  return out.set(Math.sin(a) * r * H, (y + 0.0045 * low * Math.cos(2 * a + 0.4)) * H, (c * r * (c > 0 ? 1.06 : 1) + BODY_Z(y) + 0.003 * low) * H)
}
/** How far down the leg a pair of shorts comes (along the leg's path). */
const SHORTS_HEM = 0.47
/** One leg of a pair of shorts, from the hip (`t` 0) to its hem (1): wider than the thigh in it and widening a
 *  little on the way down, less so on the inside where the two legs meet. `k`: 1 its outside, 0 close to the skin. */
function shortsLeg(H: number, s: number, k: number): Surf {
  const leg = legSurf(H, s, () => 1, (t, a) => {
    const out = 0.5 + 0.5 * Math.cos(a) * s
    const room = 1.2 + (0.2 + 0.1 * out) * smooth(0.08, SHORTS_HEM, t) + 0.02 * Math.cos(4 * a + s)
    return 0.88 + (room - 0.88) * k
  })
  return (t, v, out) => leg(t * SHORTS_HEM, v, out)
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
    const endLeg = beginLeg(s, outlined, plain)
    const leg = legSurf(H, s)
    outlined.push(loft(leg, 30, 30, flat(look.fur)))
    for (const [t, v] of [[0.34, 0.05], [0.44, 0.93], [0.52, 0.12]]) plain.push(spot(leg, t, s > 0 ? v : 0.5 - v, 0.0058 * H, look.dark, 0.0012 * H, 1.15, t * 9))
    // (And a couple of bigger, softer ones on the thigh.)
    for (const [t, v] of [[0.37, 0.985], [0.47, 0.035]]) plain.push(spot(leg, t, s > 0 ? v : 0.5 - v, 0.0115 * H, soft, 0.001 * H, 1.15, t * 5, 18, 2))
    // Three toes splayed out from the front of the foot.
    for (const k of [-1, 0, 1]) {
      const turn = s * 0.24 + k * 0.5
      const dir = new Vector3(Math.sin(turn), -0.04, Math.cos(turn)).normalize()
      digit(look.fur, claw, new Vector3((s * 0.087 + k * 0.018) * H, 0.027 * H, (0.082 - Math.abs(k) * 0.008) * H), dir, 0.055 * H, 0.023 * H, outlined)
    }
    endLeg()
  }
  const o = look.outfit
  if (o) {
    const dress = o.kind === 'dress'
    // The top hangs from the shoulders: it falls straight past the waist (it doesn't cling to it), a few soft folds
    // open toward the hem, and the hem stands a little off the hips, over the shorts.
    outlined.push(loft(hemmed(topSurf(H, dress ? 0.2 : 0.226, 1), topSurf(H, dress ? 0.2 : 0.226, 0.85), 0.14), 50, 72, cloth(o.color)))
    if (dress) outlined.push(P.cyl(0.118 * H, 0.19 * H, 0.15 * H, o.color, { at: [0, 0.2 * H, 0.008 * H] }, 48))
    if (o.shorts) {
      // Shorts: a roomy seat (its waist is under the top's hem) and two short wide legs, open at the hem.
      outlined.push(loft(bodySurf(H, (y) => 0.9 + 0.185 * smooth(0.285, 0.25, y)), 70, 60, flat(o.shorts)))
      for (const s of [-1, 1]) {
        const endLeg = beginLeg(s, outlined)
        outlined.push(loft(hemmed(shortsLeg(H, s, 1), shortsLeg(H, s, 0), 0.2), 50, 36, cloth(o.shorts)))
        endLeg()
      }
    }
    // The neck: a tee's ribbed band, lower in front; a polo, shirt or blouse has a fuller collar.
    const collar = o.kind === 'polo' || o.kind === 'shirt' || o.kind === 'blouse'
    outlined.push(P.torus(0.0885 * H, (collar ? 0.016 : 0.0105) * H, o.kind === 'blouse' ? '#FFFFFF' : collar ? o.color : mix(o.color, INK, 0.13), { at: [0, (collar ? 0.497 : 0.499) * H, -0.002 * H], rot: [Math.PI / 2 + (collar ? 0 : 0.13), 0, 0] }))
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
  if (o) {
    // A short sleeve: a tube off the shoulder, wider than the arm in it and open at the cuff, a little past halfway
    // to the elbow.
    const CUFF = 0.44
    const sleeve = (k: number): Surf => {
      const tube = sweep(path, (t, a) => {
        const r = (0.8 * wide(t) + k * (0.0235 + 0.006 * smooth(0.12, CUFF, t) + 0.0012 * Math.cos(3 * a))) * round(t, 0.17, 0) * H
        return [Math.cos(a) * r, Math.sin(a) * r]
      })
      return (t, v, out) => tube(t * CUFF, v, out)
    }
    put(loft(hemmed(sleeve(1), sleeve(0), 0.22), 50, 32, cloth(o.color)))
  }
  return { outlined: parts, plain: marks.map((g) => g.applyMatrix4(lean)) }
}

// ---- The tail ----

// A small hook behind the hip. Keep the tip below the elbow and close to the body as the tail swings.
export function geckoTail(look: Look) {
  const H = look.height
  const path = along([[0, 0.21, -0.06], [-0.02, 0.16, -0.19], [-0.075, 0.13, -0.29],
    [-0.15, 0.15, -0.36], [-0.21, 0.23, -0.37], [-0.25, 0.28, -0.34], [-0.28, 0.25, -0.31]], H)
  const radius = curve([[0, 0.066], [0.35, 0.058], [0.65, 0.045], [0.9, 0.025], [1, 0.014]])
  return loft(sweep(path, (t, a) => {
    const r = radius(t) * round(t, 0.96, 1) * H
    return [Math.cos(a) * r, Math.sin(a) * r]
  }), 48, 24, flat(look.fur))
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
  // The head's outline along it (R; z from the back of the skull to the tip of the snout): its half-width, its top,
  // its underside, and the height it is widest at, which is the lip from the corner of the mouth forward.
  const Z0 = -1, Z1 = 1.75, CORNER = 0.55
  // The cheek is widest just behind the smile. Keep the front broad under the eyes before
  // rounding it into the nose, with a shallow dip in the lip either side of the tip.
  const W = curve([[-1, 1.01], [-0.3, 1.06], [0.23, 1.09], [0.55, 1.02], [0.8, 0.88], [1.05, 0.73], [1.3, 0.61], [1.55, 0.47], [1.75, 0.38]])
  const TOP = curve([[-1, 0.94], [-0.15, 0.97], [0.25, 0.94], [0.5, 0.86], [0.75, 0.71], [1.0, 0.46], [1.3, 0.13], [1.55, 0.07], [1.75, 0.04]])
  const BOT = curve([[-1, -0.76], [0, -0.85], [0.5, -0.85], [1.0, -0.75], [1.75, -0.55]])
  const MID = curve([[-1, -0.1], [0.1, -0.2], [0.48, -0.24], [0.71, -0.21], [0.97, -0.295], [1.16, -0.32], [1.45, -0.29], [1.75, -0.255]])
  /** Where the cream of the jaw and throat stops: the lip, then from the corner of the mouth down to the neck. */
  const creamTop = (z: number) => (z >= CORNER ? MID(z) : MID(CORNER) - 0.26 * (CORNER - z))
  const SNOUT = 0.34
  const cap = (z: number) => round(z, Z0 + 0.97, Z0) * round(z, Z1 - SNOUT, Z1)
  const zOf = (u: number) => Z0 + (Z1 - Z0) * (0.5 - 0.5 * Math.cos(Math.PI * u))
  const uOf = (z: number) => Math.acos(1 - (2 * (z - Z0)) / (Z1 - Z0)) / Math.PI
  // Shape the surface in the same frame as the eye projection. A spherical cap under the
  // entire iris continues along its tangent into the cheek, including below the lower lid.
  const sin = Math.sin(GECKO.eyeYaw), cos = Math.cos(GECKO.eyeYaw)
  function eyeDome(p: Vector3) {
    if (p.z <= 0.3) return
    const dx = Math.abs(p.x) - ex, dz = p.z - 1.005
    const r = Math.hypot(dx * cos - dz * sin, p.y - ey)
    const radius = 0.52, edge = Math.min(r, 0.36)
    const h = Math.sqrt(radius ** 2 - edge ** 2)
    const cornea = 0.019 * Math.exp(-((r / 0.215) ** 2))
    const surface = cornea + h - radius - (r - edge) * edge / h
    const delta = surface - (dx * sin + dz * cos)
    const blend = 0.12
    // Only move the front of the socket. The brow and crown keep their original contour.
    const socket = smooth(0.3, 0.56, p.z) * smooth(0.56, 0.35, r) * smooth(0, 0.24, Math.abs(p.x))
    const lift = socket * (Math.max(0, delta) + Math.max(0, blend - Math.abs(delta)) ** 2 / (4 * blend))
    p.x += Math.sign(p.x) * sin * lift
    p.z += cos * lift
  }
  // Compress the skull and taper the snout further, keeping the lips, hinge and tongue together.
  const depth = (z: number) => 0.87 * z - Math.max(0, z - 0.84) * 0.34
  const local = (p: Vector3) => p.set(p.x * R, headY + p.y * R, p.z * R)
  const edge = (c: number) => Math.sign(c) * Math.abs(c) ** 0.9

  /** How high the roof of the mouth arches over the lip, and how deep the jaw's floor dips under it (R): a hollow
   *  each, so the open mouth is a space, not two plates. */
  const roof = (z: number) => Math.min(0.17, 0.36 * (TOP(z) - MID(z)))
  const FLOOR = 0.12
  /** The inside of the mouth's color at `z`: pink at the lips, deepening toward the throat. */
  const throat = new Color(THROAT)
  const inside = (z: number, out: Color) => out.copy(pink).lerp(throat, smooth(1.5, 0.7, z))
  const tmpC = new Color()
  const upper: Surf = (u, v, out) => {
    const z = zOf(u), a = v * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), e = cap(z), mid = MID(z)
    let y: number
    if (s >= 0) y = mid + (TOP(z) - mid) * e * s ** 0.9
    else {
      const whole = 1 - smooth(CORNER - 0.1, CORNER - 0.02, z)
      y = mid - (mid - BOT(z)) * e * whole * (-s) ** 1.04 + (1 - whole) * roof(z) * e * -s
    }
    out.set(W(z) * e * edge(c), y, depth(z))
    if (s >= 0) {
      // Taper the temples into the crown, leaving the cheek and jaw full.
      out.x *= 1 - 0.06 * smooth(-0.2, 0.62, y)
      eyeDome(out)
    }
    return local(out)
  }
  /** The jaw: its skin lies a hair over the head's own from well behind the corner of the mouth (so shut, the cheek
   *  and throat run on without a step), its back end closing inside the head; its rim tucks in under the lip, and its
   *  top is the floor of the mouth. */
  const J0 = -0.2, J1 = Z1 - 0.05, OVER = 1.009
  const zJaw = (u: number) => J0 + (J1 - J0) * (0.5 - 0.5 * Math.cos(Math.PI * u))
  const lower: Surf = (u, v, out) => {
    const z = zJaw(u), a = v * Math.PI * 2, c = Math.cos(a), s = Math.sin(a)
    const e = cap(z + 0.05) * round(z, CORNER - 0.2, J0)
    const mid = MID(z) + 0.004
    const y = s < 0 ? mid - (MID(z) - BOT(z)) * OVER * e * (-s) ** 1.04 : mid - FLOOR * e * s
    // (The rim tucks in under the lip toward the front; at the corner of the mouth it is flush with the cheek.)
    const tuck = OVER - (OVER - 0.975) * smooth(CORNER + 0.02, CORNER + 0.3, z)
    return local(out.set((tuck + (OVER - tuck) * clamp01(-s * 3)) * W(z) * e * edge(c), y, depth(z)))
  }

  const outlined: BufferGeometry[] = []
  const plain: BufferGeometry[] = []
  outlined.push(loft(upper, 90, 80, (u, v, p, out) => {
    const z = zOf(u), s = Math.sin(v * Math.PI * 2), y = (p.y - headY) / R
    out.copy(fur)
    if (s < -1e-6) {
      out.lerp(cream, smooth(-0.6, -0.25, z) * smooth(0.09, -0.09, y - creamTop(z)))
      out.lerp(inside(z, tmpC), smooth(0.55, 0.85, smooth(CORNER - 0.3, CORNER + 0.02, z)) * smooth(0.25, 0.4, -s))
    }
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

  // Bright specks over the face and crown (the only place a gecko has them), clear of the eyes and brows: down the
  // middle from the snout's bridge to the back of the head, and in pairs out to the temples and cheeks.
  for (const [z, offset, r] of [
    [1.2, 0, 0.05], [0.84, 0, 0.062], [0.46, 0, 0.08], [0.02, 0, 0.07], [-0.5, 0, 0.075],
    [0.5, 0.082, 0.058], [0.22, 0.106, 0.072], [-0.12, 0.17, 0.085], [-0.47, 0.085, 0.065],
    [0.3, 0.045, 0.05], [0.28, 0.19, 0.06], [-0.3, 0.225, 0.07], [0.02, 0.215, 0.058], [-0.72, 0.18, 0.06],
  ]) {
    for (const side of offset ? [-1, 1] : [0]) {
      plain.push(spot(upper, uOf(z), 0.25 + side * offset, r * R, look.ear ?? look.light, 0.005 * R, 1, 0, 20, 2))
    }
  }
  // The nostrils, near the tip of the snout.
  const nostril = mix(look.fur, INK, 0.72)
  for (const s of [-1, 1]) plain.push(spot(upper, uOf(1.68), 0.25 + s * 0.1, 0.03 * R, nostril, 0.007 * R, 1.4, 0.3 * s))

  // The smile: one fine dark line along the upper lip, round the front of the snout and back to the corners of the
  // mouth, where it turns up a little.
  const N = 80, TIP = 0.34, END = CORNER + 0.04
  const line: { p: Vector3; r: number }[] = []
  for (let i = 0; i <= N; i++) {
    const k = (i / N) * 2 - 1, a = Math.abs(k)
    // (Round the tip by angle, so the points go evenly round it, then straight back.)
    const z = a < TIP ? Z1 - SNOUT + SNOUT * Math.cos(Math.max(0.04, (a / TIP) * (Math.PI / 2))) : Z1 - SNOUT - (Z1 - SNOUT - END) * ((a - TIP) / (1 - TIP))
    const up = 0.003 + 0.003 * smooth(CORNER + 0.14, END, z)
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
    if (out2.x * at.p.x + out2.z * Math.max(0, at.p.z - depth(Z1 - SNOUT) * R) < 0) out2.negate()
    side.crossVectors(ahead, out2).normalize()
    const a = v * Math.PI * 2
    return out.copy(at.p).addScaledVector(out2, (0.2 + Math.cos(a) * 0.6) * at.r).addScaledVector(side, Math.sin(a) * at.r)
  }, N, 8, flat(mix(look.fur, INK, 0.78)))

  const jaw = [loft(lower, 50, 64, (u, v, p, out) => {
    // (Behind the corner of the mouth it wears the cheek's own colors.)
    const z = zJaw(u)
    out.copy(fur).lerp(cream, Math.max(smooth(CORNER - 0.08, CORNER + 0.04, z), smooth(0.09, -0.09, (p.y - headY) / R - creamTop(z))))
    out.lerp(inside(z, tmpC), smooth(0.12, 0.3, Math.sin(v * Math.PI * 2)))
  })]
  // The tongue: a soft rounded leaf lying in the floor of the mouth, a shallow groove down its middle. It is on a
  // pivot of its own at its root, so its tip can lift and reach as they talk.
  const TZ = 0.78, TLEN = 0.66
  const tongueAt: V3 = [0, headY + (MID(TZ) - FLOOR * 0.72) * R, depth(TZ) * R]
  const tongue = [sculpt(TONGUE, 28, (p) => {
    const t = (p.z + 1) / 2
    const w = 0.29 * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, 0.18 + t * 0.9)) ** 0.7) * (t > 0.7 ? Math.sqrt(Math.max(0, 1 - ((t - 0.7) / 0.3) ** 2.4)) : 1)
    const groove = p.y > 0 ? 0.3 * Math.exp(-((p.x / 0.3) ** 2)) * Math.sin(Math.PI * Math.min(1, t * 1.15)) : 0
    p.set(p.x * w * R, (p.y * (1 - groove) * 0.062 + 0.03 * t * t) * R, (depth(TZ + t * TLEN) - depth(TZ)) * R)
  }, { at: tongueAt })]
  const hinge: V3 = [0, headY + MID(CORNER - 0.15) * R, depth(CORNER - 0.15) * R]
  // (Wide enough to see into: a slit read as a flap, not a mouth.)
  const swing: JawSwing = look.open ? { rest: [0, 0.1], talk: [0, 0.34] } : { rest: [0, 0], talk: [0, 0.44] }
  const jawPlain: BufferGeometry[] = []
  return { outlined, plain, top: [] as BufferGeometry[], topPlain: [lip], jaw, jawPlain, tongue, tongueAt, hinge, swing, mouth: [0, headY + MID(1.65) * R, depth(1.67) * R] as V3 }
}
