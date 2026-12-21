// The baby elephant, a whole build on the shared rig (a look with `sculpted: true`). The head is in head radii from
// the skull's centre, the body and limbs in heights.
import { CatmullRomCurve3, MathUtils, Vector3, type BufferGeometry } from 'three'
import { P, sculpt, type V3 } from '../geo'
import type { Frame } from './animal'
import type { SpeciesKit } from './kit'
import type { EyeProps, Look } from './look'
import { skin } from './otter'
import { ARM_ANGLE } from './roundBody'
import { roundClothes } from './roundCoat'

const { smoothstep, clamp } = MathUtils
const bell = (x: number) => Math.exp(-x * x)
const sides = [-1, 1]
const BLUSH = '#FF9DB8'
const MOUTH = '#7A2745'
const TONGUE = '#FF8FA8'

// Full cheeks under a high forehead. The face swells forward where the trunk grows out of it,
// so the trunk has a root and not a seam.
const width = (y: number) => 1.05 + 0.13 * bell((y + 0.4) / 0.42)
const depth = (y: number) => 0.97 + 0.04 * bell((y + 0.3) / 0.5)
const root = (x: number, y: number) => 0.2 * bell(x / 0.36) * bell((y + 0.32) / 0.34)

function shape(p: Vector3) {
  // Two soft domes on the crown with a dip between them, as on an Asian elephant.
  const domes = 0.065 * bell((Math.abs(p.x) - 0.36) / 0.3) * smoothstep(p.y, 0.3, 0.95)
  const z = p.z
  p.y = 0.97 * p.y + domes
  p.x *= width(p.y)
  p.z = z * depth(p.y) + root(p.x, p.y) * smoothstep(z, 0, 0.5)
  return p
}

function front(x: number, y: number) {
  const v = clamp(y / 0.97, -1, 1)
  const u = x / width(y)
  const z = Math.sqrt(Math.max(0, 1 - u * u - v * v))
  return z * depth(y) + root(x, y) * smoothstep(z, 0, 0.5)
}

/** The middle of a cheek on the right of the face, in head radii from the skull's centre (blush and a fever's glow). */
export const elephantCheek: V3 = [0.63, -0.25, front(0.63, -0.25)]

export function elephantFrame({ height: H, chub = 1 }: Look, eye: EyeProps): Frame {
  const R = 0.26 * H
  const headY = 0.92 * R
  return {
    H, R, headY, shoulder: [0.15 * H * chub, 0.448 * H, 0],
    eyeX: 0.45 * R * eye.spacing, eyeY: (eye.y + 0.06) * R, eyeSize: 0.215 * R, lift: 0,
    on: (x, y, lift = 0) => [x, headY + y, front(x / R, y / R) * R + lift],
    turnTo: x => [0, Math.asin(clamp(x / R, -1, 1)), 0],
  }
}

/** A raised oval lying on a shape. `surface(u, v)` gives the shape under it for u and v from -1 to 1, and `inside`
 *  is any point below it. The oval's edge is `edge` above the shape and its middle `dome` more. */
function patch(color: string, seg: number, surface: (u: number, v: number, out: Vector3) => Vector3, inside: Vector3, dome: number, edge = 0.002) {
  const a = new Vector3(), b = new Vector3(), c = new Vector3(), d = new Vector3(), n = new Vector3()
  const e = 0.01
  return sculpt(color, seg, (p) => {
    const { x: u, y: v, z: w } = p
    n.crossVectors(surface(u + e, v, a).sub(surface(u - e, v, b)), surface(u, v + e, c).sub(surface(u, v - e, d))).normalize()
    surface(u, v, p)
    if (n.dot(a.copy(p).sub(inside)) < 0) n.negate()
    p.addScaledVector(n, edge + dome * w)
  })
}

// The trunk's middle line from its root inside the face to the curled tip: height, forward, radius.
const TRUNK: V3[] = [
  [-0.02, 0.74, 0.31], [-0.2, 0.98, 0.265], [-0.4, 1.12, 0.222], [-0.58, 1.19, 0.19],
  [-0.75, 1.25, 0.166], [-0.87, 1.35, 0.15], [-0.9, 1.48, 0.14], [-0.84, 1.59, 0.132], [-0.74, 1.63, 0.128],
]
const trunkLine = new CatmullRomCurve3(TRUNK.map(([y, z]) => new Vector3(0, y, z)))
const trunkGirth = new CatmullRomCurve3(TRUNK.map(([, , r], i) => new Vector3(r, i, 0)))
/** The middle of the trunk's tip, in head radii from the skull's centre (a sniffle hangs here). */
export const ELEPHANT_TRUNK_TIP: V3 = [0, TRUNK[TRUNK.length - 1][0], TRUNK[TRUNK.length - 1][1]]

