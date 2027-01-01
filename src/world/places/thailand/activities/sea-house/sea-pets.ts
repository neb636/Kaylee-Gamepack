// Who lives in the sea off the jetty (fishing.ts): eight real animals of the Andaman Sea as chunky toys, and the whale
// shark. Each looks toward +z and is about its own length in meters; the parts that move (a tail, wings, arms, claws)
// are groups of their own. `portrait` is one of them as a flat picture for the fish board.
import { CatmullRomCurve3, Color, Group, Matrix4, Mesh, TubeGeometry, Vector3, type BufferGeometry, type ColorRepresentation } from 'three'
import { Bag } from '../../../../engine3d/dispose'
import { bake, merge, P as FULL, sculpt as shape, solid, tint, type V3 } from '../../../../engine3d/geo'
import { outline } from './house'
import { RAINBOW } from './kit'
import type { SeaPet } from './layout'

type G = BufferGeometry
const V = (x: number, y: number, z: number) => new Vector3(x, y, z)
const INK = '#2B2330'
const WHITE = '#FFFFFF'
const both = (f: (s: 1 | -1) => G[]): G[] => [...f(1), ...f(-1)]

/** How finely they're made: all of them in the water, and much less for a picture as big as a coin on the board. */
let detail = 0.75
const seg = (n: number) => Math.max(6, Math.round(n * detail))
const P = {
  ...FULL,
  sphere: (r: number, c: ColorRepresentation, o?: Parameters<typeof FULL.sphere>[2], n = 18) => FULL.sphere(r, c, o, seg(n)),
  torus: (r: number, tube: number, c: ColorRepresentation, o?: Parameters<typeof FULL.torus>[3], arc = Math.PI * 2, n = 24, around = 8) => FULL.torus(r, tube, c, o, arc, seg(n), around),
}
const sculpt = (c: ColorRepresentation, n: number, f: (p: Vector3) => void) => shape(c, seg(n), f)

/** A right wing made into its left-handed twin (its triangles turned round too, or it would be inside out). */
function twin(w: G) {
  w.applyMatrix4(new Matrix4().makeScale(-1, 1, 1))
  const idx = w.index!
  for (let i = 0; i < idx.count; i += 3) {
    const t = idx.getX(i)
    idx.setX(i, idx.getX(i + 2))
    idx.setX(i + 2, t)
  }
  return w
}

export interface PetModel {
  root: Group
  /** Swings from side to side as it swims (turned round y). */
  tail?: Group
  /** A pair that flaps or snips (right, left; turned round z). */
  wings?: [Group, Group]
  /** Arms or legs that curl and kick, each from its own hip. */
  arms?: Group[]
  /** What swells up (the pufferfish) or opens (the whale shark's mouth). */
  puff?: Group
  /** From its middle to the tip of its nose. */
  nose: number
  /** It swims upright (no leaning into its turns). */
  upright?: boolean
}

// ---------------------------------------------------------------- the kit

