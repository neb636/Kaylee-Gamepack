// The home screen's cards: every game's friend cut out on nothing, so the page can stand it on a card of flat color and
// let it break out of the top (src/world/home/Home.tsx, src/world/shelf/STYLE.md). Two kinds:
//   - 3D games (shelf-art/covers.ts): the game's own cast and props, posed and shot in a small studio (shelf-art/stage.ts)
//   - 2D games (shelf-art/drawn.mjs): the game's puppet in front of a piece of its hand-drawn icon
//   - the Great Barrier Reef (shelf-art/reef.tsx): the game's live puppets in their reef, on a page of their own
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
const WHOLE = new Set(['christmas/ride', 'australia/forest', 'canada/bike', 'canada/snowman', 'canada/bath', 'thailand/blocks', 'thailand/cafe', 'thailand/sea-house', 'thailand/mountain', 'thailand/upstairs', 'thailand/skypod', 'poles/floe', 'poles/slide', 'surprise', 'china/dumplings', 'italy/pizzeria', 'china/hotpot', 'thailand/bangkok', 'thailand/mall', 'thailand/mushrooms', 'thailand/pizza', 'thailand/nan', 'thailand/cup', 'poles/huddle', 'extras/puzzles', 'extras/coloring', 'extras/theater', 'extras/passport', 'thailand/three'])

/** Long or busy pictures, closer (and a square box, a little further): [how much, which way (px)]. What runs past the sides is cut off by the card. */
const CLOSER = { 'keys/house': [1.12, 0], 'thailand/pizza': [0.9, 0], 'thailand/bangkok': [1.05, 0], 'thailand/nan': [1.08, 0], 'thailand/bay': [1.5, 90], 'thailand/pier': [1.6, 130], 'thailand/street': [1.16, 0], 'canada/campfire': [1.06, 0], 'australia/croc': [1.05, 0] }

/** Pictures with a ground of their own (a splash): as wide as the card, standing on its bottom edge. [how much wider]. */
const GROUND = { 'poles/narwhal': 1.12, 'thailand/krabi': 1.22 }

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
  const ground = GROUND[key]
  const k = ground ? (WIDE * ground) / cut.info.width : Math.min(600 / cut.info.width, (whole ? 716 : 830) / cut.info.height) * closer
  const [w, h] = [Math.round(cut.info.width * k), Math.round(cut.info.height * k)]
  const top = ground ? Math.max(0, TALL - Math.round(h * 0.95)) : whole ? TALL - h - Math.max(26, Math.round((CARD - h) * 0.42)) : TALL - Math.round(h * 0.91)
  const sized = await sharp(cut.data).resize({ width: w, height: h, fit: 'fill' }).png().toBuffer()
  const left = Math.round((WIDE - w) / 2 + aside)
  const from = Math.max(0, -left)
  const shown = await sharp(sized).extract({ left: from, top: 0, width: Math.min(w - from, WIDE - Math.max(0, left)), height: Math.min(h, TALL - top) }).png().toBuffer()
  await sharp({ create: { width: WIDE, height: TALL, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: shown, left: Math.max(0, left), top }])
    .webp({ quality: 84, alphaQuality: 90, effort: 5 })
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
if (wanted('australia/reef')) {
  // Two pictures' worth of pixels, already framed: straight to its file.
  await page.setViewportSize({ width: 1280, height: 1536 })
  await page.evaluate(async () => (await import('/scripts/shelf-art/reef.tsx')).mount())
  await page.waitForTimeout(1500)
  const png = await page.locator('#card-studio').screenshot({ omitBackground: true })
  jobs.push(sharp(png).resize(WIDE, TALL).webp({ quality: 84, alphaQuality: 90, effort: 5 }).toFile(`${OUT}/australia/reef.webp`))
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
