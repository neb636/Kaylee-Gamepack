// Two tide gardens, each a loop around a pond. The same quartic curve raises
// the deck, wheel contact patches, hooves and shell trail over the water.
import { Group, type BufferGeometry } from 'three'
import { clamp } from '../../../../../../sdk/math'
import type { Bag } from '../../../../../engine3d/dispose'
import { P, type V3 } from '../../../../../engine3d/geo'
import { Particles } from '../../../../../engine3d/particles'
import { BRIDGE, CROSSING, LANE, LOOP, POND, RIDE_Z, bridgeRise } from './layout'
import { C, FLAT, flower, oval, plank, rod, round, toy } from './shapes'
import { turtle } from '../map/toys'
import { bubble } from '../../samet-trip/snorkel/reef'
import { decoration } from './bicycle'
import { sfx } from './sounds'
import type { Targets } from './targets'

function duck(root: Group, bag: Bag, big: boolean) {
  const color = big ? C.white : C.gold
  const body = toy(root, bag, [0, 0, 0], oval(0, 0.133, 0, 0.196, 0.198, 0.29, color),
    oval(0, 0.227, -0.213, 0.109, 0.105, 0.197, color).rotateX(0.24))
  const head = toy(body, bag, [0, 0.337, 0.144],
    oval(0, 0.052, 0, 0.195, 0.196, 0.18, color, 0, 16),
    oval(0, 0, 0.181, 0.109, 0.041, 0.12, C.mango),
    ...[-1, 1].flatMap(s => [
      oval(0.089 * s, 0.077, 0.154, 0.026, 0.034, 0.02, C.plum),
      oval(0.125 * s, 0.023, 0.137, 0.043, 0.018, 0.02, C.rose),
    ]), ...flower(0.137, 0.18, 0.07, 0.074, big ? C.rose : C.milk))
  const wings = [-1, 1].map(s => toy(body, bag, [s * 0.184, 0.197, 0.009],
    oval(s * 0.028, -0.036, -0.076, 0.041, 0.092, 0.161, big ? C.pale : C.mango)))
  body.scale.setScalar(big ? 1.13 : 0.741)
  return { body, head, wings }
}

// The far end of each little circuit has its own surprise. The turtle stays
// in the solid pond. Soap bubbles are weightless and pop against a rider.
function lilyTurtle(root: Group, bag: Bag, marks: Targets) {
  const { root: swimmer, body, flipL, flipR } = turtle(bag)
  root.add(swimmer)
  swimmer.scale.setScalar(2.16)
  toy(body, bag, [0, 0.096, 0], ...flower(0, 0, 0, 0.068, C.rose).map(p => p.rotateX(-1.13)))
  marks.add('turtle', swimmer, [0, 0.059, 0.073], 0.398)
  let wave = -5
  return {
    hello(t: number) { wave = t },
    update(t: number) {
      const a = Math.sin(0.804 * t), up = Math.sin(Math.PI * clamp((t - wave) / 1.612))
      swimmer.position.set(0.296 * a, 0.137 + 0.019 * Math.cos(t * 3) + 0.109 * up, -3.186 + 0.125 * Math.cos(1.53 * t))
      swimmer.rotation.y = Math.cos(0.804 * t) * 0.893 * (1 - up)
      body.rotation.x = -up * 0.705
      const swim = Math.sin(t * 4.456)
      flipL.rotation.y = swim * 0.476
      flipR.rotation.y = -flipL.rotation.y
      flipL.rotation.z = -0.185 - up * (1.058 + 0.588 * Math.sin(t * 19))
      flipR.rotation.z = -0.243 * swim
    },
  }
}

function soap(root: Group, bag: Bag, marks: Targets, spray: Particles, stem: number) {
  const { root: model } = bubble(bag)
  const bubbles = Array.from({ length: 5 }, (_, i) => {
    const g = model.clone()
    root.add(g)
    g.visible = false
    g.rotation.x = -0.524
    const id = 'bubble-' + i
    marks.add(id, g, [0, 0, 0], 0.349)
    return { id, g, start: -10 }
  })
  function pop(b: typeof bubbles[number]) {
    const { x, y, z } = b.g.position
    spray.burst(x, y, z, 12, 1.526, 1.369, 0.079)
    b.start = -10
    b.g.visible = false
    sfx.plop()
  }
  return {
    blow(t: number) { bubbles.forEach((b, i) => { b.start = t + i * 0.158 }) },
    poke(id: string) {
      const b = bubbles.find(b => b.id === id && b.g.visible)
      if (!b) return false
      pop(b)
      return true
    },
    update(t: number, x: number, z: number) {
      bubbles.forEach((b, i) => {
        const a = t - b.start, g = b.g
        g.visible = a > 0 && a < 4.626
        if (!g.visible) return
        const dx = (i - 2) * 0.517, drift = Math.sin(i + a * 2.68)
        g.position.set(stem + dx * a + 0.298 * drift, 1.56 + 0.217 * drift + 0.203 * a, -3.89 + a * (1.296 + i * 0.102))
        g.scale.setScalar((0.713 + 0.123 * (i % 3)) * clamp(4 * a) * clamp(4.626 - a))
        if (Math.hypot(g.position.x - x, g.position.z - z) < 0.461 && g.position.y < 2) pop(b)
      })
    },
  }
}

