// The street: the road, the sidewalk, the row of five shophouses (ตึกแถว, "row building") with Agong's in the middle,
// its folding gates and balcony, electric wires with birds, and the things on the sidewalk to poke.
//
// Agong's shop front is from Dad's photo of the real one (2026-10-19): a cream front, slate-blue folding scissor gates
// (one leaf folds to each side), a brown sign board with the shop's name in white Thai letters, "สงวนโลหะภัณฑ์"
// (Sa-nguan hardware), and its Chinese name 源成 between little red plaques, and a turquoise step along the row with
// yellow steps up at the end.
import { BufferGeometry, CanvasTexture, CatmullRomCurve3, Group, Mesh, MeshToonMaterial, PlaneGeometry, SphereGeometry, SRGBColorSpace, TubeGeometry, Vector3 } from 'three'
import { bake, P, sculpt, solidMix, type V3 } from '../../../../../engine3d/geo'
import { PAL, toon, toonGradient } from '../../../../../engine3d/toon'
import { CHROME, SCOOTER_LAMP, SCOOTER_WHEELS, scooterParts, wheelParts } from '../../../trip/vehicles/locals'
import { DIM } from '../layout'
import { part, poke, scenery, type Kit, leafy } from './kit'

const ROAD = '#CFC8E3'
const WALK = '#EEE7F8'
const CURB = '#D2C4F4'
const AGONG_WALL = '#F6E6CC'
/** The folding gates: blue-grey bars over the dark shop behind them. */
const GATE = '#8592B0'
const GATE_BACK = '#4F5772'
/** The step along the front of the row, turquoise with scuffed white paint on top, and the yellow steps up to it. */
const STEP = '#46C2B4'
const SCUFF = '#E9F7F3'
const STEP_YELLOW = '#E8DC6A'
const SIGN = '#8E5C45'
/** Where she sits in the tuk-tuk: on its back bench, from its center (the cushion's top is 0.98 m up). */
export const TUK_SEAT = { x: -0.5, y: 0.94 }
const SIGN_EDGE = '#5E3B2C'
const GLASS = '#A99BE0'
const LAMP = '#FFF1B8'
/** Bird's scooter paint. */
const SCOOTER_GREY = '#DADDE4'
const POT = '#EBA27E'
const LEAF = '#7FCB8F'
/** Height of the gate opening (the sign board sits above it, below the balcony). */
const SHUT = 2.8
/** The step along the row: height and depth (the pots and the spirit house stand on it). */
export const STEP_H = 0.2
/** Top of the painted sill in Agong's doorway (the step is only this thick there). */
const SILL_TOP = 0.035
const STEP_D = 0.6
/** How far the balcony sticks out over the sidewalk (shallow, so the sign below it still shows). */
const BALCONY = 0.66
/** Half the house front (the pillars' centers), and the shutter's width. */
const HALF = DIM.houseW / 2 - 0.11
const DOOR_W = DIM.right - DIM.left

export interface Street {
  /** Always there: the ground. */
  ground: Group
  /** The tall things that would block the view into the house: neighbors, poles, wires. */
  tall: Group
  /** Low things on the sidewalk (they stay while she's inside). */
  props: Group
  /** Agong's ground-floor front: pillars, the sign board and the gates. */
  front: Group
  /** Its right pillar (lowered with the right wall). */
  frontRight: Group
  /** The upper front wall with the balcony doors (lowered when she's upstairs). */
  upperFront: Group
  /** The balcony and its plant (stay). */
  balcony: Group
  /** Roof, parapet and water tank. */
  roof: Group
}

