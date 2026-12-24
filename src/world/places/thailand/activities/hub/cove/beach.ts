// A shallow sandy bay north of the two verandahs. The swim ring rides the same surface that the water shader draws.
import { Color, Group, type BufferGeometry } from 'three'
import type { Bag } from '../../../../../engine3d/dispose'
import { P } from '../../../../../engine3d/geo'
import { Terrain } from '../../../../../engine3d/terrain'
import { Lagoon } from '../../../../../engine3d/lagoon'
import { Particles } from '../../../../../engine3d/particles'
import { SwimRope } from '../../samet-trip/island/swimrope'
import { tower } from '../../boat-trip/bay/scenery'
import { palmGeo, rng } from '../../../trip/plants'
import { restingLongtail } from '../../../trip/vehicles/krabi-hull'
import { C, FLAT, flower, oval, plank, pot, rod, shell, toy, v } from './shapes'
import { END, LANE, LIMIT, PALMS, ROAD, SANDCASTLE, UMBRELLA, floorAt, landHeight, shoreAt } from './layout'
import type { Targets } from './targets'
import { sfx } from './sounds'

const R = Math.PI * 2
export const EDGE = -8 - LIMIT
const waterEdge = (_x: number, z: number) => -8 - z

function parasol(parent: Group, bag: Bag, marks: Targets) {
  const [x, z] = UMBRELLA
  const y = floorAt(x, z)
  const a = [P.cyl(0.055, 0.065, 2, C.honey, { at: [x, y + 1, z] })]
  // The towel lies flat on the sand. She can step across it.
  for (let i = 0; i < 11; i++) a.push(plank(x - 1.14, y + 0.009, z + i * 0.16, 0.99, 0.014, 0.161, i % 2 ? C.milk : C.paleBlue))
  toy(parent, bag, [0, 0, 0], ...a)
  const panels = [P.sphere(0.12, C.gold, { at: [0, 0.57, 0] })]
  for (let j = 0; j < 12; j++) {
    const a = j * R / 12, c = j % 2 ? C.rose : C.milk
    panels.push(P.prism([[0, 0], [-0.372, 1.42], [0.372, 1.42]], 0.046, c)
      .rotateX(Math.PI / 2 + 0.363).translate(0, 0.56, 0).rotateY(a))
    panels.push(oval(0, 0.041, 1.326, 0.359, 0.186, 0.059, c).rotateY(a))
  }
  const g = toy(parent, bag, [x, y + 1.57, z], ...panels)
  marks.add('parasol', g, [0, 0.3, 0], 0.92)
  return g
}

function castle(parent: Group, bag: Bag, marks: Targets) {
  const [x, z] = SANDCASTLE
  const a = [P.cyl(0.51, 0.63, 0.24, '#E2A665', { at: [0, 0.12, 0] }),
    P.cyl(0.23, 0.27, 0.59, C.bread, { at: [0, 0.38, 0] }),
    oval(0, 0.32, 0.241, 0.083, 0.15, 0.029, C.brown),
    rod([0, 0.61, 0], [0, 1.14, 0], 0.018, C.honey),
    P.prism([[0, 1.14], [0.32, 1.04], [0, 0.94]], 0.024, C.pink)]
  for (let i = 0; i < 5; i++) {
    const xx = 0.39 * Math.sin(i * R / 5 + 0.58), zz = 0.39 * Math.cos(i * R / 5 + 0.58)
    a.push(P.cyl(0.11, 0.147, 0.37, '#EDB671', { at: [xx, 0.29, zz] }),
      P.cone(0.13, 0.23, C.bread, { at: [xx, 0.58, zz] }))
  }
  const g = toy(parent, bag, [x, floorAt(x, z), z], ...a)
  marks.add('sandcastle', g, [0, 0.42, 0], 0.56)
  return g
}

export function crab(parent: Group, bag: Bag, marks: Targets) {
  const g = toy(parent, bag, [-1.7, 0, -7], oval(0, 0.16, 0, 0.24, 0.145, 0.17, '#F44842'))
  const claws = [-1, 1].map(s => {
    const a = [oval(0.1 * s, 0.3, 0.048, 0.076, 0.093, 0.08, C.white),
      oval(0.1 * s, 0.316, 0.125, 0.043, 0.057, 0.023, C.plum)]
    for (let j = 0; j < 3; j++) a.push(rod([s * 0.14, 0.148, j * 0.065 - 0.12], [s * 0.3, 0.03, j * 0.12 - 0.15], 0.035, '#F4734E'))
    toy(g, bag, [0, 0, 0], ...a)
    return toy(g, bag, [s * 0.218, 0.16, 0.08], oval(s * 0.118, 0.084, 0.04, 0.111, 0.119, 0.083, '#FF524F'),
      oval(s * 0.161, 0.192, 0.068, 0.056, 0.094, 0.057, '#FF524F', -s * 0.4))
  })
  marks.add('crab', g, [0, 0.19, 0], 0.37)
  return { root: g, claws }
}

