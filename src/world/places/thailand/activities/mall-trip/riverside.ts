// The city round ICONSIAM (arrive.ts's glimpse), so the mall stands in Bangkok on any screen shape: a wide window sees
// about 60 m either side of the doors. From the front to the back:
// - the ground out to the horizon, with the river wall along its right side;
// - on the left, Charoen Nakhon road's shophouses under street trees, the twin towers of homes behind them;
// - on the right, the Chao Phraya with the mall's shuttle boat and two longtails, its far bank and trees;
// - a hazy skyline all the way round (three rows, each paler: air), low behind the mall so the gold crown stays clear.
// Nothing here is tappable, and nothing far away casts a shadow (the sun's shadow picture is kept for the drop-off).
import { Color, Group, type BufferGeometry } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import { LEAF_STYLES, crown, planted, type Spot } from '../../../../engine3d/foliage'
import { merge, P, solid } from '../../../../engine3d/geo'
import { rng } from '../../../../engine3d/noise'
import { PAL } from '../../../../engine3d/toon'
import { swell, Water } from '../../../../engine3d/water'
import { shadeTree } from '../../trip/road/greens'
import { longtail, SNORKEL_BOAT, WOOD_BOAT } from '../../trip/vehicles/boats'

/** Where the land stops and the river starts, how far down the water is, and how far back the river bends away. */
export const RIVER = { x: 16.6, y: -0.9, far: -46 }
/** The horizon's color: the far things drift toward it. */
export const AIR = '#CFEAFB'
const WHITE = '#FFFFFF'
const TREE_GREENS = ['#6FB765', '#5FA95F', '#82C06A']

const mix = (a: string, b: string, k: number) => `#${new Color(a).lerp(new Color(b), k).getHexString()}`

/** A tower block: pale walls with a band of glass per floor, piers down the front, something on its roof. `air`: how
 *  far off it is (0 near, 1 gone). */
function tower(x: number, z: number, w: number, h: number, c: string, air: number, o: { floor?: number; d?: number; top?: 'flat' | 'step' | 'mast' } = {}): BufferGeometry[] {
  const d = o.d ?? w * 0.8
  const floor = o.floor ?? 2.4
  const wall = mix(c, AIR, air)
  const glass = mix('#9CCBE8', AIR, air)
  const trim = mix(WHITE, AIR, air * 0.8)
  const out = [P.box(w, h, d, wall, { at: [x, h / 2, z] })]
  for (let y = floor; y < h - 0.8; y += floor) out.push(P.box(w * 0.86, floor * 0.5, d + 0.14, glass, { at: [x, y, z] }), P.box(w + 0.14, floor * 0.5, d * 0.84, glass, { at: [x, y, z] }))
  const piers = Math.max(1, Math.round(w / 3))
  for (let i = 1; i < piers; i++) out.push(P.box(0.3, h - 1, 0.2, wall, { at: [x - w / 2 + (w * i) / piers, h / 2, z + d / 2 + 0.06] }))
  out.push(P.box(w + 0.4, 0.4, d + 0.4, trim, { at: [x, h + 0.1, z] }))
  if (o.top === 'step') out.push(P.box(w * 0.6, 2.6, d * 0.6, wall, { at: [x, h + 1.5, z] }), P.box(w * 0.66, 0.3, d * 0.66, trim, { at: [x, h + 2.9, z] }))
  if (o.top === 'mast') out.push(P.box(w * 0.45, 1.6, d * 0.45, wall, { at: [x, h + 0.9, z] }), P.cyl(0.09, 0.14, 4, trim, { at: [x + w * 0.1, h + 3.4, z] }, 6))
  return out
}

/** The MahaNakhon tower across the river: glass with a ribbon of pixels bitten out of it, winding up. */
function pixelTower(x: number, z: number, h: number, air: number): BufferGeometry[] {
  const w = 8
  const glass = mix('#8FBFE6', AIR, air)
  const bite = mix(WHITE, AIR, air)
  const out = [P.box(w, h, w, glass, { at: [x, h / 2, z] })]
  const n = Math.floor(h / 1.6)
  for (let i = 1; i < n; i++) {
    // The ribbon: two or three blocks a floor, sliding across the front as it climbs.
    const u = Math.sin(i * 0.42) * 0.5
    for (let k = 0; k < 2 + (i % 2); k++) out.push(P.box(1.3, 0.8, 0.5, bite, { at: [x + u * (w - 3) + (k - 1) * 1.35, i * 1.6, z + w / 2 + 0.1] }))
  }
  return out
}

/** A Bangkok shophouse: a shop under a striped awning, two or three floors with shutters and a balcony, a little
 *  parapet. Its front stands at z. */
