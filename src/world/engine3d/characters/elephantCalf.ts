// The elephant calf. Head coordinates are in radii from the skull centre, body coordinates in heights from the soles.
// The face and trunk are one skin: rings run from the nape over the skull, close in between the eyes and carry on
// down the trunk, so nothing is stuck on. Clothes are the shared round ones (roundCoat.ts), over the whole coat.
import { CatmullRomCurve3, Color, MathUtils, RingGeometry, TubeGeometry, Vector3, type BufferGeometry } from 'three'
import { bake, P, tint, type V3 } from '../geo'
import type { Frame } from './animal'
import { markedBall } from './buffaloCalf'
import type { SpeciesKit } from './kit'
import type { EyeProps, Look } from './look'
import { skin } from './otter'
import { lock } from './pony'
import { ARM_ANGLE } from './roundBody'
import { bellyPatch, roundClothes, roundCoat } from './roundCoat'

const { smoothstep, clamp } = MathUtils
const bell = (x: number) => Math.exp(-x * x)
const mix = (a: string, b: string, k: number) => '#' + new Color(a).lerp(new Color(b), k).getHexString()

// ---- The skull: two soft domes on the crown, a full forehead, round low cheeks and a small chin ----

const width = (y: number) => 1.02 + 0.1 * bell((y + 0.36) / 0.44) + 0.17 * bell((y - 0.74) / 0.33)
const depth = (y: number) => 1 + 0.07 * bell((y - 0.7) / 0.36)
const bulge = (x: number, y: number) =>
  0.09 * bell((y - 0.4) / 0.34) * bell(x / 0.66) + 0.27 * bell((y + 0.72) / 0.29) * bell((x / 0.72) ** 2)
const TALL = 0.96

/** Where the trunk leaves the face: how far below straight ahead, how wide (both radians), and the sweep out to it. */
const ROOT = { tilt: 0.15, wide: 0.255, rise: 0.17, fillet: 0.125 }
const AHEAD: V3 = [0, -Math.sin(ROOT.tilt), Math.cos(ROOT.tilt)]

/** Push a point of the unit ball out to the skull, and up the foot of the trunk. */
function skull(p: Vector3) {
  const { x, y, z } = p
  const crown = 0.05 * smoothstep(y, 0.4, 0.95) * bell((Math.abs(x) - 0.33) / 0.28)
  const angle = Math.acos(clamp(y * AHEAD[1] + z * AHEAD[2], -1, 1))
  const rise = ROOT.rise * Math.exp(Math.min(0, ROOT.wide - angle) / ROOT.fillet)
  const w = x * width(y)
  p.set(w, y * TALL + crown + rise * AHEAD[1], z * depth(y) + bulge(w, y) * smoothstep(z, 0, 0.55) + rise * AHEAD[2])
}

/** How far the face stands out at (x, y), clear of the trunk. */
function front(x: number, y: number) {
  const p = new Vector3()
  // (The foot of the trunk pulls the skin down a touch, so step back to the point that lands on y.)
  let v = y / TALL
  for (let i = 0; i < 3; i++) {
    const u = x / width(v)
    skull(p.set(u, v, Math.sqrt(Math.max(0, 1 - v * v - u * u))))
    v += (y - p.y) / TALL
  }
  return p.z
}

export function elephantFrame({ height: H, chub = 1 }: Look, eye: EyeProps): Frame {
  const R = 0.26 * H
  const headY = 0.92 * R
  return {
    H, R, headY, shoulder: [0.127 * H * chub, 0.452 * H, 0],
    eyeX: 0.47 * R * eye.spacing, eyeY: (eye.y + 0.055) * R, eyeSize: 0.22 * R, lift: 0,
    on: (x, y, lift = 0) => [x, headY + y, front(x / R, y / R) * R + lift],
    turnTo: x => [0, Math.asin(clamp(x / R, -1, 1)), 0],
  }
}

// ---- The trunk: out from between the eyes, down past the smile and up to one side ----

