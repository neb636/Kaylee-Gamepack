// Noodle is a single soft tube, with a butter-colored belly and a candy stripe that runs down to his tail
// as he gulps. The hoops follow a moving spine. No new geometry or materials are made while she plays.
import { BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, Group, Vector3 } from 'three'
import type { Bag } from '../../../../../engine3d/dispose'
import { P, solid } from '../../../../../engine3d/geo'
import { clamp, damp } from '../../../../../../sdk/math'
import { BASKET } from './layout'
import { C, FLAT, cookie, flower, oval, rod, round, toy, v } from './shapes'
import type { Targets } from './targets'
import { sfx } from './sounds'

const HOOPS = 54
const SIDES = 13
const TAU = Math.PI * 2
const positions = ['snack', 'jam', 'flower']
const FORMS = [0, 5, 6]
function body(bag: Bag, root: Group) {
  const g = new BufferGeometry()
  const vertices = (HOOPS + 1) * SIDES
  const attribute = () => new BufferAttribute(new Float32Array(vertices * 3), 3).setUsage(DynamicDrawUsage)
  const p = attribute(), n = attribute(), color = attribute()
  const index: number[] = []
  const pink = new Color('#FF639D'), cream = new Color('#FFE5BC'), stripe = new Color('#EF397E')
  for (let i = 0; i <= HOOPS; i++) for (let j = 0; j < SIDES; j++) {
    const a = i * SIDES + j, b = i * SIDES + (j + 1) % SIDES
    if (i < HOOPS) index.push(a, b, a + SIDES, b, b + SIDES, a + SIDES)
    const c = j >= 8 && j <= 11 ? cream : i % 6 === 4 ? stripe : pink
    color.setXYZ(a, c.r, c.g, c.b)
  }
  g.setIndex(index)
  g.setAttribute('position', p)
  g.setAttribute('normal', n)
  g.setAttribute('color', color)
  const snake = solid(g, bag, false)
  snake.children[0].frustumCulled = false
  root.add(snake)
  const spine = Array.from({ length: HOOPS + 1 }, () => v())
  const tangent = v(), side = v(), up = v(), d = v(), axis = v(0, 1, 0)
  const circ = Array.from({ length: SIDES }, (_, j) => [Math.cos(j * TAU / SIDES), Math.sin(j * TAU / SIDES)])
  return (head: Vector3, t: number, gulp: number, curl: number, treat: number) => {
    for (let i = 0; i <= HOOPS; i++) {
      const s = i / HOOPS, a = s * 11.3 + 1.73 + 0.17 * Math.sin(t * 2 + s * 4)
      const neck = clamp((s - 0.59) / 0.41)
      const r = 0.62 - s * 0.55
      const knot = (1 - s) * TAU * 1.38
      // His body draws the last cookie in the air. The heart dips between the two lobes,
      // the star has five points, and the flower opens up in six round petals.
      const radius = treat === 6 ? 0.297 + 0.26 * Math.abs(Math.cos(knot * 3)) : 0.447 + 0.131 * Math.cos(knot * 5)
      const dx = treat === 5 ? 0.56 * Math.sin(knot) ** 3 : Math.sin(knot) * radius
      const dy = treat === 5 ? 0.39 * Math.cos(knot) - 0.16 * Math.cos(knot * 2) - 0.072 * Math.cos(knot * 3) : Math.cos(knot) * radius
      const x = Math.sin(a) * r * (1 - curl) + curl * dx
      const y = 0.405 + 0.17 * s + neck * neck * (head.y - 0.54)
        + curl * (1 - neck) * (0.52 + dy)
      spine[i].set(x * (1 - neck) + head.x * neck, y, Math.cos(a) * r * 0.72 * (1 - neck) + head.z * neck)
    }
    side.set(1, 0, 0)
    for (let i = 0; i <= HOOPS; i++) {
      const s = i / HOOPS
      tangent.subVectors(spine[Math.min(HOOPS, i + 1)], spine[Math.max(0, i - 1)]).normalize()
      if (!i) side.crossVectors(axis, tangent)
      up.crossVectors(tangent, side).normalize()
      side.crossVectors(up, tangent).normalize()
      const radius = (0.085 + 0.064 * s) * Math.min(1, 0.032 + i / 6) + Math.max(0, 1 - Math.abs(s - 1 + gulp * 1.4) * 8) * 0.079
      for (let j = 0; j < SIDES; j++) {
        const [a, b] = circ[j]
        d.copy(side).multiplyScalar(a).addScaledVector(up, b)
        const k = i * SIDES + j, q = spine[i]
        n.setXYZ(k, d.x, d.y, d.z)
        p.setXYZ(k, q.x + radius * d.x, q.y + radius * d.y, q.z + radius * d.z)
      }
    }
    p.needsUpdate = n.needsUpdate = true
  }
}