export function buildStreet(kit: Kit): Street {
  const ground = new Group()
  const tall = new Group()
  const props = new Group()
  const front = new Group()
  const frontRight = new Group()
  const upperFront = new Group()
  const balcony = new Group()
  const roof = new Group()

  // ---- Ground: road, curb, sidewalk, lane dashes ----
  const dashes = Array.from({ length: 9 }, (_, i) => P.box(1.4, 0.01, 0.16, PAL.butter, { at: [-16 + i * 4, 0.005, (DIM.curb + DIM.roadFar) / 2] }))
  ground.add(
    scenery(kit, [P.box(60, 0.1, DIM.roadFar - DIM.curb + 14, ROAD, { at: [0, -0.06, (DIM.curb + DIM.roadFar) / 2 + 7] }), ...dashes]),
    // (The sidewalk stops where the curb starts: with their tops in one plane over each other, the colors flickered.)
    scenery(kit, [P.box(36, 0.16, DIM.curb - 0.14, WALK, { at: [0, -0.07, (DIM.curb - 0.14) / 2] }), P.box(36, 0.16, 0.14, CURB, { at: [0, -0.07, DIM.curb - 0.07] })]),
  )
  // The turquoise step along the whole row. In Agong's doorway it's only a painted sill, so feet don't sink into it.
  const rowHalf = (DIM.row[4] - DIM.row[0]) / 2 + 2.7
  const stepTop = 0.01 + STEP_H
  const side = rowHalf - DOOR_W / 2
  const scuffs = [-12.6, -9.2, -7.4, -4.6, 3.9, 5.2, 8.3, 11.8].map((x, i) => P.box(0.5 + (i % 3) * 0.35, 0.012, 0.18 + (i % 2) * 0.2, SCUFF, { at: [x, stepTop + 0.006, 0.14 + (i % 2) * 0.22] }))
  ground.add(
    scenery(kit, [
      ...[-1, 1].map((s) => P.box(side, STEP_H, STEP_D, STEP, { at: [s * (DOOR_W / 2 + side / 2), 0.01 + STEP_H / 2, STEP_D / 2] })),
      P.box(DOOR_W, 0.025, STEP_D, STEP, { at: [0, 0.0225, STEP_D / 2] }),
      ...scuffs,
      // Yellow steps up at the right end of Agong's front, like the real ones.
      P.box(0.75, STEP_H * 0.66, 0.26, STEP_YELLOW, { at: [DOOR_W / 2 + 0.55, 0.01 + STEP_H * 0.33, STEP_D + 0.13] }),
      P.box(0.75, STEP_H * 0.33, 0.24, STEP_YELLOW, { at: [DOOR_W / 2 + 0.55, 0.01 + STEP_H * 0.165, STEP_D + 0.38] }),
    ]),
  )

  // ---- The neighbors (3 or 4 floors, each its own pastel) ----
  const NEIGHBORS: { x: number; floors: number; wall: string; shutter: string; sign: string }[] = [
    { x: DIM.row[0], floors: 4, wall: '#CFF0E4', shutter: '#B7D8EA', sign: PAL.sky },
    { x: DIM.row[1], floors: 3, wall: '#E3DAFF', shutter: '#C9DDE8', sign: PAL.butter },
    { x: DIM.row[3], floors: 3, wall: '#CDE7FF', shutter: '#D6E6C9', sign: PAL.pink },
    { x: DIM.row[4], floors: 4, wall: '#FFF0B8', shutter: '#C9C3E8', sign: PAL.mint },
  ]
  for (const n of NEIGHBORS) {
    const h = DIM.g0 + (n.floors - 1) * DIM.g1
    const parts = [P.box(5.4 - 0.06, h + 0.6, -DIM.back, n.wall, { at: [n.x, (h + 0.6) / 2, DIM.back / 2] })]
    // Upper floors: two windows and a little balcony ledge each.
    for (let f = 1; f < n.floors; f++) {
      const y = DIM.g0 + (f - 1) * DIM.g1
      for (const dx of [-1.25, 1.25]) parts.push(P.rbox(1.3, 1.4, 0.1, 0.04, GLASS, { at: [n.x + dx, y + 1.5, 0.03] }))
      parts.push(P.box(5.4 - 0.8, 0.1, 0.5, PAL.cream, { at: [n.x, y + 0.6, 0.25] }))
    }
    parts.push(P.box(5.4 - 1.0, 0.5, 0.1, n.sign, { at: [n.x, 3.25, 0.06] }))
    tall.add(scenery(kit, parts))
    // Their shutter (the left one is pokeable).
    const slats = Array.from({ length: 9 }, (_, i) => P.box(5.4 - 0.7, 0.025, 0.02, PAL.ink, { at: [0, 0.3 + i * 0.3, 0.06] }))
    const shutter = [P.box(5.4 - 0.6, 2.9, 0.08, n.shutter, { at: [0, 1.45, 0.02] }), ...slats]
    if (n.x === DIM.row[1]) tall.add(poke(kit, 'neighbor-left', shutter, [n.x, 0, 0]))
    else tall.add(scenery(kit, shutter.map((g) => g.translate(n.x, 0, 0))))
  }
  // The right neighbor's shop awning (pokeable).
  tall.add(
    poke(kit, 'neighbor-right', [P.rbox(4.4, 0.12, 1.1, 0.05, PAL.hotpink, { at: [0, 0, 0.45], rot: [0.28, 0, 0] }), ...[-1.5, 0, 1.5].map((dx) => P.sphere(0.12, PAL.butter, { at: [dx, -0.16, 0.95] }))], [DIM.row[3], 2.75, 0]),
  )

  // ---- Agong's house front: pillars, header, sign board, tube lights, folding gates ----
  front.add(
    scenery(kit, [
      P.box(0.22, DIM.g0, 0.4, AGONG_WALL, { at: [-HALF, DIM.g0 / 2, 0.05] }),
      P.box(DIM.houseW, DIM.g0 - SHUT, 0.4, AGONG_WALL, { at: [0, (DIM.g0 + SHUT) / 2, 0.05] }),
      // A yellow notice taped to the left pillar.
      P.box(0.16, 0.22, 0.01, PAL.butter, { at: [-HALF, 1.55, 0.255] }),
      // The gates' top track.
      P.box(DOOR_W, 0.08, 0.12, GATE_BACK, { at: [0, SHUT - 0.02, 0.1] }),
    ]),
  )
  frontRight.add(scenery(kit, [P.box(0.22, DIM.g0, 0.4, AGONG_WALL, { at: [HALF, DIM.g0 / 2, 0.05] }), P.box(0.16, 0.26, 0.01, '#E6F1FF', { at: [HALF, 1.7, 0.255] })]))
  // The sign board, with the shop's name painted on (a texture on its face).
  const signW = DIM.houseW - 0.5
  const signH = 0.56
  const sign = poke(kit, 'sign', [P.rbox(signW, signH, 0.1, 0.03, SIGN), P.rbox(signW + 0.12, signH + 0.1, 0.06, 0.03, SIGN_EDGE, { at: [0, 0, -0.03] })], [0, SHUT + 0.33, 0.3])
  sign.add(signFace(kit, signW - 0.04, signH - 0.04, 0.051))
  front.add(sign)
  // The folding gates: one leaf each side, meeting in the middle. Each pivots at its outer edge, so folding it open is
  // squashing it toward its side.
  const shutter = poke(kit, 'shutter', [], [0, 0, 0.1])
  for (const s of [-1, 1]) shutter.add(gateLeaf(kit, s))
  front.add(shutter)

  // ---- Upper front: wall around the balcony doors, the doors, the balcony ----
  const U = DIM.g0
  upperFront.add(
    scenery(kit, [
      ...[-1, 1].map((s) => P.box(DIM.houseW / 2 - 1.0, DIM.g1, 0.15, AGONG_WALL, { at: [(s * (DIM.houseW / 2 + 1.0)) / 2, U + DIM.g1 / 2, -0.075] })),
      P.box(2.0, 0.7, 0.15, AGONG_WALL, { at: [0, U + DIM.g1 - 0.35, -0.075] }),
      // The air-conditioner box, like on every shophouse.
      P.rbox(0.8, 0.55, 0.32, 0.05, PAL.cream, { at: [1.85, U + 2.4, 0.18] }),
      P.cyl(0.18, 0.18, 0.04, '#D9D2E8', { at: [1.85, U + 2.4, 0.35], rot: [Math.PI / 2, 0, 0] }),
    ]),
  )
  // The balcony doors (the front room's, so they stay shut).
  upperFront.add(scenery(kit, [-1, 1].flatMap((side) => [P.box(0.98, 2.28, 0.06, '#BFE0F5', { at: [side * 0.5, U + 1.15, -0.075] }), P.box(0.6, 1.4, 0.02, '#E6F4FF', { at: [side * 0.5, U + 1.35, -0.035] })])))
  // Balcony slab + railing.
  const rail: ReturnType<typeof P.box>[] = []
  const bw = DIM.houseW - 0.4
  for (let i = 0; i <= 15; i++) rail.push(P.box(0.05, 0.9, 0.05, PAL.cream, { at: [-bw / 2 + 0.05 + (i * (bw - 0.1)) / 15, U + 0.45, BALCONY - 0.04] }))
  rail.push(P.box(bw, 0.08, 0.1, PAL.cream, { at: [0, U + 0.92, BALCONY - 0.04] }), P.box(0.08, 0.08, BALCONY, PAL.cream, { at: [-bw / 2 + 0.02, U + 0.92, BALCONY / 2] }), P.box(0.08, 0.08, BALCONY, PAL.cream, { at: [bw / 2 - 0.02, U + 0.92, BALCONY / 2] }))
  balcony.add(scenery(kit, [P.box(bw + 0.2, 0.18, BALCONY + 0.04, AGONG_WALL, { at: [0, U - 0.09, BALCONY / 2] })]), scenery(kit, rail))
  balcony.add(leafy(kit, (l) => scenery(kit, [P.cyl(0.18, 0.13, 0.3, POT, { at: [1.9, U + 0.15, 0.36] }), P.sphere(0.24, l.over(LEAF, [1.9, U + 0.45, 0.36], 0.24, { near: true }), { at: [1.9, U + 0.45, 0.36] }), ...[0, 2, 4].map((a) => P.sphere(0.06, PAL.hotpink, { at: [1.9 + Math.cos(a) * 0.18, U + 0.55, 0.36 + Math.sin(a) * 0.18] }))])))

  // ---- Roof: slab, parapet, water tank ----
  roof.add(
    scenery(kit, [
      P.box(DIM.houseW, 0.2, 0.3 - DIM.back, AGONG_WALL, { at: [0, U + DIM.g1 + 0.1, DIM.back / 2 - 0.15] }),
      P.box(DIM.houseW, 0.7, 0.2, AGONG_WALL, { at: [0, U + DIM.g1 + 0.55, -0.1] }),
      P.box(DIM.houseW + 0.2, 0.12, 0.34, PAL.cream, { at: [0, U + DIM.g1 + 0.95, -0.1] }),
      P.cyl(0.55, 0.55, 1.2, PAL.sky, { at: [-1.3, U + DIM.g1 + 0.8, -12] }),
      P.cone(0.58, 0.3, PAL.sky, { at: [-1.3, U + DIM.g1 + 1.55, -12] }),
    ]),
  )

  // ---- Poles, wires and the birds on them ----
  const poles = [-8.1, 8.1]
  tall.add(scenery(kit, poles.map((x) => P.cyl(0.11, 0.14, 7.4, '#D8D2E6', { at: [x, 3.7, 2.35] }))))
  const wireMat = toon(PAL.ink)
  for (const [y0, sag] of [
    [6.6, 0.55],
    [6.3, 0.7],
    [6.0, 0.45],
  ] as const) {
    const pts = [-17, -8.1, 0, 8.1, 17].map((x, i) => new Vector3(x, y0 - (i === 2 ? sag : i % 2 ? 0 : sag * 0.8), 2.35))
    const tube = kit.bag.add(new TubeGeometry(new CatmullRomCurve3(pts), 60, 0.018, 5))
    tall.add(new Mesh(tube, wireMat))
  }
  // Birds sit on the lowest wire near the right pole.
  const birds = poke(kit, 'birds', [], [6.3, 5.75, 2.35])
  ;[-0.55, 0, 0.5].forEach((dx, i) => {
    const b = part(kit, `birds.bird${i}`, [P.sphere(0.13, i === 1 ? PAL.sky : PAL.lavenderDark, { scale: [1.15, 1, 0.9] }), P.sphere(0.085, i === 1 ? PAL.sky : PAL.lavenderDark, { at: [0.11, 0.1, 0] }), P.cone(0.03, 0.08, PAL.gold, { at: [0.2, 0.1, 0], rot: [0, 0, -Math.PI / 2] }), P.sphere(0.02, PAL.ink, { at: [0.15, 0.14, 0.06] })], [dx, 0.12, 0])
    b.rotation.y = i === 1 ? Math.PI : 0
    birds.add(b)
  })
  tall.add(birds)

  // ---- Sidewalk things ----
  props.add(spiritHouse(kit), motorbike(kit), cat(kit), tukTuk(kit))
  // (The spirit house, the basil and the cat stand on the step; the two pots stand in the doorway, on the sill.)
  props.add(
    leafy(kit, (l) => poke(kit, 'pot-left', [P.cyl(0.24, 0.17, 0.42, POT, { at: [0, 0.21, 0] }), P.sphere(0.3, l.over(LEAF, [0, 0.62, 0], 0.3, { near: true }), { at: [0, 0.62, 0] }), ...[0, 1.2, 2.4, 3.6, 4.8].map((a) => P.sphere(0.09, PAL.hotpink, { at: [Math.cos(a) * 0.24, 0.7 + (a % 2) * 0.1, Math.sin(a) * 0.24] }))], [-2.2, SILL_TOP, 0.4])),
    leafy(kit, (l) => poke(kit, 'pot-right', [P.cyl(0.24, 0.17, 0.42, POT, { at: [0, 0.21, 0] }), P.cyl(0.04, 0.05, 0.4, '#B98A6A', { at: [0, 0.6, 0] }), P.sphere(0.34, l.over(LEAF, [0, 0.95, 0], 0.34, { near: true }), { at: [0, 0.95, 0] }), ...[0.5, 2.2, 4].map((a) => P.sphere(0.07, '#D4F07A', { at: [Math.cos(a) * 0.3, 0.95, Math.sin(a) * 0.3] }))], [2.2, SILL_TOP, 0.4])),
    poke(kit, 'basil', [P.cyl(0.2, 0.15, 0.3, POT, { at: [0, 0.15, 0] }), ...[0, 2.1, 4.2].map((a) => P.sphere(0.13, '#6FBF7F', { at: [Math.cos(a) * 0.1, 0.4, Math.sin(a) * 0.1] }))], [-7.0, STEP_H, 0.45]),
  )

  return { ground, tall, props, front, frontRight, upperFront, balcony, roof }
}

