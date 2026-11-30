// Draws the Dumpling House's pictures by hand (user feedback, 2026-11-29: dump the generated pictures, as Peru did).
// Writes SVG files into src/world/places/china/assets:
//
//   bg-bund.svg              the Bund at dusk, Pudong across the river (Dou Dou's hello)
//   bg-oldtown-drawn.svg     the old town street: the zig-zag bridge, the teahouse and the dumpling house door
//   bg-kitchen-drawn.svg     Chef Fu's back wall: the moon window, shelves and hanging tools
//   bg-dining-drawn.svg      the dining room: the big window over the river, the moon door, plants
//   dimsum-*.svg             the five dishes on the cart
//
// Scenery is in the shelf's look (src/world/shelf/STYLE.md), like Peru: flat tones, a base, a shade and a light, no
// outlines. The dishes are things she taps, so they keep China's warm brown sticker line (china/STYLE.md).
// Change this script and run it again (`node scripts/china-dumpling-art.mjs`) rather than editing the files.
import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const OUT = join(dirname(fileURLToPath(import.meta.url)), '../src/world/places/china/assets')
const f = (n) => +n.toFixed(1)

// --- Palette ------------------------------------------------------------------------------------------------------
const INK = '#6E3B24'
const EYE = '#4A2616'
const BLUSH = '#F9C4C0'
const RED = '#E8504F'
const RED_SHADE = '#C93F45'
const GOLD = '#FFC83D'
const JADE = '#7CCBA2'

// A tiny seeded random, so every run draws the same picture.
function rng(seed) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
}

// --- Shared pieces ------------------------------------------------------------------------------------------------

/** Flat dusk sky in bands (no gradient), from the top `y0` to the horizon `y1`. */
function duskSky(w, y0, y1, bands = ['#C9B3F0', '#D8C2F2', '#E9C8EC', '#F7C9D9', '#FFC9BC']) {
  const h = (y1 - y0) / bands.length
  return bands.map((c, i) => `<rect x="-20" y="${f(y0 + i * h)}" width="${w + 40}" height="${f(h + 2)}" fill="${c}"/>`).join('')
}

