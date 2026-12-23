// The cars left in the lot at the foot of Khaothong Hill: SUVs, little hatchbacks and pickups, the three shapes that fill
// a Thai parking lot. Each is a side outline (its wheel arches cut out of it) pushed across the car with rounded edges,
// a cabin that leans in toward its roof, and the parts that make it read as a car: windows with their pillars, lamps,
// grille, door lines, handles, mirrors, plates and spoked wheels.
import { ExtrudeGeometry, Shape, type BufferGeometry } from 'three'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { bake, merge, P } from '../../../../../engine3d/geo'

const GLASS = '#3F4A5C'
const SHINE = '#7F90A6'
const DARK = '#37323E'
const CLAD = '#4A4656'
const CHROME = '#DDE1EA'
const LAMP = '#FFF6D8'
const RED = '#E8483F'
const AMBER = '#FFB347'

type Pt = [number, number]
export type CarKind = 'suv' | 'hatch' | 'pickup'

interface Spec {
  /** Its nose and tail, how far each axle is from the middle, and the top of its doors. */
  front: number
  back: number
  axle: number
  belt: number
  /** The cabin's outline: along the car, and up. The windshield runs from the second point to the third, the back window
   *  from the last to the first. */
  cabin: Pt[]
  /** Its side windows. */
  windows: Pt[][]
  /** Where the doors shut (along the car). */
  seams: number[]
}

const SPECS: Record<CarKind, Spec> = {
  suv: {
    front: 2.08, back: -2.08, axle: 1.3, belt: 1.05,
    cabin: [[-2.0, 1.0], [1.05, 1.0], [0.44, 1.58], [0.3, 1.65], [-1.68, 1.67], [-1.84, 1.6]],
    windows: [[[0, 1.11], [0.76, 1.11], [0.38, 1.5], [0, 1.53]], [[-0.92, 1.11], [-0.09, 1.11], [-0.09, 1.53], [-0.92, 1.54]], [[-1.74, 1.2], [-1.01, 1.11], [-1.01, 1.54], [-1.63, 1.53]]],
    seams: [0.86, -0.045, -0.965],
  },
  hatch: {
    front: 1.86, back: -1.78, axle: 1.14, belt: 0.98,
    cabin: [[-1.72, 0.94], [1.0, 0.94], [0.34, 1.46], [0.18, 1.52], [-1.06, 1.52], [-1.24, 1.46]],
    windows: [[[-0.1, 1.05], [0.68, 1.05], [0.28, 1.38], [-0.1, 1.41]], [[-1.02, 1.08], [-0.19, 1.05], [-0.19, 1.41], [-0.94, 1.4]]],
    seams: [0.78, -0.145, -1.02],
  },
  pickup: {
    front: 2.1, back: -2.1, axle: 1.34, belt: 1.05,
    cabin: [[-0.78, 1.0], [1.05, 1.0], [0.46, 1.58], [0.32, 1.64], [-0.56, 1.64], [-0.7, 1.58]],
    windows: [[[0.08, 1.11], [0.76, 1.11], [0.4, 1.49], [0.08, 1.52]], [[-0.62, 1.11], [-0.01, 1.11], [-0.01, 1.52], [-0.56, 1.52]]],
    seams: [0.86, 0.035, -0.72],
  },
}

/** Half the car's width at the doors, and half its cabin's. */
const W = 0.84
const CAB = 0.77
const WHEEL = 0.34
const FLOOR = 0.34

/** An outline (along the car, up) pushed `w` across it, its edges rounded by `r`. */
function across(pts: Pt[], w: number, r: number, color: string): BufferGeometry {
  const shape = new Shape()
  pts.forEach(([z, y], i) => (i ? shape.lineTo(z, y) : shape.moveTo(z, y)))
  const depth = w - 2 * r
  const g = new ExtrudeGeometry(shape, { depth, curveSegments: 1, bevelEnabled: r > 0, bevelThickness: r, bevelSize: r, bevelOffset: -r, bevelSegments: 3 })
  g.translate(0, 0, -depth / 2).rotateY(-Math.PI / 2)
  return bake(r ? toCreasedNormals(g, 0.7) : g, color)
}

/** A wheel arch's edge, from behind the wheel over its top to in front of it. */
const arch = (z: number): Pt[] => Array.from({ length: 9 }, (_, i) => {
  const a = Math.PI * (1 - i / 8)
  return [z + 0.4 * Math.cos(a), FLOOR + 0.02 + 0.4 * Math.sin(a)]
})

