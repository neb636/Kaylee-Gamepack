#!/usr/bin/env node
// The home screen's pictures: real moments of every game, photographed from the game itself (src/world/shelf/shots/).
//   npm run build && node scripts/shelf-shots.mjs shoot [thailand/vet china/ice ...]   candidates of each card (all without names)
//                                                     [--takes=2: only its first sources] [--parallel=2]
//   node scripts/shelf-shots.mjs crop [thailand/vet ...]                               the picked ones, cropped into the app
//
// `shoot` plays the card's sources (shelf-shots.json: names of `screens` and `motion` scenarios in the qa.mjs files, or a
// #/world link) on an iPad on its side with the controls hidden, and keeps a frame every half second:
// qa-output/shelf-shots/<place>_<card>/<source>@<n>.jpg, and one contact sheet per card beside them (<place>_<card>.jpg).
// Look at the sheet, write the best one in shelf-shots.json (`pick`: its name; `x`, `y`: the middle of the square and
// `size`: its side, as fractions of the frame's width, height and height; a country's `<place>/map` is a 3:2 card; `wide`: its own `x`, `y` or `size` for the wide picture,
// when something at the side spoils it), then `crop`. A picture: one clear thing
// happening, faces in view, nothing important in the bottom fifth (the name sits there).
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { device, flag, launch, loadScenarios, openApp, out, root, serve, vp, VIEWPORTS } from './qa-lib.mjs'

const [mode, ...only] = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const shots = JSON.parse(readFileSync(path.join(root, 'scripts/shelf-shots.json'), 'utf8'))
const cards = Object.entries(shots).filter(([key]) => !only.length || only.includes(key))
const work = path.join(out, 'shelf-shots')
const into = path.join(root, 'src/world/shelf/shots')
const folder = (key) => path.join(work, key.replace('/', '_'))

/** The controls, the top bar and Sparkle in her corner (kit/Guide.tsx's box, or her own button): hidden for the picture
 *  only. Instruction pills stay (each toy draws its own): crop below them. */
const BARE = `.hud-btn, .hud-end, [style*="--z-bar"], [data-testid="tester-badge"], div[style*="100% - 120px"], div[style*="100% - 120px"] *, button[aria-label="Sparkle"], button[aria-label="Sparkle"] * { visibility: hidden !important }`
const EVERY = 500
/** A wide picture's shape (width over height): --wide in world.css. */
const WIDE = 1.4

/** Waits until the scene is on screen: a loading screen is nearly one flat color. Then a moment for it to settle. */
async function drawn(page) {
  for (const t0 = Date.now(); Date.now() - t0 < 25_000; await page.waitForTimeout(400)) {
    const { entropy } = await sharp(await page.screenshot({ type: 'jpeg', scale: 'css', style: BARE })).stats()
    if (entropy > 3) return page.waitForTimeout(1200)
  }
}

async function shoot() {
  Object.assign(vp, VIEWPORTS.find((v) => v.name === 'ipad-landscape'))
  const screens = new Map((await loadScenarios('screens')).map((s) => [s.name, s]))
  const motion = new Map((await loadScenarios('motion')).map((s) => [s.name, s]))
  const { base, stop } = await serve(4191)
  try {
    const browser = await launch()
    const one = async ([key, { from }]) => {
      const dir = folder(key)
      rmSync(dir, { recursive: true, force: true })
      mkdirSync(dir, { recursive: true })
      const files = []
      for (const source of from.slice(0, Number(flag('takes') ?? 9))) {
        const context = await device(browser, vp)
        const page = await context.newPage()
        const name = source.replace(/[^\w-]+/g, '_')
        let n = 0
        const snap = async () => {
          const file = path.join(dir, `${name}@${n++}.jpg`)
          await page.screenshot({ path: file, type: 'jpeg', quality: 95, style: BARE })
          files.push(file)
        }
        const film = async (seconds, act) => {
          let done = false
          const acting = act().catch((e) => console.log(`${key} ${source}: ${e.message.split('\n')[0]}`)).finally(() => (done = true))
          const t0 = Date.now()
          while (Date.now() - t0 < seconds * 1000) {
            const t = Date.now()
            await snap()
            await page.waitForTimeout(Math.max(0, EVERY - (Date.now() - t)))
          }
          if (!done) await Promise.race([acting, page.waitForTimeout(500)])
        }
        try {
          await openApp(page, base)
          const m = motion.get(source)
          const s = screens.get(source) ?? (source.startsWith('#') ? { hash: source, wait: 3500 } : null)
          if (s) {
            if (s.seed) await page.evaluate(s.seed)
            await page.goto(`${base}#/blank`)
            await page.goto(`${base}${s.hash}`)
            await page.waitForTimeout(s.wait ?? 900)
            await drawn(page)
            await s.act?.(page)
            await film(1, async () => {})
          } else if (m) {
            const why = await m.setup(page, base)
            if (why) console.log(`${key} ${source}: skipped, ${why}`)
            else {
              await drawn(page)
              await film(Math.min(m.seconds, 6), () => m.act(page, base))
            }
          } else console.log(`${key}: no scenario called ${source}`)
        } catch (e) {
          console.log(`${key} ${source}: ${e.message.split('\n')[0]}`)
        }
        await context.close().catch(() => {})
      }
      await sheet(files, `${dir}.jpg`)
      console.log(`${key}: ${files.length} frames`)
    }
    const queue = [...cards]
    await Promise.all(Array.from({ length: Number(flag('parallel') ?? 2) }, async () => {
      for (let c = queue.shift(); c; c = queue.shift()) await one(c)
    }))
    await browser.close()
  } finally {
    stop()
  }
}

