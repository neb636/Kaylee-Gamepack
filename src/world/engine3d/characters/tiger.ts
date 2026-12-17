// Tiger cub on the shared rig. The head is in head radii, the limbs and curled tail in body heights.
import { CatmullRomCurve3, Color, MathUtils, PlaneGeometry, TubeGeometry, Vector3, type BufferGeometry } from 'three'
import { bake, merge, P, sculpt, tint, type V3 } from '../geo'
import type { Frame } from './animal'
import type { EyeProps, Look } from './look'
import { ARM_ANGLE, turned } from './roundBody'
import type { SpeciesKit } from './kit'

const { smoothstep, clamp } = MathUtils
const bell = (x: number) => Math.exp(-x * x)
const sides = [-1, 1]

// Broad cheekbones under a round forehead. The two whisker pads rise out of the same surface.
const width = (y: number) => 1.09 + 0.16 * bell((y + 0.32) / 0.47) + 0.51 * bell((y + 1) / 0.4)
const depth = (y: number) => 0.95 + 0.11 * bell((y + 0.45) / 0.43) + 0.38 * bell((y + 1) / 0.37)
const snout = (x: number, y: number) =>
  0.14 * bell(x / 0.32) * bell((y + 0.245) / 0.23) +
  0.145 * bell((Math.abs(x) - 0.14) / 0.17) * bell((y + 0.342) / 0.115)

function shape(p: Vector3) {
  if (p.y < 0) p.y *= 0.94
  p.x *= width(p.y)
  p.z = p.z * depth(p.y) + snout(p.x, p.y) * smoothstep(p.z, 0, 0.6)
  return p
}

function front(x: number, y: number) {
  const v = y < 0 ? y / 0.94 : y
  const u = x / width(y)
  return shape(new Vector3(u, v, Math.sqrt(Math.max(0, 1 - u * u - v * v)))).z
}

export function tigerFrame(look: Look, eye: EyeProps): Frame {
  const H = look.height
  const R = 0.25 * H
  const headY = 0.92 * R
  return {
    H, R, headY,
    shoulder: [0.137 * H * (look.chub ?? 1), 0.448 * H, 0],
    eyeX: 0.437 * R * eye.spacing, eyeY: (eye.y - 0.032) * R, eyeSize: 0.213 * R, lift: 0,
    on: (x, y, lift = 0) => [x, headY + y, front(x / R, y / R) * R + lift],
    turnTo: (x) => [0, Math.asin(clamp(x / R, -1, 1)), 0],
  }
}

// Trace a tapered brush stroke on a sculpted sphere. The path is in longitude, latitude and half-width.
// Rotate the sphere before shaping it to run a stroke over the crown.
function stripe(color: string, path: V3[], surface = shape) {
  const curve = new CatmullRomCurve3(path.map((p) => new Vector3(...p)))
  const n = path.length * 7
  const g = new PlaneGeometry(1, 1, n, 4)
  const pos = g.attributes.position
  const p = new Vector3()
  for (let i = 0; i <= n; i++) {
    const { x, y, z } = curve.getPoint(i / n)
    const d = curve.getTangent(i / n)
    for (let j = 0; j <= 4; j++) {
      const w = (1 - j / 2) * z / Math.hypot(d.x, d.y)
      const a = x - d.y * w
      const b = y + d.x * w
      p.set(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b))
      surface(p.multiplyScalar(1.005))
      pos.setXYZ(i + j * (n + 1), p.x, p.y, p.z)
    }
  }
  g.computeVertexNormals()
  return bake(g, color, {}, true)
}

