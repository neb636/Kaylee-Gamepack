// A step-through frame built around the spoked wheels from Canada. The saddle, bars,
// crank and hoops all live in the same frame, pitching with the bridge under the tires.
import { Color, Group, SphereGeometry, type BufferGeometry } from 'three'
import { clamp, TO_DEG } from '../../../../../../sdk/math'
import { bikeWheel, WHEEL_R } from '../../../../../engine3d/bikeWheel'
import { Bone } from '../../../../../engine3d/characters/limbs'
import type { Bag } from '../../../../../engine3d/dispose'
import { bake, merge, P, solid } from '../../../../../engine3d/geo'
import { Particles } from '../../../../../engine3d/particles'
import type { Avatar } from '../../../characters/avatar'
import { PAINTS } from '../../../characters/style'
import { C, flower, oval, rod, round, shell, toy, v } from './shapes'
import { floorAt } from './layout'
import { FEEL } from './feel'
import type { CyclePath } from './cycle-path'

export const ENAMEL = ['#FF398D', '#15D5A7', '#FFAE1D', '#AB65FF', '#42BFFF']
const R = 0.287, AXLE = 0.439, GRIP = 0.229
const sides = [-1, 1]

export function basket(i: number) {
  const c = [C.honey, C.paleBlue, C.rose][i]
  const a = [P.cyl(0.209, 0.159, 0.223, c, { at: [0, 0.122, 0] }, 16),
    P.cyl(0.185, 0.19, 0.023, i === 0 ? C.brown : C.iris, { at: [0, 0.225, 0] })]
  for (const y of [0.046, 0.106, 0.166, 0.228]) a.push(
    P.torus(0.153 + y * 0.229, 0.017, i === 0 ? C.bread : C.white, { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] }))
  if (!i) {
    for (let j = 0; j < 16; j++) a.push(rod([0, 0.018, 0.157], [0, 0.22, 0.205], 0.009, C.bread).rotateY(j * Math.PI / 8))
    a.push(...flower(0, 0.146, 0.209, 0.087, C.white))
  } else if (i === 1) {
    a.push(shell(0.128).translate(0, 0.143, 0.198))
  } else {
    for (const s of sides) a.push(P.cone(0.075, 0.143, C.pale, { at: [0.134 * s, 0.273, 0.121], rot: [0, 0, -0.23 * s] }),
      oval(s * 0.078, 0.14, 0.192, 0.023, 0.029, 0.014, C.plum),
      oval(s * 0.101, 0.101, 0.175, 0.031, 0.017, 0.019, C.pale))
    a.push(oval(0, 0.113, 0.218, 0.029, 0.018, 0.017, C.plum))
  }
  return merge(a)
}

export function decoration(i: number) {
  if (i === 0) return merge(flower(0, 0, 0, 0.119, C.milk))
  if (i === 1) return merge([
    ...sides.map(s => oval(s * 0.069, 0, 0, 0.074, 0.1, 0.053, C.rose, -s * 0.34)),
    ...sides.map(s => oval(s * 0.051, -0.098, 0, 0.034, 0.092, 0.015, C.pink, s * 0.317)),
    oval(0, 0, 0.032, 0.057, 0.053, 0.056, C.gold),
  ])
  return merge([C.rose, C.gold, C.mint, C.iris].map((c, j) =>
    P.prism([[0, 0], [-0.03, 0.153], [0.108, 0.091]], 0.016, c).rotateZ(j * Math.PI / 2))
    .concat(oval(0, 0, 0.013, 0.041, 0.041, 0.038, C.white)))
}

