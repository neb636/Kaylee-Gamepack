// Khaothong Hill Station, where you buy your ticket and wait for the truck, from the user's two photos of it: a white
// wall with a big round window (the coral sun going down behind blue islands), then a porch up two steps where the ticket
// window is, under four woven drum lamps, then the gift shop's long dark windows behind the gravel. A ragged skirt of dry
// palm leaves hangs along the whole front.
//
// Built in its own axes: x along the front from its left end, z out toward the lot (0: the front wall), y up from the
// asphalt. One thing isn't true to life: the ticket wall runs in at an angle, not square to the front, so the window
// shows from the lot's camera the way it does in the photo taken from beside it.
import { Color, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshToonMaterial, CanvasTexture, Shape, ShapeGeometry, SRGBColorSpace, Vector2, Vector3, type BufferGeometry } from 'three'
import { buildAnimal } from '../../../../../engine3d/characters/animal'
import { FaceLife } from '../../../../../engine3d/characters/face'
import { box, disc, type CollisionWorld } from '../../../../../engine3d/collisions'
import type { Bag } from '../../../../../engine3d/dispose'
import { hash } from '../../../../../engine3d/noise'
import { surfaces } from '../../../../../engine3d/surface'
import { toonGradient } from '../../../../../engine3d/toon'
import { FOLK } from '../../../trip/vehicles/locals'
import { LOT_Y, STATION } from './layout'
import { CREAM, OSB, picture } from './parts'

const WHITE = '#FBF8F2'
const TIMBER = ['#96502F', '#A45A36', '#88462A', '#9C5533']
const FLOOR = ['#B9A184', '#AD9478', '#C2AC90']
const OAK = '#C08B55'
const BENCH = '#B5794A'
const DARK = '#3B3036'
const MAUVE = '#D9BCC4'
const LEAF = ['#D3B98E', '#BFA177', '#E2CDA6', '#A98A62', '#C9AE86']
const WEAVE = ['#D79A55', '#C98A47', '#E0AA69']
const BULB = '#FFE7A6'

const { P, merge, solid } = surfaces(Object.fromEntries([...TIMBER, ...FLOOR, OAK, BENCH].map((c) => [c, ['wood', c] as ['wood', string]])))

/** Where the white wall ends and the porch starts, where the porch ends, and the whole length and depth. */
const [A, B, W, D] = [5.2, 10.7, STATION.w, STATION.d]
const DECK = 0.4
const TOP = 4.15
/** The ticket wall runs in from the front corner (A, 0) to here. */
const IN = { x: A + 2.3, z: -3.1 }
const LONG = Math.hypot(IN.x - A, IN.z)
const TURN = Math.atan2(-IN.z, IN.x - A)
/** The hole in it, along the wall and up it. */
const HOLE = { u0: 0.8, u1: 3.05, y0: 1.42, y1: 2.42 }

/** Canvas art on a flat outline (its box `w` by `h`, facing +z). Nothing without a page (the collision checks). */
function decal(bag: Bag, outline: Shape, w: number, h: number, lit: boolean, draw: (g: CanvasRenderingContext2D, W: number, H: number) => void) {
  const root = new Group()
  if (typeof document === 'undefined') return root
  const c = document.createElement('canvas')
  c.width = Math.round(w * 220)
  c.height = Math.round(h * 220)
  draw(c.getContext('2d')!, c.width, c.height)
  const map = bag.add(new CanvasTexture(c))
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 8
  const geo = bag.add(new ShapeGeometry(outline, 20))
  const { position: p, uv } = geo.attributes
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5)
  const m = new Mesh(geo, bag.add(lit ? new MeshToonMaterial({ map, gradientMap: toonGradient() }) : new MeshBasicMaterial({ map })))
  m.userData.castShadow = false
  root.add(m)
  return root
}
/** A rounded rectangle; `r` = half its height makes a pill. */
function rounded(w: number, h: number, r: number) {
  const [x, y] = [w / 2, h / 2]
  const s = new Shape()
  s.moveTo(-x + r, -y).lineTo(x - r, -y).absarc(x - r, -y + r, r, -Math.PI / 2, 0, false)
  s.lineTo(x, y - r).absarc(x - r, y - r, r, 0, Math.PI / 2, false)
  s.lineTo(-x + r, y).absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false)
  s.lineTo(-x, -y + r).absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false)
  return s
}
const SANS = '"Avenir Next", "Helvetica Neue", Arial, sans-serif'

