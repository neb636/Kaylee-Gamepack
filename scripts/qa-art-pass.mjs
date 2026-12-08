// One contact sheet per art pass, so an artist agent looks at one image a round instead of thirty (docs/art.md, the
// art crew). A 3D character from the character lab (front, 3/4, side, back, the face, actions, a lineup), a 2D puppet
// from the puppet lab (idle and actions), or any section links (a scene's props in place), with the reference
// pictures first.
//
//   npm run build && node scripts/qa-art-pass.mjs <name> --3d=<cast id> [--lineup=a,b] [--actions=wave,hop]
//   npm run build && node scripts/qa-art-pass.mjs <name> --puppet=<puppet id> --actions=hop,wave
//   npm run build && node scripts/qa-art-pass.mjs <name> --hashes='#/world/peru/...|#/world/peru/...' [--portrait]
//   any of them: [--ref=a.png,b.png] [--final] [--chromium]
//
// Writes qa-output/art-pass/<name>.jpg and keeps the last pass as <name>-prev.jpg, so a round can be compared with the
// one before. Small tiles until `--final` (full size for the last look). A tile with almost no variation is flagged
// "blank?": a WebGL canvas that didn't draw (no GPU) looks like a pass with nothing wrong.
import { existsSync, mkdirSync, renameSync } from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { args, device, flag, launch, openApp, out, serve } from './qa-lib.mjs'

const name = args.find((a) => !a.startsWith('--'))
if (!name) throw new Error('usage: node scripts/qa-art-pass.mjs <name> --3d=<id> | --puppet=<id> | --hashes=<a|b> [--ref=a.png] [--final]')
const FINAL = args.includes('--final')
const list = (s) => (s ? s.split(',').filter(Boolean) : [])
const id3d = flag('3d')
const puppet = flag('puppet')
// Not flag(): it stops at the second "=", and a section link carries its state (`?at=oven&sauce=pink`).
const hashes = args.find((a) => a.startsWith('--hashes='))?.slice('--hashes='.length).split('|').filter(Boolean) ?? []
const actions = list(flag('actions'))
const lineup = list(flag('lineup'))
const refs = list(flag('ref'))
if (!id3d && !puppet && !hashes.length) throw new Error('Give --3d=<cast id>, --puppet=<puppet id> or --hashes=<links>')

// The lab's action lengths (studio.ts ACTION_SECS); frames are taken a third and two thirds in.
const ACTION_SECS = { hop: 0.8, wave: 1.5, wiggle: 0.7, cheer: 2.8, heart: 2.8, silly: 2.8 }
const TILE = FINAL ? 640 : 360
const dir = path.join(out, 'art-pass')
mkdirSync(dir, { recursive: true })

/** @type {{ label: string, buf: Buffer }[]} */
const tiles = []
for (const r of refs) tiles.push({ label: `reference ${path.basename(r)}`, buf: await sharp(r).png().toBuffer() })

const { base, stop } = await serve(4410)
let browser
try {
  browser = await launch()
  if (id3d) await lab3d()
  if (puppet) await lab2d()
  if (hashes.length) await links()
} finally {
  await browser?.close()
  stop()
}

const file = path.join(dir, `${name}.jpg`)
if (existsSync(file)) renameSync(file, path.join(dir, `${name}-prev.jpg`))
await sheet(tiles, file)
console.log(`Wrote ${path.relative(process.cwd(), file)} (${tiles.length} tiles${FINAL ? ', final' : ''})`)

