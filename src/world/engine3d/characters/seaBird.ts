// The penguins and Arctic tern have short legs, wings and a much lower chest
// than the walking animals. Keep their own gait and fit the shoulders to the breast.
import { Vector3, type BufferGeometry } from 'three'
import { P, sculpt, type V3 } from '../geo'
import { beginLeg } from './legs'
import type { Look } from './look'
import { skin } from './otter'
import { turned } from './roundBody'

export function seaBirdBody(look: Look) {
  const { height: H, fur, light, dark } = look
  const penguin = look.species === 'penguin'
  // Run rings from the back to the breast. A second ring at the bib edge
  // gives a clean colour boundary on one skin, even above the feet.
  const rings = Array.from({ length: 33 }, (_, i) => {
    const angle = (i + 0.1) / 32.2 * Math.PI
    return Array.from({ length: 40 }, (_, j) => {
      const a = j * Math.PI / 20
      const y = Math.sin(angle) * Math.cos(a)
      const x = Math.sin(angle) * Math.sin(a)
      const z = -Math.cos(angle)
      const w = 1 - 0.16 * y
      return penguin
        ? new Vector3(0.308 * x * w, 0.33 + 0.315 * y, 0.294 * z * w - 0.025 * y)
        : new Vector3(0.17 * x * w, 0.36 + 0.207 * y, 0.18 * z * w - 0.008 - 0.026 * y)
    })
  })
  const edge = penguin ? 23 : 18
  rings.splice(edge, 0, rings[edge])
  const parts: BufferGeometry[] = [skin(rings, (_, i) => i <= edge ? fur : light).scale(H, H, H)]
  for (const side of [-1, 1]) {
    const endLeg = beginLeg(side, parts)
    const x = side * (penguin ? 0.102 : 0.07)
    if (!penguin) {
      parts.push(turned(dark, [[0, 0.011], [0.022, 0.016], [0.018, 0.072], [0.023, 0.091],
        [0.021, 0.11], [0.029, 0.18], [0, 0.208]]).translate(x, 0, 0).scale(H, H, H))
    }
    // Fan the web out at the toes, with two shallow scallops and a flat sole.
    parts.push(sculpt(dark, 36, p => {
      const fan = 1 + 0.38 * p.z
      const notch = Math.exp(-(((Math.abs(p.x) - 0.36) / 0.13) ** 2)) * Math.max(0, p.z)
      const z = p.z - 0.13 * notch
      p.set(p.x * fan, Math.max(-0.58, p.y) + 0.58, z)
    }, { at: [x * H, 0, (penguin ? 0.115 : 0.027) * H], rot: [0, side * 0.17, 0],
      scale: penguin ? [0.091 * H, 0.047 * H, 0.14 * H] : [0.052 * H, 0.022 * H, 0.076 * H] }))
    endLeg()
  }
  // Soft tips of down along the sides of the emperor chick.
  if (penguin && look.cap) {
    for (const side of [-1, 1]) for (const a of [0.96, 1.32, 1.68, 2.04, 2.4]) {
      parts.push(sculpt(fur, 16, p => {
        const t = (1 - p.y) / 2
        const r = 0.304 - 0.035 * t + 0.036 * p.z
        p.set(side * r * Math.sin(a) + 0.054 * p.x * Math.cos(a),
          0.288 - 0.12 * t, r * Math.cos(a) - side * 0.054 * p.x * Math.sin(a))
      }, { scale: [H, H, H] }))
    }
  }
  if (penguin && look.outfit) {
    const shirt = turned(look.outfit.color, [[0.296, 0.272], [0.322, 0.268], [0.325, 0.273],
      [0.325, 0.286], [0.321, 0.291], [0.318, 0.34], [0.307, 0.39], [0.287, 0.45],
      [0.255, 0.49], [0.211, 0.54], [0.156, 0.584], [0, 0.617]])
    parts.push(shirt.scale(H, H, H))
  }
  return parts
}

