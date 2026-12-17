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
import type { SpeciesKit } from './kit'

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

// Raise scalloped rows directly in the skin. Each new row is half a scale
// across, so one rounded edge sits between the two below it.
function scales(count: number, bands: number, surface: (a: number, v: number, seam: number, row: number) => [Vector3, Color]) {
  const colors: Color[][] = []
  const arc = (u: number) => 0.62 * (Math.sqrt(1 - u * u) - 0.5)
  const rings = Array.from({ length: bands * 4 - 1 }, (_, i) => {
    const row = (i + 1) / 4
    const k = Math.floor(row)
    const t = row - k
    colors[i] = []
    return Array.from({ length: count * 6 }, (_, j) => {
      const x = ((j + 3 * k) % 6) / 3
      const offset = MathUtils.lerp(arc(x - 1), arc(1 - Math.abs(x - 1)), t)
      const v = Math.PI * ((row + offset * Math.min(1, row, bands - row)) / bands - 0.5)
      const [point, color] = surface(j * Math.PI / (3 * count), v, t === 0 ? 1 : 0, row)
      colors[i][j] = color
      return point
    })
  })
  return skin(rings, (_, i, j) => colors[i][j])
}

// One continuous surface from the bridge of the nose down to the smile.
const width = (y: number) => 1.055 + 0.11 * y * y + 0.18 * bell((y + 0.51) / 0.3) + 0.28 * bell((y + 1) / 0.32)
const depth = (y: number) => 0.97 + 0.22 * y * y
function muzzle(x: number, y: number) {
  const cheek = 0.14 * bell((Math.abs(x) - 0.71) / 0.34) * bell((y + 0.4) / 0.27)
  const nose = 0.22 * bell(x / 0.345) * bell((y + 0.394) / 0.18)
  const lip = 0.15 * bell(x / 0.53) * bell((y + 0.65) / 0.26)
  return cheek + nose + lip
}
function front(x: number, y: number) {
  const z = Math.sqrt(Math.max(0, 1 - y * y - (x / width(y)) ** 2))
  return depth(y) * z + muzzle(x, y) * smoothstep(z, 0, 0.55)
}

export function dragonFrame({ height: H, chub = 1 }: Look, eye: EyeProps): Frame {
  const R = 0.222 * H
  const headY = 0.238 * H
  return {
    H, R, headY, shoulder: [0.139 * H * chub, 0.45 * H, 0],
    eyeX: 0.555 * R * eye.spacing, eyeY: (eye.y - 0.089) * R, eyeSize: 0.29 * R, lift: 0,
    on: (x, y, lift = 0) => [x, headY + y, front(x / R, y / R) * R + lift],
    turnTo: x => [0, Math.asin(clamp(x / (1.2 * R), -1, 1)), 0],
  }
}

function skull({ fur, light, blush }: Look) {
  const base = new Color(fur)
  const cream = new Color(light)
  const pink = new Color('#FF8C96')
  return scales(34, 23, (a, v, seam) => {
    const y = Math.sin(v)
    const x = Math.sin(a) * Math.cos(v) * width(y)
    const z = Math.cos(a) * Math.cos(v)
    const face = smoothstep(z, 0.015, 0.53)
    const cheek = bell((Math.abs(x) - 0.76) / 0.27) * bell((y + 0.45) / 0.19)
    const mask = face * (1 - smoothstep(y, -0.59, -0.13))
    const relief = smoothstep(y + 0.34 * bell(x / 0.29), 0.25, 0.55)
    const groove = seam * MathUtils.lerp(1, relief, smoothstep(z, -0.1, 0.36)) * Math.cos(v)
    const p = new Vector3(x, y, z * depth(y) + muzzle(x, y) * smoothstep(z, 0, 0.55))
    const color = base.clone().lerp(cream, mask).lerp(pink, blush === false ? 0 : cheek * face * 0.84)
    return [p.multiplyScalar(1 - 0.011 * groove), color.multiplyScalar(1 - 0.17 * groove)]
  })
}

