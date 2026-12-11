// The labs' Saves inside DimSum (src/world/labs/bake/): a tuned knob goes back into its `value` literal (the feel lab),
// an edited line into its string in lines.ts and a voice lever into cast.json (the dialogue lab), and nothing else in
// the file moves. Run by `npm run verify` (node --test).
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { pathToFileURL } from 'node:url'
import { patchCast } from '../src/world/labs/bake/cast.ts'
import { bakeKnob, bakeKnobs, findKnob, numberText } from '../src/world/labs/bake/knobs.ts'
import { bakeLine, findLine, readLine, writeLiteral } from '../src/world/labs/bake/lines.ts'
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

// ---------------------------------------------------------------- lines (the dialogue lab's Edit)

const LINES = [
  "import { onDevice } from '../../../sdk/device.ts'",
  'const as = (voice: string) => (text: string) => ({ text, voice })',
  "const luna = as('luna')",
  "const by = (voice: string) => (text: string) => ({ text, voice })",
  'export const L = {',
  "  name: 'Peru',",
  '  // Luna, when the map opens.',
  '  intro: [luna(`Hola! I\'m Luna!`), luna("Let\'s go!")],',
  "  hub: onDevice('Tap a picture.', 'Click a picture.'),",
  "  soon: 'This place opens soon.', // a note at the end",
  '  win: `You did it, ${"x"}.`,',
  "  staff: [by('staff')(`Sawasdee ka!`), by('staff')('Have fun!')],",
  "  obj: { text: 'Hi there.', voice: 'pepa' },",
  "  'quoted-key': { deep: ['zero', \"one\"] },",
  '  spread: [...MORE, \'after\'],',
  '}',
  '',
].join('\n')

test('lines: a plain string, a speaker helper, a curried one and { text } bake in place', () => {
  for (const [key, from, to, after] of [
    ['soon', 'This place opens soon.', 'This opens soon.', "  soon: 'This opens soon.', // a note at the end"],
    ['intro.1', "Let's go!", "Let's fly!", '  intro: [luna(`Hola! I\'m Luna!`), luna("Let\'s fly!")],'],
    ['intro.0', "Hola! I'm Luna!", 'Hola, friend!', '  intro: [luna(`Hola, friend!`), luna("Let\'s go!")],'],
    ['staff.1', 'Have fun!', 'Have a great day!', "  staff: [by('staff')(`Sawasdee ka!`), by('staff')('Have a great day!')],"],
    ['obj', 'Hi there.', 'Hello there.', "  obj: { text: 'Hello there.', voice: 'pepa' },"],
    ['quoted-key.deep.1', 'one', 'uno', "  'quoted-key': { deep: ['zero', \"uno\"] },"],
  ]) {
    assert.equal(readLine(LINES, key), from, key)
    const r = bakeLine(LINES, { key, from, to })
    assert.ok(r.ok && r.changed, `${key}: ${r.message ?? ''}`)
    assert.deepEqual(changedLines(LINES, r.text).map((d) => d.after), [after])
    assert.equal(readLine(r.text, key), to)
  }
})

test("lines: quotes swap when the new words need them, and escapes survive", () => {
  const r = bakeLine(LINES, { key: 'soon', from: 'This place opens soon.', to: "It's opening soon." })
  assert.ok(r.ok && r.text.includes(`soon: "It's opening soon."`))
  assert.equal(writeLiteral(`She said "hi" and it's fine.`, "'"), `'She said "hi" and it\\'s fine.'`)
  assert.equal(writeLiteral('a ${b} \\ c', '`'), '`a \\${b} \\\\ c`')
  const both = bakeLine(LINES, { key: 'soon', from: 'This place opens soon.', to: `"Wow," it's soon.` })
  assert.ok(both.ok)
  assert.equal(readLine(both.text, 'soon'), `"Wow," it's soon.`)
})

test('lines: onDevice, templates, spreads, unknown keys and conflicts are refused; the file is left alone', () => {
  const refused = (key, from, to = 'New words.') => bakeLine(LINES, { key, from, to })
  assert.equal(refused('hub', 'Tap a picture.').reason, 'on-device')
  assert.equal(findLine(LINES, 'hub.touch').reason, 'on-device')
  assert.equal(refused('win', 'You did it, x.').reason, 'template')
  assert.equal(refused('spread.0', 'after').reason, 'spread')
  assert.equal(refused('nope', 'x').reason, 'no-key')
  assert.equal(refused('intro.5', 'x').reason, 'no-key')
  const stale = refused('soon', 'Something older.')
  assert.equal(stale.reason, 'conflict')
  assert.equal(stale.found, 'This place opens soon.')
  // Already says `to`: saved, nothing to write.
  const same = bakeLine(LINES, { key: 'soon', from: 'Older.', to: 'This place opens soon.' })
  assert.ok(same.ok && !same.changed && same.text === LINES)
  assert.equal(findLine('const L = {}', 'a').reason, 'no-root')
})