const TRUNK = new CatmullRomCurve3([
  [0, -0.2, 1.17], [0.015, -0.29, 1.31], [0.075, -0.385, 1.43], [0.2, -0.43, 1.53], [0.345, -0.37, 1.585], [0.42, -0.225, 1.595],
].map(p => new Vector3(...p)))
const TIP = TRUNK.getPoint(1)
/** The end of the trunk, in head radii from the skull centre: what drips from it and what wipes it. */
export const TRUNK_TIP: V3 = [TIP.x, TIP.y, TIP.z]
const CREASES = [0.1, 0.22, 0.34, 0.46, 0.58, 0.7]

function trunkRadius(t: number) {
  return 0.225 - 0.105 * smoothstep(t, 0, 0.8) + 0.035 * smoothstep(t, 0.8, 1)
}

function face(look: Look) {
  const around = 64
  const rings: Vector3[][] = []
  const shade: ((j: number, p: Vector3) => Color)[] = []
  const fur = new Color(look.fur), pink = new Color(look.ear ?? look.light), axis = new Vector3(1, 0, 0)
  const turn = (j: number) => 2 * Math.PI * j / around
  // The coat is darker where the ears join, under the trunk and below the chin, and catches the light on the domes.
  const skullShade = (p: Vector3) => fur.clone().multiplyScalar(1.03
    - 0.2 * smoothstep(Math.abs(p.x), 0.74, 1.05) * bell((p.y - 0.12) / 0.55) * bell((p.z + 0.12) / 0.34)
    - 0.13 * bell(p.x / 0.3) * bell((p.y + 0.46) / 0.12) * smoothstep(p.z, 0.6, 1)
    - 0.14 * smoothstep(-p.y, 0.72, 0.98))

  // From the nape forward. The rings bunch up where the skull sweeps out into the trunk.
  const rows = 60
  for (let i = 1; i <= rows; i++) {
    const k = i / rows
    const theta = ROOT.wide + (Math.PI - ROOT.wide) * (1 - k) ** 1.25
    rings.push(Array.from({ length: around }, (_, j) => {
      const p = new Vector3(Math.sin(theta) * Math.cos(turn(j)), Math.sin(theta) * Math.sin(turn(j)), Math.cos(theta)).applyAxisAngle(axis, ROOT.tilt)
      skull(p)
      return p
    }))
    shade.push((_, p) => skullShade(p))
  }

  // Down the trunk. Carry each ring's frame on from the last, so the skin never twists.
  const last = rings[rings.length - 1]
  const mid = last.reduce((s, p) => s.add(p), new Vector3()).divideScalar(around)
  const path = new CatmullRomCurve3([mid, ...TRUNK.points])
  const own = last.map(p => p.clone().sub(mid))
  const U = new Vector3(1, 0, 0), V = new Vector3(), T = new Vector3(), C = new Vector3()
  const section = (r: number, ahead: number, blend = 1) => Array.from({ length: around }, (_, j) => {
    const p = new Vector3().addScaledVector(U, r * Math.cos(turn(j))).addScaledVector(V, r * Math.sin(turn(j)))
    // The upper lip reaches a little further: the one finger an Asian elephant has.
    const finger = 1 + 0.9 * bell((turn(j) - Math.PI / 2) / 0.7)
    return p.lerp(own[j], 1 - blend).add(C).addScaledVector(T, ahead * finger)
  })
  const steps = 72
  for (let i = 1; i <= steps; i++) {
    const t = i / steps
    path.getPointAt(t, C)
    path.getTangentAt(t, T)
    U.addScaledVector(T, -U.dot(T)).normalize()
    V.crossVectors(T, U)
    const fold = CREASES.reduce((s, at) => s + bell((t - at) / 0.02), 0)
    const ring = section(trunkRadius(t), 0, smoothstep(t, 0, 0.2))
    // Wrinkles cross the top and fade out down the sides.
    ring.forEach((p, j) => p.lerp(C, 0.075 * fold * smoothstep(Math.sin(turn(j)), -0.5, 0.5)))
    rings.push(ring)
    shade.push(j => fur.clone().multiplyScalar(1.03 - 0.17 * fold * smoothstep(Math.sin(turn(j)), -0.5, 0.5)))
  }
  // Round the lip over and turn it in to a pink end.
  const r = trunkRadius(1)
  for (const [k, ahead] of [[0.97, 0.02], [0.87, 0.034], [0.74, 0.036]]) {
    rings.push(section(r * k, ahead))
    shade.push(() => fur)
  }
  for (const [k, ahead] of [[0.74, 0.036], [0.6, 0.022], [0.4, 0.012], [0.15, 0.01]]) {
    rings.push(section(r * k, ahead))
    shade.push(() => pink)
  }
  const nostrils = [-1, 1].map(s => {
    const g = P.sphere(1, mix(look.dark, '#4A2B45', 0.75), { scale: [0.027, 0.04, 0.012] }, 16)
    const m = g.attributes.position, n = g.attributes.normal
    const at = C.clone().addScaledVector(T, 0.022).addScaledVector(U, s * 0.052)
    for (const [a, o] of [[m, at], [n, new Vector3()]] as const) for (let i = 0; i < a.count; i++) {
      const [x, y, z] = [a.getX(i), a.getY(i), a.getZ(i)]
      a.setXYZ(i, ...new Vector3().copy(o).addScaledVector(U, x).addScaledVector(V, y).addScaledVector(T, z).toArray())
    }
    return g
  })
  return { skin: skin(rings, (p, i, j) => shade[i](j, p)), nostrils }
}

