// Meters, Three's +Y up. One index per scene (or independently walkable floor).
// Resolve inputs against solids. Authored movement stays on its marks and is checked separately.
import { Matrix3, Matrix4, Sphere, Vector3 } from 'three'
import { OBB } from 'three/addons/math/OBB.js'

export const WALK = 1, DRIVE = 2, CAMERA = 4, FILM = 8
export const ALL = WALK | DRIVE | CAMERA | FILM
export interface Point { x: number; z: number }
export interface Contact { nx: number; nz: number; depth: number }
interface Bounds extends Point {
  id: string
  layers: number
  bottom: number
  top: number
  reach: number
}
export type Solid = Bounds & (
  | { kind: 'disc'; r: number }
  | { kind: 'sphere'; sphere: Sphere }
  | { kind: 'box'; box: OBB; yaw: number }
)

export function disc(id: string, x: number, z: number, r: number, bottom = 0, top = 2, layers = ALL): Solid {
  return { kind: 'disc', id, x, z, r, reach: r, bottom, top, layers }
}
export function ball(id: string, sphere: Sphere, layers = ALL): Solid {
  const { x, y, z } = sphere.center
  const r = sphere.radius
  return { kind: 'sphere', id, x, z, sphere, reach: r, bottom: y - r, top: y + r, layers }
}
export function box(id: string, x: number, z: number, hx: number, hz: number, bottom: number, top: number, yaw = 0, layers = ALL): Solid {
  const rotation = new Matrix3().setFromMatrix4(new Matrix4().makeRotationY(yaw))
  const obb = new OBB(new Vector3(x, (bottom + top) / 2, z), new Vector3(hx, (top - bottom) / 2, hz), rotation)
  return { kind: 'box', id, x, z, box: obb, yaw, reach: Math.hypot(hx, hz), bottom, top, layers }
}

/** Rounded corners, including an unambiguous way out if the center is inside a wall. */
export function contact(s: Solid, x: number, z: number, r: number, bottom: number, top: number): Contact | null {
  if (s.top <= bottom || s.bottom >= top) return null
  const dx = x - s.x, dz = z - s.z
  if (s.kind !== 'box') {
    const y = s.kind === 'sphere' ? s.sphere.center.y : 0
    const dy = s.kind === 'sphere' ? Math.max(0, bottom - y, y - top) : 0
    const radius = dy ? Math.sqrt(Math.max(0, s.reach ** 2 - dy ** 2)) : s.reach
    const d = Math.hypot(dx, dz)
    return d < r + radius ? { nx: d ? dx / d : 1, nz: d ? dz / d : 0, depth: r + radius - d } : null
  }
  const c = Math.cos(s.yaw), sn = Math.sin(s.yaw)
  const u = dx * c - dz * sn, v = dx * sn + dz * c
  const a = Math.abs(u) - s.box.halfSize.x, b = Math.abs(v) - s.box.halfSize.z
  const d = Math.hypot(Math.max(a, 0), Math.max(b, 0))
  const depth = r - (d || Math.max(a, b))
  if (depth <= 0) return null
  const nu = (Math.sign(u) || 1) * (d ? Math.max(a, 0) / d : +(a >= b))
  const nv = (Math.sign(v) || 1) * (d ? Math.max(b, 0) / d : +(b > a))
  return { nx: c * nu + sn * nv, nz: -sn * nu + c * nv, depth }
}

/** Continuous segment against an open rectangle. Also used by lane games in their track coordinates. */
export function crosses(x: number, z: number, tx: number, tz: number, hx: number, hz: number) {
  const dx = tx - x, dz = tz - z
  if (!dx && Math.abs(x) >= hx || !dz && Math.abs(z) >= hz) return false
  const a = dx ? (-hx - x) / dx : -Infinity, b = dx ? (hx - x) / dx : Infinity
  const c = dz ? (-hz - z) / dz : -Infinity, d = dz ? (hz - z) / dz : Infinity
  return Math.max(0, Math.min(a, b), Math.min(c, d)) < Math.min(1, Math.max(a, b), Math.max(c, d))
}

