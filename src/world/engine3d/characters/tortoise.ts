// A tortoise for the shared chibi rig (`Look.sculpted` on a tortoise look; 2026-12-13, from the user's reference
// picture of a little tortoise on a beach): a wide, low head with full cheeks and a blunt snout that comes forward to
// a soft beak, a long closed smile that wraps round the snout, a real neck with a few soft folds, a tall domed shell
// on the back (growth-ringed plates, a thick rim of edge plates that frames the body from the front), a plastron of
// cream-tan plates down the tummy, thick flippers with two nails, stout legs with three big toenails, a pointed tail,
// and darker pebbly scales on the crown, behind the cheeks, down the arms and on the legs.
//
// It is the bare body: clothes are the rig's own (animal.ts), which is why the trunk stays inside the shared capsule
// and the shell stands outside it. Every limb is one skin; scales and plates are thin patches laid on the skin (flush,
// lit like it), not balls stuck on. Colors come from the look: `fur` the skin, `light` the nails and the plastron,
// `dark` the shell, `ear` its plates.
//
// Body coordinates are in heights H (body-local, feet at 0), head coordinates in head radii R from the head's middle
// (head-local: the pivot is the bottom of the neck), arm coordinates in H from the shoulder pivot.
import { beginLeg } from './legs'
import { BufferAttribute, BufferGeometry, Color, Vector3 } from 'three'
import { P, sculpt, type V3 } from '../geo'
import type { Frame } from './animal'
import type { EyeProps, Look } from './look'

/** The tortoise's proportions on the rig (animal.ts frameOf): a smaller head (in H) carried up on its neck, big eyes
 *  set wide. `glasses`: how much bigger a pair of glasses is, to go round those eyes. */
export const TORTOISE = {
  R: 0.225,
  headY: 0.291,
  eyeX: 0.475,
  eyeY: 0.06,
  eyeSize: 0.27,
  glasses: 1.62,
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const mix = (a: string, b: string, k: number) => new Color(a).lerp(new Color(b), k)
const shade = (a: string, k: number) => new Color(a).multiplyScalar(k)
/** A small repeatable random number maker, so the scales land in the same places every build. */
function dice(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// ---- Meshes ----

function geometry(pos: number[], nor: number[] | null, col: number[], idx: number[]) {
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setIndex(idx)
  if (nor) g.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3))
  else g.computeVertexNormals()
  g.setAttribute('color', new BufferAttribute(new Float32Array(col), 3))
  return g
}

interface SkinOpts {
  /** The first or last ring is one point (a rounded end). */
  start?: boolean
  end?: boolean
  /** The last ring joins the first (a ring-shaped skin). */
  loop?: boolean
  /** A flat skin faces this way (otherwise: out from the middle of its rings). */
  facing?: Vector3
}
const FRONT = new Vector3(0, 0, 1)
const tv = new Vector3()
const tw = new Vector3()
/** One smooth skin over `rows + 1` rings of `cols` points (each ring closed), facing out. */
function skin(rows: number, cols: number, at: (i: number, j: number, out: Vector3) => void, color: (i: number, j: number) => Color, o: SkinOpts = {}) {
  const pos: number[] = []
  const col: number[] = []
  const first: number[] = []
  const last = o.loop ? rows - 1 : rows
  for (let i = 0; i <= last; i++) {
    first.push(pos.length / 3)
    const n = (i === 0 && o.start) || (i === rows && o.end) ? 1 : cols
    for (let j = 0; j < n; j++) {
      at(i, j, tv)
      pos.push(tv.x, tv.y, tv.z)
      const c = color(i, j)
      col.push(c.r, c.g, c.b)
    }
  }
  const id = (i: number, j: number) => {
    const r = o.loop ? i % rows : i
    const single = (r === 0 && o.start) || (r === rows && o.end)
    return first[r] + (single ? 0 : j % cols)
  }
  const idx: number[] = []
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const a = id(i, j), b = id(i, j + 1), c = id(i + 1, j + 1), d = id(i + 1, j)
      if (a !== b && b !== c && a !== c) idx.push(a, b, c)
      if (a !== c && c !== d && a !== d) idx.push(a, c, d)
    }
  }
  // Facing out: away from the middle of a ring half way along.
  const g = geometry(pos, null, col, idx)
  const mid = Math.max(1, Math.floor(rows / 2))
  const ring = new Vector3()
  for (let j = 0; j < cols; j++) ring.add(tv.fromArray(pos, id(mid, j) * 3))
  ring.multiplyScalar(1 / cols)
  const k = id(mid, 0)
  tv.fromArray(pos, k * 3).sub(ring)
  tw.fromBufferAttribute(g.attributes.normal, k)
  if ((o.facing ?? tv).dot(tw) < 0) {
    for (let t = 0; t < idx.length; t += 3) [idx[t + 1], idx[t + 2]] = [idx[t + 2], idx[t + 1]]
    g.setIndex(idx)
    g.computeVertexNormals()
  }
  return g
}

/** A surface to lay patches on: a point for two numbers, and a point inside it there (normals face away from it). */
interface Surf {
  at(u: number, v: number, out: Vector3): Vector3
  inside(p: Vector3, out: Vector3): Vector3
  /** A small step in u and in v. */
  h: number
}

const fa = new Vector3()
const fb = new Vector3()
const fc = new Vector3()
function normalAt(s: Surf, u: number, v: number, out: Vector3) {
  s.at(u + s.h, v, fa).sub(s.at(u - s.h, v, fb))
  s.at(u, v + s.h, fb).sub(s.at(u, v - s.h, fc))
  out.crossVectors(fa, fb).normalize()
  s.at(u, v, fa)
  if (out.dot(fb.copy(fa).sub(s.inside(fa, fc))) < 0) out.negate()
  return out
}

