// The top of Khaothong Hill, from the user's photos of the real place. The gravel lane runs level along the ridge. On the
// left, the jungle on its bank of red earth, with the cafe's cart and motorbikes parked under it. On the right, all along
// the lane, a deck of pale planks: first under a long pavilion with trees growing up through its roof, then in the
// open, with white tables, a counter along the rail, stools, and a string of bulbs on tall poles. Below the rail, big
// banana leaves, a lower terrace of white tables, and the bay. At the end, a thatched hut, an umbrella, the cafe's sign and
// the stone path to the restaurant's door. Where the door is
// comes from the user (you walk past the deck on its left); how its front looks is a guess.
//
// Everything is laid out in the top's own axes (layout.ts, topOf): x on along the lane, z to its right.
import { BufferAttribute, BufferGeometry, Color, Group } from 'three'
import { box, disc } from '../../../../../engine3d/collisions'
import type { Bag } from '../../../../../engine3d/dispose'
import { merge, P, solid } from '../../../../../engine3d/geo'
import { fbm } from '../../../../../engine3d/noise'
import type { HeightField } from '../../../trip/road/build'
import type { NanKinds } from '../../../trip/road/greens'
import type { Road } from '../../../trip/road/road'
import { DECK, DOOR, HOUSE_TOP, HUT, LOWER, PAVILION, topOf } from './layout'
import { bench, CREAM, lamp, pavilion, picture, place, PLANK } from './parts'

/** The deck's pale planks, and the darker wood along the top of the rail and the counter. */
const PALE = ['#DEC4A0', '#D7BB95', '#E4CDAB']
const CAP = '#B98A66'
const GRAVEL = '#A9AAB6'
const THATCH = ['#B39468', '#A3855C', '#C0A276']
const STONE = '#E2DDD2'
const TABLE = '#F7F8FA'
/** The cafe's sign at the end of the lane, facing whoever comes up it. */
const SIGN = { x: 19.5, z: -5.2, yaw: -Math.PI / 2 + 0.25 }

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

/** A white table on wooden legs (its foot at the origin). */
const table = (x: number, y: number, z: number, yaw = 0) =>
  place([P.rbox(1.15, 0.06, 0.8, 0.03, TABLE, { at: [0, 0.78, 0] }), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => P.box(0.07, 0.76, 0.07, '#A8744E', { at: [a * 0.46, 0.38, b * 0.3] })))], x, y, z, yaw)
const stool = (x: number, y: number, z: number) =>
  place([P.cyl(0.24, 0.24, 0.07, '#A5673F', { at: [0, 0.56, 0] }, 14), ...[0, 1, 2].map((k) => P.cyl(0.03, 0.035, 0.56, '#7E4E33', { at: [Math.sin(k * 2.1) * 0.17, 0.28, Math.cos(k * 2.1) * 0.17], rot: [-Math.cos(k * 2.1) * 0.16, 0, Math.sin(k * 2.1) * 0.16] }, 6))], x, y, z)
/** A white chair: a round seat and a hoop for a back. */
const chair = (x: number, y: number, z: number, yaw: number) =>
  place([P.cyl(0.26, 0.26, 0.06, TABLE, { at: [0, 0.45, 0] }, 12), P.cyl(0.2, 0.24, 0.44, '#DCDFE8', { at: [0, 0.22, 0] }, 8), P.torus(0.26, 0.035, TABLE, { at: [0, 0.62, -0.2] }, Math.PI)], x, y, z, yaw)

