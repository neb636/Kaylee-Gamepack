// The kitchen of the sea house: a round pink fridge whose doors really open (cold light, shelves of things to eat, and
// somebody who likes the freezer), a counter with a sink, and the coffee machine with its two big buttons.
import { CylinderGeometry, Group, Mesh, MeshBasicMaterial, Vector3 } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import { toon } from '../../../../engine3d/toon'
import { K, LOOKS5, WOOD } from './kit'
import { COFFEE, COUNTER, FRIDGE, SINK } from './layout'
import { outline } from './house'

const { P, merge, solid } = K
const V = (x: number, y: number, z: number) => new Vector3(x, y, z)

export const COFFEE_C = '#8A5232'
export const MILK_C = '#FF9EC4'
/** The glass: how tall its inside is, and how many layers a drink may have. */
export const GLASS_H = 0.27
export const LAYERS = 12

/** What's in the fridge: where it stands (from the fridge's middle, on its shelf). */
export const FOODS = [
  { id: 'melon', x: -0.2, y: 0.24 },
  { id: 'milk', x: 0.2, y: 0.24 },
  { id: 'mango', x: -0.22, y: 0.62 },
  { id: 'cake', x: 0.14, y: 0.62 },
  { id: 'egg', x: -0.2, y: 0.98 },
  { id: 'berry', x: 0.18, y: 0.98 },
] as const
export type Food = (typeof FOODS)[number]['id']

function food(id: Food, bag: Bag) {
  const g = new Group()
  const p =
    id === 'melon' ? [P.prism([[-0.17, 0.17], [-0.12, 0.06], [0, 0], [0.12, 0.06], [0.17, 0.17]], 0.11, '#5DB85F'), P.prism([[-0.145, 0.175], [-0.1, 0.08], [0, 0.03], [0.1, 0.08], [0.145, 0.175]], 0.114, '#FF6B7E'), ...[-0.07, 0, 0.07].map((x) => P.sphere(0.013, '#3A2530', { at: [x, 0.12, 0.057] }, 6))]
    : id === 'milk' ? [P.rbox(0.17, 0.24, 0.15, 0.02, '#FFFFFF', { at: [0, 0.12, 0] }), P.prism([[-0.085, 0], [0.085, 0], [0, 0.08]], 0.15, '#FF9EC4', { at: [0, 0.24, 0] }), P.sphere(0.045, '#FF9EC4', { at: [0, 0.13, 0.07], scale: [1, 1, 0.3] }, 10)]
    : id === 'mango' ? [P.sphere(0.1, '#FFB52E', { at: [-0.05, 0.09, 0], scale: [1.2, 0.95, 0.9] }, 14), P.sphere(0.09, '#FF9A3D', { at: [0.09, 0.08, 0.05], scale: [1.2, 0.95, 0.9], rot: [0, 0.6, 0] }, 14), P.sphere(0.03, '#5DB85F', { at: [-0.05, 0.19, 0], scale: [1.4, 0.5, 0.8] }, 6)]
    : id === 'cake' ? [P.cyl(0.17, 0.17, 0.02, '#FFFFFF', { at: [0, 0.01, 0] }, 20), P.cyl(0.14, 0.14, 0.09, '#FFE7C2', { at: [0, 0.06, 0] }, 20), P.cyl(0.145, 0.145, 0.05, '#FF9EC4', { at: [0, 0.12, 0] }, 20), P.sphere(0.035, '#FF4F6E', { at: [0, 0.17, 0] }, 10), ...[0, 1, 2, 3, 4].map((i) => P.sphere(0.022, '#FFFFFF', { at: [Math.cos(i * 1.257) * 0.1, 0.15, Math.sin(i * 1.257) * 0.1] }, 6))]
    : id === 'egg' ? [P.cyl(0.05, 0.07, 0.05, '#8FD0FF', { at: [-0.07, 0.025, 0] }, 12), P.sphere(0.065, '#FFF3DE', { at: [-0.07, 0.1, 0], scale: [1, 1.25, 1] }, 12), P.cyl(0.05, 0.07, 0.05, '#FFE08A', { at: [0.08, 0.025, 0] }, 12), P.sphere(0.065, '#FFDDBE', { at: [0.08, 0.1, 0], scale: [1, 1.25, 1] }, 12)]
    : [P.cyl(0.13, 0.09, 0.09, '#C3B1FF', { at: [0, 0.045, 0] }, 16), ...[0, 1, 2, 3, 4, 5].map((i) => P.cone(0.045, 0.085, '#FF4F6E', { at: [Math.cos(i * 1.05) * 0.07 * (i ? 1 : 0), 0.13 + (i ? 0 : 0.03), Math.sin(i * 1.05) * 0.07], rot: [Math.PI, 0, 0] }, 10))]
  g.add(solid(merge(p), bag))
  g.userData.pick = `food:${id}`
  return g
}

