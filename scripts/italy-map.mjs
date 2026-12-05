// Draws Lupa's map of Italy, the picture on Italy's hub, and says where things are on it:
//   src/world/places/italy/assets/scene-italy-map.svg   the picture
//   src/world/places/italy/assets/scene-italy-map.webp  the same picture as pixels, which is what the hub shows (a big
//                                                       SVG under bobbing pins is drawn again every frame)
//   src/world/places/italy/mapLand.ts                   the pins' spots, the shapes her taps are tested against, the surprises' spots
//   node scripts/italy-map.mjs            writes all three
//   node scripts/italy-map.mjs --out f    writes only the picture, somewhere else, to look at it first
//   ... --out f --pins                    and rings where the pins stand (an iPad's size, and a small phone's dashed)
// Italy's outline, its islands, its neighbours and the Po are the real ones, from Natural Earth
// (scripts/lib/map-draw.mjs). Never traced from a generated picture. Everything else is drawn here
// by hand in the shelf's look (src/world/shelf/STYLE.md): flat tones, no outlines, light from the top left, soft
// pastel greens. What she sees is what Italy is: the snowy Alps across the top, the Po's flat farmland, green hills
// down the boot's middle, cypresses in Tuscany, olive trees and trulli in the heel, lemons on Sicily, flamingos on
// Sardinia. The landmarks (Venice, the Colosseum, the Trevi Fountain, Naples, Etna) are the pins themselves, standing
// on their real places, so nothing is drawn under them. Calm on purpose: a few big things on a lot of quiet land and
// sea, no boats or dolphins.
// Change the drawing here and run it again; don't edit the SVG.
import { writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import { along, clipRing, dist, fine, inside, P, r5, root, smooth, softRing, source, thin, thinRing, toLine } from './lib/map-draw.mjs'

const outAt = process.argv.indexOf('--out')
const OUT = outAt > 0 ? process.argv[outAt + 1] : path.join(root, 'src/world/places/italy/assets/scene-italy-map.svg')
const LAND = path.join(root, 'src/world/places/italy/mapLand.ts')

// ---- The map's box: 1200 x 1000, the boot running corner to corner, Sardinia and Sicily in. ----
const W = 1200
const H = 1000
/** Map units per degree of latitude; longitudes shrink by the cosine of Italy's middle latitude. */
const K = 85
const SQUEEZE = Math.cos((41.8 * Math.PI) / 180)
const MID = { lon: 13.2, lat: 41.57, x: 600, y: 500 }
/** [longitude, latitude] to the map. */
const at = ([lon, lat]) => [MID.x + (lon - MID.lon) * SQUEEZE * K, MID.y + (MID.lat - lat) * K]
const off = ([x, y], dx, dy) => [x + dx, y + dy]
const area = (ring) => Math.abs(ring.reduce((sum, p, i) => sum + p[0] * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * p[1], 0)) / 2
/** A ring with a point at least every `step` units, so softRing rounds only the corners of a long straight border. */
const dense = (ring, step = 22) =>
  ring.flatMap((p, i) => {
    const q = ring[(i + 1) % ring.length]
    const n = Math.max(1, Math.ceil(dist(p, q) / step))
    return Array.from({ length: n }, (_, k) => [p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n])
  })

/** The same wobble every run. */
let seed = 41
const rnd = () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}

// ---- The real shapes ----
const countries = await source('ne_50m_admin_0_countries')
const ringsOf = (code) => {
  const f = countries.features.find((c) => c.properties.ADM0_A3 === code)
  return (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).map((poly) => poly[0].map(at))
}
const VIEW = [-40, -40, W + 40, H + 40]
const itaRings = ringsOf('ITA').sort((a, b) => area(b) - area(a))
const MAINLAND = thinRing(itaRings[0], 1)
const SICILY = thinRing(itaRings[1], 0.8)
const SARDINIA = thinRing(itaRings[2], 0.8)
/** Elba, Capri and Ischia, Pantelleria, and Sardinia's little islands. */
const ISLETS = itaRings.slice(3).map((r) => thinRing(r, 0.5)).filter((r) => r.length > 2)
const ITALY = [MAINLAND, SICILY, SARDINIA, ...ISLETS]
/**
 * France (Corsica too), Switzerland, Austria, Slovenia, Croatia and the Balkans across the Adriatic, Tunisia and
 * Malta: all one quiet cream. Only islands big enough to read; Croatia's hundreds of little ones are left out.
 */
