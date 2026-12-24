// Two sea-facing decks, both enclosed. Keep the low rails thin enough to
// see her feet through them, including on a short landscape phone.
import { Group, type BufferGeometry } from 'three'
import type { Bag } from '../../../../../engine3d/dispose'
import { P } from '../../../../../engine3d/geo'
import { C, flower, oval, plank, pot, rod, round, shell, toy } from './shapes'
import { DECK_EDGE, STAIRS } from './layout'
import type { Targets } from './targets'

export function stairPicture(sign: boolean) {
  return [
    oval(0, 0, 0, 0.548, 0.524, 0.082, C.milk, 0, 28),
    oval(0, 0, 0.031, 0.487, 0.467, 0.087, sign ? C.iris : C.teal, 0, 28),
    ...[0, 1, 2].map(j => round(j * 0.193 - 0.161, -0.177 + j * 0.077, 0.12,
      0.18, 0.119 + j * 0.154, 0.074, 0.027, j === 1 ? C.pale : C.white)),
    rod([-0.292, 0.003, 0.129], [0.056, 0.312, 0.129], 0.033, C.gold),
    P.prism([[-0.136, 0.318], [0.084, 0.328], [0.08, 0.114]], 0.044, C.gold, { at: [0, 0, 0.129] }),
  ]
}

// A little matching sign on the house and on the stair rail, all on the outside
// faces of existing solids. The one in the room is stitched flat into the rug.
export function porchSign(root: Group, bag: Bag, marks: Targets, inside: boolean) {
  const g = toy(root, bag, inside ? [1.08, 0.09, 2.271] : [3.93, 1.607, 3.314], ...stairPicture(true))
  if (inside) { g.rotation.x = -Math.PI / 2; g.scale.set(1.169, 0.996, 0.186) }
  marks.add('porch', g, [0, 0, 0.116], 0.549, 4)
}

export function deck(root: Group, bag: Bag, marks: Targets, roof: boolean) {
  const foreground = new Group()
  root.add(foreground)
  const tint = roof ? C.iris : C.teal
  const floor: BufferGeometry[] = [
    round(0, -0.247, 0, 9.783, 0.332, 6.061, 0.074, C.milk),
    round(0, -0.539, 0, 9.668, 0.263, 5.94, 0.068, tint),
    plank(0, -1.734, 0, 9.355, 2.202, 5.53, roof ? C.pale : '#FFABBE')]
  for (let j = -9; j <= 9; j++) {
    floor.push(plank(0, -0.053, j * 0.308, 9.64, 0.103, 0.303,
      roof ? ['#FFC583', '#FFD5A4', '#FFCE97'][(j + 9) % 3] : j % 2 ? '#EBAB73' : '#F4BD85'))
  }
  for (const side of [-1, 1]) {
    for (const front of [false, true]) {
      const n = front ? 24 : 14, width = front ? 9.499 : DECK_EDGE * 2
      const parts = [
        round(0, 0.914, 0, width + 0.114, 0.103, 0.182, 0.043, tint),
        round(0, 0.151, 0, width, 0.091, 0.109, 0.035, C.milk)]
      for (let j = 0; j <= n; j++) {
        const x = (j / n - 0.5) * width
        const post = j % 6 === 0 || (!front && j === 7)
        parts.push(plank(x, 0.484, 0, post ? 0.136 : 0.059, post ? 1.029 : 0.819, post ? 0.122 : 0.06, C.white))
        if (post) parts.push(oval(x, 1.039, 0, 0.103, 0.112, 0.103, C.gold))
      }
      if (front && side > 0) {
        toy(foreground, bag, [0, 0, DECK_EDGE], ...parts)
        continue
      }
      for (const part of parts) floor.push(front ? part.translate(0, 0, side * DECK_EDGE) :
        part.rotateY(Math.PI / 2).translate(side * 4.75, 0, 0))
    }
    floor.push(pot(side > 0 ? C.rose : tint).scale(0.883, 0.943, 0.883).translate(4.09, 0, side * 2.18))
  }
  toy(root, bag, [0, 0, 0], ...floor)
  if (roof) {
    const gate = toy(root, bag, [-3.887, 0, 1.29],
      round(0, 0.057, 0, 1.203, 0.098, 1.626, 0.032, tint),
      ...[0, 1, 2, 3].map(i => plank(0, 0.108 + i * 0.081, (i - 1.5) * -0.398, 1.068, 0.074, 0.388, i % 2 ? C.honey : C.bread)),
      ...[-1, 1].flatMap(s => [
        ...[-1, 1].map(d => rod([s * 0.568, 0, d * 0.738], [s * 0.568, 0.967, d * 0.738], 0.064, C.milk)),
        rod([s * 0.568, 0.967, -0.738], [s * 0.568, 0.967, 0.738], 0.071, tint)]),
      round(0, 0.56, 0.733, 1.091, 0.803, 0.127, 0.048, C.rose),
      ...stairPicture(false).map(p => p.scale(0.842, 0.842, 0.842).rotateZ(Math.PI).translate(0, 0.636, 0.846)))
    marks.add('down', gate, [0, 0.701, 0.638], 0.661, 4)
  } else {
    const { x, z, depth, rise, count } = STAIRS
    const stairs: BufferGeometry[] = []
    for (let j = 0; j < count; j++) {
      const y = (j + 1) * rise, u = -(j + 0.5) * depth
      stairs.push(plank(0, (y - 0.066) / 2, u, 1.343, y - 0.066, depth, j % 2 ? C.iris : C.rose),
        round(0, y - 0.043, u, 1.381, 0.086, depth + 0.016, 0.032, C.milk),
        plank(0, y + 0.002, u, 0.927, 0.012, depth, j % 2 ? C.mint : C.paleBlue))
      for (const s of [-1, 1]) {
        const r = s * 0.708
        stairs.push(rod([r, 0, u], [r, y + 0.896, u], 0.047, C.milk))
        if (j > 0) stairs.push(rod([r, y + 0.896, u], [r, y + 0.896 - rise, u + depth], 0.068, C.iris))
        if (j === 0 || j === count - 1) stairs.push(oval(r, y + 0.923, u, 0.113, 0.112, 0.109, C.gold))
      }
    }
    const steps = toy(root, bag, [x, 0, z], ...stairs, ...stairPicture(true).map(p => p.scale(0.763, 0.763, 0.763).translate(0.675, 0.935, -0.134)))
    marks.add('stairs', steps, [0, 1.138, -1.231], 0.828, 3)
    const gate = toy(foreground, bag, [0, 0.546, DECK_EDGE + 0.058],
      round(0, 0, 0, 1.233, 0.734, 0.126, 0.052, C.teal), round(0, 0, 0.049, 1.07, 0.654, 0.098, 0.042, C.milk),
      plank(0, -0.084, 0.121, 0.416, 0.283, 0.075, C.pale),
      P.prism([[-0.337, 0.043], [0, 0.284], [0.337, 0.043]], 0.038, C.pink, { at: [0, 0, 0.135] }),
      shell(0.12).translate(0, -0.118, 0.162), ...[-1, 1].flatMap(s => flower(0.391 * s, -0.048, 0.128, 0.104, C.mint)))
    marks.add('front', gate, [0, 0, 0], 0.555, 3)
  }
  // Like the cutaway wall of a room. Never hide a rail while she can walk.
  return foreground
}
