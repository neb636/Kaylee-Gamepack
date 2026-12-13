// Baking an edited line back into a lines.ts: the dialogue lab's Save (inside DimSum) sends `{ key, from, to }`, and the
// lab extension (.dimsum/extensions/lab/) runs this on the file through `ctx.files.update`; scripts/bake.test.mjs runs
// the same code on every line of the game. `key` is where the line sits in the file's `L` (or `WORLD_LINES`) object,
// dotted: `mall.barber.open`, `race.count.2`.
//
// Only a line written as one string literal is baked: `'Hello.'` (Sparkle), `luna("Hola!")` (a speaker helper with one
// argument), or `{ text: '...', voice: '...' }`. Its quotes are kept (or swapped for the other kind when the new words
// need them), and nothing else in the file changes. Everything else is refused, and goes to the agent: `onDevice(...)`
// (two versions to keep in step), a template with `${...}` in it, a line built from a const, a list with a spread before
// it. So is a line whose words in the file are neither `from` nor `to` (someone changed it since the lab read it).
//
// No imports but ./knobs.ts, no DOM: plain TypeScript that Node runs as it is.
import { closeOf, partsAt, skipComments } from './knobs.ts'

export type LineRefusal =
  /** No `export const L = {` (or `WORLD_LINES`) in the file. */
  | 'no-root'
  /** Nothing at that key. */
  | 'no-key'
  /** A spread (`...x`) is in the way: the key could come from it, or the list's positions are shifted by it. */
  | 'spread'
  /** `onDevice(touch, mouse)`: two versions; the agent keeps them in step (rule 2). */
  | 'on-device'
  /** A template literal with `${...}` in it. */
  | 'template'
  /** Not a single string literal (a const, a concatenation, a call with more arguments). */
  | 'not-literal'
  /** The words in the file are neither `from` nor `to`: they changed since the lab read them. */
  | 'conflict'
  /** The new words can't be a line: empty, too long, a line break, curly quotes. */
  | 'bad-text'
  /** A "!" in one of Sparkle's lines (she comes out over-excited; generate-voice refuses it). */
  | 'sparkle-bang'

type Quote = "'" | '"' | '`'

export type LineFound =
  | { ok: true; at: number; end: number; quote: Quote; text: string; speaker?: string }
  | { ok: false; reason: Exclude<LineRefusal, 'conflict' | 'bad-text' | 'sparkle-bang'>; message: string }

/** The longest line the lab writes. The longest spoken line in the game is under 200 characters. */
export const MAX_LINE = 400

