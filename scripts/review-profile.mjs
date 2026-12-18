// The review page's profile card (scripts/review.mjs, `"profile": { "minutes": 20 }` in review.json): a long test on a
// real device. One button starts the deep profile (`?profile=1`, src/world/engine3d/profile.ts: everything, every 10 s, to
// PostHog) and every 3D level is listed with its sections. As you play, the card ticks off what you've played and how long,
// from this browser's own storage (the preview and its review page share one web address).
//
// Which levels: every activity whose folder mounts a 3D view (View3D, where profile.ts measures), read from the same
// files the app uses (world-registry.mjs). Engine helpers alone don't count (Tea Hill's 2D film uses its overlay). Labs,
// 2D stories and a finale that isn't built yet are left out.
import { globSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { loadWorld, worldLink } from './world-registry.mjs'

/** A section's name is often a whole sentence ("The Bangkok map: tap the house"): its start is enough here. */
const short = (name) => name.split(': ')[0].replace(/ \(.*$/, '')

const draws3D = (root, dir) =>
  globSync(`${dir}/**/*.{ts,tsx}`, { cwd: root }).some((f) => /<View3D\b/.test(readFileSync(path.join(root, f), 'utf8')))

/** Every 3D level: `{ country, emoji, name, key, sections: { id, name, hash }[] }`, countries in the app's order. */
export async function profileLevels({ root }) {
  const world = await loadWorld()
  const levels = []
  for (const p of world) {
    for (const d of p.defs) {
      const a = p.activities.find((x) => x.id === d.activity)
      if (a?.kind === 'finale' && d.sections.every((s) => s.id === 'soon')) continue
      if (!draws3D(root, path.dirname(d.file))) continue
      levels.push({
        country: p.name,
        emoji: p.emoji,
        // (A toy that isn't in the country's list, like the Team Cabin, goes by its first section.)
        name: a?.kind === 'hub' ? `${p.name}: home base` : (d.title ?? a?.name ?? short(d.sections[0]?.name ?? d.activity)),
        icon: a?.icon ?? '',
        key: `${p.id}/${d.activity}`,
        sections: d.sections.map((s) => ({ id: s.id, name: short(s.name), hash: worldLink(p.id, d.activity, s.id, d.activity === 'party' ? { stamps: 'all' } : {}) })),
      })
    }
  }
  return levels
}

export function profileCard({ levels, minutes = 20, esc }) {
  if (!levels.length) return ''
  const go = (hash) => `../?profile=1${esc(hash)}`
  let country = ''
  const rows = levels
    .map((l) => {
      const head = l.country !== country ? `<h3 class="country">${esc(l.emoji)} ${esc(l.country)}</h3>` : ''
      country = l.country
      const chips = l.sections.map((s) => `<a class="sec" data-scene="${esc(`${l.key}/${s.id}`)}" href="${go(s.hash)}">${esc(s.name)}</a>`).join('')
      return `${head}<details class="lvl" data-level="${esc(l.key)}"><summary><a class="pill" href="${go(l.sections[0].hash)}">${esc(l.icon)} ${esc(l.name)}</a><span class="got"></span></summary><p class="secs">${chips}</p></details>`
    })
    .join('\n')
  return `<h2>The ${minutes}-minute profile</h2>
<div class="card"><p>Play every 3D level for about a minute: drag, tap, steer and walk around like she would. Each link turns on the deep profile, which sends what every 10 seconds was like to PostHog. Turn Low Power Mode off and keep the screen awake.</p>
<a class="pill go" href="${go('#/world')}">Start on the world map</a>
<p class="meta" id="profiled"></p></div>
${rows}`
}

export const profileStyle = `.go{background:var(--pink);color:var(--bg)}.country{margin:18px 0 6px}
.lvl{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:6px 10px;margin:0 0 8px}.lvl summary{display:flex;align-items:center;gap:8px;cursor:pointer}
.lvl summary .pill{margin:2px 0}.got{margin-left:auto;font-size:14px;color:var(--soft);white-space:nowrap;font-variant-numeric:tabular-nums}.lvl.done .got{color:var(--pink);font-weight:700}
.secs{margin:6px 0 2px}.sec{display:inline-block;font-size:14px;border-radius:99px;padding:4px 10px;margin:3px 4px 3px 0;background:var(--lav);color:var(--ink);text-decoration:none}.sec.on{background:var(--pink);color:var(--bg)}`

/** Fills in the card from what src/world/engine3d/profile.ts kept in this browser. Runs in the page. */
export const profileScript = (pr, minutes = 20) => `
{const mmss=s=>Math.floor(s/60)+':'+String(Math.round(s%60)).padStart(2,'0')
let commit=''
const fill=()=>{let mine={};try{const all=JSON.parse(localStorage.getItem('gamepack.profile')||'{}');mine=all[${JSON.stringify(`pr-${pr}`)}]||{}}catch{}
  const s=mine.s||{},old=commit&&mine.commit&&!commit.startsWith(mine.commit)
  let total=0;for(const k in s)total+=s[k]
  document.querySelectorAll('.lvl').forEach(l=>{const secs=[...l.querySelectorAll('.sec')];let t=0,n=0
    secs.forEach(c=>{const v=s[c.dataset.scene]||0;c.classList.toggle('on',v>0);if(v>0){n++;t+=v}})
    for(const k in s)if(k.startsWith(l.dataset.level+'/')&&!secs.some(c=>c.dataset.scene===k))t+=s[k]
    l.classList.toggle('done',t>=45);l.querySelector('.got').textContent=t?mmss(t)+(secs.length>1?' \\u00b7 '+n+'/'+secs.length:''):''})
  const done=document.querySelectorAll('.lvl.done').length,all=document.querySelectorAll('.lvl').length
  document.getElementById('profiled').textContent=total?'Profiled '+mmss(total)+' of ${minutes}:00 in 3D, '+done+' of '+all+' levels for 45 s or more.'+(old?' (From an earlier push of this PR.)':''):'Nothing profiled from this browser yet.'}
fetch('../commit.txt',{cache:'no-store'}).then(r=>r.ok?r.text():'').then(t=>{commit=/^[0-9a-f]{9,40}\\s*$/.test(t)?t.trim():'';fill()}).catch(()=>{})
fill();addEventListener('pageshow',fill);addEventListener('storage',fill);document.addEventListener('visibilitychange',fill)}`
