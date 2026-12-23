// Game night's pictures (Thailand, upstairs: #/world/thailand/hub/table), from the game's own 3D cast in the home
// screen's studio, so the table and the home screen's cards look like one set. What's in them: table-art/scenes.ts.
//   npm run dev -- --port 5199
//   node scripts/table-art.mjs [bb gan ken unicorn candy chutes] [--base=http://localhost:5199/]
// Saves board-games/art/cousins/<who>-<layer>.webp with where they turn (pivots.json), board-games/art/boxes/<game>-<back|front>.webp,
// and a sheet, qa-output/table-art.png. Run it again after one of the cousins' models changes.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { chromium } from '@playwright/test'
import sharp from 'sharp'

const OUT = 'src/world/places/thailand/activities/hub/board-games/art'
const COUSINS = ['bb', 'gan', 'ken']
const only = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const base = process.argv.find((a) => a.startsWith('--base='))?.slice(7) ?? 'http://localhost:5199/'
const wanted = (id) => !only.length || only.includes(id)
const bytes = (url) => Buffer.from(url.slice(url.indexOf(',') + 1), 'base64')
const webp = { quality: 86, alphaQuality: 92, effort: 6 }
for (const dir of ['cousins', 'boxes']) mkdirSync(`${OUT}/${dir}`, { recursive: true })

const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu'] })
const page = await browser.newPage()
page.on('pageerror', (e) => console.log('page error:', e.message))
await page.goto(`${base}#/world/passport`)
const boxes = await page.evaluate(async () => {
  window.studio = await import('/scripts/table-art/scenes.ts')
  await window.studio.ready()
  return window.studio.boxes
})

const file = `${OUT}/cousins/pivots.json`
let pivots = {}
try {
  pivots = JSON.parse(readFileSync(file, 'utf8'))
} catch {}
const sheet = []
for (const who of COUSINS.filter(wanted)) {
  const shot = await page.evaluate((w) => window.studio.cousin(w), who)
  pivots[who] = shot.pivots
  for (const [layer, url] of Object.entries(shot.layers)) {
    const png = await sharp(bytes(url)).resize(560, 560).png().toBuffer()
    await sharp(png).webp(webp).toFile(`${OUT}/cousins/${who}-${layer}.webp`)
    sheet.push(png)
  }
}
writeFileSync(file, `${JSON.stringify(pivots, null, 2)}\n`)
for (const id of boxes.filter(wanted)) {
  for (const [layer, url] of Object.entries(await page.evaluate((b) => window.studio.box(b), id))) {
    const png = await sharp(bytes(url)).resize(840, 840).png().toBuffer()
    await sharp(png).webp(webp).toFile(`${OUT}/boxes/${id}-${layer}.webp`)
    sheet.push(png)
  }
}
await browser.close()

const [COLS, CELL] = [7, 260]
const cells = await Promise.all(sheet.map(async (png, i) => ({ input: await sharp(png).resize(CELL, CELL, { fit: 'contain', background: '#0000' }).png().toBuffer(), left: (i % COLS) * CELL, top: Math.floor(i / COLS) * CELL })))
mkdirSync('qa-output', { recursive: true })
await sharp({ create: { width: COLS * CELL, height: Math.ceil(sheet.length / COLS) * CELL, channels: 3, background: '#B9A5D8' } }).composite(cells).png().toFile('qa-output/table-art.png')
console.log(`${sheet.length} saved to ${OUT}, sheet: qa-output/table-art.png`)
