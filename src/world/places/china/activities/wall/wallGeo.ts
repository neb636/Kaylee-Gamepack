// The wall itself, along the course (course.ts) and on past both ends: the walkway (flagstones down the middle lane,
// brick paving either side, a kerb at each edge, steps where it climbs), a crenellated outer parapet with a loophole in
// each merlon on the left, a lower plain parapet on the right, and the wall's body down to the ridge (stone base courses
// under brick, leaning in a little as it rises). Merged into ~100 m sectors (each one mesh and its ink line), the
// towers (towers.ts) in with them, so the sectors out of view aren't drawn.
import { Group, Mesh, Vector3, type BufferGeometry, type Material } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import { makeHull } from '../../../../engine3d/outline'
import { INK, K } from './brick'
import { MeshBuild, type V3 } from './build'
import { HALF, type Course, type Sample } from './course'
import type { Ground } from './ridge'

export const BRICK = '#CDB89A'
export const COPING = '#E2D5BE'
export const WALK = '#DED0B6'
export const STONE = '#D4C8B4'
const LOOP = '#5E4A40'

/** The outer (crenellated, left) parapet: its inside face, its outside face, the coping's height; its merlons. */
const OUT_IN = -HALF
export const OUT_OUT = -HALF - 0.55
export const OUT_TOP = 0.95
export const MERLON = { len: 1.0, pitch: 1.55, h: 0.72 }
/** The inner (plain, right) parapet. */
const IN_IN = HALF
export const IN_OUT = HALF + 0.45
export const IN_TOP = 0.9
/** How much the wall's faces lean in as they rise (m out per m down), and how far under the walkway the stone base
 *  courses start. */
const BATTER = 0.07
const STONE_UNDER = 2.6
/** Steps: how high each riser is (m). */
const RISE = 0.22
/** Sectors along the wall (m). */
export const SECTOR = 100

/** The wall's line: where it is at s (the course, and straight on past its ends) and how high its walkway is (the
 *  ridge line's height past the ends). */
export class WallLine {
  private smp: Sample = { s: 0, x: 0, y: 0, z: 0, h: 0, grade: 0 }
  /** Where the drawn wall starts and ends (past the course's own ends). */
  readonly sA: number
  readonly sB: number
  readonly stairs: [number, number][] = []
  constructor(
    readonly course: Course,
    readonly ground: Ground,
  ) {
    this.sA = course.s0 - 240
    this.sB = course.s1 + 300
    // (The course's stairs, and the same rule past its ends.)
    let st = -1
    for (let s = this.sA; s <= this.sB; s += 0.25) {
      const g = (this.y(s + 0.5) - this.y(s - 0.5)) / 1
      const steep = Math.abs(g) > 0.12
      if (steep && st < 0) st = s
      if (!steep && st >= 0) {
        this.stairs.push([st, s])
        st = -1
      }
    }
  }
  y(s: number) {
    return this.ground.lineY(s)
  }
  /** A point `lat` m right of the middle, `up` m above the walkway. */
  pt(s: number, lat: number, up: number): V3 {
    const p = this.course.at(s, this.smp)
    return [p.x + Math.cos(p.h) * lat, this.y(s) + up, p.z - Math.sin(p.h) * lat]
  }
  heading(s: number) {
    return this.course.at(s, this.smp).h
  }
  onStairs(s: number) {
    return this.stairs.some(([a, b]) => s > a && s < b)
  }
}

/** One sector's builds: the outlined parts and the plain ones (inside the towers' halls: no ink line in there, the
 *  camera goes inside). */
export interface SectorBuild {
  out: MeshBuild
  plain: MeshBuild
  /** The same sector simply, for far off: no merlons, windows or steps, no ink line. */
  lod: MeshBuild
}

export interface Sector {
  /** The full sector and its ink line (near), and the simple one (far). */
  near: Group
  lod: Mesh | null
  center: Vector3
  radius: number
}

