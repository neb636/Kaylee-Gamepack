// A front door that swings away from the porch. The hinges and the brass knob move with it.
// The blue gap behind the door is a cut to the other set, only ever taken from the welcome mat.
import { Color, Group, type BufferGeometry } from 'three'
import { merge, P, solid } from '../../../../../engine3d/geo'
import type { Bag } from '../../../../../engine3d/dispose'
import { C, cookie, flower, oval, plank, pot, rod, round, shell, siding, tin, toy } from './shapes'
import { porchSign } from './decks'
import { DECK, FRONT, HAMMOCK, LANE, X, type Building } from './layout'
import type { Targets } from './targets'

export function door(root: Group, bag: Bag, marks: Targets, id: string, w: number, y: number, z: number, paint: string) {
  const h = 2.34
  const frame = [round(0, y + h / 2, z, w + 0.31, h + 0.17, 0.13, 0.06, C.milk),
    plank(0, y + h / 2, z + 0.072, w + 0.04, h + 0.04, 0.025, '#604974')]
  for (const s of [-1, 1]) frame.push(round(s * (w / 2 + 0.094), y + h / 2, z + 0.063, 0.135, h + 0.1, 0.18, 0.025, C.milk))
  toy(root, bag, [0, 0, 0], ...frame)
  const parts = [
    round(w / 2, h / 2, 0, w, h, 0.12, 0.04, paint),
    round(w / 2, 0.56, 0.068, w - 0.29, 0.73, 0.067, 0.025, C.milk),
    round(w / 2, 0.56, 0.108, w - 0.39, 0.63, 0.04, 0.02, paint),
    P.torus(0.38, 0.056, C.milk, { at: [w / 2, 1.64, 0.066] }),
    oval(w / 2, 1.64, 0.064, 0.361, 0.361, 0.024, '#57BAD2', 0, 24),
    oval(w / 2 - 0.13, 1.78, 0.087, 0.055, 0.16, 0.015, C.paleBlue, -0.48),
    oval(w - 0.16, 1.08, 0.18, 0.098, 0.098, 0.098, C.gold),
    shell(0.19).translate(w / 2, 0.56, 0.14),
  ]
  const leaf = toy(root, bag, [-w / 2, y, z + 0.15], ...parts)
  marks.add(id, leaf, [w / 2, 1.13, 0.09], 0.79, 4)
  return leaf
}

function windowBox(x: number, c: string) {
  const a = [
    round(x, 1.59, 0.04, 1.83, 1.54, 0.18, 0.074, C.milk),
    plank(x, 1.59, 0.14, 1.61, 1.32, 0.035, '#467689'),
    plank(x, 1.59, 0.17, 0.067, 1.34, 0.045, C.milk),
    plank(x, 1.59, 0.17, 1.63, 0.07, 0.045, C.milk),
    round(x, 0.73, 0.21, 2.04, 0.36, 0.56, 0.06, c),
    plank(x, 0.88, 0.22, 2.11, 0.085, 0.61, C.milk),
  ]
  for (const s of [-1, 1]) {
    a.push(oval(x + s * 0.683, 1.59, 0.174, 0.167, 0.654, 0.053, C.pale, s * 0.015),
      plank(x + s * 1.12, 1.58, 0, 0.395, 1.51, 0.135, c))
    for (let j = 0; j < 7; j++) a.push(plank(x + s * 1.12, 1.04 + j * 0.18, 0.077, 0.309, 0.061, 0.04, C.milk))
  }
  for (let i = -3; i <= 3; i++) {
    a.push(oval(x + i * 0.26, 0.99, 0.31, 0.19, 0.13, 0.17, C.leaf))
    a.push(...flower(x + i * 0.262, 1.065 + 0.08 * Math.sin(i * 3.8), 0.436, 0.145, [C.rose, C.gold, C.white][i + 3 - 3 * Math.floor((i + 3) / 3)]))
  }
  return a
}

