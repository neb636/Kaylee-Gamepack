// A small mesh builder for the wall and its towers: flat-shaded quads and polygons, each vertex with its color, what
// it's made of (`pat`, see brick.ts) and how it sits (`occ`: how high above the floor it stands, for the shade in the
// corners, and whether the sun reaches it), so a whole stretch of wall merges into one mesh. Plus the same for the
// glow (dark and lit colors, tower, wave).
import { BufferAttribute, BufferGeometry, Color, ShapeUtils, Vector2, Vector3 } from 'three'

export type V3 = [number, number, number]
/** What a vertex is made of: its pattern coordinates (m) from its position. */
export type PatFn = (p: V3) => [number, number]
/** How a polygon sits: each corner's height above the floor it stands on (m; the corners where it meets the floor are
 *  in shade), and whether the sun reaches it (0 inside a tower's hall). */
export interface Occ {
  up?: number[]
  sun?: number
}
/** A corner nowhere near a floor. */
const OPEN = 99

const c = new Color()
const e1 = new Vector3()
const e2 = new Vector3()
const nrm = new Vector3()

export class MeshBuild {
  pos: number[] = []
  nor: number[] = []
  col: number[] = []
  pat: number[] = []
  occ: number[] = []
  idx: number[] = []

  get verts() {
    return this.pos.length / 3
  }

  /** A flat polygon (convex, or triangulated by `tris`), seen from the side `facing` points to (or counter-clockwise
   *  seen from the front). */
  poly(pts: V3[], color: string | Color, kind: number, uv: PatFn, split = -1e9, tris?: number[][], facing?: V3, occ?: Occ) {
    if (pts.length < 3) return
    e1.set(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1], pts[1][2] - pts[0][2])
    // (The normal from the widest pair of edges: a sliver at the first corner shouldn't decide it.)
    nrm.set(0, 0, 0)
    for (let i = 1; i + 1 < pts.length; i++) {
      e1.set(pts[i][0] - pts[0][0], pts[i][1] - pts[0][1], pts[i][2] - pts[0][2])
      e2.set(pts[i + 1][0] - pts[0][0], pts[i + 1][1] - pts[0][1], pts[i + 1][2] - pts[0][2])
      nrm.add(e1.cross(e2))
    }
    if (nrm.lengthSq() < 1e-12) return
    nrm.normalize()
    // (Wound the wrong way for where it faces: turn it round.)
    const flip = !!facing && nrm.x * facing[0] + nrm.y * facing[1] + nrm.z * facing[2] < 0
    if (flip) nrm.negate()
    c.set(color)
    const n = this.verts
    pts.forEach((p, i) => {
      this.pos.push(p[0], p[1], p[2])
      this.nor.push(nrm.x, nrm.y, nrm.z)
      this.col.push(c.r, c.g, c.b)
      const [u, v] = uv(p)
      this.pat.push(u, v, kind, split)
      this.occ.push(occ?.up?.[i] ?? OPEN, occ?.sun ?? 1)
    })
    const tri = (a: number, b: number, d: number) => (flip ? this.idx.push(n + a, n + d, n + b) : this.idx.push(n + a, n + b, n + d))
    if (tris) for (const t of tris) tri(t[0], t[1], t[2])
    else for (let i = 1; i + 1 < pts.length; i++) tri(0, i, i + 1)
  }

  quad(a: V3, b: V3, cc: V3, d: V3, color: string | Color, kind: number, uv: PatFn, split = -1e9, facing?: V3, occ?: Occ) {
    this.poly([a, b, cc, d], color, kind, uv, split, undefined, facing, occ)
  }

  /** A flat polygon with holes, in a plane: `to3` maps its 2D points (x, y) into the world. Counter-clockwise outline. */
  shape(outline: [number, number][], holes: [number, number][][], to3: (x: number, y: number) => V3, color: string | Color, kind: number, uv: PatFn, split = -1e9, facing?: V3) {
    const contour = outline.map(([x, y]) => new Vector2(x, y))
    const hs = holes.map((h) => h.map(([x, y]) => new Vector2(x, y)))
    const tris = ShapeUtils.triangulateShape(contour, hs)
    const all = [...outline, ...holes.flat()].map(([x, y]) => to3(x, y))
    this.poly(all, color, kind, uv, split, tris, facing)
  }

  /** Appends another build. */
  add(o: MeshBuild) {
    const n = this.verts
    this.pos.push(...o.pos)
    this.nor.push(...o.nor)
    this.col.push(...o.col)
    this.pat.push(...o.pat)
    this.occ.push(...o.occ)
    for (const i of o.idx) this.idx.push(i + n)
  }

  geometry() {
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array(this.pos), 3))
    g.setAttribute('normal', new BufferAttribute(new Float32Array(this.nor), 3))
    g.setAttribute('color', new BufferAttribute(new Float32Array(this.col), 3))
    g.setAttribute('pat', new BufferAttribute(new Float32Array(this.pat), 4))
    g.setAttribute('occ', new BufferAttribute(new Float32Array(this.occ), 2))
    g.setIndex(this.verts > 65535 ? new BufferAttribute(new Uint32Array(this.idx), 1) : new BufferAttribute(new Uint16Array(this.idx), 1))
    g.computeBoundingSphere()
    return g
  }
}

