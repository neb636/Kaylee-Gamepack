// Snow Coats' tundra (the Poles), drawn by hand: one stretch of Arctic land in three seasons.
//   node scripts/poles-coats-art.mjs            writes src/world/places/poles/assets/bg-coats-{sky,ground}-*.webp
//   node scripts/poles-coats-art.mjs --svg      also keeps the SVGs in qa-output/poles-coats/ to look at
// The game shows the pictures as pixels (it rewrites its SVG every frame, so a big vector drawing under her strokes
// would be redrawn with it). Change the drawing here and run it again; never edit the pictures.
//
// The same land in every season, so the hills stay where they are while the snow comes and goes over them:
//   sky-late / sky-winter / sky-summer        1600 x 700, standing on the ground line (its bottom edge). The top is the
//                                             flat sky color the game carries on above it (SKY in SnowCoats.tsx).
//   ground-late / ground-snow / ground-summer 1600 x 800, from the ground line down. Seen from the side like the
//                                             animals on it: far at the top (small, hazy), near at the bottom (big).
// The look is the shelf's (src/world/shelf/STYLE.md): no outlines, a base, a shade and a light, light from the top left.
import { mkdirSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'

const OUT = 'src/world/places/poles/assets'
const KEEP_SVG = process.argv.includes('--svg')
const r1 = (n) => Math.round(n * 2) / 2

/** A seeded random number (the same drawing every run). */
function rng(seed) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// ------------------------------------------------------------------ the three seasons' colors

const SEASONS = {
  late: {
    sky: ['#C6C0D7', '#E9DDE4', '#FBE6D6'],
    cloud: ['#FFFBF6', '#E3D6E8'],
    mountain: ['#B4A8DC', '#9A8CCB', '#C9BFEA'],
    cap: ['#FFFFFF', '#E4DDF6'],
    capSize: 0.34,
    far: ['#C8A0A8', '#B08A9C', '#D9B7B6'],
    mid: ['#DE9A62', '#C67C50', '#EDB57E'],
    near: ['#E8B45C', '#D2964A', '#F3CB7C'],
    lake: ['#A9B4DE', '#8F9CCB', '#D5DAF2'],
    bush: [
      ['#D9654A', '#B94A3C', '#EE8A66'],
      ['#C98A3C', '#A96E30', '#E3AC5C'],
    ],
  },
  winter: {
    sky: ['#BAE1FD', '#D6EDFE', '#EEF6FF'],
    cloud: ['#FFFFFF', '#DCE4FA'],
    mountain: ['#DCE0F8', '#C3C9EE', '#EEF1FD'],
    cap: ['#FFFFFF', '#E8EBFB'],
    capSize: 0.62,
    far: ['#E6EAFB', '#CFD5F3', '#F4F6FE'],
    mid: ['#EFF3FD', '#D9DFF6', '#FBFCFF'],
    near: ['#F7FAFE', '#E1E7F8', '#FFFFFF'],
    lake: ['#CBE3F8', '#B1D2F0', '#E9F4FD'],
    bush: [
      ['#FFFFFF', '#DDE3F7', '#FFFFFF'],
      ['#FFFFFF', '#DDE3F7', '#FFFFFF'],
    ],
  },
  summer: {
    sky: ['#92D3FD', '#BFE5FE', '#E6F5FF'],
    cloud: ['#FFFFFF', '#DCD6FA'],
    mountain: ['#A9B2E6', '#8E97D4', '#C3CAF0'],
    cap: ['#FFFFFF', '#E4DDF6'],
    capSize: 0.2,
    far: ['#9CCFA8', '#7FB793', '#B7E0BC'],
    mid: ['#86CF86', '#62B273', '#A6E09E'],
    near: ['#93D67C', '#6DBB68', '#B4E69A'],
    lake: ['#7CC8F2', '#57AEE2', '#BFE6FA'],
    bush: [
      ['#5DB877', '#409A64', '#86D592'],
      ['#73C76C', '#52A85C', '#9BDD8C'],
    ],
  },
}

// ------------------------------------------------------------------ the sky and the far land (1600 x 700)

const W = 1600
const SKY_H = 700

/** A soft mountain: a bump from the foot line up to its top, its shaded right face, and a snow cap that drips a little. */
function mountain(id, cx, top, half, foot, c, cap, capSize) {
  const bump = `M${cx - half} ${foot} C${r1(cx - half * 0.5)} ${foot} ${r1(cx - half * 0.28)} ${top} ${cx} ${top} C${r1(cx + half * 0.28)} ${top} ${r1(cx + half * 0.5)} ${foot} ${cx + half} ${foot}Z`
  const h = foot - top
  const shade = `M${cx} ${top} C${r1(cx + half * 0.28)} ${top} ${r1(cx + half * 0.5)} ${foot} ${cx + half} ${foot} L${r1(cx + half * 0.2)} ${foot} C${r1(cx + half * 0.22)} ${r1(foot - h * 0.35)} ${r1(cx - half * 0.06)} ${r1(top + h * 0.45)} ${cx} ${top}Z`
  const y = top + h * capSize
  const w = half * 0.7
  // The cap's lower edge: five scallops, deeper in the middle.
  let edge = `M${cx - w} ${top - 20} L${cx - w} ${r1(y - 8)}`
  const n = 5
  for (let i = 0; i < n; i++) {
    const x0 = cx - w + ((2 * w) / n) * i
    const x1 = x0 + (2 * w) / n
    const drop = 10 + (i % 2 ? 16 : 6) + (i === 2 ? 8 : 0)
    edge += ` Q${r1((x0 + x1) / 2)} ${r1(y + drop)} ${r1(x1)} ${r1(y - 8 + (i === n - 1 ? 0 : 4))}`
  }
  edge += ` L${cx + w} ${top - 20}Z`
  return `<clipPath id="${id}"><path d="${bump}"/></clipPath>
    <path d="${bump}" fill="${c[0]}"/>
    <path d="${shade}" fill="${c[1]}"/>
    <g clip-path="url(#${id})"><path d="${edge}" fill="${cap[0]}"/><path d="${shade}" fill="${cap[1]}" clip-path="url(#${id}-cap)"/></g>
    <clipPath id="${id}-cap"><path d="${edge}"/></clipPath>`
}

/** A rolling ridge across the picture through the given heights (evenly spaced), filled down to the bottom. */
function ridge(ys, bottom = SKY_H) {
  const step = (W + 200) / (ys.length - 1)
  const pts = ys.map((y, i) => [-100 + i * step, y])
  let d = `M${pts[0][0]} ${pts[0][1]}`
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]
    const [x1, y1] = pts[i]
    d += ` C${r1(x0 + step * 0.5)} ${y0} ${r1(x1 - step * 0.5)} ${y1} ${r1(x1)} ${y1}`
  }
  return { d: `${d} L${W + 100} ${bottom} L-100 ${bottom}Z`, pts, step }
}

