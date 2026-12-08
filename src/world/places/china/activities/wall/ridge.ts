// The ground the Great Wall rides (like Jinshanling): a knife-edge ridge whose crest the wall follows, falling away
// 60-110 m on both sides into gullies and spurs, a valley either side, and two more ridges beyond carrying more wall
// (scenery.ts draws it). Grids of heights laid along the wall: a near one (rows across the wall every few meters,
// columns fine near the wall and wider apart further out) and a coarse one either side of it out to the far ridges, each
// cut into chunks so the ones out of view aren't drawn.
//
// The grid's frame: `u` meters along the wall's general direction (from Ye Ye's tower toward the summit), `v` meters to
// its right. The wall itself zig-zags a little in v (it turns at the towers) and runs on past both ends of the course as
// a ridge line (`line`), so the ridge never just stops.
import { BufferAttribute, BufferGeometry, Color, Group, Mesh, MeshToonMaterial } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import { fbm, hash } from '../../../../engine3d/noise'
import { toonGradient } from '../../../../engine3d/toon'
import { airToon } from './air'
import { TOWER_N, type Course } from './course'

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
/** A soft max: the two ridges' slopes meet in a rounded valley, not a crease. */
const smax = (a: number, b: number, k: number) => {
  const h = clamp01(0.5 + (0.5 * (a - b)) / k)
  return b + (a - b) * h + k * h * (1 - h)
}

/** How far the ridge line runs on past the course's ends (m). */
const RUN_ON = 700
/** The near grid: rows every DU m along, columns FINE m apart round the wall's zig-zag, growing to at most WIDE m, out
 *  to NEAR m either side. The far grids: FAR_DU m both ways, out to SIDE m. Past the course's ends by BEHIND and AHEAD
 *  m. */
const DU = 8
const FINE = 6
const WIDE = 16
const NEAR = 250
const FAR_DU = 24
const SIDE = 700
const BEHIND = 380
const AHEAD = 430
/** Rows per chunk (near grid; the far grids' chunks are as long). */
const CHUNK = 48

export interface RidgeLine {
  /** Along the frame, across it, along the course, and the walkway's height (or where it would be past the ends). */
  u: Float32Array
  v: Float32Array
  s: Float32Array
  y: Float32Array
}

/** The two far ridges either side (in the frame): where the crest runs (v at u) and how high it is (m). */
export interface FarRidge {
  v(u: number): number
  y(u: number): number
  fall: number
  reach: number
}

/** One grid of heights in the frame: rows `du` apart from u0, columns at `vs`. */
class Grid {
  readonly nu: number
  readonly h: Float32Array
  readonly d: Float32Array
  readonly s: Float32Array
  readonly yw: Float32Array
  constructor(
    readonly u0: number,
    readonly du: number,
    u1: number,
    readonly vs: Float32Array,
  ) {
    this.nu = Math.ceil((u1 - u0) / du) + 1
    const N = this.nu * vs.length
    this.h = new Float32Array(N)
    this.d = new Float32Array(N)
    this.s = new Float32Array(N)
    this.yw = new Float32Array(N)
  }
  get nv() {
    return this.vs.length
  }
  get u1() {
    return this.u0 + (this.nu - 1) * this.du
  }
  /** The column at v (and how far between it and the next). */
  col(v: number): [number, number] {
    const vs = this.vs
    const n = vs.length
    if (v <= vs[0]) return [0, 0]
    if (v >= vs[n - 1]) return [n - 2, 1]
    let lo = 0
    let hi = n - 1
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1
      if (vs[m] <= v) lo = m
      else hi = m
    }
    return [lo, (v - vs[lo]) / (vs[lo + 1] - vs[lo])]
  }
  lerp(arr: Float32Array, u: number, v: number) {
    const fu = Math.min(this.nu - 1.0001, Math.max(0, (u - this.u0) / this.du))
    const j = Math.floor(fu)
    const tu = fu - j
    const [i, tv] = this.col(v)
    const nv = this.nv
    const a = arr[j * nv + i]
    const b = arr[j * nv + i + 1]
    const c = arr[(j + 1) * nv + i]
    const e = arr[(j + 1) * nv + i + 1]
    return (a * (1 - tv) + b * tv) * (1 - tu) + (c * (1 - tv) + e * tv) * tu
  }
  covers(v: number) {
    return v >= this.vs[0] && v <= this.vs[this.vs.length - 1]
  }
}