/** A swept upright body. Use the closest point on the whole segment, including both ends. */
function swept(s: Solid, a: Point, b: Point, r: number, bottom: number, top: number) {
  if (s.top <= bottom || s.bottom >= top) return false
  const dx = b.x - a.x, dz = b.z - a.z
  const len = dx * dx + dz * dz
  const nearest = (x: number, z: number) => Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (len || 1)))
  if (s.kind !== 'box') {
    const t = nearest(s.x, s.z)
    return !!contact(s, a.x + t * dx, a.z + t * dz, r, bottom, top)
  }
  const c = Math.cos(s.yaw), sn = Math.sin(s.yaw)
  const x = c * (a.x - s.x) - sn * (a.z - s.z), z = sn * (a.x - s.x) + c * (a.z - s.z)
  const tx = x + dx * c - dz * sn, tz = z + dx * sn + dz * c
  const { x: w, z: h } = s.box.halfSize
  if (crosses(x, z, tx, tz, w + r, h) || crosses(x, z, tx, tz, w, h + r)) return true
  for (const u of [-w, w]) for (const v of [-h, h]) {
    const px = s.x + c * u + sn * v, pz = s.z - sn * u + c * v
    const t = nearest(px, pz)
    if ((a.x + t * dx - px) ** 2 + (a.z + t * dz - pz) ** 2 < r * r) return true
  }
  return false
}

const cell = (v: number) => Math.floor(v / 6)
class Index<T> {
  private cells = new Map<number, T[]>()
  private keys(x: number, z: number, r: number, visit: (key: number) => void) {
    for (let i = cell(x - r); i <= cell(x + r); i++)
      for (let j = cell(z - r); j <= cell(z + r); j++) visit(i * 1000000 + j)
  }
  add(value: T, x: number, z: number, r: number) {
    this.keys(x, z, r, key => {
      const list = this.cells.get(key)
      if (list) list.push(value)
      else this.cells.set(key, [value])
    })
  }
  near(x: number, z: number, r: number): Iterable<T> {
    if (cell(x - r) === cell(x + r) && cell(z - r) === cell(z + r)) return this.cells.get(cell(x) * 1000000 + cell(z)) ?? []
    const found = new Set<T>()
    this.keys(x, z, r, key => this.cells.get(key)?.forEach(v => found.add(v)))
    return found
  }
  clear() { this.cells.clear() }
}

interface Passage { name: string; body: OBB; margin: number; layer: number }
function overlaps(body: OBB, s: Solid, margin: number) {
  const b = margin ? body.clone() : body
  if (margin) b.halfSize.addScalar(margin)
  if (s.kind === 'box') return b.intersectsOBB(s.box)
  if (s.kind === 'sphere') return b.intersectsSphere(s.sphere)
  // Upright corridors have an exact cylinder test. Intersect their height intervals,
  // then test the circular footprint at the box center height (no inflated end caps).
  if (Math.abs(b.rotation.elements[4]) === 1) {
    if (s.bottom >= b.center.y + b.halfSize.y || s.top <= b.center.y - b.halfSize.y) return false
    return b.intersectsSphere(new Sphere(new Vector3(s.x, b.center.y, s.z), s.r))
  }
  // For a pitched vehicle, enclose the cylinder with overlapping balls, including both caps.
  const n = Math.max(1, Math.ceil((s.top - s.bottom) / s.r))
  const h = (s.top - s.bottom) / n
  const sphere = new Sphere(new Vector3(s.x, 0, s.z), Math.hypot(s.r, h / 2))
  for (let i = 0; i < n; i++) {
    sphere.center.y = s.bottom + (i + 0.5) * h
    if (b.intersectsSphere(sphere)) return true
  }
  return false
}

export class CollisionWorld {
  readonly solids: Solid[] = []
  readonly routes: Passage[] = []
  readonly warnings = new Map<Solid, string>()
  readonly hits = new Map<Solid, string>()
  private grid = new Index<Solid>()
  private reserved = new Index<Passage>()
  version = 0
  debug = false
  /** Floor-local navigation coordinates are drawn at this elevation. */
  floorY = 0