function antler(look: Look, s: number) {
  const gold = new Color(look.cap ?? '#E5AD76')
  const tip = gold.clone().lerp(new Color(IVORY), 0.52)
  function branch(w: number, bands: number, ...points: V3[]) {
    const path = curve(...points.map(([x, y, z]): V3 => [s * x, y, z]))
    const ridge = (t: number) => Math.max(0, Math.cos(2 * bands * Math.PI * t)) ** 2 * (1 - smoothstep(t, 0.7, 0.95))
    return sweep(path, 5 * bands, 16,
      t => w * (1 - 0.52 * t - 0.045 * ridge(t)) * Math.sqrt(1 - Math.max(0, 1 - (1 - t) * bands) ** 2),
      t => gold.clone().lerp(tip, t).multiplyScalar(0.82 + 0.18 * t - 0.16 * ridge(t)))
  }
  return [
    branch(0.18, 13, [0.54, 0.62, 0.34], [0.65, 0.95, 0.32], [0.883, 1.12, 0.225], [1.012, 1.34, 0.13], [0.934, 1.61, 0.055]),
    branch(0.125, 6, [0.75, 1.015, 0.244], [0.663, 1.184, 0.189], [0.724, 1.372, 0.153]),
  ]
}

// A cupped, two-lobed fan. Both webs meet on the raised coral rib.
function ear(look: Look, s: number) {
  const coral = new Color(look.ear ?? look.dark)
  const rim = new Color(look.fur)
  function web(t: number, v: number): V3 {
    const u = v * 2 - 1
    const notch = Math.sin(Math.PI * v * 2)
    const x = 0.88 + t * (0.64 + 0.148 * u - 0.125 * Math.abs(notch) ** 0.63)
    const y = 0.03 + 0.098 * t + (0.22 + 0.26 * t) * u + 0.129 * Math.sin(t * Math.PI) * v
    return [s * x, y, -0.12 - 0.13 * t - 0.09 * notch ** 2 * t]
  }
  const rings = Array.from({ length: 21 }, (_, i) => {
    const t = i / 20
    return Array.from({ length: 48 }, (_, j) => {
      const angle = j * Math.PI / 24
      const p = new Vector3(...web(t, 0.5 + Math.sin(angle) / 2))
      p.z += 0.07 * Math.cos(angle) * Math.sqrt(1 - t * t)
      return p
    })
  })
  const fan = skin(rings, (_, i, j) => coral.clone().multiplyScalar(0.6 + 0.45 * i / 20).lerp(rim, smoothstep(-Math.cos(j * Math.PI / 24), 0.25, 0.6)))
  function rib(v: number, width: number, color: Color) {
    return sweep(curve(...[0, 0.3, 0.6, 0.84, 1].map(t => web(t, v))), 20, 12,
      t => width * (1.02 - t ** 1.6), () => color)
  }
  return [fan, rib(1, 0.122, rim), rib(0.5, 0.069, coral), rib(0, 0.048, coral)]
}

export function dragonHead(look: Look, { R, headY, on }: Frame) {
  const { fur, dark } = look
  const detail: BufferGeometry[] = []
  const head = [skull(look)]
  for (const s of [-1, 1]) {
    head.push(...antler(look, s), ...ear(look, s))
    for (const [x, y, tx, ty, w] of [
      [0.91, 0.04, 1.24, 0.21, 0.084],
      [0.94, -0.16, 1.36, 0.005, 0.112],
      [0.94, -0.31, 1.395, -0.4, 0.116],
      [0.88, -0.45, 1.23, -0.62, 0.094],
    ]) head.push(fin(fur, w, [s * x, y, 0.03], [s * (x + tx) / 2, y, 0.02], [s * tx, ty, -0.07]))
    head.push(fin(dark, 0.105, [0.78 * s, 0.48, 0], [0.95 * s, 0.605, -0.06], [1.04 * s, 0.82, -0.15]))
    // Little almond-shaped nostrils and long, curling gold whiskers.
    const nostril = sculpt('#633427', 16, p => {
      const x = s * 0.155 + 0.048 * p.x
      const y = -0.425 + 0.023 * p.y + s * 0.022 * p.x - 0.008 * p.x ** 2
      p.set(x, y, front(x, y) + 0.012 * p.z + 0.008)
    })
    const whisker = curve([s * 0.24, -0.46, front(0.24, -0.46) - 0.025], [s * 0.61, -0.533, 1.04],
      [s * 1.09, -0.409, 0.85], [s * 1.406, -0.50, 0.691], [s * 1.49, -0.42, 0.629], [s * 1.389, -0.223, 0.575], [s * 1.475, -0.143, 0.536])
    detail.push(nostril, sweep(whisker, 42, 10, t => 0.024 * (1 - t ** 3), () => '#FFC27D'))
  }
  // Swept peach fins follow the centre line of the skull.
  for (const [y, z, w] of [[0.85, 0.51, 0.155], [0.984, 0.16, 0.165], [0.965, -0.209, 0.15], [0.84, -0.53, 0.132], [0.65, -0.795, 0.12], [0.39, -0.929, 0.11], [0.084, -0.972, 0.098], [-0.163, -0.988, 0.076]]) {
    const spine = fin(dark, w, [0, -w, 0], [0, 0.7 * w, 0], [0.88 * w, 2.43 * w, 0])
    head.push(spine.rotateY(Math.PI / 2).rotateX(Math.atan2(z, y)).translate(0, y, z))
  }
  for (const g of [...head, ...detail]) g.scale(R, R, R).translate(0, headY, 0)
  return { head, detail, mouth: on(0, -0.65 * R) }
}

