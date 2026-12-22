// Dad's paint, cleaned up and shaded (scripts/dad-texture.mjs calls this last). Tripo's texture has dirt in it: a green
// fringe where mint meets lilac, dark dashes along the seams on his hooves, smudges on the tee, a brown stain at the
// root of his tail. Here each texel is painted again from what it is part of (its piece, and where on him it sits), then
// darkened in his creases from the shade baked in Blender (dad-shade.png, scripts/dad-shade.py).
//
// His face keeps its painting (the muzzle, the blush, the eye rims) and only loses the fringe. His eyes are left
// alone.

/** How much of the painted light and dark each piece keeps (0 = one flat color): folds and pockets on the shorts, the
 *  grooves of the horn; hardly any on his hair, which reads best as one big smooth shape. */
const KEEP = { shirt_mesh: 0.25, shorts_mesh: 0.75, hair_mesh: 0.22, horn: 0.6, tail_mesh: 0.3 }
/** Each piece's color, and the other one painted on it where it meets its neighbor: skin between the strands of his
 *  fringe and inside his collar, hair round the foot of his horn. */
const BASE = {
  shirt_mesh: ['shirt', 'mint'],
  shorts_mesh: ['khaki'],
  hair_mesh: ['hair', 'mint'],
  horn: ['horn', 'hair'],
  tail_mesh: ['lilac'],
}
/** How far (texels) the face's specks are evened out over. */
const SPECK = 3
/** The deepest crease keeps this much of its lightness, and gets this much richer in its own hue. */
const DEEPEST = 0.62
const RICHER = 0.35

const mix = (a, b, t) => a + (b - a) * t
const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x))
const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}

/** Which piece owns each texel, and where on him it is (model meters). */
export function layOut(gltf, bin, W, H) {
  const names = gltf.meshes.map((m) => m.name)
  const owner = new Int16Array(W * H).fill(-1)
  const at = new Float32Array(W * H * 3)
  const read = (i, n) => {
    const a = gltf.accessors[i]
    const v = gltf.bufferViews[a.bufferView]
    const C = a.componentType === 5126 ? Float32Array : a.componentType === 5125 ? Uint32Array : Uint16Array
    const from = bin.byteOffset + (v.byteOffset ?? 0) + (a.byteOffset ?? 0)
    return new C(bin.buffer.slice(from, from + a.count * n * C.BYTES_PER_ELEMENT))
  }
  gltf.meshes.forEach((mesh, id) => {
    // The bald head shares the face's paint, and the sleeves read one texel of the shirt's.
    if (/^(head_bald|sleeve|hair_cap)/.test(mesh.name)) return
    for (const prim of mesh.primitives) {
      const uv = read(prim.attributes.TEXCOORD_0, 2)
      const pos = read(prim.attributes.POSITION, 3)
      const idx = read(prim.indices, 1)
      for (let t = 0; t < idx.length; t += 3) {
        const v = [idx[t], idx[t + 1], idx[t + 2]]
        const p = v.map((i) => [uv[i * 2] * W, uv[i * 2 + 1] * H])
        const q = v.map((i) => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]])
        const flat = (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[2][0] - p[0][0]) * (p[1][1] - p[0][1])
        // (The hidden caps of his cut arms and tail each read one point of the texture.)
        if (!flat) continue
        const xs = p.map((s) => s[0])
        const ys = p.map((s) => s[1])
        for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= Math.min(H - 1, Math.max(...ys)); y++)
          for (let x = Math.max(0, Math.floor(Math.min(...xs))); x <= Math.min(W - 1, Math.max(...xs)); x++) {
            const [px, py] = [x + 0.5, y + 0.5]
            const w0 = ((p[1][0] - px) * (p[2][1] - py) - (p[2][0] - px) * (p[1][1] - py)) / flat
            const w1 = ((p[2][0] - px) * (p[0][1] - py) - (p[0][0] - px) * (p[2][1] - py)) / flat
            const w2 = 1 - w0 - w1
            if (w0 < 0 || w1 < 0 || w2 < 0) continue
            const i = y * W + x
            owner[i] = id
            for (let j = 0; j < 3; j++) at[i * 3 + j] = w0 * q[0][j] + w1 * q[1][j] + w2 * q[2][j]
          }
      }
    }
  })
  return { owner, at, names }
}

/** Where a limb turns from mint to lilac, as a smooth surface through him fitted to the painted (ragged) line (a flat
 *  cut on an arm, `arched` over a foot): returns how lilac a point is, 0 or 1 but for a texel's softness on the line. */
