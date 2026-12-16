// The young water buffalo. The head is in radii from the skull centre, the body
// in heights from the soles. All of the coat continues under any outfit.
import { CatmullRomCurve3, Color, CubicBezierCurve3, MathUtils, TubeGeometry, Vector3 } from 'three'
import { bake, P, sculpt, type V3 } from '../geo'
import { ARM_ANGLE } from './roundBody'
import type { Frame } from './animal'
import type { EyeProps, Look } from './look'

const { smoothstep } = MathUtils
const bell = (x: number) => Math.exp(-x * x)

// Paint in the same coordinates as the sculpt, before placing it. In particular
// the inside of an ear and the horn rings follow the bend of their own surface.
function coat(base: string, segments: number, shape: (p: Vector3, c: Color) => void) {
  const rgb: number[] = []
  const start = new Color(base)
  const color = new Color()
  const g = sculpt(base, segments, (p) => {
    shape(p, color.copy(start))
    rgb.push(color.r, color.g, color.b)
  })
  g.attributes.color.array.set(rgb)
  return g
}

// A domed crown, full low cheeks and a short chin. Both the eyes and the
// smile sit on this surface, including around the sides of the muzzle.
const width = (y: number) => 1 + 0.3 * y * y + 0.095 * bell((y + 0.58) / 0.41) + 0.24 * bell((y + 1) / 0.34)
const depth = (y: number) => 0.945 + 0.29 * y * y + 0.11 * bell((y + 0.52) / 0.45)
const pad = (x: number, y: number) => 0.205 * bell(x / 0.69) * bell((y + 0.43) / 0.34)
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

function horn(s: number) {
  const arc = new CubicBezierCurve3(
    new Vector3(0.62, 0.47, 0.1), new Vector3(1.32, 0.34, 0.1),
    new Vector3(1.56, 0.79, 0.03), new Vector3(0.985, 1.215, 0),
  )
  const ivory = new Color('#FFFAED')
  const centre = new Vector3()
  const dir = new Vector3()
  return coat('#D39C68', 44, (p, c) => {
    const t = Math.acos(-p.y) / Math.PI
    arc.getPoint(t, centre)
    arc.getTangent(t, dir)
    const ring = t > 0.13 && t < 0.84 ? Math.max(0, Math.cos(16 * Math.PI * (t - 0.2))) ** 3 : 0
    const radius = (0.238 * (1 - t) ** 0.84 + 0.031) * (1 - 0.018 * ring)
    const k = radius / Math.max(0.1, Math.hypot(p.x, p.z))
    c.lerp(ivory, 0.12 + 0.88 * smoothstep(t, 0.02, 0.92)).multiplyScalar(1 - 0.21 * ring)
    p.set(s * centre.x + k * p.x * dir.y, centre.y - s * k * p.x * dir.x, centre.z + k * p.z)
  })
}

function ear(look: Look, s: number) {
  const inside = new Color(look.ear ?? look.light)
  return coat(look.fur, 32, (p, c) => {
    const t = (1 + s * p.x) / 2
    const rim = smoothstep(p.z - 0.25 * p.y, 0.51, 0.69)
    c.lerp(inside, rim).multiplyScalar(1 - 0.42 * (1 - t) * rim - 0.26 * Math.max(0, p.y))
    // Roll the upper lip over the pink cup, taper and turn the tip down.
    const fold = 0.061 * Math.sin(Math.PI * t) - 0.093 * t ** 3
    const y = -0.05 + fold + 0.275 * p.y * (1.18 - 0.54 * t) - 0.07 * bell((t - 0.55) / 0.26) * Math.max(0, -p.y)
    const z = 0.06 + 0.18 * t + 0.153 * p.z - 0.151 * Math.max(p.z, 0) ** 3 + 0.06 * p.y
    p.set(s * (0.78 + 0.735 * t), y, z)
  })
}

// Each lock rolls forward from the crown, sweeps to one side and curls
// back up at the tip. Broad ridges catch the light as the head turns.
function forelock(look: Look, w: number, root: V3, a: V3, b: V3, end: V3) {
  const curve = new CubicBezierCurve3(new Vector3(...root), new Vector3(...a), new Vector3(...b), new Vector3(...end))
  const glint = new Color(look.fur)
  const centre = new Vector3()
  const along = new Vector3()
  const across = new Vector3()
  const out = new Vector3()
  return coat(look.dark, 22, (p, c) => {
    const t = (1 + p.z) / 2
    curve.getPoint(t, centre)
    curve.getTangent(t, along)
    across.crossVectors(centre, along).normalize()
    out.crossVectors(along, across)
    const ridge = Math.cos(11 * Math.atan2(p.y, p.x))
    const k = w * (1.26 - 0.59 * t) * (1 + 0.06 * ridge)
    c.lerp(glint, 0.26 + 0.16 * ridge + 0.19 * p.y)
    const { x, y } = p
    p.copy(centre).addScaledVector(across, k * x).addScaledVector(out, 0.76 * k * y)
  })
}