function markings(dark: string) {
  const strokes = [
    stripe(dark, [[0.335, 0, 0], [0.56, 0, 0.098], [0.96, 0, 0.082], [1.45, 0, 0.055], [1.8, 0, 0]], (p) => shape(p.set(-p.y, p.x, p.z))),
    stripe(dark, [[-0.89, 0.595, 0], [-0.48, 0.72, 0.052], [0, 0.75, 0.055], [0.48, 0.72, 0.052], [0.89, 0.595, 0]]),
    stripe(dark, [[-1.08, 0.86, 0], [-0.56, 1, 0.045], [0, 1.02, 0.052], [0.56, 1, 0.045], [1.08, 0.86, 0]]),
  ]
  for (const s of sides) {
    const pair = (path: V3[]) => strokes.push(stripe(dark, path.map(([x, y, r]) => [s * x, y, r])))
    pair([[0, 0.605, 0.05], [0.115, 0.55, 0.068], [0.21, 0.39, 0]])
    pair([[0.96, 0.36, 0], [0.96, 0.12, 0.063], [1.07, -0.15, 0.087], [0.97, -0.37, 0.072], [0.76, -0.52, 0]])
    pair([[0.795, 0.09, 0], [0.822, -0.072, 0.047], [0.765, -0.207, 0.044], [0.62, -0.235, 0]])
    pair([[1.41, 0.4, 0], [1.39, 0.04, 0.086], [1.49, -0.16, 0.095], [1.3, -0.46, 0.065], [1.02, -0.59, 0]])
    pair([[1.91, 0.42, 0], [1.86, 0.14, 0.073], [1.98, -0.07, 0.102], [1.78, -0.46, 0]])
  }
  // Sweep each back stripe across the middle in one stroke.
  const back = (path: V3[]) => {
    const right: V3[] = path.slice(0, -1).reverse().map(([x, y, r]) => [2 * Math.PI - x, y, r])
    strokes.push(stripe(dark, [...path, ...right]))
  }
  back([[2.1, 0.45, 0], [2.61, 0.63, 0.081], [Math.PI, 0.7, 0.09]])
  back([[2.13, -0.09, 0], [2.52, 0.2, 0.078], [2.82, 0.22, 0.086], [Math.PI, 0.285, 0.089]])
  back([[2.2, -0.48, 0], [2.53, -0.25, 0.083], [Math.PI, -0.16, 0.09]])
  return strokes
}

export function tigerHead(look: Look, f: Frame) {
  const { fur, light, dark } = look
  const { R, headY } = f
  const cream = new Color(light)
  const ink = new Color(dark)
  const pink = new Color('#FF7878')
  const skull = sculpt(fur, 96, shape)
  const coat = new Color(fur)
  const c = new Color()
  tint(skull, (x, y, z) => {
    const a = Math.abs(x)
    const mask = Math.hypot((a - 0.47 + y * 0.085) / 0.302, (y - 0.085) / 0.512)
    const cheek = -0.295 + 0.145 * bell(x / 0.23) + 0.091 * bell((a - 0.74) / 0.23) + 0.27 * bell((a - 1.22) / 0.24)
    const chin = 1 - smoothstep(y, cheek - 0.052, cheek + 0.035)
    const blush = bell((a - 0.622) / 0.167) * bell((y + 0.343) / 0.135)
    const shadow = bell(x / 0.25) * bell((y + 0.46) / 0.075)
    return c.copy(coat).lerp(cream, Math.max(chin, 1 - smoothstep(mask, 0.9, 1.07)) * smoothstep(z, -0.14, 0.28))
      .lerp(pink, look.blush === false ? 0 : 0.95 * blush * smoothstep(z, 0.2, 0.6))
      .multiplyScalar(1 - 0.35 * shadow * smoothstep(z, 0.45, 0.8))
  })
  const head = [skull]
  const detail = markings(dark)
  const inner = new Color(look.ear ?? '#FF978A')
  for (const s of sides) {
    // Cupped ears with a dark rim and a cream spot on the back.
    const ear = sculpt(fur, 48, (p) => { p.z -= 0.81 * Math.max(0, p.z) ** 5 })
    tint(ear, (x, y, z) => {
      const r = Math.hypot(x, y)
      if (z < 0) return c.copy(ink).lerp(cream, 1 - smoothstep(Math.hypot(x, y - 0.17), 0.38, 0.47))
      return c.copy(coat).lerp(ink, smoothstep(y + s * x * 0.2, 0.13, 0.58))
        .lerp(cream, (1 - smoothstep(r, 0.72, 0.92)) * 0.95)
        .lerp(inner, 1 - smoothstep(r, 0.58, 0.73)).multiplyScalar(0.77 + 0.23 * smoothstep(r, 0, 0.66))
    })
    head.push(ear.scale(0.366, 0.433, 0.232).rotateZ(-s * 0.46).rotateY(s * 0.37).translate(s * 0.926, 0.663, -0.07))

    // Short whisker freckles and fine whiskers on the plump muzzle.
    for (const [x, y] of [[0.182, -0.302], [0.26, -0.33], [0.198, -0.37]]) {
      detail.push(P.sphere(0.011, '#A56E5B', { at: [s * x, y, front(x, y)], scale: [1, 0.86, 0.94] }, 10))
    }
    for (const k of [-1, 1]) {
      const y = -0.339 + k * 0.027
      const path = new CatmullRomCurve3([
        new Vector3(s * 0.24, y, front(0.24, y)),
        new Vector3(s * 0.65, y + k * 0.055, 1.045),
        new Vector3(s * 1.15, y - 0.09 + 0.154 * k, 0.75),
      ])
      detail.push(bake(new TubeGeometry(path, 16, 0.0055, 6), '#FFF6DE', {}, true))
    }
  }
  const nose = sculpt('#FF6779', 36, (p) => {
    p.x *= 0.135 * (1 + 0.48 * p.y)
    p.y = -0.232 + 0.066 * p.y - 0.017 * bell(p.x / 0.047)
    p.z = front(p.x, p.y) + 0.076 * p.z + 0.018
  })
  detail.push(nose)
  for (const g of [...head, ...detail]) g.scale(R, R, R).translate(0, headY, 0)
  return { head, detail, ...grin(f) }
}

