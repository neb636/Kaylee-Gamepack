// Finds surfaces that flicker (z-fighting) before the user does: opens every 3D section of the built game and lists
// differently colored faces lying in the same plane, over each other, where they can be seen (lib/level-faces.mjs).
// Still screenshots can't show this: it only flickers when the camera moves.
//
//   npm run build && node scripts/qa-flicker.mjs     the 3D activities this branch changes (about a minute for one)
//   --routes=sea-house,thailand/hub                  the sections whose name has one of these
//   --all                                            every 3D section (many minutes: run it in the background)
//   [--hashes='#/world/a|#/world/b'] [--wait=1500] [--parallel=1..3] [--pictures=40] [--chromium] [--strict]
//
// Shared code (engine3d/, a country's characters) belongs to no activity: name the places that use it. Writes qa-output/flicker/: summary.md (each
// clash once, with the two colors, where, and how big), report.json, and sheet-<n>.jpg: a close-up of each, with the spot
// ringed. "On screen" ones are in the game camera's view right now; the rest need her to walk or the camera to turn.
// `--strict` exits 1 when anything is found. The rule and the fix: docs/3d.md, "Nothing level with anything else".
import { execFileSync } from 'node:child_process'
import { existsSync, globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { availableParallelism, loadavg } from 'node:os'
import path from 'node:path'
import sharp from 'sharp'
import { levelFaces } from './lib/level-faces.mjs'
import { args, device, flag, launch, openApp, out, root, serve, skip } from './qa-lib.mjs'
import { loadWorld, worldLink } from './world-registry.mjs'

const WAIT = Number(flag('wait')) || 1500
// Two or three pages at once; one when the Mac is already busy, where more would only time each other out.
const PARALLEL = Number(flag('parallel')) || (loadavg()[0] > availableParallelism() * 1.5 ? 1 : 3)
const PICTURES = Number(flag('pictures') ?? 40)
const routes = flag('routes')?.split(',')
const dir = path.join(out, 'flicker')

const git = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean)
const imports = new Map()
/** The repo files a file imports (types don't count). */
function importsOf(file) {
  if (!imports.has(file)) {
    const code = readFileSync(path.join(root, file), 'utf8')
    const from = [...code.matchAll(/^\s*(?:import|export)\s+(?!type\b)[^'"]*?from\s*['"](\.[^'"]+)['"]|\bimport\(\s*['"](\.[^'"]+)['"]/gm)].map((m) => path.join(path.dirname(file), m[1] ?? m[2]))
    imports.set(file, from.flatMap((f) => [f, `${f}.tsx`, `${f}.ts`, `${f}/index.tsx`, `${f}/index.ts`].find((x) => /\.tsx?$/.test(x) && existsSync(path.join(root, x))) ?? []))
  }
  return imports.get(file)
}
/** Whether the code in these folders puts a 3D world on screen: it, or something it imports, imports View3D. */
function draws3D(...folders) {
  const seen = new Set(folders.flatMap((f) => globSync(`${f}**/*.{ts,tsx}`, { cwd: root })))
  for (const file of seen) {
    if (file === 'src/world/engine3d/View3D.tsx') return true
    for (const f of importsOf(file)) seen.add(f)
  }
  return false
}
const world = await loadWorld()
/** Whether a link is known to open a 2D section, so no 3D world is fine there. Anywhere else, none coming up is a failure. */
function is2D(hash) {
  const [, place, activity = 'hub'] = hash.match(/^#\/world\/([^/?]+)(?:\/([^/?]+))?/) ?? []
  const file = world.find((p) => p.id === place)?.defs.find((d) => d.activity === activity)?.file
  if (!file) return false
  // (A lone Party.sections.ts, with no folder of its own, is a 2D card. A story's code is beside the activities: places/canada/story/.)
  return path.basename(file) !== 'sections.ts' || !draws3D(`${path.dirname(file)}/`, `src/world/places/${place}/${activity}/`)
}

let list
if (flag('hashes')) list = flag('hashes').split('|').map((hash) => ({ name: hash.replace(/^#\/world\//, ''), hash }))
else {
  const places = world.filter((p) => draws3D(`src/world/places/${p.id}/`))
  list = places.flatMap((p) => p.defs.flatMap((d) => d.sections.map((s) => ({ name: `${p.id}/${d.activity}/${s.id}`, folder: path.dirname(d.file) + '/', hash: worldLink(p.id, d.activity, s.id, d.activity === 'party' ? { stamps: 'all' } : {}) }))))
  if (routes) list = list.filter((s) => routes.some((r) => s.name.includes(r)))
  else if (!args.includes('--all')) {
    const changed = [...git('diff', '--name-only', git('merge-base', 'origin/main', 'HEAD')[0]), ...git('ls-files', '--others', '--exclude-standard')]
    list = list.filter((s) => changed.some((f) => f.startsWith(s.folder)))
    if (!list.length) {
      console.log('This branch changes no 3D activity. Name one with --routes=, or --all.')
      process.exit(0)
    }
  }
}
if (!list.length) {
  console.error(`No 3D section matches --routes=${routes}.`)
  process.exit(1)
}
rmSync(dir, { recursive: true, force: true })
mkdirSync(dir, { recursive: true })

/** In the page: the clashes now, with what tells the same one apart from another in the next section. */
const look = `(() => {
  const v = window.__kaylee3d
  if (!v) return null
  ${levelFaces}
  v.scene.updateMatrixWorld(true)
  v.camera.updateMatrixWorld(true)
  return levelFaces(v.scene, v.camera)
})()`

/** In the page: a close-up of one, from the side it's seen from. */
function closeUp({ at, normal, span }) {
  const { scene, camera, renderer, render } = window.__kaylee3d
  const V = scene.position.constructor
  const p = new V(...at)
  const n = new V(...normal)
  const cam = camera.clone()
  cam.fov = 35
  cam.near = 0.02
  cam.updateProjectionMatrix()
  // Off to one side a little, and above: square on, two colors are hard to place.
  const side = new V(0, 1, 0).cross(n)
  if (side.lengthSq() < 0.01) side.set(1, 0, 0)
  const from = n.clone().addScaledVector(side.normalize(), 0.45).add(new V(0, Math.abs(n.y) > 0.9 ? 0 : 0.3, Math.abs(n.y) > 0.9 ? 0.6 : 0)).normalize()
  cam.position.copy(p).addScaledVector(from, Math.min(3, Math.max(0.5, span * 4)))
  cam.up.set(0, 1, 0)
  cam.lookAt(p)
  cam.updateMatrixWorld(true)
  renderer.render(scene, cam)
  const url = renderer.domElement.toDataURL('image/jpeg', 0.85)
  render()
  return url
}

const report = []
let pictures = 0
const clashes = new Map() // one for each pair of colors in an activity, with every spot it's at
const { base, stop } = await serve(Number(flag('port')) || 4360)
let browser
try {
  browser = await launch()
  const queue = [...list]
  const worker = async () => {
    const ctx = await device(browser, { width: 1180, height: 820 }, { deviceScaleFactor: 1 })
    const page = await ctx.newPage()
    await openApp(page, base)
    for (let s = queue.shift(); s; s = queue.shift()) {
      const row = s.row ?? { name: s.name, hash: s.hash }
      if (!s.row) report.push(row)
      try {
        await page.goto(`${base}#/blank`)
        await page.goto(`${base}${s.hash}`)
        await page.getByRole('button', { name: /let's play/i }).click({ timeout: 700 }).catch(() => {})
        // A 2D section never has one. A 3D one may only be slow, so it gets a second, longer go at the end; then it has failed.
        if (!(await page.waitForFunction(() => !!window.__kaylee3d, null, { timeout: s.row ? 20000 : 6000 }).catch(() => null))) {
          if (is2D(s.hash)) row.flat = true
          else if (s.row) throw new Error('no 3D world came up')
          else queue.push({ ...s, row })
          continue
        }
        row.found = 0
        await page.waitForTimeout(WAIT)
        await skip(page)
        const t0 = Date.now()
        const r = await page.evaluate(look)
        if (!r) throw new Error('the 3D world closed before it could be checked')
        row.triangles = r.triangles
        row.seconds = (Date.now() - t0) / 1000
        for (const f of r.findings) {
          const key = [s.name.split('/').slice(0, 2).join('/'), f.a.color, f.b.color, f.a.name, f.b.name].join('|')
          const known = clashes.get(key)
          // Every spot is listed, once per half meter: other meshes in the same colors, and other places on the same ones.
          const spots = known?.spots ?? []
          for (const p of f.spots) if (!spots.some((q) => Math.hypot(...q.at.map((v, i) => v - p.at[i])) < 0.5)) spots.push({ ...p, section: s.name })
          if (known) {
            known.sections.add(s.name)
            // (Keep the one she can see now, then the biggest.)
            if (f.onScreen > known.onScreen || (f.onScreen === known.onScreen && f.area > known.area)) Object.assign(known, f, { spots, hash: s.hash })
            else continue
            if (known.onScreen || known.picture) {
              known.picture = await page.evaluate(closeUp, f).catch(() => undefined)
            }
            continue
          }
          row.found++
          const c = { ...f, sections: new Set([s.name]), spots, hash: s.hash }
          clashes.set(key, c)
          // The ones on screen always get a picture; the rest while they last.
          if (f.onScreen || pictures++ < PICTURES) c.picture = await page.evaluate(closeUp, f).catch(() => undefined)
        }
        console.log(`${s.name}: ${row.found ? `${row.found} new` : 'nothing new'} (${Math.round((row.triangles ?? 0) / 1000)}k triangles, ${row.seconds}s)`)
      } catch (e) {
        row.error = String(e).split('\n')[0]
        console.log(`${s.name}: FAILED ${row.error}`)
      }
    }
    await ctx.close()
  }
  await Promise.all(Array.from({ length: PARALLEL }, worker))
} finally {
  await browser?.close()
  stop()
}

const all = [...clashes.values()].sort((a, b) => b.onScreen - a.onScreen || b.area - a.area)
all.forEach((c, i) => (c.n = i + 1))
const size = (m2) => (m2 >= 0.1 ? `${m2.toFixed(1)} m²` : `${Math.round(m2 * 1e4)} cm²`)
const also = (c) => {
  const rest = c.spots.filter((p) => Math.hypot(...p.at.map((v, i) => v - c.at[i])) >= 0.5)
  return rest.length ? ` (also at ${rest.slice(0, 6).map((p) => p.at.join(', ')).join('; ')}${rest.length > 6 ? `; ${rest.length - 6} more in report.json` : ''})` : ''
}
const shade = (s) => `${s.color}${s.blended ? ' (a blend)' : ''}`
const line = (c) => `${c.n}. **${shade(c.a)} over ${shade(c.b)}**${c.a.name || c.b.name ? ` (${c.a.name || '?'} / ${c.b.name || '?'})` : ''}, ${size(c.area)} in ${c.places} place${c.places > 1 ? 's' : ''}, at ${c.at.join(', ')}, facing ${c.normal.join(', ')}${also(c)}: ${[...c.sections].slice(0, 4).join(', ')}${c.sections.size > 4 ? ` and ${c.sections.size - 4} more` : ''}`
const failed = report.filter((r) => r.error)
const solid = report.filter((r) => !r.flat && !r.error)
const md = [
  `# Level faces: ${all.length} in ${solid.length} 3D sections`,
  '',
  `2D, nothing to check: ${report.filter((r) => r.flat).map((r) => r.name).join(', ') || 'none'}.${failed.length ? ` **${failed.length} could not be checked:** ${failed.map((r) => `${r.name} (${r.error})`).join(', ')}` : ''}`,
  '',
  '## On screen',
  ...all.filter((c) => c.onScreen).map(line),
  '',
  '## Could be seen from elsewhere',
  ...all.filter((c) => !c.onScreen).slice(0, 60).map(line),
  ...(all.filter((c) => !c.onScreen).length > 60 ? [`(The 60 biggest; the rest are in report.json.)`] : []),
  '',
].join('\n')
writeFileSync(path.join(dir, 'summary.md'), md)
writeFileSync(path.join(dir, 'report.json'), JSON.stringify({ sections: report, clashes: all.map(({ picture, ...c }) => ({ ...c, sections: [...c.sections] })) }, null, 1))

const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])
const W = 420, H = 292, PER = 12
const shots = all.filter((c) => c.picture)
for (let i = 0; i * PER < shots.length; i++) {
  const group = shots.slice(i * PER, (i + 1) * PER)
  const tiles = await Promise.all(group.map(async (c) => {
    const text = `${c.n}. ${c.a.color} / ${c.b.color} ${size(c.area)}  ${[...c.sections][0]}`
    const over = Buffer.from(`<svg width="${W}" height="${H}"><circle cx="${W / 2}" cy="${H / 2}" r="26" fill="none" stroke="#fff" stroke-width="5"/><circle cx="${W / 2}" cy="${H / 2}" r="26" fill="none" stroke="#e0004d" stroke-width="2"/><rect width="${W}" height="24" fill="#2E2233"/><rect x="${W - 46}" y="4" width="18" height="16" fill="${c.a.color}"/><rect x="${W - 24}" y="4" width="18" height="16" fill="${c.b.color}"/><text x="6" y="17" font-family="sans-serif" font-size="12" fill="#fff">${esc(text)}</text></svg>`)
    return sharp(Buffer.from(c.picture.split(',')[1], 'base64')).resize(W, H, { fit: 'cover' }).composite([{ input: over }]).png().toBuffer()
  }))
  await sharp({ create: { width: 3 * (W + 6), height: Math.ceil(group.length / 3) * (H + 6), channels: 3, background: '#ffffff' } })
    .composite(tiles.map((input, k) => ({ input, left: (k % 3) * (W + 6), top: Math.floor(k / 3) * (H + 6) })))
    .jpeg({ quality: 88 })
    .toFile(path.join(dir, `sheet-${i + 1}.jpg`))
}
console.log(`\n${all.length} clashes (${all.filter((c) => c.onScreen).length} on screen) in ${solid.length} 3D sections${failed.length ? `; ${failed.length} sections could not be checked` : ''}. See qa-output/flicker/summary.md and its sheets.`)
if (failed.length || (args.includes('--strict') && all.length)) process.exitCode = 1
