// The truck ride's scenery, all from the real place (visitors' photos, satellite pictures): the parking lot with its
// painted bays, cones and parked cars; the waiting shelter with its plank deck, cream posts, fringe of dry palm leaves,
// round rattan lamps and the sunset painted on the gift shop's wall; the red-roofed huts and the solar panels by the
// hairpin; and at the top the long pavilion with two trees growing through it, the striped barrier, the cafe's sign and
// the stone path on to it. Round the land: the sea to the west with its rock islands, and hills going up to the east.
//
// Everything solid goes into the collision index, and the truck's way out of the lot is reserved in it
// (docs/collisions.md). The words on the wall and the sign are canvas text, never generated pictures.
import { BufferAttribute, BufferGeometry, CanvasTexture, Color, Group, Matrix4, Mesh, MeshToonMaterial, PlaneGeometry, Quaternion, SRGBColorSpace, Vector3 } from 'three'
import { box, disc } from '../../../../../engine3d/collisions'
import type { Bag } from '../../../../../engine3d/dispose'
import { hazy } from '../../../../../engine3d/far'
import { forestKinds, instancePlants, type Placed, type PlantKinds } from '../../../../../engine3d/forest'
import { merge, P, solid } from '../../../../../engine3d/geo'
import { fbm } from '../../../../../engine3d/noise'
import { toonGradient } from '../../../../../engine3d/toon'
import { Water } from '../../../../../engine3d/water'
import type { HeightField } from '../../../trip/road/build'
import type { Road } from '../../../trip/road/road'
import { tower } from '../bay/scenery'
import { boulder } from '../chang/nature'
import { COAST_X, exitRoad, HOUSE, HUTS, land, LOT, LOT_Y, ROWS, SHELTER, SOLAR, topOf } from './layout'

const PLANK = ['#A87B5A', '#9C7050', '#B38663']
const CREAM = '#F4EAD2'
const OSB = '#DDBB84'
const TIN = '#A9AEB8'
const TIN_DARK = '#8D929E'
const FRINGE = ['#B08A58', '#9C7848', '#C29C68']
const RATTAN = '#E2B878'
const SLAT = '#9A5A3E'
const ASPHALT = '#B4B1BA'
const GRAVEL = '#C6C2BC'
const PAINT = '#FBFAFD'
const LEAF = ['#5FA855', '#74BA5E', '#4E9650']
const STONE = '#E2DDD2'
/** The cafe's sign, on the far side of the pavilion (local to it). */
const SIGN = { x: 8.6, z: 4.6, yaw: -0.85 }

export interface RideSet {
  root: Group
  water: Water
  /** The rattan lamps (a tap: they swing). */
  lamps: Group[]
  /** The cafe's sign at the top. */
  sign: Vector3
  mural: Vector3
}

/** Parts built round the origin, turned to `yaw` and moved. */
const place = (parts: BufferGeometry[], x: number, y: number, z: number, yaw = 0) =>
  merge(parts).applyMatrix4(new Matrix4().makeRotationY(yaw).setPosition(x, y, z))

/** A flat picture (canvas) facing +z, `w` by `h` meters. Nothing without a page (the collision checks). */
function picture(bag: Bag, w: number, h: number, px: number, draw: (g: CanvasRenderingContext2D, W: number, H: number) => void) {
  const root = new Group()
  if (typeof document === 'undefined') return root
  const c = document.createElement('canvas')
  c.width = Math.round(w * px)
  c.height = Math.round(h * px)
  draw(c.getContext('2d')!, c.width, c.height)
  const tex = bag.add(new CanvasTexture(c))
  tex.colorSpace = SRGBColorSpace
  tex.anisotropy = 8
  root.add(new Mesh(bag.add(new PlaneGeometry(w, h)), bag.add(new MeshToonMaterial({ map: tex, gradientMap: toonGradient() }))))
  return root
}

/** The gift shop's wall: a coral half sun going down into a band of turquoise. */
function mural(g: CanvasRenderingContext2D, W: number, H: number) {
  g.fillStyle = '#FBF8F2'
  g.fillRect(0, 0, W, H)
  const cx = W * 0.5
  const base = H * 0.8
  const sun = g.createLinearGradient(0, H * 0.08, 0, base)
  sun.addColorStop(0, '#FF9A7E')
  sun.addColorStop(1, '#FFD9B0')
  g.fillStyle = sun
  g.beginPath()
  g.arc(cx, base, H * 0.68, Math.PI, 0)
  g.fill()
  const sea = g.createLinearGradient(0, base - H * 0.12, 0, H)
  sea.addColorStop(0, 'rgba(160,226,214,0)')
  sea.addColorStop(0.35, '#8EDCD0')
  sea.addColorStop(1, '#4FC0BE')
  g.fillStyle = sea
  g.fillRect(0, base - H * 0.12, W, H)
  g.fillStyle = '#2E2A33'
  g.textAlign = 'center'
  g.font = `600 ${H * 0.115}px "Avenir Next", "Helvetica Neue", sans-serif`
  g.fillText('I find my happiness', cx, H * 0.5)
  g.fillText('where the sun shines.', cx, H * 0.65)
}