/**
 * One leaf of the folding gates (side -1 = left, 1 = right), pivoting at its outer edge: upright channels with the
 * scissor lattice between them in three tiers, top and bottom rails, over a dark panel (the shop behind the gate).
 */
function gateLeaf(kit: Kit, side: number) {
  const w = DOOR_W / 2
  const h = SHUT - 0.06
  const n = 18
  const bay = w / n
  const tier = h / 3
  // u runs from the outer edge (0) to the middle (w).
  const x = (u: number) => -side * u
  const main: BufferGeometry[] = [P.box(w, h, 0.02, GATE_BACK, { at: [x(w / 2), h / 2, -0.05] }), P.box(w, 0.06, 0.06, GATE, { at: [x(w / 2), h - 0.03, 0.01] }), P.box(w, 0.06, 0.06, GATE, { at: [x(w / 2), 0.03, 0.01] })]
  for (let i = 0; i <= n; i++) main.push(P.box(0.04, h, 0.045, GATE, { at: [x(i * bay), h / 2, 0] }))
  // A little gold padlock where the leaves meet (on the left one).
  if (side < 0) main.push(P.rbox(0.09, 0.11, 0.05, 0.02, PAL.gold, { at: [x(w - 0.06), 1.05, 0.05] }))
  const lattice: BufferGeometry[] = []
  const len = Math.hypot(bay, tier)
  const ang = Math.atan2(tier, bay)
  for (let i = 0; i < n; i++)
    for (let t = 0; t < 3; t++) for (const a of [ang, -ang]) lattice.push(P.box(len, 0.026, 0.02, GATE, { at: [x((i + 0.5) * bay), (t + 0.5) * tier, -0.005], rot: [0, 0, a] }))
  const leaf = part(kit, `shutter.${side < 0 ? 'left' : 'right'}`, [], [side * w, 0, 0])
  leaf.add(solidMix(main, lattice, kit.bag))
  return leaf
}

