// The shared black, brown and sun bear. Work in head radii from the middle of the cheeks.
// The shared coat is complete under the optional outfit, right down to the paws.
import { Color, MathUtils, Vector3 } from 'three'
import { P, sculpt, tint, type V3 } from '../geo'
import type { SpeciesKit } from './kit'
import type { Look } from './look'
import { skin } from './otter'
import { coatRadius, roundClothes, roundCoat } from './roundCoat'

const { smoothstep } = MathUtils
const bell = (x: number) => Math.exp(-x * x)

// Taper the cheeks underneath and roll the chin forward over the neckline.
const width = (t: number) => 0.987 - 0.132 * t + 0.105 * t ** 2 - 0.056 * Math.abs(t) ** 3
const depth = (t: number) => 0.824 - 0.055 * t + 0.106 * t ** 2 - 0.091 * t ** 3 + 0.136 * Math.max(-t, 0) ** 3
const halfHeight = 0.9
const chin = (t: number) => 0.19 * Math.max(-t, 0) ** 2
function front(x: number, y: number) {
  const t = y / halfHeight
  return chin(t) + depth(t) * Math.sqrt(Math.max(0, 1 - t * t - (x / width(t)) ** 2))
}

/** Map a point on the front of a unit sphere to the skull, for hair and decorations. */
export function bearHeadPoint(x: number, y: number) {
  const z = Math.sqrt(Math.max(0, 1 - x * x - y * y))
  return new Vector3(width(y) * x, halfHeight * y, depth(y) * z + chin(y))
}

// The rim rolls inward to a pink bowl. Double the ring at the colour change
// so the edge stays round and sharp in profile too.
function ear({ fur, light, ear = light }: Look, side: number) {
  const profile = [
    [0.05, -0.19], [0.15, -0.17], [0.23, -0.12], [0.277, -0.06], [0.288, 0],
    [0.28, 0.07], [0.25, 0.125], [0.208, 0.153], [0.175, 0.152], [0.151, 0.126],
    [0.151, 0.126], [0.14, 0.098], [0.112, 0.081], [0.067, 0.072], [0.02, 0.069],
  ]
  const rings = profile.map(([r, z]) => Array.from({ length: 48 }, (_, j) => {
    const a = j * Math.PI / 24
    return new Vector3(r * Math.cos(a), r * Math.sin(a), z)
  }))
  return skin(rings, (_, i) => i < 10 ? fur : ear)
    .rotateY(side * 0.43).translate(side * 0.7, 0.638, -0.128)
}

// An oval edge following the skull. The middle swells forward into two soft
// pads with a shallow groove beneath the nose and a dimple at either corner.
const mx = 0.418, my = 0.317, center = -0.331
function pad(x: number, y: number) {
  const r2 = (x / mx) ** 2 + ((y - center) / my) ** 2
  const groove = 0.027 * bell(x / 0.049) * bell((y + 0.328) / 0.11)
  const dimples = 0.018 * bell((Math.abs(x) - 0.293) / 0.039) * bell((y + 0.344) / 0.036)
  return front(x, y) + (0.147 - 0.122 * y) * Math.sqrt(Math.max(0, 1 - r2)) - groove - dimples
}

function muzzle(light: string) {
  const rings = Array.from({ length: 25 }, (_, i) => {
    const r = Math.sin((i + 1) * Math.PI / 50)
    return Array.from({ length: 64 }, (_, j) => {
      const a = j * Math.PI / 32
      const x = mx * r * Math.cos(a)
      const y = center + my * r * Math.sin(a)
      return new Vector3(x, y, pad(x, y) - (i === 24 ? 0.012 : 0))
    })
  })
  return skin(rings, (_, i) => new Color(light).multiplyScalar(1 - 0.16 * smoothstep(i, 19, 24)))
}

