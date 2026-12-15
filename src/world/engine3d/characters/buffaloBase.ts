// The base water buffalo (2026-12-15, from the user's picture of a calf holding a lotus lantern): a big gumdrop of a
// head with full rosy cheeks, a soft pink snout standing out from it, thick ringed horns that sweep out and curl up,
// leaf ears hanging out under them, a floppy mop of hair, a round body with a pale tummy, sturdy legs on cloven hooves,
// and a thin tail with a tuft that swings out to one side.
//
// It is a base body: complete with no clothes, and every color comes from the Look (`fur`, `light` the tummy and chin,
// `dark` the hooves and hands, `ear` inside the ears and the snout, `mane` the hair and its lighter strands). Its
// clothes are a separate file cut to this body (buffaloClothes.ts), so each buffalo gets its own. Any buffalo with
// `sculpted: true` is this one; without it, the plain one (buffalo.ts).
//
// Body coordinates are in heights H (feet at 0), head coordinates in head radii R from the head's middle, arm
// coordinates in H from the shoulder pivot.
import { CatmullRomCurve3, Color, TubeGeometry, Vector3, type BufferGeometry } from 'three'
import { clamp, smoothstep } from '../../../sdk/math'
import { bake, P, sculpt, type V3 } from '../geo'
import type { Extra, Look } from './look'
import { cap, limb, shell, skin, through, type Trunk } from './rings'

/** The proportions on the rig (animal.ts frameOf), in H, and the eyes in R. `radius`: the tummy's. */
export const BUFFALO = {
  R: 0.262,
  headY: 0.242,
  shoulder: [0.146, 0.462, 0.016] as V3,
  eyeX: 0.5,
  eyeY: 0.14,
  eyeSize: 0.2,
  radius: 0.19,
  tail: [0, 0.215, -0.145] as V3,
}

const HORN = { root: '#D9C6AB', tip: '#FBF4E8', groove: '#A58E76' }
const NOSTRIL = '#5A2F3C'
const SMILE = '#6B2C3C'

const mix = (a: string, b: string, k: number) => '#' + new Color(a).lerp(new Color(b), k).getHexString()
const bell = (x: number) => Math.exp(-x * x)
const curveOf = (pts: readonly V3[], k = 1) => new CatmullRomCurve3(pts.map(([x, y, z]) => new Vector3(x * k, y * k, z * k)))

// ---- The body ----

const BODY_Y = [0.112, 0.56] as const
/** The round body's outline by height: shoulders that run up under the chin, the tummy low and full. */
export const BUFFALO_TRUNK: Trunk = {
  wide: through([[0.112, 0.03], [0.122, 0.115], [0.15, 0.16], [0.195, 0.184], [0.245, 0.191], [0.3, 0.187], [0.36, 0.177], [0.42, 0.164], [0.47, 0.149], [0.51, 0.124], [0.54, 0.084], [0.56, 0.03]]),
  front: through([[0.112, 0.03], [0.122, 0.1], [0.15, 0.148], [0.195, 0.177], [0.245, 0.188], [0.3, 0.184], [0.36, 0.168], [0.42, 0.149], [0.47, 0.13], [0.51, 0.107], [0.54, 0.07], [0.56, 0.03]]),
  back: through([[0.112, 0.03], [0.122, 0.1], [0.15, 0.142], [0.195, 0.16], [0.245, 0.164], [0.3, 0.159], [0.36, 0.149], [0.42, 0.137], [0.47, 0.123], [0.51, 0.104], [0.54, 0.07], [0.56, 0.03]]),
}

/** The pale tummy: an egg on the front, from the chest to between the legs (its middle and half-sizes). */
const TUMMY = { y: 0.28, wide: 0.135, up: 0.215, down: 0.175 }

export const buffaloLegX = (chub: number) => 0.097 * (1 + (chub - 1) * 0.7)
export const LEG_R = 0.086