function trunk(fur: string, dark: string) {
  const rows = 72
  const around = 36
  const c = new Vector3(), d = new Vector3()
  const ring = (t: number, grow: number, ahead: number) => {
    trunkLine.getPoint(t, c)
    trunkLine.getTangent(t, d)
    const r = trunkGirth.getPoint(t).x * grow
    // Soft folds across the top of the trunk. They fade out toward the root and the tip.
    const fold = Math.cos(t * Math.PI * 17) * smoothstep(t, 0.2, 0.34) * (1 - smoothstep(t, 0.84, 0.94))
    return Array.from({ length: around }, (_, j) => {
      const a = j * 2 * Math.PI / around
      const out = Math.cos(a)
      const k = r * (1 + 0.05 * fold * (0.35 + 0.65 * smoothstep(out, -0.5, 0.5)))
      return new Vector3(k * Math.sin(a), c.y + 0.94 * k * out * d.z + ahead * d.y, c.z - 0.94 * k * out * d.y + ahead * d.z)
    })
  }
  const rings = Array.from({ length: rows + 1 }, (_, i) => {
    const t = i / rows
    return ring(t, 1 + 0.09 * smoothstep(t, 0.9, 1), 0)
  })
  // Round the lip of the tip over into the nostrils.
  rings.push(ring(1, 1.07, 0.02), ring(1, 0.96, 0.034), ring(1, 0.8, 0.04))
  const tube = skin(rings, () => fur)
  trunkLine.getPoint(1, c)
  trunkLine.getTangent(1, d)
  const r = trunkGirth.getPoint(1).x
  const tilt = -Math.atan2(d.y, d.z)
  const end = (ahead: number): V3 => [0, c.y + ahead * d.y, c.z + ahead * d.z]
  const plain = [P.sphere(1, dark, { at: end(0.038), rot: [tilt, 0, 0], scale: [0.8 * r, 0.76 * r, 0.012] }, 24)]
  return { tube, plain }
}

// One ear in its own plane before it is hung on the head: a wide fan that narrows to a lobe, cupped
// so the rim comes forward.
function earPoint(a: number, b: number, c: number, out: Vector3) {
  const rim = a * a + b * b
  return out.set(0.64 * a * (1 + 0.2 * b), 0.78 * b, 0.024 * c + 0.06 * rim - 0.03)
}

function ear(fur: string, inner: string, s: number) {
  const hang = (g: BufferGeometry) => g.rotateZ(-s * 0.1).rotateY(s * 0.58).translate(s * 1.34, 0.1, -0.3)
  const flap = sculpt(fur, 56, (p) => void earPoint(p.x, p.y, p.z, p))
  // The pink sits toward the head and leaves a wider rim of hide round the outside.
  const pink = patch(inner, 40, (u, v, out) => {
    const a = -s * 0.09 + 0.72 * u
    const b = -0.02 + 0.76 * v
    return earPoint(a, b, Math.sqrt(Math.max(0, 1 - a * a - b * b)), out)
  }, new Vector3(0, 0, -0.5), 0.004, 0.004)
  return { flap: hang(flap), pink: hang(pink) }
}

function smile(fur: string) {
  const y0 = -0.57
  const z0 = front(0, y0)
  const on = (p: Vector3, x: number, y: number, lift: number) => p.set(x, y, front(x, y0 + y) - z0 + lift)
  // A little open smile under the trunk, wide enough to show either side of it.
  const opening = sculpt(MOUTH, 40, (p) => {
    const x = 0.36 * p.x
    on(p, x, -0.05 + 0.055 * p.y * (1 - 4 * x * x) + 0.9 * x * x, 0.004 + 0.012 * p.z)
  })
  const tongue = sculpt(TONGUE, 28, (p) => {
    const x = 0.15 * p.x
    on(p, x, -0.078 + 0.026 * p.y + 0.6 * x * x, 0.012 + 0.012 * p.z)
  })
  // The lower lip is a soft pointed pad of hide below it.
  const lip = sculpt(fur, 36, (p) => {
    const x = 0.21 * p.x
    on(p, x, -0.148 + 0.05 * p.y + 0.8 * x * x, 0.006 + 0.05 * p.z * (1 - 0.5 * p.x * p.x))
  })
  return { rest: [opening, tongue, lip], y0, z0 }
}

