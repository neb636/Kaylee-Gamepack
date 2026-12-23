// The cards of the 2D games: the friend from the game in front of the thing the game is about, composed from art the
// repo already has (the countries' stickers and the layers of the hand-drawn icons in src/world/shelf/icons).
// A layer is [what, x, bottom, height] on a 1000-unit square, back to front. `icon()` takes an icon's own pieces by
// their place in the file, so its background tile stays behind.
import { readFileSync } from 'node:fs'
import sharp from 'sharp'

const W = 'src/world'
const place = (id, file) => ({ file: `${W}/places/${id}/assets/${file}` })
/** A drawing with nothing behind it: a puppet (made with scripts/puppet-still.mjs; Peru's stickers have a round backdrop,
 *  and Gino's waves while his card has him rowing), or a place or a thing drawn by hand for its card (the mall, the
 *  mushroom farm, the pizza box). */
const still = (id) => ({ file: `scripts/shelf-art/stills/${id}.svg` })
/** Pieces `from`..`to` of an icon (counting its elements from 0), without those in `skip`. */
const icon = (key, from, to, skip = []) => ({ icon: `${W}/shelf/icons/${key}.svg`, from, to, skip })

export const DRAWN = {
  'australia/croc': [[place('australia', 'sticker-chompy.svg'), 500, 900, 620]],
  'australia/forest': [[icon('australia/forest', 5, 5), 500, 980, 430], [place('australia', 'sticker-koko.svg'), 500, 899, 1040]],
  'australia/outback': [[icon('australia/outback', 6, 6), 500, 920, 480], [place('australia', 'sticker-pip.svg'), 500, 960, 900]],
  'australia/postcard': [[icon('australia/postcard', 5, 5), 500, 920, 780]],
  'australia/stars': [[icon('australia/stars', 5, 8), 500, 560, 520], [place('australia', 'sticker-kooky.svg'), 500, 960, 820]],
  'china/dumplings': [[place('china', 'cheffu.webp'), 500, 800, 780], [icon('china/dumplings', 5, 12), 500, 980, 470]],
  'china/hotpot': [[place('china', 'nainai.webp'), 500, 780, 760], [icon('china/hotpot', 5, 32), 520, 980, 520]],
  'china/ice': [[icon('china/ice', 7, 19), 430, 900, 850], [place('china', 'tiger.webp'), 660, 980, 600]],
  'china/tea': [[place('china', 'popo.webp'), 380, 940, 860], [icon('china/tea', 8, 17), 720, 980, 430]],
  'egypt/market': [[icon('egypt/market', 5, 43, [15]), 500, 900, 850], [place('egypt', 'miu.svg'), 500, 980, 600]],
  'egypt/nile': [[icon('egypt/nile', 19, 29), 560, 800, 780], [place('egypt', 'hippo.svg'), 330, 980, 520]],
  'egypt/passage': [[icon('egypt/passage', 4, 28), 500, 900, 760], [place('egypt', 'tutu.svg'), 500, 980, 720]],
  'egypt/pyramid': [[icon('egypt/pyramid', 11, 16), 500, 860, 800], [place('egypt', 'jamal.svg'), 580, 980, 600]],
  'egypt/scribe': [[icon('egypt/scribe', 5, 27), 500, 800, 620], [place('egypt', 'ibis.svg'), 320, 980, 700]],
  'egypt/sphinx': [[place('egypt', 'sphinx.svg'), 500, 940, 660]],
  'extras/puzzles': [[still('puzzle'), 500, 1000, 1000]],
  'italy/colosseum': [[icon('italy/colosseum', 9, 10), 500, 860, 620], [place('italy', 'sticker-cesare.svg'), 500, 980, 680]],
  'italy/etna': [[icon('italy/etna', 4, 7), 500, 820, 760], [place('italy', 'sticker-nino.svg'), 520, 980, 620]],
  'italy/olives': [[icon('italy/olives', 7, 12), 440, 900, 860], [place('italy', 'sticker-spina.svg'), 620, 980, 660]],
  'italy/pizzeria': [[place('italy', 'sticker-bruno.svg'), 500, 860, 840], [icon('italy/pizzeria', 9, 25), 500, 990, 340]],
  'italy/trevi': [[icon('italy/trevi', 4, 37), 500, 820, 720], [place('italy', 'sticker-lupa.svg'), 500, 980, 640]],
  'italy/venice': [[still('gino'), 430, 1150, 1300], [place('italy', 'venice-boat-gondola.svg'), 500, 900, 330]],
  'thailand/mall': [[still('iconsiam'), 500, 980, 960]],
  'thailand/mushrooms': [[still('mushroom-farm'), 500, 980, 960]],
  'thailand/pizza': [[still('pizza-box'), 500, 980, 960]],
  'peru/alpaca': [[icon('peru/alpaca', 5, 33), 500, 940, 860]],
  'peru/machu-picchu': [[icon('peru/machu-picchu', 6, 26), 400, 860, 760], [icon('peru/machu-picchu', 30, 57), 680, 980, 700]],
  'peru/penguins': [[icon('peru/penguins', 13, 13), 480, 980, 380], [still('pepa'), 500, 800, 740]],
  'peru/river': [[icon('peru/river', 13, 14), 330, 960, 260], [still('rosa'), 500, 880, 700]],
}

