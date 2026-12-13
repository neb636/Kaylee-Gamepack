// A hornbill for the shared chibi rig (Sri the aunt, Pao the postman), built from the user's reference picture: a
// pear-shaped body standing upright on thin legs, a white bib from the throat down to the tummy, long folded wings, a
// tail that points down and back, a round dark head with a spiky crest swept back and shaggy feathers at the nape, and
// the big curved bill (gold along its ridge, deep orange at the tip) that opens on a hinge when she talks.
// Body coordinates are in body heights H, the head's in head radii R.
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, TubeGeometry, Vector3 } from 'three'
import { bake, P, sculpt, type PartOpts, type V3 } from '../geo'
import { PAL } from '../toon'
import { painted } from './fox'
import type { Frame } from './animal'
import type { Look } from './look'

const MOUTH = '#7A2745'
const TONGUE = '#FF8FA8'
const BLUSH = '#F291B4'

const mix = (a: string, b: string, k: number) => '#' + new Color(a).lerp(new Color(b), k).getHexString()
const smooth = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** Where a hornbill's wings hang from (body-local, in H): on the body's side, just under the neck. */
export const HORNBILL_SHOULDER: V3 = [0.138, 0.455, -0.006]
/** Where its tail swings from. */
export const HORNBILL_TAIL: V3 = [0, 0.215, -0.125]

// ---- The body: a surface turned round the y axis ----
const FOOT = 0.125
const TOP = 0.6
const DEPTH = 0.97
/** How wide the body is at height `y`: a round tummy low down, narrowing to the neck. */
function girth(y: number) {
  const t = Math.max(0, Math.min(1, (y - FOOT) / (TOP - FOOT)))
  return 0.186 * Math.max(0, 1 - (2 * t - 1) ** 2) ** 0.4 * (1 - 0.36 * smooth(0.35, 0.95, t))
}
/** The chest pushes forward a little and the rump back: the side view's soft S. */
function sway(y: number) {
  const t = (y - FOOT) / (TOP - FOOT)
  return 0.016 * Math.exp(-(((t - 0.52) / 0.22) ** 2)) - 0.014 * Math.exp(-(((t - 0.14) / 0.16) ** 2))
}
/** A point on the body at height `y`, `a` radians round from the front, `off` out from the feathers. */
function skin(y: number, a: number, off: number, out: Vector3) {
  const r = girth(y) + off
  return out.set(r * Math.sin(a), y, r * Math.cos(a) * DEPTH + sway(y))
}

/** A sheet of rows and columns (`wrap`: the last column joins the first), facing out when rows go up and columns go
 *  to the character's left. */
function sheet(color: string, rows: number, cols: number, wrap: boolean, at: (i: number, j: number, out: Vector3) => void, o?: PartOpts) {
  const n = wrap ? cols : cols + 1
  const pos = new Float32Array((rows + 1) * n * 3)
  const p = new Vector3()
  for (let i = 0; i <= rows; i++) {
    for (let j = 0; j < n; j++) {
      at(i, j, p)
      pos.set([p.x, p.y, p.z], (i * n + j) * 3)
    }
  }
  const index: number[] = []
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const a = i * n + j, b = i * n + ((j + 1) % n), c = (i + 1) * n + ((j + 1) % n), d = (i + 1) * n + j
      index.push(a, b, c, a, c, d)
    }
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(pos, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  return bake(g, color, o, true)
}

/** A feather: round at its root (the origin), a point at its tip `len` along +y, `wide` across and `thick` through,
 *  bending back (-z) by `bend` of its length. */
function plume(color: string, len: number, wide: number, thick: number, bend: number, o: PartOpts) {
  return sculpt(color, 24, (p) => {
    const t = (p.y + 1) / 2
    const taper = 1.15 - 0.95 * t ** 1.3
    p.set(p.x * wide * taper, t * len, p.z * thick * taper - bend * len * t * t)
  }, o)
}

