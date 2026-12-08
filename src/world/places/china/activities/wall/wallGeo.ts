// The wall itself, along the course (course.ts) and on past both ends: the walkway (flagstones down the middle lane,
// brick paving either side, a kerb at each edge, steps where it climbs), a crenellated outer parapet with a loophole in
// each merlon on the left, a lower plain parapet on the right, and the wall's body down to the ridge (stone base courses
// under brick, leaning in a little as it rises). Merged into ~100 m sectors (each one mesh and its ink line), the
// towers (towers.ts) in with them, so the sectors out of view aren't drawn, and the far ones drawn simply (fade.ts hands
// one over to the other).
import { Group, Mesh, Vector3, type BufferGeometry, type MeshToonMaterial } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import { makeHull } from '../../../../engine3d/outline'
import { INDOOR_SUN, INK, K, SHADOW_FROM, walkSun } from './brick'
import { MeshBuild, type V3 } from './build'
import { HALF, type Course, type Sample } from './course'
import { fadingBrick, fadingInk } from './fade'
import { hash } from '../../../../engine3d/noise'
import type { Ground } from './ridge'

export const BRICK = '#CDB89A'
export const COPING = '#E2D5BE'
export const WALK = '#DED0B6'
export const STONE = '#D4C8B4'
const LOOP = '#5E4A40'

