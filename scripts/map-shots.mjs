// The pictures on the home screen's "Visit a country" tiles: each country's own map, shot from the game with the buttons
// hidden (src/world/shelf/STYLE.md). Run it again when a map changes.
//   npm run dev -- --port 5199
//   node scripts/map-shots.mjs [thailand peru ...] [--base=http://localhost:5199/]
// Saves src/world/shelf/maps/<place>.webp and a contact sheet, qa-output/shelf/maps.jpg. Under a minute for all.
import { mkdirSync, readdirSync } from 'node:fs'
import { chromium } from '@playwright/test'
import sharp from 'sharp'

const OUT = 'src/world/shelf/maps'
/** Every picture is this big, 3:2 like its tile. */
const [WIDE, TALL] = [840, 560]
/** What part of the map shows, in fractions of it: the middle of the picture (x, y), and how much of the widest 3:2 cut
 *  that fits is used (under 1 is closer). The tile's name covers the bottom left. */
const MAPS = {
  thailand: { x: 0.5, y: 0.58, wide: 0.86 },
  australia: { x: 0.5, y: 0.46, wide: 1 },
  canada: { x: 0.5, y: 0.54, wide: 0.92 },
  china: { x: 0.56, y: 0.5, wide: 0.92 },
  egypt: { x: 0.5, y: 0.34, wide: 1 },
  italy: { x: 0.5, y: 0.36, wide: 1 },
  peru: { x: 0.5, y: 0.55, wide: 1 },
  poles: { x: 0.5, y: 0.55, wide: 0.86 },
  keys: { x: 0.5, y: 0.45, wide: 1 },
}
/** Their map is a 3D scene (Flamingo Key has no map yet: her house from the beach), on its own link (the bare one opens with a film the first time). */
const IN_3D = { thailand: 'hub/map', canada: 'hub', poles: 'hub', keys: 'house/beach?day=6&fixed=all&paint=demo&noodle=9' }

const only = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const base = process.argv.find((a) => a.startsWith('--base='))?.slice(7) ?? 'http://localhost:5199/'
mkdirSync(OUT, { recursive: true })
mkdirSync('qa-output/shelf', { recursive: true })

const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu'] })
// One context, so the app's files load once.
const context = await browser.newContext({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 2 })

async function shoot(id) {
  const section = IN_3D[id]
  const page = await context.newPage()
  page.on('pageerror', (e) => console.log(`${id}: page error:`, e.message))
  await page.goto(`${base}#/world/${id}${section ? `/${section}` : ''}`, { waitUntil: 'domcontentloaded' })
  const play = page.getByRole('button', { name: /let's play/i })
  await play.click({ timeout: 20_000 })
  let clip = { x: 0, y: 0, width: 1200, height: 800 }
  if (section) {
    await page.locator('.world canvas').first().waitFor({ timeout: 30_000 })
    // The scene builds, and the camera settles.
    await page.waitForTimeout(9000)
    await page.addStyleTag({ content: '.world * { visibility: hidden !important } .world canvas { visibility: visible !important }' })
  } else {
    const pin = page.locator('.world-split button').nth(1)
    await pin.waitFor({ timeout: 30_000 })
    await page.waitForTimeout(2500)
    // The story's opening card and the video buttons are not the map.
    await page.addStyleTag({ content: '.world * { visibility: hidden !important } .world-split > :first-child, .world-split > :first-child * { visibility: visible !important } .world-split [aria-label^="Video"], .world-split [aria-label^="Video"] * { visibility: hidden !important }' })
    const box = await pin.evaluate((el) => {
      const r = el.offsetParent.getBoundingClientRect()
      return { x: r.x, y: r.y, width: r.width, height: r.height }
    })
    // Inside its white rim.
    clip = { x: box.x + 7, y: box.y + 7, width: box.width - 14, height: box.height - 14 }
  }
  const png = await page.screenshot({ clip })
  await page.close()
  const { x, y, wide } = MAPS[id]
  const { width: w, height: h } = await sharp(png).metadata()
  const cut = Math.min(w, (h * WIDE) / TALL) * wide
  const [cw, ch] = [Math.floor(cut), Math.floor((cut * TALL) / WIDE)]
  const at = (mid, size, all) => Math.round(Math.max(0, Math.min(all - size, mid * all - size / 2)))
  await sharp(png).extract({ left: at(x, cw, w), top: at(y, ch, h), width: cw, height: ch }).resize(WIDE, TALL).webp({ quality: 82, effort: 5 }).toFile(`${OUT}/${id}.webp`)
}

const ids = Object.keys(MAPS).filter((id) => !only.length || only.includes(id))
// Two at a time, one drawn and one 3D: a dev server sends every file on its own and chokes on more, and the 3D maps need
// the graphics chip to themselves.
const inTurn = async (list) => {
  for (const id of list) await shoot(id)
}
await Promise.all([inTurn(ids.filter((id) => !IN_3D[id])), inTurn(ids.filter((id) => IN_3D[id]))])
await browser.close()

const files = readdirSync(OUT).filter((f) => f.endsWith('.webp')).sort()
const cells = await Promise.all(files.map(async (f, i) => ({ input: await sharp(`${OUT}/${f}`).resize(420, 280).png().toBuffer(), left: (i % 4) * 430, top: Math.floor(i / 4) * 290 })))
await sharp({ create: { width: 4 * 430, height: Math.ceil(files.length / 4) * 290, channels: 3, background: '#fff' } }).composite(cells).jpeg({ quality: 88 }).toFile('qa-output/shelf/maps.jpg')
console.log(`${ids.length} saved to ${OUT}, sheet: qa-output/shelf/maps.jpg`)
