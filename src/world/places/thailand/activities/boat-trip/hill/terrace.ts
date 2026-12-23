// Khaothong Hill's terrace (`hill`): the pale plank deck and its rail on the cliff's edge, banana leaves under it, orange bean bags, the table with the
// pizza, the fries and the glasses of juice she paints with, jungle down the slope, and the bay's islands far below.
import { Color, DoubleSide, Group, Matrix4, Mesh, MeshBasicMaterial, RingGeometry, Vector3, type BufferGeometry } from 'three'
import { box, disc } from '../../../../../engine3d/collisions'
import type { Bag } from '../../../../../engine3d/dispose'
import { crown, planted, type Spot as LeafSpot } from '../../../../../engine3d/foliage'
import { instancePlants, type Placed } from '../../../../../engine3d/forest'
import { merge, P, sculpt, solid } from '../../../../../engine3d/geo'
import { surfaces } from '../../../../../engine3d/surface'
import { PAL } from '../../../../../engine3d/toon'
import { rng } from '../../../trip/plants'
import { nanKinds, type NanKinds } from '../../../trip/road/greens'
import { glass as glassMat } from '../../mall-trip/games/cafe/props'
import { buildSlice, panHome, panTurn, type Slice } from '../../mall-trip/pizza/share'
import { foamRing, tower } from '../bay/scenery'
import { DECK, GLASSES, ISLES, RAIL, SEA_Y, SEATS, TABLE } from './layout'
import type { Dip } from './paint'

// (The same pale planks, cream posts and wooden counter as the deck she arrives on: ride/top.ts.)
const WOOD = '#D9BD97'
const POST = '#F4EAD2'
const CAP = '#B98A66'
const ORANGE = '#F28A3C'
const FRY = '#FFD468'

/** What each glass holds. */
export const DIP_COLOR: Record<Dip, string> = { mango: '#FFBE4A', dragon: '#FF5F9E', pea: '#5C8CFF', lime: '#A9DD4E', coconut: '#FFFFFF', star: '#FFF3A6' }

export interface Terrace {
  root: Group
  /** The glasses, by what's in them (they hop when she dips; only the section's are out). */
  glasses: Record<Dip, Group>
  board: Group
  saucer: Group
  bags: Group[]
  table: Group
  pizza: { root: Group; slices: Slice[] }
  fries: Group
  boat: Group
}

/** A french fry, its tip at the origin and its length going up. `tip`: the dipped end, painted separately. */
export function buildFry(bag: Bag) {
  const root = new Group()
  root.add(solid(merge([P.rbox(0.058, 0.36, 0.058, 0.014, FRY, { at: [0, 0.29, 0] }), P.rbox(0.052, 0.03, 0.052, 0.012, '#F0B23E', { at: [0, 0.475, 0] })]), bag))
  const tip = new Mesh(bag.add(P.capsule(0.043, 0.09, '#FFFFFF', { at: [0, 0.075, 0] })), bag.add(new MeshBasicMaterial({ color: DIP_COLOR.mango })))
  root.add(tip)
  return { root, tint: (c: string) => (tip.material as MeshBasicMaterial).color.set(c), tip }
}