// Blend from a fine double curve into a speaking smile, following the chin.
export function dragonSmile(group: Group, R: number, bag: Bag) {
  function smile(drop: number) {
    // Short strips follow the curvature even halfway between the two mouth shapes.
    const strips = 9
    const rings = Array.from({ length: 35 }, (_, i) => {
      const t = Math.sin((i - 17) * Math.PI / 36)
      const x = 0.302 * t
      const h = Math.sqrt(1 - t * t)
      const top = -0.644 + 0.098 * t ** 4 + 0.023 * bell(t / 0.154)
      const low = top - drop * h
      const tongue = low + (drop - closed) * Math.max(0, 0.34 - 1.48 * t * t)
      const row = Array.from({ length: strips + 1 }, (_, k) => MathUtils.lerp(top, tongue, k / strips))
      row.push(tongue, (tongue + low) / 2, low)
      const point = (y: number, z: number) => new Vector3(x, y + 0.65, front(x, y) - front(0, -0.65) + z)
      return [...row.map(y => point(y, 0.015)), ...row.reverse().map(y => point(y, -0.025))]
    })
    return skin(rings, (_, i, j) => j > strips && j <= strips + 3 && Math.abs(i - 17) <= 7 ? '#FF8299' : '#54152D').scale(R, R, R)
  }
  const closed = 0.027
  const g = smile(closed)
  const talking = smile(0.213)
  g.morphAttributes.position = [talking.attributes.position]
  g.morphAttributes.normal = [talking.attributes.normal]
  talking.dispose()
  const mesh = new Mesh(bag.add(g), toon('#ffffff', true))
  group.add(mesh)
  return (level: number) => { mesh.morphTargetInfluences![0] = level }
}

