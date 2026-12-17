// A smooth-coated otter for the shared chibi rig (2026-12-13, from the user's reference picture): a round
// head with full cheeks and flows into a thick neck, a creamy mask over the whole lower face and down the
// throat, a short soft muzzle with a wide nose on top, tiny round ears low on the sides, a pear of a body on short
// legs, arms that end in dark mitten paws, and a long thick tail that sweeps down and out behind to an upturned tip.
//
// It is a base body: complete with no clothes (cream chest and tummy, bare paws), and every color comes from the Look
// (`fur`, `light` the mask and tummy, `dark` the nose, `paws` the mittens and feet, `ear` inside the ears). Its
// clothes are cut to this body here (the rig's generic ones are for a capsule), and so are a cap and a bun's hair,
// which follow this head.
//
// Body coordinates are in heights H (body-local, feet at 0), head coordinates in head radii R from the head's middle
// (head-local: the head pivot is OTTER.headY below it, inside the neck), arm coordinates in H from the shoulder pivot.
import { beginLeg } from './legs'
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, Matrix4, TubeGeometry, Vector3, type ColorRepresentation } from 'three'
import { smoothstep } from '../../../sdk/math'
import { bake, P, sculpt, type V3 } from '../geo'
import type { Rig } from './animal'
import type { Look } from './look'

/** The otter's proportions on the rig (animal.ts frameOf), in H: the head's radius and its middle above the neck
 *  pivot, the shoulders on the pear's slope, the eyes (in R), and the tummy's radius (a life jacket goes round it). */
export const OTTER = {
  R: 0.26,
  headY: 0.22,
  shoulder: [0.124, 0.488, 0] as V3,
  eyeX: 0.45,
  eyeY: 0.1,
  eyeSize: 0.22,
  radius: 0.172,
  tail: [0, 0.2, -0.1] as V3,
}

const BLUSH = '#FF9DB8'
const MOUTH = '#7A2745'
const CAP = '#8FC9F5'
const CAP_DARK = '#6FB0E6'

const mix = (a: ColorRepresentation, b: ColorRepresentation, k: number) => '#' + new Color(a).lerp(new Color(b), k).getHexString()
/** The mitten paws and the feet: `paws`, or the fur deepened toward the nose's color. */
const pawsOf = (look: Look) => look.paws ?? mix(look.fur, look.dark, 0.6)

/** A smooth curve through [at, value] keys (ascending). */
function through(keys: readonly (readonly [number, number])[]) {
  const n = keys.length
  return (x: number) => {
    if (x <= keys[0][0]) return keys[0][1]
    if (x >= keys[n - 1][0]) return keys[n - 1][1]
    let i = 0
    while (x > keys[i + 1][0]) i++
    const [x1, y1] = keys[i]
    const [x2, y2] = keys[i + 1]
    const [x0, y0] = keys[Math.max(0, i - 1)]
    const [x3, y3] = keys[Math.min(n - 1, i + 2)]
    const h = x2 - x1
    const m1 = i > 0 ? (y2 - y0) / (x2 - x0) : (y2 - y1) / h
    const m2 = i + 2 < n ? (y3 - y1) / (x3 - x1) : (y2 - y1) / h
    const t = (x - x1) / h
    const t2 = t * t
    const t3 = t2 * t
    return (2 * t3 - 3 * t2 + 1) * y1 + (t3 - 2 * t2 + t) * h * m1 + (-2 * t3 + 3 * t2) * y2 + (t3 - t2) * h * m2
  }
}

/** One closed skin over rings of points (each ring the same count, going round), shut at both ends, shaded smooth.
 *  `color(p, i)` paints the points of ring i; two rings in the same place with different colors make a crisp edge. */
export function skin(rings: Vector3[][], color: (p: Vector3, i: number, j: number) => ColorRepresentation): BufferGeometry {
  const n = rings[0].length
  const pos: number[] = []
  for (const r of rings) for (const p of r) pos.push(p.x, p.y, p.z)
  const mid = (r: Vector3[]) => r.reduce((s, p) => s.add(p), new Vector3()).multiplyScalar(1 / n)
  const a = mid(rings[0])
  const b = mid(rings[rings.length - 1])
  const first = rings.length * n
  pos.push(a.x, a.y, a.z, b.x, b.y, b.z)
  const index: number[] = []
  for (let i = 0; i + 1 < rings.length; i++) {
    for (let j = 0; j < n; j++) {
      const p = i * n + j
      const q = i * n + ((j + 1) % n)
      const r = (i + 1) * n + ((j + 1) % n)
      const s = (i + 1) * n + j
      index.push(p, q, r, p, r, s)
    }
  }
  const last = (rings.length - 1) * n
  for (let j = 0; j < n; j++) {
    index.push(first, (j + 1) % n, j)
    index.push(first + 1, last + j, last + ((j + 1) % n))
  }
  // Facing out, whichever way the rings were wound.
  let vol = 0
  const u = new Vector3()
  const v = new Vector3()
  const w = new Vector3()
  for (let i = 0; i < index.length; i += 3) {
    u.fromArray(pos, index[i] * 3)
    v.fromArray(pos, index[i + 1] * 3)
    w.fromArray(pos, index[i + 2] * 3)
    vol += u.dot(v.cross(w))
  }
  if (vol < 0) for (let i = 0; i < index.length; i += 3) [index[i + 1], index[i + 2]] = [index[i + 2], index[i + 1]]
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setIndex(index)
  g.computeVertexNormals()
  // Points in the same place (a doubled ring at a color edge) share one normal, so no crease shows there.
  const nrm = g.attributes.normal
  const sum = new Map<string, Vector3>()
  const key = (i: number) => `${Math.round(pos[i * 3] * 2e4)},${Math.round(pos[i * 3 + 1] * 2e4)},${Math.round(pos[i * 3 + 2] * 2e4)}`
  const count = pos.length / 3
  for (let i = 0; i < count; i++) {
    const k = key(i)
    const s = sum.get(k)
    if (s) s.add(u.fromBufferAttribute(nrm, i))
    else sum.set(k, new Vector3().fromBufferAttribute(nrm, i))
  }
  for (let i = 0; i < count; i++) {
    u.copy(sum.get(key(i))!).normalize()
    nrm.setXYZ(i, u.x, u.y, u.z)
  }
  const out = bake(g, '#FFFFFF', {}, true)
  const rgb = out.attributes.color
  const c = new Color()
  for (let i = 0; i < rings.length; i++) {
    for (let j = 0; j < n; j++) {
      c.set(color(rings[i][j], i, j))
      rgb.setXYZ(i * n + j, c.r, c.g, c.b)
    }
  }
  c.set(color(a, 0, 0))
  rgb.setXYZ(first, c.r, c.g, c.b)
  c.set(color(b, rings.length - 1, 0))
  rgb.setXYZ(first + 1, c.r, c.g, c.b)
  return out
}

/** A limb or a tail: round sections of radius `radius(t)` (`flat`: wider than tall) along a path, in one skin.
 *  `edge`: where the color changes from `from` to `to`, on a ring of its own so the edge is crisp (`fade`: or softly,
 *  over this much either side). `tuck`: the far end
 *  turns in by this much instead of closing round (a cuff, a hem). `upright`: the limb hangs down (an arm, a leg). */