export function makeNoodle(parent: Group, bag: Bag, marks: Targets) {
  const root = new Group()
  root.position.set(BASKET[0], 0, BASKET[1])
  parent.add(root)
  const bed = toy(root, bag, [0, 0, 0],
    P.cyl(0.814, 0.694, 0.32, C.honey, { at: [0, 0.16, 0] }, 36),
    ...[0, 1, 2, 3].map(j => P.torus(0.714 + j * 0.035, 0.045, j % 2 ? C.bread : '#CE8454', { at: [0, 0.056 + j * 0.083, 0], rot: FLAT })),
    oval(0, 0.31, 0, 0.789, 0.105, 0.787, C.paleBlue, 0, 25),
    ...flower(0, 0.185, 0.808, 0.168, C.milk))
  marks.add('noodle', bed, [0, 0.66, 0], 0.78, 3)
  const draw = body(bag, root)
  const head = toy(root, bag, [0, 1.06, 0],
    oval(0, 0, 0, 0.359, 0.312, 0.299, '#FF72AA', 0, 28),
    oval(0, -0.088, 0.147, 0.345, 0.193, 0.222, '#FF86B8', 0, 26),
    oval(0, -0.175, 0.161, 0.31, 0.116, 0.196, '#FFEDCE', 0, 22),
    ...[-1, 1].flatMap(s => [
      oval(0.234 * s, -0.083, 0.291, 0.06, 0.031, 0.019, '#FF4386', 0.08, 12),
      oval(s * 0.042, -0.07, 0.367, 0.012, 0.016, 0.008, '#B5466A', s * 0.41, 8),
      rod([s * 0.19, 0.123, 0.248], [s * 0.221, 0.153, 0.227], 0.009, C.plum),
    ]),
    ...flower(-0.196, 0.246, 0.11, 0.123, C.white))
  marks.add('noodle-head', head, [0, 0, 0.16], 0.335, 4)
  const eyes = [-1, 1].map(s => toy(head, bag, [s * 0.147, 0.046, 0.269],
    oval(0, 0, 0, 0.074, 0.095, 0.052, '#452450', 0, 18),
    oval(0.02, 0.037, 0.045, 0.025, 0.031, 0.014, C.white),
    oval(-0.023, -0.034, 0.044, 0.012, 0.011, 0.009, C.white)))
  const mouth = toy(head, bag, [0, -0.142, 0.342], oval(0, 0, 0, 0.084, 0.044, 0.018, '#782556'),
    oval(0, -0.015, 0.012, 0.052, 0.025, 0.009, '#FF6582'))
  const tongue = toy(head, bag, [0, -0.15, 0.35],
    round(0, 0, 0.046, 0.039, 0.018, 0.099, 0.009, C.pink),
    ...[-1, 1].map(s => rod([0, 0, 0.081], [s * 0.044, 0, 0.138], 0.014, C.pink, 0.003)))
  const blanket = toy(root, bag, [0.47, 0.407, -0.15], round(0, 0, 0, 0.51, 0.22, 0.52, 0.09, C.iris),
    ...[-1, 0, 1].map(i => oval(i * 0.137, 0.112, 0, 0.04, 0.009, 0.044, C.milk)))
  marks.add('cuddle', blanket, [0, 0.14, 0], 0.215)
  const snacks = FORMS.map((id, i) => {
    const g = toy(root, bag, [0, 0.254, 0.982], cookie(id))
    marks.add(positions[i], g, [0, 0, 0], 0.222, 5)
    return g
  })
  const plate = toy(root, bag, [0, 0.067, 0.98], round(0, 0, 0, 1.75, 0.096, 0.52, 0.046, C.milk),
    round(0, 0.051, 0, 1.66, 0.017, 0.46, 0.008, C.mint))
  let nibble = -1, bite = -1, at = 0, wiggle = -20, nap = false, drop = -1, count = 0, treat = 0
  const target = v(), start = v(), h = head.position
  const spots = snacks.map(() => v())
  function display(on: boolean, stock: string) {
    plate.visible = on
    const n = 1 + Number(stock.includes('5')) + Number(stock.includes('6'))
    let idx = 0
    snacks.forEach((g, i) => {
      g.visible = on && (!i || stock.includes(String(FORMS[i])))
      if (g.visible) spots[i].set((idx++ - (n - 1) / 2) * 0.55, 0.312, 0.976)
      g.position.copy(spots[i])
    })
    if (!on) nibble = drop = -1
  }
  function grab(id: string) {
    const i = positions.indexOf(id)
    if (i < 0 || !snacks[i].visible) return false
    nap = false
    if (nibble !== -1) snacks[nibble].position.copy(spots[nibble])
    nibble = i
    drop = -1
    target.copy(spots[i])
    return true
  }
  function release() {
    if (nibble === -1) return
    start.copy(snacks[nibble].position)
    drop = 0
  }
  return {
    display, grab, release,
    move(x: number, y: number) {
      if (nibble !== -1) target.set(clamp(x - root.position.x, -1.19, 1.19), clamp(y, 0.24, 1.84), 0.58)
    },
    pet(sleep = false) {
      nap = sleep && !nap
      wiggle = at
      if (nap) sfx.snore()
      else sfx.wiggle()
    },
    get asleep() { return nap },
    get fed() { return count },
    update(dt: number, t: number, chase: number) {
      at = t
      const k = damp(dt, chase)
      const hungry = nibble >= 0, tickle = clamp(1 - (t - wiggle) / 1.6)
      const curl = bite < 0 ? 0 : Math.sin(clamp((bite - 0.3) / 1.32) * Math.PI)
      const tx = hungry ? target.x * 0.63 : Math.sin(t * 2.24) * (0.105 + tickle * 0.4)
      const ty = hungry ? clamp(target.y, 0.73, 1.56) : 1.09 + Math.sin(t * 3.1) * 0.047 + tickle * 0.19 + curl * 0.33
      h.x += ((nap ? 0.196 : tx) - h.x) * k
      h.y += ((nap ? 0.64 : ty) - h.y) * k
      h.z += ((nap ? 0.16 : hungry ? 0.22 : 0.047) - h.z) * k
      head.rotation.set(hungry ? clamp(h.y - target.y, -0.36, 0.5) : -0.08, tx * 0.38 + (hungry ? 0 : 0.179), Math.sin(t * 2.7) * 0.093 + tickle * Math.sin(t * 13) * 0.2)
      const blink = nap ? 0.1 : Math.max(0.08, Math.min(1, Math.abs(t % 3.4 - 1) * 14))
      for (const e of eyes) e.scale.y = blink
      mouth.scale.y = nap ? 0.14 : hungry ? 1.78 : 0.53 + 0.44 * tickle
      tongue.visible = !nap && !hungry && Math.cos(t * 4.53) > 0.82
      tongue.rotation.x = 0.39 + Math.sin(t * 37) * 0.22
      blanket.position.x += ((nap ? 0.018 : 0.47) - blanket.position.x) * k
      blanket.position.z += ((nap ? 0.427 : -0.15) - blanket.position.z) * k
      blanket.scale.x += ((nap ? 2.36 : 1) - blanket.scale.x) * k
      if (bite >= 0 && (bite += dt) > 1.8) bite = -1
      snacks.forEach((food, i) => {
        if (!food.visible) return
        food.rotation.y = 0.19 * Math.sin(t * 3 + i)
        if (nibble !== i) {
          food.position.copy(spots[i])
          food.scale.setScalar(Math.min(1, food.scale.x + dt * 3.2))
          food.rotation.x = -0.54
          return
        }
        food.rotation.x = -0.12
        if (drop < 0) { food.position.copy(target); return }
        drop = clamp(drop + dt * 2.58)
        food.position.copy(start).lerp(v(h.x, h.y - 0.12, h.z + 0.34), drop)
        food.position.y += 0.21 * Math.sin(Math.PI * drop)
        food.scale.setScalar(1 - drop ** 3)
        if (drop >= 1) {
          count++
          treat = FORMS[i]
          bite = 0
          drop = nibble = -1
          sfx.gulp()
        }
      })
      draw(h, t, bite < 0 ? 2 : bite, curl, treat)
    },
  }
}
