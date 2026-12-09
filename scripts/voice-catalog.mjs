// The voice catalog for the dialogue lab (#/world/dialogue/voices): every OpenAI voice and every voice in your
// ElevenLabs collection, each saying the same baseline sentence with no acting direction (OpenAI: no instructions;
// ElevenLabs: eleven_v3 with the voice's saved settings), so they compare fairly before one goes in a cast.json.
//
//   node scripts/voice-catalog.mjs            fetch the collection, record any voice without a clip (both keys; .env)
//   node scripts/voice-catalog.mjs --redo     record every clip again (after changing SAMPLE)
//
// Writes src/world/labs/dialogue/voice-catalog.json and public/voice-catalog/<provider>-<voice>.mp3. The clips are for
// the lab only: the offline worker leaves voice-catalog/ out, so her iPad never downloads them.
import { spawn } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { postProcess, voiceRequest } from '../src/sdk/voice-request.ts'

const root = path.resolve(import.meta.dirname, '..')
const redo = process.argv.includes('--redo')
/** Your ElevenLabs collection (elevenlabs.io/app/voice-lab?collectionId=...). */
const COLLECTION = '9ZVkl3sz8y7nRYkRCm6S'
const SAMPLE = 'Hello there! Do you want to help me carry the salt? Ready... let\'s go!'
/** gpt-4o-mini-tts's voices. */
const OPENAI = ['alloy', 'ash', 'ballad', 'cedar', 'coral', 'echo', 'fable', 'marin', 'nova', 'onyx', 'sage', 'shimmer', 'verse']

const out = path.join(root, 'src/world/labs/dialogue/voice-catalog.json')
const clips = path.join(root, 'public/voice-catalog')
await mkdir(clips, { recursive: true })

const envKey = (name) => {
  if (process.env[name]) return process.env[name]
  // Worktrees have no .env of their own: the main checkout's.
  for (const f of [path.join(root, '.env'), path.join(os.homedir(), 'repos/Kaylee-Gamepack/.env')]) {
    const line = existsSync(f) && readFileSync(f, 'utf8').split('\n').reverse().find((l) => l.startsWith(`${name}=`))
    if (line) return line.slice(name.length + 1).trim().replace(/^"|"$/g, '')
  }
  throw new Error(`${name} is not set (put it in .env or the environment).`)
}
const openaiKey = envKey('OPENAI_API_KEY')
const xiKey = envKey('ELEVENLABS_API_KEY')

const run = (cmd, args) =>
  new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] })
    let o = ''
    let e = ''
    child.stdout.on('data', (c) => (o += c))
    child.stderr.on('data', (c) => (e += c))
    child.on('close', (code) => (code === 0 ? resolve(o) : reject(new Error(e.slice(-400)))))
  })

// The collection, as ElevenLabs has it now.
const res = await fetch(`https://api.elevenlabs.io/v2/voices?collection_id=${COLLECTION}&page_size=100`, { headers: { 'xi-api-key': xiKey } })
if (!res.ok) throw new Error(`ElevenLabs voices ${res.status}: ${(await res.text()).slice(0, 300)}`)
const collection = (await res.json()).voices

const old = existsSync(out) ? JSON.parse(await readFile(out, 'utf8')) : { voices: [] }
const voices = [
  ...OPENAI.map((v) => ({ provider: 'openai', voice: v, name: v[0].toUpperCase() + v.slice(1) })),
  ...collection.map((v) => ({
    provider: 'elevenlabs',
    voice: v.voice_id,
    name: v.name.trim(),
    description: v.description ?? '',
    kind: v.category,
    labels: v.labels ?? {},
    preview: v.preview_url ?? '',
  })),
]

const tmp = path.join(os.tmpdir(), `voice-catalog-${process.pid}`)
await mkdir(tmp, { recursive: true })
let made = 0
for (const v of voices) {
  const file = `${v.provider}-${v.voice}.mp3`
  const had = old.voices.find((o) => o.provider === v.provider && o.voice === v.voice && o.sample === SAMPLE)
  if (had && !redo && existsSync(path.join(clips, file))) {
    Object.assign(v, { file, ms: had.ms, sample: SAMPLE, ...(had.model ? { model: had.model } : {}) })
    continue
  }
  const auth = v.provider === 'elevenlabs' ? { 'xi-api-key': xiKey } : { Authorization: `Bearer ${openaiKey}` }
  const post = (model) => {
    const request = voiceRequest({ provider: v.provider, voice: v.voice, ...(model ? { model } : {}) }, SAMPLE)
    return fetch(request.url, { method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' }, body: JSON.stringify(request.body) }).then((r) => ({ r, request }))
  }
  let { r, request } = await post()
  // Some library voices aren't tuned for eleven_v3 ("not fine-tuned"): they work on multilingual v2.
  if (!r.ok && v.provider === 'elevenlabs' && (await r.clone().text()).includes('voice_not_fine_tuned')) {
    ;({ r, request } = await post('eleven_multilingual_v2'))
    v.model = 'eleven_multilingual_v2'
  }
  if (!r.ok) {
    const why = await r.text()
    delete v.model
    // Listed anyway, with ElevenLabs' own sample: the lab says why it can't be cast.
    v.error = why.includes('voice_not_fine_tuned') ? "ElevenLabs can't speak with it through the API yet (not fine-tuned)." : `${r.status}: ${why.slice(0, 120)}`
    console.warn(`⚠️  ${v.name}: ${v.error}`)
    continue
  }
  const raw = path.join(tmp, `${file}.raw`)
  await writeFile(raw, Buffer.from(await r.arrayBuffer()))
  const input = request.format.startsWith('pcm_') ? ['-f', 's16le', '-ar', '24000', '-ac', '1'] : []
  await run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...input, '-i', raw, '-af', postProcess(0).join(','), '-ac', '1', '-ar', '24000', '-b:a', '64k', path.join(clips, file)])
  const ms = Math.round(parseFloat(await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path.join(clips, file)])) * 1000)
  Object.assign(v, { file, ms, sample: SAMPLE })
  made++
  console.log(`${file} ${v.name} ${(ms / 1000).toFixed(1)}s`)
}
await rm(tmp, { recursive: true, force: true })

// Clips of voices that left the collection go too.
const keep = new Set(voices.map((v) => v.file).filter(Boolean))
for (const o of old.voices) if (o.file && !keep.has(o.file)) await rm(path.join(clips, o.file), { force: true })

await writeFile(out, `${JSON.stringify({ sample: SAMPLE, collection: COLLECTION, voices }, null, 2)}\n`)
console.log(`${voices.length} voices (${made} recorded) → ${path.relative(root, out)}`)
