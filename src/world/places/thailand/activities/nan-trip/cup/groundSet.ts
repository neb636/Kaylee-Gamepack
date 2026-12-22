// The race ground's set (ground3d.ts plays in it): the same village yard the drive into Nan town ends in
// (drive/raceground.ts), built bigger, out of what the lane is built of (trip/road/laneHouses.ts, garden.ts, greens.ts,
// land.ts, far.ts). Red earth with grass creeping in, a plank notice board under a strip of tin, a grandstand of benches
// under a rusty roof, market tables under tin awnings, bamboo poles with cloth flags, village houses behind, then the
// forest, and dark hills in their cloud under a heavy sky.
//
// The camera looks toward -z. Flat where anyone stands; the land rises behind. Everything that stands is solid, and the
// strip where the karts are parked and everyone hops about is kept clear of it (`npm run collisions` builds this too).
import { BufferGeometry, Color, Group, Matrix4, Mesh, Quaternion, Vector3 } from 'three'
import { box, disc } from '../../../../../engine3d/collisions'
import type { Bag } from '../../../../../engine3d/dispose'
import { instancePlants, type Placed } from '../../../../../engine3d/forest'
import { fbm, rng } from '../../../../../engine3d/noise'
import { buildRidges, buildSky, buildWisps, LANE_AIR, MIST_ON_RANGES } from '../../../trip/road/far'
import type { Clear } from '../../../trip/road/forest'
import { Garden } from '../../../trip/road/garden'
import { nanKinds, type NanKinds } from '../../../trip/road/greens'
import { LAND, LAND_HAZE, LandSheet, landToon } from '../../../trip/road/land'
import { barn, FRAME, K, plankHouse, RAW, roof, tin, twoTone, WALL, type Built } from '../../../trip/road/laneHouses'
import { TRACK_IDS, type TrackId } from './track'
import { BAMBOO, CLOTH, CREAM, flagString, INK, strawBales, tyreStack } from './yard'

const { P, merge, solid } = K

// ---------------------------------------------------------------- where everything is (meters; the board on the left,
// the podium and the grandstand on the right)

export const BOARD = { x: -4, z: -5.6, y0: 1.3, y1: 5.5, w: 8.6 }
export const TILE = { y: 3.25, size: 2.2, gap: 2.55 }
export const tileX = (t: TrackId) => BOARD.x + (TRACK_IDS.indexOf(t) - 1) * TILE.gap
export const MEDAL_Y = 1.72
export const POD = { z: -5.2, d: 1.4, w: 1.5 }
/** The podium's steps, in worn paint: gold, silver, copper. */
export const STEP: Record<1 | 2 | 3, { x: number; h: number; c: string }> = {
  1: { x: 7, h: 1.1, c: '#D9A23E' },
  2: { x: 5.45, h: 0.75, c: '#B4B8B8' },
  3: { x: 8.55, h: 0.45, c: '#B5703F' },
}
export const STAND = { x: 7, z: -9.2, w: 9, tier: 0.55, deep: 1.05 }
export const SCORE = { x: 7, y: 4.4, z: -10.6 }
/** The Cup's stand beside the board. */
export const CUP_STAND = { x: 0.9, z: -5.3, h: 1.6 }
export const STALL = { x: -9.7, z: -3.6 }
const FRUIT = { x: -12.8, z: -4.6 }
const DRINKS = { x: 13.4, z: -3.4 }
const FLAGS = [{ x: -12.4, z: -7 }, { x: 2.3, z: -8.8 }, { x: 13, z: -7 }, { x: -6.8, z: -9.6 }]
/** The trodden yard: bare earth inside, grass past its edge. */
const YARD = { x0: -14.5, x1: 15.5, z0: -11.8, z1: 2.6 }