/** A sturdy leg ending in a soft cuff of fur, and the cloven hoof standing out under it. */
function leg(look: Look, x: number, k: number) {
  const H = look.height
  const thick = through([[0, 0.062], [0.07, 0.083], [0.2, 0.0885], [0.5, LEG_R], [1, 0.08]])
  const fur = limb((t) => new Vector3(x, 0.05 + 0.2 * t, 0).multiplyScalar(H), (t) => thick(t) * k * H * cap(t, 0.06), 18, 48, { from: look.fur, upright: true })
  // The hoof by height: its half-width, front and back. Two toes, with a cleft between them down the front.
  const wide = through([[0, 0.07], [0.004, 0.079], [0.014, 0.0845], [0.035, 0.084], [0.06, 0.075], [0.08, 0.053]])
  const front = through([[0, 0.087], [0.004, 0.099], [0.014, 0.106], [0.035, 0.103], [0.06, 0.09], [0.08, 0.06]])
  const back = through([[0, 0.058], [0.004, 0.066], [0.014, 0.07], [0.035, 0.07], [0.06, 0.064], [0.08, 0.05]])
  const ys = [0, 0.002, 0.006, 0.012, 0.02, 0.03, 0.04, 0.05, 0.06, 0.07, 0.08]
  const around = 72
  const rings = ys.map((y) => Array.from({ length: around }, (_, j) => {
    const a = (j / around) * Math.PI * 2
    const c = Math.cos(a)
    const off = Math.atan2(Math.sin(a), c)
    // (The cleft is a narrow valley; the toes swell a little on each side of it.)
    const toes = 1 + 0.06 * bell((Math.abs(off) - 0.5) / 0.32) - 0.2 * bell(off / 0.13)
    return new Vector3((x + Math.sin(a) * wide(y) * k * toes) * H, y * H, (c * (c > 0 ? front(y) : back(y)) * k * toes + 0.004) * H)
  }))
  const deep = new Color(look.dark).multiplyScalar(0.6)
  const dark = new Color(look.dark)
  const shade = new Color()
  const hoof = skin(rings, (_p, _i, j) => {
    const a = (j / around) * Math.PI * 2
    return shade.copy(dark).lerp(deep, bell(Math.atan2(Math.sin(a), Math.cos(a)) / 0.11))
  })
  return [fur, hoof]
}

/** The bare body: the trunk with its pale tummy, the legs and the hooves. */
export function buffaloBody(look: Look, round: V3): BufferGeometry[] {
  const H = look.height
  const chub = look.chub ?? 1
  const fur = new Color(look.fur)
  const pale = new Color(look.light)
  const shade = new Color()
  const trunk = shell(BUFFALO_TRUNK, H, round, BODY_Y[1], BODY_Y[0], 0, 44, 88, (p, y) => {
    // (Under shorts the bottom is cloth too: it shows between their legs when he leans back on a seat.)
    if (look.outfit?.shorts && y < 0.14) return look.outfit.shorts
    const egg = Math.hypot(p.x / (H * round[0] * TUMMY.wide), (y - TUMMY.y) / (y > TUMMY.y ? TUMMY.up : TUMMY.down))
    return shade.copy(fur).lerp(pale, p.z > 0 ? 0.62 * (1 - smoothstep(0.5, 1.15, egg)) : 0)
  })
  const k = 1 + (chub - 1) * 0.6
  return [trunk, ...[-1, 1].flatMap((s) => leg(look, s * buffaloLegX(chub), k))]
}

// ---- The arms ----

/** The middle of an arm from the shoulder (0) to the fingertips (1), and how thick it is there (in H). */
export function buffaloArmLine(H: number, s: number) {
  const curve = curveOf([[-s * 0.03, 0.026, 0], [s * 0.036, -0.066, 0.004], [s * 0.072, -0.132, 0.016], [s * 0.088, -0.2, 0.036]], H)
  return (t: number) => curve.getPoint(t)
}
export const buffaloArmThick = through([[0, 0.058], [0.3, 0.058], [0.6, 0.051], [0.68, 0.054], [0.82, 0.061], [0.92, 0.058], [1, 0.05]])