/** A thatched hut on posts, round-cornered and shaggy, a warm light under it. */
function hut(): BufferGeometry[] {
  const out: BufferGeometry[] = [P.box(6.4, 0.16, 5.4, PALE[1], { at: [0, 0.08, 0] })]
  for (const a of [-1, 1]) for (const b of [-1, 1]) out.push(P.cyl(0.11, 0.13, 2.5, '#8A5A3C', { at: [a * 2.7, 1.3, b * 2.2] }, 8))
  // Three shaggy skirts of thatch, one over the other, and the ridge.
  for (let k = 0; k < 3; k++) out.push(P.cyl(0.52 - k * 0.12, 1, 0.95, THATCH[k], { at: [0, 2.6 + k * 0.62, 0], scale: [4.3 - k * 1.15, 1, 3.7 - k * 1.05], rot: [0, 0, 0] }, 18))
  out.push(P.rbox(2.2, 0.3, 0.5, 0.14, THATCH[1], { at: [0, 4.35, 0] }))
  for (let i = 0; i < 34; i++) {
    const a = (i / 34) * Math.PI * 2
    out.push(P.cone(0.26, 0.6, THATCH[i % 3], { at: [Math.cos(a) * 4.15, 2.05, Math.sin(a) * 3.55], rot: [Math.PI, 0, 0], scale: [1, 1, 0.7] }, 5))
  }
  out.push(P.sphere(0.2, '#FFE3A0', { at: [0, 1.95, 0] }, 10), P.box(4.6, 0.09, 0.6, CAP, { at: [0, 1.0, 2.0] }))
  return out
}

/** The cut bank of red earth along the lane's left side: one lumpy slope, green where the jungle hangs over its top. */
function bank() {
  const [nx, nv] = [56, 7]
  const pos: number[] = []
  const col: number[] = []
  const idx: number[] = []
  const c = new Color()
  const [low, high, green] = [new Color('#8A4E3C'), new Color('#A8644A'), new Color('#4E7342')]
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nv; j++) {
    const x = -10 + (i / nx) * 40
    const u = j / nv
    // (It rises out of the ground at each end.)
    const k = Math.min(1, i / 9, (nx - i) / 9)
    const n = fbm(x / 2.2, u * 2.4, 41)
    pos.push(x, -0.12 + k * u ** 0.8 * (2.1 + 0.35 * fbm(x / 5, 0, 12)), -4.75 - u * 3 - n * 0.4 * Math.sin(u * Math.PI))
    c.copy(low).lerp(high, 0.5 + n * 0.6)
    if (u > 0.7 + n * 0.25) c.copy(green)
    col.push(c.r, c.g, c.b)
    if (i < nx && j < nv) {
      const a = i * (nv + 1) + j
      idx.push(a, a + nv + 1, a + 1, a + 1, a + nv + 1, a + nv + 2)
    }
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  g.setAttribute('color', new BufferAttribute(new Float32Array(col), 3))
  return g
}

/** The cafe's little white cart (facing +x) and a motorbike. */
const cart = (x: number, z: number) =>
  place([
    P.box(1.7, 0.1, 1.1, '#E6E8EE', { at: [0, 0.62, 0] }),
    ...[-0.5, 0.5].flatMap((b) => [0.35, 0.65].map((y) => P.box(1.7, 0.06, 0.06, TABLE, { at: [0, 0.62 + y, b] }))),
    ...[-0.82, 0, 0.82].flatMap((a) => [-0.5, 0.5].map((b) => P.box(0.06, 0.7, 0.06, TABLE, { at: [a, 0.97, b] }))),
    ...[-0.55, 0.55].map((b) => P.cyl(0.3, 0.3, 0.14, '#39343F', { at: [-0.2, 0.3, b], rot: [Math.PI / 2, 0, 0] }, 14)),
  ], x, 0, z)
const motorbike = (x: number, z: number, color: string, yaw: number) =>
  place([
    ...[-0.58, 0.58].map((a) => P.torus(0.24, 0.075, '#39343F', { at: [a, 0.31, 0] })),
    P.rbox(0.8, 0.3, 0.26, 0.12, color, { at: [-0.1, 0.56, 0] }), P.rbox(0.72, 0.12, 0.28, 0.06, '#3E3A46', { at: [-0.25, 0.77, 0] }),
    P.rbox(0.16, 0.62, 0.3, 0.07, color, { at: [0.44, 0.66, 0], rot: [0, 0, 0.3] }), P.box(0.05, 0.05, 0.62, '#3E3A46', { at: [0.36, 1.0, 0] }), P.sphere(0.1, '#FFF6D8', { at: [0.52, 0.86, 0] }, 8),
  ], x, 0, z, yaw)