/** The shop's name on its sign board: Thai in big white letters, then its Chinese name between red plaques. */
function signFace(kit: Kit, w: number, h: number, z: number) {
  const W = 2048
  const H = Math.round((W * h) / w)
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')!
  g.fillStyle = SIGN
  g.fillRect(0, 0, W, H)
  // Faint wood grain.
  g.fillStyle = 'rgba(0,0,0,0.06)'
  for (let i = 0; i < 5; i++) g.fillRect(0, H * (0.14 + i * 0.18), W, H * 0.03)
  g.textBaseline = 'middle'
  g.lineJoin = 'round'
  const letters = (text: string, x: number, size: number, font: string) => {
    g.font = `bold ${size}px ${font}`
    g.lineWidth = size * 0.12
    g.strokeStyle = SIGN_EDGE
    g.strokeText(text, x, H * 0.54)
    g.fillStyle = '#FFF3EF'
    g.fillText(text, x, H * 0.54)
    return g.measureText(text).width
  }
  g.textAlign = 'left'
  const thai = 'สงวนโลหะภัณฑ์'
  const thaiFont = 'Thonburi, "Sukhumvit Set", "Noto Sans Thai", Tahoma, sans-serif'
  // Fit the Thai name into the left three quarters.
  g.font = `bold 100px ${thaiFont}`
  const size = Math.min(H * 0.8, (100 * W * 0.7) / g.measureText(thai).width)
  letters(thai, W * 0.03, size, thaiFont)
  // Right of it: plaque, 源, plaque, 成.
  const plaque = (cx: number) => {
    const s = H * 0.5
    g.fillStyle = PAL.gold
    g.fillRect(cx - s / 2 - 6, H * 0.52 - s / 2 - 6, s + 12, s + 12)
    g.fillStyle = '#D9473B'
    g.fillRect(cx - s / 2, H * 0.52 - s / 2, s, s)
  }
  const hanFont = '"PingFang TC", "Heiti TC", "Noto Sans TC", "Microsoft JhengHei", sans-serif'
  g.textAlign = 'center'
  plaque(W * 0.765)
  letters('源', W * 0.835, H * 0.7, hanFont)
  plaque(W * 0.9)
  letters('成', W * 0.962, H * 0.7, hanFont)

  const tex = kit.bag.add(new CanvasTexture(c))
  tex.colorSpace = SRGBColorSpace
  tex.anisotropy = 4
  const mesh = new Mesh(kit.bag.add(new PlaneGeometry(w, h)), kit.bag.add(new MeshToonMaterial({ map: tex, gradientMap: toonGradient() })))
  mesh.position.z = z
  return mesh
}