/** The round window: the coral sun, half down behind four blue islands, on smoky glass, and the hill's name. */
function sunset(g: CanvasRenderingContext2D, W: number, H: number) {
  const glass = g.createLinearGradient(0, 0, 0, H)
  glass.addColorStop(0, '#5E7391')
  glass.addColorStop(0.5, '#A9BCCB')
  glass.addColorStop(0.64, '#C6D3D8')
  glass.addColorStop(0.645, '#8FA3AC')
  glass.addColorStop(1, '#7A9299')
  g.fillStyle = glass
  g.fillRect(0, 0, W, H)
  const sea = H * 0.46
  g.save()
  g.beginPath()
  g.rect(0, 0, W, sea)
  g.clip()
  const sun = g.createLinearGradient(0, H * 0.14, 0, sea)
  sun.addColorStop(0, '#FF9474')
  sun.addColorStop(1, '#FFB08C')
  g.fillStyle = sun
  g.beginPath()
  g.arc(W * 0.52, H * 0.405, W * 0.255, 0, Math.PI * 2)
  g.fill()
  g.fillStyle = '#2857A8'
  for (const [x, w, h] of [[0.29, 0.29, 0.11], [0.565, 0.12, 0.08], [0.7, 0.1, 0.055], [0.8, 0.07, 0.035]]) {
    g.beginPath()
    g.moveTo((x - w / 2) * W, sea)
    g.bezierCurveTo((x - w / 2) * W, sea - h * 1.2 * H, (x - w * 0.15) * W, sea - h * 1.1 * H, x * W, sea - h * H)
    g.bezierCurveTo((x + w * 0.25) * W, sea - h * 1.15 * H, (x + w / 2) * W, sea - h * H, (x + w / 2) * W, sea)
    g.fill()
  }
  g.restore()
  g.fillStyle = '#2857A8'
  g.textAlign = 'center'
  g.font = `600 ${H * 0.094}px ${SANS}`
  g.fillText('KHAOTHONG HILL', W / 2, H * 0.565, W * 0.8)
  g.fillRect(W * 0.12, H * 0.6, W * 0.27, H * 0.007)
  g.fillRect(W * 0.61, H * 0.6, W * 0.27, H * 0.007)
  g.font = `600 ${H * 0.036}px ${SANS}`
  g.fillText('EST. 2020', W / 2, H * 0.614)
  // The sky's shine across the glass.
  g.fillStyle = 'rgba(255,255,255,0.13)'
  g.beginPath()
  g.moveTo(W * 0.62, 0)
  g.lineTo(W * 0.8, 0)
  g.lineTo(W * 0.3, H)
  g.lineTo(W * 0.12, H)
  g.fill()
}

function ticket(g: CanvasRenderingContext2D, W: number, H: number) {
  g.fillStyle = DARK
  g.fillRect(0, 0, W, H)
  g.fillStyle = '#F0D3D6'
  g.beginPath()
  g.roundRect(H * 0.06, H * 0.06, W - H * 0.12, H * 0.88, H * 0.42)
  g.fill()
  g.fillStyle = '#2E2A33'
  g.textAlign = 'center'
  g.font = `700 ${H * 0.42}px ${SANS}`
  g.letterSpacing = `${H * 0.05}px`
  g.fillText('TICKET', W / 2, H * 0.56)
  g.letterSpacing = '0px'
  g.font = `700 ${H * 0.13}px ${SANS}`
  g.fillText('OPEN', W * 0.3, H * 0.8)
  g.fillText('CLOSE', W * 0.7, H * 0.8)
}

function stationName(g: CanvasRenderingContext2D, W: number, H: number) {
  g.fillStyle = MAUVE
  g.fillRect(0, 0, W, H)
  g.fillStyle = '#2E2A33'
  g.textAlign = 'center'
  g.font = `italic 500 ${H * 0.42}px "Snell Roundhand", "Segoe Script", "Brush Script MT", cursive`
  g.fillText('Khaothong Hill Station', W / 2, H * 0.63, W * 0.84)
}

function pickUp(g: CanvasRenderingContext2D, W: number, H: number) {
  g.fillStyle = '#F7F7F8'
  g.fillRect(0, 0, W, H)
  g.fillStyle = '#2E2A33'
  g.textAlign = 'center'
  g.font = `600 ${H * 0.5}px ${SANS}`
  g.fillText('Pick-up point', W * 0.46, H * 0.67, W * 0.76)
}

/** The gift shop's own wall, inside: a coral half sun going down into a band of turquoise. */
function happiness(g: CanvasRenderingContext2D, W: number, H: number) {
  g.fillStyle = WHITE
  g.fillRect(0, 0, W, H)
  const base = H * 0.8
  g.fillStyle = '#FFB597'
  g.beginPath()
  g.arc(W / 2, base, H * 0.68, Math.PI, 0)
  g.fill()
  g.fillStyle = '#6FCFC8'
  g.fillRect(0, base, W, H - base)
  g.fillStyle = '#2E2A33'
  g.textAlign = 'center'
  g.font = `600 ${H * 0.115}px ${SANS}`
  g.fillText('I find my happiness', W / 2, H * 0.5)
  g.fillText('where the sun shines.', W / 2, H * 0.65)
}