/** A soft flat cloud: a base and a light top. */
function cloud(x, y, s, base = '#FFF4F7', light = '#FFFFFF') {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-90 20 Q-96 -6 -64 -12 Q-58 -44 -22 -40 Q-4 -66 30 -50 Q62 -56 66 -22 Q98 -18 92 20 Z" fill="${base}"/>
    <path d="M-62 -14 Q-56 -40 -24 -36 Q-6 -58 26 -46 Q8 -40 -2 -26 Q-30 -34 -38 -14 Z" fill="${light}"/>
  </g>`
}

/** Pudong across the river: the Pearl Tower, the Shanghai Tower, the Jin Mao, the "bottle opener" and friends.
 *  Drawn standing on `ground`, around `cx`, `s` times the size (1 = the Pearl Tower 470 tall). `tone` is how far
 *  away it looks: 0 bright, 1 pale and lavender. `lights` sprinkles lit windows. */
function skyline(cx, ground, s, { tone = 0, lights = true, seed = 7 } = {}) {
  const r = rng(seed)
  const mix = (a, b) => (tone ? b : a)
  const out = []
  const block = (x, w, h, base, shade, light) => {
    const X = cx + x * s
    const W = w * s
    const H = h * s
    out.push(`<rect x="${f(X)}" y="${f(ground - H)}" width="${f(W)}" height="${f(H + 2)}" rx="${f(6 * s)}" fill="${base}"/>`)
    out.push(`<rect x="${f(X + W * 0.68)}" y="${f(ground - H)}" width="${f(W * 0.32)}" height="${f(H + 2)}" rx="${f(4 * s)}" fill="${shade}"/>`)
    out.push(`<rect x="${f(X + W * 0.12)}" y="${f(ground - H + 8 * s)}" width="${f(W * 0.12)}" height="${f(H * 0.7)}" rx="${f(3 * s)}" fill="${light}" opacity="0.7"/>`)
    if (lights) {
      for (let yy = ground - H + 22 * s; yy < ground - 14 * s; yy += 26 * s)
        for (let xx = X + W * 0.3; xx < X + W * 0.62; xx += 14 * s) if (r() < 0.35) out.push(`<rect x="${f(xx)}" y="${f(yy)}" width="${f(7 * s)}" height="${f(9 * s)}" rx="${f(2 * s)}" fill="#FFF0B8"/>`)
    }
  }
  // Filler blocks, back row then front row.
  const back = [[-520, 70, 150], [-440, 60, 210], [-370, 80, 170], [260, 70, 190], [330, 64, 240], [400, 90, 160], [490, 70, 200], [-610, 80, 120]]
  for (const [x, w, h] of back) block(x, w, h, mix('#C4B6F2', '#D9D0F6'), mix('#AE9FE6', '#CBC0F0'), '#E6DDFB')
  // The Jin Mao: stepped like a pagoda-shaped tower, gold-grey.
  {
    const x = cx + 150 * s
    let d = ''
    const steps = 9
    for (let i = 0; i < steps; i++) {
      const y = ground - i * 40 * s
      const w = (64 - i * 5) * s
      d += `M${f(x - w / 2)} ${f(y)}H${f(x + w / 2)}V${f(y - 42 * s)}H${f(x - w / 2)}Z`
    }
    out.push(`<path d="${d}" fill="${mix('#B9B3E6', '#D4CFF3')}"/>`)
    out.push(`<path d="M${f(x)} ${f(ground - 360 * s)}V${f(ground - 420 * s)}" stroke="${mix('#B9B3E6', '#D4CFF3')}" stroke-width="${f(6 * s)}" stroke-linecap="round"/>`)
    out.push(`<path d="M${f(x + 6 * s)} ${f(ground)}V${f(ground - 350 * s)}" stroke="${mix('#A29BDB', '#C8C2EE')}" stroke-width="${f(14 * s)}"/>`)
  }
  // The "bottle opener": a tall slab with a hole at the top.
  {
    const x = cx + 240 * s
    const w = 66 * s
    const h = 450 * s
    const top = ground - h
    out.push(`<path fill-rule="evenodd" d="M${f(x - w / 2)} ${f(ground)}L${f(x - w * 0.38)} ${f(top)}H${f(x + w * 0.38)}L${f(x + w / 2)} ${f(ground)}Z M${f(x - w * 0.22)} ${f(top + 16 * s)}H${f(x + w * 0.22)}V${f(top + 46 * s)}H${f(x - w * 0.22)}Z" fill="${mix('#A8C4EE', '#CCDAF4')}"/>`)
    out.push(`<path d="M${f(x + w * 0.1)} ${f(ground)}L${f(x + w * 0.12)} ${f(top + 50 * s)}H${f(x + w * 0.38)}L${f(x + w / 2)} ${f(ground)}Z" fill="${mix('#8FB0E4', '#BCCDEF')}"/>`)
  }
  // The Shanghai Tower: tall, tapering, with a soft twist.
  {
    const x = cx + 330 * s
    const h = 560 * s
    const top = ground - h
    out.push(`<path d="M${f(x - 42 * s)} ${f(ground)}C${f(x - 40 * s)} ${f(ground - h * 0.5)} ${f(x - 30 * s)} ${f(top + 60 * s)} ${f(x - 14 * s)} ${f(top)}L${f(x + 18 * s)} ${f(top + 26 * s)}C${f(x + 30 * s)} ${f(top + 120 * s)} ${f(x + 40 * s)} ${f(ground - h * 0.4)} ${f(x + 44 * s)} ${f(ground)}Z" fill="${mix('#9DD6D8', '#C9E6EA')}"/>`)
    out.push(`<path d="M${f(x + 6 * s)} ${f(ground)}C${f(x + 8 * s)} ${f(ground - h * 0.5)} ${f(x + 10 * s)} ${f(top + 120 * s)} ${f(x + 4 * s)} ${f(top + 16 * s)}L${f(x + 18 * s)} ${f(top + 26 * s)}C${f(x + 30 * s)} ${f(top + 120 * s)} ${f(x + 40 * s)} ${f(ground - h * 0.4)} ${f(x + 44 * s)} ${f(ground)}Z" fill="${mix('#7FC2C8', '#B6DCE2')}"/>`)
  }
  // Front filler.
  const front = [[-300, 90, 110], [-190, 70, 150], [40, 80, 120], [420, 100, 100], [-470, 90, 90], [560, 90, 130]]
  for (const [x, w, h] of front) block(x, w, h, mix('#E6B3DA', '#EAD3EE'), mix('#D49CCB', '#DEC3E6'), '#F7DDF0')
  // The Oriental Pearl Tower: three legs, two pink pearls, a little one and a spire.
  {
    const x = cx - 60 * s
    const pink = mix('#FF8FB8', '#F5BCD6')
    const pinkShade = mix('#F06CA0', '#EAA5C7')
    const shaft = mix('#D9CCFF', '#E3DBFA')
    const shaftShade = mix('#B9A6F5', '#D2C7F3')
    out.push(`<path d="M${f(x - 60 * s)} ${f(ground)}L${f(x - 12 * s)} ${f(ground - 150 * s)}M${f(x + 60 * s)} ${f(ground)}L${f(x + 12 * s)} ${f(ground - 150 * s)}M${f(x)} ${f(ground)}V${f(ground - 150 * s)}" stroke="${shaftShade}" stroke-width="${f(13 * s)}" stroke-linecap="round"/>`)
    out.push(`<rect x="${f(x - 11 * s)}" y="${f(ground - 420 * s)}" width="${f(22 * s)}" height="${f(280 * s)}" rx="${f(8 * s)}" fill="${shaft}"/>`)
    out.push(`<rect x="${f(x + 2 * s)}" y="${f(ground - 420 * s)}" width="${f(9 * s)}" height="${f(280 * s)}" rx="${f(4 * s)}" fill="${shaftShade}"/>`)
    for (const [h, rr] of [[155, 46], [318, 30], [400, 12]]) {
      const y = ground - h * s
      out.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr * s)}" fill="${pink}"/>`)
      out.push(`<path d="M${f(x)} ${f(y - rr * s)}A${f(rr * s)} ${f(rr * s)} 0 0 1 ${f(x)} ${f(y + rr * s)}A${f(rr * 0.55 * s)} ${f(rr * s)} 0 0 0 ${f(x)} ${f(y - rr * s)}Z" fill="${pinkShade}"/>`)
      out.push(`<ellipse cx="${f(x - rr * 0.4 * s)}" cy="${f(y - rr * 0.4 * s)}" rx="${f(rr * 0.24 * s)}" ry="${f(rr * 0.16 * s)}" fill="#fff" opacity="0.7" transform="rotate(-30 ${f(x - rr * 0.4 * s)} ${f(y - rr * 0.4 * s)})"/>`)
    }
    out.push(`<path d="M${f(x)} ${f(ground - 410 * s)}V${f(ground - 490 * s)}" stroke="${shaftShade}" stroke-width="${f(5 * s)}" stroke-linecap="round"/>`)
  }
  return out.join('')
}

/** A paper lantern (red, with a gold cap and tassel), hanging from `y` on a string from `top`. */
function lantern(x, y, s, top) {
  return `<g>${top !== undefined ? `<path d="M${x} ${top}V${f(y - 40 * s)}" stroke="#8C5A3C" stroke-width="${f(3 * s)}"/>` : ''}
    <g transform="translate(${x} ${y}) scale(${s})">
      <rect x="-16" y="-48" width="32" height="12" rx="4" fill="${GOLD}"/>
      <ellipse rx="46" ry="38" fill="${RED}"/>
      <path d="M0 -38 A46 38 0 0 1 0 38 A26 38 0 0 0 0 -38Z" fill="${RED_SHADE}"/>
      <path d="M-20 -34 Q-30 0 -20 34" stroke="#F27B74" stroke-width="5" fill="none" stroke-linecap="round"/>
      <rect x="-16" y="36" width="32" height="10" rx="4" fill="${GOLD}"/>
      <path d="M-6 46 L-8 74 M0 46 V78 M6 46 L8 74" stroke="${GOLD}" stroke-width="4" stroke-linecap="round"/>
    </g></g>`
}

/** An upturned Chinese roof (front view): eaves that sweep up at the ends. Width `w`, eave line at `y`. */
function roof(cx, y, w, h, base = '#7E6FC4', shade = '#6A5BB0', ridge = '#5B4C9E') {
  const l = cx - w / 2
  const r = cx + w / 2
  return `<path d="M${f(l - 30)} ${f(y - 34)} Q${f(l + 10)} ${f(y + 6)} ${f(l + 60)} ${f(y)} H${f(r - 60)} Q${f(r - 10)} ${f(y + 6)} ${f(r + 30)} ${f(y - 34)} Q${f(r - 30)} ${f(y - 20)} ${f(r - 70)} ${f(y - h)} H${f(l + 70)} Q${f(l + 30)} ${f(y - 20)} ${f(l - 30)} ${f(y - 34)}Z" fill="${base}"/>
    <path d="M${f(l + 60)} ${f(y)} H${f(r - 60)} Q${f(r - 10)} ${f(y + 6)} ${f(r + 30)} ${f(y - 34)} Q${f(r - 30)} ${f(y - 14)} ${f(r - 66)} ${f(y - 16)} H${f(l + 66)} Q${f(l + 30)} ${f(y - 14)} ${f(l - 30)} ${f(y - 34)} Q${f(l + 10)} ${f(y + 6)} ${f(l + 60)} ${f(y)}Z" fill="${shade}"/>
    <rect x="${f(l + 60)}" y="${f(y - h - 12)}" width="${f(w - 120)}" height="16" rx="8" fill="${ridge}"/>
    <path d="M${f(l + 54)} ${f(y - h - 4)} q-24 -2 -30 -26 M${f(r - 54)} ${f(y - h - 4)} q24 -2 30 -26" stroke="${ridge}" stroke-width="12" stroke-linecap="round" fill="none"/>`
}

