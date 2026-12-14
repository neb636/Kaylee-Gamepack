// Steering can't go back to answering late (steer-check.mjs). Run by `npm run verify` (node --test).
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { scanKnobs } from './knobs-scan.mjs'
import { steerProblems } from './steer-check.mjs'

const knob = (key, value, min, max, unit) => ({ key, value, min, max, unit })
const wheel = (...over) => {
  const byKey = new Map([knob('dead', 0.15, 0, 0.25), knob('curve', 1.3, 1, 2), knob('ease', 0.03, 0, 0.05, 's'), knob('lead', 3, 2, 5, 'm')].map((k) => [k.key, k]))
  for (const k of over) byKey.set(k.key, k)
  return { id: 'w', declaredIn: 'a.ts', line: 1, knobs: [...byKey.values()] }
}

test('the games in the app are inside the limits, and the check sees their steering', () => {
  const groups = scanKnobs()
  assert.deepEqual(steerProblems(groups), [])
  // (Loosen each one and it must be caught, or the scan has stopped reading it.)
  for (const [id, key, spoil] of [['driveSteer', 'ease', { max: 0.6 }], ['wheel', 'lead', { min: 0 }], ['kart', 'snap', { min: 3 }], ['slideSteer', 'ease', { value: 0.08 }], ['nari', 'lead', { min: 0 }], ['bars', 'edge', { min: 2 }], ['jetHelm', 'gain', { min: 1 }], ['canoe', 'dead', { max: 0.5 }], ['whaleHelm', 'turn', { min: 0.4 }]]) {
    const worse = groups.map((g) => (g.id === id ? { ...g, knobs: g.knobs.map((k) => (k.key === key ? { ...k, ...spoil } : k)) } : g))
    assert.equal(steerProblems(worse).length, 1, `${id}.${key}`)
  }
})

test('a wheel without a lead, or with numbers that are not knobs, is caught', () => {
  assert.equal(steerProblems([wheel()], {}).length, 0)
  const g = wheel()
  g.knobs = g.knobs.filter((k) => k.key !== 'lead')
  assert.equal(steerProblems([g], {}).length, 1)
  assert.equal(steerProblems([wheel(knob('ease', undefined, 0, 0.05, 's'))], {}).length, 1)
  assert.equal(steerProblems([], { 'b.ts': 'const w = new FingerWheel()' }).length, 1)
})

test('slow numbers written into a game on the drive control are caught; comments and other files are not', () => {
  const use = "import { Driver } from '../../engine3d/drive'\n"
  assert.equal(steerProblems([], { 'a.ts': `${use}const F = { snap: 6, gain: 4.5 }` }).length, 1)
  assert.equal(steerProblems([], { 'a.ts': `${use}d.feel.gain = 3` }).length, 1)
  assert.equal(steerProblems([], { 'a.ts': `${use}// it was snap: 6\nconst F = { snap: 14 }` }).length, 0)
  assert.equal(steerProblems([], { 'a.ts': 'const F = { snap: 6 }' }).length, 0)
})
