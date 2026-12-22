// The young water buffalo. The head is in radii from the skull centre, the body
// in heights from the soles. All of the coat continues under any outfit.
import { CatmullRomCurve3, Color, CubicBezierCurve3, MathUtils, TubeGeometry, Vector3 } from 'three'
import { bake, P, sculpt, type V3 } from '../geo'
import { skin } from './otter'
import { ARM_ANGLE } from './roundBody'
import type { Frame } from './animal'
import type { EyeProps, Look } from './look'
import type { SpeciesKit } from './kit'

const { smoothstep } = MathUtils
const bell = (x: number) => Math.exp(-x * x)

// Start at the centre of the marking and work around to the back of the ball.
// Double the outline for a crisp two-color rim (ears). For a soft marking
// (cheeks), paint each row by its distance from that outline.
function markedBall(
  segments: number, [wide, high, tilt]: V3,
  color: [string, string] | ((p: Vector3, row: number) => Color),
  shape: (p: Vector3) => void,
) {
  const axis = new Vector3(1, 0, 0)
  const rows = Math.round(segments * 0.7)
  const edge = Math.round(rows * wide / Math.PI)
  const rings: Vector3[][] = []
  for (let i = 1; i < rows; i++) {
    const ring: Vector3[] = []
    for (let j = 0; j < segments; j++) {
      const a = 2 * Math.PI * j / segments
      const x = Math.cos(a), y = Math.sin(a)
      const rim = 1 / Math.hypot(x / wide, y / high)
      const angle = i <= edge ? rim * i / edge : rim + (Math.PI - rim) * (i - edge) / (rows - edge)
      const r = Math.sin(angle)
      const p = new Vector3(r * x, r * y, Math.cos(angle)).applyAxisAngle(axis, tilt)
      shape(p)
      ring.push(p)
    }
    rings.push(ring)
    if (i === edge && Array.isArray(color)) rings.push(ring)
  }
  return skin(rings, (p, i) => Array.isArray(color) ? color[i < edge ? 0 : 1] : color(p, i + 1 - edge))
}

// A domed crown, full low cheeks and a short chin. Both the eyes and the
// smile sit on this surface, including around the sides of the muzzle.
const width = (y: number) => 1 + 0.3 * y * y + 0.095 * bell((y + 0.58) / 0.41) + 0.24 * bell((y + 1) / 0.34)
const depth = (y: number) => 0.945 + 0.29 * y * y + 0.11 * bell((y + 0.52) / 0.45)
const pad = (x: number, y: number) => 0.34 * bell(x / 0.8) * bell((y + 0.475) / 0.422)
function front(x: number, y: number) {
  const z = Math.sqrt(Math.max(0, 1 - (y / 0.96) ** 2 - (x / width(y)) ** 2))
  return z * depth(y) + pad(x, y) * smoothstep(z, 0, 0.55)
}

export function calfFrame(look: Look, eye: EyeProps): Frame {
  const H = look.height
  const R = 0.228 * H
  const headY = 0.91 * R
  return {
    H, R, headY, shoulder: [0.136 * H * (look.chub ?? 1), 0.443 * H, 0],
    eyeX: 0.48 * R * eye.spacing, eyeY: (eye.y + 0.045) * R, eyeSize: 0.2 * R, lift: 0,
    on: (x, y, lift = 0) => [x, headY + y, front(x / R, y / R) * R + lift],
    turnTo: x => [0, Math.asin(MathUtils.clamp(x / R, -1, 1)), 0],
  }
}

function horn(look: Look, s: number) {
  const arc = new CubicBezierCurve3(
    new Vector3(0.62, 0.47, 0.1), new Vector3(1.32, 0.34, 0.1),
    new Vector3(1.56, 0.79, 0.03), new Vector3(0.985, 1.215, 0),
  )
  const centre = new Vector3()
  const dir = new Vector3()
  return sculpt(look.calfCoat?.horns ?? '#F3DEC1', 44, (p) => {
    const t = Math.acos(-p.y) / Math.PI
    arc.getPoint(t, centre)
    arc.getTangent(t, dir)
    const ring = t > 0.13 && t < 0.84 ? Math.max(0, Math.cos(16 * Math.PI * (t - 0.2))) ** 3 : 0
    const radius = (0.238 * (1 - t) ** 0.84 + 0.031) * (1 - 0.057 * ring)
    const k = radius / Math.max(0.1, Math.hypot(p.x, p.z))
    p.set(s * centre.x + k * p.x * dir.y, centre.y - s * k * p.x * dir.x, centre.z + k * p.z)
  })
}