/** The body, legs and feet, with the white bib (or the blouse over it). */
export function hornbillBody(look: Look) {
  const H = look.height
  const k: V3 = [H, H, H]
  const outlined: BufferGeometry[] = []
  const plain: BufferGeometry[] = []
  const v = new Vector3()
  outlined.push(sculpt(look.fur, 48, (p) => {
    const y = FOOT + (TOP - FOOT) * (p.y + 1) / 2
    skin(y, Math.atan2(p.x, p.z), 0, p)
  }, { scale: k }))

  // The bib: white from the throat down over the chest, rounding off on the tummy (flush on the feathers).
  const bibTop = 0.585
  const bibLow = 0.2
  const bibMid = 0.4
  const half = (y: number) => 1.02 * (y >= bibMid ? 1 : Math.sqrt(Math.max(0, 1 - ((bibMid - y) / (bibMid - bibLow)) ** 2)))
  plain.push(sheet(look.light, 30, 28, false, (i, j, out) => {
    const y = bibLow + (bibTop - bibLow) * (i / 30)
    skin(y, (j / 28 * 2 - 1) * half(y), 0.004, out)
  }, { scale: k }))

  // Thin legs out of feathered thighs, and feet with three toes forward and one back.
  const leg = look.ear ?? mix(look.dark, look.fur, 0.48)
  for (const s of [-1, 1]) {
    const x = s * 0.066
    outlined.push(P.sphere(0.052 * H, look.fur, { at: [x * H, 0.162 * H, -0.004 * H], scale: [1, 1.15, 1.05] }, 24))
    outlined.push(P.capsule(0.0175 * H, 0.1 * H, leg, { at: [x * H, 0.078 * H, -0.004 * H] }))
    outlined.push(P.sphere(0.026 * H, leg, { at: [x * H, 0.024 * H, 0], scale: [1, 0.85, 1.1] }, 16))
    for (const a of [-0.48, 0, 0.48]) {
      const len = a ? 0.062 : 0.074
      outlined.push(P.capsule(0.0165 * H, len * H, leg, { at: [(x + Math.sin(a + s * 0.1) * (len / 2 + 0.012)) * H, 0.0175 * H, Math.cos(a + s * 0.1) * (len / 2 + 0.012) * H], rot: [Math.PI / 2, 0, -(a + s * 0.1)] }))
    }
    outlined.push(P.capsule(0.015 * H, 0.03 * H, leg, { at: [x * H, 0.017 * H, -0.035 * H], rot: [Math.PI / 2, 0, 0] }))
  }

  const o = look.outfit
  if (o) {
    // Her blouse, cut to this body: it follows the chest and tummy, flares a little at the hem, and has a round white
    // collar under the throat and two buttons.
    const cut: [number, number][] = [[0.226, 0.002], [0.218, 0.02], [0.222, 0.031], [0.236, 0.03], [0.258, 0.02], [0.285, 0.013]]
    for (let i = 1; i <= 12; i++) cut.push([0.285 + (0.506 - 0.285) * (i / 12), 0.013 - 0.003 * (i / 12)])
    cut.push([0.514, 0.002])
    outlined.push(sheet(o.color, cut.length - 1, 48, true, (i, j, out) => {
      skin(cut[i][0], (j / 48) * Math.PI * 2 - Math.PI, cut[i][1], out)
    }, { scale: k }))
    outlined.push(P.torus((girth(0.506) + 0.013) * H, 0.013 * H, mix(o.color, '#FFFFFF', 0.6), { at: [0, 0.506 * H, sway(0.506) * H], rot: [Math.PI / 2, 0, 0], scale: [1, DEPTH, 1] }))
    for (const y of [0.43, 0.36]) {
      skin(y, 0, 0.014, v)
      plain.push(P.sphere(0.0105 * H, '#FFE7A8', { at: [0, v.y * H, v.z * H], scale: [1, 1, 0.6] }, 12))
    }
  }
  return { outlined, plain }
}

/** The strap's outline is drawn this much further from the camera (in H): the body hides it, so it only shows where the
 *  strap crosses the body's edge. */
export const STRAP_SINK = 0.05

/** A postman's satchel cut to this body (Pao): a flat strap lying on the feathers, from beside the neck on her left
 *  (our right) across the chest to the bag on the other hip, and back up across the back; the bag hangs from its two
 *  ends, with its flap, a letter peeking out and a pink stamp on it. */
