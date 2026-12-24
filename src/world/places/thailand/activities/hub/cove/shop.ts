// She can try everything as often as she likes. The piece on the counter comes to her,
// and there's always another one behind it. No prices or empty shelves.
import { Group, type BufferGeometry, type Vector3 } from 'three'
import { clamp, smooth } from '../../../../../../sdk/math'
import type { Bag } from '../../../../../engine3d/dispose'
import { buildAnimal } from '../../../../../engine3d/characters/animal'
import { FaceLife } from '../../../../../engine3d/characters/face'
import { P } from '../../../../../engine3d/geo'
import { CALVES } from '../../../characters/looks'
import { C, FLAT, cookie, flower, oval, plank, pot, round, shell, tin, toy, v } from './shapes'
import { counter, indoors } from './indoors'
import { COUNTER, GOODS, shopX } from './layout'
import type { Targets } from './targets'
import { sfx } from './sounds'

function stock(root: Group, bag: Bag, marks: Targets, side: number) {
  const a: BufferGeometry[] = [plank(0, 0.994, -0.284, 2.21, 1.988, 0.162, C.teal)]
  for (let i = 0; i < 3; i++) {
    const y = i * 0.649 + 0.153
    a.push(round(0, y, 0, 2.21, 0.109, 0.725, 0.04, C.milk))
    for (let j = -1; j <= 1; j++) {
      const x = j * 0.669, c = [C.iris, C.pale, C.rose, C.gold, C.paleBlue][i + j + 1]
      if (side < 0) a.push(oval(x, y + 0.163, 0.033, 0.201, 0.169, 0.195, c),
        oval(x, y + 0.092, 0.034, 0.32, 0.051, 0.291, c), ...flower(x + 0.084, y + 0.177, 0.2, 0.078, C.white))
      else if (i === 1) a.push(P.torus(0.181, 0.08, c, { at: [x, y + 0.305, 0.04] }))
      else a.push(oval(x, y + 0.284, 0.04, 0.228, 0.228, 0.228, c), oval(x, y + 0.284, 0.04, 0.236, 0.101, 0.236, C.milk, 0.578))
    }
  }
  const shelf = toy(root, bag, [side * 4.38, 0, 1.31], ...a)
  shelf.rotation.y = -side * 1.303
  marks.add(side < 0 ? 'hats' : 'toys', shelf, [0, 0.969, 0], 0.64)
  return shelf
}

export function shop(root: Group, bag: Bag, marks: Targets) {
  const set = indoors(root, bag, marks, true)
  const seller = buildAnimal({ ...CALVES.slate, height: 1.77, outfit: { kind: 'polo', color: C.rose }, extras: ['cap'], open: true }, bag)
  seller.root.position.set(2.33, 0, -2.51)
  root.add(seller.root)
  marks.add('friend', seller.root, [0, 1.454, 0], 0.39, 2)
  const life = new FaceLife(seller, 'staff')
  const shelves = [-1, 1].map(s => stock(root, bag, marks, s))
  const base = [...counter(4.02, 1.28, C.iris)]
  for (let i = 0; i < 3; i++) {
    const x = i * 1.16 - 1.11
    base.push(oval(x, 1.954, -1.207, 0.445, 0.45, 0.066, C.milk),
      shell(0.291, [C.gold, C.iris, C.ocean].slice(i).concat(C.milk)).translate(x, 1.91, -1.071))
  }
  toy(root, bag, [-2.52, 0, COUNTER.z], ...base)
  toy(root, bag, [2.64, 0, COUNTER.z], ...counter(3.46, 1.28, C.rose),
    pot(C.paleBlue).scale(0.69, 0.69, 0.69).translate(1.438, 0.854, -0.284))
  const bell = toy(root, bag, [2.319, COUNTER.y, COUNTER.z + 0.407],
    P.cyl(0.179, 0.214, 0.075, C.brown), oval(0, 0.067, 0, 0.179, 0.166, 0.178, C.mango),
    oval(0, 0.236, 0, 0.067, 0.052, 0.067, C.gold))
  marks.add('till', bell, [0, 0.19, 0], 0.217, 1)
  const goods = GOODS.map(id => {
    const x = shopX(id)
    toy(root, bag, [x, COUNTER.y, COUNTER.z],
      P.cyl(0.481, 0.439, 0.078, C.milk), P.torus(0.459, 0.029, C.mango, { at: [0, 0.035, 0], rot: FLAT }))
    const shape = id > 4 ? cookie(id).translate(0, 0.239, 0) : tin(id)
    const g = toy(root, bag, [x, COUNTER.y + 0.069, COUNTER.z], shape)
    marks.add('buy-' + id, g, [0, 0.256, 0], 0.379, 4)
    return { g, position: g.position.clone(), t: 1 }
  })
  const to = v()
  let wave = 1, ding = 0, hats = 0, toys = 0
  function waveHello() { wave = 1 }
  function take(id: number) {
    goods[id - 2].t = 0
    sfx.bag()
    waveHello()
  }
  return {
    leaf: set.leaf, take, waveHello,
    poke(id: string) {
      if (id === 'friend') waveHello()
      else if (id === 'till') ding = 1
      else if (id === 'hats') hats = 1
      else if (id === 'toys') toys = 1
      else if (!set.poke(id)) return false
      if (id === 'till') sfx.door()
      else sfx.plop()
      return true
    },
    update(dt: number, t: number, target: Vector3) {
      set.update(dt, t, 0)
      wave = clamp(wave - dt * 0.726)
      ding = clamp(ding - dt * 1.92)
      hats = clamp(hats - dt)
      toys = clamp(toys - dt)
      bell.scale.y = 1 - 0.482 * Math.sin(ding * Math.PI * 3) * ding
      shelves[0].rotation.x = Math.sin(hats * 14) * 0.067 * hats
      shelves[1].rotation.x = Math.sin(toys * 14) * 0.067 * toys
      const up = Math.sin(wave * Math.PI)
      seller.head.rotation.y = clamp((target.x - 2.33) * 0.21, -0.37, 0.37)
      seller.head.rotation.z = Math.sin(t * 2.26) * 0.061 + up * 0.127
      seller.armL.rotation.z = -up * (1.93 + 0.21 * Math.cos(wave * 24))
      life.gesture('delighted', up * 0.94)
      life.watch(seller.head.rotation.y, 0)
      life.update(dt)
      to.set(target.x + 0.367, target.y + 0.386, target.z + 0.24)
      for (const item of goods) {
        item.t = clamp(item.t + dt * 1.18)
        const { g, position, t: f } = item
        const k = smooth(f / 0.787)
        g.position.copy(position)
        if (f < 0.787) {
          g.position.lerp(to, k)
          g.position.y += Math.sin(k * Math.PI) * 1.069
        }
        g.scale.setScalar(1.458 * (f < 0.787 ? 1 - k ** 3 : smooth((f - 0.787) / 0.213)))
        g.rotation.y = Math.sin(t * 2.54 + position.x) * 0.154 + k * Math.PI * 2
      }
    },
  }
}