  /** A strip for one straight part of a road, trail or scripted walk. End caps overlap at corners. */
  corridor(name: string, a: Point & { y: number }, b: Point & { y: number }, half: number, height: number, layer = DRIVE) {
    const dx = b.x - a.x, dz = b.z - a.z
    const length = Math.hypot(dx, dz)
    const center = new Vector3((a.x + b.x) / 2, (a.y + b.y + height) / 2, (a.z + b.z) / 2)
    const rotation = new Matrix3().setFromMatrix4(new Matrix4().makeRotationY(Math.atan2(dx, dz)))
    this.protect(name, new OBB(center, new Vector3(half, (height + Math.abs(b.y - a.y)) / 2, length / 2 + 0.35), rotation), 0.25, layer)
  }

  /** Reserve the actual volume a move uses, before or after the set is built. */
  protect(name: string, body: OBB, margin = 0.25, layer = DRIVE) {
    const p = { name, body, margin, layer }
    this.routes.push(p)
    const { x, z } = body.center
    const reach = body.halfSize.length() + 2 * margin
    this.reserved.add(p, x, z, reach)
    for (const s of this.grid.near(x, z, reach)) this.check(p, s)
    this.version++
  }
  private check(p: Passage, s: Solid) {
    if (!(p.layer & s.layers)) return
    if (overlaps(p.body, s, 0)) this.hits.set(s, p.name)
    else if (p.margin && overlaps(p.body, s, p.margin)) this.warnings.set(s, p.name)
  }
  /** Test a placement before committing either the model or its collider. */
  fits(s: Solid) {
    for (const p of this.reserved.near(s.x, s.z, s.reach))
      if ((p.layer & s.layers) && overlaps(p.body, s, p.margin)) return false
    return true
  }
  add(s: Solid) {
    if (!Number.isFinite(s.x + s.z + s.bottom + s.top + s.reach) || s.top <= s.bottom || s.reach <= 0) throw new Error('Invalid collider ' + s.id)
    this.solids.push(s)
    this.grid.add(s, s.x, s.z, s.reach)
    for (const p of this.reserved.near(s.x, s.z, s.reach)) this.check(p, s)
    this.version++
  }
  clearSolids() {
    this.grid.clear()
    this.solids.length = 0
    this.hits.clear()
    this.warnings.clear()
    this.version++
  }
  near(x: number, z: number, r: number) { return this.grid.near(x, z, r) }
  blocked(x: number, z: number, r: number, bottom = 0, top = 1, layer = WALK) {
    for (const s of this.near(x, z, r)) if ((s.layers & layer) && contact(s, x, z, r, bottom, top)) return true
    return false
  }
  sweep(a: Point, b: Point, r: number, bottom: number, top: number, layer: number, escape = false) {
    for (const s of this.near((a.x + b.x) / 2, (a.z + b.z) / 2, r + Math.max(Math.abs(a.x - b.x), Math.abs(a.z - b.z)) / 2)) {
      if (!(s.layers & layer) || !swept(s, a, b, r, bottom, top)) continue
      const start = escape && contact(s, a.x, a.z, r, bottom, top)
      if (start && start.nx * (b.x - a.x) + start.nz * (b.z - a.z) > 0) continue
      return s
    }
    return null
  }
  /** Check the actual path between ticks (after easing, terrain and hop height).
   *  A collision reports the bad mark, never re-times or reroutes the shot. */
  filmSteps = 0
  filmStep(name: string, a: Vector3, b: Vector3, height: number) {
    this.filmSteps++
    if (!this.solids.length) return
    const hit = this.sweep(a, b, height * 0.2, Math.min(a.y, b.y), Math.max(a.y, b.y) + height, FILM)
    if (hit && !this.hits.has(hit)) {
      this.hits.set(hit, name)
      if (this.debug) console.warn(name, 'intersects', hit.id, hit.x, hit.z)
      this.version++
    }
  }
  assertClear() {
    if (this.hits.size) throw new Error([...this.hits].map(([s, route]) =>
      route + ' hits ' + s.id + ' at ' + s.x.toFixed(2) + ', ' + s.z.toFixed(2)).join('\n'))
  }
}