type P2 = [number, number]
/** Keeps the part of a polygon where x*nx + y*ny <= h. */
function clip(poly: P2[], nx: number, ny: number, h: number): P2[] {
  const out: P2[] = []
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]
    const b = poly[(i + 1) % poly.length]
    const da = a[0] * nx + a[1] * ny - h
    const db = b[0] * nx + b[1] * ny - h
    if (da <= 0) out.push(a)
    if ((da < 0 && db > 0) || (da > 0 && db < 0)) {
      const t = da / (da - db)
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
    }
  }
  return out
}
/** Rounds a polygon's corners off. */
function soften(poly: P2[]): P2[] {
  const out: P2[] = []
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]
    const b = poly[(i + 1) % poly.length]
    out.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75])
  }
  return out
}
const round = (n: number, r: number): P2[] => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * Math.PI * 2) * r, Math.sin((i / n) * Math.PI * 2) * r] as P2)

/** Thin patches lying on a surface, all one mesh: each a few rings of points from its edge in to its middle. */
class Patches {
  private pos: number[] = []
  private nor: number[] = []
  private col: number[] = []
  private idx: number[] = []
  /** `rings`: from the edge inward, each the same count going round; `normals`: the surface's own there (a flush
   *  marking), or none for the patch's own shape (a raised plate). `colors`: one per ring and one for the middle;
   *  `banded`: each band between two rings is one flat color (growth rings). */
  add(rings: Vector3[][], middle: Vector3, normals: { rings: Vector3[][]; middle: Vector3 } | null, colors: Color[], out: Vector3, banded = false) {
    const n = rings[0].length
    const pts = [...rings.flat(), middle]
    const tri: number[] = []
    for (let k = 0; k + 1 < rings.length; k++) {
      for (let j = 0; j < n; j++) {
        const a = k * n + j, b = k * n + ((j + 1) % n), c = (k + 1) * n + ((j + 1) % n), d = (k + 1) * n + j
        tri.push(a, b, c, a, c, d)
      }
    }
    const inner = (rings.length - 1) * n
    for (let j = 0; j < n; j++) tri.push(inner + j, inner + ((j + 1) % n), pts.length - 1)
    // Facing out.
    fa.subVectors(pts[tri[1]], pts[tri[0]])
    fb.subVectors(pts[tri[2]], pts[tri[0]])
    if (fa.cross(fb).dot(out) < 0) for (let t = 0; t < tri.length; t += 3) [tri[t + 1], tri[t + 2]] = [tri[t + 2], tri[t + 1]]
    let ns: Vector3[]
    if (normals) ns = [...normals.rings.flat(), normals.middle]
    else {
      ns = pts.map(() => new Vector3())
      for (let t = 0; t < tri.length; t += 3) {
        fa.subVectors(pts[tri[t + 1]], pts[tri[t]])
        fb.subVectors(pts[tri[t + 2]], pts[tri[t]])
        fa.cross(fb)
        for (let k = 0; k < 3; k++) ns[tri[t + k]].add(fa)
      }
      for (const v of ns) v.normalize()
    }
    const ringOf = (i: number) => Math.min(rings.length, Math.floor(i / n))
    if (!banded) {
      const base = this.pos.length / 3
      pts.forEach((p, i) => {
        this.pos.push(p.x, p.y, p.z)
        this.nor.push(ns[i].x, ns[i].y, ns[i].z)
        const c = colors[ringOf(i)]
        this.col.push(c.r, c.g, c.b)
      })
      for (const t of tri) this.idx.push(base + t)
      return
    }
    // Each triangle in its band's color: the corners are shared only inside a band.
    const made = new Map<string, number>()
    for (let t = 0; t < tri.length; t += 3) {
      const band = Math.min(ringOf(tri[t]), ringOf(tri[t + 1]), ringOf(tri[t + 2]))
      for (let k = 0; k < 3; k++) {
        const i = tri[t + k]
        const key = `${band}:${i}`
        let at = made.get(key)
        if (at === undefined) {
          at = this.pos.length / 3
          made.set(key, at)
          this.pos.push(pts[i].x, pts[i].y, pts[i].z)
          this.nor.push(ns[i].x, ns[i].y, ns[i].z)
          const c = colors[band]
          this.col.push(c.r, c.g, c.b)
        }
        this.idx.push(at)
      }
    }
  }
  get empty() {
    return this.idx.length === 0
  }
  build() {
    return geometry(this.pos, this.nor, this.col, this.idx)
  }
}

interface Seed {
  u: number
  v: number
  r: number
  p: Vector3
}
/** Scatters scale middles over a surface: `pick` offers places, `size` says how big a scale is there (0: none), and
 *  none sits closer to another than their sizes allow. */
function scatter(s: Surf, tries: number, pick: () => P2, size: (p: Vector3, u: number, v: number) => number, spacing = 1.28): Seed[] {
  const seeds: Seed[] = []
  const p = new Vector3()
  for (let i = 0; i < tries; i++) {
    const [u, v] = pick()
    s.at(u, v, p)
    const r = size(p, u, v)
    if (r <= 0) continue
    if (seeds.some((q) => q.p.distanceTo(p) < spacing * (q.r + r))) continue
    seeds.push({ u, v, r, p: p.clone() })
  }
  return seeds
}

/** Pebbly scales: each seed's patch is its share of the skin (cut where it meets its neighbors, less a thin gap) inside
 *  a round, so they pack like pebbles with skin showing between. They lie `lift` off the skin, lit like it. */
