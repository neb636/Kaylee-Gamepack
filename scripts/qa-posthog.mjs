// Exercise the real SDK without sending QA data to PostHog: node scripts/qa-posthog.mjs
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { chromium } from '@playwright/test'
import { createServer } from 'vite'
import { assertCanLaunchBrowser } from './qa-lib.mjs'

const host = 'https://posthog.invalid'
process.env.VITE_POSTHOG_ENABLED = 'true'
process.env.VITE_POSTHOG_KEY = 'phc_local_qa_only'
process.env.VITE_POSTHOG_HOST = host

const html = `<html><body><button id="rage">Play</button><div id="root"></div>
<script type="module">
import React from 'react'
import { createRoot } from 'react-dom/client'
import posthog, { timesLag } from '/src/posthog.ts'
window.timesLag = timesLag
import { switchTo } from '/src/playing.ts'
window.switchTo = switchTo
import { outbox } from '/src/analytics-outbox.ts'
import { flagOn } from '/src/flags.ts'
import { FrameStats, PerfReport } from '/src/world/engine3d/perfReport.ts'
import { GpuWatch } from '/src/world/engine3d/gpuWatch.ts'
import { slowFrame } from '/src/world/engine3d/loop.ts'
Object.assign(window, { flagOn, FrameStats, PerfReport, GpuWatch, slowFrame })
window.outbox = outbox
window.posthog = posthog
import { reactErrorHandlers } from '/src/react-errors.ts'
window.events = []
window.qaAutocaptureReady = () => posthog.autocapture?.isEnabled
posthog.on('eventCaptured', event => window.events.push(event))
window.crash = (caught) => {
  class Boundary extends React.Component {
    state = { failed: false }
    static getDerivedStateFromError() { return { failed: true } }
    render() { return this.state.failed ? 'Recovered' : this.props.children }
  }
  function Broken() { throw new Error(caught ? 'qa-react-caught' : 'qa-react-uncaught') }
  const root = createRoot(document.createElement('div'), reactErrorHandlers)
  root.render(caught ? React.createElement(Boundary, null, React.createElement(Broken)) : React.createElement(Broken))
}
window.recover = () => reactErrorHandlers.onRecoverableError(new Error('qa-react-recoverable'), { componentStack: 'QAComponent' })
window.qaReady = true
</script></body></html>`

