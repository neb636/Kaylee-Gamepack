// Photographs the same moment of Thailand's 3D scenes with the scene polish (engine3d/polish.ts) off and on, from one
// build, so the two can be judged side by side: same camera, same pose, only the polish differs.
//
//   npm run build && node scripts/polish-shots.mjs [--only=rice,map] [--settle=5000] [--viewport=ipad-landscape]
//                                                  [--variants=off:polish=0,on:polish=1] [--out=qa-output/polish]
//   --variants: name:query pairs, each a picture set of its own. To judge one part: leaves:polish=leaves, or a number
//       of the look changed (engine3d/polish.ts): soft:polish=1&polishk=shadow:0.5
//   --sheet: also writes <out>/sheets/<scene>.png, the variants side by side with their names.
//   --via='#/world/thailand/hub/street': open that section first, then go to each scene inside the app (a new hash, no
//       page load), the way she gets there. A scene must look the same as from its link.
//
// Each page runs on a fake clock with the same random numbers: a scene is loaded, left to load its models, then played
// for `--settle` milliseconds of game time, frame by frame, so a walking character is on the same step in every variant.
// Writes <out>/<variant>/<scene>.png (full size) and <out>/report.json.
import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { args, device, flag, launch, out, serve, VIEWPORTS } from './qa-lib.mjs'
import { SCENES } from './polish-scenes.mjs'

const variants = (flag('variants') ?? 'off:polish=0,on:polish=1').split(',').map((v) => {
  const [name, ...rest] = v.split(':')
  return { name, query: rest.join(':') }
})
const only = flag('only')?.split(',')
const SETTLE = Number(flag('settle')) || 5000
const via = flag('via')
const vp = VIEWPORTS.find((v) => v.name === (flag('viewport') ?? 'ipad-landscape'))
if (!vp) throw new Error(`No such viewport. One of: ${VIEWPORTS.map((v) => v.name).join(', ')}`)
const dir = path.resolve(flag('out') ?? path.join(out, 'polish'))
const scenes = SCENES.filter(([name]) => !only || only.some((o) => name.includes(o)))
const real = (ms) => new Promise((r) => setTimeout(r, ms))