function pebbles(s: Surf, seeds: Seed[], gap: number, lift: number, color: (i: number) => Color, into: Patches) {
  const n = new Vector3(), t1 = new Vector3(), t2 = new Vector3(), su = new Vector3(), sv = new Vector3(), d = new Vector3(), q = new Vector3()
  seeds.forEach((seed, i) => {
    normalAt(s, seed.u, seed.v, n)
    su.copy(s.at(seed.u + s.h, seed.v, fa)).sub(s.at(seed.u - s.h, seed.v, fb)).multiplyScalar(1 / (2 * s.h))
    sv.copy(s.at(seed.u, seed.v + s.h, fa)).sub(s.at(seed.u, seed.v - s.h, fb)).multiplyScalar(1 / (2 * s.h))
    t1.copy(su).addScaledVector(n, -su.dot(n)).normalize()
    t2.crossVectors(n, t1)
    // How a step in (u, v) moves a point across the patch's own flat (t1, t2), turned inside out.
    const a = su.dot(t1), b = sv.dot(t1), c = su.dot(t2), e = sv.dot(t2)
    const det = a * e - b * c
    if (Math.abs(det) < 1e-12) return
    const back = (x: number, y: number): P2 => [(e * x - b * y) / det, (-c * x + a * y) / det]
    let poly = round(11, seed.r * 1.12)
    for (const other of seeds) {
      if (other === seed) continue
      d.subVectors(other.p, seed.p)
      const far = d.length()
      if (far > 2.4 * (seed.r + other.r)) continue
      const x = d.dot(t1), y = d.dot(t2)
      const len = Math.hypot(x, y)
      if (len < 1e-9) continue
      poly = clip(poly, x / len, y / len, (len * seed.r) / (seed.r + other.r) - gap / 2)
      if (poly.length < 3) return
    }
    // (Tiny slivers squeezed between three neighbors aren't scales.)
    let area = 0
    for (let k = 0; k < poly.length; k++) {
      const p0 = poly[k], p1 = poly[(k + 1) % poly.length]
      area += p0[0] * p1[1] - p1[0] * p0[1]
    }
    if (area / 2 < 0.5 * seed.r * seed.r) return
    const ring: Vector3[] = []
    const ringN: Vector3[] = []
    for (const [x, y] of poly) {
      let [du, dv] = back(x, y)
      for (let k = 0; k < 2; k++) {
        d.subVectors(s.at(seed.u + du, seed.v + dv, q), seed.p)
        const fix = back(x - d.dot(t1), y - d.dot(t2))
        du += fix[0]
        dv += fix[1]
      }
      const nn = normalAt(s, seed.u + du, seed.v + dv, new Vector3())
      ring.push(s.at(seed.u + du, seed.v + dv, new Vector3()).addScaledVector(nn, lift))
      ringN.push(nn)
    }
    into.add([ring], seed.p.clone().addScaledVector(n, lift), { rings: [ringN], middle: n.clone() }, [color(i), color(i)], n)
  })
}

// ---- The head ----

/** The head from a ball, in head radii from its middle: a broad flattish crown, full cheeks and jaw wider than the
 *  crown, and a blunt snout pushed forward low on the face, the jaw tucked a little under its lip. */
function headShape(p: Vector3) {
  const { x, y, z } = p
  const hy = y > 0 ? 0.84 * (y + 0.45 * y * (1 - y)) : 0.86 * (y + 0.1 * y * (1 + y))
  const cheek = Math.exp(-(((hy + 0.2) / 0.6) ** 2))
  const hx = x * (0.98 + 0.1 * cheek)
  // (The front is broad, so the eyes look forward; it turns the corner at the cheeks.)
  let hz = z > 0 ? 0.97 * (z + 0.12 * z * (1 - z)) : 0.92 * z
  // (A blunt snout: flat across its front, not a point.)
  const snout = Math.exp(-(((hx / 0.6) ** 2 + ((hy + 0.41) / 0.5) ** 2) ** 1.8)) * smooth(0, 0.7, z)
  hz += 0.31 * snout
  hz -= 0.05 * smooth(-0.6, -0.8, hy) * smooth(0.2, 0.7, z)
  return eyeballs(p.set(hx, hy, hz))
}

/** A spherical eye under each lid. Continue along the tangent beyond the visible cap, so the socket
 *  blends into the cheek without a vertical edge. Keep the snout below the iris even at its inner corner. */
function eyeballs(p: Vector3) {
  if (p.z <= 0.3) return p
  const r = Math.hypot(Math.abs(p.x) - 0.36, p.y - 0.09)
  const radius = 0.355
  const edge = Math.min(r, 0.32)
  const depth = Math.sqrt(radius ** 2 - edge ** 2)
  // A slightly steeper cornea keeps the amber iris visible in profile.
  const cornea = 0.036 * Math.exp(-((r / 0.165) ** 2))
  const ball = 0.835 + depth + cornea - (r - edge) * edge / depth
  const width = 0.12
  const blend = Math.max(0, width - Math.abs(ball - p.z))
  return p.setZ(Math.max(p.z, ball) + blend ** 2 / (4 * width))
}

