// Two open-sided dollhouses. The rear door leads back onto the same welcome mat she came in on.
// When the drop cloth comes out the furniture is tucked away, so even the bottom boards are hers.
import { Group, type BufferGeometry } from 'three'
import type { Bag } from '../../../../../engine3d/dispose'
import { P } from '../../../../../engine3d/geo'
import { clamp } from '../../../../../../sdk/math'
import { palmGeo, rng } from '../../../trip/plants'
import { door } from './buildings'
import type { Targets } from './targets'
import { C, FLAT, flower, oval, plank, rod, round, shell, toy, v } from './shapes'

// Beyond the cutaway and its navigation grid. Fronds and sand frame the room on tall phones.
function garden(parent: Group, bag: Bag) {
  const rand = rng(413)
  const a: BufferGeometry[] = [plank(0, -0.674, 14, 59, 0.18, 21.98, '#FFE298')]
  for (const side of [-1, 1]) {
    a.push(...palmGeo(rand, v(5.661 * side, -0.808, -4.59), side > 0 ? 6.775 : 7.442, v(-0.427 * side, 0, -0.529), 0.862))
    for (let i = 0; i < 11; i++) {
      const z = -3.859 + i * 0.616
      a.push(oval(side * 5.77, -0.343, z, 0.814, 0.721 + 0.832 * rand(), 0.697, i % 2 ? C.leaf : C.green, 0, 9))
    }
    for (let i = 0; i < 39; i++) {
      const x = side * (2.07 + 0.145 * i), z = 4.518 + rand() * 2.62
      a.push(oval(x, -0.164, z, 0.31 + rand() * 0.24, 0.536 + rand() * 0.617, 0.33, [C.mint, C.leaf, C.green][i % 3], Math.sin(i) * 0.864, 8))
      if (i % 4 === 0) a.push(...flower(x, 0.496, z + 0.22, 0.234, i % 3 ? C.milk : C.rose))
    }
  }
  for (let j = 0; j < 7; j++) a.push(round(0, -0.401 - Math.min(3, j) * 0.036, 3.284 + j * 0.554,
    2.65 - j * 0.075, 0.22, 0.528, 0.05, j % 2 ? C.honey : C.bread))
  const g = toy(parent, bag, [0, 0, 0], ...a)
  g.userData.castShadow = false
}