/** The cafe's sign: a red sun in a half round of yellow sky, navy islands on a blue sea. */
function cafeSign(g: CanvasRenderingContext2D, W: number, H: number) {
  g.fillStyle = '#FFFFFF'
  g.fillRect(0, 0, W, H)
  const cx = W / 2
  const y = H * 0.5
  const R = W * 0.36
  g.save()
  g.beginPath()
  g.arc(cx, y, R, 0, Math.PI * 2)
  g.clip()
  g.fillStyle = '#FFD45C'
  g.fillRect(0, 0, W, H)
  g.fillStyle = '#F0564A'
  g.beginPath()
  g.arc(cx, y - R * 0.28, R * 0.3, 0, Math.PI * 2)
  g.fill()
  g.fillStyle = '#FFFFFF'
  for (const [dx, dy, r] of [[-0.55, -0.42, 0.13], [-0.38, -0.46, 0.17], [-0.22, -0.4, 0.11], [0.42, -0.6, 0.12], [0.58, -0.56, 0.15]]) {
    g.beginPath()
    g.arc(cx + dx * R, y + dy * R, r * R, 0, Math.PI * 2)
    g.fill()
  }
  g.fillStyle = '#22386B'
  for (const [dx, w, h] of [[-0.62, 0.34, 0.5], [-0.3, 0.24, 0.3], [0.36, 0.3, 0.38], [0.7, 0.36, 0.56]]) {
    g.beginPath()
    g.ellipse(cx + dx * R, y + R * 0.12, w * R * 0.5, h * R, 0, Math.PI, 0)
    g.fill()
  }
  g.fillStyle = '#3E8FD6'
  g.fillRect(0, y + R * 0.1, W, H)
  g.restore()
  g.strokeStyle = '#FFFFFF'
  g.lineWidth = H * 0.012
  for (const [dx, dy, l] of [[-0.4, 0.28, 0.4], [0.2, 0.24, 0.3], [-0.1, 0.44, 0.5], [0.3, 0.56, 0.3]]) {
    g.beginPath()
    g.moveTo(cx + (dx - l / 2) * R, y + dy * R)
    g.lineTo(cx + (dx + l / 2) * R, y + dy * R)
    g.stroke()
  }
  // (The sea stops in a straight line under the words.)
  g.fillStyle = '#FFFFFF'
  g.fillRect(0, y + R * 0.68, W, H)
  g.fillStyle = '#22386B'
  g.textAlign = 'center'
  g.font = `800 ${H * 0.105}px "Avenir Next", "Helvetica Neue", sans-serif`
  g.fillText('KHAOTHONG HILL', cx, H * 0.85)
  g.font = `600 ${H * 0.07}px "Thonburi", "Noto Sans Thai", sans-serif`
  g.fillText('เขาทอง ฮิลล์', cx, H * 0.94)
}

/** An open waiting pavilion, `w` along x and `d` deep, its long open side to +z: a plank deck, cream posts with braces,
 *  a chipboard ceiling under a corrugated roof, a fringe of dry palm leaves, benches along the back. */