/** An oval laid on a surface: `at(u, v)` is the surface over the unit disc. Crisp at its edge, shaded like the skin
 *  under it. */
function inlaid(color: string, at: (u: number, v: number) => Vector3, seg = 40, rows = 7) {
  const g = new RingGeometry(0, 1, seg, rows)
  const { position, normal } = g.attributes
  const e = 0.01
  for (let i = 0; i < position.count; i++) {
    const u = position.getX(i), v = position.getY(i)
    const du = at(u + e, v).sub(at(u - e, v)), dv = at(u, v + e).sub(at(u, v - e))
    const n = du.cross(dv).normalize()
    position.setXYZ(i, ...at(u, v).toArray())
    normal.setXYZ(i, n.x, n.y, n.z)
  }
  return bake(g, color, {}, true)
}

// A wide fan with a soft roll along its top, a dip in its outer edge and a lobe below. The pink sits in the cup.
function ear(look: Look, s: number) {
  const fan = markedBall(56, [1.13, 1.13, 0], [look.ear ?? look.light, look.fur], p => {
    const a = Math.atan2(p.y, p.x)
    const edge = 1 + 0.09 * bell((a - 0.75) / 0.6) - 0.07 * bell((a + 0.42) / 0.3) + 0.12 * bell((a + 1.2) / 0.42)
    const u = p.x * edge, v = p.y * edge
    const cup = 0.17 * p.z - 0.2 * Math.max(0, p.z) ** 3
    const roll = 0.15 * smoothstep(v, 0.5, 1.05)
    p.set(0.62 * u * (1 + 0.1 * v), 0.77 * v, cup + roll - 0.12 * u * u)
    p.applyAxisAngle(new Vector3(0, 0, 1), -0.1).applyAxisAngle(new Vector3(0, 1, 0), 0.32)
    p.set(s * (p.x + 1.38), p.y + 0.1, p.z - 0.16)
  })
  // Deeper toward the head, where the cup is in shade.
  const { color } = fan.attributes
  return tint(fan, (x, _y, _z, i) => new Color().fromBufferAttribute(color, i).multiplyScalar(1.02 - 0.24 * (1 - smoothstep(Math.abs(x), 0.85, 1.4))))
}

const LIP = -0.6
/** Where a cheek is on the right side, in head radii from the skull centre: the blush, and a fever's glow. */
export const ELEPHANT_CHEEK: V3 = [0.68, -0.27, front(0.68, -0.27)]

