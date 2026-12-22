// The penguins and Arctic tern have short legs, wings and a much lower chest
// than the walking animals. Keep their own gait and fit the shoulders to the breast.
import { Vector3, type BufferGeometry } from 'three'
import { sculpt } from '../geo'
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
    parts.push(sculpt(look.feet ?? dark, 36, p => {
      const fan = 1 + 0.38 * p.z
      const notch = Math.exp(-(((Math.abs(p.x) - 0.36) / 0.13) ** 2)) * Math.max(0, p.z)
      const z = p.z - 0.13 * notch
      p.set(p.x * fan, Math.max(-0.58, p.y) + 0.58, z)
    }, { at: [x * H, 0, (penguin ? 0.115 : 0.027) * H], rot: [0, side * 0.17, 0],
      scale: penguin ? [0.091 * H, 0.047 * H, 0.14 * H] : [0.052 * H, 0.022 * H, 0.076 * H] }))
    endLeg()
  }
  // Soft tips of down along the sides of the emperor chick.
  if (penguin && look.cap && !look.sculpted) {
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
  const { height: H, fur } = look
  const penguin = look.species === 'penguin'
  const wing = sculpt(fur, 32, p => {
    const t = (1 - p.y) / 2
    const w = 1.23 - 0.56 * t
    const spread = penguin ? 0.165 * t - 0.052 * t * t : 0.077 * t - 0.024 * t * t
    p.set(side * spread + 0.04 * w * p.x,
      0.043 - 0.314 * t, 0.087 * w * p.z - 0.082 * t * t)
  }).scale(H, H, H)
  if (penguin) {
    if (!look.outfit) return [wing]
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