export function hornbillSatchel(look: Look) {
  const H = look.height
  const k: V3 = [H, H, H]
  const tan = '#C98A55'
  const flap = '#A86E44'
  /** What the strap lies on: the bib, or the blouse. */
  const under = look.outfit ? 0.014 : 0.004
  // The strap follows a slanted cut through the body: high beside the neck, low over the hip.
  const HIP = -1.02
  const high = 0.512
  const low = 0.292
  const slope = (high - low) / (girth(high) - girth(low) * Math.sin(HIP))
  const heightAt = (a: number) => {
    let y = 0.4
    for (let i = 0; i < 40; i++) y += 0.5 * (low + slope * (girth(y) * Math.sin(a) - girth(low) * Math.sin(HIP)) - y)
    return y
  }
  const around = 96
  const across = 10
  const mid = Array.from({ length: around }, (_, i) => {
    const a = (i / around) * Math.PI * 2
    return skin(heightAt(a), a, under, new Vector3())
  })
  const HALF = 0.0165
  const THICK = 0.009
  const along = new Vector3()
  const out = new Vector3()
  const side = new Vector3()
  /** A band along the cut, `half` wide each way, its height over the feathers `lift(u)` (u -1 to 1 across it). */
  const band = (color: string, half: number, lift: (u: number) => number) => sheet(color, across, around, true, (i, j, p) => {
    const c = mid[j]
    along.subVectors(mid[(j + 1) % around], mid[(j + around - 1) % around]).normalize()
    const a = Math.atan2(c.x, (c.z - sway(c.y)) / DEPTH)
    // (Out from the feathers: across the skin's two directions there.)
    const up = skin(c.y + 0.004, a, under, out).sub(side.copy(skin(c.y - 0.004, a, under, p))).clone()
    out.set(Math.cos(a) * DEPTH, 0, -Math.sin(a)).cross(up).normalize()
    side.crossVectors(out, along).normalize()
    // Each point across the strap goes back onto the body, so its width hugs the curve; its rounded edges tuck in.
    const u = (i / across) * 2 - 1
    p.copy(c).addScaledVector(side, u * half)
    skin(p.y, Math.atan2(p.x, (p.z - sway(p.y)) / DEPTH), under + lift(u), p)
  }, { scale: k })
  const face = (u: number) => (THICK + 0.005) * (1 - u ** 6) ** 0.5 - 0.005
  const strap = band(tan, HALF, face)
  // Its ink lies on the feathers as a band of its own, a touch wider, its edges tucked in: the outline hull of something
  // this flat sinks into the chest and comes out ragged. (The strap's hull goes behind the body: `STRAP_SINK`.)
  const ink = band(mix(PAL.ink, '#000000', 0.45), HALF + 0.0052, (u) => (Math.abs(u) > 0.99 ? -0.005 : 0.0035))

  // The bag, flat against the hip, turned to face out; its straps' ends go in under the flap.
  const y = 0.222
  const at = skin(0.3, HIP, under + 0.03, new Vector3())
  const sin = Math.sin(HIP)
  const cos = Math.cos(HIP)
  /** A place on the bag: `x` along its width, `up` from its middle, `z` out from the body. */
  const on = (x: number, up: number, z: number): V3 => [(at.x + x * cos + z * sin) * H, (y + up) * H, (at.z - x * sin + z * cos) * H]
  const rot: V3 = [0, HIP, 0]
  const outlined = [
    P.rbox(0.16 * H, 0.13 * H, 0.07 * H, 0.02 * H, tan, { at: on(0, 0, 0), rot }),
    P.rbox(0.168 * H, 0.06 * H, 0.078 * H, 0.02 * H, flap, { at: on(0, 0.05, 0.002), rot }),
  ]
  const plain = [
    ink,
    P.box(0.09 * H, 0.05 * H, 0.008 * H, '#FFFFFF', { at: on(0.01, 0.09, 0.006), rot: [0, HIP, 0.12] }),
    P.box(0.022 * H, 0.022 * H, 0.004 * H, '#FF6FAE', { at: on(0.034, 0.1, 0.011), rot: [0, HIP, 0.12] }),
  ]
  return { outlined, plain, strap }
}

/** A folded wing on its shoulder pivot (`s` 1: her left, our right): a long rounded blade down the body's side, its
 *  flight feathers showing below and behind it; a puffed sleeve at the shoulder when she wears a top. */
