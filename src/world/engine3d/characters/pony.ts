// The shared pony. Head measurements are in head radii, everything else in heights.
import { CatmullRomCurve3, Color, MathUtils, TubeGeometry, Vector3, type BufferGeometry } from 'three'
import { bake, P, sculpt, type V3 } from '../geo'
import type { SpeciesKit } from './kit'
import { turned } from './roundBody'

const { smoothstep } = MathUtils
const bell = (x: number) => Math.exp(-x * x)
const curve = (path: V3[]) => new CatmullRomCurve3(path.map(p => new Vector3(...p)))

function paint(g: BufferGeometry, shade: (x: number, y: number, z: number) => Color) {
  const { position: p, color } = g.attributes
  for (let i = 0; i < p.count; i++) {
    const c = shade(p.getX(i), p.getY(i), p.getZ(i))
    color.setXYZ(i, c.r, c.g, c.b)
  }
  return g
}

// Sweep a lock across the brow or down the back. Rotate each section with the
// strand so the ends can curl over without flattening or folding in on themselves.
export function lock(color: string, path: V3[], width: number, depth: number) {
  const line = curve(path)
  const center = new Vector3(), tangent = new Vector3(), across = new Vector3(), out = new Vector3()
  // Over the crown the tangent turns through vertical and horizontal.
  // These center locks stay in the YZ plane, with their width along X.
  const centerline = path.every(([x]) => x === 0)
  const guide = new Vector3(0, 0, 1)
  return sculpt(color, 24, p => {
    const t = (1 - p.y) / 2
    line.getPoint(t, center)
    line.getTangent(t, tangent)
    if (centerline) across.set(1, 0, 0)
    else across.crossVectors(guide, tangent).normalize()
    out.crossVectors(tangent, across)
    const k = 1.25 * Math.pow(1 - t, 0.34)
    const x = p.x, z = p.z
    p.copy(center).addScaledVector(across, width * k * x).addScaledVector(out, depth * k * z)
  })
}

// A single skin from the poll to the chin. The bridge broadens into two
// rounded cheeks. Use the same surface for the nostrils and resting smile.
const widthAt = (y: number) => 0.95 + 0.22 * bell((y + 0.685) / 0.47)
function front(x: number, y: number) {
  const z = Math.sqrt(Math.max(0, 1 - (x / widthAt(y)) ** 2 - y * y))
  const nose = 0.18 * bell(x / 0.36) * bell((y + 0.19) / 0.49)
  const bridge = smoothstep(Math.abs(x), 0.12, 0.63)
  const cheeks = 0.8 * smoothstep(-y, -0.16 + 0.29 * bridge, 0.81) * bell((x / 0.9) ** 2)
  return z * (1 + cheeks + nose)
}