test("lines: Sparkle never gets a '!', and a line is one line of straight quotes", () => {
  assert.equal(bakeLine(LINES, { key: 'soon', from: 'This place opens soon.', to: 'Soon!' }).reason, 'sparkle-bang')
  assert.ok(bakeLine(LINES, { key: 'intro.1', from: "Let's go!", to: 'Vamos!' }).ok, 'other speakers keep their "!"')
  for (const to of ['', ' padded', 'two\nlines', 'curly ’ quote', 'x'.repeat(401)])
    assert.equal(bakeLine(LINES, { key: 'soon', from: 'This place opens soon.', to }).reason, 'bad-text', JSON.stringify(to.slice(0, 20)))
})

const isLine = (v) => v && typeof v === 'object' && typeof v.text === 'string' && typeof v.voice === 'string'
const flatten = (n, at = []) =>
  typeof n === 'string' ? [{ key: at.join('.'), text: n }] : isLine(n) ? [{ key: at.join('.'), text: n.text }] : Array.isArray(n) ? n.flatMap((v, i) => flatten(v, [...at, String(i)])) : n && typeof n === 'object' ? Object.entries(n).flatMap(([k, v]) => flatten(v, [...at, k])) : []

test('every line in the game is found with its words, or refused for a reason the agent handles', async () => {
  const files = ['src/world/lines.ts', ...readdirSync('src/world/places').map((p) => `src/world/places/${p}/lines.ts`)]
  const reasons = {}
  let baked = 0
  let seen = 0
  for (const file of files) {
    const mod = await import(pathToFileURL(file).href)
    const src = readFileSync(file, 'utf8')
    for (const { key, text } of flatten(mod.L ?? mod.WORLD_LINES)) {
      const found = findLine(src, key)
      if (!found.ok) {
        // In Node, onDevice gives both versions ({ touch, mouse }); a line built by a function or a .map is the agent's.
        assert.ok(['on-device', 'template', 'not-literal', 'spread'].includes(found.reason), `${file}: ${key}: ${found.reason} ${found.message}`)
        reasons[found.reason] = (reasons[found.reason] ?? 0) + 1
        continue
      }
      assert.equal(found.text, text, `${file}: ${key} reads as it says`)
      // Baking walks the whole file again: every third line is plenty (and keeps verify quick).
      if (seen++ % 3) continue
      const to = `${text.replace(/!/g, '.')} Again.`
      const r = bakeLine(src, { key, from: text, to })
      assert.ok(r.ok && r.changed, `${file}: ${key}: ${r.message ?? ''}`)
      assert.equal(changedLines(src, r.text).length, 1, `${file}: ${key} changes one line`)
      assert.equal(readLine(r.text, key), to)
      baked++
    }
  }
  assert.ok(seen > 2500 && baked > 800, `found ${seen}, baked ${baked} lines (refused: ${JSON.stringify(reasons)})`)
})

// ---------------------------------------------------------------- cast.json (the dialogue lab's levers)

const CASTS = ['src/sdk/cast.json', ...readdirSync('src/world/places').flatMap((p) => (readdirSync(`src/world/places/${p}`).includes('cast.json') ? [`src/world/places/${p}/cast.json`] : []))]

test('every speaker in every cast.json: a lever changes its one line (or adds or takes out one), the rest keeps its formatting', () => {
  let n = 0
  for (const file of CASTS) {
    const text = readFileSync(file, 'utf8')
    for (const [id, s] of Object.entries(JSON.parse(text).speakers)) {
      const to = (s.pitch ?? 0) + 0.5
      const r = patchCast(text, id, { pitch: to }, { pitch: s.pitch ?? null })
      assert.ok(r.ok && r.changed, `${file} ${id}: ${r.message ?? ''}`)
      if (s.pitch === undefined) assert.equal(r.text.split('\n').length, text.split('\n').length + 1, `${file} ${id}: one line added`)
      else assert.deepEqual(changedLines(text, r.text).map((d) => d.after.trim().replace(/,$/, '')), [`"pitch": ${to}`], `${file} ${id}`)
      assert.equal(JSON.parse(r.text).speakers[id].pitch, to)
      const back = patchCast(r.text, id, { pitch: s.pitch ?? null })
      assert.ok(back.ok && back.text === text, `${file} ${id}: and back again`)
      n++
    }
  }
  assert.ok(n > 80, `patched ${n} speakers`)
})