function sockLine(points, isLilac, arched) {
  const n = points.length
  const mid = [0, 1, 2].map((j) => points.reduce((s, p) => s + p[j], 0) / n)
  const size = 0.1
  const terms = (p) => {
    const [x, y, z] = p.map((v, j) => (v - mid[j]) / size)
    return arched ? [1, x, y, z, x * x, z * z, x * z] : [1, x, y, z]
  }
  // Logistic regression, by gradient descent (about 1500 points).
  const step = Math.max(1, Math.floor(n / 1500))
  const rows = []
  for (let i = 0; i < n; i += step) rows.push([terms(points[i]), isLilac[i]])
  const w = rows[0][0].map(() => 0)
  for (let round = 0; round < 800; round++) {
    const g = w.map(() => 0)
    for (const [t, y] of rows) {
      const e = 1 / (1 + Math.exp(-t.reduce((s, v, j) => s + v * w[j], 0))) - y
      for (let j = 0; j < w.length; j++) g[j] += e * t[j]
    }
    for (let j = 0; j < w.length; j++) w[j] -= (6 * g[j]) / rows.length
  }
  const slope = Math.hypot(w[1], w[2], w[3]) / size
  return (p) => smooth(-0.0009, 0.0009, terms(p).reduce((s, v, j) => s + v * w[j], 0) / slope)
}

// ---------------------------------------------------------------- his hairline
//
// The hair and the face are two pieces, cut along jagged triangles that don't follow the sculpted fringe (the tip of its
// left lock is on the face piece). So neither can be one color: both are painted from one line, found by position.

/** The fringe as seen from the front (x, height; model meters), traced round the sculpted locks. Each run is a smooth
 *  curve; runs meet in a corner: the left lock's tip, the notch beside it, the big lock's tip, the far end. */
const FRINGE = [
  [[-0.0939, 0.8485], [-0.0846, 0.8512]],
  [[-0.0846, 0.8512], [-0.0874, 0.837], [-0.0842, 0.8235], [-0.0705, 0.8133]],
  [[-0.0705, 0.8133], [-0.0678, 0.8185], [-0.0662, 0.8245]],
  [[-0.0662, 0.8245], [-0.0653, 0.8135], [-0.0615, 0.8045], [-0.052, 0.7988]],
  [[-0.052, 0.7988], [-0.0173, 0.8042], [0.0087, 0.8107], [0.0404, 0.8226], [0.0693, 0.8318], [0.0801, 0.8447], [0.0786, 0.8534]],
  [[0.0786, 0.8534], [0.0896, 0.8514]],
]
/** Between these the traced fringe decides; round the rest of his head, the painted line evened out. */
const FRONT = { x: [-0.0939, 0.0896], y: [0.775, 0.868], z: 0.1 }
/** How far from the hair (meters) the face may have hair paint to sort out, how far the line is evened out over, and
 *  how far round a brow its painted copy is cleaned off the skin. */
const HAIR_NEAR = 0.012
const EVEN = 0.0045
const BROW_NEAR = 0.0075
/** His eyes from the front, and how far their painted rims reach: the brow cleanup stops there. */
const EYE = { x: 0.074, y: 0.698, r: 0.062 }

/** The fringe as a closed outline (the last side runs over the top of his head). */
function fringeOutline() {
  const line = []
  for (const run of FRINGE)
    for (let i = 0; i + 1 < run.length; i++) {
      const [a, b, c, d] = [run[i - 1] ?? run[i], run[i], run[i + 1], run[i + 2] ?? run[i + 1]]
      for (let k = 0; k < 10; k++) {
        const t = k / 10
        line.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)))
      }
    }
  const [first, last] = [FRINGE[0][0], FRINGE.at(-1).at(-1)]
  // (Its sides stand well outside FRONT, so they never draw a line of their own.)
  return [...line, last, [last[0] + 0.03, last[1]], [last[0] + 0.03, 0.95], [first[0] - 0.03, 0.95], [first[0] - 0.03, first[1]]]
}
/** How far inside an outline a point is (negative: outside). */
function inside(outline, x, y) {
  let [far, odd] = [Infinity, false]
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const [[ax, ay], [bx, by]] = [outline[j], outline[i]]
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) odd = !odd
    const t = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1))
    far = Math.min(far, Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)))
  }
  return odd ? far : -far
}

