// The feel lab's Save inside DimSum (src/world/labs/bake/knobs.ts): a tuned knob goes back into its `value` literal and
// nothing else in the file moves. Run by `npm run verify` (node --test).
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { bakeKnob, bakeKnobs, findKnob, numberText } from '../src/world/labs/bake/knobs.ts'
import { scanKnobs } from './knobs-scan.mjs'

const SLIDE = 'src/world/places/poles/activities/slide/slide.ts'
const slide = readFileSync(SLIDE, 'utf8')

/** The lines that differ between two texts (same line count). */
function changedLines(a, b) {
  const x = a.split('\n')
  const y = b.split('\n')
  assert.equal(x.length, y.length, 'a bake never adds or removes lines')
  return x.flatMap((line, i) => (line === y[i] ? [] : [{ line: i + 1, before: line, after: y[i] }]))
}

/** A knob's number in slide.ts as it is now: the tests follow the source, so a Save from the lab never breaks them. */
const now = (group, key) => {
  const k = findKnob(slide, group, key)
  assert.ok(k.ok, `${group}.${key}: ${k.message}`)
  return k.value
}

test('slide.ts: each `slide:` and `speed:` bakes into its own group (one key name, three groups)', () => {
  // `slide` is a key of slideSteer and of swim, and a group of its own; `speed` is a key of slide and of swim.
  for (const [group, key] of [
    ['slideSteer', 'slide'],
    ['swim', 'slide'],
    ['slide', 'speed'],
    ['swim', 'speed'],
  ]) {
    const from = now(group, key)
    const to = Number(numberText(from + 0.7))
    const r = bakeKnob(slide, group, key, from, to)
    assert.ok(r.ok && r.changed, `${group}.${key}: ${r.message ?? ''}`)
    const diff = changedLines(slide, r.text)
    assert.equal(diff.length, 1, `${group}.${key} changes one line`)
    assert.match(diff[0].before, new RegExp(`^\\s*${key}: \\{ value: ${from},`))
    assert.equal(diff[0].after, diff[0].before.replace(`value: ${from},`, `value: ${numberText(to)},`))
    // That line is inside the group's own knobs() call.
    const call = slide.indexOf(`knobs('${group}'`)
    const next = slide.indexOf('knobs(', call + 1)
    const at = slide.split('\n').slice(0, diff[0].line - 1).join('\n').length
    assert.ok(at > call && (next < 0 || at < next), `${group}.${key} edits its own group`)
    const again = findKnob(r.text, group, key)
    assert.ok(again.ok && again.value === to)
  }
})

test('a literal that is neither from nor to is refused, and the file is left alone', () => {
  const slideNow = now('swim', 'slide')
  const leapNow = now('swim', 'leap')
  const stale = slideNow - 0.5
  const r = bakeKnob(slide, 'swim', 'slide', stale, slideNow + 1)
  assert.equal(r.ok, false)
  assert.equal(r.reason, 'conflict')
  assert.equal(r.found, slideNow)
  const all = bakeKnobs(slide, [
    { file: SLIDE, group: 'swim', key: 'slide', from: stale, to: slideNow + 1 },
    { file: SLIDE, group: 'swim', key: 'leap', from: leapNow, to: leapNow + 0.5 },
  ])
  assert.deepEqual(all.saved.map((e) => e.key), ['leap'])
  assert.deepEqual(all.refused.map((e) => [e.key, e.reason, e.found]), [['slide', 'conflict', slideNow]])
  assert.equal(changedLines(slide, all.text).length, 1)
})

test('already at `to`: saved, nothing to write', () => {
  const v = now('swim', 'slide')
  const r = bakeKnob(slide, 'swim', 'slide', v - 1, v)
  assert.ok(r.ok && !r.changed && r.text === slide)
  assert.equal(bakeKnobs(slide, [{ file: SLIDE, group: 'swim', key: 'slide', from: v - 1, to: v }]).text, undefined)
})

test('unknown groups and keys, map cameras and expressions are refused', () => {
  assert.equal(bakeKnob(slide, 'nope', 'slide', 1, 2).reason, 'no-group')
  assert.equal(bakeKnob(slide, 'swim', 'nope', 1, 2).reason, 'no-key')
  const map = "const CAM = mapCamKnobs('krabiMap', 'Map camera', FILE, { yaw: 4 })\n"
  assert.equal(bakeKnob(map, 'krabiMap', 'yaw', 4, 6).reason, 'no-group')
  assert.match(bakeKnob(map, 'krabiMap', 'yaw', 4, 6).message, /map camera/)
  const expr = "const K = knobs('g', 'G', FILE, { a: { value: BASE * 2, min: 0, max: 9, label: 'A' } })\n"
  assert.equal(bakeKnob(expr, 'g', 'a', 2, 3).reason, 'not-literal')
  assert.equal(bakeKnob(slide, 'swim', 'slide', 5.5, Number.NaN).reason, 'not-literal')
})

test('const ids and specs, quoted keys, negative numbers, comments and strings with brackets', () => {
  const src = [
    "// knobs('g', 'not this one', FILE, { a: { value: 1 } })",
    "const ID = 'g'",
    'const SPECS = {',
    "  // a: { value: 9 } in a comment, and a string with a brace: '{'",
    "  'a': { value: -0.5, min: -2, max: 2, label: 'A, with a comma (and brackets) {' },",
    "  b: { min: 0, max: 1, value: .25, label: 'B' },",
    '}',
    "export const K = knobs(ID, 'G', FILE, SPECS, { sections: ['x'] })",
    '',
  ].join('\n')
  const a = bakeKnob(src, 'g', 'a', -0.5, -1.25)
  assert.ok(a.ok && a.changed)
  assert.deepEqual(changedLines(src, a.text).map((d) => d.after.trim().slice(0, 23)), ["'a': { value: -1.25, mi"])
  const b = bakeKnob(src, 'g', 'b', 0.25, 0.1 + 0.2)
  assert.ok(b.ok && b.text.includes('value: 0.3,'))
})

test('numbers read as they would be written', () => {
  assert.equal(numberText(0.1 + 0.2), '0.3')
  assert.equal(numberText(12), '12')
  assert.equal(numberText(-0.05), '-0.05')
})

test('every knob in the game can be found and baked', () => {
  let n = 0
  for (const g of scanKnobs()) {
    if (!g.knobs.length) continue // map cameras: their numbers come from the call site
    const src = readFileSync(g.declaredIn, 'utf8')
    for (const { key } of g.knobs) {
      const k = findKnob(src, g.id, key)
      assert.ok(k.ok, `${g.declaredIn}: ${g.id}.${key}: ${k.message}`)
      const r = bakeKnob(src, g.id, key, k.value, k.value + 1)
      assert.ok(r.ok && r.changed)
      assert.equal(changedLines(src, r.text).length, 1, `${g.id}.${key} changes one line`)
      assert.equal(findKnob(r.text, g.id, key).value, Number(numberText(k.value + 1)))
      n++
    }
  }
  assert.ok(n > 300, `found ${n} knobs`)
})
