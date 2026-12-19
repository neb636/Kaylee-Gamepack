// The little golden monkey watching the Nan Cup. Head measurements in skull radii,
// body measurements in heights. The hands and feet follow the same pivots as the crowd.
import { CatmullRomCurve3, Color, MathUtils, Vector3 } from 'three'
import { sculpt, tint, type V3 } from '../geo'
import type { SpeciesKit } from './kit'
import type { Look } from './look'
import { skin } from './otter'
import { roundClothes } from './roundCoat'

const { smoothstep, lerp, clamp } = MathUtils
const bell = (x: number) => Math.exp(-x * x)
const curve = (...points: V3[]) => new CatmullRomCurve3(points.map(p => new Vector3(...p)))

// Tuck in under the temples, then fill out the cheeks. The bridge, button nose
// and both lips rise from this surface. The smile follows it round the muzzle.
const width = (y: number) => 1 + 0.09 * y * y + 0.044 * bell((y + 0.36) / 0.27)
const lipY = -0.611
function front(x: number, y: number) {
  const z = Math.sqrt(Math.max(0, 1 - (x / width(y)) ** 2 - y * y))
  const socket = Math.hypot((Math.abs(x) - 0.383) / 0.325, (y + 0.04) / 0.307)
  const snout = bell((x / 0.405) ** 2 + ((y + 0.605) / 0.291) ** 2)
  const nose = bell(x / 0.162) * bell((y + 0.339) / 0.095)
  const lip = bell(x / 0.25) * bell((y - lipY - 1.21 * x * x) / 0.038)
  return 0.935 * z + smoothstep(z, 0, 0.49) * (
    0.081 - 0.042 * bell(socket) + 0.024 * bell((socket - 1.14) / 0.28) +
    0.354 * snout + 0.134 * nose - 0.011 * lip
  )
}

// The rings run out from the nose, along the heart where skin meets fur,
// then over the crown to the back. A rolled edge catches light above the eyes.
function headSkin({ fur, light, ear = light, blush }: Look) {
  const edge = curve(
    [0, 0.29, 0], [0.18, 0.424, 0], [0.39, 0.477, 0], [0.611, 0.403, 0],
    [0.749, 0.214, 0], [0.764, -0.048, 0], [0.666, -0.272, 0], [0.439, -0.395, 0],
    [0.359, -0.639, 0], [0.239, -0.801, 0], [0, -0.884, 0],
  )
  const half = edge.getPoints(52)
  const outline = [...half, ...half.slice(1, -1).reverse().map(p => new Vector3(-p.x, p.y, 0))]
  const inside = 30
  const outside = 28
  const rings = Array.from({ length: inside + outside }, (_, i) => outline.map(p => {
    const r = p.length()
    const theta = Math.asin(r)
    const a = i <= inside
      ? theta * ((i + 0.16) / (inside + 0.16))
      : lerp(theta, Math.PI, ((i - inside) / outside) ** 1.24)
    const y = p.y / r * Math.sin(a)
    const x = p.x / r * Math.sin(a) * width(y)
    if (a > Math.PI / 2) return new Vector3(x, y, 0.935 * Math.cos(a))
    const rim = 0.038 * bell((a - theta + 0.039) / 0.062)
    return new Vector3(x, y, front(x, y) + rim)
  }))
  const coat = new Color(fur)
  const cream = new Color(light)
  const peach = new Color(ear)
  const rose = new Color('#F18175')
  return skin(rings, ({ x, y, z }, i, j) => {
    const d = i - inside
    if (d > 0) {
      const streak = Math.sin(j * 5.27 + Math.sin(j * 9) * 2 + d * 0.49) * Math.cos(j * Math.PI - d * 0.41)
      const sun = smoothstep(y, -0.45, 1)
      const part = bell(x / 0.194) * bell((y - 0.473) / 0.26) * smoothstep(z, 0, 0.7)
      return coat.clone().lerp(cream, 0.18 * sun ** 4 + 0.28 * bell((d - 1) / 1.6))
        .multiplyScalar(0.68 + 0.33 * sun - 0.23 * part + 0.12 * streak * smoothstep(z, -0.3, 0.7))
    }
    const eye = bell((Math.abs(x) - 0.39) / 0.31) * bell((y - 0.036) / 0.32)
    const cheek = blush === false ? 0 : bell((Math.abs(x) - 0.518) / 0.154) * bell((y + 0.278) / 0.106)
    const nose = bell(x / 0.16) * bell((y + 0.369) / 0.058)
    return peach.clone().lerp(cream, 0.17 + 0.7 * smoothstep(-y, 0, 0.5) + 0.21 * bell((d + 1) / 1.7))
      .lerp(rose, 0.58 * cheek + 0.81 * nose).multiplyScalar(1 - 0.3 * eye - 0.12 * nose)
  })
}

