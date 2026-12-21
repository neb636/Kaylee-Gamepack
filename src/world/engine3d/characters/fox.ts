// Sculpted foxes share cupped ears and a sweeping white-tipped tail. Most have separate cheek puffs
// and a white snout. The village kit has one cream marking across her muzzle and cheeks.
// Head coordinates are in head radii R, the tail's in body heights H.
import { Color, MathUtils, Vector3, type BufferGeometry } from 'three'
import { P, placeMatrix, sculpt, type PartOpts, type V3 } from '../geo'
import type { SpeciesKit } from './kit'
import { roundCoat, roundClothes } from './roundCoat'
import { skin } from './otter'
import type { Frame } from './animal'
import type { Look } from './look'

/** How the head ball is squashed: a little wide (the same as the plain fox, so hats and glasses fit both). */
const HEAD: V3 = [1.1, 1, 1]
const NOSE = '#3A2A33'
/** Her puffy cheeks: a softer pink than the cast's blush, so they read as fur (Joy; her boys' are white, `Look.cheeks`). */
const CHEEK = '#FFB5C8'

/** A sculpted ball painted before it's placed: `tint` gives point `i` of the shaped ball another color (or null).
 *  (`shape` meets the points in the same order, so it can note things down for `tint`.) */
export function painted(color: string, seg: number, shape: (p: Vector3) => void, tint: (p: Vector3, i: number) => string | null, o: PartOpts) {
  const g = sculpt(color, seg, shape)
  const pos = g.attributes.position
  const rgb = g.attributes.color
  const p = new Vector3()
  const c = new Color()
  for (let i = 0; i < pos.count; i++) {
    const to = tint(p.fromBufferAttribute(pos, i), i)
    if (to) rgb.setXYZ(i, c.set(to).r, c.g, c.b)
  }
  return g.applyMatrix4(placeMatrix(o))
}

/** An ear's shape from a ball: wide low down, a point on top, thin, and cupped (its edges come forward). */
const earShape = (p: Vector3) => {
  const t = (p.y + 1) / 2
  p.x *= 1.12 - 0.86 * t ** 1.25
  p.z = p.z * 0.3 * (1 - 0.45 * t) + 0.3 * p.x * p.x
}

const bell = (x: number) => Math.exp(-x * x)
const CUB_WIDTH = 0.96
// Blend the round fox and the cub's flared cheeks at each height, including where the face details sit.
function width(y: number) {
  const cub = CUB_WIDTH * (1.02 + 0.185 * bell((y + 0.405) / 0.39) + 0.23 * bell((y + 0.86) / 0.35))
  return MathUtils.lerp(HEAD[0], cub, 0.5)
}
const snout = (x: number, y: number) => 0.22 * bell(x / 0.43) * bell((y + 0.36) / 0.31)
const front = (x: number, y: number) => Math.sqrt(Math.max(0, 1 - (x / width(y)) ** 2 - y * y)) + snout(x, y)

