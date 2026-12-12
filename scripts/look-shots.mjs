// Photographs the same moment of the same 3D scenes in each look (engine3d/look.ts), from one build, so looks can be
// judged side by side: same camera, same pose, only the rendering differs.
//
//   npm run build && node scripts/look-shots.mjs [--looks=ink,soft,sunny,clay] [--only=map,barber] [--settle=5000]
//                                               [--viewport=ipad-landscape] [--query=soft=ao:0] [--out=qa-output/looks]
//   --variant=<name>:<look>:<numbers> adds a look with some of its numbers changed (toyLook.ts, ?soft=), to tune by eye:
//       --variant=deep:clay:shade:0.5/0.36/0.66,bloom:0.15   (pictures in <out>/deep/; may be given several times)
//
// Each page runs on a fake clock with the same random numbers: a scene is loaded, left to load its models, then played
// for `--settle` milliseconds of game time, frame by frame, so a walking character is on the same step in every look.
// Writes <out>/<look>/<scene>.png (full size) and <out>/report.json.
import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { args, device, flag, launch, out, serve, VIEWPORTS } from './qa-lib.mjs'
import { SCENES } from './look-scenes.mjs'

const variants = args.filter((a) => a.startsWith('--variant=')).map((a) => {
  const [name, look, ...rest] = a.slice('--variant='.length).split(':')
  return { name, look, soft: rest.join(':') }
})
const looks = [...(flag('looks') ?? (variants.length ? '' : 'ink,soft,sunny,clay')).split(',').filter(Boolean).map((look) => ({ name: look, look, soft: '' })), ...variants]
const only = flag('only')?.split(',')
const SETTLE = Number(flag('settle')) || 5000
const QUERY = flag('query') ? `&${flag('query')}` : ''
const vp = VIEWPORTS.find((v) => v.name === (flag('viewport') ?? 'ipad-landscape'))
if (!vp) throw new Error(`No such viewport. One of: ${VIEWPORTS.map((v) => v.name).join(', ')}`)
const dir = path.resolve(flag('out') ?? path.join(out, 'looks'))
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

async function open(browser, { name, look, soft }) {
  const context = await device(browser, vp, { serviceWorkers: 'block' })
  await context.addInitScript(seeded)
  await context.route(/posthog/, (r) => r.abort())
  const page = await context.newPage()
  await page.clock.install({ time: new Date('2026-12-11T10:00:00') })
  const p = { page, name, look, soft, errors: [] }
  page.on('pageerror', (e) => p.errors.push(e.message.split('\n')[0]))
  page.on('console', (m) => m.type() === 'error' && p.errors.push(m.text().split('\n')[0].slice(0, 300)))
  return p
}

/** Opens one scene in one look and plays it to the moment to photograph. */
async function play(p, base, hash, i, file) {
  const { page } = p
  p.errors.length = 0
  await page.evaluate(() => localStorage.clear()).catch(() => {})
  // (fps=30: without it an automated page drops to 4 fps after 30 s with no touch. The query before the # changes each
  // time, so every scene is a fresh page load.)
  await page.goto(`${base}?look=${p.look}${p.soft ? `&soft=${p.soft}` : ''}${QUERY}&dpr=2&fps=30&shot=${i}${hash}`, { waitUntil: 'load', timeout: 60000 })
  await page.clock.pauseAt(new Date(Date.parse('2026-12-11T12:00:00') + i * 3600e3))
  let up = false
  const since = Date.now()
  while (!up && Date.now() - since < 45000) {
    await page.clock.runFor(34)
    await page.getByRole('button', { name: /let's play/i }).click({ timeout: 30, force: true }).catch(() => {})
    await page.getByRole('button', { name: 'Skip' }).click({ timeout: 30, force: true }).catch(() => {})
    up = await page.evaluate(() => !!window.__kaylee3d)
    if (!up) await real(50)
  }
  // The world exists, but its shaders are still compiling behind the loading cover: wait until it draws, and count the
  // settle time from that first frame, the same in every look.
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
  return { up: await page.evaluate(() => !!window.__kaylee3d), errors: [...p.errors] }
}

for (const look of looks) mkdirSync(path.join(dir, look.name), { recursive: true })
const { base, stop } = await serve(4640)
const browser = await launch()
const report = []
try {
  const pages = await Promise.all(looks.map((look) => open(browser, look)))
  for (const [i, [name, hash, label]] of scenes.entries()) {
    const t0 = Date.now()
    const results = await Promise.all(pages.map((p) => play(p, base, hash, i + 1, path.join(dir, p.name, `${name}.png`)).catch((e) => ({ up: false, errors: [e.message.split('\n')[0]] }))))
    const row = { name, hash, label, looks: Object.fromEntries(pages.map((p, k) => [p.name, results[k]])) }
    report.push(row)
    console.log(`${name} ${((Date.now() - t0) / 1000).toFixed(1)}s ${pages.map((p, k) => `${p.name}:${results[k].up ? 'ok' : 'NO 3D'}${results[k].errors.length ? ` (${results[k].errors[0]})` : ''}`).join(' ')}`)
  }
} finally {
  await browser.close()
  stop()
}
writeFileSync(path.join(dir, 'report.json'), JSON.stringify(report, null, 1))
console.log(`Pictures in ${path.relative(process.cwd(), dir)}/<look>/`)