/** One dry fan-palm leaf hanging by its stalk: long thin blades spread from one spot, each its own length. */
function palmLeaf(i: number, x: number, y: number, z: number, len: number, lift: number): BufferGeometry[] {
  const r = (k: number) => hash(i, k, 77)
  const n = 7
  return Array.from({ length: n }, (_, k) => {
    const lean = (k / (n - 1) - 0.5) * 0.95 + (r(k) - 0.5) * 0.22 + (r(9) - 0.5) * 0.3
    const l = len * (0.65 + 0.6 * r(k + 20)) * (1 - Math.abs(k - 3) * 0.07)
    const out = lift + (r(k + 40) - 0.5) * 0.3
    // (The cone's tip is where the blade ends; its wide end is up at the stalk.)
    return P.cone(0.036 + 0.026 * r(k + 60), l, LEAF[Math.floor(r(k + 80) * LEAF.length)], {
      at: [x + Math.sin(lean) * l * 0.5, y - Math.cos(lean) * Math.cos(out) * l * 0.5, z + Math.sin(out) * l * 0.5],
      rot: [Math.PI - out, 0, lean], order: 'XYZ', scale: [1, 1, 0.3],
    }, 4)
  })
}
/** The ragged skirt along a roof's edge from x0 to x1: leaves lying on the slope behind it, and two rows hanging off it. */
function skirt(x0: number, x1: number, y: number, z: number, seed: number): BufferGeometry[] {
  const out: BufferGeometry[] = []
  const rows = [{ step: 0.34, dy: 0.2, dz: -0.42, len: 0.75, lift: 1.05 }, { step: 0.3, dy: 0.08, dz: -0.05, len: 0.62, lift: 0.4 }, { step: 0.27, dy: 0.06, dz: 0.03, len: 0.82, lift: 0.14 }]
  for (const [k, row] of rows.entries()) {
    const n = Math.round((x1 - x0) / row.step)
    for (let i = 0; i < n; i++) out.push(...palmLeaf(seed + k * 400 + i, x0 + ((i + 0.5 + (k % 2) * 0.4) * (x1 - x0)) / n, y + row.dy, z + row.dz, row.len, row.lift))
  }
  return out
}

/** A tall woven lamp, two drums one on the other, a warm bulb inside (its cord's top at the origin, so it swings). */
function drumLamp(bag: Bag) {
  const parts: BufferGeometry[] = [P.cyl(0.013, 0.013, 0.42, DARK, { at: [0, -0.21, 0] }, 5), P.sphere(0.12, BULB, { at: [0, -0.99, 0] }, 10)]
  for (const [r, y0, n] of [[0.27, -0.42, 4], [0.36, -0.62, 5]] as const) {
    for (let i = 0; i < n; i++) parts.push(P.cyl(r - (i % 2) * 0.014, r - ((i + 1) % 2) * 0.014, 0.075, WEAVE[(i + n) % 3], { at: [0, y0 - 0.037 - i * 0.075, 0] }, 18))
    parts.push(P.torus(r, 0.017, WEAVE[1], { at: [0, y0, 0], rot: [Math.PI / 2, 0, 0] }), P.torus(r, 0.017, WEAVE[1], { at: [0, y0 - n * 0.075, 0], rot: [Math.PI / 2, 0, 0] }))
  }
  return solid(merge(parts), bag)
}

export interface Station {
  root: Group
  /** The four woven lamps over the counter (a tap: they swing). */
  lamps: Group[]
  /** The middle of the round window, and of the ticket window (world). */
  sunset: Vector3
  ticket: Vector3
  /** Whoever sells the tickets: seconds left of their wave. */
  seller: { wave: number }
  update(dt: number, t: number): void
}

