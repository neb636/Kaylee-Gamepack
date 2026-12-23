// Each card gets a highlight, a main color and a shade under the banner title. Shift the yellows
// towards tangerine and the greens towards blue to keep the shadows colorful.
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

/** A card nobody has colored yet is violet. */
export const toneOf = (key: string): CSSProperties => {
  const [light, deep, shade] = TONES[CARDS[key] ?? 'violet']
  return { '--light': light, '--deep': deep, '--shade': shade } as CSSProperties
}
