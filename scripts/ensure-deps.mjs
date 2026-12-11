#!/usr/bin/env node
// Installs packages only when they're missing or stale: `npm ci` when node_modules doesn't match package-lock.json.
// DimSum runs it before the dev server (.dimsum/tasks.json `deps`), so a fresh worktree starts without a manual install.
//
// npm keeps what it installed in node_modules/.package-lock.json. It's never byte-equal to package-lock.json (it has no
// root entry and leaves out optional packages for other platforms), so this compares the packages themselves: every
// non-optional package the lockfile names must be installed at the same version, and nothing extra may be installed.
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = (file) => {
  try {
    return JSON.parse(readFileSync(join(root, file), 'utf8'))
  } catch {
    return undefined
  }
}

/** Why node_modules needs `npm ci`, or undefined when it matches the lockfile. */
export function staleReason(lock, installed) {
  if (!lock?.packages) return 'package-lock.json is missing'
  if (!installed?.packages) return 'nothing is installed yet'
  for (const [path, want] of Object.entries(lock.packages)) {
    if (path === '' || want.optional || want.link) continue
    const have = installed.packages[path]
    if (!have) return `${path} is missing`
    if (have.version !== want.version) return `${path} is ${have.version}, the lockfile wants ${want.version}`
  }
  for (const path of Object.keys(installed.packages)) if (path && !lock.packages[path]) return `${path} isn't in the lockfile`
  return undefined
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const reason = staleReason(read('package-lock.json'), read('node_modules/.package-lock.json'))
  if (!reason) {
    console.log('Packages are up to date.')
    process.exit(0)
  }
  console.log(`Installing packages: ${reason}.`)
  if (!existsSync(join(root, 'package-lock.json'))) process.exit(1)
  const result = spawnSync('npm', ['ci', '--no-audit', '--no-fund'], { cwd: root, stdio: 'inherit' })
  process.exit(result.status ?? 1)
}