/** An icon without its background: its <defs> and the pieces asked for. */
function pieces({ icon, from, to, skip }) {
  const svg = readFileSync(icon, 'utf8').replace(/<!--[\s\S]*?-->/g, '')
  const inner = svg.slice(svg.indexOf('>', svg.indexOf('<svg')) + 1, svg.lastIndexOf('</svg>'))
  const parts = []
  let depth = 0
  let start = 0
  for (const m of inner.matchAll(/<(\/?)[\w:]+(?:"[^"]*"|'[^']*'|[^>"'])*?(\/?)>/g)) {
    if (depth === 0 && !m[1]) start = m.index
    if (m[1]) depth--
    else if (!m[2]) depth++
    if (depth === 0) parts.push(inner.slice(start, m.index + m[0].length))
  }
  const keep = parts.filter((p, i) => p.startsWith('<defs') || (i >= from && i <= to && !skip.includes(i)))
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1440" height="1440" viewBox="-12 -12 144 144">${keep.join('')}</svg>`
}

/** One card's cutout, clear behind. `dress(what, svg)` draws a version of it on the same spot, for its moving layers: it
 *  gives back each piece's SVG with some of it left out or changed, or null for none of that piece. */
export async function draw(key, dress) {
  const K = 1.2
  const M = 300
  const layers = []
  for (const [what, x, bottom, height] of DRAWN[key]) {
    const src = what.icon ? Buffer.from(pieces(what)) : what.file
    const big = what.icon ? sharp(src) : sharp(src, src.endsWith('.svg') ? { density: 300 } : {})
    const { data: raw, info: cut } = await sharp(await big.png().toBuffer()).trim({ threshold: 2 }).png().toBuffer({ resolveWithObject: true })
    let png = raw
    if (dress) {
      const svg = dress(what, String(what.icon ? src : readFileSync(src)))
      if (!svg) continue
      png = await sharp(Buffer.from(svg), what.icon ? {} : { density: 300 }).extract({ left: -cut.trimOffsetLeft, top: -cut.trimOffsetTop, width: cut.width, height: cut.height }).png().toBuffer()
    }
    const { data, info } = await sharp(png).resize({ width: 1150 * K, height: Math.round(height * K), fit: 'inside' }).png().toBuffer({ resolveWithObject: true })
    layers.push({ input: data, left: Math.round(x * K + M - info.width / 2), top: Math.round(bottom * K + M - info.height) })
  }
  const size = 1000 * K + M * 2
  return sharp({ create: { width: size, height: size, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite(layers).png().toBuffer()
}