export function hornbillWing(look: Look, s: number) {
  const H = look.height
  const quill = mix(look.fur, '#1D1730', 0.32)
  const parts: BufferGeometry[] = []
  // The flight feathers first (behind), their tips staggered.
  for (const [i, a] of [0.16, 0.36, 0.58].entries()) {
    parts.push(plume(quill, (0.24 - i * 0.026) * H, 0.04 * H, 0.034 * H, 0, { at: [s * (0.03 - i * 0.003) * H, (-0.115 + i * 0.012) * H, (-0.02 - i * 0.014) * H], rot: [Math.PI + a, 0, 0] }))
  }
  // The wing itself: plump, round at the shoulder, widest a little below it, a blunt point low down, bulging out
  // round the tummy.
  parts.push(sculpt(look.fur, 36, (p) => {
    const t = (p.y + 1) / 2
    const round = 0.5 + 0.62 * Math.sin(Math.PI * Math.min(1, t * 0.95 + 0.05) ** 1.5)
    p.set(
      s * (0.012 + 0.034 * Math.sin(Math.PI * (1 - t) * 0.85)) + p.x * 0.052 * round,
      0.04 - 0.3 * (1 - t),
      -0.004 - 0.04 * (1 - t) ** 1.6 + p.z * 0.076 * round,
    )
  }, { scale: [H, H, H] }))
  // (Turned a little, so its broad side shows from the front and when it waves.)
  for (const g of parts) g.rotateY(-s * 0.32)
  if (look.outfit) parts.push(P.sphere(0.06 * H, look.outfit.color, { at: [s * 0.024 * H, -0.006 * H, -0.002 * H], scale: [1, 0.92, 1.14] }, 28))
  return parts
}

/** The tail: three long feathers fanned down and back from the rump. */
export function hornbillTail(look: Look, root: V3) {
  const H = look.height
  const quill = mix(look.fur, '#1D1730', 0.32)
  const parts: BufferGeometry[] = []
  for (const [a, len, c] of [[-0.34, 0.2, quill], [0.34, 0.2, quill], [0, 0.235, look.fur]] as const) {
    parts.push(plume(c, len * H, 0.046 * H, 0.022 * H, -0.08, { at: [root[0] + Math.sin(a) * 0.012 * H, root[1] + 0.02 * H, root[2] + 0.02 * H], rot: [Math.PI + 0.72, a, 0], order: 'YXZ' }))
  }
  return parts
}

/** A round patch lying on the head ball: its middle toward `dir`, reaching `radius(angle)` radians out from it, `off`
 *  head radii above the feathers. */
function cap({ R, headY }: Frame, color: string, dir: V3, radius: (a: number) => number, off: number) {
  const d = new Vector3(...dir).normalize()
  const u = new Vector3(0, 1, 0).cross(d).normalize()
  const w = new Vector3().crossVectors(d, u)
  const rings = 8
  const around = 44
  return sheet(color, rings, around, true, (i, j, out) => {
    const a = -(j / around) * Math.PI * 2
    const rho = (radius(a) * i) / rings
    out.copy(d).multiplyScalar(Math.cos(rho)).addScaledVector(u, Math.cos(a) * Math.sin(rho)).addScaledVector(w, Math.sin(a) * Math.sin(rho))
    out.multiplyScalar(R * (1 + off))
    out.y += headY
  })
}

/** The bill's size, in head radii: how far it reaches forward from inside the face, how far its tip drops, half its
 *  width and its ridge's height at the face. (The user, 2026-12-13: a quarter to a third smaller than the first build's 1.22, 0.95,
 *  0.4 and 0.56.) */
const BILL = { from: 0.7, long: 0.92, drop: 0.66, wide: 0.295, tall: 0.415 }
/** The first build's numbers for the small parts, scaled with the bill. */
const SMALL = BILL.wide / 0.4

/** The bill's middle line, `t` 0 (inside the face) to 1 (the tip), in head radii: where it is, and which way is "up"
 *  across it. It curves down as it goes. */
function bill(t: number) {
  const dy = -BILL.drop * 2.1 * t ** 1.1
  const dz = BILL.long
  const l = Math.hypot(dy, dz)
  return { y: -0.04 - BILL.drop * t ** 2.1, z: BILL.from + dz * t, ny: dz / l, nz: -dy / l, pitch: Math.atan2(-dy, dz) }
}

/** The head: the round skull, crest and nape feathers, the white throat, and the bill in two halves on its hinge.
 *  `hat`: something is worn on the crown (a postman's cap), so the crest lies back under it. */
