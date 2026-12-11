// Baking a tuned knob back into the game's source: `knobs('<group>', ..., { <key>: { value: <n>, ... } })` gets its
// `value` literal rewritten, and nothing else in the file changes. The feel lab's Save (inside DimSum) sends the edits
// and the lab extension (.dimsum/extensions/lab/) runs this on the file through `ctx.files.update`, so the same pure
// code also runs in the extension and in scripts/bake.test.mjs. It also reads the source for scripts/knobs-scan.mjs
// (`balanced`, `parts`).
//
// A bake refuses rather than guess: when the literal is neither the number the lab started from (`from`) nor the one
// it's saving (`to`), someone changed it since (an agent, a merge), and that comes back to the page as a conflict. A
// value that isn't a plain number (`value: BASE * 2`), or a group not declared with `knobs()` in that file (a map
// camera's `mapCamKnobs()` takes its defaults from the call site), is refused too: those go to the agent.
//
// No imports, no DOM: plain TypeScript that Node runs as it is (scripts/*.mjs import it).

/** Index just past the bracket matching the one at `open` (`(`, `{` or `[`), strings and comments skipped; the text's
 *  length when it never closes. */
export function closeOf(src: string, open: number): number {
  const pairs: Record<string, string> = { '(': ')', '{': '}', '[': ']' }
  let depth = 0
  for (let i = open; i < src.length; i++) {
    const c = src[i]
    if (c === '/' && src[i + 1] === '/') {
      const end = src.indexOf('\n', i)
      if (end < 0) return src.length
      i = end
    } else if (c === '/' && src[i + 1] === '*') {
      const end = src.indexOf('*/', i + 2)
      if (end < 0) return src.length
      i = end + 1
    } else if (c === "'" || c === '"' || c === '`') {
      for (i++; i < src.length && src[i] !== c; i++) if (src[i] === '\\') i++
    } else if (pairs[c]) depth++
    else if (c === ')' || c === '}' || c === ']') {
      depth--
      if (!depth) return i + 1
    }
  }
  return src.length
}

/** The text from `open` (an index of `(`, `{` or `[`) to its matching close. */
export const balanced = (src: string, open: number) => src.slice(open, closeOf(src, open))

/** Where each top-level comma-separated part of the bracket at `open` starts and ends in `src` (trimmed). */
export function partsAt(src: string, open: number): { start: number; end: number }[] {
  const close = closeOf(src, open) - 1
  const out: { start: number; end: number }[] = []
  let depth = 0
  let start = open + 1
  const push = (end: number) => {
    let s = start
    let e = end
    while (s < e && /\s/.test(src[s])) s++
    while (e > s && /\s/.test(src[e - 1])) e--
    if (e > s) out.push({ start: s, end: e })
  }
  for (let i = open + 1; i < close; i++) {
    const c = src[i]
    if (c === '/' && src[i + 1] === '/') {
      const end = src.indexOf('\n', i)
      i = end < 0 ? close : end
    } else if (c === '/' && src[i + 1] === '*') {
      const end = src.indexOf('*/', i + 2)
      i = end < 0 ? close : end + 1
    } else if (c === "'" || c === '"' || c === '`') {
      for (i++; i < close && src[i] !== c; i++) if (src[i] === '\\') i++
    } else if ('({['.includes(c)) depth++
    else if (')}]'.includes(c)) depth--
    else if (c === ',' && depth === 0) {
      push(i)
      start = i + 1
    }
  }
  push(close)
  return out
}

/** Top-level comma-separated parts of a bracketed text (its brackets dropped). */
export const parts = (text: string) => partsAt(text, 0).map(({ start, end }) => text.slice(start, end))

/** Comments dropped from the front of a part (`// the slide\n speed: {...}`). */
export function skipComments(src: string, at: number, end: number) {
  for (;;) {
    while (at < end && /\s/.test(src[at])) at++
    if (src.startsWith('//', at)) at = src.indexOf('\n', at) < 0 ? end : src.indexOf('\n', at) + 1
    else if (src.startsWith('/*', at)) at = src.indexOf('*/', at) < 0 ? end : src.indexOf('*/', at) + 2
    else return at
  }
}

const IDENT = /^[A-Za-z_$][\w$]*$/
const NUMBER = /^-?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i

