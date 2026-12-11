// Photographs every 3D section in two PRs' previews, at the same moment, so two versions of a look can be judged side by
// side (the soft look's contour, PR #740, against its contact shadow, PR #741).
//
//   node scripts/compare-previews.mjs --a=740 --b=741 [--query=look=soft] [--only=salt,campfire] [--skip-done] [--list]
//                                     [--settle=5000] [--parallel=3] [--viewport=ipadpro-landscape] [--chromium]
//
// It opens the live previews (pr-preview/pr-<n>/), not a local build, so no build is needed. Both pages run on a fake
// clock with the same random numbers: a section is loaded, left to load its models, then played for `--settle`
// milliseconds of game time, frame by frame, so a walking character is on the same step in both pictures.
//   node scripts/compare-previews.mjs --a=740 --b=741 --page [--labels="Soft contour|Contact shadow"] [--width=2048]
//       then turns the pictures into the review page's side-by-side section (`compare` in review/review.json, which
//       keeps its other fields): node scripts/review.mjs builds the page.
//
// Writes full-size PNGs to qa-output/compare/<a>-<b>/{a,b}/<place>-<activity>-<section>.png and report.json: per
// section, whether a 3D world was up, how far apart the two pictures are (`diff`, 0-255, mean of all pixels), errors.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { acquireSlot, args, device, flag, launch, out, root, VIEWPORTS } from './qa-lib.mjs'
import { loadWorld, worldLink } from './world-registry.mjs'

const A = flag('a')
const B = flag('b')
if (!/^\d+$/.test(A ?? '') || !/^\d+$/.test(B ?? '')) throw new Error('Say which two PRs: --a=740 --b=741')
const QUERY = flag('query') ?? 'look=soft'
const SETTLE = Number(flag('settle')) || 5000
const WORKERS = Number(flag('parallel')) || 3
// The most states to photograph of a section whose states look alike (a board game has nine).
const MAX_STATES = { 'hub/candy': 2, 'hub/chutes': 2, 'hub/unicorn': 2, 'hub/map': 2 }
const only = flag('only')?.split(',')
const vp = VIEWPORTS.find((v) => v.name === (flag('viewport') ?? 'ipadpro-landscape'))
if (!vp) throw new Error(`No such viewport. One of: ${VIEWPORTS.map((v) => v.name).join(', ')}`)
const dir = path.join(out, 'compare', `${A}-${B}`)
for (const side of ['a', 'b']) mkdirSync(path.join(dir, side), { recursive: true })
const reportFile = path.join(dir, 'report.json')
const report = new Map((existsSync(reportFile) ? JSON.parse(readFileSync(reportFile, 'utf8')) : []).map((r) => [r.name, r]))
const base = (pr) => `https://neb636.github.io/Kaylee-Gamepack/pr-preview/pr-${pr}/`
const real = (ms) => new Promise((r) => setTimeout(r, ms))

/** The places with a 3D world, and every section in them. */
const THREE_D = ['thailand', 'canada', 'poles', 'china']
let list = []
for (const p of await loadWorld()) {
  if (!THREE_D.includes(p.id)) continue
  for (const d of p.defs) {
    if (p.id === 'china' && d.activity !== 'wall') continue // the rest of China is 2D
    const activity = p.activities.find((a) => a.id === d.activity)?.name ?? d.title ?? d.activity
    for (const s of d.sections) {
      // Each state the game-sections page lists (a round, a place on the island); without one, the bare section.
      const seen = new Set()
      for (const l of s.links?.length ? s.links : [{ label: s.name, params: {} }]) {
        const hash = worldLink(p.id, d.activity, s.id, l.params ?? {})
        if (l.flags || l.bare || seen.has(hash) || seen.size >= (MAX_STATES[`${d.activity}/${s.id}`] ?? Infinity)) continue
        seen.add(hash)
        const state = Object.values(l.params ?? {}).join('-').replace(/[^\w-]+/g, '_').slice(0, 40)
        list.push({ name: [p.id, d.activity, s.id, state].filter(Boolean).join('-'), place: p.name, activity, label: l.label, hash })
      }
    }
  }
}
if (args.includes('--list')) {
  for (const s of list) console.log(s.name, '|', s.activity, '|', s.label, '|', s.hash)
  console.log(list.length)
  process.exit(0)
}
if (args.includes('--page')) {
  await writePage()
  process.exit(0)
}
if (only) list = list.filter((s) => only.some((o) => s.name.includes(o)))
if (args.includes('--skip-done')) list = list.filter((s) => !report.get(s.name)?.up)

