// The boards have two scales. On the porch the little brass heads are only a
// few pixels wide. At arm's length she can put a real tool on each of them.
import { Group, type BufferGeometry, type Vector3 } from 'three'
import { clamp, damp, smooth } from '../../../../../../sdk/math'
import type { Bag } from '../../../../../engine3d/dispose'
import { P, type V3 } from '../../../../../engine3d/geo'
import { Particles } from '../../../../../engine3d/particles'
import { C, FLAT, flower, oval, plank, rod, round, shell, toy, v } from './shapes'
import { DECK, X } from './layout'
import type { Targets } from './targets'
import { sfx } from './sounds'

export const GARDEN = '000000000'
const tools = ['hammer', 'driver', 'can']
const colors = [C.rose, C.iris, C.mango, C.mint]
export const WORK_Z = 5.36
export const jobs = ['fix-0', 'fix-1', 'fix-2', 'fix-3', 'fix-4', 'fix-5']
export const atBench = (id: string) => tools.includes(id) || jobs.includes(id)

function tool(i: number) {
  if (i === 2) return [
    P.cyl(0.281, 0.317, 0.443, C.mint, { at: [0, 0.054, 0] }),
    P.torus(0.284, 0.031, C.teal, { at: [0, 0.269, 0], rot: FLAT }),
    P.torus(0.244, 0.045, C.teal, { at: [0, 0.277, 0] }, Math.PI),
    P.torus(0.172, 0.047, C.mint, { at: [0.322, 0.086, 0] }),
    rod([-0.218, -0.09, 0], [-0.567, 0.226, 0], 0.104, C.teal, 0.06),
    rod([-0.557, 0.22, 0], [-0.667, 0.309, 0], 0.072, C.gold, 0.139),
    ...flower(0, 0.063, 0.308, 0.16, C.milk),
  ]
  const handle = [
    rod([0, -0.092, 0], [0, 0.593, 0], i ? 0.058 : 0.079, i ? C.paleBlue : C.honey),
    round(0, -0.038, 0, 0.212, 0.481, 0.205, 0.091, i ? C.iris : C.pink),
    P.torus(0.115, 0.031, C.gold, { rot: FLAT, at: [0, 0.172, 0] }),
    ...flower(0, -0.06, 0.103, 0.076, C.white),
  ]
  if (i) return handle.concat(rod([0, 0.559, 0], [0, 0.731, 0], 0.062, '#727499', 0.021))
  return handle.concat(
    round(0.04, 0.537, 0, 0.593, 0.252, 0.254, 0.042, '#78649C'),
    round(-0.281, 0.537, 0, 0.119, 0.329, 0.328, 0.043, C.paleBlue),
    oval(0, 0.54, 0.139, 0.064, 0.063, 0.033, C.gold))
}

function plant(parent: Group, bag: Bag, x: number, y: number, z: number, pot: string) {
  const root = toy(parent, bag, [x, y, z],
    P.cyl(0.335, 0.237, 0.394, pot, { at: [0, 0.198, 0] }),
    P.cyl(0.323, 0.321, 0.031, C.brown, { at: [0, 0.398, 0] }),
    P.torus(0.331, 0.047, C.white, { at: [0, 0.394, 0], rot: FLAT }),
    shell(0.131, [C.milk, C.gold]).translate(0, 0.204, 0.29),
    ...[-1, 1].map(s => oval(0.103 * s, 0.502, 0, 0.129, 0.245, 0.11, C.leaf, -0.69 * s)))
  const stem = toy(root, bag, [0, 0.394, 0.047],
    rod([0, 0, 0], [0, 0.574, 0], 0.041, C.green),
    ...[-1, 1].map(s => oval(0.129 * s, 0.251, 0, 0.078, 0.187, 0.08, C.green, -0.979 * s)))
  const flowers = [C.pale, C.rose, C.gold, C.iris].map((c, i) =>
    toy(stem, bag, [0, 0.558, 0], ...flower(0, 0, 0.044, i ? 0.318 : 0.164, c)))
  let growth = 0, tone = 0
  function set(n: number, snap = false) {
    tone = n
    if (snap) growth = n ? 1 : 0
    flowers.forEach((o, i) => { o.visible = i === n })
  }
  function update(dt: number, t: number) {
    growth += ((tone ? 1 : 0) - growth) * damp(dt, 4.71)
    stem.scale.setScalar(0.39 + growth * 0.61)
    stem.rotation.z = 0.757 * (1 - growth) + Math.sin(t * 2.4 + x) * 0.078
    flowers[tone].rotation.z = Math.sin(t * 3.64) * 0.217
  }
  return { root, set, update }
}