const head: SpeciesKit['head'] = (look, { R, headY }, { hatted }) => {
  const { skin: coat, nostrils } = face(look)
  const outlined = [coat, ear(look, -1), ear(look, 1)]
  if (!hatted) {
    // A calf's fuzz: a few soft wisps combed up from between the domes.
    outlined.push(
      lock(look.dark, [[-0.02, 0.86, 0.2], [-0.05, 1.07, 0.24], [-0.17, 1.24, 0.27], [-0.35, 1.25, 0.3]], 0.085, 0.085),
      lock(look.dark, [[0.03, 0.86, 0.16], [0.06, 1.12, 0.17], [0.06, 1.33, 0.2], [0.19, 1.45, 0.24]], 0.095, 0.095),
      lock(look.dark, [[0.08, 0.86, 0.2], [0.16, 1.03, 0.26], [0.3, 1.12, 0.29], [0.42, 1.08, 0.32]], 0.075, 0.075),
    )
  }
  const plain = [...nostrils]
  if (look.blush !== false) for (const s of [-1, 1]) {
    plain.push(inlaid(mix(look.fur, '#FF86A6', 0.62), (u, v) => {
      const x = s * ELEPHANT_CHEEK[0] + 0.15 * u, y = ELEPHANT_CHEEK[1] + 0.085 * v
      return new Vector3(x, y, front(x, y) + 0.004)
    }))
  }
  // The face without the trunk: the eyes and the animated mouth are traced on it from in front, where the trunk hangs.
  const mask = inlaid(look.fur, (u, v) => new Vector3(0.95 * u, 0.84 * v - 0.06, front(0.95 * u, 0.84 * v - 0.06)), 80, 32)
  for (const g of [...outlined, ...plain, mask]) g.scale(R, R, R).translate(0, headY, 0)

  const z = front(0, LIP)
  const smile = Array.from({ length: 25 }, (_, i) => {
    const t = (i - 12) / 12
    const x = 0.31 * t, y = LIP + 0.115 * t * t
    return new Vector3(x, y - LIP, front(x, y) - z + 0.004)
  })
  const ink = '#6B2C48'
  const rest: BufferGeometry[] = [bake(new TubeGeometry(new CatmullRomCurve3(smile), 28, 0.016, 8), ink, {}, true)]
  for (const i of [0, 24]) rest.push(P.sphere(0.02, ink, { at: smile[i].toArray() }, 12))
  for (const g of rest) g.scale(R, R, R)
  return { outlined, plain, eyesOn: [mask], rest, mouth: [0, headY + LIP * R, z * R], expressive: true, mouthOn: mask }
}

// ---- Limbs: soft columns with a crease or two above a round foot, and three nails ----

type Section = [height: number, width: number, depth: number, forward: number]

function column(look: Look, profile: Section[], creases: number[], nails: { y: number; tall: number; wide: number; turn: number }) {
  const keys = (k: 1 | 2 | 3) => (y: number) => {
    const i = clamp(profile.findIndex(p => p[0] >= y), 1, profile.length - 1)
    const [a, b] = [profile[i - 1], profile[i]]
    return a[k] + (b[k] - a[k]) * smoothstep(y, a[0], b[0])
  }
  const [w, d, f] = [keys(1), keys(2), keys(3)]
  const at = (a: number, y: number, out = 0) => new Vector3((w(y) + out) * Math.sin(a), y, f(y) + (d(y) + out) * Math.cos(a))
  const ys = profile.map(p => p[0])
  for (const c of creases) for (const o of [-0.007, -0.0035, 0, 0.0035, 0.007]) ys.push(c + o)
  ys.sort((a, b) => a - b)
  const fold = (y: number, a: number) => creases.reduce((s, c) => s + bell((y - c) / 0.0038), 0) * smoothstep(Math.cos(a), 0.25, 0.95)
  const around = 48
  const coat = new Color(look.fur)
  const rings = ys.map(y => Array.from({ length: around }, (_, j) => at(2 * Math.PI * j / around, y, -0.0035 * fold(y, 2 * Math.PI * j / around))))
  const limb = skin(rings, (_, i, j) => coat.clone().multiplyScalar(1 - 0.13 * fold(ys[i], 2 * Math.PI * j / around)))
  const toes = [-1, 0, 1].map(i => inlaid(look.light, (u, v) =>
    at(i * nails.turn + nails.wide * u, nails.y + nails.tall * v, 0.001 + 0.0055 * Math.sqrt(Math.max(0, 1 - 0.96 * (u * u + v * v)))), 24))
  return { limb, toes }
}