/** The face straight in front of (x, y), in head radii: how far forward the head is there. */
function faceAt(x: number, y: number, out: Vector3) {
  // Find the ball's direction that lands on (x, y): a few steps from a first guess.
  let a = x * 0.9
  let b = y
  const at = (a: number, b: number, o: Vector3) => headShape(o.set(a, b, 1).normalize())
  const p = new Vector3(), pa = new Vector3(), pb = new Vector3()
  for (let k = 0; k < 14; k++) {
    at(a, b, p)
    const ex = x - p.x, ey = y - p.y
    if (Math.abs(ex) + Math.abs(ey) < 1e-5) break
    const h = 1e-3
    at(a + h, b, pa)
    at(a, b + h, pb)
    const j00 = (pa.x - p.x) / h, j01 = (pb.x - p.x) / h, j10 = (pa.y - p.y) / h, j11 = (pb.y - p.y) / h
    const det = j00 * j11 - j01 * j10
    if (Math.abs(det) < 1e-9) break
    const da = (j11 * ex - j01 * ey) / det, db = (-j10 * ex + j00 * ey) / det
    const step = Math.min(1, 0.6 / Math.max(1e-9, Math.hypot(da, db)))
    a = Math.max(-6, Math.min(6, a + da * step))
    b = Math.max(-6, Math.min(6, b + db * step))
  }
  return at(a, b, out)
}

/** The rig's frame for a sculpted tortoise: its own head size and height, and `on` follows the real face. */
export function tortoiseFrame(look: Look, eye: EyeProps): Frame {
  const H = look.height
  const R = TORTOISE.R * H
  const headY = TORTOISE.headY * H
  const c = look.chub ?? 1
  const p = new Vector3()
  return {
    H,
    R,
    headY,
    shoulder: [0.155 * H * c, 0.47 * H, 0],
    eyeX: TORTOISE.eyeX * R * eye.spacing,
    eyeY: (TORTOISE.eyeY + eye.y) * R,
    eyeSize: TORTOISE.eyeSize * R,
    lift: 0,
    on: (x, y, lift = 0) => {
      faceAt(x / R, y / R, p)
      return [x, headY + y, p.z * R + lift]
    },
    turnTo: (x) => [0, Math.asin(Math.max(-1, Math.min(1, x / (1.35 * R)))), 0],
  }
}

/** The head's skin as a surface for the scales: the whole ball but its very front, flat round the back of the head. */
function headSurf(R: number, headY: number): Surf {
  return {
    h: 2e-3,
    at: (u, v, out) => {
      const s = u * u + v * v
      headShape(out.set((2 * u) / (1 + s), (2 * v) / (1 + s), (s - 1) / (1 + s)))
      return out.set(out.x * R, headY + out.y * R, out.z * R)
    },
    inside: (_, out) => out.set(0, headY, 0),
  }
}

export function tortoiseHead(look: Look, f: Frame) {
  const { H, R, headY } = f
  const c = look.chub ?? 1
  const skinC = new Color(look.fur)
  const outlined: BufferGeometry[] = []
  const plain: BufferGeometry[] = []
  // (The ball's points crowd to the front, so the mesh is fine enough there to stay under the painted eyes.)
  outlined.push(sculpt(look.fur, 64, (p) => {
    p.z += 0.5
    headShape(p.normalize())
    p.set(p.x * R, headY + p.y * R, p.z * R)
  }))

  // The neck (head-local: its bottom is inside the shoulders, below the pivot): narrower than the head, flaring into
  // the shoulders, with three soft folds where it shows.
  const low = -0.07 * H
  const high = headY - 0.45 * R
  const folds = [0.05, 0.078].map((y) => y * H)
  const ys: number[] = [low, -0.045 * H, -0.02 * H, 0]
  for (let y = 0.012 * H; y < 0.128 * H; y += 0.0062 * H) ys.push(y)
  ys.push(0.15 * H, 0.175 * H, high)
  const wide = 1 + (c - 1) * 0.5
  const fold = (y: number, a: number) => {
    // (Each fold dips a little at the front, like a soft smile of skin.)
    const yy = y + 0.006 * H * Math.cos(a)
    return folds.reduce((m, fy) => Math.max(m, Math.exp(-(((yy - fy) / (0.006 * H)) ** 2))), 0)
  }
  const crease = shade(look.fur, 0.9)
  outlined.push(skin(ys.length - 1, 36, (i, j, out) => {
    const y = ys[i]
    const t = (y - low) / (high - low)
    const a = (j / 36) * Math.PI * 2
    const r = ((0.082 + (look.outfit ? 0.045 : 0.075) * (1 - t) ** 2) * wide - 0.0028 * fold(y, a)) * H
    // (It rises from back between the shoulders and curves forward, so the head sits ahead of the shell.)
    out.set(Math.sin(a) * r, y, Math.cos(a) * r * 0.96 - (look.outfit ? 0.02 : 0.042) * H * (1 - t) ** 1.5 + 0.012 * H * Math.sin(Math.PI * t) - 0.04 * R * t)
  }, (i, j) => skinC.clone().lerp(crease, fold(ys[i], (j / 36) * Math.PI * 2))))

  // The smile: one long closed line low on the snout, dipping to a soft beak point in the middle and curling up into
  // the cheeks at its ends. It lies on the skin.
  const lineC = mix(look.fur, '#2F2A22', 0.74)
  const reach = 0.55
  const mouthY = (x: number) => -0.47 + 0.15 * (Math.abs(x) / reach) ** 2.65 - 0.012 * Math.exp(-((x / 0.17) ** 2))
  const steps = 44
  const p = new Vector3()
  const smile = grid(1, steps, (j, i, out) => {
    const x = ((i / steps) * 2 - 1) * reach
    const w = 0.012 + 0.008 * Math.sqrt(Math.max(0, 1 - (Math.abs(x) / reach) ** 4))
    const y = mouthY(x) + (j ? -w : w)
    faceAt(x, y, p)
    // (A hair off the skin, out from the middle of the head.)
    const k = 1 + 0.012 / p.length()
    out.set(p.x * k * R, headY + p.y * k * R, p.z * k * R)
  }, lineC, FRONT)
  // Two tiny nostrils near the top of the snout.
  for (const s of [-1, 1]) {
    faceAt(s * 0.07, -0.12, p)
    plain.push(P.sphere(0.024 * R, lineC, { at: [p.x * R, headY + p.y * R, p.z * R - 0.004 * R], rot: [-0.5, 0, s * 0.3], scale: [0.85, 1.25, 0.5] }, 12))
  }

  // Scales: darker pebbles over the crown, running down to the brow in front and down the back of the head, and a
  // patch behind each cheek. The face stays clean. (Not under hair: a bun or a hairdo covers the crown.)
  const hair = !!look.hairdo || !!look.extras?.includes('bun')
  const surf = headSurf(R, headY)
  const rnd = dice(7)
  const scaleC = shade(look.fur, 0.81)
  const seeds = scatter(surf, 1350, () => {
    // (Anywhere on the ball but the front of the face.)
    const z = rnd() * 1.75 - 1
    const a = rnd() * Math.PI * 2
    const r = Math.sqrt(1 - z * z)
    return [(Math.cos(a) * r) / (1 - z), (Math.sin(a) * r) / (1 - z)]
  }, (q) => {
    const x = q.x / R, y = (q.y - headY) / R, z = q.z / R
    // The crown: above a line that sits over the eyes in front (lower between them) and sinks toward the nape.
    const brow = 0.18 + 0.39 * smooth(-0.75, 0.25, z) - 0.1 * Math.exp(-((x / 0.24) ** 2)) * smooth(0, 0.5, z)
    const crown = hair ? 0 : smooth(0, 0.16, y - brow)
    // Behind the cheeks: low on the sides of the head, back from the eyes.
    const cheek = smooth(0, -0.26, z) * smooth(0.74, 0.94, Math.abs(x)) * smooth(-0.38, -0.12, y)
    const m = Math.max(crown, cheek)
    if (m < 0.2) return 0
    return (0.05 + 0.034 * m) * R * (0.86 + 0.28 * rnd())
  })
  const scales = new Patches()
  const tones = seeds.map(() => scaleC.clone().multiplyScalar(0.95 + 0.1 * rnd()))
  pebbles(surf, seeds, 0.02 * R, 0.007 * R, (i) => tones[i], scales)
  if (!scales.empty) plain.push(scales.build())

  // Keep the resting smile on the mouth pivot so a spoken syllable
  // or an expression can replace it without a second line on the face.
  faceAt(0, -0.41, p)
  const mouth: V3 = [0, headY + p.y * R, p.z * R + 0.02 * R]
  smile.translate(-mouth[0], -mouth[1], -mouth[2])
  return { outlined, plain, mouth, smile }
}