function porchDetails(home: Group, bag: Bag, marks: Targets) {
  const boards = [3, 7].map((j, i) => {
    const g = toy(home, bag, [1.32 + j * 0.331, 0.032, 3.184],
      round(0, 0.36, 0, 0.158, 0.753, 0.114, 0.03, C.milk),
      oval(0, 0.622, 0.053, 0.047, 0.047, 0.037, C.mango))
    marks.add('loose-' + i, g, [0, 0.429, 0], 0.252, 2)
    return g
  })
  const planks = [10, 12].map(j => toy(home, bag, [1.36, -0.034, 0.112 + j * 0.22],
    plank(1.615, 0, 0, 3.23, 0.068, 0.213, '#E49D70'),
    ...[0.15, 2.93].map(x => oval(x, 0.032, 0, 0.047, 0.022, 0.049, C.plum))))
  const boxes = [-1, 1].map((s, i) => plant(home, bag, 2.997 + s * 0.217, 0.51, 1.195, colors[i]))
  for (const item of boxes) { item.root.scale.setScalar(0.671); item.root.userData.pick = 'repairs' }
  const gear = toy(home, bag, [1.86, 0, 1.16],
    round(0, 0.216, 0, 0.982, 0.421, 0.571, 0.065, C.mango),
    round(0, 0.354, 0, 1, 0.125, 0.585, 0.035, C.gold),
    shell(0.142).translate(0, 0.194, 0.305),
    ...tool(0).map(a => a.scale(0.713, 0.713, 0.713).rotateZ(0.376).translate(-0.142, 0.41, 0)),
    ...tool(1).map(a => a.scale(0.59, 0.59, 0.59).rotateZ(-0.43).translate(0.114, 0.42, 0)))
  marks.add('repairs', gear, [0, 0.549, 0.129], 0.461, 4)
  const flags = colors.map((c, i) => toy(home, bag, [0, 2.247, 3.398],
    ...Array.from({ length: 12 }, (_, j) => {
      const u = j === 0 ? -4.3 : j === 11 ? 4.3 : (j - 5.5) * 0.794
      return P.prism([[-0.216, 0], [0.216, 0], [0, -0.367]], 0.036, j % 2 ? c : colors[(i + 1) % 4],
        { at: [u, 0.343 * (u / 4) ** 2, 0] })
    })))
  const rugs = colors.map((c, i) => toy(home, bag, [0, 0.003, 0],
    ...Array.from({ length: 4 }, (_, j) => round(0, 0.031 - j * (DECK - 0.56) / 4, 3.305 + j * 0.27, 1.672, 0.036, 0.252, 0.016, j % 2 ? colors[(i + 1) % 4] : c)),
    ...flower(0, 0, 0, 0.39, C.milk).map(a => a.rotateX(-Math.PI / 2).translate(0, 0.056, 0.877))))
  // A little scallop stitched on the bottom tread stays put as she swaps runners.
  const mat = toy(home, bag, [0, 0.053 - 3 * (DECK - 0.56) / 4, 4.112],
    shell(0.158, [C.milk, C.pale]).scale(1.51, 0.869, 0.417).rotateX(-Math.PI / 2))
  marks.add('mat-color', mat, [0, 0.077, -0.222], 0.425, 2)
  for (const runner of rugs) runner.userData.pick = 'mat-color'
  function set(code: string, snap: boolean) {
    boards.forEach((g, i) => { g.rotation.z = +code[i] ? 0 : (i ? 1 : -1) * 0.398 })
    planks.forEach((g, i) => { g.rotation.z = +code[2 + i] ? 0 : 0.047 })
    boxes.forEach((g, i) => g.set(+code[4 + i], snap))
    flags.forEach((o, i) => { o.visible = i === +code[6] && i !== 0 })
    rugs.forEach((o, i) => { o.visible = i === +code[7] && i !== 0 })
  }
  return {
    set,
    update(dt: number, t: number) {
      for (const plant of boxes) plant.update(dt, t)
      for (const flag of flags) flag.rotation.x = 0.137 * Math.sin(3.19 * t)
    },
  }
}

