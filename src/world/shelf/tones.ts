// The color of each card on the home screen. One gradient a card, bright enough that the friend on it pops, and never the
// same as the card beside it in its row (cards.ts has the rows). Pick one the friend's own colors stand out on.
// A tone is the card's light and deep color, and the sky over the stage when that card is the banner in front: the next
// color round the wheel, toward pink or violet, so no two skies look alike and none goes brown.
import type { CSSProperties } from 'react'

const TONES = {
  pink: ['#ff86b9', '#f9508f', '#a855ec'],
  coral: ['#ff9384', '#f7595f', '#e23f9f'],
  orange: ['#ffb15c', '#fb8330', '#f4497f'],
  yellow: ['#ffd65a', '#ffb21f', '#ff6d8a'],
  mint: ['#6fdcb0', '#2bb98d', '#2a8fdc'],
  teal: ['#5fd8dc', '#1fabc0', '#5a6cf0'],
  sky: ['#7cc9ff', '#3a9bf0', '#7a5cf0'],
  blue: ['#8aa2ff', '#5a6cee', '#a04fe6'],
  violet: ['#b99bff', '#8a63ea', '#e055b8'],
} as const
export type Tone = keyof typeof TONES

const CARDS: Record<string, Tone> = {
  // Dress up
  'thailand/wardrobe': 'violet',
  'thailand/barber': 'sky',
  'canada/bath': 'pink',
  'peru/alpaca': 'mint',
  'canada/snowman': 'blue',
  'poles/coats': 'coral',
  // Playtime
  'thailand/street': 'sky',
  'thailand/boardgames': 'yellow',
  'thailand/hall': 'violet',
  'thailand/upstairs': 'teal',
  'thailand/frame': 'blue',
  'thailand/village': 'mint',
  'thailand/skypod': 'pink',
  'thailand/boxing': 'yellow',
  'thailand/mountain': 'violet',
  // Animals
  'thailand/vet': 'yellow',
  'thailand/feed': 'teal',
  'australia/forest': 'pink',
  'china/bamboo': 'mint',
  'canada/whales': 'sky',
  'australia/reef': 'coral',
  'poles/narwhal': 'violet',
  'australia/outback': 'teal',
  'peru/river': 'blue',
  'peru/penguins': 'yellow',
  'australia/croc': 'pink',
  'poles/floe': 'coral',
  // Yummy things
  'italy/pizzeria': 'teal',
  'thailand/cafe': 'violet',
  'china/dumplings': 'yellow',
  'thailand/drinks': 'coral',
  'thailand/pizza': 'blue',
  'china/hotpot': 'orange',
  'thailand/mushrooms': 'teal',
  'china/tea': 'mint',
  'egypt/market': 'pink',
  'thailand/rice': 'sky',
  'italy/olives': 'coral',
  'thailand/salt': 'violet',
  // Go fast
  'thailand/race': 'blue',
  'poles/slide': 'orange',
  'canada/bike': 'mint',
  'thailand/boatrace': 'violet',
  'china/wall': 'pink',
  'thailand/drive': 'yellow',
  'italy/etna': 'sky',
  // Make something
  'china/ice': 'pink',
  'thailand/blocks': 'blue',
  'thailand/pier': 'orange',
  'egypt/pyramid': 'teal',
  'australia/postcard': 'violet',
  'egypt/scribe': 'coral',
  'peru/machu-picchu': 'yellow',
  // Adventures
  'thailand/island': 'teal',
  'canada/campfire': 'violet',
  'thailand/bay': 'yellow',
  'poles/night': 'orange',
  'egypt/passage': 'sky',
  'australia/stars': 'violet',
  'canada/canoe': 'mint',
  'egypt/sphinx': 'pink',
  'egypt/nile': 'coral',
  'italy/venice': 'yellow',
  'italy/trevi': 'blue',
  'italy/colosseum': 'teal',
  // Whole countries
  'places/thailand': 'pink',
  'places/australia': 'teal',
  'places/canada': 'yellow',
  'places/china': 'coral',
  'places/egypt': 'sky',
  'places/italy': 'mint',
  'places/peru': 'violet',
  'places/poles': 'blue',
  surprise: 'yellow',
}

/** A card's color, as the variables `.home-card` and the stage's `.home-light` paint with. A card nobody has colored yet
 *  is violet. */
export const toneOf = (key: string): CSSProperties => {
  const [light, deep, sky] = TONES[CARDS[key] ?? 'violet']
  return { '--light': light, '--deep': deep, '--sky': sky } as CSSProperties
}