export class Sectors {
  readonly list: SectorBuild[] = []
  constructor(readonly line: WallLine) {}
  at(s: number): SectorBuild {
    const i = Math.max(0, Math.floor((s - this.line.sA) / SECTOR))
    while (this.list.length <= i) this.list.push({ out: new MeshBuild(), plain: new MeshBuild(), lod: new MeshBuild() })
    return this.list[i]
  }
  /** Each sector as one mesh plus its ink line. */
  meshes(mat: Material, bag: Bag): Sector[] {
    const out: Sector[] = []
    for (const b of this.list) {
      if (!b.out.verts && !b.plain.verts) continue
      const all = new MeshBuild()
      all.add(b.out)
      all.add(b.plain)
      const geo: BufferGeometry = bag.add(all.geometry())
      const g = new Group()
      g.add(new Mesh(geo, mat))
      if (b.out.verts) {
        const lined = b.out.geometry()
        const hull = makeHull(lined, 1.5, INK)
        lined.dispose()
        bag.add(hull.geometry)
        g.add(hull)
      }
      const lod = b.lod.verts ? new Mesh(bag.add(b.lod.geometry()), mat) : null
      const sph = geo.boundingSphere!
      out.push({ near: g, lod, center: sph.center.clone(), radius: sph.radius })
    }
    return out
  }
}

/** Where a tower interrupts the wall's parapets and body (they stop at its faces), per side (-1 left, +1 right). */
export interface Gap {
  from: { [side: number]: number }
  to: { [side: number]: number }
  /** The tower's near and far faces (a point on each, and the way the wall runs through it): each parapet ends exactly
   *  on them. (A turning tower's faces aren't square to the wall coming in, so one s per side isn't enough.) */
  faceIn: Face
  faceOut: Face
}
export interface Face {
  o: V3
  n: V3
}

/** The wall: walkway, steps, parapets, merlons and body, into the sectors. `gaps`: the towers' halls. */
export function buildWallParts(line: WallLine, sectors: Sectors, gaps: Gap[]) {
  const { sA, sB } = line
  const ground = line.ground
  const up: V3 = [0, 1, 0]

  // ---- The walkway (all the way through the towers: it is their halls' floor too), and steps where it's steep ----
  const stations: number[] = []
  for (let s = sA; s < sB; ) {
    stations.push(s)
    // (Finer where the course turns, inside the towers.)
    const inTower = line.course.towerAt(s)
    s += inTower && inTower.turn ? 0.5 : 1
  }
  stations.push(sB)
  for (let k = 0; k + 1 < stations.length; k++) {
    const a = stations[k]
    const b = stations[k + 1]
    // (Only the parts off the stairs, cut exactly where the steps start and end: a whole meter left out there showed
    // the ridge through a slot across the walkway.)
    for (const [a1, b1] of offStairs(line.stairs, a, b)) {
      const sec = sectors.at((a1 + b1) / 2)
      const q: V3[] = [line.pt(a1, -HALF, 0), line.pt(a1, HALF, 0), line.pt(b1, HALF, 0), line.pt(b1, -HALF, 0)]
      const uvs: [number, number][] = [[a1, -HALF], [a1, HALF], [b1, HALF], [b1, -HALF]]
      sec.out.poly(q, WALK, K.walk, (p) => uvs[q.indexOf(p)], -1e9, undefined, up)
    }
  }
  for (const [a, b] of line.stairs) buildSteps(line, sectors, a, b)

  // ---- Parapets, merlons and the wall's body, side by side, stopping at the towers ----
  for (const side of [-1, 1]) {
    // The stretches between the towers (and before the first, after the last).
    const spans: [number, number, Face | null, Face | null][] = []
    let from = sA
    let fFrom: Face | null = null
    for (const g of gaps) {
      spans.push([from, g.from[side], fFrom, g.faceIn])
      from = g.to[side]
      fFrom = g.faceOut
    }
    spans.push([from, sB, fFrom, null])
    for (const [s0, s1, fa, fb] of spans) {
      if (s1 - s0 < 0.2) continue
      for (const [step, lod] of [[2, false], [6, true]] as [number, boolean][]) {
        const n = Math.max(1, Math.ceil((s1 - s0) / step))
        const ss: number[] = []
        for (let k = 0; k <= n; k++) ss.push(s0 + ((s1 - s0) * k) / n)
        for (let k = 0; k + 1 < ss.length; k++) {
          const sec = sectors.at((ss[k] + ss[k + 1]) / 2)
          parapetSegment(line, lod ? sec.lod : sec.out, ss[k], ss[k + 1], side, ground, lod, k === 0 ? fa : null, k + 2 === ss.length ? fb : null)
        }
      }
      if (side < 0) merlons(line, sectors, s0 + 0.35, s1 - 0.35)
    }
  }
}