/** A Thai spirit house on its pillar, with marigolds and a little red drink. It faces the street. */
function spiritHouse(kit: Kit) {
  const g = poke(
    kit,
    'spirit-house',
    [
      P.cyl(0.11, 0.14, 1.15, PAL.cream, { at: [0, 0.575, 0] }),
      P.rbox(0.7, 0.07, 0.6, 0.02, PAL.cream, { at: [0, 1.17, 0] }),
      P.rbox(0.42, 0.36, 0.36, 0.03, PAL.gold, { at: [0, 1.38, 0] }),
      P.box(0.16, 0.22, 0.02, '#D9534F', { at: [0, 1.32, 0.18] }),
      P.cone(0.36, 0.28, '#E2525C', { at: [0, 1.7, 0], rot: [0, Math.PI / 4, 0] }, 4),
      P.cone(0.2, 0.3, PAL.gold, { at: [0, 1.95, 0], rot: [0, Math.PI / 4, 0] }, 4),
      P.cone(0.025, 0.18, PAL.gold, { at: [0, 2.17, 0] }),
      P.torus(0.12, 0.03, '#FF9F45', { at: [-0.2, 1.24, 0.22], rot: [Math.PI / 2, 0, 0] }),
      P.cyl(0.035, 0.035, 0.12, '#E2525C', { at: [0.22, 1.26, 0.2] }),
      P.cyl(0.006, 0.006, 0.2, '#B98A6A', { at: [0.05, 1.3, 0.24] }),
    ],
    [4.3, STEP_H, 0.5],
  )
  return g
}

