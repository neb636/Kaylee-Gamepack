// What she plays, remembered on this device, and what to offer her next. Two screens use it: the first screen's three
// covers (Covers.tsx: where she left off, her favorite, one she hasn't tried) and the stamp screen's next game
// (kit/stampFlow.tsx). Her iPad's play said why (issue #864): about 40 seconds and three maps sat between opening the
// app and playing, and every game ended on a map where she had to decide alone.
// A game here is a card of the game shelf (cards.ts), so both screens show the shelf's pictures.
import posthog, { isPostHogEnabled } from '../posthog'
import { savedKey } from '../sdk'
import { shelfRows, type ShelfGame } from './cards'
import { onScene, sceneNow } from './diary'
import { places } from './registry'
import type { PassportData } from './stamps'

/** How long she has played each game on this device, and when she last opened it (the shelf card's key). */
export type PlayLog = Record<string, { secs: number; at: number }>

/** Why a cover is on the first screen: where she left off, the one she plays most, or one she hasn't tried. */
export type Why = 'last' | 'favorite' | 'new'
export interface Cover {
  game: ShelfGame
  why: Why
}

/** How she got into a game, for `world_first_play` (docs/play-data.md). */
export type Via = 'cover' | 'next' | 'again' | 'shelf' | 'map' | 'link'

/** A card that is a way to somewhere, not a game: never a cover, never offered next. */
const NOT_GAMES = new Set(['thailand/map'])
/** Places in Thailand's home base that end a game's clock: the maps and the ride in. Every other room without a card
 *  of its own (downstairs, the game table) counts for the card she came from. */
const BETWEEN = new Set(['map', 'bangkok', 'arrive'])
/** What a week of her Roblox said she reaches for first (issue #858): dress up, decorate, make a thing. The cover for
 *  a game she hasn't tried, and the stamp screen's untried offers, try these first. */
const MAKERS = ['italy/pizzeria', 'canada/snowman', 'china/dumplings', 'peru/alpaca', 'canada/bath', 'thailand/sandcastle', 'australia/postcard', 'thailand/cafe', 'egypt/scribe']
/** Before this device has a play log (a new iPad, or the first launch with covers): the three the user said she
 *  replays (the wardrobe, Koh Samet, the hair salon). */
const STARTERS = ['thailand/wardrobe', 'thailand/island', 'thailand/barber']

const KEY = savedKey('world:plays')
const ALL = shelfRows(places).flatMap((r) => r.games)
/** A place whose story goes in order the first time (the Poles): its chapters are never offered as something new. */
const IN_ORDER = new Set(places.filter((p) => p.meta.finale).map((p) => p.meta.id))

/** Every game on the shelf's rows, without the cards that are only a way somewhere. */
export const gamesOf = (rows: { games: ShelfGame[] }[]): ShelfGame[] => rows.flatMap((r) => r.games).filter((g) => !NOT_GAMES.has(g.key))

export function readPlays(): PlayLog {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as PlayLog
  } catch {
    return {}
  }
}

function writePlays(log: PlayLog) {
  try {
    localStorage.setItem(KEY, JSON.stringify(log))
  } catch {
    // Private mode or full storage: the covers fall back to the starters.
  }
}

/** The shelf card for a spot in the game: Thailand's cards are one section of a trip, the other countries' a whole
 *  activity. */
export function gameAt(place: string, activity: string, section: string): ShelfGame | undefined {
  const here = ALL.filter((g) => g.place === place && g.activity === activity)
  return here.find((g) => g.section === section) ?? here.find((g) => !g.section)
}

/** Every game she has opened before, however it is remembered: this log, a stamp, or the shelf's own "played" list. */
export function triedKeys(log: PlayLog, passport: PassportData, shelfPlayed: string[] = []): Set<string> {
  const tried = new Set([...Object.keys(log), ...shelfPlayed])
  for (const [place, stamps] of Object.entries(passport.stamps))
    for (const activity of stamps) for (const g of ALL) if (g.place === place && g.activity === activity) tried.add(g.key)
  return tried
}

/** Games she hasn't tried: the makers first, then the shelf's order. */
function untried(games: ShelfGame[], tried: Set<string>): ShelfGame[] {
  const fresh = games.filter((g) => !tried.has(g.key) && !IN_ORDER.has(g.place!))
  const rank = (g: ShelfGame) => (MAKERS.includes(g.key) ? MAKERS.indexOf(g.key) : MAKERS.length)
  return fresh.map((g, i) => ({ g, i })).sort((a, b) => rank(a.g) - rank(b.g) || a.i - b.i).map(({ g }) => g)
}

/** Games she has played, the longest-played first. */
const favorites = (games: ShelfGame[], log: PlayLog): ShelfGame[] => games.filter((g) => log[g.key]).sort((a, b) => log[b.key].secs - log[a.key].secs)

/** A number that changes once a day on this device, so the untried cover is the same all day and new tomorrow. */
export const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60_000) / 86_400_000)

