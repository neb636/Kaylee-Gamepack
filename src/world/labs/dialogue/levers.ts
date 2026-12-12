// Every lever that shapes a character's voice, for each provider: the ones cast.json sets, the ones speech.ts turns at
// playback, and the ones the provider offers that the recorder holds still (and why). The character page shows each
// with that character's value; the voice catalog shows the full list. When the recorder learns a new lever, move it
// from 'fixed' to 'cast' here.
import { ELEVEN_MODEL, OPENAI_MODEL, type CastSpeaker, type Provider } from '../../../sdk/voice-request'

export type LeverKind = 'cast' | 'playback' | 'fixed'

export interface Lever {
  /** The cast.json key (or the request field, for a fixed one). */
  key: string
  label: string
  what: string
  /** What it can be. */
  range: string
  /** What you get when it is left out. */
  normal: string
  kind: LeverKind
  /** Where to change it, or why it is held still. */
  where: string
  /** This character's value, if they set one. */
  value?: (s: CastSpeaker) => unknown
}

const ours: Lever[] = [
  {
    key: 'speed',
    label: 'Speed',
    what: 'How fast they talk, without raising the voice. 1.1 is a touch quicker, 0.9 a touch slower.',
    range: 'OpenAI 0.25-4, ElevenLabs 0.7-1.2',
    normal: '1',
    kind: 'cast',
    where: 'cast.json "speed" (sent to the provider)',
    value: (s) => s.speed ?? s.settings?.speed,
  },
  {
    key: 'pitch',
    label: 'Pitch',
    what: 'Shifts the recorded voice up or down, keeping its length. Small animals +2..+4, big ones -1..-2.',
    range: 'semitones, about -4..+4 before it sounds processed',
    normal: '0 (as recorded)',
    kind: 'cast',
    where: 'cast.json "pitch" (ffmpeg, after recording)',
    value: (s) => s.pitch,
  },
  {
    key: 'volume',
    label: 'Volume',
    what: 'How loud the clip plays in the game. No re-recording.',
    range: '0-1',
    normal: '1 (Sparkle 0.82)',
    kind: 'playback',
    where: 'VOLUME in src/sdk/speech.ts',
  },
  {
    key: 'trim',
    label: 'Silence trim',
    what: 'Cuts the dead air the providers leave at both ends of a clip.',
    range: 'on',
    normal: 'on, below -50 dB',
    kind: 'fixed',
    where: 'postProcess in src/sdk/voice-request.ts, the same for everyone',
  },
  {
    key: 'loudness',
    label: 'Loudness',
    what: 'Evens out every clip so every speaker is equally loud.',
    range: 'on',
    normal: '-16 LUFS, 24 kHz mono mp3 at 64 kbps',
    kind: 'fixed',
    where: 'postProcess in src/sdk/voice-request.ts, the same for everyone',
  },
]

export const OPENAI_VOICES = ['alloy', 'ash', 'ballad', 'cedar', 'coral', 'echo', 'fable', 'marin', 'nova', 'onyx', 'sage', 'shimmer', 'verse']

const openai: Lever[] = [
  {
    key: 'voice',
    label: 'Voice',
    what: 'Which of OpenAI’s voices reads the line.',
    range: OPENAI_VOICES.join(', '),
    normal: '(required)',
    kind: 'cast',
    where: 'cast.json "voice"; hear them all in the Voices tab',
    value: (s) => s.voice,
  },
  {
    key: 'instructions',
    label: 'Direction',
    what: 'How to act the line, in plain words: who they are, age, mood, accent, pace, warmth, whispering, laughing. The biggest lever OpenAI has.',
    range: 'free text',
    normal: 'none: a plain reading',
    kind: 'cast',
    where: 'cast.json "instructions"',
    value: (s) => s.instructions,
  },
  {
    key: 'model',
    label: 'Model',
    what: 'tts-1 and tts-1-hd sound flatter and ignore the direction.',
    range: 'gpt-4o-mini-tts, tts-1, tts-1-hd',
    normal: OPENAI_MODEL,
    kind: 'fixed',
    where: 'OPENAI_MODEL in src/sdk/voice-request.ts, the same for everyone (only this one takes direction)',
  },
  {
    key: 'response_format',
    label: 'Format',
    what: 'The file OpenAI sends back.',
    range: 'mp3, opus, aac, flac, wav, pcm',
    normal: 'wav, then our ffmpeg makes the mp3',
    kind: 'fixed',
    where: 'the recorder',
  },
]

