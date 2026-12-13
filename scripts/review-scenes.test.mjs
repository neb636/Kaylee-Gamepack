import assert from 'node:assert/strict'
import test from 'node:test'
import { compareScene, drawsIn3D } from './review-scenes.mjs'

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
  assert.equal(say(visit('pr-7', 52), visit('main', 60)), '8 slower')
  assert.equal(say(visit('pr-7', 60), visit('main', 50)), '10 faster')
  assert.equal(say(visit('pr-7', 58), visit('main', 60)), 'same speed')
  assert.equal(say(visit('pr-7', 60, { drops: 2 }), visit('main', 60)), 'same speed, picture got blurrier to keep up')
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
  assert.equal(compareScene(entries, HASH, 'pr-7', 'aaaaaaaaa1111').say, '8 slower')
  const old = compareScene(entries, HASH, 'pr-7', 'bbbbbbbbb1111')
  assert.equal(old.pr, undefined)
  assert.match(old.say, /play new again/)
})

test('which files draw in 3D', () => {
  const three = () => "import { Mesh } from 'three'"
  assert.ok(drawsIn3D('src/world/engine3d/loop.ts', () => ''))
  assert.ok(drawsIn3D('src/world/places/poles/look/sea.ts', three))
  assert.ok(!drawsIn3D('src/world/places/italy/Place.tsx', () => ''))
  assert.ok(!drawsIn3D('src/world/labs/feel/FeelLab.tsx', three))
  assert.ok(!drawsIn3D('docs/3d.md', three))
})