export class Ground {
  /** The frame: origin and the unit direction of `u`. */
  readonly ox: number
  readonly oz: number
  readonly fx: number
  readonly fz: number
  readonly line: RidgeLine
  readonly far: FarRidge[]
  readonly u0: number
  readonly u1: number
  private near: Grid
  private sides: Grid[]
  /** The lowest the land goes (the valley floors). */
  y0 = Infinity

  constructor(
    readonly course: Course,
    readonly seed: number,
  ) {
    // The frame: from Ye Ye's tower toward the summit.
    const a = course.at(0)
    const b = course.at(course.towers[TOWER_N].sIn)
    const len = Math.hypot(b.x - a.x, b.z - a.z)
    this.ox = a.x
    this.oz = a.z
    this.fx = (b.x - a.x) / len
    this.fz = (b.z - a.z) / len

    // The ridge line: the wall, and on past both ends.
    const s0 = course.s0 - RUN_ON
    const s1 = course.s1 + RUN_ON
    const n = Math.floor((s1 - s0) / 2) + 1
    const line: RidgeLine = { u: new Float32Array(n), v: new Float32Array(n), s: new Float32Array(n), y: new Float32Array(n) }
    for (let i = 0; i < n; i++) {
      const s = s0 + i * 2
      const p = course.at(s)
      const [u, v] = this.uv(p.x, p.z)
      line.u[i] = u
      line.v[i] = v
      line.s[i] = s
      line.y[i] = this.lineY(s)
    }
    this.line = line

    // The far ridges either side, with their own wall (scenery.ts).
    const sd = seed
    this.far = [
      { v: (u) => -410 + 70 * Math.sin(u / 330 + 1.2) + 40 * fbm(u / 170, 1.5, sd + 20), y: (u) => 96 + 42 * fbm(u / 260, 2.5, sd + 21) + 0.014 * u, fall: 82, reach: 150 },
      { v: (u) => 390 + 60 * Math.sin(u / 290 + 0.4) + 40 * fbm(u / 180, 3.5, sd + 22), y: (u) => 90 + 46 * fbm(u / 240, 4.5, sd + 23) + 0.016 * u, fall: 80, reach: 150 },
    ]

    // The near grid's columns: fine round the wall's zig-zag, wider and wider out to the sides.
    let vMin = Infinity
    let vMax = -Infinity
    const ua = this.uv(course.at(course.s0).x, course.at(course.s0).z)[0]
    const ub = this.uv(course.at(course.s1).x, course.at(course.s1).z)[0]
    for (let i = 0; i < n; i++)
      if (line.u[i] > ua - BEHIND && line.u[i] < ub + AHEAD) {
        vMin = Math.min(vMin, line.v[i])
        vMax = Math.max(vMax, line.v[i])
      }
    const cols: number[] = []
    for (let v = Math.floor((vMin - 50) / FINE) * FINE; v <= vMax + 50; v += FINE) cols.push(v)
    for (let step = FINE, v = cols[cols.length - 1]; v < NEAR; ) {
      step = Math.min(WIDE, step * 1.15)
      v += step
      cols.push(v)
    }
    for (let step = FINE, v = cols[0]; v > -NEAR; ) {
      step = Math.min(WIDE, step * 1.15)
      v -= step
      cols.unshift(v)
    }
    // (Both ends on the far grids' rows: the far grid's rows are every third of the near one's.)
    this.u0 = ua - BEHIND
    const rows = Math.ceil((ub + AHEAD - this.u0) / FAR_DU)
    this.u1 = this.u0 + rows * FAR_DU
    this.near = new Grid(this.u0, DU, this.u1, new Float32Array(cols))
    const left: number[] = []
    for (let v = cols[0]; v > -SIDE; v -= FAR_DU) left.unshift(v)
    left.unshift(left[0] - FAR_DU)
    const right: number[] = []
    for (let v = cols[cols.length - 1]; v < SIDE; v += FAR_DU) right.push(v)
    right.push(right[right.length - 1] + FAR_DU)
    this.sides = [new Grid(this.u0, FAR_DU, this.u1, new Float32Array(left)), new Grid(this.u0, FAR_DU, this.u1, new Float32Array(right))]
    for (const g of [this.near, ...this.sides]) this.fill(g, g !== this.near)
  }

