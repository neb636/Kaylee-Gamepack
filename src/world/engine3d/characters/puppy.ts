// The HarborLand puppy. Build the whole coat even when a later look adds a shirt.
// Head coordinates are in radii from the skull centre, body coordinates in heights.
import { Color, Euler, MathUtils, Vector3 } from 'three'
import { P, sculpt, tint, type V3 } from '../geo'
import type { Frame } from './animal'
import type { EyeProps, Look } from './look'
import { skin } from './otter'
import { ARM_ANGLE } from './roundBody'
import { roundClothes } from './roundCoat'
import type { SpeciesKit } from './kit'

const { smoothstep } = MathUtils
const bell = (x: number) => Math.exp(-x * x)

// A domed crown above full cheeks. Carry the bridge forward into the muzzle.
// The smile wraps round the same surface, including at its raised corners.
const width = (y: number) => 1.01 + 0.2 * y * y + 0.126 * bell((y + 0.45) / 0.34) + 0.29 * bell((y + 1) / 0.32)
const depth = (y: number) => 0.946 + 0.17 * y * y + 0.096 * bell((y + 0.38) / 0.45)
const bridge = (x: number, y: number) => 0.128 * bell(x / 0.38) * bell((y + 0.31) / 0.29)
function front(x: number, y: number) {
  const z = Math.sqrt(Math.max(0, 1 - (y / 0.97) ** 2 - (x / width(y)) ** 2))
  return z * depth(y) + bridge(x, y) * smoothstep(z, 0, 0.5)
}

export function puppyFrame({ height: H, chub = 1 }: Look, eye: EyeProps): Frame {
  const R = 0.253 * H
  const headY = 0.92 * R
  return {
    H, R, headY, shoulder: [0.152 * H * chub, 0.448 * H, 0],
    eyeX: 0.425 * R * eye.spacing, eyeY: (eye.y + 0.012) * R, eyeSize: 0.202 * R, lift: 0,
    on: (x, y, lift = 0) => [x, headY + y, front(x / R, y / R) * R + lift],
    turnTo: x => [0, Math.asin(MathUtils.clamp(x / R, -1, 1)), 0],
  }
}

// Fold over at the root, then widen and swing forward at the rounded tip.
// Each cross-section follows the temple so the ear also reads from the side.
function floppyEar(color: string, side: number) {
  const ear = sculpt(color, 44, (p) => {
    const t = (1 - p.y) / 2
    const angle = side * (1.02 - 0.31 * t)
    const wide = p.x * (0.337 + 0.131 * t)
    const thick = p.z * (0.184 + 0.071 * t) - 0.04 * p.x * p.x
    const sweep = 0.66 + 0.506 * Math.sin(1.86 * t ** 0.84)
    p.set(
      side * sweep + wide * Math.cos(angle) + thick * Math.sin(angle),
      0.764 - 1.242 * t + 0.095 * side * wide,
      0.105 + 0.19 * t - wide * Math.sin(angle) + thick * Math.cos(angle),
    )
  })
  return tint(ear, (_, y, z) => new Color(color).multiplyScalar(0.77 + 0.33 * smoothstep(z, 0, 0.6) + 0.14 * smoothstep(-y, 0, 0.46)))
}

// Stretch the grin along the sloping chin when the puppy talks.
export const PUPPY_LIP_ANGLE = 0.82

