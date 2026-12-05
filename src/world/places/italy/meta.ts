import puzzleColosseum from './assets/scene-puzzle-colosseum.webp'
import puzzleSeaside from './assets/scene-puzzle-seaside.webp'
import puzzleVenice from './assets/scene-puzzle-venice.webp'
import type { PlaceMeta } from '../../types'
import { art } from './art'
import { L } from './lines'
import { PINS } from './mapLand'

/** A pin's spot on the map, in % of the picture (mapLand.ts, written with the map). */
const pin = (id: keyof typeof PINS) => ({ x: PINS[id][0], y: PINS[id][1] })

// Italy (plan: planning/around-the-world/italy.md (retired; in git history)). All six activities are built (the Pizzeria,
// the Olive Grove, the Trevi Fountain, the Colosseum, Venice and Snow on a Volcano), and so are the passport facts, the
// coloring pages, the puzzles and the videos, and the opera finale (activities/opera/).
const meta: PlaceMeta = {
  id: 'italy',
  name: 'Italy',
  emoji: '🍕',
  flag: 'italy',
  globe: { lon: 10, lat: 45 },
  friend: { name: 'Lupa the wolf cub', img: art.lupa },
  trophyTitle: 'Italy Explorer',
  activities: [
    { id: 'pizzeria', name: 'Pizzeria in Naples', icon: '🍕', pos: pin('pizzeria'), sticker: { name: 'Marsican brown bear', img: art.bruno, fact: L.stickers.pizzeria } },
    { id: 'olives', name: 'Olive Grove', icon: '🫒', pos: pin('olives'), sticker: { name: 'Crested porcupine', img: art.spina, fact: L.stickers.olives } },
    { id: 'colosseum', name: 'The Colosseum', icon: '🏛️', pos: pin('colosseum'), sticker: { name: 'Roman cat', img: art.cesare, fact: L.stickers.colosseum } },
    { id: 'venice', name: 'Venice', icon: '🛶', pos: pin('venice'), sticker: { name: 'Pigeon', img: art.gino, fact: L.stickers.venice } },
    { id: 'etna', name: 'Snow on a Volcano', icon: '🌋', pos: pin('etna'), sticker: { name: 'Sicilian donkey', img: art.nino, fact: L.stickers.etna } },
    { id: 'trevi', name: 'Trevi Fountain', icon: '⛲', pos: pin('trevi'), sticker: { name: 'Italian wolf', img: art.lupa, fact: L.stickers.trevi } },
  ],
  facts: [
    { icon: '👋', label: 'Ciao!', say: L.facts.hello },
    { icon: '☀️', label: 'Buongiorno!', say: L.facts.morning },
    { icon: '💖', label: 'Grazie!', say: L.facts.thanks },
    { icon: '🔢', label: 'Uno, due, tre', say: L.facts.count },
    { icon: '👢', label: 'The boot', say: L.facts.boot },
    { icon: '🌦️', label: 'Weather', say: L.facts.weather },
    { icon: '🍕', label: 'Pizza', say: L.facts.pizza },
    { icon: '🌿', label: 'Margherita', say: L.facts.margherita },
    { icon: '🫒', label: 'Olives', say: L.facts.olives },
    { icon: '🏛️', label: 'Romans', say: L.facts.romans },
    { icon: 'Ⅴ', label: 'Numbers', say: L.facts.numbers },
    { icon: '🛶', label: 'Venice', say: L.facts.venice },
    { icon: '🐺', label: "Rome's wolf", say: L.facts.wolf },
    { icon: '🌋', label: 'Volcanoes', say: L.facts.volcano },
    { icon: '🍋', label: 'Granita', say: L.facts.granita },
    { icon: '🎻', label: 'Music', say: L.facts.music },
    { icon: '🍨', label: 'Gelato', say: L.facts.gelato },
    { icon: '🌧️', label: 'Pantheon', say: L.facts.pantheon },
    { icon: '🚩', label: 'Flag', say: L.facts.flag },
  ],
  puzzles: [
    { id: 'italy-colosseum', name: 'The Colosseum at Sunset', img: puzzleColosseum },
    { id: 'italy-venice', name: 'The Grand Canal', img: puzzleVenice },
    { id: 'italy-seaside', name: 'Houses by the Sea', img: puzzleSeaside },
  ],
  coloringPages: [
    { id: 'italy-lupa', img: art.colorLupa },
    { id: 'italy-bruno', img: art.colorBruno },
    { id: 'italy-colosseum', img: art.colorColosseum },
    { id: 'italy-gondola', img: art.colorGondola },
    { id: 'italy-mask', img: art.colorMask },
    { id: 'italy-trevi', img: art.colorTrevi },
  ],
  // Real-world videos for the Theater. `after` offers one when that activity is done.
  videos: [
    { id: 'pizza', youtubeId: 'RNYAyadocEo', icon: '🍕', title: 'A Real Pizza Maker in Naples', say: L.videos.pizza, after: 'pizzeria' },
    { id: 'olive-oil', youtubeId: 'JO7Jc3D2ijc', icon: '🫒', title: 'How Olive Oil Is Made', say: L.videos.olives, after: 'olives' },
    { id: 'trevi', youtubeId: 'D0kM_OXvtog', icon: '⛲', title: 'Toss a Coin in the Trevi Fountain', say: L.videos.trevi, after: 'trevi' },
    { id: 'aqueduct', youtubeId: 'u8aGuJowIwo', icon: '🏛️', title: 'Roman Aqueducts in Italy', say: L.videos.aqueduct },
    { id: 'colosseum', youtubeId: 'wcl0k1WPat0', icon: '🏟️', title: 'The Colosseum from Above', say: L.videos.colosseum, after: 'colosseum' },
    { id: 'gondola', youtubeId: 'sDOaveSMFMs', icon: '🛶', title: 'A Gondola Ride in Venice', say: L.videos.venice, after: 'venice' },
    { id: 'etna', youtubeId: 'YqbNdDxa_i4', icon: '🌋', title: 'Mount Etna Puffing', say: L.videos.etna, after: 'etna' },
    { id: 'frecce', youtubeId: 'MBhyWfeKSgA', icon: '✈️', title: 'Planes Paint the Flag', say: L.videos.frecce },
    { id: 'italy', youtubeId: 'x_LU5E9dsYc', icon: '👢', title: 'Italy for Kids', say: L.videos.italy },
  ],
  passportLine: L.passport,
  createdAt: '2026-09-28',
}
export default meta
