// The sea house itself: a wooden house on stilts over the water, built so it opens like a dollhouse. When she's inside,
// the roof lifts off (`open`) and whichever walls stand between her and the camera sink to a low sill (`front`, `left`,
// `right`). The front wall wears the canvas she paints; the roof's front slope has five holes the shape of a heart, a
// star, a moon, a flower and a circle; the porch is missing five planks.
import { BoxGeometry, BufferAttribute, BufferGeometry, CylinderGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshToonMaterial, PlaneGeometry, Quaternion, Vector3, Color, type Object3D, type Texture } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { Bag } from '../../../../engine3d/dispose'
import { toon, toonGradient } from '../../../../engine3d/toon'
import { K, LOOKS5, WOOD } from './kit'
import { BED_Y, BULBS, DECKS, DIVIDER, BOARD, DOOR, EAVE, FISH_DECK, FISH_POSTS, FRONT_Z, GAP, GAPS, HOLES, JETTY, LADDER, PORCH, RIDGE_H, ROOM, SEA_Y, SIDE, WALL_H, WALL_T, WINDOWS, type Shape } from './layout'
import { bulbCap, bulbGlass, gloss } from './tools'
import { canvas, flooring, Grime, texture, wallpaper, WALL_W, WallPaint, weathered } from './paint'

const { P, merge, solid } = K
const V = (x: number, y: number, z: number) => new Vector3(x, y, z)
interface Hole { x: number; y: number; w: number; h: number }
const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646

/** Splits a wall x0..x1 by h into the rectangles round its holes. */
function around(x0: number, x1: number, h: number, holes: Hole[]): [number, number, number, number][] {
  const xs = [x0, x1, ...holes.flatMap((o) => [o.x - o.w / 2, o.x + o.w / 2])].filter((x) => x >= x0 && x <= x1).sort((a, b) => a - b)
  const out: [number, number, number, number][] = []
  for (let i = 0; i + 1 < xs.length; i++) {
    const [a, b] = [xs[i], xs[i + 1]]
    if (b - a < 1e-4) continue
    let y = 0
    for (const o of holes.filter((q) => Math.abs((a + b) / 2 - q.x) < q.w / 2).sort((p, q) => p.y - q.y)) {
      if (o.y - o.h / 2 > y) out.push([a, b, y, o.y - o.h / 2])
      y = Math.max(y, o.y + o.h / 2)
    }
    if (y < h) out.push([a, b, y, h])
  }
  return out
}
const uvs = (g: BufferGeometry, x0: number, x1: number, h: number) => {
  const p = g.attributes.position
  const uv = new Float32Array(p.count * 2)
  for (let i = 0; i < p.count; i++) uv.set([(p.getX(i) - x0) / (x1 - x0), p.getY(i) / h], i * 2)
  g.setAttribute('uv', new BufferAttribute(uv, 2))
  return g
}
const mapped = (map: Texture, bag: Bag, lift = 1) => {
  const m = bag.add(new MeshToonMaterial({ map, gradientMap: toonGradient() }))
  m.color.setScalar(lift)
  return m
}
/** The front faces away from the sun: its paint is lifted, so a wall looks like the color in the pot. */
const SHADE = 1.32

/** Overlapping boards across a wall (facing +z, standing on y = 0), its texture stretched over the whole of it. */
function clapboards(x0: number, x1: number, h: number, holes: Hole[], mat: MeshToonMaterial, bag: Bag) {
  const parts: BufferGeometry[] = []
  const n = Math.round(h / 0.2)
  const row = h / n
  for (let j = 0; j < n; j++) {
    const y = (j + 0.5) * row
    for (const [a, b, ya, yb] of around(x0, x1, h, holes)) {
      const lo = Math.max(ya, j * row)
      const hi = Math.min(yb, (j + 1) * row)
      if (hi - lo < 0.02) continue
      const g = new BoxGeometry(b - a, hi - lo + 0.012, 0.07)
      g.rotateX(-0.13)
      g.translate((a + b) / 2, (lo + hi) / 2, 0.02 * (1 - (y % row)))
      parts.push(g)
    }
  }
  const g = mergeGeometries(parts)!
  for (const p of parts) p.dispose()
  return new Mesh(bag.add(uvs(g, x0, x1, h)), mat)
}
/** A papered face (facing +z) with its holes cut out. */
function papered(x0: number, x1: number, h: number, holes: Hole[], mat: MeshToonMaterial, bag: Bag) {
  const parts = around(x0, x1, h, holes).map(([a, b, ya, yb]) => new PlaneGeometry(b - a, yb - ya).translate((a + b) / 2, (ya + yb) / 2, 0))
  const g = mergeGeometries(parts)!
  for (const p of parts) p.dispose()
  return new Mesh(bag.add(uvs(g, x0, x1, h)), mat)
}