const serve = (base) => createServer({
  base,
  logLevel: 'error',
  server: { host: '127.0.0.1', port: 0 },
  plugins: [{
    name: 'posthog-qa-page',
    configureServer(vite) {
      vite.middlewares.use(`${base}__posthog-qa`, async (_req, res) => {
        res.setHeader('Content-Type', 'text/html')
        res.end(await vite.transformIndexHtml('/__posthog-qa', html))
      })
    },
  }],
})
const server = await serve('/')
let previewServer
let browser
const requests = [] // every path asked of PostHog
const batches = [] // what the offline outbox sent to /batch/
let batchAnswer = 500
try {
  await server.listen()
  assertCanLaunchBrowser()
  browser = await chromium.launch()
  const qaUrl = `http://127.0.0.1:${server.httpServer.address().port}/__posthog-qa`
  /** A fresh browser (its own storage) on the QA page. */
  async function open(query = '', url = qaUrl, before = () => {}) {
    // Emulate a real browser: PostHog intentionally drops automated browser events.
    const context = await browser.newContext({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36' })
    const page = await context.newPage()
    page.setDefaultTimeout(15_000)
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'webdriver', { get: () => false })
      Object.defineProperty(navigator, 'userAgentData', { get: () => undefined })
    })
    await page.addInitScript(before)
    // Serve the SDK's own extensions locally. All analytics requests terminate here.
    await page.route('https://posthog.invalid/**', async route => {
      const pathname = new URL(route.request().url()).pathname
      requests.push(pathname)
      const extension = path.join('node_modules/posthog-js/dist', path.basename(pathname))
      if (pathname.startsWith('/static/') && pathname.endsWith('.js') && existsSync(extension)) {
        return route.fulfill({ contentType: 'application/javascript', body: readFileSync(extension, 'utf8') })
      }
      if (pathname.endsWith('.js')) {
        return route.fulfill({ contentType: 'application/javascript', body: '' })
      }
      if (pathname === '/batch/') {
        batches.push({ status: batchAnswer, body: route.request().postDataJSON() })
        return route.fulfill({ status: batchAnswer, json: { status: 1 }, headers: { 'access-control-allow-origin': '*' } })
      }
      await route.fulfill({ json: { autocapture_opt_out: false, featureFlags: {}, errorsWhileComputingFlags: false } })
    })
    // Fail closed if a future SDK change tries another PostHog domain.
    await page.route(/https:\/\/[^/]*posthog\.com\//, route => route.abort())
    await page.goto(url + query)
    // Error capture is ready (posthog-js 1.458+ bundles it; older versions lazy-loaded exception-autocapture.js).
    await page.waitForFunction((preview) => window.qaReady && (preview || window.posthog?.exceptionObserver?.isEnabled), url !== qaUrl)
    return { context, page }
  }

  // 1. Errors, rage clicks and the storage report, as on her iPad.
  const { page, context } = await open()
  await page.evaluate(() => {
    setTimeout(() => { throw new Error('qa-unhandled') }, 0)
    Promise.reject(new Error('qa-rejection'))
    console.error(new Error('qa-console'))
    window.crash(true)
    window.crash(false)
    window.recover()
  })
  await page.waitForFunction(() => window.qaAutocaptureReady())
  await page.locator('#rage').click({ clickCount: 3, delay: 50 })
  const messages = ['qa-unhandled', 'qa-rejection', 'qa-console', 'qa-react-caught', 'qa-react-uncaught', 'qa-react-recoverable']
  await page.waitForFunction(expected => expected.every(message => window.events.some(event =>
    event.event === '$exception' && event.properties.$exception_list?.some(error => error.value === message),
  )) && window.events.some(event => event.event === '$rageclick') && window.events.some(event => event.event === 'app_storage'), messages).catch(async error => {
    console.log(JSON.stringify(await page.evaluate(() => window.events.map(e => e.event)), null, 2))
    throw error
  })
  const events = await page.evaluate(() => window.events)
  for (const message of messages) {
    const matching = events.filter(event => event.event === '$exception' && event.properties.$exception_list.some(error => error.value === message))
    assert.equal(matching.length, 1, `${message}: captured exactly once`)
    assert.ok(matching[0].properties.$exception_list[0].stacktrace.frames.length, `${message}: JS stack present`)
    if (message.startsWith('qa-react')) assert.ok(matching[0].properties.componentStack, `${message}: component stack present`)
    console.log(`PASS ${message}: one exception with stack`)
  }
  assert.ok(events.some(event => event.event === '$rageclick'))
  console.log('PASS $rageclick captured; no production data sent')
  const storage = events.find(event => event.event === 'app_storage').properties
  assert.equal(typeof storage.usage_mb, 'number', 'app_storage: usage_mb')
  assert.equal(typeof storage.quota_mb, 'number', 'app_storage: quota_mb')
  assert.equal(events.filter(event => event.event === 'app_storage').length, 1, 'app_storage: once')
  assert.ok(!events.some(event => event.properties.target_audience || event.properties.tester), 'an untagged browser is neither')
  console.log('PASS app_storage sent once with usage and quota')

  // 2. Offline: events wait in the outbox and go out, with their own uuids and times, once PostHog has them.
  await context.setOffline(true)
  const before = await page.evaluate(() => window.events.length)
  const offline = await page.evaluate(() => {
    for (const n of [1, 2, 3]) window.posthog.capture('world_section_entered', { place: 'qa', activity: 'offline', section: String(n) })
    return window.outbox().map(e => ({ uuid: e.uuid, timestamp: e.timestamp, event: e.event }))
  })
  assert.equal(offline.filter(e => e.event === 'world_section_entered').length, 3, 'offline: three events in the outbox')
  assert.equal(await page.evaluate(() => window.events.length), before, 'offline: nothing sent')
  console.log('PASS offline events wait in the outbox')
  batchAnswer = 500
  await context.setOffline(false)
  await page.waitForTimeout(500)
  assert.ok(batches.length >= 1 && batches.every(b => b.status === 500), 'a failed send was tried')
  assert.equal((await page.evaluate(() => window.outbox().length)) >= 3, true, 'a failed send keeps the outbox')
  console.log('PASS a failed send keeps them')
  batchAnswer = 200
  await page.evaluate(() => window.dispatchEvent(new Event('online')))
  await page.waitForFunction(() => window.outbox().length === 0)
  const sent = batches.filter(b => b.status === 200).flatMap(b => b.body.batch)
  for (const e of offline) {
    const match = sent.find(s => s.uuid === e.uuid)
    assert.ok(match, `outbox sent ${e.uuid}`)
    assert.equal(match.timestamp, e.timestamp, 'with its original time')
    assert.equal(match.properties.$replayed_offline, true, 'marked as replayed')
  }
  assert.equal(batches.find(b => b.status === 200).body.api_key, 'phc_local_qa_only')
  console.log('PASS back online, the outbox is sent and emptied')
  await context.close()

  // 3. A tester's browser sends errors only, and the tag survives the next launch.
  // Play saved offline before the tag follows the tester rule too: errors go (marked), play is dropped.
  const tester = await open()
  await tester.page.evaluate(() => localStorage.setItem('gamepack.outbox', JSON.stringify([
    { uuid: 'qa-old-play', event: 'world_section_entered', properties: { distinct_id: 'qa', token: 'phc_local_qa_only' }, timestamp: new Date().toISOString() },
    { uuid: 'qa-old-error', event: '$exception', properties: { distinct_id: 'qa', token: 'phc_local_qa_only' }, timestamp: new Date().toISOString() },
  ])))
  const sentBefore = batches.length
  await tester.page.goto(qaUrl + '?tester=1')
  await tester.page.waitForFunction(() => window.qaReady && window.outbox().length === 0)
  const replayed = batches.slice(sentBefore).flatMap(b => b.body.batch)
  assert.deepEqual(replayed.map(e => e.uuid), ['qa-old-error'], 'tester: saved play dropped, saved error sent')
  assert.equal(replayed[0].properties.tester, true, 'tester: the saved error is marked')
  console.log('PASS play saved before ?tester=1 is dropped')
  assert.equal(new URL(tester.page.url()).searchParams.get('tester'), null, '?tester is taken off the URL')
  await tester.page.evaluate(() => {
    window.posthog.capture('world_section_entered', { place: 'qa', activity: 'tester', section: 'a' })
    window.crash(false)
    window.posthog.capture('perf_report', { fps: 60 })
  })
  await tester.page.waitForFunction(() => window.events.some(e => e.event === '$exception'))
  await tester.page.locator('#rage').click({ clickCount: 3, delay: 50 })
  await tester.page.waitForTimeout(500)
  const testerEvents = await tester.page.evaluate(() => window.events)
  assert.deepEqual([...new Set(testerEvents.map(e => e.event))].sort(), ['$exception', 'perf_report'], 'tester: only exceptions and speed')
  assert.ok(testerEvents.every(e => e.properties.tester === true), 'tester: marked')
  await tester.page.goto(qaUrl)
  await tester.page.waitForFunction(() => window.qaReady)
  assert.equal(await tester.page.evaluate(() => localStorage.getItem('gamepack.tester')), '1', 'tester: remembered')
  console.log('PASS a tester sends errors and performance reports only')
  await tester.page.goto(qaUrl + '?tester=0')
  await tester.page.waitForFunction(() => window.qaReady)
  await tester.page.evaluate(() => window.posthog.capture('world_section_entered', { place: 'qa', activity: 'untester', section: 'a' }))
  await tester.page.waitForFunction(() => window.events.some(e => e.event === 'world_section_entered'))
  assert.ok(!(await tester.page.evaluate(() => window.events.some(e => e.properties.tester))), '?tester=0: no tester property left')
  console.log('PASS ?tester=0 clears the tag')
  await tester.context.close()

  // 4. Her device: every event carries target_audience, and all her devices are one person.
  const target = await open('?target_audience=1')
  await target.page.evaluate(() => window.posthog.capture('world_section_entered', { place: 'qa', activity: 'target', section: 'a' }))
  await target.page.waitForFunction(() => window.events.some(e => e.event === 'world_section_entered'))
  const targetEvents = await target.page.evaluate(() => window.events)
  assert.ok(targetEvents.every(e => e.properties.target_audience === true), 'target audience: every event marked')
  assert.equal(await target.page.evaluate(() => window.posthog.get_distinct_id()), 'target-audience')
  console.log('PASS her device is the target audience')
  await target.page.goto(qaUrl + '?target_audience=0')
  await target.page.waitForFunction(() => window.qaReady)
  await target.page.evaluate(() => window.posthog.capture('world_section_entered', { place: 'qa', activity: 'untarget', section: 'a' }))
  await target.page.waitForFunction(() => window.events.some(e => e.event === 'world_section_entered'))
  assert.ok(!(await target.page.evaluate(() => window.events.some(e => e.properties.target_audience))), '?target_audience=0: no property left')
  assert.notEqual(await target.page.evaluate(() => window.posthog.get_distinct_id()), 'target-audience', '?target_audience=0: her identity is reset')
  console.log('PASS ?target_audience=0 clears the tag and her identity')
  await target.context.close()

  // 4a. Who is playing (src/playing.ts): she plays on a tester's device, and a tester on hers.
  /** Hands the device over, and waits for the page it restarts. */
  const handTo = async (page, who, owner) => {
    await page.evaluate(() => (window.qaReady = false))
    await page.evaluate(([who, owner]) => void setTimeout(() => window.switchTo(who, owner), 0), [who, owner])
    await page.waitForFunction(() => window.qaReady && window.posthog?.exceptionObserver?.isEnabled)
  }
  /** One section, one error and one speed report: what was sent, by event. */
  const playOn = async (page) => {
    await page.evaluate(() => {
      window.posthog.capture('world_section_entered', { place: 'qa', activity: 'turn', section: 'a' })
      window.posthog.capture('perf_report', { fps: 60 })
      window.crash(false)
    })
    await page.waitForFunction(() => window.events.some(e => e.event === '$exception'))
    return page.evaluate(() => ({ id: window.posthog.get_distinct_id(), lag: window.timesLag, events: window.events.map(e => ({ event: e.event, id: e.properties.distinct_id, hers: e.properties.target_audience, borrowed: e.properties.borrowed_device, tester: e.properties.tester })) }))
  }
  const played = (r) => r.events.filter(e => e.event === 'world_section_entered').length
  const all = (r, want) => r.events.every(e => Object.entries(want).every(([k, v]) => e[k] === v))
  const saveSwitch = (page, who, minutesAgo) => page.evaluate(([who, m]) => localStorage.setItem('gamepack.playing', JSON.stringify({ who, touched: Date.now() - m * 60_000 })), [who, minutesAgo])
  const theSwitch = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('gamepack.playing'))?.who ?? null)

  const lent = await open('?tester=1')
  const ownId = await lent.page.evaluate(() => window.posthog.get_distinct_id())
  await handTo(lent.page, 'her', 'tester')
  const herTurn = await playOn(lent.page)
  assert.equal(played(herTurn), 1, 'her turn on a tester\'s device: her play is sent')
  assert.ok(all(herTurn, { id: ownId, hers: true, borrowed: true, tester: undefined }), `her turn: marked hers, under the device's own id: ${JSON.stringify(herTurn)}`)
  assert.equal(herTurn.lag, false, 'her turn: the GPU is not timed')
  console.log('PASS her turn on a tester\'s device counts as hers, and keeps the device\'s id')
  // Her play from an offline moment is still waiting when the device goes back.
  await lent.page.evaluate(() => localStorage.setItem('gamepack.outbox', JSON.stringify([
    { uuid: 'qa-her-offline', event: 'world_section_left', properties: { distinct_id: 'qa', token: 'phc_local_qa_only', target_audience: true }, timestamp: new Date().toISOString() },
    { uuid: 'qa-not-hers', event: 'world_section_left', properties: { distinct_id: 'qa', token: 'phc_local_qa_only' }, timestamp: new Date().toISOString() },
  ])))
  const before4a = batches.length
  await handTo(lent.page, 'tester', 'tester')
  await lent.page.waitForFunction(() => window.outbox().length === 0)
  const late = batches.slice(before4a).flatMap(b => b.body.batch)
  assert.deepEqual(late.map(e => [e.uuid, e.properties.target_audience, e.properties.tester]), [['qa-her-offline', true, undefined]], 'her offline play goes, a tester\'s is dropped')
  const backToTesting = await playOn(lent.page)
  assert.equal(played(backToTesting), 0, 'back to testing: no play')
  assert.ok(all(backToTesting, { id: ownId, hers: undefined, borrowed: undefined, tester: true }), 'back to testing: a tester\'s errors')
  assert.equal(await theSwitch(lent.page), null)
  console.log('PASS back to testing: play stops, and her offline play still goes')
  // A switch nobody touched for half an hour is over: at launch, and at the next touch of a page left open.
  await saveSwitch(lent.page, 'her', 31)
  await lent.page.goto(qaUrl)
  await lent.page.waitForFunction(() => window.qaReady)
  assert.equal(played(await playOn(lent.page)), 0, 'an old switch is ignored at launch')
  await handTo(lent.page, 'her', 'tester')
  await saveSwitch(lent.page, 'her', 31)
  await Promise.all([lent.page.waitForEvent('load'), lent.page.locator('#rage').click()])
  await lent.page.waitForFunction(() => window.qaReady)
  assert.equal(await theSwitch(lent.page), null)
  assert.equal(played(await playOn(lent.page)), 0, 'an old switch ends at the next touch')
  // Another open tab follows.
  const other = await lent.context.newPage()
  await other.goto(new URL('/favicon.ico', qaUrl).href)
  await Promise.all([lent.page.waitForEvent('load'), saveSwitch(other, 'her', 0)])
  await lent.page.waitForFunction(() => window.qaReady)
  assert.equal(played(await playOn(lent.page)), 1, 'a switch in another tab reaches this one')
  // A tab judging a PR stays a tester's.
  await lent.page.goto(qaUrl + '?review=767')
  await lent.page.waitForFunction(() => window.qaReady)
  const judging = await playOn(lent.page)
  assert.ok(played(judging) === 0 && all(judging, { hers: undefined, tester: true }), 'a review tab is never her turn')
  console.log('PASS the switch ends by itself, reaches other tabs, and leaves review tabs alone')
  await lent.context.close()

  const ipad = await open('?target_audience=1')
  await handTo(ipad.page, 'tester', 'her')
  const testing = await playOn(ipad.page)
  assert.equal(played(testing), 0, 'testing on her device: no play')
  assert.deepEqual([...new Set(testing.events.map(e => e.event))].sort(), ['$exception', 'perf_report'])
  assert.ok(all(testing, { hers: undefined, borrowed: undefined, tester: true }), `testing on her device: never marked hers: ${JSON.stringify(testing)}`)
  await handTo(ipad.page, 'her', 'her')
  const hersAgain = await playOn(ipad.page)
  assert.equal(played(hersAgain), 1)
  assert.ok(all(hersAgain, { id: 'target-audience', hers: true, borrowed: undefined, tester: undefined }), `her device is hers again: ${JSON.stringify(hersAgain)}`)
  console.log('PASS testing on her device is not hers, and then it is hers again')
  await ipad.context.close()

  // 4b. The GPU and the touch are timed only where a build is being judged, never while she plays.
  const lag = {}
  for (const query of ['', '?target_audience=1', '?tester=1', '?review=767']) {
    const p = await open(query)
    lag[query] = await p.page.evaluate(() => window.timesLag)
    await p.context.close()
  }
  assert.deepEqual(lag, { '': false, '?target_audience=1': false, '?tester=1': true, '?review=767': true })
  console.log('PASS lag is timed for testers and review links, not for her')

  // 5. The frame counters (src/world/engine3d/perfReport.ts), on made-up frame times.
  const lab = await open()
  // 30 fps is healthy at a 30 Hz launch cadence. A missed frame still counts there and at 60 Hz.
  const slow = await lab.page.evaluate(() => [
    window.slowFrame(1 / 30, 30), window.slowFrame(2 / 30, 30),
    window.slowFrame(1 / 60, 60), window.slowFrame(2 / 60, 60),
    window.slowFrame(1 / 60, 120), window.slowFrame(1 / 30, 0),
  ])
  assert.deepEqual(slow, [false, true, false, true, false, true])
  const measured = await lab.page.evaluate(() => {
    const play = (...runs) => {
      const s = new window.FrameStats()
      for (const [ms, n] of runs) for (let i = 0; i < n; i++) s.add(ms, 2, 3, 100, 200_000)
      return s.summary()
    }
    return { sixty: play([1000 / 60, 600]), thirty: play([1000 / 30, 300]), hitch: play([1000 / 60, 300], [200, 1], [1000 / 60, 300]), rough: play([17, 279], [110, 18], [500, 3]), fading: play([1000 / 60, 3600], [25.5, 2400]),
      stutter: play([1000 / 60, 600], [50, 12], [1000 / 60, 600]),
      lag: (() => {
        const s = new window.FrameStats()
        for (let i = 0; i < 600; i++) s.add(1000 / 60, 1, 1, 10, 1000)
        for (let i = 0; i < 20; i++) s.delay(40, i < 10 ? 70 : undefined)
        s.add(180, 1, 1, 10, 1000, true)
        return s.summary()
      })() }
  })
  assert.equal(measured.sixty.fps, 60)
  assert.deepEqual([measured.sixty.seconds, measured.sixty.slow_pct, measured.sixty.hitches, measured.sixty.frame_p95_ms, measured.sixty.update_ms, measured.sixty.tris_k], [10, 0, 0, 17, 2, 200])
  assert.ok(!('fps_first' in measured.sixty), 'a short visit has no start and end to compare')
  assert.equal(measured.thirty.fps, 30)
  assert.equal(measured.thirty.slow_pct, 100)
  assert.deepEqual([measured.hitch.hitches, measured.hitch.worst_ms, measured.hitch.frame_p95_ms], [1, 200, 17])
  assert.deepEqual([measured.rough.frame_p95_ms, measured.rough.worst_ms], [110, 500], 'p95 is not the worst frame')
  assert.equal(measured.fading.fps_first, 60)
  assert.equal(measured.fading.fps_last, 39.2)
  assert.ok(measured.stutter.fps > 57 && measured.stutter.fps_low < 45, `half a second of stutter shows in fps_low: ${JSON.stringify(measured.stutter)}`)
  assert.ok(!('gpu_ms' in measured.sixty) && !('touch_worst_ms' in measured.sixty), 'nothing measured, nothing claimed')
  assert.deepEqual([measured.lag.gpu_ms, measured.lag.touch_ms, measured.lag.touch_worst_ms], [40, 70, 180])
  console.log('PASS frame counters: steady, slow, a hitch, fading')

  // 5b. A tap is timed when it's pressed and when it's let go, and a long freeze after it still counts as under her finger.
  const tap = await lab.page.evaluate(async () => {
    const gl = document.createElement('canvas').getContext('webgl2')
    const host = document.body
    const w = new window.GpuWatch({ getContext: () => gl }, host)
    const touches = []
    const sink = { delay: (gpu, touch) => touch !== undefined && touches.push(touch) }
    const send = (type) => host.dispatchEvent(new PointerEvent(type, { pointerId: 5, bubbles: true }))
    send('pointerdown'); w.drawn(sink); w.drawn(sink)
    send('pointerup'); w.drawn(sink)
    const lifted = performance.now()
    await new Promise(r => setTimeout(r, 700))
    const out = { touches: touches.length, froze: w.touchedSince(lifted), later: w.touchedSince(performance.now()) }
    w.dispose()
    return out
  })
  assert.deepEqual(tap, { touches: 2, froze: true, later: false })
  console.log('PASS a tap is timed at press and release')

  // 6. A report per section; idle, paused and settling frames aren't in it.
  const drawn = await lab.page.evaluate(() => {
    location.hash = '#/world/qa/toy/one'
    const r = new window.PerfReport(2)
    let now = 0
    const frames = (n, ms, counts = true) => { for (let i = 0; i < n; i++) r.frame((now += ms), counts, 1, 1, 10, 1000) }
    frames(30, 1000 / 60) // the first second settles
    frames(1, 400) // a stall in it
    frames(10, 1000 / 60)
    frames(600, 1000 / 60)
    frames(300, 1000 / 30, false) // idle
    frames(1, 300) // a stall as her finger wakes it
    frames(60, 1000 / 60)
    r.skip()
    now += 60_000 // paused
    frames(60, 1000 / 60)
    r.quality(1.75)
    r.end('next')
    frames(60, 1000 / 60) // too short to report
    r.end('next')
    frames(400, 1000 / 60)
    location.hash = '#/world/qa/other'
    return new Promise(done => setTimeout(() => {
      r.dispose()
      done(window.events.filter(e => e.event === 'perf_report').map(e => e.properties))
    }, 100))
  })
  assert.equal(drawn.length, 2, 'one report per visit')
  assert.ok(drawn[1].ended === 'away' && drawn[1].link.endsWith('#/world/qa/toy/one'), `the link is the scene it measured: ${drawn[1].link}`)
  assert.deepEqual([drawn[0].place, drawn[0].activity, drawn[0].section, drawn[0].start_worst_ms, drawn[0].worst_ms, drawn[0].quality_drops, drawn[0].dpr_end, drawn[0].ended], ['qa', 'toy', 'one', 400, 300, 1, 1.75, 'next'])
  assert.ok(Math.abs(drawn[0].seconds - 12.3) < 0.1, `only the counted time: ${drawn[0].seconds}`)
  assert.notEqual(drawn[0].verdict, 'smooth', 'a blurrier picture is never smooth')
  console.log('PASS one report per visit, without idle or paused time')
  await lab.context.close()

  // 7. The live app opened from a review page: no play data from that tab, and the browser isn't tagged.
  const review = await open('?review=767')
  const compared = await review.page.evaluate(() => {
    window.posthog.capture('world_section_entered', { place: 'qa', activity: 'review', section: 'a' })
    const r = new window.PerfReport(2)
    for (let i = 0; i < 500; i++) r.frame(i * 17, true, 1, 1, 10, 1000)
    r.dispose()
    return { events: window.events.map(e => [e.event, e.properties.review, e.properties.tester]), tag: localStorage.getItem('gamepack.tester') }
  })
  assert.deepEqual(compared, { events: [['perf_report', '767', undefined]], tag: null })
  console.log('PASS ?review= sends performance only, for that tab')
  await review.context.close()

  // 8. A PR preview sends perf_report and nothing else, and leaves the live site's saved state alone.
  process.env.VITE_POSTHOG_ENABLED = 'perf'
  const base = '/Kaylee-Gamepack/pr-preview/pr-767/'
  previewServer = await serve(base)
  await previewServer.listen()
  requests.length = 0
  const preview = await open('', `http://127.0.0.1:${previewServer.httpServer.address().port}${base}__posthog-qa`, () => {
    localStorage.setItem('gamepack.tester', '1')
    localStorage.setItem('gamepack.outbox', '[{"uuid":"hers","event":"world_section_entered","properties":{},"timestamp":"2026-01-01"}]')
    localStorage.setItem('ph_phc_local_qa_only_posthog', '{"distinct_id":"saved-id"}')
  })
  const sentByPreview = await preview.page.evaluate(() => {
    window.posthog.capture('world_section_entered', { place: 'qa' })
    console.error(new Error('qa-preview'))
    const r = new window.PerfReport(2)
    for (let i = 0; i < 500; i++) r.frame(i * 17, true, 1, 1, 10, 1000)
    r.dispose()
    return {
      lag: window.timesLag,
      events: window.events.map(e => [e.event, e.properties.build, e.properties.tester, e.properties.distinct_id]),
      flag: window.flagOn('qa-flag'),
      outbox: window.outbox().map(e => e.uuid),
      saved: localStorage.getItem('ph_phc_local_qa_only_posthog'),
      kept: JSON.parse(localStorage.getItem('gamepack.perf')).map(e => [e.build, e.scene]),
    }
  })
  assert.deepEqual(sentByPreview, {
    lag: true,
    events: [['perf_report', 'pr-767', true, 'saved-id']],
    flag: true,
    outbox: ['hers'],
    saved: '{"distinct_id":"saved-id"}',
    kept: [['pr-767', 'world-map/hub/']],
  })
  await preview.page.waitForTimeout(500)
  assert.ok(requests.length && requests.every(p => /^\/(i\/v\d+\/)?e\/?$/.test(p) || p === '/i/v0/e/'), `preview: only events asked of PostHog: ${requests}`)
  console.log('PASS a preview sends performance reports only, and touches nothing of the live site')
  await preview.context.close()
} finally {
  await browser?.close()
  await previewServer?.close()
  await server.close()
}
