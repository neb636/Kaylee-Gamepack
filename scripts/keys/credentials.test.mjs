import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, symlinkSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { cleanup, importKeys } from './cli.mjs'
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

test('migration adds only absent keys and cleanup preserves nonmatching files', async (t) => {
  const root = scratch(t)
  const log = t.mock.method(console, 'log', () => {})
  const secret = 'sample-test-token'
  const items = new Map([['OPENAI_API_KEY', secret]])
  const store = (op, key, value) => {
    assert.ok(names.includes(key))
    if (op === 'read') return items.get(key)
    assert.equal(op, 'import')
    if (items.has(key)) return false
    items.set(key, value)
    return true
  }
  const file = (dir) => join(dir, '.env')
  const create = (name, text) => {
    const dir = join(root, name)
    mkdirSync(dir)
    if (text) writeFileSync(file(dir), text)
    return dir
  }
  const main = create('main', 'OPENAI_API_KEY=old\nTYPESAFE_API_KEY="dummy"\nUNRELATED=other')
  importKeys(main, store)
  assert.deepEqual([...items], [['OPENAI_API_KEY', secret], ['TYPESAFE_API_KEY', 'dummy']])
  const match = `OPENAI_API_KEY=${secret}\nVITE_POSTHOG_HOST=https://us.i.posthog.com\n`
  const copy = create('copy', match)
  const edited = create('edited', match)
  const tracked = create('tracked', match)
  for (const dir of [copy, edited, tracked]) execFileSync('git', ['init', '-q'], { cwd: dir })
  execFileSync('git', ['add', '-f', '.env'], { cwd: tracked })
  const link = create('link')
  symlinkSync(file(copy), file(link))
  const keep = [main, edited, tracked, create('extra', match + 'OTHER=x'), create('duplicate', match + match),
    create('host', match.replace('us.i.', 'eu.i.')), create('missing', 'ELEVENLABS_API_KEY=missing')]
  const dirs = [...keep, link, copy]
  await cleanup(dirs, store)
  await cleanup(dirs, store, async () => false)
  assert.ok(existsSync(file(copy)))
  await cleanup(dirs, store, async () => {
    writeFileSync(file(edited), 'OTHER=changed')
    return true
  })
  assert.ok(!existsSync(file(copy)))
  for (const dir of keep) assert.ok(existsSync(file(dir)))
  assert.ok(!JSON.stringify(log.mock.calls).includes(secret))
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