/** A string literal's text, or a `const NAME = '<literal>'` in the same file. */
function stringOf(src: string, part: string): string | undefined {
  const lit = part.match(/^(['"`])([^'"`$\\]*)\1$/)?.[2]
  if (lit !== undefined) return lit
  if (!IDENT.test(part)) return undefined
  return src.match(new RegExp(`(?:^|\\n)\\s*(?:export\\s+)?const\\s+${part.replace(/\$/g, '\\$')}\\b[^=\\n]*=\\s*(['"\`])([^'"\`$\\\\]*)\\1`))?.[2]
}

/** Where `const NAME = {` opens its object in the same file. */
function objectOf(src: string, name: string): number | undefined {
  const m = src.match(new RegExp(`(?:^|\\n)\\s*(?:export\\s+)?const\\s+${name.replace(/\$/g, '\\$')}\\b[^=\\n]*=\\s*\\{`))
  return m ? m.index! + m[0].length - 1 : undefined
}

/** The object's entries by key: where each value starts and ends. Spreads and shorthands are left out. */
function entries(src: string, open: number) {
  return partsAt(src, open).flatMap(({ start, end }) => {
    const at = skipComments(src, start, end)
    const m = src.slice(at, end).match(/^(['"]?)([\w$]+)\1\s*:\s*/)
    return m ? [{ key: m[2], start: at + m[0].length, end }] : []
  })
}

export type KnobRefusal =
  /** The group isn't declared with knobs() in the file (or a map camera's `mapCamKnobs`, whose defaults come from its call site). */
  | 'no-group'
  /** The group has no knob of that name. */
  | 'no-key'
  /** Its `value` isn't a plain number literal. */
  | 'not-literal'
  /** The literal is neither `from` nor `to`: it changed since the lab read it. */
  | 'conflict'

export type KnobFound = { ok: true; at: number; end: number; literal: string; value: number } | { ok: false; reason: Exclude<KnobRefusal, 'conflict'>; message: string }

/** Where knob `group.key`'s `value` literal is in `src`. */
export function findKnob(src: string, group: string, key: string): KnobFound {
  const calls: number[] = []
  for (const m of src.matchAll(/(?<![\w$.])knobs\s*\(/g)) {
    const line = src.slice(src.lastIndexOf('\n', m.index) + 1, m.index)
    if (/^\s*(\/\/|\*)/.test(line) || /function\s+$/.test(line)) continue
    const open = m.index + m[0].length - 1
    const [id] = partsAt(src, open)
    if (id && stringOf(src, src.slice(id.start, id.end)) === group) calls.push(open)
  }
  if (calls.length !== 1) {
    const map = new RegExp(`mapCamKnobs\\(\\s*(['"\`])${group.replace(/\$/g, '\\$')}\\1`).test(src)
    const message = map
      ? `a map camera: its numbers come from where the map calls mapCamKnobs()`
      : calls.length
        ? `knobs('${group}') is declared ${calls.length} times in this file`
        : `no knobs('${group}', ...) in this file`
    return { ok: false, reason: 'no-group', message }
  }
  const args = partsAt(src, calls[0])
  const specs = args[3] && src.slice(args[3].start, args[3].end)
  const open = specs?.startsWith('{') ? args[3].start : specs && IDENT.test(specs) ? objectOf(src, specs) : undefined
  if (open === undefined) return { ok: false, reason: 'not-literal', message: `knobs('${group}')'s knobs aren't an object written in this file` }
  const found = entries(src, open).filter((e) => e.key === key)
  if (found.length !== 1) return { ok: false, reason: 'no-key', message: found.length ? `${group}.${key} is written twice` : `knobs('${group}') has no ${key}` }
  const spec = found[0]
  if (src[spec.start] !== '{') return { ok: false, reason: 'not-literal', message: `${group}.${key} isn't written as { value: ... }` }
  const values = entries(src, spec.start).filter((e) => e.key === 'value')
  if (values.length !== 1) return { ok: false, reason: 'not-literal', message: `${group}.${key} has ${values.length ? 'two' : 'no'} value fields` }
  const literal = src.slice(values[0].start, values[0].end)
  if (!NUMBER.test(literal)) return { ok: false, reason: 'not-literal', message: `${group}.${key}'s value is \`${literal}\`, not a number` }
  return { ok: true, at: values[0].start, end: values[0].end, literal, value: Number(literal) }
}

/** A number as it reads in source: no float noise (0.1 + 0.2 → 0.3). */
export const numberText = (n: number) => String(+n.toPrecision(12))

export type BakeResult = { ok: true; text: string; changed: boolean } | { ok: false; reason: KnobRefusal; message: string; found?: number }

/** `src` with knob `group.key`'s value changed from `from` to `to`. Refuses when the literal is neither. */
export function bakeKnob(src: string, group: string, key: string, from: number, to: number): BakeResult {
  if (!Number.isFinite(to)) return { ok: false, reason: 'not-literal', message: `${to} isn't a number` }
  const k = findKnob(src, group, key)
  if (!k.ok) return k
  if (k.value === to) return { ok: true, text: src, changed: false }
  if (k.value !== from)
    return { ok: false, reason: 'conflict', found: k.value, message: `${group}.${key} is ${k.literal} in the file now, not ${numberText(from)}` }
  return { ok: true, text: src.slice(0, k.at) + numberText(to) + src.slice(k.end), changed: true }
}

/** One knob to save: in `file`, the knobs() group `group`'s `key` goes from `from` (the game's number the lab started from)
 *  to `to`. */
export interface KnobEdit {
  file: string
  group: string
  key: string
  from: number
  to: number
}

export interface KnobRefused extends KnobEdit {
  reason: KnobRefusal | 'no-file' | 'failed'
  message: string
  found?: number
}

/** Every edit of one file: the new text (undefined when nothing changed) and which edits went in or were refused. */
export function bakeKnobs(src: string, edits: KnobEdit[]): { text?: string; saved: KnobEdit[]; refused: KnobRefused[] } {
  let text = src
  const saved: KnobEdit[] = []
  const refused: KnobRefused[] = []
  for (const edit of edits) {
    const r = bakeKnob(text, edit.group, edit.key, edit.from, edit.to)
    if (r.ok) {
      text = r.text
      saved.push(edit)
    } else refused.push({ ...edit, reason: r.reason, message: r.message, ...(r.found !== undefined ? { found: r.found } : {}) })
  }
  return { ...(text !== src ? { text } : {}), saved, refused }
}
