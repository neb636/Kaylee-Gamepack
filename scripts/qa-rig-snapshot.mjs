// A fingerprint of every code-built 3D character, to prove that a change to the shared rig (engine3d/characters/)
// moved nothing. It builds every Look in the character lab's catalog, plus each kind of animal in every outfit, hat and
// mouth, and hashes each one's meshes, pivots and moving parts (an expression, a wave, an open beak or mouth).
//
//   node scripts/qa-rig-snapshot.mjs --write=before.json     (on the code as it was)
//   node scripts/qa-rig-snapshot.mjs --compare=before.json   (after the change: lists who differs, and where)
//   --only=tiger checks just the characters whose id has that in it (the whole cast takes about two minutes).
//
// No browser: Vite loads the game's modules into Node. The modelled Kaylee, Mom and Dad are GLBs and aren't covered.
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1]

// The game's modules expect a page: give them the little of one they touch while loading.
const nothing = new Proxy(function () {}, { get: (_, key) => (key === Symbol.toPrimitive ? () => '' : nothing), apply: () => nothing, construct: () => nothing })
const page = { location: { hash: '', search: '', href: 'http://localhost/', pathname: '/', origin: 'http://localhost' }, addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }), devicePixelRatio: 1, innerWidth: 1024, innerHeight: 768 }
for (const [key, value] of Object.entries({ ...page, window: globalThis, document: nothing, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} } })) {
  if (!(key in globalThis)) globalThis[key] = value
}

const server = await createServer({ server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } })
const load = (path) => server.ssrLoadModule(path)

const { CAST } = await load('/src/world/places/thailand/lab/catalog.ts')
const { buildAnimal } = await load('/src/world/engine3d/characters/animal.ts')
const { Bag } = await load('/src/world/engine3d/dispose.ts')
const { Expressions } = await load('/src/world/engine3d/characters/expressions.ts')
const { stride } = await load('/src/world/engine3d/characters/gait.ts')

// Random blinks and glances would differ from run to run.
let seed = 1
const random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32)
Math.random = random

const n = (v) => (Math.abs(v) < 5e-10 ? 0 : v).toFixed(9)

/** Every node under `root`: where it is, and what it draws. */
function tree(root, withGeometry) {
  const out = []
  const walk = (o, path) => {
    const at = [...o.position.toArray(), ...o.quaternion.toArray(), ...o.scale.toArray()].map(n).join(',')
    let line = `${path} ${o.type}${o.name ? ` "${o.name}"` : ''} ${o.visible ? '' : 'hidden '}${at}`
    if (withGeometry && o.geometry) {
      const h = createHash('sha1')
      const g = o.geometry
      for (const key of Object.keys(g.attributes).sort()) {
        const a = g.attributes[key].array
        h.update(key).update(new Uint8Array(a.buffer, a.byteOffset, a.byteLength))
      }
      if (g.index) h.update(new Uint8Array(g.index.array.buffer, g.index.array.byteOffset, g.index.array.byteLength))
      line += ` geo:${g.attributes.position.count}:${h.digest('hex').slice(0, 12)}`
    }
    out.push(line)
    o.children.forEach((c, i) => walk(c, `${path}/${i}`))
  }
  walk(root, '')
  return out
}

function fingerprint(look) {
  seed = 1
  const bag = new Bag()
  let rig
  try {
    rig = buildAnimal(look, bag)
  } catch (e) {
    return [`throws: ${e.message}`]
  }
  const lines = tree(rig.root, true)
  const { height, radius, open, walkStyle, armLiftScale, face } = rig
  lines.push('rig ' + JSON.stringify({ height: n(height), radius: n(radius), open, walkStyle, armLiftScale, face: [face.R, face.headY, ...face.mouth].map(n), has: ['muzzle', 'lips', 'expression', 'speech', 'wave', 'beak', 'act', 'legL', 'legR', 'tail', 'mane', 'phone'].filter((k) => rig[k]) }))
  // The moving parts: each leaves the rig posed, and the poses are part of the fingerprint.
  const step = (name, play) => {
    try {
      play()
      lines.push(`-- ${name}`, ...tree(rig.root, false))
    } catch (e) {
      lines.push(`-- ${name} throws: ${e.message}`)
    }
  }
  step('voice', () => {
    rig.expression?.(0.7)
    rig.beak?.open(0.6)
    rig.speech?.update(1 / 60, 0.7, 0.3)
  })
  step('wave', () => rig.wave?.(0.3))
  step('delighted', () => {
    const acting = new Expressions(rig)
    acting.set('delighted', 1)
    for (let i = 0; i < 40; i++) acting.update(1 / 60, 0.5, 0.7)
  })
  step('walk', () => {
    for (let i = 0; i < 45; i++) stride(rig, 1 / 60, 1.2)
  })
  bag.dispose()
  return lines
}

