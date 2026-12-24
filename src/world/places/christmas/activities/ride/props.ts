// Christmas things built from the toy kit (engine3d/geo.ts): presents, candy canes, cottages, pines, lamps, snowmen,
// the arches, the sleigh, the bridge and its train, the big tree. Anything that gives light goes in `glow` (drawn with
// a plain bright material, so the look's bloom picks it up); the rest is toon-shaded.
import { AdditiveBlending, Color, Group, Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry, type BufferGeometry, type Texture } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import { merge, P, placeMatrix, sculpt, solid, type PartOpts, type V3 } from '../../../../engine3d/geo'
import { radialAlpha, softTexture } from '../../../../engine3d/softTexture'

export type Parts = BufferGeometry[]
/** What a thing is made of: its toon parts, and the parts that shine. */
export interface Made { main: Parts; glow: Parts }
export const made = (): Made => ({ main: [], glow: [] })

export const C = {
  snow: '#F6F7FF', snowShade: '#D5DBFA', red: '#E8344E', deep: '#B81D3C', white: '#FFFDF8', green: '#2FA37C', pine: '#1F7A6B', pineDeep: '#175E5C',
  gold: '#FFC83D', pink: '#FF8FB8', wood: '#8A5A44', woodDeep: '#63402F', ink: '#33283F', ice: '#A9DCF8', skin: '#FFD3B8',
}
const BULBS = ['#FF5A6E', '#FFD24A', '#5BE3A0', '#6EC3FF', '#FF9BD0']
export const bulb = (i: number) => BULBS[i % BULBS.length]
const WARM = '#FFD873'

const m4 = new Matrix4()
export function move(parts: Parts, o: PartOpts) {
  m4.copy(placeMatrix(o))
  for (const g of parts) g.applyMatrix4(m4)
  return parts
}
export function put(to: Made, from: Made, o: PartOpts) {
  to.main.push(...move(from.main, o))
  to.glow.push(...move(from.glow, o))
}

/** The bright materials: `twinkle` ones breathe in turn (RideWorld.update). */
export function glowMaterials(bag: Bag) {
  const make = () => bag.add(new MeshBasicMaterial({ vertexColors: true }))
  return { steady: make(), a: make(), b: make() }
}
/** One finished thing: its toon mesh and its bright mesh in one group. */
export function finish(t: Made, bag: Bag, glow: MeshBasicMaterial): Group {
  const g = t.main.length ? solid(merge(t.main), bag, false) : new Group()
  if (t.glow.length) g.add(new Mesh(bag.add(merge(t.glow)), glow))
  return g
}

let halo: Texture | null = null
export const haloMap = () => (halo ??= softTexture(64, 64, [255, 255, 255], (x, y) => radialAlpha(Math.hypot(x - 32, y - 32), 32, [[0, 1], [0.25, 0.6], [0.6, 0.18], [0.94, 0], [1, 0]])))
/** A soft round light (additive): under a lamp, round the star, behind the moon. Flat on the ground unless `up`. */
export function light(color: string, size: number, opacity: number, bag: Bag, up = false) {
  const mat = bag.add(new MeshBasicMaterial({ map: haloMap(), color, transparent: true, opacity, blending: AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4 }))
  const m = new Mesh(bag.add(new PlaneGeometry(size, size)), mat)
  if (!up) m.rotation.x = -Math.PI / 2
  m.renderOrder = 3
  return m
}

// ---- Presents ----
/** Paper and ribbon. The last one is gold: ten presents. */
export const PAPERS: [string, string][] = [['#FF6FA5', '#FFFDF8'], ['#7C6BF2', '#FFD24A'], ['#35C79A', '#FF5A7A'], ['#FF5468', '#FFE27A'], ['#58B8FF', '#FFFDF8'], ['#FFFDF8', '#E8344E'], ['#FFC83D', '#E8344E']]
export const GOLD = 6
export const GIFT = 0.36
export function gift(kind: number, size = GIFT): Parts {
  const [paper, ribbon] = PAPERS[kind]
  const s = size
  const out = [
    P.rbox(s, s * 0.8, s, s * 0.09, paper, { at: [0, s * 0.4, 0] }),
    P.rbox(s * 1.06, s * 0.2, s * 1.06, s * 0.06, paper, { at: [0, s * 0.8, 0] }),
    P.box(s * 0.2, s * 0.92, s * 1.08, ribbon, { at: [0, s * 0.46, 0] }),
    P.box(s * 1.08, s * 0.92, s * 0.2, ribbon, { at: [0, s * 0.46, 0] }),
    P.sphere(s * 0.1, ribbon, { at: [0, s * 0.97, 0] }, 10),
  ]
  for (const k of [-1, 1]) out.push(P.torus(s * 0.13, s * 0.05, ribbon, { at: [k * s * 0.17, s * 1.0, 0], rot: [0.2, k * 0.5, 0], scale: [1.15, 0.8, 1] }))
  return out
}