// Curl the rim back into a deep coral cup. The ears flare out above the lobes.
function earCup({ fur, ear = fur, light }: Look, s: number) {
  const coral = new Color(ear)
  const rim = coral.clone().lerp(new Color(light), 0.51)
  const bowl = coral.clone().lerp(new Color('#AA3D29'), 0.77)
  const back = new Color(fur)
  const profile: [number, number, Color][] = [
    [0.08, -0.09, back], [0.58, -0.06, back], [0.9, 0.025, coral], [1, 0.104, rim],
    [0.96, 0.155, rim], [0.86, 0.192, rim], [0.72, 0.178, coral], [0.63, 0.133, coral],
    [0.54, 0.08, bowl], [0.36, 0.041, bowl], [0.1, 0.032, bowl],
  ]
  const rings = profile.map(([r, z]) => Array.from({ length: 44 }, (_, j) => {
    const a = j * Math.PI / 22
    const h = r * Math.cos(a)
    const w = r * Math.sin(a) * (0.313 + 0.032 * h)
    const fold = 0.13 * bell((w + 0.132) / 0.115) * bell((h + 0.13) / 0.33) * smoothstep(z, 0, 0.04)
    return new Vector3(s * (1.096 + w + 0.113 * h), -0.022 + 0.404 * h, z - 0.42 * w + fold)
  }))
  return skin(rings, (p, i) => profile[i][2].clone().lerp(coral, smoothstep(p.z, 0.16, 0.255)))
}

// A little lick of hair swept up and to one side.
function crown({ fur, light }: Look) {
  const flax = new Color(light)
  return [[0, 0.215, 0.332, -0.166], [0.144, 0.146, 0.251, -0.106], [-0.171, 0.12, 0.235, -0.128]].map(([x, w, h, bend]) => {
    const tuft = sculpt(fur, 26, p => {
      const t = (p.y + 1) / 2
      const r = w * (1.85 - 1.75 * t)
      p.set(x + p.x * r + bend * t ** 3, 0.789 + h * t, 0.085 + 1.5 * r * p.z - 0.06 * t)
    })
    return tint(tuft, (_, y) => new Color(fur).lerp(flax, 0.26 * smoothstep(y, 0.85, 1.129)))
  })
}

const head: SpeciesKit['head'] = (look, { R, headY }, { hatted }) => {
  const face = headSkin(look)
  const outlined = [face, earCup(look, -1), earCup(look, 1)]
  if (!hatted) outlined.push(...crown(look))
  const plain = [-1, 1].map(s => sculpt(look.dark, 22, p => {
    const x = s * 0.088 + p.x * 0.041
    const y = -0.373 + 0.02 * p.y + s * p.x * 0.016
    p.set(x, y, front(x, y) + 0.011 + 0.009 * p.z)
  }))
  for (const g of [...outlined, ...plain]) g.scale(R, R, R).translate(0, headY, 0)
  const z = front(0, lipY)
  const smile = sculpt(look.dark, 40, p => {
    const x = p.x * 0.272
    const y = 0.012 * p.y + 1.21 * x * x
    p.set(x, y, front(x, lipY + y) - z + 0.013 + 0.008 * p.z)
  }).scale(R, R, R)
  return { outlined, plain, rest: [smile], eyesOn: [face], expressive: true, mouth: [0, headY + lipY * R, z * R] }
}