/** Where the coast breaks into hundreds of little islands: only the big ones are drawn. */
const ISLANDY = ['HRV', 'MNE', 'GRC', 'ALB']
const NEIGHBOURS = ['FRA', 'CHE', 'LIE', 'AUT', 'DEU', 'SVN', 'HRV', 'BIH', 'MNE', 'SRB', 'KOS', 'ALB', 'MKD', 'GRC', 'TUN', 'DZA', 'MLT', 'MCO', 'HUN', 'SMR', 'VAT'].flatMap((code) =>
  ringsOf(code)
    .filter((r) => r.some(([x, y]) => x > VIEW[0] && x < VIEW[2] && y > VIEW[1] && y < VIEW[3]))
    .map((r) => clipRing(r.slice(0, -1), ...VIEW))
    .filter((r) => r.length > 3 && area(r) > (ISLANDY.includes(code) ? 1200 : 160))
    .map((r) => thinRing(r, 1.8))
    .filter((r) => r.length > 3),
)
const inItaly = (p) => ITALY.some((r) => inside(r, p))
const onLand = (p) => inItaly(p) || NEIGHBOURS.some((r) => inside(r, p))
const toCoast = (p) => Math.min(...ITALY.map((r) => toLine(p, r, true)))

const riverAt = async (layer, name, tol) =>
  (await source(layer)).features
    .filter((f) => f.properties.name === name && f.geometry)
    .flatMap((f) => (f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates))
    .map((line) => thin(line.map(at), tol))
    .filter((line) => line.length > 1)
/** The Po, from where it comes down out of the mountains at Turin to its delta. */
const PO = thin(
  (await riverAt('ne_50m_rivers_lake_centerlines', 'Po', 1.4)).sort((a, b) => b.length - a.length)[0].filter(([x]) => x > at([7.62, 45])[0]),
  4,
)

// ---- Italy's parts, as soft shapes in [longitude, latitude]: the outline cuts them where they cross it ----
const ring = (pts) => fine(pts.map(at), 6)
/** Where the Alps meet the plain, west to east: everything above it is mountains. */
const ALPS_FOOT = [[6.2, 43.95], [7.1, 44.05], [7.55, 44.35], [7.45, 44.85], [7.5, 45.35], [7.95, 45.62], [8.55, 45.78], [9.2, 45.84], [9.9, 45.8], [10.5, 45.72], [11.1, 45.74], [11.7, 45.82], [12.3, 45.98], [12.9, 46.05], [13.4, 46.08], [13.8, 46.0], [14.6, 46.0]]
const ALPS = ring([...ALPS_FOOT, [14.6, 48], [6.2, 48]])
/** The Po's plain: from the Alps' foot down to the northern Apennines, and out to the Adriatic. */
const PLAIN_EDGE = [[7.2, 44.3], [7.9, 44.55], [8.6, 44.72], [9.3, 44.82], [10.0, 44.72], [10.7, 44.55], [11.4, 44.38], [12.0, 44.15], [12.5, 43.98], [13.2, 43.8]]
const PLAIN = ring([[6.2, 44.4], ...PLAIN_EDGE, [13.8, 44.6], [14.6, 46.0], ...ALPS_FOOT.slice().reverse()])
const isAlps = (p) => inItaly(p) && inside(ALPS, p)
const isPlain = (p) => inItaly(p) && !isAlps(p) && inside(PLAIN, p)