function pavilion(w: number, d: number, seed: number): BufferGeometry[] {
  const out: BufferGeometry[] = []
  const n = Math.round(w / 0.5)
  for (let i = 0; i < n; i++) out.push(P.box(w / n - 0.03, 0.14, d, PLANK[(i * 7 + seed) % 3], { at: [-w / 2 + ((i + 0.5) * w) / n, 0.13, 0] }))
  const bays = Math.max(2, Math.round(w / 4.2))
  const H = 3.15
  for (let i = 0; i <= bays; i++) {
    const x = -w / 2 + 0.15 + (i * (w - 0.3)) / bays
    for (const z of [d / 2 - 0.2, -d / 2 + 0.2]) {
      out.push(P.box(0.17, H, 0.17, CREAM, { at: [x, H / 2 + 0.1, z] }))
      for (const s of [-1, 1]) if (i + s >= 0 && i + s <= bays) out.push(P.box(0.1, 0.95, 0.1, CREAM, { at: [x + s * 0.32, H - 0.27, z], rot: [0, 0, -s * 0.8] }))
    }
    out.push(P.box(0.14, 0.18, d, CREAM, { at: [x, H + 0.05, 0] }))
  }
  for (const z of [d / 2 - 0.2, -d / 2 + 0.2]) out.push(P.box(w, 0.2, 0.15, CREAM, { at: [0, H + 0.14, z] }))
  out.push(P.box(w + 0.5, 0.06, d + 0.6, OSB, { at: [0, H + 0.28, 0] }))
  // The roof: ridges of tin running front to back, a little higher in front.
  const m = Math.round(w / 0.55)
  for (let i = 0; i < m; i++) out.push(P.box((w + 1) / m, i % 2 ? 0.1 : 0.16, d + 1.3, i % 2 ? TIN_DARK : TIN, { at: [-(w + 1) / 2 + ((i + 0.5) * (w + 1)) / m, H + 0.4, 0.1], rot: [-0.05, 0, 0] }))
  // The fringe hanging from its front edge.
  const f = Math.round(w / 0.32)
  for (let i = 0; i < f; i++) {
    const k = Math.abs(Math.sin(i * 12.9 + seed))
    out.push(P.cone(0.21, 0.5 + k * 0.3, FRINGE[i % 3], { at: [-(w + 0.8) / 2 + ((i + 0.5) * (w + 0.8)) / f, H + 0.16 - k * 0.08, d / 2 + 0.62], rot: [Math.PI, 0, (k - 0.5) * 0.3], scale: [1, 1, 0.45] }, 5))
  }
  return out
}
const bench = (x: number, z: number, w: number, yaw = 0) =>
  place([P.rbox(w, 0.09, 0.5, 0.03, PLANK[2], { at: [0, 0.5, 0] }), ...[-1, 1].flatMap((s) => [P.box(0.1, 0.46, 0.44, CREAM, { at: [s * (w / 2 - 0.2), 0.23, 0] })])], x, 0.2, z, yaw)

/** A round rattan lamp on its cord (its top at the origin, so it swings from there). */
function lamp(bag: Bag) {
  const g = solid(merge([P.cyl(0.015, 0.015, 0.5, '#5E5468', { at: [0, -0.25, 0] }, 5), P.sphere(0.3, RATTAN, { at: [0, -0.74, 0], scale: [1, 0.86, 1] }, 12), P.torus(0.3, 0.03, '#C99550', { at: [0, -0.74, 0], rot: [Math.PI / 2, 0, 0] }), P.torus(0.21, 0.03, '#C99550', { at: [0, -0.58, 0], rot: [Math.PI / 2, 0, 0] }), P.torus(0.21, 0.03, '#C99550', { at: [0, -0.9, 0], rot: [Math.PI / 2, 0, 0] })]), bag)
  return g
}

/** A parked car facing -z: an SUV, or the bright blue pickup. */
function parked(x: number, z: number, color: string, pickup: boolean): BufferGeometry {
  const glass = '#5B6474'
  const parts = [
    P.rbox(1.72, 0.66, 4.2, 0.2, color, { at: [0, 0.74, 0] }),
    P.box(1.6, 0.2, 4.0, '#3E3A46', { at: [0, 0.42, 0] }),
    P.rbox(1.52, 0.72, pickup ? 1.6 : 2.7, 0.24, color, { at: [0, 1.32, pickup ? -0.35 : 0.4] }),
    P.rbox(1.55, 0.42, pickup ? 1.3 : 2.4, 0.12, glass, { at: [0, 1.32, pickup ? -0.35 : 0.4] }),
    P.rbox(1.3, 0.44, pickup ? 1.66 : 2.76, 0.12, glass, { at: [0, 1.32, pickup ? -0.35 : 0.4] }),
    P.box(1.5, 0.1, 0.06, '#E6E8EE', { at: [0, 0.8, -2.1] }),
    ...[-1, 1].flatMap((s) => [
      P.rbox(0.34, 0.18, 0.08, 0.04, '#FFF6D8', { at: [s * 0.62, 0.88, -2.08] }),
      P.rbox(0.18, 0.26, 0.08, 0.04, '#E8483F', { at: [s * 0.72, 0.9, 2.08] }),
      ...[-1.3, 1.3].map((dz) => P.cyl(0.34, 0.34, 0.24, '#39343F', { at: [s * 0.78, 0.34, dz], rot: [0, 0, Math.PI / 2] }, 14)),
      ...[-1.3, 1.3].map((dz) => P.cyl(0.19, 0.19, 0.26, '#DDE1EA', { at: [s * 0.78, 0.34, dz], rot: [0, 0, Math.PI / 2] }, 10)),
    ]),
  ]
  if (pickup) parts.push(P.box(1.36, 0.06, 1.5, '#4A4656', { at: [0, 1.08, 1.25] }))
  return place(parts, x, LOT_Y, z)
}