/** A bare arm: thick fur to the wrist, then a dark mitten of a hand with a thumb. */
export function buffaloArm(look: Look, s: number): BufferGeometry[] {
  const H = look.height
  const path = buffaloArmLine(H, s)
  const radius = (t: number) => buffaloArmThick(t) * H * cap(t, 0.26) * cap(1 - t, 0.15)
  const thumbAt = s > 0 ? Math.PI * 0.3 : Math.PI * 0.7
  const hand = (t: number, a: number) => {
    const thumb = Math.atan2(Math.sin(a - thumbAt), Math.cos(a - thumbAt))
    // (The fingers part a little at the tip, like the hooves.)
    const front = Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2))
    return 1 + 0.34 * bell(thumb / 0.48) * bell((t - 0.79) / 0.075) - 0.1 * bell((front + s * 0.35) / 0.2) * smoothstep(0.84, 0.96, t)
  }
  return [limb(path, radius, 30, 40, { from: look.fur, to: look.dark, edge: 0.645, fade: 0.025, upright: true }, hand)]
}

// ---- The tail ----

/** A thin tail that swings out to one side so it shows from the front, with a tuft of hair at its end. */
export function buffaloTail(look: Look, round: V3): BufferGeometry[] {
  const H = look.height
  const out = round[0]
  const line = curveOf([BUFFALO.tail, [-0.05, 0.165, -0.215], [-0.14, 0.14, -0.24], [-0.22, 0.175, -0.235], [-0.252, 0.245, -0.22]].map(([x, y, z]): V3 => [x * out, y, z * round[2]]), H)
  const [hair] = hairOf(look)
  const tuft = curveOf([[-0.246, 0.225, -0.222], [-0.258, 0.275, -0.217], [-0.252, 0.33, -0.21], [-0.222, 0.378, -0.2]].map(([x, y, z]): V3 => [x * out, y, z * round[2]]), H)
  const puff = through([[0, 0.016], [0.25, 0.032], [0.5, 0.036], [0.75, 0.024], [1, 0.005]])
  return [
    limb((t) => line.getPoint(t), (t) => (0.0165 - 0.003 * t) * H * cap(1 - t, 0.04) * cap(t, 0.05), 30, 16, { from: look.fur }),
    // (Soft ridges twisting along it read as strands.)
    limb((t) => tuft.getPoint(t), (t) => puff(t) * H * cap(t, 0.1) * cap(1 - t, 0.06), 24, 30, { from: hair }, (t, a) => 1 + 0.09 * Math.cos(a * 5 + t * 3)),
  ]
}

// ---- The head ----

/** The head's surface `down` radians from the crown at a turn round it (0: the front), in R: narrow at the crown, its
 *  widest at the cheeks, and broad under the chin. */
function headAt(down: number, turn: number, out = new Vector3()) {
  const y = Math.cos(down)
  const c = Math.cos(turn)
  const r = Math.sin(down) ** (y < 0 ? 1 - 0.46 * smoothstep(0, -0.85, y) : 0.7)
  const cheek = bell((y + 0.45) / 0.42)
  const wide = 1 + 0.14 * cheek + 0.035 * bell((y - 0.4) / 0.3)
  const deep = c > 0 ? 0.95 + 0.06 * cheek : 0.94
  return out.set(Math.sin(turn) * r * wide, y * 0.94, c * r * deep)
}

/** The snout: a soft wide box standing out from the face. */
const SNOUT = { at: [0, -0.3, 0.86] as V3, half: [0.44, 0.29, 0.44] as V3 }
const SNOUT_P = 2.35
/** How far forward the snout is at (x, y), in R, or 0 off its edge. */
function snoutFront(x: number, y: number) {
  const u = Math.abs(x / SNOUT.half[0]) ** SNOUT_P + Math.abs((y - SNOUT.at[1]) / SNOUT.half[1]) ** SNOUT_P
  return u >= 1 ? 0 : SNOUT.at[2] + SNOUT.half[2] * (1 - u) ** (1 / SNOUT_P)
}

/** How far forward the face is at (x, y), in R. */
export function buffaloFront(x: number, y: number) {
  const down = Math.acos(clamp(y / 0.94, -1, 1))
  const side = headAt(down, Math.PI / 2).x
  const s = clamp(Math.abs(x) / Math.max(side, 1e-4), 0, 1)
  return Math.max(headAt(down, 0).z * Math.sqrt(1 - s * s), snoutFront(x, y))
}