export function calfEar(look: Look, s: number, detail = 1) {
  const rim = look.calfCoat?.patch ?? look.fur
  return markedBall(Math.round(32 * detail), [0.95, 0.95, 0.245], [look.ear ?? look.light, rim], (p) => {
    const t = (1 + s * p.x) / 2
    // Roll the upper lip over the pink cup, taper and turn the tip down.
    const fold = 0.061 * Math.sin(Math.PI * t) - 0.093 * t ** 3
    const y = -0.05 + fold + 0.275 * p.y * (1.18 - 0.54 * t) - 0.07 * bell((t - 0.55) / 0.26) * Math.max(0, -p.y)
    const z = 0.06 + 0.18 * t + 0.153 * p.z - 0.151 * Math.max(p.z, 0) ** 3 + 0.06 * p.y
    p.set(s * (0.78 + 0.735 * t), y, z)
  })
}

// Each lock rolls forward from the crown, sweeps to one side and curls
// back up at the tip. Broad ridges catch the light as the head turns.
function forelock(look: Look, seg: number, w: number, root: V3, a: V3, b: V3, end: V3) {
  const curve = new CubicBezierCurve3(new Vector3(...root), new Vector3(...a), new Vector3(...b), new Vector3(...end))
  const centre = new Vector3()
  const along = new Vector3()
  const across = new Vector3()
  const out = new Vector3()
  return sculpt(look.calfCoat?.tuft ?? look.dark, seg, (p) => {
    const t = (1 + p.z) / 2
    curve.getPoint(t, centre)
    curve.getTangent(t, along)
    across.crossVectors(centre, along).normalize()
    out.crossVectors(along, across)
    const ridge = Math.cos(11 * Math.atan2(p.y, p.x))
    const k = w * (1.26 - 0.59 * t) * (1 + 0.06 * ridge)
    const { x, y } = p
    p.copy(centre).addScaledVector(across, k * x).addScaledVector(out, 0.76 * k * y)
  })
}

function nose(look: Look, detail: number) {
  const bridge = 1.235
  const muzzle = sculpt(look.ear ?? '#FFA6A6', Math.round(40 * detail), (p) => {
    const x = 0.375 * p.x * (1 - 0.08 * p.y + 0.12 * p.y ** 2)
    const y = -0.255 + 0.249 * p.y + 0.049 * bell((Math.abs(x) - 0.2) / 0.14) * Math.max(p.y, 0)
    const dx = (Math.abs(x) - 0.19 - 0.24 * (y + 0.16)) / 0.048
    const d = Math.hypot(dx, (y + 0.16) / 0.059)
    const dip = bell(d) * smoothstep(p.z, 0, 0.4)
    p.set(x, y, bridge + 0.27 * p.z - 0.036 * dip)
  })
  const nostrils = [-1, 1].map(s => P.sphere(1, '#442330', {
    at: [s * 0.19, -0.16, bridge + 0.197], scale: [0.042, 0.052, 0.014], rot: [-0.3, s * 0.46, -s * 0.31],
  }, Math.max(8, Math.round(20 * detail))))
  return [muzzle, ...nostrils]
}

export const CALF_GRIN_TILT = 0.76

interface HeadParts {
  /** The forelock is tucked away, so it doesn't come through the hat. */
  hatted?: boolean
  /** Leave the calf's ears and little horns off, for a head that brings its own (the grown buffalo in Nan). */
  bare?: boolean
  /** How finely it's modelled (1: a close-up; less for one that stands far off). */
  detail?: number
}