function latOf(line: WallLine, s: number, p: V3) {
  const a = line.pt(s, 0, 0)
  const h = line.heading(s)
  return (p[0] - a[0]) * Math.cos(h) - (p[2] - a[2]) * Math.sin(h)
}

/** The bits of [a, b] that aren't on the stairs. */
function offStairs(stairs: [number, number][], a: number, b: number): [number, number][] {
  let parts: [number, number][] = [[a, b]]
  for (const [x, y] of stairs) {
    if (y <= a || x >= b) continue
    parts = parts.flatMap(([p, q]): [number, number][] => {
      if (y <= p || x >= q) return [[p, q]]
      const out: [number, number][] = []
      if (x > p) out.push([p, x])
      if (y < q) out.push([y, q])
      return out
    })
  }
  return parts.filter(([p, q]) => q - p > 1e-4)
}

/** How far past a tower's face a parapet reaches (m): into the tower, so no slit shows where they meet. */
const INTO_TOWER = 0.04

/** `p` (on the wall at s) slid along the wall onto a tower's face, then a little into the tower (`into`: +1 the way
 *  the wall runs, -1 back). */
function ontoFace(line: WallLine, s: number, p: V3, face: Face, into: number): V3 {
  const h = line.heading(s)
  const d: V3 = [-Math.sin(h), 0, -Math.cos(h)]
  const dn = d[0] * face.n[0] + d[2] * face.n[2]
  if (Math.abs(dn) < 0.2) return p
  const t = ((face.o[0] - p[0]) * face.n[0] + (face.o[2] - p[2]) * face.n[2]) / dn + into * INTO_TOWER
  return [p[0] + d[0] * t, p[1], p[2] + d[2] * t]
}

