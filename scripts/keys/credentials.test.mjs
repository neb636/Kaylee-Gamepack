import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { getKey, names, withoutKeys } from './credentials.mjs'

const root = join(import.meta.dirname, '../..')
const scratch = (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'gamepack-keys-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  return dir
}

test('scoped credentials, missing keys and public token validation without macOS access', (t) => {
  const env = process.env
  t.after(() => { process.env = env })
  process.env = { CI: 'true', OPENAI_API_KEY: 'dummy', VITE_POSTHOG_KEY: 'phx_private' }
  assert.equal(getKey('OPENAI_API_KEY'), 'dummy')
  assert.throws(() => getKey('VITE_POSTHOG_KEY'), /public phc_/)
  assert.throws(() => getKey('TYPESAFE_API_KEY'), /task environment/)
  assert.throws(() => getKey('PATH'), /Unknown/)
  assert.deepEqual(withoutKeys(), { CI: 'true' })
  process.env = { DIMSUM_TASK_RUN: '1' }
  assert.throws(() => getKey('ELEVENLABS_API_KEY'), /DimSum/)
})

test('key management help lists only the ongoing commands', () => {
  const result = spawnSync(process.execPath, ['scripts/keys/cli.mjs', '--help'], { cwd: root, encoding: 'utf8', env: withoutKeys() })
  assert.equal(result.status, 0, result.stderr)
  const commands = [...result.stdout.matchAll(/^npm run keys -- (\w+)/gm)].map((match) => match[1])
  assert.deepEqual(commands, ['status', 'set', 'remove'])
})

test('MCP receives only its provider key, no secret in argv or output', (t) => {
  const dir = scratch(t)
  writeFileSync(join(dir, 'uvx'), `#!/bin/sh
test "$ELEVENLABS_API_KEY" = fixture && test -z "$OPENAI_API_KEY$TYPESAFE_API_KEY$VITE_POSTHOG_KEY" &&
test "$*" = "elevenlabs-mcp@0.12.2"
`, { mode: 0o700 })
  const result = spawnSync('bash', ['scripts/mcp/elevenlabs.sh'], {
    cwd: root, encoding: 'utf8',
    env: { PATH: dir + ':' + process.env.PATH, CI: 'true', ELEVENLABS_MCP_BASE_PATH: dir,
      ...Object.fromEntries(names.map((name) => [name, 'fixture'])) },
  })
  assert.equal(result.status, 0, result.stderr)
  assert.equal(result.stdout + result.stderr, '')
})

test('a fork preview builds without a token but rejects a personal key', () => {
  const resolve = (token) => spawnSync(process.execPath, ['--input-type=module', '-e', `
    import { resolveConfig } from 'vite'
    const config = await resolveConfig({ logLevel: 'silent' }, 'build')
    if (config.env.VITE_POSTHOG_KEY || config.envDir !== false) process.exit(2)
  `], {
    cwd: root, encoding: 'utf8',
    env: { ...withoutKeys(), CI: 'true', VITE_POSTHOG_ENABLED: 'perf', VITE_POSTHOG_KEY: token },
  })
  const missing = resolve('')
  assert.equal(missing.status, 0, missing.stderr)
  const personal = resolve('phx_fixture')
  assert.equal(personal.status, 1)
  assert.match(personal.stderr, /public phc_/)
  assert.ok(!personal.stderr.includes('phx_fixture'))
})