/** The outer (crenellated, left) parapet: its inside face, its outside face, the coping's height; its merlons. */
const OUT_IN = -HALF
const OUT_OUT = -HALF - 0.55
const OUT_TOP = SHADOW_FROM.outTop
const MERLON = { len: SHADOW_FROM.merlonLen, pitch: SHADOW_FROM.pitch, h: SHADOW_FROM.merlonH }
/** The inner (plain, right) parapet. */
const IN_IN = HALF
const IN_OUT = HALF + 0.45
const IN_TOP = SHADOW_FROM.inTop
/** The stone caps on the parapets and merlons: how far they stand out past the brick, and how thick they are (m). */
const CAP = { over: 0.06, h: 0.08 }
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
  /** Each sector as one mesh plus its ink line, and its simple one. A sector with a simple one dissolves into it across
   *  the band (fade.ts); one without is always drawn in full. */
  meshes(brick: MeshToonMaterial, bag: Bag): Sector[] {
    const out: Sector[] = []
    const nearMat = fadingBrick(brick, 'near', bag)
    const farMat = fadingBrick(brick, 'far', bag)
    const ink = fadingInk(1.5, INK, bag)
    for (const b of this.list) {
      if (!b.out.verts && !b.plain.verts) continue
      const all = new MeshBuild()
      all.add(b.out)
      all.add(b.plain)
      const geo: BufferGeometry = bag.add(all.geometry())
      const fades = b.lod.verts > 0
      const g = new Group()
      g.add(new Mesh(geo, fades ? nearMat : brick))
      if (b.out.verts) {
        const lined = b.out.geometry()
        const hull = makeHull(lined, 1.5, INK)
        if (fades) hull.material = ink
        lined.dispose()
        bag.add(hull.geometry)
        g.add(hull)
      }
      const lod = fades ? new Mesh(bag.add(b.lod.geometry()), farMat) : null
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
}

/** The wall: walkway, steps, parapets, merlons and body, into the sectors. `gaps`: the towers' halls. */
export function buildWallParts(line: WallLine, sectors: Sectors, gaps: Gap[]) {
  const { sA, sB } = line
  const ground = line.ground
  const up: V3 = [0, 1, 0]
  // The stretches between the towers, per side (and before the first, after the last).
  const spansOf = (side: number) => {
    const spans: [number, number][] = []
    let from = sA
    for (const g of gaps) {
      spans.push([from, g.from[side]])
      from = g.to[side]
    }
    spans.push([from, sB])
    return spans
  }
  // (The walkway's shadows: which way the wall runs at s and where that stretch's merlons start; none in a hall.)
  const left = spansOf(-1)
  const sun = (s: number) => {
    const span = left.find(([a, b]) => s >= a - 0.5 && s <= b + 0.5) ?? left[0]
    return walkSun(line.heading(s), span[0] + 0.35)
  }
  const indoors = (s: number) => (line.course.towerAt(s) ? { sun: INDOOR_SUN } : undefined)

  // ---- The walkway (all the way through the towers: it is their halls' floor too), and steps where it's steep ----
  const stations: number[] = []
  for (let s = sA; s < sB; ) {
    stations.push(s)
    // (Finer where the course turns, inside the towers.)
    const inTower = line.course.towerAt(s)
    s += inTower && inTower.turn ? 0.5 : 1
  }
  stations.push(sB)
  // (Cut exactly where each flight of steps starts and ends, so the walkway meets its first and last riser: on the
  // meter grid alone a piece half on the steps was left out, and a gap down to the ridge showed across the wall.)
  for (const [a, b] of line.stairs) stations.push(a, b)
  stations.sort((x, y) => x - y)
  for (let k = stations.length - 1; k > 0; k--) if (stations[k] - stations[k - 1] < 1e-4) stations.splice(k, 1)
  for (let k = 0; k + 1 < stations.length; k++) {
    const a = stations[k]
    const b = stations[k + 1]
    const m = (a + b) / 2
    if (line.onStairs(m)) continue
    const sec = sectors.at(m)
    const q: V3[] = [line.pt(a, -HALF, 0), line.pt(a, HALF, 0), line.pt(b, HALF, 0), line.pt(b, -HALF, 0)]
    const uvs: [number, number][] = [[a, -HALF], [a, HALF], [b, HALF], [b, -HALF]]
    sec.out.poly(q, WALK, K.walk, (p) => uvs[q.indexOf(p)], sun(m), undefined, up, indoors(m))
  }
  for (const [a, b] of line.stairs) buildSteps(line, sectors, a, b, sun)

  // ---- Parapets, merlons and the wall's body, side by side, stopping at the towers ----
  for (const side of [-1, 1]) {
    for (const [s0, s1] of spansOf(side)) {
      if (s1 - s0 < 0.2) continue
      for (const [step, lod] of [[2, false], [6, true]] as [number, boolean][]) {
        const n = Math.max(1, Math.ceil((s1 - s0) / step))
        const ss: number[] = []
        for (let k = 0; k <= n; k++) ss.push(s0 + ((s1 - s0) * k) / n)
        for (let k = 0; k + 1 < ss.length; k++) {
          const sec = sectors.at((ss[k] + ss[k + 1]) / 2)
          parapetSegment(line, lod ? sec.lod : sec.out, ss[k], ss[k + 1], side, ground, lod)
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

/** One meter (or so) of one side's parapet and body. */
function parapetSegment(line: WallLine, m: MeshBuild, a: number, b: number, side: number, ground: Ground, lod: boolean) {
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
  const fa = foot(a) - line.y(a)
  const fb = foot(b) - line.y(b)
  const inward: V3 = dirAt(line, (a + b) / 2, -side)
  const outward: V3 = dirAt(line, (a + b) / 2, side)
  const uv = (p: V3): [number, number] => [a + (b - a) * 0.5 + alongOf(line, (a + b) / 2, p), p[1]]
  const split = (y: number) => y - STONE_UNDER
  // Inside face (facing the walkway), from a little under the walkway to the coping (in shade where it meets it).
  m.quad(line.pt(a, inner, -0.35), line.pt(b, inner, -0.35), line.pt(b, inner, top), line.pt(a, inner, top), BRICK, K.brick, uv, -1e9, inward, { up: [-0.35, -0.35, top, top] })
  // The coping: near, a stone cap a little wider than the parapet (its lip throws a thin shadow line); far, flat.
  if (lod) m.quad(line.pt(a, inner, top), line.pt(b, inner, top), line.pt(b, outer, top), line.pt(a, outer, top), COPING, K.plain, uv, -1e9, [0, 1, 0])
  else {
    const ci = inner - side * CAP.over
    const co = outer + side * CAP.over
    const ct = top + CAP.h
    m.quad(line.pt(a, ci, ct), line.pt(b, ci, ct), line.pt(b, co, ct), line.pt(a, co, ct), COPING, K.plain, uv, -1e9, [0, 1, 0])
    m.quad(line.pt(a, ci, top), line.pt(b, ci, top), line.pt(b, ci, ct), line.pt(a, ci, ct), COPING, K.plain, uv, -1e9, inward)
    m.quad(line.pt(a, co, top), line.pt(b, co, top), line.pt(b, co, ct), line.pt(a, co, ct), COPING, K.plain, uv, -1e9, outward)
    m.quad(line.pt(a, ci, top), line.pt(b, ci, top), line.pt(b, co, top), line.pt(a, co, top), COPING, K.plain, uv, -1e9, [0, -1, 0])
  }
  // The outside face, from the coping down to the ridge, leaning in as it rises.
  const la = outer + side * BATTER * -fa
  const lb = outer + side * BATTER * -fb
  m.quad(line.pt(a, outer, top), line.pt(b, outer, top), line.pt(b, lb, fb), line.pt(a, la, fa), BRICK, K.brick, uv, split(Math.min(ya, yb)), outward)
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
    // (Old: each a few centimeters higher or lower than the next.)
    const top = Math.max(line.y(a), line.y(b)) + OUT_TOP + MERLON.h - CAP.h + (hash(Math.round(s * 7), 3, 11) - 0.5) * 0.07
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
    // Its stone cap, standing out a little all round.
    const o = CAP.over
    const ct = top + CAP.h
    const ca = a - o
    const cb = b + o
    const ci = OUT_IN + o
    const co = OUT_OUT - o
    sec.out.quad(P(ca, ci, ct), P(cb, ci, ct), P(cb, co, ct), P(ca, co, ct), COPING, K.plain, uv, -1e9, [0, 1, 0])
    sec.out.quad(P(ca, ci, top), P(cb, ci, top), P(cb, ci, ct), P(ca, ci, ct), COPING, K.plain, uv, -1e9, inward)
    sec.out.quad(P(ca, co, top), P(cb, co, top), P(cb, co, ct), P(ca, co, ct), COPING, K.plain, uv, -1e9, outward)
    sec.out.quad(P(ca, ci, top), P(ca, co, top), P(ca, co, ct), P(ca, ci, ct), COPING, K.plain, uvEnd, -1e9, back)
    sec.out.quad(P(cb, ci, top), P(cb, co, top), P(cb, co, ct), P(cb, ci, ct), COPING, K.plain, uvEnd, -1e9, fwd)
    sec.out.quad(P(ca, ci, top), P(cb, ci, top), P(cb, co, top), P(ca, co, top), COPING, K.plain, uv, -1e9, [0, -1, 0])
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
function buildSteps(line: WallLine, sectors: Sectors, a: number, b: number, sun: (s: number) => number) {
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
    sec.out.quad(P(s0, -HALF, y), P(s0, HALF, y), P(s1, HALF, y), P(s1, -HALF, y), WALK, K.walk, uv, sun((s0 + s1) / 2), up)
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