/** An eye looking along +z: white, a big pupil with two shines, lashes if it's that kind of fish. */
function eye(at: V3, r: number, yaw: number, pitch = 0, lashes: string | null = null): G[] {
  const parts = [
    P.sphere(r, WHITE, { scale: [1, 1.08, 0.5] }, 18),
    P.sphere(r * 0.72, INK, { at: [0, 0, r * 0.28], scale: [0.92, 1.05, 0.42] }, 16),
    P.sphere(r * 0.25, WHITE, { at: [r * 0.22, r * 0.3, r * 0.55], scale: [1, 1, 0.5] }, 8),
    P.sphere(r * 0.12, WHITE, { at: [-r * 0.2, -r * 0.24, r * 0.55], scale: [1, 1, 0.5] }, 6),
  ]
  if (lashes) for (const a of [0.5, 0.85, 1.2]) parts.push(P.capsule(r * 0.085, r * 0.42, lashes, { at: [Math.cos(a) * r * 1.16, Math.sin(a) * r * 1.2, 0], rot: [0, 0, a - Math.PI / 2] }))
  return parts.map((g) => g.rotateX(-pitch).rotateY(yaw).translate(...at))
}
const cheek = (at: V3, r: number, yaw: number, c = '#FF8FB0'): G => P.sphere(r, c, { scale: [1.15, 0.75, 0.3] }, 12).rotateY(yaw).translate(...at)
/** A smile on a face that looks along +z, its middle at `at`. */
const smile = (at: V3, r: number, tube: number, c: ColorRepresentation = INK, yaw = 0): G => P.torus(r, tube, c, { rot: [0, 0, Math.PI * 1.15] }, Math.PI * 0.7, 14, 6).rotateY(yaw).translate(...at)
/** A rounded fin in the y-z plane: `pts` are its edge as [z, y], `thick` in the middle. */
function fin(pts: [number, number][], thick: number, c: ColorRepresentation, edge?: ColorRepresentation): G {
  const curve = new CatmullRomCurve3(pts.map(([z, y]) => V(z, y, 0)), true, 'catmullrom', 0.5)
  const at = curve.getPoints(40).slice(0, 40)
  const mid = at.reduce((a, b) => a.add(b), V(0, 0, 0)).multiplyScalar(1 / at.length)
  // A pillow: a fan from the middle (thick) out to the edge (thin), both sides.
  const g = sculpt(c, 40, (p) => {
    const a = (Math.atan2(p.y, p.x) / (Math.PI * 2) + 1) % 1
    const r = Math.min(1, Math.hypot(p.x, p.y))
    const i = a * 40
    const e = at[Math.floor(i) % 40].clone().lerp(at[(Math.floor(i) + 1) % 40], i % 1)
    p.set(mid.x + (e.x - mid.x) * r, mid.y + (e.y - mid.y) * r, Math.sign(p.z) * Math.sqrt(Math.max(0, 1 - r * r)) * thick * 0.5 + Math.sign(p.z) * thick * 0.14 * (1 - r ** 6))
  })
  if (edge) {
    const [a, b] = [new Color(c), new Color(edge)]
    tint(g, (x, y) => {
      let near = 9
      for (const q of at) near = Math.min(near, Math.hypot(q.x - x, q.y - y))
      return near < 0.032 ? b : a
    })
  }
  return g.rotateY(-Math.PI / 2)
}
/** A fish's body: `l` long, `h` high, `w` wide, slimmer toward the tail (`taper` 0..1) and painted by `paint`. */
function fishBody(l: number, h: number, w: number, taper: number, c: string, paint?: (x: number, y: number, z: number) => string, n = 44): G {
  // (The ball lies on its side, its rings running round the fish: stripes come out clean.)
  const g = sculpt(c, n, (p) => {
    const k = 1 - taper * Math.max(0, -p.y) ** 1.7
    p.set((p.x * w * k) / 2, (-p.z * h * k) / 2, (p.y * l) / 2)
  })
  const cols = new Map<string, Color>()
  const of = (k: string) => cols.get(k) ?? cols.set(k, new Color(k)).get(k)!
  return paint ? tint(g, (x, y, z) => of(paint(x / w, y / h, z / l))) : g
}
/** A tube through points, its thickness changing along the way; ball ends. */
function limb(pts: V3[], r0: number, r1: number, c: ColorRepresentation, n = 16): G[] {
  const seg = Math.max(6, Math.round(n * detail))
  const curve = new CatmullRomCurve3(pts.map((p) => V(...p)))
  const g = new TubeGeometry(curve, seg, 1, 10)
  const pos = g.attributes.position
  const centre = Array.from({ length: seg + 1 }, (_, i) => curve.getPointAt(i / seg))
  for (let i = 0; i < pos.count; i++) {
    const ring = Math.floor(i / 11)
    const r = r0 + ((r1 - r0) * ring) / seg
    const m = centre[ring]
    pos.setXYZ(i, m.x + (pos.getX(i) - m.x) * r, m.y + (pos.getY(i) - m.y) * r, m.z + (pos.getZ(i) - m.z) * r)
  }
  return [bake(g, c, {}, true), P.sphere(r0, c, { at: pts[0] }, 10), P.sphere(r1, c, { at: pts[pts.length - 1] }, 10)]
}
/** A moving part hung on a pivot. */
function hang(parent: Group, parts: G[], at: V3, bag: Bag): Group {
  const g = solid(merge(parts), bag)
  g.position.set(...at)
  parent.add(g)
  return g
}
function start(parts: G[], bag: Bag) {
  const root = new Group()
  root.add(solid(merge(parts), bag))
  return root
}

// ---------------------------------------------------------------- everyone