test('cast: a lever changes its one line, null takes it out, a new one goes at the end', () => {
  const peru = readFileSync('src/world/places/peru/cast.json', 'utf8')
  const luna = JSON.parse(peru).speakers.luna
  const pitch = patchCast(peru, 'luna', { pitch: luna.pitch + 0.5 }, { pitch: luna.pitch })
  assert.ok(pitch.ok && pitch.changed)
  assert.deepEqual(changedLines(peru, pitch.text).map((d) => d.after.trim()), [`"pitch": ${luna.pitch + 0.5},`])
  const out = patchCast(peru, 'luna', { pitch: null }, { pitch: luna.pitch })
  assert.ok(out.ok && !('pitch' in JSON.parse(out.text).speakers.luna))
  assert.equal(out.text.split('\n').length, peru.split('\n').length - 1)
  // The last member out: the comma before it goes too.
  const last = Object.keys(luna).at(-1)
  const cut = patchCast(peru, 'luna', { [last]: null })
  assert.ok(cut.ok && JSON.parse(cut.text).speakers.luna[last] === undefined)
  const speed = patchCast(peru, 'luna', { speed: 1.1 })
  assert.ok(speed.ok)
  assert.deepEqual(Object.keys(JSON.parse(speed.text).speakers.luna).slice(-1), ['speed'])
  const same = patchCast(peru, 'luna', { pitch: luna.pitch })
  assert.ok(same.ok && !same.changed && same.text === peru)
})

test('cast: a stale lever, an unknown speaker, a lever the lab does not write and a wild value are refused', () => {
  const peru = readFileSync('src/world/places/peru/cast.json', 'utf8')
  const luna = JSON.parse(peru).speakers.luna
  assert.equal(patchCast(peru, 'luna', { pitch: 1.5 }, { pitch: luna.pitch + 3 }).reason, 'conflict')
  assert.equal(patchCast(peru, 'nobody', { pitch: 1 }).reason, 'no-speaker')
  assert.equal(patchCast(peru, 'toString', { pitch: 1 }).reason, 'no-speaker')
  assert.equal(patchCast(peru, 'luna', { voice: 'alloy' }).reason, 'bad-value')
  assert.equal(patchCast(peru, 'luna', { pitch: 40 }).reason, 'bad-value')
  assert.equal(patchCast(peru, 'luna', { speed: 0 }).reason, 'bad-value')
  assert.equal(patchCast(peru, 'luna', { instructions: '' }).reason, 'bad-value')
  assert.equal(patchCast('{ nope', 'luna', { pitch: 1 }).reason, 'not-json')
})

test("the lab's place lists match the folders and tasks.json (a new country needs all three)", async () => {
  const { VOICE_PLACES, CAST_PLACES } = await import('../src/world/labs/bridge/protocol.ts')
  const places = readdirSync('src/world/places', { withFileTypes: true }).filter((e) => e.isDirectory() && readdirSync(`src/world/places/${e.name}`).includes('lines.ts')).map((e) => e.name)
  assert.deepEqual([...VOICE_PLACES].sort(), ['shell', 'world', ...places].sort(), 'VOICE_PLACES in src/world/labs/bridge/protocol.ts')
  const tasks = JSON.parse(readFileSync('.dimsum/tasks.json', 'utf8')).tasks
  for (const id of ['voice.plan', 'voice.record']) assert.deepEqual([...tasks[id].args.place.enum].sort(), [...VOICE_PLACES].sort(), `${id}'s place enum in .dimsum/tasks.json`)
  for (const place of CAST_PLACES) if (place !== 'sdk') assert.ok(places.includes(place), `${place} in CAST_PLACES`)
})

// ── M4: the Changes drawer's diff, and knobs declared again after their file changed ──