export function seaBirdWing(look: Look, side: number) {
  const { height: H, fur, light } = look
  const penguin = look.species === 'penguin'
  const wing = sculpt(fur, 32, p => {
    const t = (1 - p.y) / 2
    const w = 1.23 - 0.56 * t
    const spread = penguin ? 0.165 * t - 0.052 * t * t : 0.077 * t - 0.024 * t * t
    p.set(side * spread + 0.04 * w * p.x,
      0.043 - 0.314 * t, 0.087 * w * p.z - 0.082 * t * t)
  }).scale(H, H, H)
  if (penguin) {
    // A thinner blade just inside the flipper, so its dark edge stays all the way round.
    const lining = look.sculpted ? [sculpt(light, 28, p => {
      const t = 0.1 + 0.8 * (1 - p.y) / 2
      const w = 1.23 - 0.56 * t
      const spread = 0.165 * t - 0.052 * t * t
      p.set(side * spread + 0.04 * w * (0.62 * p.x - side * 0.5),
        0.043 - 0.314 * t, 0.068 * w * p.z - 0.082 * t * t)
    }).scale(H, H, H)] : []
    if (!look.outfit) return [wing, ...lining]
    const sleeve = turned(look.outfit.color, [[0.065, -0.072], [0.095, -0.078], [0.101, -0.074],
      [0.1, -0.05], [0.092, -0.015], [0.076, 0.015], [0.049, 0.04], [0, 0.053]])
    return [wing, sleeve.scale(0.63, 1, 1).rotateZ(side * 0.47).scale(H, H, H)]
  }
  const feathers = [-1, 0, 1].map(i => sculpt('#7E88A0', 20, p => {
    const t = (1 - p.y) / 2
    p.set(side * (0.034 + t * 0.018) + 0.022 * p.x, -0.12 - (0.21 - i * 0.023) * t,
      -0.026 + i * 0.031 + 0.037 * p.z - 0.104 * t)
  }).scale(H, H, H))
  return [wing, ...feathers]
}

/** A chunky knitted scarf fitted to a penguin's neck: two crossed wraps, and one ribbed end lying down the tummy to a
 *  fringe. */
export function penguinScarf(color: string, H: number) {
  const wrap = (y: number, r: number, tube: number, tilt: number, lean: number) => {
    const rings = Array.from({ length: 97 }, (_, i) => {
      // The ends of the loop meet at the back.
      const a = Math.PI + i / 96 * Math.PI * 2
      const rib = 1 + 0.055 * Math.cos(a * 32)
      return Array.from({ length: 14 }, (_, j) => {
        const b = j / 14 * Math.PI * 2
        const out = r + tube * rib * Math.cos(b)
        return new Vector3(out * Math.sin(a),
          y + tube * 1.12 * rib * Math.sin(b) + tilt * Math.sin(a) + lean * Math.cos(a), out * Math.cos(a) + 0.012)
      })
    })
    return skin(rings, () => color)
  }
  // The tummy's front under the end (seaBirdBody's outline).
  const tummy = (x: number, y: number) => {
    const v = (y - 0.33) / 0.315
    const w = 1 - 0.16 * v
    return 0.294 * w * Math.sqrt(Math.max(0, 1 - v * v - (x / (0.308 * w)) ** 2)) - 0.025 * v
  }
  const middle = (y: number) => 0.085 + (0.5 - y) * 0.12
  const end = Array.from({ length: 15 }, (_, i) => {
    const y = 0.525 - i / 14 * 0.245
    const half = 0.052 + 0.012 * i / 14
    return Array.from({ length: 40 }, (_, j) => {
      const a = j / 40 * Math.PI * 2
      const u = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.6
      const x = middle(y) + half * u
      const rib = Math.sin(a) > 0 ? 0.0035 * Math.cos(u * Math.PI * 4) : 0
      return new Vector3(x, y, tummy(x, y) + 0.012 + 0.02 * Math.sin(a) + rib)
    })
  })
  const fringe = Array.from({ length: 6 }, (_, i) => {
    const x = middle(0.27) + (i - 2.5) * 0.0215
    return P.capsule(0.0095, 0.036, color, { at: [x, 0.263, tummy(x, 0.263) + 0.012], rot: [0, 0, (i - 2.5) * 0.05] })
  })
  return [wrap(0.512, 0.232, 0.05, 0.014, -0.014), wrap(0.556, 0.22, 0.046, -0.016, -0.004), skin(end, () => color), ...fringe]
    .map(g => g.scale(H, H, H))
}

