// The beach house's recorded sounds: one mp3 per sfx.json entry, made by scripts/generate-sfx.mjs (ElevenLabs).
// `houseClip('gulp')` is that clip's URL ('' if it hasn't been made: the sound plays its synth stand-in).
const files = import.meta.glob('./*.mp3', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
export const houseClip = (id: string) => files[`./${id}.mp3`] ?? ''