  private fill(g: Grid, outer: boolean) {
    const nv = g.nv
    for (let j = 0; j < g.nu; j++) {
      const u = g.u0 + j * g.du
      for (let i = 0; i < nv; i++) {
        const k = j * nv + i
        const v = g.vs[i]
        const near = this.nearest(u, v)
        g.d[k] = near.d
        g.s[k] = near.s
        g.yw[k] = near.y
        let h = this.natural(u, v, near)
        // (The outer edges go down out of sight under the far mountains.)
        const edge = j === 0 || j === g.nu - 1 || (outer && (Math.abs(v) >= SIDE - 1 || i === 0 || i === nv - 1) && Math.abs(v) > NEAR + 30)
        if (edge) h -= 45
        else this.y0 = Math.min(this.y0, h)
        g.h[k] = h
      }
    }
  }

  /** (x, z) in the frame. */
  uv(x: number, z: number): [number, number] {
    const dx = x - this.ox
    const dz = z - this.oz
    return [dx * this.fx + dz * this.fz, -dx * this.fz + dz * this.fx]
  }
  /** The frame's (u, v) in the world. */
  xz(u: number, v: number): [number, number] {
    return [this.ox + this.fx * u - this.fz * v, this.oz + this.fz * u + this.fx * v]
  }

  /** The walkway's height at s, and past the course's ends the ridge line's: climbing over a hill behind Ye Ye's tower,
   *  easing down past the summit toward the next ridge. */
  lineY(s: number) {
    const c = this.course
    if (s < c.s0) return c.at(c.s0).y + 34 * smooth(0, 260, c.s0 - s) - 30 * smooth(320, 600, c.s0 - s)
    if (s > c.s1) return c.at(c.s1).y - 26 * smooth(0, 380, s - c.s1) + 20 * smooth(420, 650, s - c.s1)
    return c.at(s).y
  }

