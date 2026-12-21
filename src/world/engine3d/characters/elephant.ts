// The vet's baby elephant. Face parts are in head radii, centred on the skull.
import { Color, Vector3 } from 'three'
import { P, sculpt, type V3 } from '../geo'
import type { SpeciesKit } from './kit'
import type { Look } from './look'
import { skin } from './otter'
import { ARM_ANGLE } from './roundBody'
import { coatRadius, roundCoat } from './roundCoat'

// The clinic uses the same tip for the sniffle, the tissue and the trunk shower.
export const TRUNK_TIP = { y: -0.235, z: 1.62 }
const tipTilt = -0.61
const bell = (x: number) => Math.exp(-x * x)
const width = (y: number) => 0.98 + 0.12 * bell((y + 0.36) / 0.35)
const depth = (y: number) => 1 + 0.145 * bell((y + 0.61) / 0.39)
const front = (x: number, y: number) => depth(y) * Math.sqrt(Math.max(0, 1 - y * y - (x / width(y)) ** 2))

// Sweep from the back of the skull towards the bridge, then continue the same
// rings along the trunk. Tilt each section into the bend and flare the tip.
function skull({ fur, ear = fur, blush }: Look) {
  const ring = (y: number, z: number, r: number, tilt: number, flat = 1) =>
    Array.from({ length: 56 }, (_, i) => {
      const a = Math.PI * i / 28
      const h = r * flat * Math.cos(a)
      return new Vector3(r * Math.sin(a), y + h * Math.cos(tilt), z + h * Math.sin(tilt))
    })
  const pitch = Math.asin(0.16)
  const rings = Array.from({ length: 34 }, (_, i) => {
    const angle = Math.PI - (i + 1) * (Math.PI - 0.42) / 34
    const z = Math.cos(angle)
    const row = ring(-0.16 * z, Math.cos(pitch) * z, Math.sin(angle), pitch)
    for (const p of row) {
      p.x *= width(p.y)
      p.z *= depth(p.y)
    }
    return row
  })
  rings.push(
    ring(-0.159, 0.972, 0.336, 0.11),
    ring(-0.174, 1.022, 0.289, 0.15),
    ring(-0.201, 1.087, 0.249, 0.27),
    ring(-0.244, 1.169, 0.215, 0.39),
    ring(-0.293, 1.26, 0.187, 0.38),
    ring(-0.328, 1.35, 0.163, 0.22),
    ring(-0.337, 1.426, 0.144, -0.03),
    ring(-0.326, 1.492, 0.134, -0.28, 0.94),
    ring(-0.297, 1.549, 0.137, -0.47, 0.88),
    ring(-0.262, 1.592, 0.151, tipTilt, 0.86),
    ring(TRUNK_TIP.y, TRUNK_TIP.z, 0.151, tipTilt, 0.86),
  )
  const pink = new Color(ear)
  const coat = new Color()
  return skin(rings, ({ x, y, z }) => {
    const cheek = blush === false || z < 0 ? 0 : bell((Math.abs(x) - 0.64) / 0.17) * bell((y + 0.24) / 0.105)
    return coat.set(fur).lerp(pink, 0.66 * cheek)
  })
}

// Wider at the top, with a soft lobe and a rolled rim around the pink cup.
function fan({ fur, ear = fur }: Look, side: number) {
  const profile = [[0.38, -0.16], [0.76, -0.13], [0.94, -0.066], [1, 0.02],
    [0.99, 0.104], [0.94, 0.173], [0.86, 0.203], [0.79, 0.183], [0.75, 0.153],
    [0.75, 0.153], [0.66, 0.078], [0.5, 0.035], [0.28, 0.014]]
  const rings = profile.map(([r, z]) => Array.from({ length: 40 }, (_, i) => {
    const a = i * Math.PI / 20
    const v = r * Math.sin(a)
    const u = r * Math.cos(a) * (0.56 + 0.155 * v) + 0.105 * v
    return new Vector3(side * (1.046 + u), 0.18 + 0.806 * v - 0.075 * u, z - 0.09 - 0.41 * u + 0.21 * v * v)
  }))
  return skin(rings, (_, i) => i < 9 ? fur : ear)
}

function grin(R: number) {
  const lip = -0.608
  const z = front(0, lip)
  // The smile rises at both corners. Wrap it and the tongue onto the chin.
  const mouth = sculpt('#451B32', 36, p => {
    const x = p.x * 0.36
    const y = 0.114 * p.y + (0.13 - 0.06 * p.y) * p.x ** 2
    p.set(x, y, front(x, lip + y) - z + 0.012 * p.z + 0.005)
  })
  const tongue = sculpt('#F77C95', 24, p => {
    const x = 0.164 * p.x
    const y = -0.06 + 0.048 * p.y + 0.028 * p.x ** 2
    p.set(x, y, front(x, lip + y) - z + 0.012 * p.z + 0.014)
  })
  return { lip, z, rest: [mouth, tongue].map(g => g.scale(R, R, R)) }
}

