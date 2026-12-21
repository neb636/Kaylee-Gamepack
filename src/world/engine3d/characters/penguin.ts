// The flight attendant. The mask and crown share one surface, so the eyes and
// brows follow the cheeks and there's no ridge between them at the bill.
import { Color, MathUtils, Vector3 } from 'three'
import { P, sculpt, solidMix } from '../geo'
import type { SpeciesKit } from './kit'
import { skin } from './otter'
import { seaBirdBody, seaBirdWing } from './seaBird'

const width = (t: number) => 1 - 0.11 * t + 0.18 * t * t
const depth = (t: number) => 0.94 - 0.07 * t

const frame: SpeciesKit['frame'] = ({ height: H }, eye) => {
  const R = 0.254 * H, headY = 0.242 * H
  return {
    H, R, headY, shoulder: [0.193 * H, 0.485 * H, 0],
    eyeX: 0.45 * R * eye.spacing, eyeY: (0.055 + eye.y) * R, eyeSize: 0.211 * R, lift: 0,
    on(x, y, lift = 0) {
      const t = y / (0.94 * R)
      const z = depth(t) * Math.sqrt(Math.max(0, 1 - t * t - (x / (width(t) * R)) ** 2))
      return [x, headY + y, (0.07 + z) * R + lift]
    },
    turnTo: x => [0, Math.asin(MathUtils.clamp(x / R, -1, 1)), 0],
  }
}

const head: SpeciesKit['head'] = ({ fur, light, blush }, { R, headY, on }) => {
  // Trace each half of the mask around a latitude, from the bridge out
  // past the cheek. Double the two edges for a clean change of colour.
  // Shorter intervals at the top of the arches keep both curves round.
  const latitudes = Array.from({ length: 41 }, (_, i) => Math.sin((i / 40 - 0.5) * 3.13))
  latitudes.splice(30, 1, 0.675, 0.697, 0.705, 0.707)
  const rings = latitudes.map(t => {
    const radius = Math.sqrt(1 - t * t)
    const arch = Math.sqrt(Math.max(0, 1 - (Math.max(0, t) / 0.707) ** 2))
    const bridge = 0.155 * MathUtils.smoothstep(t, -0.23, 0.08)
    const inner = 0.62 + (bridge - 0.62) * arch
    const outer = 0.62 + (0.44 + 0.29 * MathUtils.smoothstep(-t, 0, 0.7)) * arch
    const arc = (from: number, to: number, n: number) => Array.from({ length: n + 1 }, (_, j) => {
      const a = from + (to - from) * j / n
      return new Vector3(radius * width(t) * Math.sin(a), 0.94 * t, 0.07 + radius * depth(t) * Math.cos(a))
    })
    const half = [...arc(0, inner, 5), ...arc(inner, outer, 14), ...arc(outer, Math.PI, 18)]
    return [...half, ...half.slice().reverse().map(p => new Vector3(-p.x, p.y, p.z))]
  })
  const cheek = new Color(), rose = new Color('#FFABAB')
  const skull = skin(rings, (p, _, j) => {
    const k = Math.min(j, rings[0].length - 1 - j)
    if (k < 6 || k > 20) return fur
    if (blush === false) return light
    const d = ((Math.abs(p.x) - 0.65) / 0.24) ** 2 + ((p.y + 0.24) / 0.15) ** 2
    return cheek.set(light).lerp(rose, 0.39 * (1 - MathUtils.smoothstep(d, 0, 1)))
  })
  return { outlined: [skull.scale(R, R, R).translate(0, headY, 0)], mouth: on(0, -0.3 * R, -0.055 * R) }
}

// Sweep sections across the smile. The upper bill peaks at the bridge,
// the lower lip curves under it and the dark inner edge stays on the hinge.
const beak: SpeciesKit['beak'] = ({ dark }, R, bag) => {
  const bill = (upper: boolean) => {
    const profile = upper
      ? [[-0.11, 0], [-0.09, 0.16], [0.04, 0.22], [0.17, 0.16], [0.29, 0.06], [0.3, 0.021], [0.27, 0.004], [0.22, -0.006]]
      : [[-0.12, 0], [-0.1, -0.12], [0.03, -0.15], [0.17, -0.13], [0.25, -0.071], [0.271, -0.034], [0.26, -0.017], [0.22, -0.013]]
    const rings = Array.from({ length: 33 }, (_, i) => {
      const a = (i / 32 - 0.5) * 3.13
      const x = Math.sin(a), w = Math.cos(a)
      const smile = 0.075 * x * x - 0.027 + 0.016 * w ** 16
      return profile.map(([z, y]) => new Vector3(0.365 * x, smile + y * (upper ? 0.78 * w ** 6 + 0.22 * w : w ** 1.6), z * w - 0.028 * x * x))
    })
    return skin(rings, (_, _i, j) => j === 7 ? '#773532' : dark).scale(R, R, R)
  }
  const nostrils = [-1, 1].map(s => P.sphere(0.013 * R, '#954624', {
    at: [s * 0.088 * R, 0.129 * R, 0.155 * R], rot: [-0.6, s * 0.46, 0], scale: [0.85, 1.38, 0.65],
  }, 10))
  // The back of the mouth sits under the upper lip. Taper it into the
  // corners so there's no patch of white cheek between the open halves.
  const throat = sculpt('#68223B', 32, p => {
    const w = 1 - p.y * p.y
    p.set(0.35 * p.y, 0.047 - 0.09 * w + 0.063 * w * p.z, 0.136 * w + 0.047 * p.x)
  }, { scale: [R, R, R] })
  const top = solidMix([bill(true)], [throat, ...nostrils], bag)
  const bottom = solidMix([bill(false)], [], bag)
  return {
    top, bottom, k: 0,
    open(k) {
      this.k = k
      top.rotation.x = -0.12 * k
      bottom.rotation.x = 0.46 * k
    },
  }
}

export const penguinKit: SpeciesKit = {
  frame, head, beak,
  body(look) {
    const parts = seaBirdBody(look, 21)
    parts[0].scale(0.81, 0.94, 0.83).translate(0, 0.022 * look.height, 0)
    for (const foot of parts.slice(1)) foot.scale(0.94, 1, 0.88)
    return { outlined: parts }
  },
  arm(look, side) {
    return { outlined: seaBirdWing(look, side).map(wing => wing.scale(1.06, 1.16, 0.96)) }
  },
  clothes: {
    scarf(color, H) {
      // A narrow neckerchief, knotted off-centre with two short folded ends.
      const collar = P.torus(0.176 * H, 0.032 * H, color, {
        at: [0, 0.535 * H, -0.008 * H], rot: [1.69, 0, 0], scale: [1, 1.03, 1],
      })
      const knot = P.sphere(0.039 * H, '#F76099', { at: [0.103 * H, 0.51 * H, 0.167 * H], scale: [1, 0.9, 0.84] })
      const ends = [-1, 1].map(s => sculpt(color, 22, p => {
        const t = (1 - p.y) / 2
        const x = 0.103 + s * 0.05 * t + p.x * (0.019 + 0.021 * t)
        const y = 0.51 - (s < 0 ? 0.142 : 0.102) * t
        const z = 0.195 + (s < 0 ? 0.087 : 0.065) * t - 0.033 * t * t - 2.55 * x * x
        p.set(x, y, z + 0.016 * p.z)
      }, { scale: [H, H, H] }))
      return [collar, knot, ...ends]
    },
  },
}