export interface Kitchen {
  root: Group
  fridge: Group
  /** The fridge's two doors (hinges on the left). */
  doorLow: Group
  doorTop: Group
  light: Mesh
  foods: Record<Food, Group>
  penguin: Group
  tap: Group
  machine: Group
  /** Its two buttons, the nozzle, the mug with what's in it. */
  btnCoffee: Group
  btnMilk: Group
  stream: Mesh
  mug: Group
  layers: Mesh[]
  foam: Group
}

/** The fridge in one of the five looks (its doors open toward the room). */
export function buildKitchen(bag: Bag, look: number): Kitchen {
  const root = new Group()
  const L = LOOKS5[look % 5]
  const F = FRIDGE
  // ---------------------------------------------------------------- the fridge
  const fridge = new Group()
  fridge.position.set(F.x, 0, F.z)
  const t = 0.07
  const split = 1.38
  fridge.add(
    solid(
      merge([
        P.rbox(t, F.h - 0.08, F.d - 0.1, 0.03, L.a, { at: [-F.w / 2 + t / 2, F.h / 2 + 0.04, -0.05] }),
        P.rbox(t, F.h - 0.08, F.d - 0.1, 0.03, L.a, { at: [F.w / 2 - t / 2, F.h / 2 + 0.04, -0.05] }),
        P.rbox(F.w, 0.12, F.d - 0.06, 0.06, L.a, { at: [0, F.h, -0.05] }),
        P.rbox(F.w, 0.12, F.d - 0.06, 0.04, L.a, { at: [0, 0.12, -0.05] }),
        P.box(F.w - 0.1, F.h - 0.1, 0.04, '#EAF9FF', { at: [0, F.h / 2, -F.d / 2 + 0.05] }),
        P.box(F.w - 0.12, 0.05, F.d - 0.16, '#D5F0FB', { at: [0, split, -0.05] }),
        P.box(F.w - 0.12, 0.025, F.d - 0.2, '#D5F0FB', { at: [0, 0.6, -0.05] }),
        P.box(F.w - 0.12, 0.025, F.d - 0.2, '#D5F0FB', { at: [0, 0.96, -0.05] }),
        P.box(F.w - 0.14, 0.03, F.d - 0.2, '#EAF9FF', { at: [0, 0.2, -0.05] }),
        P.sphere(0.06, WOOD.white, { at: [-0.36, 0.04, 0.22] }, 8),
        P.sphere(0.06, WOOD.white, { at: [0.36, 0.04, 0.22] }, 8),
      ]),
      bag,
    ),
  )
  const doorOf = (y: number, h: number, magnets: ReturnType<typeof P.box>[]) => {
    const g = new Group()
    g.position.set(-F.w / 2, y, F.d / 2 - 0.1)
    g.add(solid(merge([P.rbox(F.w, h, 0.12, 0.06, L.a, { at: [F.w / 2, h / 2, 0.02] }), P.rbox(F.w - 0.1, h - 0.1, 0.03, 0.02, '#FFFFFF', { at: [F.w / 2, h / 2, -0.05] }), P.rbox(0.05, Math.min(0.42, h * 0.5), 0.07, 0.025, '#FFFFFF', { at: [F.w - 0.12, h / 2, 0.11] }), ...magnets]), bag))
    fridge.add(g)
    return g
  }
  const doorLow = doorOf(0.17, split - 0.19, [P.sphere(0.05, '#FF5FA0', { at: [0.28, 0.85, 0.09], scale: [1, 1, 0.4] }, 10), P.rbox(0.2, 0.15, 0.02, 0.005, '#FFFDF2', { at: [0.36, 0.72, 0.085], rot: [0, 0, 0.08] }), P.rbox(0.12, 0.05, 0.022, 0.005, '#8FD0FF', { at: [0.36, 0.72, 0.087], rot: [0, 0, 0.08] })])
  const doorTop = doorOf(split + 0.01, F.h - split - 0.02, [P.sphere(0.045, '#FFC83D', { at: [0.3, 0.27, 0.09], scale: [1, 1, 0.4] }, 10)])
  const light = new Mesh(bag.add(P.box(F.w - 0.13, split - 0.25, 0.02, '#FFFFFF')), bag.add(new MeshBasicMaterial({ color: '#FFFBE8', transparent: true, opacity: 0, depthWrite: false })))
  light.position.set(0, 0.8, -F.d / 2 + 0.09)
  fridge.add(light)
  const foods = {} as Record<Food, Group>
  for (const f of FOODS) {
    const g = food(f.id, bag)
    g.position.set(f.x, f.y - 0.01, 0.05)
    foods[f.id] = g
    fridge.add(g)
  }
  // The one who lives in the freezer.
  const penguin = new Group()
  penguin.add(solid(merge([P.sphere(0.16, '#4E5A86', { at: [0, 0.16, 0], scale: [1, 1.15, 0.9] }), P.sphere(0.12, '#FFFFFF', { at: [0, 0.14, 0.06], scale: [1, 1.15, 0.8] }), P.sphere(0.024, '#2B2330', { at: [-0.055, 0.235, 0.125] }, 8), P.sphere(0.024, '#2B2330', { at: [0.055, 0.235, 0.125] }, 8), P.cone(0.03, 0.07, '#FFB13D', { at: [0, 0.195, 0.165], rot: [Math.PI / 2, 0, 0] }, 8), P.sphere(0.03, '#FF9EC4', { at: [-0.095, 0.19, 0.11], scale: [1, 0.7, 0.5] }, 8), P.sphere(0.03, '#FF9EC4', { at: [0.095, 0.19, 0.11], scale: [1, 0.7, 0.5] }, 8), P.sphere(0.05, '#FFB13D', { at: [-0.06, 0.01, 0.08], scale: [1, 0.4, 1.3] }, 8), P.sphere(0.05, '#FFB13D', { at: [0.06, 0.01, 0.08], scale: [1, 0.4, 1.3] }, 8), P.torus(0.12, 0.032, '#FF6FA5', { at: [0, 0.1, 0.0], rot: [Math.PI / 2, 0, 0] })]), bag))
  penguin.position.set(0, split + 0.03, 0)
  penguin.userData.pick = 'penguin'
  fridge.add(penguin)
  fridge.userData.pick = 'fridge'
  root.add(fridge)

  // ---------------------------------------------------------------- the counter, a sink, a shelf of cups
  const C = COUNTER
  const w = C.x1 - C.x0
  const cx = (C.x0 + C.x1) / 2
  const doors = Array.from({ length: 4 }, (_, i) => C.x0 + (w * (i + 0.5)) / 4)
  root.add(
    solid(
      merge([
        P.rbox(w, C.h - 0.14, C.d - 0.08, 0.04, WOOD.white, { at: [cx, C.h / 2 - 0.0, C.z - 0.02] }),
        P.rbox(w + 0.06, 0.09, C.d + 0.04, 0.03, WOOD.pale, { at: [cx, C.h, C.z] }),
        ...doors.flatMap((x, i) => [P.rbox(w / 4 - 0.07, C.h - 0.28, 0.04, 0.03, i % 2 ? L.c : L.a, { at: [x, C.h / 2 - 0.02, C.z + C.d / 2 - 0.04] }), P.sphere(0.032, WOOD.post, { at: [x + (i % 2 ? -0.17 : 0.17), C.h * 0.66, C.z + C.d / 2] }, 8)]),
        P.rbox(0.62, 0.04, 0.44, 0.02, '#D9E6F2', { at: [SINK.x, C.h + 0.045, C.z + 0.02] }),
        P.rbox(0.5, 0.045, 0.33, 0.02, '#9FB9CE', { at: [SINK.x, C.h + 0.048, C.z + 0.03] }),
        // Plates and a jar by the wall.
        P.cyl(0.1, 0.1, 0.24, '#FFE08A', { at: [SINK.x - 0.6, C.h + 0.16, C.z - 0.16] }, 16),
        P.cyl(0.11, 0.11, 0.04, '#FF8FB8', { at: [SINK.x - 0.6, C.h + 0.3, C.z - 0.16] }, 16),
      ]),
      bag,
    ),
  )
  const tap = new Group()
  tap.position.set(SINK.x, C.h + 0.06, C.z - 0.22)
  tap.add(solid(merge([P.cyl(0.03, 0.04, 0.26, '#C9D3E2', { at: [0, 0.13, 0] }, 10), P.torus(0.09, 0.028, '#C9D3E2', { at: [0, 0.26, 0.09], rot: [0, Math.PI / 2, 0] }, Math.PI), P.sphere(0.05, '#FF8FB8', { at: [0.09, 0.05, 0] }, 10), P.sphere(0.05, '#8FD0FF', { at: [-0.09, 0.05, 0] }, 10)]), bag))
  tap.userData.pick = 'sink'
  root.add(tap)

  // ---------------------------------------------------------------- the coffee machine
  const machine = new Group()
  machine.position.set(COFFEE.x, C.h + 0.045, COFFEE.z)
  machine.add(solid(merge([P.rbox(0.72, 0.09, 0.56, 0.04, L.b, { at: [0, 0.045, 0.02] }), P.rbox(0.72, 0.62, 0.24, 0.08, L.a, { at: [0, 0.36, -0.15] }), P.rbox(0.74, 0.26, 0.5, 0.1, L.a, { at: [0, 0.68, -0.02] }), P.cyl(0.06, 0.045, 0.1, '#5E5468', { at: [0, 0.53, 0.09] }, 14), P.rbox(0.36, 0.02, 0.26, 0.008, '#EDEAF5', { at: [0, 0.095, 0.09] }), P.cyl(0.2, 0.17, 0.2, '#FFF3E6', { at: [0, 0.9, -0.04] }, 18), ...[0, 1, 2, 3, 4, 5, 6].map((i) => P.sphere(0.05, '#7A4A2B', { at: [Math.cos(i * 0.9) * 0.1 * (i ? 1 : 0), 1.0, -0.04 + Math.sin(i * 0.9) * 0.1], scale: [1, 0.6, 1.3], rot: [0, i, 0] }, 8))]), bag))
  const button = (x: number, c: string, dot: string) => {
    const g = new Group()
    g.position.set(x, 0.7, 0.23)
    g.add(solid(merge([P.cyl(0.1, 0.1, 0.06, c, { rot: [Math.PI / 2, 0, 0] }, 20), P.sphere(0.055, dot, { at: [0, 0, 0.03], scale: [1, 1, 0.35] }, 12)]), bag))
    machine.add(g)
    return g
  }
  const btnCoffee = button(-0.2, '#8A5232', '#D9A273')
  const btnMilk = button(0.2, '#FF6FA5', '#FFE3EE')
  btnCoffee.userData.pick = 'btn:coffee'
  btnMilk.userData.pick = 'btn:milk'
  machine.userData.pick = 'coffee'
  const stream = new Mesh(bag.add(new CylinderGeometry(0.022, 0.026, 1, 10).translate(0, -0.5, 0)), bag.add(toon(COFFEE_C).clone()))
  stream.position.set(0, 0.48, 0.09)
  stream.visible = false
  machine.add(stream)
  // The glass: see-through, so her drink shows in the layers she poured it in.
  const mug = new Group()
  mug.position.copy(V(0, 0.105, 0.09))
  mug.add(solid(merge([P.cyl(0.1, 0.09, 0.02, '#F4FBFF', { at: [0, 0.01, 0] }, 22), P.torus(0.065, 0.018, '#FF8FB8', { at: [0.145, 0.13, 0] }), P.torus(0.112, 0.009, '#FFFFFF', { at: [0, GLASS_H + 0.02, 0], rot: [Math.PI / 2, 0, 0] })]), bag))
  const unit = bag.add(new CylinderGeometry(0.1, 0.1, 1, 22).translate(0, 0.5, 0))
  const layers = Array.from({ length: LAYERS }, () => {
    const m = new Mesh(unit, toon(COFFEE_C))
    m.visible = false
    mug.add(m)
    return m
  })
  const shell = new Mesh(bag.add(new CylinderGeometry(0.115, 0.1, GLASS_H + 0.02, 24, 1, true)), bag.add(new MeshBasicMaterial({ color: '#E6F7FF', transparent: true, opacity: 0.3, depthWrite: false })))
  shell.position.y = GLASS_H / 2 + 0.01
  shell.renderOrder = 3
  mug.add(shell)
  const foam = solid(merge([P.sphere(0.1, '#FFFFFF', { at: [0, 0.01, 0], scale: [1, 0.5, 1] }, 14), ...[0, 1, 2, 3, 4].map((i) => P.sphere(0.055, i % 2 ? '#FFF3E6' : '#FFFFFF', { at: [Math.cos(i * 1.257) * 0.07, 0.04, Math.sin(i * 1.257) * 0.07] }, 10)), P.prism(outline('heart', 0.06), 0.02, '#FF6FA5', { at: [0, 0.07, 0.02], rot: [-Math.PI / 2, 0, 0] })]), bag)
  foam.position.y = GLASS_H
  foam.visible = false
  mug.add(foam)
  machine.add(mug)
  root.add(machine)
  return { root, fridge, doorLow, doorTop, light, foods, penguin, tap, machine, btnCoffee, btnMilk, stream, mug, layers, foam }
}
