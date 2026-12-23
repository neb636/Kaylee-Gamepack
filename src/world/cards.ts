// The catalog's tiles (catalog.ts) as cards for the home screen (home/Home.tsx): the picture, the spoken name and where it
// opens. She picks by picture, the way she does in Roblox, so the rows group friends by play or destination. A card opens its
// activity, or one section of it, skipping the flight and the country map. A card has one color family (shelf/tones.ts)
// with the game's own friend cut out on it, breaking out of the top: shelf/covers/<place>/<card>.webp, made by
// scripts/shelf-art.mjs (style: shelf/STYLE.md).
import type { FeatureFlag } from '../flags'
import { CATALOG, itemsIn, LISTS, type CatalogItem, type Kind, type RowId, type TilePath } from './catalog'
import { WORLD_LINES } from './lines'
import type { PlaceEntry } from './registry'

export interface Game {
  /** `<place>/<card>`: its spoken name is WORLD_LINES.shelf.games[key]; her plays are remembered by it (home/plays.ts). */
  key: string
  /** What it is for her: a `place` (a hall, a map, the house) isn't a game that ends. */
  kind: Kind
  /** Short name on the card, for the grown-ups. */
  name: string
  weight?: number
  /** Its square picture. */
  art?: string
  /** Its big picture at the top, if it's one of the featured ones. */
  feature?: string
  /** Shown only if a picture is missing. */
  emoji: string
  /** Where it opens: `#/world/<link>`. */
  link: string
  /** The country, activity and section in the link (puzzles and coloring have only the first). */
  place: string
  activity?: string
  section?: string
  /** The sections that count as playing it (`drive?road=three`: only that part of it). None: all of its activity's. */
  plays?: readonly string[]
  /** Shown only while this flag is on. */
  featureFlag?: FeatureFlag
}

/** A card's spoken name (a new activity's line goes in lines.ts with its card). */
export const nameLine = (key: string): string | undefined => (WORLD_LINES.shelf.games as Record<string, string>)[key]

// The pictures, found by name. Their URLs, never inlined: inlined they would all ride in the startup bundle; as files
// they load when the home screen shows them and the offline cache keeps them.
const pictures: Record<string, string> = {
  ...import.meta.glob<string>('./shelf/covers/**/*.webp', { eager: true, import: 'default', query: '?no-inline' }),
  ...import.meta.glob<string>('./shelf/maps/*.webp', { eager: true, import: 'default', query: '?no-inline' }),
}
const picture = (path?: TilePath): string | undefined => (path ? pictures[path] : undefined)

/** A country's own map, shot from the game (scripts/map-shots.mjs). */
export const mapShot = (place: string): string | undefined => picture(CATALOG.countries.find((c) => c.id === place)?.countryTile)

export const SURPRISE_ART = picture('./shelf/covers/surprise.webp')

function toGame({ card, id, kind, name, link, sections, tile, featureTile, weight, featureFlag }: CatalogItem): Game {
  const [path, query] = link.split('?')
  const [place, activity, section] = path.split('/')
  const plays = section ? [query ? `${section}?${query}` : section, ...(sections ?? [])] : undefined
  return { key: card ?? id, kind, name, weight, art: picture(tile), feature: picture(featureTile), emoji: '🌟', link, place, activity, section, plays, featureFlag }
}

export interface KindRow {
  id: RowId
  title: string
  games: Game[]
}

const ROWS: KindRow[] = LISTS.map((list) => ({ id: list.id, title: list.title, games: itemsIn(list).map(toGame) }))
const COUNTRIES = new Set<string>(CATALOG.countries.map((c) => c.id))

/** The games whose feature flag, if they have one, is on (`useFlags()`). */
export const released = (games: Game[], on: (flag: FeatureFlag) => boolean): Game[] => games.filter((g) => !g.featureFlag || on(g.featureFlag))

/** The rows, without the games of a country that isn't listed (`useListed()`) or whose flag is off. */
export const kindRows = (listed: PlaceEntry[], on: (flag: FeatureFlag) => boolean): KindRow[] => {
  const open = new Set(listed.map((p) => p.meta.id))
  return ROWS.map((r) => ({ ...r, games: released(r.games, on).filter((g) => open.has(g.place) || !COUNTRIES.has(g.place)) })).filter((r) => r.games.length > 0)
}

/** Every game in the rows, once. */
export const allGames = (rows: KindRow[] = ROWS): Game[] => [...new Map(rows.flatMap((r) => r.games).map((g) => [g.key, g])).values()]

/** The game a moment of play belongs to (a section of an activity), if it has a card. */
export const gameAt = (games: Game[], place: string, activity: string, section: string, part?: string): Game | undefined =>
  games.find((g) => g.place === place && g.activity === activity && (!g.plays || g.plays.includes(section) || (!!part && g.plays.includes(`${section}?${part}`))))
