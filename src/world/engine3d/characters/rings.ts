// Skins made from rings of points, for characters sculpted whole on the chibi rig (otter.ts, buffaloBase.ts): smooth
// profiles, one closed skin over a stack of rings, limbs and tails along a path, and a trunk whose clothes are the same
// surface a little further out, so whatever is cut from it fits.
import { BufferAttribute, BufferGeometry, Color, Vector3, type ColorRepresentation } from 'three'
import { smoothstep } from '../../../sdk/math'
import { bake, type V3 } from '../geo'

/** A smooth curve through [at, value] keys (ascending). */
export function through(keys: readonly (readonly [number, number])[]) {
  const n = keys.length
  return (x: number) => {
    if (x <= keys[0][0]) return keys[0][1]
    if (x >= keys[n - 1][0]) return keys[n - 1][1]
    let i = 0
    while (x > keys[i + 1][0]) i++
    const [x1, y1] = keys[i]
    const [x2, y2] = keys[i + 1]
    const [x0, y0] = keys[Math.max(0, i - 1)]
    const [x3, y3] = keys[Math.min(n - 1, i + 2)]
    const h = x2 - x1
    const m1 = i > 0 ? (y2 - y0) / (x2 - x0) : (y2 - y1) / h
    const m2 = i + 2 < n ? (y3 - y1) / (x3 - x1) : (y2 - y1) / h
    const t = (x - x1) / h
    const t2 = t * t
    const t3 = t2 * t
    return (2 * t3 - 3 * t2 + 1) * y1 + (t3 - 2 * t2 + t) * h * m1 + (-2 * t3 + 3 * t2) * y2 + (t3 - t2) * h * m2
  }
}

/** One closed skin over rings of points (each ring the same count, going round), shut at both ends, shaded smooth.
 *  `color(p, i)` paints the points of ring i; two rings in the same place with different colors make a crisp edge. */
export function skin(rings: Vector3[][], color: (p: Vector3, i: number, j: number) => ColorRepresentation): BufferGeometry {
  const n = rings[0].length
  const pos: number[] = []
  for (const r of rings) for (const p of r) pos.push(p.x, p.y, p.z)
  const mid = (r: Vector3[]) => r.reduce((s, p) => s.add(p), new Vector3()).multiplyScalar(1 / n)
  const a = mid(rings[0])
  const b = mid(rings[rings.length - 1])
  const first = rings.length * n
  pos.push(a.x, a.y, a.z, b.x, b.y, b.z)
  const index: number[] = []
  for (let i = 0; i + 1 < rings.length; i++) {
    for (let j = 0; j < n; j++) {
      const p = i * n + j
      const q = i * n + ((j + 1) % n)
      const r = (i + 1) * n + ((j + 1) % n)
      const s = (i + 1) * n + j
      index.push(p, q, r, p, r, s)
    }
  }
  const last = (rings.length - 1) * n
  for (let j = 0; j < n; j++) {
    index.push(first, (j + 1) % n, j)
    index.push(first + 1, last + j, last + ((j + 1) % n))
  }
  // Facing out, whichever way the rings were wound.
  let vol = 0
  const u = new Vector3()
  const v = new Vector3()
  const w = new Vector3()
  for (let i = 0; i < index.length; i += 3) {
    u.fromArray(pos, index[i] * 3)
    v.fromArray(pos, index[i + 1] * 3)
    w.fromArray(pos, index[i + 2] * 3)
    vol += u.dot(v.cross(w))
  }
  if (vol < 0) for (let i = 0; i < index.length; i += 3) [index[i + 1], index[i + 2]] = [index[i + 2], index[i + 1]]
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setIndex(index)
  g.computeVertexNormals()
  // Points in the same place (a doubled ring at a color edge) share one normal, so no crease shows there.
  const nrm = g.attributes.normal
  const sum = new Map<string, Vector3>()
  const key = (i: number) => `${Math.round(pos[i * 3] * 2e4)},${Math.round(pos[i * 3 + 1] * 2e4)},${Math.round(pos[i * 3 + 2] * 2e4)}`
  const count = pos.length / 3
  for (let i = 0; i < count; i++) {
    const k = key(i)
    const s = sum.get(k)
    if (s) s.add(u.fromBufferAttribute(nrm, i))
    else sum.set(k, new Vector3().fromBufferAttribute(nrm, i))
  }
  for (let i = 0; i < count; i++) {
    u.copy(sum.get(key(i))!).normalize()
    nrm.setXYZ(i, u.x, u.y, u.z)
  }
  const out = bake(g, '#FFFFFF', {}, true)
  const rgb = out.attributes.color
  const c = new Color()
  for (let i = 0; i < rings.length; i++) {
    for (let j = 0; j < n; j++) {
      c.set(color(rings[i][j], i, j))
      rgb.setXYZ(i * n + j, c.r, c.g, c.b)
    }
  }
  c.set(color(a, 0, 0))
  rgb.setXYZ(first, c.r, c.g, c.b)
  c.set(color(b, rings.length - 1, 0))
  rgb.setXYZ(first + 1, c.r, c.g, c.b)
  return out
}

