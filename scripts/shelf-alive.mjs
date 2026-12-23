// The home screen's moving pictures: a few cards' friends cut into the parts that move (a head, a waving arm, an ear) and
// their eyes looking, half shut and shut, so now and then one of them comes to life on its card (src/world/home/Alive.tsx).
// The 3D games' are shot from the same pose as their covers (shelf-art/alive.ts), Koko's are pieces of her own drawing.
//   npm run dev -- --port 5199
//   node scripts/shelf-alive.mjs [thailand/vet ...] [--base=http://localhost:5199/]
// Saves src/world/shelf/alive/<place>/<card>/<layer>.webp, where each part turns (src/world/shelf/alive/parts.json), the
// card's cover from the very same shot, and a sheet, qa-output/shelf/alive.png. Run it again when a cover's pose changes.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { chromium } from '@playwright/test'
import sharp from 'sharp'
import { draw } from './shelf-art/drawn.mjs'
import { framed, framing, saveCover, TALL, WIDE } from './shelf-art/frame.mjs'
import { KOKO, koko } from './shelf-art/koko-alive.mjs'

const OUT = 'src/world/shelf/alive'
const only = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const base = process.argv.find((a) => a.startsWith('--base='))?.slice(7) ?? 'http://localhost:5199/'
const wanted = (key) => !only.length || only.includes(key)
const bytes = (url) => Buffer.from(url.slice(url.indexOf(',') + 1), 'base64')
const raw = (png) => sharp(png).ensureAlpha().raw().toBuffer()

/** How many pixels two pictures differ in, and `b` cut down to where they do (its edge softened). */
async function changed(a, b) {
  const [was, now] = [await raw(a), await raw(b)]
  const mask = Buffer.alloc(WIDE * TALL)
  let count = 0
  for (let i = 0; i < mask.length; i++) {
    let d = 0
    for (let c = 0; c < 4; c++) d = Math.max(d, Math.abs(was[i * 4 + c] - now[i * 4 + c]))
    if (d > 12) (mask[i] = 255), count++
  }
  // Grown past its edge and closed over any holes: a shut lid must hide the whole eye.
  const near = await sharp(mask, { raw: { width: WIDE, height: TALL, channels: 1 } }).blur(5).extractChannel(0).raw().toBuffer()
  const soft = near.map((v) => Math.min(255, Math.max(0, (v - 8) * 8)))
  for (let i = 0; i < mask.length; i++) now[i * 4 + 3] = Math.round((now[i * 4 + 3] * soft[i]) / 255)
  return { count, part: await sharp(now, { raw: { width: WIDE, height: TALL, channels: 4 } }).png().toBuffer() }
}

const file = `${OUT}/parts.json`
let all = {}
try {
  all = JSON.parse(readFileSync(file, 'utf8'))
} catch {}
const sheet = []

/** One card's layers, written at once (returns them for the sheet). */
async function save(key, shot) {
  const sheet = []
  const frame = await framing(key, shot.full)
  const size = (await sharp(shot.full).metadata()).width
  const dir = `${OUT}/${key}`
  rmSync(dir, { recursive: true, force: true })
  mkdirSync(dir, { recursive: true })
  const writing = []
  const write = (name, png) => {
    writing.push(sharp(png).webp({ quality: 84, alphaQuality: 90, effort: 6 }).toFile(`${dir}/${name}.webp`))
    sheet.push(png)
  }
  const cover = await framed(shot.full, frame)
  await saveCover(key, cover)
  sheet.push(cover)
  write('body', await framed(shot.body, frame))
  const parts = []
  for (const { id, on, back, joint, whole, front, looks } of shot.parts) {
    const [all, shown] = [await framed(whole, frame), await framed(front, frame)]
    // Something stands in front of it: all of it goes behind, what shows of it in front.
    const behind = !back && (await changed(all, shown)).count > 60
    write(id, all)
    if (behind) write(`${id}-front`, shown)
    for (const [look, png] of Object.entries(looks)) write(`${id}-${look}`, (await changed(shown, await framed(png, frame))).part)
    // Percent of the picture.
    const [x, y] = joint.map((v, i) => v * size - [frame.cut.left, frame.cut.top][i]).map((v, i) => v * frame.k + [frame.left, frame.top][i])
    parts.push({ id, ...(on && { on }), joint: [+((x / WIDE) * 100).toFixed(2), +((y / TALL) * 100).toFixed(2)], ...(back && { back }), ...(behind && { behind }), ...(Object.keys(looks).length && { looks: Object.keys(looks) }) })
  }
  await Promise.all(writing)
  all[key] = parts
  return sheet
}

const args = process.platform === 'darwin' ? ['--use-angle=metal', '--enable-gpu'] : []
const browser = await chromium.launch({ args, executablePath: process.env.CHROMIUM_PATH })
const page = await browser.newPage()
page.on('pageerror', (e) => console.log('page error:', e.message))
await page.goto(`${base}#/world/passport`)
const keys = await page.evaluate(async () => {
  window.studio = await import('/scripts/shelf-art/alive.ts')
  await (await import('/scripts/shelf-art/stage.ts')).ready()
  return window.studio.ids
})
const saving = []
for (const key of keys.filter(wanted)) {
  const { full, body, parts } = await page.evaluate((k) => window.studio.layers(k), key)
  saving.push(save(key, { full: bytes(full), body: bytes(body), parts: parts.map((p) => ({ ...p, whole: bytes(p.whole), front: bytes(p.front), looks: Object.fromEntries(Object.entries(p.looks).map(([l, u]) => [l, bytes(u)])) })) }))
}
await browser.close()
if (wanted(KOKO)) saving.push(koko(draw).then((shot) => save(KOKO, shot)))
for (const layers of await Promise.all(saving)) sheet.push(...layers)
writeFileSync(file, `${JSON.stringify(Object.fromEntries(Object.entries(all).sort()), null, 2)}\n`)

const [COLS, CELL] = [10, 230]
const cells = await Promise.all(sheet.map(async (png, i) => ({ input: await sharp(png).resize(CELL - 10, CELL - 10, { fit: 'contain', background: '#0000' }).png().toBuffer(), left: (i % COLS) * CELL + 5, top: Math.floor(i / COLS) * CELL + 5 })))
mkdirSync('qa-output/shelf', { recursive: true })
await sharp({ create: { width: COLS * CELL, height: Math.ceil(sheet.length / COLS) * CELL, channels: 3, background: '#8fb8ff' } }).composite(cells).png().toFile('qa-output/shelf/alive.png')
console.log(`${sheet.length} layers saved to ${OUT}, sheet: qa-output/shelf/alive.png`)
