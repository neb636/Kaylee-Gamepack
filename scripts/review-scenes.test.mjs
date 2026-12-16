import assert from 'node:assert/strict'
import test from 'node:test'
import { compareScene, drawsIn3D, reviewScenes, scenesCard, scenesScript, speedOf } from './review-scenes.mjs'

const HASH = '#/world/thailand/hub/wardrobe?drawer=a,b'
let at = 0
const visit = (build, fps, more = {}) => ({ build, entry: HASH, scene: 'thailand/hub/wardrobe', run: `${build}-1`, n: 0, at: ++at, seconds: 20, fps, drops: 0, verdict: 'ok', hz: 60, ...more })
const say = (...entries) => compareScene(entries, HASH, 'pr-7').say

test('the PR on its own is enough', () => {
  const r = compareScene([visit('pr-7', 52), visit('pr-8', 20)], HASH, 'pr-7')
  assert.equal(r.pr.fps, 52)
  assert.equal(r.live, undefined)
  assert.equal(r.say, '')
})

test('says how the PR compares with live', () => {
  assert.equal(say(visit('pr-7', 52), visit('main', 60)), '8 fps slower')
  assert.equal(say(visit('pr-7', 60), visit('main', 50)), '10 fps faster')
  assert.equal(say(visit('pr-7', 58), visit('main', 60)), 'same frame rate')
  assert.equal(say(visit('pr-7', 60, { drops: 2 }), visit('main', 60)), 'same frame rate, picture got blurrier to keep up')
})

test('the same frame rate can still lag', () => {
  const pr = (more) => visit('pr-7', 59, { touch: 45, gpu: 6, freeze: 40, ...more })
  const live = visit('main', 60, { touch: 42, gpu: 5, freeze: 50 })
  assert.equal(say(pr(), live), 'same frame rate, same touch delay')
  assert.equal(say(pr({ touch: 80, gpu: 14 }), live), 'same frame rate, laggier to the touch (42 → 80 ms), the GPU works harder (5 → 14 ms)')
  assert.equal(say(pr({ freeze: 240 }), live), 'same frame rate, same touch delay, froze for 0.2 s under your finger')
  assert.ok(compareScene([pr({ touch: 80 }), live], HASH, 'pr-7').worse)
  assert.equal(say(pr({ touch: 80 }), visit('main', 60)), 'same frame rate', 'a live report from before the touch was measured')
})

test('a link matches however the browser escapes it', () => {
  assert.equal(compareScene([visit('pr-7', 52, { entry: HASH.replace(',', '%2C') })], HASH, 'pr-7').pr.fps, 52)
})

test('takes the first scene of the newest launch', () => {
  const r = compareScene([visit('pr-7', 30), visit('pr-7', 52, { run: 'b' }), visit('pr-7', 41, { run: 'b', n: 1, scene: 'thailand/hub/street' })], HASH, 'pr-7')
  assert.equal(r.pr.fps, 52)
})

test('falls back to any live visit to the same scene', () => {
  assert.equal(compareScene([visit('pr-7', 52), visit('main', 59, { entry: '#/world' })], HASH, 'pr-7').live.fps, 59)
  assert.equal(compareScene([visit('pr-7', 52), visit('main', 59, { scene: 'thailand/hub/street' })], HASH, 'pr-7').live, undefined)
})

test('Low Power Mode is not a regression', () => {
  assert.match(say(visit('pr-7', 30, { verdict: null, hz: 30 }), visit('main', 60)), /Low Power Mode/)
})

test('a number from before the last push is not compared', () => {
  const entries = [visit('pr-7', 52, { commit: 'aaaaaaaaa' }), visit('main', 60)]
  assert.equal(compareScene(entries, HASH, 'pr-7', 'aaaaaaaaa1111').say, '8 fps slower')
  const old = compareScene(entries, HASH, 'pr-7', 'bbbbbbbbb1111')
  assert.equal(old.pr, undefined)
  assert.match(old.say, /play new again/)
})

test('a speed test says how one build ran, without live', () => {
  assert.equal(speedOf(visit('pr-7', 60, { verdict: 'smooth', gpu: 9, touch: 30 })).say, 'smooth, GPU 9 ms, touch 30 ms')
  const slow = speedOf(visit('pr-7', 31, { verdict: 'rough', gpu: 48, touch: 110, drops: 2, freeze: 420 }))
  assert.deepEqual(slow, { say: 'struggling, GPU 48 ms, touch 110 ms, picture got blurrier to keep up, froze for 0.4 s under your finger', worse: true })
  assert.match(speedOf(visit('pr-7', 30, { verdict: null, hz: 30 })).say, /Low Power Mode/)
  assert.equal(speedOf(undefined).say, '')
  const card = scenesCard({ scenes: [{ hash: HASH, label: 'The wardrobe', live: true }], pr: '7', esc: String, speedTest: true })
  assert.ok(card.includes(`href="../${HASH}"`) && !card.includes('Play live'))
  for (const speedTest of [true, false]) assert.doesNotThrow(() => new Function(scenesScript('7', speedTest)))
})

test('which files draw in 3D', () => {
  const three = () => "import { Mesh } from 'three'"
  assert.ok(drawsIn3D('src/world/engine3d/loop.ts', () => ''))
  assert.ok(drawsIn3D('src/world/places/poles/look/sea.ts', three))
  assert.ok(!drawsIn3D('src/world/places/italy/Place.tsx', () => ''))
  assert.ok(!drawsIn3D('src/world/labs/feel/FeelLab.tsx', three))
  assert.ok(!drawsIn3D('docs/3d.md', three))
})

test('"scenes": false is no card, whatever the PR changed', async () => {
  assert.deepEqual(await reviewScenes({ root: '.', scenes: false, base: 'HEAD' }), [])
})
