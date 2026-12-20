// What happens when she finishes an activity, the same in every country: the stamp is saved, the stamp screen shows
// (sticker, facts), then a real-world video about what she just played if the country lists one for it
// (`meta.videos[].after`, skippable), then back to the country's map. A country's Place.tsx uses it like this:
//
//   const stamp = useStampFlow(props)                       // options: closeIcon, layer, videoNext, facts, after
//   const info = meta.activities.find((a) => a.id === activity)
//   if (Activity && info)
//     return <>
//       <Activity key={activity} setProgress={setProgress} onDone={stamp.finishFor(info)} />
//       {stamp.overlay}
//     </>
//
// `finishFor` also hands the finish to the test hook (`window.__kayleeWorld.finish`), so robots can skip to the stamp.
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import posthog, { isPostHogEnabled } from '../../posthog'
import { worldLink } from '../../router'
import { savedKey } from '../../sdk'
import { shelfRows, type ShelfGame } from '../cards'
import { cameBy, gamesOf, pickNext, readPlays, triedKeys } from '../picks'
import { useListed } from '../registry'
import { usePassport } from '../stamps'
import { hushActivity } from './clips'
import type { ActivityInfo, PlaceFact, PlaceProps, PlaceVideo } from '../types'
import { StampEarned, type NextUp } from './StampEarned'
import { VideoBreak } from './Theater'

/** What every activity component gets from its country. */
export interface ActivityProps {
  /** Call once when she's done: the stamp, then the video (if any), then the country's map. */
  onDone: () => void
  /** Fills the stars in the top bar, e.g. setProgress(2, 6). */
  setProgress: (done: number, total: number, parts?: { done: number; total: number }) => void
}

export interface StampFlowOptions {
  /** The stamp screen's way-on button (default 🗺️ ▶). */
  closeIcon?: string
  /** The video's way-on button (default 🗺️). */
  videoNext?: string
  /** Put the stamp and the video on their own full-screen layer above a 3D scene (z-index 100). */
  layer?: boolean
  /** Facts for the stamp screen (default: the country's own). */
  facts?: (info: ActivityInfo) => PlaceFact[] | undefined
  /** Instead of the video and the map, after the stamp screen closes (Thailand: back to its own map or the house). */
  after?: (info: ActivityInfo) => void
  /** false: the stamp screen offers no next game, only its one way on (the Poles: the story goes in order). */
  next?: boolean
}

export function useStampFlow({ meta, activity, stamps, earnStamp, setProgress, backToMap, playAgain }: PlaceProps, opts: StampFlowOptions = {}) {
  const [earned, setEarned] = useState<{ info: ActivityInfo; live: boolean; next: ShelfGame[] } | null>(null)
  const [video, setVideo] = useState<PlaceVideo | null>(null)
  const listed = useListed()
  const passport = usePassport()
  const games = useMemo(() => gamesOf(shelfRows(listed)), [listed])

  /** The games the stamp screen offers after `info` (picks.ts). None for an activity still in the works, or when
   *  this stamp was the country's last: then the one way on is its map, where the finale is waiting. */
  const offers = (info: ActivityInfo, live: boolean): ShelfGame[] => {
    const have = [...new Set([...stamps, info.id])]
    if (!live || opts.next === false || meta.activities.every((a) => have.includes(a.id))) return []
    const log = readPlays()
    let shelfPlayed: string[] = []
    try {
      shelfPlayed = JSON.parse(localStorage.getItem(savedKey('world:played')) ?? '[]') as string[]
    } catch {
      // No saved list.
    }
    return pickNext({ from: { place: meta.id, activity: info.id }, games, log, tried: triedKeys(log, passport, shelfPlayed), stamps: have })
  }

  /** The `onDone` for an activity. `live: false` (still in the works): its sticker line isn't recorded yet (quiet stamp)
   *  and it offers no video. */
  const finishFor = (info: ActivityInfo, { live = true }: { live?: boolean } = {}) => {
    const finish = () => {
      earnStamp(info.id)
      setEarned({ info, live, next: offers(info, live) })
    }
    if (window.__kayleeWorld) window.__kayleeWorld.finish = finish
    return finish
  }

  // The activity stays mounted under the stamp and the video: quiet its sounds (beds, loops, clips) until the map.
  const showing = !!earned || !!video
  useEffect(() => (showing ? hushActivity() : undefined), [showing])

  const layer = (node: ReactNode) => (opts.layer ? <div style={{ position: 'absolute', inset: 0, zIndex: 100 }}>{node}</div> : node)

  const close = () => {
    if (!earned) return
    const { info, live } = earned
    setEarned(null)
    if (opts.after) return opts.after(info)
    const next = live ? meta.videos?.find((v) => v.after === info.id) : undefined
    if (next) {
      setProgress(0, 0) // hides the activity's stars so they don't sit on the video
      setVideo(next)
    } else backToMap()
  }

  // The stamp screen's next game and "again" skip the video: she picked what comes next.
  const nextUp = (info: ActivityInfo, next: ShelfGame[]): NextUp | undefined =>
    next.length
      ? {
          games: next,
          onPlay: (game, rolls) => {
            cameBy('next')
            if (isPostHogEnabled) posthog.capture('world_next_play', { game: game.key, from: `${meta.id}/${info.id}`, rolls })
            location.hash = worldLink(game.place!, game.activity!, game.section)
          },
          onAgain: playAgain && (() => {
            cameBy('again')
            if (isPostHogEnabled) posthog.capture('world_again', { game: `${meta.id}/${info.id}` })
            playAgain()
          }),
        }
      : undefined

  const overlay = (
    <>
      {earned && earned.info.id === activity && layer(<StampEarned activity={earned.info} quiet={!earned.live} closeIcon={opts.closeIcon} facts={opts.facts?.(earned.info)} onClose={close} next={nextUp(earned.info, earned.next)} />)}
      {video &&
        layer(
          <VideoBreak
            video={video}
            next={opts.videoNext}
            onDone={() => {
              setVideo(null)
              backToMap()
            }}
          />,
        )}
    </>
  )

  return { finishFor, overlay }
}