export const elephantKit: SpeciesKit = {
  ...roundCoat,
  frame({ height: H, chub = 1 }, eye) {
    const R = H * 0.246
    const headY = 0.92 * R
    return {
      H, R, headY, shoulder: [0.128 * chub * H, 0.444 * H, 0.012 * H],
      eyeX: 0.493 * R * eye.spacing, eyeY: (eye.y + 0.012) * R, eyeSize: 0.213 * R, lift: 0,
      on: (x, y, lift = 0) => [x, headY + y, front(x / R, y / R) * R + lift],
      turnTo: x => [0, Math.asin(Math.max(-1, Math.min(1, x / R))), 0],
    }
  },
  head(look, { R, headY }, { hatted }) {
    const face = skull(look)
    const outlined = [face, fan(look, -1), fan(look, 1)]
    const { y, z } = TRUNK_TIP
    const plain = [P.sphere(1, look.ear ?? look.light, { at: [0, y, z], rot: [tipTilt, 0, 0], scale: [0.152, 0.13, 0.04] }, 24)]
    for (const s of [-1, 1]) {
      plain.push(P.sphere(1, '#995768', { scale: [0.037, 0.055, 0.012] }, 16)
        .translate(s * 0.06, 0, 0.033).rotateX(tipTilt).translate(0, y, z))
    }
    if (!hatted) for (const s of [-1, 1]) {
      outlined.push(sculpt(look.dark, 18, p => {
        const t = (1 + p.y) / 2
        const r = 0.057 * (1.4 - t)
        p.set(0.056 * s + p.x * r - 0.077 * t ** 3, 0.951 + (0.165 + 0.029 * s) * t, 0.122 + p.z * r + 0.044 * t)
      }))
    }
    for (const g of [...outlined, ...plain]) g.scale(R, R, R).translate(0, headY, 0)
    const smile = grin(R)
    return { outlined, plain, eyesOn: [face], rest: smile.rest, mouth: [0, headY + smile.lip * R, smile.z * R] }
  },
  arm(look, s) {
    const { outlined } = roundCoat.arm(look, s)
    // Follow the shared paw's curve with the same three pale nails as the feet.
    const H = look.height
    const plain = [-1, 0, 1].map(i => P.sphere(1, look.light, {
      at: [i * 0.028, -0.2, 0.091 - Math.abs(i) * 0.01], rot: [0.64, i * 0.6, 0], scale: [0.012, 0.014, 0.008],
    }, 12).rotateZ(s * ARM_ANGLE).scale(H, H, H))
    for (const g of [...outlined, ...plain]) g.rotateZ(-s * 0.31).rotateX(-0.47).scale(1.09, 1, 1.12)
    return { outlined, plain }
  },
  tail({ height: H, fur, dark }) {
    const root: V3 = [0, 0.25 * H, -0.15 * H]
    const stem = sculpt(fur, 20, p => {
      const t = (1 - p.y) / 2
      p.set(0.009 * p.x, 0.26 - 0.106 * t, -0.134 - 0.13 * t ** 1.6 + 0.014 * p.z)
    })
    const tuft = P.sphere(0.025, dark, { at: [0, 0.151, -0.269], rot: [1.25, 0, 0], scale: [0.86, 1.45, 0.8] })
    return { root, parts: [stem, tuft].map(g => g.scale(H, H, H)) }
  },
  clothes: {
    scarf(_color, H, round) {
      const purple = '#7645B2'
      // Let the kerchief fall to a point over the chest.
      function fold(x: number, v: number, lift: number) {
        const a = 1.35 * x
        const y = 0.482 + 0.031 * v + 0.018 * Math.abs(x) - 0.032 * bell(x / 0.37) * (1 - v)
        const r = coatRadius(y) + 0.005 + lift
        return new Vector3(r * Math.sin(a), y, r * Math.cos(a))
      }
      const cloth = sculpt(purple, 40, p => p.copy(fold(p.x, p.y, 0.01 * p.z)))
      const band = P.torus(0.108, 0.028, purple, { at: [0, 0.497, 0], rot: [1.73, 0, 0] })
      const knot = P.sphere(0.03, purple, { at: [-0.108, 0.493, -0.055] })
      const end = sculpt(purple, 20, p => {
        const t = (1 - p.y) / 2
        p.set(-0.105 - 0.101 * t + 0.008 * p.x, 0.497 - 0.054 * t + 0.028 * p.x, -0.054 - 0.04 * t + 0.036 * p.z)
      })
      const dots = [[0, -0.56], [-0.28, -0.37], [0.28, -0.37], [-0.54, -0.47], [0.54, -0.47]].map(([x, v]) =>
        P.sphere(0.011, '#DB92E5', { at: fold(x, v, 0.009).toArray(), rot: [-0.48, 1.35 * x, 0], scale: [1, 1, 0.38] }, 12))
      return [cloth, band, knot, end, ...dots].map(g => g.scale(...round).scale(H, H, H))
    },
  },
}