function shophouse(x: number, z: number, w: number, floors: number, c: string, awning: string, seed: number): BufferGeometry[] {
  const F = 2.7
  const h = 3.2 + floors * F
  const out = [
    P.box(w - 0.06, h, 9, c, { at: [x, h / 2, z - 4.5] }),
    // The open shop: a warm inside, its counter and its goods, the shutter's box over it.
    P.box(w - 0.9, 2.3, 0.1, '#FFE9C4', { at: [x, 1.25, z + 0.01] }),
    P.box(w - 0.9, 0.7, 0.4, mix(awning, WHITE, 0.55), { at: [x, 0.4, z + 0.25] }),
    ...[-1, 0, 1].map((i) => P.sphere(0.2, [PAL.pink, PAL.gold, PAL.mint, '#FF9A4D'][(i + 1 + seed) % 4], { at: [x + i * (w / 4.4), 0.85, z + 0.25] }, 8)),
    // The shop's sign: a plain bright board (nothing to read).
    P.rbox(w - 0.7, 0.62, 0.16, 0.06, awning, { at: [x, 3.3, z + 0.1] }),
    P.sphere(0.2, WHITE, { at: [x - w / 2 + 0.85, 3.3, z + 0.16], scale: [1, 1, 0.4] }, 10),
    P.rbox(w * 0.46, 0.12, 0.06, 0.03, WHITE, { at: [x + 0.25, 3.3, z + 0.2] }),
    // The parapet.
    P.box(w, 0.5, 0.3, WHITE, { at: [x, h + 0.2, z - 0.1] }),
  ]
  // The end wall (it shows where the next house is lower, and by the mall): a tall window a floor, a drainpipe.
  for (let f = 0; f <= floors; f++) out.push(P.box(0.08, 1.3, 1, '#8DB9D8', { at: [x + w / 2, 2 + f * F, z - 2.6] }), P.box(0.16, 0.1, 1.2, WHITE, { at: [x + w / 2, 1.3 + f * F, z - 2.6] }), P.box(0.1, 0.5, 0.9, '#EDF1F6', { at: [x + w / 2 + 0.12, 2 + f * F, z - 5.4] }))
  out.push(P.box(0.12, h, 0.12, WHITE, { at: [x + w / 2, h / 2, z - 0.7] }), P.box(0.05, 0.14, 9, WHITE, { at: [x + w / 2, 3.72, z - 4.5] }))
  const stripes = 7
  for (let i = 0; i < stripes; i++) out.push(P.box((w - 0.4) / stripes, 0.07, 1.3, i % 2 ? WHITE : awning, { at: [x - (w - 0.4) / 2 + ((i + 0.5) * (w - 0.4)) / stripes, 2.62, z + 0.6], rot: [0.32, 0, 0] }))
  if (seed % 3 === 0) out.push(P.prism([[-w * 0.3, 0], [w * 0.3, 0], [0, 0.9]], 0.3, WHITE, { at: [x, h + 0.42, z - 0.1] }))
  else if (seed % 3 === 1) out.push(P.cyl(0.7, 0.7, 1.2, '#D7E3EE', { at: [x + w * 0.15, h + 0.7, z - 2.4] }, 12))
  for (let f = 0; f < floors; f++) {
    const y = 3.75 + f * F
    out.push(P.box(w, 0.12, 0.24, WHITE, { at: [x, y - 0.02, z + 0.06] }))
    for (const s of [-1, 1]) {
      const wx = x + s * w * 0.23
      out.push(P.box(0.86, 1.4, 0.08, '#8DB9D8', { at: [wx, y + 1.15, z + 0.02] }), P.box(1.02, 0.1, 0.16, WHITE, { at: [wx, y + 0.42, z + 0.06] }))
      for (const e of [-1, 1]) out.push(P.box(0.3, 1.4, 0.07, awning, { at: [wx + e * 0.6, y + 1.15, z + 0.07] }))
    }
    // A balcony with pots on every other floor.
    if ((f + seed) % 2 === 0) {
      out.push(P.box(w * 0.84, 0.1, 0.8, WHITE, { at: [x, y + 0.02, z + 0.42] }), P.box(w * 0.84, 0.07, 0.07, WHITE, { at: [x, y + 0.66, z + 0.78] }))
      for (let i = 0; i <= 8; i++) out.push(P.box(0.05, 0.62, 0.05, WHITE, { at: [x - w * 0.42 + (w * 0.84 * i) / 8, y + 0.34, z + 0.78] }))
      for (const i of [-1, 1]) out.push(P.sphere(0.26, '#6FB765', { at: [x + i * w * 0.32, y + 0.3, z + 0.55] }, 8), P.sphere(0.11, PAL.hotpink, { at: [x + i * w * 0.32 + 0.1, y + 0.5, z + 0.66] }, 6))
    }
  }
  return out
}

