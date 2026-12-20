// Tiger cub on the shared rig. The head is in head radii, the limbs and curled tail in body heights.
import { CatmullRomCurve3, Color, MathUtils, PlaneGeometry, TubeGeometry, Vector3, type BufferGeometry } from 'three'
import { bake, inlay, merge, P, sculpt, type V3 } from '../geo'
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

// A wedge of a stripe: widest a third of the way along and drawn out to a long point. `bend` bows it to one side.
function wedge([x0, y0]: number[], [x1, y1]: number[], w: number, bend = 0): V3[] {
  const dx = x1 - x0
  const dy = y1 - y0
  return [[0, 0], [0.16, 0.74], [0.36, 1], [0.68, 0.56], [1, 0]].map(([t, k]) => {
    const b = bend * Math.sin(Math.PI * t)
    return [x0 + dx * t - dy * b, y0 + dy * t + dx * b, w * k]
  })
}

function markings(dark: string) {
  // Over the crown the strokes are drawn on a ball tipped forward: along it runs from the brow (0) over the top
  // (a quarter turn) and down the back.
  const crown = (p: Vector3) => shape(p.set(-p.y, p.x, p.z))
  // Three prongs meet between the brows.
  const strokes = [stripe(dark, wedge([2.2, 0], [0.47, 0], 0.078), crown)]
  for (const s of sides) {
    const pair = (path: V3[]) => strokes.push(stripe(dark, path.map(([x, y, r]) => [s * x, y, r])))
    strokes.push(stripe(dark, wedge([1.2, s * 0.52], [0.6, s * 0.13], 0.058, s * 0.1), crown))
    // One over each brow, one at the temple and three across the cheek, their points toward the face.
    pair(wedge([1.08, 0.84], [0.42, 0.765], 0.06, -0.1))
    pair(wedge([1.78, 0.5], [0.92, 0.37], 0.075, -0.08))
    pair(wedge([1.82, 0.2], [0.9, 0.07], 0.085, -0.07))
    pair(wedge([1.84, -0.08], [0.88, -0.16], 0.09, -0.05))
    pair(wedge([1.8, -0.37], [0.95, -0.38], 0.08, 0.05))
  }
  // Sweep each back stripe across the middle in one stroke.
  const back = (path: V3[]) => {
    const right: V3[] = path.slice(0, -1).reverse().map(([x, y, r]) => [2 * Math.PI - x, y, r])
    strokes.push(stripe(dark, [...path, ...right]))
  }
  back([[2.2, 0.52, 0], [2.62, 0.66, 0.07], [Math.PI, 0.72, 0.095]])
  back([[2.25, 0.02, 0], [2.6, 0.2, 0.07], [Math.PI, 0.285, 0.1]])
  back([[2.25, -0.5, 0], [2.6, -0.27, 0.07], [Math.PI, -0.16, 0.1]])
  return strokes
}

const smax = (a: number, b: number, k: number) => Math.max(a, b) + Math.max(k - Math.abs(a - b), 0) ** 2 / (4 * k)

// Positive on the cream of the face: a round patch about each eye joined to the cheeks, the muzzle and the chin. The
// coat comes down between the eyes to the nose, and each cheek ends in a round lobe behind the widest part of the head.
function mask(x: number, y: number, z: number) {
  const a = Math.abs(x)
  const eye = 1 - Math.hypot((a - 0.49 + y * 0.085) / 0.35, (y - 0.07) / 0.5) - 10 * Math.max(0, -z)
  const round = Math.atan2(a, z)
  // (The coat ends behind the nose, so no cream shows over it.)
  const cheek = -0.3 + 0.1 * (1 - smoothstep(a, 0.12, 0.32)) + 0.36 * smoothstep(a, 0.6, 1.2) - 1.3 * smoothstep(round, 1.35, 2.15)
  return smax(eye, (cheek - y) * 3, 0.3)
}