export function buildRideSet(road: Road, field: HeightField, bag: Bag): RideSet {
  const root = new Group()
  const solids = bag.collisions
  const Y = LOT_Y
  const plants = new Map<keyof PlantKinds, Placed[]>()
  const K = forestKinds()
  const plant = (id: keyof PlantKinds, x: number, y: number, z: number, k: number, trunk = 0.4) => {
    const list = plants.get(id) ?? []
    const c = new Color(K[id].colors[Math.floor(Math.abs(Math.sin(x * 7 + z)) * K[id].colors.length)])
    list.push({ m: new Matrix4().compose(new Vector3(x, y - 0.1, z), new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), x * 3 + z), new Vector3(k, k, k)), c })
    plants.set(id, list)
    if (trunk) solids.add(disc(id, x, z, trunk * k, y, y + 3))
  }

  // ---------------------------------------------------------------- the parking lot
  const W = LOT.x1 - LOT.x0
  const D = LOT.z1 - LOT.z0
  const flat: BufferGeometry[] = [
    P.box(W, 0.1, D, ASPHALT, { at: [(LOT.x0 + LOT.x1) / 2, Y - 0.03, (LOT.z0 + LOT.z1) / 2] }),
    // Out to the coast road, and down to the hill's road.
    P.box(9, 0.1, 13, ASPHALT, { at: [LOT.x0 - 2.5, Y - 0.034, -19] }),
    P.box(9.5, 0.1, 9, ASPHALT, { at: [0.6, Y - 0.036, -4.5] }),
    // The coast road: dark, with white edges and a yellow middle.
    P.box(8, 0.1, 380, '#7A7686', { at: [COAST_X, Y - 0.028, -10] }),
    ...[-3.5, 3.5].map((x) => P.box(0.18, 0.1, 380, PAINT, { at: [COAST_X + x, Y - 0.022, -10] })),
    ...Array.from({ length: 63 }, (_, i) => P.box(0.18, 0.1, 3, '#FFC93C', { at: [COAST_X, Y - 0.022, -196 + i * 6] })),
  ]
  for (const row of ROWS) {
    const [a, b] = [Math.min(...row.x) - 1.5, Math.max(...row.x) + 1.5]
    for (let x = a; x <= b + 0.1; x += 3) flat.push(P.box(0.12, 0.1, 5.2, PAINT, { at: [x, Y - 0.016, row.z] }))
  }
  root.add(solid(merge(flat), bag, false))

  const cars: BufferGeometry[] = []
  const paint = ['#F4F4F8', '#D9DCE4', '#FBFAFD', '#2F86E0', '#C9CDD8', '#FBFAFD', '#8E94A3', '#F4F4F8', '#E9E4DA']
  let n = 0
  for (const row of ROWS) for (const x of row.x) {
    const c = paint[n++ % paint.length]
    cars.push(parked(x, row.z, c, c === '#2F86E0'))
    solids.add(box('parked car', x, row.z, 0.9, 2.15, Y, Y + 1.7))
  }
  root.add(solid(merge(cars), bag))

  // Cones along the way out, and the stone kerb round a bed of gravel with slim leaning trees.
  const bits: BufferGeometry[] = []
  for (let i = 0; i < 6; i++) {
    const [x, z] = [3.4, -25.6 + i * 2.9]
    bits.push(place([P.box(0.42, 0.05, 0.42, '#3E3A46', { at: [0, 0.03, 0] }), P.cone(0.17, 0.62, '#FF7A33', { at: [0, 0.36, 0] }, 10), P.cyl(0.095, 0.12, 0.13, PAINT, { at: [0, 0.38, 0] }, 10)], x, Y, z))
    solids.add(disc('cone', x, z, 0.2, Y, Y + 0.7))
  }
  const bed = { x: 25.6, z: -32 }
  bits.push(P.cyl(2.5, 2.5, 0.2, STONE, { at: [bed.x, Y + 0.08, bed.z], scale: [1.35, 1, 0.75] }, 24), P.cyl(2.3, 2.3, 0.2, '#A5A2A8', { at: [bed.x, Y + 0.11, bed.z], scale: [1.35, 1, 0.72] }, 24))
  solids.add(disc('gravel bed', bed.x, bed.z, 2.2, Y, Y + 0.3))
  for (const [dx, lean] of [[-1.7, 0.16], [0.2, -0.12], [1.8, 0.2]]) {
    bits.push(P.cyl(0.07, 0.11, 3.6, '#8E7258', { at: [bed.x + dx + lean, Y + 1.8, bed.z], rot: [0, 0, -lean * 0.55] }, 6))
    for (let i = 0; i < 4; i++) bits.push(P.sphere(0.62, LEAF[i % 3], { at: [bed.x + dx + lean * 2 + Math.sin(i * 2.2) * 0.5, Y + 3.6 + (i % 2) * 0.45, bed.z + Math.cos(i * 2.2) * 0.45], scale: [1, 0.75, 1] }, 8))
  }

  // The shelter along the north side, with the gift shop's painted wall behind its right half.
  const S = SHELTER
  bits.push(place([...pavilion(S.w, S.d, 3), bench(-6.5, -1.9, 4), bench(-1.6, -1.9, 3.4), bench(4.2, -1.6, 2.4), bench(8.6, -1.6, 2.4)], S.x, Y, S.z))
  // The shop: white walls, wood-framed windows, and red-brown slats at the far left.
  bits.push(place([
    P.box(12.4, 3.1, 0.2, '#FBF8F2', { at: [4.9, 1.75, -S.d / 2 + 0.35] }),
    ...[-6.2, -8.6].flatMap((x) => [P.box(2.2, 2.3, 0.1, '#8A5A3C', { at: [x + 0.4, 1.5, -S.d / 2 + 0.35] }), P.box(0.92, 2.0, 0.12, '#CFE4EA', { at: [x - 0.1, 1.5, -S.d / 2 + 0.37] }), P.box(0.92, 2.0, 0.12, '#CFE4EA', { at: [x + 0.9, 1.5, -S.d / 2 + 0.37] })]),
    ...Array.from({ length: 9 }, (_, i) => P.box(0.14, 2.9, 0.1, SLAT, { at: [-4.6 + i * 0.32, 1.65, -S.d / 2 + 0.35] })),
    P.box(S.w - 0.4, 0.3, 0.24, CREAM, { at: [0, 3.2, -S.d / 2 + 0.33] }),
  ], S.x, Y, S.z))
  solids.add(box('waiting shelter', S.x, S.z, S.w / 2, S.d / 2, Y, Y + 3.8))
  const wall = picture(bag, 7.4, 2.75, 128, mural)
  const muralAt = new Vector3(S.x + 5.6, Y + 1.78, S.z - S.d / 2 + 0.47)
  wall.position.copy(muralAt)
  root.add(wall)
  const lamps: Group[] = []
  const hang = (x: number, y: number, z: number) => {
    const l = lamp(bag)
    l.position.set(x, y, z)
    l.userData.pick = `lamp:${lamps.length}`
    root.add(l)
    lamps.push(l)
  }
  for (const x of [-7.6, -2.6, 2.4, 7.4]) hang(S.x + x, Y + 3.38, S.z + 1.4)

  // The cream building on the east side, its corrugated roof.
  const H = HOUSE
  bits.push(place([P.box(H.w, 3.2, H.d, '#EFE3CB', { at: [0, 1.6, 0] }), P.box(H.w + 1, 0.2, H.d + 1, '#D9C9A6', { at: [0, 3.4, 0], rot: [0, 0, 0.05] }), ...[-4.6, 0, 4.6].flatMap((z) => [P.box(0.1, 1.5, 2.2, '#8A5A3C', { at: [-H.w / 2, 1.7, z] }), P.box(0.12, 1.24, 1.9, '#B9D3DC', { at: [-H.w / 2 - 0.01, 1.7, z] })])], H.x, Y, H.z))
  solids.add(box('cream building', H.x, H.z, H.w / 2, H.d / 2, Y, Y + 3.5))

  // Wooden poles with cross-arms and sagging wires along the lot's south side.
  let last: Vector3 | null = null
  for (const x of [-5.5, 20]) {
    const z = -8.4
    bits.push(P.cyl(0.12, 0.16, 8, '#8C6B52', { at: [x, Y + 4, z] }, 7), P.box(0.14, 0.14, 1.9, '#7A5C46', { at: [x, Y + 7.4, z] }))
    solids.add(disc('pole', x, z, 0.17, Y, Y + 8))
    const top = new Vector3(x, Y + 7.5, z)
    if (last) for (const dz of [-0.8, 0.8]) for (let i = 0; i < 8; i++) {
      const at = (u: number) => new Vector3(last!.x + (top.x - last!.x) * u, top.y - Math.sin(u * Math.PI) * 0.8, z + dz)
      const [a, b] = [at(i / 8), at((i + 1) / 8)]
      bits.push(P.box(a.distanceTo(b), 0.04, 0.04, '#4A4252', { at: [(a.x + b.x) / 2, (a.y + b.y) / 2, a.z], rot: [0, 0, Math.atan2(b.y - a.y, b.x - a.x)] }))
    }
    last = top
  }

  // Coconut palms and trees behind the shelter and round the edges.
  for (const [x, z, k] of [[-1, -46.5, 1.05], [5, -48, 1.2], [11, -46.8, 0.95], [18, -48.5, 1.15], [24.5, -47, 1.05], [29.5, -45, 1.2], [32.5, -36, 1], [33.5, -27, 1.15], [33.5, -14, 0.95]] as const) plant('palm', x, field.at(x, z), z, k)
  for (const [x, z, k] of [[2, -50, 1], [8.5, -51.5, 1.1], [15, -52, 1.05], [21.5, -52, 1.1], [28, -51, 1]] as const) plant('broadleaf', x, field.at(x, z), z, k)
  for (const [x, z] of [[-3, -44.8], [28, -40], [29.5, -31.5], [27.4, -11.2], [-6, -13]] as const) plant('shrub', x, Y, z, 0.8, 0.9)

  // ---------------------------------------------------------------- by the hairpin
  for (const h of HUTS) {
    const y = field.at(h.x, h.z)
    bits.push(place([P.box(h.w, 2.9, 3.6, '#F0E8DC', { at: [0, 1.1, 0] }), P.box(0.9, 1.9, 0.08, '#8A5A3C', { at: [0, 1.0, 1.81] }), P.prism([[-h.w / 2 - 0.5, 0], [h.w / 2 + 0.5, 0], [0, 1.5]], 4.6, h.roof, { at: [0, 2.5, 0] })], h.x, y, h.z, h.yaw))
    solids.add(box('hut', h.x, h.z, h.w / 2 + 0.5, 2.3, y - 0.4, y + 4, h.yaw))
  }
  const sy = field.at(SOLAR.x, SOLAR.z)
  for (let i = 0; i < 3; i++) bits.push(place([P.box(SOLAR.w, 0.1, 2.3, '#33457F', { at: [0, 0, 0] }), ...Array.from({ length: 11 }, (_, k) => P.box(0.05, 0.11, 2.3, '#C9D2E6', { at: [-SOLAR.w / 2 + (k * SOLAR.w) / 10, 0.005, 0] }))], 0, 0, 0).rotateX(0.35).translate(SOLAR.x, sy + 1.5, SOLAR.z - 3 + i * 3))
  solids.add(box('solar panels', SOLAR.x, SOLAR.z, SOLAR.w / 2, SOLAR.d / 2, sy, sy + 2.4))

  // ---------------------------------------------------------------- the top
  const top = topOf(road)
  // (Local to the pavilion: +z is the road's side, +x runs on past the end of the road, to the cafe.)
  const face = Math.atan2(-top.end.lx, -top.end.lz)
  const g = new Group()
  g.position.set(top.pavilion.x, top.y, top.pavilion.z)
  g.rotation.y = face
  root.add(g)
  const PW = 13
  const PD = 5
  const at: BufferGeometry[] = [
    // The gravel, out over the end of the road and round the pavilion.
    P.cyl(10.5, 10.5, 0.1, GRAVEL, { at: [1.5, 0.03, 4.6], scale: [1.1, 1, 0.8] }, 36),
    ...pavilion(PW, PD, 8),
    bench(-3.6, -1.7, 3.2), bench(0.6, -1.7, 3.2), bench(4.4, -1.7, 2.6),
    // The railing along the back, the string of bulbs along the front.
    ...[0.75, 1.15].map((y) => P.box(PW - 0.3, 0.07, 0.07, CREAM, { at: [0, y, -PD / 2 + 0.2] })),
    ...Array.from({ length: 14 }, (_, i) => P.sphere(0.07, '#FFE9A8', { at: [-PW / 2 + 0.6 + i * 0.9, 2.82 - Math.sin(((i % 5) / 4) * Math.PI) * 0.16, PD / 2 - 0.05] }, 8)),
    // Two big old trees growing up through the deck.
    ...[-4.9, 2.6].flatMap((x, i) => [P.cyl(0.26, 0.4, 7.4, '#86705C', { at: [x, 3.6, -0.7], rot: [0.03, 0, i ? -0.04 : 0.05] }, 9), P.torus(0.5, 0.05, '#7A5A42', { at: [x, 0.22, -0.7], rot: [Math.PI / 2, 0, 0] }), ...[0, 1, 2, 3, 4].map((k) => P.sphere(1.5 - (k % 2) * 0.3, LEAF[k % 3], { at: [x + Math.sin(k * 1.3) * 1.3, 7.4 + (k % 3) * 0.6, -0.9 + Math.cos(k * 1.3) * 1.2], scale: [1, 0.7, 1] }, 9))]),
    // A yellow and white barrier, and the white bin.
    P.box(0.12, 1.0, 0.12, '#8B8794', { at: [-PW / 2 - 0.8, 0.5, 2.2] }),
    ...Array.from({ length: 6 }, (_, i) => P.box(0.36, 0.13, 0.09, i % 2 ? PAINT : '#FFC93C', { at: [-PW / 2 - 0.95 - i * 0.36, 0.92, 2.2] })),
    P.cyl(0.3, 0.26, 0.8, PAINT, { at: [-PW / 2 + 0.6, 0.45, 3.2] }, 14), P.cyl(0.32, 0.32, 0.08, '#DDE1EA', { at: [-PW / 2 + 0.6, 0.88, 3.2] }, 14),
    // The way on to the cafe: pale stones curving off, cream umbrellas over stools on one side.
    ...Array.from({ length: 11 }, (_, i) => P.rbox(1.25, 0.1, 0.72, 0.05, STONE, { at: [PW / 2 + 1.6 + i * 0.92, 0.08, 1.6 - (i / 10) ** 2 * 2.4], rot: [0, -0.12 - i * 0.03, 0] })),
    ...[[11.4, 4.3], [15, 3.0]].flatMap(([x, z]) => [
      P.cyl(0.05, 0.05, 2.7, '#8A5A3C', { at: [x, 1.35, z] }, 7), P.cone(1.65, 0.62, CREAM, { at: [x, 2.7, z] }, 8), P.cyl(0.5, 0.5, 0.07, PLANK[2], { at: [x, 0.8, z] }, 14),
      ...[0, 1, 2].map((k) => P.cyl(0.2, 0.17, 0.46, PLANK[k % 3], { at: [x + Math.sin(k * 2.1) * 0.95, 0.25, z + Math.cos(k * 2.1) * 0.95] }, 10)),
    ]),
    // The round of woven vines people take photos in.
    P.torus(1.15, 0.17, '#A07A52', { at: [17.4, 1.4, -1.0], rot: [0, -1.25, 0] }), P.torus(1.12, 0.1, '#86623F', { at: [17.4, 1.42, -1.0], rot: [0.06, -1.3, 0.1] }),
    // The cafe's sign on its posts, turned to face her as she comes up, bougainvillea round its foot.
    place([
      ...Array.from({ length: 9 }, (_, i) => P.sphere(0.34 + (i % 3) * 0.08, ['#FF5FA2', '#FF8F7E', '#5FA855'][i % 3], { at: [(i - 4) * 0.28, 0.3 + (i % 2) * 0.22, 0.2 + Math.sin(i * 2) * 0.22], scale: [1, 0.85, 1] }, 8)),
      ...[-1, 1].map((s) => P.box(0.12, 2.6, 0.12, '#8A5A3C', { at: [s * 0.95, 1.3, 0] })),
      P.box(2.12, 2.12, 0.12, '#8A5A3C', { at: [0, 1.75, 0] }),
    ], SIGN.x, 0, SIGN.z, SIGN.yaw),
  ]
  g.add(solid(merge(at), bag))
  for (const x of [-2.8, 0.2, 4.6]) {
    const l = lamp(bag)
    l.position.set(x, 3.36, 1.2)
    l.userData.pick = `lamp:${lamps.length}`
    g.add(l)
    lamps.push(l)
  }
  const sign = picture(bag, 1.92, 1.92, 200, cafeSign)
  sign.position.set(SIGN.x + Math.sin(SIGN.yaw) * 0.075, 1.75, SIGN.z + Math.cos(SIGN.yaw) * 0.075)
  sign.rotation.y = SIGN.yaw
  g.add(sign)
  g.updateMatrixWorld(true)
  const world = (x: number, y: number, z: number) => new Vector3(x, y, z).applyMatrix4(g.matrixWorld)
  const p0 = world(0, 0, 0)
  solids.add(box('top pavilion', p0.x, p0.z, PW / 2, PD / 2, top.y, top.y + 3.8, face))
  const s0 = world(SIGN.x, 0, SIGN.z)
  solids.add(box('cafe sign', s0.x, s0.z, 1.1, 0.12, top.y, top.y + 2.9, face + SIGN.yaw))
  for (const [x, z] of [[11.4, 4.3], [15, 3.0]]) {
    const u = world(x, 0, z)
    solids.add(disc('umbrella', u.x, u.z, 1.2, top.y, top.y + 3))
  }
  // Bananas and trees close behind it, where the hillside goes on up.
  for (const [x, z, k] of [[-6.5, -5, 1.1], [-3, -5.6, 1.3], [1.5, -5.4, 1.1], [5.5, -5.2, 1.25], [8.6, -3.4, 1]] as const) {
    const w = world(x, 0, z)
    plant('banana', w.x, field.at(w.x, w.z), w.z, k, 0.5)
  }
  for (const [x, z, k] of [[9, -8, 1.2], [1, -9.5, 1.3], [-6, -9, 1.2], [21, -4, 1.1], [20.5, 4.5, 1]] as const) {
    const w = world(x, 0, z)
    plant('broadleaf', w.x, field.at(w.x, w.z), w.z, k)
  }
  for (const [dx, dz, r] of [[12.4, -1.6, 0.7], [-10.4, 0.2, 0.8]] as const) {
    const w = world(dx, 0, dz)
    const rock = boulder(w.x, w.z, r, r * 0.8, r, dx, 1).translate(0, top.y, 0)
    rock.deleteAttribute('uv')
    bits.push(rock)
  }

  root.add(solid(merge(bits), bag))
  root.add(instancePlants(plants, K, bag))

  // ---------------------------------------------------------------- the sea, the islands and the far hills
  const water = new Water({ size: 3600, deep: '#7F9DB0', shallow: '#93B2BF', haze: '#CBD6DF', hazeNear: 220, hazeFar: 900 }, bag)
  water.mesh.position.y = 0
  root.add(water.mesh)
  const isles = new Mesh(bag.add(merge(([[-300, -210, 26, 62], [-350, -120, 18, 44], [-420, -10, 32, 80], [-330, 70, 15, 36], [-460, 160, 30, 66], [-520, -260, 40, 96], [-380, -330, 22, 54]] as const).flatMap(([x, z, r, h]) => tower({ x, z, r, h } as never, { seg: 9 })))), hazy(0.45, bag))
  isles.userData.castShadow = false
  root.add(isles)
  root.add(farLand(field, bag))

  const { path } = exitRoad(road)
  for (let i = 1; i < path.samples.length; i++) solids.corridor('the way out of the lot', path.samples[i - 1], path.samples[i], path.half, 3)

  return { root, water, lamps, sign: world(SIGN.x, 1.75, SIGN.z), mural: muralAt }
}