/** The mall's shuttle boat: a white hull with a gold line, windows all along, a pink roof. Its bow points to +z. */
function shuttleBoat(): BufferGeometry[] {
  const hull: [number, number][] = [[-1.5, -5.2], [1.5, -5.2], [1.7, 0], [1.4, 3.6], [0, 6], [-1.4, 3.6], [-1.7, 0]]
  const slab = (k: number, h: number, y: number, c: string) => P.prism(hull.map(([x, z]) => [x * k, -z * k] as [number, number]), h, c, { at: [0, y, 0], rot: [-Math.PI / 2, 0, 0] })
  return [
    slab(0.94, 0.7, 0.05, '#5B6FB5'),
    slab(1, 0.6, 0.65, WHITE),
    slab(1.02, 0.1, 0.78, PAL.gold),
    P.rbox(2.5, 1.35, 7, 0.2, WHITE, { at: [0, 1.6, -1.1] }),
    ...Array.from({ length: 6 }, (_, i) => P.rbox(2.56, 0.66, 0.82, 0.06, '#8CC6EA', { at: [0, 1.78, -4 + i * 1.12] })),
    P.box(1.9, 0.62, 0.1, '#8CC6EA', { at: [0, 1.8, 2.4] }),
    P.rbox(3.1, 0.18, 8.2, 0.08, PAL.pink, { at: [0, 2.42, -1] }),
    P.rbox(1.2, 0.5, 1.4, 0.12, WHITE, { at: [0, 2.72, 0.8] }),
    P.cyl(0.04, 0.04, 1.5, WHITE, { at: [0, 3.1, -3.4] }, 6),
    P.box(0.04, 0.42, 0.7, PAL.hotpink, { at: [0, 3.6, -3.75] }),
  ]
}

/** A boat at (x, z), going `v` m/s along the river (+ toward the camera). The glimpse is a few seconds: none reaches an end. */
interface Boat { g: Group; x: number; z: number; v: number }

export interface Riverside {
  root: Group
  update(dt: number, t: number): void
}

