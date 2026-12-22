// Nan's village lane (build.ts, `look.lane`; the user's own photos through the windscreen at Sapan, and one from above):
// everything along the road into Nan town, placed by hand in the order she drives past it.
// - The lane: low dark timber shops under wavy tin awnings, right on a stained concrete apron; across from them a
//   flowering hedge, a white balustrade and houses back among the bananas.
// - Over the river: the school behind its grey wall, a fence of pencils in every color, a white car parked inside; the
//   pink house across the road, then the little market under its tin roof.
// - Up the hill: the turquoise and timber house down in its dirt yard with the washing out, stilt houses under blue,
//   red and rusty tin, a rice barn, a thatched hut.
// And all along the right, dark power poles with a tangle of wires sagging from one to the next.
//
// The houses are laneHouses.ts. `s` here is the drive's own (meters along the road she drives), `lat` meters left of
// its middle. Every solid thing registers its collider, wherever it's put, so
// `npm run collisions` reports one that reaches into the road: move it here.
import { BufferGeometry, CanvasTexture, Color, Group, Matrix4, Mesh, MeshToonMaterial, PlaneGeometry, SRGBColorSpace, Vector3 } from 'three'
import { box, disc } from '../../../../engine3d/collisions'
import type { Bag } from '../../../../engine3d/dispose'
import { toonGradient } from '../../../../engine3d/toon'
import { rng, type HeightField } from './build'
import type { Clear } from './forest'
import { Garden, GREENS } from './garden'
import { LAND, LandSheet, landToon } from './land'
import { barn, hut, K, market, parkedCar, parkedScooter, pinkHouse, plankHouse, school, shop, twoTone, washing, type Built } from './laneHouses'
import type { Road } from './road'

const { P, merge, solid } = K

/** Where concrete runs right up to the road on its left, from and to (s): the shops' apron and the school's. */
export const APRONS: [number, number][] = [[-22, 58], [117, 180]]

const CONCRETE = '#B3ADA3'
const SIGN_FONT = 'Thonburi, "Sukhumvit Set", "Noto Sans Thai", Tahoma, sans-serif'

/** A painted board: `text` in Thai over a two-color ground (none where there's no canvas: the collision checks). */
export function board(text: string, w: number, h: number, from: string, to: string, bag: Bag) {
  if (typeof document === 'undefined') return null
  const c = document.createElement('canvas')
  c.width = 512
  c.height = Math.round((512 * h) / w)
  const g = c.getContext('2d')!
  const H = c.height
  g.fillStyle = from
  g.fillRect(0, 0, 512, H)
  g.fillStyle = to
  g.beginPath()
  g.moveTo(190, 0)
  g.lineTo(512, 0)
  g.lineTo(512, H)
  g.lineTo(120, H)
  g.fill()
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = `bold 100px ${SIGN_FONT}`
  const size = Math.min(H * 0.62, (100 * 440) / g.measureText(text).width)
  g.font = `bold ${size}px ${SIGN_FONT}`
  g.fillStyle = '#F6F4F0'
  g.fillText(text, 256, H * 0.54)
  const map = bag.add(new CanvasTexture(c))
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  return new Mesh(bag.add(new PlaneGeometry(w, h)), bag.add(new MeshToonMaterial({ map, gradientMap: toonGradient() })))
}

