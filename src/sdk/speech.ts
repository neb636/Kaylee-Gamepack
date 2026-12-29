// Pre-rendered character voices. Every line is generated ahead of time (scripts/generate-voice.mjs, OpenAI TTS).
// The iPad only downloads and plays audio; it never calls a speech service.
import { skipRecordedAudio } from './skipRecordedAudio'

/**
 * Something to say: a plain string (Sparkle says it), or `{ text, voice }` for another speaker from a cast.json,
 * e.g. `{ text: "G'day!", voice: 'pip' }`. Every line must be listed in its folder's voice-lines.json.
 */
export type Line = string | { text: string; voice: string }
export const DEFAULT_VOICE = 'sparkle'
export const lineText = (line: Line) => (typeof line === 'string' ? line : line.text)
export const lineVoice = (line: Line) => (typeof line === 'string' ? DEFAULT_VOICE : line.voice)

type MapEntry = string | { text: string; voice: string; ms?: number; file?: string }
const manifests = {
  ...import.meta.glob('../shell/voice-map.json', { eager: true, import: 'default' }),
  ...import.meta.glob('../world/voice-map.json', { eager: true, import: 'default' }),
  ...import.meta.glob('../world/places/*/voice-map.json', { eager: true, import: 'default' }),
} as Record<string, MapEntry[]>
const files = {
  ...import.meta.glob('../shell/voice/*.mp3', { eager: true, query: '?url', import: 'default' }),
  ...import.meta.glob('../world/voice/*.mp3', { eager: true, query: '?url', import: 'default' }),
  ...import.meta.glob('../world/places/*/voice/*.mp3', { eager: true, query: '?url', import: 'default' }),
} as Record<string, string>

const keyOf = (voice: string, text: string) => `${voice}|${text}`
const clips = new Map<string, { url: string; ms: number }>()
for (const [manifest, lines] of Object.entries(manifests)) {
  const folder = manifest.slice(0, -'/voice-map.json'.length)
  lines.forEach((entry, index) => {
    const { text, voice = DEFAULT_VOICE, ms = 0, file: name = `${String(index).padStart(3, '0')}.mp3` } = typeof entry === 'string' ? { text: entry } : entry
    const file = `${folder}/voice/${name}`
    if (files[file]) clips.set(keyOf(voice, text), { url: files[file], ms })
  })
}

let context: AudioContext | undefined

// Playback volume per speaker (1 = as recorded). Sparkle talks the most, so she sits a little under the others.
// Set here, not in cast.json: a cast.json change re-records the speaker's clips. Try values with ?sparkleVolume=0.5.
const VOLUME: Record<string, number> = { sparkle: 0.82, bird: 1.2 }
/** A speaker's playback volume (the dialogue lab shows it on their page). */
export const volumeOf = (voice: string) => {
  const tryIt = Number(new URLSearchParams(location.search).get(`${voice}Volume`) ?? NaN)
  return Number.isFinite(tryIt) ? tryIt : (VOLUME[voice] ?? 1)
}
/** Where a speaker's clip plays: straight to the speakers, or through a gain node when their volume isn't 1. */
function output(ctx: AudioContext, voice: string): AudioNode {
  const volume = volumeOf(voice)
  if (volume === 1) return ctx.destination
  const gain = ctx.createGain()
  gain.gain.value = volume
  gain.connect(ctx.destination)
  return gain
}
let current: { stop: () => void; voice: string; analyser?: AnalyserNode } | undefined
let generation = 0
let tail: Promise<void> = Promise.resolve()
const decoded = new Map<string, Promise<AudioBuffer>>()

function audio(): AudioContext | undefined {
  if (!context && typeof AudioContext !== 'undefined') context = new AudioContext()
  return context
}