// A rounded triangle. Push the nostrils into its underside and shade the hollows.
function nose(dark: string) {
  const hollow = (x: number, y: number) => bell((Math.abs(x) - 0.46) / 0.198) * bell((y + 0.23 - 0.5 * (Math.abs(x) - 0.46)) / 0.298)
  const shade: number[] = []
  const n = sculpt(dark, 56, p => {
    const pit = hollow(p.x, p.y) * smoothstep(p.z, 0, 0.5)
    shade.push(1 - 0.97 * smoothstep(pit, 0, 0.77))
    p.set(0.176 * p.x * (1 + 0.17 * p.y), 0.125 * p.y + 0.014 * p.x ** 2,
      0.137 * (p.z - 0.36 * pit) + 0.03 * p.y)
  })
  return tint(n, (_x, _y, _z, i) => new Color(dark).multiplyScalar(shade[i])).translate(0, -0.177, 0.975)
}

const CAP = '#8FC9F5'
const CAP_DARK = '#6FB0E6'
const CAP_BILL = '#4485CC'

/** The cap's surface, `down` radians from the top of the skull and `turn` round it from the front. `size` 1 is the
 *  skull; the crown stands a little taller than it, so it reads as cloth with room inside. */
function capAt(down: number, turn: number, size: number) {
  const r = Math.sin(down)
  const y = Math.cos(down)
  return new Vector3(width(y) * r * Math.sin(turn), halfHeight * y, depth(y) * r * Math.cos(turn) + chin(y))
    .multiplyScalar(size).setY(halfHeight * y * size + (size > 1 ? 0.1 * smoothstep(y, 0.4, 1) : 0))
}
/** The cap's edge: above the brows in front, lower over the back of the head. */
const capRim = (turn: number) => 0.93 + 0.37 * (1 - Math.cos(turn)) / 2

/** A cap on the crown (the rig's `cap`), cut to this skull: the ears come out through the sides, the band is sewn to
 *  the crown and the bill grows out of the band, so nothing floats. */
const cap: SpeciesKit['cap'] = (_look, { R, headY }) => {
  const around = 96
  // How far down each ring is (0 the top, 1 the rim) and its size. The doubled ring is the band's crisp top edge;
  // the last few roll the rim under and into the skull.
  const rows: [number, number, string][] = Array.from({ length: 20 }, (_, i) => [0.82 * (i + 1) / 20, 1.06, CAP])
  rows.push([0.82, 1.063, CAP_DARK], [0.88, 1.06, CAP_DARK], [0.94, 1.05, CAP_DARK], [0.98, 1.035, CAP_DARK], [1, 1.015, CAP_DARK], [1.005, 0.97, CAP_DARK])
  const crown = skin(rows.map(([part, size]) => Array.from({ length: around }, (_, j) => {
    const turn = j / around * Math.PI * 2
    return capAt(part * capRim(turn), turn, size)
  })), (_, i) => rows[i][2])
  const button = P.sphere(0.08, CAP_DARK, { at: [0, capAt(0, 0, 1.06).y, 0], scale: [1, 0.5, 1] }, 24)
  // The bill: every section starts inside the band and ends in a rounded edge, dipping toward either side.
  const bill = skin(Array.from({ length: 49 }, (_, i) => {
    const a = Math.PI * (i / 48 - 0.5)
    const turn = 0.88 * Math.sin(a)
    const seam = capAt(0.94 * capRim(turn), turn, 1.02)
    return Array.from({ length: 24 }, (_, j) => {
      const angle = Math.PI * j / 12
      const reach = Math.cos(a) * (1 + Math.cos(angle)) / 2
      return new Vector3(
        seam.x * (1 + 0.12 * reach),
        seam.y - (0.1 + 0.16 * Math.sin(a) ** 2) * reach + 0.045 * Math.sin(angle) * Math.cos(a),
        seam.z - 0.05 + 0.54 * reach,
      )
    })
  }), () => CAP_BILL)
  return { outlined: [crown, button, bill].map(g => g.scale(R, R, R).translate(0, headY, 0)) }
}