// ---- Colors (the shelf's palette, kept light: no dark greens) ----
const C = {
  sea: ['#92d8fb', '#66bff0'],
  shallows: '#d2efff',
  near: '#fdf6e7',
  ghost: '#f6ecd6',
  /** The land: fresh green in the north, a little sunnier toward the south. */
  land: ['#c4e9b0', '#d7edb2'],
  glade: '#d6f1c2',
  plain: '#e2f2bb',
  field: ['#f7eaa8', '#d5eeac', '#f0e2a2', '#cae9a8'],
  alps: '#ddd3fa',
  peak: ['#b9a6f5', '#937ee0'],
  snow: ['#ffffff', '#e4ddf6'],
  hill: ['#addf98', '#8fcb88', '#cdeeb8'],
  tree: ['#86cf8c', '#69b582', '#b8e8b0'],
  cypress: ['#82cc96', '#64b285'],
  olive: ['#b5d49d', '#93b884', '#dcecc8'],
  lemon: '#ffd84d',
  trunk: '#b8865e',
  water: ['#3fc1cf', '#8fe3ea'],
  trullo: ['#fff7f0', '#efdccd', '#bcb6d6', '#9790ba'],
  shadow: '#4b3a8c',
}

// ---- Little drawings, each standing on its foot's middle ----
const put = (id, [x, y], k = 1, flip = false) => `<use href="#${id}" transform="translate(${r5(x)} ${r5(y)}) scale(${flip ? -1 : 1} 1) scale(${Math.round(k * 100) / 100})"/>`
/** A snowy peak, 100 wide and 94 tall: the body, its shaded face, the snow and the snow's shade. */
const PEAK = `<g id="peak"><path d="M-50 0L-7 -85Q0 -99 7 -85L50 0Q0 13 -50 0Z" fill="${C.peak[0]}"/><path d="M7 -85L50 0Q30 5.5 12 6L20 -28L3 -44Q0 -99 7 -85Z" fill="${C.peak[1]}"/><path d="M-7 -85Q0 -99 7 -85L27 -45L15 -55L5 -39L-9 -54L-25 -44Z" fill="${C.snow[0]}"/><path d="M2 -92Q4.5 -90 7 -85L27 -45L15 -55L5 -39Z" fill="${C.snow[1]}"/></g>`
/** A soft green hill of the Apennines, 100 wide and 44 tall: the body, its shaded side, the light on its shoulder. */
const HILL = `<g id="hill"><path d="M-50 0Q-40 -40 0 -44Q40 -40 50 0Q0 9 -50 0Z" fill="${C.hill[0]}"/><path d="M8 -43.5Q40 -40 50 0Q30 5 14 5.5Q26 -22 8 -43.5Z" fill="${C.hill[1]}"/><path d="M-36 -22Q-26 -38 -6 -42Q-22 -32 -26 -18Z" fill="${C.hill[2]}"/></g>`
/** A round tree, 11 across its crown's radius. */
const TREE = `<g id="tree"><rect x="-2" y="5" width="4" height="9" rx="2" fill="${C.trunk}"/><circle r="11" fill="${C.tree[1]}"/><circle cx="-1.300" cy="-1.400" r="9.500" fill="${C.tree[0]}"/><circle cx="-3.800" cy="-4.200" r="3.300" fill="${C.tree[2]}"/></g>`
/** A Tuscan cypress, 12 wide and 44 tall: a slim green flame. */
const CYPRESS = `<g id="cypress"><rect x="-1.500" y="-4" width="3" height="6" rx="1.500" fill="${C.trunk}"/><path d="M0 -44Q7 -30 6 -12Q5 -2 0 -2Q-5 -2 -6 -12Q-7 -30 0 -44Z" fill="${C.cypress[0]}"/><path d="M0 -44Q7 -30 6 -12Q5 -2 0 -2Q3 -20 0 -44Z" fill="${C.cypress[1]}"/></g>`
/** An olive tree, 34 wide: a twisty trunk and a silvery crown with a few olives. */
const OLIVE = `<g id="olive"><path d="M-3 12Q-1 4 -5 -2L-1 -3Q1 3 3 -1L6 0Q2 6 3 12Z" fill="${C.trunk}"/><ellipse cy="-9" rx="17" ry="11" fill="${C.olive[1]}"/><ellipse cx="-2" cy="-10.500" rx="14.500" ry="9.500" fill="${C.olive[0]}"/><ellipse cx="-7" cy="-14" rx="5.500" ry="3.200" fill="${C.olive[2]}"/><circle cx="6" cy="-6" r="2" fill="#7c8f4e"/><circle cx="-4" cy="-4" r="2" fill="#7c8f4e"/><circle cx="10" cy="-11" r="1.800" fill="#7c8f4e"/></g>`
/** A lemon tree, 30 wide: a round crown hung with lemons. */
const LEMON = `<g id="lemon"><rect x="-2" y="4" width="4" height="9" rx="2" fill="${C.trunk}"/><circle cy="-4" r="13" fill="${C.tree[1]}"/><circle cx="-1.500" cy="-5.500" r="11" fill="${C.tree[0]}"/><circle cx="-5" cy="-10" r="3.500" fill="${C.tree[2]}"/>${[[5, -9], [-6, -1], [7, 1], [0, -14], [-9, -8]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="2.300" fill="${C.lemon}"/>`).join('')}</g>`
/** A trullo of Puglia, 30 wide: a round white house under a grey stone cone with a white tip. */
const TRULLO = `<g id="trullo"><ellipse cx="2" cy="1" rx="18" ry="3.500" fill="${C.shadow}" opacity="0.13"/><path d="M-13 0V-14H13V0Q0 3 -13 0Z" fill="${C.trullo[0]}"/><path d="M5 -14H13V0Q9 1.500 5 2Z" fill="${C.trullo[1]}"/><path d="M-15 -13Q-8 -34 0 -38Q8 -34 15 -13Q0 -9 -15 -13Z" fill="${C.trullo[2]}"/><path d="M0 -38Q8 -34 15 -13Q10 -11.500 5 -11Q6 -26 0 -38Z" fill="${C.trullo[3]}"/><circle cy="-40" r="3" fill="#fff"/><rect x="-3.500" y="-8" width="7" height="8" rx="3" fill="${C.trullo[3]}"/></g>`
/** A pink flamingo of Sardinia's lagoons, 20 tall. */
const FLAMINGO = `<g id="flamingo"><path d="M-1 0V-9M2 0V-9" fill="none" stroke="#e7699c" stroke-width="1.400" stroke-linecap="round"/><ellipse cx="0" cy="-12" rx="7" ry="4.500" fill="#ff8fb8"/><path d="M4 -13Q8 -16 6 -22Q5 -27 8.500 -27.500" fill="none" stroke="#ff8fb8" stroke-width="2.400" stroke-linecap="round"/><path d="M8 -28.500L12 -27L9 -25.500Z" fill="#2b2330"/><path d="M-7 -12Q-3 -15 2 -13Q-2 -9 -7 -12Z" fill="#e7699c"/></g>`
const wave = ([x, y], s = 1) => `<path d="M-24 0q12 -12 24 0t24 0" transform="translate(${r5(x)} ${r5(y)}) scale(${s})"/>`

// ---- Where things are ----
/** The places she flies to, on their real spots. */
const VENICE = at([12.33, 45.44])
const ROME = at([12.49, 41.89])
const NAPLES = at([14.25, 40.85])
const ETNA = at([15.0, 37.75])
/**
 * Their pins, standing on their places like China's. A pin is an eighth of the map wide (Place.tsx), and two of the
 * six are in Rome, so those two lean apart until they just touch over the city: the Colosseum's toward the sea, the
 * Trevi Fountain's inland. Venice's sits a little south of the city, still over it, so on a sideways phone the
 * shell's top buttons don't cover it.
 */
const PINS = {
  venice: off(VENICE, 14, 48),
  colosseum: off(ROME, -46, 38),
  trevi: off(ROME, 48, -46),
  pizzeria: NAPLES,
  olives: at([16.45, 41.05]),
  etna: ETNA,
}
/** Alberobello's trulli, a little down the heel from the olive grove's pin so they show beside it. */
const TRULLI = at([17.62, 40.55])
/** The boot's toe: kick! */
const TOE = at([16.05, 38.65])
const clearOfPins = (p, by) => Object.values(PINS).every((pin) => dist(pin, p) > by)

// The Alps: a range of snowy peaks along the arc of the border, from the Maritime Alps up past Mont Blanc and round to
// the Julian Alps, big and small in turn so they overlap like a real range.
const ALPS_SPINE = fine([[7.2, 44.2], [7.05, 44.75], [7.0, 45.3], [7.05, 45.78], [7.75, 45.98], [8.5, 46.22], [9.3, 46.32], [10.0, 46.36], [10.7, 46.52], [11.4, 46.66], [12.1, 46.6], [12.8, 46.5], [13.45, 46.36]].map(at), 8)
const SIZES = [64, 50, 76, 56, 84, 60, 72, 52, 80, 58, 70]
const peaks = along(ALPS_SPINE, 54, 10)
  .map(({ p }, i) => ({ p: off(p, 0, 26), w: SIZES[i % SIZES.length] }))
  .sort((a, b) => a.p[1] - b.p[1])

// The Apennines: soft green hills down the boot's middle, clear of the pins and of what stands near them.
const hills = [
  [9.6, 44.45, 70],
  [10.75, 44.15, 80],
  [12.0, 43.55, 74],
  [13.05, 42.8, 84],
  [13.95, 42.05, 70],
  [15.0, 41.3, 76],
  [15.85, 40.55, 64],
  [16.2, 39.55, 70],
  [16.35, 38.85, 54],
  [9.2, 40.2, 70],
  [9.15, 39.65, 50],
  [14.2, 37.65, 56],
]
  .map(([lon, lat, w]) => ({ p: at([lon, lat]), w }))
  .filter(({ p, w }) => clearOfPins(p, 70 + w * 0.4))
  .sort((a, b) => a.p[1] - b.p[1])

// The farmland of the Po's plain: a patchwork of little slanted fields in butter and soft greens, with gaps of meadow.
const fields = []
for (let row = 0; row < 14; row++) {
  for (let col = 0; col < 30; col++) {
    const p = [150 + col * 22 + (row % 2) * 11, 140 + row * 15]
    if (rnd() < 0.34 || !isPlain(p) || toCoast(p) < 14 || toLine(p, PO) < 12 || !clearOfPins(p, 64)) continue
    if (![[0, 9], [0, -9], [13, 0], [-13, 0]].every(([dx, dy]) => isPlain(off(p, dx, dy)))) continue
    fields.push({ p, k: Math.floor(rnd() * 4) })
  }
}

// Trees, a few of each kind where they grow: cypresses on Tuscany's hills, round trees in the green middle, lemons on
// Sicily, olives and trulli in Puglia, a few on Sardinia.
const standing = []
const stand = (id, lonlat, k = 1, flip = false) => standing.push({ id, p: at(lonlat), k, flip })
for (const [lon, lat] of [[11.05, 43.35], [11.18, 43.32], [11.31, 43.29], [11.6, 43.05], [11.72, 43.02]]) stand('cypress', [lon, lat], 0.95)
for (const [lon, lat, k] of [[10.4, 43.8, 1], [12.75, 42.4, 0.9], [11.8, 42.6, 1], [12.6, 43.15, 0.85], [14.75, 40.35, 0.9], [16.05, 39.15, 1], [8.75, 40.75, 1], [9.5, 40.9, 0.85], [9.6, 39.75, 0.9]]) stand('tree', [lon, lat], k)
for (const [lon, lat, k] of [[13.0, 37.95, 1], [13.6, 38.0, 0.9], [14.5, 38.05, 0.95], [15.05, 37.2, 0.9]]) stand('lemon', [lon, lat], k)
for (const [lon, lat, k] of [[16.15, 41.35, 1], [16.6, 41.0, 0.9], [17.65, 40.55, 1], [18.1, 40.25, 0.9], [15.65, 41.55, 0.85]]) stand('olive', [lon, lat], k)
for (const [dx, dy, k] of [[-24, 4, 0.9], [4, -6, 1.05], [28, 6, 0.85]]) standing.push({ id: 'trullo', p: off(TRULLI, dx, dy), k, flip: false })
for (const [dx, dy] of [[-10, 0], [8, 4]]) standing.push({ id: 'flamingo', p: off(at([9.05, 39.27]), dx, dy), k: 1, flip: dx > 0 })
/** A thing stands clear of the pins, on the land, and off the hills' slopes. */
const things = standing.filter(({ p }) => clearOfPins(p, 86) && inItaly(p) && hills.every((h) => Math.hypot(h.p[0] - p[0], (h.p[1] - 14 - p[1]) * 1.6) > h.w * 0.62))

// A quiet hint of the neighbours' hills, and of the Alps going on over the border.
const ghosts = [[6.0, 44.6, 1.2], [5.0, 43.9, 1], [5.3, 45.9, 1.1], [8.6, 46.9, 1.2], [10.0, 47.2, 1], [13.9, 46.8, 1.1], [15.0, 45.95, 0.9], [16.4, 45.3, 1], [18.6, 44.2, 1.2], [19.8, 42.7, 1.1], [20.6, 41.2, 1.2], [21.0, 39.6, 1], [9.6, 36.6, 1], [9.0, 42.1, 0.7]]
  .map(([lon, lat, k]) => ({ p: at([lon, lat]), k }))
  .filter(({ p }) => NEIGHBOURS.some((r) => inside(r, p)))

// Where the toe's kick and the marmot happen (map units).
const SPOTS = {
  /** The boot's toe: kick! */
  toe: TOE,
  /** Up in the Alps, when she taps a peak over the border: a marmot pops out of the snow there. */
  marmot: at([9.6, 46.05]),
}
const OLIVE_TREES = things.filter((t) => t.id === 'olive').map((t) => off(t.p, 0, -10 * t.k))

// ---- The picture ----
const italyPaths = ITALY.map((r) => `<path d="${softRing(r.length > 40 ? dense(r, 16) : r)}"/>`).join('')
const nearPaths = NEIGHBOURS.map((r) => `<path d="${softRing(dense(r, 40))}"/>`).join('')
const FIELD = ['M-9 -5.500L10 -7L9 5.500L-10 7Z', 'M-10 -6.500L9 -5L10 6.500L-9 5Z', 'M-8 -7L11 -5.500L8 6.500L-10 5Z']
const scallops = (line, r, step) => {
  const out = []
  for (let i = 0; i < line.length; i += step) out.push(`<circle cx="${r5(line[i][0])}" cy="${r5(line[i][1])}" r="${r}"/>`)
  return out.join('')
}
const footLine = fine(ALPS_FOOT.map(at), 6)
const plainLine = fine(PLAIN_EDGE.map(at), 6)

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">
  <title>Lupa's map of Italy: the Alps, the Po, the boot, the olive groves, Sicily and Sardinia</title>
  <defs>
    <linearGradient id="sea" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="${C.sea[0]}"/><stop offset="1" stop-color="${C.sea[1]}"/></linearGradient>
    <g id="italy">${italyPaths}</g>
    <g id="near">${nearPaths}</g>
    <linearGradient id="land" gradientUnits="userSpaceOnUse" x1="0" y1="150" x2="0" y2="950"><stop offset="0" stop-color="${C.land[0]}"/><stop offset="1" stop-color="${C.land[1]}"/></linearGradient>
    <clipPath id="in">${italyPaths}</clipPath>
    ${PEAK}
    ${HILL}
    ${TREE}
    ${CYPRESS}
    ${OLIVE}
    ${LEMON}
    ${TRULLO}
    ${FLAMINGO}
  </defs>
  <!-- the sea -->
  <rect width="${W}" height="${H}" fill="url(#sea)"/>
  <!-- pale shallows along every shore; the neighbours, quiet -->
  <g fill="none" stroke="${C.shallows}" stroke-linejoin="round">
    <g stroke-width="46" opacity="0.4"><use href="#near"/><use href="#italy"/></g>
    <g stroke-width="20" opacity="0.5"><use href="#near"/><use href="#italy"/></g>
  </g>
  <!-- north of the Adriatic it is all land: one cream band under the neighbours closes the slivers between them -->
  <rect width="${W}" height="${r5(at([0, 46.3])[1])}" fill="${C.near}"/>
  <use href="#near" fill="${C.near}" stroke="${C.near}" stroke-width="3" stroke-linejoin="round"/>
  <g fill="${C.ghost}">${ghosts.map(({ p, k }) => `<path d="M-40 6Q-18 -16 0 -16Q22 -14 40 6Q0 0 -40 6Z" transform="translate(${P(p)}) scale(${k})"/>`).join('')}</g>
  <!-- Italy: a soft shadow, a white rim, then the land -->
  <use href="#italy" transform="translate(5 9)" fill="${C.shadow}" opacity="0.16"/>
  <use href="#italy" fill="#fff" stroke="#fff" stroke-width="13" stroke-linejoin="round"/>
  <g clip-path="url(#in)">
    <rect width="${W}" height="${H}" fill="url(#land)"/>
    <!-- sunny glades in the green -->
    <g fill="${C.glade}">${[[11.6, 43.0, 1.2], [13.4, 42.2, 1], [15.6, 40.9, 1.1], [16.6, 39.0, 0.8], [9.0, 40.2, 1], [14.0, 37.4, 1.1], [17.6, 40.5, 0.8]].map(([lon, lat, k]) => `<ellipse cx="${r5(at([lon, lat])[0])}" cy="${r5(at([lon, lat])[1])}" rx="${r5(60 * k)}" ry="${r5(30 * k)}" transform="rotate(-28 ${P(at([lon, lat]))})"/>`).join('')}</g>
    <!-- the Po's plain and its fields -->
    <path d="${softRing(PLAIN)}" fill="${C.plain}"/>
    <g fill="${C.plain}">${scallops(plainLine, 13, 3)}</g>
    ${fields.map(({ p, k }, i) => `<path d="${FIELD[i % 3]}" transform="translate(${P(p)})" fill="${C.field[k]}"/>`).join('')}
    <!-- the Alps -->
    <path d="${softRing(ALPS)}" fill="${C.alps}"/>
    <g fill="${C.alps}">${scallops(footLine, 15, 3)}</g>
    <!-- the rivers -->
    <g fill="none" stroke="${C.water[0]}" stroke-linecap="round" stroke-linejoin="round"><path d="${smooth(PO)}" stroke-width="7.500"/></g>
    <path d="${smooth(PO)}" fill="none" stroke="${C.water[1]}" stroke-width="2.500" stroke-linecap="round" stroke-dasharray="10 30" opacity="0.9"/>
  </g>
  <!-- the Alps' snowy peaks, far ones first -->
  ${peaks.map(({ p, w }) => put('peak', p, w / 100)).join('\n  ')}
  <!-- the Apennines' green hills -->
  ${hills.map(({ p, w }) => put('hill', p, w / 100)).join('\n  ')}
  <!-- trees, trulli and flamingos, far ones first -->
  ${things.sort((a, b) => a.p[1] - b.p[1]).map(({ id, p, k, flip }) => put(id, p, k, flip)).join('\n  ')}
  <!-- the sea: little waves -->
  <g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.85">
    ${[[60, 610], [190, 760], [330, 470], [140, 400], [380, 860], [560, 760], [980, 660], [1080, 820], [760, 330], [930, 470], [1130, 560], [880, 960], [60, 860]].filter((p) => !onLand(p) && toCoast(p) > 30 && NEIGHBOURS.every((r) => toLine(p, r, true) > 26) && clearOfPins(p, 90)).map((p, i) => wave(p, 0.8 + (i % 3) * 0.15)).join('\n    ')}
  </g>
${process.argv.includes('--pins') ? `<g fill="#ffc83d" fill-opacity="0.3" stroke="#fff" stroke-width="4">${Object.values(PINS).map((p) => `<circle cx="${r5(p[0])}" cy="${r5(p[1])}" r="72"/>`).join('')}</g><g fill="none" stroke="#ff4f9a" stroke-width="3" stroke-dasharray="8 8">${Object.values(PINS).map((p) => `<circle cx="${r5(p[0])}" cy="${r5(p[1])}" r="76"/>`).join('')}</g>` : ''}
</svg>
`
await writeFile(OUT, svg)
if (outAt < 0) await sharp(Buffer.from(svg), { density: 144 }).resize(1875).webp({ quality: 88 }).toFile(OUT.replace(/\.svg$/, '.webp'))

