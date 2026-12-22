// A penguin chick in a dark hood (the flight attendant, from the user's picture): the hood dips in a point between the
// eyes down to a small bill, and runs in a thin rim under the white cheeks. The body, wings and gait are the other
// penguins' (seaBird.ts). Head coordinates are in head radii R, the body's in heights H.
import { MathUtils, TorusGeometry, Vector3 } from 'three'
import { bake, P, sculpt, type V3 } from '../geo'
import type { Frame } from './animal'
import type { SpeciesKit } from './kit'
import { beginLeg } from './legs'
import type { EyeProps, Look } from './look'
import { skin } from './otter'
import { seaBirdBody, seaBirdWing } from './seaBird'

const bell = (x: number) => Math.exp(-x * x)
/** Broadest at the cheeks. */
const width = (y: number) => 1.03 + 0.06 * bell((y + 0.32) / 0.4)
const front = (x: number, y: number) => Math.sqrt(Math.max(0, 1 - (x / width(y)) ** 2 - y * y))

function chickFrame(look: Look, eye: EyeProps): Frame {
  const H = look.height, R = 0.27 * H, headY = 0.2 * H
  return {
    H, R, headY,
    shoulder: [0.249 * H, 0.5 * H, 0],
    eyeX: 0.45 * R * eye.spacing, eyeY: (0.02 + eye.y) * R, eyeSize: 0.21 * R, lift: 0,
    on: (x, y, lift = 0) => [x, headY + y, front(x / R, y / R) * R + lift],
    turnTo: (x) => [0, Math.asin(MathUtils.clamp(x / R, -1, 1)), 0],
  }
}

/** Where the white face ends, going round from the top of the bill (0) to the chin (π): [turn, angle from the bill]. */
const EDGE: [number, number][] = [
  [0, 0.07], [0.22, 0.14], [0.34, 0.33], [0.46, 0.68], [0.6, 0.89], [0.8, 0.99], [1.1, 1.05], [1.6, 1.11], [2.2, 1.03], [2.7, 0.92], [Math.PI, 0.88],
]
function faceEdge(turn: number) {
  const k = Math.max(1, EDGE.findIndex(([a]) => a >= turn))
  const [a, from] = EDGE[k - 1], [b, to] = EDGE[k]
  return MathUtils.lerp(from, to, (turn - a) / (b - a))
}

/** The rings run out from the bill, so one of them can follow the edge of the face for a clean change of color. */
const BILL_TILT = 0.26
const X = new Vector3(1, 0, 0)
const CHEEK = '#FBF8F6'
const COLS = 112
const FACE = 14
const HOOD = 18
function chickHead(look: Look, { R, headY }: Frame) {
  const rings: Vector3[][] = []
  for (let i = 1; i < FACE + HOOD; i++) {
    const ring = Array.from({ length: COLS }, (_, j) => {
      const around = (j / COLS) * Math.PI * 2
      const edge = faceEdge(Math.min(around, 2 * Math.PI - around))
      // Past the edge the rings ease back to plain circles, so the peak leaves no crease in the hood.
      const k = Math.max(0, i - FACE) / HOOD
      const from = MathUtils.lerp(edge, 0.9, MathUtils.smoothstep(k, 0, 0.6))
      const out = i <= FACE ? edge * i / FACE : from + (Math.PI - from) * k
      const p = new Vector3(Math.sin(out) * Math.sin(around), Math.sin(out) * Math.cos(around), Math.cos(out))
      p.applyAxisAngle(X, BILL_TILT)
      p.x *= width(p.y)
      return p
    })
    rings.push(ring)
    if (i === FACE) rings.push(ring)
  }
  const hood = look.cap ?? look.fur
  return skin(rings, (_, i) => i < FACE ? CHEEK : hood).scale(R, R, R).translate(0, headY, 0)
}

/** A short bill, broad at the corners and dipping at the tip, with a warmer lower half showing under it. */
function chickBill(look: Look, { R, headY }: Frame) {
  const half = (color: string, wide: number, high: number, long: number, y: number, droop: number) => sculpt(color, 28, (p) => {
    const t = Math.max(0, p.z)
    p.set(p.x * wide * (1 - 0.5 * t), y + p.y * high * (1 - 0.35 * t) + 0.06 * p.x * p.x - droop * t * t, 0.93 + p.z * long)
  }, { at: [0, headY, 0], scale: [R, R, R] })
  return [half(look.dark, 0.19, 0.085, 0.24, -0.2, 0.02), half('#B8775A', 0.15, 0.065, 0.19, -0.265, 0)]
}

function chickBody(look: Look) {
  const parts = seaBirdBody(look)
  // Three little nails on each foot, moving with its step.
  for (const side of [-1, 1]) {
    const endLeg = beginLeg(side, parts)
    for (const toe of [-1, 0, 1]) parts.push(P.sphere(0.012 * look.height, look.dark, {
      at: [(side * 0.125 + toe * 0.057) * look.height, 0.029 * look.height, (toe ? 0.226 - side * toe * 0.012 : 0.246) * look.height],
      scale: [1, 0.75, 1.1],
    }, 12))
    endLeg()
  }
  return { outlined: parts }
}

/** A slim knitted ring that lets the grey down show, with one short end. */
function chickScarf(color: string, H: number) {
  return [
    bake(new TorusGeometry(0.222 * H, 0.038 * H, 16, 48), color, { at: [0, 0.545 * H, 0.012 * H], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 1.1] }, true),
    P.rbox(0.08 * H, 0.16 * H, 0.03 * H, 0.014 * H, color, { at: [0.12 * H, 0.465 * H, 0.236 * H], rot: [-0.3, 0.42, -0.1] }),
  ]
}

export const penguinChickKit: SpeciesKit = {
  frame: chickFrame,
  body: chickBody,
  arm: (look, s) => ({ outlined: seaBirdWing(look, s) }),
  head(look, f) {
    const skull = chickHead(look, f)
    const mouth: V3 = [0, f.headY - 0.36 * f.R, 0.95 * f.R]
    return { outlined: [skull, ...chickBill(look, f)], mouth, eyesOn: [skull] }
  },
  clothes: { scarf: chickScarf },
  walkStyle: 'penguin',
}