// ---- Candy canes ----
/** A striped stick from `y0` to `y0 + h`. */
function stick(r: number, h: number, n: number, x = 0, y0 = 0, a = C.red, b = C.white): Parts {
  return Array.from({ length: n }, (_, i) => P.cyl(r, r, h / n, i % 2 ? b : a, { at: [x, y0 + (i + 0.5) * (h / n), 0] }, 10))
}
function hoop(R: number, r: number, n: number, at: V3, from = 0, arc = Math.PI, a = C.red, b = C.white): Parts {
  return Array.from({ length: n }, (_, i) => P.torus(R, r, i % 2 ? b : a, { at, rot: [0, 0, from + (i / n) * arc] }, arc / n + 0.01, Math.max(4, Math.round(26 / n)), 8))
}
export function cane(h = 2, r = 0.1): Parts {
  const R = r * 3.4
  return [...stick(r, h, 7), ...hoop(R, r, 5, [R, h, 0], 0.15, Math.PI - 0.15), P.sphere(r * 1.0, C.red, { at: [R + R * Math.cos(0.15), h + R * Math.sin(0.15), 0] }, 10), P.sphere(r * 2.6, C.snow, { at: [0, 0, 0], scale: [1.3, 0.6, 1.3] }, 12)]
}

// ---- Trees ----
export function pine(h = 4, lights = true, seed = 0): Made {
  const t = made()
  const seg = lights ? 12 : 7
  t.main.push(P.cyl(h * 0.035, h * 0.05, h * 0.2, C.woodDeep, { at: [0, h * 0.1, 0] }, 7))
  for (let i = 0; i < 4; i++) {
    const r = h * (0.29 - i * 0.055)
    const y = h * (0.28 + i * 0.19)
    t.main.push(P.cone(r, h * 0.32, i % 2 ? C.pine : C.pineDeep, { at: [0, y, 0], rot: [0, i * 0.7 + seed, 0] }, seg))
    t.main.push(P.cone(r * 0.74, h * 0.22, C.snow, { at: [0, y + h * 0.058, 0], rot: [0, i, 0] }, seg))
    if (lights) for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2 + i * 0.5 + seed
      t.glow.push(P.sphere(h * 0.017, bulb(k + i), { at: [Math.cos(a) * r * 0.93, y - h * 0.135, Math.sin(a) * r * 0.93] }, 6))
    }
  }
  return t
}