function maskedHead(look: Look, { R, headY }: Frame) {
  const at = (x: number, y: number, z: number): V3 => [R * x, headY + R * y, R * z]
  // Run one latitude along the cream edge. It lifts under the outer corners of the eyes,
  // then sweeps down behind the cheeks. Double that row for a clean color change.
  const rings: Vector3[][] = []
  const edge = 24
  for (let i = 1; i < 40; i++) {
    const ring = Array.from({ length: 96 }, (_, j) => {
      const turn = j * Math.PI / 48
      const side = Math.min(turn, 2 * Math.PI - turn)
      const seam = 1.855 - 0.089 * bell((side - 0.72) / 0.36) + 0.92 * MathUtils.smoothstep(side, 0.82, 1.95)
      const down = i <= edge ? seam * i / edge : seam + (Math.PI - seam) * (i - edge) / (40 - edge)
      const y = Math.cos(down)
      const x = Math.sin(down) * Math.sin(turn) * width(y)
      const z = Math.sin(down) * Math.cos(turn)
      return new Vector3(x, y, z + snout(x, y) * MathUtils.smoothstep(z, 0, 0.5))
    })
    rings.push(ring)
    if (i === edge) rings.push(ring)
  }
  const skull = skin(rings, (_, i) => i < edge ? look.fur : look.light)
  const main = [skull.scale(R, R, R).translate(0, headY, 0)]
  const plain: BufferGeometry[] = []
  const ear = 0.79 * R
  for (const s of [-1, 1]) {
    const rot: V3 = [-0.12, s * 0.3, -s * 0.38]
    main.push(painted(look.fur, 36, earShape, p => p.y > 0.61 ? look.dark : null,
      { at: at(s * 0.68 * CUB_WIDTH, 0.875, -0.1), rot, scale: [0.48 * ear, 0.64 * ear, 0.42 * ear] }))
    plain.push(sculpt(look.ear ?? look.light, 32, earShape,
      { at: at(s * 0.67 * CUB_WIDTH, 0.865, -0.029), rot, scale: [0.32 * ear, 0.48 * ear, 0.26 * ear] }))

    // A little raised oval of blush wraps around each cream cheek.
    if (look.blush !== false) plain.push(sculpt('#FF96A7', 24, p => {
      const x = s * 0.63 + 0.143 * p.x
      const y = -0.308 + 0.072 * p.y
      p.set(x, y, front(x, y) + 0.028 * p.z)
    }, { at: at(0, 0, 0), scale: [R, R, R] }))
  }
  const nose = front(0, -0.285)
  main.push(sculpt(NOSE, 24, p => { p.x *= 1 + 0.29 * p.y },
    { at: at(0, -0.285, nose), scale: [0.125 * R, 0.088 * R, 0.09 * R] }))
  plain.push(P.sphere(0.023 * R, '#D5B6B0', { at: at(-0.04, -0.248, nose + 0.077), scale: [1.5, 0.6, 0.4] }))

  // Follow the short muzzle back to the lifted corners of the smile.
  const lip = -0.49
  const z = front(0, lip)
  const smile = sculpt('#602733', 32, p => {
    const x = 0.17 * p.x
    const y = 0.022 * p.y + 0.088 * p.x ** 2
    p.set(x, y, front(x, lip + y) - z + 0.016 * p.z + 0.004)
  }, { scale: [R, R, R] })
  return { main, plain, mouth: at(0, lip, z), smile }
}

function forelock(look: Look, { R, headY }: Frame) {
  if (look.hairdo) return []
  return [-0.2, 0.05, 0.28].map((x, i) => P.sphere((0.24 - i * 0.03) * R, look.fur, { at: [x * R, headY + (0.82 - i * 0.06) * R, 0.48 * R] }))
}

export function foxHead(look: Look, f: Frame) {
  const { R, headY } = f
  const at = (x: number, y: number, z: number): V3 => [R * x, headY + R * y, R * z]
  const main: BufferGeometry[] = [P.sphere(R, look.fur, { at: at(0, 0, 0), scale: HEAD }, 44)]
  const plain: BufferGeometry[] = []
  // Inside the ears, a paler shade of the fur; the Arctic fox's short ears keep their own (pink) color, which shows on
  // its white winter coat.
  const inner = look.ears === 'short' && look.ear ? look.ear : '#' + new Color(look.fur).lerp(new Color('#FFFFFF'), 0.45).getHexString()
  for (const s of [-1, 1]) {
    // Pointed ears set wide and leaning out.
    const lean: V3 = [-0.12, s * 0.3, -s * 0.34]
    // (Short ears, the Arctic fox's, keep their size across but stand lower: they keep the heat in.)
    const tall = look.ears === 'short' ? 0.62 : 1
    main.push(sculpt(look.fur, 36, earShape, { at: at(s * 0.64, 0.9 - 0.54 * (1 - tall) * 0.6, -0.1), rot: lean, scale: [0.4 * R, 0.54 * tall * R, 0.4 * R] }))
    plain.push(sculpt(inner, 28, earShape, { at: at(s * 0.628, 0.83 - 0.54 * (1 - tall) * 0.6, -0.02), rot: lean, scale: [0.23 * R, 0.36 * tall * R, 0.24 * R] }))
    // A puffy pink cheek: a low soft mound lying on the face (turned to face out where it sits), a little way out
    // from the snout. Much flatter than the plain fox's cheek balls, and it is her blush too.
    const n: V3 = [s * 0.5, -0.43, 0.75]
    const r = 0.25
    main.push(P.sphere(r * R, look.cheeks === 'white' ? look.light : CHEEK, { at: at(s * 0.63 - n[0] * 0.2 * r, -0.43 - n[1] * 0.2 * r, 0.665 - n[2] * 0.2 * r), rot: [0.52, s * 0.6, 0], scale: [0.98, 0.95, 0.42] }, 32))
  }
  // The snout: it narrows toward the nose and tips up a little at the end.
  main.push(sculpt(look.light, 32, (p) => {
    const t = (p.z + 1) / 2
    p.x *= 1.15 - 0.3 * t
    p.y = p.y * (1.05 - 0.3 * t) + 0.12 * t * t
  }, { at: at(0, -0.38, 0.72), scale: [0.4 * R, 0.27 * R, 0.44 * R] }))
  // A little rounded nose with a shine.
  main.push(sculpt(NOSE, 20, (p) => {
    p.x *= 1 + 0.25 * p.y
  }, { at: at(0, -0.235, 1.105), scale: [0.115 * R, 0.08 * R, 0.085 * R] }))
  plain.push(P.sphere(0.026 * R, '#B9A9C0', { at: at(-0.04, -0.195, 1.175), scale: [1.5, 0.6, 0.4] }))
  main.push(...forelock(look, f))
  return { main, plain, mouth: at(0, -0.5, 1.03) }
}

