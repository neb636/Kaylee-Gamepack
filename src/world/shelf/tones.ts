// The color of each card on the home screen. One flat gradient a card, bright enough that the friend on it pops, and
// never the same as the card beside it in its row (cards.ts has the rows). Pick one the friend's own colors stand out on.
import type { CSSProperties } from 'react'

const TONES = {
  pink: ['#ff86b9', '#f9508f'],
  coral: ['#ff9384', '#f7595f'],
  orange: ['#ffb15c', '#fb8330'],
  yellow: ['#ffd65a', '#ffb21f'],
  mint: ['#6fdcb0', '#2bb98d'],
  teal: ['#5fd8dc', '#1fabc0'],
  sky: ['#7cc9ff', '#3a9bf0'],
  blue: ['#8aa2ff', '#5a6cee'],
  violet: ['#b99bff', '#8a63ea'],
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

/** The stage behind a banner of each color: a dusk of the colors next to it, so the card stands out from what's behind it.
 *  The top is deep enough for the white hello. */
const STAGES: Record<Tone, [string, string]> = {
  pink: ['#a63bd2', '#ff9cc6'],
  coral: ['#d33a92', '#ffb596'],
  orange: ['#dd4488', '#ffc27a'],
  yellow: ['#e8567a', '#ffc65c'],
  mint: ['#1689b4', '#8fe8cd'],
  teal: ['#3a68dc', '#7fe0e2'],
  sky: ['#5a4fe0', '#8fd2ff'],
  blue: ['#7a3fd4', '#a3b4ff'],
  violet: ['#6440d8', '#ff9fd6'],
}

const toneName = (key: string): Tone => CARDS[key] ?? 'violet'

export const stageOf = (key: string): CSSProperties => {
  const [high, low] = STAGES[toneName(key)]
  return { '--high': high, '--low': low } as CSSProperties
}

/** A card's color, as the two variables `.home-card` paints with. A card nobody has colored yet is violet. */
export const toneOf = (key: string): CSSProperties => {
  const [light, deep] = TONES[toneName(key)]
  return { '--light': light, '--deep': deep } as CSSProperties
}