const pct = ([x, y]) => `[${((x / W) * 100).toFixed(1)}, ${((y / H) * 100).toFixed(1)}]`
const xy = ([x, y]) => `[${Math.round(x)}, ${Math.round(y)}]`
const pts = (ring) => `[${ring.map(xy).join(', ')}]`
if (outAt < 0) {
  const land = `// Where things are on Lupa's map of Italy (assets/scene-italy-map.svg). Written by scripts/italy-map.mjs together with
// the picture, so the two can't drift apart: don't edit it by hand, change the script and run it again.

export type Pt = readonly [x: number, y: number]

/** The picture's size in map units. */
export const MAP_W = ${W}
export const MAP_H = ${H}

/** The six pins, in % of the map: on their real places (Rome's two leaning apart). */
export const PINS = {
${Object.entries(PINS).map(([id, p]) => `  ${id}: ${pct(p)},`).join('\n')}
} as const

/** Italy's land: the mainland, Sicily and Sardinia, in map units. */
// prettier-ignore
export const ITALY: Pt[][] = [${[MAINLAND, SICILY, SARDINIA].map((r) => pts(thinRing(r, 2.5))).join(', ')}]
/** The neighbours' land (anything else is sea). */
// prettier-ignore
export const NEIGHBOURS: Pt[][] = [${NEIGHBOURS.map((r) => pts(thinRing(r, 4))).join(', ')}]
/** The Alps: everything above their foot (on Italy's land), and the snowy peaks, which stand up over the border too ([x, y, reach]). */
// prettier-ignore
export const ALPS: Pt[] = ${pts(thinRing(ALPS, 2.5))}
// prettier-ignore
export const PEAKS: (readonly [number, number, number])[] = [${peaks.map(({ p, w }) => `[${Math.round(p[0])}, ${Math.round(p[1] - w * 0.42)}, ${Math.round(w * 0.45)}]`).join(', ')}]

/** Where the toe's kick and the marmot happen, in map units. */
export const SPOTS = { ${Object.entries(SPOTS).map(([id, p]) => `${id}: ${xy(p)}`).join(', ')} } as const
/** How far from the toe a tap still counts as kicking it. */
export const TOE_REACH = 40
/** The olive trees' crowns in Puglia: tap near one and olives drop off it. */
// prettier-ignore
export const OLIVE_TREES: Pt[] = [${OLIVE_TREES.map(xy).join(', ')}]
export const OLIVE_REACH = 64
`
  await writeFile(LAND, land)
}

console.log(`${path.relative(root, OUT)}: ${(svg.length / 1024).toFixed(1)} KB, ${peaks.length} peaks, ${hills.length} hills, ${things.length} trees and things, ${fields.length} fields, ${NEIGHBOURS.length} neighbour shapes`)
console.log('pins (% of the map):', Object.entries(PINS).map(([id, p]) => `${id} ${pct(p)}`).join(', '))
console.log('spots:', Object.entries(SPOTS).map(([id, p]) => `${id} ${xy(p)}`).join(', '))
