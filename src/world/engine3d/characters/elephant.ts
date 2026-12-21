// The vet's calf. Shapes are in head radii from the centre of the skull.
import { Vector3 } from 'three'
import { sculpt, type V3 } from '../geo'
import type { Frame } from './animal'
import type { Look } from './look'
import { skin } from './otter'

const bell = (x: number) => Math.exp(-x * x)
const width = (y: number) => 0.98 + 0.115 * bell((y + 0.42) / 0.45) + 0.14 * bell((y + 1) / 0.31)
const cheek = (x: number, y: number) => 0.085 * bell((Math.abs(x) - 0.53) / 0.29) * bell((y + 0.26) / 0.23)
const front = (x: number, y: number) => Math.sqrt(1 - (x / width(y)) ** 2 - y * y) * (1 + cheek(x, y))

// A cupped fan with a rolled rim. Double the edge of the pink lining so the two
// colours meet cleanly on the same surface.
function ear(look: Look, side: number) {
  const profile = [
    [0.06, -0.21], [0.52, -0.18], [0.84, -0.12], [0.96, -0.06], [1, 0.03],
    [0.98, 0.11], [0.93, 0.16], [0.86, 0.18], [0.78, 0.16], [0.73, 0.12],
    [0.73, 0.12], [0.64, 0.06], [0.46, 0.014], [0.22, -0.01], [0.05, -0.014],
  ]
  const rings = profile.map(([r, z]) => Array.from({ length: 64 }, (_, j) => {
    const a = j * Math.PI / 32
    const u = r * Math.cos(a), v = r * Math.sin(a)
    const x = 1.14 + 0.62 * u * (1 + 0.14 * v) + 0.12 * v
    return new Vector3(side * x, 0.08 + 0.84 * v, z - 0.21 * u)
  }))
  return skin(rings, (_, i) => i < 10 ? look.fur : look.ear ?? look.dark)
}

export function elephantCalfHead(look: Look, { R, headY }: Frame) {
  const skull = sculpt(look.fur, 52, p => {
    p.x *= width(p.y)
    if (p.z > 0) p.z *= 1 + cheek(p.x, p.y)
  })
  const outlined = [skull, ear(look, -1), ear(look, 1)]
  for (const g of outlined) g.scale(R, R, R).translate(0, headY, 0)

  // A grin wrapped around the chin, with lifted corners visible past the curl.
  const y = -0.55, z = front(0, y)
  const grin = sculpt('#48202B', 36, p => {
    const dx = 0.44 * p.x
    const dy = 0.09 * p.y + (0.157 - 0.045 * p.y) * p.x ** 2
    p.set(dx, dy, front(dx, y + dy) - z + 0.004 + 0.019 * p.z)
  })
  const tongue = sculpt('#EC808A', 24, p => {
    const dx = 0.185 * p.x
    const dy = -0.052 + 0.032 * p.y + 0.027 * p.x ** 2
    p.set(dx, dy, front(dx, y + dy) - z + 0.018 + 0.011 * p.z)
  })
  const mouth: V3 = [0, headY + y * R, z * R]
  return { outlined, eyesOn: [skull], mouth, rest: [grin, tongue].map(g => g.scale(R, R, R)) }
}