// Giant cut-out emblems in the gables and matching little displays under the awnings.
function emblem(id: Building) {
  if (id === 'home') return [shell(0.643).translate(0, -0.096, 0.24)]
  if (id === 'shop') return [cookie(5).scale(2.45, 2.45, 2.45).translate(0, 0.06, 0.24)]
  if (id === 'bikes') return [
    ...[-1, 1].map(s => P.torus(0.245, 0.049, C.milk, { at: [s * 0.378, -0.125, 0.255] })),
    rod([-0.378, -0.125, 0.256], [-0.16, 0.189, 0.256], 0.041, C.rose),
    rod([-0.16, 0.189, 0.256], [-0.039, -0.125, 0.256], 0.041, C.rose),
    rod([-0.378, -0.125, 0.256], [-0.039, -0.125, 0.256], 0.041, C.rose),
    rod([-0.039, -0.125, 0.256], [0.252, 0.172, 0.256], 0.051, C.rose),
    rod([0.378, -0.125, 0.256], [0.199, 0.355, 0.256], 0.039, C.rose),
    round(-0.161, 0.214, 0.256, 0.286, 0.088, 0.12, 0.039, C.gold),
    round(0.213, 0.37, 0.256, 0.245, 0.074, 0.115, 0.033, C.milk),
    ...flower(0.346, 0.315, 0.311, 0.149, C.gold),
  ]
  return [
    P.cyl(0.39, 0.264, 0.756, C.rose, { at: [0, -0.125, 0.255] }),
    P.cyl(0.411, 0.39, 0.094, C.milk, { at: [0, 0.239, 0.255] }),
    rod([0, 0.244, 0.258], [0.136, 0.575, 0.258], 0.045, C.milk),
    rod([0.132, 0.569, 0.258], [0.306, 0.614, 0.258], 0.045, C.milk),
    oval(-0.263, 0.309, 0.241, 0.216, 0.232, 0.083, C.gold),
    ...flower(0.01, -0.108, 0.593, 0.191, C.milk),
  ]
}

