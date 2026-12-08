import puzzleKangaroos from './assets/scene-puzzle-kangaroos.webp'
import puzzleReef from './assets/scene-puzzle-reef.webp'
import puzzleSydney from './assets/scene-puzzle-sydney.webp'
import type { PlaceMeta } from '../../types'
import { art } from './art'
import { L } from './lines'
import { PINS } from './mapLand'

/** A pin's spot on the drawn map (written with the picture by scripts/australia-map.mjs). */
const pin = (id: keyof typeof PINS) => ({ x: PINS[id][0], y: PINS[id][1] })

const meta: PlaceMeta = {
  id: 'australia',
  name: 'Australia',
  emoji: '🦘',
  flag: 'australia',
  globe: { lon: 134, lat: -25 },
  friend: { name: 'Pip the joey', img: art.pip },
  trophyTitle: 'Australia Explorer',
  // Spots sit where the real places are on the map picture (mapLand.ts).
  activities: [
    { id: 'outback', name: 'Red Outback', icon: '🏜️', pos: pin('outback'), sticker: { name: 'kangaroo', img: art.mama, fact: L.stickers.kangaroo } },
    { id: 'forest', name: 'Gum Tree Forest', icon: '🌿', pos: pin('forest'), sticker: { name: 'koala', img: art.stickerKoko, fact: L.stickers.koala } },
    { id: 'reef', name: 'Great Barrier Reef', icon: '🐠', pos: pin('reef'), sticker: { name: 'sea turtle', img: art.shelly, fact: L.stickers.turtle } },
    { id: 'stars', name: 'Starry Night', icon: '✨', pos: pin('stars'), sticker: { name: 'kookaburra', img: art.stickerKooky, fact: L.stickers.kookaburra } },
    { id: 'croc', name: 'Crocodile River', icon: '🐊', pos: pin('croc'), sticker: { name: 'crocodile', img: art.croc, fact: L.stickers.croc } },
    { id: 'postcard', name: 'Beach Postcard', icon: '🏖️', pos: pin('postcard'), sticker: { name: 'platypus', img: art.platypus, fact: L.stickers.platypus } },
  ],
  facts: [
    { icon: '☀️', label: 'Weather', say: L.facts.weather },
    { icon: '💬', label: "G'day!", say: L.facts.hello },
    { icon: '🎄', label: 'Christmas', say: L.facts.christmas },
    { icon: '🐨', label: 'Animals', say: L.facts.animals },
    { icon: '🎭', label: 'Opera House', say: L.facts.opera },
    { icon: '🌏', label: 'Continent', say: L.facts.continent },
    { icon: '🐠', label: 'Reef', say: L.facts.reef },
    { icon: '🐊', label: 'Crocodiles', say: L.facts.crocs },
  ],
  puzzles: [
    { id: 'australia-kangaroos', name: 'Outback Kangaroos', img: puzzleKangaroos },
    { id: 'australia-reef', name: 'Great Barrier Reef', img: puzzleReef },
    { id: 'australia-sydney', name: 'Sydney Harbour', img: puzzleSydney },
  ],
  coloringPages: [
    { id: 'australia-pip', img: art.colorPip },
    { id: 'australia-koala', img: art.colorKoala },
    { id: 'australia-opera', img: art.colorOpera },
    { id: 'australia-croc', img: art.colorCroc },
  ],
  // Real-world videos for the Theater (button in the country's top bar). `after` offers one when that activity is done.
  videos: [
    { id: 'kangaroo', youtubeId: '-nQzs_4WhO0', icon: '🦘', title: 'Real kangaroos', say: L.videos.kangaroo, after: 'outback' },
    { id: 'koala', youtubeId: 'oI3ADcDH0Uc', icon: '🐨', title: 'Real koalas', say: L.videos.koala, after: 'forest' },
    { id: 'reef', youtubeId: 'YN8F-Gddcb0', icon: '🐠', title: 'The Great Barrier Reef', say: L.videos.reef, after: 'reef' },
    { id: 'overview', youtubeId: 'y699qXKDVwE', icon: '🌏', title: 'All about Australia', say: L.videos.overview, start: 23 },
    { id: 'crocodile', youtubeId: '0hfGznoj_BQ', icon: '🐊', title: 'Crocodiles', say: L.videos.crocodile, after: 'croc' },
  ],
  passportLine: L.passport,
  createdAt: '2026-09-25',
}
export default meta