const head: SpeciesKit['head'] = (look, { R, headY }, { hatted }) => {
  const { fur, light, dark } = look
  const [root, streak = root] = look.mane ?? [dark]
  const cream = new Color(light), rose = new Color('#FA8891'), inner = new Color(look.ear ?? light)
  const skull = sculpt(fur, 112, p => {
    p.x *= widthAt(p.y)
    if (p.z > 0) p.z = front(p.x, p.y)
  })
  const coat = new Color(fur), tint = new Color()
  paint(skull, (x, y, z) => {
    const a = Math.abs(x)
    const blaze = 0.16 + 0.12 * smoothstep(y, 0.05, 0.68)
    const bib = Math.hypot(x / 0.88, (y + 0.59) / 0.425)
    const white = Math.max(smoothstep(blaze - a, -0.03, 0.03), 1 - smoothstep(bib, 0.91, 1.06))
    const pink = look.blush === false ? 0 : bell((a - 0.62) / 0.3) * bell((y + 0.45) / 0.24)
    const nose = bell(x / 0.41) * bell((y + 0.27) / 0.2)
    return tint.copy(coat).lerp(cream, white * smoothstep(z, 0.26, 0.66)).lerp(rose, (0.78 * pink + 0.49 * nose) * smoothstep(z, 0, 0.65))
  })
  const outlined = [skull], plain = []
  for (const s of [-1, 1]) {
    const ear = sculpt(fur, 44, p => {
      const taper = 1 - 0.31 * p.y
      p.set(p.x * taper, p.y, p.z * taper - 0.81 * Math.max(0, p.z) ** 5)
    })
    paint(ear, (x, y, z) => {
      const rim = Math.hypot(x / (1 - 0.31 * y), y)
      return tint.copy(coat).lerp(inner, smoothstep(z, 0, 0.16) * (1 - smoothstep(rim, 0.48, 0.8)))
    })
    outlined.push(ear.scale(0.255, 0.47, 0.2).rotateZ(-s * 0.37).rotateY(s * 0.5).translate(s * 0.743, 0.926, 0.09))
    plain.push(P.sphere(0.057, '#814039', { at: [s * 0.174, -0.274, front(0.174, -0.274)], rot: [-0.34, s * 0.34, -s * 0.45], scale: [1, 0.71, 0.46] }))
  }
  // A low forelock under a hat. Keep the long locks down the nape in both styles.
  const mane = hatted ? [
    lock(root, [[0, 0.51, -0.66], [0, 0.25, -0.91], [0, -0.73, -0.86], [0, -1.46, -0.395]], 0.6, 0.41),
    lock(root, [[-0.39, 0.54, 0.66], [-0.12, 0.49, 0.84], [0.13, 0.42, 0.92], [0.28, 0.29, 0.97]], 0.115, 0.16),
    lock(streak, [[-0.39, 0.55, 0.72], [-0.11, 0.52, 0.89], [0.17, 0.45, 0.97]], 0.068, 0.09),
  ] : [
    lock(root, [[0, 0.84, 0.48], [0, 0.995, 0.08], [0, 0.85, -0.47], [0, 0.37, -0.91]], 0.38, 0.18),
    lock(root, [[0, 0.93, -0.04], [0, 0.72, -0.54], [0, 0.25, -0.91], [0, -0.73, -0.86], [0, -1.46, -0.395]], 0.6, 0.41),
    lock(root, [[-0.63, 0.77, 0.39], [-0.15, 0.92, 0.49], [0.25, 0.88, 0.66], [0.32, 0.44, 0.89]], 0.245, 0.26),
    lock(streak, [[-0.6, 0.72, 0.46], [-0.21, 0.84, 0.65], [0.1, 0.728, 0.84], [0.21, 0.43, 0.97]], 0.18, 0.16),
    lock(root, [[-0.65, 0.69, 0.38], [-0.38, 0.78, 0.65], [-0.19, 0.69, 0.83], [-0.16, 0.51, 0.89]], 0.136, 0.13),
    lock(streak, [[-0.65, 0.67, 0.38], [-0.51, 0.98, 0.44], [-0.31, 1.16, 0.46], [-0.22, 1.39, 0.47]], 0.145, 0.14),
  ]
  for (const s of [-1, 1]) {
    mane.push(lock(streak, [[0, 0.69, -0.51], [s * 0.39, 0.49, -0.9], [s * 0.62, 0.18, -1.04], [s * 0.72, -0.38, -1.19]], 0.118, 0.16))
    for (let i = 0; i < 3; i++) {
      const y = 0.67 - i * 0.424
      mane.push(lock(i === 1 ? streak : root, [
        [0, y, -0.59], [s * 0.26, y - 0.3, -0.86], [s * 0.5, y - 0.62, -1.055],
        [s * (0.53 - 0.085 * i), y - 0.85 - i * 0.145, -1.404 + 0.294 * i],
      ], 0.224, 0.231))
    }
  }
  if (hatted) {
    // Ease the tops of the locks under the brim, which starts at 0.605 R.
    for (const g of mane) {
      const p = g.attributes.position
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i)
        if (y > 0.45) p.setY(i, 0.45 + 0.15 * Math.tanh((y - 0.45) / 0.15))
      }
      g.computeVertexNormals()
    }
  }
  for (const g of [...outlined, ...plain, ...mane]) g.scale(R, R, R).translate(0, headY, 0)
  const y0 = -0.55, z0 = front(0, y0)
  const smile = curve(Array.from({ length: 13 }, (_, i) => {
    const t = i / 6 - 1, x = 0.26 * t, y = y0 + 0.112 * (t * t - 0.5)
    return [x * R, (y - y0) * R, (front(x, y) - z0 + 0.005) * R]
  }))
  const ink = '#532725'
  const rest = [bake(new TubeGeometry(smile, 24, 0.016 * R, 8), ink, {}, true)]
  for (const t of [0, 1]) rest.push(P.sphere(0.02 * R, ink, { at: smile.getPoint(t).toArray() }))
  if (look.open) {
    // Trace the opening and tongue on the same curved cheeks as the smile.
    const lip = (color: string, width: number, offset: number, depth: number, lift: number) =>
      sculpt(color, 28, p => {
        const x = width * p.x
        const y = y0 + 0.112 * ((x / 0.26) ** 2 - 0.5) - offset + p.y * (p.y > 0 ? 0.01 : depth)
        p.set(x, y - y0, front(x, y) - z0 + lift * p.z)
      }).scale(R, R, R)
    rest.push(lip('#7A2745', 0.2, 0, 0.12, 0.016), lip('#FF8FA8', 0.1, 0.066, 0.036, 0.024))
  }
  return { outlined, plain, mane, eyesOn: [skull], rest, mouth: [0, headY + y0 * R, z0 * R], expressive: true }
}

// Rings from top to bottom, each given as [radius, height, forward offset].
function rounded(color: string, rings: V3[], depth = 1, segments = 36) {
  const profile = curve(rings), ring = new Vector3()
  return sculpt(color, segments, p => {
    profile.getPoint(Math.acos(p.y) / Math.PI, ring)
    const r = ring.x / (Math.hypot(p.x, p.z) || 1)
    p.set(p.x * r, ring.y, ring.z + p.z * r * depth)
  })
}

