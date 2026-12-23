// The home screen's cards: every game's friend cut out on nothing, so the page can stand it on a card of flat color and
// let it break out of the top (src/world/home/Home.tsx, src/world/shelf/STYLE.md). Two kinds:
//   - 3D games (shelf-art/covers.ts): the game's own cast and props, posed and shot in a small studio (shelf-art/stage.ts)
//   - 2D games (shelf-art/drawn.mjs): the game's puppet in front of a piece of its hand-drawn icon
//   - the Great Barrier Reef (shelf-art/reef.tsx): the game's live puppets in their reef, on a page of their own
//   npm run dev -- --port 5199
//   node scripts/shelf-art.mjs [thailand/vet china ...] [--base=http://localhost:5199/]
// Saves src/world/shelf/covers/<place>/<card>.webp and a contact sheet, qa-output/shelf/covers.jpg. About 20 s for all.
import { mkdirSync, readdirSync } from 'node:fs'
import { chromium } from '@playwright/test'
import sharp from 'sharp'
import { draw, DRAWN } from './shelf-art/drawn.mjs'
import { framed, framing, OUT, saveCover, TALL, WIDE } from './shelf-art/frame.mjs'

const only = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const base = process.argv.find((a) => a.startsWith('--base='))?.slice(7) ?? 'http://localhost:5199/'
const wanted = (key) => !only.length || only.some((o) => key === o || key.startsWith(`${o}/`))

const save = async (key, png) => saveCover(key, await framed(png, await framing(key, png)))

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
