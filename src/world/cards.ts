// Every game as a card for the home screen (home/Home.tsx): its picture, its spoken name and where it opens. She picks by
// picture, the way she does in Roblox, so the rows are kinds of play (dress up, animals, yummy things), not countries.
// A card opens its activity, or one section of it (#/world/<place>/<activity>/<section>), skipping the flight and the
// country map. The pictures are photos of the games themselves (the user, 2026-12-21): shelf/shots/<place>/<card>.webp,
// taken by scripts/shelf-shots.mjs.
import { HUB } from './kit/sections'
import { WORLD_LINES } from './lines'
import type { PlaceEntry } from './registry'

/** A photo of a moment in the game: a square one, 400 px for a card in a row and 960 px for a cover, and the same moment
 *  wider (1280 px across) for the covers on their side. */
export interface Shot {
  small: string
  large: string
  wide?: string
}

export interface Game {
  /** `<place>/<card>`: its spoken name is WORLD_LINES.shelf.games[key]; her plays are remembered by it (home/plays.ts). */
  key: string
  /** Short name on the card, for the grown-ups. */
  name: string
  /** Its picture (shelf/shots/), or none yet: then `emoji` on a pastel tile. */
  shot?: Shot
  emoji: string
  /** Where it opens: a country's activity (or one section of it). */
  place: string
  activity: string
  section?: string
  /** Other sections of the activity that are this same game (the board games on the game table), for her plays. */
  also?: string[]
}

/** A card's spoken name (a new activity's line goes in lines.ts with its card). */
export const nameLine = (key: string): string | undefined => (WORLD_LINES.shelf.games as Record<string, string>)[key]

// The pictures, found by name. Their URLs, never inlined: inlined they would all ride in the startup bundle; as files
// they load when the home screen shows them and the offline cache keeps them.
const shots = import.meta.glob<string>('./shelf/shots/*/*.webp', { eager: true, import: 'default', query: '?no-inline' })
const banners = import.meta.glob<string>('./shelf/banners/*.svg', { eager: true, import: 'default', query: '?no-inline' })
/** A game's photo: `shot('thailand/vet')` is shelf/shots/thailand/vet.webp. A country's own is `<place>/map`. */
export const shot = (path: string): Shot | undefined => {
  const large = shots[`./shelf/shots/${path}.webp`]
  return large ? { large, small: shots[`./shelf/shots/${path}.small.webp`] ?? large, wide: shots[`./shelf/shots/${path}.wide.webp`] } : undefined
}
export const banner = (place: string): string | undefined => banners[`./shelf/banners/${place}.svg`]

/** One Thailand card: a section of a trip (or of the house, `hub`). */
const th = (card: string, name: string, activity: string, section: string, emoji: string, also?: string[]): Game => ({
  key: `thailand/${card}`,
  name,
  shot: shot(`thailand/${card}`),
  emoji,
  place: 'thailand',
  activity,
  section,
  also,
})

// Thailand: the house and its four trips, each game its own card. (The Nan Mountain Cup joins when it's out of greybox.)
const THAILAND: Game[] = [
  th('street', "Agong's house", HUB, 'street', '🏠', ['arrive', 'downstairs', 'family']),
  th('upstairs', 'My room', HUB, 'upstairs', '🛏️'),
  th('wardrobe', 'Wardrobe', HUB, 'wardrobe', '👗'),
  th('boardgames', 'Board games', HUB, 'table', '🎲', ['colors', 'unicorn', 'candy', 'chutes']),
  th('hall', 'HarborLand', 'mall-trip', 'hall', '🛝'),
  th('vet', 'Vet', 'mall-trip', 'vet', '🐶'),
  th('cafe', 'Cafe', 'mall-trip', 'cafe', '🍓'),
  th('barber', 'Barber', 'mall-trip', 'barber', '✂️'),
  th('race', 'Racing slide', 'mall-trip', 'race', '🏁'),
  th('blocks', 'Giant blocks', 'mall-trip', 'blocks', '🧱'),
  th('mountain', 'Climbing wall', 'mall-trip', 'mountain', '🧗'),
  th('boxing', 'Muay Thai', 'mall-trip', 'boxing', '🥊'),
  th('skypod', 'Sky pod', 'mall-trip', 'skypod', '💡'),
  th('frame', 'Big frame', 'mall-trip', 'frame', '🎪'),
  th('pizza', 'Pizza', 'mall-trip', 'menu', '🍕', ['share']),
  th('feed', 'Elephants', 'boat-trip', 'feed', '🐘', ['favorites', 'lamyai', 'splash']),
  th('drinks', 'Elephant cafe', 'boat-trip', 'drinks', '🥤'),
  th('pier', 'Boat ribbons', 'boat-trip', 'pier', '🎀'),
  th('bay', 'Boat ride', 'boat-trip', 'bay', '🚤', ['cave', 'hong', 'nail']),
  th('village', 'Floating football', 'boat-trip', 'village', '⚽'),
  th('boatrace', 'Boat race', 'boat-trip', 'race', '🏆', ['podium']),
  th('drive', 'Mountain road', 'nan-trip', 'drive', '🚙'),
  th('mushrooms', 'Mushrooms', 'nan-trip', 'mushrooms', '🍄'),
  th('rice', 'Rice farm', 'nan-trip', 'rice', '🌾'),
  th('salt', 'Salt wells', 'nan-trip', 'salt', '🧂'),
  th('island', 'The island', 'samet-trip', 'island', '🏝️', ['deck']),
  th('jetski', 'Jet ski', 'samet-trip', 'jetski', '🛥️'),
  th('sandcastle', 'Sandcastle', 'samet-trip', 'sandcastle', '🏰'),
  th('snorkel', 'Snorkel', 'samet-trip', 'snorkel', '🐠'),
  th('hideseek', 'Hide and seek', 'samet-trip', 'hideseek', '🙈'),
  th('fireshow', 'Fire show', 'samet-trip', 'fireshow', '🔥', ['sunset']),
]