export function elephantHead(look: Look, { R, headY }: Frame) {
  const { fur, dark } = look
  const skull = sculpt(fur, 96, (p) => void shape(p))
  const nose = trunk(fur, dark)
  const head = [skull, nose.tube]
  const detail = [...nose.plain]
  for (const s of sides) {
    const e = ear(fur, look.ear ?? '#FFB8CC', s)
    head.push(e.flap)
    detail.push(e.pink)
    if (look.blush !== false) {
      detail.push(patch(BLUSH, 28, (u, v, out) => {
        const x = s * (elephantCheek[0] + 0.15 * u)
        const y = elephantCheek[1] + 0.085 * v + 0.03 * u * u
        return out.set(x, y, front(x, y))
      }, new Vector3(0, 0, 0), 0.003, 0.003))
    }
  }
  // Three soft wisps of baby hair in the dip of the crown, each curling its own way.
  for (const [x, z, dx, dz, h] of [[-0.06, 0.06, 0.13, 0.04, 0.33], [0.08, 0.01, -0.11, -0.09, 0.26], [0, 0.13, 0.03, 0.15, 0.2]]) {
    head.push(sculpt(dark, 24, (p) => {
      const t = (p.y + 1) / 2
      // A lock with a round end, not a spike.
      const w = 0.075 * (1.05 - 0.3 * t) * Math.sqrt(1 - Math.max(0, (t - 0.8) / 0.2) ** 2) / (Math.hypot(p.x, p.z) || 1)
      p.set(x + dx * t * t + w * p.x, 0.88 + h * t - 0.05 * t ** 4, z + dz * t * t + 1.1 * w * p.z)
    }))
  }
  const { rest, y0, z0 } = smile(fur)
  for (const g of [...head, ...detail]) g.scale(R, R, R).translate(0, headY, 0)
  for (const g of rest) g.scale(R, R, R)
  const mouth: V3 = [0, headY + y0 * R, z0 * R]
  return { head, detail, rest, mouth, skull }
}

// A limb turned from a profile and pushed forward at the foot: each point is radius, height, forward.
// Its toenails lie on the same surface.
function limb(profile: V3[], wide: number, deep: number) {
  const line = new CatmullRomCurve3(profile.map(([r, y, z]) => new Vector3(r, y, z)), false, 'centripetal')
  const c = new Vector3()
  const surface = (angle: number, k: number, out: Vector3) => {
    line.getPoint(clamp(k, 0, 1), c)
    return out.set(wide * c.x * Math.sin(angle), c.y, c.z + deep * c.x * Math.cos(angle))
  }
  /** How far along the profile a height is, searching down from the widest part. */
  const along = (y: number) => {
    let lo = 0.3, hi = 1
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2
      if (line.getPoint(mid, c).y > y) lo = mid
      else hi = mid
    }
    return lo
  }
  return { surface, along }
}

function nails(color: string, l: ReturnType<typeof limb>, top: number, bottom: number, inside: Vector3) {
  const k0 = l.along(top), k1 = l.along(bottom)
  return [-1, 0, 1].map(i => patch(color, 20, (u, v, out) => {
    return l.surface(i * 0.62 + 0.25 * u, (k0 + k1) / 2 - (k1 - k0) / 2 * v, out)
  }, inside, 0.006, 0.0015))
}