function smile(open: boolean) {
  const lip = open ? -0.545 : -0.492
  const z = front(0, lip)
  const inside = sculpt('#461D26', 48, (p) => {
    const x = (open ? 0.264 : 0.234) * p.x
    // Tuck the upper edge behind the lip even at the widest stretch.
    const y = open ? 0.121 * p.y - 0.029 + (0.126 - 0.052 * p.y) * p.x ** 2 : 0.014 * p.y + 0.083 * p.x ** 2
    p.set(x, y, front(x, lip + y) - z + 0.017 * p.z + 0.003)
  })
  const rest = [inside]
  if (open) {
    const deep = new Color('#330F18')
    tint(inside, (_, y) => new Color('#72202E').lerp(deep, smoothstep(y, -0.135, 0.1)))
    const tongue = sculpt('#EF7881', 32, (p) => {
      const x = 0.143 * p.x
      const y = -0.078 + 0.058 * p.y + 0.017 * p.x ** 2
      p.set(x, y, front(x, lip + y) - z + 0.014 + 0.015 * p.z)
    })
    rest.push(tongue)
  }
  return { rest, lip, z }
}

// A narrow stripe between the eyes widens over the crown and flows into the pale cheeks.
function blaze(x: number, y: number, z: number) {
  const stripe = 0.13 + 0.14 * smoothstep(y, 0.12, 0.95)
  const bridge = 1 - smoothstep(Math.abs(x), stripe - 0.05, stripe + 0.05)
  const cheeks = 1 - smoothstep(y + 0.08 * bell((Math.abs(x) - 0.43) / 0.28), -0.22, -0.11)
  return Math.max(bridge, cheeks) * smoothstep(z, -0.16, 0.42)
}

export function puppyHead(look: Look, { R, headY }: Frame) {
  const { fur, light, ear = fur, dark, puppyMarking = 'patch' } = look
  // Aim the latitude rings at the patch, with one narrow band of blended fur
  // along its edge. Wrap the inner corner of the eye and lean out above the brow.
  const turn = new Euler(Math.PI / 2 - 0.163, 0.496, 0, 'YXZ')
  const marking: number[] = []
  const skull = sculpt(fur, 96, (p) => {
    if (puppyMarking === 'patch') marking.push(smoothstep(p.y, 0.893, 0.931))
    p.x = 0.97 * p.x - 0.156 * p.z
    p.normalize().applyEuler(turn)
    p.y *= 0.97
    p.x *= width(p.y)
    p.z = p.z * depth(p.y) + bridge(p.x, p.y) * smoothstep(p.z, 0, 0.5)
  })
  const cream = new Color(light)
  const caramel = new Color(ear)
  const rose = new Color('#FF818C')
  tint(skull, (x, y, z, i) => {
    const face = smoothstep(z, 0.12, 0.68)
    const blush = look.blush === false ? 0 : bell((Math.abs(x) - 0.64) / 0.192) * bell((y + 0.273) / 0.124)
    const shadow = bell((Math.abs(x) - 0.976) / 0.156) * bell((y - 0.23) / 0.45)
    const coat = new Color(fur).lerp(cream, puppyMarking === 'blaze' ? blaze(x, y, z) : face * 0.73)
    if (puppyMarking === 'patch') coat.lerp(caramel, 0.9 * marking[i])
    return coat.lerp(rose, face * 0.72 * blush).multiplyScalar(1 - 0.32 * shadow)
  })
  const head = [skull, floppyEar(ear, -1), floppyEar(ear, 1)]

  // A pair of wisps combed up from the crown.
  for (const [x, lift, lean] of [[-0.125, 0.165, 0.228], [0.068, 0.097, 0.164]]) {
    head.push(sculpt(puppyMarking === 'blaze' ? light : fur, 28, (p) => {
      const t = (p.y + 1) / 2
      const w = 0.182 * (1.25 - t)
      p.set(x + lean * t * t + w * p.x, 0.862 + (0.108 + lift) * t - 0.048 * t ** 6, 0.112 + 1.34 * w * p.z - 0.169 * t)
    }))
  }

  // A single scalloped upper lip. Two little cushions meet directly under the nose.
  const muzzle = sculpt(light, 56, (p) => {
    const x = p.x * 0.336
    const y = -0.325 + 0.165 * p.y + 0.04 * bell(x / 0.067) * Math.max(0, -p.y)
    p.set(x, y, 1.038 + 0.184 * p.z - 0.68 * x * x + 0.009 * bell((Math.abs(x) - 0.14) / 0.088))
  })
  head.push(tint(muzzle, (x, y) => new Color(light).multiplyScalar(1 - 0.27 * bell(x / 0.163) * bell((y + 0.262) / 0.094))))
  const nose = sculpt(dark, 40, (p) => {
    const x = 0.143 * p.x * (1 + 0.305 * p.y)
    p.set(x, -0.222 + 0.089 * p.y - 0.012 * p.y ** 2, 1.212 + 0.093 * p.z - 1.28 * x * x)
  })
  const shine = new Color('#DAB5A9')
  const detail = [tint(nose, (x, y, z) => {
    const gloss = bell((x - 0.034) / 0.071) * bell((y + 0.175) / 0.019)
    return new Color(dark).lerp(shine, smoothstep(z, 1.218, 1.266) * (0.31 * gloss + 0.05 * smoothstep(y, -0.24, -0.143)))
  })]
  const { rest, lip, z } = smile(!!look.open)
  for (const g of [...head, ...detail]) g.scale(R, R, R).translate(0, headY, 0)
  for (const g of rest) g.rotateX(-PUPPY_LIP_ANGLE).scale(R, R, R)
  const mouth: V3 = [0, headY + lip * R, z * R]
  return { head, detail, rest, mouth }
}