export function buildLane(road: Road, field: HeightField, s0: number, seed: number, bag: Bag) {
  const root = new Group()
  const rand = rng(seed * 13 + 3)
  const half = road.half
  const clears: Clear[] = []
  // (A mesh per 40 m of road, so what's out of view isn't drawn.)
  const blocks = new Map<number, BufferGeometry[]>()
  const keep = (g: BufferGeometry, s: number) => {
    const k = Math.floor(s / 40)
    blocks.set(k, [...(blocks.get(k) ?? []), g])
  }
  const spot = (s: number, lat: number) => {
    const p = road.spotAt(s + s0, lat)
    // Level with the road beside it, then down (or up) onto the land.
    const g = field.at(p.x, p.z)
    return { x: p.x, z: p.z, y: Math.max(g, Math.abs(lat) < half + 9 ? p.y - 0.12 : -99), ry: p.y, heading: p.heading }
  }
  const m = new Matrix4()
  /** Stands a thing at (s, lat), its front to the road (`turn` more), solid. */
  const stand = (b: Built, s: number, lat: number, turn = 0, name = 'lane house') => {
    const p = spot(s, lat)
    const yaw = p.heading + (lat > 0 ? -Math.PI / 2 : Math.PI / 2) + turn
    m.makeRotationY(yaw).setPosition(p.x, p.y, p.z)
    const at = new Vector3(b.solid.x, 0, b.solid.z).applyMatrix4(m)
    const shape = box(name, at.x, at.z, b.solid.w / 2, b.solid.d / 2, p.y - 1, p.y + b.solid.h, yaw)
    bag.collisions.add(shape)
    keep(merge(b.parts).applyMatrix4(m), s)
    clears.push({ x: at.x, z: at.z, r: Math.hypot(b.solid.w, b.solid.d) / 2 + 0.6 })
    return { p, yaw, local: (x: number, y: number, z: number) => new Vector3(x, y, z).applyMatrix4(m.makeRotationY(yaw).setPosition(p.x, p.y, p.z)) }
  }

  // ---- What the ground is made of beside the road: concrete aprons, dirt yards ----
  const sheet = new LandSheet()
  const concrete = new Color(CONCRETE)
  const tone = new Color()
  const patch = (from: number, to: number, l0: number, l1: number, kind: number) => {
    const N = Math.ceil((to - from) / 1.5)
    const M = Math.ceil(Math.abs(l1 - l0) / 1.5)
    let last: number[] = []
    for (let i = 0; i <= N; i++) {
      const s = from + ((to - from) * i) / N
      const row = Array.from({ length: M + 1 }, (_, j) => {
        const lat = l0 + ((l1 - l0) * j) / M
        const p = spot(s, lat)
        // How near its rim (a yard's dirt fades into the grass there; the side along the road doesn't fade).
        const rim = Math.min(s - from, to - s, Math.abs(l1 - lat), Math.abs(l0) < half + 0.5 ? 99 : Math.abs(lat - l0))
        const apron = kind === LAND.apron
        const y = apron ? Math.max(p.ry - 0.015 * (Math.abs(lat) - half), field.at(p.x, p.z) + 0.05) : field.at(p.x, p.z) + 0.12 - 0.3 * Math.max(0, 1 - rim)
        return sheet.corner(p.x, y, p.z, apron ? concrete : field.colorAt(p.x, p.z, tone), kind, apron ? Math.abs(lat) - half : Math.max(0, 1.7 - rim), s)
      })
      if (last.length) for (let j = 0; j < M; j++) l1 > l0 ? sheet.quad(last[j], row[j], last[j + 1], row[j + 1]) : sheet.quad(last[j + 1], row[j + 1], last[j], row[j])
      last = row
    }
    // (No forest and no long grass on it; a yard's rim grows over.)
    const step = kind === LAND.apron ? 2 : 5
    for (let s = from + step / 2; s < to; s += step)
      for (let lat = Math.min(l0, l1) + step / 2; lat < Math.max(l0, l1); lat += step) {
        const p = spot(s, lat)
        clears.push({ x: p.x, z: p.z, r: step * 0.55 })
      }
  }

  // ---- Plants, by hand ----
  const garden = new Garden(spot, rand, clears, bag)
  const sign = (text: string, s: number, lat: number, o: { w: number; h: number; y: number; from: string; to: string; legs?: string }) => {
    const p = spot(s, lat)
    // (Standing by the road, facing her as she comes.)
    const yaw = p.heading + Math.PI + (lat > 0 ? 0.12 : -0.12)
    const parts = [P.box(o.w + 0.1, o.h + 0.1, 0.06, '#D9D6CF', { at: [0, o.y, -0.05] })]
    for (const x of [-o.w * 0.36, o.w * 0.36]) parts.push(P.box(0.09, o.y + o.h / 2, 0.09, o.legs ?? '#8A857E', { at: [x, (o.y + o.h / 2) / 2, -0.12] }))
    keep(merge(parts).applyMatrix4(m.makeRotationY(yaw).setPosition(p.x, p.y, p.z)), s)
    const post = disc('road sign', p.x, p.z, o.w * 0.45, p.y, p.y + o.y + o.h)
    bag.collisions.add(post)
    const face = board(text, o.w, o.h, o.from, o.to, bag)
    if (!face) return
    face.position.set(p.x, p.y + o.y, p.z)
    face.rotation.y = yaw
    root.add(face)
  }

  // ---------------------------------------------------------------- The village lane (up to the bridge)
  patch(APRONS[0][0], APRONS[0][1], half - 0.05, half + 12, LAND.apron)
  // Five shops, each with room round it (`i` picks its look in `shop`: the ones with a frame for a sign).
  const SHOPS: [i: number, name: string, from: string, to: string][] = [
    [0, 'ร้านค้า', '#3E8FCB', '#4A4A9E'], [2, 'ก๋วยเตี๋ยว', '#C8453B', '#A5322F'], [3, 'กาแฟ', '#5B4334', '#7A5A42'], [5, 'ผลไม้', '#3F8A56', '#2F6E48'], [7, 'ร้านค้า', '#C8453B', '#B9572F'],
  ]
  const SHOP_GAP = 15.5
  SHOPS.forEach(([i, name, from, to], n) => {
    const s = -14 + n * SHOP_GAP
    const b = shop(rand, i)
    const at = stand(b, s, half + 8.4 + (i % 3) * 0.35, 0, 'shop')
    const face = board(name, 4.2, 1.25, from, to, bag)
    if (face) {
      // (On the awning, tipped back a little.)
      face.position.copy(at.local(-0.4, 3.62, 3.32))
      face.rotation.set(-0.06, at.yaw, 0, 'YXZ')
      root.add(face)
    }
    // Pots out front, on the bench and off it.
    for (const [x, k] of [[2.3, 0.55], [2.9, 0.42], [-3.1, 0.5]]) {
      const v = at.local(x, x > 0 ? 0.75 : 0.35, 4.5)
      garden.hedge.push({ at: [v.x, v.y, v.z], s: k, turn: rand() * 6, c: GREENS[Math.floor(rand() * 5)] })
    }
    if (n % 2) stand(parkedScooter(i), s + 5.2, half + 3.5, 0.5, 'scooter')
    // Green between it and the next: a flowering hedge at the back of the apron, a tree over it.
    if (n === SHOPS.length - 1) return
    const mid = s + SHOP_GAP / 2
    garden.hedgeRow(mid - 1.8, mid + 1.4, half + 8.2, 1, 0.45)
    if (n % 2) garden.palm(mid, half + 11.4, 1, '#5C9248')
    else garden.bananaClump(mid, half + 11)
  })
  // Past the last shop, down to the river.
  patch(58, 84, half + 1.6, half + 14, LAND.dirt)
  stand(twoTone('#D8C9A0', '#6E4A38', '#7C3F38'), 69, half + 11.5, 0.12)
  stand(washing(), 78, half + 6.5, 0.2, 'washing')
  garden.hedgeRow(80, 88, half + 5, 1, 0.3)
  garden.bananaClump(85, half + 9)
  garden.palm(61, half + 13, 1.05, '#5C9248')

  // Across the lane: the hedge in flower, the balustrade, houses back among the green.
  garden.hedgeRow(-18, 13, -(half + 5.2), 1.05, 0.55)
  patch(-8, 14, -(half + 7.5), -(half + 19), LAND.dirt)
  stand(plankHouse('#7A4E3C', '#4A78A8', 1.5), 2, -(half + 13.5), -0.1)
  garden.spiky(11, -(half + 8.5), 1.1, '#5F8E4C')
  garden.bananaClump(-12, -(half + 10))
  garden.bananaClump(17, -(half + 8))
  sign('น่าน', 19, -(half + 3.5), { w: 1.9, h: 0.75, y: 2, from: '#2F7A5B', to: '#2A6E52' })
  patch(22, 56, -(half + 1.4), -(half + 20), LAND.dirt)
  for (let s = 24; s < 43; s += 3) fence(s, -(half + 4.4), 'white')
  stand(pinkHouse('#D9CBB4', '#8E4640'), 31, -(half + 13), 0.06)
  garden.palm(39.5, -(half + 9), 0.95, '#5C9248')
  garden.spiky(24, -(half + 7), 1, '#6B9650')
  garden.shrub(37, -(half + 6), 1.1, 1)
  stand(barn(), 49, -(half + 11), -0.2, 'rice barn')
  garden.hedgeRow(58, 87, -(half + 5), 1.1, 0.4)
  patch(58, 82, -(half + 7.5), -(half + 20), LAND.dirt)
  stand(plankHouse('#8A6248', '#9A4A42', 1.7), 70, -(half + 14), 0.08)
  garden.bananaClump(81, -(half + 9))

  // ---------------------------------------------------------------- Over the river: the school and the pink house
  patch(APRONS[1][0], APRONS[1][1], half - 0.05, half + 4.2, LAND.apron)
  patch(118, 178, half + 4.8, half + 25, LAND.dirt)
  for (let s = 119; s < 172; s += 3) if (s < 146 || s > 151) fence(s, half + 4.4, 'grey')
  for (let s = 121; s < 146; s += 3) fence(s, half + 9.6, 'pencils')
  for (let s = 152; s < 171; s += 3) fence(s, half + 9.6, 'pencils')
  stand(parkedCar(), 128, half + 7.2, Math.PI / 2 - 0.05, 'parked car')
  stand(school(), 146, half + 19.5, 0, 'school')
  sign('โรงเรียน', 153, half + 3.1, { w: 1.5, h: 1, y: 2.3, from: '#6B4A36', to: '#5C3F2E', legs: '#5C3F2E' })
  garden.spiky(121, half + 12.5, 1.25, '#5F8E4C')
  garden.spiky(123.5, half + 13.8, 1, '#6B9650')
  garden.palm(133, half + 13, 1.15, '#4F8644')
  garden.palm(162, half + 13, 1, '#5C9248')
  for (const s of [126, 157, 167]) garden.shrub(s, half + 11.5, 1.2, 0.3)

  patch(116, 178, -(half + 1.4), -(half + 21), LAND.dirt)
  stand(pinkHouse('#D98BB4', '#6A4038'), 126, -(half + 10.2), -0.05)
  garden.hedgeRow(133, 147, -(half + 5), 1.25, 0.7)
  stand(plankHouse('#6B4032', '#7E3E38', 1), 141, -(half + 13), 0)
  garden.bananaClump(149, -(half + 7))
  garden.spiky(118, -(half + 8), 1.1, '#5F8E4C')
  stand(market(rand), 163, -(half + 8.6), 0, 'market shed')
  stand(parkedScooter(2), 153.5, -(half + 4.4), -0.6, 'scooter')

  // ---------------------------------------------------------------- Up the hill: the hamlet
  patch(181, 222, half + 5, half + 24, LAND.dirt)
  garden.hedgeRow(178, 186, half + 5.2, 1, 0.2)
  stand(twoTone('#7FC4BE', '#7A3A30', '#94463C'), 192, half + 15, -0.12)
  stand(washing(), 187, half + 7.5, 0.1, 'washing')
  stand(barn(), 203, half + 11.5, 0.25, 'rice barn')
  garden.palm(181, half + 12, 1.1, '#5C9248')
  garden.bananaClump(208, half + 7)
  stand(hut(), 216, half + 13, 0.1, 'thatched hut')

  patch(180, 252, -(half + 6), -(half + 21), LAND.dirt)
  stand(plankHouse('#A07C58', '#5F8FB8', 1.9), 188, -(half + 13), 0.15)
  garden.hedgeRow(194, 204, -(half + 5.2), 1.1, 0.4)
  stand(twoTone('#E3DAC6', '#8A5A3E', '#B5603F'), 207, -(half + 15), -0.08)
  stand(hut(), 221, -(half + 11), -0.2, 'thatched hut')
  garden.bananaClump(214, -(half + 8))
  stand(plankHouse('#93705A', '#B9BDBE', 2), 235, -(half + 13.5), 0.1)
  garden.palm(228, -(half + 9), 1.05, '#4F8644')
  garden.hedgeRow(240, 252, -(half + 5.2), 1, 0.3)

  // ---------------------------------------------------------------- The end of the road: the race ground's yard (what stands
  // in it: activities/nan-trip/drive/raceground.ts), a house before it, green behind and past it
  patch(225, 274, half + 1.4, half + 21, LAND.dirt)
  stand(plankHouse('#8A6248', '#5F8FB8', 1.6), 234, half + 15, 0.12)
  garden.hedgeRow(228, 238, half + 5.2, 1, 0.5)
  garden.bananaClump(242.5, half + 14)
  garden.hedgeRow(248, 265, half + 19, 1.2, 0.45)
  garden.palm(246, half + 17.5, 1.15, '#4F8644')
  garden.palm(268.5, half + 16, 1.05, '#5C9248')
  garden.spiky(269, half + 7, 1.1, '#5F8E4C')
  garden.shrub(270.5, half + 5.6, 1.1, 1)

  /** Three meters of wall along the road at (s, lat): the school's grey one (a pillar, a low wall, concrete slats),
   *  a white balustrade, or the fence of colored pencils. */
  function fence(s: number, lat: number, kind: 'grey' | 'white' | 'pencils') {
    const a = spot(s, lat)
    const b = spot(s + 3, lat)
    const len = Math.hypot(b.x - a.x, b.z - a.z)
    const yaw = Math.atan2(b.x - a.x, b.z - a.z) - Math.PI / 2
    const x = (a.x + b.x) / 2
    const z = (a.z + b.z) / 2
    const y = Math.min(a.y, b.y) - 0.05
    const h = kind === 'grey' ? 1.75 : kind === 'white' ? 0.95 : 1.35
    const shape = box(kind === 'pencils' ? 'pencil fence' : 'wall', x, z, len / 2, 0.16, y - 0.3, y + h, yaw)
    bag.collisions.add(shape)
    const parts: BufferGeometry[] = []
    if (kind === 'grey') {
      parts.push(P.box(0.34, 1.95, 0.34, '#A7A39B', { at: [-len / 2, 0.75, 0] }), P.box(0.42, 0.1, 0.42, '#B9B5AD', { at: [-len / 2, 1.77, 0] }))
      parts.push(P.box(len, 1.1, 0.16, '#A7A39B', { at: [0, 0.35, 0] }), P.box(len, 0.1, 0.24, '#B9B5AD', { at: [0, 0.92, 0] }), P.box(len, 0.09, 0.14, '#A7A39B', { at: [0, 1.6, 0] }))
      for (let k = 0; k < 11; k++) parts.push(P.box(0.13, 0.62, 0.07, '#9A958D', { at: [-len / 2 + 0.36 + (k * (len - 0.6)) / 10, 1.26, 0] }))
    } else if (kind === 'white') {
      parts.push(P.box(0.24, 1.2, 0.24, '#E4E2DC', { at: [-len / 2, 0.45, 0] }), P.box(len, 0.1, 0.2, '#E4E2DC', { at: [0, 0.86, 0] }), P.box(len, 0.4, 0.16, '#DAD7CF', { at: [0, 0.05, 0] }))
      for (let k = 0; k < 8; k++) parts.push(P.cyl(0.06, 0.08, 0.6, '#E4E2DC', { at: [-len / 2 + 0.35 + (k * (len - 0.5)) / 8, 0.55, 0] }, 6))
    } else {
      const PAINT = ['#C9463C', '#E2873A', '#E3C04A', '#4E9A58', '#3E8FA8', '#3E5FA8', '#7C569C', '#E8E4DC']
      const N = 9
      for (let k = 0; k < N; k++) {
        const c = PAINT[(k + Math.round(s) * 3) % PAINT.length]
        const px = -len / 2 + ((k + 0.5) * len) / N
        parts.push(P.box(0.24, 1.2, 0.09, c, { at: [px, 0.5, 0] }), P.cone(0.15, 0.24, c, { at: [px, 1.21, 0], rot: [0, Math.PI / 4, 0], scale: [1, 1, 0.5] }, 4))
      }
    }
    keep(merge(parts).applyMatrix4(m.makeRotationY(yaw).setPosition(x, y, z)), s)
  }

  for (const list of blocks.values()) root.add(solid(merge(list), bag))
  if (!sheet.empty) root.add(new Mesh(bag.add(sheet.into(new BufferGeometry())), landToon()))
  garden.plant(root)
  root.add(wires(road, field, s0, bag, clears))
  return { root, clears }
}