export function elephantBody(look: Look, round: V3) {
  const { height: H, fur, dark } = look
  // A pear with a round tummy that narrows to the shoulders.
  const body = sculpt(fur, 56, (p) => {
    const w = 0.194 * (1 - 0.22 * p.y + 0.1 * p.y ** 2)
    p.set(p.x * w, 0.328 + 0.23 * p.y, 0.95 * w * p.z + 0.008)
  }).scale(...round).scale(H, H, H)

  // A thin tail that hangs in a curve and ends in a tuft.
  const back = 0.15 * round[2]
  const line = new CatmullRomCurve3([
    new Vector3(0, 0.255, -back + 0.03), new Vector3(0, 0.24, -back - 0.035),
    new Vector3(0.008, 0.185, -back - 0.075), new Vector3(0.012, 0.12, -back - 0.07),
  ])
  const c = new Vector3(), d = new Vector3(), side = new Vector3(1, 0, 0), up = new Vector3()
  const along = (p: Vector3, t: number, r: number) => {
    const { x, z } = p
    line.getPoint(t, c)
    line.getTangent(t, d)
    up.crossVectors(d, side).normalize()
    p.copy(c).addScaledVector(side, r * x).addScaledVector(up, r * z)
  }
  const tail = sculpt(fur, 28, p => along(p, (1 - p.y) / 2, 0.02 - 0.008 * (1 - p.y) / 2))
  const tuft = sculpt(dark, 28, (p) => {
    const t = (1 - p.y) / 2
    along(p, 0.86 + 0.26 * t, 0.034 * Math.sin(Math.PI * Math.min(1, 0.12 + 0.88 * t) ** 0.7))
  })
  for (const g of [tail, tuft]) g.scale(H, H, H)
  const tailRoot: V3 = [0, 0.25 * H, (-back + 0.01) * H]
  return { body, tail: [tail, tuft], tailRoot }
}

const ARM: V3[] = [
  [0, 0.062, 0], [0.04, 0.051, 0], [0.062, 0.014, 0], [0.066, -0.04, 0.002], [0.065, -0.09, 0.008],
  [0.066, -0.135, 0.018], [0.072, -0.168, 0.03], [0.067, -0.19, 0.036], [0.042, -0.199, 0.037], [0, -0.2, 0.037],
]

export function elephantArm({ height: H, fur, light }: Look, s: number) {
  const l = limb(ARM, 1, 1.04)
  const arm = sculpt(fur, 44, (p) => void l.surface(Math.atan2(p.x, p.z), Math.acos(clamp(p.y, -1, 1)) / Math.PI, p))
  const plain = nails(light, l, -0.15, -0.187, new Vector3(0, -0.13, 0.02))
  for (const g of [arm, ...plain]) g.rotateZ(s * ARM_ANGLE).scale(H, H, H)
  return { outlined: [arm], plain }
}

// A column of a leg on a round flat foot.
const LEG: V3[] = [
  [0, 0.285, 0], [0.054, 0.27, 0], [0.08, 0.226, 0], [0.084, 0.17, 0], [0.08, 0.11, 0.002],
  [0.08, 0.06, 0.007], [0.087, 0.026, 0.013], [0.083, 0.005, 0.015], [0.054, 0, 0.015], [0, 0, 0.015],
]

export function elephantLeg({ height: H, fur, light, chub = 1 }: Look, s: number) {
  const hip = s * 0.094 * (1 + 0.7 * (chub - 1))
  const l = limb(LEG, 1 + 0.5 * (chub - 1), 1.08)
  const leg = sculpt(fur, 44, (p) => void l.surface(Math.atan2(p.x, p.z), Math.acos(clamp(p.y, -1, 1)) / Math.PI, p))
  const plain = nails(light, l, 0.052, 0.008, new Vector3(0, 0.05, 0))
  for (const g of [leg, ...plain]) g.translate(hip, 0, 0).scale(H, H, H)
  const pivot: V3 = [hip * H, 0.2 * H, 0.04 * H]
  return { outlined: [leg], plain, pivot }
}

export const elephantKit: SpeciesKit = {
  frame: elephantFrame,
  body(look, round) {
    const b = elephantBody(look, round)
    return { outlined: [b.body], tail: b.tail, tailRoot: b.tailRoot }
  },
  arm: elephantArm,
  leg: elephantLeg,
  head(look, f) {
    const face = elephantHead(look, f)
    return { outlined: face.head, plain: face.detail, rest: face.rest, mouth: face.mouth, eyesOn: [face.skull] }
  },
  // The tummy is wider than the standard coat. Keep the sleeves on the shoulder pivots.
  clothes: { ...roundClothes('elephant'), scale: { top: [1.2, 1, 1.2], sleeve: 1.06 } },
  highBrow: true,
  // The lower lip drops from under the trunk as the elephant speaks.
  voice: (_look, { mouth }) => (level) => void (mouth.scale.y = 1 + 0.4 * level),
  wave: { lift: 1.37, flap: 0.28 },
  armLiftScale: 0.65,
  radius: 0.19,
}