function garden(parent: Group, bag: Bag, marks: Targets, side: number) {
  const x = side * BRIDGE, accent = side > 0 ? C.rose : C.teal
  const suffix = side > 0 ? 'east' : 'west'
  const root = new Group()
  root.position.set(x, LANE, 0)
  parent.add(root)
  const deck: BufferGeometry[] = []
  const h = (u: number) => bridgeRise(x + u, RIDE_Z)
  for (let i = 0; i < 23; i++) {
    const spacing = 2 * CROSSING.start / 23, u = (i - 11) * spacing
    const angle = Math.atan2(h(u + 0.013) - h(u - 0.013), 0.026)
    deck.push(P.box(spacing * 0.986, 0.105, 2.664, i % 2 ? C.bread : '#FAB57C', { at: [u, h(u) - 0.043, RIDE_Z], rot: [0, 0, angle] }))
    for (const s of [-1, 1]) {
      const z = RIDE_Z + s * 1.29
      if (Math.abs(i - 11) <= 7) {
        deck.push(P.box(spacing * 1.09, 0.081, 0.121, accent, { at: [u, h(u) + 0.519, z], rot: [0, 0, angle] }),
          plank(u, h(u) + 0.25, z, 0.054, 0.477, 0.054, C.milk))
        if ((i - 11) % 7 === 0) deck.push(rod([u, h(u), z], [u, h(u) + 0.627, z], 0.077, accent),
          oval(u, h(u) + 0.687, z, 0.097, 0.101, 0.097, C.gold))
      }
    }
  }
  const path = [
    round(0, -0.054, -5.74, 7.67, 0.136, 2.83, 0.067, '#FFDBA2'),
    plank(0, 0.009, POND.z, POND.half * 2, 0.051, POND.depth, '#37D3CA'),
    plank(0, 0.061, POND.z, POND.half * 2 - 0.22, 0.01, POND.depth - 0.06, '#38C4DE'),
    round(0, 0.071, -4.23, 2.18, 0.239, 0.184, 0.071, C.bread),
  ]
  for (const s of [-1, 1]) {
    path.push(plank(s * 2.414, -0.05, -2.191, 2.739, 0.119, 6.341, '#FFDBA2'),
      round(s * POND.half, 0.07, POND.z, 0.134, 0.193, POND.depth, 0.064, C.honey))
    for (let i = 0; i < 7; i++) {
      const z = -3.99 + i * 0.683
      path.push(oval(s * (2.619 + 0.14 * Math.sin(i)), 0.016, z, 0.434, 0.013, 0.29, i % 2 ? C.milk : C.bread))
    }
    for (let i = 0; i < 5; i++) {
      const z = -3.88 + i * 0.879
      path.push(oval(s * 0.81, 0.09, z, 0.178, 0.019, 0.153, i % 2 ? C.mint : C.leaf))
      if (i % 2 === 0) path.push(...flower(0, 0, 0, 0.099, i % 3 ? C.rose : C.milk).map(a => a.rotateX(-1.16).translate(s * 0.798, 0.134, z)))
    }
  }
  for (let i = -6; i <= 6; i++) {
    path.push(plank(i * 0.631, 0.376, LOOP.back, 0.105, 0.754, 0.106, accent),
      oval(i * 0.631, 0.783, LOOP.back, 0.093, 0.097, 0.093, C.gold))
    if (i % 2) path.push(...flower(i * 0.631, 0.482, LOOP.back + 0.108, 0.159, C.milk))
    path.push(oval(i * 0.561, 0.017, -5.92 + Math.sin(i) * 0.179, 0.21, 0.019, 0.37, i % 2 ? C.milk : C.bread, 0, 8))
  }
  for (const y of [0.21, 0.614]) path.push(plank(0, y, LOOP.back, 7.69, 0.124, 0.125, C.milk))
  const stem = side * 0.94
  path.push(rod([stem, 0.01, -3.99], [stem, 1.76, -3.99], 0.048, C.white))
  toy(root, bag, [0, 0, 0], ...deck, ...path)
  const fan = toy(root, bag, [stem, 1.76, -3.895], decoration(2).scale(3.55, 3.55, 3.55))
  marks.add('wind-' + suffix, fan, [0, 0, 0], 0.53)
  const birds = (side < 0 ? [true, false, false] : [false, false]).map(big => duck(root, bag, big))
  marks.add('duck-' + suffix, birds[0].body, [0, 0.298, 0], 0.432)
  for (const b of birds) b.body.userData.pick = 'duck-' + suffix
  const spray = new Particles({ kind: 'spray', count: 76, colors: [C.milk, C.paleBlue, C.white] }, bag)
  root.add(spray.mesh)
  const friend = side > 0 ? lilyTurtle(root, bag, marks) : null
  const bubbles = side < 0 ? soap(root, bag, marks, spray, stem) : null
  let peep = -5, spin = -5, next = 3, passing = false, chirp = false
  function quack(t: number) {
    if (t < peep + 0.55) return
    peep = t
    next = 0
    chirp = true
  }
  function whirl(t: number) {
    spin = t
    friend?.hello(t)
    bubbles?.blow(t)
  }
  return {
    poke(id: string, t: number) {
      if (id === 'duck-' + suffix) quack(t)
      else if (id === 'wind-' + suffix) { whirl(t); sfx.flutter() }
      else if (id === 'turtle' && friend) { friend.hello(t); sfx.splash() }
      else if (bubbles?.poke(id)) return true
      else return false
      return true
    },
    bell(px: number, t: number) {
      if (Math.abs(px - x) < 5.3) { quack(t + 0.31); whirl(t) }
    },
    update(dt: number, t: number, px: number, pz: number) {
      if (Math.abs(px - x) > 18) return
      // Leave room for the chime. Let the first duck answer on its actual take-off.
      if (chirp && t >= peep) {
        chirp = false
        if (t - peep < 0.45) sfx.duck()
      }
      const close = pz < -4 && Math.abs(px - x - stem) < 1.24
      if (close && !passing && t - spin > 1.1) { whirl(t); sfx.flutter() }
      passing = close
      bubbles?.update(t, px - x, pz)
      friend?.update(t)
      fan.rotation.z += side * dt * (1.171 + 17 * clamp(1 - (t - spin) / 2.5))
      birds.forEach(({ body, head, wings }, i) => {
        const phase = 0.649 * t - i * (friend ? 1.34 : 0.924)
        const u = clamp((t - peep - i * 0.218) / 0.74)
        const jump = Math.sin(u * Math.PI)
        const length = friend ? 0.641 : 1.309
        body.position.set(0.481 * Math.sin(phase), 0.107 + 0.862 * jump + 0.029 * Math.cos(3.38 * t + i),
          (friend ? -1.264 : -1.945) + length * Math.cos(phase))
        body.rotation.y = Math.atan2(0.481 * Math.cos(phase), -length * Math.sin(phase))
        body.rotation.x = jump * (u - 0.5) * 2.29
        head.rotation.y = 0.32 * Math.sin(t * 2.37 + i)
        head.rotation.x = Math.cos(3.86 * t + i) * 0.186
        wings.forEach((wing, j) => { wing.rotation.z = (j ? 1 : -1) * jump * (1.21 + 1.29 * Math.cos(t * 31)) })
        if (next === i && u === 1) {
          next++
          const { x, z } = body.position
          spray.burst(x, 0.107, z, 16, 1.197, 1.967, 0.076)
        }
      })
      spray.update(dt)
    },
  }
}

