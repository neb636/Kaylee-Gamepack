// What each look (engine3d/look.ts) costs to draw, on the same route through the same scenes: milliseconds per frame
// on this Mac's real GPU, plus draw calls and triangles.
//
//   npm run build && node scripts/look-perf.mjs [--looks=ink,soft,sunny,clay] [--only=map,barber] [--rounds=2]
//                                              [--variant=cheap:sunny:shadowEvery:2] [--out=qa-output/look-perf]
//
// The route: every look opens the same scene on a fake clock with the same random numbers, settles for 3 s of game
// time, then plays 4.8 s with the same finger (a slow drag across the middle: it turns a map, leads her, steers the
// boat). At eight moments along it the game is held still and that exact frame is drawn 24 times; the time until the
// GPU has finished them all, divided by 24, is the frame's cost: the engine's work for one frame plus the GPU's,
// without the browser's 60-a-second wait in between. The looks take turns at each moment and the whole route is run `--rounds`
// times, so a busy moment on the machine doesn't land on one look.
//
// Headless Chromium on the Mac's own GPU (Metal), at an iPad's size (1180x820 at 2x). It is not her iPad: read the
// numbers as how the looks compare, and time the chosen one on the iPad (?perf=1) before it ships.
// Writes <out>/look-perf.json and look-perf.md.
import { chromium } from '@playwright/test'
import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { args, flag, out, serve } from './qa-lib.mjs'
import { SCENES } from './look-scenes.mjs'

// (A look with some of its numbers changed, to see what each part costs: --variant=<name>:<look>:<soft numbers>.)
const variants = args.filter((a) => a.startsWith('--variant=')).map((a) => {
  const [name, look, ...soft] = a.slice(10).split(':')
  return { name, look, soft: soft.join(':') }
})
const LOOKS = [...(flag('looks') ?? (variants.length ? '' : 'ink,soft,sunny,clay')).split(',').filter(Boolean).map((look) => ({ name: look, look, soft: '' })), ...variants]
const looks = LOOKS.map((l) => l.name)
const only = flag('only')?.split(',')
const ROUNDS = Number(flag('rounds')) || 2
const QUERY = flag('query') ? `&${flag('query')}` : ''
const dir = path.resolve(flag('out') ?? path.join(out, 'look-perf'))
const scenes = SCENES.filter(([name]) => !only || only.some((o) => name.includes(o)))
const real = (ms) => new Promise((r) => setTimeout(r, ms))
const MOMENTS = 8
const STEP = 600
const REPEAT = 24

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

/** Draws the frame on screen `n` times and waits until the GPU has really finished them all: ms per frame. */
function bench(n) {
  const k = window.__kaylee3d
  const gl = k.renderer.getContext()
  const px = new Uint8Array(4)
  const now = () => performance.timeOrigin + performance.now()
  // (performance.now is the fake clock's too: the real one is kept by the init script below.)
  const t = window.__realNow ?? now
  // (Copying one pixel off the screen makes the GPU finish the frame's smoothed edges, as showing it would, without
  // waiting for it; reading one back at the end waits for all of them.)
  const tex = (window.__benchTex ??= (() => {
    const x = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, x)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
    return x
  })())
  const frame = () => {
    k.render()
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, 1, 1)
    k.renderer.resetState()
  }
  const finish = () => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px)
  }
  frame()
  finish()
  const t0 = t()
  for (let i = 0; i < n; i++) frame()
  finish()
  const ms = (t() - t0) / n
  k.render()
  const info = k.renderer.info.render
  return { ms, calls: info.calls, tris: info.triangles }
}

async function open(browser, base, { name, look, soft }, hash, i) {
  const context = await browser.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, serviceWorkers: 'block' })
  await context.addInitScript(seeded)
  // The real clock, kept before the fake one replaces it.
  await context.addInitScript(() => {
    const p = performance
    const real = p.now.bind(p)
    window.__realNow = () => real()
  })
  await context.route(/posthog/, (r) => r.abort())
  const page = await context.newPage()
  await page.clock.install({ time: new Date('2026-12-11T10:00:00') })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message.split('\n')[0]))
  await page.goto(`${base}?look=${look}${soft ? `&soft=${soft}` : ''}${QUERY}&dpr=2&fps=0&shot=${i}${hash}`, { waitUntil: 'load', timeout: 60000 })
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
  const drawn = () => page.evaluate(() => window.__kaylee3d?.renderer.info.render.frame ?? 0)
  const first = up ? await drawn() : 0
  while (up && (await drawn()) <= first && Date.now() - since < 60000) {
    await page.clock.runFor(34)
    await real(40)
  }
  if (up) await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {})
  await real(400)
  await page.evaluate(() => window.__reseed())
  for (let t = 0; t < 3000; t += 500) await page.clock.runFor(500)
  return { page, context, look: name, up, errors }
}

