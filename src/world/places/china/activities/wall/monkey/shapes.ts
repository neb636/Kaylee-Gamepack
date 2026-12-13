// The shape kit Hou Hou is built from (monkey/build.ts). Three kinds of shape, none of them a stack of balls:
// - `Tube`: one smooth skin along a bending path (an arm with its elbow, a leg with its knee, the tail's curl), rebuilt
//   every frame from the path, with round ends. Its outline shares its geometry, so the ink bends with it.
// - `decal`: a patch that lies flush on a rounded surface (the face, the eyes, the tummy), with a crisp edge of its own
//   instead of a color that bleeds across a row of the mesh.
// - `blade`: a tuft of fur: a flat, tapering, curving lock with a point (the crest, the cheeks, the tail's tip).
import { BufferAttribute, BufferGeometry, Color, Mesh, Vector3, type ColorRepresentation, type Material } from 'three'
import type { Bag } from '../../../../../engine3d/dispose'
import { outlineMaterial } from '../../../../../engine3d/outline'
import { toon } from '../../../../../engine3d/toon'

export type V2 = [number, number]

const c = new Color()

// ---- Tubes ----------------------------------------------------------------------------------------------------------

/** A smooth tube through `rings` points, `sides` round, with a dome on each end: one welded mesh, so its shading and its
 *  outline run on round the bends with no seam. `set` moves it (points and radii), every frame if need be. */
export class Tube {
  readonly geometry = new BufferGeometry()
  readonly mesh: Mesh
  readonly hull: Mesh | null
  private pos: Float32Array
  private readonly capRings = 4
  /** Squash of the cross-section: [across, up] (1, 1 round; a fur lock is flat). */
  flat: V2 = [1, 1]

  constructor(
    readonly rings: number,
    readonly sides: number,
    colors: (t: number, side: number) => ColorRepresentation,
    bag: Bag,
    ink = 3,
    material: Material = toon('#ffffff', true),
  ) {
    const R = rings + this.capRings * 2
    const n = R * sides + 2
    this.pos = new Float32Array(n * 3)
    const rgb = new Float32Array(n * 3)
    for (let r = 0; r < R; r++) {
      const t = Math.min(1, Math.max(0, (r - this.capRings) / (rings - 1)))
      for (let s = 0; s < sides; s++) {
        c.set(colors(t, s / sides))
        rgb.set([c.r, c.g, c.b], (r * sides + s) * 3)
      }
    }
    c.set(colors(0, 0))
    rgb.set([c.r, c.g, c.b], (n - 2) * 3)
    c.set(colors(1, 0))
    rgb.set([c.r, c.g, c.b], (n - 1) * 3)
    const idx: number[] = []
    for (let r = 0; r + 1 < R; r++)
      for (let s = 0; s < sides; s++) {
        const a = r * sides + s
        const b = r * sides + ((s + 1) % sides)
        const d = (r + 1) * sides + s
        const e = (r + 1) * sides + ((s + 1) % sides)
        idx.push(a, d, b, b, d, e)
      }
    const first = n - 2
    const last = n - 1
    for (let s = 0; s < sides; s++) {
      idx.push(first, s, (s + 1) % sides)
      const o = (R - 1) * sides
      idx.push(last, o + ((s + 1) % sides), o + s)
    }
    this.geometry.setIndex(idx)
    this.geometry.setAttribute('position', new BufferAttribute(this.pos, 3))
    this.geometry.setAttribute('normal', new BufferAttribute(new Float32Array(n * 3), 3))
    this.geometry.setAttribute('color', new BufferAttribute(rgb, 3))
    bag.add(this.geometry)
    this.mesh = new Mesh(this.geometry, material)
    this.mesh.frustumCulled = false
    this.hull = ink > 0 ? new Mesh(this.geometry, outlineMaterial(ink)) : null
    if (this.hull) {
      this.hull.frustumCulled = false
      this.hull.userData.hull = ink
      this.hull.raycast = () => {}
      this.mesh.add(this.hull)
    }
  }

