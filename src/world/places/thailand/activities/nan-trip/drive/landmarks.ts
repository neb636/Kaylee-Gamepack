// What stands at the end of each Nan road, and along the way, as toys in the toon look (plan: nan-trip.md in git history,
// step 8, the look): Nan's market square (stalls under striped pitched awnings round a big pink umbrella, baskets of
// fruit, a string of paper lanterns), Baan Huanam's mushroom farm (a dark plank house in the trees with a tin roof, the
// big pink mushroom on top, rows of sawdust bags through its open door, a table out front under an umbrella, mushroom
// stools), Stop Time Cafe's wooden deck on stilts (plank floor, railings of crossed branches, a peaked roof with string
// lights, benches and stools, the steps up), Bo Kluea's salt village at the turn-off off the sky road (a wet street
// down to the open salt huts: the big pan steaming over its fire, baskets heaped with white salt, the well with its
// bamboo pole, and the wooden house with its mural of a Tai Lue couple), the 3 road's viewpoint (a little open pavilion with a pink roof, a fence
// at the edge, a bench, a coin telescope, pots of pink bougainvillea), Nan town's market stalls, the three-step
// waterfall down the mountain beside the sky road, and, with the Nan Mountain Cup on (cup/rules.ts), the market square
// dressed as its race ground (a balloon arch over the way in, the board with its three tracks, the grandstand, the Cup
// on its stand, bunting). Each faces +z (the road).
import { CanvasTexture, DoubleSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry, RepeatWrapping, TorusGeometry, type BufferGeometry } from 'three'
import type { Bag } from '../../../../../engine3d/dispose'
import { planted, type Spot } from '../../../../../engine3d/foliage'
import { surfaces } from '../../../../../engine3d/surface'
import { PAL } from '../../../../../engine3d/toon'
import { rng, type HeightField } from '../../../trip/road/build'
import type { Road } from '../../../trip/road/road'
import { bush, shadeTree } from '../../../trip/road/greens'
import { box } from '../../../../../engine3d/collisions'
import type { LandmarkKind } from './roads'

const WOOD = '#A07A63'
const DARK = '#6E5649'
const GOLD = PAL.gold
const { P, merge, solid } = surfaces({
  [WOOD]: ['wood'], [DARK]: ['wood'], '#5A463C': ['wood'], '#8E6C58': ['wood'], '#7E5E4C': ['wood'], '#86624F': ['wood'], '#9C7864': ['wood'], '#B68E74': ['wood'],
  '#C9A27E': ['straw'], '#B9A48E': ['earth'], '#C9B9A8': ['earth'],
  '#9C93AE': ['earth', '#8C8894'], '#8F86A3': ['earth', '#807D8A'], '#A99FBC': ['earth', '#9C97A3'],
  '#7CC47A': ['grass', '#6F9F55'], '#5FAE6E': ['grass', '#5B8F4E'], '#93D483': ['grass', '#84AE5E'],
})