// ---- The body ----

/** How round the body is across and front to back (the rig's own rule, so its clothes fit). */
const girth = (look: Look): V3 => {
  const c = look.chub ?? 1
  return [c, 1, 1 + (c - 1) * 0.8]
}
const TRUNK = { y: 0.34, half: 0.205, r: 0.15 }
/** The trunk's radius at a height (H): a soft barrel that stays inside the rig's clothes. */
function trunkR(y: number) {
  const t = Math.max(-1, Math.min(1, (y - TRUNK.y) / TRUNK.half))
  // (A pear: fullest low down, a little narrower at the shoulders.)
  return TRUNK.r * (1 - Math.abs(t) ** 2.5) ** 0.4 * (1 - 0.12 * smooth(-0.3, 0.8, t))
}
const SHELL = { a: 0.242, b: 0.236, y: 0.352, z: -0.03, saddle: 0.055, depth: 0.3, rim: [0.031, 0.025] as const, plates: 22 }

export function tortoiseBody(look: Look) {
  const H = look.height
  const c = look.chub ?? 1
  const g = girth(look)
  const skinC = new Color(look.fur)
  const light = look.light
  const plate = look.ear ?? look.light
  const outlined: BufferGeometry[] = []
  const plain: BufferGeometry[] = []

  // The trunk.
  const trunk: Surf = {
    h: 1e-3,
    at: (a, y, out) => out.set(Math.sin(a) * trunkR(y / H) * g[0] * H, y, Math.cos(a) * trunkR(y / H) * g[2] * H),
    inside: (p, out) => out.set(0, p.y, 0),
  }
  outlined.push(sculpt(look.fur, 40, (p) => {
    const y = TRUNK.y + TRUNK.half * p.y
    const flat = Math.hypot(p.x, p.z)
    const k = flat > 1e-6 ? trunkR(y) / flat : 0
    p.set(p.x * k * g[0] * H, y * H, p.z * k * g[2] * H)
  }))

  // The plastron: cream-tan plates down the front in two columns, darker seams between them. (Not under
  // clothes: they hide all but its bottom edge, which poked out under a tee's hem.)
  const top = 0.508 * H, bottom = 0.182 * H
  const halfTurn = (y: number) => 1.02 * (1 - Math.abs((y - (top + bottom) / 2) / ((top - bottom) / 2)) ** 3) ** 0.42
  const seam = mix(plate, look.dark, 0.3)
  const plateC = mix(light, plate, 0.42)
  const plateLight = mix(light, plate, 0.24)
  const sheet = (x: number, t: number, lift: number, out: Vector3) => {
    const y = bottom + (top - bottom) * t
    const a = x * halfTurn(y)
    trunk.at(a, y, out)
    return out.addScaledVector(fa.set(Math.sin(a) / g[0], 0, Math.cos(a) / g[2]).normalize(), lift)
  }
  if (!look.outfit) plain.push(grid(12, 18, (i, j, out) => sheet((i / 12) * 2 - 1, 0.004 + 0.992 * (j / 18), 0.0014 * H, out), seam, FRONT))
  const plates = new Patches()
  const rows = [0, 0.22, 0.5, 0.78, 1]
  const out = new Vector3(0, 0, 1)
  for (let r = 0; r + 1 < rows.length; r++) {
    for (const s of [-1, 1]) {
      const x0 = 0.035, x1 = 0.965, t0 = rows[r] + 0.022, t1 = rows[r + 1] - 0.022
      const mx = (x0 + x1) / 2, mt = (t0 + t1) / 2
      const edge: P2[] = Array.from({ length: 20 }, (_, k) => {
        const a = (k / 20) * Math.PI * 2
        const sq = (v: number) => Math.sign(v) * Math.abs(v) ** 0.42
        return [mx + (sq(Math.cos(a)) * (x1 - x0)) / 2, mt + (sq(Math.sin(a)) * (t1 - t0)) / 2] as P2
      })
      const rings = [1, 0.78, 0.42].map((k) => edge.map(([x, t]) => sheet(s * (mx + (x - mx) * k), mt + (t - mt) * k, (0.0026 + 0.003 * (1 - k ** 3)) * H, new Vector3())))
      plates.add(rings, sheet(s * mx, mt, 0.0056 * H, new Vector3()), null, [plateC, plateC, plateLight, plateLight], out)
    }
  }
  if (!look.outfit) plain.push(plates.build())

  // The legs: stout columns widening to the foot, one skin each (a rounded hip inside the trunk, a flat sole), with
  // three big cream toenails and scales round the front and outside.
  const legX = 0.094 * H * (1 + (c - 1) * 0.7)
  const fat = 1 + (c - 1) * 0.6
  const legR = (y: number) => (0.064 + 0.026 * Math.max(0, 1 - y / (0.2 * H)) ** 1.5) * fat * H
  const legZ = (y: number) => (0.004 + 0.016 * Math.max(0, 1 - y / (0.2 * H)) ** 2) * H
  const bend = 0.026 * H
  const sole = 0.004 * H
  // (Rings from the hip down: the column, the rounded edge of the foot, the sole.)
  const profile: [number, number][] = [[0.232 * H, 0], [0.226 * H, 0.03 * H], [0.212 * H, 0.05 * H]]
  for (const y of [0.195, 0.165, 0.135, 0.105, 0.078, 0.054]) profile.push([y * H, legR(y * H)])
  for (let k = 0; k <= 5; k++) {
    const a = (k / 5) * (Math.PI / 2)
    profile.push([sole + bend * (1 - Math.sin(a)), legR(0) - bend + bend * Math.cos(a)])
  }
  profile.push([sole, 0])
  const scaleC = shade(look.fur, 0.81)
  const rnd = dice(23)
  for (const s of [-1, 1]) {
    const endLeg = beginLeg(s, outlined, plain)
    outlined.push(skin(profile.length - 1, 30, (i, j, out) => {
      const [y, r] = profile[i]
      const a = (j / 30) * Math.PI * 2
      out.set(s * legX + Math.cos(a) * r, y, legZ(y) + Math.sin(a) * r * (1 + 0.1 * Math.max(0, 1 - y / (0.2 * H)) ** 2))
    }, () => skinC, { start: true, end: true }))
    for (const k of [-1, 0, 1]) {
      const a = Math.PI / 2 - s * 0.12 + k * 0.62
      const r = legR(0) - 0.004 * H
      plain.push(P.sphere(0.0215 * H * fat, light, { at: [s * legX + Math.cos(a) * r, sole + 0.019 * H, legZ(0) + Math.sin(a) * r * 1.1], rot: [0, Math.PI / 2 - a, 0], scale: [1, 0.86, 0.7] }, 12))
    }
    const leg: Surf = {
      h: 1e-3,
      at: (a, y, out) => out.set(s * legX + Math.cos(a) * legR(y), y, legZ(y) + Math.sin(a) * legR(y) * (1 + 0.1 * Math.max(0, 1 - y / (0.2 * H)) ** 2)),
      inside: (p, out) => out.set(s * legX, p.y, legZ(p.y)),
    }
    // (All round but the side that faces the other leg.)
    const inner = s > 0 ? Math.PI : 0
    const seeds = scatter(leg, 170, () => [rnd() * Math.PI * 2, (0.04 + rnd() * 0.15) * H], (_, a, y) => {
      const away = Math.abs(Math.atan2(Math.sin(a - inner), Math.cos(a - inner)))
      const m = smooth(0.7, 1.2, away) * smooth(0.04 * H, 0.06 * H, y) * smooth(0.19 * H, 0.165 * H, y)
      return m < 0.2 ? 0 : (0.0105 + 0.0075 * m) * H * (0.85 + 0.3 * rnd())
    })
    const tones = seeds.map(() => scaleC.clone().multiplyScalar(0.95 + 0.1 * rnd()))
    const scales = new Patches()
    pebbles(leg, seeds, 0.0042 * H, 0.0016 * H, (i) => tones[i], scales)
    if (!scales.empty) plain.push(scales.build())
    endLeg()
  }

  // The shell: a tall dome on the back. Its edge is a saddle (forward at the sides, where it wraps the body, back at
  // the top and bottom, behind the neck and the legs), so from the front it frames the body.
  const A = SHELL.a * c * H, B = SHELL.b * H, deep = SHELL.depth * g[2] * H
  const edgeZ = (v: number) => (SHELL.z - SHELL.saddle * v * v) * H
  const dome: Surf = {
    h: 1e-3,
    at: (u, v, out) => {
      const rr = Math.min(1, u * u + v * v)
      // (A little fuller low down, like a pack that sits on the hips.)
      return out.set(u * A, SHELL.y * H + v * B, edgeZ(v) - deep * Math.sqrt(1 - rr) * (1 - 0.08 * v))
    },
    inside: (_, out) => out.set(0, SHELL.y * H, SHELL.z * H),
  }
  const groove = shade(look.dark, 0.66)
  const turns = 48
  outlined.push(skin(13, turns, (i, j, out) => {
    // (Rings closer together toward the edge, where the dome turns fastest.)
    const r = Math.sin((i / 13) * (Math.PI / 2))
    const a = (j / turns) * Math.PI * 2
    dome.at(Math.cos(a) * r, Math.sin(a) * r, out)
  }, () => groove, { start: true }))
  // (Its front, mostly behind the body: the dark inside of the shell between the rim and the body.)
  const under = shade(look.dark, 0.5)
  plain.push(skin(3, turns, (i, j, out) => {
    const r = i / 3
    const a = (j / turns) * Math.PI * 2
    out.set(Math.cos(a) * r * A, SHELL.y * H + Math.sin(a) * r * B, edgeZ(Math.sin(a) * r) + 0.012 * H * (1 - r * r))
  }, () => under, { start: true, facing: FRONT }))

  // The big plates: five down the middle, four down each side, each raised a little with growth rings toward a paler
  // middle; the dark shell shows in the grooves between them.
  const middles: P2[] = [[0, 0.74], [0, 0.38], [0, 0], [0, -0.38], [0, -0.74]]
  for (const s of [-1, 1]) middles.push([s * 0.56, 0.55], [s * 0.64, 0.19], [s * 0.64, -0.19], [s * 0.56, -0.55])
  const scutes = new Patches()
  const ringAt = [1, 0.84, 0.66, 0.46, 0.25]
  const brown = mix(look.dark, plate, 0.08)
  const pale = mix(look.dark, plate, 0.62)
  const backward = new Vector3()
  for (const m of middles) {
    let poly: P2[] = round(40, 0.975)
    for (const o of middles) {
      if (o === m) continue
      const x = o[0] - m[0], y = o[1] - m[1]
      const len = Math.hypot(x, y)
      // (Cut half way to each neighbor, less half a groove.)
      poly = clip(poly, x / len, y / len, (m[0] * x + m[1] * y) / len + len / 2 - 0.028)
    }
    poly = soften(soften(poly))
    // (Its middle: the plate's own, not the seed's, so the rings sit evenly.)
    const mid: P2 = [poly.reduce((t, q) => t + q[0], 0) / poly.length, poly.reduce((t, q) => t + q[1], 0) / poly.length]
    const up = (x: number, y: number, k: number) => {
      const q = dome.at(x, y, new Vector3())
      return q.addScaledVector(normalAt(dome, Math.max(-0.97, Math.min(0.97, x)), Math.max(-0.97, Math.min(0.97, y)), tw), (0.0015 + 0.0125 * (1 - k ** 2.4) * (1 - 0.7 * Math.min(1, x * x + y * y) ** 3)) * H)
    }
    const rings = ringAt.map((k) => poly.map(([x, y]) => up(mid[0] + (x - mid[0]) * k, mid[1] + (y - mid[1]) * k, k)))
    // (Bands alternate a touch darker and lighter on the way in: the growth rings.)
    const colors = ringAt.map((_, i) => brown.clone().lerp(pale, (i / (ringAt.length - 1)) ** 1.2).multiplyScalar(i % 2 ? 0.93 : 1.03))
    normalAt(dome, mid[0], mid[1], backward)
    scutes.add(rings, up(mid[0], mid[1], 0), null, [...colors, colors[colors.length - 1]], backward, true)
  }
  plain.push(scutes.build())

  // The rim: a thick ring of separate edge plates all the way round, each a soft pillow with a groove to the next.
  const n = SHELL.plates
  const per = 6
  const rimC = mix(plate, look.dark, 0.1)
  const rimPale = mix(plate, light, 0.3)
  const rimDark = mix(plate, look.dark, 0.75)
  const along = (i: number) => {
    // (Six rings a plate: one in the groove, the rest spread over the pillow.)
    const k = i % per
    return (Math.floor(i / per) + [0, 0.13, 0.32, 0.5, 0.68, 0.87][k]) / n
  }
  const pinch = (i: number) => [0.66, 0.93, 1, 1, 1, 0.93][i % per]
  outlined.push(skin(n * per, 9, (i, j, out) => {
    const a = along(i) * Math.PI * 2 + Math.PI / 2 + Math.PI / n
    const ca = Math.cos(a), sa = Math.sin(a)
    // (Out from the edge, square to it.)
    const ox = B * ca, oy = A * sa
    const ol = Math.hypot(ox, oy)
    const b = (j / 9) * Math.PI * 2
    const k = pinch(i)
    const rr = SHELL.rim[0] * H * k * Math.cos(b)
    out.set(ca * A + (ox / ol) * rr, SHELL.y * H + sa * B + (oy / ol) * rr, edgeZ(sa) + SHELL.rim[1] * H * k * Math.sin(b))
  }, (i, j) => (i % per === 0 ? rimDark : j === 0 || j === 1 || j === 8 ? rimPale : rimC), { loop: true }))

  return { outlined, plain }
}

