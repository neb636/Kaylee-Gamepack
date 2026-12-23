// Which games go on the home screen's big covers: where she left off, what she plays most, and something she hasn't
// tried, in turn. Pure (no storage, no clock of its own), so it's easy to check.
import type { Game } from '../cards'
import { scoreAt, type Plays } from './plays'

export type Why = 'last' | 'loved' | 'new'
export interface Cover {
  game: Game
  why: Why | 'christmas'
}

/** What each cover is for, first (the big one) to last. */
const SLOTS: Why[] = ['last', 'loved', 'new', 'loved', 'new', 'loved', 'new', 'loved', 'new']

/** What she replayed before the app kept count (the user, 2026-11-20, and her play data): the covers of a device with no
 *  plays yet. */
const LOVED = ['thailand/wardrobe', 'thailand/barber', 'thailand/island', 'thailand/boardgames', 'thailand/vet']
/** New games to offer first: the ones most like what she replays. */
const TRY = ['china/dumplings', 'italy/pizzeria', 'canada/bath', 'australia/forest', 'peru/alpaca', 'canada/snowman', 'canada/campfire', 'china/bamboo']

const DAY = 24 * 3600 * 1000
/** The list, starting somewhere else every day. */
const turned = <T,>(list: T[], day: number): T[] => (list.length ? [...list.slice(day % list.length), ...list.slice(0, day % list.length)] : list)

export function pickCovers({ games, plays, stamped, count, now, christmas = false }: { games: Game[]; plays: Plays; /** Has she earned this game's stamp? */ stamped: (g: Game) => boolean; count: number; now: number; christmas?: boolean }): { covers: Cover[]; again: Game[] } {
  const byKey = new Map(games.map((g) => [g.key, g]))
  const find = (keys: string[]) => keys.map((k) => byKey.get(k)).filter((g): g is Game => !!g)
  // Her local day, so the new games change overnight and not at breakfast.
  const day = Math.floor((now - new Date(now).getTimezoneOffset() * 60_000) / DAY)

  const played = games.filter((g) => plays[g.key])
  const recent = [...played].sort((a, b) => plays[b.key].last - plays[a.key].last)
  const most = [...played].sort((a, b) => scoreAt(plays[b.key], now) - scoreAt(plays[a.key], now))
  // Only the featured games go up here (catalog.ts `featureTile`), except what she played last: that can be any game.
  const loved = [...most, ...find(LOVED)].filter((g) => g.feature)
  const untried = games.filter((g) => g.feature && !plays[g.key] && !stamped(g))
  const first = new Set(TRY)
  const fresh = [...turned(find(TRY).filter((g) => untried.includes(g)), day), ...turned(untried.filter((g) => !first.has(g.key) && !LOVED.includes(g.key)), day)]
  const pool: Record<Why, Game[]> = { last: recent, loved, new: fresh }

  const used = new Set<string>()
  const covers: Cover[] = []
  // Keep her last game immediately beside Santa. He can also be that game, so mark the card used first.
  const santa = christmas && byKey.get('canada/gingerbread')
  if (santa && count > 0) {
    covers.push({ game: santa, why: 'christmas' })
    used.add(santa.key)
  }
  for (const slot of SLOTS.slice(0, count - covers.length)) {
    // A kind with nothing left (everything tried, nothing played) falls back to the next one that has something.
    for (const why of [slot, 'loved', 'new'] as Why[]) {
      const game = pool[why].find((g) => !used.has(g.key))
      if (!game) continue
      used.add(game.key)
      covers.push({ game, why })
      break
    }
  }
  return { covers, again: recent.filter((g) => !used.has(g.key)).slice(0, 10) }
}