function clown(bag: Bag): PetModel {
  const [orange, black] = ['#FF7B2E', '#3A2A38']
  const bands: [number, number][] = [[0.2, 0.052], [-0.08, 0.062], [-0.36, 0.045]]
  const root = start([
    fishBody(0.72, 0.46, 0.34, 0.62, orange, (_x, _y, z) => {
      for (const [at, half] of bands) {
        const d = Math.abs(z - at)
        if (d < half) return WHITE
        if (d < half + 0.024) return black
      }
      return orange
    }, 72),
    fin([[0.16, 0.18], [0.04, 0.34], [-0.06, 0.28], [-0.16, 0.34], [-0.26, 0.24], [-0.24, 0.1], [0, 0.12]], 0.07, orange, black),
    fin([[0.02, -0.18], [-0.1, -0.33], [-0.2, -0.27], [-0.18, -0.12]], 0.06, orange, black),
    ...both((s) => [...eye([s * 0.13, 0.065, 0.235], 0.068, s * 1.05, 0.1), cheek([s * 0.132, -0.035, 0.265], 0.036, s * 0.95)]),
    smile([0, -0.022, 0.348], 0.05, 0.0095),
  ], bag)
  const tail = hang(root, [fin([[0.06, 0.05], [-0.12, 0.17], [-0.24, 0.12], [-0.21, 0], [-0.24, -0.12], [-0.12, -0.17], [0.06, -0.05]], 0.07, orange, black)], [0, 0, -0.33], bag)
  const wings = both((s) => [fin([[0.05, 0.03], [-0.07, 0.09], [-0.17, 0.03], [-0.15, -0.07], [-0.03, -0.08]], 0.05, orange, black).rotateY(-s * 0.7)]).map((g, i) => hang(root, [g], [(i ? -1 : 1) * 0.15, -0.05, 0.08], bag)) as [Group, Group]
  return { root, tail, wings, nose: 0.36 }
}

function parrot(bag: Bag): PetModel {
  const [teal, pink, sun] = ['#2FC4BE', '#FF7FB2', '#FFD451']
  const root = start([
    fishBody(0.84, 0.46, 0.34, 0.6, teal, (x, y, z) => {
      if (z > 0.24 && y < 0.12) return pink
      if (y < -0.27) return sun
      // Scales: rows of little arcs, every other one a shade lighter.
      const row = Math.floor((z + 1) * 15)
      return z < 0.2 && (Math.floor((y + 1) * 11 + (row % 2) * 0.5) + row) % 2 ? '#57D6CB' : Math.abs(x) > 2 ? pink : teal
    }, 60),
    fin([[0.2, 0.18], [0.04, 0.31], [-0.14, 0.29], [-0.3, 0.19], [-0.28, 0.08], [0, 0.12]], 0.06, '#8E7BEE', pink),
    fin([[0, -0.18], [-0.12, -0.28], [-0.27, -0.2], [-0.24, -0.08]], 0.06, '#8E7BEE', pink),
    // Two big front teeth, like a beak.
    ...[-1, 1].map((s) => P.rbox(0.062, 0.085, 0.05, 0.022, '#FFFDF2', { at: [s * 0.032, 0.006, 0.408], rot: [0.16, s * 0.24, 0] })),
    P.rbox(0.1, 0.05, 0.045, 0.02, '#FFF3D6', { at: [0, -0.062, 0.39], rot: [-0.3, 0, 0] }),
    P.torus(0.062, 0.018, '#FF5E9C', { at: [0, -0.02, 0.386], scale: [1, 1.1, 0.8] }),
    ...both((s) => [...eye([s * 0.13, 0.085, 0.24], 0.06, s * 1.08, 0.12), cheek([s * 0.137, -0.03, 0.245], 0.036, s * 1.05, '#FFB3D1')]),
  ], bag)
  const tail = hang(root, [fin([[0.06, 0.05], [-0.1, 0.2], [-0.27, 0.23], [-0.19, 0.06], [-0.19, -0.06], [-0.27, -0.23], [-0.1, -0.2], [0.06, -0.05]], 0.06, sun, pink)], [0, 0, -0.38], bag)
  const wings = both((s) => [fin([[0.04, 0.03], [-0.1, 0.1], [-0.2, 0.02], [-0.14, -0.08], [-0.02, -0.07]], 0.05, sun, pink).rotateY(-s * 0.7)]).map((g, i) => hang(root, [g], [(i ? -1 : 1) * 0.155, -0.04, 0.08], bag)) as [Group, Group]
  return { root, tail, wings, nose: 0.42 }
}

