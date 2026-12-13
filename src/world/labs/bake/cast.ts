// Saving a character's voice levers into a cast.json: the dialogue lab's lever Save (inside DimSum) sends
// `{ speaker, patch, from }`, and the lab extension runs this on the file through `ctx.files.update` (the same code runs
// in scripts/bake.test.mjs). Each lever's value is rewritten in place in the text (or its line added or taken out), so
// the rest of the file keeps its formatting: the files are 2-space JSON, but some keep a speaker's `settings` on one line,
// which JSON.stringify would unfold. The result is parsed again and must be the patched object exactly.
//
// Only the levers people tune are patched: pitch, speed, the acting direction and the name. A new voice, a provider or
// ElevenLabs settings go to the agent. So does a new speaker (the user decides who is in the family). A lever whose
// value in the file is no longer `from` (someone changed it since the lab read it) is refused.
//
// No imports but ./knobs.ts, no DOM: plain TypeScript that Node runs as it is.
import { partsAt } from './knobs.ts'

/** The levers the lab writes, and what each may be. `null` takes the lever out (back to normal). */
export interface CastPatch {
  name?: string | null
  pitch?: number | null
  speed?: number | null
  instructions?: string | null
}
export const CAST_LEVERS = ['name', 'pitch', 'speed', 'instructions'] as const
export type CastLever = (typeof CAST_LEVERS)[number]

export type CastRefusal = 'not-json' | 'no-speaker' | 'bad-value' | 'conflict'
export type PatchCastResult = { ok: true; text: string; changed: boolean } | { ok: false; reason: CastRefusal; message: string }

/** Why `value` can't be lever `key`, if it can't. Ranges from labs/dialogue/levers.ts. */
export function leverProblem(key: CastLever, value: unknown): string | undefined {
  if (value === null) return undefined
  if (key === 'pitch') return typeof value === 'number' && Number.isFinite(value) && value >= -6 && value <= 6 ? undefined : 'pitch is in semitones, -6 to +6'
  if (key === 'speed') return typeof value === 'number' && Number.isFinite(value) && value >= 0.7 && value <= 1.5 ? undefined : 'speed is 0.7 to 1.5 (1 is normal)'
  if (typeof value !== 'string' || !value.trim() || value !== value.trim()) return `${key} needs words, with no spaces at either end`
  if (/[\u0000-\u001f\u007f]/.test(value)) return `${key} is one line`
  if (key === 'name' && value.length > 40) return 'a name is at most 40 characters'
  if (key === 'instructions' && value.length > 1500) return 'the direction is at most 1500 characters'
  return undefined
}

const same = (a: unknown, b: unknown) => (a ?? null) === (b ?? null)

/** The members of the JSON object opening at `open`: each key, where its part starts, its value and its end. */
function members(src: string, open: number) {
  return partsAt(src, open).flatMap(({ start, end }) => {
    const m = src.slice(start, end).match(/^"((?:[^"\\]|\\.)*)"\s*:\s*/)
    return m ? [{ key: JSON.parse(`"${m[1]}"`) as string, start, value: start + m[0].length, end }] : []
  })
}

/** `src` with member `key` of the object at `open` set to `value` (undefined takes it out), formatting kept. */
function setMember(src: string, open: number, key: string, value: unknown): string {
  const list = members(src, open)
  const i = list.findIndex((m) => m.key === key)
  const m = list[i]
  if (value === undefined) {
    if (!m) return src
    // Up to the next member (its comma and line break go too), or back to the one before for the last.
    if (list[i + 1]) return src.slice(0, m.start) + src.slice(list[i + 1].start)
    return list[i - 1] ? src.slice(0, list[i - 1].end) + src.slice(m.end) : src.slice(0, open + 1) + src.slice(m.end)
  }
  const json = JSON.stringify(value)
  if (m) return src.slice(0, m.value) + json + src.slice(m.end)
  const last = list.at(-1)
  if (!last) return `${src.slice(0, open + 1)}${JSON.stringify(key)}: ${json}${src.slice(open + 1)}`
  const indent = src.slice(src.lastIndexOf('\n', last.start) + 1, last.start)
  return `${src.slice(0, last.end)},\n${indent}${JSON.stringify(key)}: ${json}${src.slice(last.end)}`
}

/** `text` (a cast.json) with `speaker`'s levers patched. */
export function patchCast(text: string, speaker: string, patch: CastPatch, from: CastPatch = {}): PatchCastResult {
  let data: { speakers?: Record<string, Record<string, unknown>> }
  try {
    data = JSON.parse(text)
  } catch (error) {
    return { ok: false, reason: 'not-json', message: `not JSON: ${error instanceof Error ? error.message : String(error)}` }
  }
  const speakers = data?.speakers
  const entry = speakers && typeof speakers === 'object' && Object.hasOwn(speakers, speaker) ? speakers[speaker] : undefined
  if (!entry || typeof entry !== 'object' || Array.isArray(entry))
    return { ok: false, reason: 'no-speaker', message: `no speaker ${speaker} in this cast.json (new characters go to the agent)` }
  const keys = Object.keys(patch) as CastLever[]
  for (const key of keys) {
    if (!(CAST_LEVERS as readonly string[]).includes(key)) return { ok: false, reason: 'bad-value', message: `${key} isn't a lever the lab writes` }
    const problem = leverProblem(key, patch[key])
    if (problem) return { ok: false, reason: 'bad-value', message: problem }
  }
  for (const key of Object.keys(from) as CastLever[]) {
    if (!same(entry[key], from[key]) && !same(entry[key], patch[key]))
      return { ok: false, reason: 'conflict', message: `${speaker}.${key} is ${JSON.stringify(entry[key] ?? null)} in the file now` }
  }
  const todo = keys.filter((key) => !same(entry[key], patch[key]))
  if (!todo.length) return { ok: true, text, changed: false }

  const root = text.indexOf('{')
  const at = (src: string) => {
    const list = members(src, root).find((m) => m.key === 'speakers')
    const who = list && src[list.value] === '{' ? members(src, list.value).find((m) => m.key === speaker) : undefined
    return who && src[who.value] === '{' ? who.value : -1
  }
  let out = text
  for (const key of todo) {
    const open = at(out)
    if (open < 0) return { ok: false, reason: 'not-json', message: `couldn't find speakers.${speaker} in the text` }
    out = setMember(out, open, key, patch[key] ?? undefined)
    if (patch[key] === null || patch[key] === undefined) delete entry[key]
    else entry[key] = patch[key]
  }
  // The text must say exactly what the patched object does.
  let back: unknown
  try {
    back = JSON.parse(out)
  } catch {
    back = undefined
  }
  if (JSON.stringify(back) !== JSON.stringify(data)) return { ok: false, reason: 'not-json', message: 'the patched text would not read back the same' }
  return { ok: true, text: out, changed: true }
}