/** The lit left-hand crests: a thin sliver along every stretch that runs uphill to the right. */
function ridgeLight(rg, color) {
  let out = ''
  for (let i = 1; i < rg.pts.length; i++) {
    const [x0, y0] = rg.pts[i - 1]
    const [x1, y1] = rg.pts[i]
    if (y0 - y1 < 14) continue
    const s = rg.step
    out += `<path d="M${r1(x0 + s * 0.35)} ${r1(y0 - (y0 - y1) * 0.28)} C${r1(x0 + s * 0.6)} ${r1(y1 + 4)} ${r1(x1 - s * 0.3)} ${y1} ${r1(x1)} ${y1} C${r1(x1 - s * 0.3)} ${r1(y1 + 9)} ${r1(x0 + s * 0.6)} ${r1(y1 + 16)} ${r1(x0 + s * 0.35)} ${r1(y0 - (y0 - y1) * 0.28)}Z" fill="${color}"/>`
  }
  return out
}

function cloud(x, y, s, c) {
  const e = (cx, cy, rx, ry, fill) => `<ellipse cx="${r1(x + cx * s)}" cy="${r1(y + cy * s)}" rx="${r1(rx * s)}" ry="${r1(ry * s)}" fill="${fill}"/>`
  return `<g>${e(0, 6, 78, 20, c[1])}${e(-34, -4, 34, 24, c[0])}${e(6, -18, 42, 32, c[0])}${e(44, -2, 30, 20, c[0])}${e(0, 2, 74, 16, c[0])}</g>`
}