/** A sheet of `cols` by `rows` squares over a surface (flat color, lit by its own shape), for a marking's underlay. */
function grid(cols: number, rows: number, at: (i: number, j: number, out: Vector3) => void, color: Color, facing: Vector3) {
  const pos: number[] = []
  const col: number[] = []
  const idx: number[] = []
  const p = new Vector3()
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= cols; i++) {
      at(i, j, p)
      pos.push(p.x, p.y, p.z)
      col.push(color.r, color.g, color.b)
    }
  }
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const a = j * (cols + 1) + i, b = a + 1, c = a + cols + 2, d = a + cols + 1
      idx.push(a, b, c, a, c, d)
    }
  }
  const g = geometry(pos, null, col, idx)
  if (tv.fromBufferAttribute(g.attributes.normal, Math.floor(pos.length / 6)).dot(facing) < 0) {
    for (let t = 0; t < idx.length; t += 3) [idx[t + 1], idx[t + 2]] = [idx[t + 2], idx[t + 1]]
    g.setIndex(idx)
    g.computeVertexNormals()
  }
  return g
}

// ---- An arm, hanging from its shoulder ----

/** One arm, `s` -1 the left, 1 the right: a thick flipper in one skin, broad from the side and tapering to a rounded
 *  tip with two cream nails, scales down its outer face. `plain`: the parts with no ink line. */
