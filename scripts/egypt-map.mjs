// Draws Miu's map of Egypt, the picture on Egypt's hub, and says where things are on it:
//   src/world/places/egypt/assets/scene-egypt-map.svg   the picture
//   src/world/places/egypt/assets/scene-egypt-map.webp  the same picture as pixels, which is what the hub shows (a big
//                                                       SVG under bobbing pins is drawn again every frame)
//   src/world/places/egypt/mapLand.ts                   the pins' spots, the shapes her taps are tested against, the surprises' spots
//   node scripts/egypt-map.mjs            writes all three
//   node scripts/egypt-map.mjs --out f    writes only the picture, somewhere else, to look at it first
// Egypt's outline, its neighbours, the Nile with its two arms in the delta, Lake Nasser and the Suez Canal are the real
// ones, from Natural Earth 1:50m (scripts/lib/map-draw.mjs). Never traced from a generated picture. Everything else is
// drawn here by hand in the shelf's look (src/world/shelf/STYLE.md): flat tones, no outlines, light from the top
// left. What she sees is what Egypt is: a green ribbon of farms along one river through a sea of sand, the pyramids
// and the Sphinx at Giza, oases in the Western Desert, rocky hills along the Red Sea and coral in it.
// No temples (AGENTS.md, rule 8): Luxor gets a tomb door in the cliffs, not Karnak; Abu Simbel is left out.
// Change the drawing here and run it again; don't edit the SVG.
import { writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import { along, clipRing, dist, inside, P, r5, root, smooth, softRing, source, thin, thinRing, toLine } from './lib/map-draw.mjs'

const outAt = process.argv.indexOf('--out')
const OUT = outAt > 0 ? process.argv[outAt + 1] : path.join(root, 'src/world/places/egypt/assets/scene-egypt-map.svg')
const LAND = path.join(root, 'src/world/places/egypt/mapLand.ts')

// ---- The map's box: 1250 x 1000, Egypt filling its height with the Mediterranean above it. ----
const W = 1250
const H = 1000
/** Map units per degree of latitude; longitudes shrink by the cosine of Egypt's middle latitude. */
const K = 88
const SQUEEZE = Math.cos((27 * Math.PI) / 180)
const ORIGIN = { lon: 24.7, lat: 31.65, x: 132, y: 122 }
/** [longitude, latitude] to the map. */
const at = ([lon, lat]) => [ORIGIN.x + (lon - ORIGIN.lon) * SQUEEZE * K, ORIGIN.y + (ORIGIN.lat - lat) * K]
const off = ([x, y], dx, dy) => [x + dx, y + dy]
/** A ring as a line that ends where it began. */
const closed = (ring) => [...ring, ring[0]]
/** A ring with a point at least every `step` units, so softRing rounds only the corners of a long straight border, not the whole border. */
const dense = (ring, step = 22) =>
  ring.flatMap((p, i) => {
    const q = ring[(i + 1) % ring.length]
    const n = Math.max(1, Math.ceil(dist(p, q) / step))
    return Array.from({ length: n }, (_, k) => [p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n])
  })

/** The same wobble every run. */
let seed = 23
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
const EGYPT = thinRing(ringsOf('EGY')[0], 1)
const VIEW = [-40, -40, W + 40, H + 40]
/** Libya, Sudan and, across Sinai's border and the Red Sea, Israel, Gaza, Jordan and Saudi Arabia: all one quiet cream. */
const NEIGHBOURS = ['LBY', 'SDN', 'ISR', 'PSX', 'JOR', 'SAU'].flatMap((code) =>
  ringsOf(code)
    .map((r) => clipRing(r.slice(0, -1), ...VIEW))
    .filter((r) => r.length > 3)
    .map((r) => thinRing(r, 2))
    .filter((r) => r.length > 3),
)

const riverData = await source('ne_50m_rivers_lake_centerlines')
const river = (name) =>
  riverData.features
    .filter((f) => f.properties.name === name && f.geometry)
    .flatMap((f) => (f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates))
    .map((line) => line.map(at).filter(([x, y]) => x > -60 && x < W + 60 && y > -60 && y < H + 60))
    .filter((line) => line.length > 1)
    .map((line) => thin(line, 1.2))
const inEgypt = (p) => inside(EGYPT, p)
/** The Nile from Aswan to Cairo, south to north (the part of it in Egypt that isn't Lake Nasser). */
const nileLines = river('Nile')
const NILE = nileLines.filter((l) => l.every(inEgypt)).sort((a, b) => b.length - a.length)[0]
/** The Nile in Sudan and under Lake Nasser: drawn pale outside Egypt. */
const NILE_SOUTH = nileLines.filter((l) => l !== NILE)
const ARMS = [...river('Rosetta Branch'), ...river('Damietta Branch')]
const CANAL = river('Suez Canal')
const lakes = await source('ne_50m_lakes')
const NASSER = thinRing(lakes.features.find((f) => f.properties.name === 'Lake Nasser').geometry.coordinates[0].map(at), 0.7)

// ---- Egypt's parts ----
/** The delta: the green fan between the Nile's two arms, from Cairo to the sea. */
const DELTA = [[31.2, 29.98], [30.75, 30.45], [30.2, 30.95], [29.85, 31.15], [30.3, 31.7], [31.1, 31.9], [31.9, 31.8], [32.35, 31.4], [32.2, 30.9], [31.75, 30.4]].map(at)
/** How far from the river the farms reach (map units): much wider than the real ribbon, which would be a hair. */
const VALLEY = 21
const GIZA = at([31.13, 29.98])
const CAIRO = at([31.24, 30.04])
/** The pyramids stand out on the plateau west of the river, bigger than life and a little apart from the city. */
const PYRAMIDS = off(GIZA, -112, 28)
const SPHINX = off(PYRAMIDS, -82, 76)
const ALEXANDRIA = at([29.9, 31.2])
/** The west bank at Luxor: the Valley of the Kings, where the boy king's tomb and his gold mask were found. */
const TOMB = off(at([32.6, 25.74]), -46, 0)
const ASWAN = at([32.9, 24.09])
/** Halfway down the river, where papyrus grows on the bank. */
const PAPYRUS = at([30.8, 27.78])
/** Two oases of the Western Desert, on their real spots: Siwa and Dakhla. */
const OASES = [
  { p: at([25.52, 29.2]), k: 1.15 },
  { p: at([28.6, 25.5]), k: 1 },
]
/** The White Desert (drawn a little west of where it is, clear of the Sphinx's pin): chalk rocks the wind carved into mushrooms. */
const CAMELS = at([25.75, 25.55])
const CHALK = at([26.5, 27.72])

const isGreen = (p) => inEgypt(p) && (inside(DELTA, p) || toLine(p, NILE) < VALLEY || ARMS.some((l) => toLine(p, l) < VALLEY - 4))
const toWater = (p) => Math.min(toLine(p, NILE), ...ARMS.map((l) => toLine(p, l)), toLine(p, NASSER, true))

// ---- Colors (the shelf's palette) ----
const C = {
  sea: ['#86d0fb', '#5cb5ee'],
  shallows: '#c9e9ff',
  near: '#fdf6e7',
  ghost: '#f5ebd2',
  sand: ['#f8d998', '#eec27e', '#fbe6b4'],
  dune: ['#fdecc0', '#eec07c'],
  swoosh: '#fbe3ad',
  rocky: '#f4c690',
  hill: ['#efa98d', '#d58670', '#f9cbb4'],
  gold: ['#ffcf5c', '#eba545', '#ffe39a'],
  stone: ['#eebf7c', '#d49e60', '#fbdcab'],
  green: '#b2e39c',
  field: ['#8fd386', '#d9f0a8', '#74c48a'],
  palm: ['#55b97a', '#3e9e78', '#8adb9a'],
  trunk: '#b17d56',
  water: ['#3fc1cf', '#8fe3ea'],
  reef: ['#8fe6ea', '#c9f6f4'],
  coral: ['#ff9fc0', '#ffc27a', '#ffffff'],
  chalk: ['#fffaf0', '#e4ddf6'],
  camel: ['#d9a36c', '#b98250'],
  shadow: '#4b3a8c',
  ink: '#2b2330',
}

// ---- Little drawings, each around its own middle ----
const PALM = `<g id="palm"><path d="M-3 22Q-6 6 1 -6L5 -5Q0 7 4 22Z" fill="${C.trunk}"/>${[
  [-158, 1],
  [-112, 0],
  [-68, 1],
  [-22, 0],
  [24, 1],
  [-200, 0],
]
  .map(([a, k]) => `<path d="M0 0Q12 -9 25 0Q12 3 0 0Z" transform="translate(2 -7) rotate(${a})" fill="${C.palm[k]}"/>`)
  .join('')}<circle cx="2" cy="-7" r="3.5" fill="${C.palm[2]}"/></g>`
/** A pyramid, 100 wide and 76 tall, standing on its foot's middle: its shadow on the sand, the sunny face, the shaded face, the light along its edge. */
const PYRAMID = `<g id="pyramid"><path d="M-50 0L62 14L92 4L50 0Z" fill="${C.shadow}" opacity="0.13"/><path d="M-50 0L4 -76L18 6Z" fill="${C.gold[0]}"/><path d="M4 -76L50 0L18 6Z" fill="${C.gold[1]}"/><path d="M-50 0L4 -76L-2 -62L-36 -2Z" fill="${C.gold[2]}"/></g>`
/** A dune, 120 wide: the sunny slope and the shaded one behind its crest. */
const DUNE = `<g id="dune"><path d="M-60 12Q-30 -22 2 -24Q36 -20 60 12Q0 2 -60 12Z" fill="${C.dune[0]}"/><path d="M2 -24Q36 -20 60 12Q34 6 12 5Q20 -10 2 -24Z" fill="${C.dune[1]}"/></g>`
/** A rocky hill of the Red Sea's shore, 100 wide: the body, its shaded face, the light on its shoulder. */
const HILL = `<g id="hill"><path d="M-50 0L-22 -40Q-16 -48 -9 -41L-2 -52Q5 -62 12 -52L50 0Q0 11 -50 0Z" fill="${C.hill[0]}"/><path d="M12 -52L50 0Q32 5 16 5.500L20 -22L6 -34Q5 -62 12 -52Z" fill="${C.hill[1]}"/><path d="M-22 -40Q-16 -48 -9 -41L-16 -24L-30 -16Z" fill="${C.hill[2]}"/></g>`
/** A chalk rock of the White Desert, 30 wide: a mushroom the wind made. */
const ROCK = `<g id="rock"><ellipse cx="3" cy="1" rx="17" ry="3.5" fill="${C.shadow}" opacity="0.12"/><path d="M-5 0Q-3 -9 -6 -14H7Q4 -8 6 0Z" fill="${C.chalk[1]}"/><path d="M-15 -14Q-14 -27 0 -28Q14 -27 15 -14Q0 -10 -15 -14Z" fill="${C.chalk[0]}"/><path d="M4 -27.500Q14 -25 15 -14Q10 -12.500 5 -12Q9 -20 4 -27.500Z" fill="${C.chalk[1]}"/></g>`
/** A camel, 44 wide, walking right, on its feet's middle. */
const CAMEL = `<g id="camel"><ellipse cx="1" cy="1" rx="22" ry="3.500" fill="${C.shadow}" opacity="0.13"/><path d="M-13 -14V0M-6 -14V0M7 -14V0M13 -14V0" fill="none" stroke="${C.camel[1]}" stroke-width="3.500" stroke-linecap="round"/><path d="M-17 -15Q-18 -24 -10 -25Q-6 -36 0 -27Q5 -37 10 -26Q16 -24 15 -15Q0 -9 -17 -15Z" fill="${C.camel[0]}"/><path d="M12 -19Q17 -23 17 -34Q17 -39 23 -39Q28 -38 27 -34Q26 -31 21.500 -31.500Q22 -22 15 -15Z" fill="${C.camel[0]}"/><path d="M-9 -25Q-6 -36 0 -27Q5 -37 10 -26Q0 -20 -9 -25Z" fill="#ff8fb8"/><path d="M-17 -17Q-21 -14 -20 -8" fill="none" stroke="${C.camel[1]}" stroke-width="2.500" stroke-linecap="round"/><circle cx="22.500" cy="-36" r="1.400" fill="${C.ink}"/></g>`
/** A felucca, 40 long: the Nile's sailing boat with its one tall slanted sail. */
const FELUCCA = `<g id="felucca"><ellipse cx="0" cy="5" rx="23" ry="3.500" fill="#fff" opacity="0.6"/><path d="M-19 -3Q0 2 20 -4Q17 5 9 5H-11Q-17 4 -19 -3Z" fill="${C.trunk}"/><path d="M-4 -4L-9 -40Q14 -28 17 -6Z" fill="#fff"/><path d="M-4 -4L-9 -40Q0 -22 -4 -4Z" fill="${C.chalk[1]}"/><path d="M-9 -40l7 -5l-2 7Z" fill="#ff4f9a"/></g>`
/** A clump of papyrus, 40 wide: tall stalks with a green fan on each. */
const PAPYRUS_ART = `<g id="papyrus">${[[-12, -26, -14], [0, -36, 0], [12, -28, 14], [-5, -18, -24], [7, -19, 26]]
  .map(([x, y, a], i) => `<path d="M${x * 0.3} 6Q${x * 0.5} ${y * 0.5} ${x} ${y}" fill="none" stroke="${C.palm[1]}" stroke-width="2.500" stroke-linecap="round"/><path d="M0 0L-9 -9Q0 -14 9 -9Z" transform="translate(${x} ${y}) rotate(${a})" fill="${C.palm[i % 2 ? 0 : 2]}"/>`)
  .join('')}</g>`
const wave = ([x, y], s = 1) => `<path d="M-24 0q12 -12 24 0t24 0" transform="translate(${r5(x)} ${r5(y)}) scale(${s})"/>`
const use = (id, [x, y], k = 1, flip = false) => `<use href="#${id}" transform="translate(${r5(x)} ${r5(y)}) scale(${flip ? -k : k} ${k})"/>`

// ---- Where things go ----
/** The places she flies to, on their real spots. */
const PLACES = {
  pyramid: GIZA,
  passage: at([32.6, 25.74]), // the Valley of the Kings
  sphinx: GIZA,
  nile: ASWAN, // where the feluccas sail
  scribe: PAPYRUS,
  market: CAIRO,
}
/**
 * Their pins. A pin is an eighth of the map wide on an iPad and nearly a fifth on a phone, and three of the six
 * places are in the same city, so each pin stands beside its place where it hides nothing: the pyramids' and the
 * Sphinx's out in the desert, the market's east of Cairo, the scribe's and the tomb's on either side of the river.
 */
const PINS = {
  pyramid: off(PYRAMIDS, -186, -66),
  passage: off(PLACES.passage, -182, -4),
  sphinx: off(PYRAMIDS, -118, 196),
  nile: off(ASWAN, 6, 30),
  scribe: off(PAPYRUS, 132, 6),
  market: off(CAIRO, 150, -42),
}
const clearOfPins = (p, by) => Object.values(PINS).every((pin) => dist(pin, p) > by)

// The Red Sea Hills down the east coast, and Sinai's mountains: far ones first.
const hills = []
const tryHill = (p, w) => {
  const foot = [[-w * 0.5, 0], [w * 0.5, 0], [0, -w * 0.6], [0, w * 0.1]].every(([dx, dy]) => inEgypt([p[0] + dx, p[1] + dy]) && toLine([p[0] + dx, p[1] + dy], EGYPT, true) > 5)
  if (!foot || !clearOfPins([p[0], p[1] - w * 0.25], 84 + w * 0.3) || toWater(p) < VALLEY + w * 0.5) return
  if (hills.some((o) => Math.hypot(o.p[0] - p[0], (o.p[1] - p[1]) * 1.6) < (o.w + w) * 0.42)) return
  hills.push({ p, w })
}
for (const [lon, lat, w] of [[32.25, 29.1, 52], [32.6, 28.25, 62], [33.05, 27.35, 56], [33.55, 26.5, 66], [34.05, 25.6, 58], [34.5, 24.75, 68], [34.95, 23.9, 56], [35.45, 23.1, 62], [35.9, 22.5, 50], [33.9, 25.0, 44], [34.6, 23.4, 46], [33.95, 28.65, 64], [34.3, 29.15, 50], [33.55, 29.0, 46], [33.4, 29.75, 40]]) tryHill(at([lon, lat]), w)
hills.sort((a, b) => a.p[1] - b.p[1])

// Palms on both banks of the river and round the delta, clear of the pins and of what stands by the water.
/** The feluccas on the river. */
const FELUCCAS = [off(at([31.0, 28.75]), -3, 4), off(at([32.72, 25.05]), 0, 6)]
const KEEP_CLEAR = [
  [PYRAMIDS, 120],
  [SPHINX, 70],
  [CAIRO, 60],
  [TOMB, 58],
  [PAPYRUS, 62],
  [ALEXANDRIA, 34],
  ...FELUCCAS.map((p) => [p, 26]),
]
const roomy = (p, extra = 0) => KEEP_CLEAR.every(([q, r]) => dist(p, q) > r + extra)
const palms = []
const tryPalm = (p, k) => {
  if (!inEgypt(p) || toLine(p, EGYPT, true) < 12 || !clearOfPins(p, 96) || !roomy(p) || inside(NASSER, p) || toLine(p, NASSER, true) < 10) return
  if (palms.some((q) => dist(q.p, p) < 36)) return
  palms.push({ p, k })
}
along(NILE, 47, 24).forEach(({ p, dir }, i) => {
  const side = i % 2 ? 1 : -1
  tryPalm([p[0] + Math.cos(dir + (Math.PI / 2) * side) * (VALLEY + 3), p[1] + Math.sin(dir + (Math.PI / 2) * side) * (VALLEY + 3) + 8], 0.95 + (i % 3) * 0.12)
})
for (const [lon, lat] of [[30.3, 31.0], [31.25, 31.38], [31.95, 31.05]]) tryPalm(at([lon, lat]), 0.72)
palms.sort((a, b) => a.p[1] - b.p[1])

// The delta's fields: a patchwork of little slanted plots in three greens, clear of the water.
const fields = []
for (let row = 0; row < 12; row++) {
  for (let gx = 520; gx < 760; gx += 23) {
    const gy = 112 + row * 17
    const p = [gx + (row % 2) * 11.5, gy]
    if (!inside(DELTA, p) || !inEgypt(p) || toLine(p, EGYPT, true) < 11 || toLine(p, DELTA, true) < 9 || ARMS.some((l) => toLine(p, l) < 10) || dist(p, CAIRO) < 44 || palms.some((q) => dist(off(q.p, 0, 8), p) < 16)) continue
    fields.push({ p, k: Math.floor(rnd() * 3) })
  }
}

// The Western Desert: dunes in loose rows (the Great Sand Sea runs north to south), clear of everything else.
const dunes = []
for (const [lon, lat, k] of [[25.6, 28.1, 1.1], [26.6, 30.35, 0.8], [25.5, 26.6, 1.25], [26.75, 25.7, 0.9], [25.7, 24.7, 1.15], [27.3, 23.55, 1], [25.4, 22.95, 0.85], [29.2, 23.2, 0.9], [30.6, 24.1, 0.75], [28.7, 29.75, 0.8], [26.9, 28.75, 0.75], [30.75, 22.9, 0.85], [28.35, 24.5, 0.7], [29.55, 26.9, 0.7], [33.35, 30.4, 0.7], [33.6, 23.3, 0.8]]) {
  const p = at([lon, lat])
  if (!inEgypt(p) || toLine(p, EGYPT, true) < 40 * k || !clearOfPins(p, 80 + 50 * k) || !roomy(p, 50)) continue
  dunes.push({ p, k })
}
// Ripples in the sand between them: short pale strokes.
const ripples = []
for (let i = 0; i < 2600 && ripples.length < 30; i++) {
  const p = [150 + rnd() * 900, 150 + rnd() * 800]
  if (!inEgypt(p) || toLine(p, EGYPT, true) < 30 || isGreen(p) || toWater(p) < VALLEY + 26 || !clearOfPins(p, 100) || !roomy(p, 30)) continue
  if (ripples.some((q) => dist(q, p) < 92) || dunes.some((d) => dist(d.p, p) < 78 * d.k) || hills.some((h) => dist(h.p, p) < h.w) || OASES.some((o) => dist(o.p, p) < 70) || dist(p, CHALK) < 70) continue
  ripples.push(p)
}

// The Red Sea's coral: pale patches along Egypt's shore with corals on them, in the sea only.
const REEF = [[33.75, 27.75], [34.15, 26.95], [34.6, 26.05], [35.05, 25.15], [35.55, 24.25], [35.95, 23.4], [34.55, 27.6], [34.75, 28.6]].map(at)
const onLand = (p) => inEgypt(p) || NEIGHBOURS.some((r) => inside(r, p))
const reefs = REEF.filter((p) => !onLand(p) && toLine(p, EGYPT, true) > 14).map((p, i) => ({ p, r: 15 + (i % 3) * 4, turn: 30 + i * 47 }))

// Where each part's little surprise happens, clear of the pins: a glint on the tallest pyramid, a fish jumps in the
// Nile, a fennec fox pops out of the sand, a dolphin leaps in the Red Sea.
const riverSpot = along(NILE, 8)
  .map((k) => k.p)
  .sort((a, b) => Math.abs(a[1] - at([0, 26.85])[1]) - Math.abs(b[1] - at([0, 26.85])[1]))[0]
const SURPRISES = {
  glint: off(PYRAMIDS, 6, -98),
  fish: riverSpot,
  fox: at([28.2, 23.35]),
  dolphin: at([35.55, 26.3]),
}

// ---- The picture ----
const egyptPath = softRing(dense(EGYPT))
const nilePath = smooth(NILE)
const armPaths = ARMS.map((l) => `<path d="${smooth(l)}"/>`).join('')
const blob = ({ p, r, turn }) => `<ellipse cx="${r5(p[0])}" cy="${r5(p[1])}" rx="${r5(r * 1.25)}" ry="${r5(r * 0.8)}" transform="rotate(${Math.round(turn)} ${r5(p[0])} ${r5(p[1])})"/>`
const ll = (pts) => softRing(pts.map(at))
const FIELD = ['M-9 -5L10 -6.500L9 5L-10 6.500Z', 'M-10 -6L9 -4.500L10 6L-9 5Z', 'M-8 -6.500L11 -5L8 6L-10 5Z']

/** An oasis: a pool in a ring of green, with palms round it. */
const oasis = ({ p, k }) => `<g transform="translate(${P(p)}) scale(${k})">
    <ellipse cx="0" cy="4" rx="40" ry="20" fill="${C.green}"/>
    <ellipse cx="-2" cy="5" rx="23" ry="10" fill="${C.water[0]}"/>
    <ellipse cx="-6" cy="3" rx="12" ry="4" fill="${C.water[1]}" opacity="0.85"/>
    <use href="#palm" transform="translate(-30 -8) scale(0.9)"/><use href="#palm" transform="translate(28 -6) scale(-1.05 1.05)"/><use href="#palm" transform="translate(4 -16) scale(0.8)"/>
    <circle cx="20" cy="15" r="6" fill="${C.field[2]}"/><circle cx="-24" cy="16" r="5" fill="${C.field[2]}"/>
  </g>`

const standing = [
  ...hills.map(({ p, w }) => ({ y: p[1], s: use('hill', p, w / 100) })),
  ...palms.map(({ p, k }, i) => ({ y: p[1] + 20, s: use('palm', p, k, i % 2 === 1) })),
].sort((a, b) => a.y - b.y)

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">
  <title>Miu's map of Egypt: the Nile through the desert, the pyramids, the oases and the Red Sea</title>
  <defs>
    <linearGradient id="sea" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="${C.sea[0]}"/><stop offset="1" stop-color="${C.sea[1]}"/></linearGradient>
    <linearGradient id="sandy" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.sand[2]}"/><stop offset="1" stop-color="${C.sand[0]}"/></linearGradient>
    <path id="egypt" d="${egyptPath}"/>
    ${PALM}
    ${PYRAMID}
    ${DUNE}
    ${HILL}
    ${ROCK}
    ${CAMEL}
    ${FELUCCA}
    ${PAPYRUS_ART}
    <g id="near">${NEIGHBOURS.map((r) => `<path d="${softRing(dense(r, 40))}"/>`).join('')}</g>
    <clipPath id="in"><use href="#egypt"/></clipPath>
  </defs>
  <!-- the Mediterranean and the Red Sea -->
  <rect width="${W}" height="${H}" fill="url(#sea)"/>
  <!-- pale shallows along every shore; the neighbours, quiet -->
  <g fill="none" stroke="${C.shallows}" stroke-linejoin="round">
    <g stroke-width="46" opacity="0.4"><use href="#near"/><use href="#egypt"/></g>
    <g stroke-width="20" opacity="0.5"><use href="#near"/><use href="#egypt"/></g>
  </g>
  <use href="#near" fill="${C.near}" stroke="${C.near}" stroke-width="3" stroke-linejoin="round"/>
  <g fill="${C.ghost}">
    ${[[23.6, 30.2], [23.5, 27.4], [23.7, 24.6], [23.55, 22.3], [27.5, 21.35], [30.2, 21.3], [34.9, 21.3], [37.6, 27.6], [38.4, 25.3], [36.6, 29.6], [35.7, 31.2]].map((q, i) => `<path d="M-34 6Q-16 -14 0 -14Q20 -12 34 6Q0 0 -34 6Z" transform="translate(${P(at(q))}) scale(${0.9 + (i % 3) * 0.2})"/>`).join('')}
  </g>
  <!-- the Nile coming up through Sudan, pale -->
  <g fill="none" stroke="#cdeaf3" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">${NILE_SOUTH.map((l) => `<path d="${smooth(l)}"/>`).join('')}</g>
  <!-- the Red Sea's coral: pale water over it, corals on it -->
  <g fill="${C.reef[0]}" opacity="0.85">${reefs.map(blob).join('')}</g>
  <g fill="${C.reef[1]}">${reefs.map((b) => blob({ ...b, p: [b.p[0] - 2, b.p[1] - 2], r: b.r * 0.6 })).join('')}</g>
  ${reefs.map(({ p }, i) => `<circle cx="${r5(p[0] + 4)}" cy="${r5(p[1] + 2)}" r="${4 + (i % 2)}" fill="${C.coral[i % 3]}"/><circle cx="${r5(p[0] - 6)}" cy="${r5(p[1] - 3)}" r="3" fill="${C.coral[(i + 1) % 3]}"/><circle cx="${r5(p[0] + 1)}" cy="${r5(p[1] - 6)}" r="2.500" fill="${C.coral[(i + 2) % 3]}"/>`).join('\n  ')}
  <!-- Egypt: a soft shadow, a white rim, then the sand -->
  <use href="#egypt" transform="translate(5 9)" fill="${C.shadow}" opacity="0.16"/>
  <use href="#egypt" fill="#fff" stroke="#fff" stroke-width="13" stroke-linejoin="round"/>
  <g clip-path="url(#in)">
    <rect width="${W}" height="${H}" fill="url(#sandy)"/>
    <!-- the rocky desert between the river and the Red Sea, and Sinai: warmer -->
    <path d="${ll([[31.9, 29.9], [32.7, 31.6], [35.4, 31.6], [35.3, 28.6], [34.4, 27.2], [36.2, 24.6], [37.4, 21.6], [33.3, 21.6], [33.6, 24], [33.2, 26.3], [31.9, 27.6], [31.7, 28.9]])}" fill="${C.rocky}"/>
    <!-- long soft swells of sand under everything -->
    <g fill="${C.swoosh}" opacity="0.8">${[[25.9, 29.3, 1.1, -8], [28.3, 28.6, 0.9, 6], [26.2, 27.0, 1.3, 4], [29.3, 26.2, 1, -6], [27.6, 25.1, 1.2, 8], [26.0, 23.6, 1.3, -4], [29.9, 23.4, 1.1, 6], [30.3, 28.0, 0.7, 10]].map(([lon, lat, k, turn]) => `<path d="M-170 22Q-70 -46 30 -14Q110 10 180 -26Q130 44 20 34Q-80 22 -170 22Z" transform="translate(${P(at([lon, lat]))}) rotate(${turn}) scale(${k})"/>`).join('')}</g>
    <!-- dunes and ripples -->
    ${dunes.map(({ p, k }) => use('dune', p, k)).join('\n    ')}
    <g fill="none" stroke="${C.dune[1]}" stroke-width="4" stroke-linecap="round" opacity="0.55">${ripples.map((p, i) => `<path d="M-16 0q8 -8 16 0t16 0" transform="translate(${P(p)}) scale(${0.8 + (i % 3) * 0.2})"/>`).join('')}</g>
    <!-- the green ribbon: farms along the Nile, and the delta's fan -->
    <g fill="none" stroke="${C.green}" stroke-linecap="round" stroke-linejoin="round"><path d="${nilePath}" stroke-width="${VALLEY * 2}"/><g stroke-width="${VALLEY * 2 - 8}">${armPaths}</g></g>
    <path d="${softRing(DELTA)}" fill="${C.green}"/>
    ${fields.map(({ p, k }, i) => `<path d="${FIELD[i % 3]}" transform="translate(${P(p)})" fill="${C.field[k]}"/>`).join('')}
    <g fill="none" stroke="${C.field[1]}" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 26" opacity="0.9"><path d="${nilePath}" transform="translate(-11 0)"/><path d="${nilePath}" transform="translate(11 3)"/></g>
    <!-- the water: the canal, the two arms, the river, the light on it -->
    <g fill="none" stroke="${C.water[0]}" stroke-linecap="round" stroke-linejoin="round">
      <g stroke-width="4.500">${CANAL.map((l) => `<path d="${smooth(l)}"/>`).join('')}</g>
      <g stroke-width="9">${armPaths}</g>
      <path d="${nilePath}" stroke-width="13"/>
    </g>
    <path d="${nilePath}" fill="none" stroke="${C.water[1]}" stroke-width="3.500" stroke-linecap="round" stroke-dasharray="12 34" opacity="0.9"/>
  </g>
  <!-- Lake Nasser, behind the dam at Aswan -->
  <path d="${softRing(NASSER)}" fill="${C.water[0]}" stroke="${C.water[0]}" stroke-width="5" stroke-linejoin="round"/>
  <!-- the oases: Siwa and Dakhla -->
  ${OASES.map(oasis).join('\n  ')}
  <!-- the White Desert's chalk rocks -->
  ${[[-26, 4, 0.9], [14, -12, 0.75], [10, 16, 1.15], [44, 2, 0.8]].map(([dx, dy, k]) => use('rock', off(CHALK, dx, dy), k)).join('')}
  <!-- a camel train crossing the sand -->
  ${[[0, 0, 1], [52, -7, 0.88], [98, -12, 0.78]].map(([dx, dy, k]) => use('camel', off(CAMELS, dx, dy), k)).join('')}
  <!-- the hills and the palms, far ones first -->
  ${standing.map((o) => o.s).join('\n  ')}
  <!-- Alexandria's lighthouse on the sea -->
  <g transform="translate(${P(off(ALEXANDRIA, -4, 2))}) scale(1.35)">
    <ellipse cx="2" cy="1" rx="15" ry="3.500" fill="${C.shadow}" opacity="0.13"/>
    <path d="M-10 0H10L8 -9H-8Z" fill="${C.chalk[1]}"/><path d="M-6 -9H6L4.500 -34H-4.500Z" fill="#fff"/><path d="M1 -9H6L4.500 -34H1Z" fill="${C.chalk[1]}"/>
    <path d="M-5.500 -18H5.500L5 -25H-5Z" fill="#ff8fb8"/><path d="M-6.500 -34H6.500V-37H-6.500Z" fill="${C.trunk}"/><path d="M-4 -37H4V-44H-4Z" fill="${C.gold[2]}"/><path d="M-6 -44H6L0 -52Z" fill="#ff4f9a"/>
    <path d="M6 -42L24 -47V-35Z" fill="${C.gold[2]}" opacity="0.7"/>
  </g>
  <!-- Cairo: flat-roofed houses and the market's striped awning -->
  <g transform="translate(${P(off(CAIRO, 12, 2))}) scale(1.45)">
    <ellipse cx="2" cy="2" rx="34" ry="5" fill="${C.shadow}" opacity="0.12"/>
    <path d="M-30 0V-18H-14V0Z" fill="#ffe2d4"/><path d="M-18 0V-18H-14V0Z" fill="#ffc2a8"/>
    <path d="M-14 0V-30H4V0Z" fill="#fff6e6"/><path d="M-1 0V-30H4V0Z" fill="${C.chalk[1]}"/>
    <path d="M4 0V-22H20V0Z" fill="#ffc4da"/><path d="M15 0V-22H20V0Z" fill="#ff8fb8"/>
    <path d="M20 0V-14H32V0Z" fill="#fff6cc"/><path d="M28 0V-14H32V0Z" fill="#ecc95c"/>
    <path d="M-10 -24h4v5h-4ZM-10 -14h4v5h-4ZM7 -16h4v5h-4ZM-26 -12h4v5h-4Z" fill="${C.shadow}" opacity="0.45"/>
    <path d="M-9 -30a4 4 0 0 1 8 0Z" fill="#fff6e6"/>
    <path d="M-28 -18h12l2 6h-16Z" fill="#ff4f9a"/><path d="M-24 -18h4l1 6h-5.500Z" fill="#fff"/>
  </g>
  <!-- Giza: the three pyramids, the far one first, and the Sphinx lying in front of them, looking east -->
  ${use('pyramid', off(PYRAMIDS, 52, -26), 0.74)}
  ${use('pyramid', off(PYRAMIDS, -44, -6), 1.08)}
  ${use('pyramid', off(PYRAMIDS, 24, 22), 1.3)}
  <g transform="translate(${P(SPHINX)}) scale(1.5)">
    <ellipse cx="3" cy="2" rx="40" ry="5" fill="${C.shadow}" opacity="0.14"/>
    <path d="M-34 0Q-37 -22 -17 -24H8V0Z" fill="${C.stone[0]}"/>
    <path d="M-34 0Q-37 -22 -17 -24H-6Q-24 -19 -24 0Z" fill="${C.stone[2]}"/>
    <path d="M-34 -6Q-42 -8 -40 -16" fill="none" stroke="${C.stone[1]}" stroke-width="3.500" stroke-linecap="round"/>
    <path d="M4 -9H31Q36 -9 36 -4.500Q36 0 31 0H4Z" fill="${C.stone[0]}"/><path d="M4 -3.500H33Q36 -2 31 0H4Z" fill="${C.stone[1]}"/>
    <path d="M0 -13L3 -38Q5 -48 15 -48Q25 -48 27 -38L30 -13Q15 -8 0 -13Z" fill="${C.gold[0]}"/>
    <path d="M4.500 -34L2 -17L7.500 -15L9 -30ZM25.500 -34L28 -17L22.500 -15L21 -30Z" fill="${C.water[0]}"/>
    <path d="M8 -39Q8 -44 15 -44Q22 -44 22 -38V-28Q22 -20 15 -20Q8 -20 8 -28Z" fill="${C.stone[2]}"/>
    <path d="M7 -41Q9 -47 15 -47Q21 -47 23 -41Q15 -44 7 -41Z" fill="${C.water[0]}"/>
    <ellipse cx="12" cy="-32" rx="1.300" ry="1.900" fill="${C.ink}"/><ellipse cx="18.500" cy="-32" rx="1.300" ry="1.900" fill="${C.ink}"/>
    <ellipse cx="9.500" cy="-28" rx="2" ry="1.300" fill="#ff8fb8" opacity="0.6"/><ellipse cx="20.500" cy="-28" rx="2" ry="1.300" fill="#ff8fb8" opacity="0.6"/>
    <path d="M12.500 -26Q15.200 -23.800 18 -26" fill="none" stroke="${C.ink}" stroke-width="1.200" stroke-linecap="round"/>
  </g>
  <!-- Luxor's west bank: a cliff with a king's tomb in it, torches by the door -->
  <g transform="translate(${P(TOMB)})">
    <ellipse cx="3" cy="2" rx="50" ry="6" fill="${C.shadow}" opacity="0.13"/>
    <path d="M-46 0Q-46 -30 -30 -36Q-22 -50 -6 -46Q4 -58 20 -48Q40 -46 44 -24Q48 -10 46 0Z" fill="${C.hill[0]}"/>
    <path d="M20 -48Q40 -46 44 -24Q48 -10 46 0H22Q30 -24 20 -48Z" fill="${C.hill[1]}"/>
    <path d="M-30 -36Q-22 -50 -6 -46Q-20 -40 -24 -26Q-36 -22 -38 -10Q-44 -26 -30 -36Z" fill="${C.hill[2]}"/>
    <path d="M-14 0L-11 -27H11L14 0Z" fill="${C.gold[2]}"/><path d="M-9 0L-7 -22H7L9 0Z" fill="${C.shadow}"/><path d="M-13 -27H13V-31H-13Z" fill="${C.gold[0]}"/>
    <path d="M-21 0V-12M21 0V-12" stroke="${C.trunk}" stroke-width="3" stroke-linecap="round"/>
    <path d="M-21 -11Q-26 -17 -21 -24Q-17 -17 -21 -11ZM21 -11Q16 -17 21 -24Q25 -17 21 -11Z" fill="#ff9c57"/><circle cx="-21" cy="-15" r="2" fill="${C.gold[2]}"/><circle cx="21" cy="-15" r="2" fill="${C.gold[2]}"/>
  </g>
  <!-- papyrus on the bank -->
  ${use('papyrus', off(PAPYRUS, 30, 4), 0.95)}${use('papyrus', off(PAPYRUS, -30, 14), 0.8, true)}
  <!-- feluccas on the Nile and on the lake -->
  ${use('felucca', FELUCCAS[0], 0.72)}${use('felucca', FELUCCAS[1], 0.72, true)}${use('felucca', off(at([31.9, 22.55]), 2, 2), 0.8)}
  <!-- the seas: little waves, a ship on the Mediterranean, a dolphin in the Red Sea -->
  <g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.85">
    ${[[70, 52], [250, 84], [395, 40], [560, 66], [880, 44], [1040, 86], [1180, 40], [1010, 520], [1092, 640], [1040, 430], [1150, 760], [1200, 905], [820, 372]].filter((p) => !onLand(p) && toLine(p, EGYPT, true) > 34 && NEIGHBOURS.every((r) => toLine(p, r, true) > 30)).map((p, i) => wave(p, 0.8 + (i % 3) * 0.15)).join('\n    ')}
  </g>
  <g transform="translate(730 62)">
    <ellipse cx="0" cy="8" rx="34" ry="5" fill="#fff" opacity="0.7"/>
    <path d="M-28 -4Q0 3 30 -6Q26 8 14 8H-16Q-25 6 -28 -4Z" fill="#ff8fb8"/><path d="M-28 -4Q0 3 30 -6Q28 -1 26 1Q0 6 -26 1Z" fill="#ffc4da"/>
    <path d="M-2 -6V-50L-24 -10Z" fill="#fff"/><path d="M3 -6V-44L24 -9Z" fill="${C.chalk[1]}"/><path d="M-2 -50l10 4l-10 4Z" fill="${C.gold[0]}"/>
  </g>
  <g transform="translate(${P(at([36.15, 25.2]))}) rotate(-18) scale(1.1)">
    <ellipse cx="0" cy="14" rx="24" ry="4.500" fill="#fff" opacity="0.75"/>
    <path d="M-26 10Q-22 -18 4 -20Q22 -20 30 -4Q20 -8 12 -4Q4 2 -8 6Q-18 8 -26 10Z" fill="#8fa3ee"/>
    <path d="M-4 -19L-2 -31Q8 -26 10 -19Z" fill="#6f82e2"/><path d="M-26 10Q-34 4 -36 -4Q-28 -2 -22 2Z" fill="#6f82e2"/>
    <path d="M-12 4Q4 0 14 -6Q20 -9 28 -6Q20 -4 12 0Q2 6 -12 4Z" fill="#dfe6ff"/><circle cx="19" cy="-11" r="1.800" fill="${C.ink}"/>
  </g>