async function lab3d() {
  const ctx = await device(browser, { width: 1280, height: 860, desktop: true }, { deviceScaleFactor: FINAL ? 2 : 1 })
  const page = await ctx.newPage()
  await openApp(page, base)
  const hide = () => page.addStyleTag({ content: '.cl-card { visibility: hidden !important; }' }).catch(() => {})
  const shot = async (label, params, wait = 1200) => {
    const q = Object.entries(params).map(([k, v]) => `${k}=${v}`).join('&')
    await page.goto(`${base}#/world/characters/${id3d}${q ? `?${q}` : ''}`)
    await page.waitForSelector('.cl-canvas canvas', { timeout: 20000 })
    await hide()
    await page.waitForTimeout(wait)
    tiles.push({ label, buf: await page.locator('.cl-canvas').screenshot() })
  }
  await shot('front', { yaw: 0 }, 3000)
  await shot('three-quarter', { yaw: 45 })
  await shot('side', { yaw: 90 })
  await shot('back', { yaw: 180 })
  await shot('face', { shot: 'face', yaw: 20 })
  for (const a of actions) {
    await page.goto(`${base}#/world/characters/${id3d}?yaw=30`)
    await page.waitForSelector('.cl-canvas canvas')
    await hide()
    await page.waitForTimeout(1200)
    const secs = ACTION_SECS[a] ?? 1.5
    const started = Date.now()
    // The panels are hidden for the photo, so press the button from the page.
    const found = await page.evaluate((a) => {
      const b = document.querySelector(`[data-action="${a}"]`)
      b?.click()
      return !!b
    }, a)
    if (!found) {
      console.log(`No "${a}" action in the lab; skipped.`)
      continue
    }
    for (const at of [secs / 3, (secs * 2) / 3]) {
      await page.waitForTimeout(Math.max(0, at * 1000 - (Date.now() - started)))
      tiles.push({ label: `${a} ${at.toFixed(1)}s`, buf: await page.locator('.cl-canvas').screenshot() })
    }
  }
  if (lineup.length) {
    const ids = [id3d, ...lineup.filter((x) => x !== id3d)].join(',')
    await shot('lineup', { lineup: ids, yaw: 0 }, 2500)
    await shot('lineup from behind', { lineup: ids, yaw: 150 })
  }
  await ctx.close()
}

async function lab2d() {
  const ctx = await device(browser, { width: 1000, height: 1100, desktop: true }, { deviceScaleFactor: FINAL ? 2 : 1 })
  const page = await ctx.newPage()
  await openApp(page, base)
  const el = page.locator(`[data-puppet="${puppet}"]`)
  const open = async () => {
    await page.goto(`${base}#/world/puppets/${puppet}`)
    await el.waitFor({ timeout: 15000 })
    await page.waitForTimeout(800)
  }
  await open()
  tiles.push({ label: 'idle', buf: await el.screenshot() })
  for (const a of actions) {
    await open()
    const started = Date.now()
    void page.evaluate(([id, a]) => void window.__puppets?.[id]?.play(a), [puppet, a]).catch(() => {})
    for (const at of [0.2, 0.45, 0.8]) {
      await page.waitForTimeout(Math.max(0, at * 1000 - (Date.now() - started)))
      tiles.push({ label: `${a} ${at}s`, buf: await el.screenshot() })
    }
  }
  await ctx.close()
}

async function links() {
  const shapes = [{ label: 'iPad landscape', width: 1180, height: 820 }]
  if (args.includes('--portrait')) shapes.push({ label: 'iPad portrait', width: 820, height: 1180 })
  for (const s of shapes) {
    const ctx = await device(browser, s, { deviceScaleFactor: FINAL ? 2 : 1 })
    const page = await ctx.newPage()
    await openApp(page, base)
    for (const h of hashes) {
      await page.goto(`${base}${h}`)
      await page.waitForTimeout(3000)
      tiles.push({ label: `${s.label} ${h}`, buf: await page.screenshot() })
    }
    await ctx.close()
  }
}

/** Tiles in rows of four, each captioned; a near-flat tile gets "blank?" in its caption. */
async function sheet(all, file) {
  const cols = Math.min(4, all.length)
  const cells = await Promise.all(
    all.map(async ({ label, buf }) => {
      const img = sharp(buf).resize(TILE, TILE, { fit: 'contain', background: '#ffffff' })
      const flat = (await sharp(buf).stats()).channels.slice(0, 3).every((c) => c.stdev < 3)
      const text = `${flat ? 'blank? ' : ''}${label}`.replace(/&/g, '&amp;').replace(/</g, '&lt;')
      const cap = Buffer.from(
        `<svg width="${TILE}" height="30"><rect width="${TILE}" height="30" fill="${flat ? '#C8102E' : '#2E2233'}"/><text x="8" y="21" font-family="sans-serif" font-size="15" fill="#fff">${text}</text></svg>`,
      )
      return sharp({ create: { width: TILE, height: TILE + 30, channels: 3, background: '#fff' } })
        .composite([{ input: await img.png().toBuffer(), top: 30, left: 0 }, { input: cap, top: 0, left: 0 }])
        .png()
        .toBuffer()
    }),
  )
  const rows = Math.ceil(cells.length / cols)
  await sharp({ create: { width: cols * (TILE + 4), height: rows * (TILE + 34), channels: 3, background: '#fff' } })
    .composite(cells.map((input, i) => ({ input, left: (i % cols) * (TILE + 4), top: Math.floor(i / cols) * (TILE + 34) })))
    .jpeg({ quality: FINAL ? 90 : 78 })
    .toFile(file)
}
