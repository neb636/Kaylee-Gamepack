// Around the World: every country is one folder in src/world/places/<id>/ with a meta.ts + Place.tsx.
import type { ReactNode, Ref } from 'react'
import type { FeatureFlag } from '../flags'
import type { Line, PuppetHandle } from '../sdk'
import type { FlagId } from './kit/Flag'

export interface ActivityInfo {
  /** Used in the URL: #/world/<place>/<activity>. `hub`, `party` and `theater` are reserved (the hub's sections, the
   *  finale and the country's video shelf). */
  id: string
  /** Short name for Dad, e.g. "Red Outback". */
  name: string
  /** Emoji on the country map and the passport stamp. */
  icon: string
  /** Where the spot sits on the country map, in % of the map picture. */
  pos: { x: number; y: number }
  /** The animal sticker she earns. `img` is an imported sprite. */
  sticker: { name: string; img: string; fact: Line }
}

export interface PlaceFact {
  icon: string
  label: string
  /** Spoken when she taps it. Must be in the place's voice lines. */
  say: Line
}

/** A real-world YouTube video: in the Theater, and (with `after`) offered when an activity is finished. */
export interface PlaceVideo {
  id: string
  /** The `v=` part of the YouTube link. */
  youtubeId: string
  /** Big emoji badge on the ticket card. */
  icon: string
  /** Short name for Dad, e.g. "Real koalas". */
  title: string
  /** Spoken when the video is offered or picked. Must be in the place's voice lines. */
  say: Line
  /** Start this many seconds in. */
  start?: number
  /** Upright (a YouTube Short, 9:16): the screen stands tall and never turns sideways. */
  tall?: boolean
  /** Offered right after this activity's stamp. */
  after?: string
}

export interface PlaceMeta {
  id: string
  name: string
  emoji: string
  flag: FlagId
  /** The friend Sparkle meets there. */
  friend: { name: string; img: string }
  /** Engraved on the plaque on the trophy she gets for collecting every stamp. */
  trophyTitle: string
  activities: ActivityInfo[]
  /** Activities still being built. They open from their own links (#/world/sections, a PR's test links), and the tests
   *  poke them, but they're nowhere in the game yet: no button, no passport slot, and the finale doesn't wait for their
   *  stamps. Move one to `activities` when it's ready for Kaylee. */
  inTheWorks?: ActivityInfo[]
  /** When the finale is the place's last activity rather than a separate `party` screen (the Poles: The Longest Night
   *  is the last chapter, and its stamp brings the trophy): that activity's id. The section index lists no `party`
   *  for the place, and the hub marks the finale's spot with `data-finale`. */
  finale?: string
  /** A hub with more than one place in it (Thailand: the map, and Agong's house): the hub section the top bar's back
   *  button goes to from the others, before home. */
  hubHome?: string
  /** Passport page facts: weather, hello, food, fun fact... */
  facts: PlaceFact[]
  /** Line-art pages for the coloring book. */
  coloringPages: { id: string; img: string }[]
  /** Full-color pictures for free-play jigsaws. */
  puzzles?: { id: string; name: string; img: string }[]
  /** Videos for the Theater (its button shows in the country's top bar) and after activities. */
  videos?: PlaceVideo[]
  /** Spoken on the passport page: "This is Australia!" */
  passportLine: Line
  createdAt: string
  /** Not ready to play: off the home screen (`listed` in registry.ts). Its links still work, and
   *  `?all=1` puts it back on both to try. Remove the line (or set false) to show it again. */
  hidden?: boolean
  /** Not a country but one toy with its own card on the home screen (Christmas): it has no map and isn't in "Visit a
   *  country", its bare link opens the toy, and every way out goes home. */
  noMap?: boolean
  /** Off the home screen unless this feature flag is on (`src/flags.ts`): testers only, off by
   *  default and offline. Like `hidden`, its links still work and `?all=1` shows it. Remove it when it ships. */
  featureFlag?: FeatureFlag
}

export interface PlaceProps {
  meta: PlaceMeta
  /** The activity from the URL, or undefined for the country map. */
  activity?: string
  /** Stamps she already has here (activity ids). */
  stamps: string[]
  openActivity: (id: string) => void
  /** Back to the country map, or to the home screen when she came from a card there (`home`). */
  backToMap: () => void
  /** `backToMap` goes to the home screen: a button that shows where it goes shows the house. */
  home?: boolean
  /** Call when an activity is finished: saves the stamp. */
  earnStamp: (activityId: string) => void
  /** Call from the finale once every stamp is collected. Shows the trophy ceremony. */
  onWin: () => void
  /** Fills the stars in the top bar during an activity. `parts`: the stars are one part of the game (the orders of
   *  the roast) and the parts show as dashes under them, in the same pill (never a second row of the game's own). */
  setProgress: (done: number, total: number, parts?: { done: number; total: number }) => void
}

/** A country's live tile on the home screen (places/<id>/HomeMap.tsx, home/LiveMap.tsx): its own map, small and moving,
 *  with nothing on it to tap. It fills its box. */
export interface HomeMapProps {
  meta: PlaceMeta
  stamps: string[]
  /** It is on screen and may move. Off: stop drawing. */
  on: boolean
  /** The map is drawn (or, false, has gone again): the still picture under it can be covered. */
  onShown: (shown: boolean) => void
}

/** A character for the puppet lab (#/world/puppets). Countries list theirs in places/<id>/puppets/index.ts. */
export interface PuppetEntry {
  id: string
  name: string
  render: (ref: Ref<PuppetHandle>, height: string) => ReactNode
  actions: string[]
  /** Lines to test lip sync with (must be in voice lines). */
  lines?: Line[]
}