async function bufferFor(url: string, ctx: AudioContext): Promise<AudioBuffer> {
  let pending = decoded.get(url)
  if (!pending) {
    // A clip recorded over in the dialogue lab keeps its URL: fetch it past the cache once (forgetClips).
    const fresh = lab?.stale.delete(url)
    pending = fetch(url, fresh ? { cache: 'no-store' } : undefined)
      .then((response) => {
        if (!response.ok) throw new Error(`Audio download failed: ${response.status}`)
        return response.arrayBuffer()
      })
      .then((bytes) => ctx.decodeAudioData(bytes))
    decoded.set(url, pending)
    pending.catch(() => decoded.delete(url))
  }
  return pending
}

export interface SayOptions {
  /** Stop whatever is being said first (default true). Pass false to queue after it. */
  interrupt?: boolean
  /** Kept for compatibility with games using the previous speech API. */
  rate?: number
  pitch?: number
}

/** Tests and QA read this to measure how much talking happens (automated browsers skip the audio). */
declare global {
  interface Window {
    __kayleeSpeech?: { text: string; voice: string; ms: number; at: number }[]
  }
}

/** Speak a line in its character's recorded voice. Resolves when playback ends. */
export function say(line: Line, { interrupt = true }: SayOptions = {}): Promise<void> {
  const text = lineText(line)
  const voice = lineVoice(line)
  if (!text) return Promise.resolve()
  if (skipRecordedAudio()) {
    const clip = clips.get(keyOf(voice, text))
    if (!clip) console.error(`Missing voice clip: [${voice}] ${JSON.stringify(text)}`)
    ;(window.__kayleeSpeech ??= []).push({ text, voice, ms: clip?.ms ?? 0, at: performance.now() })
    said = { text, voice, ms: clip?.ms ?? 0 }
    return new Promise((resolve) => setTimeout(resolve, 30))
  }

  if (interrupt) {
    generation++
    current?.stop()
    current = undefined
  }
  const mine = generation
  const run = async () => {
    const url = clips.get(keyOf(voice, text))?.url
    if (!url) {
      console.error(`Missing voice clip: [${voice}] ${JSON.stringify(text)}`)
      return
    }
    const ctx = audio()
    if (!ctx) return
    try {
      if (ctx.state === 'suspended') await ctx.resume()
      const buffer = await bufferFor(url, ctx)
      if (mine !== generation) return
      await new Promise<void>((resolve) => {
        const source = ctx.createBufferSource()
        source.buffer = buffer
        const analyser = ctx.createAnalyser()
        analyser.fftSize = 512
        // The mouth reads the clip before the volume, so a quieter speaker's mouth still moves as much.
        source.connect(analyser)
        source.connect(output(ctx, voice))
        let finished = false
        const finish = () => {
          if (finished) return
          finished = true
          if (current?.stop === stop) current = undefined
          resolve()
        }
        const stop = () => { source.stop(); finish() }
        current = { stop, voice, analyser }
        said = { text, voice, ms: buffer.duration * 1000 }
        source.onended = finish
        source.start()
      })
    } catch (error) {
      console.error('Voice playback failed:', error)
    }
  }

  const result = interrupt ? run() : tail.then(run)
  tail = result.catch(() => {})
  return result
}

/** Plays `buffer` as `voice` (its volume, the mouth's analyser), stopping what's being said. */
async function playBuffer(buffer: AudioBuffer, voice: string): Promise<void> {
  generation++
  current?.stop()
  current = undefined
  const ctx = audio()
  if (!ctx) return
  if (ctx.state === 'suspended') await ctx.resume()
  await new Promise<void>((resolve) => {
    const source = ctx.createBufferSource()
    source.buffer = buffer
    const analyser = ctx.createAnalyser()
    analyser.fftSize = 512
    source.connect(analyser)
    source.connect(output(ctx, voice))
    const stop = () => {
      source.stop()
      resolve()
    }
    current = { stop, voice, analyser }
    source.onended = () => {
      if (current?.stop === stop) current = undefined
      resolve()
    }
    source.start()
  })
}

