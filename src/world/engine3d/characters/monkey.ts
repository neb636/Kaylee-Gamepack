// The coach's face. Coordinates are head radii from the middle of the head, looking along +z.
import { CatmullRomCurve3, Vector3 } from 'three'
import { P, sculpt, type V3 } from '../geo'
import type { SpeciesKit } from './kit'
import type { Look } from './look'
import { skin } from './otter'
import { roundClothes, roundCoat } from './roundCoat'

const bell = (v: number) => Math.exp(-v * v)
const width = (y: number) => 1.02 + 0.135 * bell((y + 0.45) / 0.41)
function muzzle(x: number, y: number) {
  const cheek = 0.16 * bell((Math.abs(x) - 0.47) / 0.32) * bell((y + 0.37) / 0.26)
  const nose = 0.115 * bell(x / 0.18) * bell((y + 0.19) / 0.12)
  return cheek + nose + 0.18 * bell(x / 0.47) * bell((y + 0.4) / 0.38)
}
const front = (x: number, y: number) => Math.sqrt(1 - (x / width(y)) ** 2 - y * y) + muzzle(x, y)

function skull(look: Look) {
  // The outline on the unit sphere, from the widow's peak round one cheek to the chin.
  const side = [[0.13, 0.47], [0.34, 0.53], [0.55, 0.47], [0.68, 0.28], [0.69, 0.05],
    [0.61, -0.15], [0.71, -0.24], [0.73, -0.41], [0.61, -0.61], [0.32, -0.78]]
  const edge = [[0, 0.35], ...side, [0, -0.86], ...[...side].reverse().map(([x, y]) => [-x, y])]
  const curve = new CatmullRomCurve3(edge.map(([x, y]) => new Vector3(x, y, 0)), true)
  const rays = curve.getPoints(88).slice(0, -1).map(p => ({ angle: Math.asin(p.length()), dir: p.normalize() }))
  // Sweep from the nose to the back. Double the seam so the two colours meet on one smooth surface.
  const rings: Vector3[][] = []
  const seam = 18
  for (let i = 1; i < 42; i++) {
    const ring = rays.map(({ angle, dir }) => {
      const a = i <= seam ? angle * i / seam : angle + (Math.PI - angle) * (i - seam) / (42 - seam)
      const y = dir.y * Math.sin(a)
      const x = dir.x * Math.sin(a) * width(y)
      const z = Math.cos(a)
      return new Vector3(x, y, z + muzzle(x, y) * Math.min(1, Math.max(0, z * 3)))
    })
    rings.push(ring)
    if (i === seam) rings.push(ring)
  }
  return skin(rings, (_, i) => i < seam ? look.light : look.fur)
}

// A rolled outer rim and a recessed peach cup, all one surface.
function ear(look: Look) {
  const profile = [[0.1, -0.09], [0.26, -0.04], [0.26, -0.04], [0.46, 0.04], [0.68, 0.16], [0.73, 0.29], [0.76, 0.32],
    [0.76, 0.32], [0.9, 0.33], [0.97, 0.24], [1, 0.06], [0.96, -0.15], [0.78, -0.32], [0.42, -0.44], [0.1, -0.48]]
  const rings = profile.map(([r, z]) => Array.from({ length: 32 }, (_, j) => {
    const a = Math.PI * j / 16
    return new Vector3(0.403 * r * Math.cos(a), 0.45 * r * Math.sin(a), 0.42 * z)
  }))
  return skin(rings, (_, i) => i < 2 ? look.dark : i < 7 ? look.ear ?? look.light : look.fur)
}

const lip = -0.385
function grin(R: number) {
  // Turn the corners up, and fit all three layers to the round of the muzzle.
  const patch = (color: string, w: number, y0: number, h: number, bend: number, lift: number) =>
    sculpt(color, 32, p => {
      const x = w * p.x
      const y = y0 + h * p.y * (1 - 0.32 * p.x ** 2) + bend * p.x ** 2
      p.set(x, y, front(x, lip + y) - front(0, lip) + lift + 0.01 * p.z)
    }).scale(R, R, R)
  return [
    patch('#501A24', 0.345, -0.104, 0.115, 0.139, 0.012),
    patch('#FF827D', 0.157, -0.165, 0.05, 0.003, 0.025),
    patch('#FFF9E8', 0.15, -0.01, 0.03, 0.014, 0.026),
  ]
}

export const monkeyKit: SpeciesKit = {
  ...roundCoat,
  clothes: roundClothes('monkey'),
  tail: monkeyTail,
  head(look, { R, headY }) {
    const head = skull(look).scale(R, R, R).translate(0, headY, 0)
    const outlined = [head]
    const plain = []
    for (const s of [-1, 1]) {
      outlined.push(ear(look).rotateY(s * 0.48).scale(R, R, R).translate(s * 1.08 * R, headY - 0.11 * R, 0))
      const spot = (color: string, x0: number, y0: number, w: number, h: number, slope: number) =>
        sculpt(color, 20, p => {
          const x = s * x0 + w * p.x
          const y = y0 + h * p.y + s * slope * p.x
          p.set(x, y, front(x, y) + 0.016 * p.z)
        }).scale(R, R, R).translate(0, headY, 0)
      plain.push(spot(look.dark, 0.082, -0.197, 0.035, 0.022, 0.012))
      if (look.blush !== false) plain.push(spot('#FF9284', 0.56, -0.315, 0.123, 0.062, 0.012))
    }
    const mouth: V3 = [0, headY + lip * R, front(0, lip) * R]
    return { outlined, plain, eyesOn: [head], mouth, rest: look.open ? grin(R) : undefined, smile: look.open ? undefined : 'rig' }
  },
  voice(look, { mouth }) {
    if (!look.open) return
    // Keep the upper lip still as the jaw drops.
    return level => mouth.scale.set(1 - 0.035 * level, 1 + 0.31 * level, 1 + 0.31 * level)
  },
}

export function monkeyTail(look: Look) {
  const { height: H, chub = 1 } = look
  const tail = []
  // A long tail that curls up behind (it wags from its root).
  const root: V3 = [0, 0.2 * H, -0.15 * H * (1 + (chub - 1) * 0.8)]
  const curl: [number, number, number][] = [
    [0.2, -0.13, 0.034],
    [0.17, -0.22, 0.032],
    [0.16, -0.3, 0.03],
    [0.2, -0.37, 0.029],
    [0.28, -0.41, 0.028],
    [0.37, -0.4, 0.027],
    [0.43, -0.35, 0.026],
    [0.44, -0.29, 0.026],
    [0.4, -0.26, 0.026],
  ]
  // Taper the tail by joining successively smaller capsules.
  for (let i = 0; i < curl.length - 1; i++) {
    const [y0, z0, r0] = curl[i]
    const [y1, z1] = curl[i + 1]
    const len = Math.hypot(y1 - y0, z1 - z0) * H
    tail.push(P.capsule(r0 * H, len, look.fur, { at: [0, ((y0 + y1) / 2) * H, ((z0 + z1) / 2) * H], rot: [Math.atan2(z1 - z0, y1 - y0), 0, 0] }))
  }
  return { root, parts: tail }
}