export function hornbillHead(look: Look, f: Frame, hat: boolean) {
  const { R, headY } = f
  const at = (x: number, y: number, z: number): V3 => [R * x, headY + R * y, R * z]
  const outlined: BufferGeometry[] = [P.sphere(R, look.fur, { at: at(0, 0, 0) }, 48)]
  const plain: BufferGeometry[] = []

  // The crest: spiky feathers on the crown, swept up and back, the biggest in the middle.
  const crest: [number, number, number, number, number, number][] = hat
    ? [[0, 0.5, -0.76, 0.52, -1.1, 0]]
    : [
        // x, y, z (where it grows from), how long, how far it leans back, how far it leans to the side
        [0, 0.78, 0.34, 0.5, -0.3, 0.06],
        [-0.2, 0.76, 0.16, 0.56, -0.56, 0.34],
        [0.2, 0.75, 0.12, 0.52, -0.6, -0.36],
        [0, 0.82, -0.02, 0.86, -0.72, -0.05],
        [-0.16, 0.74, -0.28, 0.66, -1.0, 0.24],
        [0.15, 0.72, -0.34, 0.7, -1.12, -0.2],
        [0, 0.62, -0.58, 0.64, -1.45, 0],
      ]
  for (const [x, y, z, len, back, side] of crest) outlined.push(plume(look.fur, len * R, 0.19 * R, 0.13 * R, 0.24, { at: at(x, y, z), rot: [back, 0, side] }))
  // Shaggy feathers at the nape and behind each cheek, pointing down and back.
  for (const s of [-1, 1]) {
    outlined.push(plume(look.fur, 0.5 * R, 0.16 * R, 0.1 * R, -0.14, { at: at(s * 0.72, -0.3, -0.5), rot: [Math.PI + 0.42, 0, -s * 0.22] }))
    outlined.push(plume(look.fur, 0.46 * R, 0.15 * R, 0.1 * R, -0.14, { at: at(s * 0.42, -0.36, -0.78), rot: [Math.PI + 0.62, 0, -s * 0.12] }))
  }
  outlined.push(plume(look.fur, 0.5 * R, 0.16 * R, 0.1 * R, -0.14, { at: at(0, -0.34, -0.88), rot: [Math.PI + 0.7, 0, 0] }))

  // The white throat, from under the bill down to the bib, wide across the cheeks.
  plain.push(cap(f, look.light, [0, -0.84, 0.54], (a) => 1 / Math.hypot(Math.cos(a) / 0.98, Math.sin(a) / 0.6), 0.006))
  if (look.blush !== false) for (const s of [-1, 1]) plain.push(cap(f, BLUSH, [s * 0.74, -0.33, 0.6], (a) => 1 / Math.hypot(Math.cos(a) / 0.2, Math.sin(a) / 0.115), 0.012))

  // ---- The bill ----
  const gold = new Color(mix(look.dark, '#FFD84A', 0.7))
  const base = new Color(look.dark)
  const tip = new Color(mix(look.dark, '#E8382A', 0.62))
  const c = new Color()
  const tOf: number[] = []
  const sOf: number[] = []
  /** A half of the bill from a ball: `shape(t, c, s)` gives how far across and how far "up" a point of the section is
   *  (c, s: the cosine and sine round the section), `reach` how far along the middle line this half goes. */
  const half = (reach: number, section: (t: number, c: number, s: number) => [number, number], tint: (t: number, s: number) => Color) => {
    tOf.length = sOf.length = 0
    return painted(look.dark, 44, (p) => {
      const t = (p.z + 1) / 2
      const rho = Math.hypot(p.x, p.y)
      const [x, v] = rho > 1e-5 ? section(t, p.x / rho, p.y / rho) : [0, 0]
      const b = bill(t * reach)
      tOf.push(t)
      sOf.push(rho > 1e-5 ? p.y / rho : 0)
      p.set(x, b.y + v * b.ny, b.z + v * b.nz)
    }, (_, i) => '#' + tint(tOf[i], sOf[i]).getHexString(), { at: [0, headY, 0], scale: [R, R, R] })
  }
  /** How the bill thins toward its rounded tip. */
  const q = (t: number) => (1 - t ** 4) ** 0.5
  const wide = (t: number) => BILL.wide * q(t) * (1 - 0.24 * t)
  const tall = (t: number) => BILL.tall * q(t) * (1 - 0.34 * t) * (1 + 0.14 * Math.sin(Math.PI * Math.min(1, t / 0.6)))
  // The top half: tall, narrowing to a ridge that rises between the eyes; gold along the ridge, deeper at the tip.
  const top = half(1, (t, cs, s) => [wide(t) * cs * (s > 0 ? 1 - 0.42 * s * s : 1), s > 0 ? tall(t) * s : (0.06 + 0.5 * smooth(0.72, 1, t)) * tall(t) * s],
    (t, s) => c.copy(base).lerp(gold, smooth(0.1, 0.8, s) * (1 - smooth(0.4, 0.85, t))).lerp(tip, 0.95 * smooth(0.42, 0.95, t)))
  // The lower half: slimmer and a little shorter, so the top's tip hooks over it.
  const low = half(0.9, (t, cs, s) => [0.9 * wide(t) * cs * (s < 0 ? 1 - 0.2 * s * s : 1), 0.3 * SMALL * q(t) * (1 - 0.25 * t) * (s < 0 ? s : 0.05 * s)],
    (t) => c.copy(base).lerp(tip, 0.3 + 0.65 * smooth(0.35, 0.95, t)))
  // Inside (it shows when the bill opens): dark pink, and a tongue lying along the lower half.
  const inside = sculpt(MOUTH, 28, (p) => {
    const t = (p.z + 1) / 2
    const rho = Math.hypot(p.x, p.y)
    const b = bill(t * 0.86)
    const v = SMALL * (rho > 1e-5 ? 0.012 + 0.02 * p.y / rho : 0.012)
    p.set(rho > 1e-5 ? 0.76 * wide(t) * p.x / rho : 0, b.y + v * b.ny, b.z + v * b.nz)
  }, { at: [0, headY, 0], scale: [R, R, R] })
  const lie = bill(0.42)
  const tongue = P.sphere(R, TONGUE, { at: at(0, lie.y + 0.035 * SMALL, lie.z), rot: [lie.pitch, 0, 0], scale: [0.14 * SMALL, 0.03 * SMALL, 0.36 * SMALL] }, 20)
  // A nostril on each side, up near the face.
  const hole = bill(0.36)
  const nostrils = [-1, 1].map((s) => P.sphere(0.027 * R, mix(look.dark, '#8A3A22', 0.6), { at: at(s * wide(0.36) * 0.86, hole.y + tall(0.36) * 0.5, hole.z), rot: [hole.pitch, s * 0.9, 0], scale: [0.5, 0.7, 1.3] }, 12))
  // The line of the mouth along the bill's edge. It stays on the bill: it starts just clear of the face and thins out
  // at both ends (no corner on her cheek: the user, 2026-12-13).
  const lipColor = mix(look.dark, '#6E2420', 0.78)
  let face = 0.1
  while (Math.hypot(wide(face) * 0.99, bill(face).y, bill(face).z) < 1.035) face += 0.005
  const lips = [-1, 1].map((s) => {
    const edge: Vector3[] = []
    for (let i = 0; i <= 14; i++) {
      const t = face + (0.93 - face) * (i / 14)
      const b = bill(t)
      edge.push(new Vector3(s * wide(t) * 0.99 * R, headY + b.y * R, b.z * R))
    }
    const line = new CatmullRomCurve3(edge)
    const g = new TubeGeometry(line, 40, 0.017 * R, 6)
    const pos = g.attributes.position
    const p = new Vector3()
    const c = new Vector3()
    for (let i = 0; i < pos.count; i++) {
      const u = Math.floor(i / 7) / 40
      line.getPointAt(u, c)
      p.fromBufferAttribute(pos, i).lerp(c, 1 - Math.sqrt(Math.min(1, u / 0.12, (1 - u) / 0.12)))
      pos.setXYZ(i, p.x, p.y, p.z)
    }
    return bake(g, lipColor, {}, true)
  })
  // (The halves swing from the corner of the mouth, so they stay together where they meet the face.)
  const hinge = bill(face - 0.04)
  return { outlined, plain, beakTop: [top], beakTopPlain: [...nostrils, ...lips], jaw: [low], jawPlain: [inside, tongue], jawAt: at(0, hinge.y, hinge.z), mouth: at(0, bill(0.3).y, bill(0.3).z) }
}
