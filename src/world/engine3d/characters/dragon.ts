// The little festival dragon. Head coordinates are in radii about the skull,
// the rest in heights from the floor (or the shoulder for an arm).
import { CatmullRomCurve3, Color, MathUtils, Mesh, Vector3, type BufferGeometry, type Group } from 'three'
import type { Bag } from '../dispose'
import { P, sculpt, type V3 } from '../geo'
import { toon } from '../toon'
import type { Frame } from './animal'
import type { EyeProps, Look } from './look'
import { skin } from './otter'
import { ARM_ANGLE } from './roundBody'

const { smoothstep, clamp } = MathUtils
const bell = (x: number) => Math.exp(-x * x)
const IVORY = '#FFF5DD'

// Closed cross sections along a curve. Use the same plane for the antlers,
// the curled cheek fins and the tail so the color across a bend never twists.
function sweep(path: CatmullRomCurve3, rows: number, sides: number, radius: (t: number) => number,
  paint: (t: number, angle: number) => Color | string, depth = 1) {
  const rings = Array.from({ length: rows + 1 }, (_, i) => {
    const t = i / rows
    const at = path.getPoint(t)
    const along = path.getTangent(t)
    const across = new Vector3(along.y, -along.x, 0).normalize()
    const normal = new Vector3().crossVectors(across, along)
    const r = radius(t)
    return Array.from({ length: sides }, (_, j) => {
      const angle = j * 2 * Math.PI / sides
      return at.clone().addScaledVector(across, r * Math.cos(angle)).addScaledVector(normal, depth * r * Math.sin(angle))
    })
  })
  return skin(rings, (_, i, j) => paint(i / rows, j * 2 * Math.PI / sides))
}

const curve = (...points: V3[]) => new CatmullRomCurve3(points.map(p => new Vector3(...p)))

// A curved petal, round at its root and swept back at its tip.
function fin(color: string, w: number, ...points: V3[]) {
  const base = new Color(color)
  const tip = base.clone().lerp(new Color('#FFBB85'), 0.35)
  return sweep(curve(...points), 14, 16,
    t => w * (0.02 + Math.sin(Math.PI * t) ** 0.57 * (1.37 - 0.94 * t)),
    (t, a) => base.clone().lerp(tip, t ** 3 + 0.15 * Math.sin(a) ** 8), 0.74)
}

// Wide cheeks below the eyes, with the cream chin sweeping up around them.
const width = (y: number) => 1.14 + 0.18 * y * y + 0.19 * bell((y + 0.43) / 0.35) + 0.38 * bell((y + 1) / 0.32)
const depth = (y: number) => 0.965 + 0.26 * y * y + 0.073 * bell((y + 0.45) / 0.39)
const cheek = (x: number, y: number) => 0.17 * bell((Math.abs(x) - 0.78) / 0.37) * bell((y + 0.23) / 0.27)
function front(x: number, y: number) {
  const z = Math.sqrt(Math.max(0, 1 - y * y - (x / width(y)) ** 2))
  return depth(y) * z + cheek(x, y) * smoothstep(z, 0, 0.55)
}

export function dragonFrame({ height: H, chub = 1 }: Look, eye: EyeProps): Frame {
  const R = 0.23 * H
  const headY = 0.25 * H
  return {
    H, R, headY, shoulder: [0.139 * H * chub, 0.45 * H, 0],
    eyeX: 0.595 * R * eye.spacing, eyeY: (eye.y + 0.198) * R, eyeSize: 0.279 * R, lift: 0,
    on: (x, y, lift = 0) => [x, headY + y, front(x / R, y / R) * R + lift],
    turnTo: x => [0, Math.asin(clamp(x / (1.2 * R), -1, 1)), 0],
  }
}

function skull({ fur, light, blush }: Look) {
  const base = new Color(fur)
  const cream = new Color(light)
  const pink = new Color('#FF829B')
  const rows = Array.from({ length: 57 }, (_, i) => {
    const v = Math.sin((i - 28) * Math.PI / 58)
    return Array.from({ length: 100 }, (_, j) => {
      const a = j * Math.PI / 50
      // Follow the edge of the mask with a whole row, even over the cheeks.
      const edge = 0.02 - 0.145 * bell(Math.sin(a) / 0.35) - 0.73 * smoothstep(-Math.cos(a), -0.5, 0.55)
      const y = v + edge * (1 - Math.abs(v))
      const r = Math.sqrt(1 - y * y)
      const x = Math.sin(a) * r * width(y)
      const z = Math.cos(a) * r
      return new Vector3(x, y, z * depth(y) + cheek(x, y) * smoothstep(z, 0, 0.55))
    })
  })
  return skin(rows, ({ x, y, z }, i) => {
    const rose = bell((Math.abs(x) - 0.84) / 0.245) * bell((y + 0.17) / 0.176)
    return base.clone().lerp(cream, smoothstep(29 - i, 0, 2)).lerp(pink, blush === false || z < 0 ? 0 : rose)
  })
}