// ---- Houses ----
const WALLS = ['#F2A7B8', '#C98A5E', '#B8A4EE', '#F6C98F', '#8FC7D9', '#E68F87']
const TRIM = ['#FFF4EA', '#FFF4EA', '#FFFFFF', '#FFF7EC', '#FFFFFF', '#FFF4EA']
const DOORS = ['#E8344E', '#2FA37C', '#FF8FB8', '#5C7BE0', '#E8344E', '#7C5BD0']
export const HOUSE = { w: 3.6, d: 3, wall: 2.1, chimney: [0.95, 4.0, -0.3] as V3 }
/** A gingerbread cottage, its door toward +z. `windows` false: nobody home yet (the flight lights them). */
export function cottage(look: number, detail = true, windows = true): Made {
  const t = made()
  const { w, d, wall } = HOUSE
  const trim = TRIM[look]
  t.main.push(P.rbox(w, wall, d, 0.12, WALLS[look], { at: [0, wall / 2, 0] }))
  t.main.push(P.prism([[-w / 2, 0], [w / 2, 0], [0, 1.55]], d * 0.98, WALLS[look], { at: [0, wall - 0.02, 0] }))
  // The roof: a colored slab each side with a thick quilt of snow over it.
  const pitch = Math.atan2(1.55, w / 2)
  const len = Math.hypot(1.55, w / 2) + 0.42
  for (const s of [-1, 1]) {
    const cxr = s * (len / 2 - 0.02) * Math.cos(pitch)
    const cy = wall + 1.62 - (len / 2) * Math.sin(pitch)
    t.main.push(P.rbox(len, 0.12, d + 0.7, 0.05, DOORS[(look + 2) % 6], { at: [cxr, cy, 0], rot: [0, 0, -s * pitch] }))
    t.main.push(P.rbox(len * 0.95, 0.26, d + 0.6, 0.13, C.snow, { at: [cxr + s * 0.04, cy + 0.16, 0], rot: [0, 0, -s * pitch] }))
    if (detail) for (let k = 0; k < 6; k++) t.main.push(P.sphere(0.17, C.snow, { at: [s * (w / 2 + 0.24), wall + 0.02 - (k % 2) * 0.05, (k - 2.5) * 0.62], scale: [0.8, 1.15, 1.3] }, 9))
  }
  t.main.push(P.capsule(0.15, d + 0.35, C.snow, { at: [0, wall + 1.72, 0], rot: [Math.PI / 2, 0, 0] }))
  // The chimney with its cap of snow.
  const [hx, hy, hz] = HOUSE.chimney
  t.main.push(P.rbox(0.62, 1.5, 0.62, 0.05, '#C4574F', { at: [hx, hy - 0.75, hz] }), P.rbox(0.78, 0.16, 0.78, 0.05, '#E9C7B4', { at: [hx, hy, hz] }))
  // Door, step, windows, all in the front wall.
  const z = d / 2
  if (detail) {
    t.main.push(P.rbox(0.92, 1.35, 0.1, 0.05, trim, { at: [0, 0.7, z] }), P.rbox(0.74, 1.25, 0.12, 0.05, DOORS[look], { at: [0, 0.64, z + 0.03] }))
    t.main.push(P.torus(0.17, 0.06, C.green, { at: [0, 0.98, z + 0.12] }, Math.PI * 2, 14, 6), P.sphere(0.06, C.red, { at: [0, 0.81, z + 0.17] }, 8), P.sphere(0.045, C.gold, { at: [0.27, 0.6, z + 0.1] }, 8))
    t.main.push(P.rbox(1.3, 0.14, 0.6, 0.06, C.snow, { at: [0, 0.07, z + 0.3] }))
    for (const s of [-1, 1]) t.main.push(...move(cane(1.15, 0.055), { at: [s * 0.8, 0, z + 0.25], rot: [0, s > 0 ? 0 : Math.PI, 0] }))
  }
  const pane = (x: number, y: number, r: number) => {
    t.main.push(P.box(r * 2.4, r * 2.4, 0.08, trim, { at: [x, y, z + 0.01] }))
    ;(windows ? t.glow : t.main).push(P.box(r * 1.9, r * 1.9, 0.06, windows ? WARM : '#3B3F78', { at: [x, y, z + 0.04] }))
    if (detail) t.main.push(P.box(0.05, r * 1.9, 0.05, trim, { at: [x, y, z + 0.07] }), P.box(r * 1.9, 0.05, 0.05, trim, { at: [x, y, z + 0.07] }), P.rbox(r * 2.7, 0.12, 0.2, 0.05, C.snow, { at: [x, y - r * 1.2, z + 0.08] }))
  }
  for (const s of [-1, 1]) pane(s * 1.18, 1.12, 0.3)
  pane(0, wall + 0.55, 0.24)
  // Side windows too: she sees them as she comes up the lane.
  for (const s of [-1, 1]) for (const k of [-0.65, 0.65]) {
    t.main.push(P.box(0.08, 0.72, 0.62, trim, { at: [s * (w / 2 + 0.01), 1.12, k] }))
    ;(windows ? t.glow : t.main).push(P.box(0.06, 0.56, 0.46, windows ? WARM : '#3B3F78', { at: [s * (w / 2 + 0.05), 1.12, k] }))
  }
  // Lights along the gable.
  if (detail && windows) for (const s of [-1, 1]) for (let k = 0; k < 7; k++) t.glow.push(P.sphere(0.062, bulb(k), { at: [s * (0.12 + k * 0.3), wall + 1.5 - k * 0.3 * Math.tan(pitch), z + 0.4] }, 7))
  return t
}
/** The light a house shows once its present lands: windows, and bulbs up the gable and along the roof. */
export function houseLights(): Parts {
  const { w, d, wall } = HOUSE
  const z = d / 2
  const out: Parts = []
  for (const s of [-1, 1]) {
    out.push(P.box(0.6, 0.6, 0.08, WARM, { at: [s * 1.18, 1.12, z + 0.06] }))
    for (const k of [-0.65, 0.65]) out.push(P.box(0.08, 0.6, 0.5, WARM, { at: [s * (w / 2 + 0.07), 1.12, k] }))
    for (let k = 0; k < 7; k++) out.push(P.sphere(0.085, bulb(k), { at: [s * (0.12 + k * 0.32), wall + 1.62 - k * 0.27, z + 0.42] }, 7))
    for (let k = 0; k < 6; k++) out.push(P.sphere(0.085, bulb(k + 2), { at: [s * (w / 2 + 0.34), wall + 0.08, (k - 2.5) * 0.62] }, 7))
  }
  for (let k = 0; k < 6; k++) out.push(P.sphere(0.09, bulb(k), { at: [0, wall + 1.95, (k - 2.5) * 0.6] }, 7))
  out.push(P.box(0.48, 0.48, 0.08, WARM, { at: [0, wall + 0.55, z + 0.06] }))
  return out
}