/** The hair's color and its lighter strands. */
const hairOf = (look: Look): [string, string] => {
  const hair = look.mane?.[0] ?? mix(look.fur, '#2E1C20', 0.55)
  return [hair, look.mane?.[1] ?? mix(hair, '#FFFFFF', 0.14)]
}

/** One horn on side `s`: out from the temple, round and up to a tip that leans back in, ringed for most of its length. */
function horn(s: number) {
  const line = curveOf([[s * 0.6, 0.47, -0.04], [s * 1, 0.45, 0], [s * 1.34, 0.56, 0.04], [s * 1.5, 0.84, 0.07], [s * 1.43, 1.14, 0.06], [s * 1.22, 1.38, 0.03]])
  const thick = through([[0, 0.3], [0.22, 0.295], [0.42, 0.255], [0.62, 0.188], [0.82, 0.1], [1, 0.035]])
  const ridges = [0.235, 0.31, 0.385, 0.46, 0.53, 0.6, 0.665]
  const rows = 110
  const around = 36
  const groove = (t: number) => ridges.reduce((m, r) => Math.max(m, bell((t - r) / 0.009)), 0)
  const rings: Vector3[][] = []
  const z = new Vector3(0, 0, 1)
  for (let i = 0; i <= rows; i++) {
    const t = i / rows
    const c = line.getPointAt(t)
    const ahead = line.getTangentAt(t)
    const side = new Vector3().crossVectors(ahead, z).normalize()
    const up = new Vector3().crossVectors(side, ahead)
    const r = thick(t) * cap(1 - t, 0.035) * (1 - 0.045 * groove(t))
    rings.push(Array.from({ length: around }, (_, j) => {
      const a = (j / around) * Math.PI * 2
      return c.clone().addScaledVector(side, Math.cos(a) * r).addScaledVector(up, Math.sin(a) * r)
    }))
  }
  const root = new Color(HORN.root)
  const tip = new Color(HORN.tip)
  const line_ = new Color(HORN.groove)
  const shade = new Color()
  return skin(rings, (_p, i) => shade.copy(root).lerp(tip, smoothstep(0.15, 0.8, i / rows)).lerp(line_, 0.5 * groove(i / rows)))
}

/** An ear on side `s`: a big cupped leaf hanging out from under the horn, fur behind, pink inside a rim of fur. */
function ear(look: Look, s: number) {
  const fur = new Color(look.fur)
  const pink = new Color(look.ear ?? look.light)
  const deep = pink.clone().lerp(new Color('#C8506A'), 0.3)
  const shade = new Color()
  // (Built pointing up, facing forward: narrow at the root, a soft point at the tip.)
  const leaf = (t: number) => (0.62 + 0.38 * smoothstep(0, 0.4, t)) * (1 - 0.5 * t ** 3)
  const inner: number[] = []
  const g = sculpt(look.fur, 56, (p) => {
    const t = (p.y + 1) / 2
    const w = leaf(t)
    inner.push(p.z > 0 ? 1 - smoothstep(0.66, 0.8, Math.hypot(p.x, p.y)) : 0, t)
    const x = p.x * 0.335 * w
    // (The rims come forward, so the pink sits in a hollow.)
    const hollow = p.z > 0 ? 0.075 * (1 - Math.min(1, Math.hypot(p.x, p.y)) ** 2) : 0
    p.set(x, p.y * 0.48, p.z * 0.085 - hollow + 0.9 * x * x)
  })
  const rgb = g.attributes.color
  for (let i = 0; i < rgb.count; i++) {
    shade.copy(pink).lerp(deep, 0.75 * (1 - smoothstep(0.1, 0.6, inner[i * 2 + 1])))
    const c = fur.clone().lerp(shade, inner[i * 2])
    rgb.setXYZ(i, c.r, c.g, c.b)
  }
  return g.translate(0, 0.48, 0).rotateZ(-s * (Math.PI / 2 + 0.3)).rotateY(-s * 0.22).translate(s * 0.86, 0.15, 0)
}

/** Hats that cover the crown: the hair tucks in under them, so none comes through. */
const HATS: readonly Extra[] = ['cone-hat', 'sunhat', 'spare-hat', 'scrub-cap', 'chef-hat', 'cap', 'officer-cap', 'bun']
const BRIM = 0.76

