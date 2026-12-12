import { summarize } from './stats.mjs'
import { chromium } from 'playwright'
import { writeFileSync, mkdirSync } from 'node:fs'
import { link, scenes } from './scenes.mjs'
import { route } from './route.mjs'
const out = 'qa-output/studio'
mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ channel: 'chromium', args: ['--enable-gpu'] })
const port = Number(process.env.PORT || 4876)
const seconds = Number(process.env.SECONDS_PER_SCENE || 5)
const dpr = Number(process.env.DPR || 1.5)
const viewport = { width: 1180, height: 820 }
const report = { viewport, dpr, seconds, version: browser.version(), records: [] }
const order = process.env.MODES?.split(',') || ['soft', 'sun', 'moon', 'ink']
const ids = process.argv.slice(2)
try {
  for (const [index, [id]] of scenes.slice(0, 7).entries()) {
    if (ids.length && !ids.includes(id)) continue
    for (let j = 0; j < order.length; j++) {
      // Rotate first place to spread warm/cold effects. Separate page and storage per run.
      const look = order[(index + j) % order.length]
      const p = await browser.newPage({ viewport, isMobile: true, hasTouch: true, deviceScaleFactor: dpr })
      const errors = []
      p.on('pageerror', (e) => errors.push(e.message))
      p.on('console', (m) => {
        if (m.type() === 'error' || /INVALID_|GL_INVALID|WebGL warning/.test(m.text())) errors.push(m.text())
      })
      await p.addInitScript(() => {
        let seed = 10267
        Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
      })
      await p.goto('http://127.0.0.1:' + port + link(id, look).replace('#', '&fps=60&dpr=' + dpr + '#'))
      await p.getByRole('button', { name: /let.s play/i }).click()
      await p.waitForFunction(() => window.__kaylee3d?.renderer.info.render.frame > 15)
      await p.waitForTimeout(id === 'boat' ? 7200 : id === 'map' || id === 'city' ? 4600 : 2250)
      const before = await p.evaluate(() => {
        const w = window.__kaylee3d,
          r = w.renderer
        const gl = r.getContext()
        const gpu = gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
        const original = r.render.bind(r)
        window.measures = []
        r.render = (s, c) => {
          if (s !== w.scene || c !== w.camera || r.getRenderTarget() !== null) return original(s, c)
          const start = performance.now()
          original(s, c)
          window.measures.push([start, performance.now() - start])
        }
        return { gpu, width: gl.drawingBufferWidth, height: gl.drawingBufferHeight, qa: w.qa() }
      })
      await route(p, id, seconds * 1000)
      const { measures, qa } = await p.evaluate(() => ({ measures: window.measures, qa: window.__kaylee3d.qa() }))
      const delta = measures.slice(1).map(([t], i) => t - measures[i][0])
      const sorted = delta.slice().sort((a, b) => a - b)
      const mean = delta.reduce((a, b) => a + b, 0) / delta.length
      const p95 = sorted[Math.ceil(sorted.length * 0.95) - 1]
      const median = sorted[Math.floor(sorted.length * 0.5)]
      const submit = measures.reduce((a, b) => a + b[1], 0) / measures.length
      const rec = { id, look, mean, p95, median, submit, n: delta.length, over25: delta.filter((x) => x > 25).length }
      console.log(
        id,
        look,
        [mean, median, p95, submit].map((n) => n?.toFixed(2)),
        rec.n,
        rec.over25,
        'errors',
        errors.length,
        qa.pos || qa.yaw || qa.work || qa.planted || qa.grown || qa.touches,
      )
      if (errors.length || !delta.length) throw Error(errors.slice(0, 2).join(' ') || 'No rendered frames')
      if (before.width !== Math.floor(viewport.width * dpr) || before.height !== Math.floor(viewport.height * dpr))
        throw Error(JSON.stringify(before).slice(0, 220))
      report.gpu = before.gpu
      report.records.push(rec)
      const save = process.env.SAVE || 'timings'
      writeFileSync(out + '/' + save + '.json', JSON.stringify(report, null, 2))
      writeFileSync('qa-output/' + save + '-' + id + '-' + look + '.json', JSON.stringify({ rec, before, qa, measures }))
      await p.close()
    }
  }
  summarize(process.env.SAVE)
} finally {
  await browser.close()
}