test("changes: the drawer's line diff keeps a few lines around each change, and splits far-apart changes", async () => {
  const { lineDiff, isBinaryPath } = await import('../.dimsum/extensions/lab/diff.ts')
  const before = Array.from({ length: 40 }, (_, i) => `line ${i + 1}`).join('\n') + '\n'
  const after = before.replace('line 5\n', 'line five\n').replace('line 30\n', 'line 30\nnew line\n')
  const d = lineDiff(before, after)
  assert.equal(d.added, 2)
  assert.equal(d.removed, 1)
  assert.equal(d.hunks.length, 2, 'two changes far apart are two hunks')
  const [first, second] = d.hunks
  assert.deepEqual(first.filter((l) => l.kind !== ' ').map((l) => `${l.kind}${l.text}@${l.a ?? l.b}`), ['-line 5@5', '+line five@5'])
  assert.equal(first[0].text, 'line 2', 'three lines of context before')
  assert.deepEqual(second.filter((l) => l.kind !== ' ').map((l) => `${l.kind}${l.text}@${l.b}`), ['+new line@31'])
  assert.deepEqual(lineDiff('same\n', 'same\n').hunks, [])
  assert.deepEqual(lineDiff('', 'new\n').hunks[0].filter((l) => l.kind !== ' ').map((l) => l.kind + l.text), ['+new'], 'a new file: its lines added')
  // An agent's real edit: one knob in slide.ts.
  const edited = slide.replace(/(slide: \{ value: )[\d.]+/, '$17')
  const k = lineDiff(slide, edited)
  assert.equal(k.hunks.length, 1)
  assert.deepEqual([k.added, k.removed], [1, 1])
  assert.ok(isBinaryPath('src/world/places/peru/voice/x.mp3') && isBinaryPath('public/models/dad.glb') && !isBinaryPath(SLIDE))
})

test("knobs: declared again after the file changed, an untouched knob takes the file's number and a tuned one keeps yours", async () => {
  globalThis.location ??= { hash: '' }
  const { knobs, feelLab } = await import('../src/world/kit/knobs.ts')
  const FILE = 'src/world/places/qa/activities/test/test.ts'
  const spec = (slide, reach) => ({ slide: { value: slide, min: 1, max: 12, step: 0.1, label: 'Slide' }, reach: { value: reach, min: 0, max: 3, step: 0.1, label: 'Reach' } })
  const live = knobs('qaRedeclare', 'QA', FILE, spec(6.5, 1.2))
  feelLab.set('qaRedeclare', 'reach', 1.5)
  // An agent sets slide to 7 and reach to 2 in the file: the hot update declares the group again.
  const again = knobs('qaRedeclare', 'QA', FILE, spec(7, 2))
  assert.equal(again, live, 'the game keeps reading the same values object')
  assert.equal(again.slide, 7, 'an untouched knob follows the file')
  assert.equal(again.reach, 1.5, 'a tuned knob keeps the number you tuned')
  // Undo puts the file back: still follows it.
  assert.equal(knobs('qaRedeclare', 'QA', FILE, spec(6.5, 1.2)).slide, 6.5)
})

// ── M5: Dad's colors, and the tasks the lab runs ──

test("colors: dad-colors.json takes the families changed, refuses one changed since, and stays 2-space JSON", async () => {
  const { patchDadColors } = await import('../src/world/labs/bake/colors.ts')
  const { DAD_COLORS_FILE, DAD_FAMILIES } = await import('../src/world/labs/bridge/protocol.ts')
  const text = readFileSync(DAD_COLORS_FILE, 'utf8')
  const file = JSON.parse(text)
  assert.deepEqual(Object.keys(file), [...DAD_FAMILIES], 'every family, in order')
  const same = patchDadColors(text, { to: { shirt: file.shirt }, from: { shirt: file.shirt } })
  assert.ok(same.ok && !same.changed && same.text === text, 'the file as it is: nothing to write (and the file is what the patch writes)')
  const pink = patchDadColors(text, { to: { shirt: '#ff9ec8' }, from: { shirt: file.shirt } })
  assert.ok(pink.ok && pink.changed)
  assert.deepEqual(changedLines(text, pink.text).map((l) => l.after.trim()), ['"shirt": "#FF9EC8",'])
  const stale = patchDadColors(text, { to: { shirt: '#FF9EC8' }, from: { shirt: '#000000' } })
  assert.ok(!stale.ok && stale.reason === 'changed', 'a family changed since the lab read it is refused')
  assert.ok(!patchDadColors('{ not json', { to: { mint: '#FFFFFF' }, from: {} }).ok)
})

test("tasks: what the lab runs is declared, verify and the build-backed tasks are the ones it keeps apart, dad.texture reads dad-colors.json", async () => {
  const { RUN_TASKS, BUILDS, VERIFY, DAD_COLORS_FILE } = await import('../src/world/labs/bridge/protocol.ts')
  const tasks = JSON.parse(readFileSync('.dimsum/tasks.json', 'utf8')).tasks
  for (const id of [...RUN_TASKS, ...BUILDS, VERIFY]) assert.ok(tasks[id], `${id} in .dimsum/tasks.json`)
  for (const id of BUILDS) if (id !== 'build') assert.deepEqual(tasks[id].before, ['build'], `${id} builds first`)
  assert.deepEqual(tasks[VERIFY].command, ['npm', 'run', 'verify'])
  assert.ok(tasks['dad.texture'].command.includes(`--colors=${DAD_COLORS_FILE}`))
  assert.ok(!tasks['dad.texture'].secrets && !tasks['dad.texture'].confirm, 'recoloring is free: no secrets, no confirm')
  for (const id of BUILDS) assert.ok(!tasks[id].secrets, `${id} gets no secrets`)
  // DimSum's schema is strict: one unknown key (an array item's maxLength) and no task loads, the dev server included.
  for (const [id, t] of Object.entries(tasks))
    for (const [name, arg] of Object.entries(t.args ?? {}))
      if (arg.type === 'array') assert.deepEqual(Object.keys(arg.items).filter((k) => !['type', 'pattern', 'enum'].includes(k)), [], `${id}.${name}: an array item takes only type, pattern, enum`)
})

test("ipad: the QR opens this exact view, on this Mac's network or on the PR's preview; none for a closed PR", async () => {
  const { lanLink, previewLink, notInPreview } = await import('../.dimsum/extensions/lab/ipad.ts')
  const path = '/#/world/peru/river?feel=1&feel.river.speed=1.4'
  assert.equal(lanLink('http://192.168.1.20:5173/', path), `http://192.168.1.20:5173${path}`)
  assert.equal(lanLink(undefined, path), undefined)
  const review = { provider: 'github', number: 747, state: 'open', url: 'https://github.com/neb636/Kaylee-Gamepack/pull/747' }
  assert.equal(previewLink(review, path), `https://neb636.github.io/Kaylee-Gamepack/pr-preview/pr-747/${path.slice(1)}`)
  assert.equal(previewLink({ ...review, state: 'draft' }, '/?x=1#/world/lab'), 'https://neb636.github.io/Kaylee-Gamepack/pr-preview/pr-747/?x=1#/world/lab', 'a query before the hash is kept')
  assert.equal(previewLink({ ...review, url: 'https://github.com/Neb636/Kaylee-Gamepack/pull/747' }, '/#/world/lab'), 'https://neb636.github.io/Kaylee-Gamepack/pr-preview/pr-747/#/world/lab', "Pages' host is lower case")
  for (const state of ['merged', 'closed']) assert.equal(previewLink({ ...review, state }, path), undefined, `a ${state} PR has no preview`)
  assert.equal(previewLink(undefined, path), undefined)
  assert.equal(previewLink({ ...review, provider: 'gitlab' }, path), undefined)
  assert.equal(previewLink({ ...review, number: 12 }, path), undefined, 'the URL and the number must agree')
  assert.equal(previewLink({ ...review, url: 'https://evil.example/neb636/Kaylee-Gamepack/pull/747' }, path), undefined)
  assert.equal(notInPreview({ ahead: 0, changes: [], upstream: 'origin/x' }), undefined)
  assert.equal(notInPreview({ ahead: 2, changes: [{}], upstream: 'origin/x' }), "Not in it yet: 2 commits aren't pushed, and changes aren't committed.")
  assert.equal(notInPreview({ ahead: 0, changes: [] }), "Not in it yet: this branch isn't pushed.")
})

test('labs/ui: the kit imports only React and itself (DimSum bundles it into the lab extension)', () => {
  const dir = new URL('../src/world/labs/ui/', import.meta.url)
  const own = readdirSync(dir).map((f) => `./${f.replace(/\.\w+$/, '')}`)
  for (const file of readdirSync(dir).filter((f) => /\.tsx?$/.test(f))) {
    const text = readFileSync(new URL(file, dir), 'utf8')
    for (const [, from] of text.matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)) {
      assert.ok(from === 'react' || own.includes(from), `${file} imports ${from}`)
    }
  }
  assert.doesNotMatch(readFileSync(new URL('ui.css', dir), 'utf8'), /@import|url\(/, 'ui.css stands alone: DimSum mounts it as text')
})
