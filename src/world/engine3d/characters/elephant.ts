// The vet's baby elephant. Head coordinates are in radii about the cheeks.
import { CatmullRomCurve3, Color, MathUtils, TubeGeometry, Vector3 } from 'three'
import { bake, P, sculpt, tint, type V3 } from '../geo'
import type { SpeciesKit } from './kit'
import type { Look } from './look'
import { skin } from './otter'
import { bellyPatch, roundClothes, roundCoat } from './roundCoat'

const { smoothstep } = MathUtils
const bell = (x: number) => Math.exp(-x * x)
const ring = (sides: number, point: (angle: number) => Vector3) =>
  Array.from({ length: sides }, (_, j) => point(2 * Math.PI * j / sides))
const curve = (...path: V3[]) => new CatmullRomCurve3(path.map(p => new Vector3(...p)))

// A domed forehead, broad cheeks and a chin tucked under the smile.
const width = (y: number) => 1.006 - 0.063 * y + 0.124 * bell((y + 0.4) / 0.48)
function front(x: number, y: number) {
  const z = Math.sqrt(Math.max(0, 1 - (x / width(y)) ** 2 - (y / 0.97) ** 2))
  const cheek = bell((Math.abs(x) - 0.58) / 0.32) * bell((y + 0.33) / 0.22)
  return z * (1 + 0.115 * cheek + 0.2 * Math.min(y, 0) ** 2)
}

// Roll the edge of a fan back into a pink bowl. The upper half flares out,
// then a soft fold draws the lower lobe in towards the face.
function ear(look: Look, side: number) {
  const profile = [
    [0.04, -0.16], [0.4, -0.15], [0.72, -0.12], [0.9, -0.07], [0.97, 0],
    [1, 0.08], [0.99, 0.15], [0.95, 0.21], [0.89, 0.24], [0.83, 0.23],
    [0.78, 0.19], [0.76, 0.16], [0.76, 0.16], [0.72, 0.12], [0.64, 0.086],
    [0.5, 0.05], [0.32, 0.025], [0.15, 0.018], [0.035, 0.016],
  ]
  const rings = profile.map(([r, z]) => ring(48, a => {
    const x = r * Math.cos(a), y = r * Math.sin(a)
    const fold = bell((y + 0.39) / 0.16) * Math.max(0, x)
    return new Vector3(side * (0.73 * x * (1 + 0.26 * y) + 0.09 * y - 0.056 * fold),
      0.755 * y, z - 0.12 * fold + 0.08 * y * y)
  }))
  const pink = new Color(look.ear ?? look.light)
  const rim = new Color(look.fur), light = new Color(look.light), peach = new Color('#FFE2C6')
  return skin(rings, (p, i) => {
    if (i < 12) return rim.clone().lerp(light, 0.28 * bell((i - 8) / 1.6))
    return pink.clone().lerp(peach, smoothstep(p.y, -0.3, 0.65) * 0.56)
      .multiplyScalar(0.73 + 0.27 * smoothstep(i, 12, 15))
  }).rotateY(side * 0.39).translate(side * 1.09, 0.065, -0.16)
}

// Keep the end of the curl at the clinic's nose target. The rings follow
// the bend all the way round the soft lip and into two recessed nostrils.
function trunk({ fur, dark, ear }: Look) {
  const path = curve([0, -0.01, 0.8], [0, -0.21, 1.016], [0, -0.49, 1.098],
    [0, -0.683, 1.22], [0, -0.707, 1.38], [0, -0.62, 1.5])
  const rows = 56
  const rings: Vector3[][] = []
  const colors: Color[][] = []
  const coat = new Color(fur), shade = new Color(dark), rose = new Color(ear ?? fur)
  function section(t: number, radius: number, offset = 0, cap = false) {
    const center = path.getPoint(t)
    const along = path.getTangent(t)
    const up = new Vector3(0, along.z, -along.y)
    const paint: Color[] = []
    rings.push(ring(32, a => {
      const x = Math.cos(a), y = Math.sin(a)
      const u = t - 0.045 * x * x
      const fold = Math.max(0, y) ** 2 * (bell((u - 0.24) / 0.02) + bell((u - 0.34) / 0.02) + bell((u - 0.44) / 0.02))
      const r = radius - 0.01 * fold
      const pit = cap ? bell((Math.abs(x * r) - 0.066) / 0.037) * bell(y * r / 0.046) : 0
      paint.push(coat.clone().lerp(shade, 0.6 * fold).lerp(rose, cap ? 0.22 : 0.07 * smoothstep(t, 0.88, 1))
        .multiplyScalar(1 - 0.9 * smoothstep(pit, 0.09, 0.62)))
      return center.clone().addScaledVector(along, offset - 0.055 * pit)
        .addScaledVector(up, r * y * 0.82).setX(x * r)
    }))
    colors.push(paint)
  }
  for (let i = 0; i <= rows; i++) {
    const t = i / rows
    section(t, 0.133 + 0.14 * (1 - t) ** 2 + 0.027 * smoothstep(t, 0.81, 1))
  }
  section(1, 0.158, 0.024)
  section(1, 0.146, 0.045)
  for (let i = 10; i > 0; i--) section(1, i * 0.013, 0.054, true)
  return skin(rings, (_, i, j) => colors[i][j])
}