export function lamp(): Made {
  const t = made()
  t.main.push(...stick(0.06, 2.3, 9), P.cyl(0.16, 0.2, 0.2, C.snow, { at: [0, 0.1, 0] }, 12), P.cyl(0.2, 0.12, 0.08, C.ink, { at: [0, 2.32, 0] }, 10), P.cone(0.26, 0.2, C.ink, { at: [0, 2.86, 0] }, 10), P.sphere(0.2, C.snow, { at: [0, 2.92, 0], scale: [1.1, 0.5, 1.1] }, 10))
  t.main.push(P.torus(0.17, 0.05, C.green, { at: [0, 1.95, 0.08] }, Math.PI * 2, 14, 6), P.sphere(0.06, C.red, { at: [0, 1.78, 0.13] }, 8))
  t.glow.push(P.sphere(0.2, '#FFE39A', { at: [0, 2.58, 0], scale: [1, 1.15, 1] }, 12))
  return t
}
/** A string of lights between two points, sagging in the middle. */
export function garland(a: V3, b: V3, sag: number, n: number, seed = 0): Made {
  const t = made()
  const at = (k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - sag * 4 * k * (1 - k), a[2] + (b[2] - a[2]) * k]
  for (let i = 0; i < n; i++) {
    const p = at(i / n)
    const q = at((i + 1) / n)
    const d = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2])
    const yaw = Math.atan2(q[0] - p[0], q[2] - p[2])
    t.main.push(P.cyl(0.018, 0.018, d, C.ink, { at: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], rot: [Math.PI / 2 - Math.asin((q[1] - p[1]) / d), yaw, 0], order: 'YXZ' }, 4))
    if (i) t.glow.push(P.sphere(0.1, bulb(i + seed), { at: [p[0], p[1] - 0.1, p[2]], scale: [1, 1.25, 1] }, 8))
  }
  return t
}

// ---- Snowman: the head comes off, so it's its own piece ----
export function snowman(bag: Bag) {
  const root = new Group()
  const body = solid(merge([
    P.sphere(0.46, C.snow, { at: [0, 0.38, 0], scale: [1, 0.92, 1] }, 20), P.sphere(0.34, C.snow, { at: [0, 0.98, 0] }, 18),
    P.sphere(0.04, C.ink, { at: [0, 1.06, 0.33] }, 8), P.sphere(0.04, C.ink, { at: [0, 0.92, 0.34] }, 8),
    P.torus(0.24, 0.075, C.red, { at: [0, 1.24, 0], rot: [Math.PI / 2, 0, 0] }), P.capsule(0.065, 0.26, C.red, { at: [0.15, 1.04, 0.3], rot: [-0.25, 0, 0.2] }),
    ...[-1, 1].flatMap((s) => [P.capsule(0.03, 0.42, C.woodDeep, { at: [s * 0.5, 1.12, 0], rot: [0, 0, -s * 0.9] }), P.capsule(0.02, 0.12, C.woodDeep, { at: [s * 0.68, 1.34, 0], rot: [0, 0, s * 0.3] })]),
  ]), bag)
  const head = solid(merge([
    P.sphere(0.27, C.snow, { at: [0, 0.22, 0] }, 18), P.cone(0.055, 0.3, '#FF8A3D', { at: [0, 0.2, 0.38], rot: [Math.PI / 2, 0, 0] }, 10),
    ...[-1, 1].flatMap((s) => [P.sphere(0.042, C.ink, { at: [s * 0.1, 0.29, 0.235] }, 10), P.sphere(0.013, '#FFFFFF', { at: [s * 0.1 + 0.014, 0.306, 0.272] }, 6), P.sphere(0.05, '#FFB3CC', { at: [s * 0.17, 0.18, 0.2], scale: [1, 0.7, 0.4] }, 8)]),
    ...[-2, -1, 0, 1, 2].map((k) => P.sphere(0.018, C.ink, { at: [k * 0.045, 0.1 + k * k * 0.009, 0.245 - Math.abs(k) * 0.006] }, 6)),
    P.cyl(0.2, 0.2, 0.28, C.ink, { at: [0, 0.56, 0] }, 16), P.cyl(0.32, 0.32, 0.04, C.ink, { at: [0, 0.43, 0] }, 18), P.cyl(0.206, 0.206, 0.07, C.red, { at: [0, 0.48, 0] }, 16),
  ]), bag)
  head.position.y = 1.24
  root.add(body, head)
  return { root, body, head }
}