const head: SpeciesKit['head'] = (look, { R, headY }, { hatted }) => {
  const { fur, dark, light } = look
  const skull = sculpt(fur, 64, p => p.set(width(p.y) * p.x, halfHeight * p.y, depth(p.y) * p.z + chin(p.y)))
  const outlined = [skull, muzzle(light), nose(dark), ear(look, -1), ear(look, 1)]
  if (!hatted) {
    // Two locks, swept back and to the same side.
    for (const [x, height, radius] of [[-0.083, 0.28, 0.137], [0.084, 0.21, 0.122]]) {
      outlined.push(sculpt(fur, 36, p => {
        const t = (1 + p.y) / 2
        const r = radius * (1.15 - 0.1 * t)
        p.set(x + 0.13 * t * t + r * p.x, 0.778 + height * t, 0.155 + p.z * r - 0.16 * t * t)
      }))
    }
  }
  for (const g of outlined) g.scale(R, R, R).translate(0, headY, 0)
  const lip = -0.423
  const z = pad(0, lip)
  const mouth: V3 = [0, headY + lip * R, z * R]
  const face = { outlined, eyesOn: [skull], mouth }
  if (look.open || look.smile === 'teeth') return { ...face, smile: 'rig' }

  // Both halves rise into the corners. Keep the join to the nose on the same
  // pivot so it gives way to the animated lips during speech and expressions.
  const smile = sculpt(dark, 56, p => {
    const x = 0.306 * p.x
    const y = lip + 0.008 * p.y + 0.115 * p.x ** 4 - 0.024 * (1 - bell(p.x / 0.213))
    p.set(x, y - lip, pad(x, y) - z + 0.006 * p.z + 0.002)
  })
  const seam = sculpt(dark, 24, p => {
    const y = -0.345 + 0.084 * p.y
    p.set(0.006 * p.x, y - lip, pad(0, y) - z + 0.007 * p.z + 0.002)
  })
  return { ...face, expressive: true, rest: [smile, seam].map(g => g.scale(R, R, R)) }
}

/** Shared by the rig and by riders who wave with one paw while holding on with the other. */
export const BEAR_WAVE = { lift: 1.38, flap: 0.26 }

export const bearKit: SpeciesKit = {
  frame({ height: H, chub = 1 }, eye) {
    const R = 0.2367 * H
    const headY = 0.202 * H
    return {
      H, R, headY, shoulder: [0.145 * H * chub, 0.469 * H, 0],
      eyeX: 0.396 * R * eye.spacing, eyeY: (0.108 + eye.y) * R, eyeSize: 0.178 * R, lift: 0,
      on: (x, y, lift = 0) => [x, headY + y, R * front(x / R, y / R) + lift],
      turnTo: x => [0, Math.asin(MathUtils.clamp(x / R, -1, 1)), 0],
    }
  },
  head, arm: roundCoat.arm, leg: roundCoat.leg,
  body({ height: H, fur }, round) {
    // The coat widens across the shoulders before curving up under the chin.
    const body = sculpt(fur, 48, p => {
      const y = 0.344 + 0.212 * p.y
      const r = coatRadius(y) / (Math.hypot(p.x, p.z) || 1)
      const shoulder = 1 + 0.29 * smoothstep(y, 0.445, 0.522)
      p.set(r * shoulder * p.x, y, r * p.z)
    }).scale(...round).scale(H, H, H)
    return { outlined: [body] }
  },
  tail({ height: H, fur, chub = 1 }) {
    const root: V3 = [0, 0.2 * H, -0.146 * H * chub]
    return { root, parts: [P.sphere(0.053 * H, fur, { at: root }, 36)] }
  },
  clothes: roundClothes('bear'),
  cap,
  lips: 'pony',
  wave: BEAR_WAVE,
  armLiftScale: 0.7,
}