/** The land going on past the ground she drives over: the coast north and south, and the hills rising inland, forest
 *  green and going pale into the haze. (Under the near ground it dips out of the way.) */
function farLand(field: HeightField, bag: Bag) {
  const x1 = field.x0 + (field.nx - 1) * field.cell
  const z1 = field.z0 + (field.nz - 1) * field.cell
  const C = 36
  const [ax, az, bx, bz] = [-260, -1100, 1300, 950]
  const nx = Math.round((bx - ax) / C) + 1
  const nz = Math.round((bz - az) / C) + 1
  const pos = new Float32Array(nx * nz * 3)
  const col = new Float32Array(nx * nz * 3)
  const [lo, hi] = [new Color('#4F8F5C'), new Color('#7DB56B')]
  const c = new Color()
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = ax + i * C
    const z = az + j * C
    const out = Math.max(field.x0 - x, x - x1, field.z0 - z, z - z1)
    const far = Math.max(0, Math.min(1, out / 260))
    const base = land(x, z)
    const inland = Math.max(0, Math.min(1, (x + 90) / 320))
    const h = base < 0 ? base * 3 : base + far * inland * (26 + 46 * fbm(x / 210, z / 210, 5) + Math.max(0, x - 400) * 0.12)
    pos.set([x, out < -C ? h - 14 : out < C * 0.4 ? h - 3 : h, z], (j * nx + i) * 3)
    c.copy(lo).lerp(hi, 0.5 + 0.5 * fbm(x / 60, z / 60, 9))
    col.set([c.r, c.g, c.b], (j * nx + i) * 3)
  }
  const idx: number[] = []
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const a = j * nx + i
    idx.push(a, a + nx, a + 1, a + 1, a + nx, a + nx + 1)
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(pos, 3))
  g.setAttribute('color', new BufferAttribute(col, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  const m = new Mesh(bag.add(g), hazy(0.18, bag))
  m.userData.castShadow = false
  return m
}