export function calfHead(look: Look, { R, headY }: Pick<Frame, 'R' | 'headY'>, { hatted = false, bare = false, detail = 1 }: HeadParts = {}) {
  // Color the skin itself so the rosy cheeks and the single eye patch follow the head as it turns.
  const fur = new Color(look.fur), light = new Color(look.light), pink = new Color('#FF8495')
  const patch = look.calfCoat?.patch && new Color(look.calfCoat.patch)
  const coat = new Color()
  const skull = markedBall(Math.round(80 * detail), [0.82, 0.44, 0.54], ({ x, y, z }, row) => {
    coat.copy(light).lerp(fur, smoothstep(row / detail, -7, 3))
    if (patch) {
      const d = Math.hypot((x + 0.69 - 0.14 * y) / 0.47, (y - 0.29) / 0.55, (z - 0.68) / 0.8)
      coat.lerp(patch, 1 - smoothstep(d, 0.84, 1.09))
    }
    if (look.blush !== false && z > 0) {
      const blush = bell((Math.abs(x) - 0.64) / 0.225) * bell((y + 0.31) / 0.17)
      coat.lerp(pink, blush * 0.76)
    }
    return coat
  }, (p) => {
    p.y *= 0.96
    p.x *= width(p.y)
    p.z = p.z * depth(p.y) + pad(p.x, p.y) * smoothstep(p.z, 0, 0.55)
  })
  const head = [skull, ...nose(look, detail)]
  if (!bare) for (const s of [-1, 1]) head.push(calfEar(look, s), horn(look, s))
  const lock = Math.max(8, Math.round(22 * detail))
  if (!look.hairdo && !hatted) head.push(
    forelock(look, lock, 0.176, [0, 0.91, -0.06], [-0.25, 1.08, 0.2], [-0.42, 0.73, 0.38], [-0.63, 0.82, 0.35]),
    forelock(look, lock, 0.173, [0, 0.94, 0], [0.34, 1.08, 0.19], [0.63, 0.81, 0.35], [0.52, 0.69, 0.49]),
    forelock(look, lock, 0.185, [-0.07, 0.96, 0.09], [-0.34, 1.04, 0.43], [-0.36, 0.66, 0.68], [-0.056, 0.76, 0.66]),
    forelock(look, lock, 0.196, [-0.13, 0.96, 0.12], [0.17, 1.13, 0.39], [0.23, 0.64, 0.67], [0.54, 0.775, 0.46]),
    forelock(look, lock, 0.177, [-0.11, 0.97, 0.21], [-0.11, 1.05, 0.64], [0.07, 0.41, 0.92], [0.406, 0.756, 0.585]),
  )
  for (const g of head) g.scale(R, R, R).translate(0, headY, 0)

  const lip = look.open ? -0.544 : -0.523
  const z = front(0, lip)
  const mouth: V3 = [0, headY + R * lip, R * z]
  if (look.smile) return { head, mouth, smile: [] }
  if (look.open) {
    // Draw the grin over the rounded chin. Its pivot leans back so speech stretches along the skin.
    const grin = sculpt('#581C2B', 40, (p) => {
      const x = 0.327 * p.x
      const y = lip + 0.151 * p.y + 0.134 * p.x ** 2
      p.set(x, y - lip, front(x, y) - z + 0.042 * p.z)
    })
    const tongue = sculpt('#F7788A', 32, (p) => {
      const x = 0.17 * p.x
      const y = lip - 0.082 + 0.061 * p.y + 0.026 * p.x ** 2
      p.set(x, y - lip, front(x, y) - z + 0.063 * p.z)
    })
    const smile = [grin, tongue].map(g => g.rotateX(-CALF_GRIN_TILT).scale(R, R, R))
    return { head, mouth, smile }
  }
  const curve = Array.from({ length: 25 }, (_, i) => {
    const t = (i - 12) / 12
    const x = 0.389 * t
    const y = lip + 0.08 * t * t + 0.043 * t ** 6
    return new Vector3(x, y - lip, front(x, y) - z + 0.005)
  })
  const ink = '#66312D'
  const smile = [bake(new TubeGeometry(new CatmullRomCurve3(curve), 24, 0.009, 8), ink, {}, true)]
  for (const i of [0, 24]) smile.push(P.sphere(0.009, ink, { at: curve[i].toArray() }, 8))
  for (const g of smile) g.scale(R, R, R)
  return { head, mouth, smile }
}