// The smile follows the muzzle down to the chin. Stretch it from the lip as the cub speaks.
function grin({ R, headY }: Frame) {
  const y0 = -0.391
  const z0 = front(0, y0)
  const mouth: V3 = [0, headY + y0 * R, z0 * R]
  const point = (x: number, y: number, lift: number) => new Vector3(x, y, front(x, y0 + y) - z0 + lift)
  const smile = '#57202A'
  const rest: BufferGeometry[] = []
  const line = (points: Vector3[]) => rest.push(bake(new TubeGeometry(new CatmullRomCurve3(points), points.length * 2, 0.009, 8), smile, {}, true))
  line([point(0, 0.105, 0.005), point(0, 0.048, 0.005), point(0, 0, 0.005)])
  for (const s of sides) {
    line(Array.from({ length: 15 }, (_, i) => {
      const t = i / 14
      return point(s * 0.32 * t, 0.04 * t - 0.053 * Math.sin(Math.PI * t), 0.005)
    }))
  }
  const lip = (color: string, w: number, h: number, y: number, lift: number) =>
    sculpt(color, 36, (p) => p.copy(point(w * p.x * (1 + 0.23 * p.y), y + h * p.y, lift * p.z)))
  rest.push(lip('#50172A', 0.222, 0.151, -0.144, 0.016), lip('#FA627C', 0.131, 0.083, -0.206, 0.025))
  for (const s of sides) {
    rest.push(sculpt('#FFF8DE', 18, (p) => p.copy(point(s * 0.151 + p.x * 0.023 * (1 + p.y * 0.58), -0.065 + 0.034 * p.y, 0.017 + 0.012 * p.z))))
  }
  for (const g of rest) g.scale(R, R, R)
  return { mouth, rest }
}

// A thick tail that comes round one hip, with the rings following its bend.
function curledTail(look: Look, root: V3) {
  const path = new CatmullRomCurve3([
    new Vector3(...root), new Vector3(-0.15, 0.21, -0.241), new Vector3(-0.276, 0.278, -0.245),
    new Vector3(-0.336, 0.427, -0.188), new Vector3(-0.398, 0.471, -0.128),
  ])
  const dark = new Color(look.dark)
  const light = new Color(look.light)
  const g = bake(new TubeGeometry(path, 80, 1, 18), look.fur, {}, true)
  const { position: pos, normal, color } = g.attributes
  const c = new Color()
  for (let i = 0; i <= 80; i++) {
    const t = i / 80
    const center = path.getPointAt(t)
    const r = (0.045 + 0.008 * smoothstep(t, 0.66, 0.98)) * Math.sqrt(1 - clamp((t - 0.91) / 0.09, 0, 1) ** 2)
    c.set(look.fur).lerp(dark, smoothstep(Math.cos((t - 0.168) * 32), -0.02, 0.55)).lerp(light, smoothstep(t, 0.79, 0.82))
    for (let j = 0; j <= 18; j++) {
      const k = i * 19 + j
      pos.setXYZ(k, center.x + r * normal.getX(k), center.y + r * normal.getY(k), center.z + r * normal.getZ(k))
      color.setXYZ(k, c.r, c.g, c.b)
    }
  }
  g.computeVertexNormals()
  return g
}

export function tigerBody(look: Look, round: V3) {
  const { height: H, fur } = look
  const cream = new Color(look.light)
  const belly = (p: Vector3) => {
    const w = 0.153 * (1 - 0.12 * p.y + 0.24 * p.y ** 2)
    return p.set(w * p.x, 0.341 + 0.211 * p.y, w * p.z)
  }
  const skin = sculpt(fur, 48, belly)
  const coat = new Color(fur)
  const c = new Color()
  tint(skin, (x, _y, z) => c.copy(coat).lerp(cream, smoothstep(z - x * x, 0.069, 0.11)))
  const parts = [skin]
  for (const y of [-0.68, -0.22, 0.24, 0.7]) {
    parts.push(stripe(look.dark, [
      [0.86, y, 0], [1.57, y + 0.095, 0.082], [2.53, y + 0.06, 0.089],
      [Math.PI, y - 0.04, 0.113], [3.75, y + 0.06, 0.089], [4.71, y + 0.095, 0.082], [5.42, y, 0],
    ], belly))
  }
  const body = merge(parts)
  body.scale(...round).scale(H, H, H)
  const tailRoot: V3 = [0, 0.218, -0.11 * round[2]]
  const tail = curledTail(look, tailRoot).scale(H, H, H)
  tailRoot[1] *= H
  tailRoot[2] *= H
  return { body, tail, tailRoot }
}