function limb(path: (t: number) => Vector3, radius: (t: number) => number, rows: number, around: number, paint: { from: ColorRepresentation; to?: ColorRepresentation; edge?: number; fade?: number; tuck?: number; upright?: boolean }, shape?: (t: number, a: number) => number, flat = 1) {
  const ts: number[] = []
  for (let i = 0; i <= rows; i++) ts.push(i / rows)
  let edge = -1
  if (paint.edge !== undefined && !paint.fade) {
    edge = Math.round(paint.edge * rows)
    ts.splice(edge, 0, ts[edge])
  }
  if (paint.tuck) ts.push(1)
  // (One reference for the whole limb, so its rings never twist: +z for one that hangs down, +y for one that lies along.)
  const up0 = paint.upright ? new Vector3(0, 0, 1) : new Vector3(0, 1, 0)
  const rings = ts.map((t, i) => {
    const c = path(t)
    const ahead = path(Math.min(1, t + 0.01)).sub(path(Math.max(0, t - 0.01))).normalize()
    const side = new Vector3().crossVectors(ahead, up0).normalize()
    const up = new Vector3().crossVectors(side, ahead).normalize()
    const r = radius(t) - (paint.tuck && i === ts.length - 1 ? paint.tuck : 0)
    const ring: Vector3[] = []
    for (let j = 0; j < around; j++) {
      const a = (j / around) * Math.PI * 2
      const k = r * (shape ? shape(t, a) : 1)
      ring.push(new Vector3().copy(c).addScaledVector(side, Math.cos(a) * k * flat).addScaledVector(up, (Math.sin(a) * k) / flat))
    }
    return ring
  })
  if (paint.fade && paint.edge !== undefined && paint.to) {
    const a = new Color(paint.from)
    const b = new Color(paint.to)
    const c = new Color()
    return skin(rings, (_p, i) => c.copy(a).lerp(b, smoothstep(paint.edge! - paint.fade!, paint.edge! + paint.fade!, ts[i])))
  }
  return skin(rings, (_p, i) => (edge >= 0 && i > edge ? paint.to ?? paint.from : paint.from))
}

/** A rounded end for a limb's radius: 0 at t = 0, full by `by`. */
const cap = (t: number, by: number) => (t >= by ? 1 : Math.sqrt(Math.max(0, 1 - (1 - t / by) ** 2)))

// ---- The body: a pear on short legs ----

/** The pear's outline by height (H): its half-width, how far its front stands out, and its back. */
const BODY_Y = [0.088, 0.607] as const
const WIDE = through([[0.088, 0.03], [0.1, 0.112], [0.13, 0.153], [0.17, 0.174], [0.22, 0.182], [0.28, 0.178], [0.34, 0.168], [0.409, 0.156], [0.478, 0.144], [0.524, 0.134], [0.558, 0.112], [0.587, 0.08], [0.607, 0.03]])
const FRONT = through([[0.088, 0.03], [0.1, 0.098], [0.13, 0.146], [0.17, 0.162], [0.22, 0.172], [0.28, 0.173], [0.34, 0.163], [0.409, 0.15], [0.478, 0.138], [0.524, 0.12], [0.558, 0.1], [0.587, 0.072], [0.607, 0.03]])
const BACK = through([[0.088, 0.03], [0.1, 0.094], [0.13, 0.138], [0.17, 0.162], [0.22, 0.168], [0.28, 0.16], [0.34, 0.148], [0.409, 0.136], [0.478, 0.124], [0.524, 0.112], [0.558, 0.098], [0.587, 0.074], [0.607, 0.03]])

/** A point of the body's surface at a height and a turn round it (0: the front), `off` out from it (all in H). */
function bodyAt(H: number, round: V3, y: number, turn: number, off = 0, out = new Vector3()) {
  const s = Math.sin(turn)
  const c = Math.cos(turn)
  return out.set(s * (WIDE(y) + off) * round[0] * H, y * H, c * ((c > 0 ? FRONT(y) : BACK(y)) + off) * round[2] * H)
}

/** The cream of the chest and tummy: its half-width by height (H), down from the throat to a round end. */
const BIB = through([[0.135, 0], [0.142, 0.04], [0.16, 0.08], [0.2, 0.108], [0.27, 0.12], [0.363, 0.11], [0.455, 0.1], [0.524, 0.1], [0.593, 0.13]])

/** A shell over the pear between two heights: the body's own skin (`off` 0) or cloth `off` out from it, its ends
 *  tucked in so a hem is a real edge. `flare(y)`: more room at that height (a skirt). */
function shell(H: number, round: V3, from: number, to: number, off: number, rows: number, around: number, color: (p: Vector3, y: number, turn: number) => ColorRepresentation, flare?: (y: number) => number) {
  const ys: number[] = []
  const whole = off === 0
  // (The whole body bunches its rings toward the ends, which close round; cloth has a tucked ring at each end.)
  for (let i = 0; i <= rows; i++) ys.push(whole ? from + (to - from) * (1 - Math.cos((Math.PI * i) / rows)) / 2 : from + ((to - from) * i) / rows)
  const tuck = whole ? [] : [0, ys.length + 1]
  if (!whole) {
    ys.unshift(from)
    ys.push(to)
  }
  const rings = ys.map((y, i) => {
    const ring: Vector3[] = []
    const o = tuck.includes(i) ? -0.02 : off + (flare ? flare(y) : 0)
    for (let j = 0; j < around; j++) ring.push(bodyAt(H, round, y, (j / around) * Math.PI * 2, o))
    return ring
  })
  return skin(rings, (p, i, j) => color(p, ys[i], (j / around) * Math.PI * 2))
}

/** A leg and its foot in one skin: a short thick leg, the foot short, wide and round with three soft toes, turned out
 *  a little; the fur deepens into the paws' color down the ankle. `s`: -1 left, 1 right. */
function leg(look: Look, s: number, x: number, k: number) {
  const H = look.height
  // The half-width, the front and the back of each section, by height.
  const wide = through([[0, 0.058], [0.004, 0.078], [0.012, 0.09], [0.026, 0.094], [0.04, 0.09], [0.054, 0.08], [0.07, 0.071], [0.12, 0.07], [0.17, 0.07], [0.2, 0.06]])
  const front = through([[0, 0.082], [0.004, 0.106], [0.012, 0.12], [0.026, 0.126], [0.04, 0.116], [0.054, 0.096], [0.07, 0.077], [0.12, 0.07], [0.17, 0.07], [0.2, 0.06]])
  const back = through([[0, 0.038], [0.004, 0.052], [0.012, 0.06], [0.026, 0.063], [0.04, 0.064], [0.054, 0.066], [0.07, 0.067], [0.12, 0.068], [0.17, 0.068], [0.2, 0.06]])
  const ys = [0, 0.004, 0.008, 0.012, 0.019, 0.026, 0.033, 0.04, 0.047, 0.054, 0.062, 0.07, 0.085, 0.1, 0.12, 0.145, 0.17, 0.2]
  const around = 60
  const turn = s * 0.22
  // (Three round toes along the front of the foot, with soft grooves between them.)
  const toes = (y: number, a: number) => 1 + 0.15 * smoothstep(0.062, 0.03, y) * smoothstep(1.3, 0.85, Math.abs(Math.atan2(Math.sin(a), Math.cos(a)))) * (Math.cos(a * 5.4) - 0.25)
  const rings = ys.map((y) => {
    const ring: Vector3[] = []
    for (let j = 0; j < around; j++) {
      const a = (j / around) * Math.PI * 2
      const c = Math.cos(a)
      const px = Math.sin(a) * wide(y) * k
      const pz = c * (c > 0 ? front(y) * toes(y, a) : back(y)) * k
      ring.push(new Vector3((x + px * Math.cos(turn) + pz * Math.sin(turn)) * H, y * H, (-px * Math.sin(turn) + pz * Math.cos(turn) + 0.004) * H))
    }
    return ring
  })
  const paw = new Color(pawsOf(look))
  const fur = new Color(look.fur)
  const c = new Color()
  return skin(rings, (p) => c.copy(paw).lerp(fur, smoothstep(0.028, 0.105, p.y / H)))
}

