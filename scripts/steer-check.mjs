// Steering always answers at once: every steering knob's value and range, and every steering number written straight
// into a game, stays inside src/world/kit/steer-limits.ts. Run by check-knobs.mjs (npm run verify); tested in
// steer-check.test.mjs.
import { globSync, readFileSync } from 'node:fs'
import { DRIVE_LIMITS, LANE_LIMITS, WHEEL_LIMITS } from '../src/world/kit/steer-limits.ts'

const HOW = "don't widen src/world/kit/steer-limits.ts: late steering feels like lag (docs/3d.md, Steering limits)"
/** A finger wheel's group, by its knobs. */
const isWheel = (g) => ['dead', 'curve', 'ease'].every((key) => g.knobs.some((k) => k.key === key))
/** Code without its comments (line breaks kept). */
const bare = (src) => src.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, '')).replace(/(^|[^:])\/\/.*$/gm, '$1')

/** What's wrong with one knob under one limit, or null. */
function knobProblem(k, lim) {
  if (lim.unit && k.unit !== lim.unit) return null
  if ([k.value, k.min, k.max].includes(undefined)) return `'${k.key}' needs plain numbers for value, min and max (${lim.why})`
  if (lim.max !== undefined && Math.max(k.value, k.max) > lim.max) return `'${k.key}' can reach ${Math.max(k.value, k.max)}; its limit is ${lim.max} (${lim.why})`
  if (lim.min !== undefined && Math.min(k.value, k.min) < lim.min) return `'${k.key}' can go down to ${Math.min(k.value, k.min)}; its limit is ${lim.min} (${lim.why})`
  return null
}

/** @param groups scanKnobs()'s. @param files { path: source } (default: every world file). */
export function steerProblems(groups, files = Object.fromEntries(globSync('src/world/**/*.{ts,tsx}').map((f) => [f, readFileSync(f, 'utf8')]))) {
  const problems = []
  for (const g of groups) {
    const at = `${g.declaredIn}:${g.line} knobs('${g.id}')`
    const limits = [LANE_LIMITS]
    if (isWheel(g)) {
      limits.push(WHEEL_LIMITS)
      if (!g.knobs.some((k) => k.key === 'lead' || k.key === 'edge')) problems.push(`${at}: a finger wheel needs a 'lead' knob (or the bike's 'edge'), so a push answers at once; ${HOW}`)
    }
    if (/\bnew Driver\(/.test(files[g.declaredIn] ?? '')) limits.push(DRIVE_LIMITS)
    for (const set of limits)
      for (const k of g.knobs) {
        const p = Object.hasOwn(set, k.key) && knobProblem(k, set[k.key])
        if (p) problems.push(`${at}: ${p}; ${HOW}`)
      }
  }
  for (const [path, src] of Object.entries(files)) {
    const code = bare(src)
    // A wheel whose numbers aren't knobs would slip past the check above.
    if (/\bnew FingerWheel\(/.test(code) && !groups.some((g) => g.declaredIn === path && isWheel(g))) problems.push(`${path}: its finger wheel's numbers (dead, curve, ease, lead) must be knobs() in this file; ${HOW}`)
    // A Feel written out in a game (the drive control's own file holds the defaults and the rivals' numbers).
    if (!/engine3d\/drive'/.test(code)) continue
    for (const m of code.matchAll(/\b(snap|gain)\s*[:=]\s*([\d.]+)/g)) if (+m[2] < DRIVE_LIMITS[m[1]].min) problems.push(`${path}: ${m[0]} is under its limit, ${DRIVE_LIMITS[m[1]].min} (${DRIVE_LIMITS[m[1]].why}; a rival takes RIVAL_TURN); ${HOW}`)
  }
  return problems
}
