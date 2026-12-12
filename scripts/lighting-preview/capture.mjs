// Matched stills directly from the game's framebuffer. The benchmark never uses this clock.
import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'
import { scenes, link } from './scenes.mjs'

const dir = 'qa-output/studio/shots'
mkdirSync(dir, { recursive: true })
const b = await chromium.launch({ channel: 'chromium', args: ['--enable-gpu'] })
const ids = process.argv.slice(2)
const port = process.env.PORT || 4876
try {
  for (const [id] of scenes) {
    if (ids.length && !ids.includes(id)) continue
    const camera = {}
    for (const look of ['sun', 'soft', 'ink']) {
      const p = await b.newPage({ viewport: { width: 1360, height: 820 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1.5 })
      const errors = []
      p.on('pageerror', (e) => errors.push(e.message))
      p.on('console', (m) => {
        if (m.type() === 'error' || /INVALID_|GL_INVALID|WebGL warning/.test(m.text())) errors.push(m.text())
      })
      await p.addInitScript(
        (stop) => {
          let seed = 72117
          Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
          const raf = requestAnimationFrame.bind(window)
          let last = -1,
            now = 0,
            count = 0
          const live = performance.now.bind(performance)
          performance.now = () => (last < 0 ? live() : now)
          window.requestAnimationFrame = (fn) =>
            raf((t) => {
              if (window.__frozen) return
              if (!window.__kaylee3d) return fn(t)
              if (last !== t) {
                now = last < 0 ? t : now + 1000 / 30
                last = t
                if (window.__kaylee3d.renderer.info.render.frame > 0 && ++count > stop) {
                  window.__frozen = true
                  return
                }
              }
              fn(now)
            })
        },
        id === 'boat' ? 290 : ['map', 'city', 'krabi'].includes(id) ? 190 : ['rice', 'crop'].includes(id) ? 64 : 83,
      )
      await p.goto('http://127.0.0.1:' + port + link(id, look).replace('#', '&fps=0&dpr=1.5#'))
      await p.getByRole('button', { name: /let.s play/i }).click()
      await p.waitForFunction(() => window.__frozen, undefined, { polling: 100, timeout: 30000 })
      for (const key of look === 'sun' ? ['sun', 'moon'] : [look]) {
        const { data, mat } = await p.evaluate(
          ([k, reference]) => {
            if (k === 'moon') window.dispatchEvent(new CustomEvent('light-study', { detail: 'moon' }))
            const { camera, renderer, render } = window.__kaylee3d
            if (reference) {
              // The follow rig can settle a few micrometres further on a faster load.
              // Reuse the actual first shot's camera transform for all four exposures.
              camera.matrixAutoUpdate = false
              camera.matrix.fromArray(reference)
              camera.matrixWorldNeedsUpdate = true
            }
            render()
            return {
              data: renderer.domElement.toDataURL('image/png').split(',')[1],
              mat: [...camera.matrixWorld.elements, ...camera.projectionMatrix.elements],
            }
          },
          [key, camera.sun],
        )
        const image = Buffer.from(data, 'base64')
        writeFileSync('qa-output/' + id + '-' + key + '-full.png', image)
        await sharp(image)
          .webp({ quality: 94, effort: 3 })
          .toFile(dir + '/' + id + '-' + key + '.webp')
        await sharp(image)
          .resize(520)
          .png()
          .toFile('qa-output/' + id + '-' + key + '-final.png')
        camera[key] = mat
        if (errors.length) throw Error(errors.slice(0, 2).join(' '))
      }
      await p.close()
    }
    writeFileSync(dir + '/' + id + '-cameras.json', JSON.stringify(camera))
    const maxDelta = Math.max(...Object.values(camera).flatMap((a) => a.map((v, i) => Math.abs(v - camera.sun[i]))))
    console.log(id, 'largest camera matrix difference', maxDelta)
    if (maxDelta > 1e-9) throw Error('Camera mismatch in ' + id)
  }
} finally {
  await b.close()
}