function nose(look: Look) {
  const pink = new Color(look.ear ?? '#FFA6A6')
  const shade = new Color('#9A494D')
  const muzzle = coat(look.light, 40, (p, c) => {
    const x = 0.36 * p.x * (1 - 0.08 * p.y + 0.12 * p.y ** 2)
    const y = -0.244 + 0.228 * p.y + 0.049 * bell((Math.abs(x) - 0.2) / 0.14) * Math.max(p.y, 0)
    const dx = (Math.abs(x) - 0.19 - 0.24 * (y + 0.16)) / 0.048
    const d = Math.hypot(dx, (y + 0.16) / 0.059)
    const dip = bell(d) * smoothstep(p.z, 0, 0.4)
    c.lerp(pink, 0.53 + 0.25 * p.y).lerp(shade, 0.72 * dip)
    p.set(x, y, 1.09 + 0.256 * p.z - 0.036 * dip)
  })
  const nostrils = [-1, 1].map(s => P.sphere(1, '#442330', {
    at: [s * 0.19, -0.16, 1.277], scale: [0.042, 0.052, 0.014], rot: [-0.3, s * 0.46, -s * 0.31],
  }, 20))
  return [muzzle, ...nostrils]
}

export function calfHead(look: Look, { R, headY }: Frame) {
  const cream = new Color(look.light)
  const pink = new Color(look.ear ?? '#FFA6A6')
  const skull = coat(look.fur, 64, (p, c) => {
    p.y *= 0.96
    p.x *= width(p.y)
    p.z = p.z * depth(p.y) + pad(p.x, p.y) * smoothstep(p.z, 0, 0.55)
    const cheek = bell((Math.abs(p.x) - 0.63) / 0.24) * bell((p.y + 0.26) / 0.175)
    const bib = smoothstep(-p.y, 0.075, 0.42) * smoothstep(p.z, 0.05, 0.88)
    c.lerp(cream, 0.85 * bib).lerp(pink, look.blush === false ? 0 : 0.82 * cheek * smoothstep(p.z, 0.1, 0.65))
  })
  const head = [skull, ...nose(look)]
  for (const s of [-1, 1]) head.push(ear(look, s), horn(s))
  if (!look.hairdo) head.push(
    forelock(look, 0.176, [0, 0.91, -0.06], [-0.25, 1.08, 0.2], [-0.42, 0.73, 0.38], [-0.63, 0.82, 0.35]),
    forelock(look, 0.173, [0, 0.94, 0], [0.34, 1.08, 0.19], [0.63, 0.81, 0.35], [0.52, 0.69, 0.49]),
    forelock(look, 0.185, [-0.07, 0.96, 0.09], [-0.34, 1.04, 0.43], [-0.36, 0.66, 0.68], [-0.056, 0.76, 0.66]),
    forelock(look, 0.196, [-0.13, 0.96, 0.12], [0.17, 1.13, 0.39], [0.23, 0.64, 0.67], [0.54, 0.775, 0.46]),
    forelock(look, 0.177, [-0.11, 0.97, 0.21], [-0.11, 1.05, 0.64], [0.07, 0.41, 0.92], [0.406, 0.756, 0.585]),
  )
  for (const g of head) g.scale(R, R, R).translate(0, headY, 0)

  const lip = -0.499
  const z = front(0, lip)
  const mouth: V3 = [0, headY + R * lip, R * z]
  if (look.open || look.smile) return { head, mouth, smile: [] }
  const curve = Array.from({ length: 25 }, (_, i) => {
    const t = (i - 12) / 12
    const x = 0.355 * t
    const y = lip + 0.08 * t * t + 0.043 * t ** 6
    return new Vector3(x, y - lip, front(x, y) - z + 0.005)
  })
  const ink = '#602E34'
  const smile = [bake(new TubeGeometry(new CatmullRomCurve3(curve), 24, 0.012, 8), ink, {}, true)]
  for (const i of [0, 24]) smile.push(P.sphere(0.012, ink, { at: curve[i].toArray() }, 8))
  for (const g of smile) g.scale(R, R, R)
  return { head, mouth, smile }
}

export function calfBody(look: Look, round: V3) {
  const { height: H, fur, light, dark } = look
  const belly = new Color(light)
  const body = coat(fur, 34, (p, c) => {
    const w = 0.153 * (1 - 0.16 * p.y + 0.14 * p.y * p.y)
    c.lerp(belly, 0.24 * smoothstep(p.z, 0.45, 1) * bell((p.y + 0.03) / 0.75)).multiplyScalar(1 - 0.32 * smoothstep(p.y, 0.45, 1))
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
    tail.push(sculpt(dark, 16, (p) => {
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