function antler(look: Look, s: number) {
  const gold = new Color(look.cap ?? '#FFCA78')
  const shade = gold.clone().multiplyScalar(0.66)
  const tip = gold.clone().lerp(new Color(IVORY), 0.38)
  function branch(w: number, fluted: boolean, ...points: V3[]) {
    const path = curve(...points.map(([x, y, z]): V3 => [s * x, y, z]))
    const capLength = fluted ? 0.124 : 0.265
    const ridge = (t: number) => fluted && t < 0.51 ? Math.max(0, Math.cos(12 * Math.PI * t)) ** 3 : 0
    return sweep(path, fluted ? 48 : 26, 20,
      t => w * (1 - 0.33 * t - 0.058 * ridge(t)) * Math.sqrt(1 - Math.max(0, 1 - (1 - t) / capLength) ** 2),
      t => gold.clone().lerp(shade, ridge(t) * 0.68).lerp(tip, t * t))
  }
  return [
    branch(0.147, true, [0.44, 0.68, 0.08], [0.58, 0.98, 0.04], [0.8, 1.21, -0.01], [0.86, 1.36, -0.055], [0.76, 1.59, -0.095]),
    branch(0.13, false, [0.59, 1.04, 0], [0.9, 1.11, 0.035], [1.115, 1.04, 0.05]),
    branch(0.123, false, [0.59, 0.958, 0.045], [0.63, 1.21, 0.08], [0.575, 1.365, 0.1]),
  ]
}

// A pink cup with a round mint rim tapering to a point.
function ear(look: Look, s: number) {
  const rings = Array.from({ length: 25 }, (_, i) => {
    const angle = (i + 1) * Math.PI / 26
    const z = Math.cos(angle)
    return Array.from({ length: 32 }, (_, j) => {
      const x = Math.sin(angle) * Math.cos(j * Math.PI / 16)
      const y = Math.sin(angle) * Math.sin(j * Math.PI / 16)
      return new Vector3(s * (0.98 + 0.19 * x * (1 - 0.54 * y) + 0.185 * y),
        0.58 + 0.31 * y - 0.07 * x, 0.02 + 0.16 * z - 0.124 * Math.max(z, 0) ** 4 + 0.057 * x)
    })
  })
  return skin(rings, (_, i) => i < 7 ? look.ear ?? look.light : look.fur)
}

function snout({ fur }: Look, detail: BufferGeometry[]) {
  // Two little ridges over inset nostrils. The whole nose is one surface.
  const nose = sculpt(fur, 56, p => {
    const x = 0.444 * p.x * (1 - 0.22 * p.y)
    const ridge = bell((Math.abs(x) - 0.226) / 0.088)
    const y = -0.024 + 0.184 * p.y + 0.075 * ridge * Math.max(0, p.y)
    p.set(x, y, 1.057 + p.z * (0.241 + 0.032 * ridge))
  })
  for (const s of [-1, 1]) {
    detail.push(P.sphere(1, '#51342F', { at: [s * 0.221, 0.066, 1.274], rot: [-0.39, s * 0.39, -s * 0.42], scale: [0.038, 0.052, 0.014] }, 20))
    detail.push(sculpt(IVORY, 20, p => {
      const w = 0.055 * (1 + 0.33 * p.y)
      p.set(s * 0.199 + p.x * w, -0.189 + p.y * 0.094, 1.06 + p.z * w + 0.018 * p.y)
    }))
  }
  return nose
}

