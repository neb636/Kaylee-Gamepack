// How a cast.json speaker turns into a text-to-speech request, for both voice providers. One home for it, read by the
// recorder (scripts/generate-voice.mjs builds every request here) and the dialogue lab (its character page shows the
// same request), so what the lab shows is what was sent.
//
// A speaker is an OpenAI voice with acting `instructions` (the default), or `"provider": "elevenlabs"` with an
// ElevenLabs voice id, an optional `model` (eleven_v3) and `settings` (voice_settings). `speed` is sent to either
// provider; `pitch` (semitones) is applied afterwards by ffmpeg for both. Plain TypeScript the recorder runs with Node's type stripping: no imports, no enums.

export type Provider = 'openai' | 'elevenlabs'

export interface CastSpeaker {
  /** What people call them in the lab and the table read (not sent; else from "You are X," in the instructions). */
  name?: string
  provider?: Provider
  /** OpenAI: a voice name (coral, ballad...). ElevenLabs: a voice id. */
  voice: string
  /** Semitones, shifted by ffmpeg after recording (small animals +2..+4). */
  pitch?: number
  /** How fast they talk, 1 = normal (1.1 is a touch quicker). Sent to the provider, which speeds the speech up without
   *  raising the voice: OpenAI's `speed` (0.25-4), ElevenLabs' voice_settings.speed (0.7-1.2). */
  speed?: number
  /** OpenAI: how to act the line (sent). ElevenLabs: who the character is, for people (not sent: the voice carries it). */
  instructions?: string
  /** ElevenLabs model, default eleven_v3. */
  model?: string
  /** ElevenLabs voice_settings (stability, similarity_boost, style, speed, use_speaker_boost). */
  settings?: Record<string, number | boolean>
}

export const OPENAI_MODEL = 'gpt-4o-mini-tts'
export const ELEVEN_MODEL = 'eleven_v3'

export const providerOf = (s: CastSpeaker): Provider => s.provider ?? 'openai'
export const PROVIDER_NAME: Record<Provider, string> = { openai: 'OpenAI', elevenlabs: 'ElevenLabs' }

export interface VoiceRequest {
  provider: Provider
  url: string
  /** The JSON body, exactly as posted (the key goes in a header, never here). */
  body: Record<string, unknown>
  /** What comes back: 'wav', 'mp3', or ElevenLabs' raw 'pcm_24000' (16-bit mono). */
  format: string
}

/** The request that records `text` in this speaker's voice. `ffmpeg: false` asks for an mp3 to keep as it is. */
export function voiceRequest(speaker: CastSpeaker, text: string, { ffmpeg = true }: { ffmpeg?: boolean } = {}): VoiceRequest {
  if (providerOf(speaker) === 'elevenlabs') {
    const format = ffmpeg ? 'pcm_24000' : 'mp3_44100_64'
    const settings = speaker.speed !== undefined ? { ...speaker.settings, speed: speaker.speed } : speaker.settings
    return {
      provider: 'elevenlabs',
      url: `https://api.elevenlabs.io/v1/text-to-speech/${speaker.voice}?output_format=${format}`,
      body: { text, model_id: speaker.model ?? ELEVEN_MODEL, ...(settings ? { voice_settings: settings } : {}) },
      format,
    }
  }
  const format = ffmpeg ? 'wav' : 'mp3'
  return {
    provider: 'openai',
    url: 'https://api.openai.com/v1/audio/speech',
    body: {
      model: OPENAI_MODEL,
      voice: speaker.voice,
      input: text,
      instructions: speaker.instructions,
      ...(speaker.speed !== undefined ? { speed: speaker.speed } : {}),
      response_format: format,
    },
    format,
  }
}

/** The ffmpeg chain every clip goes through: shift the pitch, trim the silence the providers pad around a clip (dead
 *  air feels slow to a 5-year-old), even out loudness so every speaker is equally loud, 24 kHz. */
export function postProcess(pitch = 0): string[] {
  const f: string[] = []
  if (pitch) {
    const r = 2 ** (pitch / 12)
    f.push(`asetrate=${Math.round(24000 * r)}`, 'aresample=24000', `atempo=${(1 / r).toFixed(4)}`)
  }
  const trim = 'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.06'
  f.push(trim, 'areverse', trim, 'areverse', 'loudnorm=I=-16:TP=-1.5:LRA=11', 'aresample=24000')
  return f
}
