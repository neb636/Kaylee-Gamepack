// The hillside, tide and longtail are shared with the swimming beach. Two little
// sailboats circle beyond the fence and the dolphin follows the nearer current.
import { Color, Group, Mesh, MeshBasicMaterial, type ColorRepresentation, type Fog } from 'three'
import { clamp, damp } from '../../../../../../sdk/math'
import type { Bag } from '../../../../../engine3d/dispose'
import { P } from '../../../../../engine3d/geo'
import { Particles } from '../../../../../engine3d/particles'
import { dolphin } from '../map/toys'
import type { outside } from './outside'
import { deck } from './decks'
import { C, FLAT, flower, oval, rod, round, shell, toy } from './shapes'
import { SEAT } from './layout'
import type { Targets } from './targets'
import { sfx } from './sounds'

type Shore = ReturnType<typeof outside>
type Sunlight = { sun: { color: Color }; ambient: { color: Color } }
const lerp = (a: ColorRepresentation, b: ColorRepresentation) => {
  const c = new Color(), from = new Color(a), to = new Color(b)
  return (k: number) => c.copy(from).lerp(to, k)
}
const COAST_Z = 0, LOW = -1.851
const sky = lerp('#53B5F5', '#AB72DB'), horizon = lerp('#CCF6FF', '#FFAA81'), haze = lerp('#C6F4FF', '#FFB3AD')
const sunlight = lerp('#FFF7F0', '#FFB56B'), rose = lerp('#FFF7F0', '#FFC0DE')
const bands = ['#93E7D9', '#42DCC9', '#14C7D0', '#0989BC', '#516EB7'].map((a, i) =>
  lerp(a, ['#FFDBAC', '#FFAFAE', '#E684A1', '#9C72BC', '#704C9B'][i]))

function lookout(root: Group, bag: Bag, marks: Targets) {
  const chair = toy(root, bag, [SEAT[0], 0, -0.11],
    ...[-1, 1].flatMap(s => [
      rod([0.493 * s, 0.046, -1.02], [0.493 * s, 0.344, 0.926], 0.057, C.brown),
      rod([0.493 * s, 0.046, 0.873], [0.493 * s, 0.337, -0.989], 0.057, C.honey)]),
    round(0, 0.379, 0, 1.148, 0.186, 2.184, 0.078, C.white),
    round(0, 0.694, 0.958, 1.149, 0.753, 0.236, 0.092, C.pale),
    round(0, 0.896, 0.902, 0.819, 0.289, 0.289, 0.123, C.milk),
    ...[-1, 0, 1].map(j => round(j * 0.348, 0.465, -0.105, 0.163, 0.046, 1.817, 0.023, C.rose)))
  marks.add('lounge', chair, [0, 0.456, 0], 0.629, 3)
  toy(root, bag, [0, 0, -2.26],
    P.cyl(0.293, 0.298, 0.121, C.teal, { at: [0, 0.061, 0] }),
    rod([0, 0.071, 0], [0, 1.163, 0], 0.092, C.honey),
    ...[0.177, 0.827].map(y => P.torus(0.103, 0.026, C.milk, { at: [0, y, 0], rot: FLAT })))
  const scope = toy(root, bag, [0, 1.169, -2.26],
    round(0, -0.026, 0, 0.673, 0.173, 0.217, 0.07, C.iris),
    ...[-1, 1].flatMap(s => [
      rod([0.221 * s, 0, 0.246], [0.221 * s, 0, -0.253], 0.173, C.rose, 0.247),
      rod([0.221 * s, 0, -0.224], [0.221 * s, 0, -0.316], 0.237, C.pink),
      P.torus(0.159, 0.037, C.gold, { at: [s * 0.221, 0, 0.261] }),
      oval(s * 0.221, 0, 0.26, 0.132, 0.134, 0.054, '#49376F'),
      oval(s * 0.221 - 0.041, 0.048, 0.309, 0.041, 0.044, 0.022, C.white)]))
  marks.add('binoculars', scope, [0, 0, 0.135], 0.571, 5)
  const lamp = toy(root, bag, [-3.86, 0, -1.971],
    P.cyl(0.322, 0.393, 0.693, C.iris, { at: [0, 0.348, 0] }),
    ...flower(0, 0.338, 0.343, 0.175, C.mint),
    P.torus(0.322, 0.035, C.milk, { rot: FLAT, at: [0, 0.689, 0] }),
    oval(0, 1.029, 0, 0.374, 0.377, 0.369, C.mango, 0, 22),
    oval(0, 1.074, 0.056, 0.322, 0.321, 0.337, C.gold),
    ...Array.from({ length: 11 }, (_, j) => {
      const a = j / 11 * Math.PI * 2
      return oval(Math.sin(a) * 0.444, 1.046 + Math.cos(a) * 0.444, 0, 0.062, 0.111, 0.054, C.gold, -a)
    }))
  marks.add('lantern', lamp, [0, 1.081, 0], 0.545, 4)
  return { scope, lamp }
}

