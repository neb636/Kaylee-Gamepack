// What a frame of the 3D worlds costs on this Mac's real GPU, in two or more builds of the game: milliseconds per
// frame, and a picture of the same frame from each. Use it when a change touches shaders, shadows, smoothing or a
// full-screen pass (qa-perf.mjs counts draws and triangles, but draws in software, so it can't see those).
//
//   npm run build && node scripts/gpu-perf.mjs                                    # this build alone
//   node scripts/gpu-perf.mjs --builds=before:../before/dist,after:dist           # side by side (name:folder)
//   node scripts/gpu-perf.mjs "--builds=msaa:dist?aa=msaa,fxaa:dist?aa=fxaa"       # one build, two sets of flags
//                            [--only=map,barber] [--rounds=2] [--out=qa-output/gpu-perf]
//                            [--size=390x844] [--dpr=2] [--webkit]                 # a phone (default: an iPad, 1180x820)
//                            [--settle=3000] [--passes=1]                          # game time before the first moment;
//                                                                                  # timings per build at each moment
//                                                                                  # (the quickest counts: other work
//                                                                                  # on the Mac only ever adds time)
//
// Every build opens the same scene on a fake clock with the same random numbers, settles for 3 s of game time, then
// plays 3 s with the same slow drag. At five moments the game is held still and that frame is drawn 24 times; the time
// until the GPU has finished them all, divided by 24, is the frame's cost, without the browser's 60-a-second wait. The
// builds take turns at each moment, so other work on the Mac lands on all of them: trust the ratio more than the
// milliseconds. The range after it is the middle half of the paired ratios: one that spans 1 is noise. Put one build in
// twice (a:dist,b:dist) to see how big the noise is. It is not her iPad: time that one with `?perf=1&dpr=2` before the #.
import { chromium, webkit } from '@playwright/test'
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { flag, out } from './qa-lib.mjs'

const SCENES = [
  ['thailand-map', '#/world/thailand/hub/map'],
  ['bangkok-map', '#/world/thailand/hub/bangkok'],
  ['nan-map', '#/world/thailand/nan-trip/map'],
  ['krabi-map', '#/world/thailand/boat-trip/map'],
  ['house', '#/world/thailand/hub/downstairs'],
  ['street', '#/world/thailand/hub/street'],
  ['barber', '#/world/thailand/mall-trip/barber'],
  ['samet', '#/world/thailand/samet-trip/island?at=nadan&flags=all'],
  ['rice', '#/world/thailand/nan-trip/rice?round=plant'],
  ['bike', '#/world/canada/bike/green'],
  ['wall', '#/world/china/wall/leg2?seed=7'],
  ['drive', '#/world/thailand/nan-trip/drive'],
  ['race', '#/world/thailand/nan-trip/race?track=forest'],
  ['jetski', '#/world/thailand/samet-trip/jetski?round=ride'],
  ['snorkel', '#/world/thailand/samet-trip/snorkel'],
]
const MOMENTS = 5
const STEP = 600
const REPEAT = 24

const only = flag('only')?.split(',')
const rounds = Number(flag('rounds')) || 2
const settle = Number(flag('settle')) || 3000
const passes = Number(flag('passes')) || 1
const dir = path.resolve(flag('out') ?? path.join(out, 'gpu-perf'))
const scenes = SCENES.filter(([name]) => !only || only.some((o) => name.includes(o)))
const builds = (flag('builds') ?? 'now:dist').split(',').map((b, i) => {
  const at = b.indexOf(':')
  const [where, query = ''] = b.slice(at + 1).split('?')
  const folder = path.resolve(where)
  if (at < 1 || !existsSync(path.join(folder, 'index.html'))) throw new Error(`No build at "${b}" (name:folder, after npm run build)`)
  return { name: b.slice(0, at), folder, query: query && `&${query}`, port: 4860 + i }
})
const [width, height] = (flag('size') ?? '1180x820').split('x').map(Number)
const dpr = Number(flag('dpr')) || 2
const dragX = Math.round(width * 0.44)
const dragY = Math.round(height * 0.57)
const real = (ms) => new Promise((r) => setTimeout(r, ms))
const at = (a, share) => [...a].sort((x, y) => x - y)[Math.floor((a.length - 1) * share)]
const median = (a) => at(a, 0.5)