export function building(parent: Group, bag: Bag, marks: Targets, id: Building) {
  const shop = id !== 'home'
  const cycle = id === 'bikes', juice = id === 'juice'
  const x = X[id], y = shop ? LANE : DECK
  const accent = cycle ? C.iris : juice ? C.leaf : shop ? C.rose : C.teal
  const trim = cycle ? C.mint : juice ? '#FF814F' : shop ? C.mango : C.rose
  const b = new Group()
  parent.add(b)
  b.position.set(x, y, FRONT)
  const a: BufferGeometry[] = [
    plank(0, 1.82, -2.59, 9, 3.7, 4.99, cycle ? C.paleBlue : juice ? '#FFF19C' : shop ? C.bread : C.pale),
    plank(0, 3.5, -2.26, 9.46, 0.26, 5.98, C.milk),
    P.prism([[-4.7, 0], [0, 1.92], [4.7, 0]], 5.4, cycle ? '#BE8EEC' : juice ? C.mango : shop ? C.mint : '#F690AA', { at: [0, 3.59, -2.43] }),
    round(0, -0.18, 1.52, 9.2, 0.27, 3.38, 0.067, C.brown),
  ]
  const sidingAtFront = shop ? null : siding(bag, 9, 3.54, -0.02)
  if (sidingAtFront) b.add(...sidingAtFront.panels)
  const front = door(b, bag, marks, id, 1.52, 0, 0.095, accent)
  if (!shop) porchSign(b, bag, marks, false)
  // Real boards with light joints, and a scalloped runner on the steps.
  for (let j = 0; j < 15; j++) {
    const short = !shop && (j === 10 || j === 12)
    a.push(plank(short ? -1.615 : 0, -0.034, 0.112 + j * 0.22, short ? 5.95 : 9.18, 0.068, 0.213, j % 2 ? '#D89164' : '#E49D70'))
  }
  for (let j = 0; j < 4; j++) {
    const drop = (y - LANE) * j / 4
    a.push(plank(0, -drop - 0.082, 3.305 + j * 0.27, 2.24, 0.16, 0.29, C.honey),
      plank(0, -drop + 0.008, 3.305 + j * 0.27, 1.57, 0.03, 0.27, j % 2 ? accent : trim))
  }
  a.push(round(0, 0.02, 0.86, 1.92, 0.042, 0.98, 0.019, accent),
    shell(0.36, [C.milk, C.gold]).rotateX(-Math.PI / 2).translate(0, 0.056, 0.88))
  for (const s of [-1, 1]) {
    // A ridged metal roof with an iced white bargeboard on each gable.
    for (let j = 0; j < 8; j++) {
      const span = j * 0.622 + 0.26
      a.push(P.box(0.73, 0.139, 6.21, j % 2 ? accent : (cycle ? '#A577DF' : juice ? C.mint : shop ? '#FD80A8' : '#37B3AD'),
        { at: [s * span, 5.57 - span * 0.408, -2.34], rot: [0, 0, -s * 0.388] }))
    }
    a.push(rod([0, 5.57, 0.81], [s * 5.0, 3.54, 0.81], 0.124, C.milk))
    a.push(...windowBox(s * 2.63, accent))
    for (const u of [1.12, 4.46]) {
      a.push(plank(s * u, 1.4, 3.17, 0.19, 2.98, 0.2, C.milk), plank(s * u, 0.37, 3.17, 0.265, 0.76, 0.26, accent),
        plank(s * u, 0.78, 3.17, 0.32, 0.12, 0.3, C.milk), plank(s * u, -0.53, 3.17, 0.21, 1.13, 0.24, C.brown))
    }
    a.push(plank(s * 2.8, 0.78, 3.17, 3.39, 0.118, 0.194, C.milk), plank(s * 4.46, 0.78, 1.62, 0.18, 0.12, 3.15, C.milk))
    for (let j = 0; j < 10; j++) a.push(
      ...(!shop && s === 1 && (j === 3 || j === 7) ? [] : [plank(s * (1.32 + j * 0.331), 0.38, 3.17, 0.086, 0.76, 0.09, C.milk)]),
      plank(s * 4.46, 0.38, 0.13 + j * 0.299, 0.078, 0.76, 0.074, C.milk))
    for (let j = 0; j < 5; j++) a.push(plank(s * (1.27 + j * 0.76), -0.465, 3.08, 0.18, 0.97, 0.2, C.brown))
  }
  // Facing the tide gardens, shutters and flower tiles on the side walls
  // are tucked against the house, well behind the edge of the carved path.
  for (const s of [-1, 1]) {
    for (const z of [-1.291, -3.653]) {
      const side = [round(0, 1.956, 0, 1.528, 1.598, 0.124, 0.062, C.milk),
        round(0, 1.949, 0.043, 1.314, 1.399, 0.103, 0.043, C.ocean),
        plank(0, 1.948, 0.096, 0.069, 1.407, 0.071, C.milk),
        plank(0, 1.948, 0.099, 1.34, 0.064, 0.074, C.milk),
        round(0, 1.214, 0.063, 1.549, 0.219, 0.117, 0.042, trim)]
      for (let j = -2; j <= 2; j++) side.push(...flower(j * 0.288, 1.358, 0.141, 0.127, j % 2 ? C.gold : trim))
      for (const piece of side) a.push(piece.rotateY(s * Math.PI / 2).translate(s * 4.49, 0, z))
    }
  }
  const valance: BufferGeometry[] = []
  for (let j = -11; j <= 11; j++) {
    const color = j % 2 ? C.milk : trim
    const strips = !shop && !(j % 2) ? valance : a
    strips.push(P.box(0.423, 0.12, 3.96, color, { at: [j * 0.42, 3.24, 1.66], rot: [0.246, 0, 0] }),
      oval(j * 0.42, 2.718, 3.579, 0.21, 0.23, 0.053, color))
  }
  const stripes = !shop ? merge(valance) : undefined
  if (stripes) {
    const shade = solid(stripes, bag)
    b.add(shade)
    marks.add('awning', shade, [0, 3.051, 3.496], 0.449, 3)
  }
  let lastShade = 0
  function shade(n: number) {
    if (lastShade === n || !stripes) return
    lastShade = n
    const c = new Color([C.rose, C.iris, C.mint, C.mango][n])
    const attr = stripes.attributes.color
    for (let i = 0; i < attr.count; i++) attr.setXYZ(i, c.r, c.g, c.b)
    attr.needsUpdate = true
  }
  // Paper lanterns over the verandah, strung on a curved cord.
  const lamp = toy(b, bag, [0, 0, 0], ...Array.from({ length: 11 }, (_, j) => {
    const xx = (j - 5) * 0.794, yy = 2.35 + 0.32 * (xx / 4) ** 2
    return [plank(xx, yy + 0.151, 3.28, 0.018, 0.31, 0.02, C.brown),
      oval(xx, yy - 0.063, 3.28, 0.104, 0.14, 0.104, [C.gold, C.rose, C.mint][j % 3]),
      oval(xx - 0.02, yy - 0.05, 3.364, 0.04, 0.076, 0.034, C.milk, 0, 8)]
  }).flat())
  marks.add(id + '-light', lamp, [-2.4, 2.42, 3.28], 0.28, 1)
  const badge = toy(b, bag, [0, 4.31, 0.9], oval(0, 0, 0, 0.91, 0.91, 0.12, C.milk, 0, 28),
    oval(0, 0, 0.064, 0.8, 0.8, 0.12, cycle ? '#563FA4' : juice ? C.leaf : shop ? C.teal : C.paleBlue, 0, 28),
    ...emblem(id))
  marks.add(shop ? id + '-sign' : 'shell', badge, [0, 0, 0.17], 0.71)
  const flowers = toy(b, bag, [3, 0, 1.19], shop ? pot(trim) : round(0, 0.289, 0, 0.917, 0.551, 0.641, 0.091, C.teal))
  marks.add(id + '-pot', flowers, [0, 0.68, 0], 0.5)
  if (cycle || juice) {
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const u = 2.016 + i * 0.607
        const color = [C.rose, C.mango, C.mint][i]
        if (cycle) a.push(P.torus(0.241, 0.043, color, { at: [s * u, 1.571, 0.528] }),
          ...[-0.84, 0, 0.84].map(q => P.box(0.016, 0.474, 0.016, C.milk, { at: [s * u, 1.571, 0.528], rot: [0, 0, q] })),
          oval(s * u, 1.571, 0.539, 0.049, 0.049, 0.052, C.gold))
        else a.push(oval(s * u, 1.319, 0.517, 0.254, 0.293, 0.184, color),
          oval(s * u + 0.085, 1.635, 0.508, 0.077, 0.185, 0.093, C.leaf, -0.81),
          oval(s * u - 0.087, 1.413, 0.693, 0.042, 0.075, 0.018, C.milk))
      }
    }
  } else if (shop) {
    for (const s of [-1, 1]) a.push(...[0, 1, 2].map(j => s < 0
      ? tin(j + 2).scale(1.4, 1.4, 1.4).translate(-3.1 + 0.69 * j, 1, 0.59)
      : cookie(j === 0 ? 0 : j + 4).scale(1.48, 1.48, 1.48).translate(1.94 + 0.74 * j, 1.46, 0.57)))
  }
  const house = toy(b, bag, [0, 0, 0], ...a)
  house.userData.pick = id
  return { front, root: b, shade, paint: (walls: string) => sidingAtFront?.paint(walls), lamp, badge, flowers }
}