/** One meter (or so) of one side's parapet and body. `fa`/`fb`: the tower face its start/end meets, if any. */
function parapetSegment(line: WallLine, m: MeshBuild, a: number, b: number, side: number, ground: Ground, lod: boolean, fa: Face | null = null, fb: Face | null = null) {
  const inner = side < 0 ? OUT_IN : IN_IN
  const outer = side < 0 ? OUT_OUT : IN_OUT
  // (Far off, the outer parapet as high as its merlons on average.)
  const top = side < 0 ? OUT_TOP + (lod ? MERLON.h * 0.6 : 0) : IN_TOP
  const ya = line.y(a)
  const yb = line.y(b)
  // The foot: under the ground either side of the wall, whichever is lower.
  const foot = (s: number) => {
    const g = Math.min(...[-6, 0, 6].map((l) => {
      const p = line.pt(s, side * Math.abs(l), 0)
      return ground.at(p[0], p[2])
    }))
    return Math.min(g, line.y(s) - 4) - 5
  }
  const footA = foot(a) - line.y(a)
  const footB = foot(b) - line.y(b)
  const inward: V3 = dirAt(line, (a + b) / 2, -side)
  const outward: V3 = dirAt(line, (a + b) / 2, side)
  const uv = (p: V3): [number, number] => [a + (b - a) * 0.5 + alongOf(line, (a + b) / 2, p), p[1]]
  const split = (y: number) => y - STONE_UNDER
  // (Its ends on a tower's face, exactly.)
  const A = (lat: number, up: number) => (fa ? ontoFace(line, a, line.pt(a, lat, up), fa, -1) : line.pt(a, lat, up))
  const B = (lat: number, up: number) => (fb ? ontoFace(line, b, line.pt(b, lat, up), fb, 1) : line.pt(b, lat, up))
  // Inside face (facing the walkway), from a little under the walkway to the coping.
  m.quad(A(inner, -0.35), B(inner, -0.35), B(inner, top), A(inner, top), BRICK, K.brick, uv, -1e9, inward)
  // The coping.
  m.quad(A(inner, top), B(inner, top), B(outer, top), A(outer, top), COPING, K.plain, uv, -1e9, [0, 1, 0])
  // The outside face, from the coping down to the ridge, leaning in as it rises.
  const la = outer + side * BATTER * -footA
  const lb = outer + side * BATTER * -footB
  m.quad(A(outer, top), B(outer, top), B(lb, footB), A(la, footA), BRICK, K.brick, uv, split(Math.min(ya, yb)), outward)
  // (Capped where it meets a tower: the bit beside the gateway shows from inside the hall.)
  const fwd = (s: number): V3 => [-Math.sin(line.heading(s)), 0, -Math.cos(line.heading(s))]
  if (fa) m.quad(A(inner, -0.35), A(outer, -0.35), A(outer, top), A(inner, top), BRICK, K.brick, uv, -1e9, fwd(a).map((v) => -v) as V3)
  if (fb) m.quad(B(inner, -0.35), B(outer, -0.35), B(outer, top), B(inner, top), BRICK, K.brick, uv, -1e9, fwd(b))
  // (Far off, the walkway between the two sides too, as the ramp.)
  if (lod && side > 0) m.quad(line.pt(a, -HALF, 0), line.pt(a, HALF, 0), line.pt(b, HALF, 0), line.pt(b, -HALF, 0), WALK, K.plain, uv, -1e9, [0, 1, 0])
}

/** The unit vector across the wall at s (`side` +1 right, -1 left). */
function dirAt(line: WallLine, s: number, side: number): V3 {
  const h = line.heading(s)
  return [Math.cos(h) * side, 0, -Math.sin(h) * side]
}
/** How far along the wall from s the point p is (m). */
function alongOf(line: WallLine, s: number, p: V3) {
  const a = line.pt(s, 0, 0)
  const h = line.heading(s)
  return -(p[0] - a[0]) * Math.sin(h) - (p[2] - a[2]) * Math.cos(h)
}

/** The merlons on the outer parapet, each with a loophole: flat-topped, stepping up the slopes. */
function merlons(line: WallLine, sectors: Sectors, s0: number, s1: number) {
  for (let s = s0; s + MERLON.len <= s1; s += MERLON.pitch) {
    const a = s
    const b = s + MERLON.len
    const m = (a + b) / 2
    const sec = sectors.at(m)
    const base = Math.min(line.y(a), line.y(b)) + OUT_TOP - 0.05
    const top = Math.max(line.y(a), line.y(b)) + OUT_TOP + MERLON.h
    const ya = (s: number, y: number) => y - line.y(s)
    const P = (s: number, lat: number, y: number) => line.pt(s, lat, ya(s, y))
    const inward = dirAt(line, m, 1)
    const outward = dirAt(line, m, -1)
    const fwd: V3 = [-Math.sin(line.heading(m)), 0, -Math.cos(line.heading(m))]
    const back: V3 = [-fwd[0], 0, -fwd[2]]
    const uv = (p: V3): [number, number] => [m + alongOf(line, m, p), p[1]]
    const uvEnd = (p: V3): [number, number] => [latOf(line, m, p), p[1]]
    // Inside, outside, both ends and the top.
    sec.out.quad(P(a, OUT_IN, base), P(b, OUT_IN, base), P(b, OUT_IN, top), P(a, OUT_IN, top), BRICK, K.brick, uv, -1e9, inward)
    sec.out.quad(P(a, OUT_OUT, base), P(b, OUT_OUT, base), P(b, OUT_OUT, top), P(a, OUT_OUT, top), BRICK, K.brick, uv, -1e9, outward)
    sec.out.quad(P(a, OUT_IN, base), P(a, OUT_OUT, base), P(a, OUT_OUT, top), P(a, OUT_IN, top), BRICK, K.brick, uvEnd, -1e9, back)
    sec.out.quad(P(b, OUT_IN, base), P(b, OUT_OUT, base), P(b, OUT_OUT, top), P(b, OUT_IN, top), BRICK, K.brick, uvEnd, -1e9, fwd)
    sec.out.quad(P(a, OUT_IN, top), P(b, OUT_IN, top), P(b, OUT_OUT, top), P(a, OUT_OUT, top), COPING, K.plain, uv, -1e9, [0, 1, 0])
    // The loophole: a dark slot on each face (just proud of it).
    const lo = top - 0.52
    const hi = top - 0.2
    const c = m
    for (const [lat, dir] of [[OUT_IN + 0.012, inward], [OUT_OUT - 0.012, outward]] as [number, V3][])
      sec.plain.quad(P(c - 0.11, lat, lo), P(c + 0.11, lat, lo), P(c + 0.11, lat, hi), P(c - 0.11, lat, hi), LOOP, K.plain, uv, -1e9, dir)
  }
}