/** A shape's outline, about 2r across. */
export function outline(s: Shape, r: number): [number, number][] {
  const N = 40
  const at = (f: (a: number) => [number, number]) => Array.from({ length: N }, (_, i) => f((i / N) * Math.PI * 2))
  if (s === 'round') return at((a) => [Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92])
  if (s === 'flower') return at((a) => [Math.cos(a) * r * (0.8 + 0.2 * Math.cos(5 * a)), Math.sin(a) * r * (0.8 + 0.2 * Math.cos(5 * a))])
  if (s === 'heart') return at((a) => [(Math.sin(a) ** 3 * 16 * r) / 17, ((13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a) + 2) * r) / 16]).reverse()
  if (s === 'star') return Array.from({ length: 10 }, (_, i) => {
    const a = Math.PI / 2 + (i * Math.PI) / 5
    const q = i % 2 ? r * 0.52 : r
    return [Math.cos(a) * q, Math.sin(a) * q]
  })
  // The moon: an outer arc and a shallower one back.
  const out: [number, number][] = []
  for (let i = 0; i <= 20; i++) {
    const a = 0.95 + (i / 20) * (Math.PI * 2 - 1.9)
    out.push([Math.cos(a) * r * 0.95 + r * 0.12, Math.sin(a) * r * 0.95])
  }
  const [ex, ey] = out[20]
  for (let i = 1; i < 14; i++) {
    const y = ey + ((-2 * ey) * i) / 14
    out.push([ex - Math.sqrt(Math.max(0, 1 - (y / ey) ** 2)) * r * 0.82, y])
  }
  return out
}
export const GLASS: Record<Shape, string> = { heart: '#FF6FA5', star: '#FFC83D', moon: '#7FB6FF', flower: '#B892FF', round: '#5FD3AE' }

/** A colored glass shape in a pale wooden rim, lying flat (its top is +y, its top edge -z). */
export function glassShape(s: Shape, r: number, bag: Bag) {
  const g = new Group()
  const flat: { rot: [number, number, number] } = { rot: [-Math.PI / 2, 0, 0] }
  g.add(solid(P.prism(outline(s, r), 0.07, WOOD.pale, flat), bag), gloss([P.prism(outline(s, r * 0.82), 0.1, GLASS[s], flat), P.prism(outline(s, r * 0.42), 0.104, new Color(GLASS[s]).lerp(new Color('#FFFFFF'), 0.45).getStyle(), { rot: flat.rot, at: [-r * 0.08, 0, -r * 0.1] })], bag))
  return g
}

export interface House {
  root: Group
  paint: WallPaint
  grime: { mesh: Mesh; art: Grime }[]
  /** The flower boxes under the two windows (they bloom when the glass is clean). */
  blooms: Group[]
  door: Group
  /** The mended planks and the glass shapes, in place (hidden until they're fixed). */
  planks: Group[]
  shapes: Group[]
  /** World places of the roof's holes and a turn that lies flat on it. */
  holeAt: Vector3[]
  tilt: Quaternion
  bulbs: { mesh: Mesh; at: Vector3 }[]
  /** 0 = closed, 1 = the roof off and the front wall down. `yaw`: the camera's, degrees. */
  open(k: number, yaw: number): void
  sidePaint(color: string | null): void
  setWalls(k: number): void
  setFloor(k: number): void
  /** The windows glow and the bulbs light (0..1). */
  glow(k: number): void
  walls: Mesh[]
  floor: Mesh
  /** The half-height wall by the bedroom (out of the way while her wardrobe is open). */
  divider: Object3D
  /** The porch's front rail and the string lights (out of the way for a close-up). */
  rails: Group
  lights: Group
}

const slopeRun = FRONT_Z + WALL_T / 2 + EAVE - (ROOM[2] + ROOM[3]) / 2
const slope = RIDGE_H / (FRONT_Z + WALL_T / 2 - (ROOM[2] + ROOM[3]) / 2)
export const ROOF_ANGLE = Math.atan(slope)
const RIDGE = V(0, WALL_H + RIDGE_H + 0.1, (ROOM[2] + ROOM[3]) / 2)