function puffer(bag: Bag): PetModel {
  const [sun, cream, brown] = ['#FFCB3D', '#FFF7E0', '#D98A2B']
  const root = new Group()
  const ball: G[] = [
    sculpt(sun, 44, (p) => p.set(p.x * 0.235, p.y * 0.225, p.z * (p.z < 0 ? 0.3 : 0.25))),
  ]
  const [a, b] = [new Color(sun), new Color(cream)]
  tint(ball[0], (_x, y, z) => (y < -0.035 - Math.max(0, z) * 0.12 ? b : a))
  // Spots on its back, and little spikes all round it.
  for (let i = 0; i < 46; i++) {
    const y = 1 - (i / 45) * 1.8
    const t = i * 2.4
    const r = Math.sqrt(Math.max(0, 1 - y * y))
    const d = V(Math.cos(t) * r, y, Math.sin(t) * r)
    if (d.z > 0.62 && Math.abs(d.y) < 0.6) continue
    const at: V3 = [d.x * 0.235, d.y * 0.225, d.z * (d.z < 0 ? 0.3 : 0.25)]
    const o = new Matrix4().lookAt(V(0, 0, 0), d.clone().negate(), V(0.01, 1, 0.02))
    if (i % 3 === 0 && y > 0.05) ball.push(P.sphere(0.034, brown, { scale: [1, 1, 0.25] }, 10).applyMatrix4(o).translate(...at))
    else ball.push(P.cone(0.014, 0.055, y > -0.1 ? '#F0A52C' : '#F6DFA8', { rot: [Math.PI / 2, 0, 0], at: [0, 0, 0.02] }, 6).applyMatrix4(o).translate(...at))
  }
  ball.push(...both((s) => [...eye([s * 0.135, 0.085, 0.165], 0.074, s * 0.75, 0.2), cheek([s * 0.15, -0.015, 0.185], 0.036, s * 0.72)]))
  ball.push(P.torus(0.034, 0.018, '#FF7F9E', { at: [0, 0.0, 0.25], scale: [1.15, 0.9, 1] }), P.sphere(0.026, '#8C3A55', { at: [0, 0, 0.245], scale: [1.1, 0.8, 0.5] }, 10))
  const puff = hang(root, ball, [0, 0, 0], bag)
  const tail = hang(root, [fin([[0.05, 0.03], [-0.1, 0.09], [-0.17, 0.05], [-0.17, -0.05], [-0.1, -0.09], [0.05, -0.03]], 0.06, '#FFB02E')], [0, 0, -0.29], bag)
  const wings = both((s) => [fin([[0.03, 0.03], [-0.06, 0.07], [-0.12, 0.0], [-0.06, -0.07]], 0.05, '#FFB02E').rotateY(-s * 1.0)]).map((g, i) => hang(root, [g], [(i ? -1 : 1) * 0.215, -0.02, 0.0], bag)) as [Group, Group]
  return { root, tail, wings, puff, nose: 0.27 }
}

function octopus(bag: Bag): PetModel {
  const [coral, deep, pale] = ['#FF7E9D', '#F0587F', '#FFD0DC']
  const head = sculpt(coral, 36, (p) => p.set(p.x * 0.24 * (1 - Math.max(0, -p.y) * 0.22), p.y * 0.26 + 0.14, p.z * 0.23 * (1 - Math.max(0, -p.y) * 0.22)))
  const parts: G[] = [head, P.sphere(0.2, coral, { at: [0, -0.06, 0], scale: [1, 0.55, 1] }, 20)]
  for (const [x, y, z, r] of [[-0.1, 0.34, 0.08, 0.035], [0.09, 0.37, -0.02, 0.028], [-0.02, 0.385, 0.06, 0.022], [0.15, 0.28, -0.1, 0.034], [-0.17, 0.24, -0.09, 0.03]]) parts.push(P.sphere(r, pale, { at: [x, y, z], scale: [1, 0.55, 1] }, 9))
  parts.push(...both((s) => [...eye([s * 0.09, 0.085, 0.19], 0.072, s * 0.32, 0.08, INK), cheek([s * 0.145, -0.005, 0.188], 0.038, s * 0.6, '#FF4F86')]), smile([0, 0.005, 0.222], 0.042, 0.0095))
  const root = start(parts, bag)
  const arms: Group[] = []
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2
    const arm: G[] = limb([[0, 0, 0], [0, -0.1, 0.13], [0, -0.17, 0.25], [0, -0.12, 0.35], [0, -0.03, 0.35]], 0.066, 0.026, i % 2 ? coral : deep)
    for (const [y, z] of [[-0.14, 0.17], [-0.2, 0.25], [-0.17, 0.33]]) arm.push(P.sphere(0.019, pale, { at: [0, y, z] }, 7))
    const g = new Group()
    g.rotation.y = a
    g.position.set(Math.sin(a) * 0.12, -0.09, Math.cos(a) * 0.12)
    root.add(g)
    arms.push(hang(g, arm, [0, 0, 0], bag))
  }
  return { root, arms, nose: 0.26, upright: true }
}

