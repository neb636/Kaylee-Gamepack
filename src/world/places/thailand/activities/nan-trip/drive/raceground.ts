// The end of the road into Nan town: the Nan Mountain Cup's race ground as the village would build it, out of what the
// lane is built of (trip/road/laneHouses.ts), in a dirt yard (lane.ts lays the yard, its plants and the houses beside it).
// A timber gate under a strip of tin with a checkered board across it, the notice board with the three tracks' pictures,
// the three rivals' own karts parked under it, the gold Cup on a crate with a pink cloth, a plank grandstand under a
// rusty roof with paper lanterns, strings of cloth flags on bamboo poles, painted tyres and straw bales.
//
// Built round its middle, facing +z (the road), +x further along the road. Everything that stands is solid;
// `npm run collisions` builds it too.
import { Group, Matrix4, Mesh, MeshToonMaterial, PlaneGeometry, Vector3, type BufferGeometry } from 'three'
import { box } from '../../../../../engine3d/collisions'
import type { Bag } from '../../../../../engine3d/dispose'
import * as plain from '../../../../../engine3d/geo'
import { PAL, toonGradient } from '../../../../../engine3d/toon'
import type { HeightField } from '../../../trip/road/build'
import { board } from '../../../trip/road/lane'
import { FRAME, K, parkedScooter, RAW, roof, THATCH, tin, WALL } from '../../../trip/road/laneHouses'
import type { Road } from '../../../trip/road/road'
import { buildKart } from '../../../trip/vehicles/kart'
import { dressKart } from '../cup/karts'
import { RIVALS, type RivalId } from '../cup/rivals'
import { trackPicture } from '../cup/tilePictures'
import { TRACK_IDS } from '../cup/track'

const { P, merge, solid } = K
const INK = '#3B3638'
const CREAM = '#E4DCCB'
const BAMBOO = '#A07C58'
/** Cloth and paper, a little faded by the sun. */
const CLOTH = ['#D4608F', '#D9A23E', '#5F8F9A', '#E4DCCB', '#7E9E4A', '#9A7FB0']

/** Where its middle stands: meters before the road's end, and left of the road's edge. */
const BACK = 16
const SIDE = 9

