// What she has played, remembered on this device: the home screen's covers come from it (picks.ts). It listens to her
// play diary (diary.ts), so a game counts however she got there: a cover, a link, or walking to it in Agong's house.
import { savedKey } from '../../sdk/hooks'
import posthog, { isPostHogEnabled, testingOnHers } from '../../posthog'
import { allGames, gameAt } from '../cards'
import { onSection } from '../diary'
import { ends, type EndEvent } from '../ends'

export interface Played {
  /** Seconds she has played it, older play counting less (half after two weeks), so an old favorite fades. */
  score: number
  /** When she last did (ms since 1970). */
  last: number
}
export type Plays = Record<string, Played>

declare global {
  interface Window {
    /** The last few game ends, picks and next games (QA and tests read it; PostHog gets them only on the main site). */
    __kayleeEnds?: EndEvent[]
  }
}

const KEY = savedKey('world:plays')
const HALF_LIFE = 14 * 24 * 3600 * 1000
/** Shorter than this was a look, not a play. */
const A_PLAY_S = 8

/** How much she plays a game, as of now. */
export const scoreAt = ({ score, last }: Played, now: number) => score * 0.5 ** (Math.max(0, now - last) / HALF_LIFE)

export function readPlays(): Plays {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? (saved as Plays) : {}
  } catch {
    return {}
  }
}

function addPlay(key: string, seconds: number, now = Date.now()) {
  if (testingOnHers) return // her covers stay hers
  const plays = readPlays()
  const before = plays[key]
  plays[key] = { score: Math.round((before ? scoreAt(before, now) : 0) + seconds), last: now }
  try {
    localStorage.setItem(KEY, JSON.stringify(plays))
  } catch {
    // Private mode or full storage: the covers stay as they are.
  }
}

/** How she got to her first game of this launch: a cover, a row, the surprise, or (nothing noted) a map or a link. */
let via = 'map'
let counted = false
export const cameFrom = (from: string) => {
  via = from
  ends.card()
}

let listening = false
/** Starts listening to the diary (World.tsx, once). */
export function rememberPlays() {
  if (listening) return
  listening = true
  // Every place, not only the listed ones: a hidden place has no card to show, so its plays do no harm.
  const games = allGames()
  trackEnds()
  onSection((e) => {
    const game = gameAt(games, e.place, e.activity, e.section, e.part)
    if (e.event === 'world_section_entered') {
      if (game && game.kind !== 'place') ends.start(game.key, `${e.place}/${e.activity}`)
      else ends.elsewhere()
    }
    if (!game) return
    if (e.event === 'world_section_left') {
      if ((e.seconds ?? 0) >= A_PLAY_S) addPlay(game.key, e.seconds!)
      return
    }
    if (counted) return
    counted = true
    // The number the home screen is judged by: seconds from opening the app to her first game (docs/play-data.md).
    if (isPostHogEnabled) posthog.capture('world_first_play', { game: game.key, via, seconds: Math.round(performance.now() / 1000) })
  })
}

/** Where her games end and what she picks next (../ends.ts), sent as they happen. */
function trackEnds() {
  ends.send = (e) => {
    const log = (window.__kayleeEnds ??= [])
    log.push(e)
    if (log.length > 50) log.shift()
    if (!isPostHogEnabled) return
    const { event, ...props } = e
    posthog.capture(event, props)
  }
  addEventListener('hashchange', () => ends.went(location.hash.split('?')[0].replace(/^#\/?(world\/?)?/, '')))
  addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && ends.putDown())
}
