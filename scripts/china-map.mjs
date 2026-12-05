// Draws Bao Bao's map of China, the picture on China's hub, and says where things are on it:
//   src/world/places/china/assets/scene-china-map.svg   the picture
//   src/world/places/china/assets/scene-china-map.webp  the same picture as pixels, which is what the hub shows (a big
//                                                       SVG is drawn again for every frame the pins bob over it)
//   src/world/places/china/mapLand.ts                   the pins' spots, the regions' shapes (for her taps), the surprises' spots
//   node scripts/china-map.mjs            writes all three
//   node scripts/china-map.mjs --out f    writes only the picture, somewhere else, to look at it first
// China's outline with Hainan, its neighbours, the Yellow River and the Yangtze and Qinghai Lake are the real ones,
// from Natural Earth 1:50m (scripts/lib/map-draw.mjs). Never traced from a generated picture. Everything else is drawn
// here by hand in the shelf's look (src/world/shelf/STYLE.md): flat tones, no outlines, light from the top left.
// China's worlds: the sandy deserts of the north-west with their camels, the snowy roof of the world in the
// south-west, the grasslands of the north, the snowy pine forests of the north-east, the green east with its two great
// rivers, and the warm south with its karst hills, rice terraces and palms. The Great Wall runs along its real line.
// Change the drawing here and run it again; don't edit the SVG.
import { writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import { along, clipRing, dist, fine, inside, P, r5, root, smooth, softRing, source, thin, thinRing, toLine } from './lib/map-draw.mjs'

const outAt = process.argv.indexOf('--out')
const OUT = outAt > 0 ? process.argv[outAt + 1] : path.join(root, 'src/world/places/china/assets/scene-china-map.svg')
const LAND = path.join(root, 'src/world/places/china/mapLand.ts')

// ---- The map's box: 1500 x 1000, China filling its height. ----
const W = 1500
const H = 1000
/** Map units per degree of latitude; longitudes shrink by the cosine of China's middle latitude. */
const K = 26.5
const SQUEEZE = Math.cos((35 * Math.PI) / 180)
const MID = { lon: 104.3, lat: 35.9, x: 736, y: 500 }
/** [longitude, latitude] to the map. */
const at = ([lon, lat]) => [MID.x + (lon - MID.lon) * SQUEEZE * K, MID.y + (MID.lat - lat) * K]

/** The same wobble every run. */
let seed = 23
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
const chnRings = ringsOf('CHN').sort((a, b) => area(b) - area(a))
const MAINLAND = thinRing(chnRings[0], 1.2)
const HAINAN = thinRing(chnRings[1], 0.8)
/** Chongming and the other coastal islands big enough to see, with Hong Kong and Macau. */
const ISLANDS = [...chnRings.slice(2), ...ringsOf('HKG'), ...ringsOf('MAC')].filter((r) => area(r) > 20).map((r) => thinRing(r, 0.6))
/** The neighbours as Natural Earth draws them, each cut to the picture. */
const NEIGHBOURS = ['MNG', 'RUS', 'KAZ', 'KGZ', 'TJK', 'UZB', 'AFG', 'PAK', 'IND', 'KAS', 'NPL', 'BTN', 'BGD', 'MMR', 'LAO', 'VNM', 'THA', 'KHM', 'PHL', 'PRK', 'KOR', 'JPN'].map((code) =>
  ringsOf(code)
    .filter((r) => r.some(([x, y]) => x > VIEW[0] && x < VIEW[2] && y > VIEW[1] && y < VIEW[3]))
    .map((r) => clipRing(r.slice(0, -1), ...VIEW))
    .filter((r) => r.length > 3 && area(r) > 30)
    .map((r) => thinRing(r, 1.8))
    .filter((r) => r.length > 3),
)
const onLand = (p) => inside(MAINLAND, p) || inside(HAINAN, p)
const toBorder = (p) => Math.min(toLine(p, MAINLAND, true), toLine(p, HAINAN, true))

const riverData = await source('ne_50m_rivers_lake_centerlines')
const river = (...names) =>
  riverData.features
    .filter((f) => names.includes(f.properties.name) && f.geometry)
    .flatMap((f) => (f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates))
    .map((line) => line.map(at))
    .filter((line) => line.length > 1 && line.some((p) => onLand(p)))
    .map((line) => thin(line, 1.5))
const RIVERS = [
  { name: 'yellow', lines: river('Huang'), w: 10 },
  { name: 'yangtze', lines: river('Chang Jiang', 'Yangtze'), w: 11 },
  { name: 'jinsha', lines: river('Jinsha'), w: 7 },
  { name: 'songhua', lines: river('Songhua'), w: 7 },
]
const lakes = await source('ne_50m_lakes')
const lake = (name) => thinRing(lakes.features.find((f) => f.properties.name === name).geometry.coordinates[0].map(at), 0.5)
const QINGHAI = lake('Qinghai Hu')

// ---- China's worlds ----
// Soft shapes in [longitude, latitude], bigger than the country where they meet its border: the outline cuts them.
const ring = (pts) => fine(pts.map(at), 5)
/** The dry north-west: the Taklamakan, the Gobi and the sandy basins between the mountains. */
const DESERT = ring([[60, 52], [60, 30], [100, 30], [103.3, 36.8], [105.6, 37.2], [107.3, 38.5], [108.3, 40.2], [109.6, 41.5], [111.6, 43], [112.2, 46], [112, 54]])
/** The roof of the world: the Tibetan plateau, from the Kunlun mountains down to the Himalayas. */
const PLATEAU_EDGE = [[70, 38.2], [74.5, 37.4], [79, 36.4], [85, 36.2], [90, 36.9], [94, 38], [98, 38.9], [101, 38.1], [103.2, 36.7], [103.9, 34.8], [103.5, 32.5], [103, 30.3], [102.4, 28.3], [101, 26.7], [99.6, 25.6], [98, 24.4], [96, 22]]
const PLATEAU = ring([...PLATEAU_EDGE, [96, 18], [60, 18], [60, 38.2]])
/** The grasslands of Inner Mongolia, north of the Great Wall. */
const STEPPE = ring([[104, 40], [110, 40.9], [113, 41], [115.5, 41.6], [117.8, 42.4], [119.6, 43.4], [121.3, 45], [121, 47], [121.6, 49.3], [121.2, 51.3], [119.6, 56], [100, 56]])
/** The cold north-east, where the snow lies all winter. */
const NORTH_EAST = ring([[119.6, 56], [121.2, 51.3], [121.6, 49.3], [121, 47], [121.3, 45], [120.3, 43.5], [121, 42.2], [123, 41.4], [125.5, 40.4], [128, 39.6], [142, 39], [142, 56]])
/** The warm south: everything below this line. */
const SOUTH_LINE = [[94, 25.2], [98, 25.4], [101, 25.2], [104, 25.6], [107, 25.9], [110, 26.2], [113, 26], [116, 26.4], [118.5, 27.2], [121, 28.2], [126, 28.6]]
const SOUTH = ring([...SOUTH_LINE, [126, 14], [94, 14]])

const isPlateau = (p) => onLand(p) && inside(PLATEAU, p)
const isDesert = (p) => onLand(p) && !isPlateau(p) && inside(DESERT, p)
const isNorthEast = (p) => onLand(p) && inside(NORTH_EAST, p)
const isSteppe = (p) => onLand(p) && !isDesert(p) && !isPlateau(p) && !isNorthEast(p) && inside(STEPPE, p)
const isSouth = (p) => onLand(p) && !isPlateau(p) && inside(SOUTH, p)
const isEast = (p) => onLand(p) && !isPlateau(p) && !isDesert(p) && !isNorthEast(p) && !isSteppe(p) && !isSouth(p)

// ---- Colors (the shelf's palette) ----
const C = {
  sea: ['#8fdbe6', '#5fc0dc'],
  shallows: '#d5f4f3',
  near: ['#fcf1d9', '#f9ebcf', '#fbeed4', '#f8e9cb'],
  ghost: '#f1e1bb',
  green: '#a8dd9c',
  glade: '#c0e9b0',
  south: '#8fdb9d',
  steppe: '#d7e8a3',
  steppeLight: '#e4f0ba',
  grass: '#a9cf73',
  cold: '#c6ebdb',
  sand: ['#f6dfae', '#e9c486', '#fdf0d0', '#f3d9a4'],
  plateau: '#d6ccf5',
  plateauLight: '#e2dafa',
  peak: ['#b9a6f5', '#937ee0'],
  snow: ['#ffffff', '#e4ddf6'],
  tree: ['#6cbf7f', '#4f9f74', '#a9e3a6'],
  jungle: ['#55b97a', '#3e9e78', '#8adb9a'],
  blossom: ['#ff8fb8', '#e7699c', '#ffc4da'],
  pine: ['#4fa98a', '#35846e', '#8fd2b4'],
  palm: ['#55b97a', '#3e9e78', '#8adb9a'],
  bamboo: ['#73cf86', '#48a96c', '#aee8b7'],
  karst: ['#5cc6a6', '#3e9e78', '#a8ecd4'],
  terrace: ['#aee8b7', '#fbea9a', '#73cf86', '#48a96c'],
  field: ['#fbea9a', '#c4eaa2', '#f7dc8a'],
  stone: ['#bcb6d6', '#9790ba', '#eeeaf8'],
  trunk: '#b17d56',
  water: ['#3fc1cf', '#8fe3ea'],
  shadow: '#4b3a8c',
}

// ---- Little drawings, each standing on its foot's middle ----
const put = (id, [x, y], k = 1, flip = false) => `<use href="#${id}" transform="translate(${r5(x)} ${r5(y)}) scale(${flip ? -1 : 1} 1) scale(${Math.round(k * 100) / 100})"/>`
const crown = (id, [base, shade, light]) =>
  `<g id="${id}"><rect x="-2" y="5" width="4" height="8.5" rx="2" fill="${C.trunk}"/><circle r="10" fill="${shade}"/><circle cx="-1.2" cy="-1.3" r="8.6" fill="${base}"/><circle cx="-3.4" cy="-3.8" r="3" fill="${light}"/></g>`
/** A round tree, 10 units across its crown's radius; the same in blossom. */
const TREE = crown('tree', C.tree)
const BLOSSOM = crown('blossom', C.blossom)
const JUNGLE = crown('jungle', C.jungle)
// The north-east's trees, standing on their foot, about 26 wide and 36 tall. Three looks to choose from (not the
// pointed Christmas-tree pine the user didn't like); NORTH_TREE picks one, `--north=<frost|birch|cloud>` tries another.
const NORTH_TREES = {
  /** A birch: a pale trunk with dark marks (outlined, so it shows on the snow) and a tall soft crown with snow on top. */
  birch: `<g id="north"><rect x="-2.600" y="-19" width="5.200" height="19" rx="2.600" fill="#f6f1ea" stroke="#9c8fb4" stroke-width="1.200"/><rect x="-2" y="-5.500" width="3" height="1.700" rx="0.850" fill="#4a4258"/><rect x="-0.200" y="-11" width="2.200" height="1.500" rx="0.750" fill="#4a4258"/><rect x="-2" y="-15.500" width="2" height="1.400" rx="0.700" fill="#4a4258"/><ellipse cy="-27" rx="10.500" ry="13.500" fill="${C.pine[1]}"/><ellipse cx="-1.200" cy="-28.500" rx="9.200" ry="12" fill="${C.pine[0]}"/><path d="M-8.500 -33Q-7 -41.500 -0.500 -41.500Q7 -41 8.500 -34Q6 -32 3.500 -34Q1 -31.500 -1.500 -34Q-4 -31.500 -6.500 -34Q-7.800 -32 -8.500 -33Z" fill="#fff"/><circle cx="-4.800" cy="-25" r="2.300" fill="${C.pine[2]}"/></g>`,
  /** A frosted round tree: the east's round tree in winter, a cap of snow on its crown. */
  frost: `<g id="north"><rect x="-2.200" y="-12" width="4.400" height="12" rx="2.200" fill="${C.trunk}"/><circle cy="-22" r="13" fill="${C.pine[1]}"/><circle cx="-1.500" cy="-23.700" r="11.200" fill="${C.pine[0]}"/><path d="M-12 -24Q-12 -36 -1 -36.500Q11 -36 12.500 -25Q9.500 -22 7 -25Q4 -21.500 1 -25Q-2 -21.500 -5 -25Q-8 -21.500 -12 -24Z" fill="#fff"/><circle cx="-6" cy="-18" r="2.600" fill="${C.pine[2]}"/></g>`,
  /** A cloud tree: three soft round puffs on one trunk, snow on top of them. */
  cloud: `<g id="north"><rect x="-2.200" y="-11" width="4.400" height="11" rx="2.200" fill="${C.trunk}"/><circle cx="-7" cy="-17" r="8" fill="${C.pine[1]}"/><circle cx="7" cy="-17" r="8" fill="${C.pine[1]}"/><circle cy="-25" r="10" fill="${C.pine[1]}"/><circle cx="-7.800" cy="-18" r="6.800" fill="${C.pine[0]}"/><circle cx="6" cy="-18" r="6.800" fill="${C.pine[0]}"/><circle cx="-1" cy="-26" r="8.700" fill="${C.pine[0]}"/><path d="M-9.500 -27Q-9 -35.500 -1 -35.500Q7.500 -35 9 -28Q6.500 -25.500 4 -28Q1 -25 -2 -28Q-5 -25 -7.500 -27.800Q-8.500 -26 -9.500 -27Z" fill="#fff"/><circle cx="-9.500" cy="-19" r="2" fill="${C.pine[2]}"/></g>`,
}
const NORTH_TREE = process.argv.find((a) => a.startsWith('--north='))?.slice(8) || 'frost'
const NORTH = NORTH_TREES[NORTH_TREE]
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
/** A snowy peak, 100 wide and 94 tall: the body, its shaded face, the snow and the snow's shade. */
const PEAK = `<g id="peak"><path d="M-50 0L-7 -85Q0 -99 7 -85L50 0Q0 13 -50 0Z" fill="${C.peak[0]}"/><path d="M7 -85L50 0Q30 5.5 12 6L20 -28L3 -44Q0 -99 7 -85Z" fill="${C.peak[1]}"/><path d="M-7 -85Q0 -99 7 -85L27 -45L15 -55L5 -39L-9 -54L-25 -44Z" fill="${C.snow[0]}"/><path d="M2 -92Q4.5 -90 7 -85L27 -45L15 -55L5 -39Z" fill="${C.snow[1]}"/></g>`
/** A clump of bamboo, 34 wide and 56 tall: three jointed stalks and their leaves. */
const stalk = (x, h) =>
  `<rect x="${x - 2.5}" y="${-h}" width="5" height="${h}" rx="2.500" fill="${C.bamboo[0]}"/><rect x="${x - 2.5}" y="${-h}" width="2" height="${h}" rx="1" fill="${C.bamboo[2]}"/>${Array.from({ length: Math.floor(h / 12) }, (_, i) => `<rect x="${x - 3.2}" y="${-(i + 1) * 12}" width="6.400" height="2" rx="1" fill="${C.bamboo[1]}"/>`).join('')}`
const leaf = (x, y, a, k = 1, tone = 1) => `<path d="M0 0Q8 -6.500 17 -1Q8 3 0 0Z" transform="translate(${x} ${y}) rotate(${a}) scale(${k})" fill="${C.bamboo[tone]}"/>`
const BAMBOO = `<g id="bamboo">${stalk(-9, 42)}${stalk(9, 34)}${stalk(0, 54)}${leaf(0, -52, -150)}${leaf(0, -52, -40, 1, 0)}${leaf(0, -44, -12)}${leaf(-9, -40, -165, 0.9)}${leaf(-9, -34, -200, 0.9, 0)}${leaf(9, -32, -30, 0.9)}${leaf(9, -24, 5, 0.85, 0)}${leaf(0, -34, -190, 0.8)}</g>`
/** A karst hill, the kind that stands along the Li River: 32 wide and 56 tall. */
const KARST = `<g id="karst"><path d="M-16 0C-17 -24 -12 -54 0 -56C12 -54 17 -24 16 0Q0 5 -16 0Z" fill="${C.karst[0]}"/><path d="M0 -56C12 -54 17 -24 16 0Q10 2 4 2.500C8 -18 7 -42 0 -56Z" fill="${C.karst[1]}"/><path d="M-10.500 -12C-10.500 -28 -8 -42 -3 -50" fill="none" stroke="${C.karst[2]}" stroke-width="3" stroke-linecap="round"/></g>`
/** A hill of rice terraces, 52 wide and 34 tall: each step is a wall and the paddy on top of it. */
const step = (w, y, fill) => `<ellipse cy="${y + 3}" rx="${w}" ry="${r5(w * 0.3)}" fill="${C.terrace[3]}"/><ellipse cy="${y}" rx="${w}" ry="${r5(w * 0.3)}" fill="${fill}"/>`
const TERRACE = `<g id="terrace">${step(26, -4, C.terrace[0])}${step(20, -11, C.terrace[1])}${step(14, -18, C.terrace[2])}${step(8, -24, C.terrace[0])}</g>`
/** A round felt tent of the grasslands, 38 wide. */
const YURT = `<g id="yurt"><ellipse cx="2" cy="1" rx="23" ry="4.500" fill="${C.shadow}" opacity="0.14"/><path d="M-17 1V-13H17V1Q0 5 -17 1Z" fill="#fff"/><path d="M6 -13H17V1Q12 2.500 6 3Z" fill="${C.snow[1]}"/><path d="M-19.500 -12Q-11 -27 0 -29Q11 -27 19.500 -12Q0 -8 -19.500 -12Z" fill="#fff7f0"/><path d="M0 -29Q11 -27 19.500 -12Q14 -10.500 8 -10Q7 -21 0 -29Z" fill="#efdccd"/><path d="M-17 -10.500Q0 -6.500 17 -10.500V-6.500Q0 -2.500 -17 -6.500Z" fill="#ff8fb8"/><rect x="-4.500" y="-9" width="9" height="12.500" rx="2.500" fill="#ff6b6b"/><circle cx="1.500" cy="-2.500" r="1.200" fill="#ffe189"/><circle cy="-29" r="3" fill="#ffc83d"/></g>`
/** A sheep, 16 wide. */
const SHEEP = `<g id="sheep"><rect x="-5" y="-4" width="2.400" height="5" rx="1.200" fill="#3a3340"/><rect x="2.500" y="-4" width="2.400" height="5" rx="1.200" fill="#3a3340"/><ellipse cy="-7" rx="8" ry="5.500" fill="#fff"/><ellipse cx="2" cy="-5.500" rx="6" ry="3.500" fill="${C.snow[1]}"/><ellipse cx="-1" cy="-8" rx="6.500" ry="4" fill="#fff"/><circle cx="8" cy="-9" r="3.200" fill="#3a3340"/></g>`
/** A tuft of grass, 16 wide. */
const TUFT = `<g id="tuft"><path d="M-8 0Q-7 -7 -3 -9Q-4 -4 -2 0ZM-3 0Q-2 -10 2 -13Q1 -6 3 0ZM2 0Q4 -7 9 -8Q6 -4 7 0Z" fill="${C.grass}"/></g>`
/** A crescent dune, 44 wide. */
const dune = ([x, y], s, k = 2) => `<path d="M-22 4Q0 -16 22 4Q0 -5 -22 4Z" transform="translate(${r5(x)} ${r5(y)}) scale(${s})" fill="${C.sand[k]}"/>`
/** A field: a patch of crops with its furrows. */
const field = ([x, y], turn, fill, k = 1) =>
  `<g transform="translate(${r5(x)} ${r5(y)}) rotate(${turn}) scale(${k})"><rect x="-17" y="-10" width="34" height="20" rx="5" fill="${fill}"/><path d="M-11 -4H11M-11 3H11" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="0.5"/></g>`
const wave = ([x, y], s = 1) => `<path d="M-24 0q12 -12 24 0t24 0" transform="translate(${r5(x)} ${r5(y)}) scale(${s})"/>`
/** A junk with three red sails, 80 wide, sitting on the water. */
const sail = (x, w, top, foot) => {
  const h = top - foot
  const battens = [0.28, 0.52, 0.76].map((t) => `<path d="M${x - w / 2 + 1} ${r5(top - h * t - 1)}Q${x} ${r5(top - h * t + 2)} ${x + w / 2 - 1} ${r5(top - h * t - 1)}"/>`).join('')
  return `<path d="M${x - w / 2 + 2} ${top + 3}Q${x} ${top - 3} ${x + w / 2} ${top + 2}L${x + w / 2 + 2} ${foot}Q${x} ${foot + 4} ${x - w / 2} ${foot}Z" fill="#ff6b6b"/><path d="M${x + w / 6} ${top}Q${x + w / 3} ${top} ${x + w / 2} ${top + 2}L${x + w / 2 + 2} ${foot}Q${x + w / 3} ${foot + 2} ${x + w / 6 + 2} ${foot + 3}Z" fill="#d9485e"/><g fill="none" stroke="#ffa3a3" stroke-width="1.600" stroke-linecap="round">${battens}</g>`
}
const JUNK = `<g id="junk"><ellipse cx="2" cy="9" rx="44" ry="6" fill="#fff" opacity="0.55"/><path d="M-15 -46V0M9 -60V0M27 -38V0" fill="none" stroke="#6b432e" stroke-width="2.500" stroke-linecap="round"/><path d="M9 -60L20 -57L9 -53Z" fill="#ff8fb8"/>${sail(-15, 22, -44, -12)}${sail(9, 30, -52, -11)}${sail(28, 17, -36, -12)}<path d="M-36 -7Q-30 9 -18 10H20Q33 9 40 -11L25 -5H-22Z" fill="#a46e4b"/><path d="M-36 -7L-22 -5H25L40 -11L38.500 -14L25 -9H-22L-35 -11Z" fill="#c99266"/><path d="M-27 4Q-10 7 22 4" fill="none" stroke="#8a5b3d" stroke-width="2" stroke-linecap="round"/></g>`
/** A watchtower of the Great Wall, 22 wide and 30 tall. */
const TOWER = `<g id="tower"><ellipse cx="2" cy="1" rx="14" ry="3" fill="${C.shadow}" opacity="0.16"/><path d="M-9 0V-20H9V0Q0 2 -9 0Z" fill="${C.stone[2]}"/><path d="M3 -20H9V0Q6 0.700 3 1Z" fill="${C.stone[0]}"/><path d="M-11.500 -19V-27H-7V-24H-2.500V-27H2.500V-24H7V-27H11.500V-19Z" fill="${C.stone[2]}"/><path d="M7 -27H11.500V-19H5V-24H7Z" fill="${C.stone[0]}"/><path d="M-3 0V-9Q0 -13 3 -9V0Z" fill="${C.stone[1]}"/></g>`
const FLAG = `<g id="flag"><path d="M0 -27V-41" fill="none" stroke="#8a5b3d" stroke-width="1.800" stroke-linecap="round"/><path d="M0.500 -41L11 -37.500L0.500 -34Z" fill="#ff6b6b"/></g>`
/** A five-petal plum blossom, 26 across. */
const FLOWER = `<g id="flower">${[0, 72, 144, 216, 288].map((a) => `<circle cy="-7.500" r="6.500" transform="rotate(${a})" fill="#ffc4da"/>`).join('')}${[0, 72, 144, 216, 288].map((a) => `<circle cy="-5" r="3" transform="rotate(${a})" fill="#ff8fb8"/>`).join('')}<circle r="3.600" fill="#ffc83d"/></g>`
const BUD = `<g id="bud"><circle r="5.500" fill="#ff8fb8"/><circle cx="-1.500" cy="-1.500" r="2.200" fill="#ffc4da"/></g>`

// ---- Where things go ----
/** The places she flies to, on their real spots. */
const PLACES = {
  bamboo: at([104.07, 30.67]), // Chengdu, below the panda mountains
  wall: at([116.0, 40.4]), // the Great Wall at Badaling, by Beijing
  hotpot: at([106.55, 29.56]), // Chongqing, the home of hotpot
  ice: at([126.6, 45.8]), // Harbin and its ice festival
  dumplings: at([121.47, 31.23]), // Shanghai
  tea: at([120.15, 30.27]), // Hangzhou and its Dragon Well tea hills
}
/**
 * Their pins. A pin is an eighth of the map wide (a seventh on a phone), and Chengdu and Chongqing are close
 * together, so those two are nudged apart until neither covers the other: the pandas up into their mountains, the hotpot
 * down the Yangtze. Hangzhou is next door to Shanghai, so the tea hill sits a little south-west of its real spot, in the green
 * hills, and Shanghai moves up the coast.
 */
const nudge = ([x, y], dx, dy) => [x + dx, y + dy]
const PINS = { ...PLACES, bamboo: nudge(PLACES.bamboo, -76, -30), hotpot: nudge(PLACES.hotpot, 60, -20), dumplings: nudge(PLACES.dumplings, 40, -70), tea: nudge(PLACES.tea, -50, 56) }
const PIN_R = 92
const clearOfPins = (p, by = PIN_R) => Object.values(PINS).every((pin) => dist(pin, p) > by)

/** The Great Wall's real line, from the fort at Jiayuguan in the desert to the sea at Shanhaiguan. */
const WALL = fine([[98.3, 39.8], [100.4, 39.05], [102.6, 38.0], [104.6, 37.45], [106.4, 38.3], [108.3, 38.05], [109.9, 38.5], [111.5, 39.4], [113.3, 40.05], [114.9, 40.85], [116.0, 40.35], [117.3, 40.7], [118.6, 40.25], [119.75, 40.0]].map(at), 6)
const towers = along(WALL, 62, 6).filter(({ p }) => clearOfPins(p, PIN_R + 6))

/** Things that stand somewhere on purpose; the scattered trees keep clear of them. */
const kept = []
const keep = (p, r) => (kept.push({ p, r }), p)
const roomy = (p, r) => kept.every((k) => dist(k.p, p) > k.r + r)

// The snowy mountains: Everest and the Himalayas along the southern border, the Kunlun along the plateau's northern
// edge.
const peaks = []
const tryPeak = (ll, w) => {
  const p = at(ll)
  const h = w * 0.94
  const foot = [[-w * 0.5, 0], [w * 0.5, 0], [0, -h], [0, h * 0.14]].every(([dx, dy]) => onLand([p[0] + dx, p[1] + dy]) && toBorder([p[0] + dx, p[1] + dy]) > 6)
  if (!foot || !clearOfPins([p[0], p[1] - h * 0.4], PIN_R + w * 0.3)) return
  if (peaks.some((o) => Math.hypot(o.p[0] - p[0], (o.p[1] - p[1]) * 1.5) < (o.w + w) * 0.4)) return
  peaks.push({ p, w, h })
  keep([p[0], p[1] - h * 0.35], w * 0.42)
}
// Everest first, the biggest: up in the plateau's open middle (the user moved it off the border, where it crowded
// its neighbour), on the real Everest's line of longitude.
for (let lat = 31.4; !peaks.length; lat += 0.15) tryPeak([86.93, lat], 100)
for (const [lon, lat, w] of [
  // the Himalayas (the plateau's middle stays open: a few big peaks read calmer than a crowd of small ones)
  [90.6, 28.75, 76],
  // the Kunlun
  [82.6, 35.8, 72], [94.2, 35.6, 66],
  // (no Tian Shan peak in the desert: the user took it out)
])
  tryPeak([lon, lat], w)
peaks.sort((a, b) => a.p[1] - b.p[1])
const everest = peaks.find((k) => k.w === 100)

// The little lakes of the plateau.
const TARNS = [[89.2, 31.3, 13], [96.4, 34.4, 10]].map(([lon, lat, r]) => ({ p: keep(at([lon, lat]), r + 6), r }))

// The desert: crescent dunes over the Taklamakan and the Gobi, and where the camels walk.
const CAMELS = keep(at([83.6, 39.3]), 62)
const dunes = []
for (let i = 0; i < 9000 && dunes.length < 11; i++) {
  const p = [90 + rnd() * 760, 150 + rnd() * 330]
  if (!isDesert(p) || toBorder(p) < 26 || !roomy(p, 24) || dunes.some((d) => dist(d, p) < 96) || toLine(p, WALL) < 30) continue
  if (RIVERS[0].lines.some((l) => toLine(p, l) < 26) || !inside(DESERT, [p[0] + 30, p[1] + 26])) continue
  dunes.push(p)
}
dunes.sort((a, b) => a[1] - b[1])

// The grasslands: three round tents, a flock of sheep, tufts of grass.
const yurts = [[112.6, 43.1, 1.15], [119.2, 48.6, 1.05]].map(([lon, lat, k]) => ({ p: keep(at([lon, lat]), 24 * k), k }))
const sheep = [[114.5, 43.5], [115.3, 44.1], [119.4, 46.1], [118.5, 46.6]].map((ll) => keep(at(ll), 9))
const tufts = []
for (let i = 0; i < 900 && tufts.length < 5; i++) {
  const p = [900 + rnd() * 280, 60 + rnd() * 330]
  if (!isSteppe(p) || toBorder(p) < 16 || !roomy(p, 12) || tufts.some((t) => dist(t, p) < 80) || toLine(p, WALL) < 24) continue
  tufts.push(p)
}

// The bamboo mountains, where the giant pandas live (the Qinling), and the Bamboo Sea in the south of Sichuan.
const PANDA = keep(at([107.4, 34.05]), 34)
const bamboos = [
  ...[[-44, 2, 1], [-27, -8, 0.8], [38, 6, 0.95], [56, -3, 0.75]].map(([dx, dy, k]) => ({ p: [PANDA[0] + dx, PANDA[1] + dy], k })),
  ...[[104.6, 27.9, 0.9]].map(([lon, lat, k]) => ({ p: at([lon, lat]), k })),
].filter(({ p }) => onLand(p))
bamboos.forEach(({ p, k }) => keep([p[0], p[1] - 22 * k], 20 * k))

// The Li River's hills by Guilin; rice terraces in the hills of the south.
const KARSTS = [[113.3, 25.75, 1.1], [114.2, 25.6, 0.9], [112.95, 25.1, 1]].map(([lon, lat, k]) => ({ p: at([lon, lat]), k })).sort((a, b) => a.p[1] - b.p[1])
KARSTS.forEach(({ p, k }) => keep([p[0], p[1] - 22 * k], 24 * k))
const terraces = [[101.7, 23.6, 1.15], [117.3, 25.5, 1]].map(([lon, lat, k]) => ({ p: keep(at([lon, lat]), 26 * k), k }))

// Fields along the two great rivers: rice, wheat and yellow rapeseed.
const fields = [
  [114.6, 35.9, -12, 0], [117.6, 34.4, -8, 2], [113.3, 37.5, 6, 1], [115.2, 31.6, 10, 0], [112.2, 28.3, 4, 2], [119.6, 29.6, -12, 1],
  [111.2, 36.6, -10, 2], [117.4, 28.4, 6, 0], [121.6, 41.2, -8, 0],
]
  .map(([lon, lat, turn, tone]) => ({ p: at([lon, lat]), turn, tone }))
  .filter(({ p }) => clearOfPins(p, PIN_R + 14) && RIVERS.every((r) => r.lines.every((l) => toLine(p, l) > 22)))
fields.forEach(({ p }) => keep(p, 20))

// Snow lying in drifts in the north-east.
const drifts = []
for (let i = 0; i < 900 && drifts.length < 8; i++) {
  const p = [1040 + rnd() * 380, 40 + rnd() * 330]
  if (!isNorthEast(p) || toBorder(p) < 30 || drifts.some((d) => dist(d.p, p) < 110)) continue
  drifts.push({ p, r: 20 + rnd() * 14, turn: wob(20) })
}

// Trees, on a loose grid tried in a shuffled order: pines in the cold north-east, round trees (one in five in pink
// blossom) over the green east, darker ones and palms in the warm south. Clear of the rivers, the wall and the pins.
const riverLines = RIVERS.flatMap((r) => r.lines)
const trees = []
const roomFor = (p, r, gap) => trees.every((t) => dist(t.p, p) > t.r + r + gap)
const spots = []
for (let gy = 30; gy < 990; gy += 11) for (let gx = 600; gx < 1440; gx += 11) spots.push([gx, gy])
for (let i = spots.length - 1; i > 0; i--) {
  const j = Math.floor(rnd() * (i + 1))
  ;[spots[i], spots[j]] = [spots[j], spots[i]]
}
// Few and big, with wide room between them: the green east stays calm (the user found it too busy).
for (const p of spots) {
  const kind = isNorthEast(p) ? 'pine' : isSouth(p) ? 'south' : isEast(p) ? 'east' : null
  if (!kind) continue
  const r = kind === 'pine' ? 11.5 + rnd() * 3 : 13.5 + rnd() * 5
  const gap = kind === 'pine' ? 50 : 54
  if (toBorder(p) < r + 5 || !roomFor(p, r, gap) || !roomy(p, r + 3) || !clearOfPins(p, PIN_R - 22 + r)) continue
  if (riverLines.some((l) => toLine(p, l) < r + 7) || toLine(p, WALL) < r + 16 || inside(PLATEAU, [p[0] - 14, p[1]])) continue
  trees.push({ p, r, kind, pink: kind !== 'pine' && trees.length % 5 === 2, palm: kind === 'south' && toBorder(p) < 46 && p[1] > 780 })
}
// Hainan is all palms.
for (const [lon, lat] of [[109.5, 19.4], [110.3, 19.0], [109.3, 18.75]]) trees.push({ p: at([lon, lat]), r: 15, kind: 'south', palm: true })
trees.sort((a, b) => a.p[1] - b.p[1])

// Where each world's little surprise happens (her taps, ChinaMap.tsx): a sparkle on Everest's snow, the camels, the
// panda, a firework over the fields, a flurry of snow, the dragon in the sea.
const SPOTS = {
  everest: [everest.p[0], everest.p[1] - everest.w * 0.74],
  camels: CAMELS,
  panda: PANDA,
  sheep: at([115.4, 44.7]),
  firework: at([116.6, 34.6]),
  snow: at([123.6, 50.2]),
  dragon: [1352, 778],
}
/** How near the wall's line a tap still counts as the wall, and how near the panda as the panda (map units). */
const WALL_REACH = 34
const PANDA_REACH = 78

// ---- The picture ----
const landPath = [MAINLAND, HAINAN, ...ISLANDS].map(softRing).join('')
const riverPaths = (grow = 0) => RIVERS.map((r) => `<g stroke-width="${r.w + grow}">${r.lines.map((l) => `<path d="${smooth(l)}"/>`).join('')}</g>`).join('')
/** Round foothills along a line, so one world's edge is bumpy instead of ruled. */
const bumps = (line, step, sizes, dx = 0, dy = 0) => along(line, step).map(({ p }, i) => `<circle cx="${r5(p[0] + dx)}" cy="${r5(p[1] + dy)}" r="${sizes[i % sizes.length]}"/>`).join('')
const plateauEdge = fine(PLATEAU_EDGE.map(at), 5)
const wallPath = smooth(WALL)

// The neighbours' own mountains, forests and grass, as pale as their land.
const GHOSTS = {
  peaks: [[81.5, 29.0], [88.6, 27.2], [76.2, 33.6], [74.4, 40.6], [95.6, 27.3], [91.5, 49.3]].map(at),
  trees: [[97, 21.5], [99.8, 19.5], [102.6, 20.4], [104.6, 21.9], [95.4, 23.6], [103.6, 17.4], [106.2, 18.6], [127.6, 40.9], [127.2, 37.6], [129.6, 42.6], [133.5, 49.5], [128.6, 51.6], [123.5, 54.5], [112.4, 53.2], [117.6, 52.6], [106.6, 52.4], [100.5, 53.6], [93.5, 54.4], [86.5, 53.5], [131.4, 33.4], [134.6, 35.2], [139.2, 37.4], [80.5, 26.3], [77.4, 28.6], [84.5, 24.6], [79.2, 22.8], [88.4, 23.4], [74.6, 25.4]].filter((_, i) => i % 2 === 0).map(at),
  tufts: [[101.5, 46.6], [105.6, 45.2], [110.5, 46.4], [97.5, 46], [93.6, 46.6], [103.6, 48.6], [108.5, 48.9], [114.2, 47.4], [72.5, 46.5], [76.6, 48.2], [69.6, 44.4], [81.5, 50.5], [68.4, 49.6], [73.5, 51.6], [100.2, 43.6]].filter((_, i) => i % 2 === 0).map(at),
}

// A plum branch in blossom, reaching in from the top-left corner over the quiet land there.
const twig = (pts, w) => `<path d="${smooth(pts)}" stroke-width="${w}"/>`
const BRANCH = {
  wood: [
    twig([[-30, 22], [40, 46], [104, 44], [168, 66], [226, 60]], 15),
    twig([[226, 60], [262, 56], [300, 70], [330, 64]], 9),
    twig([[330, 64], [352, 60], [372, 68]], 5),
    twig([[96, 44], [128, 22], [166, 16], [196, 24]], 8),
    twig([[196, 24], [214, 28], [232, 20]], 4.5),
    twig([[158, 64], [176, 92], [204, 106], [222, 128]], 8),
    twig([[222, 128], [230, 142], [244, 150]], 4.5),
    twig([[40, 46], [56, 78], [50, 108]], 7),
    twig([[50, 108], [46, 122], [54, 136]], 4),
    twig([[262, 56], [278, 36], [296, 30]], 4.5),
    twig([[204, 106], [226, 100], [240, 104]], 4),
  ],
  flowers: [[130, 22, 1.1, 10], [196, 26, 0.9, 40], [228, 62, 1.2, 0], [300, 68, 1, 25], [176, 92, 1, 50], [222, 128, 1.1, 15], [56, 80, 1.05, 30], [66, 40, 0.85, 5], [278, 38, 0.8, 60], [346, 60, 0.8, 20], [104, 60, 0.75, 45]],
  buds: [[166, 16], [232, 20], [372, 68], [244, 150], [54, 136], [296, 30], [240, 104], [50, 108], [262, 80], [150, 44]],
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">
  <title>Bao Bao's map of China: the deserts, the snowy mountains, the grasslands, the two great rivers and the Great Wall</title>
  <defs>
    <linearGradient id="sea" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="${C.sea[0]}"/><stop offset="1" stop-color="${C.sea[1]}"/></linearGradient>
    <path id="land" d="${landPath}"/>
    ${TREE}
    ${BLOSSOM}
    ${JUNGLE}
    ${NORTH}
    ${PALM}
    ${PEAK}
    ${BAMBOO}
    ${KARST}
    ${TERRACE}
    ${YURT}
    ${SHEEP}
    ${TUFT}
    ${JUNK}
    ${TOWER}
    ${FLAG}
    ${FLOWER}
    ${BUD}
    <g id="near">${NEIGHBOURS.map((rings, i) => rings.map((r) => `<path d="${softRing(r)}" fill="${C.near[i % C.near.length]}"/>`).join('')).join('')}</g>
    <clipPath id="in"><use href="#land"/></clipPath>
  </defs>
  <!-- the sea -->
  <rect width="${W}" height="${H}" fill="url(#sea)"/>
  <!-- pale shallows along every shore; the neighbours, quiet -->
  <g fill="none" stroke="${C.shallows}" stroke-linejoin="round">
    <g stroke-width="46" opacity="0.4"><use href="#near"/><use href="#land"/></g>
    <g stroke-width="20" opacity="0.5"><use href="#near"/><use href="#land"/></g>
  </g>
  <use href="#near" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>
  <g fill="${C.ghost}">
    ${GHOSTS.peaks.map((p, i) => `<path d="M-30 0L-4 -36Q0 -41 4 -36L30 0Z" transform="translate(${P(p)}) scale(${1 + (i % 3) * 0.2})"/>`).join('')}
    ${GHOSTS.trees.map((p, i) => `<circle cx="${r5(p[0])}" cy="${r5(p[1])}" r="${15 + (i % 3) * 3}"/><circle cx="${r5(p[0] + 22)}" cy="${r5(p[1] + 8)}" r="${11 + (i % 2) * 3}"/>`).join('')}
    ${GHOSTS.tufts.map((p, i) => `<path d="M-8 0Q-7 -7 -3 -9Q-4 -4 -2 0ZM-3 0Q-2 -10 2 -13Q1 -6 3 0ZM2 0Q4 -7 9 -8Q6 -4 7 0Z" transform="translate(${P(p)}) scale(${1.5 + (i % 3) * 0.3})"/>`).join('')}
  </g>
  <!-- China: a soft shadow, a white rim, then its worlds -->
  <use href="#land" transform="translate(5 9)" fill="${C.shadow}" opacity="0.16"/>
  <use href="#land" fill="#fff" stroke="#fff" stroke-width="13" stroke-linejoin="round"/>
  <g clip-path="url(#in)">
    <rect width="${W}" height="${H}" fill="${C.green}"/>
    <path d="${softRing(SOUTH)}" fill="${C.south}"/>
    <g fill="${C.glade}">${trees.filter((t, i) => t.kind !== 'pine' && i % 4 === 0).map(({ p, r }) => `<ellipse cx="${r5(p[0] + 22)}" cy="${r5(p[1] + 16)}" rx="${r5(r * 2.1)}" ry="${r5(r * 1.25)}"/>`).join('')}</g>
    <path d="${softRing(STEPPE)}" fill="${C.steppe}"/>
    <g fill="${C.steppeLight}">${tufts.filter((_, i) => i % 2 === 0).map((p) => `<ellipse cx="${r5(p[0] + 20)}" cy="${r5(p[1] + 14)}" rx="34" ry="17"/>`).join('')}</g>
    <path d="${softRing(NORTH_EAST)}" fill="${C.cold}"/>
    <g fill="#fff" opacity="0.8">${drifts.map(({ p, r, turn }) => `<ellipse cx="${r5(p[0])}" cy="${r5(p[1])}" rx="${r5(r * 1.5)}" ry="${r5(r * 0.62)}" transform="rotate(${Math.round(turn)} ${r5(p[0])} ${r5(p[1])})"/>`).join('')}</g>
    <path d="${softRing(DESERT)}" fill="${C.sand[0]}"/>
    <g fill="${C.sand[3]}">${dunes.filter((_, i) => i % 3 === 0).map((p) => `<ellipse cx="${r5(p[0] - 26)}" cy="${r5(p[1] + 22)}" rx="58" ry="24"/>`).join('')}</g>
    <g fill="none" stroke="${C.water[0]}" stroke-linecap="round" stroke-linejoin="round">${riverPaths()}</g>
    <g fill="none" stroke="${C.water[1]}" stroke-linecap="round" stroke-dasharray="10 38" opacity="0.9">${RIVERS.map((r) => `<g stroke-width="${Math.max(2.5, r.w * 0.28)}">${r.lines.map((l) => `<path d="${smooth(l)}"/>`).join('')}</g>`).join('')}</g>
    <path d="${softRing(PLATEAU)}" fill="${C.plateau}"/>
    <g fill="${C.plateau}">${bumps(plateauEdge, 34, [15, 21, 13, 18], 3, -3)}</g>
    <g fill="${C.plateauLight}">${peaks.filter((k, i) => i % 3 === 0 && isPlateau(k.p)).map(({ p, w }) => `<ellipse cx="${r5(p[0] - w * 0.5)}" cy="${r5(p[1] + 20)}" rx="${r5(w * 0.8)}" ry="${r5(w * 0.3)}"/>`).join('')}</g>
  </g>
  <!-- the plateau's lakes: Qinghai Lake is the real one -->
  <path d="${softRing(QINGHAI)}" fill="${C.water[0]}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>
  ${TARNS.map(({ p, r }) => `<ellipse cx="${r5(p[0])}" cy="${r5(p[1])}" rx="${r}" ry="${r5(r * 0.6)}" fill="${C.water[0]}"/><ellipse cx="${r5(p[0] - r * 0.2)}" cy="${r5(p[1] - r * 0.14)}" rx="${r5(r * 0.5)}" ry="${r5(r * 0.22)}" fill="${C.water[1]}"/>`).join('\n  ')}
  <!-- the desert: dunes -->
  ${dunes.map((p, i) => dune(p, 0.85 + (i % 3) * 0.2, i % 3 === 1 ? 1 : 2)).join('\n  ')}
  <!-- fields by the rivers -->
  ${fields.map(({ p, turn, tone }) => field(p, turn, C.field[tone])).join('\n  ')}
  <!-- the snowy mountains, far ones first -->
  ${peaks.map(({ p, w }) => put('peak', p, w / 100)).join('\n  ')}
  <!-- the grasslands: tufts, sheep and round tents -->
  ${tufts.map((p, i) => put('tuft', p, 0.9 + (i % 3) * 0.15)).join('\n  ')}
  ${sheep.map((p, i) => put('sheep', p, 1.05, i % 2 === 1)).join('\n  ')}
  ${yurts.map(({ p, k }) => put('yurt', p, k)).join('\n  ')}
  <!-- the Great Wall: its shadow, the wall, the walk on top, the battlements, then the towers -->
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="${wallPath}" transform="translate(3 6)" stroke="${C.shadow}" stroke-width="12" opacity="0.14"/>
    <path d="${wallPath}" stroke="${C.stone[0]}" stroke-width="15"/>
    <path d="${wallPath}" transform="translate(0 -4)" stroke="${C.stone[2]}" stroke-width="9"/>
    <path d="${wallPath}" transform="translate(0 -8.500)" stroke="${C.stone[1]}" stroke-width="4" stroke-dasharray="1 9"/>
  </g>
  ${towers.map(({ p }, i) => put('tower', [p[0], p[1] + 5], 1.2) + (i % 2 === 0 ? put('flag', [p[0], p[1] + 5], 1.2) : '')).join('\n  ')}
  <!-- bamboo, the Li River's hills in their mist, rice terraces -->
  ${terraces.map(({ p, k }) => put('terrace', p, k)).join('\n  ')}
  <ellipse cx="${r5(at([113.7, 25.3])[0])}" cy="${r5(at([113.7, 25.3])[1] + 2)}" rx="62" ry="10" fill="#fff" opacity="0.5"/>
  ${KARSTS.map(({ p, k }) => put('karst', p, k)).join('\n  ')}
  <ellipse cx="${r5(at([113.4, 25.2])[0])}" cy="${r5(at([113.4, 25.2])[1] + 5)}" rx="44" ry="6" fill="#fff" opacity="0.7"/>
  ${bamboos.sort((a, b) => a.p[1] - b.p[1]).map(({ p, k }) => put('bamboo', p, k)).join('\n  ')}
  <!-- the trees, far ones first -->
  ${trees.map(({ p, r, kind, pink, palm }) => (palm ? put('palm', p, r / 17) : kind === 'pine' ? put('north', [p[0], p[1] + r * 0.6], r / 11.5) : put(pink ? 'blossom' : kind === 'south' ? 'jungle' : 'tree', p, r / 10))).join('\n  ')}
  <!-- the sea: little waves and a junk sailing home -->
  <g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.85">
    ${[[1330, 500], [1452, 610], [1250, 700], [1420, 880], [1300, 940], [930, 905], [1440, 250], [420, 965], [1466, 470]].map((p, i) => wave(p, 0.8 + (i % 3) * 0.15)).join('\n    ')}
  </g>
  ${put('junk', [1262, 632], 1.25)}
  ${put('junk', [985, 938], 0.7, true)}
  <!-- a plum branch in blossom -->
  <g transform="scale(1.3)">
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <g stroke="#8a5b3d">${BRANCH.wood.join('')}</g>
    <g stroke="#b17d56" transform="translate(-1 -2.500)" opacity="0.8">${BRANCH.wood.slice(0, 2).join('').replace(/stroke-width="[\d.]+"/g, 'stroke-width="3.500"')}</g>
  </g>
  ${BRANCH.buds.map((p) => put('bud', p, 1)).join('')}
  ${BRANCH.flowers.map(([x, y, k, turn]) => `<use href="#flower" transform="translate(${x} ${y}) rotate(${turn}) scale(${k})"/>`).join('')}
  </g>
  ${process.argv.includes('--pins') ? Object.values(PINS).map((p) => `<circle cx="${r5(p[0])}" cy="${r5(p[1])}" r="90" fill="#fff" stroke="#ffc83d" stroke-width="7" opacity="0.92"/>`).join('') : ''}
</svg>
`
await writeFile(OUT, svg)
if (outAt > 0) await sharp(Buffer.from(svg), { density: 110 }).resize(1500).png().toFile(OUT.replace(/\.svg$/, '.png'))
else await sharp(Buffer.from(svg), { density: 144 }).resize(2100).webp({ quality: 88 }).toFile(OUT.replace(/\.svg$/, '.webp'))

const pct = ([x, y]) => `[${((x / W) * 100).toFixed(1)}, ${((y / H) * 100).toFixed(1)}]`
const xy = ([x, y]) => `[${Math.round(x)}, ${Math.round(y)}]`
const pts = (ring) => `[${ring.map(xy).join(', ')}]`
/** A shape for her taps: coarse, and only the part near the picture. */
const coarse = (r, tol = 5) => thinRing(clipRing(r, -60, -60, W + 60, H + 60), tol)
if (outAt < 0) {
  const land = `// Where things are on Bao Bao's map of China (assets/scene-china-map.svg). Written by scripts/china-map.mjs together
// with the picture, so the two can't drift apart: don't edit it by hand, change the script and run it again.

export type Pt = readonly [x: number, y: number]

/** The picture's size in map units. */
export const MAP_W = ${W}
export const MAP_H = ${H}

/** The six pins, in % of the map: on their real spots, the three in the middle nudged apart so none covers another. */
export const PINS = {
${Object.entries(PINS).map(([id, p]) => `  ${id}: ${pct(p)},`).join('\n')}
} as const

/** The mainland's outline and Hainan's, in map units. */
// prettier-ignore
export const MAINLAND: Pt[] = ${pts(thinRing(MAINLAND, 3))}
// prettier-ignore
export const HAINAN: Pt[] = ${pts(thinRing(HAINAN, 2))}
/** The neighbours' land (coarse): a tap outside China that isn't on one of these is in the sea. */
// prettier-ignore
export const NEIGHBOURS: Pt[][] = [
${NEIGHBOURS.flat().filter((r) => area(r) > 400).map((r) => `  ${pts(coarse(r))},`).join('\n')}
]
/** China's worlds, each bigger than the country where it meets the border. Test them in this order: the snowy plateau, the desert, the cold north-east, the grasslands; the rest is the green east. */
// prettier-ignore
export const PLATEAU: Pt[] = ${pts(coarse(PLATEAU, 3))}
// prettier-ignore
export const DESERT: Pt[] = ${pts(coarse(DESERT, 3))}
// prettier-ignore
export const NORTH_EAST: Pt[] = ${pts(coarse(NORTH_EAST, 3))}
// prettier-ignore
export const STEPPE: Pt[] = ${pts(coarse(STEPPE, 3))}
/** The Great Wall's line, and how far from it a tap still counts as the wall. */
// prettier-ignore
export const WALL: Pt[] = ${pts(thin(WALL, 2))}
export const WALL_REACH = ${WALL_REACH}
/** The tops of the wall's watchtowers, west to east: they light up one after another. */
export const TOWERS: Pt[] = ${pts(towers.map(({ p }) => [p[0], p[1] - 22]))}
/** How far from the panda a tap still counts as the panda. */
export const PANDA_REACH = ${PANDA_REACH}

/** Where the map's friends live and where each world's surprise happens, in map units: a sparkle on Everest, the camels, the panda in the bamboo, a sheep on the grass, a firework over the fields, a flurry of snow, the dragon in the sea. */
export const SPOTS = { ${Object.entries(SPOTS).map(([id, p]) => `${id}: ${xy(p)}`).join(', ')} } as const
`
  await writeFile(LAND, land)
}

console.log(`${path.relative(root, OUT)}: ${(svg.length / 1024).toFixed(1)} KB, ${peaks.length} peaks, ${trees.length} trees, ${dunes.length} dunes, ${tufts.length} tufts, ${towers.length} towers, ${fields.length} fields`)
console.log('pins (% of the map):', Object.entries(PINS).map(([id, p]) => `${id} ${pct(p)}`).join(', '))
console.log('spots:', Object.entries(SPOTS).map(([id, p]) => `${id} ${xy(p)}`).join(', '))