const legX = (c: number) => 0.088 * (1 + (c - 1) * 0.7)

/** A phaa sin, the tube skirt of the north, under the top's hem: round the hips, then straight down, narrowing a
 *  little to a hem at the ankles that clears the legs, so the toes show under it; the tail comes out through its
 *  back. Woven in one color with two fine pale stripes, and a hem band (the tin sin) under a thin gold line.
 *  `x`, `k`: where the legs are and how thick (otterBody). */
function skirt(H: number, round: V3, cloth: { color: string; band: string }, x: number, k: number) {
  const hip = 0.215
  const hem = 0.06
  const off = 0.008
  // (The hem's half-width, front and back, in the body's own measure: close round the legs, and short of the toes.)
  const end = [Math.max(0.9 * (WIDE(hip) + off), (x + 0.071 * k + 0.014) / round[0]), Math.max(0.7 * (FRONT(hip) + off), (0.077 * k + 0.03) / round[2]), Math.max(0.8 * (BACK(hip) + off), (0.067 * k + 0.02) / round[2])]
  const at = (y: number, turn: number) => {
    const s = Math.sin(turn)
    const c = Math.cos(turn)
    const yy = Math.max(y, hip)
    // (Below the hips the cloth hangs: straight at first, then in a little toward the hem.)
    const t = y >= hip ? 0 : ((hip - y) / (hip - hem)) ** 1.4
    const wide = WIDE(yy) + off + (end[0] - WIDE(hip) - off) * t
    const deep = (c > 0 ? FRONT(yy) : BACK(yy)) + off + (end[c > 0 ? 1 : 2] - (c > 0 ? FRONT(hip) : BACK(hip)) - off) * t
    return new Vector3(s * wide * round[0] * H, y * H, c * deep * round[2] * H)
  }
  const stripe = mix(cloth.color, '#FFFFFF', 0.6)
  const bands: [number, number, string][] = [[0.3, 0.196, cloth.color], [0.196, 0.189, stripe], [0.189, 0.172, cloth.color], [0.172, 0.165, stripe], [0.165, 0.121, cloth.color], [0.121, 0.114, '#FFE7A8'], [0.114, hem, cloth.band]]
  const around = 72
  const rings: Vector3[][] = []
  const colors: string[] = []
  const ring = (y: number, color: string, tuck = 1) => {
    const r: Vector3[] = []
    for (let j = 0; j < around; j++) {
      const p = at(y, (j / around) * Math.PI * 2)
      r.push(p.set(p.x * tuck, p.y, p.z * tuck))
    }
    rings.push(r)
    colors.push(color)
  }
  ring(bands[0][0], cloth.color, 0.9)
  for (const [from, to, color] of bands) {
    const rows = Math.max(1, Math.round((from - to) / 0.007))
    for (let i = 0; i <= rows; i++) ring(from + ((to - from) * i) / rows, color)
  }
  // (The hem turns in underneath, so it is a real edge.)
  ring(hem, cloth.band, 0.86)
  return skin(rings, (_p, i) => colors[i])
}

/** The body: the pear with its cream chest and tummy, the legs and bare feet, and the clothes cut to fit (`outfit`). */
export function otterBody(look: Look, round: V3) {
  const H = look.height
  const c = look.chub ?? 1
  const fur = new Color(look.fur)
  const light = new Color(look.light)
  const shade = new Color()
  const outlined: BufferGeometry[] = []
  const plain: BufferGeometry[] = []
  outlined.push(shell(H, round, BODY_Y[1], BODY_Y[0], 0, 42, 80, (p, y) => {
    // (The bottom, under the shorts' legs, is cloth too: it shows between them when the body leans back on a seat.)
    if (look.outfit?.shorts && y < 0.135) return look.outfit.shorts
    // (How far inside the edge, measured square to it, so the edge is as soft along the bottom as down the sides.)
    const slope = (BIB(y + 0.004) - BIB(y - 0.004)) / 0.008
    const cream = p.z > 0 ? smoothstep(-0.009, 0.009, (BIB(y) - Math.abs(p.x) / (H * round[0])) / Math.hypot(1, slope)) : 0
    return shade.copy(fur).lerp(light, cream)
  }))
  const k = 1 + (c - 1) * 0.6
  for (const s of [-1, 1]) {
    const endLeg = beginLeg(s, outlined)
    outlined.push(leg(look, s, s * legX(c), k))
    endLeg()
  }

  const o = look.outfit
  if (o) {
    const cloth = 0.011
    // The top: from the neck to its hem on the tummy (a long shirt's lower, a dress's a skirt to the knees).
    const hem = o.kind === 'dress' ? 0.125 : o.kind === 'shirt' ? 0.215 : o.skirt ? 0.272 : 0.248
    const flare = (y: number) => (o.kind === 'dress' ? 0.075 * smoothstep(0.34, 0.125, y) : 0.004 * smoothstep(hem + 0.06, hem, y))
    outlined.push(shell(H, round, 0.584, hem, cloth, 20, 64, () => o.color, flare))
    const chest = (y: number, x = 0, lift = 0.004): V3 => {
      const z = (FRONT(y) + cloth + flare(y)) * Math.sqrt(Math.max(0, 1 - (x / (WIDE(y) + cloth)) ** 2))
      return [x * round[0] * H, y * H, (z + lift) * round[2] * H]
    }
    if (o.shorts) {
      // Shorts under the top's hem: round the hips, then two short straight legs, each with a hem.
      outlined.push(shell(H, round, 0.275, 0.118, 0.007, 16, 64, () => o.shorts!))
      const hemmed = mix(o.shorts, '#1E1830', 0.16)
      for (const s of [-1, 1]) {
        const endLeg = beginLeg(s, outlined)
        outlined.push(limb((t) => new Vector3(s * (legX(c) + 0.004) * H, (0.215 - 0.127 * t) * H, 0.016 * H), (t) => (0.089 + 0.009 * t) * k * H, 12, 40, { from: o.shorts, to: hemmed, edge: 0.84, tuck: 0.022 * H, upright: true }, undefined, 0.9))
        endLeg()
      }
    }
    if (o.skirt) outlined.push(skirt(H, round, o.skirt, legX(c), k))
    const trim = o.lace ?? (o.kind === 'blouse' ? '#FFFFFF' : null)
    if (o.kind === 'polo' || (o.kind === 'shirt' && o.print)) {
      // A soft collar: two flaps lying open at the neck, and buttons down the front.
      for (const s of [-1, 1]) outlined.push(P.rbox(0.085 * H, 0.014 * H, 0.062 * H, 0.006 * H, o.color, { at: [s * 0.05 * H, 0.566 * H, 0.108 * H * round[2]], rot: [0.62, 0, s * -0.42] }))
      plain.push(...(o.kind === 'polo' ? [0.51, 0.455] : [0.48, 0.4, 0.32]).map((y) => P.sphere(0.009 * H, '#FFFFFF', { at: chest(y), scale: [1, 1, 0.5] }, 12)))
    } else if (o.kind === 'shirt') {
      plain.push(...[0.51, 0.435, 0.36, 0.285].map((y) => P.sphere(0.011 * H, '#E8B85C', { at: chest(y), scale: [1, 1, 0.5] }, 12)))
    } else if (trim) {
      // A blouse: a little round collar and two buttons (lace: the collar and the hem's edge in its color).
      outlined.push(P.torus(0.118 * H, 0.014 * H, trim, { at: [0, 0.572 * H, 0.004 * H], rot: [Math.PI / 2 - 0.12, 0, 0], scale: [round[0], round[2], 1] }))
      plain.push(...[0.5, 0.43].map((y) => P.sphere(0.009 * H, o.lace ?? '#FFE7A8', { at: chest(y), scale: [1, 1, 0.5] }, 12)))
      if (o.lace) outlined.push(P.torus((WIDE(hem) + cloth + 0.004) * H, 0.007 * H, o.lace, { at: [0, hem * H, 0.011 * H * round[2]], rot: [Math.PI / 2, 0, 0], scale: [round[0], round[2] * ((FRONT(hem) + BACK(hem)) / (2 * WIDE(hem))), 1] }))
    }
  }
  return { outlined, plain }
}