export function dragonBody({ height: H, fur, light, dark }: Look, round: V3) {
  const mint = new Color(fur)
  const cream = new Color(light)
  // Straighten every second row of scales into a broad belly plate.
  const body = scales(24, 20, (a, v, seam, row) => {
    const bib = smoothstep(Math.cos(a), 0.64, 0.755)
    const y = Math.sin(MathUtils.lerp(v, Math.PI * (row / 20 - 0.5), bib))
    const groove = MathUtils.lerp(seam, row % 2 === 0 ? 1 : 0, bib)
    const r = 0.159 * (1 - 0.245 * y + 0.23 * y * y) * Math.sqrt(1 - y * y) * (1 - groove * 0.012)
    const p = new Vector3(r * Math.sin(a), 0.342 + 0.244 * y - 0.047 * r / 0.159 * Math.cos(a), r * 1.08 * Math.cos(a))
    const color = mint.clone().lerp(cream, bib).multiplyScalar((1 - 0.18 * groove) * (1 - 0.23 * y ** 2))
    return [p, color]
  })
  body.scale(...round).scale(H, H, H)

  const spines = [0.48, 0.412, 0.346, 0.28].map((y, i) => {
    const w = 0.027 + i * 0.002
    const z = [-0.14, -0.152, -0.167, -0.176][i]
    return fin(dark, w, [0, -w, 0], [0, w * 0.62, 0], [w, w * 1.6, 0])
      .rotateY(Math.PI / 2).rotateX(-Math.PI / 2).translate(0, y, z).scale(...round).scale(H, H, H)
  })

  const path = curve([0, 0.225, -0.086], [0.072, 0.161, -0.22], [0.219, 0.128, -0.337], [0.339, 0.187, -0.397], [0.381, 0.286, -0.388], [0.359, 0.38, -0.339])
  const radius = (t: number) => 0.012 + 0.084 * (1 - t) ** 1.32
  const tail = [scales(10, 17, (a, v, seam) => {
    const t = v / Math.PI + 0.5
    const dir = path.getTangent(t)
    const down = new Vector3(dir.y, -dir.x, 0).normalize()
    const across = new Vector3().crossVectors(down, dir)
    const underside = smoothstep(Math.cos(a), 0.48, 0.64)
    const groove = seam * (1 - underside) * (1 - smoothstep(t, 0.4, 0.87))
    const r = radius(t) * (1 - 0.026 * groove)
    const p = path.getPoint(t).addScaledVector(down, r * Math.cos(a)).addScaledVector(across, r * Math.sin(a))
    return [p, mint.clone().lerp(cream, underside).multiplyScalar(1 - 0.21 * groove)]
  })]
  for (const t of [0.19, 0.325, 0.45, 0.55, 0.65, 0.75, 0.85]) {
    const p = path.getPoint(t)
    const dir = path.getTangent(t)
    const up = new Vector3(-dir.y, dir.x, 0).normalize()
    const w = 0.038 - t * 0.032
    const at = (k: number, along: number): V3 => p.clone().addScaledVector(up, radius(t) + k * w).addScaledVector(dir, w * along).toArray()
    tail.push(fin(dark, w, at(-0.98, -0.25), at(0.26, 0), at(1.3, 1.18)))
  }
  for (const k of [-1, 0, 1]) {
    tail.push(fin(dark, k === 0 ? 0.027 : 0.019, [0.365, 0.356, -0.35], [0.343 + k * 0.03, 0.398 - 0.01 * Math.abs(k), -0.331], [0.361 + k * 0.051, 0.455 - 0.045 * Math.abs(k), -0.3]))
  }
  for (const g of tail) g.scale(H, H, H)
  const tailRoot: V3 = [0, 0.225 * H, -0.086 * H]
  return { body, spines, tail, tailRoot }
}

export function dragonArm({ height: H, fur }: Look, s: number) {
  const arm = scales(10, 12, (a, v, seam) => {
    const t = (1 - Math.sin(v)) / 2
    const r = (0.072 + 0.022 * bell((t - 0.85) / 0.21)) * Math.cos(v)
    const groove = seam * (1 - smoothstep(t, 0.5, 0.83))
    const w = r * (1 - 0.016 * groove)
    const p = new Vector3(Math.sin(a) * w, 0.062 - 0.265 * t, Math.cos(a) * w + 0.069 * t * t)
    return [p, new Color(fur).multiplyScalar(1 - 0.18 * groove)]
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
  const x = s * (0.115 + 0.05 * (chub - 1))
  const parts = [
    scales(14, 12, (a, v, seam) => {
      const r = 0.098 * Math.cos(v) * (1 - 0.016 * seam)
      const p = new Vector3(r * Math.sin(a), 0.14 + 0.131 * Math.sin(v), r * Math.cos(a) + 0.018 * Math.sin(v))
      return [p, new Color(fur).multiplyScalar(0.94 - 0.18 * seam)]
    }),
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

export const dragonKit: SpeciesKit = {
  frame: dragonFrame,
  body(look, round) {
    const b = dragonBody(look, round)
    return { outlined: [b.body, ...b.spines], tail: b.tail, tailRoot: b.tailRoot }
  },
  arm: (look, s) => ({ outlined: dragonArm(look, s) }),
  leg(look, s) {
    const { parts, pivot } = dragonLeg(look, s)
    return { outlined: parts, pivot }
  },
  head(look, f) {
    const face = dragonHead(look, f)
    // Project the eyes onto her face, clear of the whiskers and cheek fins.
    return { outlined: face.head, plain: face.detail, mouth: face.mouth, eyesOn: [face.head[0]] }
  },
  voice: (_look, { mouth, R, bag }) => dragonSmile(mouth, R, bag),
}