export function tigerHead(look: Look, f: Frame) {
  const { fur, light, dark } = look
  const { R, headY } = f
  const cream = new Color(light)
  const pink = new Color('#FF7878')
  const skull = sculpt(fur, 96, shape)
  inlay(skull, light, mask)
  // Blush is a flat oval on each cheek.
  if (look.blush !== false) {
    inlay(skull, cream.clone().lerp(pink, 0.5), (x, y, z) => (z > 0 ? 1 - Math.hypot((Math.abs(x) - 0.69) / 0.155, (y + 0.345) / 0.11) : -1))
  }
  const head = [skull]
  const detail = markings(dark)
  const inner = look.ear ?? '#FF978A'
  for (const s of sides) {
    // Cupped ears: dark behind and over the top of the rim, a cream spot on the back, pink inside.
    const ear = sculpt(fur, 48, (p) => { p.z -= 0.81 * Math.max(0, p.z) ** 5 })
    inlay(ear, dark, (x, y, z) => Math.max(0.24 - z, y + s * x * 0.2 - 0.3))
    inlay(ear, light, (x, y, z) => Math.min(-z, 0.42 - Math.hypot(x, y - 0.17)))
    inlay(ear, inner, (x, y, z) => Math.min(z, 0.66 - Math.hypot(x, y)))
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

// A thick tail that comes round one hip, with the rings following its bend and a dark tip.
function curledTail(look: Look, root: V3) {
  const path = new CatmullRomCurve3([
    new Vector3(...root), new Vector3(-0.15, 0.21, -0.241), new Vector3(-0.276, 0.278, -0.245),
    new Vector3(-0.336, 0.427, -0.188), new Vector3(-0.398, 0.471, -0.128),
  ])
  const g = bake(new TubeGeometry(path, 80, 1, 18), look.fur, {}, true)
  const { position: pos, normal } = g.attributes
  const radius = (t: number) => (0.045 + 0.008 * smoothstep(t, 0.66, 0.98)) * Math.sqrt(1 - clamp((t - 0.91) / 0.09, 0, 1) ** 2)
  const length = path.getLength()
  const n = new Vector3()
  for (let i = 0; i <= 80; i++) {
    const t = i / 80
    const center = path.getPointAt(t)
    const ahead = path.getTangentAt(t)
    const r = radius(t)
    // The skin leans the way the tail thickens or thins, and faces straight ahead at the rounded tip.
    const slope = i === 80 ? -1e3 : (radius(Math.min(1, t + 1e-3)) - radius(t - 1e-3)) / (2e-3 * length)
    for (let j = 0; j <= 18; j++) {
      const k = i * 19 + j
      n.fromBufferAttribute(normal, k)
      pos.setXYZ(k, center.x + r * n.x, center.y + r * n.y, center.z + r * n.z)
      n.addScaledVector(ahead, -slope).normalize()
      normal.setXYZ(k, n.x, n.y, n.z)
    }
  }
  // How far along the tail a point is (0 at the root, 1 at the tip).
  const spine = path.getSpacedPoints(160)
  const p = new Vector3()
  const step = new Vector3()
  const along = (x: number, y: number, z: number) => {
    let best = Infinity
    let at = 0
    for (let i = 0; i < 160; i++) {
      step.subVectors(spine[i + 1], spine[i])
      const u = clamp(p.set(x, y, z).sub(spine[i]).dot(step) / step.lengthSq(), 0, 1)
      const d = p.addScaledVector(step, -u).lengthSq()
      if (d < best) {
        best = d
        at = (i + u) / 160
      }
    }
    return at
  }
  return inlay(g, look.dark, (x, y, z) => {
    const t = along(x, y, z)
    return Math.max(Math.cos((t - 0.168) * 32) - 0.26, (t - 0.905) * 32)
  })
}

export function tigerBody(look: Look, round: V3) {
  const { height: H, fur } = look
  const belly = (p: Vector3) => {
    const w = 0.153 * (1 - 0.12 * p.y + 0.24 * p.y ** 2)
    return p.set(w * p.x, 0.341 + 0.211 * p.y, w * p.z)
  }
  const skin = sculpt(fur, 80, belly)
  inlay(skin, look.light, (x, _y, z) => z - x * x - 0.09)
  const parts = [skin]
  // Each stripe is widest down the middle of the back and comes to a point on each side: long ones that reach the
  // tummy, and shorter ones between them.
  const sweep = (y: number, tip: number) => {
    const half: V3[] = [[tip, y, 0], [tip + 0.3 * (Math.PI - tip), y + 0.08, 0.05], [tip + 0.62 * (Math.PI - tip), y + 0.075, 0.088], [Math.PI, y - 0.04, 0.122]]
    parts.push(stripe(look.dark, [...half, ...half.slice(0, -1).reverse().map(([x, h, r]): V3 => [2 * Math.PI - x, h, r])], belly))
  }
  sweep(-0.68, 0.86)
  sweep(-0.22, 1.3)
  sweep(0.24, 0.86)
  sweep(0.7, 1.3)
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
  const shapeArm = (p: Vector3) => {
    const t = (1 - p.y) / 2
    const w = 0.063 + 0.019 * bell((t - 0.13) / 0.21) + 0.035 * bell((t - 0.86) / 0.186)
    return p.set(w * p.x, 0.058 - 0.276 * t, w * p.z + 0.05 * t * t)
  }
  const arm = sculpt(look.fur, 48, shapeArm)
  inlay(arm, look.light, (_x, y) => -0.14 - y)
  const parts = [arm]
  // Fat round the back of the arm, thinning to a point at the front.
  for (const y of [-0.213, 0.235, 0.69]) {
    parts.push(stripe(look.dark, [[-0.2 * s, y + 0.1, 0], [0.9 * s, y, 0.06], [1.9 * s, y - 0.01, 0.105], [2.7 * s, y + 0.03, 0.112], [3.39 * s, y + 0.155, 0]], shapeArm))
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
    parts.push(stripe(look.dark, [[0, y + 0.16, 0], [0.9 * s, y + 0.03, 0.07], [1.9 * s, y, 0.118], [2.6 * s, y + 0.02, 0.123], [3.21 * s, y + 0.135, 0]], thigh))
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