/** Every game she can play (`listed`, from `useListed()`): Thailand's cards, then each country's ready activities (not
 *  `inTheWorks`), each with its photo, or the activity's emoji until it has one. */
export const allGames = (listed: PlaceEntry[]): Game[] =>
  listed.flatMap(({ meta }) =>
    meta.id === 'thailand'
      ? THAILAND
      : meta.activities.map((a) => ({ key: `${meta.id}/${a.id}`, name: a.name, shot: shot(`${meta.id}/${a.id}`), emoji: a.icon, place: meta.id, activity: a.id })),
  )

/** The game a moment of play belongs to (a section of an activity), if it has a card. */
export const gameAt = (games: Game[], place: string, activity: string, section: string): Game | undefined =>
  games.find((g) => g.place === place && g.activity === activity && (!g.section || g.section === section || g.also?.includes(section)))

export type KindId = keyof typeof WORLD_LINES.shelf.kinds
type RowId = Exclude<KindId, 'again' | 'places'>

/** The rows under the covers, by kind of play, best first. A new game's key goes in one of them. */
const KINDS: { id: RowId; title: string; keys: string[] }[] = [
  { id: 'dressup', title: 'Dress up', keys: ['thailand/wardrobe', 'thailand/barber', 'canada/bath', 'peru/alpaca', 'canada/snowman', 'poles/coats'] },
  { id: 'play', title: 'Playtime', keys: ['thailand/street', 'thailand/boardgames', 'thailand/hall', 'thailand/upstairs', 'thailand/hideseek', 'thailand/frame', 'thailand/village', 'thailand/skypod', 'thailand/boxing', 'thailand/mountain'] },
  { id: 'animals', title: 'Animals', keys: ['thailand/vet', 'thailand/feed', 'australia/forest', 'china/bamboo', 'thailand/snorkel', 'canada/whales', 'australia/reef', 'poles/narwhal', 'australia/outback', 'peru/river', 'peru/penguins', 'australia/croc', 'poles/floe'] },
  { id: 'yummy', title: 'Yummy things', keys: ['italy/pizzeria', 'thailand/cafe', 'china/dumplings', 'thailand/drinks', 'thailand/pizza', 'china/hotpot', 'thailand/mushrooms', 'china/tea', 'egypt/market', 'thailand/rice', 'italy/olives', 'thailand/salt'] },
  { id: 'zoom', title: 'Go fast', keys: ['thailand/race', 'thailand/jetski', 'poles/slide', 'canada/bike', 'thailand/boatrace', 'china/wall', 'thailand/drive', 'italy/etna'] },
  { id: 'make', title: 'Make something', keys: ['thailand/sandcastle', 'china/ice', 'thailand/blocks', 'thailand/pier', 'egypt/pyramid', 'australia/postcard', 'egypt/scribe', 'peru/machu-picchu'] },
  { id: 'explore', title: 'Adventures', keys: ['thailand/island', 'canada/campfire', 'thailand/bay', 'thailand/fireshow', 'poles/night', 'egypt/passage', 'australia/stars', 'canada/canoe', 'egypt/sphinx', 'egypt/nile', 'italy/venice', 'italy/trevi', 'italy/colosseum'] },
]

export interface KindRow {
  id: RowId
  title: string
  games: Game[]
}

/** The rows, with the games she can play. One nobody has put in a row yet still shows, at the end of Adventures. */
export const kindRows = (games: Game[]): KindRow[] => {
  const byKey = new Map(games.map((g) => [g.key, g]))
  const placed = new Set(KINDS.flatMap((k) => k.keys))
  const unplaced = games.filter((g) => !placed.has(g.key))
  return KINDS.map(({ id, title, keys }) => ({
    id,
    title,
    games: [...keys.map((k) => byKey.get(k)).filter((g): g is Game => !!g), ...(id === 'explore' ? unplaced : [])],
  })).filter((r) => r.games.length > 0)
}
