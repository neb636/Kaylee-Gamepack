// Send only base64 to stdout for the agent's audio input. Short windows keep
// shell output bounded. Preserve relative levels, including across loop seams.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'

const [file, start = '0', mode] = process.argv.slice(2)
if (!file || !existsSync(file) || !Number.isFinite(+start) || +start < 0 || (mode && mode !== '--loop')) {
  throw new Error('Usage: node scripts/listen.mjs <audio file> [start seconds] [--loop]')
}
const wav = execFileSync('ffmpeg', [
  '-v', 'error', '-nostdin', ...(mode ? ['-stream_loop', '1'] : []), '-i', file,
  '-ss', String(+start), '-t', '8', '-ac', '1', '-ar', '24000', '-f', 'wav', 'pipe:1',
])
if (wav.length <= 80) throw new Error('No audio in this window')
process.stdout.write(wav.toString('base64'))