// ---- The arms ----

/** An arm and its mitten paw in one skin (shoulder-local: it hangs down and a little out), the paw in the paws'
 *  color (the fur deepens into it at the wrist), a thumb on its inner side. In clothes, a short sleeve over the upper arm. */
export function otterArm(look: Look, s: number) {
  const H = look.height
  const curve = new CatmullRomCurve3([new Vector3(-s * 0.006, 0.016, 0), new Vector3(s * 0.036, -0.07, 0.002), new Vector3(s * 0.074, -0.14, 0.012), new Vector3(s * 0.094, -0.21, 0.03)].map((p) => p.multiplyScalar(H)))
  const path = (t: number) => curve.getPoint(t)
  const thick = through([[0, 0.054], [0.3, 0.051], [0.62, 0.046], [0.8, 0.056], [0.9, 0.056], [1, 0.05]])
  const radius = (t: number) => thick(t) * H * cap(t, 0.1) * cap(1 - t, 0.13)
  // (The thumb: a soft bump on the paw's inner front.)
  const thumbAt = s > 0 ? Math.PI * 0.3 : Math.PI * 0.7
  const thumb = (t: number, a: number) => {
    const d = Math.atan2(Math.sin(a - thumbAt), Math.cos(a - thumbAt))
    return 1 + 0.3 * Math.exp(-((d / 0.5) ** 2) - ((t - 0.8) / 0.075) ** 2)
  }
  const parts = [limb(path, radius, 24, 36, { from: look.fur, to: pawsOf(look), edge: 0.66, fade: 0.1, upright: true }, thumb)]
  const o = look.outfit
  if (o) {
    // It starts as a ball round the shoulder's pivot, so it meets the top in the same line wherever the arm swings (cut
    // off flat, it came away from the shoulder when he raised his arms). Its end tucks in under the arm, so the cuff is
    // a real edge.
    const to = o.kind === 'shirt' ? 0.5 : 0.4
    const BALL_R = 0.064 * H
    const out = path(0.2).normalize()
    const cuff = path(to)
    const reach = cuff.length()
    const sleeve = (t: number) => {
      const d = (reach + BALL_R) * t - BALL_R
      // (Straight through the ball, then along the arm.)
      return d <= 0 ? out.clone().multiplyScalar(d) : out.clone().multiplyScalar(d).lerp(cuff.clone().multiplyScalar(d / reach), d / reach)
    }
    const sleeveR = (t: number) => {
      const d = (reach + BALL_R) * t - BALL_R
      return d < 0 ? Math.sqrt(Math.max(0, BALL_R ** 2 - d * d)) : BALL_R + ((thick(to) + 0.012) * H - BALL_R) * (d / reach)
    }
    parts.push(limb(sleeve, sleeveR, 18, 36, { from: o.color, tuck: 0.018 * H, upright: true }))
    if (o.lace) parts.push(limb((t) => path(to * (0.94 + 0.06 * t)), () => (thick(to) + 0.016) * H, 2, 36, { from: o.lace, upright: true }))
  }
  return parts
}

// ---- The tail ----

/** The tail (body-local): long and thick, down and out behind, sweeping to one side so it shows from the front, its
 *  one long even taper in one gentle curve, the tip lifting a little. It clears the ground by a hand, with room to wag. */
export function otterTail(look: Look, round: V3) {
  const H = look.height
  const [x0, y0, z0] = OTTER.tail
  const pts = [[x0, y0, z0], [-0.015, 0.158, -0.235], [-0.065, 0.12, -0.36], [-0.14, 0.098, -0.47], [-0.225, 0.092, -0.565], [-0.31, 0.104, -0.645], [-0.385, 0.135, -0.705]]
  const curve = new CatmullRomCurve3(pts.map(([x, y, z]) => new Vector3(x * H, y * H, z * H * round[2])))
  const thick = through([[0, 0.086], [0.25, 0.079], [0.5, 0.063], [0.75, 0.043], [1, 0.02]])
  return limb((t) => curve.getPoint(t), (t) => thick(t) * H * cap(1 - t, 0.045) * cap(t, 0.05), 34, 36, { from: look.fur }, undefined, 1.07)
}

// ---- The head ----

/** Two soft pads meeting under the nose, with a shallow groove down the middle. */
function muzzle(x: number, y: number) {
  const pad = (cx: number) => {
    const d = ((x - cx) / 0.29) ** 2 + ((y + 0.32) / 0.24) ** 2
    return Math.exp(-(d ** 1.5))
  }
  return 0.244 * (pad(0.222) + pad(-0.222))
}

const skullWidth = (y: number) => 1.07 - 0.07 * y
const skullDepth = (y: number) => 0.956 - 0.036 * y

/** The bottom half, by height below the head's middle (R): its half-width, its front and its back. The full cheeks
 *  turn in under the jaw to the thick neck in one curve, and the neck runs straight down into the shoulders, which
 *  widen out of it: no step where the head meets the body. */
const NECK_END = -1.3
const HALF = through([[-1.3, 0.6], [-1.08, 0.6], [-1, 0.595], [-0.92, 0.6], [-0.82, 0.68], [-0.72, 0.825], [-0.6, 0.93], [-0.45, 1.01], [-0.3, 1.056], [-0.15, 1.074], [0, 1.07], [0.15, 1.053]])
const FACE = through([[-1.3, 0.55], [-1.08, 0.55], [-1, 0.545], [-0.92, 0.545], [-0.82, 0.575], [-0.7, 0.71], [-0.57, 0.865], [-0.4, 0.94], [-0.2, 0.972], [0, 0.956], [0.15, 0.93]])
const NAPE = through([[-1.3, 0.43], [-1.08, 0.45], [-1, 0.465], [-0.92, 0.49], [-0.82, 0.52], [-0.7, 0.63], [-0.57, 0.78], [-0.4, 0.89], [-0.2, 0.925], [0, 0.92], [0.15, 0.91]])

/** In clothes the neck is a ball joint instead (R): under the jaw it draws in to a ball round the head's own pivot,
 *  inside the top, so however the head tips or turns the neck never comes out through the cloth. (The bare neck is
 *  wider than the top: it swung out through the chest when he looked up.) */