function fish(root: Group, bag: Bag, marks: Targets, i: number) {
  const color = [C.mango, C.rose, C.iris, C.gold, C.mint][i]
  const g = toy(root, bag, [0, 0, 0],
    oval(0, 0, 0, 0.34, 0.232, 0.172, color),
    oval(-0.04, 0, 0, 0.067, 0.24, 0.186, C.white),
    oval(-0.19, 0, 0, 0.031, 0.2, 0.15, C.white),
    oval(0, 0.2, 0, 0.13, 0.107, 0.042, color, 0.5),
    ...[-1, 1].flatMap(s => [oval(0.172, 0.047, 0.138 * s, 0.07, 0.085, 0.032, C.white),
      oval(0.183, 0.052, 0.163 * s, 0.048, 0.059, 0.022, C.plum),
      oval(0.197, 0.074, 0.182 * s, 0.015, 0.018, 0.009, C.white)]))
  const tail = toy(g, bag, [-0.295, 0, 0],
    oval(-0.121, 0.081, 0, 0.155, 0.082, 0.035, color, -0.54),
    oval(-0.121, -0.081, 0, 0.155, 0.082, 0.035, color, 0.54))
  marks.add('fish-' + (i + 1), g, [0, 0.05, 0], 0.46)
  return { g, tail, jump: -1 }
}