/** The glow's builder: flat polygons with a dark and a lit color, a tower and a wave. */
export class GlowBuild {
  pos: number[] = []
  col: number[] = []
  dark: number[] = []
  tw: number[] = []
  wave: number[] = []
  idx: number[] = []
  /** A fan from the first point (put the middle first for a soft-centered window). `lit` per point or one color. */
  fan(pts: V3[], dark: string, lit: string | string[], tw: number, wave: number, closed = true) {
    const n = this.pos.length / 3
    const d = new Color(dark)
    pts.forEach((p, i) => {
      this.pos.push(p[0], p[1], p[2])
      c.set(Array.isArray(lit) ? lit[Math.min(i, lit.length - 1)] : lit)
      this.col.push(c.r, c.g, c.b)
      this.dark.push(d.r, d.g, d.b)
      this.tw.push(tw)
      this.wave.push(wave)
    })
    for (let i = 1; i + 1 < pts.length; i++) this.idx.push(n, n + i, n + i + 1)
    if (closed && pts.length > 3) this.idx.push(n, n + pts.length - 1, n + 1)
  }
  /** Any triangles: points, their lit colors, and the triangles' corners (indices into `pts`). */
  tris(pts: V3[], lit: string[], tri: number[], dark: string, tw: number, wave: number) {
    const n = this.pos.length / 3
    const d = new Color(dark)
    pts.forEach((p, i) => {
      this.pos.push(p[0], p[1], p[2])
      c.set(lit[Math.min(i, lit.length - 1)])
      this.col.push(c.r, c.g, c.b)
      this.dark.push(d.r, d.g, d.b)
      this.tw.push(tw)
      this.wave.push(wave)
    })
    for (const i of tri) this.idx.push(n + i)
  }
  get count() {
    return this.idx.length / 3
  }
  geometry() {
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array(this.pos), 3))
    g.setAttribute('color', new BufferAttribute(new Float32Array(this.col), 3))
    g.setAttribute('dark', new BufferAttribute(new Float32Array(this.dark), 3))
    g.setAttribute('tw', new BufferAttribute(new Float32Array(this.tw), 1))
    g.setAttribute('wave', new BufferAttribute(new Float32Array(this.wave), 1))
    g.setIndex(this.pos.length / 3 > 65535 ? new BufferAttribute(new Uint32Array(this.idx), 1) : new BufferAttribute(new Uint16Array(this.idx), 1))
    g.computeBoundingSphere()
    return g
  }
}

/** A box in a frame: its middle `o`, its axes (right, up, forward, unit), and half sizes; faces get `kind` patterns with
 *  u along the face and v the world height (tops: u, v across the top). `skip` leaves faces out ('top', 'bottom', '+r',
 *  '-r', '+f', '-f'). */
export function frameBox(m: MeshBuild, o: V3, r: V3, f: V3, half: V3, color: string, kind: number, split = -1e9, skip: string[] = [], topKind = kind) {
  const [hr, hu, hf] = half
  const P = (a: number, b: number, cc: number): V3 => [o[0] + r[0] * a + f[0] * cc, o[1] + b, o[2] + r[2] * a + f[2] * cc]
  const along = (p: V3) => (p[0] - o[0]) * f[0] + (p[2] - o[2]) * f[2]
  const across = (p: V3) => (p[0] - o[0]) * r[0] + (p[2] - o[2]) * r[2]
  const ur = (p: V3): [number, number] => [along(p), p[1]]
  const uf = (p: V3): [number, number] => [across(p), p[1]]
  const ut = (p: V3): [number, number] => [across(p), along(p)]
  // (Counter-clockwise seen from outside.)
  const nr: V3 = [-r[0], -r[1], -r[2]]
  const nf: V3 = [-f[0], -f[1], -f[2]]
  if (!skip.includes('+r')) m.quad(P(hr, -hu, hf), P(hr, -hu, -hf), P(hr, hu, -hf), P(hr, hu, hf), color, kind, ur, split, r)
  if (!skip.includes('-r')) m.quad(P(-hr, -hu, -hf), P(-hr, -hu, hf), P(-hr, hu, hf), P(-hr, hu, -hf), color, kind, ur, split, nr)
  if (!skip.includes('+f')) m.quad(P(-hr, -hu, hf), P(hr, -hu, hf), P(hr, hu, hf), P(-hr, hu, hf), color, kind, uf, split, f)
  if (!skip.includes('-f')) m.quad(P(hr, -hu, -hf), P(-hr, -hu, -hf), P(-hr, hu, -hf), P(hr, hu, -hf), color, kind, uf, split, nf)
  if (!skip.includes('top')) m.quad(P(-hr, hu, hf), P(hr, hu, hf), P(hr, hu, -hf), P(-hr, hu, -hf), color, topKind, ut, split, [0, 1, 0])
  if (!skip.includes('bottom')) m.quad(P(-hr, -hu, -hf), P(hr, -hu, -hf), P(hr, -hu, hf), P(-hr, -hu, hf), color, kind, ut, split, [0, -1, 0])
}