function buildDrink(dip: Dip, bag: Bag) {
  const g = new Group()
  const c = DIP_COLOR[dip]
  if (dip === 'lime') {
    // A lime cut in half, big and round, its slices showing.
    g.add(solid(merge([
      P.cyl(0.19, 0.2, 0.03, '#FFFFFF', { at: [0, 0.015, 0] }, 24),
      P.sphere(0.155, '#6FB536', { at: [0, 0.16, 0], scale: [1, 0.9, 1] }),
      P.cyl(0.142, 0.142, 0.02, '#F3FAD0', { at: [0, 0.17, 0.085], rot: [Math.PI / 2 - 0.35, 0, 0] }, 24),
      ...Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 2
        return P.sphere(0.042, c, { at: [Math.cos(a) * 0.08, 0.176 + Math.sin(a) * 0.076, 0.098 + Math.sin(a) * -0.028], scale: [1, 1, 0.3] }, 8)
      }),
    ]), bag))
    return g
  }
  const juice = new Mesh(bag.add(P.cyl(0.125, 0.1, 0.27, c, { at: [0, 0.155, 0] }, 20)), bag.add(new MeshBasicMaterial({ vertexColors: true })))
  g.add(juice)
  const walls = new Mesh(bag.add(P.cyl(0.145, 0.115, 0.37, '#FFFFFF', { at: [0, 0.19, 0] }, 20)), glassMat(bag, 0.28))
  walls.renderOrder = 2
  g.add(walls)
  const trim: BufferGeometry[] = [P.torus(0.145, 0.011, '#FFFFFF', { at: [0, 0.375, 0], rot: [Math.PI / 2, 0, 0] }), P.cyl(0.118, 0.122, 0.022, '#FFFFFF', { at: [0, 0.011, 0] }, 20)]
  // What it's made of sits on the rim: a mango cheek, a dragonfruit slice, a blue flower, a coconut piece, a star.
  const at: [number, number, number] = [0.135, 0.4, 0.05]
  if (dip === 'mango') trim.push(P.sphere(0.075, '#FFA92E', { at, scale: [0.6, 1, 0.8] }, 12), P.sphere(0.06, '#FF7F4D', { at: [at[0] + 0.02, at[1] + 0.025, at[2]], scale: [0.6, 0.8, 0.8] }, 12))
  if (dip === 'dragon') trim.push(P.cyl(0.085, 0.085, 0.022, '#FF3F8E', { at, rot: [Math.PI / 2, 0, 0] }, 18), P.cyl(0.066, 0.066, 0.026, '#FFFFFF', { at, rot: [Math.PI / 2, 0, 0] }, 18), ...Array.from({ length: 6 }, (_, i) => P.sphere(0.008, PAL.ink, { at: [at[0] + Math.cos(i * 2.2) * 0.022 * (1 + (i % 2)), at[1] + Math.sin(i * 2.2) * 0.022 * (1 + (i % 2)), at[2] + 0.015] }, 5)))
  if (dip === 'pea') trim.push(...[0, 1, 2, 3, 4].map((i) => P.sphere(0.042, i ? '#4B6BEB' : '#6E8BFF', { at: [at[0] + Math.cos(i * 1.257) * 0.045, at[1] + Math.sin(i * 1.257) * 0.045, at[2]], scale: [1, 1, 0.35] }, 10)), P.sphere(0.022, '#FFF3B0', { at: [at[0], at[1], at[2] + 0.02] }, 8))
  if (dip === 'coconut') trim.push(P.sphere(0.075, '#8B5E3C', { at, scale: [1, 1, 0.55] }, 12), P.sphere(0.064, '#FFFFFF', { at: [at[0], at[1], at[2] + 0.02], scale: [1, 1, 0.5] }, 12))
  if (dip === 'star') trim.push(P.prism(Array.from({ length: 10 }, (_, i) => [Math.sin((i / 5) * Math.PI) * (i % 2 ? 0.045 : 0.095), Math.cos((i / 5) * Math.PI) * (i % 2 ? 0.045 : 0.095)] as [number, number]), 0.03, PAL.gold, { at }))
  g.add(solid(merge(trim), bag))
  return g
}