/** A flat pane on the slope from `a` (its foot) to `b`, just proud of it. `out`: 1 faces forward, -1 back. */
function pane(a: Pt, b: Pt, w: number, share: number, out: 1 | -1): BufferGeometry[] {
  const [dz, dy] = [b[0] - a[0], b[1] - a[1]]
  const len = Math.hypot(dz, dy)
  const at = (u: number, off: number): [number, number, number] => [0, a[1] + dy * u + (-dz / len) * out * off, a[0] + dz * u + (dy / len) * out * off]
  const rot: [number, number, number] = [Math.atan2(dz, dy), 0, 0]
  const [, y, z] = at(0.54, 0.018)
  return [
    P.rbox(w, len * share, 0.03, 0.014, GLASS, { at: at(0.54, 0.004), rot }),
    // A streak of sky in it.
    P.box(0.1, len * share * 0.8, 0.012, SHINE, { at: [w * 0.24, y, z], rot: [rot[0], 0, 0.24] }),
  ]
}

function wheel(x: number, z: number): BufferGeometry[] {
  const s = Math.sign(x)
  const turn: [number, number, number] = [0, 0, Math.PI / 2]
  return [
    P.torus(WHEEL - 0.1, 0.1, DARK, { at: [x, WHEEL, z], rot: [0, Math.PI / 2, 0] }),
    P.cyl(0.2, 0.2, 0.1, '#8A8E9C', { at: [x, WHEEL, z], rot: turn }, 14),
    P.cyl(0.055, 0.055, 0.17, CHROME, { at: [x, WHEEL, z], rot: turn }, 8),
    ...[0, 1, 2, 3, 4].map((k) => {
      const a = (k * Math.PI * 2) / 5
      return P.box(0.05, 0.17, 0.065, CHROME, { at: [x + s * 0.045, WHEEL + Math.cos(a) * 0.105, z + Math.sin(a) * 0.105], rot: [a, 0, 0] })
    }),
  ]
}

/** A white plate with its row of dark letters, facing along the car (`out`: 1 the front, -1 the back). */
const plate = (y: number, z: number, out: 1 | -1) => [
  P.rbox(0.42, 0.15, 0.03, 0.012, '#FBFAFD', { at: [0, y, z] }),
  ...[-0.13, -0.075, 0.0, 0.055, 0.11].map((x) => P.box(0.032, 0.07, 0.01, DARK, { at: [x, y, z + out * 0.017] })),
]