// Everyone in the lab, then one of each kind of animal dressed every way the rig knows.
const looks = new Map()
for (const entry of CAST) if (entry.look) looks.set(entry.id, entry.look)
// (The family's unicorns are models in the game, but their looks still build, and wardrobes are cut from Kaylee's.)
const { LOOKS } = await load('/src/world/places/thailand/characters/looks.ts')
for (const [id, look] of Object.entries(LOOKS)) if (!looks.has(id)) looks.set(`look ${id}`, look)
const kinds = new Map()
// Both builds of an animal that has two (`sculpted`), whoever happens to be in the cast.
for (const look of [...looks.values()]) for (const sculpted of [true, false]) if (look.sculpted !== sculpted) looks.set(`${look.species} sculpted ${sculpted} (${look.height})`, { ...look, sculpted })
for (const look of looks.values()) {
  const kind = `${look.species}${look.sculpted === undefined ? '' : look.sculpted ? '+sculpted' : '-sculpted'}`
  if (!kinds.has(kind)) kinds.set(kind, look)
}
const OUTFITS = [undefined, { kind: 'tee', color: '#FF8FB8' }, { kind: 'shirt', color: '#8FC9F5' }, { kind: 'shirt', color: '#8FC9F5', print: ['#FF6FAE', '#FFC83D'] }, { kind: 'polo', color: '#B9A6F5', shorts: '#5D8FD6' }, { kind: 'blouse', color: '#FFFFFF' }, { kind: 'blouse', color: '#FFFFFF', lace: '#FF9CC8' }, { kind: 'dress', color: '#FF8FB8' }]
const EXTRAS = ['lids', 'pakama', 'cane', 'mailbag', 'bun', 'glasses', 'moustache', 'cap', 'officer-cap', 'round-glasses', 'scarf', 'bib', 'pigtails', 'tuft', 'phone', 'eye-ring', 'sunhat', 'spare-hat', 'sunglasses', 'floaties', 'scrubs', 'scrub-cap', 'apron', 'chef-hat', 'smock', 'gloves', 'mongkhon']
for (const [kind, base] of kinds) {
  const bare = { ...base, outfit: undefined, extras: undefined }
  OUTFITS.forEach((outfit, i) => looks.set(`${kind} outfit ${i}`, { ...bare, outfit }))
  for (const extra of EXTRAS) looks.set(`${kind} ${extra}`, { ...bare, extras: [extra] })
  for (const extra of ['cap', 'sunhat', 'apron']) looks.set(`${kind} tee+${extra}`, { ...bare, outfit: OUTFITS[1], extras: [extra] })
  looks.set(`${kind} open`, { ...bare, open: true })
  looks.set(`${kind} shut`, { ...bare, open: false, smile: undefined })
  looks.set(`${kind} teeth`, { ...bare, smile: 'teeth' })
  looks.set(`${kind} lashes chubby`, { ...bare, lashes: true, chub: 1.25 })
  looks.set(`${kind} hairdo`, { ...bare, hairdo: 'long' })
}

const only = arg('only')
const now = {}
const detail = {}
for (const [id, look] of looks) {
  if (only && !id.includes(only)) continue
  const lines = fingerprint(look)
  detail[id] = lines
  now[id] = createHash('sha1').update(lines.join('\n')).digest('hex').slice(0, 16)
}
await server.close()

const thrown = Object.entries(detail).filter(([, l]) => l[0].startsWith('throws'))
console.log(`${Object.keys(now).length} characters fingerprinted (${kinds.size} kinds of animal), ${thrown.length} that don't build`)

const write = arg('write')
if (write) writeFileSync(write, JSON.stringify({ now, detail }))
const compare = arg('compare')
if (compare) {
  const before = JSON.parse(readFileSync(compare, 'utf8'))
  const ids = [...new Set([...Object.keys(before.now), ...Object.keys(now)])].filter((id) => !only || id.includes(only))
  const changed = ids.filter((id) => before.now[id] !== now[id])
  for (const id of changed.slice(0, 40)) {
    const a = before.detail[id] ?? []
    const b = detail[id] ?? []
    const at = a.findIndex((line, i) => line !== b[i])
    const i = at < 0 ? a.length : at
    console.log(`\n${id}: line ${i} of ${a.length} (now ${b.length})\n  was ${a[i]?.slice(0, 230)}\n  now ${b[i]?.slice(0, 230)}`)
  }
  console.log(changed.length ? `\n${changed.length} of ${ids.length} differ` : `All ${ids.length} match`)
  process.exit(changed.length ? 1 : 0)
}
process.exit(0)