const BALL = 0.4
const PIVOT = -OTTER.headY / OTTER.R
const BALL_END = PIVOT - BALL
function ballNeck(p: Vector3, y: number) {
  const ball = Math.sqrt(Math.max(0, BALL ** 2 - Math.min(0, y - PIVOT) ** 2))
  const k = smoothstep(-0.72, -1, y)
  const wide = Math.hypot(p.x, p.z)
  const to = 1 + (Math.min(1, ball / wide) - 1) * k
  p.x *= to
  p.z *= to
  return p
}

/** The head's surface `down` radians from the crown at a turn round it (0: the front), in R: the top half only (a
 *  cap and hair follow it). */
function headAt(down: number, turn: number, out = new Vector3()) {
  const y = Math.cos(down)
  const r = Math.sin(down)
  const z = r * Math.cos(turn)
  out.set(r * Math.sin(turn) * skullWidth(y), y * (1 - 0.04 * y * y), z * (z > 0 ? skullDepth(y) : 0.92) - 0.02)
  if (z > 0) out.z += muzzle(out.x, out.y)
  return out
}

/** The bottom half at a height (R, below 0) and a turn. `round`: a round tummy's shoulders are wider, and the mantle
 *  on them with it. */
function jawAt(y: number, turn: number, round: V3, out = new Vector3()) {
  const s = Math.sin(turn)
  const c = Math.cos(turn)
  const on = smoothstep(-0.9, -1.2, y)
  out.set(s * HALF(y) * (1 + (round[0] - 1) * on), y, c * (c > 0 ? FACE(y) : NAPE(y)) * (1 + (round[2] - 1) * on) - 0.02)
  if (c > 0) out.z += muzzle(out.x, y)
  return out
}

/** How far forward the face is at (x, y), in R. */
export function otterFront(x: number, y: number) {
  if (y < 0) {
    const s = Math.max(-1, Math.min(1, x / HALF(y)))
    return Math.sqrt(1 - s * s) * FACE(y) - 0.02 + muzzle(x, y)
  }
  let py = y
  for (let i = 0; i < 3; i++) py = Math.min(0.999, y / (1 - 0.04 * py * py))
  const sr = Math.sqrt(1 - py * py)
  const s = Math.max(-1, Math.min(1, x / (sr * skullWidth(py))))
  return sr * Math.sqrt(1 - s * s) * skullDepth(py) - 0.02 + muzzle(x, y)
}

/** The top edge of the cream mask by the turn round the head from the nose (radians), in R: a wedge of fur comes
 *  down the bridge to the nose, the cream rises beside it and runs under the eyes, out over the cheeks, and down the
 *  sides of the throat. */
const MASK = through([[0, -0.17], [0.1, -0.13], [0.2, -0.075], [0.3, -0.1], [0.42, -0.2], [0.6, -0.16], [0.85, 0.06], [1.1, 0.035], [1.3, -0.18], [1.45, -0.5], [1.55, -0.9], [1.65, -2.6]])

/** The head: the head and neck in one skin with the mask painted on, ears, the tuft on the crown, the nose, and the
 *  closed smile (`smile`, built round `mouth`). */
export function otterHead(look: Look, f: { R: number; headY: number }, round: V3, bare = true) {
  const { R, headY } = f
  const at = (x: number, y: number, z: number): V3 => [R * x, headY + R * y, R * z]
  const on = (x: number, y: number, lift = 0): V3 => at(x, y, otterFront(x, y) + lift)
  const fur = new Color(look.fur)
  const light = new Color(look.light)
  const blush = new Color(BLUSH)
  const shade = new Color()
  const around = 120
  const rings: Vector3[][] = []
  const ring = (at: (turn: number) => Vector3) => {
    const r: Vector3[] = []
    for (let j = 0; j < around; j++) r.push(at((j / around) * Math.PI * 2))
    rings.push(r)
  }
  for (let i = 1; i <= 24; i++) ring((turn) => headAt((Math.PI / 2) * (i / 24), turn))
  // (The neck ends well inside the shoulders.)
  for (let i = 1; i <= 46; i++) {
    if (look.outfit) ring((turn) => ballNeck(jawAt((BALL_END * i) / 46, turn, round), (BALL_END * i) / 46))
    else ring((turn) => jawAt((NECK_END * i) / 46, turn, round))
  }
  const face = skin(rings, (p) => {
    const turn = Math.atan2(Math.abs(p.x), p.z + 0.12)
    const slope = (MASK(turn + 0.02) - MASK(turn - 0.02)) / 0.04 / 0.9
    // (Down the neck the cream narrows to the width of the chest's, so the throat runs on into it.)
    const throat = (1.5 - 0.86 * smoothstep(-0.6, -1.04, p.y) - Math.atan2(Math.abs(p.x), p.z + 0.02)) * 0.6
    const cream = smoothstep(-0.115, 0.115, Math.min((MASK(turn) - p.y) / Math.hypot(1, slope), throat))
    shade.copy(fur).lerp(light, cream)
    // (A soft pink on the cheeks, in the cream.)
    if (look.blush !== false && p.z > 0) shade.lerp(blush, 0.3 * cream * Math.exp(-(((Math.abs(p.x) - 0.63) / 0.15) ** 2) - ((p.y + 0.34) / 0.1) ** 2))
    return shade
  })
  face.scale(R, R, R).translate(0, headY, 0)
  const outlined: BufferGeometry[] = [face]
  const plain: BufferGeometry[] = []

  const inner = look.ear ?? mix(look.fur, look.dark, 0.45)
  for (const s of [-1, 1]) {
    // Tiny round ears low on the sides, cupped forward: fur outside, darker inside.
    const turn: V3 = [0, s * 0.5, -s * 0.2]
    outlined.push(sculpt(look.fur, 28, (p) => p.set(p.x * 0.17, p.y * 0.175, p.z * 0.085), { at: at(s * 1.01, 0.25, -0.04), rot: turn, scale: [R, R, R] }))
    plain.push(sculpt(inner, 20, (p) => p.set(p.x * 0.1, p.y * 0.108, p.z * 0.04), { at: at(s * 1.03, 0.25, 0.035), rot: turn, scale: [R, R, R] }))
    // Two fine whiskers per cheek, curving back and tapering to white tips.
    for (const i of [0, 1]) {
      const y = -0.29 - i * 0.085
      const z = otterFront(0.34, y)
      const path = (t: number) => new Vector3(...at(s * (0.34 + (0.91 - i * 0.08) * t),
        y + (0.09 - i * 0.115) * t - 0.18 * t * t, z - 0.008 - 0.31 * t * t))
      plain.push(limb(path, (t) => R * (0.009 - 0.006 * t), 12, 5, { from: '#FFFFFF' }))
    }
    // Whisker spots on the muzzle.
    for (const [x, y] of [[0.21, -0.32], [0.32, -0.345], [0.255, -0.39]]) plain.push(P.sphere(0.017 * R, mix(look.light, look.fur, 0.5), { at: on(s * x, y, -0.006), scale: [1, 1, 0.5] }, 10))
  }
  if (bare) {
    // The tuft on the crown: one small soft lick of fur growing out of the skull, swept back and to one side, and a
    // smaller one tucked beside it.
    for (const [x, z, k, lean] of [[0.02, 0.05, 1, -0.5], [-0.09, -0.03, 0.66, 0.4]]) {
      outlined.push(sculpt(look.fur, 24, (p) => {
        const t = (p.y + 1) / 2
        const thin = 1 - 0.7 * t ** 1.3
        p.set(p.x * 0.17 * thin + 0.07 * t * t, t * 0.13, p.z * 0.2 * thin - 0.17 * t * t)
      }, { at: at(x, 0.915, z), rot: [0, lean, 0], scale: [R * k, R * k, R * k] }))
    }
  }
  // The nose on top of the muzzle: wide, rounded, narrowing underneath, with a soft shine.
  const noseY = -0.195
  const noseZ = otterFront(0, noseY)
  outlined.push(sculpt(look.dark, 32, (p) => p.set(p.x * 0.219 * (1 + 0.15 * p.y - 0.42 * p.y ** 2), p.y * 0.176, p.z * 0.155), { at: at(0, noseY, noseZ - 0.014), rot: [0.2, 0, 0], scale: [R, R, R] }))
  plain.push(P.sphere(0.04 * R, mix(look.dark, '#FFFFFF', 0.32), { at: at(-0.05, noseY + 0.062, noseZ + 0.13), rot: [0.55, 0, 0.2], scale: [1.6, 0.6, 0.4] }, 12))

  // The mouth: a short line down from the nose to a gentle closed smile, its corners lifted.
  const mouthY = -0.45
  const mouth = on(0, mouthY, 0.004)
  const line = mix(look.dark, MOUTH, 0.35)
  const rel = (x: number, y: number) => new Vector3(...on(x, y, 0.006)).sub(new Vector3(...mouth))
  const lay = (pts: [number, number][]) => new CatmullRomCurve3(pts.map(([x, y]) => rel(x, y)))
  const smile: BufferGeometry[] = [bake(new TubeGeometry(lay([[0, noseY - 0.07], [0, -0.32], [0, -0.36], [0, mouthY + 0.045], [0, mouthY]]), 6, 0.013 * R, 6, false), line, {}, true)]
  for (const s of [-1, 1]) smile.push(bake(new TubeGeometry(lay([[0, mouthY], [s * 0.07, mouthY - 0.04], [s * 0.15, mouthY - 0.035], [s * 0.215, mouthY + 0.012]]), 14, 0.013 * R, 6, false), line, {}, true), P.sphere(0.013 * R, line, { at: rel(s * 0.215, mouthY + 0.012).toArray() }, 8))
  return { outlined, plain, mouth, smile }
}