export function swing(parent: Group, bag: Bag, marks: Targets) {
  const [x, z] = HAMMOCK
  const frame: BufferGeometry[] = []
  const cloth: BufferGeometry[] = []
  for (const s of [-1, 1]) {
    frame.push(rod([x, DECK, z + s * 1.1], [x, DECK + 1.42, z + s * 1.1], 0.085, C.honey),
      oval(x, DECK + 1.44, z + s * 1.1, 0.112, 0.112, 0.112, C.gold))
    for (let j = -3; j <= 3; j++) cloth.push(rod([0, 0, 1.08 * s], [j * 0.13, -0.47, s * 0.79], 0.017, C.milk))
  }
  for (let j = -3; j <= 3; j++) {
    for (let i = -6; i < 6; i++) {
      const pt = (k: number): [number, number, number] => [j * 0.13, -0.87 + 0.011 * k * k + 0.01 * j * j, k * 0.132]
      cloth.push(rod(pt(i), pt(i + 1), 0.073, [C.rose, C.milk, C.gold, C.milk][Math.abs(j)]))
    }
  }
  cloth.push(round(0, -0.62, -0.57, 0.64, 0.22, 0.37, 0.1, C.paleBlue))
  toy(parent, bag, [0, 0, 0], ...frame)
  const swing = toy(parent, bag, [x, DECK + 1.26, z], ...cloth)
  marks.add('hammock', swing, [0, -0.71, 0], 0.57)
  return swing
}
