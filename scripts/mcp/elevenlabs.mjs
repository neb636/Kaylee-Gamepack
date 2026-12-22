import { spawn } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { getKey, withoutKeys } from '../keys/credentials.mjs'

// uvx starts the MCP over stdio. Keep all other provider keys out of its environment.
const env = withoutKeys()
env.ELEVENLABS_API_KEY = getKey('ELEVENLABS_API_KEY')
env.ELEVENLABS_MCP_BASE_PATH ||= resolve(import.meta.dirname, '../../art/source/sfx')
env.ELEVENLABS_MCP_OUTPUT_MODE ||= 'files'
mkdirSync(env.ELEVENLABS_MCP_BASE_PATH, { recursive: true })

const child = spawn('uvx', ['elevenlabs-mcp@0.12.2'], { env, stdio: 'inherit' })
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => child.kill(signal))
child.on('exit', (code) => { process.exitCode = code ?? 1 })
