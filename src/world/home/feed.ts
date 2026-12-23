// Only the rows below the countries enter the draw. Banners have their own rules in picks.ts.
import type { Game, KindRow } from '../cards'
import type { Plays } from './plays'

export type FeedRow = Omit<KindRow, 'id'> & { id: KindRow['id'] | 'again' }
export type Arrivals = Record<string, number>
const FORTNIGHT = 14 * 24 * 60 * 60 * 1000

/** First visit establishes a baseline. Keep dates for returning games, even if temporarily hidden. */
export function noteArrivals(saved: Arrivals | null, games: Game[], now: number): Arrivals {
  const known = saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : null
  const dates = { ...known }
  for (const game of games) {
    if (!Number.isFinite(dates[game.key])) dates[game.key] = known ? now : 0
  }
  return dates
}

/** Draw without replacement. A weight of 2 wins a head-to-head draw against 1 two times in three.
 * Blend the drawn ranks with the previous positions so a refresh still feels familiar. */
function mix<T>(items: T[], previous: T[], id: (item: T) => string, weight: (item: T) => number, random: () => number): T[] {
  const positions = new Map(previous.map((item, i) => [id(item), i]))
  const draw = items.map((item, i) => ({
    item,
    before: positions.get(id(item)) ?? i,
    ticket: -Math.log(1 - random()) / weight(item),
  }))
  const familiarity = previous.length ? 0.45 : 0.25
  const ranked = draw.sort((a, b) => a.ticket - b.ticket)
    .map(({ item, before }, i) => ({ item, rank: familiarity * before + (1 - familiarity) * i }))
    .sort((a, b) => a.rank - b.rank)
    .map(({ item }) => item)
  // A short row can legitimately stay put. For longer lists make an identical refresh a small change.
  if (ranked.length > 2 && ranked.every((item, i) => previous[i] && id(item) === id(previous[i]))) {
    const i = Math.floor(random() * (ranked.length - 1))
    ;[ranked[i], ranked[i + 1]] = [ranked[i + 1], ranked[i]]
  }
  return ranked
}

interface FeedInput {
  rows: KindRow[]
  again: Game[]
  plays: Plays
  stamped: (game: Game) => boolean
  arrivals: Arrivals
  now: number
  seed: number
  previous?: FeedRow[]
}

export function rankFeed({ rows, again, plays, stamped, arrivals, now, seed, previous = [] }: FeedInput) {
  // One seed per visit or deliberate refresh. Re-rendering, resizing or pressing a tile can't reroll it.
  const random = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 2 ** 32
  }
  const pool: FeedRow[] = rows.filter((row) => row.games.length)
  if (again.length >= 3) pool.unshift({ id: 'again', title: 'Play again', games: again })

  const fresh = new Set<string>()
  const weights = new Map<string, number>()
  for (const { games } of pool) {
    for (const game of games) {
      if (weights.has(game.key)) continue
      // Books outside the section diary would otherwise stay "unplayed" forever.
      const unplayed = game.activity && !plays[game.key] && !stamped(game)
      const added = arrivals[game.key]
      if (unplayed && added > 0 && added <= now && now - added < FORTNIGHT) fresh.add(game.key)
      const base = game.weight && Number.isFinite(game.weight) && game.weight > 0 ? game.weight : 1
      weights.set(game.key, base * (fresh.has(game.key) ? 4 : unplayed ? 1.7 : 1))
    }
  }
  const weight = (game: Game) => weights.get(game.key)!
  // Use the average so the longest rows don't crowd out a two-stop destination.
  const rowWeight = (row: FeedRow) => row.games.reduce((total, game) => total + weight(game), 0) / row.games.length
  const ordered = mix(pool, previous, (r) => r.id, rowWeight, random)
  const feed = ordered.map((row) => {
    const before = previous.find((r) => r.id === row.id)
    return { ...row, games: mix(row.games, before?.games ?? [], (g) => g.key, weight, random) }
  })

  // Give one new, untried game a visible spot in the first two rows. Never duplicate it in a bonus row.
  const index = feed.findIndex((row) => row.games.some((g) => fresh.has(g.key)))
  if (index >= 0) {
    const [row] = feed.splice(index, 1)
    const tile = row.games.findIndex((g) => fresh.has(g.key))
    row.games.unshift(...row.games.splice(tile, 1))
    feed.splice(Math.min(index, 1), 0, row)
  }
  return { feed, fresh }
}