export function puppyBody(look: Look, round: V3) {
  const { height: H, fur, light } = look
  const belly = new Color(light)
  const body = sculpt(fur, 44, (p) => {
    const w = 0.19 * (1 - 0.175 * p.y + 0.125 * p.y ** 2)
    p.set(p.x * w, 0.334 + 0.225 * p.y, 0.943 * w * p.z + 0.01)
  })
  tint(body, (x, y, z) => {
    const bib = smoothstep(z, 0, 0.11) * (1 - smoothstep(Math.hypot(x / 0.15, (y - 0.354) / 0.222), 0.75, 1))
    return new Color(fur).lerp(belly, bib).multiplyScalar(1 - 0.2 * smoothstep(y, 0.417, 0.526))
  }).scale(...round).scale(H, H, H)

  // Turn the white tail up in a gentle hook.
  const root = 0.124 * round[2]
  const tailRoot: V3 = [0, 0.219 * H, -root * H]
  const tail = sculpt('#FFFFFF', 36, (p) => {
    const t = (1 - p.y) / 2
    const a = 1.96 * t
    const r = 0.052 * (1.16 - 0.39 * t)
    const d = 0.139 + r * p.z
    p.set(-0.094 * t * t + r * p.x, 0.358 - d * Math.cos(a), -root - d * Math.sin(a))
  }).scale(H, H, H)
  return { body, tail: [tail], tailRoot }
}

export function puppyArm({ height: H, fur, light }: Look, s: number) {
  const arm = sculpt(fur, 36, (p) => {
    const t = (1 - p.y) / 2
    const r = 0.063 + 0.017 * bell((t - 0.16) / 0.21) + 0.027 * bell((t - 0.861) / 0.195)
    const toes = bell((Math.abs(p.x) - 0.235) / 0.092) * smoothstep(t, 0.78, 0.935)
    const z = 1.06 * r * p.z + 0.049 * t * t - 0.005 * toes * smoothstep(p.z, 0, 0.29)
    p.set(r * p.x, 0.06 - 0.262 * t + 0.003 * toes, z)
  })
  const paw = new Color(light)
  return tint(arm, (_, y) => new Color(fur).lerp(paw, smoothstep(-y, 0.095, 0.199)))
    .rotateZ(s * ARM_ANGLE).scale(H, H, H)
}

