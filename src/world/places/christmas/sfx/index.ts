// Christmas's recorded sound effects (sfx.json; made by scripts/generate-sfx.mjs, the `sfx` skill). `url('train')` is a
// clip's address, or '' while it hasn't been made: kit/clips.ts then plays the synth stand-in instead. Snow, wind and
// penguins already have good recordings at the Poles, so those are shared until Christmas has its own.
import cheer from '../../poles/sfx/party-cheer.mp3?url'
import gate from '../../poles/sfx/floe-twinkle.mp3?url'
import penguin from '../../poles/sfx/slide-honk-adelie.mp3?url'
import poof from '../../poles/sfx/slide-poof.mp3?url'
import snow from '../../poles/sfx/slide-snow.mp3?url'
import takeoff from '../../poles/sfx/slide-leap.mp3?url'
import wind from '../../poles/sfx/slide-wind.mp3?url'

const shared: Record<string, string> = { cheer, gate, penguin, poof, snow, takeoff, wind }
const files = import.meta.glob('./*.mp3', { eager: true, query: '?url', import: 'default' }) as Record<string, string>

export const url = (id: string) => files[`./${id}.mp3`] ?? shared[id] ?? ''