/** A parked motorbike: the same step-through scooter the Nan roads have (trip/vehicles/locals.ts), Bird's, in light
 *  grey (no basket), on its kickstand, with his helmet hung on the handlebar. Built facing +z and turned to face +x. It beeps, and she can sit on it. */
function motorbike(kit: Kit) {
  const W = SCOOTER_WHEELS
  const g = poke(
    kit,
    'motorbike',
    [
      // (Bird's: light grey, a dark seat, no basket.)
      ...scooterParts(0, { basket: false, paint: [SCOOTER_GREY, '#B3B8C4'] }),
      ...wheelParts(W.r, CHROME, 5, [0, W.r, W.front]),
      ...wheelParts(W.r, CHROME, 5, [0, W.r, W.rear]),
      // The kickstand, down on the far side.
      P.cyl(0.02, 0.02, 0.36, '#3E3849', { at: [0.2, 0.17, -0.15], rot: [0.35, 0, -0.5] }),
      // His slate-blue helmet hung on the handlebar's far end.
      P.cyl(0.012, 0.012, 0.16, PAL.ink, { at: [0.36, 1.24, 0.38] }),
      bake(new SphereGeometry(0.14, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), '#6F86B8', { at: [0.38, 1.12, 0.38], rot: [Math.PI, 0, 0.2] }),
      P.torus(0.13, 0.02, PAL.cream, { at: [0.38, 1.1, 0.38], rot: [Math.PI / 2, 0.2, 0] }),
    ],
    [-4.5, 0, 1.7],
    { rotY: Math.PI / 2 },
  )
  g.add(part(kit, 'motorbike.light', [P.sphere(0.085, LAMP, { scale: [1.2, 1, 0.5] })], SCOOTER_LAMP))
  return g
}