const CROWN_MIDDLE = new Vector3(0, 0.1, -0.02)
/** A point of a shell over the top of the head (R): `k` times the head's size, `part` of the way from the crown (0)
 *  down to `rim` radians, at a turn round the head. */
const crownAt = (k: number, rim: number, part: number, turn: number) => headAt(rim * part, turn).sub(CROWN_MIDDLE).multiplyScalar(k).add(CROWN_MIDDLE)

/** A shell over the top of the head (R, head-middle origin): `k` times the head's size, down to `rim(turn)` radians
 *  from the crown, the edge tucked in. `band`: the last rows in another color (a cap's band). */
function crown(f: { R: number; headY: number }, k: number, rim: (turn: number) => number, color: ColorRepresentation, band?: ColorRepresentation) {
  const rows = 18
  const around = 80
  const rings: Vector3[][] = []
  for (let i = 1; i <= rows + 1; i++) {
    const ring: Vector3[] = []
    for (let j = 0; j < around; j++) {
      const turn = (j / around) * Math.PI * 2
      ring.push(crownAt(i > rows ? 0.97 : k, rim(turn), Math.min(i, rows) / rows, turn))
    }
    rings.push(ring)
  }
  return skin(rings, (_p, i) => (band && i >= rows - 3 ? band : color)).scale(f.R, f.R, f.R).translate(0, f.headY, 0)
}

/** A flat patch lying on a crown shell: `outline` is its edge as [across, up] (across: radians round the head from
 *  `turn`; up: parts of the way to the crown from the rim), filled from `middle`. */
function crownPatch(f: { R: number; headY: number }, k: number, rim: (turn: number) => number, turn: number, outline: [number, number][], middle: [number, number], color: ColorRepresentation) {
  const rings = 6
  const pos: number[] = []
  const at = ([u, v]: [number, number]) => crownAt(k, rim(turn + u), 1 - v, turn + u)
  const put = (p: Vector3) => pos.push(p.x, p.y, p.z)
  const n = outline.length
  const ringAt = (j: number, i: number) => at([middle[0] + ((outline[i % n][0] - middle[0]) * j) / rings, middle[1] + ((outline[i % n][1] - middle[1]) * j) / rings])
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < rings; j++) {
      const a = ringAt(j, i)
      const b = ringAt(j + 1, i)
      const c = ringAt(j + 1, i + 1)
      const d = ringAt(j, i + 1)
      // (Wound to face out from the head.)
      const out = new Vector3().subVectors(b, a).cross(new Vector3().subVectors(c, a)).dot(new Vector3().subVectors(a, CROWN_MIDDLE)) >= 0
      for (const p of out ? [a, b, c, a, c, d] : [a, c, b, a, d, c]) put(p)
    }
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  // (Its shading is the shell's: the patch only changes the color.)
  const nor = new Float32Array(pos.length)
  const v = new Vector3()
  for (let i = 0; i < pos.length; i += 3) {
    v.set(pos[i], pos[i + 1], pos[i + 2]).sub(CROWN_MIDDLE).normalize()
    nor.set([v.x, v.y, v.z], i)
  }
  g.setAttribute('normal', new BufferAttribute(nor, 3))
  return bake(g, color, {}).scale(f.R, f.R, f.R).translate(0, f.headY, 0)
}

/** A cap on the crown (the rig's `cap`): a dome set back so the ears and the whole face show, a darker band, a button
 *  on top, a curved bill over the forehead and the strap's arch at the back. */
export function otterCap(look: Look, f: { R: number; headY: number }) {
  const { R, headY } = f
  const k = 1.075
  // The rim sits above the brows in front and comes down over the back of the head.
  const rim = (turn: number) => 0.963 + 0.405 * (1 - Math.cos(turn)) / 2
  const outlined: BufferGeometry[] = [crown(f, k, rim, CAP, CAP_DARK)]
  // At the back, the arch above the strap: his fur shows through it.
  const arch: [number, number][] = []
  for (let i = 0; i <= 28; i++) arch.push([0.36 * Math.cos((Math.PI * i) / 28), 0.115 + 0.19 * Math.sin((Math.PI * i) / 28)])
  for (let i = 1; i < 8; i++) arch.push([-0.36 + (0.72 * i) / 8, 0.115])
  const plain: BufferGeometry[] = [crownPatch(f, k * 1.004, rim, Math.PI, arch, [0, 0.19], look.fur)]
  const top = headAt(0.02, 0)
  outlined.push(P.sphere(0.075 * R, CAP_DARK, { at: [0, headY + (0.1 + (top.y - 0.1) * k + 0.02) * R, -0.02 * R], scale: [1, 0.55, 1] }, 20))
  // A curved bill sewn into the band. Each section starts inside the crown
  // and reaches a rounded leading edge, with a small dip toward either ear.
  const sections: Vector3[][] = []
  for (let i = 0; i <= 48; i++) {
    const a = Math.PI * (i / 48 - 0.5)
    const turn = 0.87 * Math.sin(a)
    const seam = crownAt(k, rim(turn), 0.98, turn)
    const section: Vector3[] = []
    for (let j = 0; j < 24; j++) {
      const angle = Math.PI * j / 12
      const t = (1 + Math.cos(angle)) / 2
      const reach = Math.cos(a) * t
      section.push(new Vector3(seam.x * (1 + 0.15 * reach),
        seam.y - (0.115 + 0.16 * Math.sin(a) ** 2) * reach + 0.047 * Math.sin(angle) * Math.cos(a),
        seam.z - 0.05 + 0.55 * reach))
    }
    sections.push(section)
  }
  outlined.push(skin(sections, () => '#569BDB').scale(R, R, R).translate(0, headY, 0))
  return { outlined, plain }
}