  /** The nearest point of the ridge line to (u, v): how far, along which s, its height, and which side (+1 right). */
  private nearest(u: number, v: number) {
    const L = this.line
    const n = L.u.length
    // (The line runs steadily on in u: start where it passes u, and look either way only as far as could be nearer.)
    let lo = 0
    let hi = n - 1
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1
      if (L.u[m] < u) lo = m
      else hi = m
    }
    let best = Infinity
    let bi = lo
    const cap = 340
    for (let i = lo; i >= 0; i--) {
      const du = u - L.u[i]
      if (du * du > best || du > cap) break
      const d2 = du * du + (v - L.v[i]) ** 2
      if (d2 < best) {
        best = d2
        bi = i
      }
    }
    for (let i = lo + 1; i < n; i++) {
      const du = L.u[i] - u
      if (du * du > best || du > cap) break
      const d2 = du * du + (v - L.v[i]) ** 2
      if (d2 < best) {
        best = d2
        bi = i
      }
    }
    return { d: Math.sqrt(best), s: L.s[bi], y: L.y[bi], side: v >= L.v[bi] ? 1 : -1 }
  }

  /** How high the land is: the wall's ridge, the far ridges and the valley floors between. */
  private natural(u: number, v: number, near: { d: number; s: number; y: number; side: number }) {
    const sd = this.seed
    const [x, z] = this.xz(u, v)
    const { d, s, side } = near
    // The wall's ridge: its crest a few meters under the walkway (the wall stands on it), then falling away steeply
    // (a knife edge) and easing out into the valley.
    const wallH = 5.4 + 1.8 * fbm(s / 70, 3.1, sd)
    const crest = near.y - wallH
    const reach = 175 + 60 * fbm(s / 230, side * 5.3, sd + 1)
    const fall = 84 + 26 * fbm(s / 190, side * 7.7, sd + 2)
    const t = clamp01((d - 4.5) / reach)
    let h = crest - fall * (1 - (1 - t) ** 1.8)
    // Gullies and spurs running down the slopes.
    const g = fbm(s / 46 + side * 17, d / 110, sd + 3)
    h -= 22 * Math.sin(Math.PI * Math.min(1, t * 1.1)) ** 0.9 * g
    if (d > 4.5 + reach) h -= (d - 4.5 - reach) * 0.05
    // Lumps (not right under the wall).
    h += 3 * fbm(x / 21, z / 21, sd + 4) * smooth(5, 25, d)
    // The far ridges.
    for (const r of this.far) {
      const dv = Math.abs(v - r.v(u))
      const tk = clamp01((dv - 3) / r.reach)
      const gk = fbm(u / 50 + r.reach, dv / 100, sd + 7)
      const hk = r.y(u) - 6 - r.fall * (1 - (1 - tk) ** 1.6) - 16 * Math.sin(Math.PI * tk) * gk + 2.5 * fbm(x / 23, z / 23, sd + 8) * smooth(4, 20, dv)
      h = smax(h, hk, 14)
    }
    // The valley floor.
    const floor = 16 + 6 * fbm(x / 160, z / 160, sd + 9)
    return smax(h, floor, 8)
  }

  private grid(v: number) {
    return this.near.covers(v) ? this.near : v < 0 ? this.sides[0] : this.sides[1]
  }
  private look(which: 'h' | 'd' | 'yw', x: number, z: number) {
    const [u, v] = this.uv(x, z)
    const g = this.grid(v)
    return g.lerp(g[which], u, v)
  }
  /** How high the ground is at (x, z). */
  at(x: number, z: number) {
    return this.look('h', x, z)
  }
  /** Meters to the wall's line. */
  dist(x: number, z: number) {
    return this.look('d', x, z)
  }
  /** The walkway's height nearest (x, z) (the trees by the wall stay under it). */
  wallY(x: number, z: number) {
    return this.look('yw', x, z)
  }
  /** Which s of the wall's line is nearest (x, z) (the nearest grid point's). */
  sAt(x: number, z: number) {
    const [u, v] = this.uv(x, z)
    const g = this.grid(v)
    const j = Math.round(Math.min(g.nu - 1, Math.max(0, (u - g.u0) / g.du)))
    const [i, tv] = g.col(v)
    return g.s[j * g.nv + i + (tv > 0.5 ? 1 : 0)]
  }
  /** Whether (x, z) is on the ground (inside its outer edge, by `pad` m). */
  covers(x: number, z: number, pad = 0) {
    const [u, v] = this.uv(x, z)
    return u > this.u0 + pad && u < this.u1 - pad && Math.abs(v) < SIDE - pad
  }

  /** The ground's meshes: chunks of the near grid and of the far grids, colored by what grows there. */
  meshes(bag: Bag): Group {
    const g = new Group()
    // (Lit by the golden hour, air.ts.)
    const mat = bag.add(airToon(new MeshToonMaterial({ vertexColors: true, gradientMap: toonGradient() }), 'ground'))
    this.chunks(this.near, CHUNK, bag, g, false, mat)
    for (const s of this.sides) this.chunks(s, 32, bag, g, true, mat)
    return g
  }

  private chunks(gr: Grid, chunk: number, bag: Bag, into: Group, outer: boolean, mat: MeshToonMaterial) {
    const nv = gr.nv
    const col = new Color()
    const tmp = new Color()
    // Normals from the grid (the same either side of a chunk's edge, so no seams in the light).
    const N = gr.nu * nv
    const nrm = new Float32Array(N * 3)
    const slope = new Float32Array(N)
    for (let j = 0; j < gr.nu; j++)
      for (let i = 0; i < nv; i++) {
        const k = j * nv + i
        const iL = Math.max(0, i - 1)
        const iR = Math.min(nv - 1, i + 1)
        const jA = Math.max(0, j - 1)
        const jB = Math.min(gr.nu - 1, j + 1)
        const dhdv = (gr.h[j * nv + iR] - gr.h[j * nv + iL]) / (gr.vs[iR] - gr.vs[iL])
        const dhdu = (gr.h[jB * nv + i] - gr.h[jA * nv + i]) / ((jB - jA) * gr.du)
        // (In the frame, then turned into the world: u along f, v along right.)
        const nx = -this.fx * dhdu + this.fz * dhdv
        const nz = -this.fz * dhdu - this.fx * dhdv
        const l = Math.hypot(nx, 1, nz)
        nrm[k * 3] = nx / l
        nrm[k * 3 + 1] = 1 / l
        nrm[k * 3 + 2] = nz / l
        slope[k] = Math.hypot(dhdu, dhdv)
      }
    // (A skirt hangs from the near grid's two outer columns and the far grids' inner ones, so the seam between a fine
    // and a coarse grid never shows a crack.)
    const skirtCols = outer ? [gr.vs[0] < 0 ? nv - 1 : 0] : [0, nv - 1]
    for (let j0 = 0; j0 < gr.nu - 1; j0 += chunk) {
      const j1 = Math.min(gr.nu - 1, j0 + chunk)
      const rows = j1 - j0 + 1
      const pos: number[] = []
      const nor: number[] = []
      const rgb: number[] = []
      for (let j = j0; j <= j1; j++)
        for (let i = 0; i < nv; i++) {
          const k = j * nv + i
          const [x, z] = this.xz(gr.u0 + j * gr.du, gr.vs[i])
          const h = gr.h[k]
          pos.push(x, h, z)
          nor.push(nrm[k * 3], nrm[k * 3 + 1], nrm[k * 3 + 2])
          this.color(col, tmp, x, z, h, gr.d[k], slope[k])
          rgb.push(col.r, col.g, col.b)
        }
      const idx: number[] = []
      for (let j = 0; j < rows - 1; j++)
        for (let i = 0; i < nv - 1; i++) {
          const a = j * nv + i
          idx.push(a, a + 1, a + nv, a + 1, a + nv + 1, a + nv)
        }
      for (const ci of skirtCols) {
        const base = pos.length / 3
        for (let j = 0; j < rows; j++) {
          const q = j * nv + ci
          pos.push(pos[q * 3], pos[q * 3 + 1] - 8, pos[q * 3 + 2])
          nor.push(nor[q * 3], nor[q * 3 + 1], nor[q * 3 + 2])
          rgb.push(rgb[q * 3] * 0.8, rgb[q * 3 + 1] * 0.8, rgb[q * 3 + 2] * 0.8)
        }
        for (let j = 0; j < rows - 1; j++) {
          const a = j * nv + ci
          const b = (j + 1) * nv + ci
          const sa = base + j
          const sb = base + j + 1
          // (Both ways round: it's seen from either side.)
          idx.push(a, sa, b, b, sa, sb, a, b, sa, b, sb, sa)
        }
      }
      const geo = new BufferGeometry()
      geo.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
      geo.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3))
      geo.setAttribute('color', new BufferAttribute(new Float32Array(rgb), 3))
      geo.setIndex(idx)
      geo.computeBoundingSphere()
      into.add(new Mesh(bag.add(geo), mat))
    }
  }

  /** The ground's color: the dark floor under the forest (its gaps read as shade between the crowns), dry grass and
   *  earth along the wall's foot, bare earth and rock where it's steep, meadow on the valley floors. */
  private color(c: Color, t: Color, x: number, z: number, h: number, d: number, slope: number) {
    const sd = this.seed
    const n = (fbm(x / 26, z / 26, sd + 11) + 1) / 2
    c.copy(FLOOR[0]).lerp(FLOOR[1], n)
    if (fbm(x / 9, z / 9, sd + 12) > 0.3) c.lerp(FLOOR[2], 0.55)
    // (The canopy seen from far off: crown by crown lighter and darker.)
    c.lerp(CROWN, hash(Math.round(x * 0.37), Math.round(z * 0.37), sd) * 0.55 * smooth(18, 40, d))
    // (Autumn coming on: olive and russet patches.)
    const au = fbm(x / 70, z / 70, sd + 13)
    if (au > 0.35) c.lerp(AUTUMN, Math.min(0.45, (au - 0.35) * 2))
    // Bare earth on the steepest slopes.
    if (slope > 0.8 && fbm(x / 30, z / 30, sd + 14) > 0.15) c.lerp(EARTH, smooth(0.8, 1.25, slope) * 0.6)
    // Meadow on the valley floors.
    c.lerp(MEADOW, smooth(this.y0 + 8, this.y0 + 2, h) * 0.4)
    // Dry grass and earth along the wall's foot.
    c.lerp(t.copy(FOOT).lerp(EARTH, n * 0.5), smooth(14, 5, d))
  }
}

const FLOOR = [new Color('#3F8050'), new Color('#4E9054'), new Color('#356F47')]
const CROWN = new Color('#76B85E')
const AUTUMN = new Color('#8F9A4C')
const EARTH = new Color('#C4A27C')
const MEADOW = new Color('#7DB862')
const FOOT = new Color('#A9B56E')