export function beach(root: Group, bag: Bag, marks: Targets) {
  const rand = rng(603)
  const dry = new Color('#FFE4A6'), wet = new Color('#EAB97E')
  const land = new Terrain({
    x0: -48, x1: 48, z0: -54, z1: 12, cell: 0.45,
    sample(x, z) {
      const shore = shoreAt(x, z)
      return { h: z > 2.9 ? 0.32 : landHeight(shore), shore }
    },
    color: (x, z, _, s) => Math.abs(x) > 7 && z < -1.3 && s < -2 ? '#9DD373'
      : wet.clone().lerp(dry, Math.min(1, Math.max(0, -s * 0.79 + 0.02 * Math.sin(x * 3)))),
  }, bag)
  const sea = new Lagoon({
    sea: land.sea, seaBox: land.seaBox, bands: ['#93E7D9', '#42DCC9', '#14C7D0', '#0989BC', '#516EB7'],
    steps: [0.34, 1.36, 3.3, 8], haze: '#C6F4FF', hazeNear: 36, hazeFar: 101, grid: 62, cell: 0.49, caustics: 1,
  }, bag)
  Object.assign(sea.waves, { height: 0.46, length: 7.8, speed: 2.1, dir: { x: 0.12, z: 1 }, chop: 0.55 })
  // Seen beyond both cutaway interiors too. Moving this group between sets keeps one copy of the
  // shoreline, the headlands, the waves and the distant boat, even if she keeps opening the door.
  const coast = new Group()
  coast.add(land.mesh, sea.near, sea.far)
  root.add(coast)
  const rope = new SwimRope(bag, root)
  const seaY = (x: number, z: number, t: number) => sea.heightAt(x, z, t, shoreAt(x, z))
  const spray = new Particles({ kind: 'spray', count: 180, colors: ['#FAFFFF', '#93F4FF', '#FFFFFF'] }, bag)
  const foam = new Particles({ kind: 'foam', count: 70, opacity: 0.81 }, bag)
  root.add(spray.mesh, foam.mesh)
  const a: BufferGeometry[] = [
    plank(0, ROAD.y - 0.08, ROAD.z, 106, 0.16, 3.49, '#968AA5'),
    plank(0, LANE - 0.109, 2.87, 93, 0.22, 0.24, C.milk),
    plank(0, ROAD.y - 0.078, 18.39, 93, 0.15, 24, '#B1D86B'),
  ]
  for (let j = -60; j <= 60; j++) {
    const x = j * 0.61
    a.push(plank(x, LANE - 0.029, 1.98, 0.593, 0.078, 1.62, j % 2 ? '#EEB074' : '#F5C07F'))
    if (j % 4 === 0) a.push(plank(x, ROAD.y + 0.007, 6.09, 1.29, 0.02, 0.093, C.milk))
  }
  // Flowers beyond the road, clear of the car and both its mirrors.
  for (let i = -30; i <= 30; i++) {
    const x = i * 1.25, z = 8.34 + rand() * 0.82
    a.push(oval(x, 0.42, z, 1.031, 0.741 + rand() * 0.544, 0.886, i % 2 ? '#54AF62' : '#90CD4F', 0, 9))
    a.push(...flower(x + 0.36, 1.244, z + 0.014, 0.213, i % 3 ? C.rose : C.gold))
  }
  // The outlying headlands are beyond the swim rope. Limestone silhouettes leave a gap at sea in the middle.
  const headlands: BufferGeometry[] = []
  for (const [x, z, r, h] of [[-17, -33, 6, 14], [20, -39, 7.8, 19], [-37, -61, 13, 23], [-3, -71, 10.5, 21], [40, -62, 14, 27], [9, -50, 4.9, 14]]) {
    headlands.push(...tower({ x, z, r, h }, { seg: 10 }))
  }
  toy(coast, bag, [0, 0, 0], ...headlands)
  for (const s of [-1, 1]) {
    a.push(plank(s * END, 0.855, 1.48, 1, 0.61, 2.68, C.honey))
    for (let j = 0; j < 3; j++) a.push(pot(C.teal).translate(s * END, 1.15, 0.62 + 0.86 * j))
    for (let j = 0; j < 18; j++) a.push(oval(s * (7.57 + 0.51 * rand()), 0.14, -7.38 - j * 0.94,
      1.48, 0.51 + rand() * 0.78, 1.12, j % 2 ? '#9286A0' : '#776F8A', rand() * 0.25, 8))
    for (let j = 0; j < 31; j++) {
      const x = s * (7.8 + rand() * 21), z = -9.325 - rand() * 2.5
      a.push(oval(x, 1.2, z, 1.65, 1.74 + rand() * 1.5, 1.6, ['#238376', '#52AF63', '#87CF66'][j % 3], 0, 9))
    }
  }
  // Flat sand speckles and tiny shells are underfoot. No obstacle between her and the water.
  for (let j = 0; j < 171; j++) {
    const x = rand() * 12.2 - 6.1, z = rand() * 8.4 - 7.42
    const h = floorAt(x, z)
    if (j % 17 === 0) a.push(shell(0.115, [C.milk, C.pale]).rotateX(-1.35).translate(x, h + 0.029, z))
    else a.push(oval(x, h + 0.008, z, 0.03 + rand() * 0.063, 0.01, 0.042, j % 3 ? '#F4C88B' : '#FFF6CF', 0, 5))
  }
  toy(root, bag, [0, 0, 0], ...a)
  const palms = PALMS.map(([x, z, h], i) => {
    const palm = toy(root, bag, [x, LANE, z], ...palmGeo(rand, v(), h, v(0, 0, -0.18), 0.72))
    // Let her shake the trunk where she can reach it, below the corner controls.
    marks.add('palm-' + i, palm, [0, h * 0.54, 0], 0.66, 1)
    return palm
  })
  const sign = toy(root, bag, [-2.14, LANE, -0.64],
    rod([0, 0, 0], [0, 1.73, 0], 0.068, C.honey),
    plank(0, 1.26, 0.01, 1.11, 0.57, 0.12, C.teal),
    shell(0.247).translate(0, 1.22, 0.114),
    ...[-1, 1].map(s => P.prism([[s * 0.56, 1], [s * 0.84, 1.24], [s * 0.56, 1.55]], 0.12, C.teal)),
    ...flower(0, 1.73, 0, 0.22, C.rose))
  marks.add('post', sign, [0, 1.27, 0], 0.6)
  const boat = toy(coast, bag, [0, 0, -27], ...restingLongtail({ bottom: '#4776AF', rail: C.rose, line: C.milk, side: C.brown, inside: C.honey, floor: C.bread }, C.mango, 6.7))
  marks.add('boat', boat, [0, 0.76, 0], 1.52, 1)
  const umbrella = parasol(root, bag, marks)
  const fort = castle(root, bag, marks)
  const crabby = crab(root, bag, marks)
  const fishes = Array.from({ length: 5 }, (_, i) => fish(root, bag, marks, i))
  const ball = toy(root, bag, [1.78, 0.56, -6.4],
    P.sphere(0.32, C.milk), ...[C.pink, C.mint, C.gold].map((color, j) =>
      oval(0, 0, 0, 0.327, 0.323, 0.154, color, 0, 16).rotateY(j * Math.PI / 3)))
  marks.add('ball', ball, [0, 0, 0], 0.4)
  const ring = toy(root, bag, [0, 0, 0], P.torus(0.44, 0.159, C.rose, { rot: FLAT }),
    ...Array.from({ length: 8 }, (_, i) => P.torus(0.44, 0.164, C.milk, { rot: FLAT }, 0.23).rotateY(i * Math.PI / 4)),
    shell(0.19, [C.gold, C.milk]).translate(0, 0.085, 0.57))
  marks.add('paddle', ring, [0, 0.15, 0], 0.57)
  let crabAt = -10, ballAt = -10, parasolAt = -10, fortAt = -10, boatAt = -10
  const palmAt = palms.map(() => -10)
  let stroke = 0
  function poke(id: string, t: number) {
    if (id === 'crab') { crabAt = t; sfx.plop() }
    else if (id === 'ball') { ballAt = t; sfx.plop() }
    else if (id === 'parasol') { parasolAt = t; sfx.flutter() }
    else if (id === 'boat') { boatAt = t; sfx.toot() }
    else if (id === 'sandcastle') { fortAt = t; sfx.sand() }
    else if (id.startsWith('palm-')) { palmAt[+id.slice(5)] = t; sfx.rustle() }
    else if (id.startsWith('fish-')) { fishes[+id.slice(5) - 1].jump = 0; sfx.splash() }
    else return false
    return true
  }
  function update(dt: number, t: number, x: number, z: number, swimming: boolean, speed: number) {
    sea.update(t, x, z)
    rope.update(dt, t, x, z, swimming, LIMIT, waterEdge, (x, z) => seaY(x, z, t))
    const jump = (start: number, dur: number) => Math.sin(Math.min(1, (t - start) / dur) * Math.PI)
    const bounce = jump(ballAt, 1.38)
    ball.position.x = 1.84 + 0.34 * Math.sin(t * 1.3) + bounce * 0.38
    ball.position.y = floorAt(ball.position.x, ball.position.z) + 0.333 + bounce * 1.32
    ball.rotation.y = t * 0.53 + bounce * 6.3
    ball.rotation.z = t + bounce
    boat.position.x = Math.sin(t * 0.087 + 0.33) * 22
    boat.rotation.y = Math.atan2(Math.cos(t * 0.087 + 0.33) * 14, 1)
    boat.position.y = seaY(boat.position.x, -27, t) + 0.07 + jump(boatAt, 1.24) * 0.51
    boat.rotation.z = Math.sin(t * 2) * 0.05
    umbrella.rotation.y = 0.1 * t + 2.7 * jump(parasolAt, 1.51)
    fort.scale.y = 1 + 0.45 * jump(fortAt, 0.73)
    palms.forEach((p, i) => { p.rotation.z = 0.015 * Math.sin(t * 1.4 + i) + jump(palmAt[i], 1.32) * Math.sin(18 * (t - palmAt[i])) * 0.046 })
    crabby.root.position.x = -1.66 + Math.sin(t * 0.7) * 0.49 - jump(crabAt, 1.18)
    crabby.root.position.y = floorAt(crabby.root.position.x, -7) + jump(crabAt, 0.6) * 0.47
    crabby.claws.forEach((claw, i) => { claw.rotation.z = Math.sin(t * 7 + i * 3) * 0.33 })
    fishes.forEach(({ g, tail }, i) => {
      const f = fishes[i]
      const phase = t * 0.72 + i * 2.39
      g.position.x = (i % 2 ? -1 : 1) * 1.87 + Math.sin(phase) * 1.75
      g.position.z = -10.1 - i * 2.12 + Math.cos(phase) * 0.7
      if (f.jump < 0 && Math.hypot(x - g.position.x, z - g.position.z) < 1.4 && swimming) f.jump = 0
      if (f.jump >= 0) {
        f.jump += dt
        if (f.jump > 0.83) {
          spray.burst(g.position.x, 0.21, g.position.z, 15, 0.84, 1.87, 0.09)
          f.jump = -1
        }
      }
      const k = f.jump < 0 ? 0 : f.jump / 0.83
      g.position.y = seaY(g.position.x, g.position.z, t) + 0.017 + 0.94 * Math.sin(k * Math.PI)
      g.rotation.y = Math.atan2(Math.sin(phase) * 0.7, Math.cos(phase) * 1.75)
      g.rotation.z = k ? Math.cos(k * Math.PI) * 0.79 : Math.sin(t * 4 + i) * 0.06
      tail.rotation.y = Math.sin(phase * 19) * 0.58
    })
    ring.visible = swimming
    if (swimming) {
      const y = seaY(x, z, t)
      ring.position.set(x, y + 0.102, z)
      ring.rotation.z = 0.092 * Math.sin(3 * t)
      if (speed > 0.22 && (stroke -= dt) < 0) {
        stroke = 0.36
        sfx.paddles()
        foam.emit(x, y + 0.081, z, 0, 0, 0, 0.49, 0.55)
        spray.burst(x, y + 0.05, z, 7, 1.39, 1.51, 0.073)
      }
    }
    spray.update(dt)
    foam.update(dt)
  }
  return { coast, boat, update, poke, seaY, sea, rope, spray, ball, crabby }
}