/** The power line down the right of the road: square dark concrete poles, a crossarm with its insulators, three wires on
 *  top and a sagging black bundle below; some with a transformer, and here and there a wire down to a house. It ends at the
 *  last house before the race ground: past there the wires would hang across the camera's look round at the stop. */
function wires(road: Road, field: HeightField, s0: number, bag: Bag, clears: Clear[]) {
  const g = new Group()
  const poles: BufferGeometry[] = []
  const lines: BufferGeometry[] = []
  const H = 8.8
  const LAT = -(road.half + 2.5)
  /** A wire from a to b, sagging `sag` meters, `r` thick, in short straight pieces. */
  const wire = (a: Vector3, b: Vector3, sag: number, r: number) => {
    const N = 8
    const at = (u: number) => new Vector3().lerpVectors(a, b, u).setY(a.y + (b.y - a.y) * u - 4 * u * (1 - u) * sag)
    for (let i = 0; i < N; i++) {
      const p = at(i / N)
      const q = at((i + 1) / N)
      const d = q.clone().sub(p)
      lines.push(P.box(r, r, d.length() + r, '#2E2B2E', { at: [(p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2], rot: [-Math.asin(d.y / d.length()), Math.atan2(d.x, d.z), 0], order: 'YXZ' }))
    }
  }
  let last: Vector3[] | null = null
  let n = 0
  for (const s of [-24, -1, 21, 44, 66, 88, 118, 140, 162, 184, 206, 228]) {
    const p = road.spotAt(s + s0, LAT)
    const y = Math.max(field.at(p.x, p.z), p.y - 0.3)
    const pole = disc('power pole', p.x, p.z, 0.2, y - 0.5, y + H)
    bag.collisions.add(pole)
    clears.push({ x: p.x, z: p.z, r: 1 })
    const parts = [
      P.cyl(0.13, 0.21, H + 0.5, '#7F7A74', { at: [0, H / 2 - 0.25, 0], rot: [0, Math.PI / 4, 0] }, 4),
      P.box(1.9, 0.13, 0.13, '#6B6660', { at: [0, H - 0.55, 0.1] }),
      ...[-0.85, 0.85].map((x) => P.box(0.05, 0.75, 0.05, '#6B6660', { at: [x * 0.5, H - 0.85, 0.1], rot: [0, 0, x > 0 ? -0.95 : 0.95] })),
      ...[-0.85, 0, 0.85].map((x) => P.cyl(0.05, 0.07, 0.26, '#5A3F36', { at: [x, H - 0.34, 0.1] }, 6)),
      P.box(0.5, 0.1, 0.1, '#6B6660', { at: [0, H - 2.3, 0.14] }),
    ]
    if (n % 4 === 1) parts.push(P.cyl(0.3, 0.3, 0.85, '#B4B8B8', { at: [0.42, H - 1.7, 0] }, 10), P.cyl(0.33, 0.33, 0.08, '#8E9292', { at: [0.42, H - 1.25, 0] }, 10))
    const m = new Matrix4().makeRotationY(p.heading).setPosition(p.x, y, p.z)
    poles.push(merge(parts).applyMatrix4(m))
    const ends = ([[-0.85, H - 0.2], [0, H - 0.2], [0.85, H - 0.2], [-0.16, H - 2.32], [0.18, H - 2.46], [0.05, H - 2.75]] as const).map(([x, h]) => new Vector3(x, h, 0.1).applyMatrix4(m))
    if (last) ends.forEach((e, i) => wire(last![i], e, i < 3 ? 0.55 : 0.85 + (i - 3) * 0.2, i < 3 ? 0.035 : 0.06))
    // Down to the houses behind it. (Never over the road: with the iPad upright the camera rides above such a wire, and it
    // would cross right in front of the van.)
    if (n % 2) {
      const to = road.spotAt(s + s0 + 5, -(road.half + 11))
      wire(ends[4], new Vector3(to.x, to.y + 4.4, to.z), 0.3, 0.035)
    }
    last = ends
    n++
  }
  if (poles.length) g.add(solid(merge(poles), bag))
  if (lines.length) {
    const w = solid(merge(lines), bag, false)
    w.children[0].userData.castShadow = false
    g.add(w)
  }
  return g
}
