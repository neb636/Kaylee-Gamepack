// The review page's "New vs live" card (scripts/review.mjs): for a PR that touches 3D rendering, a few scenes, each with
// a link into the PR's preview and one into the live app at the same section and state, and the frame rate each ran at
// on this phone. The numbers come from the browser's own storage (src/perf-log.ts writes them): previews, review pages
// and the live site share one web address.
//
// Which scenes: the brief's `scenes` in review.json, or (without one) the sections of the activities whose 3D code the PR
// changes, plus a few heavy scenes when it changes the shared engine. `"scenes": false` means no card: for a change that's
// off by default, where Play new and Play live would be the same game.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { loadWorld, worldLink } from './world-registry.mjs'

const MAX = 6
/** A spread of what's heavy to draw: an open island, a forest at speed, a city map, a mountain road, the sea, a busy street. */
const HEAVY = [
  { label: 'Koh Samet: the beach', hash: '#/world/thailand/samet-trip/island?at=saikaew' },
  { label: 'Mountain Bike: the green trail', hash: '#/world/canada/bike/green' },
  { label: 'The Bangkok map', hash: '#/world/thailand/hub/bangkok' },
  { label: 'Nan: the mountain road', hash: '#/world/thailand/nan-trip/drive' },
  { label: 'Narwhal Ride: the icebergs', hash: '#/world/poles/narwhal/bergs' },
  { label: "The street at Agong's house", hash: '#/world/thailand/hub/street' },
]

/** Does this changed file change what a 3D scene draws? (Not the labs: she never sees them.) */
export function drawsIn3D(file, read) {
  if (!/^src\/world\/.*\.tsx?$/.test(file) || /^src\/world\/labs\/|(^|\/)(lines|sfx|[^/]*sections)\.ts$/.test(file)) return false
  return file.startsWith('src/world/engine3d/') || /from\s*['"](three(\/[^'"]*)?|[^'"]*\/engine3d\/[^'"]*)['"]/.test(read(file))
}

/** `n` of the list, spread over all of it. */
const spread = (list, n) => (list.length <= n ? list : Array.from({ length: n }, (_, i) => list[Math.floor((i * list.length) / n)]))

const parts = (hash) => hash.split('?')[0].split('/').slice(2).map(decodeURIComponent)

/**
 * The card's scenes: `{ label, hash, live }`, `live: false` for a section the live app doesn't have yet. Empty when the PR
 * draws nothing differently.
 * @param {{ root: string, scenes?: { label?: string, hash: string }[] | false, base: string }} o `base`: the ref to compare with
 */
export async function reviewScenes({ root, scenes = [], base }) {
  if (scenes === false) return []
  const git = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }).trim()
  const read = (f) => (existsSync(path.join(root, f)) ? readFileSync(path.join(root, f), 'utf8') : '')
  let changed = []
  if (!scenes.length) {
    changed = git('diff', '--name-only', `${base}...HEAD`).split('\n').filter((f) => f && drawsIn3D(f, read))
    if (!changed.length) return []
  }
  const world = await loadWorld()
  const find = (hash) => {
    const [place, activity = 'hub', section] = parts(hash)
    const p = world.find((w) => w.id === place)
    const def = p?.defs.find((d) => d.activity === activity)
    return { p, def, a: p?.activities.find((x) => x.id === activity), s: def?.sections.find((s) => s.id === section) }
  }
  let list = scenes
  if (!list.length) {
    const hashes = []
    const defs = new Set()
    for (const f of changed) {
      const [, place, activity] = f.match(/^src\/world\/places\/([^/]+)\/(?:activities\/([^/]+)\/)?/) ?? []
      const p = world.find((w) => w.id === place)
      if (!p) continue
      const def = activity && p.defs.find((d) => d.file.includes(`/activities/${activity}/`))
      if (def) defs.add(def)
      else hashes.push(worldLink(place))
    }
    for (const def of defs) for (const s of spread(def.sections, Math.max(1, Math.floor(MAX / defs.size)))) hashes.push(worldLink(def.place, def.activity, s.id, def.activity === 'party' ? { stamps: 'all' } : {}))
    if (changed.some((f) => f.startsWith('src/world/engine3d/'))) hashes.push(...HEAVY.map((h) => h.hash))
    list = [...new Set(hashes)].filter((h) => parts(h).length < 3 || find(h).s).slice(0, MAX).map((hash) => HEAVY.find((h) => h.hash === hash) ?? { hash })
  }
  // The live app is main, which isn't the PR's base when PRs are stacked. (CI's checkout is shallow and has no main.)
  let main = 'origin/main'
  if (process.env.CI) {
    try {
      git('fetch', '--depth=1', 'origin', 'main')
      main = 'FETCH_HEAD'
    } catch {
      main = base
    }
  }
  // A section's name is often a whole sentence ("The Bangkok map: tap the house"): its start is enough here.
  const short = (name) => name.split(': ')[0].replace(/ \(.*$/, '')
  const onMain = (file) => {
    try {
      return git('show', `${main}:${file}`)
    } catch {
      return null
    }
  }
  return list.map(({ label, hash }) => {
    const { p, def, a, s } = find(hash)
    const live = def ? (onMain(def.file) ?? '') : onMain(`src/world/places/${p?.id}/meta.ts`)
    const name = def?.title ?? a?.name ?? p?.name
    return {
      hash,
      label: label ?? (s ? `${a?.kind === 'hub' ? p.name : name}: ${short(s.name)}` : parts(hash).length < 2 && p ? `${p.name}: the map` : (name ?? hash)),
      live: !!live && (!s || new RegExp(`\\bid: ['"]${s.id}['"]`).test(live)),
    }
  })
}