function ray(bag: Bag): PetModel {
  const [sand, blue, cream] = ['#F2B65A', '#3F8FF0', '#FFF4DF']
  const body = sculpt(sand, 40, (p) => p.set(p.x * 0.26, p.y * 0.1, p.z * 0.34))
  const [a, b] = [new Color(sand), new Color(cream)]
  tint(body, (_x, y) => (y < -0.028 ? b : a))
  const parts: G[] = [body]
  for (const [x, z] of [[0, -0.05], [-0.1, -0.13], [0.11, -0.11], [0, -0.22], [-0.09, 0.03], [0.09, 0.04]]) parts.push(P.sphere(0.032, blue, { at: [x, 0.1 * Math.sqrt(Math.max(0, 1 - (x / 0.26) ** 2 - (z / 0.34) ** 2)) - 0.004, z], scale: [1, 0.4, 1] }, 10))
  parts.push(...both((s) => [P.sphere(0.066, sand, { at: [s * 0.1, 0.085, 0.17] }, 14), ...eye([s * 0.115, 0.1, 0.205], 0.056, s * 0.5, 0.35)]))
  // Underneath: a little white face with a big smile.
  parts.push(...both((s) => [P.sphere(0.017, INK, { at: [s * 0.055, -0.088, 0.17], scale: [1, 0.5, 1] }, 8), P.sphere(0.024, '#FF9CB8', { at: [s * 0.1, -0.082, 0.12], scale: [1.2, 0.4, 0.8] }, 9)]), P.torus(0.05, 0.0095, '#D9536F', { at: [0, -0.094, 0.125], rot: [-Math.PI / 2, 0, 0], scale: [1.1, 1, 0.9] }, Math.PI, 14, 6))
  const root = start(parts, bag)
  const wings = [1, -1].map((s) => {
    const w = sculpt(sand, 36, (p) => {
      const out = (p.x + 1) / 2
      p.set(out * 0.42, p.y * 0.055 * (1 - out * 0.7), p.z * 0.3 * (1 - out ** 1.8 * 0.72) - out * out * 0.1)
    })
    tint(w, (_x, y) => (y < -0.008 ? b : a))
    const dots = [[0.1, 0.05], [0.15, -0.13], [0.24, -0.03], [0.31, -0.13]].map(([x, z]) => P.sphere(0.029, blue, { at: [s * x, 0.046 * (1 - x * 1.6), z], scale: [1, 0.35, 1] }, 9))
    // (Turned half round, its back edge would be in front: its own left-handed twin instead.)
    if (s < 0) twin(w)
    return hang(root, [w, ...dots], [s * 0.15, 0, 0.02], bag)
  }) as [Group, Group]
  const tail = hang(root, [...limb([[0, 0, 0.04], [0, 0.01, -0.2], [0, 0.03, -0.42], [0, 0.06, -0.6]], 0.042, 0.014, sand), P.sphere(0.026, blue, { at: [0, 0.028, -0.2] }, 8), P.sphere(0.022, blue, { at: [0, 0.045, -0.36] }, 8), P.sphere(0.03, blue, { at: [0, 0.065, -0.62], scale: [0.7, 0.7, 1.6] }, 8)], [0, 0, -0.3], bag)
  return { root, tail, wings, nose: 0.34 }
}

function seahorse(bag: Bag): PetModel {
  const [lilac, gold, pink] = ['#B08BF5', '#FFD66B', '#FF8FC4']
  // Its body is a string of balls along an S, from the neck to the curl of its tail.
  const curve = new CatmullRomCurve3([V(0, 0.24, 0.02), V(0, 0.12, -0.05), V(0, -0.02, 0.0), V(0, -0.15, -0.0), V(0, -0.27, -0.08), V(0, -0.37, -0.06), V(0, -0.4, 0.03), V(0, -0.35, 0.09), V(0, -0.29, 0.06), V(0, -0.305, 0.015)])
  const parts: G[] = []
  for (let i = 0; i <= 44; i++) {
    const u = i / 44
    const p = curve.getPointAt(u)
    const r = u < 0.3 ? 0.085 + Math.sin((u / 0.3) * Math.PI * 0.5) * 0.06 : 0.145 * (1 - (u - 0.3) / 0.7) ** 0.9 + 0.022
    parts.push(P.sphere(r, i % 4 < 2 ? lilac : '#C6A8FF', { at: [0, p.y, p.z], scale: [0.86, 0.62, 1] }, 16))
    if (i % 4 === 0 && u > 0.06 && u < 0.56) parts.push(P.sphere(r * 0.7, gold, { at: [0, p.y, p.z + r * 0.6], scale: [0.95, 0.46, 0.75] }, 12))
  }
  // The head: a round cheek, a horse's nose, a crown and a wavy mane.
  parts.push(P.sphere(0.135, lilac, { at: [0, 0.33, 0.04], scale: [0.88, 1, 1.02] }, 22), ...limb([[0, 0.315, 0.12], [0, 0.285, 0.22], [0, 0.265, 0.3]], 0.062, 0.045, '#C6A8FF'), P.torus(0.04, 0.017, pink, { at: [0, 0.262, 0.32], rot: [0.2, 0, 0] }, Math.PI * 2, 16))
  for (const [x, h, k] of [[0, 0.13, 0], [0.045, 0.095, 0.35], [-0.045, 0.095, -0.35]]) parts.push(P.cone(0.03, h, gold, { at: [x * 1.3, 0.455 + h * 0.25, 0.02], rot: [0, 0, -k] }, 8), P.sphere(0.019, pink, { at: [x * 1.3 + Math.sin(k) * h * 0.55, 0.46 + h * 0.78, 0.02] }, 8))
  for (const [y, z, r] of [[0.41, -0.07, 0.045], [0.34, -0.105, 0.05], [0.26, -0.11, 0.048], [0.18, -0.13, 0.044]]) parts.push(P.sphere(r, pink, { at: [0, y, z], scale: [0.6, 0.9, 1] }, 10))
  parts.push(...both((s) => [...eye([s * 0.098, 0.355, 0.085], 0.056, s * 1.05, 0.05, INK), cheek([s * 0.098, 0.285, 0.1], 0.029, s * 1.05, '#FF7FB2')]))
  const root = start(parts, bag)
  const tail = hang(root, [fin([[0.03, 0.06], [-0.1, 0.12], [-0.16, 0.03], [-0.13, -0.08], [0.0, -0.08]], 0.04, pink)], [0, 0.0, -0.11], bag)
  return { root, tail, nose: 0.33, upright: true }
}