export function buildHouse(bag: Bag, saved: { paint: string | null; wall: number; floor: number; clean: boolean }): House {
  const root = new Group()
  const [rx0, rx1, rz0, rz1] = ROOM
  const depth = rz1 - rz0
  const r = rng(11)

  // ---------------------------------------------------------------- stilts and the floor's frame
  const under: BufferGeometry[] = [P.box(rx1 - rx0 + 0.34, 0.2, depth + 0.34, WOOD.post, { at: [0, -0.13, (rz0 + rz1) / 2] })]
  const post = (x: number, z: number, top = 0) => under.push(P.cyl(0.11, 0.14, top - BED_Y, WOOD.dark, { at: [x, (top + BED_Y) / 2, z] }, 8), P.cyl(0.17, 0.17, 0.12, '#7FA79C', { at: [x, SEA_Y - 0.06, z] }, 8))
  const inner = [rx0 + 0.1, rx0 / 3, rx1 / 3, rx1 - 0.1]
  for (const x of inner) for (const z of [rz0 + 0.1, (rz0 + rz1) / 2, rz1 - 0.1]) post(x, z, -0.2)
  for (const x of [PORCH[0] + 0.2, -5.2, -1, 3.45, PORCH[1] - 0.2]) for (const z of [4.1, PORCH[3] - 0.15]) post(x, z, -0.12)
  for (const z of [SIDE[2] + 0.2, -0.4]) post(PORCH[1] - 0.2, z, -0.12)
  for (const x of [PORCH[0] - 0.6, (PORCH[0] + JETTY[0]) / 2, JETTY[0] + 0.2]) for (const z of [JETTY[2] + 0.15, JETTY[3] - 0.15]) post(x, z, z > 4 && x > FISH_DECK[0] && x < FISH_DECK[1] ? -0.12 : 0.35)
  for (const [x, z] of FISH_POSTS) post(x, z, 0.3)
  // Cross braces.
  for (const [a, b] of [[inner[0], inner[1]], [inner[2], inner[3]]]) for (const sd of [-1, 1]) under.push(P.box(Math.hypot(b - a, 0.9), 0.1, 0.07, WOOD.dark, { at: [(a + b) / 2, -0.62, 1.82], rot: [0, 0, (sd * 0.9) / (b - a)] }))
  root.add(solid(merge(under), bag))

  // ---------------------------------------------------------------- the decks, plank by plank
  const planks: BufferGeometry[] = []
  const W = 0.23
  for (const [i, [x0, x1, z0, z1]] of DECKS.entries()) {
    const [u0, u1, v0, v1] = [x0, x1, z0, z1]
    const n = Math.round((u1 - u0) / W)
    for (let k = 0; k < n; k++) {
      const x = u0 + ((k + 0.5) * (u1 - u0)) / n
      const c = [WOOD.deck, WOOD.deckB, WOOD.deck, WOOD.old][Math.floor(r() * 4)]
      const put = (a: number, b: number) => planks.push(P.box((u1 - u0) / n - 0.022, 0.08, b - a, c, { at: [x + (r() - 0.5) * 0.008, -0.04 + (r() - 0.5) * 0.012, (a + b) / 2] }))
      const gap = i === 0 && GAPS.some((g) => Math.abs(x - g) < GAP.w / 2)
      const end = (r() - 0.5) * 0.08
      if (gap) {
        put(v0, GAP.z0 + r() * 0.16)
        put(GAP.z1 - r() * 0.16, v1 + end)
      } else put(v0, v1 + end)
    }
    // The beams under them (they show through the gaps).
    planks.push(P.box(u1 - u0, 0.12, 0.12, WOOD.dark, { at: [(u0 + u1) / 2, -0.16, v0 + 0.3] }), P.box(u1 - u0, 0.12, 0.12, WOOD.dark, { at: [(u0 + u1) / 2, -0.16, v1 - 0.25] }))
    if (i === 0) planks.push(P.box(u1 - u0, 0.12, 0.12, WOOD.dark, { at: [(u0 + u1) / 2, -0.16, GAP.z1 + 0.25] }))
  }
  // Rails: short posts with a drooping rope, open at the ladder and the diving board.
  let railTo = planks
  const rail = (x0: number, z0: number, x1: number, z1: number) => {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.3))
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n
      const z = z0 + ((z1 - z0) * i) / n
      railTo.push(P.cyl(0.055, 0.065, 0.62, WOOD.post, { at: [x, 0.31, z] }, 8), P.sphere(0.085, WOOD.white, { at: [x, 0.65, z] }, 10))
      if (i < n)
        for (let s = 0; s < 6; s++) {
          const f = (q: number) => V(x + ((x1 - x0) / n) * q, 0.53 - 0.13 * Math.sin(Math.PI * q), z + ((z1 - z0) / n) * q)
          const a = f(s / 6)
          const b = f((s + 1) / 6)
          const d = b.clone().sub(a)
          railTo.push(P.cyl(0.026, 0.026, d.length() + 0.02, '#F3E3C3', {}, 6).applyQuaternion(new Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2))
        }
    }
  }
  const fz = PORCH[3] - 0.1
  // (The front rail is its own piece: it steps aside while she paints and washes.)
  const railParts: BufferGeometry[] = []
  railTo = railParts
  rail(PORCH[0] + 0.1, fz, LADDER.x - 0.65, fz)
  rail(LADDER.x + 0.65, fz, BOARD.x - 0.75, fz)
  railTo = planks
  const [ex, bz] = [PORCH[1] - 0.1, SIDE[2] + 0.1]
  rail(ex, fz, ex, bz)
  rail(ex, bz, rx1 + 0.2, bz)
  rail(PORCH[0] + 0.1, 1.95, PORCH[0] + 0.1, JETTY[2] - 0.15)
  rail(PORCH[0] + 0.1, 1.95, rx0 - 0.3, 1.95)
  rail(PORCH[0] + 0.1, JETTY[3] + 0.1, PORCH[0] + 0.1, fz)
  // The ladder into the sea.
  for (const s of [-0.3, 0.3]) planks.push(P.cyl(0.05, 0.05, 2.7, WOOD.white, { at: [LADDER.x + s, -0.55, LADDER.z + 0.06] }, 8), P.torus(0.16, 0.05, WOOD.white, { at: [LADDER.x + s, 0.8, LADDER.z - 0.1], rot: [0, Math.PI / 2, 0] }, Math.PI))
  for (let i = 0; i < 5; i++) planks.push(P.cyl(0.04, 0.04, 0.6, '#FF9EC4', { at: [LADDER.x, -0.25 - i * 0.36, LADDER.z + 0.06], rot: [0, 0, Math.PI / 2] }, 8))
  root.add(solid(merge(planks), bag))
  const rails = solid(merge(railParts), bag)
  root.add(rails)

  // ---------------------------------------------------------------- the walls
  const paint = new WallPaint(bag, saved.paint)
  const front = new Group()
  front.position.z = FRONT_Z
  const doorHole = { x: DOOR.x, y: DOOR.h / 2, w: DOOR.w, h: DOOR.h }
  front.add(clapboards(-WALL_W / 2, WALL_W / 2, WALL_H, [doorHole, ...WINDOWS], mapped(paint.tex, bag, SHADE), bag))
  // The other three sides share one canvas: weathered, or her color once she's done.
  const sideArt = canvas(512, 256)
  const sideTex = texture(sideArt.c, bag)
  const sideMat = mapped(sideTex, bag, 1.15)
  const sidePaint = (c: string | null) => {
    if (!c) weathered(sideArt.g, 512, 256, 77)
    else {
      sideArt.g.fillStyle = c === 'rainbow' ? '#FFB9D3' : c
      sideArt.g.fillRect(0, 0, 512, 256)
      if (c === 'rainbow')
        for (let i = 0; i < 13; i++) {
          sideArt.g.fillStyle = ['#FF8FB8', '#FFB98A', '#FFE08A', '#9BE7B0', '#8FD0FF', '#C7B5FF'][i % 6]
          sideArt.g.fillRect(0, (i * 256) / 13, 512, 256 / 13)
        }
    }
    sideTex.needsUpdate = true
  }
  sidePaint(null)
  const wallArt = canvas(2, 2)
  const wallTex = texture(wallArt.c, bag)
  const backMat = mapped(wallTex, bag)
  const sideInMat = mapped(wallTex, bag)
  const backWindow = { x: -3.2, y: 1.62, w: 1.5, h: 0.95 }
  const back = new Group()
  back.position.z = rz0 - WALL_T / 2
  const bout = clapboards(-WALL_W / 2, WALL_W / 2, WALL_H, [{ ...backWindow, x: -backWindow.x }], sideMat, bag)
  bout.rotation.y = Math.PI
  const bin = papered(rx0, rx1, WALL_H, [backWindow], backMat, bag)
  bin.position.z = WALL_T / 2 + 0.005
  bin.userData.pick = 'wall'
  back.add(bout, bin, solid(windowFrame(backWindow, 0.06), bag))
  const side = (s: 1 | -1) => {
    const g = new Group()
    g.position.set(s * (rx1 + WALL_T / 2), 0, (rz0 + rz1) / 2)
    const hole = { x: 0, y: 1.6, w: 1.2, h: 0.9 }
    const out = clapboards(-depth / 2 - 0.16, depth / 2 + 0.16, WALL_H, [hole], sideMat, bag)
    out.rotation.y = (s * Math.PI) / 2
    const inn = papered(-depth / 2, depth / 2, WALL_H, [hole], sideInMat, bag)
    inn.rotation.y = (-s * Math.PI) / 2
    inn.position.x = -s * (WALL_T / 2 + 0.005)
    inn.userData.pick = 'wall'
    const fr = solid(windowFrame(hole, 0.06), bag)
    fr.rotation.y = Math.PI / 2
    g.add(out, inn, fr)
    return { g, inn }
  }
  const left = side(-1)
  const right = side(1)
  root.add(front, back, left.g, right.g)
  const posts: BufferGeometry[] = []
  for (const x of [-WALL_W / 2, WALL_W / 2]) posts.push(P.rbox(0.2, WALL_H, 0.2, 0.04, WOOD.white, { at: [x, WALL_H / 2, 0] }))
  // Round the door and along the top, a white trim; window frames with sills.
  posts.push(P.rbox(0.13, DOOR.h + 0.1, 0.2, 0.03, WOOD.white, { at: [-DOOR.w / 2 - 0.05, DOOR.h / 2, 0.02] }), P.rbox(0.13, DOOR.h + 0.1, 0.2, 0.03, WOOD.white, { at: [DOOR.w / 2 + 0.05, DOOR.h / 2, 0.02] }), P.rbox(DOOR.w + 0.36, 0.15, 0.24, 0.04, WOOD.white, { at: [0, DOOR.h + 0.07, 0.02] }))
  for (const w of WINDOWS) posts.push(...framed(w, 0.1))
  front.add(solid(merge(posts), bag))
  const blooms: Group[] = []
  const glassMat = bag.add(new MeshBasicMaterial({ color: '#CFF1FF', transparent: true, opacity: 0.2, depthWrite: false }))
  const glowMat = bag.add(new MeshBasicMaterial({ color: '#FFD98A', transparent: true, opacity: 0, depthWrite: false }))
  const grime = WINDOWS.map((w, i) => {
    const art = new Grime(bag, w.w, w.h, 5 + i * 9)
    if (saved.clean) art.wipe()
    const mesh = new Mesh(bag.add(new PlaneGeometry(w.w, w.h)), bag.add(new MeshBasicMaterial({ map: art.tex, transparent: true, depthWrite: false })))
    mesh.position.set(w.x, w.y, 0.045)
    mesh.renderOrder = 2
    mesh.visible = !saved.clean
    const pane = new Mesh(bag.add(new PlaneGeometry(w.w, w.h)), glassMat)
    pane.position.set(w.x, w.y, 0.02)
    const warm = new Mesh(pane.geometry, glowMat)
    warm.position.set(w.x, w.y, 0.01)
    front.add(mesh, pane, warm)
    // The flower box.
    front.add(solid(P.rbox(w.w + 0.1, 0.24, 0.26, 0.04, WOOD.white, { at: [w.x, w.y - w.h / 2 - 0.2, 0.2] }), bag))
    const bloom = new Group()
    bloom.position.set(w.x, w.y - w.h / 2 - 0.08, 0.2)
    const fl: BufferGeometry[] = []
    for (let k = 0; k < 9; k++) {
      const x = (k / 8 - 0.5) * (w.w - 0.1)
      const h = 0.1 + r() * 0.12
      fl.push(P.sphere(0.11, ['#6CC27A', '#83D08A'][k % 2], { at: [x, 0.02, (r() - 0.5) * 0.1], scale: [1.1, 0.8, 1] }, 8))
      const c = ['#FF7FB3', '#FFFFFF', '#FFC83D', '#C39BFF'][k % 4]
      for (let p = 0; p < 5; p++) fl.push(P.sphere(0.05, c, { at: [x + Math.cos(p * 1.257) * 0.055, h + Math.sin(p * 1.257) * 0.055, 0.09], scale: [1, 1, 0.5] }, 6))
      fl.push(P.sphere(0.035, k % 4 === 2 ? '#FF8F3D' : '#FFD84D', { at: [x, h, 0.11] }, 6))
    }
    bloom.add(solid(merge(fl), bag))
    bloom.scale.setScalar(saved.clean ? 1 : 0.001)
    front.add(bloom)
    blooms.push(bloom)
    return { mesh, art }
  })
  // The door: hinged on its left.
  const door = new Group()
  door.position.set(-DOOR.w / 2, 0, 0)
  const dw = DOOR.w
  door.add(
    solid(
      merge([
        P.rbox(dw - 0.02, DOOR.h - 0.02, 0.09, 0.03, '#FF9EC4', { at: [dw / 2, DOOR.h / 2, 0] }),
        P.rbox(dw - 0.36, 0.62, 0.12, 0.03, '#FFB9D3', { at: [dw / 2, 0.5, 0] }),
        P.prism(outline('heart', 0.3), 0.115, WOOD.white, { at: [dw / 2, 1.42, 0] }),
        P.prism(outline('heart', 0.22), 0.13, '#BDEBFF', { at: [dw / 2, 1.42, 0] }),
        P.sphere(0.07, '#FFC83D', { at: [dw - 0.16, 1.0, 0.1] }, 12),
      ]),
      bag,
    ),
  )
  front.add(door)
  // A doormat on the porch.
  root.add(solid(merge([P.rbox(1.1, 0.035, 0.6, 0.02, '#C9A06C', { at: [0, 0.02, 2.4] }), P.prism(outline('heart', 0.2), 0.05, '#FF8FB8', { at: [0, 0.02, 2.4], rot: [-Math.PI / 2, 0, 0] })]), bag))

  // ---------------------------------------------------------------- inside: the floor, the half wall
  const floorMat = mapped(texture(canvas(2, 2).c, bag), bag)
  const floor = new Mesh(bag.add(new PlaneGeometry(rx1 - rx0, depth + WALL_T * 2)), floorMat)
  floor.rotation.x = -Math.PI / 2
  floor.position.set(0, 0.004, (rz0 + rz1) / 2 + WALL_T / 2)
  floor.userData.pick = 'floor'
  floor.userData.castShadow = false
  root.add(floor)
  const divider = solid(merge([P.rbox(DIVIDER.t, DIVIDER.h, DIVIDER.z1 - DIVIDER.z0, 0.03, '#FFF3E6', { at: [DIVIDER.x, DIVIDER.h / 2, (DIVIDER.z0 + DIVIDER.z1) / 2] }), P.rbox(DIVIDER.t + 0.1, 0.08, DIVIDER.z1 - DIVIDER.z0 + 0.06, 0.03, WOOD.pale, { at: [DIVIDER.x, DIVIDER.h, (DIVIDER.z0 + DIVIDER.z1) / 2] })]), bag)
  root.add(divider)

  // ---------------------------------------------------------------- the roof: rows of round shingles
  const roof = new Group()
  roof.position.copy(RIDGE)
  const len = Math.hypot(slopeRun, slopeRun * slope)
  const halfW = WALL_W / 2 + 0.4
  const tile = bag.add(new CylinderGeometry(0.25, 0.25, 0.05, 14).scale(1, 1, 1.15))
  const colors = ['#F28C86', '#EE817E', '#F79B90', '#E97A7C'].map((c) => new Color(c))
  const rows = 11
  const spots: { m: Matrix4; c: Color }[] = []
  for (const sd of [1, -1]) {
    const lay = new Quaternion().setFromAxisAngle(V(1, 0, 0), sd * ROOF_ANGLE)
    const n = Math.round((halfW * 2) / 0.44)
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= n; i++) {
        const at = -halfW + ((i + (j % 2) * 0.5) * (halfW * 2)) / n
        const d = 0.12 + (j * (len - 0.2)) / rows
        if (at > halfW + 0.01) continue
        // (The ones at the ends tuck in under the white boards up the gables.)
        const x = Math.max(0.1 - halfW, Math.min(halfW - 0.1, at))
        if (sd > 0 && HOLES.some((h) => Math.hypot(h.x - x, h.d - d) < 0.5)) continue
        // (They're wider than they're far apart, so every other one sits a little lower: level ones would z-fight where
        // they overlap. Rows lie 3 cm over each other, well clear of this.)
        const p = V(x, 0.05 - j * 0.0008 - (i % 2) * 0.01, sd * d).applyQuaternion(lay)
        spots.push({ m: new Matrix4().compose(p, lay.clone().multiply(new Quaternion().setFromAxisAngle(V(1, 0, 0), -sd * 0.09)), V(1, 1, 1)), c: colors[Math.floor(r() * 4)] })
      }
  }
  const tiles = bag.add(new InstancedMesh(tile, toon('#ffffff'), spots.length))
  spots.forEach((s, i) => {
    tiles.setMatrixAt(i, s.m)
    tiles.setColorAt(i, s.c)
  })
  roof.add(tiles)
  const frame: BufferGeometry[] = []
  for (const sd of [1, -1]) frame.push(P.box(halfW * 2, 0.06, len, WOOD.oldB, { at: [0, -0.02 - (Math.sin(ROOF_ANGLE) * len) / 2, (sd * Math.cos(ROOF_ANGLE) * len) / 2], rot: [sd * ROOF_ANGLE, 0, 0] }))
  frame.push(P.cyl(0.17, 0.17, halfW * 2 + 0.46, '#FFE3C2', { at: [0, 0.08, 0], rot: [0, 0, Math.PI / 2] }, 12))
  // White boards along the eaves and up the gables.
  for (const sd of [1, -1]) {
    frame.push(P.rbox(halfW * 2 + 0.08, 0.16, 0.07, 0.03, WOOD.white, { at: [0, -Math.sin(ROOF_ANGLE) * len - 0.02, sd * Math.cos(ROOF_ANGLE) * len] }))
    for (const s of [1, -1]) frame.push(P.rbox(0.13, 0.36, len + 0.12, 0.05, WOOD.white, { at: [s * (halfW + 0.12), -(Math.sin(ROOF_ANGLE) * len) / 2 + 0.01, (sd * Math.cos(ROOF_ANGLE) * len) / 2], rot: [sd * ROOF_ANGLE, 0, 0] }))
  }
  // The gable ends, each with a little round window.
  const gz = (rz1 - rz0) / 2 + 0.16
  for (const s of [1, -1]) {
    frame.push(P.prism([[-gz, 0], [gz, 0], [0, RIDGE_H]], 0.1, '#FFE9D0', { at: [s * (rx1 + 0.08), -RIDGE_H - 0.1, 0], rot: [0, Math.PI / 2, 0] }))
    frame.push(P.torus(0.3, 0.06, WOOD.white, { at: [s * (rx1 + 0.14), -RIDGE_H + 0.45, 0], rot: [0, Math.PI / 2, 0] }), P.cyl(0.28, 0.28, 0.12, '#BDEBFF', { at: [s * (rx1 + 0.08), -RIDGE_H + 0.45, 0], rot: [0, 0, Math.PI / 2] }, 18))
  }
  // Each hole: a board round it, and the dark shape.
  const lie = new Quaternion().setFromAxisAngle(V(1, 0, 0), ROOF_ANGLE)
  const shapes: Group[] = []
  const holeAt: Vector3[] = []
  for (const h of HOLES) {
    const at = V(h.x, 0.06, h.d).applyQuaternion(lie)
    const g = new Group()
    g.position.copy(at)
    g.quaternion.copy(lie)
    g.add(solid(merge([P.cyl(0.61, 0.63, 0.1, WOOD.pale, {}, 28), P.prism(outline(h.shape, 0.44), 0.02, '#4A3A5E', { at: [0, 0.055, 0], rot: [-Math.PI / 2, 0, 0] })]), bag))
    const glass = glassShape(h.shape, 0.45, bag)
    glass.position.y = 0.08
    glass.visible = false
    g.add(glass)
    shapes.push(glass)
    roof.add(g)
    holeAt.push(at.clone().add(RIDGE))
  }
  roof.add(solid(merge(frame), bag))
  // A weathercock in the shape of a fish, on the ridge.
  const cock = solid(merge([P.cyl(0.025, 0.025, 0.7, WOOD.dark, { at: [0, 0.35, 0] }, 6), P.sphere(0.2, '#FFC83D', { at: [0, 0.78, 0], scale: [1.5, 0.8, 0.35] }, 14), P.prism([[0, 0], [0.26, 0.2], [0.26, -0.2]], 0.06, '#FF9A3D', { at: [0.24, 0.78, 0] }), P.sphere(0.03, '#2B2330', { at: [-0.17, 0.82, 0.06] }, 6)]), bag)
  cock.position.set(-3.2, 0.1, 0)
  roof.add(cock)
  root.add(roof)

  // ---------------------------------------------------------------- mended planks
  const fixed = GAPS.map((x, i) => {
    const g = plank(i, bag)
    g.position.set(x, 0, (GAP.z0 + GAP.z1) / 2)
    g.visible = false
    root.add(g)
    return g
  })

  // ---------------------------------------------------------------- the string lights over the porch
  const lights = new Group()
  const line: BufferGeometry[] = []
  const lx0 = PORCH[0] + 0.1
  const lx1 = PORCH[1] - 0.1
  /** How tall the posts are: the string hangs over Mom's and Dad's heads on their bench, not across their faces. */
  const LIGHT_POST = 3.4
  for (const x of [lx0, lx1]) line.push(P.cyl(0.05, 0.06, LIGHT_POST, WOOD.white, { at: [x, LIGHT_POST / 2, PORCH[3] - 0.1] }, 8), P.sphere(0.09, '#FF8FB8', { at: [x, LIGHT_POST + 0.04, PORCH[3] - 0.1] }, 10))
  // From a post at each corner of the porch to a hook over the door.
  const ends = [V(lx0, LIGHT_POST - 0.04, PORCH[3] - 0.1), V(DOOR.x, 2.5, FRONT_Z + EAVE + 0.08), V(lx1, LIGHT_POST - 0.04, PORCH[3] - 0.1)]
  line.push(P.torus(0.05, 0.018, '#FFD27A', { at: [DOOR.x, 2.5, FRONT_Z + EAVE + 0.08] }))
  const wire = (u: number) => {
    const k = u < 0.5 ? 0 : 1
    const f = u * 2 - k
    const p = ends[k].clone().lerp(ends[k + 1], f)
    p.y -= 0.42 * Math.sin(Math.PI * f)
    return p
  }
  for (let i = 0; i < 40; i++) {
    const a = wire(i / 40)
    const b = wire((i + 1) / 40)
    const d = b.clone().sub(a)
    line.push(P.cyl(0.014, 0.014, d.length(), '#5E5468', {}, 5).applyQuaternion(new Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())).translate((a.x + b.x) / 2, (a.y + b.y) / 2, a.z))
  }
  lights.add(solid(merge(line), bag))
  const off = toon('#D9D3E2')
  const shape = bag.add(bulbGlass())
  const bulbs = Array.from({ length: BULBS }, (_, i) => {
    const at = wire((i + 0.5) / BULBS)
    at.y -= 0.2
    const cap = solid(merge(bulbCap()), bag)
    cap.position.copy(at)
    const mesh = new Mesh(shape, off)
    mesh.position.copy(at)
    mesh.userData.pick = `bulb:${i}`
    lights.add(cap, mesh)
    return { mesh, at }
  })
  root.add(lights)

  // Each surface owns its picture, so a new pattern lets the old one go.
  const skin = (m: MeshToonMaterial) => {
    const own = bag.add(new Bag())
    return (c: HTMLCanvasElement) => {
      own.dispose()
      m.map = texture(c, own)
    }
  }
  const [backSkin, sideSkin, floorSkin] = [backMat, sideInMat, floorMat].map(skin)
  const setWalls = (k: number) => {
    backSkin(wallpaper(k, rx1 - rx0, WALL_H))
    sideSkin(wallpaper(k, depth, WALL_H))
  }
  const setFloor = (k: number) => floorSkin(flooring(k, rx1 - rx0, depth))
  setWalls(saved.wall)
  setFloor(saved.floor)

  const low = 0.07
  return {
    root, paint, grime, blooms, door, planks: fixed, shapes, bulbs, holeAt, tilt: lie, sidePaint, setWalls, setFloor, floor, divider, rails, lights,
    walls: [bin, left.inn, right.inn],
    open(k, yaw) {
      const e = k * k * (3 - 2 * k)
      roof.position.set(RIDGE.x, RIDGE.y + e * 7, RIDGE.z - e * 3)
      roof.rotation.x = -e * 0.35
      roof.visible = k < 0.97
      // (Lying flat with the wall, it was a pink stick across the floor.)
      door.visible = k < 0.6
      front.scale.y = 1 - e * (1 - low)
      const l = yaw < -20 ? e : 0
      const rr = yaw > 20 ? e : 0
      left.g.scale.y += (1 - l * (1 - low * 2) - left.g.scale.y) * 0.2
      right.g.scale.y += (1 - rr * (1 - low * 2) - right.g.scale.y) * 0.2
    },
    glow(k) {
      glowMat.opacity = k * 0.8
    },
  }
}