/** The sun hats' fit on this head (R): the crown's size over the head's, where its rim sits (radians down from the
 *  top of the head, in front and at the back: lower behind, so the hat tips back off the brows), and the brim's width. */
const SUNHAT = { k: 1.085, front: 0.77, back: 1.08, brim: 0.52, thick: 0.05, ribbon: 0.16 }

/** A sun hat on this head (the rig's `sunhat` and `spare-hat`): a soft straw crown that follows the round head,
 *  worn low and tipped back so the brows, the ears and the whole face show under it, a ribbon round it, and a wide
 *  brim that dips a little and curls up at its edge. `bow`: a bow on the ribbon (or a daisy). */
export function otterSunHat(f: { R: number; headY: number }, straw: ColorRepresentation, band: ColorRepresentation, bow: boolean) {
  const { k, front, back, brim, thick, ribbon } = SUNHAT
  const rim = (turn: number) => front + (back - front) * (1 - Math.cos(turn)) / 2
  const around = 96
  const turnOf = (j: number) => (j / around) * Math.PI * 2
  // The crown, the ribbon round its foot on a ring of its own (a crisp edge), and its end tucked in under the brim.
  // (Each row: how far down it is, as a part of the way to the ribbon's top edge, then of the ribbon's own width.)
  const parts: [number, number][] = []
  for (let i = 1; i <= 22; i++) parts.push([i / 22, 0])
  const edge = parts.length
  for (let i = 0; i <= 6; i++) parts.push([1, i / 6])
  const crownRings = parts.map(([t, b]) => {
    const ring: Vector3[] = []
    for (let j = 0; j < around; j++) {
      const r = rim(turnOf(j))
      ring.push(crownAt(k, r, ((r - ribbon) * t + ribbon * b) / r, turnOf(j)))
    }
    return ring
  })
  // (Straight in under the brim, inside the head, so no edge of it shows below.)
  crownRings.push(crownRings[crownRings.length - 1].map((p) => new Vector3(p.x * 0.9, p.y - 0.015, p.z * 0.9)))
  const outlined: BufferGeometry[] = [skin(crownRings, (_p, i) => (i >= edge && i < parts.length ? band : straw))]

  // The brim, in the plane of the rim: out from just inside the crown, round its edge, and back underneath.
  const foot: Vector3[] = []
  for (let j = 0; j < around; j++) foot.push(crownAt(k, rim(turnOf(j)), 1, turnOf(j)))
  const middle = foot.reduce((s, p) => s.add(p), new Vector3()).multiplyScalar(1 / around)
  const lean = new Vector3().subVectors(foot[0], foot[around / 2])
  const up = new Vector3(0, lean.z, -lean.y).normalize()
  const spokes = foot.map((p) => {
    const d = new Vector3().subVectors(p, middle)
    const h = d.dot(up)
    d.addScaledVector(up, -h)
    return { out: d.clone().normalize(), r: d.length(), h }
  })
  // (How far a point of the brim is from the crown, 0 to 1, and its height: it dips, then its edge curls up.)
  const dip = (u: number) => -0.2 * u + 0.12 * u ** 4
  const section: [number, number][] = []
  section.push([-0.1, 0])
  for (let i = 0; i <= 14; i++) section.push([i / 14, 0])
  for (let i = 1; i < 8; i++) {
    const a = (Math.PI * i) / 8
    section.push([1 + (Math.sin(a) * thick) / 2 / brim, -(1 - Math.cos(a)) * thick / 2])
  }
  for (let i = 14; i >= 0; i--) section.push([i / 14, -thick])
  section.push([-0.25, -thick])
  const brimRings = section.map(([u, under]) =>
    spokes.map((s) => new Vector3().copy(middle).addScaledVector(s.out, s.r + brim * u).addScaledVector(up, s.h * (1 - smoothstep(0, 0.45, u)) + dip(Math.max(0, u)) + under)),
  )
  outlined.push(skin(brimRings, () => straw))

  // The bow (or the daisy) on the ribbon, at the front of one side, lying on the crown.
  const plain: BufferGeometry[] = []
  const turn = 0.72
  const at = crownAt(k * 1.012, rim(turn), 0.88, turn)
  const z = new Vector3().subVectors(crownAt(k, rim(turn), 0.87, turn), crownAt(0.6, rim(turn), 0.87, turn)).normalize()
  const x = new Vector3().crossVectors(new Vector3(0, 1, 0), z).normalize()
  const y = new Vector3().crossVectors(z, x)
  const place = new Matrix4().makeBasis(x, y, z).setPosition(at)
  if (bow) {
    for (const s of [-1, 1]) {
      const loop = sculpt(band, 24, (p) => {
        const t = (p.x + 1) / 2
        p.set(s * (0.02 + 0.27 * t), p.y * 0.15 * (0.4 + 0.8 * t), p.z * 0.07 * (0.6 + 0.5 * t) + 0.035)
      })
      outlined.push(loop.rotateZ(s * 0.28).applyMatrix4(place))
    }
    outlined.push(sculpt(band, 24, (p) => p.set(p.x * 0.075, p.y * 0.088, p.z * 0.07 + 0.045)).applyMatrix4(place))
  } else {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + Math.PI / 2
      outlined.push(sculpt('#FFFFFF', 20, (p) => p.set(p.x * 0.075 + Math.cos(a) * 0.085, p.y * 0.075 + Math.sin(a) * 0.085, p.z * 0.03 + 0.012)).applyMatrix4(place))
    }
    plain.push(sculpt('#FFC83D', 20, (p) => p.set(p.x * 0.058, p.y * 0.058, p.z * 0.035 + 0.03)).applyMatrix4(place))
  }
  for (const g of [...outlined, ...plain]) g.scale(f.R, f.R, f.R).translate(0, f.headY, 0)
  return { outlined, plain }
}

/** The head's whole surface `down` radians from the crown at a turn (R): the dome above its middle, the cheeks and the
 *  nape below it. */
function scalpAt(down: number, turn: number, out = new Vector3()) {
  return down <= Math.PI / 2 ? headAt(down, turn, out) : jawAt(Math.PI / 2 - down, turn, [1, 1, 1], out)
}

/** A bun's hairline by the turn round the head from the nose (radians from the crown): parted in the middle and
 *  swept down over the temples, a soft lobe in front of each ear, up over the ear, then down behind it to the nape. */
const HAIRLINE = through([[0, 0.7], [0.14, 0.76], [0.5, 0.92], [0.9, 1.05], [1.2, 1.14], [1.42, 1.11], [1.6, 1.07], [1.8, 1.13], [2, 1.36], [2.3, 1.66], [2.7, 1.82], [Math.PI, 1.86]])
/** Where the bun sits: up and back from the head's middle. */
const BUN_TILT = 0.52
const BUN_AXIS = new Vector3(0, Math.cos(BUN_TILT), -Math.sin(BUN_TILT))
const BUN_FRONT = new Vector3(0, Math.sin(BUN_TILT), Math.cos(BUN_TILT))

