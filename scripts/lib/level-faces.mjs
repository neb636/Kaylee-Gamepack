// Finds z-fighting in a three.js scene: two differently colored faces lying in the same plane, over each other, where
// they can be seen. The GPU can't tell which is in front, so the winner flips as the camera moves (they "flicker").
// Everything is inside one function because qa-flicker.mjs runs it in the page; it needs no three.js and no GPU, so
// level-faces.test.mjs runs it in Node.

/**
 * @param scene a three.js Scene with its world matrices up to date
 * @param camera the game's camera, to tell what is on screen now (optional)
 * @returns {{ triangles: number, findings: object[] }} the biggest first. Each finding is one pair of colors on one pair
 *   of meshes: { a, b: { name, color (its average, when `blended` across a face), mesh }, area (m²), places, at, spots: [{ at, area }] (16 at most),
 *   normal, span, onScreen }
 */
export function levelFaces(scene, camera, { gap = 0.0005, minArea = 5e-4, minColor = 10, reach = 1 } = {}) {
  const shown = (o) => {
    for (let p = o; p; p = p.parent) if (!p.visible) return false
    return true
  }
  // Left out: what doesn't write depth or is already pulled forward (decals), and what its own shader may move.
  const solid = (m) =>
    m && m.visible && !m.transparent && m.depthWrite && m.depthTest && m.colorWrite && !m.polygonOffset && !m.isShaderMaterial && !(m.alphaTest > 0) && !m.clippingPlanes?.length && m.depthFunc === 3
  const srgb = (c) => Math.round(255 * (c <= 0.0031308 ? 12.92 * Math.max(0, c) : 1.055 * Math.min(1, c) ** (1 / 2.4) - 0.055))

  // ---- Every solid triangle, in world space ----
  const jobs = []
  let count = 0
  scene.traverse((o) => {
    if (!o.isMesh || o.isSkinnedMesh || o.isBatchedMesh || o.geometry?.isInstancedBufferGeometry || !o.geometry?.attributes?.position || !shown(o)) return
    if (o.morphTargetInfluences?.some((v) => v)) return
    if (camera && !camera.layers.test(o.layers)) return
    const geo = o.geometry
    const n = geo.index ? geo.index.count : geo.attributes.position.count
    const from = Math.max(0, geo.drawRange.start)
    const to = Math.min(n, geo.drawRange.start + geo.drawRange.count)
    const parts = Array.isArray(o.material) ? geo.groups.map((g) => ({ mat: o.material[g.materialIndex], from: Math.max(from, g.start), to: Math.min(to, g.start + g.count) })) : [{ mat: o.material, from, to }]
    for (const p of parts) {
      if (!solid(p.mat) || p.to - p.from < 3) continue
      const copies = o.isInstancedMesh ? o.count : 1
      jobs.push({ o, ...p, copies })
      count += Math.floor((p.to - p.from) / 3) * copies
    }
  })
  const P = new Float64Array(count * 9)
  const N = new Float64Array(count * 3)
  const C = new Uint8Array(count * 3) // the average color
  const K = new Float32Array(count * 9) // each corner's, linear, as the GPU blends them
  const U = new Float32Array(count * 6) // and where on its picture
  const LO = new Uint8Array(count * 3), HI = new Uint8Array(count * 3) // the range of the corners
  const J = new Uint16Array(count)
  let T = 0
  const mul = (a, b) => {
    const r = new Array(16)
    for (let c = 0; c < 4; c++) for (let i = 0; i < 4; i++) r[c * 4 + i] = a[i] * b[c * 4] + a[4 + i] * b[c * 4 + 1] + a[8 + i] * b[c * 4 + 2] + a[12 + i] * b[c * 4 + 3]
    return r
  }
  for (const [j, { o, mat, from, to, copies }] of jobs.entries()) {
    const geo = o.geometry
    const pos = geo.attributes.position
    const uv = mat.map ? geo.attributes[mat.map.channel ? `uv${mat.map.channel}` : 'uv'] : undefined
    if (uv && mat.map.matrixAutoUpdate) mat.map.updateMatrix()
    const um = mat.map?.matrix.elements
    const col = mat.vertexColors ? geo.attributes.color : undefined
    const base = mat.color ?? { r: 1, g: 1, b: 1 }
    const w = o.matrixWorld.elements
    const det = w[0] * (w[5] * w[10] - w[9] * w[6]) - w[4] * (w[1] * w[10] - w[9] * w[2]) + w[8] * (w[1] * w[6] - w[5] * w[2])
    const flip = (det < 0 ? -1 : 1) * (mat.side === 1 ? -1 : 1)
    for (let k = 0; k < copies; k++) {
      const m = o.isInstancedMesh ? mul(w, o.instanceMatrix.array.subarray(k * 16, k * 16 + 16)) : w
      const tint = o.isInstancedMesh && o.instanceColor ? o.instanceColor.array.subarray(k * 3, k * 3 + 3) : [1, 1, 1]
      for (let i = from; i + 2 < to; i += 3) {
        const q = T * 9
        for (let v = 0; v < 3; v++) {
          const at = geo.index ? geo.index.getX(i + v) : i + v
          const x = pos.getX(at), y = pos.getY(at), z = pos.getZ(at)
          for (let c = 0; c < 3; c++) P[q + v * 3 + c] = m[c] * x + m[4 + c] * y + m[8 + c] * z + m[12 + c]
          if (uv) for (let c = 0; c < 2; c++) U[T * 6 + v * 2 + c] = um[c] * uv.getX(at) + um[3 + c] * uv.getY(at) + um[6 + c]
          K[q + v * 3] = (col ? col.getX(at) : 1) * base.r * tint[0]
          K[q + v * 3 + 1] = (col ? col.getY(at) : 1) * base.g * tint[1]
          K[q + v * 3 + 2] = (col ? col.getZ(at) : 1) * base.b * tint[2]
        }
        const ux = P[q + 3] - P[q], uy = P[q + 4] - P[q + 1], uz = P[q + 5] - P[q + 2]
        const vx = P[q + 6] - P[q], vy = P[q + 7] - P[q + 1], vz = P[q + 8] - P[q + 2]
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx
        const len = Math.hypot(nx, ny, nz)
        if (!(len > 1e-7)) continue // a sliver, or folded away to nothing
        N[T * 3] = (nx / len) * flip
        N[T * 3 + 1] = (ny / len) * flip
        N[T * 3 + 2] = (nz / len) * flip
        for (let c = 0; c < 3; c++) {
          const [x, y, z] = [K[q + c], K[q + 3 + c], K[q + 6 + c]]
          C[T * 3 + c] = srgb((x + y + z) / 3)
          LO[T * 3 + c] = col ? srgb(Math.min(x, y, z)) : C[T * 3 + c]
          HI[T * 3 + c] = col ? srgb(Math.max(x, y, z)) : C[T * 3 + c]
        }
        J[T] = j
        T++
      }
    }
  }

  // ---- Bucket by the way they face, then walk each plane ----
  const STEP = 250
  const SLACK = 0.0005
  const keyOf = (x, y, z) => ((Math.round(x * STEP) + 300) * 601 + Math.round(y * STEP) + 300) * 601 + Math.round(z * STEP) + 300
  const buckets = new Map()
  /** The buckets a face is in, by its signed number (minus: its back). */
  const keysOf = (id) => {
    const t = Math.abs(id) - 1, s = Math.sign(id)
    const x = N[t * 3] * s, y = N[t * 3 + 1] * s, z = N[t * 3 + 2] * s
    const one = keyOf(x - SLACK, y - SLACK, z - SLACK)
    const keys = new Set([one])
    // (Nearly every face sits well inside one bucket; only one near an edge goes in its neighbors too.)
    if (Math.round((x - SLACK) * STEP) !== Math.round((x + SLACK) * STEP) || Math.round((y - SLACK) * STEP) !== Math.round((y + SLACK) * STEP) || Math.round((z - SLACK) * STEP) !== Math.round((z + SLACK) * STEP)) for (const i of [-SLACK, SLACK]) for (const j of [-SLACK, SLACK]) for (const k of [-SLACK, SLACK]) keys.add(keyOf(x + i, y + j, z + k))
    return keys
  }
  const put = (id) => {
    for (const k of keysOf(id)) {
      const l = buckets.get(k)
      if (l) l.push(id)
      else buckets.set(k, [id])
    }
  }
  for (let t = 0; t < T; t++) {
    put(t + 1)
    if (jobs[J[t]].mat.side === 2) put(-t - 1)
  }
  /** The light a material gives off by itself. */
  for (const j of jobs) j.glow = ['r', 'g', 'b'].map((c) => srgb((j.mat.emissive?.[c] ?? 0) * (j.mat.emissiveIntensity ?? 1)))
  const otherKind = (a, b, glowBy = minColor) => {
    const A = jobs[J[a]], B = jobs[J[b]]
    return (A.mat.map ?? null) !== (B.mat.map ?? null) || A.mat.type !== B.mat.type || (A.mat.emissiveMap ?? null) !== (B.mat.emissiveMap ?? null) || A.glow.some((v, c) => Math.abs(v - B.glow[c]) >= glowBy)
  }
  /** Whether two faces could differ anywhere, from the range of their corners: quick, before they are laid over each other. */
  const mayDiffer = (a, b) => {
    if (otherKind(a, b) || jobs[J[a]].mat.map) return true
    for (let c = 0; c < 3; c++) if (Math.max(HI[a * 3 + c] - LO[b * 3 + c], HI[b * 3 + c] - LO[a * 3 + c]) >= minColor) return true
    return false
  }
  const blended = (t) => [0, 1, 2].some((c) => HI[t * 3 + c] - LO[t * 3 + c] >= minColor)
  /** How much of each corner is in a point of the plane (`flat`: the corners in the plane). */
  const mix = (flat, [x, y]) => {
    const [p, q, r] = flat
    const whole = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
    const v = ((x - p[0]) * (r[1] - p[1]) - (y - p[1]) * (r[0] - p[0])) / whole
    const w = ((q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0])) / whole
    return [1 - v - w, v, w]
  }
  const colorAt = (k, [u, v, w]) => [0, 1, 2].map((c) => srgb(K[k * 9 + c] * u + K[k * 9 + 3 + c] * v + K[k * 9 + 6 + c] * w))
  /** How far apart two faces are on the picture they share, here (a repeating one: on its nearest copy). */
  const shift = (a, b, m, o) => {
    const map = jobs[J[a]].mat.map
    return Math.hypot(...[0, 1].map((c) => {
      const d = [0, 1, 2].reduce((sum, v) => sum + U[a * 6 + v * 2 + c] * m[v] - U[b * 6 + v * 2 + c] * o[v], 0)
      return (c ? map.wrapT : map.wrapS) === 1000 ? d - Math.round(d) : d
    }))
  }
  const pairs = new Map()
  const hex = (t) => '#' + [0, 1, 2].map((c) => C[t * 3 + c].toString(16).padStart(2, '0')).join('')
  const overlap = (a, b, n, s, t) => {
    // Clip b by a's three sides, flat in the plane (axes s and t).
    const flat = (k) => [0, 3, 6].map((v) => [P[k * 9 + v] * s[0] + P[k * 9 + v + 1] * s[1] + P[k * 9 + v + 2] * s[2], P[k * 9 + v] * t[0] + P[k * 9 + v + 1] * t[1] + P[k * 9 + v + 2] * t[2]])
    const A = flat(a)
    const B = flat(b)
    let poly = B
    const turn = Math.sign((A[1][0] - A[0][0]) * (A[2][1] - A[0][1]) - (A[1][1] - A[0][1]) * (A[2][0] - A[0][0]))
    for (let i = 0; i < 3 && poly.length; i++) {
      const [p, q] = [A[i], A[(i + 1) % 3]]
      const side = (v) => turn * ((q[0] - p[0]) * (v[1] - p[1]) - (q[1] - p[1]) * (v[0] - p[0]))
      const next = []
      for (let j = 0; j < poly.length; j++) {
        const u = poly[j], v = poly[(j + 1) % poly.length]
        const du = side(u), dv = side(v)
        if (du >= 0) next.push(u)
        if (du >= 0 !== dv >= 0) next.push([u[0] + ((v[0] - u[0]) * du) / (du - dv), u[1] + ((v[1] - u[1]) * du) / (du - dv)])
      }
      poly = next
    }
    if (poly.length < 3) return
    let area = 0, cx = 0, cy = 0
    for (let j = 1; j + 1 < poly.length; j++) {
      const k = Math.abs((poly[j][0] - poly[0][0]) * (poly[j + 1][1] - poly[0][1]) - (poly[j][1] - poly[0][1]) * (poly[j + 1][0] - poly[0][0])) / 2
      area += k
      cx += (k * (poly[0][0] + poly[j][0] + poly[j + 1][0])) / 3
      cy += (k * (poly[0][1] + poly[j][1] + poly[j + 1][1])) / 3
    }
    if (area < 1e-6) return
    // How far apart the two planes are, at every corner of the overlap.
    const lift = (k, [x, y]) => {
      const m = [N[k * 3], N[k * 3 + 1], N[k * 3 + 2]]
      const dot = (v) => m[0] * v[0] + m[1] * v[1] + m[2] * v[2]
      return (m[0] * P[k * 9] + m[1] * P[k * 9 + 1] + m[2] * P[k * 9 + 2] - x * dot(s) - y * dot(t)) / dot(n)
    }
    for (const c of poly) if (Math.abs(lift(a, c) - lift(b, c)) > gap) return
    // Do they differ here, on average around the overlap: in color, or in the part of the picture they show?
    if (!otherKind(a, b)) {
      const off = [0, 0, 0]
      let apart = 0
      for (const c of poly) {
        const m = mix(A, c), o = mix(B, c)
        if (jobs[J[a]].mat.map) apart += shift(a, b, m, o) / poly.length
        const u = colorAt(a, m), v = colorAt(b, o)
        for (let i = 0; i < 3; i++) off[i] += Math.abs(u[i] - v[i]) / poly.length
      }
      if (Math.max(...off) < minColor - 1e-6 && apart < 0.01) return
    }
    const c = [cx / area, cy / area]
    const world = (p) => {
      const h = lift(a, p)
      return [0, 1, 2].map((i) => s[i] * p[0] + t[i] * p[1] + n[i] * h)
    }
    // `around`: toward each corner of the overlap, for when something small covers its middle.
    return { area, at: world(c), around: () => poly.map((p) => world([0, 1].map((i) => c[i] + (p[i] - c[i]) * 0.7))) }
  }
  for (const [key, list] of buckets) {
    if (list.length < 2) continue
    // (Its plane axes come from the first triangle: the others face the same way to within a quarter of a degree.)
    const f = Math.abs(list[0]) - 1, fs = Math.sign(list[0])
    const n = [N[f * 3] * fs, N[f * 3 + 1] * fs, N[f * 3 + 2] * fs]
    const up = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]
    let s = [up[1] * n[2] - up[2] * n[1], up[2] * n[0] - up[0] * n[2], up[0] * n[1] - up[1] * n[0]]
    const sl = Math.hypot(...s)
    s = s.map((v) => v / sl)
    const t = [n[1] * s[2] - n[2] * s[1], n[2] * s[0] - n[0] * s[2], n[0] * s[1] - n[1] * s[0]]
    const items = list.map((id) => {
      const k = Math.abs(id) - 1
      const it = { k, id, d0: Infinity, d1: -Infinity, s0: Infinity, s1: -Infinity, t0: Infinity, t1: -Infinity }
      for (let v = 0; v < 9; v += 3) {
        const x = P[k * 9 + v], y = P[k * 9 + v + 1], z = P[k * 9 + v + 2]
        const d = x * n[0] + y * n[1] + z * n[2], a = x * s[0] + y * s[1] + z * s[2], b = x * t[0] + y * t[1] + z * t[2]
        it.d0 = Math.min(it.d0, d), it.d1 = Math.max(it.d1, d)
        it.s0 = Math.min(it.s0, a), it.s1 = Math.max(it.s1, a)
        it.t0 = Math.min(it.t0, b), it.t1 = Math.max(it.t1, b)
      }
      return it
    })
    items.sort((a, b) => a.d0 - b.d0)
    for (let i = 0; i < items.length; ) {
      let end = items[i].d1 + gap
      let j = i + 1
      while (j < items.length && items[j].d0 <= end) end = Math.max(end, items[j++].d1 + gap)
      const layer = items.slice(i, j).sort((a, b) => a.s0 - b.s0)
      i = j
      // All one color (by the whole range: two can each be close to a third and still differ from each other).
      const first = jobs[J[layer[0].k]].mat
      const sameKind = !first.map && !layer.some((a) => otherKind(a.k, layer[0].k, 1))
      const ranged = (c) => {
        let lo = 255, hi = 0
        for (const a of layer) (lo = Math.min(lo, LO[a.k * 3 + c])), (hi = Math.max(hi, HI[a.k * 3 + c]))
        return hi - lo >= minColor
      }
      if (sameKind && ![0, 1, 2].some(ranged)) continue
      // A big plane (a lawn, a tiled floor) is walked in strips, so each piece meets only its neighbors.
      let t0 = Infinity, t1 = -Infinity
      for (const a of layer) (t0 = Math.min(t0, a.t0)), (t1 = Math.max(t1, a.t1))
      const strips = Array.from({ length: Math.min(400, Math.ceil(layer.length / 100)) }, () => [])
      const stripOf = (v) => Math.min(strips.length - 1, Math.floor(((v - t0) / (t1 - t0 || 1)) * strips.length))
      for (const a of layer) for (let k = stripOf(a.t0); k <= stripOf(a.t1); k++) strips[k].push(a)
      for (const [strip, inStrip] of strips.entries()) {
        let open = []
        for (const b of inStrip) {
          open = open.filter((a) => a.s1 > b.s0 + 1e-4)
          for (const a of open) {
            if (stripOf(Math.max(a.t0, b.t0)) !== strip) continue // counted in another strip
            if (a.t1 < b.t0 + 1e-4 || b.t1 < a.t0 + 1e-4 || a.d1 + gap < b.d0 || b.d1 + gap < a.d0 || a.k === b.k || !mayDiffer(a.k, b.k)) continue
            // Near a bucket's edge a pair can share several: counted in the lowest.
            a.keys ??= keysOf(a.id)
            b.keys ??= keysOf(b.id)
            if (a.keys.size > 1 && b.keys.size > 1 && [...a.keys].some((k) => k < key && b.keys.has(k))) continue
            const hit = overlap(a.k, b.k, n, s, t)
            if (!hit) continue
            const [x, y] = J[a.k] < J[b.k] || (J[a.k] === J[b.k] && hex(a.k) < hex(b.k)) ? [a.k, b.k] : [b.k, a.k]
            const id = `${J[x]}|${hex(x)}|${J[y]}|${hex(y)}`
            let p = pairs.get(id)
            if (!p) pairs.set(id, (p = { x, y, spots: new Map() }))
            // One spot per half meter of each plane.
            const cell = [...hit.at.map((v) => Math.floor(v * 2)), ...n.map((v) => Math.round(v * 4))].join()
            const spot = p.spots.get(cell)
            if (!spot) p.spots.set(cell, { area: hit.area, best: hit.area, at: hit.at, around: hit.around, n })
            else {
              spot.area += hit.area
              if (hit.area > spot.best) Object.assign(spot, { best: hit.area, at: hit.at, around: hit.around })
            }
          }
          open.push(b)
        }
      }
    }
  }

  // ---- Can it be seen? Not when it's buried in something, or faces the floor it stands on ----
  const ray = (k, o, d, far) => {
    const q = k * 9
    const ax = P[q + 3] - P[q], ay = P[q + 4] - P[q + 1], az = P[q + 5] - P[q + 2]
    const bx = P[q + 6] - P[q], by = P[q + 7] - P[q + 1], bz = P[q + 8] - P[q + 2]
    const hx = d[1] * bz - d[2] * by, hy = d[2] * bx - d[0] * bz, hz = d[0] * by - d[1] * bx
    const det = ax * hx + ay * hy + az * hz
    if (Math.abs(det) < 1e-12) return false
    const sx = o[0] - P[q], sy = o[1] - P[q + 1], sz = o[2] - P[q + 2]
    const u = (sx * hx + sy * hy + sz * hz) / det
    if (u < 0 || u > 1) return false
    const qx = sy * az - sz * ay, qy = sz * ax - sx * az, qz = sx * ay - sy * ax
    const v = (d[0] * qx + d[1] * qy + d[2] * qz) / det
    if (v < 0 || u + v > 1) return false
    const t = (bx * qx + by * qy + bz * qz) / det
    return t > 0 && t < far
  }
  const found = []
  for (const p of pairs.values()) {
    const spots = [...p.spots.values()].filter((s) => s.area >= minArea).sort((a, b) => b.area - a.area)
    if (!spots.length) continue
    found.push({ p, spots })
  }
  /** Gives each point to test the triangles within reach of it. */
  const gather = (tests) => {
    for (const s of tests) {
      s.from = s.at.map((v, i) => v + s.n[i] * 0.002)
      s.near = []
    }
    const cells = new Map()
    for (const s of tests) {
      const c = s.at.map((v) => Math.floor(v / reach))
      const id = c.join()
      if (!cells.has(id)) cells.set(id, { c, tests: [] })
      cells.get(id).tests.push(s)
    }
    const places = [...cells.values()]
    const columns = new Map()
    for (const p of places) columns.set(p.c[0], [...(columns.get(p.c[0]) ?? []), p])
    for (let k = 0; k < T && places.length; k++) {
      const lo = [0, 0, 0], hi = [0, 0, 0]
      for (let c = 0; c < 3; c++) {
        lo[c] = Math.floor(Math.min(P[k * 9 + c], P[k * 9 + 3 + c], P[k * 9 + 6 + c]) / reach) - 1
        hi[c] = Math.floor(Math.max(P[k * 9 + c], P[k * 9 + 3 + c], P[k * 9 + 6 + c]) / reach) + 1
      }
      const visit = (row) => {
        for (const { c, tests } of row) if (c[0] >= lo[0] && c[0] <= hi[0] && c[1] >= lo[1] && c[1] <= hi[1] && c[2] >= lo[2] && c[2] <= hi[2]) for (const s of tests) s.near.push(k)
      }
      // A small triangle looks up only the places level with it; a big one is held against them all.
      if (hi[0] - lo[0] < columns.size) for (let x = lo[0]; x <= hi[0]; x++) columns.has(x) && visit(columns.get(x))
      else visit(places)
    }
  }
  // (Every face counts as solid here, seen from behind too: past it is usually the inside of something. What the camera
  // really sees now is inView's to say, and that alone is enough to list a clash.)
  const open = (s) => {
    const n = s.n
    const up = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]
    let a = [up[1] * n[2] - up[2] * n[1], up[2] * n[0] - up[0] * n[2], up[0] * n[1] - up[1] * n[0]]
    const l = Math.hypot(...a)
    a = a.map((v) => v / l)
    const b = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]]
    for (const tilt of [0, 0.8, 1.2])
      for (let i = 0; i < (tilt ? 6 : 1); i++) {
        const [x, y, z] = [Math.cos(tilt), Math.sin(tilt) * Math.cos(i * 1.047), Math.sin(tilt) * Math.sin(i * 1.047)]
        const d = n.map((v, c) => v * x + a[c] * y + b[c] * z)
        if (!s.near.some((k) => ray(k, s.from, d, reach))) return true
      }
    return false
  }
  const eye = camera ? [12, 13, 14].map((i) => camera.matrixWorld.elements[i]) : null
  const inView = (s) => {
    if (!eye) return false
    const d = eye.map((v, i) => v - s.from[i])
    const far = Math.hypot(...d)
    if (d[0] * s.n[0] + d[1] * s.n[1] + d[2] * s.n[2] < far * 0.03) return false // edge on, or from behind
    const m = mul(camera.projectionMatrix.elements, camera.matrixWorldInverse.elements)
    const q = [0, 1, 3].map((i) => m[i] * s.at[0] + m[4 + i] * s.at[1] + m[8 + i] * s.at[2] + m[12 + i])
    if (q[2] <= 0 || Math.abs(q[0]) > q[2] || Math.abs(q[1]) > q[2]) return false
    // What is nearer than the near plane isn't drawn, so the look back to the eye stops there.
    const view = camera.matrixWorldInverse.elements
    const depth = -(view[2] * s.from[0] + view[6] * s.from[1] + view[10] * s.from[2] + view[14])
    if (depth <= camera.near || depth >= camera.far) return false
    const stop = 1 - camera.near / depth
    for (let k = 0; k < T; k++) {
      // A one-sided face seen from behind isn't drawn (a cutaway wall), so it hides nothing.
      if (jobs[J[k]].mat.side !== 2 && d[0] * N[k * 3] + d[1] * N[k * 3 + 1] + d[2] * N[k * 3 + 2] <= 0) continue
      if (ray(k, s.from, d, stop)) return false
    }
    return true
  }
  // The middle of each spot first; then, where that is covered or off screen, the points around it.
  const every = found.flatMap((f) => f.spots)
  gather(every)
  for (const s of every) s.on = inView(s), s.seen = s.on || open(s)
  const more = every.filter((s) => !s.on).flatMap((s) => s.around().map((at) => ({ s, at, n: s.n })))
  gather(more)
  for (const m of more) {
    const s = m.s
    if (s.on) continue
    const on = inView(m)
    if (on || (!s.seen && open(m))) Object.assign(s, { at: m.at, on, seen: true })
  }
  const name = (o) => {
    const names = []
    for (let p = o; p && p !== scene; p = p.parent) if (p.name) names.unshift(p.name)
    return names.join(' > ')
  }
  const findings = []
  for (const { p, spots } of found) {
    // (Only what can be seen counts toward the 16: the biggest may all be buried. One on screen leads.)
    const seen = spots.filter((s) => s.seen)
    const on = seen.find((s) => s.on)
    if (!seen.length) continue
    const best = on ?? seen[0]
    // Undersides: the camera looks down on nearly everything, so only when it sees one now.
    if (camera && !on && seen.every((s) => s.n[1] < -0.7)) continue
    const side = (k) => ({ name: name(jobs[J[k]].o), color: hex(k), blended: blended(k), mesh: jobs[J[k]].o.id, textured: !!jobs[J[k]].mat.map })
    findings.push({
      a: side(p.x),
      b: side(p.y),
      area: seen.reduce((sum, s) => sum + s.area, 0),
      places: seen.length,
      at: best.at.map((v) => +v.toFixed(3)),
      spots: [best, ...seen.filter((s) => s !== best)].slice(0, 16).map((s) => ({ at: s.at.map((v) => +v.toFixed(3)), area: s.area })),
      normal: best.n.map((v) => +v.toFixed(3)),
      span: +Math.sqrt(best.area).toFixed(3),
      onScreen: !!on,
    })
  }
  findings.sort((a, b) => b.onScreen - a.onScreen || b.area - a.area)
  return { triangles: T, findings }
}