export function buildLandmark(kind: LandmarkKind, bag: Bag): Group {
  const g = new Group()
  const parts: BufferGeometry[] = []
  if (kind === 'market') {
    // The market square: stalls under striped awnings in a horseshoe round a big pink umbrella and its tables.
    const stripes = [PAL.hotpink, PAL.sky, PAL.mint, PAL.butter, PAL.lavenderDark]
    parts.push(P.box(11, 0.15, 10, '#EDE6F0', { at: [0, 0.075, 0] }))
    for (const k of [-2, -1, 0, 1, 2]) {
      const a = (k / 2) * 1.25
      const x = Math.sin(a) * 3.9
      const z = -Math.cos(a) * 3.3
      const c = stripes[k + 2]
      const at = (lx: number, ly: number, lz: number): [number, number, number] => [x + Math.cos(a) * lx + Math.sin(a) * lz, ly, z - Math.sin(a) * lx + Math.cos(a) * lz]
      parts.push(
        P.box(2.4, 0.9, 1.2, WOOD, { at: at(0, 0.6, 0), rot: [0, -a, 0] }),
        P.box(2.5, 0.08, 1.3, DARK, { at: at(0, 1.08, 0), rot: [0, -a, 0] }),
        // A pitched awning in stripes of the stall's color and white.
        ...[-1, 1].flatMap((side) => [0, 1, 2, 3].map((i) => P.box(0.7, 0.06, 1.05, i % 2 ? '#FFFFFF' : c, { at: at(-1.05 + i * 0.7, 2.55, side * 0.42), rot: [side * 0.45, -a, 0] }))),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => P.cyl(0.05, 0.05, 2.5, '#F4EFF8', { at: at(sx * 1.3, 1.3, sz * 0.6) }))),
        // Baskets heaped with fruit.
        ...[-1, 0, 1].flatMap((j) => [
          P.cyl(0.3, 0.24, 0.18, '#C9A27E', { at: at(j * 0.75, 1.2, 0.1) }, 10),
          ...[0, 1, 2].map((q) => P.sphere(0.13, [GOLD, '#FF7A5C', '#9FE07A', '#B98AE0'][(j + k + q + 4) % 4], { at: at(j * 0.75 + (q - 1) * 0.12, 1.36 + (q === 1 ? 0.08 : 0), 0.1 + (q === 1 ? 0 : 0.06)) }, 8)),
        ]),
      )
    }
    // The big umbrella, its tables and stools, and a string of paper lanterns across the square.
    parts.push(
      P.cyl(0.08, 0.08, 2.8, DARK, { at: [0, 1.5, 0.8] }),
      P.cone(2.4, 0.9, PAL.pink, { at: [0, 3.1, 0.8] }, 12),
      P.sphere(0.14, PAL.hotpink, { at: [0, 3.6, 0.8] }),
      ...[-1, 1].flatMap((sx) => [
        P.cyl(0.6, 0.6, 0.1, WOOD, { at: [sx * 1.3, 0.8, 1.1] }),
        P.cyl(0.08, 0.1, 0.7, DARK, { at: [sx * 1.3, 0.45, 1.1] }),
        ...[-1, 1].map((sz) => P.cyl(0.2, 0.2, 0.45, PAL.cream, { at: [sx * 1.3 + sz * 0.75, 0.3, 1.1 + sz * 0.3] }, 10)),
      ]),
      ...[-1, 1].map((sx) => P.cyl(0.05, 0.05, 3.6, DARK, { at: [sx * 5, 1.8, 3.6] })),
      ...[-4, -2.4, -0.8, 0.8, 2.4, 4].map((x, i) => P.sphere(0.24, [PAL.hotpink, PAL.gold, PAL.pink][i % 3], { at: [x, 3.1 - Math.cos((x / 5) * 1.3) * 0.4 + 0.15, 3.6], scale: [1, 1.2, 1] }, 10)),
    )
  } else if (kind === 'raceground') {
    // The race ground: the square's paving, a checkered arch with balloons over the way in, the board with its three
    // tracks (forest green, rice-step green, cloud blue), the grandstand with its striped roof, the Cup on a pink stand.
    const colors = [PAL.pink, PAL.butter, PAL.mint, PAL.sky, PAL.lavender]
    parts.push(P.box(12, 0.15, 10, '#ECE4EF', { at: [0, 0.075, 0] }))
    for (const sx of [-1, 1]) parts.push(P.cyl(0.2, 0.24, 4.6, PAL.cream, { at: [sx * 3.2, 2.3, 4.2] }, 10))
    for (let i = 0; i < 8; i++) parts.push(P.box(0.8, 0.7, 0.25, i % 2 ? '#FFFFFF' : PAL.ink, { at: [-2.8 + i * 0.8, 4.6, 4.2] }))
    for (const sx of [-1, 1]) for (let i = 0; i < 5; i++) parts.push(P.sphere(0.32, colors[i], { at: [sx * (3.2 + Math.cos(i * 1.3) * 0.45), 5.3 + (i % 3) * 0.4, 4.2 + Math.sin(i * 1.3) * 0.4], scale: [1, 1.15, 1] }, 10))
    // The board, at the back on the left.
    parts.push(
      P.cyl(0.14, 0.16, 4, PAL.cream, { at: [-5.2, 2, -2.4] }, 8),
      P.cyl(0.14, 0.16, 4, PAL.cream, { at: [-0.8, 2, -2.4] }, 8),
      P.rbox(4.8, 2.4, 0.2, 0.1, PAL.lavender, { at: [-3, 2.6, -2.3] }),
      ...['#5FAE7E', '#BFE8C8', '#A8DCFF'].map((c, i) => P.rbox(1.25, 1.25, 0.1, 0.08, c, { at: [-4.45 + i * 1.45, 2.5, -2.15] })),
    )
    // The grandstand on the right, its roof striped pink and white.
    for (let i = 0; i < 3; i++) parts.push(P.box(4.6, 0.45 * (i + 1), 0.8, i % 2 ? '#C9BDF0' : PAL.lavender, { at: [3.2, 0.225 * (i + 1), -1.6 - i * 0.8] }))
    for (let i = 0; i < 6; i++) parts.push(P.box(0.8, 0.08, 3, i % 2 ? '#FFFFFF' : PAL.hotpink, { at: [1.2 + i * 0.8, 3.1, -2.4] }))
    for (const x of [1.0, 5.4]) parts.push(P.cyl(0.08, 0.08, 3.1, PAL.cream, { at: [x, 1.55, -0.9] }, 8))
    // The Cup on its stand in the middle.
    parts.push(P.cyl(0.4, 0.5, 1.2, PAL.pink, { at: [0, 0.75, -0.6] }, 14), P.cyl(0.08, 0.12, 0.3, GOLD, { at: [0, 1.5, -0.6] }, 10), P.cyl(0.36, 0.14, 0.45, GOLD, { at: [0, 1.85, -0.6] }, 16))
    // Bunting from the arch to the grandstand.
    for (let i = 0; i < 12; i++) parts.push(P.cone(0.2, 0.4, [PAL.hotpink, GOLD, PAL.mint, PAL.sky][i % 4], { at: [-3 + i * 0.75, 4.1 - Math.sin((i / 11) * Math.PI) * 0.6, 1.4], rot: [Math.PI, 0, 0], scale: [1, 1, 0.2] }, 3))
    // Dressed for the Cup, like the race ground itself (cup/ground3d.ts): pennant flags on tall poles, round paper lanterns
    // along the grandstand's roof, the three rivals' karts parked by the board, cones along the front.
    for (const [x, z, c] of [[-5.6, 3, PAL.hotpink], [5.6, 3, GOLD], [-5.6, -4.2, PAL.mint], [5.8, -4.2, PAL.sky]] as const) parts.push(P.cyl(0.07, 0.09, 5, PAL.cream, { at: [x, 2.5, z] }, 8), P.sphere(0.13, GOLD, { at: [x, 5.05, z] }, 8), P.prism([[0, 0.35], [0, -0.35], [1.3, 0]], 0.04, c, { at: [x, 4.6, z] }))
    for (let i = 0; i < 5; i++) parts.push(P.cyl(0.006, 0.006, 0.3, PAL.ink, { at: [1.4 + i * 0.95, 2.95, -0.9] }, 4), P.sphere(0.2, colors[i], { at: [1.4 + i * 0.95, 2.62, -0.9], scale: [1, 1.1, 1] }, 10))
    for (const [x, c] of [[-4.5, '#FFC83D'], [-3, '#C9875C'], [-1.5, '#FF9A3C']] as const) parts.push(P.rbox(1.1, 0.35, 1.7, 0.1, c, { at: [x, 0.5, -0.9] }), ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => P.cyl(0.15, 0.15, 0.18, '#4A4352', { at: [x + sx * 0.6, 0.3, -0.9 + sz * 0.55], rot: [0, 0, Math.PI / 2] }, 10))))
    for (const x of [-2.2, -0.9, 0.9, 2.2]) parts.push(P.cone(0.18, 0.5, '#FF8A3D', { at: [x, 0.4, 3.6] }, 10), P.cyl(0.12, 0.15, 0.09, '#FFFFFF', { at: [x, 0.38, 3.6] }, 10))
  } else if (kind === 'mushrooms') {
    // Baan Huanam: the dark plank mushroom house with a tin roof and the big pink mushroom on it, its door open on the
    // rows of sawdust bags; out front the farm's table under an umbrella and mushroom stools; trees behind.
    parts.push(
      P.box(9, 0.2, 7, '#B9A48E', { at: [0, 0.1, 0.4] }),
      P.box(8, 3.2, 5.5, DARK, { at: [0, 1.7, -0.4] }),
      // Plank lines and the corner posts.
      ...[0.7, 1.4, 2.1, 2.8].map((y) => P.box(8.04, 0.05, 5.54, '#5A463C', { at: [0, y, -0.4] })),
      ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => P.box(0.24, 3.3, 0.24, '#5A463C', { at: [sx * 4, 1.7, -0.4 + sz * 2.75] }))),
      // The tin roof: two slopes of ridged sheets, the ridge, the overhang over the door.
      ...[-1, 1].map((side) => P.box(9.2, 0.08, 3.6, '#B8BFD0', { at: [0, 4.0, -0.4 + side * 1.55], rot: [side * 0.55, 0, 0] })),
      ...[-1, 1].flatMap((side) => [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((x) => P.box(0.06, 0.06, 3.6, '#9EA6BA', { at: [x, 4.05, -0.4 + side * 1.55], rot: [side * 0.55, 0, 0] }))),
      P.box(9.3, 0.14, 0.24, '#8E96AA', { at: [0, 4.95, -0.4] }),
      P.prism([[-4, 0], [4, 0], [0, 1.6]], 0.1, WOOD, { at: [0, 3.2, 2.36] }),
      // The open door, dark inside, with sawdust bags (cream, mushrooms at their mouths) on racks.
      P.box(1.8, 2.3, 0.1, '#2E2630', { at: [-1.6, 1.25, 2.36] }),
      ...[0.55, 1.15, 1.75].flatMap((y) => [-2.2, -1.6, -1.0].map((x) => P.cyl(0.2, 0.2, 0.36, '#F1E4D6', { at: [x, y, 2.3], rot: [Math.PI / 2, 0, 0] }, 10))),
      ...[0.55, 1.15, 1.75].flatMap((y) => [-2.2, -1.6, -1.0].map((x, i) => P.sphere(0.12, i === 1 && y > 1 ? PAL.pink : '#D9D2E2', { at: [x, y, 2.5], scale: [1.2, 0.5, 1] }, 8))),
      // A window with its shutter open, glowing warm.
      P.box(1.6, 1.0, 0.1, '#FFE9B8', { at: [2.1, 1.9, 2.36] }),
      P.box(0.1, 1.2, 0.9, WOOD, { at: [3.0, 1.9, 2.75], rot: [0, 0.6, 0] }),
      // The big pink mushroom on the roof's ridge: a cream stalk, a spotty cap.
      P.cyl(0.55, 0.7, 1.8, PAL.cream, { at: [0, 5.9, -0.4] }),
      P.sphere(2.2, PAL.hotpink, { at: [0, 7.0, -0.4], scale: [1, 0.5, 1] }),
      ...[[0.9, 0.5], [-1, 0.2], [0.1, -1.1], [-0.4, 1.2], [1.3, -0.6]].map(([x, z]) => P.sphere(0.32, '#FFFFFF', { at: [x, 7.6 - Math.hypot(x, z) * 0.18, z - 0.4], scale: [1, 0.5, 1] })),
      // The table out front under its umbrella, mushroom stools round it.
      P.box(2.4, 0.12, 1.2, WOOD, { at: [3.6, 0.95, 4.6] }),
      ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([x, z]) => P.box(0.1, 0.9, 0.1, WOOD, { at: [3.6 + x * 1.05, 0.5, 4.6 + z * 0.5] })),
      P.cyl(0.05, 0.05, 2.6, DARK, { at: [3.6, 1.5, 4.6] }),
      P.cone(1.8, 0.7, PAL.mint, { at: [3.6, 2.9, 4.6] }, 10),
      ...[[2.3, 4.0], [4.9, 4.0], [2.3, 5.2], [4.9, 5.2]].flatMap(([x, z]) => [P.cyl(0.12, 0.14, 0.5, PAL.cream, { at: [x, 0.45, z] }, 8), P.sphere(0.32, PAL.pink, { at: [x, 0.72, z], scale: [1, 0.45, 1] }, 10)]),
      // Pots by the door (their bushes, and the trees round the house, are real leaves: `garden`).
      ...[[-4.6, 2.6], [4.6, 2.6]].map(([x, z]) => P.cyl(0.36, 0.28, 0.55, '#C2714E', { at: [x, 0.45, z] }, 12)),
    )
  } else if (kind === 'cafe') {
    // Stop Time Cafe: a wooden deck on stilts over the valley, a peaked roof with string lights, a railing of crossed
    // branches, benches and stools at the rail, the steps up from the road and a little kitchen hut behind.
    parts.push(
      P.box(9, 0.3, 6, WOOD, { at: [0, 2.2, 0] }),
      ...[-3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5].map((x) => P.box(0.04, 0.02, 6, '#86624F', { at: [x, 2.36, 0] })),
      ...[-4, 0, 4].flatMap((x) => [-2.7, 2.7].map((z) => P.cyl(0.18, 0.2, 2.2, DARK, { at: [x, 1.1, z] }))),
      ...[-4, 0, 4].map((x) => P.box(0.1, 0.1, 5.6, DARK, { at: [x, 1.2, 0], rot: [0.75, 0, 0] })),
      ...[-4.2, 4.2].flatMap((x) => [-2.7, 2.7].map((z) => P.cyl(0.12, 0.12, 2.6, DARK, { at: [x, 3.6, z] }))),
      // The peaked roof: two dark-wood slopes, the gable ends, the ridge.
      ...[-1, 1].map((side) => P.box(10.4, 0.14, 4.3, '#7E5E4C', { at: [0, 5.85, side * 1.85], rot: [side * 0.55, 0, 0] })),
      ...[-1, 1].map((sx) => P.prism([[-3.5, 0], [3.5, 0], [0, 2.1]], 0.1, '#8E6C58', { at: [sx * 4.6, 4.8, 0], rot: [0, Math.PI / 2, 0] })),
      P.box(10.6, 0.16, 0.2, DARK, { at: [0, 6.95, 0] }),
      // The railing of crossed branches on three sides.
      P.box(9, 0.12, 0.12, DARK, { at: [0, 3.2, -2.9] }),
      ...[-1, 1].map((sx) => P.box(0.12, 0.12, 5.8, DARK, { at: [sx * 4.45, 3.2, 0] })),
      ...[-3.4, -2.2, -1, 0.2, 1.4, 2.6, 3.8].flatMap((x) => [P.box(0.07, 1.3, 0.07, DARK, { at: [x - 0.3, 2.85, -2.9], rot: [0, 0, 0.6] }), P.box(0.07, 1.3, 0.07, DARK, { at: [x - 0.3, 2.85, -2.9], rot: [0, 0, -0.6] })]),
      ...[-1, 1].flatMap((sx) => [-1.8, -0.4, 1].flatMap((z) => [P.box(0.07, 1.3, 0.07, DARK, { at: [sx * 4.45, 2.85, z], rot: [0.6, 0, 0] }), P.box(0.07, 1.3, 0.07, DARK, { at: [sx * 4.45, 2.85, z], rot: [-0.6, 0, 0] })])),
      // Stools at the rail and a long bench.
      ...[-3, -1.5, 0, 1.5, 3].flatMap((x) => [P.cyl(0.25, 0.22, 0.12, PAL.peach, { at: [x, 3.3, -2.2] }, 10), P.cyl(0.06, 0.08, 0.85, DARK, { at: [x, 2.8, -2.2] }, 6)]),
      P.box(4, 0.12, 0.5, WOOD, { at: [0, 2.85, 1.6] }),
      ...[-1.8, 1.8].map((x) => P.box(0.12, 0.5, 0.4, DARK, { at: [x, 2.6, 1.6] })),
      // The steps up from the road side, and the kitchen hut behind with its window.
      ...[0, 1, 2, 3, 4].map((i) => P.box(1.6, 0.14, 0.45, WOOD, { at: [-3.4, 0.25 + i * 0.44, 3.3 + (4 - i) * 0.42] })),
      P.box(3, 2.2, 2.2, '#B68E74', { at: [2.4, 3.45, 1.6] }),
      P.box(1.2, 0.8, 0.08, '#FFE9B8', { at: [2.4, 3.7, 2.72] }),
      P.prism([[-1.8, 0], [1.8, 0], [0, 1]], 2.6, '#7E5E4C', { at: [2.4, 4.55, 1.6] }),
      // Potted flowers on the deck's corners.
      ...[[-4, 2.4], [4, 2.4]].flatMap(([x, z]) => [P.cyl(0.25, 0.2, 0.4, '#E3906F', { at: [x, 2.55, z] }, 10), P.sphere(0.4, PAL.pink, { at: [x, 3.0, z] }, 10)]),
    )
    // String lights under the roof's edges (little glowing beads).
    const beads: BufferGeometry[] = []
    for (const z of [-2.75, 2.75]) for (let i = 0; i <= 12; i++) {
      const x = -4.2 + (8.4 * i) / 12
      beads.push(P.sphere(0.09, i % 3 ? '#FFE9A8' : '#FFC2D9', { at: [x, 4.75 - Math.sin((i / 12) * Math.PI) * 0.35, z] }, 6))
    }
    g.add(solid(merge(parts.splice(0)), bag), solid(merge(beads), bag, false))
  } else if (kind === 'salt') {
    // Bo Kluea at the turn-off: a wet street running down off the road into the village, a sign with a heap of salt on it.
    const TIN = '#B8BFD0'
    parts.push(
      P.box(3.2, 0.1, 13, '#7D7893', { at: [-4.6, 0.02, 1.5], rot: [-0.04, 0, 0] }),
      ...[[-4.2, 4.5, 0.6], [-5.1, -0.5, 0.45], [-4.4, -3.2, 0.5]].map(([x, z, r]) => P.cyl(r, r, 0.04, '#B3CDEE', { at: [x, 0.09, z], scale: [1, 1, 1.6] }, 14)),
      P.cyl(0.06, 0.06, 2.4, '#D9DCE8', { at: [-2.6, 1.2, 7.4] }),
      P.rbox(1.0, 0.8, 0.08, 0.06, PAL.sky, { at: [-2.6, 2.4, 7.45] }),
      P.cone(0.28, 0.4, '#FFFFFF', { at: [-2.6, 2.4, 7.52] }, 10),
      // The salt hut: open sides on wooden posts, a tin roof, the big square pan on its mud-brick fire box.
      P.box(6.4, 0.2, 4.6, '#C9B9A8', { at: [1.6, 0.1, -0.6] }),
      ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => P.cyl(0.13, 0.15, 3, WOOD, { at: [1.6 + sx * 3, 1.5, -0.6 + sz * 2.1] }))),
      ...[-1, 1].map((side) => P.box(7.2, 0.08, 2.9, TIN, { at: [1.6, 3.5, -0.6 + side * 1.25], rot: [side * 0.45, 0, 0] })),
      P.box(7.3, 0.12, 0.26, '#8E96AA', { at: [1.6, 4.16, -0.6] }),
      ...[-1, 1].flatMap((side) => [-2, -1, 0, 1, 2, 3, 4, 5].map((x) => P.box(0.05, 0.05, 2.9, '#9EA6BA', { at: [x, 3.55, -0.6 + side * 1.25], rot: [side * 0.45, 0, 0] }))),
      P.rbox(3.2, 0.9, 2.2, 0.15, '#B07A5E', { at: [0.8, 0.55, -0.8] }),
      P.box(3.0, 0.2, 2.0, '#4A4458', { at: [0.8, 1.05, -0.8] }),
      P.box(2.8, 0.06, 1.8, '#F4F1FF', { at: [0.8, 1.14, -0.8] }),
      // The fire's mouth, glowing, a pile of logs beside it.
      P.rbox(0.8, 0.45, 0.1, 0.08, '#FF8A3C', { at: [0.8, 0.4, 0.31] }),
      P.cone(0.25, 0.4, PAL.gold, { at: [0.8, 0.45, 0.36] }, 8),
      ...[0, 1, 2].map((i) => P.cyl(0.12, 0.12, 1.2, '#8E6C58', { at: [2.6 + (i % 2) * 0.25, 0.25 + Math.floor(i / 2) * 0.22, 0.3 + i * 0.05], rot: [0, 0, Math.PI / 2] }, 8)),
      // Baskets heaped with white salt by the pan, and on a rack.
      ...[[3.4, -1.4], [3.9, -0.4], [-1.0, 0.6]].flatMap(([x, z]) => [P.cyl(0.38, 0.3, 0.45, '#C9A27E', { at: [x, 0.42, z] }, 12), P.cone(0.36, 0.42, '#FFFFFF', { at: [x, 0.85, z] }, 12)]),
      // The well: a round wall with a bamboo pole over it.
      P.cyl(0.8, 0.85, 0.8, '#D9D4E2', { at: [-2.6, 0.5, -3.4] }, 16),
      P.cyl(0.62, 0.62, 0.05, '#5E6E9A', { at: [-2.6, 0.88, -3.4] }, 16),
      ...[-1, 1].map((sx) => P.cyl(0.07, 0.07, 2, '#C9B46E', { at: [-2.6 + sx * 0.95, 1.2, -3.4] }, 8)),
      P.cyl(0.06, 0.06, 2.4, '#C9B46E', { at: [-2.6, 2.15, -3.4], rot: [0, 0, Math.PI / 2] }, 8),
      P.cyl(0.25, 0.2, 0.35, '#8E6C58', { at: [-2.6, 1.6, -3.4] }, 10),
      // The wooden house across the street with its mural: a Tai Lue couple in their colorful clothes.
      P.box(5, 3.4, 3.2, '#9C7864', { at: [-9.4, 1.8, 0] }),
      P.prism([[-2.9, 0], [2.9, 0], [0, 1.6]], 3.6, '#7E5E4C', { at: [-9.4, 3.5, 0], rot: [0, Math.PI / 2, 0] }),
      P.box(0.06, 2.4, 2.6, '#FFF3E2', { at: [-6.88, 1.8, 0] }),
      ...[-0.6, 0.6].flatMap((z, i) => [
        P.capsule(0.28, 0.9, i ? '#E8404E' : '#3E3849', { at: [-6.82, 1.45, z] }),
        P.box(0.04, 0.5, 0.62, i ? '#3E3849' : '#4FA3D9', { at: [-6.8, 1.0, z] }),
        P.sphere(0.24, '#F2D3C0', { at: [-6.82, 2.32, z] }, 10),
        P.sphere(0.2, i ? '#3E3849' : '#E8404E', { at: [-6.8, 2.52, z], scale: [1, 0.6, 1] }, 10),
      ]),
      ...[-1.1, 1.1].map((z) => P.sphere(0.16, PAL.hotpink, { at: [-6.8, 2.75, z] }, 8)),
    )
    g.userData.steam = [0.8, 1.3, -0.8]
  } else {
    // The viewpoint: a little open pavilion with a pink roof, a fence along the edge, a bench, the coin telescope, pots
    // of pink bougainvillea.
    parts.push(
      P.box(9, 0.25, 5.4, '#E5DDE8', { at: [0, 0.12, 0] }),
      // (Posts down to the hill: the ground falls away under the deck.)
      ...[-4, 0, 4].flatMap((x) => [-2.3, 2.3].map((z) => P.cyl(0.16, 0.18, 9, DARK, { at: [x, -4.45, z] }, 7))),
      P.box(4.4, 0.3, 4.4, PAL.cream, { at: [0, 0.4, 0] }),
      ...[-1, 1].flatMap((x) => [-1, 1].map((z) => P.cyl(0.14, 0.14, 2.6, WOOD, { at: [x * 1.9, 1.85, z * 1.9] }))),
      P.box(4.2, 0.18, 4.2, WOOD, { at: [0, 3.2, 0] }),
      P.cone(3.6, 2, PAL.pink, { at: [0, 4.3, 0] }, 4),
      P.sphere(0.2, PAL.gold, { at: [0, 5.35, 0] }),
      P.box(3.2, 0.12, 0.6, WOOD, { at: [0, 1.0, -1.3] }),
      ...[-1.3, 1.3].map((x) => P.box(0.12, 0.5, 0.5, DARK, { at: [x, 0.75, -1.3] })),
      // The fence along the edge of the drop.
      ...[-4.2, -2.8, -1.4, 0, 1.4, 2.8, 4.2].map((x) => P.box(0.1, 1, 0.1, '#F4EFF8', { at: [x, 0.75, -2.6] })),
      ...[0.95, 0.55].map((y) => P.box(8.6, 0.07, 0.07, '#F4EFF8', { at: [0, y, -2.6] })),
      // The telescope on its post.
      P.cyl(0.08, 0.1, 1.1, '#D9DCE8', { at: [3.2, 0.8, 1.6] }),
      P.cyl(0.14, 0.18, 0.7, '#D9DCE8', { at: [3.2, 1.45, 1.6], rot: [Math.PI / 2 - 0.3, 0, 0] }),
      P.cyl(0.1, 0.1, 0.06, PAL.ink, { at: [3.2, 1.55, 1.95], rot: [Math.PI / 2 - 0.3, 0, 0] }),
      ...[[-3.6, 1.8], [-3.6, -1.6], [3.8, -1.6]].flatMap(([x, z]) => [P.cyl(0.3, 0.24, 0.5, '#E3906F', { at: [x, 0.5, z] }, 10), ...[0, 1, 2].map((k) => P.sphere(0.32, k === 1 ? PAL.hotpink : '#FF8FC8', { at: [x + (k - 1) * 0.25, 1.0 + (k === 1 ? 0.15 : 0), z], scale: [1, 0.85, 1] }, 10))]),
    )
  }
  if (parts.length) g.add(solid(merge(parts), bag))
  if (kind === 'mushrooms') {
    const trees: Spot[] = [[-7, -3.6, 0.8], [6.8, -4, 0.75], [-1.5, -7, 0.9]].map(([x, z, k], i) => ({ at: [x, 0, z], s: k, turn: i * 2, c: ['#528B48', '#5F954B', '#437B46'][i] }))
    const pots: Spot[] = [[-4.6, 0.66, 2.6, 0.5], [4.6, 0.66, 2.6, 0.5], [-5.6, -0.1, 0.6, 1], [5.8, -0.1, -0.8, 1.1]].map(([x, y, z, k], i) => ({ at: [x, y, z], s: k, turn: i, c: i < 2 ? '#F07FB4' : '#5F9A4E' }))
    g.add(planted(shadeTree(), trees, bag), planted(bush(34), pots, bag))
  }
  return g
}