export function bicycle(parent: Group, bag: Bag) {
  const root = new Group(), frame = new Group()
  parent.add(root)
  root.add(frame)
  const fork = new Group()
  frame.add(fork)
  fork.position.set(0, 0, AXLE)
  const paint = merge([
    rod([0, 0.29, -0.055], [0, 0.663, -0.17], 0.045, C.pink),
    rod([0, 0.34, -0.087], [0, 0.436, 0.164], 0.058, C.pink),
    rod([0, 0.43, 0.149], [0, 0.695, 0.327], 0.057, C.pink),
    rod([0, 0.571, 0.376], [0, 0.759, 0.31], 0.042, C.pink),
    ...sides.flatMap(s => [
      rod([s * 0.076, R, -AXLE], [s * 0.052, 0.612, -0.15], 0.026, C.rose),
      rod([s * 0.076, R, -AXLE], [s * 0.052, 0.304, -0.046], 0.026, C.rose),
      P.torus(R + 0.029, 0.027, C.pink, { rot: [0, Math.PI / 2, 0] }, Math.PI * 0.78)
        .rotateX(0.349).translate(0, R, s * AXLE),
    ]),
  ])
  frame.add(solid(paint, bag))
  toy(frame, bag, [0, 0, 0],
    rod([0, 0.606, -0.15], [0, 0.694, -0.17], 0.029, C.milk),
    round(0, 0.698, -0.182, 0.242, 0.071, 0.29, 0.035, C.milk),
    oval(0, 0.735, -0.192, 0.13, 0.041, 0.15, C.iris),
    rod([0, 0.366, -0.01], [0, 0.38, 0.031], 0.061, C.milk),
    ...sides.flatMap(s => [
      rod([s * 0.076, R, -AXLE], [s * 0.076, R, -0.055], 0.044, C.milk, 0.094),
      P.cyl(0.099, 0.099, 0.032, C.gold, { at: [s * 0.076, R, -0.055], rot: [0, 0, Math.PI / 2] }),
    ]))
  const wheels = [frame, fork].map((p, i) => {
    const wheel = bikeWheel(bag, !!i, false)
    wheel.scale.setScalar(R / WHEEL_R)
    wheel.position.set(0, R, i ? 0 : -AXLE)
    p.add(wheel)
    toy(wheel, bag, [0, 0, 0], ...sides.flatMap(s => [
      P.torus(0.245, 0.014, C.pale, { at: [s * 0.029, 0, 0], rot: [0, Math.PI / 2, 0] }),
      oval(s * 0.035, 0.162, 0.064, 0.019, 0.037, 0.038, C.gold),
    ]))
    return wheel
  })
  const crank = toy(frame, bag, [0, R + 0.044, -0.033],
    ...sides.map(s => rod([s * 0.111, 0, 0], [s * 0.122, s * 0.091, 0], 0.017, C.plum)))
  const pedals = sides.map(s => toy(crank, bag, [s * 0.147, s * 0.091, 0],
    round(0, 0, 0, 0.112, 0.031, 0.098, 0.013, C.iris)))
  toy(fork, bag, [0, 0, 0],
    ...sides.map(s => rod([s * 0.071, R, 0], [s * 0.032, 0.635, -0.089], 0.029, C.milk)),
    rod([0, 0.627, -0.078], [0, 0.902, -0.169], 0.033, C.milk),
    ...sides.flatMap(s => [
      rod([0, 0.889, -0.164], [s * GRIP, 0.925, -0.233], 0.023, C.teal),
      rod([s * 0.171, 0.915, -0.229], [s * 0.287, 0.928, -0.244], 0.039, C.milk),
    ]))
  const bell = toy(fork, bag, [0.161, 0.954, -0.23],
    P.cyl(0.069, 0.063, 0.037, C.brown), oval(0, 0.027, 0, 0.067, 0.057, 0.066, C.gold),
    oval(0.02, 0.065, 0.036, 0.017, 0.012, 0.018, C.white))
  const baskets = [0, 1, 2].map(i => toy(fork, bag, [0, 0.681, 0.058], basket(i)))
  const trims = [0, 1, 2].map(i => toy(fork, bag, [-0.274, 0.966, -0.193], decoration(i)))
  const ribbons = sides.map(s => toy(fork, bag, [s * 0.288, 0.922, -0.243],
    ...[C.rose, C.paleBlue, C.gold].map((c, i) => rod([0, 0, 0], [s * i * 0.029, -i * 0.04, -0.218], 0.014, c))))
  const stand = toy(frame, bag, [-0.057, 0.31, -0.29], rod([0, 0, 0], [-0.166, -0.308, 0], 0.019, C.plum))
  const sparks = new Particles({ kind: 'spray', colors: [C.white, C.rose, C.gold, C.mint], gravity: 2.87, count: 52 }, bag)
  root.add(sparks.mesh)
  let ring = 0, fitted = ''
  function fit(style = '000') {
    if (style === fitted) return
    const color = new Color(ENAMEL[+style[0]])
    const a = paint.attributes.color
    for (let j = 0; j < a.count; j++) a.setXYZ(j, color.r, color.g, color.b)
    a.needsUpdate = true
    baskets.forEach((o, i) => { o.visible = +style[1] === i })
    trims.forEach((o, i) => { o.visible = +style[2] === i })
    fitted = style
  }
  fit()
  return {
    root, frame, fork, pedals, stand, fit,
    ring() {
      ring = 1
      sparks.burst(0.147, 1.025, 0.205, 21, 0.94, 1.36, 0.071)
    },
    roll(dt: number, t: number, speed: number, bend: number) {
      for (const w of wheels) w.rotation.x += dt * speed / R
      crank.rotation.x += dt * speed * 1.646
      for (const pedal of pedals) pedal.rotation.x = -crank.rotation.x
      fork.rotation.y = bend * 0.347
      ring = clamp(ring - dt * 1.54)
      bell.scale.setScalar(1 + ring * 0.59)
      bell.rotation.z = ring * Math.sin(t * 36) * 0.72
      trims[2].rotation.z -= dt * (1.39 + speed * 2.44 + ring * 12)
      ribbons.forEach((r, i) => {
        r.rotation.x = -0.89 + clamp(speed / 8) * 0.89 + Math.sin(t * (7 + speed * 2) + i) * 0.19
        r.rotation.y = 0.14 * Math.cos(9 * t + i)
      })
      sparks.update(dt)
    },
  }
}

