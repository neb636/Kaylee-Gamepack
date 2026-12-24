// Her house: a little Keys cottage on stilts. White-trimmed board walls, a silvery tin roof with a painted chute down it,
// shutters, a wide porch, and a small gabled bath house on the left. The front is open like a dollhouse, so everything
// she can play with shows from the beach.
import { Group, type BufferGeometry, type Object3D } from 'three'
import type { Bag } from '../../../../../engine3d/dispose'
import { merge, P, solid, type V3 } from '../../../../../engine3d/geo'
import { BED, COFFEE, FLOOR, LADDER, LOOSE_STEP, PERCH, PORCH, RADIO, RIDGE, ROOF, roofAt, ROOM, SLIDE, SPYGLASS, STAIRS, stepAt, WALL_H, WING, groundAt } from '../layout'

export const TRIM = '#FFFDF8'
export const WOOD = '#EFC9A0'
export const WOOD_DARK = '#D9A877'
const INSIDE = '#FFF4E8'
const OUTSIDE = '#FFD9E6'
const TIN = '#C9E9E4'
const TIN_RIB = '#AEDAD5'
export const MINT = '#8FE3C8'
const T = 0.12

export function buildShell(bag: Bag) {
  const root = new Group()
  const add = (parts: BufferGeometry[], glows = false) => {
    const g = solid(merge(parts), bag, glows)
    root.add(g)
    return g
  }
  const L = ROOM.x1 - WING.x0
  const cx = (ROOM.x1 + WING.x0) / 2

  // ---- the floor: boards along x, a lighter porch, and the stilts with their cross braces ----
  const floor: BufferGeometry[] = []
  const rows = 9
  for (let i = 0; i < rows; i++) {
    const z0 = ROOM.z0, d = (PORCH.z1 - ROOM.z0) / rows
    const porch = z0 + d * (i + 0.5) > 0
    floor.push(P.box(L, 0.14, d - 0.015, porch ? (i % 2 ? '#F6D9BC' : '#F2D2B2') : i % 2 ? '#F0C79E' : '#EBBF94', { at: [cx, FLOOR - 0.07, z0 + d * (i + 0.5)] }))
  }
  floor.push(P.box(L + 0.1, 0.24, 0.1, TRIM, { at: [cx, FLOOR - 0.14, PORCH.z1 + 0.03] }))
  for (const x of [-8.1, -5, -2.4, 0.1, 2.6, 5, 7.1]) {
    for (const z of [-3.9, -0.9, 2]) {
      const g = Math.min(groundAt(x, z), 0.2) - 0.4
      floor.push(P.cyl(0.13, 0.15, FLOOR - g, z > 1 ? '#F7E7DA' : '#D9C3B4', { at: [x, (FLOOR + g) / 2 - 0.05, z] }, 12))
    }
  }
  add(floor)

  // ---- walls: the back, the two ends, the bath house. Boards show as thin shadow lines. ----
  const walls: BufferGeometry[] = []
  const wall = (x0: number, x1: number, z: number, c: string, h = WALL_H) => walls.push(P.box(x1 - x0, h, T, c, { at: [(x0 + x1) / 2, FLOOR + h / 2, z] }))
  wall(ROOM.x0, ROOM.x1, ROOM.z0, INSIDE)
  wall(WING.x0, WING.x1, ROOM.z0, OUTSIDE)
  const side = (x: number, c: string) => {
    walls.push(P.box(T, WALL_H, ROOM.z1 - ROOM.z0, c, { at: [x, FLOOR + WALL_H / 2, (ROOM.z0 + ROOM.z1) / 2] }))
    // The gable above it, up to the ridge.
    walls.push(P.prism([[ROOF.ridgeZ - ROOM.z0, 0], [0, RIDGE - FLOOR - WALL_H], [ROOF.ridgeZ, 0]], T, c, { at: [x, FLOOR + WALL_H, ROOF.ridgeZ], rot: [0, Math.PI / 2, 0] }))
  }
  side(ROOM.x1, '#FFEDE2')
  side(ROOM.x0, '#FFEDE2')
  walls.push(P.box(T, WALL_H, ROOM.z1 - ROOM.z0, OUTSIDE, { at: [WING.x0, FLOOR + WALL_H / 2, (ROOM.z0 + ROOM.z1) / 2] }))
  // The bath house's front (the big wall she paints is laid on it, toys/paint.ts), and its pointed top.
  wall(WING.x0, WING.x1, 0, OUTSIDE)
  const wx = (WING.x0 + WING.x1) / 2
  walls.push(P.prism([[-1.7, 0], [1.7, 0], [0, 1.15]], T, '#FFC4DA', { at: [wx, FLOOR + WALL_H, 0] }))
  // A round window with a flamingo-pink frame in the point, a skirting board, white corners.
  walls.push(P.torus(0.24, 0.05, TRIM, { at: [wx, FLOOR + WALL_H + 0.42, 0.07] }), P.cyl(0.24, 0.24, 0.05, '#BFE9F7', { at: [wx, FLOOR + WALL_H + 0.42, 0.05], rot: [Math.PI / 2, 0, 0] }, 24))
  for (const x of [WING.x0, WING.x1, ROOM.x1]) walls.push(P.box(0.18, WALL_H, 0.18, TRIM, { at: [x, FLOOR + WALL_H / 2, 0] }))
  walls.push(P.box(ROOM.x1 - ROOM.x0 - T, 0.16, 0.05, TRIM, { at: [(ROOM.x0 + ROOM.x1) / 2, FLOOR + 0.08, ROOM.z0 + 0.09] }))
  walls.push(P.box(WING.x1 - WING.x0, 0.2, 0.08, TRIM, { at: [wx, FLOOR + 0.1, 0.08] }))
  // A window over the coffee counter: sky, a sill, mint shutters.
  walls.push(P.box(0.9, 0.8, 0.03, '#BFE9F7', { at: [COFFEE.x, FLOOR + 1.85, ROOM.z0 + 0.07] }), P.box(1.02, 0.07, 0.1, TRIM, { at: [COFFEE.x, FLOOR + 1.42, ROOM.z0 + 0.1] }), P.box(1.02, 0.07, 0.07, TRIM, { at: [COFFEE.x, FLOOR + 2.27, ROOM.z0 + 0.09] }), P.box(0.05, 0.8, 0.05, TRIM, { at: [COFFEE.x, FLOOR + 1.85, ROOM.z0 + 0.09] }))
  for (const s of [-1, 1]) {
    walls.push(P.rbox(0.34, 0.92, 0.05, 0.02, MINT, { at: [COFFEE.x + s * 0.68, FLOOR + 1.85, ROOM.z0 + 0.09] }))
    for (let i = 0; i < 5; i++) walls.push(P.box(0.26, 0.05, 0.02, '#76D0B3', { at: [COFFEE.x + s * 0.68, FLOOR + 1.53 + i * 0.16, ROOM.z0 + 0.12] }))
  }
  add(walls)

  // ---- the tin roof: ribs down the slope, the chute painted on it, a cap along the ridge ----
  const len = (from: number, to: number) => Math.hypot(to - from, (to - from) * ROOF.slope)
  const tilt = Math.atan(ROOF.slope)
  const front: BufferGeometry[] = []
  const flen = len(ROOF.ridgeZ, ROOF.eaveZ)
  const fz = (ROOF.ridgeZ + ROOF.eaveZ) / 2
  const rw = ROOF.x1 - ROOF.x0
  const rx = (ROOF.x0 + ROOF.x1) / 2
  const slab = (w: number, h: number, d: number, c: string, x: number, z: number, up = 0) => P.box(w, h, d, c, { at: [x, roofAt(z) + up, z], rot: [tilt, 0, 0] })
  front.push(slab(rw, 0.08, flen, TIN, rx, fz, -0.05))
  for (let x = ROOF.x0 + 0.05; x <= ROOF.x1; x += 0.52) if (Math.abs(x - SLIDE.x) > SLIDE.w / 2) front.push(slab(0.06, 0.07, flen, TIN_RIB, x, fz, 0.0))
  front.push(P.box(rw + 0.1, 0.16, 0.08, TRIM, { at: [rx, ROOF.eave - 0.09, ROOF.eaveZ + 0.02] }))
  const stripes = ['#FF9CC4', '#FFD98A', '#A9EBD6', '#A9D6FF', '#CDBBFF']
  stripes.forEach((c, i) => front.push(slab(SLIDE.w / 5, 0.03, flen, c, SLIDE.x + (i - 2) * (SLIDE.w / 5), fz, 0.0)))
  for (const s of [-1, 1]) front.push(P.capsule(0.05, flen - 0.1, '#FF7FB4', { at: [SLIDE.x + s * (SLIDE.w / 2 + 0.04), roofAt(fz) + 0.06, fz], rot: [Math.PI / 2 + tilt, 0, 0] }))
  // The chute's lip curls up past the eave, so she takes off.
  front.push(P.rbox(SLIDE.w + 0.16, 0.07, 0.5, 0.03, '#FF9CC4', { at: [SLIDE.x, ROOF.eave - 0.06, ROOF.eaveZ + 0.22], rot: [-0.12, 0, 0] }))
  const roofFront = add(front)
  const back: BufferGeometry[] = []
  back.push(P.box(rw, 0.08, len(ROOF.backZ, ROOF.ridgeZ), TIN, { at: [rx, (RIDGE + ROOF.eave) / 2 - 0.05, (ROOF.backZ + ROOF.ridgeZ) / 2], rot: [-tilt, 0, 0] }))
  back.push(P.cyl(0.11, 0.11, rw + 0.06, TRIM, { at: [rx, RIDGE + 0.01, ROOF.ridgeZ], rot: [0, 0, Math.PI / 2] }, 12))
  // Its inside, seen over the back wall: cream boards and pink beams.
  back.push(P.box(rw - 0.2, 0.03, len(ROOF.backZ, ROOF.ridgeZ) - 0.1, '#FFF3E6', { at: [rx, (RIDGE + ROOF.eave) / 2 - 0.11, (ROOF.backZ + ROOF.ridgeZ) / 2 + 0.03], rot: [-tilt, 0, 0] }))
  for (let x = ROOF.x0 + 0.9; x < ROOF.x1; x += 1.95) back.push(P.box(0.12, 0.12, len(ROOF.backZ, ROOF.ridgeZ) - 0.1, '#FFC4DA', { at: [x, (RIDGE + ROOF.eave) / 2 - 0.16, (ROOF.backZ + ROOF.ridgeZ) / 2 + 0.03], rot: [-tilt, 0, 0] }))
  // The bath house's own little roof, its ridge toward the sea, with a scalloped edge like icing.
  const wt = Math.atan2(1.25, 1.95)
  for (const s of [-1, 1]) back.push(P.box(Math.hypot(1.95, 1.25), 0.09, 5.2, TIN, { at: [wx + s * 0.975, FLOOR + WALL_H + 0.62, -1.95], rot: [0, 0, -s * wt] }))
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const k = (i + 0.5) / 7; back.push(P.cyl(0.13, 0.13, 0.05, TRIM, { at: [wx + s * 1.95 * k, FLOOR + WALL_H + 1.17 - 1.25 * k, 0.66], rot: [Math.PI / 2, 0, 0] }, 14)) }
  const roofBack = add(back)
  for (const r of [roofFront, roofBack]) r.traverse((o) => (o.userData.castShadow = false))
  roofFront.userData.pick = 'roof'

  // ---- the porch: posts, brackets, the railing (a gap for the stairs, and one for the piece she fixes) ----
  const porch: BufferGeometry[] = []
  for (const x of [-4.95, STAIRS.x - 1.05, STAIRS.x + 1.05 + 2.3, ROOM.x1 - 0.1]) {
    porch.push(P.cyl(0.07, 0.08, WALL_H, TRIM, { at: [x, FLOOR + WALL_H / 2, 0.62] }, 12))
    for (const s of [-1, 1]) porch.push(P.torus(0.24, 0.035, TRIM, { at: [x + s * 0.24, FLOOR + WALL_H - 0.24, 0.62], rot: [0, 0, s > 0 ? Math.PI / 2 : 0] }, Math.PI / 2))
  }
  const rails: BufferGeometry[] = []
  const rail = (x0: number, x1: number) => {
    const n = Math.max(1, Math.round((x1 - x0) / 0.24))
    rails.push(P.rbox(x1 - x0, 0.09, 0.12, 0.03, TRIM, { at: [(x0 + x1) / 2, FLOOR + 0.82, PORCH.z1 - 0.06] }), P.box(x1 - x0, 0.06, 0.06, TRIM, { at: [(x0 + x1) / 2, FLOOR + 0.16, PORCH.z1 - 0.06] }))
    for (let i = 0; i <= n; i++) rails.push(P.box(i === 0 || i === n ? 0.1 : 0.045, 0.8, i === 0 || i === n ? 0.1 : 0.045, TRIM, { at: [x0 + ((x1 - x0) * i) / n, FLOOR + 0.42, PORCH.z1 - 0.06] }))
  }
  rail(PORCH.x0 + 0.05, STAIRS.x - STAIRS.w / 2 - 0.05)
  rail(STAIRS.x + STAIRS.w / 2 + 0.05, RAIL_GAP[0])
  rail(RAIL_GAP[1], PORCH.x1 - 0.05)
  /** What stands between the sea and the room: the world takes it away while she plays with something inside. */
  const porchFront = new Group()
  root.add(porchFront)
  porchFront.add(add(porch))
  const railing = add(rails)
  // Stairs: the strings, the steps (one is loose: toys/fix.ts) and a rail down each side.
  const stairs: BufferGeometry[] = []
  for (let i = 0; i < STAIRS.n; i++) if (i !== LOOSE_STEP) stairs.push(stepPart(stepAt(i)))
  const run = Math.hypot(STAIRS.z1 - STAIRS.z0, FLOOR - 0.2)
  for (const s of [-1, 1]) stairs.push(P.box(0.08, 0.2, run, '#F2D2B2', { at: [STAIRS.x + s * (STAIRS.w / 2), (FLOOR + 0.2) / 2 - 0.08, (STAIRS.z0 + STAIRS.z1) / 2], rot: [Math.atan2(FLOOR - 0.2, STAIRS.z1 - STAIRS.z0), 0, 0] }))
  add(stairs)

  // ---- the ladder, the spyglass, the pelican's post ----
  const ladder: BufferGeometry[] = []
  const lh = ROOF.eave - FLOOR + 0.55
  const lean = 0.24
  for (const s of [-1, 1]) ladder.push(P.capsule(0.045, lh, '#FFB37A', { at: [LADDER.x + s * 0.26, FLOOR + lh / 2, LADDER.z - 0.32], rot: [-lean, 0, 0] }))
  for (let i = 0; i < 8; i++) { const k = (i + 0.7) / 8; ladder.push(P.cyl(0.035, 0.035, 0.52, '#FFD3A8', { at: [LADDER.x, FLOOR + lh * k, LADDER.z - 0.32 - (k - 0.5) * lh * Math.tan(lean)], rot: [0, 0, Math.PI / 2] }, 10)) }
  const ladderG = add(ladder, true)
  ladderG.userData.pick = 'ladder'
  const glass = new Group()
  glass.position.set(SPYGLASS[0], roofAt(SPYGLASS[1]) , SPYGLASS[1])
  glass.add(solid(merge([
    ...[0, 2.1, 4.2].map((r) => P.cyl(0.02, 0.025, 0.72, '#D9A877', { at: [Math.sin(r) * 0.13, 0.32, Math.cos(r) * 0.13], rot: [-0.36 * Math.cos(r), 0, 0.36 * Math.sin(r)] }, 8)),
    P.cyl(0.075, 0.1, 0.5, '#FF8FB8', { at: [0, 0.74, 0.03], rot: [Math.PI / 2 - 0.1, 0, 0] }, 18), P.cyl(0.055, 0.055, 0.26, '#FFC83D', { at: [0, 0.71, -0.3], rot: [Math.PI / 2 - 0.1, 0, 0] }, 18), P.torus(0.1, 0.02, '#FFC83D', { at: [0, 0.765, 0.28] }),
  ]), bag))
  glass.userData.pick = 'spyglass'
  root.add(glass)
  add([P.cyl(0.17, 0.2, PERCH.y + 1.6, '#D9C3B4', { at: [PERCH.x, (PERCH.y - 1.6) / 2, PERCH.z] }, 14), P.cyl(0.23, 0.23, 0.08, TRIM, { at: [PERCH.x, PERCH.y - 0.03, PERCH.z] }, 18), P.torus(0.2, 0.035, '#F0D9B8', { at: [PERCH.x, PERCH.y - 0.3, PERCH.z], rot: [Math.PI / 2, 0, 0] })])

  // ---- string lights along the eave (they glow at night), and a wind chime of shells ----
  const wire: BufferGeometry[] = []
  const bulbs: V3[] = []
  const posts = [-4.9, -1.85, 1.2, 4.25, 7.3]
  for (let i = 0; i + 1 < posts.length; i++) for (let j = 0; j < 6; j++) {
    const k = (j + 0.5) / 6
    const x = posts[i] + (posts[i + 1] - posts[i]) * k
    const y = ROOF.eave - 0.2 - 0.3 * 4 * k * (1 - k)
    bulbs.push([x, y, ROOF.eaveZ + 0.02])
    wire.push(P.box((posts[i + 1] - posts[i]) / 6, 0.012, 0.012, '#B7A6C6', { at: [x, y + 0.05, ROOF.eaveZ + 0.02], rot: [0, 0, 0.3 * 4 * (1 - 2 * k) * -0.33] }))
  }
  porchFront.add(add(wire))
  const chime = new Group()
  chime.position.set(-2.3, ROOF.eave - 0.2, 0.7)
  chime.add(solid(merge([P.cyl(0.14, 0.14, 0.03, '#F2D2B2', { at: [0, -0.05, 0] }, 20), ...[0, 1, 2, 3, 4].map((i) => { const t = (i / 5) * Math.PI * 2; return P.sphere(0.045, ['#FFB7CF', '#FFFDF8', '#CDBBFF', '#FFD98A', '#A9EBD6'][i], { at: [Math.sin(t) * 0.1, -0.3 - (i % 2) * 0.12, Math.cos(t) * 0.1], scale: [1, 1.4, 0.5] }) }), ...[0, 1, 2, 3, 4].map((i) => { const t = (i / 5) * Math.PI * 2; return P.box(0.008, 0.26 + (i % 2) * 0.12, 0.008, '#EADFF0', { at: [Math.sin(t) * 0.1, -0.17 - (i % 2) * 0.06, Math.cos(t) * 0.1] }) })]), bag))
  chime.userData.pick = 'chime'
  porchFront.add(chime)

  // ---- the furniture that stays put ----
  const f: BufferGeometry[] = []
  // The coffee counter: mint, with a pale top and two little doors.
  f.push(P.rbox(COFFEE.w, COFFEE.h - 0.06, COFFEE.d - 0.06, 0.04, MINT, { at: [COFFEE.x, FLOOR + (COFFEE.h - 0.06) / 2, COFFEE.z] }), P.rbox(COFFEE.w + 0.1, 0.07, COFFEE.d + 0.06, 0.03, TRIM, { at: [COFFEE.x, FLOOR + COFFEE.h - 0.035, COFFEE.z] }))
  for (const s of [-1, 1]) f.push(P.rbox(0.82, 0.62, 0.03, 0.02, '#A6EDD6', { at: [COFFEE.x + s * 0.46, FLOOR + 0.42, COFFEE.z + COFFEE.d / 2 - 0.02] }), P.sphere(0.035, '#FFC83D', { at: [COFFEE.x + s * 0.12, FLOOR + 0.48, COFFEE.z + COFFEE.d / 2 + 0.01] }, 12))
  // The bed: a white frame with a shell for a headboard, a mattress, a fat pillow.
  f.push(P.rbox(BED.w, 0.24, BED.d, 0.06, TRIM, { at: [BED.x, FLOOR + 0.2, BED.z] }), P.rbox(BED.w - 0.08, 0.24, BED.d - 0.08, 0.1, '#FFF6FB', { at: [BED.x, FLOOR + BED.h - 0.1, BED.z] }))
  f.push(P.cyl(BED.d / 2 + 0.05, BED.d / 2 + 0.05, 0.1, '#FFB7CF', { at: [BED.x + BED.w / 2 + 0.02, FLOOR + 0.62, BED.z], rot: [0, 0, Math.PI / 2], scale: [1, 1, 1] }, 30))
  for (let i = -2; i <= 2; i++) f.push(P.box(0.03, 0.06, 0.95, '#FFD6E5', { at: [BED.x + BED.w / 2 - 0.04, FLOOR + 0.78, BED.z], rot: [Math.PI / 2 + i * 0.42, 0, 0] }))
  f.push(P.rbox(0.42, 0.18, 0.8, 0.09, '#FFFFFF', { at: [BED.x + BED.w / 2 - 0.32, FLOOR + BED.h + 0.08, BED.z], rot: [0, 0, 0.12] }))
  // The radio's little table, and two rugs.
  f.push(P.cyl(0.3, 0.3, 0.05, TRIM, { at: [RADIO.x, FLOOR + RADIO.h - 0.03, RADIO.z] }, 24), P.cyl(0.05, 0.06, RADIO.h - 0.05, WOOD_DARK, { at: [RADIO.x, FLOOR + RADIO.h / 2 - 0.03, RADIO.z] }, 12), P.cyl(0.2, 0.22, 0.05, WOOD_DARK, { at: [RADIO.x, FLOOR + 0.025, RADIO.z] }, 20))
  ;['#CDBBFF', '#FFF1F7', '#A9EBD6', '#FFF1F7'].forEach((c, i) => f.push(P.cyl(RADIO.rug.r - i * 0.14, RADIO.rug.r - i * 0.14, 0.016 + i * 0.003, c, { at: [RADIO.rug.x, FLOOR + 0.008, RADIO.rug.z] }, 32)))
  f.push(P.cyl(0.85, 0.85, 0.016, '#FFD3E3', { at: [-0.6, FLOOR + 0.008, -1.4], scale: [1.5, 1, 0.8] }, 36), P.cyl(0.72, 0.72, 0.02, '#FFEAF2', { at: [-0.6, FLOOR + 0.01, -1.4], scale: [1.5, 1, 0.8] }, 36))
  // A tall plant by the bath house, and one at the porch's end.
  add(f)
  return { root, roofFront, roofBack, ladder: ladderG, glass, chime, bulbs, porchFront, railing }
}
export type Shell = ReturnType<typeof buildShell>

/** The gap in the railing that the loose piece fills. */
export const RAIL_GAP: [number, number] = [1.7, 3.3]
/** One stair. */
export const stepPart = (at: V3) => P.rbox(STAIRS.w - 0.06, 0.09, 0.4, 0.03, '#FBE3CB', { at })
export const pickable = (o: Object3D, id: string) => ((o.userData.pick = id), o)