/** Steps over the smooth ramp from a to b (he runs on the ramp; each tread sits about level with it, so his feet never
 *  sink or float by more than a few centimeters). */
function buildSteps(line: WallLine, sectors: Sectors, a: number, b: number) {
  const bounds: number[] = [a]
  let s = a
  while (s < b) {
    const y0 = line.y(s)
    let t = s
    while (t < b && Math.abs(line.y(t) - y0) < RISE) t += 0.04
    t = Math.min(t, b)
    if (b - t < 0.25) t = b
    bounds.push(t)
    s = t
  }
  const tops = bounds.slice(0, -1).map((x, i) => line.y((x + bounds[i + 1]) / 2))
  const up: V3 = [0, 1, 0]
  for (let i = 0; i < tops.length; i++) {
    const s0 = bounds[i]
    const s1 = bounds[i + 1]
    const sec = sectors.at((s0 + s1) / 2)
    const y = tops[i]
    const P = (s: number, lat: number, yy: number) => line.pt(s, lat, yy - line.y(s))
    const uv = (p: V3): [number, number] => [(s0 + s1) / 2 + alongOf(line, (s0 + s1) / 2, p), latOf(line, (s0 + s1) / 2, p)]
    sec.out.quad(P(s0, -HALF, y), P(s0, HALF, y), P(s1, HALF, y), P(s1, -HALF, y), WALK, K.walk, uv, -1e9, up)
    // The riser at its start, from the last tread (or the walkway) up or down to this one.
    const prev = i === 0 ? line.y(s0) : tops[i - 1]
    if (Math.abs(prev - y) > 0.005) {
      const fwd: V3 = [-Math.sin(line.heading(s0)), 0, -Math.cos(line.heading(s0))]
      const face: V3 = y > prev ? [-fwd[0], 0, -fwd[2]] : fwd
      const ruv = (p: V3): [number, number] => [latOf(line, s0, p), p[1]]
      sec.out.quad(P(s0, -HALF, prev), P(s0, HALF, prev), P(s0, HALF, y), P(s0, -HALF, y), STONE, K.stone, ruv, -1e9, face)
    }
  }
  // (And back down to the walkway at the end.)
  const last = tops[tops.length - 1]
  const yb = line.y(b)
  if (tops.length && Math.abs(last - yb) > 0.005) {
    const sec = sectors.at(b)
    const fwd: V3 = [-Math.sin(line.heading(b)), 0, -Math.cos(line.heading(b))]
    const face: V3 = yb > last ? [-fwd[0], 0, -fwd[2]] : fwd
    const P = (lat: number, yy: number) => line.pt(b, lat, yy - line.y(b))
    sec.out.quad(P(-HALF, last), P(HALF, last), P(HALF, yb), P(-HALF, yb), STONE, K.stone, (p) => [latOf(line, b, p), p[1]], -1e9, face)
  }
}