export function tideGardens(root: Group, bag: Bag, marks: Targets) {
  const gardens = [-1, 1].map(s => garden(root, bag, marks, s))
  // A white bicycle stamped on the boards outside each shop.
  for (const x of [-31.14, -15.27, -5.18, 5.39, 14.43, 31.39]) {
    const pieces = [-1, 1].map(s => P.torus(0.222, 0.037, C.milk, { at: [s * 0.353, 0, 0] }))
    const a: V3 = [-0.111, 0.268, 0], b: V3 = [0.225, 0.308, 0], c: V3 = [0, 0, 0]
    pieces.push(rod(a, c, 0.029, C.milk), rod(b, c, 0.029, C.milk), rod(b, [0.353, 0, 0], 0.031, C.milk),
      rod([-0.353, 0, 0], a, 0.027, C.milk), rod([-0.353, 0, 0], c, 0.027, C.milk),
      rod([-0.223, 0.28, 0], [-0.045, 0.28, 0], 0.033, C.milk), rod([0.133, 0.309, 0], [0.31, 0.309, 0], 0.027, C.milk))
    const mark = toy(root, bag, [x, LANE + 0.026, 2.037], ...pieces)
    mark.rotation.x = -FLAT[0]
  }
  return {
    bell: (x: number, t: number) => gardens.forEach(g => g.bell(x, t)),
    poke: (id: string, t: number) => gardens.some(g => g.poke(id, t)),
    update: (dt: number, t: number, x: number, z: number) => gardens.forEach(g => g.update(dt, t, x, z)),
  }
}