  private n0 = new Vector3()
  private b0 = new Vector3()
  private tmp = new Vector3()
  private tan: Vector3[] = []
  private nor: Vector3[] = []

  /** Lays the tube along `pts` (one per ring) with radius `rad[i]` at each. The ends close in domes as round as the
   *  radius there (a tip of radius ~0 closes to a point). `up` picks which way the flat side faces at the start. */
  set(pts: Vector3[], rad: number[], up: Vector3 = Y) {
    const N = this.rings
    while (this.tan.length < N) {
      this.tan.push(new Vector3())
      this.nor.push(new Vector3())
    }
    for (let i = 0; i < N; i++) {
      const a = pts[Math.max(0, i - 1)]
      const b = pts[Math.min(N - 1, i + 1)]
      this.tan[i].subVectors(b, a).normalize()
    }
    // Parallel transport: each ring's frame turns as little as it can from the last (no twisting round the bends).
    const n = this.n0.copy(up).addScaledVector(this.tan[0], -up.dot(this.tan[0]))
    if (n.lengthSq() < 1e-6) n.set(1, 0, 0).addScaledVector(this.tan[0], -this.tan[0].x)
    n.normalize()
    this.nor[0].copy(n)
    for (let i = 1; i < N; i++) {
      const tp = this.tan[i]
      const m = this.nor[i].copy(this.nor[i - 1]).addScaledVector(tp, -this.nor[i - 1].dot(tp))
      if (m.lengthSq() < 1e-8) m.copy(this.nor[i - 1])
      m.normalize()
    }
    const S = this.sides
    const C = this.capRings
    const p = this.pos
    const ring = (row: number, center: Vector3, t: Vector3, nn: Vector3, r: number) => {
      const b = this.b0.crossVectors(t, nn)
      for (let s = 0; s < S; s++) {
        const a = (s / S) * Math.PI * 2
        const x = Math.cos(a) * r * this.flat[0]
        const y = Math.sin(a) * r * this.flat[1]
        const o = (row * S + s) * 3
        p[o] = center.x + b.x * x + nn.x * y
        p[o + 1] = center.y + b.y * x + nn.y * y
        p[o + 2] = center.z + b.z * x + nn.z * y
      }
    }
    // The start dome: rings shrinking back behind the first point.
    for (let k = 0; k < C; k++) {
      const a = ((C - k) / (C + 1)) * (Math.PI / 2)
      const r0 = rad[0]
      this.tmp.copy(pts[0]).addScaledVector(this.tan[0], -Math.sin(a) * r0)
      ring(k, this.tmp, this.tan[0], this.nor[0], Math.cos(a) * r0)
    }
    for (let i = 0; i < N; i++) ring(C + i, pts[i], this.tan[i], this.nor[i], rad[i])
    for (let k = 0; k < C; k++) {
      const a = ((k + 1) / (C + 1)) * (Math.PI / 2)
      const r1 = rad[N - 1]
      this.tmp.copy(pts[N - 1]).addScaledVector(this.tan[N - 1], Math.sin(a) * r1)
      ring(C + N + k, this.tmp, this.tan[N - 1], this.nor[N - 1], Math.cos(a) * r1)
    }
    const nv = p.length / 3
    this.tmp.copy(pts[0]).addScaledVector(this.tan[0], -rad[0])
    p.set([this.tmp.x, this.tmp.y, this.tmp.z], (nv - 2) * 3)
    this.tmp.copy(pts[N - 1]).addScaledVector(this.tan[N - 1], rad[N - 1])
    p.set([this.tmp.x, this.tmp.y, this.tmp.z], (nv - 1) * 3)
    this.geometry.attributes.position.needsUpdate = true
    this.geometry.computeVertexNormals()
  }
}
const Y = new Vector3(0, 1, 0)

// ---- Points along curves --------------------------------------------------------------------------------------------