// Curl the tail up past the left hip, clear of the ground and the waving arm.
const body: SpeciesKit['body'] = ({ height: H, fur, light }, round) => {
  const cream = new Color(light)
  const coat = sculpt(fur, 48, p => {
    const r = 0.144 * (1 - 0.19 * p.y + 0.16 * p.y ** 2)
    p.set(r * p.x, 0.347 + 0.222 * p.y, 0.95 * p.z * r)
  })
  tint(coat, (x, y, z) => {
    const bib = Math.hypot(x / 0.128, (y - 0.369) / 0.231)
    const shade = 0.98 - 0.26 * smoothstep(y, 0.411, 0.53)
    return new Color(fur).lerp(cream, (1 - smoothstep(bib, 0.68, 1)) * smoothstep(z, 0, 0.063)).multiplyScalar(shade)
  }).scale(...round).scale(H, H, H)
  const root: V3 = [0, 0.213, -0.088 * round[2]]
  const path = curve(root, [-0.068, 0.17, -0.195], [-0.232, 0.15, -0.29],
    [-0.367, 0.211, -0.377], [-0.425, 0.333, -0.412], [-0.39, 0.428, -0.375], [-0.318, 0.436, -0.318], [-0.28, 0.395, -0.305])
  const rows = 54
  const frame = path.computeFrenetFrames(rows, false)
  // Finish with a hemisphere in the last section's plane.
  const points = path.getSpacedPoints(rows)
  const rings = Array.from({ length: rows + 8 }, (_, k) => {
    const i = Math.min(k, rows)
    const angle = (k - i) * Math.PI / 15
    const radius = 0.031 + 0.005 * smoothstep(i / rows, 0.78, 1)
    const p = points[i].clone().addScaledVector(frame.tangents[i], radius * Math.sin(angle))
    const r = radius * Math.cos(angle)
    return Array.from({ length: 18 }, (_, j) => {
      const a = j * Math.PI / 9
      return p.clone().addScaledVector(frame.normals[i], r * Math.cos(a)).addScaledVector(frame.binormals[i], r * Math.sin(a))
    })
  })
  const tail = skin(rings, (_, i) => new Color(fur).lerp(cream, 0.49 * smoothstep(i / rows, 0.74, 1))).scale(H, H, H)
  return { outlined: [coat], tail: [tail], tailRoot: [0, root[1] * H, root[2] * H] }
}

// Arm and leg sections from the shoulder or hip down, narrowing into peach
// palms and soles. Each row is height, centre across, centre forward, radii.
function limb({ fur, ear = fur }: Look, side: number, profile: [number, number, number, number, number][], wrist: number) {
  const rings = profile.map(([y, x, z, w, d]) => Array.from({ length: 36 }, (_, j) => {
    const a = j * Math.PI / 18
    return new Vector3(side * x + w * Math.cos(a), y, z + d * Math.sin(a))
  }))
  const peach = new Color(ear)
  return skin(rings, p => new Color(fur).lerp(peach, smoothstep(wrist - p.y, -0.03, 0.017)))
}