function unicorn(bag: Bag): PetModel {
  const [pink, lilac, gold] = ['#FFA9D2', '#C9B1FF', '#FFCB45']
  const [cp, cl, cw] = [new Color(pink), new Color(lilac), new Color('#FFE9F4')]
  const body = tint(fishBody(0.86, 0.5, 0.33, 0.66, pink), (_x, y, z) => (y < -0.1 ? cw.clone() : cp.clone().lerp(cl, Math.min(1, Math.max(0, 0.35 - z * 1.3)))))
  const horn: G[] = [P.cone(0.05, 0.34, gold, { at: [0, 0.17, 0] }, 16)]
  for (let i = 0; i < 4; i++) horn.push(P.torus(0.043 - i * 0.0092, 0.0095, '#FFF0B8', { at: [0, 0.045 + i * 0.062, 0], rot: [Math.PI / 2 + 0.22, 0, 0] }))
  const parts: G[] = [
    body,
    ...horn.map((g) => g.rotateX(0.98).translate(0, 0.17, 0.335)),
    fin([[0.14, 0.18], [0.02, 0.33], [-0.1, 0.3], [-0.2, 0.33], [-0.31, 0.22], [-0.28, 0.08], [0, 0.12]], 0.06, '#9F86F2', '#FFFFFF'),
    fin([[0.0, -0.18], [-0.12, -0.31], [-0.25, -0.22], [-0.22, -0.08]], 0.06, '#9F86F2', '#FFFFFF'),
    ...both((s) => [...eye([s * 0.128, 0.05, 0.255], 0.068, s * 1.0, 0.08, INK), cheek([s * 0.135, -0.055, 0.265], 0.037, s * 0.95, '#FF6FA5'), P.prism(outline('star', 0.055), 0.02, gold, { rot: [0, Math.PI / 2, 0], at: [s * 0.162, 0.0, 0.03] })]),
    smile([0, -0.035, 0.405], 0.045, 0.0095),
  ]
  // A little mane, curls of all the colors.
  for (let i = 0; i < 6; i++) parts.push(P.sphere(0.052 - i * 0.002, RAINBOW[i], { at: [0, 0.245 + Math.sin(i * 0.7) * 0.02, 0.27 - i * 0.05], scale: [0.85, 1, 0.85] }, 12))
  const root = start(parts, bag)
  const streamers: G[] = RAINBOW.flatMap((c, i) => {
    const k = (i - 2.5) / 2.5
    return limb([[0, k * 0.03, 0.04], [0, k * 0.1, -0.1], [0, k * 0.17 + 0.02, -0.22], [0, k * 0.2, -0.33 + Math.abs(k) * 0.05]], 0.034, 0.02, c, 12)
  })
  const tail = hang(root, streamers, [0, 0, -0.38], bag)
  const wings = both((s) => [fin([[0.04, 0.03], [-0.1, 0.1], [-0.2, 0.02], [-0.14, -0.08], [-0.02, -0.07]], 0.05, '#9F86F2', '#FFFFFF').rotateY(-s * 0.7)]).map((g, i) => hang(root, [g], [(i ? -1 : 1) * 0.155, -0.05, 0.1], bag)) as [Group, Group]
  return { root, tail, wings, nose: 0.43 }
}

