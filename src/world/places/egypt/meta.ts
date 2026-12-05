import puzzlePyramids from './assets/scene-puzzle-pyramids.webp'
import puzzleNile from './assets/scene-puzzle-nile.webp'
import puzzleSphinx from './assets/scene-puzzle-sphinx.webp'
import type { PlaceMeta } from '../../types'
import { art } from './art'
import { L } from './lines'
import { PINS } from './mapLand'

/** A pin's spot on the drawn map (written with the picture by scripts/egypt-map.mjs). */
const pin = (id: keyof typeof PINS) => ({ x: PINS[id][0], y: PINS[id][1] })

const meta: PlaceMeta = {
  id: 'egypt',
  name: 'Egypt',
  emoji: '🐪',
  flag: 'egypt',
  globe: { lon: 31, lat: 24 },
  friend: { name: 'Miu the kitten', img: art.miu },
  trophyTitle: 'Egypt Explorer',
  // Each spot stands beside its real place on the map picture (mapLand.ts).
  activities: [
    { id: 'pyramid', name: 'Pyramid Builders', icon: '🔺', pos: pin('pyramid'), sticker: { name: 'camel', img: art.jamal, fact: L.stickers.camel } },
    { id: 'passage', name: 'Secret Passage', icon: '🔥', pos: pin('passage'), sticker: { name: 'scarab', img: art.scarab, fact: L.stickers.scarab } },
    { id: 'sphinx', name: 'Wake the Sphinx', icon: '🦁', pos: pin('sphinx'), sticker: { name: 'fennec fox', img: art.fennec, fact: L.stickers.fennec } },
    { id: 'nile', name: 'Sail the Nile', icon: '⛵', pos: pin('nile'), sticker: { name: 'hippo', img: art.hippo, fact: L.stickers.hippo } },
    { id: 'scribe', name: 'Write Like a Pharaoh', icon: '📜', pos: pin('scribe'), sticker: { name: 'ibis', img: art.ibis, fact: L.stickers.ibis } },
    { id: 'market', name: "Miu's Market", icon: '🍲', pos: pin('market'), sticker: { name: 'kitty', img: art.miu, fact: L.stickers.cat } },
  ],
  facts: [
    { icon: '☀️', label: 'Weather', say: L.facts.weather },
    { icon: '👋', label: 'Ahlan!', say: L.facts.hello },
    { icon: '💖', label: 'Shukran!', say: L.facts.thanks },
    { icon: '🔺', label: 'Pyramids', say: L.facts.pyramids },
    { icon: '🌊', label: 'The Nile', say: L.facts.nile },
    { icon: '📜', label: 'Hieroglyphs', say: L.facts.writing },
    { icon: '🐈', label: 'Cats', say: L.facts.cats },
    { icon: '🍲', label: 'Koshari', say: L.facts.food },
    { icon: '🚩', label: 'Flag', say: L.facts.flag },
  ],
  puzzles: [
    { id: 'egypt-pyramids', name: 'Pyramids of Giza', img: puzzlePyramids },
    { id: 'egypt-nile', name: 'Sailing the Nile', img: puzzleNile },
    { id: 'egypt-sphinx', name: 'Sphinx and Friends', img: puzzleSphinx },
  ],
  coloringPages: [
    { id: 'egypt-miu', img: art.colorMiu },
    { id: 'egypt-sphinx', img: art.colorSphinx },
    { id: 'egypt-felucca', img: art.colorFelucca },
    { id: 'egypt-tutu', img: art.colorTutu },
  ],
  // Real-world videos for the Theater (button in the country's top bar). `after` offers one when that activity is done.
  videos: [
    { id: 'pyramids', youtubeId: 'dGCAYIPo1Nw', icon: '🔺', title: 'The real pyramids', say: L.videos.pyramids, after: 'pyramid' },
    { id: 'sphinx', youtubeId: 'ExM6MiWDlnk', icon: '🦁', title: 'The Great Sphinx', say: L.videos.sphinx, after: 'sphinx' },
    { id: 'nile', youtubeId: 'Emh7nLLSz_k', icon: '🌊', title: 'The River Nile', say: L.videos.nile, after: 'nile' },
    { id: 'camels', youtubeId: 'puvcUA7-Vfk', icon: '🐪', title: 'Real camels', say: L.videos.camels },
  ],
  passportLine: L.passport,
  createdAt: '2026-09-27',
}
export default meta