const elevenlabs: Lever[] = [
  {
    key: 'voice',
    label: 'Voice',
    what: 'The ElevenLabs voice id: a designed or library voice in your collection. The voice is most of the acting.',
    range: 'any voice id in your collection',
    normal: '(required)',
    kind: 'cast',
    where: 'cast.json "voice"; your collection is in the Voices tab',
    value: (s) => s.voice,
  },
  {
    key: 'model',
    label: 'Model',
    what: 'eleven_v4 is the newest (Dad’s cloned voice uses it); eleven_v3 is the most expressive and understands [laughs]-style tags; v2 is steadier; flash and turbo are faster and plainer.',
    range: 'eleven_v4, eleven_v3, eleven_multilingual_v2, eleven_flash_v2_5, eleven_turbo_v2_5',
    normal: ELEVEN_MODEL,
    kind: 'cast',
    where: 'cast.json "model"',
    value: (s) => s.model,
  },
  {
    key: 'settings.stability',
    label: 'Stability',
    what: 'Low: more emotional and varied take to take. High: even and steady. eleven_v3 takes 0 (creative), 0.5 (natural) or 1 (robust).',
    range: '0-1',
    normal: 'the voice’s saved setting',
    kind: 'cast',
    where: 'cast.json "settings.stability"',
    value: (s) => s.settings?.stability,
  },
  {
    key: 'settings.similarity_boost',
    label: 'Similarity',
    what: 'How closely it sticks to the original voice. Too high can copy its noise.',
    range: '0-1',
    normal: 'the voice’s saved setting',
    kind: 'cast',
    where: 'cast.json "settings.similarity_boost"',
    value: (s) => s.settings?.similarity_boost,
  },
  {
    key: 'settings.style',
    label: 'Style',
    what: 'Exaggerates the voice’s own style. Costs some stability; 0 is usual.',
    range: '0-1',
    normal: 'the voice’s saved setting',
    kind: 'cast',
    where: 'cast.json "settings.style"',
    value: (s) => s.settings?.style,
  },
  {
    key: 'settings.use_speaker_boost',
    label: 'Speaker boost',
    what: 'Pushes it closer to the original speaker; a bit slower to make.',
    range: 'true, false',
    normal: 'the voice’s saved setting',
    kind: 'cast',
    where: 'cast.json "settings.use_speaker_boost"',
    value: (s) => s.settings?.use_speaker_boost,
  },
  {
    key: 'tags',
    label: 'Audio tags',
    what: 'eleven_v3 acts tags written in the line: [laughs], [whispers], [sighs], [excited]. They would also show in lines.ts and the word check.',
    range: 'words in brackets, in the text',
    normal: 'none',
    kind: 'fixed',
    where: 'not used yet: the line text is what she hears and what the transcription check compares',
  },
  {
    key: 'seed',
    label: 'Seed',
    what: 'The same seed and settings give nearly the same take again.',
    range: 'a number',
    normal: 'random',
    kind: 'fixed',
    where: 'not sent: a bad take is redone by deleting its voice-map.json entry',
  },
  {
    key: 'previous_text',
    label: 'Context',
    what: 'The line before and after, so the reading flows from one line to the next.',
    range: 'text',
    normal: 'none',
    kind: 'fixed',
    where: 'not sent: each line is recorded on its own',
  },
  {
    key: 'language_code',
    label: 'Language',
    what: 'Forces the language the line is read in.',
    range: 'ISO code (en, th...)',
    normal: 'detected from the text',
    kind: 'fixed',
    where: 'not sent',
  },
  {
    key: 'instructions',
    label: 'Direction',
    what: 'Who the character is. Notes for people: ElevenLabs takes no direction; the voice and tags carry the acting.',
    range: 'free text',
    normal: 'none',
    kind: 'cast',
    where: 'cast.json "instructions" (not sent)',
    value: (s) => s.instructions,
  },
]

export const LEVERS: Record<Provider, Lever[]> = { openai: [...openai, ...ours], elevenlabs: [...elevenlabs, ...ours] }

export const KIND_NAME: Record<LeverKind, string> = { cast: 'cast.json', playback: 'playback', fixed: 'held still' }