/** Same random numbers in every page; __reseed() starts them over once the world is up. */
function seeded() {
  let s = 1
  window.__reseed = () => (s = 1)
  Math.random = () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

async function open(browser, variant) {
  const context = await device(browser, vp, { serviceWorkers: 'block' })
  await context.addInitScript(seeded)
  await context.route(/posthog/, (r) => r.abort())
  const page = await context.newPage()
  await page.clock.install({ time: new Date('2026-12-11T10:00:00') })
  const p = { page, ...variant, errors: [] }
  page.on('pageerror', (e) => p.errors.push(e.message.split('\n')[0]))
  page.on('console', (m) => m.type() === 'error' && p.errors.push(m.text().split('\n')[0].slice(0, 300)))
  return p
}

/** Opens one scene in one variant and plays it to the moment to photograph. */
async function play(p, base, hash, i, file) {
  const { page } = p
  p.errors.length = 0
  await page.evaluate(() => localStorage.clear()).catch(() => {})
  // (fps=30: without it an automated page drops to 4 fps after 30 s with no touch. The query before the # changes each
  // time, so every scene is a fresh page load.)
  await page.goto(`${base}?${p.query}&dpr=2&fps=30&shot=${i}${via ?? hash}`, { waitUntil: 'load', timeout: 60000 })
  await page.clock.pauseAt(new Date(Date.parse('2026-12-11T12:00:00') + i * 3600e3))
  let since = Date.now()
  /** Plays until a world is up (one other than `window.__before`, when coming from another section). */
  const untilUp = async () => {
    let up = false
    since = Date.now()
    while (!up && Date.now() - since < 45000) {
      await page.clock.runFor(34)
      await page.getByRole('button', { name: /let's play/i }).click({ timeout: 30, force: true }).catch(() => {})
      await page.getByRole('button', { name: 'Skip' }).click({ timeout: 30, force: true }).catch(() => {})
      up = await page.evaluate(() => !!window.__kaylee3d && window.__kaylee3d !== window.__before)
      if (!up) await real(50)
    }
    return up
  }
  let up = await untilUp()
  if (via && up) {
    await page.evaluate((to) => {
      window.__before = window.__kaylee3d
      location.hash = to
    }, hash)
    up = await untilUp()
  }
  // The world exists, but its shaders are still compiling behind the loading cover: wait until it draws, and count the
  // settle time from that first frame, the same in every variant.
  const drawn = () => page.evaluate(() => window.__kaylee3d?.renderer.info.render.frame ?? 0)
  const first = up ? await drawn() : 0
  while (up && (await drawn()) <= first && Date.now() - since < 60000) {
    await page.clock.runFor(34)
    await real(40)
  }
  if (up) await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {})
  await real(600)
  await page.evaluate(() => window.__reseed())
  for (let t = 0; t < SETTLE; t += 500) await page.clock.runFor(500)
  // Fades (the cover over a map, a speech bubble) run on the browser's own clock, which this fake one stalls: end them.
  const settleFades = () => page.evaluate(() => document.getAnimations().forEach((a) => { try { a.finish() } catch { /* it loops */ } }))
  await settleFades()
  await real(100)
  await page.clock.runFor(340)
  await settleFades()
  await real(100)
  await page.screenshot({ path: file, scale: 'device' })
  // How many shapes took a surface (wood, thatch, grass): the same from a link and from inside the app.
  const surfaced = await page.evaluate(() => {
    let n = 0
    window.__kaylee3d?.scene.traverse((o) => o.geometry?.attributes.grain && n++)
    return n
  })
  return { up: await page.evaluate(() => !!window.__kaylee3d), surfaced, errors: [...p.errors] }
}

/** The variants of one scene side by side, each under its name. */
async function sheet(name, files) {
  const w = 900
  const tiles = await Promise.all(
    files.map(async ([label, file]) => {
      const img = sharp(file).resize(w)
      const { height } = await img.clone().toBuffer({ resolveWithObject: true }).then((r) => r.info)
      const tag = Buffer.from(`<svg width="${w}" height="${height}"><rect x="10" y="10" width="${label.length * 13 + 24}" height="36" rx="10" fill="rgba(0,0,0,.6)"/><text x="22" y="35" font-family="sans-serif" font-size="22" fill="#fff">${label}</text></svg>`)
      return { input: await img.composite([{ input: tag }]).png().toBuffer(), height }
    }),
  )
  const h = Math.max(...tiles.map((t) => t.height))
  mkdirSync(path.join(dir, 'sheets'), { recursive: true })
  await sharp({ create: { width: tiles.length * (w + 8) - 8, height: h, channels: 3, background: '#fff' } })
    .composite(tiles.map((t, i) => ({ input: t.input, left: i * (w + 8), top: 0 })))
    .jpeg({ quality: 86 })
    .toFile(path.join(dir, 'sheets', `${name}.jpg`))
}

for (const v of variants) mkdirSync(path.join(dir, v.name), { recursive: true })
const { base, stop } = await serve(4640)
const browser = await launch()
const report = []
try {
  const pages = await Promise.all(variants.map((v) => open(browser, v)))
  for (const [i, [name, hash, label]] of scenes.entries()) {
    const t0 = Date.now()
    const file = (p) => path.join(dir, p.name, `${name}.png`)
    const results = await Promise.all(pages.map((p) => play(p, base, hash, i + 1, file(p)).catch((e) => ({ up: false, errors: [e.message.split('\n')[0]] }))))
    report.push({ name, hash, label, variants: Object.fromEntries(pages.map((p, k) => [p.name, results[k]])) })
    if (args.includes('--sheet')) await sheet(name, pages.map((p) => [p.name, file(p)])).catch((e) => console.log(`  no sheet: ${e.message}`))
    console.log(`${name} ${((Date.now() - t0) / 1000).toFixed(1)}s ${pages.map((p, k) => `${p.name}:${results[k].up ? 'ok' : 'NO 3D'}${results[k].surfaced ? ` ${results[k].surfaced} surfaced` : ''}${results[k].errors.length ? ` (${results[k].errors[0]})` : ''}`).join(' ')}`)
  }
} finally {
  await browser.close()
  stop()
}
writeFileSync(path.join(dir, 'report.json'), JSON.stringify(report, null, 1))
console.log(`Pictures in ${path.relative(process.cwd(), dir)}/<variant>/`)