/** Every report of a PR, and of the live app while it was being compared with, in PostHog's event list. */
export function postHogLink(project, pr, host = 'https://us.posthog.com') {
  if (!project || !pr) return ''
  const p = (k) => `properties.${k}`
  const query = {
    kind: 'DataTableNode',
    full: true,
    source: {
      kind: 'EventsQuery',
      event: 'perf_report',
      select: ['timestamp', ...['build', 'verdict', 'fps', 'slow_pct', 'gpu_ms', 'touch_ms', 'touch_worst_ms', 'quality_drops', 'place', 'activity', 'section', 'device', 'run', 'link'].map(p)],
      where: [`properties.build = 'pr-${pr}' or toString(properties.review) = '${pr}'`],
      orderBy: ['timestamp DESC'],
      after: '-30d',
    },
  }
  return `${host}/project/${project}/activity/explore#q=${encodeURIComponent(JSON.stringify(query))}`
}

/** Reads one scene's two numbers out of the saved reports (src/perf-log.ts, PerfEntry) and says how they compare.
 *  `commit`: what the preview is built from now; a number from an earlier push isn't compared. Runs in the review page, so it uses nothing from outside. */
export function compareScene(entries, hash, build, commit) {
  const plain = (h) => {
    try {
      return decodeURIComponent(h)
    } catch {
      return h
    }
  }
  // What the link opened: the newest launch from it, and the first scene measured in that launch.
  const opened = (b) => {
    const all = entries.filter((e) => e.build === b && plain(e.entry) === plain(hash)).sort((x, y) => y.at - x.at)
    return all.filter((e) => e.run === all[0].run).sort((x, y) => x.n - y.n)[0]
  }
  const pr = opened(build)
  if (pr && commit && pr.commit !== commit.slice(0, 9)) return { live: opened('main'), say: 'this PR changed since you played it: play new again', worse: false }
  let live = opened('main')
  // The link went on to another scene in one of them, or live was never opened from here: any live visit to that scene.
  if (pr && live?.scene !== pr.scene) live = entries.filter((e) => e.build === 'main' && e.scene === pr.scene).sort((x, y) => y.at - x.at)[0]
  const off = (e) => e && e.verdict === null
  let say = ''
  if (off(pr) || off(live)) say = (off(pr) ? pr : live).hz <= 32 ? 'Low Power Mode was on: turn it off and play again' : 'the link fixes the frame rate or quality'
  else if (pr) {
    const words = []
    if (live) {
      const d = Math.round(pr.fps) - Math.round(live.fps)
      words.push(Math.abs(d) < 3 ? 'same frame rate' : `${Math.abs(d)} fps ${d < 0 ? 'slower' : 'faster'}`)
      // A frame rate can be the same while the GPU runs behind her finger. (A report from before this was measured has neither.)
      if (pr.touch && live.touch) {
        const t = pr.touch - live.touch
        words.push(Math.abs(t) < 15 ? 'same touch delay' : `${t > 0 ? 'laggier' : 'quicker'} to the touch (${live.touch} → ${pr.touch} ms)`)
      }
      if (pr.gpu && live.gpu && pr.gpu - live.gpu >= 4 && pr.gpu >= live.gpu * 1.5) words.push(`the GPU works harder (${live.gpu} → ${pr.gpu} ms)`)
      if (pr.drops > live.drops) words.push('picture got blurrier to keep up')
      else if (pr.drops < live.drops) words.push('picture stays sharper')
    } else if (pr.drops) words.push('picture got blurrier to keep up')
    if (pr.freeze >= 150 && pr.freeze - (live?.freeze ?? 0) >= 75) words.push(`froze for ${(pr.freeze / 1000).toFixed(1)} s under your finger`)
    say = words.join(', ')
  }
  return { pr, live, say, worse: /slower|blurrier|laggier|harder|froze/.test(say) }
}