/** A limb or a tail: round sections of radius `radius(t)` (`flat`: wider than tall) along a path, in one skin.
 *  `edge`: where the color changes from `from` to `to`, on a ring of its own so the edge is crisp (`fade`: or softly,
 *  over this much either side). `tuck`: the far end
 *  turns in by this much instead of closing round (a cuff, a hem). `upright`: the limb hangs down (an arm, a leg). */
export function limb(path: (t: number) => Vector3, radius: (t: number) => number, rows: number, around: number, paint: { from: ColorRepresentation; to?: ColorRepresentation; edge?: number; fade?: number; tuck?: number; upright?: boolean }, shape?: (t: number, a: number) => number, flat = 1) {
  const ts: number[] = []
  for (let i = 0; i <= rows; i++) ts.push(i / rows)
  let edge = -1
  if (paint.edge !== undefined && !paint.fade) {
    edge = Math.round(paint.edge * rows)
    ts.splice(edge, 0, ts[edge])
  }
  if (paint.tuck) ts.push(1)
  // (One reference for the whole limb, so its rings never twist: +z for one that hangs down, +y for one that lies along.)
  const up0 = paint.upright ? new Vector3(0, 0, 1) : new Vector3(0, 1, 0)
  const rings = ts.map((t, i) => {
    const c = path(t)
    const ahead = path(Math.min(1, t + 0.01)).sub(path(Math.max(0, t - 0.01))).normalize()
    const side = new Vector3().crossVectors(ahead, up0).normalize()
    const up = new Vector3().crossVectors(side, ahead).normalize()
    const r = radius(t) - (paint.tuck && i === ts.length - 1 ? paint.tuck : 0)
    const ring: Vector3[] = []
    for (let j = 0; j < around; j++) {
      const a = (j / around) * Math.PI * 2
      const k = r * (shape ? shape(t, a) : 1)
      ring.push(new Vector3().copy(c).addScaledVector(side, Math.cos(a) * k * flat).addScaledVector(up, (Math.sin(a) * k) / flat))
    }
    return ring
  })
  if (paint.fade && paint.edge !== undefined && paint.to) {
    const a = new Color(paint.from)
    const b = new Color(paint.to)
    const c = new Color()
    return skin(rings, (_p, i) => c.copy(a).lerp(b, smoothstep(paint.edge! - paint.fade!, paint.edge! + paint.fade!, ts[i])))
  }
  return skin(rings, (_p, i) => (edge >= 0 && i > edge ? paint.to ?? paint.from : paint.from))
}

/** A rounded end for a limb's radius: 0 at t = 0, full by `by`. */
export const cap = (t: number, by: number) => (t >= by ? 1 : Math.sqrt(Math.max(0, 1 - (1 - t / by) ** 2)))

/** A body's outline by height (both in H): its half-width, how far its front stands out, and its back. */
export interface Trunk {
  wide: (y: number) => number
  front: (y: number) => number
  back: (y: number) => number
}

/** A point of the body's surface at a height and a turn round it (0: the front), `off` out from it (all in H). */
export function trunkAt(trunk: Trunk, H: number, round: V3, y: number, turn: number, off = 0, out = new Vector3()) {
  const s = Math.sin(turn)
  const c = Math.cos(turn)
  return out.set(s * (trunk.wide(y) + off) * round[0] * H, y * H, c * ((c > 0 ? trunk.front(y) : trunk.back(y)) + off) * round[2] * H)
}

/** A shell over a trunk between two heights: the body's own skin (`off` 0) or cloth `off` out from it, its ends
 *  tucked in so a hem is a real edge. `flare(y)`: more room at that height (a skirt). */
export function shell(trunk: Trunk, H: number, round: V3, from: number, to: number, off: number, rows: number, around: number, color: (p: Vector3, y: number, turn: number) => ColorRepresentation, flare?: (y: number) => number) {
  const ys: number[] = []
  const whole = off === 0
  // (The whole body bunches its rings toward the ends, which close round; cloth has a tucked ring at each end.)
  for (let i = 0; i <= rows; i++) ys.push(whole ? from + (to - from) * (1 - Math.cos((Math.PI * i) / rows)) / 2 : from + ((to - from) * i) / rows)
  const tuck = whole ? [] : [0, ys.length + 1]
  if (!whole) {
    ys.unshift(from)
    ys.push(to)
  }
  const rings = ys.map((y, i) => {
    const ring: Vector3[] = []
    const o = tuck.includes(i) ? -0.02 : off + (flare ? flare(y) : 0)
    for (let j = 0; j < around; j++) ring.push(trunkAt(trunk, H, round, y, (j / around) * Math.PI * 2, o))
    return ring
  })
  return skin(rings, (p, i, j) => color(p, ys[i], (j / around) * Math.PI * 2))
}