export function buildRiverside(bag: Bag): Riverside {
  const root = new Group()
  const near: BufferGeometry[] = []
  const far: BufferGeometry[] = []
  const rand = rng(41)

  // ---------------------------------------------------------------- the ground
  const { x: rx, far: rz } = RIVER
  const land: BufferGeometry[] = [
    // The city's ground (warm paving far off), the river wall with its white cap, the far bank round the river's bend.
    P.box(180, 2, 220, '#EFE7F0', { at: [rx - 90, -1.12, -50] }),
    P.box(0.5, 0.3, 105 + rz + 0.5, WHITE, { at: [rx - 0.25, 0.02, (60 + rz) / 2] }),
    P.box(170, 2, 110, '#E6E3EE', { at: [rx + 85, -1.12, rz - 55] }),
    P.box(150, 0.3, 3.4, '#A9D79C', { at: [rx + 75, 0.02, rz - 2.2] }),
    P.box(150, 0.3, 0.5, WHITE, { at: [rx + 75, 0.02, rz - 0.25] }),
  ]
  const ground = solid(merge(land), bag, false)
  ground.userData.castShadow = false
  root.add(ground)
  const water = new Water({ size: 320, deep: '#93CBE4', shallow: '#A0D3E9', haze: AIR, hazeNear: 60, hazeFar: 190 }, bag)
  water.mesh.position.set(60, RIVER.y, 0)
  root.add(water.mesh)

  // ---------------------------------------------------------------- the street on the left
  const coats = ['#FFE3EA', '#FFF1CF', '#DDF3E8', '#E4DEFA', '#FFE2D2', '#DCEFFC']
  const awnings = [PAL.hotpink, '#4FB99A', '#FF9A4D', '#8E7BE0', '#4C9FDB', '#F2657A']
  let x = -20.4
  for (let i = 0; i < 9; i++) {
    const w = 5.2 + (i % 3) * 0.5
    near.push(...shophouse(x - w / 2, -9.6, w, 1 + ((i * 2 + 1) % 3 ? 1 : 0) + (i % 4 === 2 ? 1 : 0), coats[i % coats.length], awnings[(i * 5 + 1) % awnings.length], i))
    x -= w
  }

  // ---------------------------------------------------------------- the towers
  // The twin towers of homes next door, lavender and cream with white balconies.
  for (const [tx, tz, h, c] of [[-29, -35, 25, '#E6DFF6'], [-41, -41, 20, '#FBEBDD']] as const) {
    far.push(P.box(7, h, 6.4, c, { at: [tx, h / 2, tz] }), P.box(4.4, 1.8, 4.2, c, { at: [tx, h + 0.8, tz] }), P.box(4.9, 0.25, 4.7, PAL.gold, { at: [tx, h + 1.8, tz] }))
    for (let y = 3; y < h; y += 1.55) {
      far.push(P.box(7.3, 0.2, 6.9, WHITE, { at: [tx, y, tz] }))
      for (const s of [-2.2, 0, 2.2]) far.push(P.box(1.5, 0.95, 0.12, '#9CCBE8', { at: [tx + s, y + 0.72, tz + 3.2] }))
      far.push(P.box(0.12, 0.95, 4.6, '#9CCBE8', { at: [tx + 3.5, y + 0.72, tz] }))
    }
  }
  // The skyline: three rows, paler and taller further off. (Low behind the mall: the crown keeps its sky.)
  const palette = ['#F6D9E4', '#E1D8F5', '#D3E8F6', '#FBE5CF', '#D8EFE4']
  const tops = ['flat', 'step', 'flat', 'mast', 'flat'] as const
  for (const [z, air, step, lo, hi] of [[-60, 0.36, 10, 7, 14], [-84, 0.58, 12, 10, 20], [-114, 0.76, 15, 14, 28]] as const) {
    let i = 0
    for (let sx = -135 + rand() * 6; sx < 130; sx += step * (0.85 + rand() * 0.5), i++) {
      const w = step * (0.52 + rand() * 0.24)
      // Straight behind the mall, as the camera sees it (from its right): nothing tall.
      const mid = -7 + (z + 8) * 0.24
      const clear = Math.min(1, Math.abs(sx - mid) / 34)
      const h = (lo + rand() * (hi - lo)) * (0.5 + 0.5 * clear)
      far.push(...tower(sx, z - rand() * 5, w, h, palette[(i * 3 + (z & 3)) % palette.length], air, { floor: z < -100 ? 3.4 : 2.6, top: tops[(i * 2 + 1) % tops.length] }))
    }
  }
  far.push(...pixelTower(44, -76, 28, 0.55))
  const skyline = solid(merge(far), bag, false)
  skyline.userData.castShadow = false
  skyline.userData.receiveShadow = false
  skyline.children[0].userData.receiveShadow = false
  root.add(skyline, solid(merge(near), bag, false))

  // ---------------------------------------------------------------- the trees
  const c = (i: number) => TREE_GREENS[i % TREE_GREENS.length]
  // Street trees in front of the shophouses, and one at the mall's far corner.
  const street: Spot[] = [-19.4, -28.5, -38, -47.5, -57].map((tx, i) => ({ at: [tx, 0, -6.4 - (i % 2) * 0.5], s: 0.72 + (i % 3) * 0.06, turn: i * 1.9, c: c(i) }))
  root.add(planted(shadeTree(), street, bag))
  // Round far-off crowns: behind the shophouses, along the far bank.
  const round = crown([{ at: [0, 2.4, 0], r: 2.2, s: [1.15, 0.9, 1] }, { at: [1.9, 1.7, 0.3], r: 1.6 }, { at: [-1.8, 1.8, -0.2], r: 1.7 }], { ...LEAF_STYLES.far, cover: 0.95 }, { seed: 9 })
  const back: Spot[] = []
  for (let i = 0; i < 26; i++) back.push({ at: [rx + 3 + i * 5.2, 0, rz - 2.6 - (i % 3) * 0.8], s: 0.8 + rand() * 0.45, turn: i * 2.1, c: mix(c(i), AIR, 0.14) })
  for (let i = 0; i < 16; i++) back.push({ at: [-14 - i * 6.4, 0, -24 - rand() * 5], s: 1.1 + rand() * 0.6, turn: i * 1.3, c: mix(c(i + 1), AIR, 0.08) })
  root.add(planted(round, back, bag, { shade: false }))

  // ---------------------------------------------------------------- the boats
  const boats: Boat[] = [
    { g: solid(merge(shuttleBoat()), bag, false), x: 25.5, z: -10, v: 1.1 },
    { g: solid(merge(longtail(WOOD_BOAT)), bag, false), x: 20.6, z: -22, v: -1.5 },
    { g: solid(merge(longtail(SNORKEL_BOAT)), bag, false), x: 37, z: -24, v: -1.2 },
  ]
  for (const b of boats) {
    b.g.rotation.y = b.v < 0 ? Math.PI : 0
    b.g.userData.castShadow = false
    root.add(b.g)
  }

  return {
    root,
    update(dt, t) {
      water.update(t)
      for (const b of boats) {
        b.z += b.v * dt
        b.g.position.set(b.x, RIVER.y + 0.05 + swell(b.x, b.z, t), b.z)
        b.g.rotation.z = Math.sin(t * 1.1 + b.x) * 0.025
      }
    },
  }
}
