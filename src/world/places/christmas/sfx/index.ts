// Christmas's recorded sound effects. The rest of the app already has good recordings of snow, sleigh bells, a train and
// most of what's here, so those are shared; one made for Christmas (sfx.json has the prompts; scripts/generate-sfx.mjs,
// the `sfx` skill) takes over as soon as its file is in this folder.
import knock from '../../china/activities/tea/party-sfx/knock.mp3?url'
import train from '../../china/activities/ice/sfx/toot.mp3?url'
import reindeer from '../../canada/sfx/bike-snort.mp3?url'
import munch from '../../canada/sfx/campfire-munch.mp3?url'
import top from '../../canada/sfx/campfire-shimmer.mp3?url'
import takeoff from '../../canada/sfx/snowman-bells.mp3?url'
import snowman from '../../canada/sfx/snowman-boing.mp3?url'
import drop from '../../canada/sfx/snowman-plop.mp3?url'
import cheer from '../../poles/sfx/party-cheer.mp3?url'
import gate from '../../poles/sfx/floe-twinkle.mp3?url'
import penguin from '../../poles/sfx/slide-honk-adelie.mp3?url'
import poof from '../../poles/sfx/slide-poof.mp3?url'
import snow from '../../poles/sfx/slide-snow.mp3?url'
import wind from '../../poles/sfx/slide-wind.mp3?url'
import golden from '../../poles/sfx/story-chime.mp3?url'
import grow from '../../thailand/activities/nan-trip/sfx/shroom-boing.mp3?url'
import shrink from '../../thailand/activities/nan-trip/sfx/shroom-pop.mp3?url'
import firework from '../../thailand/activities/samet-trip/sfx/fire-firework.mp3?url'

const shared: Record<string, string> = { cheer, drop, firework, gate, golden, grow, knock, munch, penguin, poof, reindeer, shrink, snow, snowman, takeoff, top, train, wind }
const files = import.meta.glob('./*.mp3', { eager: true, query: '?url', import: 'default' }) as Record<string, string>

export const url = (id: string) => files[`./${id}.mp3`] ?? shared[id] ?? ''
