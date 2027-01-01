// Keeps the controls one family (docs/hud.md). Two things used to drift from game to game:
//   1. Control pictures as system emoji (🔁 ↩️ ⏩ ⏭ 👋 ↻): Apple's art, not the game's, different on every device.
//      Use a drawn one: <HudButton icon="again" /> (world/kit/Hud.tsx) or <HudGlyph icon="again" /> in a pill (the SDK).
//   2. A round corner button styled by hand (its own size, ring and corner). Use <HudButton role slot />.
//   3. A skip button of its own. Every ⏭ is <SkipButton onSkip /> (world/kit/SkipButton.tsx), held to skip.
// A line that really needs one (a picture of the thing itself, not a control) may keep it with a `hud-ok: <why>`
// comment on its line or the line above.
//
// Every country has moved over (docs/hud.md); only the folders in UPGRADED are checked, so a new country goes
// here in the PR that adds it.
// Usage: node scripts/check-hud.mjs   (part of `npm run verify`)
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

const UPGRADED = ['src/world/places/christmas', 'src/world/places/poles', 'src/world/places/peru', 'src/world/places/australia', 'src/world/places/egypt', 'src/world/places/italy', 'src/world/places/china', 'src/world/places/canada', 'src/world/places/thailand']
/** The family itself. */
const KIT = ['src/world/kit/Hud.tsx', 'src/world/kit/SkipButton.tsx', 'src/world/engine3d/FilmOverlay.tsx', 'src/sdk/components/HudIcons.tsx']
const SKIP = /\/(lab|labs)\//
const EMOJI = /🔁|↩️|⏩|⏭|👋|↻/u

const files = (p) => {
  if (!existsSync(p)) throw new Error(`check-hud: ${p} is in UPGRADED but doesn't exist`)
  if (/\.tsx$/.test(p)) return [p]
  return readdirSync(p, { withFileTypes: true }).flatMap((d) => {
    const q = path.posix.join(p, d.name)
    return d.isDirectory() ? files(q) : /\.tsx$/.test(d.name) ? [q] : []
  })
}

const bad = []
for (const f of [...UPGRADED, ...KIT].flatMap(files)) {
  if (SKIP.test(f)) continue
  const src = readFileSync(f, 'utf8')
  const lines = src.split('\n')
  const ok = (i) => /hud-ok:/.test(lines[i] ?? '') || /hud-ok:/.test(lines[i - 1] ?? '')
  let inBlock = false
  lines.forEach((line, i) => {
    // Comments may name the old pictures; only what she sees counts.
    const t = line.trim()
    if (t.startsWith('/*') || t.startsWith('{/*')) inBlock = !t.includes('*/')
    else if (inBlock) inBlock = !t.includes('*/')
    if (inBlock || t.startsWith('//') || t.startsWith('*') || t.startsWith('/*') || t.startsWith('{/*')) return
    const code = line.replace(/\/\/.*$/, '').replace(/\{\/\*.*?\*\/\}/g, '')
    if (EMOJI.test(code) && !ok(i)) bad.push(`  ${f}:${i + 1}: an emoji as a control picture: ${t.slice(0, 90)}`)
  })
  // A hand-made round corner button: a <button> whose own style has a white ring, a full radius and a safe-area corner.
  for (const m of src.matchAll(/<(?:motion\.)?button\b[\s\S]*?(?:\/>|>\s*\n)/g)) {
    const tag = m[0]
    if (!/solid #fff/.test(tag) || !/borderRadius: '50%'/.test(tag) || !/safe-(?:top|bottom)|top-clear|bar-clear/.test(tag)) continue
    const i = src.slice(0, m.index).split('\n').length - 1
    if (!ok(i)) bad.push(`  ${f}:${i + 1}: a round corner button styled by hand`)
  }
}

for (const f of files('src')) {
  if (f === 'src/world/kit/SkipButton.tsx') continue
  readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
    if (/(?:role|icon)=(?:"skip"|\{'skip'\})|HUD_ICONS\.skip|(?:aria-label|label)="(?:Hold to skip|Skip (?:ahead|the))/.test(line)) bad.push(`  ${f}:${i + 1}: a skip button of its own (use <SkipButton onSkip />): ${line.trim().slice(0, 90)}`)
  })
}

if (bad.length) {
  console.error('Controls outside the one family (docs/hud.md):')
  for (const b of bad) console.error(b)
  console.error('Use <HudButton role="go|done|again|open|leave" icon slot /> (src/world/kit/Hud.tsx), <SkipButton onSkip /> for a skip, or <HudGlyph icon /> inside a pill.')
  console.error('A picture of the thing itself (not a control) may stay with a `hud-ok: <why>` comment.')
  process.exit(1)
}
console.log(`Controls are one family (docs/hud.md) in ${UPGRADED.length} upgraded ${UPGRADED.length === 1 ? 'country' : 'countries'}: no emoji control pictures, no hand-made round corner buttons.`)
