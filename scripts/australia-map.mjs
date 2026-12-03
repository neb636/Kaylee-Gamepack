// Draws Pip's map of Australia, the picture on Australia's hub, and says where things are on it:
//   src/world/places/australia/assets/scene-australia-map.svg   the picture
//   src/world/places/australia/assets/scene-australia-map.webp  the same picture as pixels, which is what the hub shows:
//                                                               as an SVG the browser drew it again for every frame the
//                                                               pins bobbed over it (17 frames a second against 38)
//   src/world/places/australia/mapLand.ts                       the pins' spots, the regions' shapes (for her taps), the surprises' spots
//   node scripts/australia-map.mjs            writes both
//   node scripts/australia-map.mjs --out f    writes only the picture, somewhere else, to look at it first
// Australia's outline with Tasmania and its bigger islands, the tips of its neighbours, the Murray and the Darling and
// Lake Eyre are the real ones, from Natural Earth 1:50m (scripts/lib/map-draw.mjs). Never traced from a generated
// picture. Everything else is drawn here by hand in the shelf's look (src/world/shelf/STYLE.md): flat tones, no
// outlines, light from the top left. The regions are the ones her games are in: the red centre with Uluru, the gum
// forests down the east coast, the tropical north with its billabong, and the Great Barrier Reef off Queensland.
// Change the drawing here and run it again; don't edit the SVG.
import { writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import { along, clipRing, dist, fine, inside, P, r5, root, smooth, softRing, source, thin, thinRing, toLine } from './lib/map-draw.mjs'

const outAt = process.argv.indexOf('--out')
const OUT = outAt > 0 ? process.argv[outAt + 1] : path.join(root, 'src/world/places/australia/assets/scene-australia-map.svg')
const LAND = path.join(root, 'src/world/places/australia/mapLand.ts')

// ---- The map's box: 1300 x 1000, Australia and Tasmania filling its height. ----
const W = 1300
const H = 1000
/** Map units per degree of latitude; longitudes shrink by the cosine of Australia's middle latitude. */
const K = 25.5
const SQUEEZE = Math.cos((26 * Math.PI) / 180)
const MID = { lon: 133.4, lat: -27.2, x: 622, y: 508 }
/** [longitude, latitude] to the map. */
const at = ([lon, lat]) => [MID.x + (lon - MID.lon) * SQUEEZE * K, MID.y + (MID.lat - lat) * K]

/** The same wobble every run. */
let seed = 11
const rnd = () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
const wob = (n) => (rnd() - 0.5) * 2 * n
const area = (ring) => Math.abs(ring.reduce((sum, p, i) => sum + p[0] * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * p[1], 0)) / 2

// ---- The real shapes ----
const countries = await source('ne_50m_admin_0_countries')
const ringsOf = (code) => {
  const f = countries.features.find((c) => c.properties.ADM0_A3 === code)
  return (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).map((poly) => poly[0].map(at))
}
const VIEW = [-40, -40, W + 40, H + 40]
const ausRings = ringsOf('AUS')
  .filter((r) => r.every(([x, y]) => x > -200 && x < W + 200 && y > -200 && y < H + 200))
  .sort((a, b) => area(b) - area(a))
const MAINLAND = thinRing(ausRings[0], 1.3)
const TASMANIA = thinRing(ausRings[1], 1)
/** Melville, Kangaroo, Fraser, Groote and the other islands big enough to see. */
const ISLANDS = ausRings
  .slice(2)
  .filter((r) => area(r) > 45)
  .map((r) => thinRing(r, 0.8))
const NEIGHBOURS = ['PNG', 'IDN', 'TLS'].map((code) =>
  ringsOf(code)
    .map((r) => clipRing(r.slice(0, -1), ...VIEW))
    .filter((r) => r.length > 3)
    .map((r) => thinRing(r, 2))
    .filter((r) => r.length > 3),
)
const onLand = (p) => inside(MAINLAND, p) || inside(TASMANIA, p)
const toShore = (p) => Math.min(toLine(p, MAINLAND, true), toLine(p, TASMANIA, true))

const riverData = await source('ne_50m_rivers_lake_centerlines')
const river = (name) =>
  riverData.features
    .filter((f) => f.properties.name === name && f.geometry)
    .flatMap((f) => (f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates))
    .map((line) => line.map(at))
    .filter((line) => line.length > 1)
    .map((line) => thin(line, 1.4))
const RIVERS = [
  { lines: river('Murray'), w: 7 },
  { lines: river('Darling'), w: 5 },
]
const lakes = await source('ne_50m_lakes')
/** The salt lakes of the dry middle (Lake Eyre and its neighbours): white on the map. */
const SALT = lakes.features
  .filter((f) => /Eyre|Torrens|Gairdner|Frome/.test(f.properties.name ?? ''))
  .flatMap((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates))
  .map((poly) => thinRing(poly[0].map(at), 0.8))
  .filter((r) => r.length > 3)

// ---- Australia's regions ----
// The Great Dividing Range, north to south and round to Adelaide: east of it is green.
const DIVIDE = fine([[142.1, -10.2], [143.3, -14], [144.3, -17], [145.4, -20], [146.9, -23], [148.4, -26], [149, -29], [148.5, -32], [147.3, -34.3], [145.6, -35.9], [143.2, -36.6], [141, -36.9], [139.6, -37.6]].map(at))
const sparse = (line) => line.filter((_, i) => i % 4 === 0 || i === line.length - 1)
const EAST_SIDE = [...sparse(DIVIDE), at([139, -47]), at([162, -47]), at([162, -7]), at([142.1, -7])]
// The tropical north: everything above this line.
const TROPIC = fine([[111, -19.6], [118, -19.4], [122.5, -18.6], [126.5, -17.3], [130.5, -16.5], [134.5, -17.6], [138, -18.4], [141, -17.9], [144.2, -16.4]].map(at))
const NORTH_SIDE = [...sparse(TROPIC), at([144.2, -6]), at([111, -6])]
// The red centre: two soft shapes, one inside the other.
const RED = [[120.5, -21.2], [126.5, -19.9], [132.5, -20], [137.6, -21.8], [140.3, -25.3], [139, -28.8], [134.2, -30.4], [128, -30.2], [122.6, -28.6], [119.3, -25]].map(at)
const RED_HEART = [[125.5, -22.6], [131, -22], [135.8, -23.4], [137.4, -25.9], [135.2, -28.2], [130, -28.6], [126, -27.5], [123.6, -25]].map(at)
// The cool green corner in the south-west.
const SOUTH_WEST = [[115.2, -31.2], [117.6, -31.6], [119.2, -33.6], [118.6, -35.4], [115.6, -35.2], [114.4, -33.2]].map(at)
// The Great Barrier Reef: a long ribbon off Queensland.
const REEF = fine([[143.7, -10.9], [144.5, -13.3], [145.9, -15.3], [146.9, -17.2], [148.4, -18.9], [150.2, -20.2], [152, -21.6], [153.1, -23.4]].map(at))
/** How far from the reef's line a tap in the sea still counts as the reef (map units). */
const REEF_REACH = 62

const isEast = (p) => onLand(p) && inside(EAST_SIDE, p)
const isNorth = (p) => onLand(p) && !isEast(p) && inside(NORTH_SIDE, p)
const isDry = (p) => onLand(p) && !isEast(p) && !isNorth(p) && !inside(SOUTH_WEST, p)

// ---- Colors (the shelf's palette) ----
const C = {
  sea: ['#86d0fb', '#5cb5ee'],
  shallows: '#c9e9ff',
  near: '#fcf1d9',
  sand: ['#f9e3b6', '#f1d199', '#fdf0d2'],
  red: ['#f6b48c', '#ef9a70'],
  rock: ['#dd6d4f', '#b9503c', '#f29471'],
  savanna: '#d7e8a3',
  green: '#a8dd9c',
  glade: '#c0e9b0',
  tree: ['#6cb47d', '#4f9870', '#a9dfa3'],
  trunk: '#b17d56',
  palm: ['#55b97a', '#3e9e78', '#8adb9a'],
  tuft: ['#e0c066', '#f3dc8f'],
  water: ['#3fc1cf', '#8fe3ea'],
  reef: ['#8fe6ea', '#c9f6f4'],
  coral: ['#ff9fc0', '#ffc27a', '#ffffff'],
  salt: '#fffaf0',
  shadow: '#4b3a8c',
}

// ---- Little drawings, each around its own middle ----
const put = (id, [x, y], k) => `<use href="#${id}" transform="translate(${r5(x)} ${r5(y)}) scale(${Math.round(k * 100) / 100})"/>`
/** A round gum tree, 10 units across its crown's radius. */
const TREE = `<g id="tree"><rect x="-2" y="5" width="4" height="8.5" rx="2" fill="${C.trunk}"/><circle r="10" fill="${C.tree[1]}"/><circle cx="-1.2" cy="-1.3" r="8.6" fill="${C.tree[0]}"/><circle cx="-3.4" cy="-3.8" r="3" fill="${C.tree[2]}"/></g>`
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
/** Uluru, 100 wide, standing on its foot's middle: its shadow, the rock, its shaded end, the light along its top, the grooves. */
const ULURU = `<g id="uluru"><ellipse cx="4" cy="2" rx="56" ry="7" fill="${C.shadow}" opacity="0.14"/><path d="M-50 0C-48 -15 -41 -27 -27 -31C-10 -35 12 -35 28 -31C42 -27 48 -15 50 0Z" fill="${C.rock[0]}"/><path d="M28 -31C42 -27 48 -15 50 0H26C28 -11 26 -22 20 -33Q24 -32 28 -31Z" fill="${C.rock[1]}"/><path d="M-50 0C-48 -15 -41 -27 -27 -31C-10 -35 12 -35 20 -33C0 -32 -18 -30 -28 -24C-38 -18 -42 -9 -43 0Z" fill="${C.rock[2]}"/><path d="M-22 -24V-3M-6 -27V-3M10 -27V-3" fill="none" stroke="${C.rock[1]}" stroke-width="3" stroke-linecap="round" opacity="0.55"/></g>`
/** A small red dome (Kata Tjuta, a mesa): 40 wide. */
const DOME = `<g id="dome"><ellipse cx="2" cy="1" rx="22" ry="3.5" fill="${C.shadow}" opacity="0.12"/><path d="M-20 0C-20 -16 -10 -24 0 -24C10 -24 20 -16 20 0Z" fill="${C.rock[0]}"/><path d="M4 -23.500C13 -21 20 -13 20 0H10C11 -9 9 -17 4 -23.500Z" fill="${C.rock[1]}"/><path d="M-20 0C-20 -16 -10 -24 -2 -24C-10 -19 -13 -10 -13 0Z" fill="${C.rock[2]}"/></g>`
/** A clump of spinifex, 24 wide. */
const TUFT = `<g id="tuft"><path d="M-12 0C-12 -7 -6 -10 0 -10C6 -10 12 -7 12 0Z" fill="${C.tuft[0]}"/><path d="M-7 -6L-10 -16L-3 -8ZM0 -9L1 -20L4 -8ZM7 -6L13 -14L9 -3Z" fill="${C.tuft[1]}"/></g>`
const tree = (p, r) => put('tree', p, r / 10)
const wave = ([x, y], s = 1) => `<path d="M-24 0q12 -12 24 0t24 0" transform="translate(${r5(x)} ${r5(y)}) scale(${s})"/>`

// ---- Where things go ----
const ULURU_AT = at([131.04, -25.34])
/** The places she flies to, on their real spots. */
const PLACES = {
  outback: ULURU_AT,
  forest: at([149.6, -30.6]), // the gum forests of New South Wales, where the koalas are
  reef: at([147, -17.6]), // the reef off Townsville
  stars: at([121, -26.2]), // the dark skies of the western desert
  croc: at([131.9, -12.9]), // Kakadu's rivers, in the Top End
  postcard: at([146.6, -38.6]), // a beach on the south coast
}
/** Their pins. A pin is about a seventh of the map wide, so the outback's stands beside Uluru, not on it. */
const PINS = { ...PLACES, outback: [ULURU_AT[0] + 104, ULURU_AT[1] + 30] }
const clearOfPins = (p, by) => Object.values(PINS).every((pin) => dist(pin, p) > by)

/** The billabong in the north, beside the crocodiles' pin. */
const BILLABONG = at([135.7, -15.9])
/** Sydney, where the Opera House is. */
const SYDNEY = at([151.2, -33.87])

// The red centre: Kata Tjuta beside Uluru, a few mesas, and spinifex over the dry country.
const domes = [[129.6, -24.6, 0.8], [130.2, -24.2, 0.62], [134.6, -22.3, 0.7], [126.4, -21.9, 0.6], [137.2, -27.4, 0.62], [124.6, -27.6, 0.55], [128.6, -29.2, 0.6]].map(([lon, lat, k]) => ({ p: at([lon, lat]), k }))
const tufts = []
for (let i = 0; i < 900 && tufts.length < 40; i++) {
  const p = [160 + rnd() * 820, 180 + rnd() * 560]
  if (!isDry(p) || toShore(p) < 22 || !clearOfPins(p, 92)) continue
  if (dist(p, ULURU_AT) < 78 || domes.some((d) => dist(d.p, p) < 34) || tufts.some((t) => dist(t, p) < 58)) continue
  if (SALT.some((r) => inside(r, p) || toLine(p, r, true) < 14) || toLine(p, TROPIC) < 16 || toLine(p, DIVIDE) < 22) continue
  tufts.push(p)
}
tufts.sort((a, b) => a[1] - b[1])

// The east coast, the south-west corner and Tasmania: gum trees on a loose grid, clear of the pins and the rivers.
const riverLines = RIVERS.flatMap((r) => r.lines)
const trees = []
const roomFor = (p, r, gap) => trees.every((t) => dist(t.p, p) > t.r + r + gap)
const spots = []
for (let gy = 40; gy < 960; gy += 10) for (let gx = 180; gx < 1160; gx += 10) spots.push([gx, gy])
for (let i = spots.length - 1; i > 0; i--) {
  const j = Math.floor(rnd() * (i + 1))
  ;[spots[i], spots[j]] = [spots[j], spots[i]]
}
for (const small of [false, true]) {
  for (const p of spots) {
    const r = small ? 9 + rnd() * 2 : 13 + rnd() * 5
    const green = isEast(p) || (inside(MAINLAND, p) && inside(SOUTH_WEST, p))
    if (!green || toShore(p) < r + 4 || !roomFor(p, r, small ? 5 : 8) || !clearOfPins(p, 62 + r)) continue
    if (riverLines.some((l) => toLine(p, l) < r + 6) || dist(p, SYDNEY) < 30) continue
    trees.push({ p, r })
  }
}
trees.sort((a, b) => a.p[1] - b.p[1])

// The tropical north: palms, clear of the pin and the billabong.
const palms = []
for (let i = 0; i < 3000 && palms.length < 9; i++) {
  const p = [230 + rnd() * 650, 50 + rnd() * 260]
  if (!isNorth(p) || toShore(p) < 16 || !clearOfPins(p, 84) || dist(p, BILLABONG) < 50 || palms.some((q) => dist(q, p) < 46) || toLine(p, TROPIC) < 20) continue
  palms.push(p)
}
palms.sort((a, b) => a[1] - b[1])

// The reef: pale patches along its line with corals on them, in the sea only.
const reefs = []
along(REEF, 30, 10).forEach(({ p, dir }, i) => {
  for (const side of [-1, 1]) {
    const off = (i % 2 ? 12 : 26) * side + wob(6)
    const q = [p[0] + Math.cos(dir - Math.PI / 2) * off, p[1] + Math.sin(dir - Math.PI / 2) * off]
    if (onLand(q) || toShore(q) < 16) continue
    reefs.push({ p: q, r: 13 + rnd() * 9, turn: rnd() * 180 })
  }
})

// Where each region's little surprise happens, clear of the pins: a kangaroo hops in the red centre, a koala peeks
// out of the gum trees, a splash in the billabong, a fish jumps on the reef, a wave rolls in from the ocean.
const SURPRISES = {
  hop: at([126.4, -29.6]),
  peek: at([149.9, -24.6]),
  splash: BILLABONG,
  fish: at([151.5, -21.2]),
  wave: at([112.4, -36.6]),
}

// ---- The picture ----
const landPath = [MAINLAND, TASMANIA, ...ISLANDS].map(softRing).join('')
const riverPaths = RIVERS.map((r) => `<g stroke-width="${r.w}">${r.lines.map((l) => `<path d="${smooth(l)}"/>`).join('')}</g>`).join('')
const blob = ({ p, r, turn }) => `<ellipse cx="${r5(p[0])}" cy="${r5(p[1])}" rx="${r5(r * 1.25)}" ry="${r5(r * 0.8)}" transform="rotate(${Math.round(turn)} ${r5(p[0])} ${r5(p[1])})"/>`

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">
  <title>Pip's map of Australia: the red centre, the gum forests, the tropical north and the Great Barrier Reef</title>
  <defs>
    <linearGradient id="sea" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="${C.sea[0]}"/><stop offset="1" stop-color="${C.sea[1]}"/></linearGradient>
    <path id="land" d="${landPath}"/>
    ${TREE}
    ${PALM}
    ${ULURU}
    ${DOME}
    ${TUFT}
    <g id="near">${NEIGHBOURS.map((rings) => rings.map((r) => `<path d="${softRing(r)}"/>`).join('')).join('')}</g>
    <clipPath id="in"><use href="#land"/></clipPath>
  </defs>
  <!-- the ocean -->
  <rect width="${W}" height="${H}" fill="url(#sea)"/>
  <!-- pale shallows along every shore; the tips of New Guinea, Indonesia and Timor, quiet -->
  <g fill="none" stroke="${C.shallows}" stroke-linejoin="round">
    <g stroke-width="46" opacity="0.4"><use href="#near"/><use href="#land"/></g>
    <g stroke-width="20" opacity="0.5"><use href="#near"/><use href="#land"/></g>
  </g>
  <use href="#near" fill="${C.near}" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>
  <!-- the Great Barrier Reef: pale water over the coral, corals on it -->
  <g fill="${C.reef[0]}" opacity="0.85">${reefs.map(blob).join('')}</g>
  <g fill="${C.reef[1]}">${reefs.map((b) => blob({ ...b, p: [b.p[0] - 2, b.p[1] - 2], r: b.r * 0.62 })).join('')}</g>
  ${reefs
    .filter((_, i) => i % 2 === 0)
    .map(({ p }, i) => `<circle cx="${r5(p[0] + 3)}" cy="${r5(p[1] + 1)}" r="${3.5 + (i % 3)}" fill="${C.coral[i % 3]}"/><circle cx="${r5(p[0] - 5)}" cy="${r5(p[1] - 3)}" r="${2.5 + (i % 2)}" fill="${C.coral[(i + 1) % 3]}"/>`)
    .join('\n  ')}
  <!-- Australia: a soft shadow, a white rim, then its regions -->
  <use href="#land" transform="translate(5 9)" fill="${C.shadow}" opacity="0.16"/>
  <use href="#land" fill="#fff" stroke="#fff" stroke-width="13" stroke-linejoin="round"/>
  <g clip-path="url(#in)">
    <rect width="${W}" height="${H}" fill="${C.sand[0]}"/>
    <path d="${softRing(RED)}" fill="${C.red[0]}"/>
    <path d="${softRing(RED_HEART)}" fill="${C.red[1]}"/>
    <path d="${softRing(NORTH_SIDE)}" fill="${C.savanna}"/>
    <path d="${softRing(SOUTH_WEST)}" fill="${C.green}"/>
    <path d="${smooth(sparse(DIVIDE))}L${P(at([139, -47]))}L${P(at([162, -47]))}L${P(at([162, -7]))}L${P(at([142.1, -7]))}Z" fill="${C.green}"/>
    <g fill="${C.glade}">${trees.filter((_, i) => i % 4 === 0).map(({ p, r }) => `<ellipse cx="${r5(p[0] - 14)}" cy="${r5(p[1] + 12)}" rx="${r5(r * 2)}" ry="${r5(r * 1.2)}"/>`).join('')}</g>
    <g fill="${C.sand[2]}" opacity="0.7">${[[116.5, -24.5], [119, -30.2], [124.5, -32], [131.5, -31.6], [136.2, -33.4], [141.5, -31.5], [143.6, -27], [142.2, -22]].map((ll, i) => `<path d="M-26 4Q0 -15 26 4Q0 -5 -26 4Z" transform="translate(${P(at(ll))}) scale(${1 + (i % 3) * 0.2})"/>`).join('')}</g>
    <g fill="none" stroke="${C.water[0]}" stroke-linecap="round" stroke-linejoin="round">${riverPaths}</g>
  </g>
  <!-- the salt lakes of the dry middle -->
  <g fill="${C.salt}" opacity="0.9">${SALT.map((r) => `<path d="${softRing(r)}"/>`).join('')}</g>
  <!-- the billabong: water, a paler middle, lily pads and a pink lily -->
  <g transform="translate(${P(BILLABONG)})">
    <ellipse rx="38" ry="22" fill="${C.water[0]}"/>
    <ellipse cx="-5" cy="-4" rx="24" ry="11" fill="${C.water[1]}" opacity="0.8"/>
    <ellipse cx="15" cy="8" rx="9" ry="5" fill="${C.palm[0]}"/><ellipse cx="-20" cy="7" rx="7" ry="4" fill="${C.palm[1]}"/>
    <circle cx="16" cy="6" r="3.5" fill="#ff8fb8"/>
  </g>
  <!-- the red centre: Kata Tjuta's domes, mesas, spinifex, then Uluru -->
  ${tufts.map((p, i) => put('tuft', p, 0.8 + (i % 3) * 0.15)).join('\n  ')}
  ${domes.map(({ p, k }) => put('dome', p, k)).join('\n  ')}
  ${put('uluru', ULURU_AT, 1.15)}
  <!-- the tropical north: palms -->
  ${palms.map((p, i) => put('palm', p, 0.85 + (i % 3) * 0.12)).join('\n  ')}
  <!-- the gum forests: far trees first -->
  ${trees.map(({ p, r }) => tree(p, r)).join('\n  ')}
  <!-- Sydney: the Opera House's white sails on the harbour -->
  <g transform="translate(${P(SYDNEY)}) scale(1.25)">
    <ellipse cx="0" cy="5" rx="19" ry="4.500" fill="${C.sand[1]}"/>
    <path d="M-17 4Q-16 -9 -6 -13Q-8 -3 -4 4Z" fill="#fff"/><path d="M-7 4Q-5 -15 8 -19Q4 -6 8 4Z" fill="#fff"/><path d="M6 4Q8 -8 17 -10Q14 -2 16 4Z" fill="#fff"/>
    <path d="M-4 4Q-8 -3 -6 -13Q-3 -6 -1 4ZM8 4Q4 -6 8 -19Q10 -8 11 4Z" fill="#e4ddf6"/>
  </g>
  <!-- the sea: little waves, a whale's tail in the Bight and a compass -->
  <g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.85">
    ${[[120, 110], [300, 60], [70, 330], [150, 560], [330, 820], [560, 930], [760, 860], [1010, 930], [1190, 760], [1230, 520], [1215, 150], [1080, 70], [880, 40]].map((p, i) => wave(p, 0.8 + (i % 3) * 0.15)).join('\n    ')}
  </g>
  <g transform="translate(${P(at([130.4, -36.4]))}) scale(1.3)">
    <ellipse cy="11" rx="21" ry="5" fill="#fff" opacity="0.75"/>
    <path d="M-6 11Q-5 -6 -2 -14Q-16 -14 -27 -27Q-12 -33 0 -20Q12 -33 27 -27Q16 -14 2 -14Q5 -6 6 11Z" fill="#6f82e2"/>
    <path d="M-2 -14Q-16 -14 -27 -27Q-12 -33 0 -20Q-3 -18 -2 -14Z" fill="#9aaaf2"/>
    <circle cx="-24" cy="3" r="3" fill="#fff"/><circle cx="25" cy="1" r="2.500" fill="#fff"/><circle cx="31" cy="9" r="2" fill="#fff"/>
  </g>
  <g transform="translate(118 872)">
    <circle r="43" fill="#fff" opacity="0.22"/>
    <circle r="43" fill="none" stroke="#fff" stroke-width="4" opacity="0.8"/>
    <path d="M0 -30L6 -6L30 0L6 6L0 30L-6 6L-30 0L-6 -6Z" transform="rotate(45)" fill="${C.shallows}"/>
    <path d="M0 -52L9 -9L52 0L9 9L0 52L-9 9L-52 0L-9 -9Z" fill="#fff"/>
    <path d="M0 -52L9 -9H-9Z" fill="#ff4f9a"/>
    <path d="M0 -52L9 -9L52 0L9 9L0 52V0Z" fill="${C.shadow}" opacity="0.12"/>
    <circle r="6" fill="#ffc83d"/>
  </g>
</svg>
`
await writeFile(OUT, svg)
if (outAt < 0) await sharp(Buffer.from(svg), { density: 144 }).resize(1950).webp({ quality: 88 }).toFile(OUT.replace(/\.svg$/, '.webp'))

const pct = ([x, y]) => `[${((x / W) * 100).toFixed(1)}, ${((y / H) * 100).toFixed(1)}]`
const xy = ([x, y]) => `[${Math.round(x)}, ${Math.round(y)}]`
const pts = (ring) => `[${ring.map(xy).join(', ')}]`
if (outAt < 0) {
  const land = `// Where things are on Pip's map of Australia (assets/scene-australia-map.svg). Written by scripts/australia-map.mjs
// together with the picture, so the two can't drift apart: don't edit it by hand, change the script and run it again.

export type Pt = readonly [x: number, y: number]

/** The picture's size in map units. */
export const MAP_W = ${W}
export const MAP_H = ${H}

/** The six pins, in % of the map: on their real spots (the outback's stands beside Uluru). */
export const PINS = {
${Object.entries(PINS).map(([id, p]) => `  ${id}: ${pct(p)},`).join('\n')}
} as const

/** The mainland's outline and Tasmania's, in map units. */
// prettier-ignore
export const MAINLAND: Pt[] = ${pts(MAINLAND)}
// prettier-ignore
export const TASMANIA: Pt[] = ${pts(TASMANIA)}
/** Everything east of the Great Dividing Range: on land, that is the gum forest. */
// prettier-ignore
export const EAST_SIDE: Pt[] = ${pts(EAST_SIDE)}
/** Everything north of the tropic line: on land and west of the range, that is the tropical north. */
// prettier-ignore
export const NORTH_SIDE: Pt[] = ${pts(NORTH_SIDE)}
/** The Great Barrier Reef's line, and how far from it a tap in the sea still counts as the reef. */
// prettier-ignore
export const REEF: Pt[] = ${pts(sparse(REEF))}
export const REEF_REACH = ${REEF_REACH}

/** Where each region's surprise happens, in map units: a kangaroo's hop, a koala's peek, a splash in the billabong, a fish's jump, a wave. */
export const SURPRISES = { ${Object.entries(SURPRISES).map(([id, p]) => `${id}: ${xy(p)}`).join(', ')} } as const
`
  await writeFile(LAND, land)
}

console.log(`${path.relative(root, OUT)}: ${(svg.length / 1024).toFixed(1)} KB, ${trees.length} trees, ${tufts.length} tufts, ${palms.length} palms, ${reefs.length} reef patches, ${ISLANDS.length} islands, ${SALT.length} salt lakes, rivers ${RIVERS.map((r) => r.lines.length).join('+')}`)
console.log('pins (% of the map):', Object.entries(PINS).map(([id, p]) => `${id} ${pct(p)}`).join(', '))