// One skin from thigh to sole. Indent the two creases in the front of each
// paw so the toes curl down over the little pads visible when sitting.
export function puppyLeg({ height: H, fur, light, ear = fur, chub = 1 }: Look, s: number) {
  const hip = s * 0.093 * (1 + (chub - 1) * 0.7)
  const w = 1 + (chub - 1) * 0.5
  // height, half-width, half-depth
  const profile: V3[] = [
    [0, 0.051, 0.069], [0.004, 0.062, 0.081], [0.016, 0.07, 0.093], [0.033, 0.074, 0.1],
    [0.049, 0.075, 0.1], [0.064, 0.074, 0.096], [0.077, 0.072, 0.088], [0.089, 0.071, 0.082],
    [0.106, 0.071, 0.078], [0.132, 0.075, 0.081], [0.168, 0.08, 0.088], [0.203, 0.083, 0.091],
    [0.232, 0.077, 0.087], [0.256, 0.063, 0.072], [0.276, 0.039, 0.047], [0.284, 0.015, 0.019],
  ]
  const rings = profile.map(([y, rx, rz]) => Array.from({ length: 56 }, (_, i) => {
    const a = i * Math.PI / 28
    const x = Math.sin(a)
    const z = Math.cos(a)
    const toes = 1 - smoothstep(y, 0.04, 0.11)
    const crease = bell((Math.abs(x) - 0.33) / 0.088) * smoothstep(z, 0.79, 0.93) * toes
    return new Vector3(hip + w * x * rx, y, z * rz + 0.026 * toes - 0.009 * crease)
  }))
  const cream = new Color(light)
  const leg = skin(rings, p => new Color(fur).lerp(cream, 1 - smoothstep(p.y, 0.038, 0.122))
    .multiplyScalar(1 - 0.16 * smoothstep(p.y, 0.086, 0.19)))
  const pad = new Color(ear).lerp(cream, 0.18)
  const parts = [leg, P.sphere(1, pad, { at: [hip, 0, 0.01], scale: [0.034, 0.003, 0.026] }, 20)]
  for (const i of [-1, 0, 1]) {
    parts.push(P.sphere(1, pad, { at: [hip + i * 0.029, 0, 0.066 - 0.009 * Math.abs(i)], scale: [0.012, 0.003, 0.016] }, 16))
  }
  for (const g of parts) g.scale(H, H, H)
  const pivot: V3 = [hip * H, 0.2 * H, 0.04 * H]
  return { parts, pivot }
}

export const puppyKit: SpeciesKit = {
  frame: puppyFrame,
  body(look, round) {
    const b = puppyBody(look, round)
    return { outlined: [b.body], tail: b.tail, tailRoot: b.tailRoot }
  },
  arm: (look, s) => ({ outlined: [puppyArm(look, s)] }),
  // The puppy's belly is wider than the standard coat. Keep the sleeves on the shoulder pivots.
  clothes: {
    ...roundClothes('puppy'),
    scale: { top: [1.22, 1, 1.22], sleeve: 1.04 },
    scarf(color, H, round) {
      return [
        P.torus(0.171, 0.037, color, { at: [0, 0.496, 0.007], rot: [1.71, 0, 0] }),
        P.rbox(0.072, 0.17, 0.035, 0.016, color, { at: [0.066, 0.396, 0.179], rot: [-0.17, 0.32, -0.19] }),
      ].map(part => part.scale(H * round[0], H, H * round[2]))
    },
  },
  leg(look, s) {
    const { parts, pivot } = puppyLeg(look, s)
    return { outlined: parts, pivot }
  },
  head(look, f) {
    const face = puppyHead(look, f)
    return { outlined: face.head, plain: face.detail, rest: face.rest, mouth: face.mouth, expressive: true }
  },
  mouthTilt: () => ({ rest: PUPPY_LIP_ANGLE, talk: PUPPY_LIP_ANGLE }),
  voice: (look, { mouth }) => (look.open ? (level) => void (mouth.scale.y = 1 + 0.29 * level) : undefined),
  lips: 'pony',
  wave: { lift: 1.37, flap: 0.28 },
  armLiftScale: 0.65,
  radius: 0.19,
}