/** Market stalls along both sides of the road between `from` and `to`: a wooden counter of crates heaped with fruit and
 *  greens under a pitched, striped cloth roof, baskets on the ground beside it. */
export function buildMarket(road: Road, field: HeightField, from: number, to: number, bag: Bag) {
  const root = new Group()
  const cloths = ['#E0568E', '#6FA8D0', '#5FB09C', '#E5B24A', '#9A86CC']
  const heaps = ['#EFA63C', '#E0634A', '#86B45A', '#B07CC4', '#F2D05A', '#D9486A', '#5F9A4E']
  let n = 0
  for (const side of [1, -1])
    for (let s = from; s < to; s += 9, n++) {
      const p = road.spotAt(s, side * (road.half + 4.4))
      const y = field.at(p.x, p.z)
      const yaw = p.heading + (side > 0 ? -Math.PI / 2 : Math.PI / 2)
      const cloth = cloths[n % cloths.length]
      const one: BufferGeometry[] = [
        // The counter, its cloth skirt, the shelf stepping up behind it.
        P.box(3.3, 0.1, 1.5, WOOD, { at: [0, 0.86, 0] }),
        P.box(3.2, 0.8, 1.35, cloth, { at: [0, 0.4, 0] }),
        ...[-1.2, -0.4, 0.4, 1.2].map((x) => P.box(0.06, 0.82, 1.4, '#FBF3E6', { at: [x, 0.4, 0] })),
        P.box(3.2, 0.35, 0.6, DARK, { at: [0, 1.05, -0.42] }),
        ...[-1, 1].flatMap((x) => [-1, 1].map((z) => P.cyl(0.05, 0.06, 2.5, DARK, { at: [x * 1.72, 1.25, z * 0.95] }, 7))),
        P.cyl(0.05, 0.05, 3.9, DARK, { at: [0, 3.02, 0], rot: [0, 0, Math.PI / 2] }, 7),
      ]
      // The roof: two slopes of striped cloth and a scalloped edge.
      for (let k = 0; k < 8; k++) {
        const x = -1.72 + k * 0.49
        const c = k % 2 ? '#FBF3E6' : cloth
        for (const z of [-1, 1]) one.push(P.box(0.49, 0.05, 1.35, c, { at: [x, 2.72, z * 0.62], rot: [z * 0.45, 0, 0] }), P.cyl(0.245, 0.245, 0.04, c, { at: [x, 2.42, z * 1.22], rot: [Math.PI / 2, 0, 0] }, 10))
      }
      // Crates of fruit, two rows.
      for (let k = 0; k < 8; k++) {
        const x = -1.2 + (k % 4) * 0.8
        const back = k > 3
        const cy = back ? 1.3 : 0.98
        const cz = back ? -0.42 : 0.3
        const c = heaps[(k * 3 + n * 2) % heaps.length]
        one.push(P.box(0.7, 0.18, 0.6, '#C9A27E', { at: [x, cy, cz], rot: [0.12, 0, 0] }))
        for (const [a, b, e] of [[-0.18, 0.1, -0.14], [0.18, 0.1, -0.14], [-0.18, 0.08, 0.14], [0.18, 0.08, 0.14], [0, 0.1, 0], [0, 0.24, -0.02]]) one.push(P.sphere(0.155, c, { at: [x + a, cy + b, cz + e] }, 5))
      }
      // Baskets on the ground, and a paper lantern under the ridge.
      for (const [x, c] of [[-2.3, heaps[(n + 1) % 7]], [2.35, heaps[(n + 4) % 7]]] as const) one.push(P.cyl(0.4, 0.3, 0.42, '#C9A27E', { at: [x, 0.21, 0.5] }, 12), P.sphere(0.36, c, { at: [x, 0.42, 0.5], scale: [1, 0.6, 1] }, 10))
      one.push(P.sphere(0.2, '#F6C84A', { at: [0, 2.6, 0.2], scale: [1, 1.15, 1] }, 10))
      const g = merge(one)
      g.rotateY(yaw).translate(p.x, y, p.z)
      root.add(solid(g, bag))
      const shape = box('market stall', p.x, p.z, 1.85, 1.2, y, y + 3.1, yaw)
      if (bag.collisions.fits(shape)) bag.collisions.add(shape)
    }
  return root
}