const svg = (w, h, body, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" ${extra}>\n${body}\n</svg>\n`

// --- The Bund at dusk (1536 x 1024) -------------------------------------------------------------------------------
function bund() {
  const W = 1536
  const H = 1024
  const river = 640
  let b = duskSky(W, 0, river)
  b += `<circle cx="1170" cy="300" r="150" fill="#FFD9C4" opacity="0.6"/><circle cx="1170" cy="300" r="74" fill="#FFF1DC"/>`
  b += cloud(260, 150, 1.3) + cloud(820, 110, 0.9) + cloud(1380, 190, 1.1, '#FCE8F3')
  b += skyline(1100, river, 0.42, { tone: 1, seed: 3 })
  b += skyline(640, river, 0.72, { seed: 11 })
  // The Huangpu: flat bands, light streaks, the towers' pink and gold reflected.
  b += `<rect x="-20" y="${river}" width="${W + 40}" height="230" fill="#9CC8EC"/>`
  b += `<rect x="-20" y="${river + 110}" width="${W + 40}" height="120" fill="#8ABCE6"/>`
  b += `<rect x="-20" y="${river}" width="${W + 40}" height="14" fill="#B7D8F2"/>`
  for (const [x, w, c] of [[566, 30, '#FFB6D0'], [566, 18, '#FFD3E2'], [1000, 22, '#BFE8E6'], [870, 18, '#FFE7A8'], [300, 16, '#FFE7A8'], [1200, 18, '#FFE7A8']]) {
    for (let k = 0; k < 6; k++) b += `<rect x="${x - w / 2 + (k % 2) * 8}" y="${river + 24 + k * 30}" width="${w - (k % 2) * 16}" height="7" rx="3.5" fill="${c}" opacity="${0.8 - k * 0.1}"/>`
  }
  for (const [x, y, w] of [[140, 700, 120], [380, 760, 90], [1250, 720, 140], [1040, 800, 100], [700, 830, 80]]) b += `<rect x="${x}" y="${y}" width="${w}" height="8" rx="4" fill="#D3E8F8"/>`
  // A little ferry boat.
  b += `<g transform="translate(1000 734)">
    <path d="M-110 0 H110 Q100 34 70 40 H-74 Q-102 34 -110 0Z" fill="#FFF7F0"/>
    <path d="M-110 0 H110 Q106 14 98 22 H-100 Q-106 14 -110 0Z" fill="${RED}"/>
    <rect x="-70" y="-48" width="120" height="50" rx="12" fill="#FFF7F0"/>
    <rect x="18" y="-48" width="32" height="50" rx="8" fill="#F0E2D8"/>
    ${[-56, -30, -4].map((x) => `<rect x="${x}" y="-36" width="18" height="18" rx="5" fill="#A8DCFF"/>`).join('')}
    <rect x="-20" y="-80" width="18" height="34" rx="5" fill="${RED}"/>
    <circle cx="-4" cy="-98" r="14" fill="#fff" opacity="0.8"/><circle cx="14" cy="-118" r="10" fill="#fff" opacity="0.6"/>
  </g>`
  // The promenade: a stone railing with lamp posts and the pink stone walk.
  const walk = 870
  b += `<rect x="-20" y="${walk - 40}" width="${W + 40}" height="${H - walk + 60}" fill="#F6D9C8"/>`
  b += `<rect x="-20" y="${walk + 40}" width="${W + 40}" height="${H - walk}" fill="#F2CDB9"/>`
  for (let x = -40; x < W + 60; x += 150) b += `<path d="M${x} ${walk + 40} L${x - 60} ${H}" stroke="#E8BFA8" stroke-width="5"/>`
  b += `<rect x="-20" y="${walk + 130}" width="${W + 40}" height="5" fill="#E8BFA8"/>`
  b += `<rect x="-20" y="${walk - 110}" width="${W + 40}" height="20" rx="10" fill="#FFF3EA"/>`
  b += `<rect x="-20" y="${walk - 92}" width="${W + 40}" height="8" fill="#EBD3C6"/>`
  for (let x = 20; x < W; x += 64) b += `<rect x="${x}" y="${walk - 92}" width="18" height="56" rx="8" fill="#FFF3EA"/><rect x="${x + 11}" y="${walk - 92}" width="7" height="56" fill="#EBD3C6"/>`
  b += `<rect x="-20" y="${walk - 44}" width="${W + 40}" height="16" rx="8" fill="#FFF3EA"/>`
  for (const x of [180, 760, 1340]) {
    b += `<rect x="${x - 8}" y="${walk - 330}" width="16" height="300" rx="7" fill="#6F6AA6"/>`
    b += `<path d="M${x} ${walk - 330} q0 -24 40 -24" stroke="#6F6AA6" stroke-width="10" fill="none" stroke-linecap="round"/>`
    b += `<circle cx="${x + 40}" cy="${walk - 330}" r="44" fill="#FFF1B0" opacity="0.35"/><path d="M${x + 22} ${walk - 352} h36 l-6 34 h-24z" fill="#FFF1B0"/>`
    b += `<rect x="${x - 18}" y="${walk - 40}" width="36" height="16" rx="6" fill="#6F6AA6"/>`
  }
  return svg(W, H, b)
}

// --- The old town (1536 x 1024; the bridge and the door stand where OldTown.tsx looks for them) -------------------
function oldtown() {
  const W = 1536
  const H = 1024
  const pond = 450
  let b = duskSky(W, 0, pond, ['#C9B3F0', '#D7C3F3', '#E6C8EE', '#F3CBDF'])
  b += `<circle cx="640" cy="250" r="120" fill="#FFE0C8" opacity="0.6"/><circle cx="640" cy="250" r="62" fill="#FFF1DC"/>`
  b += cloud(240, 120, 1) + cloud(980, 90, 0.8, '#FCE8F3')
  // Far rooftops of the old town, pale.
  const far = (x, y, w) => `<rect x="${x - w / 2 + 40}" y="${y}" width="${w - 80}" height="${pond - y}" fill="#E4D3F2"/>` + roof(x, y + 6, w, 40, '#C7B6EC', '#B9A6E6', '#AE9ADF')
  b += far(140, 300, 300) + far(470, 320, 280) + far(1150, 300, 320) + far(820, 330, 260)
  // The pond.
  b += `<rect x="-20" y="${pond}" width="${W + 40}" height="200" fill="#8ED1C6"/>`
  b += `<rect x="-20" y="${pond}" width="${W + 40}" height="16" fill="#A9DED3"/>`
  b += `<rect x="-20" y="${pond + 120}" width="${W + 40}" height="90" fill="#7CC5BA"/>`
  for (const [x, y, w] of [[120, 520, 100], [560, 590, 80], [1000, 540, 120], [760, 610, 70]]) b += `<rect x="${x}" y="${y}" width="${w}" height="8" rx="4" fill="#C2EAE1"/>`
  for (const [x, y, r] of [[90, 600, 26], [180, 575, 20], [520, 618, 22], [1080, 600, 28], [1160, 625, 18], [920, 625, 20]]) {
    b += `<path d="M${x} ${y} m-${r} 0 a${r} ${r * 0.45} 0 1 0 ${r * 2} 0 a${r} ${r * 0.45} 0 1 0 -${r * 2} 0Z" fill="#6BBF8E"/><path d="M${x} ${y} L${x + r} ${y - r * 0.2}" stroke="#8ED1C6" stroke-width="5"/>`
  }
  b += `<g transform="translate(160 572)"><circle r="12" fill="#FF9DBB"/><circle cx="-8" cy="-6" r="8" fill="#FFC2D4"/><circle cx="8" cy="-6" r="8" fill="#FFC2D4"/><circle cy="-10" r="8" fill="#FFD6E3"/></g>`
  b += `<g transform="translate(1100 588)"><circle r="12" fill="#FF9DBB"/><circle cx="-8" cy="-6" r="8" fill="#FFC2D4"/><circle cx="8" cy="-6" r="8" fill="#FFC2D4"/><circle cy="-10" r="8" fill="#FFD6E3"/></g>`
  // Two koi.
  for (const [x, y, s, c] of [[640, 560, 1, '#FF9E6E'], [1010, 630, -0.8, '#FFF3E6']]) b += `<g transform="translate(${x} ${y}) scale(${s} ${Math.abs(s)})"><ellipse rx="30" ry="12" fill="${c}"/><path d="M28 0 L48 -12 L46 12Z" fill="${c}"/><circle cx="-6" cy="-3" r="6" fill="${RED}" opacity="0.7"/></g>`

  // The teahouse in the middle of the pond: two floors, red pillars, swooping roofs, lanterns.
  {
    const x = 920
    const base = 470
    b += `<rect x="${x - 170}" y="${base - 10}" width="340" height="26" rx="8" fill="#EAD7C9"/>`
    b += `<rect x="${x - 150}" y="${base - 150}" width="300" height="140" fill="#FFF1E3"/>`
    b += `<rect x="${x + 60}" y="${base - 150}" width="90" height="140" fill="#F3DCCB"/>`
    for (const px of [-140, -50, 40, 130]) b += `<rect x="${x + px}" y="${base - 150}" width="14" height="140" fill="${RED}"/>`
    for (const px of [-118, -28, 62]) b += `<rect x="${x + px}" y="${base - 126}" width="52" height="60" rx="8" fill="#FFD27A"/><path d="M${x + px + 26} ${base - 126}v60M${x + px} ${base - 96}h52" stroke="#E7B45A" stroke-width="4"/>`
    b += roof(x, base - 150, 380, 52)
    b += `<rect x="${x - 110}" y="${base - 270}" width="220" height="82" fill="#FFF1E3"/>`
    b += `<rect x="${x + 40}" y="${base - 270}" width="70" height="82" fill="#F3DCCB"/>`
    for (const px of [-100, -10, 80]) b += `<rect x="${x + px}" y="${base - 270}" width="12" height="82" fill="${RED}"/>`
    b += `<rect x="${x - 74}" y="${base - 254}" width="50" height="40" rx="8" fill="#FFD27A"/><rect x="${x + 16}" y="${base - 254}" width="50" height="40" rx="8" fill="#FFD27A"/>`
    b += roof(x, base - 266, 300, 60)
    b += `<circle cx="${x}" cy="${base - 346}" r="12" fill="${GOLD}"/>`
    b += lantern(x - 150, base - 110, 0.5, base - 150) + lantern(x + 150, base - 110, 0.5, base - 150)
  }
  // The zig-zag bridge: white stone, from the near bank (bottom left) over to the teahouse.
  {
    const deck = [[170, 560], [330, 470], [480, 510], [620, 430], [770, 420]]
    let d = ''
    let rail = ''
    for (let i = 0; i < deck.length - 1; i++) {
      const [x1, y1] = deck[i]
      const [x2, y2] = deck[i + 1]
      d += `M${x1 - 34} ${y1 + 16} L${x2 - 34} ${y2 + 16} L${x2 + 34} ${y2 + 16} L${x1 + 34} ${y1 + 16}Z`
      rail += `M${x1 - 30} ${y1 - 18} L${x2 - 30} ${y2 - 18}`
    }
    // Legs into the water.
    for (const [x, y] of deck) b += `<rect x="${x - 26}" y="${y + 20}" width="16" height="${Math.max(30, 640 - y)}" fill="#DCCEC6"/><rect x="${x + 10}" y="${y + 20}" width="16" height="${Math.max(30, 640 - y)}" fill="#DCCEC6"/>`
    b += `<path d="${d}" fill="#FFFAF4"/>`
    b += `<path d="${d}" fill="#EFE2DA" transform="translate(0 14)" opacity="0.9"/>`
    b += `<path d="${d}" fill="#FFFAF4"/>`
    b += `<path d="${rail}" stroke="#FFFAF4" stroke-width="12" stroke-linecap="round" fill="none"/>`
    for (const [x, y] of deck) b += `<rect x="${x - 38}" y="${y - 30}" width="16" height="50" rx="6" fill="#FFFAF4"/><rect x="${x - 26}" y="${y - 30}" width="4" height="50" fill="#EFE2DA"/>`
  }

  // Left: a cherry blossom tree.
  b += `<path d="M90 640 C100 540 70 470 110 400 M100 470 C140 430 170 420 200 380 M98 520 C60 480 30 470 0 460" stroke="#9B6B57" stroke-width="22" fill="none" stroke-linecap="round"/>`
  for (const [x, y, r] of [[110, 330, 90], [210, 350, 70], [20, 390, 80], [170, 270, 60], [40, 290, 60], [250, 300, 46]]) b += `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFB8CF"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.45}" fill="#FFD3E2"/>`

  // Right: the dumpling house, with its big round-topped door (OldTown DOOR: x 0.84-0.98, y 0.28-0.60).
  {
    const l = 1230
    const top = 250
    const base = 640
    b += `<rect x="${l}" y="${top}" width="${W - l + 20}" height="${base - top}" fill="#FFF1E3"/>`
    b += `<rect x="${l}" y="${top}" width="34" height="${base - top}" fill="#F3DCCB"/>`
    b += roof(1430, top + 8, 460, 70, '#E8504F', '#C93F45', '#B0353B')
    for (const px of [l + 18, 1530]) b += `<rect x="${px - 12}" y="${top + 4}" width="24" height="${base - top - 4}" fill="${RED}"/>`
    // The door: warm light spilling out, wooden doors open, a step.
    const dx = 1398
    b += `<path d="M${dx - 96} ${base} V${top + 120} Q${dx - 96} ${top + 40} ${dx} ${top + 40} Q${dx + 96} ${top + 40} ${dx + 96} ${top + 120} V${base}Z" fill="#B0353B"/>`
    b += `<path d="M${dx - 78} ${base} V${top + 124} Q${dx - 78} ${top + 60} ${dx} ${top + 60} Q${dx + 78} ${top + 60} ${dx + 78} ${top + 124} V${base}Z" fill="#FFD98A"/>`
    b += `<path d="M${dx - 78} ${base} V${top + 300} H${dx + 78} V${base}Z" fill="#FFC864"/>`
    b += `<path d="M${dx - 78} ${top + 124} L${dx - 120} ${top + 150} V${base + 6} L${dx - 78} ${base}Z" fill="#C98E5C"/>`
    b += `<path d="M${dx + 78} ${top + 124} L${dx + 120} ${top + 150} V${base + 6} L${dx + 78} ${base}Z" fill="#B77B4C"/>`
    // A little table inside, and a steamer basket hanging over the door (the dumpling house's sign; no writing).
    b += `<ellipse cx="${dx}" cy="${top + 300}" rx="54" ry="14" fill="#E6A86A"/><rect x="${dx - 6}" y="${top + 300}" width="12" height="60" fill="#E6A86A"/>`
    b += `<g transform="translate(${dx} ${top - 4})"><ellipse cy="-6" rx="62" ry="20" fill="#F2CE8E"/><rect x="-62" y="-6" width="124" height="40" fill="#E6B36E"/><ellipse cy="34" rx="62" ry="20" fill="#D9A35E"/><path d="M-62 8 H62 M-62 22 H62" stroke="#D9A35E" stroke-width="4"/><path d="M-40 -14 q8 -26 0 -40 M0 -18 q8 -28 0 -44 M40 -14 q8 -26 0 -40" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.8"/></g>`
    b += `<rect x="${dx - 130}" y="${base - 8}" width="260" height="22" rx="8" fill="#EAD7C9"/>`
    // Round windows on either side.
    b += `<circle cx="${l + 72}" cy="${top + 190}" r="0" fill="none"/>`
    b += lantern(l + 40, top + 120, 0.55, top + 20) + lantern(1528, top + 120, 0.55, top + 20)
  }
  // A string of lanterns across the top.
  b += `<path d="M-20 70 Q400 150 760 100 Q1100 60 1250 130" stroke="#8C5A3C" stroke-width="4" fill="none"/>`
  for (const [x, y] of [[90, 106], [300, 130], [520, 128], [720, 104], [960, 84], [1170, 110]]) b += lantern(x, y + 44, 0.5, y)

  // The near walk: a white stone balustrade along the pond, then warm paving.
  const walk = 650
  b += `<rect x="-20" y="${walk}" width="${W + 40}" height="${H - walk + 20}" fill="#F8D7B8"/>`
  b += `<rect x="-20" y="${walk + 60}" width="${W + 40}" height="${H - walk}" fill="#F5CCA8"/>`
  for (let x = -60; x < W + 120; x += 170) b += `<path d="M${x} ${walk + 60} L${x - 90} ${H}" stroke="#EDB98E" stroke-width="5"/>`
  for (const y of [walk + 160, walk + 290]) b += `<rect x="-20" y="${y}" width="${W + 40}" height="5" fill="#EDB98E"/>`
  b += `<rect x="-20" y="${walk - 52}" width="${W + 40}" height="16" rx="8" fill="#FFFAF4"/>`
  for (let x = 10; x < W; x += 120) b += `<rect x="${x}" y="${walk - 60}" width="26" height="80" rx="9" fill="#FFFAF4"/><rect x="${x + 16}" y="${walk - 60}" width="10" height="80" fill="#EFE2DA"/>`
  b += `<rect x="-20" y="${walk + 2}" width="${W + 40}" height="22" rx="8" fill="#FFFAF4"/><rect x="-20" y="${walk + 16}" width="${W + 40}" height="8" fill="#EFE2DA"/>`
  // A potted plant by the door.
  b += `<g transform="translate(1180 ${walk + 30})"><path d="M-40 0 H40 L30 70 H-30Z" fill="#7CCBA2"/><path d="M10 0 H40 L30 70 H6Z" fill="#62B58B"/><circle cy="-40" r="46" fill="#62C47F"/><circle cx="-16" cy="-56" r="20" fill="#85D79A"/></g>`
  return svg(W, H, b)
}

// --- Chef Fu's kitchen wall (2000 x 1400; the middle 540 wide works for a phone held tall) -----------------------
function kitchen() {
  const W = 2000
  const H = 1400
  let b = `<rect width="${W}" height="${H}" fill="#FFE3EA"/>`
  // Soft pink and cream tiles.
  for (let y = 0; y < H; y += 120)
    for (let x = (y / 120) % 2 ? 0 : 120; x < W; x += 240) b += `<rect x="${x}" y="${y}" width="120" height="120" fill="#FFF3F5"/>`
  // A wooden rail along the top and a beam.
  b += `<rect x="0" y="0" width="${W}" height="70" fill="#F7C1CF"/><rect x="0" y="58" width="${W}" height="14" fill="#E9A9BA"/>`
  // The moon window over the city (in the middle, so it shows on a phone too).
  const cx = 1000
  const cy = 420
  const R = 240
  b += `<defs><clipPath id="moon"><circle cx="${cx}" cy="${cy}" r="${R - 26}"/></clipPath></defs>`
  b += `<circle cx="${cx}" cy="${cy}" r="${R + 16}" fill="#C98E5C"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="#E6A86A"/>`
  b += `<g clip-path="url(#moon)">${duskSky(W, cy - R, cy + R * 0.55, ['#BFE2FF', '#D3E6FF', '#EAD8F6', '#FFD9E2'])}
    <circle cx="${cx + 120}" cy="${cy - 40}" r="46" fill="#FFF1DC"/>
    ${cloud(cx - 120, cy - 130, 0.7)}
    ${skyline(cx - 30, cy + R * 0.55, 0.62, { seed: 5, lights: false })}
    <rect x="${cx - R}" y="${cy + R * 0.55}" width="${R * 2}" height="${R}" fill="#9CC8EC"/>
    <rect x="${cx - R}" y="${cy + R * 0.55 + 40}" width="${R * 2}" height="${R}" fill="#8ABCE6"/>
  </g>`
  b += `<path d="M${cx - R + 26} ${cy} H${cx + R - 26} M${cx} ${cy - R + 26} V${cy + R - 26}" stroke="#C98E5C" stroke-width="10" opacity="0.0"/>`
  b += `<circle cx="${cx}" cy="${cy}" r="${R - 13}" fill="none" stroke="#F2C08A" stroke-width="8"/>`
  // Left: open shelves with bowls, jars and a stack of steamers (Chef Fu stands in front of these).
  for (const y of [300, 520]) b += `<rect x="260" y="${y}" width="420" height="22" rx="8" fill="#C98E5C"/><rect x="260" y="${y + 16}" width="420" height="8" fill="#B47A4C"/>`
  b += `<g>${[0, 1, 2].map((i) => `<path d="M${300 + i * 4} ${290 - i * 26} h96 q-6 24 -48 26 q-42 -2 -48 -26z" fill="${['#A8DCFF', '#FFFFFF', '#A8DCFF'][i]}"/>`).join('')}</g>`
  b += `<g transform="translate(470 300)"><rect x="-34" y="-90" width="68" height="90" rx="22" fill="${JADE}"/><rect x="10" y="-90" width="24" height="90" rx="10" fill="#62B58B"/><rect x="-20" y="-104" width="40" height="18" rx="6" fill="#62B58B"/></g>`
  b += `<g transform="translate(590 300)"><rect x="-30" y="-70" width="60" height="70" rx="18" fill="#FFC2A8"/><rect x="8" y="-70" width="22" height="70" rx="8" fill="#F5A98B"/><circle cy="-36" r="12" fill="#FFF7F0"/></g>`
  for (let i = 0; i < 3; i++) b += `<g transform="translate(360 ${520 - i * 46})"><rect x="-70" y="-44" width="140" height="44" rx="12" fill="#E6B36E"/><path d="M-70 -24 H70" stroke="#D9A35E" stroke-width="5"/></g>`
  b += `<g transform="translate(560 520)"><path d="M-60 0 Q-60 -70 0 -74 Q60 -70 60 0Z" fill="#FFF7F0"/><path d="M14 -73 Q60 -70 60 0 H22Z" fill="#F0E2D8"/><circle cy="-80" r="10" fill="#FF8FB8"/></g>`
  // Right: a rail of hanging tools: a ladle, a spatula, a strainer and a cleaver.
  b += `<rect x="1300" y="260" width="400" height="16" rx="8" fill="#C98E5C"/>`
  const hook = (x) => `<path d="M${x} 268 v18" stroke="#B9A6F5" stroke-width="6" stroke-linecap="round"/>`
  b += hook(1350) + hook(1450) + hook(1550) + hook(1650)
  b += `<g transform="translate(1350 286)"><rect x="-8" width="16" height="170" rx="8" fill="#B9A6F5"/><ellipse cy="190" rx="42" ry="30" fill="#D9CCFF"/><path d="M-42 190 A42 30 0 0 0 42 190Z" fill="#B9A6F5"/></g>`
  b += `<g transform="translate(1450 286)"><rect x="-8" width="16" height="160" rx="8" fill="#C98E5C"/><rect x="-36" y="150" width="72" height="80" rx="14" fill="#D9CCFF"/><rect x="8" y="150" width="28" height="80" rx="10" fill="#C3B3F5"/></g>`
  b += `<g transform="translate(1550 286)"><rect x="-8" width="16" height="150" rx="8" fill="#C98E5C"/><circle cy="190" r="48" fill="#D9CCFF"/>${[[-20, 175], [0, 170], [20, 175], [-24, 200], [0, 196], [24, 200], [-10, 222], [12, 222]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#9F8BE0"/>`).join('')}</g>`
  b += `<g transform="translate(1650 286)"><rect x="-8" width="16" height="120" rx="8" fill="#C98E5C"/><path d="M-50 110 H40 Q50 110 50 120 V200 Q50 210 40 210 H-50Z" fill="#E3DDF6"/><path d="M-50 180 H50 V200 Q50 210 40 210 H-50Z" fill="#C9C0EC"/></g>`
  // Garlic and chillies on a string, far right; a plant far left.
  b += `<path d="M1820 70 V420" stroke="#C98E5C" stroke-width="5"/>`
  for (let i = 0; i < 6; i++) b += `<path d="M1820 ${150 + i * 46} q${i % 2 ? 30 : -30} 6 ${i % 2 ? 12 : -12} 40" stroke="${RED}" stroke-width="16" stroke-linecap="round" fill="none"/>`
  b += `<g transform="translate(150 700)"><path d="M-60 0 H60 L46 110 H-46Z" fill="#FFC2A8"/><path d="M20 0 H60 L46 110 H16Z" fill="#F5A98B"/>${[[-40, -90], [0, -130], [40, -96], [-70, -40], [70, -44]].map(([x, y]) => `<ellipse cx="${x * 0.6}" cy="${y * 0.55}" rx="22" ry="60" transform="rotate(${x * 0.6} ${x * 0.6} ${y * 0.55})" fill="#62C47F"/>`).join('')}</g>`
  // A pink back counter painted low on the wall (ours, drawn in code, stands in front of it).
  b += `<rect x="0" y="880" width="${W}" height="520" fill="#F7C1CF"/><rect x="0" y="880" width="${W}" height="26" fill="#FFE3EA"/>`
  return svg(W, H, b, 'preserveAspectRatio="xMidYMin slice"')
}

// --- The dining room (2000 x 1400; the middle 640 wide works for a phone held tall) -------------------------------
function dining() {
  const W = 2000
  const H = 1400
  const floor = 900
  let b = `<rect width="${W}" height="${floor}" fill="#D9CCFF"/>`
  // Wall panels and a gold rail.
  for (let x = 0; x < W; x += 200) b += `<rect x="${x + 16}" y="120" width="168" height="${floor - 200}" rx="14" fill="#E3D9FF"/>`
  b += `<rect x="0" y="0" width="${W}" height="90" fill="#B9A6F5"/><rect x="0" y="80" width="${W}" height="16" fill="${GOLD}"/>`
  b += `<rect x="0" y="${floor - 90}" width="${W}" height="90" fill="#C6B6F5"/><rect x="0" y="${floor - 96}" width="${W}" height="12" fill="${GOLD}"/>`
  // The big window over the river: the skyline at sunset, a lattice frame.
  const wl = 560
  const wr = 1440
  const wt = 170
  const wb = 760
  b += `<defs><clipPath id="win"><rect x="${wl}" y="${wt}" width="${wr - wl}" height="${wb - wt}" rx="18"/></clipPath></defs>`
  b += `<rect x="${wl - 30}" y="${wt - 30}" width="${wr - wl + 60}" height="${wb - wt + 60}" rx="30" fill="${GOLD}"/>`
  b += `<rect x="${wl - 16}" y="${wt - 16}" width="${wr - wl + 32}" height="${wb - wt + 32}" rx="24" fill="#E8A33C"/>`
  b += `<g clip-path="url(#win)">${duskSky(W, wt, 600)}
    <circle cx="760" cy="420" r="60" fill="#FFF1DC"/>
    ${cloud(1240, 260, 0.9)}${cloud(700, 240, 0.6, '#FCE8F3')}
    ${skyline(1060, 600, 0.6, { tone: 1, seed: 9 })}
    ${skyline(990, 600, 0.78, { seed: 21 })}
    <rect x="${wl}" y="600" width="${wr - wl}" height="200" fill="#9CC8EC"/>
    <rect x="${wl}" y="600" width="${wr - wl}" height="10" fill="#B7D8F2"/>
    ${[[950, '#FFB6D0'], [1150, '#BFE8E6'], [760, '#FFE7A8']].map(([x, c]) => [0, 1, 2, 3].map((k) => `<rect x="${x - 14 + (k % 2) * 6}" y="${618 + k * 28}" width="${28 - (k % 2) * 12}" height="6" rx="3" fill="${c}" opacity="${0.8 - k * 0.15}"/>`).join('')).join('')}
    <rect x="${wl}" y="690" width="${wr - wl}" height="80" fill="#8ABCE6"/>
  </g>`
  // Lattice: thin gold bars with little corner flourishes.
  b += `<path d="M${(wl + wr) / 2} ${wt} V${wb} M${wl} ${(wt + wb) / 2 - 60} H${wl + 120} M${wr - 120} ${(wt + wb) / 2 - 60} H${wr}" stroke="${GOLD}" stroke-width="14"/>`
  b += `<path d="M${wl} ${wt + 90} Q${wl + 70} ${wt + 90} ${wl + 70} ${wt} M${wr} ${wt + 90} Q${wr - 70} ${wt + 90} ${wr - 70} ${wt}" stroke="${GOLD}" stroke-width="12" fill="none"/>`
  b += `<rect x="${wl - 40}" y="${wb + 20}" width="${wr - wl + 80}" height="26" rx="10" fill="#E8A33C"/>`
  // Left: the round moon door into the kitchen, with a peek of its pink tiles and a hanging rail.
  b += `<circle cx="280" cy="560" r="230" fill="${GOLD}"/><circle cx="280" cy="560" r="206" fill="#FFE3EA"/>`
  b += `<path d="M74 560 A206 206 0 0 1 486 560 V${floor - 90} H74Z" fill="#FFE3EA"/>`
  b += `<rect x="74" y="${floor - 90}" width="412" height="10" fill="#E9A9BA"/>`
  b += `<rect x="74" y="${floor - 260}" width="412" height="170" fill="#F7C1CF"/><rect x="74" y="${floor - 260}" width="412" height="16" fill="#FFF3F5"/>`
  b += lantern(280, 420, 0.7, 354)
  b += `<rect x="150" y="470" width="260" height="14" rx="7" fill="#C98E5C"/>${[190, 240, 290, 340].map((x) => `<path d="M${x} 484 v50" stroke="#B9A6F5" stroke-width="10" stroke-linecap="round"/>`).join('')}`
  b += `<path d="M50 ${floor} V560 A230 230 0 0 1 510 560 V${floor}" fill="none" stroke="${GOLD}" stroke-width="24"/>`
  // Right: a display shelf with steamers and a teapot.
  b += `<rect x="1620" y="260" width="300" height="540" rx="20" fill="#C6B6F5"/><rect x="1640" y="280" width="260" height="500" rx="14" fill="#E3D9FF"/>`
  for (const y of [440, 620]) b += `<rect x="1640" y="${y}" width="260" height="16" fill="#B9A6F5"/>`
  for (let i = 0; i < 2; i++) b += `<g transform="translate(1770 ${440 - i * 46})"><rect x="-80" y="-44" width="160" height="44" rx="12" fill="#E6B36E"/><path d="M-80 -24 H80" stroke="#D9A35E" stroke-width="5"/></g>`
  b += `<g transform="translate(1770 620)"><path d="M-50 0 C-60 -70 60 -70 50 0Z" fill="${JADE}"/><path d="M48 -30 L84 -56 L90 -48 L54 -14Z" fill="${JADE}"/><path d="M-48 -40 C-80 -44 -80 -6 -48 -10" stroke="#62B58B" stroke-width="10" fill="none"/><path d="M-16 -56 h32 v-12 h-32z" fill="${GOLD}"/></g>`
  b += `<g transform="translate(1770 780)">${[-70, 0, 70].map((x) => `<path d="M${x - 26} -40 h52 l-6 40 h-40z" fill="#FFF7F0"/><path d="M${x - 26} -30 h52" stroke="${JADE}" stroke-width="5"/>`).join('')}</g>`
  // Plants in pots by the walls.
  const plant = (x) => `<g transform="translate(${x} ${floor})"><path d="M-56 -110 H56 L44 0 H-44Z" fill="#FFF7F0"/><path d="M16 -110 H56 L44 0 H10Z" fill="#F0E2D8"/><path d="M-56 -80 H56" stroke="#B9A6F5" stroke-width="8"/>${[[-40, -190, -24], [0, -230, 0], [40, -190, 24], [-64, -150, -40], [64, -150, 40]].map(([px, py, r]) => `<ellipse cx="${px}" cy="${py}" rx="26" ry="70" transform="rotate(${r} ${px} ${py})" fill="#62C47F"/><ellipse cx="${px - 6}" cy="${py - 10}" rx="10" ry="40" transform="rotate(${r} ${px - 6} ${py - 10})" fill="#85D79A"/>`).join('')}</g>`
  b += plant(520) + plant(1520)
  // The wooden floor.
  b += `<rect x="0" y="${floor}" width="${W}" height="${H - floor}" fill="#D9A673"/>`
  b += `<rect x="0" y="${floor}" width="${W}" height="18" fill="#C48E5C"/>`
  for (let y = floor + 80; y < H; y += 90) b += `<rect x="0" y="${y}" width="${W}" height="6" fill="#C9935F"/>`
  for (let y = floor + 18, k = 0; y < H; y += 90, k++) for (let x = (k % 2) * 180; x < W; x += 360) b += `<rect x="${x}" y="${y}" width="6" height="62" fill="#C9935F"/>`
  b += `<ellipse cx="1000" cy="${floor + 280}" rx="900" ry="200" fill="#E6B583" opacity="0.5"/>`
  return svg(W, H, b, 'preserveAspectRatio="xMidYMid slice"')
}

// --- The dim sum (sticker style: brown line, kawaii faces) --------------------------------------------------------
const face = (cx, cy, s = 1) => `<g transform="translate(${cx} ${cy}) scale(${s})">
  <ellipse cx="-34" cy="10" rx="13" ry="8" fill="${BLUSH}"/><ellipse cx="34" cy="10" rx="13" ry="8" fill="${BLUSH}"/>
  <path d="M-30 -4 q8 -10 16 0 M14 -4 q8 -10 16 0" stroke="${EYE}" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M-8 6 q8 9 16 0" stroke="${EYE}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
