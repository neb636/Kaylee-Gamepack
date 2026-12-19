import { Vector3 } from 'three'
import { P, sculpt, type V3 } from '../geo'
import type { SpeciesKit } from './kit'
import type { Look } from './look'
import { skin } from './otter'
import { bellyPatch, roundClothes, roundCoat } from './roundCoat'

// Both monkeys wag the same curl from the base of the spine.
export function monkeyTail(look: Look) {
  const H = look.height
  const tail = []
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
  for (let i = 0; i < curl.length - 1; i++) {
    const [y0, z0, r0] = curl[i]
    const [y1, z1] = curl[i + 1]
    const len = Math.hypot(y1 - y0, z1 - z0) * H
    tail.push(P.capsule(r0 * H, len, look.fur, { at: [0, ((y0 + y1) / 2) * H, ((z0 + z1) / 2) * H], rot: [Math.atan2(z1 - z0, y1 - y0), 0, 0] }))
  }
  return tail
}

// Grow rings from the middle of the face to the back of the head. The first
// few follow the heart, so the colour line is sharp even around the brow dip.
function maskedHead(look: Look) {
  const rings: Vector3[][] = []
  const axis = new Vector3(1, 0, 0)
  const edge = 10
  for (let i = 1; i < 34; i++) {
    const ring = Array.from({ length: 64 }, (_, j) => {
      const a = j * Math.PI / 32
      const side = Math.min(a, 2 * Math.PI - a)
      const seam = 0.82 - 0.38 * Math.exp(-2.6 * side) + 0.09 * Math.sin(side * 1.5)
      const d = i <= edge ? seam * i / edge : seam + (Math.PI - seam) * (i - edge) / (34 - edge)
      const p = new Vector3(Math.sin(a) * Math.sin(d), Math.cos(a) * Math.sin(d), Math.cos(d))
      p.applyAxisAngle(axis, 0.18)
      p.x *= 1.06 - 0.09 * p.y
      return p
    })
    rings.push(ring)
    if (i === edge) rings.push(ring)
  }
  return skin(rings, (_, i) => i < edge ? look.light : look.fur)
}

// Turn the rim back into a deep pink bowl, with a pale band of fur inside.
function ear(look: Look) {
  const profile = [
    [0.08, -0.18], [0.24, -0.15], [0.34, -0.09], [0.39, 0], [0.38, 0.09],
    [0.34, 0.15], [0.30, 0.16], [0.26, 0.145], [0.21, 0.10], [0.16, 0.04], [0.09, 0.01],
  ]
  const rings = profile.map(([r, z]) => Array.from({ length: 32 }, (_, j) => {
    const a = j * Math.PI / 16
    return new Vector3(r * Math.sin(a), 1.09 * r * Math.cos(a), z)
  }))
  return skin(rings, (_, i) => i < 5 ? '#C7854B' : i < 8 ? look.light : look.ear ?? look.light)
}

export const monkeyKit: SpeciesKit = {
  ...roundCoat,
  clothes: roundClothes('monkey'),
  body(look, round) {
    const H = look.height
    return {
      ...roundCoat.body(look, round),
      plain: look.outfit ? [] : [bellyPatch(H, round, look.light, 0.34, 0.1, 0.136).translate(0, 0, 0.001 * H)],
      tail: monkeyTail(look),
      tailRoot: [0, 0.2 * H, -0.15 * H * round[2]],
    }
  },
  head(look, { R, headY }) {
    const at = (x: number, y: number, z: number): V3 => [x * R, headY + y * R, z * R]
    const skull = maskedHead(look).scale(R, R, R).translate(0, headY, 0)
    const outlined = [skull]
    const plain = []
    for (const s of [-1, 1]) {
      outlined.push(ear(look).rotateY(s * 0.24).scale(R, R, R).translate(...at(s * 1.12, -0.06, 0)))
    }

    // A wide ivory muzzle. Trace the mouth along its surface all the way to
    // the turned-up corners, so it stays in contact in profile.
    const front = (x: number, y: number) => 0.765 + 0.38 * Math.sqrt(1 - (x / 0.63) ** 2 - ((y + 0.475) / 0.39) ** 2)
    outlined.push(P.sphere(R, '#FFF5E7', { at: at(0, -0.475, 0.765), scale: [0.63, 0.39, 0.38] }, 40))
    const nose = front(0, -0.17)
    plain.push(sculpt('#CE8073', 24, p => { p.x *= 1 + 0.5 * p.y },
      { at: at(0, -0.17, nose), scale: [0.15 * R, 0.08 * R, 0.078 * R] }))
    for (const s of [-1, 1]) {
      plain.push(P.sphere(R, look.dark, { at: at(s * 0.079, -0.177, nose + 0.059),
        rot: [0, s * 0.3, s * 0.59], scale: [0.041, 0.024, 0.017] }, 16))
    }

    const lip = -0.45
    const z = front(0, lip)
    const mouth = at(0, lip, z)
    const face = { outlined, plain, eyesOn: [skull], mouth }
    if (look.open || look.smile) return { ...face, smile: 'rig' }
    plain.push(sculpt('#AC7062', 16, p => {
      const y = lip + 0.12 * (1 + p.y)
      p.set(0.007 * p.x, y, front(0, y) + 0.006 * p.z + 0.004)
    }, { at: at(0, 0, 0), scale: [R, R, R] }))
    const smile = sculpt('#69313A', 32, p => {
      const x = 0.365 * p.x
      const y = 0.013 * p.y - 0.045 * Math.sin(2.55 * p.x) ** 2
      p.set(x, y, front(x, lip + y) - z + 0.012 * p.z + 0.004)
    }, { scale: [R, R, R] })
    return { ...face, rest: [smile], expressive: true }
  },
}