/** The falling water's texture: soft white streaks running down a pale blue sheet (it scrolls down: `update`). */
function fallTexture(bag: Bag) {
  const c = document.createElement('canvas')
  c.width = 64
  c.height = 256
  const x = c.getContext('2d')!
  x.fillStyle = '#BFE6FF'
  x.fillRect(0, 0, 64, 256)
  const rand = rng(11)
  for (let i = 0; i < 40; i++) {
    const w = 2 + rand() * 6
    const px = rand() * 64
    const py = rand() * 256
    const len = 40 + rand() * 90
    x.fillStyle = i % 4 ? 'rgba(255,255,255,0.75)' : 'rgba(140,200,240,0.8)'
    for (const dy of [-256, 0, 256]) {
      x.beginPath()
      x.ellipse(px, py + dy, w / 2, len / 2, 0, 0, Math.PI * 2)
      x.fill()
    }
  }
  const tex = bag.add(new CanvasTexture(c))
  tex.wrapS = tex.wrapT = RepeatWrapping
  return tex
}

/** A sheet of falling water `w` wide and `h` tall, its top `out` meters forward (it arcs over the lip, then drops). */
function fallSheet(w: number, h: number, out: number) {
  const g = new PlaneGeometry(w, h, 1, 10)
  const pos = g.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const k = (pos.getY(i) + h / 2) / h // 0 at the foot, 1 at the lip
    pos.setZ(i, out * Math.pow(k, 3) * 1.0 + 0.12 * Math.sin(k * Math.PI))
    // A little wider at the foot, where it spreads.
    pos.setX(i, pos.getX(i) * (1.15 - 0.25 * k))
  }
  g.computeVertexNormals()
  return g
}