/** `n` points along a Catmull-Rom curve through `ctrl` (evenly in parameter, which is even enough for a limb). */
export function along(ctrl: Vector3[], n: number, out: Vector3[] = []): Vector3[] {
  while (out.length < n) out.push(new Vector3())
  const m = ctrl.length - 1
  for (let i = 0; i < n; i++) {
    const u = (i / (n - 1)) * m
    const k = Math.min(m - 1, Math.floor(u))
    const t = u - k
    const p0 = ctrl[Math.max(0, k - 1)]
    const p1 = ctrl[k]
    const p2 = ctrl[k + 1]
    const p3 = ctrl[Math.min(m, k + 2)]
    const t2 = t * t
    const t3 = t2 * t
    const o = out[i]
    for (const ax of ['x', 'y', 'z'] as const)
      o[ax] = 0.5 * (2 * p1[ax] + (-p0[ax] + p2[ax]) * t + (2 * p0[ax] - 5 * p1[ax] + 4 * p2[ax] - p3[ax]) * t2 + (-p0[ax] + 3 * p1[ax] - 3 * p2[ax] + p3[ax]) * t3)
  }
  return out
}

/** A closed outline through `ctrl` (a Catmull-Rom loop), `n` points round. */
export function loop2(ctrl: V2[], n: number): V2[] {
  const m = ctrl.length
  const out: V2[] = []
  for (let i = 0; i < n; i++) {
    const u = (i / n) * m
    const k = Math.floor(u)
    const t = u - k
    const p0 = ctrl[(k - 1 + m) % m]
    const p1 = ctrl[k % m]
    const p2 = ctrl[(k + 1) % m]
    const p3 = ctrl[(k + 2) % m]
    const f = (a: number, b: number, d: number, e: number) =>
      0.5 * (2 * b + (-a + d) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (-a + 3 * b - 3 * d + e) * t * t * t)
    out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])])
  }
  return out
}

/** An oval outline (center, radii, tilt), `n` points round. */
export function oval(cx: number, cy: number, rx: number, ry: number, n = 48, tilt = 0): V2[] {
  const out: V2[] = []
  const ct = Math.cos(tilt)
  const st = Math.sin(tilt)
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    const x = Math.cos(a) * rx
    const y = Math.sin(a) * ry
    out.push([cx + x * ct - y * st, cy + x * st + y * ct])
  }
  return out
}

// ---- Decals ---------------------------------------------------------------------------------------------------------

/** Where a point of a decal's drawing lands on the surface it lies on, and which way is out there. */
export type Project = (u: number, v: number, out: Vector3, normal: Vector3) => void

/**
 * A patch drawn as a closed outline `edge` ([u, v] round a middle `mid`), laid on a surface by `project`, `lift` meters
 * off it (more toward the middle with `dome`, for a glossy eye or a button nose). Rings run from the middle out to the
 * edge, so it bends with the surface and its edge stays crisp. `color(s, i)`: s 0 middle .. 1 edge, i the edge point.
 */
