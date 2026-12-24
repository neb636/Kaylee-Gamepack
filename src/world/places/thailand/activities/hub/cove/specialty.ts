// The shops at the two ends of the promenade share the cutaway, the clock and
// the service counter. Each has a different friend, toys, stock and work surface.
import { Group, type BufferGeometry, type Vector3 } from 'three'
import { clamp } from '../../../../../../sdk/math'
import type { Bag } from '../../../../../engine3d/dispose'
import { buildAnimal } from '../../../../../engine3d/characters/animal'
import { FaceLife } from '../../../../../engine3d/characters/face'
import { P } from '../../../../../engine3d/geo'
import { JETSKI_MAN, FIRE_DANCERS } from '../../samet-trip/cast'
import { C, FLAT, flower, oval, plank, rod, round, toy } from './shapes'
import { counter, indoors } from './indoors'
import { basket, decoration } from './bicycle'
import { fruit, smoothies } from './smoothies'
import { workshop } from './workshop'
import type { Targets } from './targets'
import { sfx } from './sounds'

export const CLOSE_Z = 2.11
function displays(root: Group, bag: Bag, marks: Targets, bikes: boolean) {
  return [-1, 1].map((s, j) => {
    const parts: BufferGeometry[] = [
      round(s * 0.344, 0.728, 0, 0.158, 1.436, 2.014, 0.064, bikes ? C.iris : C.mango),
      round(0, 0.174, 0, 0.859, 0.312, 2.034, 0.084, C.teal)]
    for (let i = 0; i < 2; i++) {
      const y = i * 0.614 + 0.347
      parts.push(round(0, y, 0, 0.909, 0.073, 2.04, 0.032, C.milk))
      for (let n = 0; n < 3; n++) {
        const z = (n - 1) * 0.641
        if (bikes) {
          if (j === i) parts.push(basket(n).scale(1.312, 1.312, 1.312).rotateY(-s * 0.81).translate(0, y + 0.037, z))
          else parts.push(P.torus(0.193, 0.056, [C.rose, C.iris, C.mint][n], { at: [0, y + 0.289, z], rot: [0, -s * 1.058, 0] }),
            decoration(n).rotateY(-s * 1.058).translate(-s * 0.04, y + 0.274, z))
        } else {
          parts.push(fruit((i * 2 + j + n) % 4).scale(0.836, 0.836, 0.836).rotateY(-s * 0.79).translate(0, y + 0.288, z))
        }
      }
      parts.push(plank(-s * 0.392, y + 0.086, 0, 0.081, 0.158, 2.032, C.bread))
    }
    const g = toy(root, bag, [s * 4.22, 0, 1.369], ...parts)
    marks.add(j ? 'right-shelf' : 'left-shelf', g, [0, 0.824, 0], 0.622, 3)
    return { g, pop: 0 }
  })
}

function pumpAndHorn(root: Group, bag: Bag, marks: Targets) {
  toy(root, bag, [1.805, 0.859, -1.416],
    round(0, 0.048, 0, 0.638, 0.088, 0.396, 0.032, C.iris),
    P.cyl(0.127, 0.127, 0.481, C.mango, { at: [0, 0.276, 0] }),
    ...[0.163, 0.489].map(y => P.torus(0.128, 0.022, C.white, { at: [0, y, 0], rot: FLAT })),
    P.torus(0.164, 0.025, C.plum, { at: [0.24, 0.222, 0] }, 1.567 * Math.PI))
  const pump = toy(root, bag, [1.805, 1.699, -1.416],
    rod([0, -0.426, 0], [0, 0, 0], 0.043, C.teal),
    round(0, 0, 0, 0.694, 0.136, 0.164, 0.057, C.pink))
  marks.add('pump', pump, [0, -0.09, 0], 0.347, 3)
  const horn = toy(root, bag, [3.547, 1.083, -1.146],
    oval(-0.211, 0, 0, 0.254, 0.201, 0.169, C.rose),
    rod([-0.06, 0, 0], [0.117, 0, 0], 0.067, C.honey),
    rod([0.102, 0, 0], [0.394, 0.063, 0.178], 0.061, C.mango, 0.229),
    rod([0.39, 0.062, 0.176], [0.421, 0.067, 0.197], 0.245, C.gold),
    rod([0.407, 0.063, 0.192], [0.429, 0.069, 0.205], 0.181, C.brown))
  marks.add('horn', horn, [0, 0, 0], 0.346, 4)
  let puff = 0, toot = 0
  return {
    poke(id: string) {
      if (id === 'pump') { puff = 1; sfx.pump() }
      else { toot = 1; sfx.honk() }
    },
    update(dt: number) {
      puff = clamp(puff - dt * 1.058)
      toot = clamp(toot - dt * 1.94)
      pump.position.y = 1.699 - 0.291 * Math.sin(Math.PI * puff * 2) ** 2
      horn.scale.y = 1 - 0.543 * Math.sin(Math.PI * toot)
      horn.rotation.z = Math.sin(toot * 12) * 0.316 * toot
    },
  }
}

