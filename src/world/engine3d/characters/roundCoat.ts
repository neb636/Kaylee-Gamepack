// The village fox's coat, shared by the animals with the standard shoulder and neck.
// Keep the head, tail, coat markings and colours on the animal that owns them.
import { MathUtils, RingGeometry, Vector3 } from 'three'
import { bake, P, sculpt, type V3 } from '../geo'
import { calfArm, calfLeg } from './buffaloCalf'
import type { SpeciesKit } from './kit'
import type { Look } from './look'
import { skin } from './otter'
import { ARM_ANGLE, topRadius, turned } from './roundBody'

const bell = (x: number) => Math.exp(-x * x)

function width(t: number) {
  return 0.152 * (1 - 0.15 * t + 0.14 * t ** 2)
}

/** Radius of the coat at height y, before scaling for height and chub. */
export function coatRadius(y: number) {
  const t = (y - 0.344) / 0.212
  return width(t) * Math.sqrt(Math.max(0, 1 - t * t))
}

// Project an oval of light fur onto the same tapered surface as the coat.
export function bellyPatch(H: number, round: V3, color: string, y0: number, rx: number, ry: number) {
  const patch = new RingGeometry(0, 1, 48, 12)
  const { position, normal } = patch.attributes
  const n = new Vector3()
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i) * rx
    const y = y0 + position.getY(i) * ry
    const r = coatRadius(y)
    const z = Math.sqrt(Math.max(0, r * r - x * x))
    const slope = (coatRadius(y + 0.0001) - coatRadius(y - 0.0001)) / 0.0002
    position.setXYZ(i, x, y, z + 0.0015)
    n.set(x, -r * slope, z).normalize()
    normal.setXYZ(i, n.x, n.y, n.z)
  }
  return bake(patch, color, {}, true).scale(...round).scale(H, H, H)
}

function hoofed({ species }: Look) {
  return species === 'buffalo' || species === 'moose'
}

function paw(look: Look, foot: boolean) {
  switch (look.species) {
    case 'fox': return look.paws ?? '#6A4234'
    case 'bear': return (foot ? look.feet : look.paws) ?? look.dark
    case 'panda': case 'beaver': case 'raccoon': case 'unicorn': return look.dark
    case 'elephant': case 'tortoise': return look.fur
    case 'gecko': return foot ? look.light : look.fur
    default: return look.light
  }
}

// Each limb is one surface from paw to joint. Double the row at the sock line
// so both colours meet along the same curve, even when the paw turns.
type Section = [height: number, width: number, depth: number, forward: number]
function limb(look: Look, end: string, profile: Section[], edge: number) {
  const coat = look.species === 'panda' ? look.dark : look.fur
  const sock = profile[edge][0]
  const rings = profile.map(([y, w, d, z]) => Array.from({ length: 40 }, (_, j) => {
    const a = j * Math.PI / 20
    const x = Math.sin(a), front = Math.cos(a)
    const toes = bell((Math.abs(x) - 0.33) / 0.1) * Math.max(0, front) ** 3
    const tip = 1 - MathUtils.smoothstep(y, profile[0][0] + 0.034, sock)
    return new Vector3(w * x, y, z + d * front - 0.006 * toes * tip)
  }))
  if (end !== coat) rings.splice(edge, 0, rings[edge])
  return skin(rings, (_, i) => i <= edge ? end : coat)
}

// Soft folds open out below the waistband. The hem turns back inside the skirt.
function roundSkirt(color: string, H: number, round: V3, band = color) {
  const profile: [number, number, string?][] = [
    [0.142, 0.158], [0.193, 0.147], [0.199, 0.148], [0.202, 0.152],
    [0.201, 0.159], [0.199, 0.168], [0.199, 0.168, band],
    [0.196, 0.18, band], [0.196, 0.18], [0.189, 0.202],
    [0.181, 0.229], [0.173, 0.263], [0.163, 0.277],
  ]
  const rings = profile.map(([r, y]) => Array.from({ length: 80 }, (_, j) => {
    const a = j * Math.PI / 40
    const fold = Math.cos(10 * a) * (1 - MathUtils.smoothstep(y, 0.14, 0.275))
    const radius = r + 0.008 * fold
    return new Vector3(radius * Math.sin(a), y - 0.002 * fold, radius * Math.cos(a))
  }))
  const skirt = skin(rings, (_, i) => profile[i][2] ?? color)
  const waist = turned(color, [[0.155, 0.256], [0.174, 0.256], [0.176, 0.26], [0.174, 0.279], [0.17, 0.283], [0.15, 0.283]])
  return [skirt, waist].map(g => g.scale(...round).scale(H, H, H))
}