/** Before the page's own code: the same random numbers every time, and the real clock kept from the fake one. */
function prepare() {
  const now = performance.now.bind(performance)
  window.__realNow = () => now()
  let s = 1
  window.__reseed = () => (s = 1)
  Math.random = () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Draws the frame on screen `n` times and waits until the GPU has finished them all: ms per frame. */
function bench(n) {
  const k = window.__kaylee3d
  const gl = k.renderer.getContext()
  const px = new Uint8Array(4)
  // (Through three.js's own state, never renderer.resetState(): that forgets the engine's reversed depth, and then the
  // farthest thing is drawn on top.)
  const { state } = k.renderer
  const tex = (window.__benchTex ??= gl.createTexture())
  state.activeTexture(gl.TEXTURE0)
  state.bindTexture(gl.TEXTURE_2D, tex)
  // The game uses an opaque canvas. WebGL rejects a copy from RGB into a texture with an alpha channel.
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, null)
  // (Copying one pixel off the screen makes the GPU finish each frame, as showing it would, without waiting for it.)
  const frame = () => {
    k.render()
    state.activeTexture(gl.TEXTURE0)
    state.bindTexture(gl.TEXTURE_2D, tex)
    gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, 1, 1)
  }
  const finish = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px)
  frame()
  finish()
  const t0 = window.__realNow()
  for (let i = 0; i < n; i++) frame()
  finish()
  const ms = (window.__realNow() - t0) / n
  const error = gl.getError()
  if (error !== gl.NO_ERROR) throw new Error(`WebGL error ${error} while measuring the frame`)
  k.render()
  return ms
}

/** Draws and triangles of the frame on screen: the world's own (with the two full-screen passes), and its shadows'. */
function count() {
  const { renderer, render } = window.__kaylee3d
  const { shadowMap, info } = renderer
  const draw = shadowMap.render
  const view = renderer.render
  const n = { calls: 0, tris: 0, shadowCalls: 0, shadowTris: 0 }
  shadowMap.render = (...a) => {
    const { calls, triangles } = info.render
    draw(...a)
    n.shadowCalls += info.render.calls - calls
    n.shadowTris += info.render.triangles - triangles
  }
  // (The counters clear on every view, and a frame may hold two: the snorkel's air and water.)
  renderer.render = (...a) => {
    view(...a)
    n.calls += info.render.calls
    n.tris += info.render.triangles
  }
  try {
    render()
  } finally {
    shadowMap.render = draw
    renderer.render = view
  }
  return n
}

async function open(browser, build, hash) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, deviceScaleFactor: dpr, serviceWorkers: 'block' })
  await context.addInitScript(prepare)
  await context.route(/posthog/, (r) => r.abort())
  const page = await context.newPage()
  page.on('pageerror', (e) => console.log(`  ${build.name}: ${e.message.split('\n')[0]}`))
  page.on('console', (m) => m.type() === 'error' && !/ERR_FAILED/.test(m.text()) && console.log(`  ${build.name}: ${m.text().slice(0, 300)}`))
  await page.clock.install({ time: new Date('2026-12-11T10:00:00') })
  await page.goto(`http://localhost:${build.port}/?dpr=${dpr}&fps=0${build.query}${hash}`, { waitUntil: 'load', timeout: 60000 })
  await page.clock.pauseAt(new Date('2026-12-11T12:00:00'))
  const since = Date.now()
  const drawn = () => page.evaluate(() => window.__kaylee3d?.renderer.info.render.frame ?? -1)
  let first = -1
  for (;;) {
    if (Date.now() - since > 60000) throw new Error(`${build.name} never drew ${hash}`)
    await page.clock.runFor(34)
    await page.getByRole('button', { name: /let's play/i }).click({ timeout: 30, force: true }).catch(() => {})
    await page.getByRole('button', { name: 'Skip' }).click({ timeout: 30, force: true }).catch(() => {})
    const n = await drawn()
    if (first < 0) first = n
    else if (n > first) break
    await real(40)
  }
  await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {})
  await real(400)
  await page.evaluate(() => window.__reseed())
  for (let t = 0; t < settle; t += 500) await page.clock.runFor(500)
  return { page, context, name: build.name }
}