export function dragonHead(look: Look, { R, headY, on }: Frame) {
  const { fur, dark } = look
  const detail: BufferGeometry[] = []
  const head = [skull(look), snout(look, detail)]
  for (const s of [-1, 1]) {
    head.push(...antler(look, s), ear(look, s))
    // The cheek frill fans out behind the ears down to the chin.
    for (const [x, y, mx, my, tx, ty, w] of [
      [0.92, 0.15, 1.23, 0.34, 1.33, 0.61, 0.152],
      [1.04, -0.09, 1.36, 0.18, 1.64, 0.1, 0.178],
      [1.04, -0.26, 1.44, -0.23, 1.66, -0.435, 0.192],
      [0.94, -0.42, 1.25, -0.55, 1.5, -0.58, 0.135],
    ]) head.push(fin(dark, w, [s * x, y, -0.235], [s * mx, my, -0.198], [s * tx, ty, -0.365]))
    head.push(fin(dark, 0.12, [0.08 * s, 0.78, 0.27], [0.175 * s, 1.06, 0.405], [0.31 * s, 1.268, 0.25]))
    if (look.blush !== false) for (const [x, y] of [[0.77, -0.164], [0.87, -0.135], [0.924, -0.196]]) {
      detail.push(P.sphere(0.014, '#EA7986', { at: [s * x, y, front(x, y)], scale: [1, 0.83, 0.85] }, 10))
    }
  }
  head.push(fin(dark, 0.195, [-0.034, 0.76, 0.43], [-0.014, 1.12, 0.44], [0.152, 1.41, 0.28]))
  // A row of smaller crests down the back of the skull.
  for (const [y, z, w] of [[0.99, -0.065, 0.195], [0.9, -0.46, 0.165], [0.69, -0.795, 0.152], [0.39, -0.929, 0.127], [0.084, -0.972, 0.103], [-0.163, -0.988, 0.076]]) {
    const spine = fin(dark, w, [0, -w, 0], [0, 0.36 * w, 0], [0.43 * w, 1.41 * w, 0])
    head.push(spine.rotateY(Math.PI / 2).rotateX(Math.atan2(z, y)).translate(0, y, z))
  }
  // Small overlapping shields on the brow, flush with the forehead.
  const jade = new Color(fur).lerp(new Color(look.light), 0.22)
  for (const [y, n, r] of [[0.345, 1, 0.053], [0.438, 2, 0.073], [0.569, 3, 0.087], [0.7, 2, 0.094], [0.794, 3, 0.082]]) {
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * 1.88 * r
      detail.push(sculpt(jade, 14, p => {
        const u = x + r * p.x * (1 + p.y * 0.26)
        const v = y + 0.96 * r * p.y
        p.set(u, v, front(u, v) + 0.31 * r * p.z - 0.005)
      }))
    }
  }
  for (const g of [...head, ...detail]) g.scale(R, R, R).translate(0, headY, 0)
  return { head, detail, mouth: on(0, -0.32 * R) }
}

// Keep the upper lip under the fangs while the lower lip and tongue travel
// along the curved chin. Blend the two shapes with the recorded voice.
export function dragonSmile(group: Group, R: number, bag: Bag) {
  function smile(drop: number) {
    // Short strips follow the curvature even halfway between the two mouth shapes.
    const strips = 9
    const rings = Array.from({ length: 35 }, (_, i) => {
      const t = Math.sin((i - 17) * Math.PI / 36)
      const x = 0.355 * t
      const h = Math.sqrt(1 - t * t)
      const top = -0.177 + 0.062 * t * t
      const low = top - drop * h
      const tongue = low + Math.max(0, 0.125 - 0.491 * t * t)
      const row = Array.from({ length: strips + 1 }, (_, k) => MathUtils.lerp(top, tongue, k / strips))
      row.push(tongue, (tongue + low) / 2, low)
      const point = (y: number, z: number) => new Vector3(x, y + 0.32, front(x, y) - front(0, -0.32) + z)
      return [...row.map(y => point(y, 0.015)), ...row.reverse().map(y => point(y, -0.025))]
    })
    return skin(rings, (_, i, j) => j > strips && j <= strips + 3 && Math.abs(i - 17) <= 7 ? '#FF8299' : '#54152D').scale(R, R, R)
  }
  const g = smile(0.372)
  const talking = smile(0.523)
  g.morphAttributes.position = [talking.attributes.position]
  g.morphAttributes.normal = [talking.attributes.normal]
  talking.dispose()
  const mesh = new Mesh(bag.add(g), toon('#ffffff', true))
  group.add(mesh)
  return (level: number) => { mesh.morphTargetInfluences![0] = level }
}