const body: SpeciesKit['body'] = ({ fur, light, dark, mane, height: H }, round) => {
  const [root, streak = root] = mane ?? [dark]
  const trunk = rounded(fur, [
    [0, 0.7, 0], [0.061, 0.644, 0], [0.064, 0.574, 0], [0.094, 0.494, 0],
    [0.13, 0.391, 0.004], [0.126, 0.3, 0], [0.084, 0.243, -0.009], [0, 0.216, -0.012],
  ], 1.12, 64)
  const coat = new Color(fur), cream = new Color(light), tint = new Color()
  const outlined = [paint(trunk, (x, y, z) => {
    const bib = 0.044 + 0.046 * bell((y - 0.355) / 0.13)
    const white = 1 - smoothstep(Math.hypot(x / bib, Math.max(0, 0.35 - y) / 0.098), 0.87, 1.12)
    return tint.copy(coat).lerp(cream, white * smoothstep(z, 0, 0.05))
  })]
  trunk.scale(H * round[0], H, H * round[2])
  const tail = [
    lock(root, [[0, 0.33, -0.091], [0, 0.282, -0.205], [-0.018, 0.205, -0.236], [-0.024, 0.122, -0.216]], 0.077, 0.07),
  ]
  for (const s of [-1, 1]) {
    tail.push(lock(streak, [[0, 0.32, -0.15], [s * 0.036, 0.282, -0.215], [s * 0.055, 0.209, -0.26], [s * 0.06, 0.145, -0.238]], 0.037, 0.046))
    tail.push(lock(root, [[0, 0.32, -0.16], [s * 0.021, 0.254, -0.244], [s * 0.032, 0.213, -0.29], [s * 0.039, 0.175, -0.294]], 0.036, 0.038))
  }
  for (const g of tail) g.scale(H, H, H)
  return { outlined, tail, tailRoot: [0, 0.315 * H, -0.11 * H] }
}

export const ponyKit: SpeciesKit = {
  frame({ height: H, chub = 1, outfit }, eye) {
    const R = 0.167 * H, headY = 0.23 * H
    return {
      H, R, headY, shoulder: outfit ? [0.102 * H * chub, 0.489 * H, 0] : [0.082 * H * chub, 0.511 * H, 0],
      eyeX: 0.49 * R * eye.spacing, eyeY: R * eye.y, eyeSize: R * 0.21, lift: 0,
      on: (x, y, lift = 0) => [x, headY + y, front(x / R, y / R) * R + lift],
      turnTo: x => [0, Math.asin(MathUtils.clamp(x / R, -1, 1)), 0],
    }
  },
  head, body,
  leg({ height: H, fur, dark, chub = 1 }, s) {
    const leg = rounded(fur, [
      [0, 0.345, -0.025], [0.056, 0.269, 0], [0.05, 0.201, 0],
      [0.035, 0.122, 0], [0.033, 0.055, 0], [0, 0.025, 0],
    ], 1.16)
    const hoof = rounded(dark, [
      [0, 0.073, 0], [0.037, 0.054, 0], [0.044, 0.023, 0.007], [0.035, 0.003, 0.008], [0, 0, 0.008],
    ], 1.19)
    const x = s * 0.068 * H * chub
    const outlined = [leg, hoof].map(g => g.scale(H, H, H).translate(x, 0, 0))
    return { outlined, pivot: [x, 0.202 * H, 0.012 * H] }
  },
  arm({ height: H, fur, dark }, s) {
    const arm = rounded(fur, [
      [0, 0.038, 0], [0.041, -0.006, 0], [0.039, -0.094, 0.006],
      [0.03, -0.154, 0.02], [0, -0.174, 0.025],
    ])
    const hoof = P.sphere(0.037, dark, { at: [0, -0.167, 0.024], scale: [1, 0.96, 1.05] }, 32)
    return { outlined: [arm, hoof].map(g => g.rotateZ(s * 0.584).scale(H, H, H)) }
  },
  clothes: {
    tailored: 'pony',
    scale: { top: [0.86, 1, 0.94], sleeve: 0.78 },
    fitted: ['tee', 'shirt', 'polo', 'blouse', 'dress'],
    skirt(color, H, round) {
      const skirt = turned(color, [
        [0.207, 0.189], [0.221, 0.185], [0.224, 0.19], [0.214, 0.218],
        [0.184, 0.286], [0.169, 0.333], [0.16, 0.354],
      ])
      return [skirt.scale(H * round[0], H, H * round[2])]
    },
  },
  glasses: { out: 0.125, bridge: 0.035, tilt: -0.42 },
  voice: (look, { mouth }) => (look.open ? (level) => void (mouth.scale.y = 1 + 0.45 * level) : undefined),
  wave: { lift: 1.63, flap: 0.21 },
  lips: 'pony',
}