/** The flight attendant's head (Look.sculpted; the user's picture): two tall white ovals round the eyes with the dark
 *  crown dipping between them, soft pink cheeks, a wisp of down on top and a short bill. */
export function penguinHead(look: Look, f: { R: number; headY: number }) {
  const { R, headY } = f
  const { light, dark } = look
  const top = look.cap ?? look.fur
  const at = (x: number, y: number, z: number): V3 => [x * R, headY + y * R, z * R]
  const main = [P.sphere(R, top, { at: at(0, 0, 0) }, 40)]
  // The mask's ovals: their middles, and how far they reach.
  const eye = { x: 0.29, y: -0.07, z: 0.48 }
  const size = { x: 0.6, y: 0.73, z: 0.58 }
  for (const s of [-1, 1]) main.push(P.sphere(R, light, { at: at(s * eye.x, eye.y, eye.z), rot: [0, 0, s * 0.1], scale: [size.x, size.y, size.z] }, 44))
  // A white chin closes the gap between them under the bill.
  main.push(P.sphere(R, light, { at: at(0, -0.44, 0.46), scale: [0.42, 0.36, 0.55] }, 32))
  // Loose licks of down, swept back and to the sides.
  for (const [x, z, h, lean, back] of [[-0.13, 0.03, 0.17, 0.62, -0.1], [-0.045, 0.06, 0.24, 0.2, 0.1], [0.045, -0.02, 0.27, -0.14, -0.2], [0.12, 0.04, 0.2, -0.55, 0], [0.01, -0.1, 0.2, 0.1, -0.6]]) {
    main.push(sculpt(top, 14, p => {
      const t = (p.y + 1) / 2
      p.set(p.x * 0.062 * (1 - 0.6 * t) - lean * 0.07 * t * t, h * t - 0.03, p.z * 0.055 * (1 - 0.6 * t))
    }, { at: at(x, 0.975, z), rot: [back, 0, lean], scale: [R, R, R] }))
  }
  const plain: BufferGeometry[] = []
  if (look.blush !== false) for (const s of [-1, 1]) {
    const [dx, dy] = [0.56, -0.36]
    const dz = Math.sqrt(1 - dx * dx - dy * dy)
    const n = new Vector3(dx / size.x, dy / size.y, dz / size.z).normalize()
    plain.push(P.sphere(R, '#FFD2D0', { at: at(s * (eye.x + size.x * dx), eye.y + size.y * dy, eye.z + size.z * dz - 0.004), rot: [-Math.asin(n.y), s * Math.atan2(n.x, n.z), 0], order: 'YXZ', scale: [0.15, 0.1, 0.022] }, 24))
  }
  // The bill: the top half hooks down a little over a shorter scoop with the tongue in it.
  const hinge = at(0, -0.2, 0.93)
  const half = (color: string, w: number, up: number, down: number, long: number, droop: number, lift = 0) => sculpt(color, 28, p => {
    const t = (p.z + 1) / 2
    p.set(p.x * w * (1 - 0.35 * t), lift + p.y * (p.y > 0 ? up : down) - droop * t * t, long * t - 0.05)
  }, { at: hinge, scale: [R, R, R] })
  return {
    main,
    plain,
    beakTop: [half(dark, 0.235, 0.125, 0.03, 0.4, 0.05)],
    jaw: [half(dark, 0.2, 0.02, 0.075, 0.31, 0, -0.03)],
    jawPlain: [half('#7A2745', 0.17, 0.045, 0.02, 0.265, 0, -0.02), half('#FF8FA8', 0.1, 0.055, 0.02, 0.235, 0, -0.01)],
    hinge,
    swing: { rest: [0.12, 0.5], talk: [0.08, 0.3] } as { rest: [number, number]; talk: [number, number] },
  }
}
