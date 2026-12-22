import { execFileSync } from 'node:child_process'
import { closeSync, constants, fstatSync, openSync, readFileSync, unlinkSync } from 'node:fs'
import { join } from 'node:path'
import { createInterface } from 'node:readline/promises'
import { fileURLToPath } from 'node:url'
import { parseEnv } from 'node:util'
import { keychain, names, withoutKeys } from './credentials.mjs'

const usage = `npm run keys -- status
npm run keys -- set NAME       Add or replace a key at a hidden prompt
npm run keys -- remove NAME    Confirm before removing a local key
npm run keys -- import         Add missing keys from the main checkout's .env
npm run keys -- cleanup        Preview redundant .env files (--apply to confirm)

${names.join('  ')}`

async function confirm(prompt, expected) {
  if (!process.stdin.isTTY || !process.stdout.isTTY) throw new Error('Confirmation requires an interactive terminal.')
  const terminal = createInterface({ input: process.stdin, output: process.stdout })
  try {
    return await terminal.question(`${prompt} Type ${expected} to confirm: `) === expected
  } finally {
    terminal.close()
  }
}

function git(cwd, ...args) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', env: withoutKeys(), stdio: ['ignore', 'pipe', 'pipe'] })
}

function checkouts() {
  return git(import.meta.dirname, 'worktree', 'list', '--porcelain', '-z').split('\0')
    .filter((field) => field.startsWith('worktree ')).map((field) => field.slice(9))
}

// Only the two explicit migration commands ever open .env files.
function readEnv(file) {
  const fd = openSync(file, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK)
  try {
    const stat = fstatSync(fd)
    if (!stat.isFile() || stat.size > 65536 || stat.nlink !== 1) throw new Error('Expected a small, ordinary .env file.')
    return readFileSync(fd, 'utf8')
  } finally {
    closeSync(fd)
  }
}

export function importKeys(dir, store) {
  const values = parseEnv(readEnv(join(dir, '.env')))
  for (const name of names) {
    if (!values[name]) console.log(name, 'absent from .env')
    else console.log(name, store('import', name, values[name]) ? 'added' : 'already configured, skipped')
  }
}

// Be deliberately stricter than dotenv. Unknown lines, duplicate assignments,
// non-default hosts and differences from the actual Keychain are all preserved.
function redundant(text, lookup) {
  const seen = new Set()
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim() || line.trimStart().startsWith('#')) continue
    const match = /^([A-Z_]+)=(["']?)([^\s"'#]+)\2$/.exec(line)
    if (!match || seen.has(match[1])) return false
    const [, name, , value] = match
    if (name === 'VITE_POSTHOG_HOST') {
      if (value !== 'https://us.i.posthog.com') return false
    } else if (!names.includes(name) || lookup(name) !== value) return false
    seen.add(name)
  }
  return names.some((name) => seen.has(name))
}

export async function cleanup(dirs, store, ask) {
  const stored = new Map()
  const lookup = (name) => {
    if (!stored.has(name)) stored.set(name, store('read', name))
    return stored.get(name)
  }
  const candidates = []
  for (const dir of dirs) {
    const file = join(dir, '.env')
    let text
    try {
      text = readEnv(file)
    } catch (error) {
      if (error.code !== 'ENOENT') console.log('Keep (unsafe or unreadable)', JSON.stringify(file))
      continue
    }
    if (!redundant(text, lookup) || git(dir, 'ls-files', '--', '.env')) {
      console.log('Keep (different, extra or tracked)', JSON.stringify(file))
      continue
    }
    console.log('Redundant', JSON.stringify(file))
    candidates.push({ file, dir, text })
  }
  console.log(`${candidates.length} redundant file(s), including the main checkout if listed.`)
  if (!ask || !candidates.length) return
  if (!await ask('Delete only the listed redundant files?', 'DELETE')) return
  let removed = 0
  for (const { file, dir, text } of candidates) {
    if (git(dir, 'ls-files', '--', '.env') || readEnv(file) !== text) continue
    unlinkSync(file)
    removed++
  }
  console.log(`Removed ${removed} file(s).`)
}

async function main([command = 'help', name, ...extra]) {
  if (extra.length) throw new Error(usage)
  if (name === undefined) {
    if (command === 'help' || command === '--help') return console.log(usage)
    if (command === 'status') {
      for (const key of names) console.log(key.padEnd(20), keychain('status', key) ? 'Configured' : 'Missing')
      return
    }
    if (command === 'import') return importKeys(checkouts()[0], keychain)
  }
  if (command === 'cleanup' && (!name || name === '--apply')) return cleanup(checkouts(), keychain, name && confirm)
  if (!names.includes(name)) throw new Error(usage)
  if (command === 'set') {
    if (!process.stdin.isTTY) throw new Error('Run set in an interactive terminal.')
    keychain('set', name)
    return console.log(name, 'configured')
  }
  if (command === 'remove') {
    if (await confirm(`Remove ${name} from Keychain?`, 'REMOVE')) console.log(name, keychain('remove', name) ? 'removed' : 'already missing')
    return
  }
  throw new Error(usage)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main(process.argv.slice(2)).catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
