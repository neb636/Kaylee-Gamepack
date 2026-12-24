// Record the game's Web Audio output locally. No microphone, desktop audio or uploads.
// npm run build && node scripts/qa-audio.mjs outback-dress
// node scripts/qa-audio.mjs '#/world/australia/outback/pack' 8
import { chromium } from '@playwright/test'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync } from 'node:fs'
import path from 'node:path'
import { assertCanLaunchBrowser, device, loadScenarios, openApp, out, serve, VIEWPORTS, vp } from './qa-lib.mjs'

Object.assign(vp, VIEWPORTS[1])
const [target, duration] = process.argv.slice(2)
const motion = target?.startsWith('#/') ? null : (await loadScenarios('motion')).find(m => m.name === target)
if ((!motion && !target?.startsWith('#/')) || !(Number(duration ?? 10) >= 1 && Number(duration ?? 10) <= 60)) {
  throw new Error('Expected a motion name or a quoted #/ route and optional seconds (1–60)')
}

function install() {
  window.__kayleeAudioQA = true
  // Speech and effects have separate contexts. Mirror each final bus into a
  // common recorder, preserving the game's gains and normal output connections.
  const mixer = new AudioContext()
  const mix = mixer.createMediaStreamDestination()
  window.AudioContext = class extends AudioContext {
    constructor(...args) {
      super(...args)
      const bus = this.createGain()
      bus.connect(super.destination)
      const mirror = this.createMediaStreamDestination()
      bus.connect(mirror)
      mixer.createMediaStreamSource(mirror.stream).connect(mix)
      this.bus = bus
    }
    get destination() { return this.bus }
  }
  window.startAudioQA = async () => {
    await mixer.resume()
    const recorder = new MediaRecorder(mix.stream, { mimeType: 'audio/webm;codecs=opus' })
    const chunks = []
    recorder.ondataavailable = e => chunks.push(e.data)
    recorder.start()
    window.finishAudioQA = () => new Promise((resolve, reject) => {
      recorder.onstop = () => {
        const reader = new FileReader()
        reader.onerror = () => reject(reader.error)
        reader.onload = () => resolve(reader.result.split(',')[1])
        reader.readAsDataURL(new Blob(chunks))
      }
      recorder.stop()
    })
  }
}

assertCanLaunchBrowser()
const { base, stop } = await serve(4196)
let browser
try {
  browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const context = await device(browser, vp)
  await context.addInitScript(install)
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()) })
  await openApp(page, base)
  // Keep the home greeting out of the section recording.
  await page.waitForTimeout(4000)
  await page.evaluate(() => window.startAudioQA())
  if (motion) {
    const why = await motion.setup(page, base)
    // A successful Playwright wait can return a JSHandle. Only strings explain a skip.
    if (typeof why === 'string' && why) throw new Error(why)
    await Promise.all([motion.act(page, base), page.waitForTimeout(Math.max(motion.seconds, Number(duration ?? 0)) * 1000)])
    await page.waitForTimeout(1500)
  } else {
    await page.goto(base + target)
    await page.waitForTimeout(Number(duration ?? 10) * 1000)
  }
  const bytes = await page.evaluate(() => {
    if (!window.finishAudioQA) throw new Error('Recording lost on navigation. Capture the destination hash directly.')
    return window.finishAudioQA()
  })
  const dir = path.join(out, 'audio')
  mkdirSync(dir, { recursive: true })
  const file = path.join(mkdtempSync(path.join(dir, 'run-')), 'mix.wav')
  execFileSync('ffmpeg', ['-v', 'error', '-i', 'pipe:0', '-ar', '24000', file], { input: Buffer.from(bytes, 'base64') })
  console.log(target, file)
  const levels = execFileSync('ffmpeg', [
    '-v', 'error', '-i', file, '-af', 'astats=metadata=1:reset=0,ametadata=print:key=lavfi.astats.Overall.Peak_level:file=-',
    '-f', 'null', '-',
  ], { encoding: 'utf8' })
  const peak = Number(levels.trim().split('=').at(-1))
  if (!levels.trim() || !Number.isFinite(peak)) throw new Error('Silent gameplay capture')
  console.log('Peak', peak.toFixed(1), 'dBFS')
  if (errors.length) throw new Error(errors.join('\n'))
} finally {
  await browser?.close()
  stop()
}
