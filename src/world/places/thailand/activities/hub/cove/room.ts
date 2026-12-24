import { porchSign } from './decks'
import { Group, type BufferGeometry } from 'three'
import { clamp, smoothstep } from '../../../../../../sdk/math'
import type { Bag } from '../../../../../engine3d/dispose'
import { shelfItem } from '../wardrobe/display'
import { C, flower, oval, plank, rod, round, shell, siding, tin, toy } from './shapes'
import { counter, floorLamp, indoors } from './indoors'
import { CLOTHES, Targets } from './targets'
import { BED, NOOK } from './layout'
import { makeNoodle } from './noodle'
import { makeMilk } from './milk'
import { PAINT, type Keepsakes } from './state'
import { sfx } from './sounds'

function bed(parent: Group, bag: Bag, marks: Targets) {
  const frame = [round(0, 0.217, 0, 1.76, 0.36, 2.68, 0.112, C.milk),
    round(0, 0.82, -1.343, 1.86, 1.15, 0.14, 0.065, C.iris),
    round(0, 0.463, 0, 1.68, 0.309, 2.59, 0.13, C.white),
    round(0, 0.664, -0.82, 1.19, 0.255, 0.654, 0.114, C.paleBlue),
    round(0, 0.558, 0.482, 1.718, 0.253, 1.674, 0.104, C.rose),
    round(0, 0.674, -0.248, 1.72, 0.132, 0.269, 0.06, C.pale),
    shell(0.52, [C.gold, C.milk]).translate(0, 1.272, -1.19)]
  for (const s of [-1, 1]) frame.push(oval(s * 0.83, 1.414, -1.326, 0.128, 0.145, 0.128, C.gold))
  for (let j = 0; j < 4; j++) for (let i = -2; i <= 2; i++) {
    frame.push(oval(i * 0.312, 0.68, j * 0.308 + 0.102, 0.062, 0.012, 0.061, (i + j) % 2 ? C.milk : C.pale, 0, 7))
  }
  const bed = toy(parent, bag, [BED[0], 0, BED[1]], ...frame)
  marks.add('bed', bed, [0, 0.716, 0], 0.74)
  const day = toy(bed, bag, [0, 2.248, -1.427],
    round(0, 0, 0, 1.77, 1.229, 0.094, 0.04, C.milk),
    plank(0, 0, 0.057, 1.596, 1.09, 0.034, C.paleBlue),
    plank(0, -0.386, 0.083, 1.596, 0.31, 0.022, C.ocean),
    oval(-0.406, 0.175, 0.096, 0.215, 0.215, 0.024, C.gold, 0, 20),
    oval(0.436, -0.225, 0.095, 0.33, 0.29, 0.014, C.leaf))
  const night = toy(day, bag, [0, 0, 0.135], plank(0, 0, 0, 1.592, 1.085, 0.036, '#484596'),
    oval(-0.406, 0.17, 0.034, 0.241, 0.241, 0.016, C.milk, 0, 20),
    oval(-0.301, 0.237, 0.048, 0.204, 0.211, 0.018, '#484596', 0, 20),
    ...Array.from({ length: 12 }, (_, i) => oval(0.219 + 0.446 * Math.cos(i * 2.347), 0.438 * Math.sin(i * 1.281), 0.046, 0.027, 0.04, 0.009, C.gold, 0, 8)))
  toy(day, bag, [0, 0, 0.211], ...[-1, 1].flatMap(s => [oval(s * 0.734, 0, 0, 0.143, 0.6, 0.049, C.pale),
    ...flower(s * 0.727, -0.15, 0.089, 0.126, C.rose)]))
  return night
}

function rail(parent: Group, bag: Bag, marks: Targets) {
  const a: BufferGeometry[] = [round(0, 1.078, -0.34, 1.571, 2.151, 0.26, 0.091, C.iris),
    round(0, 1.112, -0.19, 1.447, 1.919, 0.17, 0.076, '#71539B'),
    shell(0.302, [C.milk, C.gold]).translate(0, 2.089, -0.103)]
  for (const i of [-1, 1]) a.push(round(i * 0.728, 1.063, 0, 0.115, 2.122, 0.637, 0.05, C.pale))
  for (const y of [0.169, 1.108]) a.push(round(0, y, 0, 1.56, 0.135, 0.751, 0.057, C.milk))
  const rail = toy(parent, bag, [-1.63, 0, -2.37], ...a)
  marks.add('dress', rail, [0, 1.011, 0.139], 0.727)
  const clothes = CLOTHES.map((id, i) => {
    const holder = new Group()
    const item = shelfItem(id, bag, { w: 0.462, h: 0.677 })
    holder.position.set((i % 3 - 1) * 0.45, i < 3 ? 1.188 : 0.24, 0.162)
    holder.add(item)
    rail.add(holder)
    marks.add('wear-' + i, holder, [0, i < 3 ? 0.134 : 0.209, 0.119], 0.229, 3)
    return holder
  })
  return clothes
}

