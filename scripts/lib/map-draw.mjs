// Shared by the scripts that draw a country's hub map by hand (scripts/peru-map.mjs, australia-map.mjs, china-map.mjs,
// egypt-map.mjs, italy-map.mjs): the real shapes from Natural Earth (public domain, naturalearthdata.com; pinned to one
// commit so the same map comes out) and the geometry to thin, clip, test and smooth them. Points are [x, y] in map units.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const COMMIT = 'ca96624a56bd078437bca8184e78163e5039ad19' // natural-earth-vector v5.1.2 + fixes
const SOURCE = `https://raw.githubusercontent.com/nvkelso/natural-earth-vector/${COMMIT}/geojson`
export const root = path.resolve(import.meta.dirname, '../..')
const cache = path.join(root, 'node_modules/.cache/natural-earth')

/** A Natural Earth layer as GeoJSON (downloaded once, then read from node_modules/.cache). */
export async function source(name) {
  const file = path.join(cache, `${name}.geojson`)
  try {
    return JSON.parse(await readFile(file, 'utf8'))
  } catch {
    const res = await fetch(`${SOURCE}/${name}.geojson`)
    if (!res.ok) throw new Error(`${res.status} fetching ${name}`)
    const text = await res.text()
    await mkdir(cache, { recursive: true })
    await writeFile(file, text)
    return JSON.parse(text)
  }
}

export const r5 = (n) => String(Math.round(n * 2) / 2)
export const P = ([x, y]) => `${r5(x)} ${r5(y)}`
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])

/** Douglas-Peucker on an open line. */
export function thin(a, tol) {
  if (a.length < 3) return a
  const keep = new Uint8Array(a.length)
  keep[0] = keep[a.length - 1] = 1
  const stack = [[0, a.length - 1]]
  while (stack.length) {
    const [i, j] = stack.pop()
    const [ax, ay] = a[i]
    const [bx, by] = a[j]
    const len = Math.hypot(bx - ax, by - ay) || 1e-9
    let worst = 0
    let k0 = -1
    for (let k = i + 1; k < j; k++) {
      const d = Math.abs((bx - ax) * (ay - a[k][1]) - (ax - a[k][0]) * (by - ay)) / len
      if (d > worst) {
        worst = d
        k0 = k
      }
    }
    if (worst > tol && k0 > 0) {
      keep[k0] = 1
      stack.push([i, k0], [k0, j])
    }
  }
  return a.filter((_, i) => keep[i])
}
/** The same on a closed ring: split at its two farthest-apart points. */
export function thinRing(ring, tol) {
  const pts = ring.slice()
  if (dist(pts[0], pts.at(-1)) < 1e-9) pts.pop()
  let far = 0
  pts.forEach((p, i) => {
    if (dist(p, pts[0]) > dist(pts[far], pts[0])) far = i
  })
  return [...thin(pts.slice(0, far + 1), tol), ...thin([...pts.slice(far), pts[0]], tol).slice(1, -1)]
}
/** Sutherland-Hodgman: the part of a ring inside a box (map units). */
export function clipRing(ring, x0, y0, x1, y1) {
  const cutX = (x) => (a, b) => [x, a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0])]
  const cutY = (y) => (a, b) => [a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]), y]
  const edges = [
    [(p) => p[0] >= x0, cutX(x0)],
    [(p) => p[0] <= x1, cutX(x1)],
    [(p) => p[1] >= y0, cutY(y0)],
    [(p) => p[1] <= y1, cutY(y1)],
  ]
  let out = ring
  for (const [inside, cut] of edges) {
    const src = out
    out = []
    for (let i = 0; i < src.length; i++) {
      const a = src[i]
      const b = src[(i + 1) % src.length]
      if (inside(a)) {
        out.push(a)
        if (!inside(b)) out.push(cut(a, b))
      } else if (inside(b)) out.push(cut(a, b))
    }
    if (!out.length) break
  }
  return out
}
export const inside = (ring, [x, y]) => {
  let hit = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]
    const [xj, yj] = ring[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit
  }
  return hit
}
export const toSegment = (p, a, b) => {
  const l2 = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1e-9
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / l2))
  return dist(p, [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])])
}
/** How far a point is from a line (or from a ring's edge, with `closed`). */
export const toLine = (p, line, closed = false) => {
  let best = Infinity
  for (let i = 0; i < line.length - (closed ? 0 : 1); i++) best = Math.min(best, toSegment(p, line[i], line[(i + 1) % line.length]))
  return best
}
/** A soft closed shape: the ring's corners are rounded (each corner pulls a curve between its sides' middles). */
export const softRing = (ring) => {
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  let d = `M${P(mid(ring.at(-1), ring[0]))}`
  ring.forEach((p, i) => (d += `Q${P(p)} ${P(mid(p, ring[(i + 1) % ring.length]))}`))
  return `${d}Z`
}
/** A smooth open line through its points (Catmull-Rom, as cubic curves). */
export const smooth = (pts) => {
  let d = `M${P(pts[0])}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[Math.min(pts.length - 1, i + 2)]
    d += `C${P([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6])} ${P([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6])} ${P(p2)}`
  }
  return d
}
/** Points every `step` units along a line, each with the line's direction there. */
export function along(line, step, start = step / 2) {
  const out = []
  let left = start
  for (let i = 0; i < line.length - 1; i++) {
    const len = dist(line[i], line[i + 1])
    const dir = Math.atan2(line[i + 1][1] - line[i][1], line[i + 1][0] - line[i][0])
    while (left <= len) {
      const t = left / len
      out.push({ p: [line[i][0] + t * (line[i + 1][0] - line[i][0]), line[i][1] + t * (line[i + 1][1] - line[i][1])], dir })
      left += step
    }
    left -= len
  }
  return out
}
/** Denser points on a smooth line through the given ones (the same curve `smooth` draws). */
export function fine(pts, per = 8) {
  const out = []
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[Math.min(pts.length - 1, i + 2)]
    for (let k = 0; k < per; k++) {
      const t = k / per
      const h = (a, b, c, d) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t)
      out.push([h(p0[0], p1[0], p2[0], p3[0]), h(p0[1], p1[1], p2[1], p3[1])])
    }
  }
  out.push(pts.at(-1))
  return out
}
