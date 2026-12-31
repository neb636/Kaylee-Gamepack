// The sea house's own recorded sound effects: one mp3 per sfx.json entry, made by scripts/generate-sfx.mjs (ElevenLabs).
// `houseClip('sea-hammer')` is that clip's URL ('' until it's made: the sound plays its stand-in, sounds.ts).
const files = import.meta.glob('./*.mp3', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
export const houseClip = (id: string) => files[`./${id}.mp3`] ?? ''