/** Points to look up by place: `each(p, r, f)` calls f(item, distance) for the ones within `r` (at most `cell`). */
function places(items, spot, cell) {
  const grid = new Map()
  const key = (a, b, c) => (a + 512) * 1048576 + (b + 512) * 1024 + c + 512
  for (const i of items) {
    const k = key(...spot(i).map((v) => Math.floor(v / cell)))
    if (!grid.has(k)) grid.set(k, [])
    grid.get(k).push(i)
  }
  return (p, r, f) => {
    const [a, b, c] = p.map((v) => Math.floor(v / cell))
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++)
        for (let k = -1; k <= 1; k++)
          for (const n of grid.get(key(a + i, b + j, c + k)) ?? []) {
            const q = spot(n)
            const d = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])
            if (d <= r) f(n, d)
          }
  }
}

/** How much each texel of the hair, and of the face near it, is hair (0..1). `isHair`: what a texel is painted as. */
function hairline(hair, face, spot, isHair) {
  const nearHair = places(hair, spot, HAIR_NEAR)
  const rim = face.filter((i) => {
    let hit = false
    nearHair(spot(i), HAIR_NEAR, () => (hit = true))
    return hit
  })
  const all = [...hair, ...rim]
  const painted = new Map(all.map((i) => [i, isHair(i) ? 1 : 0]))
  const around = places(all, spot, EVEN * 2)
  const outline = fringeOutline()
  const share = new Map()
  for (const i of all) {
    const p = spot(i)
    if (p[2] > FRONT.z && p[0] > FRONT.x[0] && p[0] < FRONT.x[1] && p[1] > FRONT.y[0] && p[1] < FRONT.y[1]) {
      share.set(i, smooth(-0.0009, 0.0009, inside(outline, p[0], p[1])))
      continue
    }
    let [sum, n] = [0, 0]
    around(p, EVEN * 2, (k, d) => {
      const w = Math.exp(-((d / EVEN) ** 2))
      sum += w * painted.get(k)
      n += w
    })
    share.set(i, smooth(0.38, 0.62, sum / n))
  }
  return share
}

/**
 * Paints `rgb` (the recolored texture) in place.
 * `colors`: each family's color as OKLab; `lab`/`toRgb`: the caller's OKLab conversions; `shade`: dad-shade.png, 0..255.
 */