/** A speed test's line for one visit (PerfEntry). Runs in the review page, like compareScene. */
export function speedOf(e) {
  if (!e) return { say: '', worse: false }
  if (e.verdict === null) return { say: e.hz > 0 && e.hz <= 32 ? 'Low Power Mode was on: turn it off and play again' : 'the link fixes the frame rate or quality', worse: false }
  const words = [{ smooth: 'smooth', ok: 'a bit slow', rough: 'struggling' }[e.verdict]]
  if (e.gpu) words.push(`GPU ${e.gpu} ms`)
  if (e.touch) words.push(`touch ${e.touch} ms`)
  if (e.drops) words.push('picture got blurrier to keep up')
  if (e.freeze >= 150) words.push(`froze for ${(e.freeze / 1000).toFixed(1)} s under your finger`)
  return { say: words.join(', '), worse: e.verdict === 'rough' }
}

/** The card: `scenes` from reviewScenes(). `speedTest`: how this build runs on a device, with nothing to compare. */
export function scenesCard({ scenes, pr, project, esc, speedTest = false }) {
  if (!scenes.length) return ''
  const more = postHogLink(project, pr)
  if (speedTest) {
    const rows = scenes
      .map((s) => `<div class="card scene" data-hash="${esc(s.hash)}"><h3>${esc(s.label)}</h3>
<div class="two"><a class="pill" href="../${esc(s.hash)}">Play<b class="fps" data-side="pr"></b></a><p class="meta say"></p></div></div>`)
      .join('\n')
    return `<h2>Speed test</h2><p class="meta">Tap Play, then Let's play!, and play for about 30 seconds with some dragging and tapping. Then come back. The numbers go to PostHog by themselves, and a short version shows here.</p>
${rows}${more ? `<p><a href="${esc(more)}">All the numbers in PostHog</a></p>` : ''}`
  }
  const rows = scenes
    .map((s) => `<div class="card scene" data-hash="${esc(s.hash)}"><h3>${esc(s.label)}</h3>
<div class="two"><a class="pill" href="../${esc(s.hash)}">Play new<b class="fps" data-side="pr"></b></a>${s.live ? `<a class="pill" href="../../../?review=${esc(pr)}${esc(s.hash)}">Play live<b class="fps" data-side="live"></b></a>` : '<span class="meta">Not in the live app yet</span>'}</div>
<p class="meta say"></p></div>`)
    .join('\n')
  return `<h2>New vs live</h2><p class="meta">Play a scene for 5 seconds or more, with some dragging and tapping, then come back: how it ran shows here. Live is optional.</p>
${rows}${more ? `<p><a href="${esc(more)}">More in PostHog</a></p>` : ''}`
}

export const scenesScript = (pr, speedTest = false) => `
{const compareScene=${compareScene.toString()}
const speedOf=${speedTest ? speedOf.toString() : 'null'}
let commit=''
const fill=()=>{let all=[];try{const v=JSON.parse(localStorage.getItem('gamepack.perf')||'[]');if(Array.isArray(v))all=v}catch{}
  document.querySelectorAll('.scene').forEach(c=>{const r=compareScene(speedOf?all.filter(e=>e.build!=='main'):all,c.dataset.hash,${JSON.stringify(`pr-${pr}`)},commit)
    if(speedOf){if(r.pr)Object.assign(r,speedOf(r.pr));else if(r.say)r.say='this page changed since you played it: play again'}
    for(const side of ['pr','live']){const b=c.querySelector('[data-side='+side+']');if(b)b.textContent=r[side]?Math.round(r[side].fps)+' fps':''}
    const old=r.live&&Date.now()-r.live.at>864e5?' (live from '+new Date(r.live.at).toLocaleDateString(undefined,{month:'short',day:'numeric'})+')':''
    const p=c.querySelector('.say');p.textContent=r.say?r.say[0].toUpperCase()+r.say.slice(1)+old:'';p.classList.toggle('warn',r.worse)})}
const check=()=>fetch('../commit.txt',{cache:'no-store'}).then(r=>r.ok?r.text():'').then(t=>{commit=/^[0-9a-f]{9,40}\\s*$/.test(t)?t.trim():'';fill()}).catch(()=>{})
fill();check();addEventListener('pageshow',e=>e.persisted&&check());addEventListener('pageshow',fill);addEventListener('storage',fill);document.addEventListener('visibilitychange',fill)}`
