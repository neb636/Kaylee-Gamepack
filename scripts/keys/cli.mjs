import { createInterface } from 'node:readline/promises'
import { keychain, names } from './credentials.mjs'

const usage = `npm run keys -- status
npm run keys -- set NAME       Add or replace a key at a hidden prompt
npm run keys -- remove NAME    Confirm before removing a local key

${names.join('  ')}`

async function confirmRemoval(name) {
  if (!process.stdin.isTTY || !process.stdout.isTTY) throw new Error('Confirmation requires an interactive terminal.')
  const terminal = createInterface({ input: process.stdin, output: process.stdout })
  try {
    return await terminal.question(`Remove ${name} from Keychain? Type REMOVE to confirm: `) === 'REMOVE'
  } finally {
    terminal.close()
  }
}

async function main([command = 'help', name, ...extra]) {
  if (extra.length) throw new Error(usage)
  if (name === undefined) {
    if (command === 'help' || command === '--help') return console.log(usage)
    if (command === 'status') {
      for (const key of names) console.log(key.padEnd(20), keychain('status', key) ? 'Configured' : 'Missing')
      return
    }
  }
  if (!names.includes(name)) throw new Error(usage)
  if (command === 'set') {
    if (!process.stdin.isTTY) throw new Error('Run set in an interactive terminal.')
    keychain('set', name)
    return console.log(name, 'configured')
  }
  if (command === 'remove') {
    if (await confirmRemoval(name)) console.log(name, keychain('remove', name) ? 'removed' : 'already missing')
    return
  }
  throw new Error(usage)
}

main(process.argv.slice(2)).catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