function toppings(root: Group, bag: Bag, marks: Targets) {
  const ice = toy(root, bag, [1.82, 0.86, -1.358],
    P.cyl(0.374, 0.254, 0.337, C.ocean, { at: [0, 0.171, 0] }),
    P.torus(0.367, 0.032, C.white, { at: [0, 0.331, 0], rot: FLAT }),
    ...Array.from({ length: 7 }, (_, i) => round(0, i ? 0.389 : 0.553, i ? 0.213 : 0,
      0.199, 0.187, 0.167, 0.033, i % 2 ? C.paleBlue : C.white).rotateY(i * 1.047)))
  marks.add('ice', ice, [0, 0.227, 0], 0.348, 3)
  const garnish = toy(root, bag, [3.729, 0.857, -1.286],
    P.cyl(0.196, 0.174, 0.311, C.rose, { at: [0, 0.156, 0] }),
    ...[-1, 0, 1].flatMap(j => [rod([0, 0.099, 0], [j * 0.232, 0.683 - j * j * 0.165, 0], 0.018, C.brown),
      P.cone(0.231, 0.147, [C.iris, C.mango, C.pink][j + 1], { at: [j * 0.241, 0.684 - j * j * 0.163, 0], rot: [0, 0, -j * 0.48] }, 10)]))
  marks.add('garnish', garnish, [0, 0.346, 0], 0.343, 3)
  return { ice, garnish }
}

export function specialty(root: Group, bag: Bag, marks: Targets, id: 'bikes' | 'juice',
  change: (style: string) => void, ready: () => void) {
  const bikes = id === 'bikes'
  const set = indoors(root, bag, marks, id)
  const friend = buildAnimal({ ...(bikes ? JETSKI_MAN : FIRE_DANCERS[1]), height: 1.878, open: true }, bag)
  friend.root.position.set(2.98, 0, -2.43)
  root.add(friend.root)
  marks.add('friend', friend.root, [0, 1.526, 0], 0.431)
  const life = new FaceLife(friend, bikes ? 'otter' : 'kae')
  const shelves = displays(root, bag, marks, bikes)
  toy(root, bag, [2.74, 0, -1.42], ...counter(3.13, 1.179, bikes ? C.teal : C.pink))
  const air = bikes ? pumpAndHorn(root, bag, marks) : undefined
  const extras = !bikes ? toppings(root, bag, marks) : undefined
  const bench = toy(root, bag, [-2.53, 0, -1.544], ...counter(3.842, 1.58, bikes ? C.iris : C.mango))
  const home = bench.position.clone()
  marks.add(bikes ? 'custom' : 'blend', bench, [0, 1.468, 0.239], 0.964, 4)
  // A painted pegboard frames the work area and keeps the rear lights clear in the close-up.
  const backing = [round(0, 1.804, -0.685, 3.839, 2.242, 0.134, 0.061, bikes ? C.pale : '#FFE79C')]
  for (let i = -4; i <= 4; i++) {
    backing.push(round(i * 0.411, 1.838, -0.605, 0.397, 1.986, 0.042, 0.021, i % 2 ? C.milk : bikes ? '#FFE6EB' : '#FFF2D3'))
    if (!(i % 2)) backing.push(...flower(i * 0.411, 2.691, -0.546, 0.126, bikes ? C.rose : C.mint))
  }
  toy(bench, bag, [0, 0, 0], ...backing)
  const stand = bikes ? workshop(bench, bag, marks, change) : undefined
  const bar = !bikes ? smoothies(bench, bag, marks, ready) : undefined
  let wave = 1, active = false
  return {
    leaf: set.leaf, stand, bar,
    waveHello(style?: string) { wave = 1; stand?.fit(style) },
    show(on: boolean) {
      active = on
      if (on) bench.position.set(0, 0, CLOSE_Z)
      else { bench.position.copy(home); wave = 1 }
    },
    poke(name: string) {
      if (name === 'friend') { wave = 1; sfx.plop() }
      else if (air && (name === 'pump' || name === 'horn')) {
        air.poke(name)
        wave = 1
      } else if (bar && extras && (name === 'ice' || name === 'garnish')) {
        extras[name].scale.y = bar.toggle(name) ? 1 : 0.53
        wave = 1
      } else if (name.endsWith('-shelf')) {
        shelves[name === 'left-shelf' ? 0 : 1].pop = 1
        sfx.wiggle()
      } else if (set.poke(name)) sfx.flutter()
      else return false
      return true
    },
    update(dt: number, t: number, k: Vector3) {
      set.update(dt, t, 0)
      air?.update(dt)
      stand?.update(dt, t)
      bar?.update(dt, t)
      wave = clamp(wave - dt * 0.72)
      const up = Math.sin(Math.PI * wave)
      friend.head.rotation.y = clamp(((active ? 0 : k.x) - 2.98) * 0.182, -0.406, 0.326)
      friend.head.rotation.z = Math.sin(t * 2.831) * 0.068 + up * 0.202
      friend.armL.rotation.z = -up * (2.106 + 0.276 * Math.sin(wave * 27))
      friend.armR.rotation.x = -0.312 + Math.sin(t * 3.26) * 0.176
      life.watch(friend.head.rotation.y, 0)
      life.gesture('delighted', up)
      life.update(dt)
      for (const shelf of shelves) {
        shelf.pop = clamp(shelf.pop - dt * 1.586)
        shelf.g.position.y = 0.095 * Math.sin(shelf.pop * Math.PI * 3) ** 2
        shelf.g.rotation.z = shelf.pop * Math.sin(14 * shelf.pop) * 0.047
      }
    },
  }
}