export function dragonBody({ height: H, fur, light, dark }: Look, round: V3) {
  // A cream bib that continues right under the chin. Round the hips and
  // taper the shoulders into the neck.
  const rings = Array.from({ length: 41 }, (_, i) => {
    const y = Math.sin((i - 20) * Math.PI / 42)
    const r = 0.175 * (1 - 0.185 * y + 0.28 * y * y) * Math.sqrt(1 - y * y)
    const edge = 0.86 + 0.16 * y
    return Array.from({ length: 64 }, (_, j) => {
      // Put a column on each side of the cream bib with the same spacing all the way down.
      const k = j - 32
      const u = Math.abs(k)
      const a = Math.sign(k) * (u < 12 ? edge * u / 12 : edge + (Math.PI - edge) * (u - 12) / 20)
      return new Vector3(r * Math.sin(a), 0.342 + 0.244 * y, r * 1.035 * Math.cos(a))
    })
  })
  const mint = new Color(fur)
  const cream = new Color(light)
  const body = skin(rings, (_, _i, j) => mint.clone().lerp(cream, smoothstep(13 - Math.abs(j - 32), 0, 2))).scale(...round).scale(H, H, H)

  const spines = [0.47, 0.406, 0.338, 0.272].map((y, i) => {
    const w = 0.027 + i * 0.002
    const z = [-0.134, -0.16, -0.176, -0.18][i]
    return fin(dark, w, [0, -w, 0], [0, w * 0.62, 0], [w, w * 1.6, 0])
      .rotateY(Math.PI / 2).rotateX(-Math.PI / 2).translate(0, y, z).scale(...round).scale(H, H, H)
  })

  const path = curve([0, 0.225, -0.086], [-0.061, 0.169, -0.216], [-0.245, 0.134, -0.311], [-0.38, 0.181, -0.33], [-0.422, 0.307, -0.279])
  const radius = (t: number) => 0.096 - 0.071 * t
  const tail = [sweep(path, 40, 24, radius, (_, a) => Math.cos(a) < -0.52 ? light : fur)]
  for (const t of [0.16, 0.315, 0.47, 0.625, 0.78, 0.92]) {
    const p = path.getPoint(t)
    const dir = path.getTangent(t)
    const up = new Vector3(dir.y, -dir.x, 0).normalize()
    const w = 0.042 - t * 0.021
    const at = (k: number, along: number): V3 => p.clone().addScaledVector(up, radius(t) + k * w).addScaledVector(dir, w * along).toArray()
    tail.push(fin(dark, w, at(-0.98, -0.25), at(0.26, 0), at(1.3, 1.18)))
  }
  for (const k of [-1, 0, 1]) {
    tail.push(fin(dark, k === 0 ? 0.034 : 0.025, [-0.42, 0.275, -0.291], [-0.442 + k * 0.034, 0.34 - 0.01 * Math.abs(k), -0.268], [-0.407 + k * 0.079, 0.398 - 0.055 * Math.abs(k), -0.235]))
  }
  for (const g of tail) g.scale(H, H, H)
  const tailRoot: V3 = [0, 0.225 * H, -0.086 * H]
  return { body, spines, tail, tailRoot }
}

export function dragonArm({ height: H, fur }: Look, s: number) {
  const arm = sculpt(fur, 32, p => {
    const t = (1 - p.y) / 2
    const w = 0.073 + 0.022 * bell((t - 0.85) / 0.21)
    p.set(p.x * w, 0.062 - 0.265 * t, p.z * w + 0.069 * t * t)
  })
  const parts = [arm, P.sphere(0.028, fur, { at: [-s * 0.05, -0.133, 0.088], scale: [0.88, 1.2, 1] }, 18)]
  for (const i of [-1, 0, 1]) {
    const x = i * 0.033
    const y = -0.186 + Math.abs(i) * 0.01
    parts.push(P.sphere(0.024, fur, { at: [x, y, 0.084], scale: [1.02, 1.27, 1.23] }, 18))
    parts.push(P.sphere(0.008, IVORY, { at: [x, y - 0.02, 0.101], scale: [1, 1.45, 0.94] }, 12))
  }
  return parts.map(g => g.rotateZ(s * ARM_ANGLE).scale(H, H, H))
}

export function dragonLeg({ height: H, chub = 1, fur }: Look, s: number) {
  const x = s * (0.09 + 0.05 * (chub - 1))
  const parts = [
    sculpt(fur, 36, p => p.set(0.095 * p.x, 0.147 + 0.13 * p.y, 0.098 * p.z + 0.018 * p.y)),
    sculpt(fur, 32, p => p.set(0.091 * p.x, Math.max(0, 0.044 + 0.059 * p.y), 0.033 + 0.103 * p.z)),
  ]
  for (const i of [-1, 0, 1]) {
    const z = 0.111 - Math.abs(i) * 0.013
    parts.push(sculpt(fur, 20, p => p.set(0.051 * i + 0.039 * p.x, Math.max(0, 0.034 + 0.041 * p.y), z + 0.047 * p.z)))
    parts.push(P.sphere(0.011, IVORY, { at: [0.054 * i, 0.016, z + 0.042], scale: [1, 1.39, 1.12] }, 14))
  }
  for (const g of parts) g.rotateY(0.16 * s).translate(x, 0, 0).scale(H, H, H)
  const pivot: V3 = [x * H, 0.205 * H, 0]
  return { parts, pivot }
}