/** The mop of hair: thick locks from a whorl on the crown, flopping over the forehead and to the sides. Each: its path,
 *  its width, and whether it's a lighter strand. */
const MOP: [V3[], number, boolean?][] = [
  // Behind and beside the whorl: short, so the back of the head stays bare.
  [[[0.02, 0.8, -0.06], [0.04, 1.04, -0.2], [0.12, 1, -0.42], [0.22, 0.86, -0.56]], 0.15],
  [[[-0.04, 0.8, -0.06], [-0.18, 1.05, -0.14], [-0.34, 1, -0.28], [-0.46, 0.86, -0.36]], 0.15, true],
  [[[0.08, 0.8, -0.02], [0.28, 1.08, -0.06], [0.46, 1, -0.1], [0.6, 0.83, -0.12]], 0.15],
  [[[-0.08, 0.82, 0], [-0.26, 1.09, 0.04], [-0.44, 1.02, 0.1], [-0.57, 0.86, 0.12]], 0.14],
  // Over the forehead, swept to one side: long ones across the middle, short ones at the edges.
  [[[-0.08, 0.86, 0.02], [-0.24, 1.14, 0.2], [-0.4, 1.06, 0.4], [-0.53, 0.87, 0.46]], 0.14, true],
  [[[-0.06, 0.88, 0.04], [-0.16, 1.18, 0.28], [-0.3, 1.08, 0.54], [-0.42, 0.83, 0.64]], 0.15],
  [[[0, 0.88, 0.05], [-0.04, 1.2, 0.32], [-0.1, 1.08, 0.62], [-0.2, 0.76, 0.77]], 0.155, true],
  [[[0.06, 0.88, 0.05], [0.12, 1.22, 0.32], [0.16, 1.08, 0.64], [0.06, 0.67, 0.82]], 0.165],
  [[[0.1, 0.88, 0.05], [0.28, 1.19, 0.26], [0.38, 1.05, 0.54], [0.28, 0.68, 0.74]], 0.16, true],
  [[[0.12, 0.86, 0.02], [0.4, 1.14, 0.16], [0.56, 1, 0.34], [0.53, 0.74, 0.5]], 0.155],
  // (Loose ends standing up.)
  [[[-0.02, 0.95, 0.05], [-0.1, 1.26, 0.1], [-0.26, 1.34, 0.18], [-0.4, 1.27, 0.26]], 0.06, true],
  [[[0.08, 0.95, -0.05], [0.14, 1.26, -0.02], [0.28, 1.36, 0.02], [0.43, 1.31, 0.06]], 0.065],
]

function mop(look: Look): BufferGeometry[] {
  const [hair, strand] = hairOf(look)
  const hat = look.extras?.some((e) => HATS.includes(e))
  const locks = hat ? MOP.slice(5, 10).map(([path, w, pale]): (typeof MOP)[number] => [path.slice(1).map(([x, y, z], i): V3 => [x, Math.min(y, BRIM - i * 0.07), z + (i < 2 ? 0.12 : 0.1)]), w * 0.8, pale]) : MOP
  return locks.map(([path, w, pale]) => {
    const line = curveOf(path)
    const full = through([[0, 0.8], [0.35, 1], [0.7, 0.74], [1, 0.06]])
    // (Wider than it is thick, with a soft ridge or two along it.)
    return limb((t) => line.getPoint(t), (t) => w * full(t) * cap(t, 0.08) * cap(1 - t, 0.05), 22, 24, { from: pale ? strand : hair }, (_t, a) => 1 + 0.05 * Math.cos(a * 6), 1.22)
  })
}

/** The head: the skull with its cheeks and pale chin painted on, horns, ears, hair, the snout with its nostrils, and the
 *  closed smile (`smile`, built round `mouth`; a happy open one on a look with `open`). */