export function paint({ gltf, bin, rgb, W, H, colors, lab, toRgb, shade }) {
  const { owner, at, names } = layOut(gltf, bin, W, H)
  const texels = names.map(() => [])
  for (let i = 0; i < owner.length; i++) if (owner[i] >= 0) texels[owner[i]].push(i)
  const read = (i) => lab(rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2])
  const near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
  const isPink = (c) => near(c, colors.pink) < Math.min(near(c, colors.hair), near(c, colors.mint))
  const spot = (i) => [at[i * 3], at[i * 3 + 1], at[i * 3 + 2]]
  const put = (i, c, open = shade[i] / 255) => {
    const l = mix(DEEPEST, 1, open)
    // (Darker in its own hue, not toward grey.)
    const rich = mix(1 + RICHER, 1, open)
    toRgb([c[0] * l, c[1] * l * rich, c[2] * l * rich]).forEach((v, j) => (rgb[i * 3 + j] = v))
  }

  const piece = (name) => texels[names.indexOf(name)]
  const hairAt = hairline(piece('hair_mesh'), piece('face_mesh'), spot, (i) => {
    const c = read(i)
    return near(c, colors.hair) < near(c, colors.mint) && !isPink(c)
  })
  // (Seen from the front: a brow stands off the skin.)
  const flatSpot = (i) => [at[i * 3], at[i * 3 + 1], 0]
  const nearBrow = places([...piece('brow_L'), ...piece('brow_R')], flatSpot, BROW_NEAR)

  names.forEach((name, id) => {
    const own = texels[id]
    if (!own.length || name.startsWith('eye')) return
    if (name.startsWith('brow')) {
      // One brown (they aren't in the bake), keeping some of its light and dark.
      const middle = [0, 1, 2].map((j) => own.map((i) => read(i)[j]).sort((a, b) => a - b)[own.length >> 1])
      for (const i of own) put(i, [middle[0] + clamp(read(i)[0] - middle[0], -0.06, 0.06) * 0.5, middle[1], middle[2]], 1)
      return
    }
    if (/^(arm|leg)/.test(name)) {
      const lilac = own.map((i) => {
        const c = read(i)
        return near(c, colors.lilac) < near(c, colors.mint) ? 1 : 0
      })
      const line = sockLine(own.map(spot), lilac, name.startsWith('leg'))
      for (const i of own) {
        const t = line(spot(i))
        put(i, colors.mint.map((v, j) => mix(v, colors.lilac[j], t)))
      }
      return
    }
    if (name === 'face_mesh') {
      // Specks go, edges stay: each texel is averaged with the neighbors that are nearly its color already.
      const before = new Map(own.map((i) => [i, read(i)]))
      const settled = (i) => {
        const c = before.get(i)
        const sum = [0, 0, 0]
        let n = 0
        for (let dy = -SPECK; dy <= SPECK; dy++)
          for (let dx = -SPECK; dx <= SPECK; dx++) {
            const k = i + dy * W + dx
            const b = owner[k] === id && before.get(k)
            if (!b) continue
            const w = Math.exp(-((near(b, c) / 0.045) ** 2))
            for (let j = 0; j < 3; j++) sum[j] += w * b[j]
            n += w
          }
        return sum.map((v) => v / n)
      }
      for (const i of own) {
        let c = settled(i)
        const p = spot(i)
        // Under and round a brow the skin has a smudged copy of it, which stays behind when the brow lifts.
        let brow = Infinity
        if (p[2] > FRONT.z) nearBrow(flatSpot(i), BROW_NEAR, (_, d) => (brow = Math.min(brow, d)))
        if (brow < BROW_NEAR) {
          const clean = (1 - smooth(0.005, BROW_NEAR, brow)) * smooth(EYE.r, EYE.r + 0.002, Math.hypot(Math.abs(p[0]) - EYE.x, p[1] - EYE.y))
          c = c.map((v, j) => mix(v, colors.mint[j], clean))
        }
        const hair = hairAt.get(i)
        if (hair !== undefined) {
          // Skin by the hairline: plain where hair paint was left on it, and hair where a lock lies on it.
          const skin = (p[2] > FRONT.z && p[1] > FRONT.y[0] ? near(c, colors.mint) > 0.025 : near(c, colors.mint) > 0.045 && c[0] < colors.mint[0] - 0.02 && !isPink(c)) ? colors.mint : c
          put(i, skin.map((v, j) => mix(v, colors.hair[j], hair)))
          continue
        }
        // The fringe is mint gone too green: no greener than the mint itself.
        const over = Math.hypot(c[1], c[2]) / Math.hypot(colors.mint[1], colors.mint[2])
        if (c[1] < colors.mint[1] * 0.8 && over > 1) put(i, [c[0], c[1] / over, c[2] / over])
        else put(i, c)
      }
      return
    }
    const base = BASE[name]
    if (!base) return
    const [to, other] = base.map((k) => colors[k])
    // How much of the other color each texel is, evened out with its neighbors first so the line between them runs smooth.
    let share = new Float32Array(W * H)
    if (other)
      for (const i of own) {
        const c = read(i)
        const [mine, its] = [near(c, to), near(c, other)]
        share[i] = mine / (mine + its)
      }
    for (let round = 0; other && round < 10; round++) {
      const next = share.slice()
      for (const i of own) {
        let [sum, n] = [share[i] * 2, 2]
        for (const k of [i - 1, i + 1, i - W, i + W]) if (owner[k] === id) [sum, n] = [sum + share[k], n + 1]
        next[i] = sum / n
      }
      share = next
    }
    const middle = own.map((i) => read(i)[0]).sort((a, b) => a - b)[own.length >> 1]
    for (const i of own) {
      const c = read(i)
      const flat = [to[0] + clamp(c[0] - middle, -0.16, 0.05) * KEEP[name], to[1], to[2]]
      const t = hairAt.get(i) === undefined ? smooth(0.4, 0.6, share[i]) : 1 - hairAt.get(i)
      // (The hair's edge lies on the face, so its bake is black there: skin painted on it takes none of that.)
      put(i, other ? flat.map((v, j) => mix(v, other[j], t)) : flat, mix(shade[i] / 255, 1, name === 'hair_mesh' ? t : 0))
    }
  })

  // Grow every piece's color into the gaps between them, so no seam picks up the dirt that was there.
  let edge = []
  const done = Uint8Array.from(owner, (o) => (o >= 0 ? 1 : 0))
  for (let i = 0; i < done.length; i++) if (done[i]) edge.push(i)
  while (edge.length) {
    const next = []
    for (const i of edge) {
      const x = i % W
      for (const n of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) {
        if (n < 0 || n >= done.length || done[n]) continue
        done[n] = 1
        for (let j = 0; j < 3; j++) rgb[n * 3 + j] = rgb[i * 3 + j]
        next.push(n)
      }
    }
    edge = next
  }
}
