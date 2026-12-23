// What a 3D scene remembers about how sharp this device can draw it (src/world/engine3d/quality.ts). Run by
// `npm run verify` (node --test).
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { finestDpr, SceneQuality, stepped } from '../src/world/engine3d/quality.ts'

const PHONE = { msaa: true, dpr: 2.5 }

/** A device with its own storage. `visit` plays a scene that holds its frame rate from `holds` steps down. */
function device(holds, full = PHONE) {
  const kept = new Map()
  const storage = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => void kept.set(k, v) }
  const open = (scene = 'heavy') => new SceneQuality(scene, full, { storage: () => storage, key: 'q' })
  const visit = ({ scene = 'heavy', seconds = 30, headroom } = {}) => {
    const q = open(scene)
    const opened = q.down
    while (q.down < holds && q.drop());
    for (let i = 0; i < seconds * 60; i++) q.frame(1 / 60, false)
    q.end(headroom)
    return opened
  }
  return { open, visit, kept, down: () => JSON.parse(kept.get('q') ?? '{}')?.['heavy 2.5x']?.down ?? 0 }
}

test('each kind of screen has its own finest pixel ratio', () => {
  assert.equal(finestDpr(false, 900), 2)
  assert.equal(finestDpr(true, 820), 1.75)
  assert.equal(finestDpr(true, 393), 2.5)
})

test('a game steps down edges first, then pixels, never below 1', () => {
  assert.deepEqual([0, 1, 2, 7, 20].map((n) => stepped(PHONE, n)), [PHONE, { msaa: false, dpr: 2.5 }, { msaa: false, dpr: 2.25 }, { msaa: false, dpr: 1 }, { msaa: false, dpr: 1 }])
  assert.deepEqual(stepped({ msaa: false, dpr: 1.5 }, 1), { msaa: false, dpr: 1.25 })

test('a map steps down pixels first and edges last', () => {
  assert.deepEqual([0, 1, 5, 6, 7, 20].map((n) => stepped({ ...PHONE, edgesLast: true }, n)), [PHONE, { msaa: true, dpr: 2.25 }, { msaa: true, dpr: 1.25 }, { msaa: true, dpr: 1 }, { msaa: false, dpr: 1 }, { msaa: false, dpr: 1 }])
})
  assert.deepEqual(stepped({ msaa: true, dpr: 0.9 }, 9), { msaa: false, dpr: 0.9 }, 'a browser zoomed out')
})

test('there is a last step', () => {
  const q = new SceneQuality('x', PHONE, null)
  let n = 0
  while (q.drop()) n++
  assert.equal(n, 7)
  assert.deepEqual(q.now, { msaa: false, dpr: 1 })
})

test('a heavy scene opens where it settled, and a light one keeps its picture', () => {
  const d = device(4)
  assert.equal(d.visit(), 0)
  assert.equal(d.open('light').down, 0)
  assert.equal(d.visit(), 4)
})

test('a failed try goes back and waits longer each time', () => {
  const d = device(4)
  const opened = Array.from({ length: 32 }, () => d.visit())
  assert.deepEqual(opened.flatMap((down, i) => (down === 3 ? [i] : [])), [2, 11, 28])
  assert.equal(d.down(), 4)
})

test('one hot afternoon wears off', () => {
  const d = device(4)
  d.visit()
  let holds = 0
  const cool = (scene) => {
    const q = d.open(scene)
    while (q.down < holds && q.drop());
    for (let i = 0; i < 1800; i++) q.frame(1 / 60, false)
    q.end()
    return q.down
  }
  assert.deepEqual(Array.from({ length: 6 }, () => cool('heavy')), [4, 3, 2, 1, 0, 0])
  assert.equal(d.kept.get('q'), '{}')
})

test('a short visit, or a 30 Hz screen, teaches nothing', () => {
  for (const how of [{ seconds: 5 }, { headroom: false }]) {
    const d = device(2)
    d.visit()
    d.visit()
    const before = d.kept.get('q')
    const q = d.open()
    assert.equal(q.down, 1, 'a try')
    for (let i = 0; i < (how.seconds ?? 30) * 60; i++) q.frame(1 / 60, false)
    q.end(how.headroom)
    assert.equal(d.kept.get('q'), before)
  }
})

test('a try that dies, loses the GPU or stutters unevenly is a failed one', () => {
  const endings = {
    dies: () => {},
    gpu: (q) => (q.gpuLost(), q.end()),
    stutters: (q) => {
      for (let i = 0; i < 1800; i++) q.frame(1 / 60, i % 4 === 0)
      q.end()
    },
  }
  for (const [name, end] of Object.entries(endings)) {
    const d = device(2)
    d.visit()
    d.visit()
    end(d.open())
    assert.equal(d.open().down, 2, name)
  }
})

test('hiding the page saves the visit, and going on can still change it', () => {
  const d = device(2)
  d.visit()
  d.visit()
  const q = d.open()
  for (let i = 0; i < 1800; i++) q.frame(1 / 60, false)
  q.end()
  assert.equal(d.down(), 1)
  q.end()
  assert.equal(d.down(), 1, 'twice is once')
  q.drop()
  q.end()
  assert.equal(d.down(), 2)
  assert.equal(d.open().down, 2, 'and it waits')
})

test('losing the GPU in the background is not a failed try, losing it after coming back is', () => {
  for (const [more, down] of [[0, 1], [300, 2]]) {
    const d = device(2)
    d.visit()
    d.visit()
    const q = d.open()
    for (let i = 0; i < 1800; i++) q.frame(1 / 60, false)
    q.end()
    for (let i = 0; i < more; i++) q.frame(1 / 60, false)
    q.gpuLost()
    q.end()
    assert.equal(d.down(), down)
  }
})

test('a door that starts lower keeps its own level', () => {
  const kept = new Map()
  const memory = { storage: () => ({ getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => void kept.set(k, v) }), key: 'q' }
  const pier = { msaa: false, dpr: 1.75 }
  new SceneQuality('bay', pier, memory).drop()
  assert.deepEqual(new SceneQuality('bay', { msaa: true, dpr: 1.75 }, memory).now, { msaa: true, dpr: 1.75 })
  assert.deepEqual(new SceneQuality('bay', pier, memory).now, { msaa: false, dpr: 1.5 })
})

test('blocked or broken storage just forgets', () => {
  const blocked = new SceneQuality('x', PHONE, { storage: () => { throw new Error('blocked') }, key: 'q' })
  assert.ok(blocked.drop())
  blocked.end()
  for (const junk of ['nope', '[]', 'null', '{"x 2.5x":7}', '{"x 2.5x":{"down":-3}}', '{"x 2.5x":null}'])
    assert.equal(new SceneQuality('x', PHONE, { storage: () => ({ getItem: () => junk, setItem() {} }), key: 'q' }).down, 0)
})