const roundBlouse = {
  trim(H: number, round: V3) {
    // Two rounded collar leaves drape over the shoulders of the fitted top.
    const collar = [-1, 1].map(s => sculpt('#FFF7E9', 24, p => {
      const turn = s * 0.433 + 0.43 * p.x
      const y = 0.505 + 0.041 * p.y + 0.008 * s * p.x
      const r = topRadius(y) + 0.004 + 0.009 * p.z
      p.set(Math.sin(turn) * r, y, Math.cos(turn) * r)
    }))
    const buttons = [0.409, 0.347].map(y => P.sphere(0.01, '#FFF1BE', { at: [0, y, topRadius(y)], scale: [1, 1, 0.72] }))
    return [...collar, ...buttons].map(g => g.scale(...round).scale(H, H, H))
  },
  sleeve(color: string, H: number, side: number) {
    // Gather the puff into a narrow cuff that turns back around the arm.
    return turned(color, [
      [0.052, -0.073], [0.065, -0.077], [0.069, -0.076], [0.071, -0.072], [0.071, -0.063],
      [0.069, -0.06], [0.076, -0.049], [0.08, -0.031], [0.08, -0.013], [0.076, 0.012],
      [0.068, 0.034], [0.053, 0.052], [0.032, 0.064], [0, 0.07],
    ]).rotateX(-0.09).translate(0, 0, 0.002).rotateZ(side * ARM_ANGLE).scale(H, H, H)
  },
}

export function roundClothes(name: string): SpeciesKit['clothes'] {
  return { fitted: ['tee', 'shirt', 'blouse', 'polo', 'dress'], tailored: name, skirt: roundSkirt, blouse: roundBlouse }
}

export const roundCoat: Required<Pick<SpeciesKit, 'body' | 'arm' | 'leg'>> = {
  body(look, round) {
    const H = look.height
    const body = sculpt(look.fur, 32, p => {
      const r = width(p.y)
      p.set(r * p.x, 0.344 + 0.212 * p.y, r * p.z)
    }).scale(...round).scale(H, H, H)
    return { outlined: [body] }
  },
  arm(look, s) {
    if (hoofed(look)) return { outlined: calfArm(look, s) }
    const H = look.height
    const arm = limb(look, paw(look, false), [
      [-0.222, 0.009, 0.01, 0.048], [-0.217, 0.028, 0.032, 0.047], [-0.206, 0.044, 0.05, 0.044],
      [-0.188, 0.056, 0.062, 0.04], [-0.166, 0.06, 0.066, 0.034], [-0.141, 0.059, 0.064, 0.026],
      [-0.127, 0.057, 0.062, 0.021], [-0.1, 0.056, 0.06, 0.014], [-0.072, 0.059, 0.062, 0.008],
      [-0.036, 0.063, 0.065, 0.003], [0, 0.063, 0.064, 0], [0.027, 0.055, 0.056, 0],
      [0.046, 0.038, 0.04, 0], [0.055, 0.014, 0.014, 0],
    ], 6)
    return { outlined: [arm.rotateZ(s * ARM_ANGLE).scale(H, H, H)] }
  },
  leg(look, s) {
    if (hoofed(look)) {
      const { parts, pivot } = calfLeg(look, s)
      return { outlined: parts, pivot }
    }
    const { height: H, chub = 1 } = look
    const hip = s * 0.085 * (1 + 0.7 * (chub - 1))
    const leg = limb(look, paw(look, true), [
      [0, 0.049, 0.067, 0.023], [0.005, 0.062, 0.084, 0.024], [0.018, 0.071, 0.096, 0.025],
      [0.036, 0.075, 0.1, 0.025], [0.053, 0.074, 0.097, 0.022], [0.07, 0.071, 0.089, 0.015],
      [0.082, 0.069, 0.081, 0.009], [0.104, 0.068, 0.075, 0.002], [0.13, 0.071, 0.078, 0],
      [0.164, 0.077, 0.083, 0], [0.197, 0.078, 0.085, 0], [0.224, 0.069, 0.076, 0],
      [0.247, 0.05, 0.056, 0], [0.26, 0.021, 0.024, 0],
    ], 6)
    const plain = footDetails(look)
    for (const g of [leg, ...plain]) g.scale(1 + 0.5 * (chub - 1), 1, 1).translate(hip, 0, 0).scale(H, H, H)
    // Reach over the stool rim when sitting, with the thighs tucked under the skirt.
    return { outlined: [leg], plain, pivot: [hip * H, 0.23 * H, 0.064 * H] }
  },
}

function footDetails(look: Look) {
  if (look.species === 'elephant' || look.species === 'tortoise') {
    // Pale oval nails following the front curve of the toes.
    return [-1, 0, 1].map(i => P.sphere(1, look.light, {
      at: [0.036 * i, 0.027, 0.117 - 0.013 * Math.abs(i)], rot: [0, i * 0.61, 0], scale: [0.018, 0.019, 0.011],
    }, 16))
  }
  // Soft pads on the sole show when sitting with paws out.
  const pad = '#CE837B'
  const pads = [P.sphere(1, pad, { at: [0, 0, 0.005], scale: [0.029, 0.003, 0.023] }, 16)]
  for (const i of [-1, 0, 1]) {
    pads.push(P.sphere(1, pad, { at: [i * 0.026, 0, 0.058 - 0.008 * Math.abs(i)], scale: [0.01, 0.003, 0.013] }, 12))
  }
  return pads
}