/** A sleepy ginger tabby curled in a loaf on the step, tail wrapped round her paws, eyes shut. Poked, she lifts her
 *  head, opens her eyes, and stretches long. Built facing +x round her middle, then turned to face the street. */
function cat(kit: Kit) {
  const FUR = '#FFB677'
  const STRIPE = '#E98A45'
  const CREAM = '#FFF1DC'
  const EAR = '#FFB8C8'
  const g = poke(kit, 'cat', [], [6.4, STEP_H, 0.55], { rotY: -2.3 })
  // The loaf: a long round body flat underneath, haunches a little higher at the back.
  const BODY = { y: 0.17, rx: 0.34, ry: 0.17, rz: 0.22 }
  const loaf = sculpt(FUR, 22, (p) => {
    p.y = Math.max(p.y, -0.78)
    if (p.x < 0) p.y *= 1 + -p.x * 0.12
  }, { at: [0, BODY.y, 0], scale: [BODY.rx, BODY.ry, BODY.rz] })
  // Tabby stripes over her back: rings round the body where it's that wide.
  const stripes = [-0.22, -0.12, -0.02].map((x) => {
    const k = Math.sqrt(1 - (x / BODY.rx) ** 2) * 1.03
    return P.torus(1, 0.035, STRIPE, { at: [x, BODY.y, 0], rot: [0, Math.PI / 2, 0], scale: [BODY.rz * k, BODY.ry * k * 1.05, 0.28] }, Math.PI)
  })
  const body = part(
    kit,
    'cat.body',
    [
      loaf,
      ...stripes,
      // Her cream chest and the two front paws tucked under it.
      P.sphere(0.13, CREAM, { at: [0.2, 0.15, 0], scale: [0.9, 0.95, 1.25] }, 14),
      ...[-1, 1].map((s) => P.sphere(0.055, CREAM, { at: [0.32, 0.04, s * 0.07], scale: [1.4, 0.7, 1] }, 10)),
    ],
    [0, 0, 0],
  )
  // The head, resting low on her paws: round with fat cheeks, a cream muzzle, a pink nose, pointy ears.
  const head = part(
    kit,
    'cat.head',
    [
      P.sphere(0.15, FUR, { scale: [0.95, 0.86, 1.08] }, 18),
      ...[-1, 1].map((s) => P.sphere(0.05, CREAM, { at: [0.115, -0.05, s * 0.035] }, 10)),
      P.sphere(0.022, '#FF7FA8', { at: [0.155, -0.015, 0], scale: [0.8, 0.8, 1.2] }, 8),
      ...[-1, 1].flatMap((s) => [
        P.cone(0.065, 0.12, FUR, { at: [-0.01, 0.13, s * 0.085], rot: [s * 0.4, 0, 0] }, 10),
        P.cone(0.04, 0.08, EAR, { at: [0.015, 0.125, s * 0.08], rot: [s * 0.4, 0, 0] }, 8),
        P.sphere(0.03, '#FFA3B8', { at: [0.11, -0.025, s * 0.095] }, 8),
      ]),
      // Three stripes on her forehead.
      ...[-0.035, 0, 0.035].map((z) => P.box(0.06, 0.012, 0.016, STRIPE, { at: [0.06, 0.115, z], rot: [0, 0, -0.5] })),
    ],
    [0.3, 0.24, 0],
  )
  // Her eyes: shut (two little sleepy curves) until she's poked, then open, big and shiny.
  const shut = part(kit, 'cat.eyesShut', [-1, 1].map((s) => P.torus(0.028, 0.008, PAL.ink, { at: [0.137, 0.02, s * 0.058], rot: [0, Math.PI / 2 + s * 0.35, Math.PI] }, Math.PI)), [0, 0, 0], false)
  const open = part(kit, 'cat.eyesOpen', [-1, 1].flatMap((s) => [P.sphere(0.03, PAL.ink, { at: [0.128, 0.025, s * 0.058], scale: [0.6, 1.2, 1] }, 10), P.sphere(0.01, '#FFFFFF', { at: [0.148, 0.04, s * 0.064] }, 6)]), [0, 0, 0], false)
  open.visible = false
  head.add(shut, open)
  body.add(head)
  // The tail, curled along the floor round her front (toward the street) to her paws, its tip a little darker.
  const curve = new CatmullRomCurve3([[0, 0, 0], [0.02, -0.01, -0.15], [0.2, -0.015, -0.25], [0.42, -0.015, -0.25], [0.56, -0.01, -0.17]].map(([x, y, z]) => new Vector3(x, y, z)))
  const tail = part(kit, 'cat.tail', [bake(new TubeGeometry(curve, 24, 0.038, 8), FUR), P.sphere(0.04, STRIPE, { at: [0.56, -0.01, -0.17] }, 10)], [-0.32, 0.05, 0])
  g.add(body, tail)
  return g
}