/** The three-step waterfall pouring down the hillside next to the road into a pool: three ledges of round mossy rock,
 *  the water arcing over each lip and streaming down (its streaks run), white foam boiling at each foot, ripples
 *  spreading across the pool, ferns, flowers and bushes round it (its spray comes from the drive's particles). Call
 *  `userData.update(t)` every frame. */
export function buildFalls(height: number, bag: Bag) {
  const g = new Group()
  const h = height
  const step = h / 3
  const ROCK = ['#9C93AE', '#8F86A3', '#A99FBC']
  const MOSS = ['#7CC47A', '#5FAE6E', '#93D483']
  const rand = rng(Math.round(h * 10))
  const rock: BufferGeometry[] = []
  const green: BufferGeometry[] = []
  const tiers: { y: number; z: number; w: number }[] = []
  for (let i = 0; i < 3; i++) {
    const w = 7.6 - i * 0.9
    const z = -1.4 - i * 1.0
    const y0 = step * i
    tiers.push({ y: y0, z, w })
    // The ledge's face behind the water, then round boulders along it that break up its edges.
    rock.push(P.rbox(w, step + 0.8, 2.4, 0.9, ROCK[i % 3], { at: [0, y0 + (step + 0.8) / 2, z] }))
    for (const sx of [-1, 1])
      for (let k = 0; k < 3; k++) {
        const r = 0.9 + rand() * 0.7
        const x = sx * (1.6 + k * (w / 2 - 1.4) * 0.5 + rand() * 0.4)
        const y = y0 + step * (0.35 + rand() * 0.6)
        rock.push(P.sphere(r, ROCK[(k + i) % 3], { at: [x, y, z + 0.9 + rand() * 0.3], scale: [1.15, 0.85, 0.8] }, 9))
        // Moss on top of the boulders, and on the ledge's top.
        green.push(P.sphere(r * 0.8, MOSS[(k + i) % 3], { at: [x, y + r * 0.62, z + 0.95], scale: [1.1, 0.35, 0.8] }, 9))
      }
    // Moss in soft lumps along the ledge's top either side of the water.
    for (const sx of [-1, 1]) for (let k = 0; k < 2; k++) green.push(P.sphere(0.9, MOSS[(i + k) % 3], { at: [sx * (1.7 + k * 1.3), y0 + step + 0.75, z + 0.2 - k * 0.3], scale: [1.2, 0.32, 0.9] }, 9))
  }
  // Big boulders round the pool, ferns, bushes and a few pink flowers.
  for (const [x, z, r] of [[-3.2, 1.2, 1.0], [3.1, 0.9, 1.2], [-2.3, 3.5, 0.7], [2.5, 3.3, 0.65], [-3.9, -0.6, 1.3], [4.0, -0.4, 1.1]])
    rock.push(P.sphere(r, ROCK[Math.round(x + z) & 1], { at: [x, r * 0.45, z], scale: [1.2, 0.8, 1] }, 10))
  for (const [x, z] of [[-4.2, 2.3], [4.1, 2.4], [-4.6, 0.5], [4.5, 0.6], [-1.8, 4.1], [1.9, 4.0]])
    for (let k = 0; k < 5; k++) {
      const a = (k - 2) * 0.45
      green.push(P.cone(0.16, 1.4, MOSS[k % 3], { at: [x + Math.sin(a) * 0.4, 0.62, z], rot: [0.3 * Math.cos(k), 0, a] }, 5))
    }
  for (const [x, y, z, r] of [[-3.7, 0.9, 3.0, 0.7], [3.8, 0.9, -1.4, 0.8], [-3.3, step + 0.6, -0.2, 0.6], [3.2, step * 2 + 0.5, -1.2, 0.55]]) green.push(P.sphere(r, MOSS[1], { at: [x, y, z], scale: [1.2, 0.85, 1] }, 9))
  const flowers: BufferGeometry[] = []
  for (const [x, y, z] of [[-3.5, 1.5, 3.1], [-3.9, 1.2, 2.8], [3.9, 1.6, -1.2], [3.5, 1.4, -1.0], [-3.1, step + 1.1, -0.1], [3.0, step * 2 + 0.95, -1.1]])
    flowers.push(P.sphere(0.16, PAL.hotpink, { at: [x, y, z] }, 8), P.sphere(0.07, PAL.gold, { at: [x, y + 0.1, z + 0.08] }, 6))
  g.add(solid(merge(rock), bag), solid(merge(green), bag), solid(merge(flowers), bag))

  // The pool: deep blue at the edge, paler in the middle.
  g.add(solid(merge([P.cyl(3.0, 3.0, 0.3, '#8CCBF0', { at: [0, 0.1, 1.6] }, 24), P.cyl(2.3, 2.3, 0.32, '#B5E2FF', { at: [0.2, 0.11, 1.5] }, 24)]), bag))

  // The falling water: one sheet over each lip, its streaks running down.
  const tex = fallTexture(bag)
  const water = bag.add(new MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.92, depthWrite: false, side: DoubleSide }))
  tiers.forEach((t, i) => {
    const w = 2.3 - i * 0.3
    const sheet = new Mesh(bag.add(fallSheet(w, step + 0.8, 0.5)), water)
    sheet.position.set(0, t.y + (step + 0.8) / 2, t.z + 1.25)
    sheet.renderOrder = 2
    g.add(sheet)
  })
  // Foam boiling at each foot (it puffs up and down), and the ripples spreading over the pool.
  const foam: Group[] = tiers.map((t, i) => {
    const f = solid(merge([-0.7, 0, 0.7].map((x, k) => P.sphere(0.65 - i * 0.08, '#FFFFFF', { at: [x * (1 - i * 0.12), 0, k === 1 ? 0.15 : 0], scale: [1.1, 0.5, 0.8] }, 10))), bag)
    f.position.set(0, i === 0 ? 0.3 : t.y + 1.0, i === 0 ? 1.3 : t.z + 1.45)
    g.add(f)
    return f
  })
  const ripples = [0, 1, 2].map(() => {
    const m = bag.add(new MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.8, depthWrite: false }))
    const r = new Mesh(bag.add(new TorusGeometry(1, 0.05, 4, 32).rotateX(Math.PI / 2)), m)
    r.position.set(0, 0.29, 1.5)
    g.add(r)
    return { r, m }
  })
  g.userData.update = (t: number) => {
    tex.offset.y = (t * 0.9) % 1
    foam.forEach((f, i) => {
      const k = 1 + Math.sin(t * 7 + i * 2) * 0.08
      f.scale.set(k, 2 - k, k)
    })
    ripples.forEach(({ r, m }, i) => {
      const k = (t * 0.45 + i / 3) % 1
      r.scale.setScalar(0.8 + k * 1.9)
      m.opacity = 0.75 * (1 - k)
    })
  }
  return g
}