const { base, stop } = await serve(4680)
const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const results = {}
mkdirSync(dir, { recursive: true })
try {
  const gpu = await (async () => {
    const page = await browser.newPage()
    const name = await page.evaluate(() => {
      const gl = document.createElement('canvas').getContext('webgl2')
      const ext = gl?.getExtension('WEBGL_debug_renderer_info')
      return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown'
    })
    await page.close()
    return name
  })()
  console.log(`GPU: ${gpu}`)
  results.gpu = gpu
  results.scenes = {}
  for (const [si, [name, hash, label]] of scenes.entries()) {
    const samples = Object.fromEntries(looks.map((l) => [l, []]))
    const counts = {}
    for (let round = 0; round < ROUNDS; round++) {
      const pages = []
      for (const look of LOOKS) pages.push(await open(browser, base, look, hash, si * 10 + round + 1))
      for (let m = 0; m < MOMENTS; m++) {
        // The same finger in every look: a slow drag across the middle during the first half of the route.
        for (const p of pages) {
          if (m === 1) {
            await p.page.mouse.move(520, 470)
            await p.page.mouse.down()
          }
          if (m >= 1 && m <= 4) await p.page.mouse.move(520 + m * 45, 470 - m * 12, { steps: 4 })
          if (m === 5) await p.page.mouse.up()
          await p.page.clock.runFor(STEP)
        }
        // The looks take turns, in a different order each moment.
        const order = pages.map((_, k) => (k + m + round) % pages.length)
        for (const k of order) {
          const p = pages[k]
          if (!p.up) continue
          const r = await p.page.evaluate(`(${bench})(${REPEAT})`).catch(() => null)
          if (r) {
            samples[p.look].push(r.ms)
            counts[p.look] = { calls: r.calls, tris: r.tris }
          }
        }
      }
      for (const p of pages) {
        if (p.errors.length) console.log(`  ${name} ${p.look}: ${p.errors[0]}`)
        await p.context.close()
      }
    }
    const row = {}
    for (const look of looks) {
      const s = [...samples[look]].sort((a, b) => a - b)
      if (!s.length) continue
      row[look] = { ms: +s[Math.floor(s.length / 2)].toFixed(2), worst: +s[s.length - 1].toFixed(2), best: +s[0].toFixed(2), n: s.length, ...counts[look], moments: samples[look].map((v) => +v.toFixed(1)) }
    }
    results.scenes[name] = { label, hash, looks: row }
    console.log(`${name}: ${looks.map((l) => (row[l] ? `${l} ${row[l].ms} ms (worst ${row[l].worst}, ${row[l].calls} draws)` : `${l} -`)).join(' | ')}`)
  }
} finally {
  await browser.close()
  stop()
}

writeFileSync(path.join(dir, 'look-perf.json'), JSON.stringify(results, null, 1))
const md = [
  `GPU: ${results.gpu}. Milliseconds to draw one frame (the middle of ${MOMENTS * ROUNDS} moments on the route; in brackets the worst moment), and draw calls.`,
  '',
  `| scene | ${looks.join(' | ')} |`,
  `|---|${looks.map(() => '---').join('|')}|`,
  ...Object.entries(results.scenes).map(([, r]) => `| ${r.label} | ${looks.map((l) => (r.looks[l] ? `${r.looks[l].ms} (${r.looks[l].worst}) · ${r.looks[l].calls}` : '-')).join(' | ')} |`),
].join('\n')
writeFileSync(path.join(dir, 'look-perf.md'), md + '\n')
console.log(`\n${md}\n\n${path.relative(process.cwd(), dir)}/look-perf.md, look-perf.json`)
if (args.includes('--strict') && Object.values(results.scenes).some((r) => looks.some((l) => !r.looks[l]))) process.exit(1)