export function buffaloBaseHead(look: Look, f: { R: number; headY: number }) {
  const { R, headY } = f
  const fur = new Color(look.fur)
  const pale = new Color(look.light)
  const pink = new Color(look.ear ?? '#FFB0B0')
  const blush = pink.clone().lerp(new Color('#F0607E'), 0.45)
  const shade = new Color()
  const around = 120
  const rows = 76
  const rings: Vector3[][] = []
  for (let i = 1; i < rows; i++) rings.push(Array.from({ length: around }, (_, j) => headAt((Math.PI * i) / rows, (j / around) * Math.PI * 2)))
  const skull = skin(rings, (p) => {
    const x = Math.abs(p.x)
    const front = smoothstep(0, 0.6, p.z)
    // The chin and the bottom of the cheeks pale softly; no edge anywhere, so it never reads as a beard.
    const chin = smoothstep(-0.16, -0.5, p.y + 0.12 * x * x) * front * (1 - 0.75 * smoothstep(0.62, 1.05, x))
    shade.copy(fur).lerp(pale, 0.95 * chin)
    if (look.blush !== false) shade.lerp(blush, 0.62 * bell((x - 0.68) / 0.24) * bell((p.y + 0.27) / 0.18) * front)
    return shade
  })
  const head: BufferGeometry[] = [skull]
  const plain: BufferGeometry[] = []

  // The snout, pink on top and paling to the chin.
  const snout = sculpt(look.light, 64, (p) => {
    const k = (Math.abs(p.x) ** SNOUT_P + Math.abs(p.y) ** SNOUT_P + Math.abs(p.z) ** SNOUT_P) ** (-1 / SNOUT_P)
    p.set(SNOUT.at[0] + p.x * k * SNOUT.half[0], SNOUT.at[1] + p.y * k * SNOUT.half[1], SNOUT.at[2] + p.z * k * SNOUT.half[2])
  })
  const at = snout.attributes.position
  const rgb = snout.attributes.color
  for (let i = 0; i < at.count; i++) {
    shade.copy(pale).lerp(pink, 0.22 + 0.56 * smoothstep(-0.52, -0.12, at.getY(i)))
    rgb.setXYZ(i, shade.r, shade.g, shade.b)
  }
  for (const s of [-1, 1]) {
    const [x, y] = [s * 0.155, -0.2]
    plain.push(P.sphere(1, NOSTRIL, { at: [x, y, snoutFront(x, y) - 0.006], rot: [-0.45, s * 0.2, -s * 0.25], scale: [0.046, 0.062, 0.026] }, 24))
    head.push(horn(s), ear(look, s))
  }
  const hair = mop(look)
  for (const g of [...head, ...plain, snout, ...hair]) g.scale(R, R, R).translate(0, headY, 0)

  // The smile wraps the bottom of the snout, its corners lifted into the cheeks.
  const mouthY = -0.455
  const mouthZ = snoutFront(0, mouthY)
  const curl = (x: number) => mouthY + 0.95 * x * x
  const smile: BufferGeometry[] = []
  const lips = new CatmullRomCurve3(Array.from({ length: 21 }, (_, i) => {
    const x = 0.295 * (i / 10 - 1)
    return new Vector3(x, curl(x) - mouthY, buffaloFront(x, curl(x)) - mouthZ + 0.004).multiplyScalar(R)
  }))
  smile.push(bake(new TubeGeometry(lips, 48, 0.0155 * R, 8), SMILE, {}, true))
  for (const t of [0, 1]) smile.push(P.sphere(0.02 * R, SMILE, { at: lips.getPoint(t).toArray() }, 12))
  if (look.open) {
    // A happy open mouth under the smile line, lying on the snout: along the lip on top, round below.
    const lip = (color: string, w: number, drop: number, top: number, out: number) => sculpt(color, 32, (p) => {
      const x = p.x * w
      const y = curl(x) + top + (p.y > 0 ? 0.01 : drop) * p.y
      p.set(x, y - mouthY, buffaloFront(x, y) - mouthZ + out * p.z)
    }, { scale: [R, R, R] })
    smile.push(lip('#7A2745', 0.21, 0.085, -0.006, 0.014), lip('#FF8FA8', 0.1, 0.03, -0.056, 0.022))
  }
  return { head, plain, snout: [snout], hair, smile, mouth: [0, headY + mouthY * R, mouthZ * R] as V3 }
}