export function decal(
  project: Project,
  mid: V2,
  edge: V2[],
  lift: number,
  color: ColorRepresentation | ((s: number, i: number, u: number, v: number) => ColorRepresentation),
  opts: { rings?: number; dome?: number; face?: number } = {},
): BufferGeometry {
  const rings = opts.rings ?? 8
  const dome = opts.dome ?? 0
  const n = edge.length
  const pos: number[] = []
  const rgb: number[] = []
  const outward: Vector3[] = []
  const p = new Vector3()
  const nn = new Vector3()
  const put = (s: number, i: number) => {
    const u = mid[0] + (edge[i % n][0] - mid[0]) * s
    const v = mid[1] + (edge[i % n][1] - mid[1]) * s
    project(u, v, p, nn)
    p.addScaledVector(nn, lift + dome * (1 - s * s))
    pos.push(p.x, p.y, p.z)
    outward.push(nn.clone())
    c.set(typeof color === 'function' ? color(s, i % n, u, v) : color)
    rgb.push(c.r, c.g, c.b)
  }
  put(0, 0)
  for (let r = 1; r <= rings; r++) for (let i = 0; i < n; i++) put(r / rings, i)
  const idx: number[] = []
  for (let i = 0; i < n; i++) idx.push(0, 1 + i, 1 + ((i + 1) % n))
  for (let r = 1; r < rings; r++)
    for (let i = 0; i < n; i++) {
      const a = 1 + (r - 1) * n + i
      const b = 1 + (r - 1) * n + ((i + 1) % n)
      const d = 1 + r * n + i
      const e = 1 + r * n + ((i + 1) % n)
      idx.push(a, d, b, b, d, e)
    }
  // Every triangle faces out (the surface's way), whichever way round the outline was drawn.
  const A = new Vector3()
  const B = new Vector3()
  const D = new Vector3()
  for (let i = 0; i < idx.length; i += 3) {
    A.fromArray(pos, idx[i] * 3)
    B.fromArray(pos, idx[i + 1] * 3).sub(A)
    D.fromArray(pos, idx[i + 2] * 3).sub(A)
    const nx = outward[idx[i]]
    if (B.cross(D).dot(nx) < 0) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]]
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setAttribute('color', new BufferAttribute(new Float32Array(rgb), 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  // A face lit as if it looked a little toward the light: no shadow band across the cheeks (`face` 0 off .. 1 flat).
  if (opts.face) {
    const nrm = g.attributes.normal
    const f = new Vector3(0, 0.35, 1).normalize()
    const q = new Vector3()
    for (let i = 0; i < nrm.count; i++) {
      q.fromBufferAttribute(nrm, i).lerp(f, opts.face).normalize()
      nrm.setXYZ(i, q.x, q.y, q.z)
    }
  }
  return g
}

/** An outline with fur along part of it: points pushed in and out in little pointed tufts (`teeth` of them over the
 *  whole loop, `depth` deep), only where `where(i / n)` says (0 smooth .. 1 full). */
export function furry(edge: V2[], mid: V2, teeth: number, depth: number, where: (f: number) => number = () => 1): V2[] {
  const n = edge.length
  return edge.map(([x, y], i) => {
    const f = i / n
    const w = where(f)
    if (w <= 0) return [x, y]
    const ph = (f * teeth) % 1
    // A sawtooth with soft valleys: the tuft's point is sharp, the dip between tufts round.
    const tooth = ph < 0.5 ? ph * 2 : (1 - ph) * 2
    const k = (Math.pow(tooth, 1.6) - 0.4) * depth * w
    const dx = x - mid[0]
    const dy = y - mid[1]
    const l = Math.hypot(dx, dy) || 1
    return [x + (dx / l) * k, y + (dy / l) * k]
  })
}

// ---- Fur locks ------------------------------------------------------------------------------------------------------

/**
 * A lock of fur from `root` out along a curve through `ctrl` (root first): `width` across at the root tapering to a
 * point, `thick` deep, its flat side facing `up`. Colors run from `base` at the root to `tip` at the end.
 */
export function blade(ctrl: Vector3[], width: number, thick: number, base: ColorRepresentation, tip: ColorRepresentation, bag: Bag, up: Vector3 = Y, rings = 10, taper = 0.85): BufferGeometry {
  const tb = new Tube(rings, 10, (t) => c.set(base).lerp(new Color(tip), Math.pow(t, 1.4)).getHex(), bag, 0)
  tb.flat = [1, thick / width]
  const pts = along(ctrl, rings)
  const rad = pts.map((_, i) => {
    const t = i / (rings - 1)
    // Full at the root, a little fuller a third of the way out, then to a point (`taper` < 1: a softer, shorter point).
    // (The root itself narrower, so its round end doesn't bulge out past where the lock grows from.)
    const root = 0.6 + 0.4 * Math.min(1, t * 4)
    return (width / 2) * root * Math.pow(1 - t, taper) * (1 + 0.25 * Math.sin(Math.min(1, t * 1.5) * Math.PI)) + 0.0006
  })
  tb.set(pts, rad, up)
  const g = tb.geometry.clone()
  tb.geometry.dispose()
  return g
}