/** The first screen's covers, left to right: where she left off, her most played, one she hasn't tried. */
export function pickCovers(games: ShelfGame[], log: PlayLog, tried: Set<string>, day = today()): Cover[] {
  const pool = games.filter((g) => !NOT_GAMES.has(g.key))
  const out: Cover[] = []
  const take = (game: ShelfGame | undefined, why: Why) => {
    if (game && out.length < 3 && !out.some((c) => c.game.key === game.key)) out.push({ game, why })
  }
  const recent = pool.filter((g) => log[g.key]).sort((a, b) => log[b.key].at - log[a.key].at)
  take(recent[0], 'last')
  take(favorites(pool, log).find((g) => g.key !== recent[0]?.key), 'favorite')
  for (const key of STARTERS) if (out.length < 2) take(pool.find((g) => g.key === key), 'favorite')
  const fresh = untried(pool, tried)
  // One of the first four untried, a different one each day; with nothing left to try, the one she hasn't opened longest.
  take(fresh.length ? fresh[day % Math.min(fresh.length, 4)] : recent[recent.length - 1], 'new')
  for (const game of [...recent, ...pool.filter((g) => !IN_ORDER.has(g.place!))]) take(game, 'favorite')
  return out
}

/** What the stamp screen offers after `from` (`<place>/<activity>`), best first; its dice steps through the list.
 *  In a country with stamps still to earn: its next games first, toward the trophy. Then her favorites and games she
 *  hasn't tried, turn about. Never the game she just played or the last few of this visit. */
export function pickNext({ from, games, log, tried, stamps, seen = recent }: { from: { place: string; activity: string }; games: ShelfGame[]; log: PlayLog; tried: Set<string>; stamps: string[]; seen?: string[] }): ShelfGame[] {
  const pool = games.filter((g) => !NOT_GAMES.has(g.key) && !(g.place === from.place && g.activity === from.activity))
  const rested = pool.filter((g) => !seen.includes(g.key))
  const open = rested.length >= 3 ? rested : pool
  // The country's own games, from the one after this, round to the start: the way to its trophy. Thailand's cards are
  // the games inside a trip, several to a stamp: the trip's first card stands for it.
  const order = places.find((p) => p.meta.id === from.place)?.meta.activities.map((a) => a.id) ?? []
  const here: ShelfGame[] = []
  for (const g of open) {
    if (g.place === from.place && order.includes(g.activity!) && !stamps.includes(g.activity!) && !here.some((h) => h.activity === g.activity)) here.push(g)
  }
  const at = order.indexOf(from.activity)
  const after = (g: ShelfGame) => (order.indexOf(g.activity!) - at + order.length) % order.length
  here.sort((a, b) => after(a) - after(b))
  const rest = open.filter((g) => !here.includes(g))
  const loved = favorites(rest, log)
  const fresh = untried(rest, tried)
  const out = [...here]
  for (let i = 0; i < Math.max(loved.length, fresh.length); i++) {
    if (loved[i]) out.push(loved[i])
    if (fresh[i]) out.push(fresh[i])
  }
  return out.slice(0, 12)
}

// ---- Keeping the log: the game on screen right now, from the play diary's scene (diary.ts). ----

let playing: { key: string; place: string; activity: string; since: number } | null = null
/** The games of this visit, newest last. */
const recent: string[] = []
let via: Via = /^#\/world\/[^/?]+\/[^/?]+/.test(location.hash) ? 'link' : 'map'
let firstPlay = false

/** Say how she is about to get into a game (a cover, the stamp screen's next game, the shelf). The next game that
 *  starts takes it; after that it is the map again. */
export function cameBy(how: Via) {
  via = how
}

function bank() {
  if (!playing) return
  const secs = (performance.now() - playing.since) / 1000
  playing.since = performance.now()
  if (secs < 1) return
  const log = readPlays()
  const was = log[playing.key] ?? { secs: 0, at: Date.now() }
  writePlays({ ...log, [playing.key]: { secs: Math.round((was.secs + secs) * 10) / 10, at: was.at } })
}

function track() {
  const { place, activity, section } = sceneNow()
  let game = gameAt(place, activity, section)
  if (game && NOT_GAMES.has(game.key)) game = undefined
  // A room without a card of its own counts for the card she came from, while she stays in that trip or the house.
  const key = game?.key ?? (playing && playing.place === place && playing.activity === activity && !BETWEEN.has(section) ? playing.key : undefined)
  if (key === playing?.key) return
  bank()
  if (!key) {
    playing = null
    return
  }
  playing = { key, place, activity, since: performance.now() }
  const log = readPlays()
  writePlays({ ...log, [key]: { secs: log[key]?.secs ?? 0, at: Date.now() } })
  if (recent[recent.length - 1] !== key) recent.push(key)
  if (recent.length > 4) recent.shift()
  if (!firstPlay) {
    firstPlay = true
    // How long from opening the app to her first game, and the way she took (issue #864: 40 seconds through the globe).
    if (isPostHogEnabled) posthog.capture('world_first_play', { seconds: Math.round(performance.now() / 100) / 10, via, game: key })
  }
  via = 'map'
}

if (typeof window !== 'undefined') {
  onScene(track)
  addEventListener('visibilitychange', () => {
    // The iPad went to the home screen: the clock stops there, and starts again when she comes back.
    if (document.visibilityState === 'hidden') bank()
    else if (playing) playing.since = performance.now()
  })
  addEventListener('pagehide', bank)
}