export function calfBody(look: Look, round: V3) {
  const { height: H, fur, dark } = look
  const body = sculpt(fur, 34, (p) => {
    const w = 0.153 * (1 - 0.16 * p.y + 0.14 * p.y * p.y)
    p.set(w * p.x, 0.344 + 0.212 * p.y, w * p.z)
  }).scale(...round).scale(H, H, H)
  const root: V3 = [0, 0.244, -0.116 * round[2]]
  const curl = new CatmullRomCurve3([
    new Vector3(...root), new Vector3(-0.08, 0.19, -0.174 * round[2]),
    new Vector3(-0.162, 0.17, -0.23 * round[2]), new Vector3(-0.223, 0.193, -0.262 * round[2]),
    new Vector3(-0.247, 0.255, -0.273 * round[2]),
  ])
  const tail = [bake(new TubeGeometry(curl, 20, 0.009, 10), fur, {}, true)]
  const tip = curl.getPoint(1)
  for (const s of [-1, 0, 1]) {
    tail.push(sculpt(look.calfCoat?.patch ?? look.calfCoat?.tuft ?? dark, 16, (p) => {
      const t = (1 + p.y) / 2
      const w = (s ? 0.024 : 0.036) * (1.38 - t)
      p.set(w * p.x - 0.028 * t ** 3 + 0.018 * s * t, (s ? 0.072 : 0.094) * t - 0.014, w * p.z + 0.013 * s).add(tip)
    }))
  }
  for (const g of tail) g.scale(H, H, H)
  const tailRoot: V3 = [root[0] * H, root[1] * H, root[2] * H]
  return { body, tail, tailRoot }
}

export function calfLeg({ height: H, chub = 1, fur, dark }: Look, s: number) {
  const hip = s * 0.091 * (1 + 0.7 * (chub - 1))
  const w = 1 + 0.5 * (chub - 1)
  const leg = sculpt(fur, 24, (p) => {
    const r = 1 - 0.09 * p.y + 0.45 * p.y ** 2
    p.set(hip + 0.073 * w * p.x * r, 0.15 + 0.125 * p.y, 0.079 * p.z * r)
  })
  // Two rounded toes with one narrow cleft and a flat sole.
  const toes = [-1, 1].map(side => sculpt(dark, 20, (p) => {
    const h = Math.max(0, 0.023 + 0.049 * p.y)
    const k = 1 - 0.21 * p.y
    p.set(hip + w * (side * 0.028 + 0.041 * p.x * k), h, 0.02 + 0.088 * p.z * k - 0.007 * p.y)
  }))
  const parts = [leg, ...toes]
  for (const g of parts) g.scale(H, H, H)
  const pivot: V3 = [hip * H, 0.2 * H, 0.04 * H]
  return { parts, pivot }
}

export function calfArm({ height: H, fur, dark }: Look, s: number) {
  const arm = sculpt(fur, 24, (p) => {
    const t = (1 - p.y) / 2
    const w = 0.062 * (1 + 0.44 * p.y ** 2)
    p.set(w * p.x, 0.055 - 0.234 * t, w * p.z + 0.039 * t * t)
  })
  const hoof = sculpt(dark, 24, (p) => {
    p.y += 0.13 * bell(p.x / 0.19) * Math.min(1, Math.max(0, p.z - p.y))
    p.set(0.059 * p.x, -0.158 + 0.061 * p.y, 0.039 + 0.066 * p.z)
  })
  return [arm, hoof].map(g => g.rotateZ(s * ARM_ANGLE).scale(H, H, H))
}

export const calfKit: SpeciesKit = {
  frame: calfFrame,
  body(look, round) {
    const b = calfBody(look, round)
    return { outlined: [b.body], tail: b.tail, tailRoot: b.tailRoot }
  },
  arm: (look, s) => ({ outlined: calfArm(look, s) }),
  leg(look, s) {
    const { parts, pivot } = calfLeg(look, s)
    return { outlined: parts, pivot }
  },
  head(look, f, { hatted }) {
    const face = calfHead(look, f, { hatted })
    // (A look with a `smile` of its own keeps the rig's; otherwise the calf's grin follows its muzzle.)
    return look.smile ? { outlined: face.head, mouth: face.mouth, smile: 'rig' } : { outlined: face.head, mouth: face.mouth, rest: face.smile, expressive: true }
  },
  clothes: { fitted: ['tee', 'shirt', 'polo', 'blouse'], tailored: 'calf' },
  highBrow: true,
  mouthTilt: (look) => ({ talk: 0.42, rest: look.open && !look.smile ? CALF_GRIN_TILT : undefined }),
  voice: (look, { mouth }) => (look.open ? (level) => void (mouth.scale.y = 1 + 0.45 * level) : undefined),
  lips: 'pony',
  walkStyle: 'heavy',
}