// The knuckles fan out, then the fingertips curl in. The shorter thumb
// reaches toward the chest. The toes turn forward on the same pattern.
function digits(color: string, s: number, foot: boolean) {
  return [-2, -1, 0, 1, 2].map(i => {
    const thumb = i === -2
    const len = thumb ? 0.031 : 0.047 - 0.003 * i * i
    const r = thumb ? 0.018 : 0.015
    return sculpt(color, 14, p => {
      const t = (1 - p.y) / 2
      const x = (i - 0.5) * (0.018 + 0.009 * t) - (thumb ? 0.014 * t - 0.006 : 0)
      const y = (thumb ? 0.018 : 0) + len * p.y
      const z = p.z * r + 0.014 * Math.sin(Math.PI * t) + (thumb ? 0.008 : 0)
      if (foot) p.set(s * (0.017 + x) + r * p.x, 0.011 + z * 0.78, 0.101 - y)
      else p.set(s * (0.099 + x + 0.007 * t) + r * p.x, -0.281 + y, 0.054 + z)
    })
  })
}

export const goldenMonkeyKit: SpeciesKit = {
  frame({ height: H, chub = 1 }, eye) {
    const R = 0.25 * H
    const headY = 0.918 * R
    return {
      H, R, headY, shoulder: [0.126 * H * chub, 0.453 * H, 0],
      eyeX: 0.476 * R * eye.spacing, eyeY: (eye.y - 0.081) * R, eyeSize: 0.23 * R, lift: 0,
      on: (x, y, lift = 0) => [x, headY + y, R * front(x / R, y / R) + lift],
      turnTo: x => [0, Math.asin(clamp(x / R, -1, 1)), 0],
    }
  },
  body,
  head,
  arm(look, s) {
    const H = look.height
    const arm = limb(look, s, [
      [0.051, 0, 0, 0.009, 0.009], [0.042, 0, 0, 0.036, 0.036], [0.021, 0.004, 0, 0.054, 0.054],
      [-0.009, 0.014, 0, 0.06, 0.06], [-0.055, 0.037, -0.005, 0.055, 0.056],
      [-0.11, 0.066, -0.006, 0.049, 0.053], [-0.135, 0.074, -0.003, 0.048, 0.05],
      [-0.17, 0.081, 0.011, 0.045, 0.048], [-0.207, 0.09, 0.03, 0.04, 0.038],
      [-0.228, 0.094, 0.04, 0.041, 0.033], [-0.245, 0.098, 0.05, 0.052, 0.032],
      [-0.259, 0.101, 0.057, 0.051, 0.027], [-0.269, 0.102, 0.059, 0.046, 0.022],
      [-0.279, 0.104, 0.061, 0.036, 0.013],
    ], -0.224)
    const outlined = [arm, ...digits(look.ear ?? look.fur, s, false)]
    return { outlined: outlined.map(g => g.scale(H, H, H)) }
  },
  leg(look, s) {
    const { height: H, chub = 1 } = look
    const hip = 0.08 * s * chub
    const leg = limb(look, s, [
      [0.276, 0, 0, 0.017, 0.014], [0.253, 0, 0, 0.052, 0.06], [0.218, 0.004, 0, 0.065, 0.08],
      [0.177, 0.012, 0.009, 0.067, 0.082], [0.142, 0.016, 0.015, 0.061, 0.067],
      [0.109, 0.017, 0.006, 0.051, 0.053], [0.077, 0.016, -0.003, 0.044, 0.048],
      [0.06, 0.016, 0.012, 0.049, 0.064], [0.043, 0.017, 0.026, 0.059, 0.083],
      [0.026, 0.017, 0.029, 0.062, 0.084], [0.009, 0.017, 0.025, 0.058, 0.073],
      [0, 0.017, 0.024, 0.041, 0.06],
    ], 0.078)
    const outlined = [leg, ...digits(look.ear ?? look.fur, s, true)]
    return { outlined: outlined.map(g => g.translate(hip, 0, 0).scale(H, H, H)), pivot: [hip * H, 0.224 * H, 0] }
  },
  clothes: roundClothes('golden-monkey'),
  lips: 'pony',
  mouthTilt: () => ({ talk: 0.61 }),
  armLiftScale: 0.67,
  wave: { lift: 1.635, flap: 0.225 },
}
