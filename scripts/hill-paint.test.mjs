// Khaothong Hill's paint (src/world/places/thailand/activities/boat-trip/hill/paint.ts): no gaps on a fast swipe, no
// muddy mixes, lime turns blue pea to purple, and every stroke of coconut milk becomes an animal.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Painting, cloudOf, mixOf, trailDots } from '../src/world/places/thailand/activities/boat-trip/hill/paint.ts'

const brush = { r: 5, soft: 0.6, flow: 0.5 }

test('one fast swipe across the whole sky leaves no gaps', () => {
  const p = new Painting()
  p.stroke({ az: -50, el: 20 }, { az: 50, el: 24 }, 'mango', brush)
  for (let az = -48; az <= 48; az += 1) assert.ok(p.at({ az, el: 20 + (4 * (az + 50)) / 100 }).cover > 0.8, `bare at ${az}`)
})

test('no mix is muddy: every one stays bright and colorful', () => {
  for (let m = 0; m <= 10; m++) for (let d = 0; d <= 10 - m; d++) {
    const c = mixOf(m, d, 10 - m - d)
    assert.ok(Math.max(...c) >= 225, `dark: ${m},${d}: ${c}`)
    assert.ok(Math.max(...c) - Math.min(...c) >= 80, `grey: ${m},${d}: ${c}`)
  }
})

test('lime turns blue pea to purple, and leaves mango alone', () => {
  const p = new Painting()
  const at = { az: 0, el: 20 }
  for (let i = 0; i < 12; i++) p.dab(at, 'pea', brush)
  const [r0, , b0] = p.at(at).rgb
  assert.ok(b0 > r0 + 100)
  assert.equal(p.turned, 0)
  for (let i = 0; i < 20; i++) p.dab(at, 'lime', brush)
  assert.ok(p.turned > 4, `too little to say so: ${p.turned}`)
  const [r, g, b] = p.at(at).rgb
  assert.ok(r > g + 30 && b > g + 80 && r > r0 + 60, `not purple: ${r},${g},${b}`)
  const q = new Painting()
  for (let i = 0; i < 12; i++) q.dab(at, 'mango', brush)
  const before = q.at(at).rgb
  q.dab(at, 'lime', brush)
  assert.deepEqual(q.at(at).rgb, before)
  q.dab({ az: 20, el: 20 }, 'lime', brush)
  assert.equal(q.turned, 0)
})

test('every stroke becomes an animal: wide, tall, round and tiny', () => {
  const s = (w, h) => cloudOf([{ az: 0, el: 10 }, { az: w, el: 10 + h }]).kind
  assert.deepEqual([s(25, 4), s(3, 18), s(14, 12), s(1, 1), cloudOf([{ az: 0, el: 9 }]).kind], ['whale', 'bunny', 'elephant', 'chick', 'chick'])
})

test('a bare sky is mist, not a broken color', () => {
  const p = new Painting()
  assert.ok([...mixOf(0, 0, 0), ...p.average(-40, 40, 0, 30).rgb].every(Number.isFinite))
  assert.equal(p.average(-40, 40, 0, 30).cover, 0)
})

test('a fast flick and small moves leave the same evenly spaced stars', () => {
  const line = steps => {
    const dots = []
    let carry = 0, from = { az: 0, el: 12 }
    for (const az of steps) {
      const to = { az, el: 12 }
      carry = trailDots(from, to, 5, carry, p => dots.push(p.az))
      from = to
    }
    return { dots, carry }
  }
  assert.deepEqual(line([22]), { dots: [5, 10, 15, 20], carry: 2 })
  assert.deepEqual(line([0, 1, 1, 5, 9, 13, 15, 16, 22]), line([22]))
})