export const BACK = -2.931
export const PANEL = 3.2
export const HEIGHT = 3.85
function paintKit(root: Group, things: Group, bag: Bag, marks: Targets) {
  const walls = siding(bag, PANEL * 3, HEIGHT, BACK)
  root.add(...walls.panels)
  walls.panels.forEach((g, i) => marks.add('wall-' + i, g, [0, HEIGHT / 2, 0], 1.47, 1))
  const tools = new Group()
  root.add(tools)
  const tray = new Group()
  tools.add(tray)
  toy(tray, bag, [0, 0, -1.79], round(0, 0.054, 0, 6.69, 0.107, 1.27, 0.044, C.paleBlue),
    round(0, 0.105, 0, 6.51, 0.04, 1.104, 0.017, C.milk))
  const paints = PAINT.map((c, i) => {
    const pot = toy(tray, bag, [0, 0.121, -1.72], tin(i))
    marks.add('pot-' + i, pot, [0, 0.239, 0], 0.398, 3)
    const roller = toy(tools, bag, [0, 0, 0],
      rod([-0.44, 0, 0], [0.44, 0, 0], 0.191, c),
      rod([0.47, 0, 0], [0.47, -0.314, 0.095], 0.032, C.plum),
      rod([0.47, -0.314, 0.095], [0, -0.44, 0.215], 0.032, C.plum),
      rod([0, -0.44, 0.215], [0, -0.753, 0.328], 0.082, C.gold))
    return { pot, roller }
  })
  const cart = toy(things, bag, [1.48, 0, -2.39], ...counter(1.03, 0.8, C.rose),
    tin(0).translate(-0.24, 0.85, 0), tin(1).translate(0.23, 0.85, 0),
    rod([-0.287, 1.188, 0], [-0.361, 1.53, 0], 0.037, C.brown),
    rod([-0.361, 1.53, 0], [-0.396, 1.64, 0], 0.081, C.rose))
  marks.add('paint', cart, [0, 0.856, 0.245], 0.531)
  let selected = 0, painted = 0
  function show(painting: boolean, saved: Keepsakes) {
    things.visible = !painting
    tools.visible = painting
    walls.paint(saved.walls)
    selected = saved.brush
    const colors = '01' + saved.bag.replace(/[56]/g, '')
    paints.forEach(({ pot, roller }, i) => {
      const k = colors.indexOf(String(i))
      pot.visible = k >= 0
      pot.position.x = (k - (colors.length - 1) / 2) * 1.301
      pot.scale.setScalar(i === selected ? 2 : 1.62)
      roller.visible = false
    })
  }
  return {
    show, paint: walls.paint,
    // Spread all five pots across a narrow phone so their 64 px targets don't overlap.
    // The roller stays in the wall's coordinate system, independent of the tray.
    fit(width: number) {
      const scale = clamp(545 / width, 1, 1.46)
      tray.scale.setScalar(scale)
      tray.position.z = (scale - 1) * 3.25
    },
    roll(x: number, y: number) {
      const { roller } = paints[selected]
      roller.position.set(x, y, BACK + 0.29)
      roller.visible = true
      if (painted < 0.101) sfx.paint()
      painted = 0.59
    },
    update(dt: number) {
      painted -= dt
      if (painted <= 0) paints[selected].roller.visible = false
    },
  }
}

export function room(root: Group, bag: Bag, marks: Targets) {
  const set = indoors(root, bag, marks, false)
  const { things } = set
  porchSign(things, bag, marks, true)
  const night = bed(things, bag, marks)
  const clothes = rail(things, bag, marks)
  const noodle = makeNoodle(things, bag, marks)
  const art = paintKit(root, things, bag, marks)
  const table = toy(things, bag, [NOOK.x, 0, NOOK.z], ...counter(2.42, 1.25, C.teal))
  table.userData.pick = 'milk'
  const milk = makeMilk(things, bag, marks)
  const lamp = toy(things, bag, [4.09, 0, 1.81], ...floorLamp())
  marks.add('light', lamp, [0, 1.367, 0], 0.45, 1)
  let flash = 0
  return {
    leaf: set.leaf, noodle, milk, clothes, art,
    poke(id: string) {
      if (id === 'light') flash = 1
      else if (!set.poke(id)) return false
      sfx.plop()
      return true
    },
    update(dt: number, t: number, asleep: number, chase: number) {
      const dark = smoothstep(0.228, 1.633, asleep) * (1 - smoothstep(4.83, 5.99, asleep))
      set.update(dt, t, dark)
      night.visible = dark > 0.43
      lamp.scale.y = 1 + 0.177 * Math.sin(flash * Math.PI * 3)
      flash = clamp(flash - dt * 1.327)
      art.update(dt)
      noodle.update(dt, t, chase)
      milk.update(dt, t)
      return dark
    },
  }
}