/** A parked car facing -z, its wheels on y = 0. */
export function parkedCar(kind: CarKind, color: string): BufferGeometry {
  const c = SPECS[kind]
  const { front: F, back: B, axle, belt } = c
  const truck = kind === 'pickup'
  // The pickup's body is only as high as its bed's floor behind the cab.
  const rear: Pt[] = truck ? [[-0.72, belt], [-0.8, 0.8], [B, 0.8]] : [[B + 0.1, belt + 0.01], [B, belt - 0.12]]
  const body: Pt[] = [
    [B, 0.48], [B + 0.08, FLOOR + 0.02], ...arch(-axle), ...arch(axle), [F - 0.1, FLOOR + 0.02], [F, 0.46],
    [F, belt - 0.26], [F - 0.08, belt - 0.14], [1.02, belt], ...rear,
  ]
  // The cabin and its windows lean in together toward the roof.
  const lean = (g: BufferGeometry) => {
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (1 - 0.2 * Math.max(0, p.getY(i) - belt)))
    return g
  }
  const top = c.cabin.length - 1
  const parts: BufferGeometry[] = [
    across(body, W * 2, 0.07, color),
    lean(across(c.cabin, CAB * 2, 0.07, color)),
    ...c.windows.map((w) => lean(across(w, CAB * 2 + 0.02, 0, GLASS))),
    // The front window's streak of sky.
    ...[c.windows[0]].map(([a, b]) => lean(across([[a[0] + 0.18, a[1] + 0.03], [a[0] + 0.28, a[1] + 0.03], [(a[0] + b[0]) / 2 + 0.02, a[1] + 0.33], [(a[0] + b[0]) / 2 - 0.08, a[1] + 0.33]], CAB * 2 + 0.03, 0, SHINE))),
    ...pane(c.cabin[1], c.cabin[2], 1.26, 0.8, 1),
    ...pane(c.cabin[0], c.cabin[top], 1.2, 0.62, -1),
    // Underneath, and the dark behind the wheels.
    P.box(W * 2 - 0.3, 0.3, F - B - 0.3, DARK, { at: [0, 0.42, (F + B) / 2] }),
    // Its face: the grille and its bars, the low intake, the bumper's plate.
    P.rbox(0.8, 0.2, 0.06, 0.03, DARK, { at: [0, belt - 0.34, F] }),
    ...[0.05, -0.03].map((dy) => P.box(0.7, 0.022, 0.02, CHROME, { at: [0, belt - 0.34 + dy, F + 0.034] })),
    P.rbox(1.1, 0.12, 0.05, 0.03, CLAD, { at: [0, 0.44, F] }),
    ...plate(0.5, F + 0.035, 1), ...plate(truck ? 0.62 : 0.68, B - 0.02, -1),
    // The back bumper.
    P.rbox(W * 2 - 0.1, 0.17, 0.14, 0.05, truck ? CHROME : CLAD, { at: [0, 0.45, B] }),
    ...[-1, 1].flatMap((s) => [
      P.rbox(0.34, 0.14, 0.12, 0.05, LAMP, { at: [s * 0.61, belt - 0.33, F - 0.03], rot: [0, s * 0.22, 0] }),
      P.rbox(0.1, 0.1, 0.12, 0.03, AMBER, { at: [s * 0.79, belt - 0.33, F - 0.09] }),
      P.cyl(0.05, 0.05, 0.03, LAMP, { at: [s * 0.62, 0.47, F + 0.012], rot: [Math.PI / 2, 0, 0] }, 10),
      P.rbox(0.15, truck ? 0.22 : 0.3, 0.12, 0.04, RED, { at: [s * 0.73, belt - 0.2, B + 0.03] }),
      P.rbox(0.13, 0.07, 0.13, 0.02, LAMP, { at: [s * 0.73, belt - 0.21, B + 0.024] }),
      // Mirrors, door lines and handles, the sill, the arches' edges.
      P.box(0.12, 0.04, 0.05, DARK, { at: [s * (CAB + 0.05), belt + 0.07, c.seams[0] - 0.12] }),
      P.rbox(0.12, 0.13, 0.17, 0.045, color, { at: [s * (W + 0.05), belt + 0.13, c.seams[0] - 0.12] }),
      ...c.seams.map((z) => P.box(0.012, belt - 0.52, 0.018, CLAD, { at: [s * W, (belt + 0.44) / 2, z] })),
      ...c.seams.slice(1).map((z) => P.rbox(0.035, 0.035, 0.15, 0.012, CHROME, { at: [s * (W + 0.01), belt - 0.16, z + 0.14] })),
      P.rbox(0.07, 0.1, axle * 2 - 0.9, 0.03, CLAD, { at: [s * (W - 0.02), FLOOR + 0.05, 0] }),
      ...[-axle, axle].map((z) => P.torus(0.43, 0.035, kind === 'hatch' ? color : CLAD, { at: [s * (W - 0.025), FLOOR + 0.02, z], rot: [0, Math.PI / 2, 0] }, Math.PI)),
      ...[-axle, axle].flatMap((z) => wheel(s * (W - 0.1), z)),
    ]),
  ]
  if (kind === 'suv')
    for (const s of [-1, 1]) parts.push(P.rbox(0.045, 0.04, 1.7, 0.018, CHROME, { at: [s * 0.55, 1.72, -0.7] }), ...[-1.4, 0].map((z) => P.box(0.04, 0.06, 0.08, DARK, { at: [s * 0.55, 1.68, z] })))
  if (kind !== 'pickup') {
    const [z, y] = c.cabin[top]
    // The lip over the back window, and its wiper.
    parts.push(P.rbox(1.16, 0.045, 0.2, 0.02, color, { at: [0, y + 0.035, z - 0.05] }))
    parts.push(P.box(0.34, 0.02, 0.02, DARK, { at: [0.12, belt + 0.12, c.cabin[0][0] + ((z - c.cabin[0][0]) * (belt + 0.12 - c.cabin[0][1])) / (y - c.cabin[0][1]) - 0.035], rot: [0, 0, 0.12] }))
  } else {
    // The open bed: its walls, the tailgate with its handle, a ribbed black liner.
    const [z0, z1] = [B, -0.76]
    const mid = (z0 + z1) / 2
    for (const s of [-1, 1]) parts.push(P.rbox(0.1, belt - 0.72, z1 - z0, 0.035, color, { at: [s * (W - 0.05), (belt + 0.74) / 2, mid] }))
    parts.push(P.rbox(W * 2 - 0.06, belt - 0.72, 0.09, 0.035, color, { at: [0, (belt + 0.74) / 2, z0 + 0.045] }), P.rbox(0.24, 0.06, 0.03, 0.015, DARK, { at: [0, belt - 0.12, z0 - 0.005] }))
    parts.push(P.box(W * 2 - 0.2, 0.03, z1 - z0 - 0.1, DARK, { at: [0, 0.81, mid] }), ...[-0.5, -0.25, 0, 0.25, 0.5].map((x) => P.box(0.06, 0.03, z1 - z0 - 0.12, CLAD, { at: [x, 0.825, mid] })))
  }
  return merge(parts).rotateY(Math.PI)
}