// ---- The arches ----
/** Two candy arches side by side; what each one gives floats in its middle (the world adds it). */
export function arches(): Made {
  const t = made()
  for (const [s, a, b] of [[-1, C.red, C.white], [1, '#6EC3FF', C.white]] as const) {
    const x = s * 2
    for (const e of [-1, 1]) t.main.push(...stick(0.13, 1.7, 7, x + e * 1.55, 0, a, b)) // (ARCH in course.ts)
    t.main.push(...hoop(1.55, 0.13, 13, [x, 1.7, 0], 0, Math.PI, a, b))
    for (let i = 0; i <= 14; i++) {
      const k = (i / 14) * Math.PI
      t.glow.push(P.sphere(0.075, s < 0 ? (i % 2 ? '#FFD24A' : '#FF8FA8') : i % 2 ? '#BFEAFF' : '#FFFFFF', { at: [x + Math.cos(k) * 1.75, 1.7 + Math.sin(k) * 1.75, 0] }, 7))
    }
    t.main.push(P.torus(0.16, 0.07, C.gold, { at: [x - 0.18, 3.42, 0.1], scale: [1.2, 0.8, 1] }), P.torus(0.16, 0.07, C.gold, { at: [x + 0.18, 3.42, 0.1], scale: [1.2, 0.8, 1] }), P.sphere(0.12, C.gold, { at: [x, 3.42, 0.14] }, 10))
  }
  for (const x of [-3.55, 0, 3.55]) t.main.push(P.sphere(0.42, C.snow, { at: [x, 0.02, 0], scale: [1, 0.5, 1] }, 14))
  return t
}

/** The giant cookie: a gingerbread star-shape would be fiddly to read from behind, a chocolate chip one is a cookie. */
export function cookie(bag: Bag) {
  const parts = [P.cyl(0.95, 0.95, 0.26, '#D9985B', { rot: [Math.PI / 2, 0, 0] }, 28), P.torus(0.93, 0.13, '#C98347', {})]
  const R = 0.62
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4
    const d = R * Math.sqrt((i + 0.4) / 8)
    for (const z of [-0.14, 0.14]) parts.push(P.sphere(0.12, i % 3 ? '#6B3E2A' : '#FF6FA5', { at: [Math.cos(a) * d, Math.sin(a) * d, z], scale: [1, 0.9, 0.5] }, 10))
  }
  return solid(merge(parts), bag)
}