export function indoors(root: Group, bag: Bag, marks: Targets, shop: boolean | 'bikes' | 'juice') {
  garden(root, bag)
  const things = new Group()
  root.add(things)
  const trim = shop === 'bikes' ? C.iris : shop === 'juice' ? C.mango : shop ? C.rose : C.teal
  const wall = shop === 'bikes' ? C.paleBlue : shop === 'juice' ? '#FFCCA2' : shop ? C.mint : C.brown
  const wood: BufferGeometry[] = [
    plank(0, -0.24, 0, 9.94, 0.35, 6.13, C.brown),
    plank(0, -0.084, 3, 9.87, 0.14, 0.12, C.milk),
    plank(0, 1.92, -3.06, 9.76, 3.87, 0.18, wall),
    plank(0, 3.84, -2.947, 9.88, 0.13, 0.26, C.milk),
    plank(0, 0.079, -2.932, 9.76, 0.158, 0.18, C.milk),
  ]
  for (let j = 0; j < 20; j++) {
    const z = (j - 9.5) * 0.3
    const x = Math.sin(j * 4.76) * 3.8
    const color = ['#FFD8A0', '#FFE0AD', '#FFCE95', '#F9CD91', '#FFDB9F'][j % 5]
    wood.push(plank(x / 2 - 2.45, -0.038, z, 4.888 + x, 0.074, 0.293, color),
      plank(x / 2 + 2.45, -0.038, z, 4.888 - x, 0.074, 0.293, color))
  }
  for (const s of [-1, 1]) {
    wood.push(plank(s * 4.823, 1.16, 0, 0.15, 2.32, 6, shop === 'juice' ? C.mint : shop ? C.pale : C.paleBlue),
      plank(s * 4.823, 2.32, 0, 0.22, 0.09, 6, C.milk),
      plank(s * 4.73, 0.08, 0, 0.1, 0.16, 6, C.milk),
      plank(s * 4.76, 1.91, -2.88, 0.19, 3.82, 0.18, C.milk),
      plank(s * 4.82, 1.18, 2.94, 0.21, 2.39, 0.18, C.milk))
    if (!shop) wood.push(plank(s * 1.6, 1.93, -2.885, 0.07, 3.84, 0.084, C.milk))
    for (let j = -4; j <= 4; j++) {
      wood.push(plank(s * 4.734, 1.16, j * 0.61, 0.036, 2.24, 0.067, C.milk))
    }
  }
  toy(root, bag, [0, 0, 0], ...wood)
  const leaf = door(things, bag, marks, 'exit', 1.18, 0, -2.782, trim)
  const base = [oval(0, 0.002, 0, 1.79, 0.024, 1.12, trim, 0, 36),
    oval(0, 0.012, 0, 1.67, 0.024, 1.009, C.milk, 0, 36),
    oval(0, 0.021, 0, 1.59, 0.024, 0.921, shop === 'juice' ? C.mint : shop ? C.pale : C.paleBlue, 0, 36),
    shell(0.685).scale(1.29, 1, 0.12).rotateX(-Math.PI / 2).translate(0, 0.056, 0.02)]
  for (let i = -3; i <= 3; i++) for (const s of [-1, 1]) {
    const x = 1.76 * Math.sqrt(1 - (i * 0.212) ** 2)
    base.push(rod([s * (x - 0.09), 0.017, i * 0.233], [s * (x + 0.11), 0.017, i * 0.245], 0.019, C.milk, 0.043))
  }
  const rug = toy(things, bag, [shop ? 0 : 1.08, 0, 1.23], ...base)
  marks.add('rug', rug, [0, 0.07, 0], 0.47, 1)
  const strings: BufferGeometry[] = []
  const lanterns: BufferGeometry[] = []
  for (let j = -9; j <= 9; j++) {
    const at = (n: number): [number, number, number] => [n * 0.487, 3.19 + 0.45 * Math.cos(n * Math.PI / 4.9), -2.52]
    if (j < 9) strings.push(rod(at(j), at(j + 1), 0.016, C.brown))
    const [x, y, z] = at(j)
    lanterns.push(oval(x, y - 0.13, z, 0.099, 0.139, 0.103, [C.rose, C.milk, C.gold, C.mint][(j + 9) % 4]),
      oval(x - 0.017, y - 0.1, z + 0.074, 0.044, 0.057, 0.047, C.white))
  }
  toy(things, bag, [0, 0, 0], ...strings)
  const garland = toy(things, bag, [0, 0, 0], ...lanterns)
  marks.add('garland', garland, [-1.96, 2.82, -2.5], 0.28, 1)
  const fan = toy(things, bag, [1.7, 2.17, -2.565], ...Array.from({ length: 5 }, (_, i) => {
    const a = i * Math.PI * 0.4
    return oval(Math.sin(a) * 0.291, Math.cos(a) * 0.291, 0, 0.111, 0.276, 0.045, i % 2 ? C.milk : C.gold, -a - 0.28)
  }), oval(0, 0, 0.078, 0.157, 0.157, 0.089, trim))
  marks.add('fan', fan, [0, 0, 0], 0.43)
  const clock = toy(things, bag, [0, 2.957, -2.5], oval(0, 0, 0, 0.473, 0.473, 0.061, C.milk, 0, 28),
    P.torus(0.449, 0.055, trim), oval(0, 0, 0.096, 0.06, 0.06, 0.071, C.gold),
    ...Array.from({ length: 12 }, (_, j) => oval(0.353 * Math.sin(Math.PI * j / 6), 0.353 * Math.cos(Math.PI * j / 6), 0.062, 0.023, 0.023, 0.016, C.plum)))
  const hands = toy(clock, bag, [0, 0, 0.086], rod([0, 0, 0], [0, 0.322, 0], 0.021, C.plum),
    rod([0, 0, 0], [0.2, 0.044, 0], 0.031, C.pink))
  marks.add('clock', clock, [0, 0, 0], 0.39)
  let lights = true, whoosh = 0, wind = 0, bounce = 0
  return {
    things, leaf,
    poke(id: string) {
      if (id === 'clock') wind = 1
      else if (id === 'fan') whoosh = 1
      else if (id === 'garland') lights = !lights
      else if (id === 'rug') bounce = 1
      else return false
      return true
    },
    update(dt: number, t: number, night: number) {
      whoosh = clamp(whoosh - dt * 0.36)
      wind = clamp(wind - dt)
      bounce = clamp(bounce - dt * 1.9)
      rug.scale.y = 1 + 2 * Math.sin(Math.PI * bounce)
      garland.scale.y = (lights ? 1 : 0.986) + 0.005 * Math.sin(t * 2)
      garland.scale.x = lights ? 1 : 0.993
      hands.rotation.z = -t * 0.114 - night * Math.PI - (1 - wind) * Math.PI * 4
      fan.rotation.z -= dt * (1.1 + 20 * whoosh)
    },
  }
}

export function counter(width: number, depth: number, tint: string) {
  const a = [round(0, 0.415, 0, width - 0.14, 0.79, depth - 0.12, 0.058, tint),
    round(0, 0.779, 0, width, 0.146, depth, 0.059, C.milk),
    plank(0, 0.656, depth / 2 - 0.071, width - 0.16, 0.063, 0.061, C.honey)]
  for (const side of [-1, 1]) {
    a.push(round(width * side * 0.228, 0.383, depth / 2 - 0.052, width * 0.419, 0.427, 0.049, 0.021, C.milk),
      round(width * side * 0.228, 0.383, depth / 2 - 0.019, width * 0.419 - 0.079, 0.36, 0.024, 0.011, tint),
      oval(side * 0.18, 0.418, depth / 2 + 0.018, 0.04, 0.04, 0.062, C.gold))
  }
  return a
}

export function floorLamp() {
  return [P.cyl(0.324, 0.38, 0.114, C.teal, { at: [0, 0.059, 0] }),
    rod([0, 0.064, 0], [0, 1.27, 0], 0.061, C.mango),
    P.cyl(0.24, 0.418, 0.529, C.gold, { at: [0, 1.434, 0] }),
    P.torus(0.411, 0.024, C.milk, { rot: FLAT, at: [0, 1.18, 0] }),
    shell(0.212).translate(0, 1.434, 0.349)]
}