const servers = []
let browser
const results = {}
try {
  for (const b of builds) {
    // (Two entries for one folder, told apart by their flags, share its server.)
    const same = builds.find((o) => o.folder === b.folder)
    if (same !== b) {
      b.port = same.port
      continue
    }
    // (--bypass-lock: Vite allows one preview per project, and comparing builds needs one each.)
    servers.push(spawn('npx', ['vite', 'preview', '--outDir', b.folder, '--port', String(b.port), '--strictPort', '--bypass-lock'], { stdio: 'ignore' }))
    for (let i = 0; ; i++) {
      await real(250)
      if (servers.at(-1).exitCode !== null) throw new Error(`${b.name}'s server stopped (is port ${b.port} taken?)`)
      if (await fetch(`http://localhost:${b.port}/`).then((r) => r.ok, () => false)) break
      if (i > 80) throw new Error(`${b.name}'s server did not start`)
    }
  }
  browser = process.argv.includes('--webkit') ? await webkit.launch()
    : await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
  mkdirSync(dir, { recursive: true })
  for (const [scene, hash] of scenes) {
    const ms = Object.fromEntries(builds.map((b) => [b.name, []]))
    const counts = Object.fromEntries(builds.map((b) => [b.name, []]))
    for (let round = 0; round < rounds; round++) {
      const pages = []
      for (const b of round % 2 ? [...builds].reverse() : builds) pages.push(await open(browser, b, hash))
      for (let m = 0; m < MOMENTS; m++) {
        for (const { page } of pages) {
          if (m === 1) {
            await page.mouse.move(dragX, dragY)
            await page.mouse.down()
          }
          if (m >= 1 && m <= 3) await page.mouse.move(dragX + m * 45, dragY - m * 12, { steps: 4 })
          if (m === 4) await page.mouse.up()
          await page.clock.runFor(STEP)
          // Drain the burst of frames from the fake clock before timing either page. Otherwise whichever
          // build goes first can end up waiting for another context's queue on the same GPU.
          await page.evaluate(() => {
            const gl = window.__kaylee3d.renderer.getContext()
            gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))
          })
        }
        const took = Object.fromEntries(builds.map((b) => [b.name, []]))
        for (let pass = 0; pass < passes; pass++) {
          for (let k = 0; k < pages.length; k++) {
            const p = pages[pass % 2 ? (pages.length * 2 - 1 - k + m) % pages.length : (k + m) % pages.length]
            took[p.name].push(await p.page.evaluate(`(${bench})(${REPEAT})`))
          }
        }
        for (const p of pages) {
          ms[p.name].push(Math.min(...took[p.name]))
          counts[p.name].push(await p.page.evaluate(`(${count})()`))
        }
        if (round === 0 && m === 0) {
          for (const p of pages) {
            const url = await p.page.evaluate(() => (window.__kaylee3d.render(), window.__kaylee3d.renderer.domElement.toDataURL('image/png')))
            writeFileSync(path.join(dir, `${scene}-${p.name}.png`), Buffer.from(url.split(',')[1], 'base64'))
          }
        }
      }
      for (const p of pages) await p.context.close()
    }
    const base = ms[builds[0].name]
    const r3 = (x) => +x.toFixed(3)
    results[scene] = Object.fromEntries(builds.map((b) => {
      const ratios = ms[b.name].map((v, i) => v / base[i])
      const of = (key) => median(counts[b.name].map((c) => c[key]))
      return [b.name, {
        ms: r3(median(ms[b.name])), ratio: r3(median(ratios)), low: r3(at(ratios, 0.25)), high: r3(at(ratios, 0.75)),
        saved: r3(median(ms[b.name].map((v, i) => base[i] - v))), all: ms[b.name].map(r3),
        calls: of('calls'), tris: of('tris'), shadowCalls: of('shadowCalls'), shadowTris: of('shadowTris'),
      }]
    }))
    console.log(`${scene}: ${Object.entries(results[scene]).map(([n, r]) => `${n} ${r.ms} ms (x${r.ratio}, ${r.low}-${r.high})`).join(' | ')}`)
    const c = results[scene]
    console.log(`  draws/triangles, main + shadow: ${Object.entries(c).map(([n, r]) => `${n} ${r.calls}/${r.tris} + ${r.shadowCalls}/${r.shadowTris}`).join(' | ')}`)
  }
  writeFileSync(path.join(dir, 'gpu-perf.json'), JSON.stringify(results, null, 1))
  console.log(`Pictures and gpu-perf.json in ${dir}`)
} finally {
  await browser?.close()
  for (const s of servers) s.kill()
}