// ---- The sleigh: its nose toward -z, its floor at y 0.45 ----
export function sleigh(bag: Bag, glow: MeshBasicMaterial): Group {
  const t = made()
  // The hull, scooped up at the front and the back.
  const side = (s: number) => {
    const pts: [number, number][] = [[-1.5, 1.35], [-1.62, 1.75], [-1.38, 1.72], [-1.05, 1.18], [-0.2, 1.05], [0.62, 1.15], [1.05, 1.62], [1.4, 1.98], [1.62, 1.8], [1.5, 1.1], [1.2, 0.55], [0.8, 0.42], [-1.0, 0.42], [-1.32, 0.7]]
    const g = P.prism(pts, 0.12, C.red, { rot: [0, Math.PI / 2, 0] })
    move([g], { at: [s * 0.88, 0, 0] })
    t.main.push(g)
    for (let i = 1; i < 8; i++) {
      const [a, b] = [pts[i], pts[i + 1]]
      const [za, zb] = [-a[0], -b[0]]
      const dz = zb - za
      const dy = b[1] - a[1]
      t.main.push(P.capsule(0.07, Math.hypot(dz, dy), C.gold, { at: [s * 0.88, (a[1] + b[1]) / 2, (za + zb) / 2], rot: [Math.atan2(dz, dy), 0, 0] }))
    }
    // The runner, curling up at the nose.
    t.main.push(P.capsule(0.06, 2.9, C.gold, { at: [s * 0.8, 0.07, 0.1], rot: [Math.PI / 2, 0, 0] }))
    t.main.push(P.torus(0.42, 0.06, C.gold, { at: [s * 0.8, 0.49, -1.35], rot: [0, Math.PI / 2, -Math.PI / 2] }, Math.PI * 1.15))
    for (const z of [-0.8, 0.9]) t.main.push(P.cyl(0.045, 0.045, 0.42, C.gold, { at: [s * 0.8, 0.26, z] }, 8))
    for (let k = 0; k < 6; k++) t.glow.push(P.sphere(0.06, bulb(k), { at: [s * 0.97, 0.86 + Math.abs(k - 2.5) * 0.05, 1.05 - k * 0.42] }, 7))
    t.main.push(P.prism(star(0.24), 0.04, C.gold, { at: [s * 0.965, 0.62, 0.05], rot: [0, Math.PI / 2, 0] }))
  }
  side(-1)
  side(1)
  t.main.push(
    P.rbox(1.7, 0.12, 2.6, 0.04, C.deep, { at: [0, 0.48, 0.05] }), P.rbox(1.72, 1.0, 0.14, 0.05, C.red, { at: [0, 0.95, -1.3], rot: [0.25, 0, 0] }), P.rbox(1.72, 0.8, 0.14, 0.05, C.red, { at: [0, 0.82, 1.42], rot: [-0.2, 0, 0] }),
    P.rbox(1.62, 0.3, 0.62, 0.12, '#FF8FB8', { at: [0, 0.78, -0.12] }), P.rbox(1.62, 0.72, 0.2, 0.1, '#FF8FB8', { at: [0, 1.1, 0.25], rot: [-0.16, 0, 0] }), P.capsule(0.09, 1.55, C.white, { at: [0, 1.47, 0.31], rot: [0, 0, Math.PI / 2] }),
  )
  // Two lanterns at the nose.
  for (const s of [-1, 1]) t.glow.push(P.sphere(0.13, '#FFE39A', { at: [s * 0.72, 1.62, -1.55] }, 10))
  return finish(t, bag, glow)
}
/** Santa's sack in the back of the sleigh, presents peeping out. */
export function sack(bag: Bag): Group {
  const parts = [
    sculpt('#A9693F', 22, (p) => { const k = 1 + 0.08 * Math.sin(Math.atan2(p.z, p.x) * 7) * (0.4 + 0.6 * Math.max(0, p.y)); p.set(p.x * k * 0.72, p.y * 0.55, p.z * k * 0.42) }, { at: [0, 0.98, 0.86] }),
    P.torus(0.42, 0.08, C.gold, { at: [0, 1.36, 0.86], rot: [Math.PI / 2, 0, 0], scale: [1.2, 0.75, 1] }),
  ]
  ;[[-0.32, 1.38, 0.86, 0], [0.05, 1.46, 0.9, 6], [0.38, 1.36, 0.84, 4], [-0.12, 1.36, 1.02, 2]].forEach(([x, y, z, k], i) => parts.push(...move(gift(k, 0.32), { at: [x, y, z], rot: [0.1, i, 0.2 * (i % 2 ? 1 : -1)] })))
  return solid(merge(parts), bag)
}

export const star = (r: number, n = 5): [number, number][] =>
  Array.from({ length: n * 2 }, (_, i) => {
    const a = Math.PI / 2 + (i / (n * 2)) * Math.PI * 2
    const d = i % 2 ? r * 0.5 : r
    return [Math.cos(a) * d, Math.sin(a) * d]
  })