export function buildStation(bag: Bag, solids: CollisionWorld, grow: (id: 'fern' | 'taro' | 'shrub', x: number, y: number, z: number, k: number) => void): Station {
  const root = new Group()
  root.position.set(STATION.x, LOT_Y, STATION.z)
  const out: BufferGeometry[] = []
  const block = (id: string, x0: number, x1: number, z0: number, z1: number, y0: number, y1: number) =>
    solids.add(box(id, STATION.x + (x0 + x1) / 2, STATION.z + (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2, LOT_Y + y0, LOT_Y + y1))
  const put = (g: Group, x: number, y: number, z: number, yaw = 0) => {
    g.position.set(x, y, z)
    g.rotation.y = yaw
    root.add(g)
    return g
  }
  block('station', 0, W, -D, 0.05, 0, TOP + 0.6)

  // ---- The white room, its round window in a wooden ring ----
  out.push(
    P.box(A, TOP, 0.16, WHITE, { at: [A / 2, TOP / 2, -0.08] }),
    P.box(0.16, TOP, D, WHITE, { at: [0.08, TOP / 2, -D / 2] }),
    P.box(IN.x, TOP, 0.16, WHITE, { at: [IN.x / 2, TOP / 2, -D + 0.08] }),
    P.box(0.16, TOP, D + IN.z, WHITE, { at: [IN.x, TOP / 2, (IN.z - D) / 2] }),
    // (Its edges stop inside the walls: level with their faces, they flickered through the white.)
    P.box(IN.x - 0.08, 0.1, D - 0.16, FLOOR[0], { at: [(IN.x + 0.08) / 2, DECK - 0.05, -D / 2] }),
  )
  const R = 1.4
  const pane = new Vector3(A / 2 + 0.1, 2.12, 0.02)
  const circle = new Shape()
  circle.absarc(0, 0, R, 0, Math.PI * 2, false)
  put(decal(bag, circle, R * 2, R * 2, true, sunset), pane.x, pane.y, pane.z)
  // (Two halves: one whole ring this big shows its corners.)
  for (const s of [0, 1]) out.push(P.torus(R + 0.03, 0.07, OAK, { at: [pane.x, pane.y, 0.03], rot: [0, 0, s * Math.PI] }, Math.PI))

  // ---- The ticket wall: upright timber boards round the window ----
  // (Its own axes: u along it from the front corner, and out from it.)
  const u = new Vector2(Math.cos(TURN), -Math.sin(TURN))
  const wall = (along: number, y: number, off: number): [number, number, number] => [A + u.x * along - u.y * off, y, u.y * along + u.x * off]
  const onWall = (w: number, h: number, d: number, c: string, along: number, y: number, off: number) => P.box(w, h, d, c, { at: wall(along, y, off), rot: [0, TURN, 0] })
  const N = Math.round(LONG / 0.155)
  for (let i = 0; i < N; i++) {
    const at = ((i + 0.5) * LONG) / N
    const w = LONG / N - 0.014
    const c = TIMBER[(i * 7 + (i >> 2)) % 4]
    if (at < HOLE.u0 || at > HOLE.u1) out.push(onWall(w, TOP - DECK, 0.1, c, at, (TOP + DECK) / 2, 0))
    else out.push(onWall(w, HOLE.y0 - DECK, 0.1, c, at, (HOLE.y0 + DECK) / 2, 0), onWall(w, TOP - HOLE.y1, 0.1, c, at, (TOP + HOLE.y1) / 2, 0))
    // The front of the counter.
    if (at > 0.45 && at < 3.4) out.push(onWall(w, 0.86, 0.06, TIMBER[(i * 5 + 1) % 4], at, DECK + 0.43, 0.36))
  }
  const mid = (HOLE.u0 + HOLE.u1) / 2
  const wide = HOLE.u1 - HOLE.u0
  out.push(
    // (Dark behind the gaps between the boards, its top edge just under theirs so the two don't flicker.)
    onWall(HOLE.u0, TOP - DECK - 0.02, 0.03, '#5B2F1E', HOLE.u0 / 2, (TOP + DECK) / 2 - 0.01, -0.04),
    onWall(LONG - HOLE.u1, TOP - DECK - 0.02, 0.03, '#5B2F1E', (LONG + HOLE.u1) / 2, (TOP + DECK) / 2 - 0.01, -0.04),
    onWall(wide, TOP - HOLE.y1 - 0.02, 0.03, '#5B2F1E', mid, (TOP + HOLE.y1) / 2 - 0.01, -0.04),
    onWall(wide, HOLE.y0 - DECK, 0.03, '#5B2F1E', mid, (HOLE.y0 + DECK) / 2, -0.04),
    onWall(wide + 0.16, 0.09, 0.17, OAK, mid, HOLE.y1 + 0.02, 0.01),
    ...[HOLE.u0 - 0.03, HOLE.u1 + 0.03].map((at) => onWall(0.09, HOLE.y1 - HOLE.y0 + 0.06, 0.17, OAK, at, (HOLE.y0 + HOLE.y1) / 2, 0.01)),
    P.rbox(3.1, 0.09, 0.62, 0.03, WHITE, { at: wall(1.92, DECK + 0.9, 0.24), rot: [0, TURN, 0] }),
    // On the counter: a little bell, the price list and a stack of tickets.
    P.sphere(0.075, '#F2C04A', { at: wall(1.0, DECK + 0.96, 0.36), scale: [1, 0.75, 1] }, 12),
    P.cyl(0.018, 0.018, 0.05, DARK, { at: wall(1.0, DECK + 1.04, 0.36) }, 6),
    P.box(0.3, 0.05, 0.16, '#F7A8B8', { at: wall(2.75, DECK + 0.97, 0.36), rot: [0, TURN + 0.2, 0] }),
    onWall(0.42, 0.72, 0.03, '#F7F7F8', 0.42, 1.95, 0.07), onWall(0.34, 0.16, 0.03, '#2857A8', 0.42, 2.18, 0.08),
    ...[0, 1, 2, 3].map((k) => onWall(0.3, 0.025, 0.03, '#A9ADB8', 0.42, 2.02 - k * 0.09, 0.08)),
  )
  const flat = (g: Group, along: number, y: number, off: number) => put(g, ...wall(along, y, off), TURN)
  const plate = 1.5
  flat(decal(bag, rounded(plate, 0.56, 0.27), plate, 0.56, false, ticket), mid, 2.83, 0.12)
  const seat = wall(2.55, 0, 1.02)
  out.push(P.cyl(0.21, 0.21, 0.07, BENCH, { at: [seat[0], DECK + 0.72, seat[2]] }, 16), P.torus(0.17, 0.018, TIMBER[2], { at: [seat[0], DECK + 0.26, seat[2]], rot: [Math.PI / 2, 0, 0] }))
  for (let k = 0; k < 4; k++) {
    const a = k * (Math.PI / 2) + 0.5
    out.push(P.cyl(0.024, 0.03, 0.72, TIMBER[2], { at: [seat[0] + Math.sin(a) * 0.17, DECK + 0.36, seat[2] + Math.cos(a) * 0.17], rot: [-Math.cos(a) * 0.1, 0, Math.sin(a) * 0.1] }, 6))
  }
  const lamps = [0.5, 1.3, 2.1, 2.9].map((along) => {
    const [x, y, z] = wall(along, TOP + 0.02, 0.82)
    return put(drumLamp(bag), x, y, z)
  })

  // Whoever sells the tickets, at the window.
  const rig = buildAnimal({ ...FOLK[1], open: false }, bag)
  rig.root.children[0].visible = false
  rig.root.position.set(...wall(mid, 1.08, -0.42))
  rig.root.rotation.y = TURN
  rig.root.scale.multiplyScalar(1.05)
  root.add(rig.root)
  const life = new FaceLife(rig)
  const stand = rig.root.position.y
  // (Behind the counter only the wave shows, not a tail behind it.)
  if (rig.tail) rig.tail.visible = false
  const seller = { wave: 0 }

  // ---- The porch: two steps up from a sandy slab, two more at the back to the benches ----
  const planks = (x0: number, x1: number, z0: number, z1: number, y: number) => {
    const n = Math.round((z1 - z0) / 0.2)
    for (let i = 0; i < n; i++) out.push(P.box(x1 - x0, 0.06, (z1 - z0) / n - 0.012, FLOOR[(i * 2) % 3], { at: [(x0 + x1) / 2, y - 0.03, z0 + ((i + 0.5) * (z1 - z0)) / n] }))
  }
  out.push(
    P.box(B - A + 0.9, 0.12, 1.75, '#DCC9A4', { at: [(A + B) / 2 + 0.05, 0.05, 0.85] }),
    P.box(B - A - 0.1, 0.16, 0.7, WHITE, { at: [(A + B) / 2, 0.15, 0.6] }),
    P.box(B - A, DECK - 0.06, D, WHITE, { at: [(A + B) / 2, (DECK - 0.06) / 2, 0.25 - D / 2] }),
    P.box(B - IN.x, 0.14, D + IN.z - 0.35, WHITE, { at: [(B + IN.x) / 2, DECK + 0.08, (IN.z - 0.35 - D) / 2] }),
    P.box(B - IN.x, 0.3, D + IN.z - 0.7, WHITE, { at: [(B + IN.x) / 2, DECK + 0.15, (IN.z - 0.7 - D) / 2] }),
    ...[6.1, 7.95, 9.8].map((x) => P.box(1.1, 0.03, 0.42, '#5A5560', { at: [x, 0.125, 1.32] })),
  )
  planks(A - 0.02, B - 0.05, 0.26, 0.95, 0.27)
  planks(A, B, IN.z - 0.35, 0.28, DECK + 0.02)
  planks(IN.x + 0.1, B, -D + 0.1, IN.z - 0.7, DECK + 0.36)
  block('station steps', A - 0.4, B + 0.5, 0, 1.72, 0, DECK)
  const up = DECK + 0.36
  for (const x of [8.35, 9.95]) {
    out.push(
      P.rbox(1.42, 0.07, 0.44, 0.02, BENCH, { at: [x, up + 0.44, -4.75] }), P.rbox(1.42, 0.36, 0.06, 0.02, BENCH, { at: [x, up + 0.76, -5], rot: [-0.12, 0, 0] }),
      ...[-0.58, 0.58].map((s) => P.box(0.06, 0.44, 0.4, WHITE, { at: [x + s, up + 0.22, -4.75] })),
    )
  }
  // Open at the back to the trees, a pleated white curtain along the top.
  for (const x of [IN.x + 0.12, B - 0.08]) out.push(P.box(0.16, TOP, 0.16, CREAM, { at: [x, TOP / 2, -D + 0.1] }))
  for (let i = 0; i < 20; i++) out.push(P.cyl(0.085, 0.1, 0.62, i % 2 ? '#FFFFFF' : '#E9EDF2', { at: [IN.x + 0.2 + ((i + 0.5) * (B - IN.x - 0.3)) / 20, 3.4, -D + 0.2] }, 6))
  out.push(P.box(B - IN.x, 0.5, 0.12, CREAM, { at: [(B + IN.x) / 2, TOP - 0.2, -D + 0.1] }))
  put(decal(bag, rounded(2.05, 0.52, 0.26), 2.05, 0.52, false, stationName), 9.15, 3.05, IN.z)
  out.push(P.box(2.0, 0.44, 0.04, MAUVE, { at: [9.15, 3.05, IN.z - 0.04] }), ...[8.5, 9.8].map((x) => P.box(0.02, TOP - 3.3, 0.02, DARK, { at: [x, (TOP + 3.3) / 2, IN.z - 0.03] })))
  // Two round lamps on the shop's side.
  for (const [x, y, z] of [[10.1, 3.1, -0.9], [10.15, 2.72, -2.3]] as const)
    out.push(P.cyl(0.012, 0.012, TOP - y, DARK, { at: [x, (TOP + y) / 2, z] }, 5), P.sphere(0.2, '#F0B55C', { at: [x, y, z] }, 14), ...[-0.1, 0, 0.1].map((dy) => P.torus(Math.sqrt(0.04 - dy * dy), 0.014, WEAVE[1], { at: [x, y + dy, z], rot: [Math.PI / 2, 0, 0] })))

  // ---- The timber wall between the porch and the shop ----
  const boards = (x0: number, x1: number, z: number) => {
    const n = Math.round((x1 - x0) / 0.155)
    out.push(P.box(x1 - x0, TOP, 0.06, '#5B2F1E', { at: [(x0 + x1) / 2, TOP / 2, z - 0.05] }))
    for (let i = 0; i < n; i++) out.push(P.box((x1 - x0) / n - 0.014, TOP - 0.1, 0.07, TIMBER[(i * 7 + (i >> 1)) % 4], { at: [x0 + ((i + 0.5) * (x1 - x0)) / n, TOP / 2 + 0.05, z] }))
  }
  boards(B, B + 1.5, 0)
  for (let i = 0; i < 38; i++) out.push(P.box(0.07, TOP - DECK, 0.143, TIMBER[(i * 7 + (i >> 1)) % 4], { at: [B, (TOP + DECK) / 2, -0.05 - i * 0.157] }))
  // The umbrella stand by the step.
  for (let i = 0; i < 5; i++) out.push(P.box(0.075, 0.72, 0.4, OAK, { at: [9.72 + i * 0.09, DECK + 0.38, -0.05] }))
  for (const [i, c] of ['#E46A8C', '#39476B', '#F2C04A'].entries()) out.push(P.cone(0.05, 0.6, c, { at: [9.78 + i * 0.11, DECK + 0.86, -0.05], rot: [Math.PI, 0, (i - 1) * 0.12] }, 7), P.torus(0.045, 0.012, OAK, { at: [9.78 + i * 0.12, DECK + 1.2, -0.05] }, Math.PI))

  // ---- The gift shop: open dark frames, shirts on a rail, shelves, and its painted wall inside ----
  const S0 = B + 1.5
  out.push(
    P.box(W - S0, 0.34, D, WHITE, { at: [(S0 + W) / 2, 0.17, -D / 2] }), P.box(W - S0, 0.05, D - 0.1, TIMBER[2], { at: [(S0 + W) / 2, 0.365, -D / 2] }),
    P.box(W - B, TOP, 0.14, '#F1E7D6', { at: [(B + W) / 2, TOP / 2, -D + 0.07] }), P.box(0.16, TOP, D, WHITE, { at: [W - 0.08, TOP / 2, -D / 2] }),
    P.box(W - S0, 0.75, 0.14, CREAM, { at: [(S0 + W) / 2, TOP - 0.35, -0.08] }),
    // The long pale ledge under the windows.
    P.rbox(W - S0, 0.09, 0.42, 0.03, WHITE, { at: [(S0 + W) / 2, 1.0, 0.12] }), ...[0, 1, 2, 3].map((i) => P.box(0.09, 0.96, 0.09, WHITE, { at: [S0 + 0.3 + (i * (W - S0 - 0.6)) / 3, 0.48, 0.2] })),
  )
  for (let i = 0; i <= 3; i++) out.push(P.box(0.15, TOP - 1, 0.17, i % 3 ? TIMBER[2] : CREAM, { at: [S0 + 0.08 + (i * (W - S0 - 0.16)) / 3, (TOP + 0.3) / 2, -0.06] }))
  for (const y of [0.45, 3.36]) out.push(P.box(W - S0, 0.13, 0.15, TIMBER[2], { at: [(S0 + W) / 2, y, -0.06] }))
  const shirts = ['#FF9CC8', '#FFFFFF', '#FFB08C', '#8FD8D2', '#F7D774', '#C9B5F7', '#FF9474', '#BFE3F5']
  out.push(P.cyl(0.025, 0.025, 2.5, DARK, { at: [S0 + 1.7, 1.95, -1.9], rot: [0, 0, Math.PI / 2] }, 6), ...[0.45, 2.95].map((dx) => P.cyl(0.03, 0.03, 1.6, DARK, { at: [S0 + dx, 1.18, -1.9] }, 6)))
  for (const [i, c] of shirts.entries()) out.push(P.rbox(0.13, 0.72, 0.5, 0.05, c, { at: [S0 + 0.65 + i * 0.3, 1.54, -1.9] }), P.rbox(0.12, 0.2, 0.74, 0.05, c, { at: [S0 + 0.65 + i * 0.3, 1.78, -1.9] }))
  for (const y of [1.2, 1.8, 2.4]) {
    out.push(P.box(2.6, 0.06, 0.4, OAK, { at: [S0 + 1.7, y, -D + 0.36] }))
    for (let i = 0; i < 6; i++) out.push(P.cyl(0.1, 0.12, 0.28, shirts[(i * 3 + Math.round(y * 5)) % 8], { at: [S0 + 0.65 + i * 0.42, y + 0.17, -D + 0.36] }, 10))
  }
  put(picture(bag, 4, 1.5, 160, happiness), W - 2.4, 2.05, -D + 0.16)
  for (let i = 0; i < 9; i++) out.push(P.sphere(0.07, BULB, { at: [S0 + 0.5 + i * 0.82, 3.2 - (i % 2) * 0.08, -1.1] }, 8))

  // ---- The roof: a cream slab, chipboard and rafters under the eaves, and the palm leaves ----
  out.push(P.box(W + 0.5, 0.34, D + 0.3, '#F1ECE0', { at: [W / 2, TOP + 0.42, -D / 2 - 0.12] }), P.box(W, 0.06, D, OSB, { at: [W / 2, TOP + 0.03, -D / 2] }))
  /** An eave from x0 to x1 reaching `reach` out from the wall, a little lower at its edge. */
  const eave = (x0: number, x1: number, reach: number, seed: number) => {
    const tip = 0.17
    const rot: [number, number, number] = [tip, 0, 0]
    const [x, y, z] = [(x0 + x1) / 2, TOP + 0.2 - (Math.tan(tip) * reach) / 2, reach / 2]
    const n = Math.round((x1 - x0) / 1.3)
    out.push(P.box(x1 - x0, 0.05, reach, OSB, { at: [x, y, z], rot }), P.box(x1 - x0, 0.07, reach + 0.04, '#A9AEB8', { at: [x, y + 0.06, z], rot }), P.box(x1 - x0, 0.17, 0.09, CREAM, { at: [x, y - (Math.tan(tip) * reach) / 2 - 0.05, reach - 0.06] }))
    for (let i = 0; i <= n; i++) out.push(P.box(0.08, 0.11, reach, CREAM, { at: [x0 + 0.05 + (i * (x1 - x0 - 0.1)) / n, y - 0.075, z], rot }))
    out.push(...skirt(x0 - 0.1, x1 + 0.1, TOP + 0.2 - Math.tan(tip) * reach, reach + 0.02, seed))
    block('eaves', x0 - 0.2, x1 + 0.2, 0, reach + 0.15, 3, TOP + 0.5)
  }
  eave(-0.5, A - 0.35, 0.8, 1000)
  eave(A - 0.35, B + 0.45, 1.6, 3000)
  eave(B + 0.45, W + 0.3, 0.85, 5000)
  // The porch's two posts, a long brace from each up to its eave.
  for (const x of [A + 0.02, B - 0.02]) out.push(P.box(0.19, TOP + 0.1, 0.19, CREAM, { at: [x, (TOP + 0.1) / 2, 0.08] }), P.box(0.11, 1.75, 0.11, CREAM, { at: [x, 3.3, 0.77], rot: [0.92, 0, 0] }))

  // ---- Round it: the green bed under the window, pots by the steps, a cone, and the sign where the truck picks you up ----
  out.push(P.box(A - 0.7, 0.16, 1.0, '#C9A78E', { at: [A / 2 - 0.35, 0.06, 0.55] }), P.box(A - 0.9, 0.05, 0.84, '#6B5146', { at: [A / 2 - 0.35, 0.14, 0.53] }))
  block('green bed', 0, A - 0.7, 0, 1.05, 0, 0.5)
  for (let i = 0; i < 9; i++) grow('fern', 0.35 + i * 0.48, 0.12, 0.42 + (i % 2) * 0.32, 0.62 + (i % 3) * 0.1)
  const pot = (x: number, z: number, k: number, y = 0) => {
    out.push(P.cyl(0.24 * k, 0.17 * k, 0.4 * k, WHITE, { at: [x, y + 0.2 * k, z] }, 14), P.cyl(0.21 * k, 0.21 * k, 0.03, '#6B5146', { at: [x, y + 0.39 * k, z] }, 14))
    grow('taro', x, y + 0.42 * k, z, 0.36 * k)
    solids.add(disc('plant pot', STATION.x + x, STATION.z + z, 0.25 * k, LOT_Y, LOT_Y + 1))
  }
  pot(A - 0.55, 1.25, 1)
  pot(B + 0.85, 1.1, 0.9)
  const cone = [B + 1.3, 0.75] as const
  out.push(P.box(0.4, 0.05, 0.4, '#3E3A46', { at: [cone[0], 0.05, cone[1]] }), P.cone(0.17, 0.72, '#F0582E', { at: [cone[0], 0.42, cone[1]] }, 12), P.cyl(0.092, 0.115, 0.12, '#FFFFFF', { at: [cone[0], 0.46, cone[1]] }, 12))
  solids.add(disc('cone', STATION.x + cone[0], STATION.z + cone[1], 0.2, LOT_Y, LOT_Y + 0.8))
  const pole = [B + 2.1, 1.2] as const
  out.push(P.cyl(0.055, 0.065, 3.0, '#2F2C36', { at: [pole[0], 1.5, pole[1]] }, 10), P.cyl(0.06, 0.06, 0.07, '#F2C04A', { at: [pole[0], 3.02, pole[1]] }, 10))
  solids.add(disc('pick-up sign', STATION.x + pole[0], STATION.z + pole[1], 0.12, LOT_Y, LOT_Y + 3.1))
  // (It points back to the truck.)
  const arrow = new Shape([[0.6, 0.15], [-0.46, 0.15], [-0.6, 0], [-0.46, -0.15], [0.6, -0.15]].map(([x, y]) => new Vector2(x, y)))
  const sign = put(decal(bag, arrow, 1.2, 0.3, false, pickUp), pole[0] - 0.62, 2.68, pole[1] + 0.07)
  sign.traverse((o) => o instanceof Mesh && ((o.material as MeshBasicMaterial).side = DoubleSide))

  root.add(solid(merge(out), bag))
  // (In the shade of the porch the white room is still a bright one: the light is on in there.)
  const glow = new Mesh(bag.add(P.box(IN.x - 0.36, TOP - DECK, 0.02, '#FFFFFF', { at: [IN.x / 2, (TOP + DECK) / 2, -D + 0.22] })), bag.add(new MeshBasicMaterial({ color: new Color('#FFF4DF') })))
  glow.userData.castShadow = false
  root.add(glow)
  const world = (x: number, y: number, z: number) => new Vector3(x, y, z).add(root.position)
  return {
    root, lamps, seller,
    sunset: world(pane.x, pane.y, pane.z),
    ticket: world(...wall(mid, 2.1, 0.1)),
    update(dt, t) {
      life.update(dt)
      seller.wave = Math.max(0, seller.wave - dt)
      const k = Math.min(1, dt * 9)
      const on = seller.wave > 0
      rig.armR.rotation.x += ((on ? -0.75 : -0.5) - rig.armR.rotation.x) * k
      rig.armR.rotation.z += ((on ? 1.3 + Math.sin(t * 12) * 0.4 : -0.2) - rig.armR.rotation.z) * k
      rig.root.position.y = stand + (on ? Math.abs(Math.sin(t * 7)) * 0.05 : 0)
      rig.head.rotation.y = on ? -0.1 : Math.sin(t * 0.5) * 0.22
    },
  }
}