function crab(bag: Bag): PetModel {
  const [boot, trim, shell] = ['#FF6FA5', '#FFFFFF', '#FF6B4A']
  // A wellington somebody lost, toe first.
  const parts: G[] = [
    P.cyl(0.155, 0.135, 0.34, boot, { at: [0, 0.02, -0.1] }, 24),
    P.sphere(0.15, boot, { at: [0, -0.17, -0.09], scale: [1, 0.8, 1.05] }, 20),
    P.sphere(0.145, boot, { at: [0, -0.19, 0.13], scale: [1, 0.72, 1.25] }, 22),
    P.torus(0.155, 0.024, trim, { at: [0, 0.185, -0.1], rot: [Math.PI / 2, 0, 0] }),
    P.cyl(0.165, 0.165, 0.05, trim, { at: [0, -0.275, -0.085] }, 24),
    P.cyl(0.158, 0.158, 0.05, trim, { at: [0, -0.28, 0.14], scale: [1, 1, 1.2] }, 24),
    P.rbox(0.26, 0.05, 0.24, 0.02, trim, { at: [0, -0.278, 0.03] }),
  ]
  for (const [a, y] of [[0.4, 0.05], [1.5, -0.04], [2.6, 0.08], [-0.7, -0.07], [-1.8, 0.07], [-2.8, -0.05], [0.95, 0.12]]) parts.push(P.sphere(0.029, trim, { scale: [1, 1, 0.3] }, 10).rotateY(a).translate(Math.sin(a) * 0.148, y, Math.cos(a) * 0.148 - 0.1))
  for (const [x, z] of [[0.07, 0.15], [-0.08, 0.2], [0, 0.08]]) parts.push(P.sphere(0.027, trim, { at: [x, -0.095 - Math.abs(x) * 0.18, z], scale: [1, 0.35, 1] }, 10))
  // Its lodger, out at the top.
  parts.push(
    P.sphere(0.15, shell, { at: [0, 0.27, -0.08], scale: [1.05, 0.78, 0.95] }, 22),
    ...both((s) => [...limb([[s * 0.06, 0.34, -0.03], [s * 0.075, 0.42, 0.0], [s * 0.08, 0.46, 0.01]], 0.022, 0.018, shell, 8), ...eye([s * 0.08, 0.485, 0.02], 0.056, s * 0.18, 0), cheek([s * 0.1, 0.255, 0.045], 0.03, s * 0.5, '#FFB199')]),
    smile([0, 0.275, 0.068], 0.042, 0.0095),
  )
  const root = start(parts, bag)
  const wings = [1, -1].map((s) =>
    hang(root, [
      ...limb([[0, 0, 0], [s * 0.1, 0.02, 0.04], [s * 0.16, 0.1, 0.07]], 0.032, 0.028, shell, 10),
      P.sphere(0.085, shell, { at: [s * 0.18, 0.18, 0.08], scale: [0.85, 1, 0.62] }, 16),
      P.cone(0.042, 0.15, shell, { at: [s * 0.135, 0.285, 0.08], rot: [0, 0, s * -0.22] }, 10),
      P.cone(0.046, 0.15, shell, { at: [s * 0.225, 0.275, 0.08], rot: [0, 0, s * 0.25] }, 10),
    ], [s * 0.12, 0.25, -0.05], bag),
  ) as [Group, Group]
  return { root, wings, nose: 0.3, upright: true }
}

const MAKE: Record<SeaPet, (bag: Bag) => PetModel> = { clown, puffer, parrot, octopus, ray, crab, seahorse, unicorn }
/** One of them, about 0.8 m long, nose toward +z. */
export function seaPet(kind: SeaPet, bag: Bag): PetModel {
  const m = MAKE[kind](bag)
  m.root.traverse((o) => (o.userData.castShadow = false))
  return m
}