export function repairs(root: Group, home: Group, bag: Bag, marks: Targets) {
  const details = porchDetails(home, bag, marks)
  // A tabletop close-up. It lives only in this cut, with walking suspended.
  const bench = new Group()
  bench.position.set(X.home, DECK, WORK_Z)
  root.add(bench)
  bench.visible = false
  const rail: BufferGeometry[] = [
    round(0, 0.119, -0.42, 5.37, 0.319, 2.38, 0.104, C.teal),
    round(0, 0.274, -0.4, 5.38, 0.101, 2.41, 0.045, C.mint),
    round(0, 1.38, -0.721, 5.28, 2.144, 0.37, 0.112, C.brown),
    round(0, 2.08, -0.435, 5.24, 0.178, 1.16, 0.083, C.honey),
    plank(0, 2.94, -0.684, 5.06, 0.322, 0.163, C.teal),
  ]
  for (let j = 0; j < 6; j++) rail.push(plank(-2.137 + j * 0.853, 1.335, -0.496, 0.834, 1.62, 0.126, C.bread))
  for (const s of [-1, 1]) rail.push(round(2.464 * s, 2.834, -0.519, 0.21, 1.798, 0.232, 0.047, C.teal),
    oval(2.464 * s, 3.817, -0.513, 0.164, 0.167, 0.162, C.gold))
  for (const x of [-2.174, -1.155, -0.089, 1.119, 2.143]) rail.push(
    round(x, 2.936, -0.491, 0.194, 1.515, 0.136, 0.06, C.white))
  toy(bench, bag, [0, 0, 0], ...rail)
  const targets: V3[] = [[-1.665, 3.107, -0.214], [-0.627, 3.107, -0.214],
    [-1.246, 1.571, -0.24], [1.246, 1.571, -0.24], [0.593, 2.807, -0.095], [1.643, 2.807, -0.095]]
  const boards = targets.slice(0, 4).map(([x, y, z], i) => {
    const fence = i < 2
    const g = toy(bench, bag, [x, y, z],
      round(0, fence ? -0.16 : -0.091, 0, fence ? 0.563 : 2.293, fence ? 1.56 : 0.869, 0.165, 0.056, fence ? C.milk : C.honey),
      ...(fence ? [shell(0.159, [C.pale, C.rose]).translate(0, -0.501, 0.112)] :
        [-1, 1].map(s => oval(s * 0.799, -0.169, 0.097, 0.139, 0.068, 0.011, '#CB8051'))))
    const peg = toy(g, bag, [0, 0, 0.133],
      P.cyl(0.176, 0.176, 0.092, fence ? C.mango : C.iris, { rot: FLAT }),
      oval(0, 0, 0.051, 0.151, 0.151, 0.024, fence ? C.gold : '#CAB7FF'),
      ...(fence ? [oval(-0.041, 0.066, 0.073, 0.054, 0.028, 0.012, C.milk)] :
        [plank(0, 0, 0.081, 0.222, 0.046, 0.027, C.plum), plank(0, 0, 0.082, 0.046, 0.222, 0.027, C.plum)]))
    marks.add(jobs[i], g, [0, 0, 0.167], fence ? 0.396 : 0.514, 3)
    return { g, peg }
  })
  const pots = targets.slice(4).map(([x, , z], i) => {
    const p = plant(bench, bag, x, 2.19, z - 0.08, i ? C.rose : C.iris)
    marks.add(jobs[4 + i], p.root, [0, 0.514, 0.12], 0.429, 3)
    return p
  })
  const items = tools.map((name, i) => {
    const x = (i - 1) * 1.543
    toy(bench, bag, [x, 0.326, 0.414], P.cyl(0.52, 0.527, 0.068, C.milk))
    const g = toy(bench, bag, [x, 0.632, 0.414], ...tool(i))
    marks.add(name, g, [0, 0.126, 0], 0.477, 5)
    return { g, home: g.position.clone() }
  })
  const spray = new Particles({ kind: 'spray', count: 92, colors: [C.paleBlue, C.ocean, C.white, C.gold], gravity: 6.7 }, bag)
  bench.add(spray.mesh)
  let code = GARDEN, held = -1, age = 3, job = -1
  const pos = v(), tip = v(), touched = new Set<number>()
  function show(on: boolean) {
    bench.visible = on
    held = job = -1
    age = 3
    touched.clear()
  }
  function set(garden = GARDEN, snap = false) {
    code = garden
    details.set(code, snap)
    pots.forEach((p, i) => p.set(+code[i + 4], snap))
  }
  function change(i: number, n: number) {
    set(code.slice(0, i) + n + code.slice(i + 1))
  }
  function work(i: number) {
    if (i < 0 || i >= jobs.length || touched.has(i)) return
    touched.add(i)
    job = i
    age = 0
    if (i < 4) {
      change(i, 1)
      if (i < 2) sfx.knock()
      else sfx.screw()
      const [x, y] = targets[i]
      spray.burst(x, y, 0.111, 18, 0.968, 1.42, 0.101, 3)
    } else {
      change(i, +code[i] % 3 + 1)
      sfx.water()
    }
  }
  function tap(id: string) {
    touched.clear()
    const t = tools.indexOf(id)
    if (t < 0) work(jobs.indexOf(id))
    else {
      const a = t * 2
      work(!+code[a] || (+code[a + 1] && job !== a) ? a : a + 1)
    }
  }
  function drag(id: string, p: Vector3) {
    const tool = tools.indexOf(id)
    if (held < 0) {
      held = tool >= 0 ? tool : Math.floor(jobs.indexOf(id) / 2)
      touched.clear()
    }
    if (held < 0) return
    pos.set(clamp(p.x - X.home, -2.39, 2.39), clamp(p.y - DECK, 0.33, 3.864), 0.58)
    const i = held * 2 + +(pos.x > (held === 0 ? -1.15 : held === 1 ? 0 : 1.115))
    const [x, y] = targets[i]
    if (Math.abs(x - pos.x) < (held === 1 ? 1.16 : 0.688) && Math.abs(y - pos.y) < 0.804) work(i)
  }
  function update(dt: number, t: number) {
    details.update(dt, t)
    if (!bench.visible) return
    age += dt
    const beat = Math.sin(Math.PI * clamp(age / 0.451))
    boards.forEach(({ g, peg }, i) => {
      const k = +code[i] ? 0 : (i % 2 ? 1 : -1)
      const bump = i === job ? beat : 0
      g.rotation.z += (k * (i < 2 ? 0.267 : 0.102) - g.rotation.z) * damp(dt, 12.5)
      g.position.z = targets[i][2] + Math.abs(k) * 0.09 - bump * 0.098
      peg.position.z = 0.123 + Math.abs(k) * 0.126
      peg.rotation.z = i === job && i >= 2 ? smooth(age / 0.544) * Math.PI * 2 : 0
      peg.scale.setScalar(k ? 1.138 + 0.131 * Math.cos(t * 4 + i) : 0.796 + bump * 0.298)
    })
    pots.forEach((p, i) => {
      p.root.scale.y = 1.14 + (i + 4 === job ? 0.18 * beat : 0)
      p.update(dt, t)
    })
    items.forEach(({ g, home }, i) => {
      const acting = job >= 0 && Math.floor(job / 2) === i && age < [0.482, 0.628, 0.862][i]
      if (!acting && held !== i) {
        const back = damp(dt, 17)
        g.position.lerp(home, back)
        g.rotation.z += ((i - 1) * 0.16 - g.rotation.z) * back
        g.rotation.y = 0
        return
      }
      // The finger guides the working end. When she finds a fitting head, keep
      // the tip seated while the handle turns, strikes or tips water onto it.
      const [x, y] = acting ? targets[job] : [pos.x, pos.y]
      const z = acting ? 0.318 : pos.z
      if (i === 0) {
        const lift = acting ? (1 - smooth(age / 0.079)) + 0.563 * beat : 0
        g.rotation.set(0, 0, 0.275 - 0.741 * lift)
        g.position.set(x + 0.473, y - 0.425 + 0.097 * lift, z)
      } else if (i === 1) {
        // Local Y is the shaft. Roll about it before tilting towards the nail.
        g.rotation.set(0, acting ? smooth(age / 0.612) * 4 * Math.PI : 0, -0.576, 'ZXY')
        tip.set(0, 0.729, 0).applyEuler(g.rotation)
        g.position.set(x, y, z - (acting ? 0.15 : 0)).sub(tip)
      } else {
        const pour = acting ? Math.sin(Math.PI * clamp(age / 0.862)) : 0
        g.rotation.set(0, 0, 0.416 + 0.605 * pour)
        tip.set(-0.667, 0.309, 0).applyEuler(g.rotation)
        g.position.set(x, y + 0.606, z).sub(tip)
        if (pour > 0.164) {
          for (let n = 0; n < 3; n++) spray.emit(x + (Math.random() - 0.5) * 0.17, y + 0.598, z - 0.04, 0, -1.4, 0, 0.517, 0.086, n)
        }
      }
    })
    spray.update(dt)
  }
  function decorate(id: string) {
    const i = id === 'home-light' ? 6 : id === 'mat-color' ? 7 : 8
    change(i, (+code[i] + 1) % 4)
    sfx.flutter()
  }
  set(GARDEN, true)
  return {
    set, show, tap, drag, decorate, update, release() { held = -1 },
    get code() { return code },
    get hint() { return tools[Math.floor(Math.max(0, code.slice(0, 6).indexOf('0')) / 2)] },
  }
}
