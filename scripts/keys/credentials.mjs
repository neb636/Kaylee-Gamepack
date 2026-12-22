// Server-side tools only. Never export Keychain values to the whole process.
import { spawnSync } from 'node:child_process'
import { createHash, randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, renameSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { debuglog } from 'node:util'

export const names = ['OPENAI_API_KEY', 'ELEVENLABS_API_KEY', 'TYPESAFE_API_KEY', 'VITE_POSTHOG_KEY']

export function withoutKeys(env = process.env) {
  return Object.fromEntries(Object.entries(env).filter(([name]) => !names.includes(name)))
}

function helper() {
  if (process.platform !== 'darwin') throw new Error('Keychain requires macOS. Supply the required environment variable on other systems.')
  const source = join(import.meta.dirname, 'Keychain.swift')
  const version = createHash('sha256').update(readFileSync(source)).digest('hex').slice(0, 24)
  const folder = join(homedir(), 'Library', 'Caches', 'Kaylee-Gamepack', process.arch)
  const binary = join(folder, 'keys-' + version)
  if (!existsSync(binary)) {
    mkdirSync(folder, { recursive: true, mode: 0o700 })
    const tmp = join(folder, randomUUID())
    const result = spawnSync('/usr/bin/swiftc', [source, '-o', tmp], { env: withoutKeys() })
    if (result.status !== 0) throw new Error('Cannot build the Keychain helper. Check the Xcode Command Line Tools and compile scripts/keys/Keychain.swift.')
    renameSync(tmp, binary)
  }
  return binary
}

// Node's child process debug trace can print stdin buffers and environment values.
export function guardDebug() {
  if (debuglog('child_process').enabled) throw new Error('Disable NODE_DEBUG child_process before using credentials.')
}

export function keychain(action, name, input) {
  guardDebug()
  if (!names.includes(name)) throw new Error('Unknown key name.')
  const result = spawnSync(helper(), [action, name], {
    env: withoutKeys(), input, encoding: 'utf8', stdio: ['pipe', 'ignore', 'pipe', 'pipe'],
  })
  if (result.status === 2) return undefined // missing item
  if (result.status === 3 && action === 'import') return false // already exists
  if (result.status !== 0) throw new Error(result.stderr?.trim() || 'Keychain operation failed.')
  return action === 'read' ? result.output[3] : true
}

const cache = new Map()
export function getKey(name, { optional = false } = {}) {
  guardDebug()
  if (!names.includes(name)) throw new Error('Unknown key name.')
  if (cache.has(name)) return cache.get(name)
  // CI and DimSum supply scoped credentials and must never fall back to a local prompt.
  let value = process.env[name]
  if (!value && !process.env.CI && !process.env.DIMSUM_TASK_RUN && process.platform === 'darwin') value = keychain('read', name)
  if (!value && optional) return undefined
  if (!value) {
    const setup = process.env.DIMSUM_TASK_RUN ? 'DimSum Settings → Secrets'
      : process.env.CI || process.platform !== 'darwin' ? 'the task environment' : `npm run keys -- set ${name}`
    throw new Error(`Missing ${name}. Set it using ${setup}.`)
  }
  if (!/^[!-~]{1,4095}$/.test(value)) throw new Error(`Invalid ${name}.`)
  if (name === 'VITE_POSTHOG_KEY' && !/^phc_.+/.test(value)) throw new Error('Use the public phc_ project token for VITE_POSTHOG_KEY.')
  cache.set(name, value)
  return value
}