// ---------------------------------------------------------------- the dialogue lab's before and after (dev only)
// Inside DimSum the dialogue lab records lines again (Record) and plays each new take beside the one it replaced. A
// recording changes voice-map.json, which Vite hot-updates by running this module again (no page reload, measured):
// so the old takes live on `globalThis`, not in this module, and survive it. A clip recorded over under the same name
// (a settings change) keeps its URL, so it's also fetched past the cache once. In a build, none of this exists.
interface LabClips {
  /** The take each line had before its recording, by `voice|text` of the line now. */
  before: Map<string, AudioBuffer>
  /** URLs to fetch past the cache once. */
  stale: Set<string>
}
const lab: LabClips | undefined = import.meta.env.DEV
  ? ((globalThis as { __kayleeLabClips?: LabClips }).__kayleeLabClips ??= { before: new Map(), stale: new Set() })
  : undefined

/** The clip's URL for a repo path (`src/world/places/peru/voice/ab12.mp3`), if this build has it. */
const urlOfPath = (path: string) => files[`../${path.replace(/^src\//, '')}`]

/**
 * Keeps the take each line has now, to play beside its next one: `from` is the line it replaces when the words changed
 * (its old words' clip), else the line itself (a settings change records over the same clip). Resolves how many it kept.
 */
export async function keepBefore(pairs: { line: Line; from?: Line }[]): Promise<number> {
  const ctx = audio()
  if (!lab || !ctx) return 0
  let kept = 0
  await Promise.all(
    pairs.map(async ({ line, from = line }) => {
      const url = clips.get(keyOf(lineVoice(from), lineText(from)))?.url
      if (!url) return
      const buffer = await bufferFor(url, ctx).catch(() => undefined)
      if (!buffer) return
      lab.before.set(keyOf(lineVoice(line), lineText(line)), buffer)
      kept++
    }),
  )
  return kept
}

/**
 * Forgets the decoded clips at these repo paths (a recording just wrote them), so the next play fetches the new take.
 * A line whose take was decoded and isn't kept yet keeps it as its "before".
 */
export function forgetClips(paths: string[]): void {
  if (!lab) return
  for (const path of paths) {
    const url = urlOfPath(path)
    if (!url) continue
    const old = decoded.get(url)
    if (old)
      for (const [key, clip] of clips)
        if (clip.url === url && !lab.before.has(key)) void old.then((buffer) => lab.before.has(key) || lab.before.set(key, buffer), () => undefined)
    decoded.delete(url)
    lab.stale.add(url)
  }
}

/** Whether the line has a take from before its last recording (the dialogue lab's A/B). */
export const hasBefore = (line: Line) => Boolean(lab?.before.has(keyOf(lineVoice(line), lineText(line))))

/** Plays the line's take from before its last recording. */
export function sayBefore(line: Line): Promise<void> {
  const buffer = lab?.before.get(keyOf(lineVoice(line), lineText(line)))
  return buffer ? playBuffer(buffer, lineVoice(line)) : Promise.resolve()
}

/** Plays a line at the same time as whatever is being said (two friends saying it together, one at each end of the
 *  world): no interrupt, no queue. */
export function sayAlong(line: Line): void {
  const text = lineText(line)
  const voice = lineVoice(line)
  if (!text) return
  if (skipRecordedAudio()) {
    const clip = clips.get(keyOf(voice, text))
    if (!clip) console.error(`Missing voice clip: [${voice}] ${JSON.stringify(text)}`)
    ;(window.__kayleeSpeech ??= []).push({ text, voice, ms: clip?.ms ?? 0, at: performance.now() })
    return
  }
  const url = clips.get(keyOf(voice, text))?.url
  const ctx = audio()
  if (!url || !ctx) return
  // stopSpeaking() stops these too: a line still downloading when she skips the film or leaves never starts, and one
  // already playing stops with the rest.
  const gen = generation
  void bufferFor(url, ctx)
    .then((buffer) => {
      if (gen !== generation) return
      const source = ctx.createBufferSource()
      source.buffer = buffer
      source.connect(output(ctx, voice))
      along.add(source)
      source.onended = () => along.delete(source)
      source.start()
    })
    .catch((error) => console.error('Voice playback failed:', error))
}
/** Lines playing along (sayAlong), so stopSpeaking() can stop them. */
const along = new Set<AudioBufferSourceNode>()