</g>`
const stick = (body) => svg(200, 200, `<g stroke-linejoin="round" stroke-linecap="round">${body}</g>`)

function harGow() {
  // A see-through shrimp dumpling: pink shows through the wrapper, pleats up one side.
  return stick(`<path d="M30 150 C20 96 60 46 104 36 C150 30 184 80 176 140 C170 170 40 172 30 150Z" fill="#FBE3E6" stroke="${INK}" stroke-width="7"/>
    <path d="M116 70 C150 74 162 110 150 140 C138 146 120 132 126 112" fill="#FFB9A8" opacity="0.8"/>
    <path d="M132 84 l10 -6 M140 100 l12 -4 M142 118 l12 0" stroke="#F6907C" stroke-width="5" opacity="0.8"/>
    <path d="M60 60 C70 80 72 96 70 112 M80 46 C92 68 96 90 94 110 M102 38 C114 58 118 82 116 104" stroke="${INK}" stroke-width="4.5" fill="none"/>
    <path d="M36 146 C70 158 140 160 172 144 C170 166 40 170 36 146Z" fill="#F6D0D6"/>
    ${face(98, 124, 0.9)}`)
}
function charSiuBao() {
  // A fluffy white bun, split at the top to show the red filling.
  return stick(`<path d="M26 140 C14 90 60 44 100 44 C140 44 186 90 174 140 C168 170 32 170 26 140Z" fill="#FFF3E0" stroke="${INK}" stroke-width="7"/>
    <path d="M82 50 C90 70 110 70 118 50 C112 40 88 40 82 50Z" fill="#C8484B" stroke="${INK}" stroke-width="5"/>
    <path d="M30 146 C70 162 130 162 170 146 C166 170 34 170 30 146Z" fill="#F5E0C6"/>
    <path d="M60 64 q10 10 12 24 M140 64 q-10 10 -12 24" stroke="${INK}" stroke-width="4" fill="none"/>
    ${face(100, 118)}`)
}
function eggTart() {
  // A golden custard tart in its fluted pastry cup, seen from the side and a little above.
  return stick(`<path d="M24 92 L44 160 C70 176 130 176 156 160 L176 92Z" fill="#F7C46A" stroke="${INK}" stroke-width="7"/>
    <path d="M44 100 L54 156 M70 104 L74 166 M100 106 L100 170 M130 104 L126 166 M156 100 L146 156" stroke="#DFA44A" stroke-width="5"/>
    <ellipse cx="100" cy="90" rx="78" ry="26" fill="#F7C46A" stroke="${INK}" stroke-width="7"/>
    <ellipse cx="100" cy="90" rx="62" ry="17" fill="#FFE15C"/>
    <ellipse cx="78" cy="84" rx="14" ry="5" fill="#FFF6B8"/>
    ${face(100, 132, 0.8)}`)
}
function sesameBall() {
  const r = rng(4)
  let seeds = ''
  for (let i = 0; i < 40; i++) {
    const a = r() * Math.PI * 2
    const d = Math.sqrt(r()) * 70
    const x = 100 + Math.cos(a) * d
    const y = 102 + Math.sin(a) * d
    if (Math.hypot(x - 100, y - 122) < 34) continue // keep the face clear
    seeds += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="5" ry="2.6" transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})" fill="#FFF7E0"/>`
  }
  return stick(`<circle cx="100" cy="102" r="78" fill="#F0A64A" stroke="${INK}" stroke-width="7"/>
    <path d="M30 120 C44 168 156 168 170 120 C160 176 40 176 30 120Z" fill="#DD8E38"/>
    ${seeds}${face(100, 122, 0.9)}`)
}
function springRoll() {
  // Two golden rolls, crossed.
  const roll = (rot) => `<g transform="rotate(${rot} 100 100)"><rect x="22" y="76" width="156" height="48" rx="22" fill="#F4B54E" stroke="${INK}" stroke-width="7"/><path d="M60 80 v40 M140 80 v40" stroke="#DB9A38" stroke-width="5"/><ellipse cx="170" cy="100" rx="10" ry="20" fill="#FFE2A0" stroke="${INK}" stroke-width="5"/></g>`
  return stick(`${roll(32)}${roll(-32)}${face(100, 104, 0.8)}`)
}

const files = {
  'bg-bund.svg': bund(),
  'bg-oldtown-drawn.svg': oldtown(),
  'bg-kitchen-drawn.svg': kitchen(),
  'bg-dining-drawn.svg': dining(),
  'dimsum-har-gow.svg': harGow(),
  'dimsum-char-siu-bao.svg': charSiuBao(),
  'dimsum-egg-tart.svg': eggTart(),
  'dimsum-sesame-ball.svg': sesameBall(),
  'dimsum-spring-roll.svg': springRoll(),
}
for (const [name, text] of Object.entries(files)) {
  writeFileSync(join(OUT, name), text)
  console.log(name, (text.length / 1024).toFixed(1) + ' KB')
}
