// node scripts/globe-art.mjs — bake the home globe's miniature landscape and sky.
// Natural Earth (public domain, pinned by map-draw) supplies geography. The relief is
// deliberately exaggerated and hand-placed, like a garden growing over a relief map.
import sharp from 'sharp'
import { source } from './lib/map-draw.mjs'

const dir = 'src/world/globe/'
const W = 3072,
  H = W / 2
const clamp = (x) => Math.min(1, Math.max(0, x))
const mix = (a, b, t) => a + (b - a) * t
const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
let seed = 102
const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
const grid = Float32Array.from({ length: 512 * 512 }, random)
function noise(x, y) {
  const i = Math.floor(x),
    j = Math.floor(y)
  const u = smooth(0, 1, x - i),
    v = smooth(0, 1, y - j)
  const at = (a, b) => grid[(a & 511) + ((b & 511) << 9)]
  return mix(mix(at(i, j), at(i + 1, j), u), mix(at(i, j + 1), at(i + 1, j + 1), u), v)
}
const cloud = (x, y) =>
  0.5 * noise(x, y) + 0.26 * noise(x * 2, y * 2) + 0.14 * noise(x * 4, y * 4) + 0.07 * noise(x * 8, y * 8) + 0.03 * noise(x * 16, y * 16)
const raw = (data, width, height, channels) => sharp(data, { raw: { width, height, channels } })
const svg = (width, height, body) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${body}</svg>`))

async function geography() {
  // The reds are IDs for the spoken names, in relief.ts order. Islands outside
  // Australia in Oceania keep their own (silent) ID. Borders are painted over.
  const codes = ['North America', 'South America', 'Europe', 'Africa', 'Asia', 'Oceania', 'Antarctica']
  const line = (pts) => 'M' + pts.map(([lon, lat]) => [(((lon + 180) * W) / 360).toFixed(1), (((90 - lat) * W) / 360).toFixed(1)]).join(' ')
  let map = ''
  for (const { properties: p, geometry: g } of (await source('ne_110m_admin_0_countries')).features) {
    for (const poly of g.type === 'Polygon' ? [g.coordinates] : g.coordinates) {
      const [lon] = poly[0][0]
      let code = codes.indexOf(p.CONTINENT) + 1
      if (code === 6 && p.NAME !== 'Australia') code = 8
      if (p.NAME === 'France' && lon < -30) code = 2
      const color = `rgb(${code * 30},0,0)`
      map += `<path d="${poly.map(line).join('Z')}Z" fill="${color}" stroke="${color}" stroke-width="1.2" fill-rule="evenodd"/>`
    }
  }
  for (const { geometry: g } of (await source('ne_110m_lakes')).features) {
    map += `<path d="${line(g.coordinates[0])}Z" fill="black"/>`
  }
  let rivers = ''
  for (const { geometry: g } of (await source('ne_110m_rivers_lake_centerlines')).features) {
    rivers += `<path d="${line(g.coordinates)}" stroke="lime" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`
  }
  const pixels = await svg(W, H, map).raw().toBuffer()
  const channels = await svg(W, H, rivers).extractChannel(3).raw().toBuffer()
  const ids = new Uint8Array(W * H),
    water = new Uint8Array(W * H)
  for (let i = 0; i < ids.length; i++) {
    const lon = ((i % W) * 360) / W - 180,
      lat = 90 - (Math.floor(i / W) * 360) / W
    let code = pixels[4 * i + 3] > 128 ? Math.round(pixels[4 * i] / 30) : 0
    // Split Russia along the Urals. Rivers are blue paint on land.
    if (code === 3 && (lon > 59 + (lat - 60) * 0.22 || lon < -170)) code = 5
    if (channels[i] > 95 && code) water[i] = 1
    ids[i] = code
  }
  return { ids, water }
}

// Distance to the beach on both sides, for a soft raised bank and a shallow lagoon.
function shoreline(ids) {
  const d = new Float32Array(ids.length).fill(200)
  for (const step of [1, -1]) {
    for (let i = step === 1 ? 0 : d.length - 1; i >= 0 && i < d.length; i += step) {
      const above = i - W * step
      if (!!ids[i] !== !!ids[i - step] || !!ids[i] !== !!ids[above]) d[i] = 0
      else d[i] = Math.min(d[i], (d[i - step] ?? 200) + 1, (d[above] ?? 200) + 1, (d[above - step] ?? 200) + 1.4, (d[above + step] ?? 200) + 1.4)
    }
  }
  return d
}

// Soft-edged strokes in geographic coordinates. Paint broad ranges, then carve with noise.
function strokes(list) {
  const field = new Float32Array(W * H)
  for (const [radius, ...points] of list) {
    for (let i = 1; i < points.length; i++) {
      const [a, b] = points[i - 1],
        [c, d] = points[i],
        dx = c - a,
        dy = d - b
      for (let y = 0; y < H; y++) {
        const lat = 90 - (y * 360) / W
        if (lat < Math.min(b, d) - radius || lat > Math.max(b, d) + radius) continue
        for (let x = 0; x < W; x++) {
          const lon = (x * 360) / W - 180
          const t = clamp(((lon - a) * dx + (lat - b) * dy) / (dx * dx + dy * dy))
          const h = smooth(radius, 0, Math.hypot(lon - a - t * dx, lat - b - t * dy))
          field[y * W + x] = Math.max(field[y * W + x], h)
        }
      }
    }
  }
  return field
}

async function terrain() {
  const { ids, water } = await geography()
  const dist = shoreline(ids)
  const peaks = strokes([
    [8, [-152, 63], [-124, 54], [-109, 39], [-105, 23]],
    [5, [-74, 9], [-77, -9], [-68, -21], [-72, -49]],
    [5, [6, 45], [14, 47]],
    [9, [69, 36], [87, 29], [99, 31]],
    [6, [39, 10], [36, -6]],
    [4, [-6, 31], [7, 35]],
    [4, [145, -18], [149, -34]],
    [6, [104, 51], [145, 61]],
    [5, [5, 60], [20, 68]],
    [5, [28, -27], [31, -30]],
  ])
  const sand = strokes([
    [12, [-13, 22], [29, 23]],
    [9, [41, 25], [53, 20]],
    [11, [124, -24], [139, -26]],
    [8, [15, -20], [22, -23]],
    [7, [91, 41], [111, 44]],
  ])
  const elevation = new Float32Array(W * H)
  const rgb = new Uint8ClampedArray(W * H * 3)
  for (let i = 0; i < ids.length; i++) {
    const x = i % W,
      y = Math.floor(i / W),
      lat = 90 - (y * 360) / W,
      lon = (x * 360) / W - 180
    // Fold the noise over the dateline so both edges join across the Pacific.
    const n = cloud(x / 74, y / 74),
      tuft = noise(x / 6, y / 6),
      grain = random() - 0.5
    const coast = dist[i],
      shore = smooth(0, 14, coast)
    let r, g, b
    if (!ids[i] || water[i]) {
      const blend = smooth(W - 280, W - 150, x)
      const swell = mix(cloud(x / 70, y / 32), cloud((x - W) / 70, y / 32), blend)
      const reef = water[i] ? 0.93 : 0.76 * Math.exp(-coast / 23) + 0.24 * Math.exp(-coast / 5)
      const curl = mix(noise(x / 17, y / 3 + n * 12), noise((x - W) / 17, y / 3 + cloud((x - W) / 74, y / 74) * 12), blend)
      const light = (swell - 0.5) * 84 + (curl - 0.5) * 9 + 55 * smooth(0.88, 1, curl) + grain * 6
      r = 13 + reef * 62 + light * 0.45
      g = 130 + reef * 111 + light
      b = 200 + reef * 41 + light * 0.68
    } else {
      const frost = lat < -60 || (ids[i] === 1 && lon > -73 && lat > 60) || lat > 71 + n * 6
      const hill = cloud(x / 38 + 15, y / 38)
      const peak = peaks[i] * (0.48 + 1.3 * Math.abs(hill - 0.48) + 0.25 * tuft)
      const snow = frost ? 1 : smooth(0.57, 0.76, peak + 0.08 * grain)
      const desert = smooth(0.18, 0.84, sand[i] + 0.5 * (n - 0.5))
      const bloom = smooth(0.64, 0.78, cloud(x / 36 + 31, y / 32 + 80) + 0.15 * tuft + 0.1 * grain) * (1 - desert)
      const grass = clamp(1.8 * (n - 0.24) + 0.38 * (hill - 0.5) + 0.3 * (tuft - 0.5))
      const bank = 1 - smooth(0, 5, coast)
      elevation[i] = 5 + shore * (7 + hill * 14 + n * 8 + peak * 65) + tuft * 2.7 + bloom * 6 + grain * 1.2
      const speck = grain * 43 + 14 * tuft
      r = mix(mix(mix(24 + grass * 145, 253, desert), 255, bloom), 219, snow) + speck + bank * 65
      g = mix(mix(mix(140 + grass * 68, 198, desert), 112, bloom), 249, snow) + speck + bank * 28
      b = mix(mix(mix(111 - grass * 45, 90, desert), 192, bloom), 255, snow) + speck + bank * 17
    }
    rgb.set([r, g, b], i * 3)
  }

  // Sunlight from the upper right and cool shadows in the valleys. Bake the tiny
  // details here so they survive minification without a second lighting pass.
  for (let i = W * 10; i < ids.length - W * 3; i++) {
    const h = elevation[i]
    const slope =
      (elevation[i + 2 * W - 2] - elevation[i - 2 * W + 2]) * 0.13 + (elevation[i + W] - elevation[i - W] + elevation[i - 1] - elevation[i + 1]) * 0.1
    const shade = Math.max(0, elevation[i - W * 3 + 3] - h - 5, (elevation[i - W * 10 + 10] - h - 12) * 0.7)
    const light = Math.tanh(slope) * 0.3 - Math.min(0.43, Math.max(0, shade) * 0.035)
    for (let j = 0; j < 3; j++) rgb[3 * i + j] += light * (j === 2 ? 57 : rgb[3 * i + j] + 28)
  }
  await raw(rgb, W, H, 3)
    .webp({ quality: 88 })
    .toFile(dir + 'earth.webp')
  // One compact auxiliary texture. Grey displaces the mesh. Alpha is lossless
  // and carries the continent ID, including a distinct value for open sea.
  const relief = Buffer.alloc(W * H)
  for (let y = 0; y < H; y += 2)
    for (let x = 0; x < W; x += 2) {
      const i = y * W + x,
        j = y * W + 2 * x
      const h = (elevation[i] + elevation[i + 1] + elevation[i + W] + elevation[i + W + 1]) / 4
      relief.fill(Math.min(255, Math.round(h * 2.5)), j, j + 3)
      relief[j + 3] = 255 - ids[i] * 20
    }
  await raw(relief, W / 2, H / 2, 4)
    .webp({ quality: 93 })
    .toFile(dir + 'relief.webp')
}
await terrain()

// A sunlit cloud of blue and violet dust with a sprinkling of pinprick stars.
async function sky() {
  const w = 1920,
    h = 1400
  const rgb = new Uint8ClampedArray(w * h * 3)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const u = x / w,
        v = y / h
      const mist = cloud(x / 340, y / 340)
      const wisp = cloud(x / 140 + mist * 5, y / 119 + mist * 3)
      const haze = smooth(0.2, 0.88, mist * 0.65 + wisp * 0.35)
      const light = clamp(0.8 * u - 0.55 * v + 0.22 + haze * 0.52)
      const bank = smooth(0.32, 0.04, Math.abs(v + u * 0.36 - 0.88 + mist * 0.32))
      const ring = smooth(0.7, 0.1, Math.hypot(u - 0.48, (v - 0.49) * 0.86))
      const dust = (random() - 0.5) * 6 + (wisp - 0.5) * 18
      const pink = ring * haze
      rgb.set(
        [
          4 + 97 * light ** 3 + ring * 63 + pink * 100 + dust,
          73 + 130 * light + bank * 68 + ring * 32 + 36 * haze + dust,
          130 + 98 * light + bank * 33 + ring * 50 + pink * 64 + dust,
        ],
        (y * w + x) * 3,
      )
    }
  let stars = ''
  for (let i = 0; i < 660; i++) {
    const x = random() * w,
      y = random() * h,
      r = 0.3 + random() ** 6 * 2
    stars += `<circle cx="${x}" cy="${y}" r="${r}" fill="white" opacity="${random() * 0.7 + 0.2}"/>`
    if (r > 1.6) stars += `<circle cx="${x}" cy="${y}" r="${r * 6}" fill="url(#light)"/>`
  }
  const def =
    '<defs><radialGradient id="light"><stop stop-color="#fffeec" stop-opacity=".85"/><stop offset="1" stop-color="#bafaff" stop-opacity="0"/></radialGradient></defs>'
  await raw(rgb, w, h, 3)
    .composite([
      {
        input: await svg(w, h, def + stars)
          .png()
          .toBuffer(),
      },
    ])
    .webp({ quality: 87 })
    .toFile(dir + 'sky.webp')
}

await sky()

// Trails of tiny flowering crowns. Shade each clump from lilac to peach, then
// scatter petals along its sunward edge. Keep the middle clear for the globe.
async function blossoms() {
  const size = 1800
  let s = `<defs><radialGradient id="pink" cx="74%" cy="18%" r="85%">
    <stop stop-color="#fff6db"/><stop offset=".21" stop-color="#ffceec"/>
    <stop offset=".56" stop-color="#ec8bd2"/><stop offset=".82" stop-color="#b563be"/>
    <stop offset="1" stop-color="#60479d"/></radialGradient></defs>`
  const dot = (x, y, r, color) => {
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${color}"/>`
  }
  function crown(x, y, r) {
    const blobs = []
    for (let k = 0; k < 17; k++) {
      const a = random() * Math.PI * 2,
        d = Math.sqrt(random()) * 0.85
      blobs.push([Math.cos(a) * d, Math.sin(a) * d, (0.25 + random() * 0.26) * (1 - d * 0.36)])
    }
    for (const [u, v, w] of blobs.sort(([a, b], [c, d]) => a - b - c + d)) {
      const cx = x + u * r,
        cy = y + v * r
      dot(cx, cy, w * r, 'url(#pink)')
      for (let k = 0; k < 14; k++) {
        const a = random() * 6.28,
          d = Math.sqrt(random()) * w * r
        dot(cx + Math.cos(a) * d, cy + Math.sin(a) * d, r * w * (0.07 + random() * 0.24), 'url(#pink)')
      }
    }
  }
  for (const [angle, spread, count, scale] of [
    [31, 42, 32, 1],
    [151, 46, 43, 1.1],
    [197, 23, 19, 0.7],
    [318, 37, 26, 0.92],
    [242, 29, 10, 0.56],
    [70, 17, 9, 0.47],
  ]) {
    for (let i = 0; i < count; i++) {
      const a = ((angle + (random() - 0.5) * spread) * Math.PI) / 180
      const d = 595 + random() * 156
      const x = 900 + d * Math.cos(a),
        y = 900 + d * Math.sin(a)
      const r = scale * (4 + random() ** 3 * 31)
      crown(x, y, r)
      for (let k = 0; k < 5; k++) dot(x + (random() - 0.5) * 85, y + (random() - 0.5) * 85, 1 + random() * 4, 'url(#pink)')
    }
  }
  await svg(size, size, s)
    .webp({ quality: 92 })
    .toFile(dir + 'blossoms.webp')
}

await blossoms()
