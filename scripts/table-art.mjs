// Game night's pictures (Thailand, upstairs: #/world/thailand/hub/table), from the game's own 3D cast in the home
// screen's studio, so the table and the home screen's cards look like one set. What's in them: table-art/scenes.ts.
//   npm run dev -- --port 5199
//   node scripts/table-art.mjs [bb gan ken unicorn candy chutes hungry pieces] [--base=http://localhost:5199/]
// Saves board-games/art/cousins/<who>-<layer>.webp with where they turn (pivots.json), board-games/art/boxes/<game>-<back|front>.webp,
// Hungry Unicorns' loose pieces (`pieces`: table-art/hungry.ts) in board-games/art/hungry/, one sheet a unicorn,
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
// The loose pieces, trimmed and packed: a sheet for each unicorn, one for the treats, one for the plate. sprites.json says where
// each is ([x, y, w, h] in its sheet) and where its middle is from there, both in the sheet's pixels, and the pixels to a unit.
if (wanted('pieces')) {
  mkdirSync(`${OUT}/hungry`, { recursive: true })
  const PX = { treats: 260, plate: 210 }
  const GAP = 3
  const sprites = {}
  for (const name of ['pink', 'lavender', 'mint', 'sunny', 'treats', 'plate']) {
    const shots = await page.evaluate(async (n) => {
      const m = await import('/scripts/table-art/hungry.ts')
      return n === 'treats' ? m.treats() : n === 'plate' ? m.plate() : m.unicorn(n)
    }, name)
    const px = PX[name] ?? 200
    const cut = await Promise.all(shots.map(async ({ name: id, url, side }) => {
      const size = Math.round(side * px)
      const whole = await sharp(bytes(url)).resize(size, size).png().toBuffer()
      const { data, info } = await sharp(whole).trim({ background: '#0000', threshold: 2 }).png().toBuffer({ resolveWithObject: true })
      // (sharp's offsets are how far it moved the picture: negative.)
      return { id, data, w: info.width, h: info.height, cx: size / 2 + info.trimOffsetLeft, cy: size / 2 + info.trimOffsetTop }
    }))
    cut.sort((a, b) => b.h - a.h)
    const wide = Math.max(1024, ...cut.map((c) => c.w + 2 * GAP))
    let [x, y, row] = [GAP, GAP, 0]
    const layers = cut.map((c) => {
      if (x + c.w + GAP > wide) [x, y, row] = [GAP, y + row + GAP, 0]
      sprites[c.id] = [x, y, c.w, c.h, Math.round(c.cx), Math.round(c.cy)]
      const at = { input: c.data, left: x, top: y }
      x += c.w + GAP
      row = Math.max(row, c.h)
      return at
    })
    const png = await sharp({ create: { width: wide, height: y + row + GAP, channels: 4, background: '#0000' } }).composite(layers).png().toBuffer()
    await sharp(png).webp(webp).toFile(`${OUT}/hungry/${name}.webp`)
    sheet.push(png)
    sprites[name] = px
  }
  writeFileSync(`${OUT}/hungry/sprites.json`, `{\n${Object.entries(sprites).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n}\n`)
}
await browser.close()

const [COLS, CELL] = [7, 260]
const cells = await Promise.all(sheet.map(async (png, i) => ({ input: await sharp(png).resize(CELL, CELL, { fit: 'contain', background: '#0000' }).png().toBuffer(), left: (i % COLS) * CELL, top: Math.floor(i / COLS) * CELL })))
mkdirSync('qa-output', { recursive: true })
await sharp({ create: { width: COLS * CELL, height: Math.ceil(sheet.length / COLS) * CELL, channels: 3, background: '#B9A5D8' } }).composite(cells).png().toFile('qa-output/table-art.png')
console.log(`${sheet.length} saved to ${OUT}, sheet: qa-output/table-art.png`)