/** How far outside the yard (x, z) is (m; negative inside). */
function outside(x: number, z: number) {
  const dx = Math.max(YARD.x0 - x, x - YARD.x1)
  const dz = Math.max(YARD.z0 - z, z - YARD.z1)
  return Math.min(Math.max(dx, dz), 0) + Math.hypot(Math.max(dx, 0), Math.max(dz, 0))
}
const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
/** How high the land is: flat round the yard, rising into the hills. */
const landY = (x: number, z: number) => {
  const d = outside(x, z)
  return smooth(20, 190, d) * (5 + 6 * fbm(x / 60, z / 60, 7))
}

export interface GroundSet {
  root: Group
  /** Flags on their poles and lanterns under the eave, for the world to swing. */
  flags: Group[]
  lanterns: Group[]
  sky: ReturnType<typeof buildSky>['mesh']
}

export function buildGroundSet(bag: Bag): GroundSet {
  const root = new Group()
  const flags: Group[] = []
  const lanterns: Group[] = []
  const parts: BufferGeometry[] = []
  const clears: Clear[] = []
  const m = new Matrix4()
  bag.collisions.corridor('where everyone hops about', { x: -7.3, y: 0, z: -2.95 }, { x: 11, y: 0, z: -2.95 }, 1.2, 2.2)

  const block = (name: string, x: number, z: number, w: number, d: number, h: number, turn = 0, y = 0) => {
    const shape = box(name, x, z, w / 2, d / 2, y - 0.5, y + h, turn)
    bag.collisions.add(shape)
  }
  /** Stands parts built round their own origin at (x, z). */
  const stand = (list: BufferGeometry[], x: number, z: number, turn = 0, y = 0) => parts.push(merge(list).applyMatrix4(m.makeRotationY(turn).setPosition(x, y, z)))

  // ---------------------------------------------------------------- The notice board: planks between two posts, a
  // checkered band, Grandma Taeng's three cups on its top beam and a strip of tin to keep the rain off them
  {
    const { x, z, y0, y1, w } = BOARD
    const list: BufferGeometry[] = []
    for (const s of [-1, 1]) {
      list.push(P.box(0.3, y1 + 1.4, 0.3, FRAME, { at: [s * (w / 2 - 0.05), (y1 + 1.4) / 2 - 0.3, -0.12] }), P.box(0.6, 0.5, 0.6, WALL, { at: [s * (w / 2 - 0.05), 0.12, -0.12] }))
      list.push(P.box(0.13, 1.3, 0.13, RAW, { at: [s * (w / 2 - 0.5), y0 - 0.28, -0.12], rot: [0, 0, s * 0.8] }))
    }
    const rows = 8
    const h = (y1 - y0) / rows
    for (let k = 0; k < rows; k++) list.push(P.box(w - 0.3, h - 0.025, 0.12, ['#A07C58', '#93705A', '#8A6248'][(k * 2) % 3], { at: [0, y0 + (k + 0.5) * h, 0.02 + (k % 2) * 0.015] }))
    list.push(P.box(w - 0.4, y1 - y0, 0.06, FRAME, { at: [0, (y0 + y1) / 2, -0.06] }))
    for (const y of [y0, y1 - 0.08]) list.push(P.box(w + 0.35, 0.17, 0.34, FRAME, { at: [0, y, 0] }))
    for (let c = 0; c < 20; c++) for (let r = 0; r < 2; r++) list.push(P.box((w - 0.36) / 20, 0.27, 0.05, (c + r) % 2 ? CREAM : INK, { at: [-(w - 0.36) / 2 + ((c + 0.5) * (w - 0.36)) / 20, y1 - 0.32 - r * 0.27, 0.12] }))
    list.push(...roof(w + 0.1, 0.8, y1 + 0.85, 0.42, '#5F7F86', RAW, { over: 0.4, rust: 0.2 }))
    // A peg under each track for its medal.
    for (const t of TRACK_IDS) list.push(P.cyl(0.05, 0.05, 0.2, FRAME, { at: [tileX(t) - x, MEDAL_Y + 0.42, 0.2], rot: [Math.PI / 2, 0, 0] }, 6))
    stand(list, x, z)
    block('race board', x, z, w + 0.5, 0.6, y1 + 1.6)
  }

  // ---------------------------------------------------------------- The Cup's stand: two crates and a pink cloth
  {
    const { x, z, h } = CUP_STAND
    const crate = (y: number, k: number, turn: number) => [
      P.box(k, 0.74, k, RAW, { at: [0, y, 0], rot: [0, turn, 0] }),
      ...[-0.36, 0, 0.36].map((a) => P.box(k + 0.05, 0.05, k + 0.05, FRAME, { at: [0, y + a, 0], rot: [0, turn, 0] })),
    ]
    stand([
      ...crate(0.38, 1.25, 0.12),
      ...crate(1.14, 1.05, -0.05),
      P.box(1.16, 0.06, 1.16, CLOTH[0], { at: [0, h - 0.04, 0] }),
      P.prism([[-0.58, 0], [0.58, 0], [0, -0.6]], 0.04, CLOTH[0], { at: [0, h - 0.03, 0.59] }),
      ...[-1, 1].map((s) => P.prism([[-0.58, 0], [0.58, 0], [0, -0.6]], 0.04, CLOTH[0], { at: [s * 0.59, h - 0.03, 0], rot: [0, Math.PI / 2, 0] })),
    ], x, z)
    block('cup stand', x, z, 1.3, 1.3, h)
  }

  // ---------------------------------------------------------------- The podium: painted crates with plank tops, dots
  // for which is which, on a woven mat
  {
    const x0 = STEP[1].x
    const list: BufferGeometry[] = [P.box(5.4, 0.05, 2.3, '#A85B6E', { at: [0, 0.03, 0.2] })]
    for (const k of [-1, 1]) list.push(P.box(5.42, 0.055, 0.14, CREAM, { at: [0, 0.03, 0.2 + k * 0.95] }))
    for (const n of [1, 2, 3] as const) {
      const s = STEP[n]
      const x = s.x - x0
      const rows = Math.max(1, Math.round((s.h - 0.08) / 0.34))
      const h = (s.h - 0.08) / rows
      // (Painted boards, a dark gap between.)
      list.push(P.box(POD.w - 0.08, s.h - 0.08, POD.d - 0.08, FRAME, { at: [x, (s.h - 0.08) / 2, 0] }))
      for (let k = 0; k < rows; k++) list.push(P.box(POD.w, h - 0.03, POD.d, s.c, { at: [x, (k + 0.5) * h, 0] }))
      for (let k = 0; k < 4; k++) list.push(P.box(POD.w + 0.08, 0.08, (POD.d + 0.08) / 4 - 0.02, '#A07C58', { at: [x, s.h - 0.04, -POD.d / 2 - 0.04 + ((k + 0.5) * (POD.d + 0.08)) / 4] }))
      for (let i = 0; i < n; i++) list.push(P.sphere(0.1, CREAM, { at: [x + (i - (n - 1) / 2) * 0.28, (s.h - 0.08) / 2, POD.d / 2 + 0.01], scale: [1, 1, 0.3] }, 10))
      block('podium', s.x, POD.z, POD.w, POD.d, s.h)
    }
    stand(list, x0, POD.z)
  }

  // ---------------------------------------------------------------- The grandstand: three rows of benches under a rusty
  // roof, the scoreboard over it
  {
    const { x, z, w, tier, deep } = STAND
    const list: BufferGeometry[] = []
    for (let i = 0; i < 3; i++) {
      const top = tier * (i + 1)
      const mid = deep - i * deep
      // (Slats up each row's front, dark behind them.)
      list.push(P.box(w - 0.1, top - 0.08, deep - 0.1, '#5A4034', { at: [0, (top - 0.08) / 2, mid - 0.04] }))
      for (let k = 0; k < 2; k++) list.push(P.box(w, 0.2, 0.06, ['#93705A', '#8A6248', RAW][(i + k) % 3], { at: [0, top - 0.2 - k * 0.25, mid + deep / 2 - 0.05] }))
      for (let k = 0; k < 3; k++) list.push(P.box(w + 0.1, 0.07, deep / 3 - 0.03, (i + k) % 2 ? BAMBOO : RAW, { at: [0, top - 0.02, mid + ((k - 1) * deep) / 3] }))
    }
    const back = -deep - 0.75
    const front = deep + 0.6
    for (const s of [-1, 1]) for (const [d, h] of [[front, 3.5], [back, 3.9]]) list.push(P.box(0.18, h + 0.4, 0.18, FRAME, { at: [s * (w / 2 + 0.08), h / 2 - 0.2, d] }))
    list.push(P.box(w + 0.2, 1.1, 0.08, '#4F7C8C', { at: [0, 2.35, back] }), P.box(w + 0.3, 0.14, 0.16, FRAME, { at: [0, 3.36, front] }), P.box(w + 0.3, 0.14, 0.16, FRAME, { at: [0, 3.76, back] }))
    const len = front - back + 0.9
    const pitch = Math.atan2(0.4, front - back)
    list.push(tin(w + 1, len, ['#A06A58', '#8E5646', '#A08478'], { at: [0, 3.68, (front + back) / 2], rot: [pitch, 0, 0], rust: 0.26 }), P.box(w + 0.9, 0.05, len - 0.08, FRAME, { at: [0, 3.6, (front + back) / 2], rot: [pitch, 0, 0] }))
    stand(list, x, z)
    block('grandstand', x, z, w + 0.4, deep * 3 + 0.8, 4)

    const S: BufferGeometry[] = [P.box(4.5, 1.35, 0.14, '#3A3230', { at: [0, 0, 0] })]
    for (const s of [-1, 1]) S.push(P.box(0.18, 5.2, 0.18, FRAME, { at: [s * 2.25, -1.85, -0.04] }), P.box(4.8, 0.16, 0.26, RAW, { at: [0, s * 0.68, 0.02] }))
    S.push(tin(5.2, 0.8, ['#8E4640'], { at: [0, 0.98, 0.14], rot: [0.3, 0, 0], rust: 0.2 }))
    for (let i = 0; i < 3; i++) S.push(P.torus(0.41, 0.05, BAMBOO, { at: [(i - 1) * 1.25, 0, 0.09] }), P.cyl(0.4, 0.4, 0.05, '#5E544F', { at: [(i - 1) * 1.25, 0, 0.07], rot: [Math.PI / 2, 0, 0] }, 18))
    stand(S, SCORE.x, SCORE.z, 0, SCORE.y)

    // Paper lanterns along the front of the roof, each its own (they swing).
    for (let i = 0; i < 7; i++) {
      const l = new Group()
      l.position.set(x - w / 2 + 0.75 + i * ((w - 1.5) / 6), 3.32, z + front + 0.12)
      l.add(solid(merge([P.cyl(0.012, 0.012, 0.32, FRAME, { at: [0, -0.16, 0] }, 4), P.sphere(0.25, CLOTH[(i * 5) % CLOTH.length], { at: [0, -0.56, 0], scale: [1, 1.12, 1] }, 12), P.cyl(0.1, 0.12, 0.06, FRAME, { at: [0, -0.3, 0] }, 8), P.cyl(0.12, 0.1, 0.06, FRAME, { at: [0, -0.83, 0] }, 8)]), bag))
      root.add(l)
      lanterns.push(l)
    }
  }

  // ---------------------------------------------------------------- Three market tables under tin: Moon's honey, fruit, drinks
  const stall = (at: { x: number; z: number }, awning: string[], goods: BufferGeometry[], cloth: string) => {
    const list: BufferGeometry[] = [P.box(2.5, 0.08, 1.15, RAW, { at: [0, 0.88, 0] }), P.box(2.4, 0.66, 0.05, cloth, { at: [0, 0.54, 0.54] }), P.box(2.3, 0.08, 0.95, FRAME, { at: [0, 0.3, 0] })]
    for (const s of [-1, 1]) {
      list.push(P.box(0.1, 0.88, 1, FRAME, { at: [s * 1.12, 0.44, 0] }))
      list.push(P.cyl(0.05, 0.06, 2.4, BAMBOO, { at: [s * 1.18, 1.2, 0.52] }, 7), P.cyl(0.05, 0.06, 2.7, BAMBOO, { at: [s * 1.18, 1.35, -0.52] }, 7))
    }
    list.push(tin(2.9, 1.8, awning, { at: [0, 2.58, 0.05], rot: [0.26, 0, 0], rust: 0.14 }), P.box(2.8, 0.04, 1.72, FRAME, { at: [0, 2.51, 0.05], rot: [0.26, 0, 0] }))
    stand([...list, ...goods], at.x, at.z)
    block('stall', at.x, at.z, 2.9, 1.5, 2.8)
  }
  const crateOf = (x: number) => P.box(0.72, 0.16, 0.8, '#A07C58', { at: [x, 1, 0.05] })
  stall(STALL, ['#B98A3E', CREAM], [
    ...[-0.8, -0.27, 0.27, 0.8].flatMap((x, i) => [P.cyl(0.17, 0.16, 0.34, ['#D08A2C', '#B8691F'][i % 2], { at: [x, 1.09, 0.2] }, 12), P.cyl(0.15, 0.15, 0.07, CREAM, { at: [x, 1.29, 0.2] }, 12)]),
    ...[-0.5, 0, 0.5].flatMap((x) => [P.cyl(0.13, 0.12, 0.26, '#C77B26', { at: [x, 1.05, -0.2] }, 10), P.cyl(0.115, 0.115, 0.06, CLOTH[0], { at: [x, 1.2, -0.2] }, 10)]),
  ], '#B09A62')
  const heap = (x: number, c: string, r: number, squash = 1) => [[-0.2, 0, -0.18], [0.2, 0, -0.18], [-0.2, 0, 0.2], [0.2, 0, 0.2], [0, 0.2, 0]].map(([a, y, b]) => P.sphere(r, c, { at: [x + a, 1.16 + y, 0.05 + b], scale: [1, squash, 1] }, 9))
  stall(FRUIT, ['#8E3B3E', '#5C7A78'], [
    ...[-0.8, 0, 0.8].map(crateOf),
    ...heap(-0.8, '#D9822E', 0.17),
    ...heap(0, '#C2467A', 0.17, 1.15),
    ...[0, 1, 2, 3].map((i) => P.capsule(0.055, 0.32, '#D9B53E', { at: [0.8, 1.14, -0.15 + i * 0.13], rot: [0, 0, 1.45] })),
  ], '#A8685C')
  stall(DRINKS, ['#5C7A66', '#A8A69C'], [
    ...[-0.95, -0.68, -0.41, -0.14].flatMap((x) => [P.cyl(0.1, 0.08, 0.28, '#D9782E', { at: [x, 1.06, 0.2] }, 9), P.cyl(0.105, 0.105, 0.04, CREAM, { at: [x, 1.21, 0.2] }, 9)]),
    ...[0.25, 0.6, 0.95].flatMap((x) => [P.sphere(0.2, '#7E9E4A', { at: [x, 1.1, 0.1] }, 10), P.cyl(0.015, 0.015, 0.3, CLOTH[0], { at: [x + 0.05, 1.36, 0.1], rot: [0, 0, -0.3] }, 5)]),
  ], '#6F8F72')

  // ---------------------------------------------------------------- Bamboo poles: flags that fly, strings of little ones
  const pole = (x: number, z: number, h: number) => {
    parts.push(P.cyl(0.055, 0.09, h + 0.3, BAMBOO, { at: [x, h / 2 - 0.15, z] }, 7))
    for (let y = 0.8; y < h; y += 0.85) parts.push(P.cyl(0.085, 0.085, 0.035, RAW, { at: [x, y, z] }, 7))
    const shape = disc('flag pole', x, z, 0.12, -0.3, h)
    bag.collisions.add(shape)
  }
  FLAGS.forEach(({ x, z }, i) => {
    pole(x, z, 6.4)
    const flag = new Group()
    flag.position.set(x, 5.85, z)
    flag.add(solid(P.prism([[0.05, 0.44], [0.05, -0.44], [1.55, -0.05]], 0.03, CLOTH[[0, 2, 1, 4][i]]), bag))
    root.add(flag)
    flags.push(flag)
  })
  const LINE = [-10.5, 1.5, 13.5]
  for (const x of LINE) pole(x, -8, 6.6)
  parts.push(...flagString([LINE[0], 6.45, -8], [LINE[1], 6.45, -8], 0.75, 17), ...flagString([LINE[1], 6.45, -8], [LINE[2], 6.45, -8], 0.75, 17, 3))

  // ---------------------------------------------------------------- Round the edge: straw bales, painted tyres, a bamboo rail
  // along the front (seen with the iPad upright), the start line painted on an old slab
  for (const [x, z, turn] of [[-11.6, -0.4, 0.12], [13, -0.5, -0.15], [-8, 4.9, 0.06]]) {
    stand(strawBales(), x, z, turn)
    block('straw bales', x, z, 2.7, 0.75, 1.1, turn)
  }
  ;[[-9.2, 1.7, 2], [-8.2, 1.9, 3], [3.7, 1.7, 3], [4.7, 1.5, 2], [8.8, 0.8, 3], [2.9, 4.8, 2]].forEach(([x, z, n], i) => {
    stand(tyreStack(n, i), x, z)
    block('tyres', x, z, 0.85, 0.85, n * 0.27)
  })
  for (let x = -12.6; x < 6; x += 2.1) {
    parts.push(P.cyl(0.06, 0.07, 1.1, BAMBOO, { at: [x, 0.4, 3.6] }, 7))
    if (x < 3.5) for (const y of [0.45, 0.8]) parts.push(P.cyl(0.04, 0.045, 2.2, BAMBOO, { at: [x + 1.05, y, 3.6 + (y > 0.6 ? 0.05 : -0.05)], rot: [0, 0, Math.PI / 2] }, 6))
  }
  block('bamboo rail', -4.2, 3.6, 17, 0.2, 1)
  for (let i = 0; i < 20; i++) parts.push(P.box(0.6, 0.02, 0.6, (i + Math.floor(i / 10)) % 2 ? '#4A4544' : '#C9C3B6', { at: [-7.3 + (i % 10) * 0.6, 0.085, 0.7 + Math.floor(i / 10) * 0.6] }))

  root.add(solid(merge(parts), bag))

  // ---------------------------------------------------------------- The village behind
  const homes: BufferGeometry[] = []
  const home = (b: Built, x: number, z: number, turn: number) => {
    m.makeRotationY(turn).setPosition(x, landY(x, z), z)
    const at = new Vector3(b.solid.x, 0, b.solid.z).applyMatrix4(m)
    const shape = box('village house', at.x, at.z, b.solid.w / 2, b.solid.d / 2, -1, b.solid.h + 1, turn)
    bag.collisions.add(shape)
    homes.push(merge(b.parts).applyMatrix4(m))
    clears.push({ x: at.x, z: at.z, r: Math.hypot(b.solid.w, b.solid.d) / 2 + 1.5 })
  }
  home(plankHouse('#8A6248', '#5F8FB8', 1.6), -19.2, -14.5, 0.35)
  home(twoTone('#D8C9A0', '#7A3A30', '#94463C'), 20.5, -14.5, -0.35)
  home(barn(), 2.4, -20, 0.1)
  root.add(solid(merge(homes), bag))

  // ---------------------------------------------------------------- The ground: bare red earth, grass creeping in over its rim
  const sheet = new LandSheet()
  const grass = new Color('#5F8B4B')
  const floor = new Color('#46693D')
  const c = new Color()
  // (Close together round the yard's rim, wide apart out in the hills.)
  const line = (from: number, to: number, a: number, b: number) => {
    const out: number[] = []
    for (let v = from; v < to; v += v < a ? Math.min(24, Math.max(1.2, (a - v) * 0.3)) : v < b ? 1.2 : Math.min(24, 1.2 + (v - b) * 0.3)) out.push(v)
    return [...out, to]
  }
  const xs = line(-440, 440, YARD.x0 - 5, YARD.x1 + 5)
  const zs = line(-40, 440, -YARD.z1 - 5, -YARD.z0 + 5).map((v) => -v)
  let last: number[] = []
  for (const x of xs) {
    const row = zs.map((z) => {
      const d = outside(x, z)
      c.copy(grass).lerp(floor, smooth(3, 14, d))
      const rim = d + 1.6 * fbm(x / 3.2, z / 3.2, 5)
      return sheet.corner(x, landY(x, z), z, c, LAND.dirt, Math.min(3, Math.max(0, 0.55 + rim * 0.5)), 0)
    })
    if (last.length) for (let j = 0; j < zs.length - 1; j++) sheet.quad(last[j], row[j], last[j + 1], row[j + 1])
    last = row
  }
  // The old slab the start line is painted on.
  const slab = new Color('#B3ADA3')
  const corner = (x: number, z: number) => sheet.corner(x, 0.07, z, slab, LAND.apron, 1.6, 0)
  sheet.quad(corner(-8.3, 2.1), corner(-0.9, 2.1), corner(-8.3, 0.1), corner(-0.9, 0.1))
  root.add(new Mesh(bag.add(sheet.into(new BufferGeometry())), landToon()))

  // ---------------------------------------------------------------- Plants: gardens by hand, then the forest
  const rand = rng(41)
  // (`s` runs along x, `lat` away from the camera.)
  const garden = new Garden((s, lat) => ({ x: s, z: -lat, y: landY(s, -lat), heading: Math.PI / 2 }), rand, clears, bag)
  garden.hedgeRow(-9.5, 0.5, 13.2, 1.15, 0.5)
  garden.hedgeRow(-21, -16.5, 6.5, 1.1, 0.5)
  garden.hedgeRow(18.5, 23, 7, 1.15, 0.5)
  garden.hedgeRow(-15.5, -11.5, -5.2, 0.8, 0.6)
  garden.bananaClump(-10.8, 13.6)
  garden.bananaClump(13.6, 13)
  garden.palm(-10.6, 18.5, 1.15, '#5C9248')
  garden.palm(12.8, 18, 1.2, '#4F8644')
  garden.spiky(-16.6, 5, 1.1, '#5F8E4C')
  garden.spiky(17.6, 6, 1.1, '#5F8E4C')
  for (const [x, lat] of [[-5.5, -5.4], [-2.2, -5.2], [0.4, -5.5], [5.4, -5.1]]) garden.shrub(x, lat, 0.62, 0.8)
  garden.plant(root)

  const kinds = nanKinds()
  const placed = new Map<keyof NanKinds, Placed[]>()
  const up = new Vector3(0, 1, 0)
  const wet = new Color('#24482F')
  const plant = (id: keyof NanKinds, x: number, z: number, k: number, sink = 0.15) => {
    if (clears.some((o) => Math.hypot(x - o.x, z - o.z) < o.r + (id === 'fern' || id === 'tuft' ? 0.3 : 2))) return
    const tint = kinds[id].colors
    const color = new Color(tint[Math.floor(rand() * tint.length)]).offsetHSL((rand() - 0.5) * 0.03, 0, (rand() - 0.5) * 0.07).lerp(wet, 0.38)
    const list = placed.get(id) ?? []
    list.push({ m: new Matrix4().compose(new Vector3(x, landY(x, z) - sink * k, z), new Quaternion().setFromAxisAngle(up, rand() * 6.3), new Vector3(k, k * (0.9 + rand() * 0.2), k)), c: id === 'tuft' ? grass.clone().offsetHSL(0, 0.02, (rand() - 0.4) * 0.06) : color })
    placed.set(id, list)
  }
  // Grass and ferns over the yard's rim, and a few tufts in the earth.
  for (let i = 0; i < 1500; i++) {
    const x = -24 + rand() * 49
    const z = -19 + rand() * 27
    const d = outside(x, z)
    if (d < (rand() < 0.04 ? -3 : 0.3) || fbm(x / 4, z / 4, 9) < -0.15) continue
    const k = 0.24 + rand() * 0.24
    plant('tuft', x, z, k, 0.1)
  }
  for (let i = 0; i < 90; i++) {
    const x = -26 + rand() * 53
    const z = -20 + rand() * 20
    if (outside(x, z) > 2) plant('fern', x, z, 0.6 + rand() * 0.6)
  }
  // The first rows (every 5 m), then the big trees behind, then the simple canopy up the hills.
  for (let gx = -75; gx < 80; gx += 5)
    for (let gz = -62; gz < 0; gz += 5) {
      const x = gx + rand() * 5
      const z = gz + rand() * 5
      const d = outside(x, z)
      if (d < 7 || d > 48) continue
      const r = rand()
      // (Low in the middle, where the hills show over it; big trees frame it on both sides.)
      const open = Math.abs(x - 1) < 14 + -z * 0.42
      if (open && z < 0) {
        if (d < 16) plant(r < 0.3 ? 'banana' : r < 0.62 ? 'shrub' : r < 0.74 ? 'bamboo' : 'near', x, z, 0.5 + rand() * 0.18)
        else plant(r < 0.12 ? 'bamboo' : 'mid', x, z, 0.52 + rand() * 0.2)
      } else if (d < 16) plant(r < 0.2 ? 'bamboo' : r < 0.38 ? 'banana' : r < 0.55 ? 'shrub' : r < 0.78 ? 'near' : 'near2', x, z, 0.7 + rand() * 0.4)
      else plant(r < 0.12 ? 'tall' : r < 0.2 ? 'bamboo' : 'mid', x, z, 0.8 + rand() * 0.5)
    }
  for (let gx = -210; gx < 215; gx += 9)
    for (let gz = -230; gz < 0; gz += 9) {
      const x = gx + rand() * 9
      const z = gz + rand() * 9
      // (Only what the camera can see: it never turns.)
      if (outside(x, z) < 46 || Math.abs(x) > 40 + -z * 0.95) continue
      plant('far', x, z, 0.6 + rand() * 0.45, 3)
    }
  root.add(instancePlants(placed, kinds, bag, 60))

  // ---------------------------------------------------------------- The hills in their cloud, and the heavy sky
  const air = LANE_AIR.cloud
  MIST_ON_RANGES.value = 0.7
  LAND_HAZE.value = 0.4
  root.add(buildRidges({ x0: -330, x1: 330, z0: -330, z1: 330 }, -24, 11, bag, true))
  const wisps: [number, number, number, number][] = [[-58, 15, -130, 46], [38, 15, -150, 54], [100, 16, -135, 50], [-110, 16, -140, 52]]
  root.add(buildWisps(wisps, 0.75, bag))
  const sky = buildSky(bag, true)
  sky.set(new Color(air.top), new Color(air.fog), 0.8)
  root.add(sky.mesh)
  return { root, flags, lanterns, sky: sky.mesh }
}