export function buildTerrace(bag: Bag): Terrace {
  const root = new Group()
  const R = rng(20261221)
  const wood = surfaces({ [WOOD]: ['wood', '#E6CFAF'], [CAP]: ['wood', '#C99C78'] })
  // ---- The deck, its rail, the posts under it ----
  const depth = DECK.z1 - DECK.z0
  const mid = (DECK.z0 + DECK.z1) / 2
  const parts: BufferGeometry[] = [wood.P.box(DECK.w, 0.16, depth, WOOD, { at: [0, -0.09, mid] })]
  for (let z = DECK.z0 + 0.4; z < DECK.z1; z += 0.42) parts.push(P.box(DECK.w, 0.012, 0.03, '#A98A68', { at: [0, -0.008, z] }))
  for (let x = -DECK.w / 2 + 0.25; x < DECK.w / 2; x += 1.45) parts.push(P.box(0.1, RAIL.h, 0.1, POST, { at: [x, RAIL.h / 2, RAIL.z] }), P.box(0.2, 5, 0.2, POST, { at: [x, -2.6, RAIL.z + 0.3] }))
  parts.push(wood.P.rbox(DECK.w, 0.075, 0.42, 0.03, CAP, { at: [0, RAIL.h, RAIL.z] }), P.box(DECK.w, 0.06, 0.06, POST, { at: [0, RAIL.h * 0.52, RAIL.z] }))
  root.add(wood.solid(wood.merge(parts), bag))
  bag.collisions.add(box('hill rail', 0, RAIL.z, DECK.w / 2, 0.08, 0, RAIL.h))

  // ---- The jungle on the slope just under the rail ----
  const spots: LeafSpot[] = []
  for (let i = 0; i < 46; i++) {
    const side = i % 2 ? 1 : -1
    const x = side * (1.5 + R() * 15)
    spots.push({ at: [x, -4.6 + Math.abs(x) * 0.15 + R() * 0.9, -5 - R() * 6], s: [1.5 + R(), 1.2 + R() * 0.9, 1.5 + R()], turn: R() * 6.28, c: ['#4E9E58', '#3F8A52', '#6DB25A', '#5BA763'][i % 4] })
  }
  root.add(planted(crown([{ at: [0, 0, 0], r: 1 }], 'tree', { seed: 11, rooted: true }), spots, bag, { shade: false }))
  // Big banana leaves right under the rail, their tips just over it.
  const K = nanKinds()
  const bananas: Placed[] = Array.from({ length: 11 }, (_, i) => {
    const x = (i - 5) * 1.75 + (R() - 0.5) * 0.7
    const k = 0.62 + R() * 0.16
    return { m: new Matrix4().makeRotationY(R() * 6.28).scale(new Vector3(k, k, k)).setPosition(x, -2.1 + R() * 0.3, RAIL.z - 1.7 - R() * 0.8), c: new Color(K.banana.colors[i % K.banana.colors.length]) }
  })
  root.add(instancePlants(new Map<keyof NanKinds, Placed[]>([['banana', bananas]]), K, bag))

  // ---- The islands, far below ----
  const bay = new Group()
  bay.position.y = SEA_Y
  bay.add(solid(merge(ISLES.flatMap((r) => tower(r))), bag))
  const foam = new Mesh(bag.add(merge(ISLES.map(foamRing))), bag.add(new MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.6, depthWrite: false, side: DoubleSide })))
  bay.add(foam)
  bay.userData.pick = 'isles'
  root.add(bay)
  // A longtail going slowly by, big enough to spot.
  const boat = new Group()
  boat.add(solid(merge([
    P.rbox(9, 1.3, 2.4, 0.6, '#A56A45', { at: [0, 0.6, 0] }),
    P.rbox(9.1, 0.4, 2.5, 0.2, PAL.hotpink, { at: [0, 1.2, 0] }),
    P.cyl(0.22, 0.35, 4, '#A56A45', { at: [5, 2, 0], rot: [0, 0, -0.7] }, 6),
    P.rbox(4.4, 0.24, 2.4, 0.1, PAL.butter, { at: [-0.6, 3.3, 0] }),
    ...[-2.4, 1.2].flatMap((x) => [-1, 1].map((s) => P.cyl(0.09, 0.09, 2.2, '#FFFFFF', { at: [x, 2.2, s] }, 5))),
  ]), bag))
  const wake = new Mesh(bag.add(new RingGeometry(1, 2.4, 20, 1, Math.PI * 0.75, Math.PI * 0.5)), foam.material)
  wake.rotation.x = -Math.PI / 2
  wake.position.set(-4, 0.15, 0)
  wake.scale.set(5, 1.2, 1)
  boat.add(wake)
  boat.scale.setScalar(1.25)
  root.add(boat)

  // ---- Bean bags ----
  const bags = (['ji', 'kaylee', 'nick'] as const).map((id) => {
    const g = new Group()
    const s = id === 'kaylee' ? 0.82 : 1
    g.add(solid(merge([
      sculpt(id === 'kaylee' ? '#FF9DBF' : ORANGE, 24, (p) => {
        const sit = Math.exp(-((p.x * p.x + (p.z - 0.12) ** 2) * 3.2))
        const back = p.z < 0 ? -p.z * 0.35 : 0
        p.y = Math.max(-0.62, p.y) * 0.62 + (p.y > 0 ? back - sit * 0.24 : 0)
        p.x *= 1 + 0.05 * Math.sin(p.z * 7)
      }, { at: [0, 0.38, 0], scale: [0.72, 0.9, 0.7] }),
    ]), bag))
    g.scale.setScalar(s)
    g.userData.pick = `bag:${id}`
    root.add(g)
    return g
  })

  // ---- The table: pizza, fries, the glasses along the front ----
  const table = new Group()
  const board = new Group()
  table.add(board)
  board.add(solid(merge([
    P.rbox(3.3, 0.07, TABLE.d, 0.03, '#E3B083', { at: [0, TABLE.top - 0.035, 0] }),
    ...[-1.3, 1.3].map((x) => P.cyl(0.05, 0.06, TABLE.top - 0.05, POST, { at: [x, TABLE.top / 2 - 0.02, 0] }, 8)),
  ]), bag))
  table.position.z = TABLE.z
  root.add(table)
  const pizzaRoot = new Group()
  pizzaRoot.add(solid(merge([P.cyl(0.35, 0.35, 0.025, '#A8744E', { at: [0, 0.07, 0] }, 28), P.cyl(0.05, 0.09, 0.06, '#A8744E', { at: [0, 0.03, 0] }, 12)]), bag))
  const slices = Array.from({ length: 8 }, (_, i) => {
    const s = buildSlice('cheese', i, bag)
    panHome(i, s.root.position)
    s.root.position.y = 0.085
    s.root.rotation.y = panTurn(i)
    pizzaRoot.add(s.root)
    return s
  })
  pizzaRoot.traverse((o) => delete o.userData.pick)
  pizzaRoot.userData.pick = 'pizza'
  table.add(pizzaRoot)
  // The fries: a red-striped paper cone, stuffed.
  const fries = new Group()
  fries.add(solid(merge([
    P.cyl(0.2, 0.13, 0.26, '#FFFFFF', { at: [0, 0.13, 0] }, 14),
    ...Array.from({ length: 7 }, (_, i) => P.box(0.045, 0.26, 0.01, '#F0506A', { at: [Math.sin((i / 7) * 6.283) * 0.168, 0.13, Math.cos((i / 7) * 6.283) * 0.168], rot: [0.26, (i / 7) * 6.283, 0], order: 'YXZ' })),
    ...Array.from({ length: 17 }, (_, i) => {
      const a = i * 2.4
      const r = 0.035 + 0.1 * Math.sqrt(i / 17)
      return P.rbox(0.045, 0.3, 0.045, 0.01, i % 3 ? FRY : '#FFE08C', { at: [Math.cos(a) * r, 0.31 + ((i * 7) % 5) * 0.018, Math.sin(a) * r], rot: [Math.sin(a) * r * 2.4, a, -Math.cos(a) * r * 2.4] })
    }),
  ]), bag))
  fries.userData.pick = 'fries'
  table.add(fries)
  const glasses = Object.fromEntries(GLASSES.map((d) => {
    const g = buildDrink(d, bag)
    g.userData.pick = `dip:${d}`
    g.visible = false
    table.add(g)
    return [d, g]
  })) as Record<Dip, Group>
  bag.collisions.add(box('hill table', 0, TABLE.z, 1.65, TABLE.d / 2, 0, TABLE.top))
  for (const id of ['ji', 'kaylee', 'nick'] as const) bag.collisions.add(disc(`hill bean bag ${id}`, SEATS[id].x * 2, SEATS[id].z, 0.6, 0, 0.8))
  // A bright saucer follows the selected juice, even while the fry is in the sky.
  const saucer = new Group()
  const rim = new Mesh(bag.add(new RingGeometry(0.18, 0.245, 32)), bag.add(new MeshBasicMaterial({ color: '#FF3887' })))
  rim.rotation.x = -Math.PI / 2
  saucer.add(rim, solid(P.cyl(0.22, 0.21, 0.018, '#FFF6D9', { at: [0, -0.005, 0] }, 32), bag))
  table.add(saucer)
  return { root, glasses, board, saucer, bags, table, pizza: { root: pizzaRoot, slices }, fries, boat }
}