export function buildRaceground(road: Road, field: HeightField, bag: Bag): Group {
  const root = new Group()
  const mid = road.spotAt(road.length - BACK, road.half + SIDE)
  const t = road.sampleAt(road.length - BACK)
  const yaw = Math.atan2(-t.lx, -t.lz)
  root.position.set(mid.x, field.at(mid.x, mid.z), mid.z)
  root.rotation.y = yaw
  const base = root.position.y
  const toWorld = new Matrix4().makeRotationY(yaw).setPosition(root.position)
  const parts: BufferGeometry[] = []
  /** How high the yard is at (x, z), against its middle. */
  const ground = (x: number, z: number) => {
    const p = new Vector3(x, 0, z).applyMatrix4(toWorld)
    return field.at(p.x, p.z) - base + 0.1
  }
  const block = (name: string, x: number, z: number, w: number, d: number, h: number, turn = 0) => {
    const p = new Vector3(x, 0, z).applyMatrix4(toWorld)
    const y = base + ground(x, z)
    const shape = box(name, p.x, p.z, w / 2, d / 2, y - 1, y + h, yaw + turn)
    bag.collisions.add(shape)
  }
  /** Stands parts built round their own origin at (x, z). */
  const stand = (list: BufferGeometry[], x: number, z: number, turn = 0) => parts.push(merge(list).applyMatrix4(new Matrix4().makeRotationY(turn).setPosition(x, ground(x, z), z)))
  /** A picture or a painted sign (none without a canvas: the collision checks). */
  const hang = (m: Mesh | null, x: number, y: number, z: number, lean = 0) => {
    if (!m) return
    m.position.set(x, y, z)
    m.rotation.x = lean
    root.add(m)
  }
  /** Little cloth flags along a sagging string from a to b. */
  const flags = (a: [number, number, number], b: [number, number, number], sag: number, n: number, from = 0) => {
    const at = (u: number) => new Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 4 * u * (1 - u) * sag, a[2] + (b[2] - a[2]) * u)
    const turn = -Math.atan2(b[2] - a[2], b[0] - a[0])
    for (let i = 0; i < n; i++) {
      const p = at(i / n)
      const q = at((i + 1) / n)
      const d = q.clone().sub(p)
      const m = p.clone().add(q).multiplyScalar(0.5)
      const rise = Math.asin(d.y / d.length())
      parts.push(P.box(d.length() + 0.02, 0.025, 0.025, FRAME, { at: [m.x, m.y, m.z], rot: [0, turn, rise], order: 'YXZ' }))
      parts.push(P.prism([[-0.19, 0], [0.19, 0], [0, -0.46]], 0.025, CLOTH[(i + from) % CLOTH.length], { at: [m.x, m.y, m.z], rot: [(i % 3) * 0.12 - 0.12, turn, rise], order: 'YXZ' }))
    }
  }

  // ---------------------------------------------------------------- The gate
  const GZ = 4.4
  const GX = 3.7
  const gy = ground(0, GZ)
  for (const s of [-1, 1]) {
    stand([
      P.box(0.36, 5.9, 0.36, FRAME, { at: [0, 2.15, 0] }),
      P.box(0.62, 0.9, 0.62, WALL, { at: [0, 0, 0] }),
      P.box(0.14, 1.5, 0.14, RAW, { at: [-s * 0.5, 3.35, 0], rot: [0, 0, -s * 0.8] }),
      // A band of red and white round each post.
      ...[0.8, 1.1, 1.4].map((y, i) => P.box(0.4, 0.3, 0.4, i % 2 ? CREAM : '#A83A36', { at: [0, y, 0] })),
    ], s * GX, GZ)
    block('race gate', s * GX, GZ, 0.62, 0.62, 5)
  }
  parts.push(P.box(GX * 2 + 1.2, 0.26, 0.3, FRAME, { at: [0, gy + 3.75, GZ] }), P.box(GX * 2 + 0.9, 0.2, 0.26, FRAME, { at: [0, gy + 4.85, GZ] }))
  // The checkered board: three rows of squares painted on planks.
  const COLS = 20
  const W = GX * 2 - 0.36
  for (let c = 0; c < COLS; c++) for (let r = 0; r < 3; r++) parts.push(P.box(W / COLS, 0.3, 0.12, (c + r) % 2 ? CREAM : INK, { at: [-W / 2 + ((c + 0.5) * W) / COLS, gy + 4.02 + r * 0.3, GZ] }))
  for (const s of [-1, 1]) parts.push(tin(GX * 2 + 1.7, 0.85, ['#8E4640'], { at: [0, gy + 5.12, GZ + s * 0.36], rot: [0.42, s > 0 ? 0 : Math.PI, 0], order: 'YXZ', rust: 0.18 }))
  // "Race ground", on a board hung in the middle of it.
  parts.push(P.box(3.3, 1.02, 0.1, FRAME, { at: [0, gy + 4.32, GZ + 0.14] }))
  hang(board('สนามแข่ง', 3.1, 0.86, '#C2507F', '#A53F6C', bag), 0, gy + 4.32, GZ + 0.2)

  // ---------------------------------------------------------------- The notice board, and the karts parked in front of it
  const BX = -4.4
  const BZ = -3.9
  const by = ground(BX, BZ)
  stand([
    ...[-2.9, 2.9].map((x) => P.box(0.24, 4.4, 0.24, FRAME, { at: [x, 1.5, 0] })),
    P.box(5.6, 2.1, 0.14, RAW, { at: [0, 2.25, 0] }),
    ...[1.2, 3.3].map((y) => P.box(6, 0.14, 0.22, FRAME, { at: [0, y, 0.02] })),
    ...roof(5.8, 0.7, 3.5, 0.5, '#5F7F86', RAW, { over: 0.45, rust: 0.18 }),
  ], BX, BZ)
  block('race board', BX, BZ, 6.2, 0.5, 4.2)
  if (typeof document !== 'undefined')
    TRACK_IDS.forEach((id, i) => {
      const m = bag.add(new MeshToonMaterial({ map: bag.add(trackPicture(id)), gradientMap: toonGradient(), color: '#E9E2D6', transparent: true }))
      hang(new Mesh(bag.add(new PlaneGeometry(1.62, 1.62)), m), BX - 1.82 + i * 1.82, by + 2.25, BZ + 0.1)
    })
  const karts: BufferGeometry[] = []
  ;(['moon', 'taeng', 'pao'] as RivalId[]).forEach((id, i) => {
    const kart = buildKart(bag, RIVALS[id].kart, { horn: false })
    const x = -6.6 + i * 2.2
    const z = -1.1 + (i % 2) * 0.3
    const turn = 0.28 - i * 0.1
    dressKart(kart, id, bag)
    kart.root.position.set(x, ground(x, z), z)
    kart.root.rotation.y = turn
    // (Parked for good: all three are drawn as one.)
    kart.root.updateMatrixWorld(true)
    kart.root.traverse((o) => {
      if (o instanceof Mesh) karts.push((o.geometry as BufferGeometry).clone().applyMatrix4(o.matrixWorld))
    })
    block('parked kart', x, z, 1.8, 2.5, 1.1, turn)
  })
  root.add(plain.solid(plain.merge(karts), bag))

  // ---------------------------------------------------------------- The grandstand
  const SX = 5.4
  const SZ = -2.9
  const bench: BufferGeometry[] = []
  for (let r = 0; r < 3; r++) {
    const y = 0.5 + r * 0.5
    const z = 1.1 - r * 0.95
    bench.push(P.box(6, 0.1, 0.5, RAW, { at: [0, y, z] }), P.box(6, 0.09, 0.42, BAMBOO, { at: [0, y - 0.32, z + 0.46] }))
    for (const x of [-2.8, 0, 2.8]) bench.push(P.box(0.14, y + 0.6, 0.4, FRAME, { at: [x, (y - 0.6) / 2, z] }))
  }
  bench.push(P.box(6.2, 0.9, 0.08, '#4F7C8C', { at: [0, 2.05, -1.55] }))
  for (const x of [-3.2, 3.2]) for (const z of [-1.6, 1.75]) bench.push(P.box(0.18, 4.3, 0.18, FRAME, { at: [x, 1.3, z] }))
  bench.push(...roof(6.4, 3.4, 3.4, 0.32, '#A06A58', '#8A6248', { over: 0.6, rust: 0.28 }))
  // Paper lanterns under the eave.
  for (let i = 0; i < 6; i++) bench.push(P.cyl(0.012, 0.012, 0.3, FRAME, { at: [-2.5 + i, 3.16, 1.85] }, 4), P.sphere(0.23, CLOTH[(i * 2 + (i > 2 ? 1 : 0)) % CLOTH.length], { at: [-2.5 + i, 2.82, 1.85], scale: [1, 1.12, 1] }, 10), P.cyl(0.09, 0.09, 0.06, FRAME, { at: [-2.5 + i, 3.07, 1.85] }, 8))
  stand(bench, SX, SZ, -0.12)
  block('grandstand', SX, SZ, 7, 4, 4.6, -0.12)

  // ---------------------------------------------------------------- The Cup on its crate
  stand([
    P.box(1.25, 0.95, 1.25, RAW, { at: [0, 0.4, 0] }),
    ...[-1, 1].flatMap((s) => [P.box(0.12, 0.95, 1.3, FRAME, { at: [s * 0.58, 0.4, 0] }), P.box(1.3, 0.1, 0.06, FRAME, { at: [0, 0.4 + s * 0.35, 0.63] })]),
    P.box(1.34, 0.06, 1.34, '#D4608F', { at: [0, 0.9, 0] }),
    P.prism([[-0.67, 0], [0.67, 0], [0, -0.62]], 0.04, '#D4608F', { at: [0, 0.92, 0.69] }),
    P.cyl(0.34, 0.4, 0.2, FRAME, { at: [0, 1.03, 0] }, 14),
    P.cyl(0.09, 0.24, 0.36, PAL.gold, { at: [0, 1.3, 0] }, 12),
    P.sphere(0.13, PAL.gold, { at: [0, 1.5, 0] }, 12),
    P.cyl(0.52, 0.2, 0.7, PAL.gold, { at: [0, 1.92, 0] }, 18),
    P.torus(0.52, 0.05, PAL.gold, { at: [0, 2.27, 0], rot: [Math.PI / 2, 0, 0] }),
    ...[-1, 1].map((s) => P.torus(0.23, 0.05, PAL.gold, { at: [s * 0.52, 1.98, 0] })),
  ], 3, 1.2)
  block('cup stand', 3, 1.2, 1.35, 1.35, 2.3)

  // ---------------------------------------------------------------- Bamboo poles and their flags, tyres, straw bales, scooters
  const POLES: [number, number][] = [[-8.6, 3.6], [8.9, 3.6]]
  POLES.forEach(([x, z], i) => {
    stand([P.cyl(0.055, 0.085, 6.4, BAMBOO, { at: [0, 2.7, 0] }, 7), P.prism([[0, 0.42], [0, -0.42], [1.35, -0.05]], 0.03, CLOTH[i], { at: [0.05, 5.4, 0], rot: [0, 0.25, 0] })], x, z)
    block('flag pole', x, z, 0.2, 0.2, 5.9)
  })
  const top = (x: number, z: number, h: number): [number, number, number] => [x, ground(x, z) + h, z]
  flags(top(-8.6, 3.6, 4.9), [-GX, gy + 4.9, GZ], 0.5, 9)
  flags([GX, gy + 4.9, GZ], top(8.9, 3.6, 4.9), 0.5, 9, 3)
  flags([-GX, gy + 4.7, GZ - 0.2], [BX - 2.9, by + 3.6, BZ + 0.3], 0.7, 13, 1)
  flags([GX, gy + 4.7, GZ - 0.2], [SX + 3.2, ground(SX, SZ) + 3.3, SZ + 1.4], 0.7, 11, 4)

  const tyres = (x: number, z: number, n: number, i: number) => {
    stand(Array.from({ length: n }, (_, k) => P.torus(0.3, 0.145, (k + i) % 2 ? CREAM : ['#A83A36', '#C2507F'][i % 2], { at: [k % 2 ? 0.03 : -0.02, 0.13 + k * 0.27, 0], rot: [Math.PI / 2, 0, 0] })), x, z)
    block('tyres', x, z, 0.85, 0.85, n * 0.27)
  }
  ;[[-7.6, 3], [-6.6, 4], [-5.6, 2], [5.4, 3], [6.4, 4], [7.5, 2]].forEach(([x, n], i) => tyres(x, 3.9 + (i % 2) * 0.12, n, i))
  const bale = (y: number, x = 0, turn = 0) => [
    P.box(1.25, 0.55, 0.65, THATCH, { at: [x, y, 0], rot: [0, turn, 0] }),
    ...[-0.32, 0.32].map((k) => P.box(0.05, 0.57, 0.67, FRAME, { at: [x + k * Math.cos(turn), y, -k * Math.sin(turn)], rot: [0, turn, 0] })),
  ]
  stand([...bale(0.26, -0.68), ...bale(0.26, 0.68), ...bale(0.8, 0.05, 0.12)], 5.9, 0.8, -0.15)
  block('straw bales', 5.9, 0.8, 2.7, 0.75, 1.1, -0.15)
  ;[-9.6, -8.5].forEach((x, i) => {
    const b = parkedScooter(i)
    stand(b.parts, x, 1 - i * 0.2, 0.5)
    block('scooter', x, 1 - i * 0.2, b.solid.w, b.solid.d, b.solid.h, 0.5)
  })

  root.add(solid(merge(parts), bag))
  return root
}