/** How long a line's recorded clip is (ms from the voice map; 0 if it has no clip yet). Films time their beats by it, so
 *  a cutscene keeps its pace in test browsers too, where the audio is skipped. */
export function lineMs(line: Line): number {
  return clips.get(keyOf(lineVoice(line), lineText(line)))?.ms ?? 0
}

/** Whether a line has a recorded clip (the dialogue lab flags the ones that don't yet). */
export function hasClip(line: Line): boolean {
  return clips.has(keyOf(lineVoice(line), lineText(line)))
}

export function stopSpeaking() {
  generation++
  current?.stop()
  current = undefined
  for (const source of along) source.stop()
  along.clear()
}

/** Call from the first tap to allow later audio on iPad. */
export function unlockSpeech() {
  const ctx = audio()
  if (ctx?.state === 'suspended') void ctx.resume()
}

/** Who is talking right now (a cast speaker id), if anyone. */
export function speakingVoice(): string | undefined {
  return current?.analyser ? current.voice : undefined
}

/** A line somebody started to say. */
export interface Said {
  readonly text: string
  readonly voice: string
  /** How long it is. */
  readonly ms: number
}
let said: Said | undefined
/** The last line that started, a new object each time (it stays after the line ends): a face acts out what it's saying
 *  (living/living.ts). Robots' browsers, which skip the audio, get it too. */
export const lastSaid = (): Said | undefined => said

declare global {
  interface Window {
    /** QA only (automated browsers skip the audio): pretends `voice` is talking, so a robot can film a mouth moving.
     *  Returns how loud (0..1) and how bright (0..1) it is right now. */
    __kayleeMouth?: (voice: string) => [level: number, tone: number] | undefined
  }
}

let samples: Float32Array<ArrayBuffer> | undefined
/** How loud `voice` is right now, 0 (silent or someone else is talking) to 1. Puppets use it to move their mouths. */
export function speechLevel(voice: string): number {
  if (navigator.webdriver && window.__kayleeMouth) return window.__kayleeMouth(voice)?.[0] ?? 0
  const analyser = current?.voice === voice ? current.analyser : undefined
  if (!analyser) return 0
  if (!samples || samples.length !== analyser.fftSize) samples = new Float32Array(analyser.fftSize)
  analyser.getFloatTimeDomainData(samples)
  let sum = 0
  for (let i = 0; i < samples.length; i++) sum += samples[i] * samples[i]
  return Math.min(1, Math.sqrt(sum / samples.length) * 5)
}

let bins: Uint8Array<ArrayBuffer> | undefined
/** How bright `voice` sounds right now: 0 a dark round sound ("oo", "oh", "mm"), 0.5 an open "ah", 1 a bright thin one
 *  ("ee", "ss", "t"). 0.5 when they are silent. A mouth that changes shape with it, not only how far it opens, reads as
 *  words. (Where the sound's weight sits between 250 Hz and 6 kHz: the middle of a voice's spectrum.) */
export function speechTone(voice: string): number {
  if (navigator.webdriver && window.__kayleeMouth) return window.__kayleeMouth(voice)?.[1] ?? 0.5
  const analyser = current?.voice === voice ? current.analyser : undefined
  if (!analyser) return 0.5
  if (!bins || bins.length !== analyser.frequencyBinCount) bins = new Uint8Array(analyser.frequencyBinCount)
  analyser.getByteFrequencyData(bins)
  const hz = analyser.context.sampleRate / analyser.fftSize
  const from = Math.max(1, Math.round(250 / hz)), to = Math.min(bins.length - 1, Math.round(6000 / hz))
  let sum = 0, weighted = 0
  for (let i = from; i <= to; i++) {
    // (Squared: the loud peaks of a vowel decide it, not the hiss under them.)
    const m = bins[i] * bins[i]
    sum += m
    weighted += m * i * hz
  }
  if (sum < 1) return 0.5
  return Math.min(1, Math.max(0, (weighted / sum - 550) / 1700))
}