// ---- The candy bridge over the river, and the toy train that crosses it ----
export function bridge(): Made {
  const t = made()
  for (const s of [-1, 1]) for (const z of [-0.9, 0.9]) t.main.push(...move(stick(0.24, 5.2, 11), { at: [s * 5.4, 0, z] }))
  t.main.push(P.rbox(34, 0.4, 2.3, 0.1, '#A8693F', { at: [0, 5.3, 0] }), P.rbox(34, 0.14, 2.5, 0.07, C.snow, { at: [0, 5.55, 0] }))
  for (const z of [-0.5, 0.5]) t.main.push(P.box(34, 0.1, 0.1, C.gold, { at: [0, 5.68, z] }))
  for (let i = 0; i < 26; i++) {
    const x = -16.2 + i * 1.3
    t.main.push(P.sphere(0.24, C.snow, { at: [x, 5.12, 1.2], scale: [1.2, 1 + (i % 3) * 0.35, 0.6] }, 9))
    t.glow.push(P.sphere(0.12, bulb(i), { at: [x + 0.6, 4.95, 1.28] }, 8))
  }
  return t
}
export function train(bag: Bag, glow: MeshBasicMaterial) {
  const cars: Group[] = []
  const wheel = (x: number, z: number, r = 0.26): Parts => [P.cyl(r, r, 0.12, C.ink, { at: [x, r, z], rot: [Math.PI / 2, 0, 0] }, 16), P.cyl(r * 0.55, r * 0.55, 0.14, C.gold, { at: [x, r, z], rot: [Math.PI / 2, 0, 0] }, 12)]
  const loco = made()
  loco.main.push(P.capsule(0.46, 1.1, C.red, { at: [0.35, 0.92, 0], rot: [0, 0, Math.PI / 2] }), P.rbox(0.95, 1.35, 1.05, 0.08, C.green, { at: [-0.75, 1.1, 0] }), P.rbox(1.2, 0.16, 1.25, 0.08, C.snow, { at: [-0.75, 1.84, 0] }), P.cyl(0.24, 0.15, 0.5, C.ink, { at: [0.85, 1.55, 0] }, 14), P.torus(0.23, 0.05, C.gold, { at: [0.85, 1.8, 0], rot: [Math.PI / 2, 0, 0] }), P.sphere(0.17, C.gold, { at: [0.25, 1.42, 0] }, 12))
  for (const z of [-0.5, 0.5]) loco.main.push(...wheel(-0.75, z, 0.34), ...wheel(0.15, z), ...wheel(0.8, z))
  loco.glow.push(P.sphere(0.17, '#FFE39A', { at: [1.38, 1.0, 0] }, 10), P.rbox(0.5, 0.5, 1.1, 0.04, WARM, { at: [-0.75, 1.32, 0] }))
  cars.push(finish(loco, bag, glow))
  for (let i = 0; i < 4; i++) {
    const c = made()
    c.main.push(P.rbox(1.6, 0.62, 1.05, 0.1, ['#7C6BF2', '#FF8FB8', '#58B8FF', '#FFC83D'][i], { at: [0, 0.68, 0] }), P.rbox(1.7, 0.1, 1.15, 0.05, C.white, { at: [0, 1.0, 0] }))
    for (const z of [-0.5, 0.5]) c.main.push(...wheel(-0.5, z), ...wheel(0.5, z))
    ;[[-0.45, 0.1], [0.05, -0.15], [0.48, 0.12]].forEach(([x, z], k) => c.main.push(...move(gift((i * 3 + k) % 6, 0.52), { at: [x, 1.0, z], rot: [0, k + i, 0] })))
    cars.push(finish(c, bag, glow))
  }
  return cars
}