const ROOT = /(?:^|\n)[ \t]*export\s+const\s+(?:L|WORLD_LINES)\b[^=\n]*=\s*\{/
const KEY = /^(?:(['"])([^'"\\\n]*)\1|([A-Za-z_$][\w$]*)|(\d+))\s*:\s*/
const fail = (reason: Exclude<LineRefusal, 'conflict' | 'bad-text' | 'sparkle-bang'>, message: string): LineFound => ({ ok: false, reason, message })

/** Where the member `seg` of the object or list opening at `open` starts and ends. */
function memberOf(src: string, open: number, seg: string, where: string): { start: number; end: number } | LineFound {
  const parts = partsAt(src, open).map(({ start, end }) => ({ start: skipComments(src, start, end), end }))
  if (src[open] === '[') {
    if (!/^\d+$/.test(seg)) return fail('no-key', `${where} is a list: no ${seg} in it`)
    const i = Number(seg)
    if (parts.slice(0, i + 1).some((p) => src.startsWith('...', p.start))) return fail('spread', `${where} has a spread (...) before item ${i}`)
    if (!parts[i]) return fail('no-key', `${where} has no item ${i}`)
    return parts[i]
  }
  let spread = false
  const found: { start: number; end: number }[] = []
  for (const p of parts) {
    const text = src.slice(p.start, p.end)
    if (text.startsWith('...')) spread = true
    const m = text.match(KEY)
    if (m && (m[2] ?? m[3] ?? m[4]) === seg) found.push({ start: p.start + m[0].length, end: p.end })
  }
  if (found.length === 1) return found[0]
  if (found.length > 1) return fail('no-key', `${where ? `${where}.` : ''}${seg} is written twice`)
  return spread ? fail('spread', `${where || 'L'} has a spread (...): ${seg} may come from it`) : fail('no-key', `no ${where ? `${where}.` : ''}${seg} in this file`)
}

/** A string literal's words, or why not. `close` is just past its closing quote. */
function readLiteral(src: string, start: number): { text: string; close: number; template: boolean } | undefined {
  const q = src[start]
  let out = ''
  let template = false
  for (let i = start + 1; i < src.length; i++) {
    const c = src[i]
    if (c === q) return { text: out, close: i + 1, template }
    if (c === '\n' && q !== '`') return undefined
    if (q === '`' && c === '$' && src[i + 1] === '{') template = true
    if (c !== '\\') {
      out += c
      continue
    }
    const e = src[++i]
    const hex = (n: number) => {
      const h = src.slice(i + 1, i + 1 + n)
      if (!new RegExp(`^[0-9a-fA-F]{${n}}$`).test(h)) return undefined
      i += n
      return String.fromCodePoint(parseInt(h, 16))
    }
    if (e === 'n') out += '\n'
    else if (e === 't') out += '\t'
    else if (e === 'r') out += '\r'
    else if (e === '0') out += '\0'
    else if (e === 'x') {
      const ch = hex(2)
      if (ch === undefined) return undefined
      out += ch
    } else if (e === 'u' && src[i + 1] === '{') {
      const close = src.indexOf('}', i)
      const cp = parseInt(src.slice(i + 2, close), 16)
      if (close < 0 || !Number.isFinite(cp)) return undefined
      out += String.fromCodePoint(cp)
      i = close
    } else if (e === 'u') {
      const ch = hex(4)
      if (ch === undefined) return undefined
      out += ch
    } else if (e === '\r' || e === '\n') {
      if (e === '\r' && src[i + 1] === '\n') i++
    } else out += e
  }
  return undefined
}

/** The line written from `start` to `end` (one member's value). */
function lineAt(src: string, start: number, end: number, key: string): LineFound {
  const rest = (from: number) => skipComments(src, from, end) >= end
  const text = src.slice(start, end)
  const c = src[start]
  if (c === "'" || c === '"' || c === '`') {
    const lit = readLiteral(src, start)
    if (!lit) return fail('not-literal', `${key} isn't a string the lab can read`)
    if (lit.template) return fail('template', `${key} is a template with \${...} in it`)
    if (!rest(lit.close)) return fail('not-literal', `${key} is built from more than one string`)
    return { ok: true, at: start, end: lit.close, quote: c, text: lit.text }
  }
  if (/^onDevice\s*\(/.test(text)) return fail('on-device', `${key} says it two ways, onDevice(touch, mouse)`)
  // A speaker helper: `luna('...')`, or curried, `by('staff')('...')`. The last call's one argument is the line.
  const call = text.match(/^([A-Za-z_$][\w$]*)\s*(?=\()/)
  if (call) {
    let open = start + call[0].length
    let last = open
    let close = open
    while (src[open] === '(') {
      last = open
      close = closeOf(src, open)
      open = close
      while (/\s/.test(src[open] ?? '')) open++
    }
    if (!rest(close)) return fail('not-literal', `${key} isn't one ${call[1]}('...')`)
    const args = partsAt(src, last)
    if (args.length !== 1) return fail('not-literal', `${key} is ${call[1]}(...) with ${args.length} arguments`)
    const inner = lineAt(src, skipComments(src, args[0].start, args[0].end), args[0].end, key)
    if (!inner.ok) return inner
    const who = last === start + call[0].length ? call[1] : src.slice(start, last).replace(/\s+/g, '')
    return { ...inner, speaker: who }
  }
  if (c === '{') {
    const field = memberOf(src, start, 'text', key)
    if ('ok' in field) return field
    const voice = memberOf(src, start, 'voice', key)
    const inner = lineAt(src, field.start, field.end, key)
    if (!inner.ok) return inner
    const who = 'ok' in voice ? undefined : readLiteral(src, voice.start)?.text
    return { ...inner, ...(who ? { speaker: who } : {}) }
  }
  return fail('not-literal', `${key} is \`${text.split('\n')[0].slice(0, 60)}\`, not a string`)
}

/** Where line `key` (dotted, inside `L` or `WORLD_LINES`) is in `src`, and its words. */
export function findLine(src: string, key: string): LineFound {
  const root = src.match(ROOT)
  if (!root) return fail('no-root', 'no `export const L = {` in this file')
  let open = root.index! + root[0].length - 1
  const path = key.split('.')
  for (let i = 0; i < path.length; i++) {
    const where = path.slice(0, i).join('.')
    const member = memberOf(src, open, path[i], where)
    if ('ok' in member) return member
    if (i === path.length - 1) return lineAt(src, member.start, member.end, key)
    if (/^onDevice\s*\(/.test(src.slice(member.start, member.start + 12))) return fail('on-device', `${path.slice(0, i + 1).join('.')} says it two ways, onDevice(touch, mouse)`)
    if (src[member.start] !== '{' && src[member.start] !== '[') return fail('not-literal', `${path.slice(0, i + 1).join('.')} isn't written as an object or a list`)
    open = member.start
  }
  return fail('no-key', `no ${key} in this file`)
}

/** Line `key`'s words in `src`, when it is written as one string; undefined otherwise. */
export const readLine = (src: string, key: string): string | undefined => {
  const found = findLine(src, key)
  return found.ok ? found.text : undefined
}

/** Why `text` can't be a line, if it can't. Sparkle (a plain string) never gets a "!" (docs/voices.md). */
export function lineProblem(text: string, sparkle: boolean): { reason: 'bad-text' | 'sparkle-bang'; message: string } | undefined {
  if (!text.trim()) return { reason: 'bad-text', message: 'a line needs words' }
  if (text.length > MAX_LINE) return { reason: 'bad-text', message: `at most ${MAX_LINE} characters` }
  if (/[\u0000-\u001f\u007f\u2028\u2029]/.test(text)) return { reason: 'bad-text', message: 'one line, no line breaks' }
  if (/[‘’“”]/.test(text)) return { reason: 'bad-text', message: "straight quotes only (' and \"): curly ones fail the transcription check" }
  if (text !== text.trim()) return { reason: 'bad-text', message: 'no spaces at either end' }
  if (sparkle && text.includes('!')) return { reason: 'sparkle-bang', message: 'Sparkle ends with "." or "?": a "!" makes her sound over-excited' }
  return undefined
}

/** `text` as a literal in `quote`, or in the other plain quote when that needs fewer escapes. */
export function writeLiteral(text: string, quote: Quote): string {
  let q = quote
  if (q === "'" && text.includes("'") && !text.includes('"')) q = '"'
  else if (q === '"' && text.includes('"') && !text.includes("'")) q = "'"
  let body = text.replace(/\\/g, '\\\\').split(q).join(`\\${q}`)
  if (q === '`') body = body.replace(/\$\{/g, '\\${')
  return `${q}${body}${q}`
}

/** One line to save: line `key` of a lines.ts goes from `from` (the words the lab showed) to `to`. */
export interface LineEdit {
  key: string
  from: string
  to: string
}

export type BakeLineResult = { ok: true; text: string; changed: boolean } | { ok: false; reason: LineRefusal; message: string; found?: string }

/** `src` with line `key`'s words changed from `from` to `to`. Refuses rather than guess. */
export function bakeLine(src: string, { key, from, to }: LineEdit): BakeLineResult {
  const line = findLine(src, key)
  if (!line.ok) return line
  const problem = lineProblem(to, line.speaker === undefined || line.speaker === 'sparkle')
  if (problem) return { ok: false, ...problem }
  if (line.text === to) return { ok: true, text: src, changed: false }
  if (line.text !== from) return { ok: false, reason: 'conflict', found: line.text, message: `${key} says "${line.text}" in the file now` }
  return { ok: true, text: src.slice(0, line.at) + writeLiteral(to, line.quote) + src.slice(line.end), changed: true }
}