</svg>
`
await writeFile(OUT, svg)
if (outAt < 0) await sharp(Buffer.from(svg), { density: 144 }).resize(1875).webp({ quality: 88 }).toFile(OUT.replace(/\.svg$/, '.webp'))

const pct = ([x, y]) => `[${((x / W) * 100).toFixed(1)}, ${((y / H) * 100).toFixed(1)}]`
const xy = ([x, y]) => `[${Math.round(x)}, ${Math.round(y)}]`
const pts = (ring) => `[${ring.map(xy).join(', ')}]`
if (outAt < 0) {
  const land = `// Where things are on Miu's map of Egypt (assets/scene-egypt-map.svg). Written by scripts/egypt-map.mjs together with
// the picture, so the two can't drift apart: don't edit it by hand, change the script and run it again.

export type Pt = readonly [x: number, y: number]

/** The picture's size in map units. */
export const MAP_W = ${W}
export const MAP_H = ${H}

/** The six pins, in % of the map: each beside its real place (three of them are in one city). */
export const PINS = {
${Object.entries(PINS).map(([id, p]) => `  ${id}: ${pct(p)},`).join('\n')}
} as const

/** Egypt's outline, in map units. */
// prettier-ignore
export const EGYPT: Pt[] = ${pts(thinRing(EGYPT, 2.5))}
/** The neighbours' land (anything else outside Egypt is sea). */
// prettier-ignore
export const NEIGHBOURS: Pt[][] = [${NEIGHBOURS.map((r) => pts(thinRing(r, 4))).join(', ')}]
/** The Nile from Aswan to the sea (the river, its two arms, Lake Nasser's shore), and how far from it a tap still counts as the river. */
// prettier-ignore
export const NILE: Pt[][] = [${[thin(NILE, 2.5), ...ARMS.map((l) => thin(l, 2.5)), closed(thinRing(NASSER, 3))].map(pts).join(', ')}]
export const NILE_REACH = ${VALLEY + 14}
/** The delta's fan: the river's too. */
// prettier-ignore
export const DELTA: Pt[] = ${pts(DELTA)}
/** The pyramids' middle, and how far from it a tap still counts as the pyramids. */
export const PYRAMIDS = ${xy(off(PYRAMIDS, 6, -30))} as const
export const PYRAMIDS_REACH = 105

/** Where each part's surprise happens, in map units: a glint on the tallest pyramid, a fish in the Nile, a fennec fox in the sand, a dolphin in the Red Sea. */
export const SURPRISES = { ${Object.entries(SURPRISES).map(([id, p]) => `${id}: ${xy(p)}`).join(', ')} } as const
`
  await writeFile(LAND, land)
}

console.log(`${path.relative(root, OUT)}: ${(svg.length / 1024).toFixed(1)} KB, ${hills.length} hills, ${palms.length} palms, ${dunes.length} dunes, ${ripples.length} ripples, ${fields.length} fields, ${reefs.length} reef patches`)
console.log('pins (% of the map):', Object.entries(PINS).map(([id, p]) => `${id} ${pct(p)}`).join(', '))
console.log('surprises:', Object.entries(SURPRISES).map(([id, p]) => `${id} ${xy(p)}`).join(', '))