const arm: SpeciesKit['arm'] = (look, s) => {
  const H = look.height
  const { limb, toes } = column(look, [
    [-0.225, 0.02, 0.022, 0.05], [-0.222, 0.045, 0.049, 0.049], [-0.212, 0.06, 0.066, 0.047], [-0.194, 0.067, 0.074, 0.043],
    [-0.172, 0.066, 0.072, 0.037], [-0.148, 0.061, 0.065, 0.029], [-0.12, 0.057, 0.06, 0.02], [-0.085, 0.057, 0.059, 0.011],
    [-0.045, 0.058, 0.061, 0.004], [-0.005, 0.054, 0.059, 0], [0.024, 0.044, 0.05, 0], [0.042, 0.029, 0.034, 0], [0.051, 0.011, 0.012, 0],
  ], [-0.132], { y: -0.196, tall: 0.0165, wide: 0.24, turn: 0.62 })
  for (const g of [limb, ...toes]) g.rotateZ(s * ARM_ANGLE).scale(H, H, H)
  return { outlined: [limb], plain: toes }
}

const leg: NonNullable<SpeciesKit['leg']> = (look, s) => {
  const { height: H, chub = 1 } = look
  const hip = s * 0.087 * (1 + 0.7 * (chub - 1))
  const { limb, toes } = column(look, [
    [0, 0.066, 0.076, 0.012], [0.003, 0.077, 0.088, 0.013], [0.012, 0.085, 0.097, 0.014], [0.03, 0.088, 0.1, 0.014],
    [0.05, 0.085, 0.095, 0.012], [0.072, 0.077, 0.084, 0.007], [0.098, 0.072, 0.077, 0.002], [0.13, 0.073, 0.079, 0],
    [0.164, 0.077, 0.083, 0], [0.197, 0.078, 0.085, 0], [0.224, 0.069, 0.076, 0], [0.247, 0.05, 0.056, 0], [0.26, 0.021, 0.024, 0],
  ], [0.1, 0.119], { y: 0.03, tall: 0.0215, wide: 0.24, turn: 0.6 })
  const sole = P.sphere(1, mix(look.fur, look.ear ?? look.light, 0.55), { at: [0, 0, 0.012], scale: [0.052, 0.003, 0.06] }, 24)
  const plain = [...toes, sole]
  for (const g of [limb, ...plain]) g.scale(1 + 0.5 * (chub - 1), 1, 1).translate(hip, 0, 0).scale(H, H, H)
  return { outlined: [limb], plain, pivot: [hip * H, 0.23 * H, 0.064 * H] }
}

// A thin rope that swings out to one side, with a soft brush on the end.
function tail(look: Look, round: V3) {
  const H = look.height
  const back = -0.118 * round[2]
  const root: V3 = [0, 0.262, back]
  const curve = new CatmullRomCurve3([root, [0.04, 0.215, back - 0.06], [0.1, 0.18, back - 0.085], [0.165, 0.185, back - 0.09]].map(p => new Vector3(...p as V3)))
  const parts = [bake(new TubeGeometry(curve, 24, 0.013, 12), look.fur, {}, true)]
  const [x, y, z] = curve.getPoint(1).toArray()
  for (const [dy, dz, w] of [[0.045, 0, 0.026], [0.012, 0.014, 0.022], [0.075, -0.01, 0.02]]) {
    parts.push(lock(look.dark, [[x - 0.012, y - 0.002, z], [x + 0.025, y + 0.005 + dy * 0.2, z + dz], [x + 0.055, y + dy * 0.7, z + dz], [x + 0.068, y + dy * 1.25, z + dz]], w, w))
  }
  for (const g of parts) g.scale(H, H, H)
  return { tail: parts, tailRoot: root.map(v => v * H) as V3 }
}

export const elephantKit: SpeciesKit = {
  frame: elephantFrame,
  body(look, round) {
    const plain = look.outfit ? [] : [bellyPatch(look.height, round, mix(look.fur, look.light, 0.62), 0.318, 0.104, 0.138)]
    const H = look.height
    const { outlined } = roundCoat.body(look, round)
    // A little shade under the chin.
    for (const g of outlined) tint(g, (_x, y) => new Color(look.fur).multiplyScalar(1 - 0.2 * smoothstep(y / H, 0.43, 0.54)))
    return { outlined, plain, ...tail(look, round) }
  },
  arm,
  leg,
  head,
  clothes: roundClothes('elephant'),
  highBrow: true,
  mouthTilt: () => ({ talk: 0.3 }),
  lips: 'pony',
  walkStyle: 'heavy',
}
