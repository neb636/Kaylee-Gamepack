import type { PlaceMeta } from '../../types'
import { art } from './art'
import { L } from './lines'
import { PINS } from './mapLand'

/** A pin's spot on the map, in % of the picture (mapLand.ts, written with the map). */
const pin = (id: keyof typeof PINS) => ({ x: PINS[id][0], y: PINS[id][1] })

// China: five pins on the hand-drawn map (their spots come from mapLand.ts), any order, then the Dragon Parade. The
// Tea Hill is the sixth: it is being built, so only its own links open it (`inTheWorks`).
const meta: PlaceMeta = {
  id: 'china',
  name: 'China',
  emoji: '🐼',
  flag: 'china',
  globe: { lon: 105, lat: 37 },
  friend: { name: 'Dou Dou the puppy', img: art.doudou },
  trophyTitle: 'China Explorer',
  activities: [
    { id: 'bamboo', name: 'Bamboo Forest', icon: '🎋', pos: pin('bamboo'), sticker: { name: 'Giant panda', img: art.baobao, fact: L.stickers.bamboo } },
    { id: 'wall', name: 'The Great Wall', icon: '🧱', pos: pin('wall'), sticker: { name: 'Golden snub-nosed monkey', img: art.houhou, fact: L.stickers.wall } },
    { id: 'hotpot', name: 'Hotpot Night', icon: '🍲', pos: pin('hotpot'), sticker: { name: 'Red panda', img: art.hong, fact: L.stickers.hotpot } },
    { id: 'ice', name: 'The Ice Castle', icon: '❄️', pos: pin('ice'), sticker: { name: 'Amur tiger', img: art.tiger, fact: L.stickers.ice } },
    { id: 'dumplings', name: 'Dumpling House', icon: '🥟', pos: pin('dumplings'), sticker: { name: 'Pekingese puppy', img: art.doudou, fact: L.stickers.dumplings } },
  ],
  inTheWorks: [
    // The sticker is the pin's picture until Po Po's sticker is made from her puppet (before Ship).
    { id: 'tea', name: 'The Tea Hill', icon: '🍵', pos: pin('tea'), sticker: { name: 'Pangolin', img: art.pinTea, fact: L.stickers.tea } },
  ],
  facts: [
    { icon: '💬', label: 'Nǐ hǎo!', say: L.facts.hello },
    { icon: '🏙️', label: 'Shanghai', say: L.facts.shanghai },
    { icon: '🥟', label: 'Dumplings', say: L.facts.dumplings },
    { icon: '🍵', label: 'Dim sum', say: L.facts.dimsum },
    { icon: '🏮', label: 'New Year', say: L.facts.newYear },
    { icon: '🐼', label: 'Pandas', say: L.facts.pandas },
    { icon: '🧱', label: 'Great Wall', say: L.facts.wall },
    { icon: '🗺️', label: 'Big country', say: L.facts.big },
    { icon: '💖', label: 'Xièxie!', say: L.facts.thanks },
    { icon: '✋', label: '1, 2, 3', say: L.facts.counting },
    { icon: '❤️', label: 'Red', say: L.facts.red },
    { icon: '🐉', label: 'Dragons', say: L.facts.dragons },
    { icon: '🐂', label: 'Year of the Ox', say: L.facts.ox },
    { icon: '🥢', label: 'Chopsticks', say: L.facts.chopsticks },
    { icon: '🪁', label: 'Inventions', say: L.facts.inventions },
    { icon: '😋', label: 'Hǎo chī!', say: L.facts.haochi },
    { icon: '🚩', label: 'Flag', say: L.facts.flag },
    { icon: '👨‍👩‍👧', label: 'People', say: L.facts.people },
  ],
  coloringPages: [
    { id: 'china-baobao', img: art.colorBaobao },
    { id: 'china-cheffu', img: art.colorCheffu },
    { id: 'china-dragon', img: art.colorDragon },
    { id: 'china-lantern', img: art.colorLantern },
    { id: 'china-ox', img: art.colorOx },
    { id: 'china-shanghai', img: art.colorShanghai },
    { id: 'china-wall', img: art.colorWall },
  ],
  // Real-world videos for the Theater (button in the country's top bar). `after` offers one when that activity is done.
  videos: [
    { id: 'pandas', youtubeId: '3wfKUtBlmbA', icon: '🐼', title: 'Real baby pandas', say: L.videos.pandas, after: 'bamboo' },
    { id: 'wall', youtubeId: 'pZGgHmqySa8', icon: '🧱', title: 'The Great Wall for Kids', say: L.videos.wall, after: 'wall' },
    { id: 'red-pandas', youtubeId: 'bQTr5gL-lh4', icon: '🦊', title: 'Real red pandas', say: L.videos.redPandas, after: 'hotpot' },
    { id: 'dumplings', youtubeId: 'kSYHUdR6bow', icon: '🥟', title: 'Molly Makes Chinese Dumplings', say: L.videos.dumplings, after: 'dumplings' },
    { id: 'dragon-dance', youtubeId: 'hcWaPMg-rf8', icon: '🐉', title: 'How to Dragon Dance for Kids', say: L.videos.dragonDance },
    { id: 'harbin', youtubeId: 'QMiHrHyOjzE', icon: '❄️', title: 'Harbin Ice and Snow Festival', say: L.videos.harbin, after: 'ice', start: 16, tall: true },
    { id: 'new-year', youtubeId: 'OND-2-ZwmUI', icon: '🧧', title: 'Chinese New Year', say: L.videos.newYear },
    { id: 'overview', youtubeId: 'IouJbmaaa6g', icon: '🌏', title: 'Where is China?', say: L.videos.overview },
  ],
  passportLine: L.passport,
  createdAt: '2026-09-27',
}
export default meta