/** The frames in a grid, each with its name. */
async function sheet(files, to) {
  if (!files.length) return
  const w = 400
  const h = 278
  const cols = 5
  const tiles = await Promise.all(
    files.map(async (f, i) => {
      const label = Buffer.from(`<svg width="${w}" height="26"><rect width="${w}" height="26" fill="#000a"/><text x="6" y="19" font-family="sans-serif" font-size="16" fill="#fff">${path.basename(f, '.jpg')}</text></svg>`)
      const input = await sharp(f).resize(w, h).composite([{ input: label, top: 0, left: 0 }]).png().toBuffer()
      return { input, left: (i % cols) * (w + 4), top: Math.floor(i / cols) * (h + 4) }
    }),
  )
  await sharp({ create: { width: cols * (w + 4), height: Math.ceil(files.length / cols) * (h + 4), channels: 3, background: '#fff' } }).composite(tiles).jpeg({ quality: 82 }).toFile(to)
}

async function crop() {
  for (const [key, { pick, x = 0.5, y = 0.5, size = 1, wide }] of cards) {
    const from = path.join(folder(key), `${pick}.jpg`)
    if (!pick || !existsSync(from)) {
      console.log(`${key}: ${pick ? `no ${path.relative(root, from)} (shoot it first)` : 'nothing picked yet'}`)
      continue
    }
    const { width, height } = await sharp(from).metadata()
    const tall = Math.round(size * height)
    // A country's card is wider than a game's.
    const shape = key.endsWith('/map') ? 1.5 : 1
    const wide = Math.round(tall * shape)
    const keep = (middle, whole, part) => Math.round(Math.min(whole - part, Math.max(0, middle * whole - part / 2)))
    const cut = await sharp(from).extract({ left: keep(x, width, wide), top: keep(y, height, tall), width: wide, height: tall }).toBuffer()
    mkdirSync(path.join(into, path.dirname(key)), { recursive: true })
    // Two sizes of the square: a card in a row, and a cover.
    for (const [px, name] of [[400, `${key}.small.webp`], [960, `${key}.webp`]]) await sharp(cut).resize(Math.round(px * shape), px).webp({ quality: 80 }).toFile(path.join(into, name))
    // And a wide one for the first cover: the same moment with more of the scene on both sides.
    if (shape !== 1) continue
    const w = { x, y, size, ...wide }
    const across = Math.min(width, Math.round(w.size * height * WIDE))
    const high = Math.round(across / WIDE)
    const area = { left: keep(w.x, width, across), top: keep(w.y, height, high), width: across, height: high }
    await sharp(from).extract(area).resize(1280, Math.round(1280 / WIDE)).webp({ quality: 78 }).toFile(path.join(into, `${key}.wide.webp`))
  }
}

if (mode === 'shoot') await shoot()
else if (mode === 'crop') await crop()
else console.error('usage: node scripts/shelf-shots.mjs shoot|crop [card...]')