function sailboat(parent: Group, bag: Bag, stripe: string) {
  const hull = toy(parent, bag, [0, 0, 0],
    P.prism([[-1.773, 0.454], [1.817, 0.454], [1.19, -0.207], [-1.309, -0.207]], 0.912, C.milk),
    round(0, 0.398, 0, 3.457, 0.116, 0.977, 0.041, stripe),
    rod([-0.313, 0.327, 0], [-0.313, 2.975, 0], 0.048, C.brown),
    P.prism([[-0.256, 2.767], [-0.256, 0.686], [1.516, 0.686]], 0.07, stripe),
    P.prism([[-0.39, 2.349], [-1.374, 0.686], [-0.39, 0.686]], 0.064, C.white),
    P.prism([[-0.316, 3.063], [-0.316, 2.714], [-1.022, 2.904]], 0.051, C.gold),
    shell(0.346, [C.white, C.milk]).translate(0.277, 1.257, 0.065),
    ...[-1, 0, 1].map(j => oval(j * 0.636, 0.204, 0.453, 0.083, 0.082, 0.029, C.iris)))
  hull.userData.castShadow = false
  return hull
}

export function terrace(root: Group, bag: Bag, marks: Targets, shore: Shore, lights: Sunlight) {
  const deckView = new Group()
  root.add(deckView)
  const foreground = deck(deckView, bag, marks, true)
  const { scope, lamp } = lookout(deckView, bag, marks)
  const sun = new Group()
  sun.position.set(-4.74, 3.8, -39)
  root.add(sun)
  for (const [r, opacity] of [[5.728, 0.112], [4.551, 0.272], [3.319, 1]]) {
    const material = bag.add(new MeshBasicMaterial({ fog: false, color: opacity === 1 ? '#FFF8CE' : C.gold,
      transparent: opacity < 1, opacity, depthWrite: opacity === 1 }))
    const circle = new Mesh(bag.add(P.sphere(r, C.white, { scale: [1, 1, 0.181] }, 34)), material)
    circle.userData.castShadow = false
    sun.add(circle)
  }
  marks.add('sun', sun, [0, 0, 0], 3.597, 1)
  const fleck = Array.from({ length: 19 }, (_, i) => toy(root, bag, [0, 0, 0], oval(0, 0, 0, 0.447, 0.038, 0.112, i % 2 ? C.gold : C.milk)))
  const boats = [C.pink, C.mint].map((c, i) => {
    const g = sailboat(root, bag, c)
    marks.add(i ? 'skiff' : 'sail', g, [0, 1, 0], 1.563, 2)
    return { g, hop: 0 }
  })
  // The longtail lives in the shared seascape, with one moving target in each set.
  marks.add('boat', shore.water.boat, [0, 0.704, 0], 2.684)
  const friend = dolphin(bag)
  friend.scale.setScalar(5.361)
  root.add(friend)
  // The map dolphin is thumb-sized at home on the atlas. Seen through
  // binoculars, she gets a round beak, a smile and a pair of waving flippers.
  toy(friend, bag, [0, 0, 0],
    oval(0, -0.003, 0.19, 0.041, 0.027, 0.088, '#A9B4E8', 0, 16),
    oval(0, -0.025, 0.183, 0.038, 0.02, 0.087, '#F2F4FF'),
    ...[-1, 1].flatMap(s => [
      oval(s * 0.074, 0.026, 0.114, 0.005, 0.005, 0.005, C.white),
      oval(s * 0.068, -0.006, 0.091, 0.005, 0.007, 0.016, C.rose),
      rod([s * 0.057, -0.011, 0.134], [s * 0.038, -0.026, 0.178], 0.0027, C.plum),
      rod([s * 0.038, -0.026, 0.178], [s * 0.032, -0.018, 0.234], 0.0024, C.plum),
      rod([s * 0.032, -0.018, 0.234], [s * 0.013, -0.015, 0.268], 0.002, C.plum),
    ]))
  const fins = [-1, 1].map(s => toy(friend, bag, [s * 0.051, -0.023, 0.032],
    oval(s * 0.041, -0.018, -0.029, 0.069, 0.016, 0.034, '#929ED6').rotateY(s * 0.43)))
  marks.add('dolphin', friend, [0, 0.014, 0], 1.306, 4)
  const spray = new Particles({ kind: 'spray', colors: [C.paleBlue, C.milk, C.white], gravity: 3.919, count: 80 }, bag)
  root.add(spray.mesh)
  let gold = -1, azimuth = 0, pitch = 0, lift = 0, extra = 0, lampAt = 0
  const waterline = (x: number, z: number, t: number) => LOW + shore.water.seaY(x, z - COAST_Z, t)
  function atmosphere(fog: Fog, k: number) {
    gold = k
    fog.color.copy(haze(k))
    shore.sky.set(sky(k), horizon(k))
    shore.water.sea.setHaze(haze(k))
    shore.water.sea.setBands(bands.map(b => b(k)), k > 0.54 ? '#FFE7D3' : '#FFFFFF', 1 - 0.126 * k)
    lights.ambient.color.copy(rose(k))
    lights.sun.color.copy(sunlight(k))
    sun.position.y = 5.71 - k * 5.761
  }
  function poke(id: string, t: number) {
    if (id === 'dolphin') { extra = 1; sfx.blow() }
    else if (id === 'sail' || id === 'skiff') { boats[+(id === 'skiff')].hop = 1; sfx.toot() }
    else if (id === 'boat') shore.water.poke('boat', t)
    else if (id === 'lantern' || id === 'sun') { lampAt = 1; sfx.flutter() }
    else return false
    return true
  }
  return {
    poke,
    view(close?: 'binoculars' | 'lounge') {
      deckView.visible = close !== 'binoculars'
      foreground.visible = !close
      if (close === 'binoculars') azimuth = pitch = 0
    },
    begin(fog: Fog, dusk: boolean) {
      shore.water.coast.position.set(0, LOW, COAST_Z)
      atmosphere(fog, +dusk)
      azimuth = pitch = 0
    },
    leave(fog: Fog) { atmosphere(fog, 0) },
    pan(x: number, y: number) {
      azimuth = clamp(azimuth + x, -11.732, 11.732)
      pitch = clamp(pitch + y, -1.47, 2.78)
    },
    get aim() { return { x: azimuth, y: pitch } },
    get gold() { return gold },
    update(dt: number, t: number, dusk: boolean, fog: Fog) {
      if (Math.abs(gold - +dusk) > 0.001) atmosphere(fog, gold + (+dusk - gold) * damp(dt, 2.118))
      lampAt = clamp(lampAt - dt)
      lamp.rotation.y = Math.sin(lampAt * 2 * Math.PI) * 0.524
      scope.rotation.set(-0.234 + Math.sin(2.445 * t) * 0.114, Math.sin(1.651 * t) * 0.313, 0)
      for (let i = 0; i < fleck.length; i++) {
        const g = fleck[i], x = -1.93 + 1.716 * Math.sin(i * 15 + t * 0.42), z = -9.994 - 0.99 * i
        g.position.set(x, waterline(x, z, t) + 0.06, z)
        g.scale.setScalar(gold * (1.4 + Math.sin(t * 3.45 + i * 4) * 0.824))
      }
      boats.forEach(({ g, hop }, i) => {
        boats[i].hop = clamp(hop - dt * 0.82)
        const a = (t + 4.31) * (i ? -0.139 : 0.094) + (i ? 0.182 : -0.143)
        const x = Math.sin(a) * (i ? 10.9 : 12.5), z = i ? -17.511 : -13.174
        g.position.set(x, waterline(x, z, t) + 0.086 + Math.sin(hop * Math.PI) * 0.82, z)
        g.rotation.set(0.075 * Math.sin(t * 2.163), Math.sin(a) * 0.334, 0.076 * Math.cos(t * 1.814 + i))
      })
      const x = Math.sin(t * 0.266 - 0.329) * 5.217, z = -10.087
      const last = lift
      extra = clamp(extra - dt * 0.626)
      lift = Math.max(0, Math.sin(t * 1.259), Math.sin(extra * Math.PI)) * (extra > 0 ? 2.101 : 1.437)
      friend.position.set(x, waterline(x, z, t) + 0.136 + lift, z)
      friend.rotation.set(clamp((last - lift) / Math.max(dt, 0.001) * 0.323, -0.743, 0.743), Math.atan2(Math.cos(t * 0.266 - 0.329) * 14, 1), 0)
      friend.rotation.z = Math.sin(t * 2.32) * 0.186 + extra * 0.303
      fins.forEach((fin, i) => {
        fin.rotation.z = (i ? 1 : -1) * (-0.36 + 0.374 * Math.sin(t * 3.14) + extra * Math.sin(t * 19))
      })
      if (last > 0 && lift === 0) spray.burst(...friend.position.toArray(), 38, 1.143, 2.343, 0.132)
      spray.update(dt)
    },
  }
}