/** A bun's hair fitted to this head (the rig's `bun`): hair combed back from a middle parting into a coiled bun high
 *  on the back of the head, a pink pin through it. It lies thin at the hairline, which frames the face and the ears,
 *  and its locks are soft ridges that run from the hairline to the bun. */
export function otterHair(f: { R: number; headY: number }, color: string) {
  const { R, headY } = f
  const rows = 34
  const around = 150
  const low = new Color(mix(color, '#B5A3CC', 0.32))
  const high = new Color(color)
  const d = new Vector3()
  // How high a lock stands at a point of the head (-1: between two locks; 1: on top of one), all of them running to
  // the bun, with the parting down the middle of the front.
  const comb = (p: Vector3) => {
    d.copy(p).sub(CROWN_MIDDLE).normalize()
    const from = Math.acos(Math.max(-1, Math.min(1, d.dot(BUN_AXIS))))
    const a = Math.atan2(d.x, d.dot(BUN_FRONT))
    const locks = 0.4 * Math.cos(6 * a + Math.PI) + 0.35 * Math.cos(11 * a + 1.3) + 0.25 * Math.cos(17 * a + 0.5)
    const parting = d.z > 0 ? 1.1 * Math.exp(-((a / 0.07) ** 2)) : 0
    return (locks - parting) * smoothstep(0.3, 0.75, from)
  }
  const rings: Vector3[][] = []
  const lift: number[][] = []
  for (let i = 1; i <= rows + 1; i++) {
    const ring: Vector3[] = []
    const lifts: number[] = []
    const part = Math.min(i, rows) / rows
    for (let j = 0; j < around; j++) {
      const turn = (j / around) * Math.PI * 2
      const p = scalpAt(HAIRLINE(Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn)))) * part, turn)
      const g = comb(p)
      // (Thick over the crown, thin at the hairline; the last ring tucks in under it.)
      const k = i > rows ? 0.992 : 1.014 + 0.034 * smoothstep(1, 0.55, part) + 0.008 * g * smoothstep(1, 0.85, part)
      ring.push(p.sub(CROWN_MIDDLE).multiplyScalar(k).add(CROWN_MIDDLE))
      lifts.push(g)
    }
    rings.push(ring)
    lift.push(lifts)
  }
  const shade = new Color()
  const hair = skin(rings, (_p, i, j) => shade.copy(low).lerp(high, smoothstep(-1, 0, lift[i][j]))).scale(R, R, R).translate(0, headY, 0)
  // The bun: a round coil, its hair wound round in a spiral.
  const at = new Vector3(0, 0.1, -0.02).addScaledVector(BUN_AXIS, 0.99)
  const bun = sculpt(color, 36, (p) => {
    const round = Math.atan2(p.x, p.z)
    const up = Math.acos(Math.max(-1, Math.min(1, p.y)))
    p.multiplyScalar(1 + 0.024 * Math.sin(up) * Math.cos(2 * round + 6 * up))
    p.y *= 0.96
  }, { at: [at.x * R, headY + at.y * R, at.z * R], rot: [-BUN_TILT, 0, 0], scale: [0.35 * R, 0.35 * R, 0.35 * R] })
  // The pin: a pink stick through the bun from side to side, a round bead on its high end.
  const pin = 1.2
  const along = new Vector3(-Math.sin(pin), Math.cos(pin), 0)
  const mid = at.clone().addScaledVector(BUN_AXIS, 0.08)
  const bead = mid.clone().addScaledVector(along, 0.5)
  const outlined = [hair, bun, P.capsule(0.032 * R, 0.86 * R, '#FF6FAE', { at: [mid.x * R, headY + mid.y * R, mid.z * R], rot: [0, 0, pin] })]
  const plain = [P.sphere(0.085 * R, '#FF9CC8', { at: [bead.x * R, headY + bead.y * R, bead.z * R] }, 20)]
  return { outlined, plain }
}

/** Round glasses fitted to this face (the rig's `round-glasses`): two thin rims that sit close on the cheeks round the
 *  eyes at (`x`, `y`) (R), a bridge over the nose, and arms that follow the head back to the ears. */
export function otterGlasses(f: { R: number; headY: number }, color: string, x: number, y: number) {
  const { R, headY } = f
  const rim = 0.25
  const wire = 0.021
  const place = (g: BufferGeometry) => g.scale(R, R, R).translate(0, headY, 0)
  const parts: BufferGeometry[] = []
  const yaw = Math.atan((otterFront(x - 0.05, y) - otterFront(x + 0.05, y)) / 0.1) * 0.8
  const z = otterFront(x, y) + 0.05
  for (const s of [-1, 1]) {
    // (Where the muzzle swells out under an eye, the rim rides over it instead of sinking in.)
    const ring = Array.from({ length: 56 }, (_, i) => {
      const a = (i / 56) * Math.PI * 2
      const across = rim * Math.cos(a)
      const px = x + across * Math.cos(yaw)
      const py = y + rim * Math.sin(a)
      return new Vector3(s * px, py, Math.max(z - across * Math.sin(yaw), otterFront(px, py) + wire * 1.3))
    })
    parts.push(place(bake(new TubeGeometry(new CatmullRomCurve3(ring, true), 72, wire, 10, true), color, {}, true)))
    // The arm: from the rim's outer edge back along the side of the head into the ear.
    const from = new Vector3(s * (x + rim * Math.cos(yaw)), y + 0.02, z - rim * Math.sin(yaw))
    const a0 = Math.atan2(Math.abs(from.x), from.z)
    const pts = [from]
    for (let i = 1; i <= 5; i++) {
      const t = i / 5
      const p = headAt(Math.acos(y + 0.02 + 0.05 * t), s * (a0 + (1.5 - a0) * t))
      pts.push(p.set(p.x * 1.02, p.y, (p.z + 0.02) * 1.02 - 0.02))
    }
    parts.push(place(bake(new TubeGeometry(new CatmullRomCurve3(pts), 20, wire * 0.8, 8, false), color, {}, true)))
  }
  // (The bridge arches a little over the nose.)
  const gap = x - rim * Math.cos(yaw)
  const bridge = new CatmullRomCurve3([-1, 0, 1].map((s) => new Vector3(s * gap, y + 0.04 + (s ? 0 : 0.035), s ? z + rim * Math.sin(yaw) : otterFront(0, y + 0.07) + 0.06)))
  parts.push(place(bake(new TubeGeometry(bridge, 12, wire * 0.9, 8, false), color, {}, true)))
  return parts
}

/** On a jet ski (`k` 1; 0: standing): the long tail lifts to stream out behind, clear of the seat, and the paws reach
 *  forward for the handlebars. Standing, the tail sways a little. Call it each frame after the character's own update;
 *  a wave keeps its arm. */
export function otterRide(rig: Rig, k: number, t: number) {
  if (rig.tail) rig.tail.rotation.set(0.6 * k, Math.sin(t * 2.1) * 0.09 * (1 - 0.6 * k), 0)
  if (k < 0.01) return
  rig.armL.rotation.set(-1.2 * k, 0, 0.3 * k)
  if (rig.armR.rotation.z < 0.3) rig.armR.rotation.set(-1.2 * k, 0, -0.3 * k)
}