/** A low scalloped bush (dwarf birch and willow: nothing on the tundra grows tall), standing at x on the line y. */
function bush(x, y, s, c) {
  const e = (cx, cy, rx, ry, fill) => `<ellipse cx="${r1(x + cx * s)}" cy="${r1(y + cy * s)}" rx="${r1(rx * s)}" ry="${r1(ry * s)}" fill="${fill}"/>`
  return `<g>${e(14, -12, 36, 20, c[1])}${e(-16, -14, 26, 18, c[0])}${e(8, -22, 28, 20, c[0])}${e(-2, -8, 44, 14, c[0])}${e(-18, -22, 12, 7, c[2])}${e(4, -32, 13, 7, c[2])}<rect x="${r1(x - 46 * s)}" y="${r1(y - 6 * s)}" width="${r1(96 * s)}" height="${r1(8 * s)}" fill="${c[0]}"/></g>`
}

function sky(name) {
  const c = SEASONS[name]
  const winter = name === 'winter'
  // Winter's and summer's clouds keep to the left: the game's sun stands on the right of both.
  // The far ridge, the middle hills (they dip in the middle for the lake) and the near rise, the same in every season.
  const far = ridge([568, 548, 576, 556, 584, 560, 572, 552, 570])
  const mid = ridge([590, 566, 612, 640, 648, 630, 596, 574, 600])
  const near = ridge([650, 668, 640, 672, 690, 684, 660, 644, 664])
  const clouds =
    name === 'late'
      ? cloud(250, 300, 1.05, c.cloud) + cloud(1180, 350, 0.8, c.cloud)
      : winter
        ? cloud(430, 250, 0.9, c.cloud)
        : cloud(300, 250, 1.2, c.cloud) + cloud(720, 330, 0.8, c.cloud)
  const bushes = [
    [130, 652, 0.62, 0],
    [470, 648, 0.5, 1],
    [1090, 668, 0.55, 0],
    [1420, 650, 0.66, 1],
    [1250, 598, 0.36, 1],
    [330, 590, 0.34, 0],
  ]
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${SKY_H}" width="${W}" height="${SKY_H}">
  <title>Snow Coats: the tundra's far hills, ${name}</title>
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0.22" stop-color="${c.sky[0]}"/><stop offset="0.66" stop-color="${c.sky[1]}"/><stop offset="0.86" stop-color="${c.sky[2]}"/>
    </linearGradient>
    <linearGradient id="lake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.lake[2]}"/><stop offset="1" stop-color="${c.lake[0]}"/></linearGradient>
  </defs>
  <!-- the sky: flat at the top (the game carries that color on above), paler down to the horizon -->
  <rect width="${W}" height="${SKY_H}" fill="url(#sky)"/>
  <!-- clouds -->
  ${clouds}
  <!-- the far mountains -->
  ${mountain('m1', 190, 452, 330, 600, c.mountain, c.cap, c.capSize)}
  ${mountain('m2', 1010, 474, 300, 600, c.mountain, c.cap, c.capSize)}
  ${mountain('m3', 1440, 430, 340, 600, c.mountain, c.cap, c.capSize)}
  ${mountain('m4', 620, 418, 380, 600, c.mountain, c.cap, c.capSize)}
  <!-- the far ridge, hazy -->
  <path d="${far.d}" fill="${c.far[0]}"/>${ridgeLight(far, c.far[2])}
  <!-- the lake between the hills (frozen in winter) -->
  <rect x="-100" y="604" width="${W + 200}" height="96" fill="url(#lake)"/>
  <path d="M520 622 h150 M760 634 h210 M600 646 h90 M900 618 h70" stroke="${c.lake[2]}" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.9"/>
  ${winter ? '<path d="M640 628 l60 14 M840 624 l-44 18" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" fill="none"/>' : ''}
  <!-- the middle hills -->
  <path d="${mid.d}" fill="${c.mid[0]}"/>${ridgeLight(mid, c.mid[2])}
  ${bushes.slice(4).map(([x, y, s, k]) => bush(x, y, s, c.bush[k])).join('')}
  <!-- the near rise, down to the ground line -->
  <path d="${near.d}" fill="${c.near[0]}"/>${ridgeLight(near, c.near[2])}
  ${bushes.slice(0, 4).map(([x, y, s, k]) => bush(x, y, s, c.bush[k])).join('')}
</svg>`
}

// ------------------------------------------------------------------ the ground (1600 x 800), from the ground line down

const GROUND_H = 800

const GROUNDS = {
  late: {
    grad: ['#E8B45C', '#E2A552'],
    band: ['#D2964A', '#F1C778'],
    grass: ['#C98A3C', '#A96E30', '#F3CB7C'],
    bush: SEASONS.late.bush,
    rock: ['#BCB6D6', '#9790BA', '#DEDAF0'],
    lichen: '#F1C778',
    shadow: '#7A4A3C',
    seed: 11,
  },
  snow: {
    grad: ['#F2F6FD', '#F7FAFE'],
    band: ['#E3E9F8', '#FFFFFF'],
    rock: ['#B9BDDC', '#9CA1C8', '#D9DCF0'],
    shadow: '#7C86C4',
    seed: 23,
  },
  summer: {
    grad: ['#93D67C', '#84CC72'],
    band: ['#6DBB68', '#B4E69A'],
    grass: ['#52A85C', '#3E8F52', '#9BDD8C'],
    bush: SEASONS.summer.bush,
    rock: ['#BCB6D6', '#9790BA', '#DEDAF0'],
    lichen: '#B4E69A',
    shadow: '#2F6B4F',
    seed: 37,
  },
}

/** How big a thing standing at depth y is (small on the far ground, big at her feet). */
const depth = (y) => 0.56 + (y / GROUND_H) * 1.1

const at = (x, y, s, body) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${s.toFixed(2)})">${body}</g>`
const shadow = (w, color) => `<ellipse cx="6" cy="2" rx="${w}" ry="${r1(w * 0.2)}" fill="${color}" opacity="0.16"/>`

/** A tuft of grass: five blades fanning out, the right ones shaded, one lit. */
function tuft(c, sh) {
  const blade = (lean, h, w, fill) => `<path d="M${-w} 0 Q${r1(lean * 0.4 - w)} ${-h * 0.6} ${lean} ${-h} Q${r1(lean * 0.5 + w)} ${-h * 0.5} ${w} 0Z" fill="${fill}"/>`
  return `${shadow(26, sh)}<g transform="translate(10 0)">${blade(22, 34, 6, c[1])}</g><g transform="translate(-10 0)">${blade(-20, 32, 6, c[0])}</g>${blade(8, 50, 7, c[1])}<g transform="translate(-4 0)">${blade(-6, 56, 7, c[0])}</g><g transform="translate(-13 0)">${blade(-12, 40, 4, c[2])}</g>`
}

/** Cotton grass, the tundra's white puffs on thin stems. */
function cotton(c, sh) {
  const puff = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFFFFF"/><path d="M${x - r * 0.2} ${y + r} A${r} ${r} 0 0 0 ${x + r} ${y - r * 0.1} A${r * 1.2} ${r * 1.2} 0 0 1 ${x - r * 0.2} ${y + r}Z" fill="#E4DDF6"/>`
  return `${shadow(22, sh)}<path d="M-8 0 Q-12 -30 -16 -52 M4 0 Q8 -36 12 -66 M0 0 Q-2 -20 -1 -38" stroke="${c[1]}" stroke-width="3.5" stroke-linecap="round" fill="none"/>${puff(-16, -58, 11)}${puff(12, -72, 13)}${puff(-1, -42, 9)}<path d="M-14 0 Q-10 -18 -22 -24 Q-12 -14 -6 0Z" fill="${c[0]}"/><path d="M8 0 Q8 -16 20 -22 Q12 -12 14 0Z" fill="${c[1]}"/>`
}

function rock(c, sh, top) {
  return `${shadow(40, sh)}<path d="M-38 0 C-40 -22 -22 -36 -2 -36 C22 -36 40 -22 38 0Z" fill="${c[0]}"/><path d="M6 -35 C24 -33 40 -20 38 0 L12 0 C20 -12 16 -26 6 -35Z" fill="${c[1]}"/><path d="M-28 -16 C-24 -26 -14 -31 -4 -31 C-14 -27 -20 -22 -24 -14Z" fill="${c[2]}"/>${top}`
}

/** A moss cushion with pink flowers on it (purple saxifrage, the first flower of the Arctic summer). */
function cushion(c, sh) {
  const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="4.5" fill="#FF8FB8"/><circle cx="${x - 1}" cy="${y - 1}" r="1.6" fill="#FFE189"/>`
  return `${shadow(44, sh)}<path d="M-44 0 C-44 -20 -24 -30 0 -30 C24 -30 44 -20 44 0Z" fill="${c[0]}"/><path d="M8 -29 C28 -27 44 -18 44 0 L18 0 C24 -10 20 -22 8 -29Z" fill="${c[1]}"/><path d="M-32 -12 C-28 -21 -16 -25 -6 -25 C-16 -22 -24 -18 -28 -10Z" fill="${c[2]}"/>${dot(-18, -14)}${dot(-2, -20)}${dot(12, -11)}${dot(-8, -8)}${dot(26, -6)}`
}

/** A low bush with red berries (late summer's). */
function berries(c, sh) {
  const b = (x, y) => `<circle cx="${x}" cy="${y}" r="5" fill="#D9485E"/><circle cx="${x - 1.5}" cy="${y - 1.5}" r="1.6" fill="#FFA3A3"/>`
  return `${shadow(50, sh)}<ellipse cx="16" cy="-16" rx="36" ry="20" fill="${c[1]}"/><ellipse cx="-18" cy="-16" rx="28" ry="18" fill="${c[0]}"/><ellipse cx="8" cy="-26" rx="30" ry="20" fill="${c[0]}"/><path d="M-48 0 C-48 -14 -30 -18 0 -18 C30 -18 50 -14 50 0Z" fill="${c[0]}"/><ellipse cx="-20" cy="-24" rx="12" ry="6" fill="${c[2]}"/><ellipse cx="4" cy="-36" rx="13" ry="6" fill="${c[2]}"/>${b(-28, -8)}${b(-6, -14)}${b(22, -8)}${b(34, -20)}`
}

/** A snow drift: a white mound with a soft blue shade under its right side. */
function drift(band) {
  return `<ellipse cx="14" cy="2" rx="74" ry="12" fill="${band[0]}"/><path d="M-70 4 C-66 -18 -34 -30 -4 -30 C30 -30 62 -18 70 4Z" fill="#FFFFFF"/><path d="M10 -29 C38 -26 64 -16 70 4 L30 4 C36 -8 28 -22 10 -29Z" fill="${band[0]}" opacity="0.7"/>`
}

/** A rock with a hat of snow. */
function snowRock(c, sh) {
  return rock(c, sh, `<path d="M-36 -10 C-34 -28 -18 -40 -2 -40 C20 -40 36 -30 37 -12 C30 -6 24 -16 16 -12 C8 -8 2 -18 -8 -14 C-16 -10 -26 -4 -36 -10Z" fill="#FFFFFF"/><path d="M8 -39 C24 -37 35 -28 37 -12 C32 -8 28 -12 24 -14 C24 -24 18 -33 8 -39Z" fill="#E4DDF6"/>`)
}

function sparkle() {
  return `<path d="M0 -12 Q2 -2 12 0 Q2 2 0 12 Q-2 2 -12 0 Q-2 -2 0 -12Z" fill="#C9D4F4"/>`
}

function ground(name) {
  const g = GROUNDS[name]
  const rand = rng(g.seed)
  // Long soft swells: a shaded lens and a lit one, wider and further apart toward her.
  let bands = ''
  for (let y = 46; y < GROUND_H; y += 40 + y * 0.16) {
    const s = depth(y)
    for (let k = 0; k < 2; k++) {
      const x = rand() * W
      const w = (220 + rand() * 260) * s
      const h = (9 + rand() * 7) * s
      bands += `<path d="M${r1(x - w)} ${r1(y)} Q${r1(x)} ${r1(y - h)} ${r1(x + w)} ${r1(y)} Q${r1(x)} ${r1(y + h * 1.6)} ${r1(x - w)} ${r1(y)}Z" fill="${g.band[k]}" opacity="${k ? 0.55 : 0.5}"/>`
    }
  }
  // Things standing on it, far to near (so near ones overlap far ones), kept apart.
  const kinds =
    name === 'snow'
      ? [() => drift(g.band), () => drift(g.band), () => snowRock(g.rock, g.shadow), () => sparkle(), () => sparkle()]
      : name === 'summer'
        ? [() => tuft(g.grass, g.shadow), () => tuft(g.grass, g.shadow), () => cotton(g.grass, g.shadow), () => cushion(g.bush[1], g.shadow), () => rock(g.rock, g.shadow, ''), () => tuft(g.grass, g.shadow)]
        : [() => tuft(g.grass, g.shadow), () => tuft(g.grass, g.shadow), () => berries(g.bush[0], g.shadow), () => rock(g.rock, g.shadow, `<ellipse cx="-12" cy="-30" rx="9" ry="4" fill="${g.lichen}"/>`), () => tuft(g.grass, g.shadow), () => berries(g.bush[1], g.shadow)]
  const placed = []
  let things = ''
  let n = 0
  for (let y = 34; y < GROUND_H - 10; y += 26 + y * 0.085) {
    const s = depth(y)
    const count = y < 200 ? 3 : 2
    for (let k = 0; k < count; k++) {
      let x = 0
      for (let tries = 0; tries < 12; tries++) {
        x = 40 + rand() * (W - 80)
        if (!placed.some(([px, py, ps]) => Math.abs(px - x) < 150 * Math.max(s, ps) && Math.abs(py - y) < 70 * Math.max(s, ps))) break
      }
      placed.push([x, y, s])
      things += at(x, y + (rand() - 0.5) * 12, s * (0.85 + rand() * 0.3), kinds[n++ % kinds.length]())
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${GROUND_H}" width="${W}" height="${GROUND_H}">
  <title>Snow Coats: the tundra's ground, ${name}</title>
  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${g.grad[0]}"/><stop offset="1" stop-color="${g.grad[1]}"/></linearGradient></defs>
  <rect width="${W}" height="${GROUND_H}" fill="url(#g)"/>
  <!-- soft swells -->
  ${bands}
  <!-- what stands on it, far to near -->
  ${things}
</svg>`
}

// ------------------------------------------------------------------ write them

const pictures = {
  'bg-coats-sky-late': sky('late'),
  'bg-coats-sky-winter': sky('winter'),
  'bg-coats-sky-summer': sky('summer'),
  'bg-coats-ground-late': ground('late'),
  'bg-coats-ground-snow': ground('snow'),
  'bg-coats-ground-summer': ground('summer'),
}
if (KEEP_SVG) mkdirSync('qa-output/poles-coats', { recursive: true })
for (const [name, svg] of Object.entries(pictures)) {
  if (KEEP_SVG) writeFileSync(`qa-output/poles-coats/${name}.svg`, svg)
  await sharp(Buffer.from(svg), { density: 108 }).resize(2400).webp({ quality: 90 }).toFile(`${OUT}/${name}.webp`)
  console.log(`wrote ${OUT}/${name}.webp`)
}