/** One new plank, in its own candy color, with its two nails' holes. */
export function plank(i: number, bag: Bag) {
  const c = ['#FF9EC4', '#FFD27A', '#93E4C6', '#C3B1FF', '#94D0FF'][i % 5]
  const L = GAP.z1 - GAP.z0 + 0.1
  const g = new Group()
  g.add(solid(merge([P.rbox(GAP.w - 0.02, 0.1, L, 0.03, c, { at: [0, -0.035, 0] }), P.box(GAP.w * 0.6, 0.012, L * 0.8, LOOKS5[0].c, { at: [0, 0.011, 0], scale: [0.06, 1, 1] })]), bag))
  return g
}

/** A white frame with a cross and a sill, round a window hole. */
function framed(w: Hole, t: number): BufferGeometry[] {
  return [
    P.rbox(w.w + 0.18, 0.11, t + 0.12, 0.03, WOOD.white, { at: [w.x, w.y + w.h / 2 + 0.03, 0.02] }),
    P.rbox(w.w + 0.26, 0.1, t + 0.2, 0.03, WOOD.white, { at: [w.x, w.y - w.h / 2 - 0.03, 0.05] }),
    P.rbox(0.11, w.h, t + 0.1, 0.03, WOOD.white, { at: [w.x - w.w / 2 - 0.03, w.y, 0.02] }),
    P.rbox(0.11, w.h, t + 0.1, 0.03, WOOD.white, { at: [w.x + w.w / 2 + 0.03, w.y, 0.02] }),
    P.rbox(0.05, w.h, 0.05, 0.02, WOOD.white, { at: [w.x, w.y, 0] }),
    P.rbox(w.w, 0.05, 0.05, 0.02, WOOD.white, { at: [w.x, w.y, 0] }),
  ]
}
const windowFrame = (w: Hole, t: number) => merge(framed(w, t))