type Bike = ReturnType<typeof bicycle>
export function helmet(bag: Bag, k: Avatar) {
  // The horn and ears poke out of the open crown, with a little sun peak over her brows.
  const parts: BufferGeometry[] = [
    bake(new SphereGeometry(0.328, 32, 14, 0, Math.PI * 2, 0, 1.407), C.rose),
    P.torus(0.324, 0.018, C.milk, { at: [0, 0.053, 0], rot: [Math.PI / 2, 0, 0] }),
    oval(0, 0.062, 0.279, 0.184, 0.024, 0.117, C.pink),
    ...sides.flatMap(s => [
      oval(s * 0.102, 0.306, -0.031, 0.022, 0.012, 0.114, C.iris, -s * 0.3),
      rod([s * 0.277, 0.047, 0.12], [s * 0.081, -0.188, 0.107], 0.011, C.iris),
      oval(s * 0.309, 0.125, 0.009, 0.017, 0.061, 0.058, C.milk),
      oval(s * 0.317, 0.125, 0.009, 0.018, 0.034, 0.036, C.gold),
    ]),
  ]
  const cap = toy(k.rig.head, bag, [0, 0.182, -0.052], ...parts)
  cap.rotation.x = -0.093
  cap.visible = false
  return cap
}

// The same two-bone technique as Maple's bike. Pedals drive the knees, and each
// hoof follows its grip as the fork turns. Her walking legs and headwear return on landing.
export function cyclist(bike: Bike, bag: Bag, k: Avatar) {
  const rig = k.rig
  const cap = helmet(bag, k)
  const legs = new Group()
  bike.frame.add(legs)
  legs.visible = false
  const fur = k.myLook.paint.fur
  const tint = fur ? PAINTS[fur].hex : '#B795F2'
  const limbs = sides.map((s, i) => {
    const arm = i ? rig.armR : rig.armL
    const hand = rig.hands![i]
    const rest = arm.worldToLocal(hand.getWorldPosition(v())).normalize()
    const thigh = new Bone(bag, 0.071, tint, legs), shin = new Bone(bag, 0.059, tint, legs)
    const knee = toy(legs, bag, [0, 0, 0], oval(0, 0, 0, 0.067, 0.068, 0.071, tint))
    const shoe = toy(legs, bag, [0, 0, 0], round(0, 0, 0.019, 0.138, 0.104, 0.183, 0.048, C.iris))
    return { s, arm, rest, thigh, shin, knee, shoe }
  })
  const pt = v(), hip = v(), goal = v(), axis = v()
  const seat = () => bike.frame.localToWorld(v(0, 0.63, -0.185))
  function wear(on: boolean) {
    legs.visible = cap.visible = on
    rig.legL!.visible = rig.legR!.visible = !on
    k.claim('bike', on ? ['head', 'feet'] : null, true)
    k.setPose(on ? 'sit' : 'stand')
    k.setWind(0)
    for (const { arm } of limbs) {
      arm.quaternion.identity()
      arm.scale.setScalar(1)
    }
    k.root.rotation.set(0, k.root.rotation.y, 0)
    rig.body.rotation.z = 0
  }
  function settle(x: number, z: number, yaw: number, lean: number, stand: number) {
    const dx = Math.sin(yaw) * AXLE, dz = Math.cos(yaw) * AXLE
    const front = floorAt(x + dx, z + dz), back = floorAt(x - dx, z - dz)
    bike.root.position.set(x, (front + back) * 0.5 + 0.015, z)
    bike.root.rotation.y = yaw
    bike.frame.rotation.set(-Math.atan2(front - back, AXLE * 2), 0, lean)
    bike.stand.visible = stand > 0
    bike.stand.rotation.x = (1 - stand) * 1.31
  }
  function place(path: CyclePath, on: boolean) {
    const { x, z, yaw, bend } = path
    settle(x, z, yaw, on ? -bend * FEEL.lean : 0.063, on ? 0 : 1)
    if (on) {
      const p = seat()
      k.place(p.x, p.y, p.z, yaw * TO_DEG)
      k.setWind(clamp(path.speed / 7))
    }
  }
  function pose(path: CyclePath) {
    k.root.rotation.set(bike.frame.rotation.x, path.yaw, bike.frame.rotation.z, 'YXZ')
    rig.body.position.y = -0.11
    rig.body.rotation.x = 0.182
    rig.head.rotation.x -= 0.138
    // Check the direction of a bend, glance back towards her rider when coasting.
    rig.head.rotation.y += path.bend * 0.348 - Math.sin(path.yaw) * (0.526 - 0.293 * clamp(path.speed / 6.7))
    for (const [i, { s, arm, rest, thigh, shin, knee, shoe }] of limbs.entries()) {
      bike.fork.localToWorld(goal.set(s * GRIP, 0.929, -0.234))
      arm.parent!.worldToLocal(goal).sub(arm.position)
      arm.scale.setScalar(clamp(goal.length() / 0.184, 0.93, 1.47))
      arm.quaternion.setFromUnitVectors(rest, goal.normalize())
      const ankle = shoe.position
      legs.worldToLocal(bike.pedals[i].getWorldPosition(ankle))
      ankle.y += 0.065
      hip.set(s * 0.107, 0.771, -0.136)
      axis.subVectors(ankle, hip)
      const height = Math.sqrt(Math.max(0, 0.247 ** 2 - 0.25 * axis.lengthSq()))
      pt.set(s * 0.118, axis.z, -axis.y).setLength(height)
      knee.position.lerpVectors(hip, ankle, 0.5).add(pt)
      thigh.set(hip, knee.position)
      shin.set(knee.position, ankle)
    }
  }
  return { wear, seat, place, pose, settle }
}