// ---- The big tree ----
export const TREE = { rings: 5, h: 15 }
export const ringAt = (i: number) => ({ y: 2.1 + i * 2.35, r: 4.9 - i * 0.88 })
/** The tree in the dark: its tiers, the snow on them. */
export function bigTree(bag: Bag): Group {
  const parts: Parts = [P.cyl(0.7, 0.95, 2, C.woodDeep, { at: [0, 0.9, 0] }, 16), P.sphere(3.4, C.snow, { at: [0, -0.35, 0], scale: [1, 0.24, 1] }, 24)]
  for (let i = 0; i < TREE.rings + 1; i++) {
    const { y, r } = ringAt(i)
    const rr = i === TREE.rings ? 0.85 : r
    const h = i === TREE.rings ? 2.4 : 3.9
    // A skirt of boughs: a cone whose edge scallops up and down.
    for (const [k, color, up] of [[1, i % 2 ? '#1F7A6B' : '#1B6B63', 0], [0.83, '#2B9078', 0.42]] as const) {
      const g = P.cone(rr * k, h, color, {}, 40)
      const pos = g.attributes.position
      for (let v = 0; v < pos.count; v++) {
        const [x, yy, z] = [pos.getX(v), pos.getY(v), pos.getZ(v)]
        const low = 0.5 - yy / h
        const wave = Math.sin(Math.atan2(z, x) * 10 + i)
        if (low > 0.9) pos.setXYZ(v, x * (1 + 0.07 * wave), yy - 0.22 * wave, z * (1 + 0.07 * wave))
      }
      g.computeVertexNormals()
      parts.push(...move([g], { at: [0, y + h / 2 - 0.5 + up, 0] }))
    }
    // Snow lying on each tier, its edge scalloped like the boughs.
    const snow = P.cone(rr * 0.61, h * 0.58, C.snow, {}, 40)
    const pos = snow.attributes.position
    for (let v = 0; v < pos.count; v++) {
      const wave = Math.sin(Math.atan2(pos.getZ(v), pos.getX(v)) * 10 + i)
      if (0.5 - pos.getY(v) / (h * 0.58) > 0.9) pos.setXYZ(v, pos.getX(v) * (1 + 0.12 * wave), pos.getY(v) - 0.26 * wave, pos.getZ(v) * (1 + 0.12 * wave))
    }
    snow.computeVertexNormals()
    parts.push(...move([snow], { at: [0, y + h * 0.71 - 0.42, 0] }))
  }
  return solid(merge(parts), bag, false)
}
/** The warm windows of a plain village house, for when she wakes the street. */
export function villageLights(): Parts {
  const { w, d, wall } = HOUSE
  const z = d / 2
  const out: Parts = [P.box(0.46, 0.46, 0.07, WARM, { at: [0, wall + 0.55, z + 0.06] })]
  for (const s of [-1, 1]) {
    out.push(P.box(0.57, 0.57, 0.07, WARM, { at: [s * 1.18, 1.12, z + 0.06] }))
    for (const k of [-0.65, 0.65]) out.push(P.box(0.07, 0.56, 0.46, WARM, { at: [s * (w / 2 + 0.06), 1.12, k] }))
    for (let k = 0; k < 4; k++) out.push(P.sphere(0.1, bulb(k), { at: [s * (w / 2 + 0.34), wall + 0.1, (k - 1.5) * 0.85] }, 6))
  }
  return out
}
/** One ring of the tree, lit: a swag of bulbs and big round ornaments. */
export function treeRing(i: number): Made {
  const t = made()
  const { y, r } = ringAt(i)
  const n = Math.round(30 - i * 4)
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2
    t.glow.push(P.sphere(0.13, bulb(k), { at: [Math.cos(a) * r * 0.99, y - 0.1 + 0.32 * Math.cos(k * 1.26), Math.sin(a) * r * 0.99], scale: [1, 1.2, 1] }, 8))
  }
  const m = 9 - i
  for (let k = 0; k < m; k++) {
    const a = ((k + 0.5) / m) * Math.PI * 2 + i * 0.35
    const c = ['#FF5FA2', '#FFC83D', '#7C6BF2', '#FF5468', '#58B8FF'][(k + i) % 5]
    const at: V3 = [Math.cos(a) * r * 0.9, y + 0.72, Math.sin(a) * r * 0.9]
    if ((k + i) % 3 === 0) t.main.push(...move(gift((k + i) % 6, 0.62), { at: [at[0], at[1] - 0.3, at[2]], rot: [0, -a, 0] }))
    else t.main.push(P.sphere(0.34, c, { at }, 18), P.cyl(0.08, 0.08, 0.12, C.gold, { at: [at[0], at[1] + 0.36, at[2]] }, 10), P.sphere(0.07, '#FFFFFF', { at: [at[0] * 1.045 - 0.08, at[1] + 0.14, at[2] * 1.045 + 0.1] }, 8))
  }
  return t
}
export function treeStar(bag: Bag, glow: MeshBasicMaterial): Group {
  const t = made()
  const c = new Color('#FFE27A')
  t.glow.push(P.prism(star(1.05), 0.34, c, {}), P.prism(star(0.7), 0.5, '#FFF6CF', {}))
  return finish(t, bag, glow)
}
/** Father Christmas' own sort of star shape for a sign or a sky pickup. */
export const skyStar = () => merge([P.prism(star(0.42), 0.16, '#FFE27A', {}), P.prism(star(0.27), 0.24, '#FFF8D8', {})])