export function tortoiseArm(look: Look, s: number) {
  const H = look.height
  const skinC = new Color(look.fur)
  const dx = 0.05, dy = -0.27
  const len = Math.hypot(dx, dy)
  // (Out from the arm, square to it, and how far along its middle is. The shoulder is a ball round the pivot, so it
  // stays joined when the arm lifts; the tip curves in and a little forward.)
  const ox = (s * -dy) / len, oy = dx / len
  const middle = (t: number, out: Vector3) => out.set(s * (0.092 * t - 0.046 * t ** 3) * H, (0.052 + dy * t) * H, 0.02 * t * t * H)
  const half = (t: number) => {
    const end = t < 0.23 ? Math.sqrt(Math.max(0, 1 - (1 - t / 0.23) ** 2)) : t > 0.85 ? Math.sqrt(Math.max(0, 1 - ((t - 0.85) / 0.15) ** 2)) : 1
    return (0.064 + 0.006 * Math.sin(Math.PI * Math.min(1, t / 0.6)) - 0.026 * t ** 1.7) * end * H
  }
  const c = new Vector3()
  const at = (t: number, a: number, out: Vector3) => {
    middle(t, c)
    const w = half(t)
    return out.set(c.x + ox * Math.cos(a) * w * 0.96, c.y + oy * Math.cos(a) * w * 0.96, c.z + Math.sin(a) * w)
  }
  const rows = 18
  // (Rings closer together at both rounded ends.)
  const tOf = (i: number) => (1 - Math.cos((i / rows) * Math.PI)) / 2
  const outlined = [skin(rows, 26, (i, j, out) => void at(tOf(i), (j / 26) * Math.PI * 2, out), () => skinC, { start: true, end: true })]
  const plain: BufferGeometry[] = []
  // Two nails at the tip, side by side on its front.
  for (const k of [-1, 1]) {
    at(0.955, Math.PI / 2 - s * (0.35 + k * 0.62), c)
    plain.push(P.sphere(0.0125 * H, look.light, { at: [c.x, c.y - 0.004 * H, c.z + 0.002 * H], rot: [0.3, 0, s * 0.28], scale: [0.9, 1.35, 0.8] }, 12))
  }
  const surf: Surf = { h: 1e-3, at: (a, t, out) => at(t, a, out), inside: (p, out) => middle(Math.max(0, Math.min(1, (p.y / H - 0.052) / dy)), out) }
  const rnd = dice(s > 0 ? 41 : 59)
  const scaleC = shade(look.fur, 0.81)
  const seeds = scatter(surf, 150, () => [(rnd() * 2 - 1) * 1.9, 0.3 + rnd() * 0.62], (_, a, t) => {
    const m = smooth(1.75, 1.2, Math.abs(a)) * smooth(0.3, 0.4, t) * smooth(0.93, 0.84, t)
    return m < 0.2 ? 0 : (0.0105 + 0.0075 * m) * H * (0.85 + 0.3 * rnd())
  })
  const tones = seeds.map(() => scaleC.clone().multiplyScalar(0.95 + 0.1 * rnd()))
  const scales = new Patches()
  pebbles(surf, seeds, 0.0042 * H, 0.0016 * H, (i) => tones[i], scales)
  if (!scales.empty) plain.push(scales.build())
  return { outlined, plain }
}

// ---- The tail ----

/** Where the tail swings from (body-local, in H): the bottom of the trunk at the back, under the shell. */
export const TORTOISE_TAIL: V3 = [0, 0.118, -0.05]

/** A short plump cone of a tail, rooted in the body and coming out under the shell's bottom edge. */
export function tortoiseTail(look: Look, root: V3) {
  const H = look.height
  const skinC = new Color(look.fur)
  return skin(10, 24, (i, j, out) => {
    const t = i / 10
    const a = (j / 24) * Math.PI * 2
    // (Thick at the root, a soft point at the end.)
    const r = 0.046 * H * (1 - t ** 1.5) ** 0.8 * (t < 0.1 ? Math.sqrt(t / 0.1) : 1)
    out.set(root[0] + Math.cos(a) * r, root[1] - (0.045 * t + 0.03 * t * t) * H + Math.sin(a) * r, root[2] - 0.175 * t * H)
  }, () => skinC, { start: true, end: true })
}