/** review/compare/{a,b}/*.webp and `compare` in review/review.json, from every section that showed a 3D world. */
async function writePage() {
  const review = path.join(root, 'review')
  const [la, lb] = (flag('labels') ?? `PR ${A}|PR ${B}`).split('|')
  const width = Number(flag('width')) || 2048
  const scenes = []
  rmSync(path.join(review, 'compare'), { recursive: true, force: true })
  for (const side of ['a', 'b']) mkdirSync(path.join(review, 'compare', side), { recursive: true })
  for (const { name, place, activity, label, hash } of list) {
    if (!report.get(name)?.up) continue
    const scene = { name, place, activity, label, hash }
    for (const side of ['a', 'b']) {
      scene[side] = `compare/${side}/${name}.webp`
      await sharp(path.join(dir, side, `${name}.png`)).resize({ width, withoutEnlargement: true }).webp({ quality: 84 }).toFile(path.join(review, scene[side]))
    }
    scenes.push(scene)
  }
  const file = path.join(review, 'review.json')
  const brief = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}
  brief.compare = { a: { label: la, pr: Number(A) }, b: { label: lb, pr: Number(B) }, query: QUERY, scenes }
  writeFileSync(file, JSON.stringify(brief, null, 2))
  console.log(`${scenes.length} scenes in review/review.json; ${list.length - scenes.length} left out (no 3D world, or not photographed).`)
}

/** Same random numbers in both pages; __reseed() starts them over once the world is up. */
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

async function open(browser, pr) {
  const context = await device(browser, vp, { serviceWorkers: 'block' })
  await context.addInitScript(seeded)
  // Robot visits don't belong in Kaylee's play data.
  await context.route(/posthog/, (r) => r.abort())
  const page = await context.newPage()
  await page.clock.install({ time: new Date('2026-12-11T10:00:00') })
  const p = { page, pr, errors: [] }
  page.on('response', (r) => r.status() >= 400 && p.errors.push(`${r.status()} ${r.url()}`))
  page.on('pageerror', (e) => p.errors.push(e.message.split('\n')[0]))
  return p
}

/** Opens one section in one preview and plays it to the moment to photograph. */
async function play(p, s, i, file) {
  const { page } = p
  p.errors.length = 0
  await page.evaluate(() => localStorage.clear()).catch(() => {})
  // (fps=30: without it an automated page drops to 4 fps after 30 s with no touch, and the clock jumps ahead here.
  // The query before the # changes each time, so every section is a fresh page load.)
  await page.goto(`${base(p.pr)}?${QUERY}&dpr=2&fps=30&shot=${i}${s.hash}`, { waitUntil: 'load', timeout: 60000 })
  await page.clock.pauseAt(new Date(Date.parse('2026-12-11T12:00:00') + i * 3600e3))
  let up = false
  const since = Date.now()
  while (!up && Date.now() - since < 45000) {
    await page.clock.runFor(34)
    await page.getByRole('button', { name: /let's play/i }).click({ timeout: 30, force: true }).catch(() => {})
    up = await page.evaluate(() => !!window.__kaylee3d)
    if (!up) await real(50)
  }
  // The world exists, but its shaders are still compiling behind the loading cover: wait until it draws,
  // and count the settle time from that first frame, the same in both previews.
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

const small = (f) => sharp(f).removeAlpha().resize(400).raw().toBuffer()
async function distance(a, b) {
  const [x, y] = await Promise.all([small(a), small(b)])
  let sum = 0
  for (let i = 0; i < x.length; i++) sum += Math.abs(x[i] - y[i])
  return +(sum / x.length).toFixed(2)
}

const slot = await acquireSlot()
const browser = await launch()
try {
  const queue = [...list.entries()]
  // Each worker has its own pair of pages and takes the next section from the queue.
  const worker = async () => {
    let pages = await Promise.all([open(browser, A), open(browser, B)])
    for (let next = queue.shift(); next; next = queue.shift()) {
      const [i, s] = next
      const files = ['a', 'b'].map((side) => path.join(dir, side, `${s.name}.png`))
      const t0 = Date.now()
      try {
        const [a, b] = await Promise.all(pages.map((p, k) => play(p, s, i + 1, files[k])))
        report.set(s.name, { ...s, up: a.up && b.up, diff: await distance(...files), errors: [...a.errors, ...b.errors] })
      } catch (e) {
        report.set(s.name, { ...s, up: false, errors: [e.message.split('\n')[0]] })
        for (const p of pages) await p.page.context().close().catch(() => {})
        pages = await Promise.all([open(browser, A), open(browser, B)])
      }
      const r = report.get(s.name)
      console.log(`${i + 1}/${list.length} ${s.name} ${r.up ? '3D' : 'no 3D'} diff ${r.diff ?? '-'} ${((Date.now() - t0) / 1000).toFixed(1)}s ${r.errors.join(' | ')}`)
      writeFileSync(reportFile, JSON.stringify([...report.values()], null, 1))
    }
  }
  await Promise.all(Array.from({ length: WORKERS }, worker))
} finally {
  await browser.close()
  slot.release()
}
