// The home screen's cards: every game's friend cut out on nothing, so the page can stand it on a card of its color and
// let it break out of the top (src/world/home/Home.tsx, src/world/shelf/STYLE.md). Two kinds:
//   - 3D games (shelf-art/covers.ts): the game's own cast and props, posed and shot in a small studio (shelf-art/stage.ts)
//   - 2D games (shelf-art/drawn.mjs): the game's puppet in front of a piece of its hand-drawn icon
//   npm run dev -- --port 5199
//   node scripts/shelf-art.mjs [thailand/vet china ...] [--base=http://localhost:5199/]
// Saves src/world/shelf/covers/<place>/<card>.webp and a contact sheet, qa-output/shelf/covers.jpg. About 20 s for all.
import { mkdirSync, readdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { chromium } from '@playwright/test'
import sharp from 'sharp'
import { draw, DRAWN } from './shelf-art/drawn.mjs'

const OUT = 'src/world/shelf/covers'
/** Every picture is this big: its card is the bottom 640 x 640, and the 128 above is where a tall friend breaks out. */
const [WIDE, TALL, CARD] = [640, 768, 640]
/** Taller than wide, but all of it shows (a bike has wheels, a tower has a bottom). The others stand a little below the
 *  card's edge, so their faces come out bigger. */
const WHOLE = new Set(['canada/bike', 'canada/snowman', 'canada/bath', 'thailand/blocks', 'thailand/mountain', 'thailand/upstairs', 'thailand/skypod', 'poles/floe', 'surprise', 'china/dumplings', 'italy/pizzeria', 'china/hotpot'])

/** Long or busy pictures, closer: [how much, which way (px)]. What runs past the sides is cut off by the card. */
const CLOSER = { 'thailand/bay': [1.5, 90], 'thailand/pier': [1.6, 130], 'thailand/street': [1.16, 0], 'canada/campfire': [1.06, 0], 'australia/croc': [1.05, 0] }

/** Swimmers: their shadow lies on the ground below them, not at their feet. */
const SWIMS = new Set(['canada/whales', 'poles/narwhal', 'australia/reef', 'peru/river'])

/** The friend's own shadow, in the picture so the iPad has none to draw: a soft one on the card behind, down and to the
 *  right (the light is top left), and, under one who shows down to the feet, one on the ground. */
async function shadow(shown, { left, top, w, h, ground }) {
  const soft = async (input, at, blur) => {
    const flat = await sharp({ create: { width: WIDE, height: TALL, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([{ input, ...at }]).png().toBuffer()
    return sharp(flat).extractChannel('alpha').blur(blur).raw().toBuffer()
  }
  const behind = await soft(shown, { left: left + 9, top: top + 15 }, 15)
  let under
  if (ground !== undefined) {
    // Only what's near the ground throws it: feet, wheels, a box, not the ears above them.
    const low = Math.round(h * 0.16)
    const deep = 26
    const feet = await sharp(shown).extract({ left: 0, top: h - low, width: w, height: low }).png().toBuffer()
    const squashed = await sharp(feet).resize({ width: w, height: deep, fit: 'fill' }).png().toBuffer()
    under = await soft(squashed, { left, top: Math.min(TALL - deep, Math.round(top + h - deep * 0.7 + ground)) }, 9)
  }
  const out = Buffer.alloc(WIDE * TALL * 4)
  for (let i = 0; i < WIDE * TALL; i++) {
    const a = 1 - (1 - (behind[i] / 255) * 0.36) * (1 - ((under?.[i] ?? 0) / 255) * 0.46)
    out[i * 4] = 44
    out[i * 4 + 1] = 16
    out[i * 4 + 2] = 98
    out[i * 4 + 3] = Math.round(a * 255)
  }
  return { input: out, raw: { width: WIDE, height: TALL, channels: 4 }, left: 0, top: 0 }
}

const only = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const base = process.argv.find((a) => a.startsWith('--base='))?.slice(7) ?? 'http://localhost:5199/'
const wanted = (key) => !only.length || only.some((o) => key === o || key.startsWith(`${o}/`))

async function save(key, png) {
  const file = `${OUT}/${key}.webp`
  mkdirSync(dirname(file), { recursive: true })
  const cut = await sharp(png).trim({ threshold: 2 }).png().toBuffer({ resolveWithObject: true })
  const shape = cut.info.height / cut.info.width
  const whole = shape < 1.08 || WHOLE.has(key)
  // Whole: inside the card's sides, up to the top of the picture. Standing: 9% of it below the edge.
  const [closer, aside] = CLOSER[key] ?? [1, 0]
  const k = Math.min(600 / cut.info.width, (whole ? 716 : 830) / cut.info.height) * closer
  const [w, h] = [Math.round(cut.info.width * k), Math.round(cut.info.height * k)]
  const top = whole ? TALL - h - Math.max(26, Math.round((CARD - h) * 0.42)) : TALL - Math.round(h * 0.91)
  const sized = await sharp(cut.data).resize({ width: w, height: h, fit: 'fill' }).png().toBuffer()
  const left = Math.round((WIDE - w) / 2 + aside)
  const from = Math.max(0, -left)
  const shown = await sharp(sized).extract({ left: from, top: 0, width: Math.min(w - from, WIDE - Math.max(0, left)), height: Math.min(h, TALL - top) }).png().toBuffer()
  const at = { left: Math.max(0, left), top }
  const size = await sharp(shown).metadata()
  const shade = await shadow(shown, { ...at, w: size.width, h: size.height, ground: whole ? (SWIMS.has(key) ? 46 : 0) : undefined })
  await sharp({ create: { width: WIDE, height: TALL, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([shade, { input: shown, ...at }])
    .webp({ quality: 84, alphaQuality: 80, effort: 5 })
    .toFile(file)
}

const jobs = Object.keys(DRAWN).filter(wanted).map(async (key) => save(key, await draw(key)))

const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu'] })
const page = await browser.newPage()
page.on('pageerror', (e) => console.log('page error:', e.message))
await page.goto(`${base}#/world/passport`)
const keys = await page.evaluate(async () => {
  const studio = await import('/scripts/shelf-art/covers.ts')
  window.studio = studio
  return studio.ids
})
const shots = keys.filter(wanted)
if (shots.length) await page.evaluate(() => window.studio.ready())
for (const key of shots) {
  const url = await page.evaluate((k) => window.studio.shot(k), key)
  jobs.push(save(key, Buffer.from(url.slice(url.indexOf(',') + 1), 'base64')))
}
await browser.close()
await Promise.all(jobs)

// The contact sheet: every card there is, on one color.
const files = readdirSync(OUT, { recursive: true }).filter((f) => f.endsWith('.webp')).sort()
const [COLS, CELL] = [12, 170]
const cells = await Promise.all(files.map(async (f, i) => ({ input: await sharp(`${OUT}/${f}`).resize({ width: CELL - 12, height: CELL - 12, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer(), left: (i % COLS) * CELL + 6, top: Math.floor(i / COLS) * CELL + 6 })))
mkdirSync('qa-output/shelf', { recursive: true })
await sharp({ create: { width: COLS * CELL, height: Math.ceil(files.length / COLS) * CELL, channels: 3, background: '#8fb8ff' } }).composite(cells).jpeg({ quality: 88 }).toFile('qa-output/shelf/covers.jpg')
console.log(`${jobs.length} saved to ${OUT}, sheet: qa-output/shelf/covers.jpg`)