/** The tail: thin where it leaves the body, big and bushy, a point at the end; its tip is white, with a ragged edge. */
export function foxTail(look: Look, root: V3) {
  const H = look.height
  // It sweeps back and out to her left (our right, seen from the front) and curls up, clear of her hair.
  const middle = (t: number, out = new Vector3()) => out.set(0.03 + 0.3 * Math.sin(t * 1.35), -0.04 * Math.sin(t * Math.PI) + 0.34 * t ** 1.7, -0.02 - 0.2 * Math.sin(t * 1.9))
  const c = new Vector3()
  const ahead = new Vector3()
  const a = new Vector3()
  const b = new Vector3()
  const up = new Vector3(0, 1, 0)
  /** How far along the tail each point is, pushed back and forth round it: the ragged edge of the white tip. */
  const along: number[] = []
  return painted(look.fur, 40, (p) => {
    const t = (p.y + 1) / 2
    middle(t, c)
    ahead.copy(middle(Math.min(1, t + 0.02), a)).sub(middle(Math.max(0, t - 0.02), b)).normalize()
    a.crossVectors(ahead, up).normalize()
    b.crossVectors(a, ahead).normalize()
    // (The ball's own roundness, made fatter in the middle and thin at the root.)
    const round = Math.max(1e-4, 1 - p.y * p.y) ** -0.12
    const r = (0.035 + 0.095 * Math.sin(Math.PI * t ** 0.8) ** 0.8) * round
    const x = p.x * r, z = p.z * r
    along.push(t - 0.045 * Math.sin(Math.atan2(p.z, p.x) * 5))
    p.set(c.x + a.x * x + b.x * z, c.y + a.y * x + b.y * z, c.z + a.z * x + b.z * z)
  }, (_, i) => (along[i] > 0.7 ? look.light : null), { at: root, scale: [H, H, H] })
}

export const foxCubKit: SpeciesKit = {
  frame({ height: H, chub = 1 }, eye) {
    const R = 0.23 * H
    const headY = 0.92 * R
    return {
      H, R, headY, shoulder: [0.155 * H * chub, 0.47 * H, 0],
      eyeX: 0.45 * R * eye.spacing, eyeY: (eye.y + 0.05) * R, eyeSize: 0.21 * R, lift: 0,
      on: (x, y, lift = 0) => [x, headY + y, front(x / R, y / R) * R + lift],
      turnTo: x => [0, Math.asin(MathUtils.clamp(x / R, -1, 1)), 0],
    }
  },
  head(look, f) {
    const { main, plain, mouth, smile } = maskedHead(look, f)
    main.push(...forelock(look, f))
    if (look.open || look.smile) return { outlined: main, plain, mouth, smile: 'rig' }
    return { outlined: main, plain, mouth, rest: [smile], expressive: true }
  },
  ...roundCoat,
  tail(look) {
    const H = look.height
    const root: V3 = [0.02 * H, 0.25 * H, -0.12 * H]
    return { root, parts: [foxTail(look, root)] }
  },
  clothes: roundClothes('fox'),
}