type Plant = (id: keyof NanKinds, x: number, y: number, z: number, k: number, trunk?: number) => void

export function buildTop(road: Road, field: HeightField, bag: Bag, plant: Plant) {
  const top = topOf(road)
  const solids = bag.collisions
  const root = new Group()
  root.position.set(top.at(0, 0).x, top.y, top.at(0, 0).z)
  root.rotation.y = top.face
  root.updateMatrixWorld(true)
  const block = (id: string, x: number, z: number, hx: number, hz: number, y0: number, y1: number, yaw = 0) => {
    const p = top.at(x, z)
    solids.add(box(id, p.x, p.z, hx, hz, top.y + y0, top.y + y1, top.face + yaw))
  }
  const round = (id: string, x: number, z: number, r: number, y0: number, y1: number) => {
    const p = top.at(x, z)
    solids.add(disc(id, p.x, p.z, r, top.y + y0, top.y + y1))
  }
  const grow = (id: keyof NanKinds, x: number, z: number, k: number, trunk = 0, y?: number) => {
    const p = top.at(x, z)
    plant(id, p.x, y === undefined ? field.at(p.x, p.z) : top.y + y, p.z, k, trunk)
  }
  const { x0, x1, z0, z1 } = DECK
  const len = x1 - x0
  const mid = (x0 + x1) / 2
  const F = DECK.floor

  // ---- The restaurant past the lane's end: cream walls under a tin roof, wide open, warm inside ----
  const restaurant = () => {
    const { x, w, d, gap } = HOUSE_TOP
    const side = (w - gap) / 2
    const back = x + d
    out.push(
      P.box(d + 1.2, 3, w + 0.4, '#8E7258', { at: [x + d / 2 - 0.4, -1.42, DOOR.z] }),
      P.box(d, 0.05, w, PALE[1], { at: [x + d / 2, 0.1, DOOR.z] }),
      P.box(0.16, 3.1, w, '#F0D9AE', { at: [back, 1.6, DOOR.z] }),
      P.box(0.22, 0.7, gap + 0.2, CREAM, { at: [x, 2.8, DOOR.z] }),
      P.rbox(0.34, 0.16, gap + 0.5, 0.05, CAP, { at: [x - 0.02, 2.46, DOOR.z] }),
      // The counter at the back, and what's on it.
      P.rbox(0.7, 1, 4.6, 0.06, '#A8744E', { at: [back - 1.2, 0.6, DOOR.z] }), P.rbox(0.84, 0.09, 4.8, 0.03, TABLE, { at: [back - 1.2, 1.13, DOOR.z] }),
      ...[-1.5, -0.9, 1.2].map((k, i) => P.cyl(0.13, 0.1, 0.34, ['#FF8F7E', '#FFD45C', '#6DB25A'][i], { at: [back - 1.2, 1.34, DOOR.z + k] }, 10)),
    )
    for (const s of [-1, 1]) {
      const z = DOOR.z + s * (gap + side) / 2
      const post = DOOR.z + (s * gap) / 2
      out.push(
        P.box(0.2, 3.1, side, CREAM, { at: [x, 1.6, z] }),
        P.box(d, 3.1, 0.16, CREAM, { at: [x + d / 2, 1.6, DOOR.z + (s * w) / 2] }),
        P.rbox(0.28, 2.5, 0.2, 0.04, CAP, { at: [x - 0.02, 1.25, post] }),
        // A window each side, warm behind its frame.
        P.rbox(0.1, 1.3, 1.7, 0.04, CAP, { at: [x - 0.1, 1.65, z + s * 0.1] }), P.box(0.06, 1.08, 1.48, '#FFE3A0', { at: [x - 0.15, 1.65, z + s * 0.1] }), P.box(0.05, 1.08, 0.07, CAP, { at: [x - 0.18, 1.65, z + s * 0.1] }),
        P.cyl(0.32, 0.23, 0.56, '#C96F51', { at: [x - 0.7, 0.36, post + s * 0.55] }, 12),
      )
      for (let j = 0; j < 7; j++) {
        const [dz, dx] = [Math.cos(j * 2.4) * 0.23, Math.sin(j * 2.4) * 0.23]
        out.push(P.sphere(0.17, j % 2 ? '#5EAA57' : '#8AC557', { at: [x - 0.7 + dx, 0.71, post + s * 0.55 + dz], scale: [1, 1.6, 1] }, 8), P.sphere(0.11, j % 2 ? '#FF679C' : '#FFD257', { at: [x - 0.74 + dx, 0.93 + 0.07 * (j % 3), post + s * 0.55 + dz] }, 8))
      }
      block('restaurant wall', x, z, 0.14, side / 2, 0, 3.6)
      block('restaurant side', x + d / 2, DOOR.z + (s * w) / 2, d / 2, 0.1, 0, 3.6)
      round('flower pot', x - 0.7, post + s * 0.55, 0.32, 0, 1.2)
    }
    // The tin roof, front to back, out over the door.
    const ridges = 18
    for (let i = 0; i < ridges; i++) out.push(P.box(d + 2.2, i % 2 ? 0.1 : 0.16, (w + 1) / ridges, i % 2 ? '#8D929E' : '#A9AEB8', { at: [x + d / 2 - 0.4, 3.2, DOOR.z - (w + 1) / 2 + ((i + 0.5) * (w + 1)) / ridges] }))
    block('restaurant roof', x + d / 2 - 0.4, DOOR.z, d / 2 + 1.1, w / 2 + 0.5, 3.1, 3.3)
    block('restaurant inside', x + d / 2 + 0.6, DOOR.z, d / 2 - 0.6, w / 2, 0, 3.6)
    out.push(P.rbox(1.7, 0.025, 2.1, 0.01, '#C65559', { at: [DOOR.x, 0.125, DOOR.z] }))
    for (const dx of [-0.75, -0.67, 0.67, 0.75]) out.push(P.box(0.035, 0.01, 2.08, '#FFDA84', { at: [DOOR.x + dx, 0.142, DOOR.z] }))
    // The cafe's own round sun over the door.
    const logo = picture(bag, 1.5, 1.5, 170, cafeSign)
    logo.position.set(x - 1.62, 3.9, DOOR.z)
    logo.rotation.y = -Math.PI / 2
    root.add(logo)
    out.push(P.box(0.08, 1.64, 1.64, CAP, { at: [x - 1.57, 3.9, DOOR.z] }))
    block('restaurant sign', x - 1.57, DOOR.z, 0.08, 0.82, 3.08, 4.72)
  }

  // ---- The gravel lane ----
  root.add(solid(merge([P.box(39, 0.1, 8.5, GRAVEL, { at: [2.5, -0.012, -0.55] }), ...[-17, 22].map((x) => P.cyl(4.25, 4.25, 0.1, GRAVEL, { at: [x, -0.013, -0.55] }, 28))]), bag, false))

  // ---- The deck, its planks running along it ----
  const out: BufferGeometry[] = [P.box(len, 0.24, z1 - z0, '#8E7258', { at: [mid, 0.02, (z0 + z1) / 2] })]
  const rows = 9
  const w = (z1 - z0) / rows
  for (let j = 0; j < rows; j++) for (let i = 0; i < 5; i++)
    out.push(P.box(len / 5 - 0.025, 0.06, w - 0.075, PALE[(i + j * 2) % 3], { at: [x0 + ((i + 0.5) * len) / 5, F - 0.03, z0 + (j + 0.5) * w] }))
  for (let x = x0 + 1; x < x1; x += 3.6) out.push(P.box(0.2, 5, 0.2, CREAM, { at: [x, -2.4, z1 - 0.25] }))

  // ---- The rail: cream posts, and a wide wooden counter along the open part ----
  const open = PAVILION.x + PAVILION.w / 2
  for (let x = x0 + 0.1; x <= x1; x += 1.72) out.push(P.box(0.1, 1.02, 0.1, CREAM, { at: [x, F + 0.51, z1 - 0.12] }))
  out.push(
    P.box(len, 0.07, 0.07, CREAM, { at: [mid, F + 0.55, z1 - 0.12] }),
    P.rbox(len, 0.08, 0.16, 0.03, CAP, { at: [mid, F + 1.06, z1 - 0.12] }),
    P.rbox(x1 - open - 2, 0.08, 0.5, 0.03, CAP, { at: [(open + 2 + x1) / 2, F + 1.07, z1 - 0.32] }),
    // The deck stops here, at a rail: the restaurant is round by the lane.
    P.rbox(0.16, 0.08, z1 - z0, 0.03, CAP, { at: [x1 - 0.1, F + 1.06, (z0 + z1) / 2] }),
    P.box(0.07, 0.07, z1 - z0, CREAM, { at: [x1 - 0.1, F + 0.55, (z0 + z1) / 2] }),
    ...[0, 1, 2].map((k) => P.box(0.1, 1.02, 0.1, CREAM, { at: [x1 - 0.1, F + 0.51, z0 + 0.06 + k * 1.7] })),
  )
  block('deck rail', mid, z1 - 0.2, len / 2, 0.3, 0, 1.4)
  block('deck end rail', x1 - 0.1, (z0 + z1) / 2, 0.08, (z1 - z0) / 2, 0, 1.4)
  const seat = (x: number, z: number) => {
    out.push(stool(x, F, z))
    round('deck stool', x, z, 0.24, F, F + 0.6)
  }
  for (let x = open + 5; x < x1 - 3.3; x += 2.1) seat(x, z1 - 1)
  for (const x of [open + 3.2, 7.3, 14.6]) out.push(P.cyl(0.16, 0.12, 0.2, '#C98A6C', { at: [x, F + 1.2, z1 - 0.34] }, 10), P.sphere(0.17, '#6DB25A', { at: [x, F + 1.38, z1 - 0.34] }, 8))
  // White tables on the lane's side, with leaves between them and the gravel.
  for (const x of [5.4, 8.6, 11.8]) {
    out.push(table(x, F, z0 + 1.15))
    seat(x - 0.95, z0 + 1.2)
    seat(x + 0.95, z0 + 1.1)
    block('deck table', x, z0 + 1.15, 0.6, 0.42, 0, 1)
    grow('fern', x - 1.6, z0 + 0.35, 0.7, 0, F - 0.1)
    grow('fern', x + 1.5, z0 + 0.3, 0.6, 0, F - 0.1)
  }

  // ---- The bulbs on their poles ----
  const poles = [open + 0.6, open + 6.6, open + 12.6, open + 18.6, open + 24.6, x1 - 0.2]
  for (const x of poles) out.push(P.box(0.11, 3.6, 0.11, CREAM, { at: [x, F + 1.8, z1 - 0.1] }))
  for (let i = 1; i < poles.length; i++) {
    const [a, b] = [poles[i - 1], poles[i]]
    const n = Math.max(4, Math.round((b - a) / 0.75))
    const y = (u: number) => F + 3.55 - Math.sin(u * Math.PI) * 0.5
    for (let k = 0; k < n; k++) {
      const [u0, u1] = [k / n, (k + 1) / n]
      const dx = (b - a) / n
      const dy = y(u1) - y(u0)
      out.push(P.box(Math.hypot(dx, dy), 0.03, 0.03, '#4A4252', { at: [a + (u0 + u1) * 0.5 * (b - a), (y(u0) + y(u1)) / 2, z1 - 0.1], rot: [0, 0, Math.atan2(dy, dx)] }))
      if (k) out.push(P.cyl(0.04, 0.04, 0.12, '#4A4252', { at: [a + u0 * (b - a), y(u0) - 0.08, z1 - 0.1] }, 6), P.sphere(0.085, '#FFE9A8', { at: [a + u0 * (b - a), y(u0) - 0.2, z1 - 0.1] }, 8))
    }
  }

  // ---- The pavilion over the deck's first part, open to the lane ----
  const V = PAVILION
  out.push(place([
    ...pavilion(V.w, V.d, 8, { fringe: false, deck: false }),
    ...Array.from({ length: 14 }, (_, i) => P.sphere(0.07, '#FFE9A8', { at: [-V.w / 2 + 0.6 + i * 0.9, 2.86 - Math.sin(((i % 5) / 4) * Math.PI) * 0.16, V.d / 2 - 0.05] }, 8)),
    bench(-3.4, -1.5, 3), bench(1.2, -1.5, 3),
  ], V.x, 0, V.z, Math.PI))
  block('top pavilion', V.x, V.z, V.w / 2, V.d / 2 - 0.1, 0, 3.8)
  const lamps: Group[] = []
  for (const x of [-4.4, 0, 4.4]) {
    const l = lamp(bag)
    l.position.set(V.x + x, 3.36, V.z - 1)
    root.add(l)
    lamps.push(l)
  }
  // The two old trees growing up through it, pale patches on their bark, a ring round each foot.
  for (const x of [-4.2, 3.4]) {
    out.push(P.torus(0.5, 0.05, '#7A5A42', { at: [V.x + x, F + 0.03, V.z - 0.6], rot: [Math.PI / 2, 0, 0] }))
    grow('tall', V.x + x, V.z - 0.6, 0.66, 0, 0)
  }
  // The bin and two cones along its edge.
  out.push(P.cyl(0.28, 0.24, 0.75, TABLE, { at: [open - 0.9, 0.42, z0 - 0.02] }, 14), P.cyl(0.3, 0.3, 0.07, PLANK[0], { at: [open - 0.9, 0.82, z0 - 0.02] }, 14))

  // ---- The left side: the red bank under the jungle, the cart and the motorbikes ----
  out.push(bank())
  for (let i = 0; i < 26; i++) {
    const x = -7 + i * 1.4
    const k = Math.abs(Math.sin(i * 5.3))
    grow('fern', x, -6.6 - k * 0.7, 0.8 + k * 0.5, 0, 1.35 + k * 0.5)
    if (i % 2) grow(i % 6 === 1 ? 'banana' : 'shrub', x, -8 - k * 0.6, i % 6 === 1 ? 0.7 : 1.1, 0, 1.9)
    if (i % 5 === 2) grow(i % 2 ? 'near' : 'near2', x, -11 - k * 1.5, 0.95 + k * 0.3)
  }
  block('red bank', 9.5, -7, 19.5, 1.9, 0, 1.8)
  out.push(cart(9.6, -4.75), motorbike(12.2, -4.55, '#E8483F', 0.5), motorbike(13.5, -4.6, '#3E3A46', 0.55))
  block('cart', 9.6, -4.75, 0.9, 0.6, 0, 1.4)
  block('motorbikes', 12.9, -4.6, 1.4, 0.6, 0, 1.2)

  // ---- The end of the lane: the hut, an umbrella, the sign, the stone path on ----
  out.push(place(hut(), HUT.x, HUT.y, HUT.z, -0.12))
  block('thatched hut', HUT.x, HUT.z, 4.2, 3.6, HUT.y, 4, -0.12)
  out.push(
    P.cyl(0.05, 0.05, 2.7, '#8A5A3C', { at: [26, 1.35, -5.6] }, 7), P.cone(1.7, 0.62, '#FBF8F0', { at: [26, 2.7, -5.6] }, 8), P.box(1.3, 1.0, 0.7, '#A8744E', { at: [26, 0.5, -5.6] }),
    ...Array.from({ length: 12 }, (_, i) => P.rbox(0.72, 0.1, 1.5, 0.05, STONE, { at: [21.6 + i * 0.92, 0.06, DOOR.z - 1.1 * (1 - i / 11) ** 2] })),
    P.box(12, 0.1, 3.4, GRAVEL, { at: [27.2, -0.014, DOOR.z] }),
    place([
      ...Array.from({ length: 9 }, (_, i) => P.sphere(0.3 + (i % 3) * 0.07, ['#FF5FA2', '#FF8F7E', '#5FA855'][i % 3], { at: [(i - 4) * 0.26, 0.24 + (i % 2) * 0.2, 0.2 + Math.sin(i * 2) * 0.2], scale: [1, 0.85, 1] }, 8)),
      ...[-1, 1].map((s) => P.box(0.12, 2.6, 0.12, '#8A5A3C', { at: [s * 0.95, 1.3, 0] })),
      P.box(2.12, 2.12, 0.12, '#8A5A3C', { at: [0, 1.75, 0] }),
    ], SIGN.x, 0, SIGN.z, SIGN.yaw),
  )
  round('umbrella', 26, -5.6, 1.2, 0, 3)
  block('cafe sign', SIGN.x, SIGN.z, 1.1, 0.12, 0, 2.9, SIGN.yaw)
  const sign = picture(bag, 1.92, 1.92, 200, cafeSign)
  sign.position.set(SIGN.x + Math.sin(SIGN.yaw) * 0.075, 1.75, SIGN.z + Math.cos(SIGN.yaw) * 0.075)
  sign.rotation.y = SIGN.yaw
  root.add(sign)
  restaurant()
  grow('tall', 29, -3.6, 0.85)
  for (const [x, z, k] of [[30, -9, 1], [42, 3, 1.1], [38, -9, 1.1]] as const) grow('near', x, z, k)

  // ---- Below the rail: banana leaves, and the lower terrace ----
  for (let i = 0; i < 21; i++) {
    const k = Math.abs(Math.sin(i * 7.7))
    grow('banana', x0 + 1 + i * 1.95, z1 + 1.3 + k * 2, 0.56 + k * 0.2)
    if (i % 2) grow('shrub', x0 + i * 1.95, z1 + 3.6 + k * 2, 1.1)
  }
  const T = LOWER
  out.push(P.box(T.w, 0.24, T.d, PALE[2], { at: [T.x, T.y, T.z] }), P.box(T.w, 0.07, 0.07, TABLE, { at: [T.x, T.y + 1, T.z + T.d / 2] }), P.box(T.w, 0.07, 0.07, TABLE, { at: [T.x, T.y + 0.6, T.z + T.d / 2] }))
  for (let x = -T.w / 2; x <= T.w / 2; x += 2.5) out.push(P.box(0.09, 1, 0.09, TABLE, { at: [T.x + x, T.y + 0.5, T.z + T.d / 2] }), P.box(0.22, 6, 0.22, CREAM, { at: [T.x + x, T.y - 3, T.z + T.d / 2 - 0.3] }), P.box(0.22, 6, 0.22, CREAM, { at: [T.x + x, T.y - 3, T.z - T.d / 2 + 0.3] }))
  for (let i = 0; i < 8; i++) {
    const [x, z] = [T.x - 5.4 + (i % 4) * 3.6, T.z - 1.4 + Math.floor(i / 4) * 2.7]
    out.push(table(x, T.y + 0.12, z), chair(x - 0.95, T.y + 0.12, z, Math.PI / 2), chair(x + 0.95, T.y + 0.12, z, -Math.PI / 2))
  }

  root.add(solid(merge(out), bag))
  return { root, lamps }
}
