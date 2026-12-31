// The color of each card on the home screen. Each has a highlight, a main color and a shade, bright enough
// that the friend on it pops, and never the same as the card beside it in its row (catalog.ts has the rows). Pick one the
// friend's own colors stand out on.
import type { CSSProperties } from 'react'

const TONES = {
  pink: ['#ff99cc', '#fd509b', '#ba2275'],
  coral: ['#ff9e89', '#ff6069', '#bd275e'],
  orange: ['#ffbf67', '#ff8539', '#cc422a'],
  yellow: ['#ffe478', '#ffb820', '#e76314'],
  mint: ['#77e7b9', '#2bbf94', '#047a83'],
  teal: ['#70e7e1', '#1fbccd', '#126eac'],
  sky: ['#8bd9ff', '#3aa6fa', '#3056c8'],
  blue: ['#99b4ff', '#6273f7', '#4836bc'],
  violet: ['#c1a0ff', '#9062f3', '#6635be'],
} as const
export type Tone = keyof typeof TONES

const CARDS: Record<string, Tone> = {
  // Christmas
  'christmas/ride': 'mint',
  // Dress up
  'thailand/wardrobe': 'violet',
  'thailand/barber': 'sky',
  'canada/bath': 'pink',
  'peru/alpaca': 'mint',
  'canada/snowman': 'blue',
  'poles/coats': 'coral',
  // Playtime
  'keys/house': 'sky',
  'thailand/street': 'sky',
  'thailand/boardgames': 'yellow',
  'thailand/hall': 'violet',
  'thailand/upstairs': 'teal',
  'thailand/frame': 'teal',
  'thailand/skypod': 'pink',
  'thailand/boxing': 'yellow',
  'thailand/mountain': 'violet',
  'extras/puzzles': 'mint',
  // Animals
  'thailand/vet': 'yellow',
  'thailand/feed': 'teal',
  'australia/forest': 'violet',
  'china/bamboo': 'mint',
  'canada/whales': 'sky',
  'australia/reef': 'blue',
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
  'thailand/salt': 'coral',
  // Go fast
  'thailand/race': 'blue',
  'poles/slide': 'orange',
  'canada/bike': 'mint',
  'thailand/boatrace': 'violet',
  'china/wall': 'pink',
  'thailand/drive': 'yellow',
  'italy/etna': 'sky',
  'thailand/cup': 'teal',
  'thailand/three': 'coral',
  // Make something
  'china/ice': 'pink',
  'thailand/blocks': 'orange',
  'thailand/pier': 'orange',
  'thailand/hill': 'sky',
  'thailand/sea-house': 'violet',
  'egypt/pyramid': 'teal',
  'australia/postcard': 'violet',
  'egypt/scribe': 'coral',
  'peru/machu-picchu': 'yellow',
  // Adventures
  'thailand/island': 'teal',
  'canada/campfire': 'violet',
  'thailand/bay': 'yellow',
  'poles/night': 'orange',
  'poles/huddle': 'violet',
  'egypt/passage': 'sky',
  'australia/stars': 'violet',
  'canada/canoe': 'mint',
  'egypt/sphinx': 'pink',
  'egypt/nile': 'coral',
  'italy/venice': 'yellow',
  'italy/trevi': 'blue',
  'italy/colosseum': 'teal',
  // Whole places in Thailand
  'thailand/bangkok': 'teal',
  'thailand/mall': 'mint',
  'thailand/nan': 'sky',
  'thailand/krabi': 'violet',
  'thailand/chang': 'yellow',
  'thailand/truck': 'mint',
  // Outside the countries
  'extras/coloring': 'orange',
  'extras/theater': 'violet',
  'extras/passport': 'sky',
  // Whole countries
  'places/thailand': 'pink',
  'places/australia': 'teal',
  'places/canada': 'yellow',
  'places/china': 'coral',
  'places/egypt': 'sky',
  'places/italy': 'mint',
  'places/peru': 'violet',
  'places/poles': 'blue',
  'places/keys': 'coral',
  surprise: 'yellow',
}

/** A card's color, as the three variables `.home-card` paints with. A card nobody has colored yet is violet. */
export const toneOf = (key: string): CSSProperties => {
  const [light, deep, shade] = TONES[CARDS[key] ?? 'violet']
  return { '--light': light, '--deep': deep, '--shade': shade } as CSSProperties
}