// A swept lock with a plump root and a curled point.
function lock(color: string, radius: number, ...points: V3[]) {
  const path = curve(...points)
  return sculpt(color, 20, p => {
    const t = (1 + p.y) / 2
    const r = radius * (1.35 - t)
    const center = path.getPoint(t)
    const dir = path.getTangent(t)
    p.set(center.x + dir.y * r * p.x, center.y - dir.x * r * p.x, center.z + r * p.z)
  })
}

const head: SpeciesKit['head'] = (look, { R, headY }, { hatted }) => {
  const { fur, light, dark } = look
  const skull = sculpt(fur, 56, p => {
    p.y *= 0.97
    p.x *= width(p.y)
    if (p.z > 0) p.z = front(p.x, p.y)
  })
  const coat = new Color(fur), cream = new Color(light), pink = new Color('#FF87AA')
  tint(skull, (x, y, z) => {
    const blush = look.blush === false ? 0 : bell((Math.abs(x) - 0.66) / 0.23) * bell((y + 0.28) / 0.135)
    return coat.clone().lerp(cream, 0.44 * smoothstep(-y, 0.37, 0.88)).lerp(pink, 0.8 * blush * smoothstep(z, 0, 0.5))
  })
  const outlined = [skull, ear(look, -1), ear(look, 1), trunk(look)]
  if (!hatted) outlined.push(
    lock(dark, 0.165, [-0.214, 0.79, 0.21], [-0.288, 0.966, 0.184], [-0.226, 1.107, 0.15]),
    lock(dark, 0.175, [0.038, 0.78, 0.186], [0.19, 0.97, 0.17], [0.385, 1.045, 0.118]),
    lock(dark, 0.204, [-0.065, 0.776, 0.334], [-0.092, 1.005, 0.3], [0.055, 1.153, 0.222], [0.218, 1.174, 0.153]),
    lock(dark, 0.124, [-0.18, 0.927, 0.24], [-0.096, 0.882, 0.445], [0.102, 0.823, 0.55], [0.247, 0.83, 0.534]),
  )
  const plain = []
  if (look.blush !== false) for (const s of [-1, 1]) {
    for (const [x, y, r] of [[0.58, -0.285, 0.019], [0.661, -0.243, 0.024], [0.716, -0.313, 0.015]]) {
      plain.push(P.sphere(r, light, { at: [s * x, y, front(x, y)], scale: [1, 1, 0.73] }, 8))
    }
  }
  for (const g of [...outlined, ...plain]) g.scale(R, R, R).translate(0, headY, 0)
  // Let the smile peek out either side, following the curve of both cheeks.
  const lip = -0.49
  const z = front(0, lip)
  const smile = sculpt('#672C52', 28, p => {
    const x = p.x * 0.358
    const y = lip + 0.165 * p.x ** 2 + 0.025 * p.y
    p.set(x, y - lip, front(x, y) - z + 0.014 * p.z + 0.004)
  }).scale(R, R, R)
  return { outlined, plain, eyesOn: [skull], mouth: [0, headY + lip * R, z * R], rest: [smile] }
}

export const elephantKit: SpeciesKit = {
  head,
  frame({ height: H, chub = 1 }, eye) {
    const R = 0.26 * H, headY = 0.92 * R
    return {
      H, R, headY, shoulder: [0.14 * H * chub, 0.468 * H, 0],
      eyeX: 0.49 * R * eye.spacing, eyeY: (0.05 + eye.y) * R, eyeSize: 0.217 * R, lift: 0,
      on: (x, y, lift = 0) => [x, headY + y, R * front(x / R, y / R) + lift],
      turnTo: x => [0, Math.asin(MathUtils.clamp(x / R, -1, 1)), 0],
    }
  },
  leg: roundCoat.leg,
  arm(look, side) {
    const arm = roundCoat.arm(look, side)
    const coat = new Color(look.fur), light = new Color(look.light)
    tint(arm.outlined[0], (x, y) => coat.clone().lerp(light, 0.45 * smoothstep(Math.hypot(x, y) / look.height, 0.12, 0.23)))
    return arm
  },
  body(look, round) {
    const { height: H, fur, light, dark } = look
    const body = roundCoat.body(look, round)
    const root: V3 = [0, 0.267, -0.14 * round[2]]
    const z = -0.191 * round[2]
    const tail = curve(root, [0, 0.219, z], [0, 0.14, z - 0.012])
    const stem = bake(new TubeGeometry(tail, 14, 0.014, 12), fur, {}, true)
    const tuft = lock(dark, 0.036, [0, 0.165, z - 0.009], [0, 0.12, z - 0.018], [0.031, 0.079, z - 0.025])
    return {
      ...body, plain: [bellyPatch(H, round, light, 0.302, 0.096, 0.115)],
      tail: [stem, tuft].map(g => g.scale(H, H, H)), tailRoot: [0, root[1] * H, root[2] * H],
    }
  },
  clothes: roundClothes('elephant'),
  wave: { pitch: -0.65, lift: 1.3, flap: 0.23 },
}