/** The whale shark, 3.6 m long: the biggest fish there is, and the gentlest. Its mouth is `puff` (open it with scale.y). */
export function whaleShark(bag: Bag): PetModel {
  const [blue, belly, dot] = ['#6F8FE6', '#FFF1F7', '#F3F7FF']
  const [cb, cw] = [new Color(blue), new Color(belly)]
  const L = 1.8
  // A wide flat head, a long body, a slim tail end.
  const wide = (u: number) => 0.66 * (u > 0.55 ? 1 - ((u - 0.55) / 0.45) ** 4 * 0.3 : 1 - ((0.55 - u) / 1.55) ** 1.6 * 0.9)
  const high = (u: number) => 0.56 * (u > 0.3 ? 1 - ((u - 0.3) / 0.7) ** 2.4 * 0.42 : 1 - ((0.3 - u) / 1.3) ** 1.5 * 0.86)
  const at = (u: number, a: number): V3 => [Math.sin(a) * wide(u) * 1, Math.cos(a) * high(u), u * L]
  const body = sculpt(blue, 60, (p) => {
    const u = p.z
    const r = Math.hypot(p.x, p.y)
    const a = Math.atan2(p.x, p.y)
    const k = Math.min(1, r / Math.sqrt(Math.max(1e-4, 1 - u * u)) || 0) * Math.min(1, ((1 - Math.abs(u)) / 0.1) ** 0.5)
    const [x, y] = at(u, a)
    p.set(x * k, y * k, u * L)
  })
  tint(body, (x, y, z) => (y < -0.12 - Math.abs(x) * 0.05 + Math.max(0, -z) * 0.1 ? cw : cb))
  const parts: G[] = [body]
  // Rows of dots and the pale lines between them, all over its back.
  for (let i = 0; i < 15; i++) {
    const u = 0.8 - i * 0.118
    for (let k = -4; k <= 4; k++) {
      const a = k * 0.33 + (i % 2) * 0.16
      if (Math.abs(a) > (u > 0.45 ? 1.0 : 1.45)) continue
      const [x, y, z] = at(u, a)
      parts.push(P.sphere((i % 3 ? 0.042 : 0.055) * (0.55 + 0.45 * Math.min(1, high(u) / 0.5)), dot, { scale: [1, 0.3, 1] }, 9).rotateZ(-a).translate(x, y, z))
    }
  }
  const back = '#5E7DDA'
  parts.push(
    fin([[0.25, 0.4], [0.02, 0.86], [-0.2, 0.9], [-0.22, 0.6], [-0.35, 0.38]], 0.13, back),
    fin([[-0.85, 0.24], [-1.0, 0.43], [-1.12, 0.42], [-1.15, 0.2]], 0.09, back),
    ...both((s) => [...eye([s * 0.6, 0.02, 1.36], 0.105, s * 1.0, 0, INK), cheek([s * 0.58, -0.17, 1.42], 0.075, s * 0.8, '#FF9CC3'), ...[0, 1, 2, 3].map((i) => P.capsule(0.011, 0.2, '#5874CB', { at: [s * (0.668 - i * 0.004), 0.0, 0.98 - i * 0.075], rot: [0.12, 0, s * -0.1] }))]),
  )
  const root = start(parts, bag)
  // Its mouth: as wide as its head, always smiling.
  const puff = hang(root, [
    P.sphere(1, '#8C4467', { scale: [0.47, 0.13, 0.12] }, 26),
    P.sphere(1, '#FF8FB0', { at: [0, -0.06, 0.03], scale: [0.3, 0.05, 0.09] }, 16),
    P.torus(0.47, 0.034, '#8FA9F0', { scale: [1, 0.29, 1] }, Math.PI * 2, 40, 8),
  ], [0, 0.005, 1.7], bag)
  const wings = [1, -1].map((s) => {
    const w = sculpt(back, 26, (p) => {
      const out = (p.x + 1) / 2
      p.set(out * 0.85, p.y * 0.07 * (1 - out * 0.6), p.z * 0.25 * (1 - out * 0.6) - out * 0.42)
    })
    return hang(root, [s < 0 ? twin(w) : w], [s * 0.5, -0.22, 0.72], bag)
  }) as [Group, Group]
  const tail = hang(root, [fin([[0.14, 0.05], [-0.28, 0.62], [-0.5, 0.74], [-0.38, 0.28], [-0.24, 0], [-0.36, -0.28], [-0.42, -0.46], [-0.2, -0.36], [0.14, -0.05]], 0.12, back)], [0, 0, -1.72], bag)
  root.traverse((o) => (o.userData.castShadow = false))
  return { root, tail, wings, puff, nose: 1.8 }
}

/** One of them as one shape, seen from its side and pressed flat: its picture on the board (facing +z, nose to the right).
 *  `tip`: tipped over by so much, for the one that's only a line from its side (the stingray). */
export function portrait(kind: SeaPet, tip = 0, depth = 0.35): G {
  const bag = new Bag()
  const was = detail
  detail = 0.36
  const { root, upright } = MAKE[kind](bag)
  detail = was
  root.updateMatrixWorld(true)
  const inv = new Matrix4().copy(root.matrixWorld).invert()
  const parts: G[] = []
  root.traverse((o) => {
    if (o instanceof Mesh) parts.push((o.geometry as G).clone().applyMatrix4(new Matrix4().multiplyMatrices(inv, o.matrixWorld)))
  })
  const keep = ['position', 'normal', 'color']
  for (const g of parts) for (const k of Object.keys(g.attributes)) if (!keep.includes(k)) g.deleteAttribute(k)
  // Fish from the side; the ones that swim upright look out at her.
  const g = merge(parts)
  bag.dispose()
  if (tip) g.rotateY(2.5).rotateX(tip)
  else if (!upright) g.rotateY(Math.PI / 2)
  g.scale(1, 1, depth)
  g.computeBoundingBox()
  const c = g.boundingBox!.getCenter(new Vector3())
  return g.translate(-c.x, -c.y, -c.z)
}