/** The tuk-tuk that brought her (parked on the road after the arrival). Faces +x. Open sides: she rides on the back
 *  bench (`TUK_SEAT`), under a roof high enough for her horn. */
function tukTuk(kit: Kit) {
  const wheel = (at: V3) => P.torus(0.2, 0.08, PAL.ink, { at })
  return poke(
    kit,
    'tuk-tuk',
    [
      wheel([0.85, 0.28, 0]),
      wheel([-0.6, 0.28, -0.55]),
      wheel([-0.6, 0.28, 0.55]),
      P.rbox(2.1, 0.5, 1.2, 0.12, PAL.sky, { at: [0, 0.62, 0] }),
      P.rbox(0.7, 0.55, 0.9, 0.12, '#FF7FA8', { at: [0.75, 1.1, 0] }),
      // The passenger bench: a cushion and a backrest at the back.
      P.rbox(0.75, 0.12, 1.15, 0.05, PAL.lavender, { at: [-0.5, 0.92, 0] }),
      P.rbox(0.16, 0.6, 1.15, 0.06, PAL.lavender, { at: [-0.95, 1.2, 0] }),
      P.rbox(2.3, 0.12, 1.4, 0.06, PAL.hotpink, { at: [-0.1, 2.15, 0] }),
      ...[
        [1.05, 0.62],
        [1.05, -0.62],
        [-1.1, 0.62],
        [-1.1, -0.62],
      ].map(([x, z]) => P.cyl(0.035, 0.035, 1.15, PAL.cream, { at: [x, 1.55, z] })),
      P.sphere(0.1, PAL.butter, { at: [1.12, 0.75, 0], scale: [0.5, 1, 1] }),
    ],
    [9.8, 0, 3.95],
  )
}