export function tigerArm(look: Look, s: number) {
  const H = look.height
  const light = new Color(look.light)
  const shapeArm = (p: Vector3) => {
    const t = (1 - p.y) / 2
    const w = 0.063 + 0.019 * bell((t - 0.13) / 0.21) + 0.035 * bell((t - 0.86) / 0.186)
    return p.set(w * p.x, 0.058 - 0.276 * t, w * p.z + 0.05 * t * t)
  }
  const arm = sculpt(look.fur, 48, shapeArm)
  const coat = new Color(look.fur)
  const c = new Color()
  tint(arm, (_x, y) => c.copy(coat).lerp(light, 1 - smoothstep(y, -0.147, -0.134)))
  const parts = [arm]
  for (const y of [-0.213, 0.235, 0.69]) {
    parts.push(stripe(look.dark, [[-0.28 * s, y + 0.108, 0], [1.14 * s, y - 0.02, 0.091], [2 * s, y, 0.108], [3.39 * s, y + 0.155, 0]], shapeArm))
  }
  return parts.map((g) => g.rotateZ(s * ARM_ANGLE).scale(H, H, H))
}

export function tigerLeg(look: Look, s: number) {
  const { height: H, chub = 1 } = look
  const hip = s * 0.084 * (1 + (chub - 1) * 0.7)
  const w = 0.077 * (1 + (chub - 1) * 0.6)
  const thigh = (p: Vector3) => p.set(w * p.x * (1 - p.y * 0.27), 0.149 + p.y * 0.122, 0.09 * p.z)
  const leg = sculpt(look.fur, 42, thigh)
  const foot = sculpt(look.light, 40, (p) => {
    const toes = bell((Math.abs(p.x) - 0.32) / 0.1) * smoothstep(p.z, 0.52, 0.95)
    p.set(w * p.x, 0.034 + (p.y < 0 ? 0.034 : 0.046) * p.y, 0.025 + 0.101 * p.z - 0.006 * toes)
  })
  const parts = [leg, foot]
  for (const y of [-0.47, 0.063]) {
    parts.push(stripe(look.dark, [[0, y + 0.16, 0], [s, y, 0.115], [2.3 * s, y, 0.123], [3.21 * s, y + 0.135, 0]], thigh))
  }
  for (const g of parts) g.translate(hip, 0, 0).scale(H, H, H)
  const pivot: V3 = [hip * H, 0.2 * H, 0.045 * H]
  return { parts, pivot }
}

// Bell skirt with a rolled hem and a bow on the waistband.
export function tigerSkirt(color: string, H: number, round: V3) {
  const skirt = turned(color, [
    [0.126, 0.165], [0.211, 0.15], [0.222, 0.151], [0.227, 0.159],
    [0.217, 0.187], [0.195, 0.238], [0.168, 0.3], [0.156, 0.33], [0.134, 0.33],
  ])
  const trim = '#FFAC58'
  const band = turned(trim, [[0.15, 0.299], [0.171, 0.299], [0.171, 0.309], [0.167, 0.332], [0.145, 0.332]])
  const bow = [P.sphere(0.018, '#FFF6D2', { at: [0, 0.316, 0.188] })]
  for (const s of sides) bow.push(P.sphere(0.03, trim, { at: [s * 0.031, 0.316, 0.169], scale: [1.16, 0.85, 0.55], rot: [0, 0.12 * s, s * 0.23] }, 24))
  return [skirt, band, ...bow].map((g) => g.scale(...round).scale(H, H, H))
}

export const tigerKit: SpeciesKit = {
  frame: tigerFrame,
  body(look, round) {
    const b = tigerBody(look, round)
    return { outlined: [b.body], tail: [b.tail], tailRoot: b.tailRoot }
  },
  arm: (look, s) => ({ outlined: tigerArm(look, s) }),
  leg(look, s) {
    const { parts, pivot } = tigerLeg(look, s)
    return { outlined: parts, pivot }
  },
  head(look, f) {
    const face = tigerHead(look, f)
    return { outlined: face.head, plain: face.detail, rest: face.rest, mouth: face.mouth }
  },
  clothes: { fitted: ['tee', 'shirt'], tailored: 'tiger', skirt: tigerSkirt },
  highBrow: true,
  // A long muzzle needs a shorter stretch to keep the open mouth on the chin.
  voice: (_look, { mouth }) => (level) => void (mouth.scale.y = 1 + 0.35 * level),
}
