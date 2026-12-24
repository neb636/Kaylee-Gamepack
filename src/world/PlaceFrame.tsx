// Runs one country: loads its Place component, draws the top bar, saves stamps, and shows the trophy ceremony.
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import posthog, { isPostHogEnabled } from '../posthog'
import { go } from '../router'
import { motion } from 'motion/react'
import { Mascot, sounds, StarProgress, stopSpeaking, useOnline } from '../sdk'
import { WinCeremony, type TrophyWin } from '../shell/WinCeremony'
import { DOCK, DockGlyph, homeBack, MapIcon, type DockKind } from './HomeIcons'
import { BarPill, TopBar } from './kit/Chrome'
import { hushActivity } from './kit/clips'
import { ends } from './ends'
import { cameFromHome, leaveHome } from './home/from-home'
import { Flag } from './kit/Flag'
import { HUB, SectionLinkProvider, type SectionLink } from './kit/sections'
import { Theater } from './kit/Theater'
import { useTopLeftOverride } from './kit/topLeft'
import { findPlace, type PlaceEntry } from './registry'
import { addStamp, markVisited, resetPassport, setStamps, usePassport } from './stamps'
import type { PlaceMeta } from './types'

declare global {
  interface Window {
    // Test/dev hooks for Around the World.
    /** `__kaylee.win()` jumps to the trophy ceremony. */
    __kaylee?: { win: () => void }
    __kayleeWorld?: { stampAll: () => void; reset: () => void; /** Finishes the open activity (set by the country). */ finish?: () => void }
  }
}

const capture = (event: string, props: Record<string, unknown>) => {
  if (isPostHogEnabled) posthog.capture(event, props)
}

/** A country's top-bar shortcut to one of the home dock's places, drawn as a small copy of that dock tile. */
const barTile = (kind: DockKind): CSSProperties => ({
  pointerEvents: 'auto',
  flex: '0 0 var(--btn)',
  width: 'var(--btn)',
  height: 'var(--btn)',
  borderRadius: 'calc(var(--btn) * 0.28)',
  background: DOCK[kind].color,
  boxShadow: `0 5px 0 ${DOCK[kind].shade}`,
  padding: 'calc(var(--btn) * 0.16)',
})

/** The shell's trophy ceremony: a country trophy only needs the name parts. */
const trophyMeta = (meta: PlaceMeta): TrophyWin => ({ id: `world-${meta.id}`, title: meta.name, emoji: meta.emoji, trophyTitle: meta.trophyTitle })

function RunningPlace({ entry, activity: route, section, params }: { entry: PlaceEntry; activity?: string; section?: string; params: Record<string, string> }) {
  const { meta } = entry
  // A country's hub can have sections too (#/world/<place>/hub/<section>, kit/sections.ts): it is still the hub, with
  // the hub's top bar, but the section link keeps 'hub' so the hub's useSections finds it.
  const activity = route === HUB ? undefined : route
  // One toy with no map: its bare link is the toy's own link (which then follows her through its sections).
  const bare = !!meta.noMap && !route
  useEffect(() => {
    if (bare) location.replace(`#/world/${meta.id}/${meta.activities[0].id}${location.hash.match(/\?.*/)?.[0] ?? ''}`)
  }, [bare, meta])
  const Place = useMemo(() => lazy(entry.load), [entry])
  // A test link to a finale (#/world/<place>/party?stamps=all) opens it as if every stamp were collected: `stamps` below
  // reads as full, so a gated finale never falls back to the hub. It's pretend: nothing is saved to her real passport,
  // so opening a published test link can't hand her stamps she didn't earn.
  const seedAll = params.stamps === 'all'
  const query = new URLSearchParams(params).toString()
  const link: SectionLink = useMemo(() => ({ place: meta.id, activity: route, section, params }), [meta.id, route, section, query])
  const passport = usePassport()
  const online = useOnline() // videos need the internet
  const stamps = useMemo(() => (seedAll ? meta.activities.map((a) => a.id) : passport.stamps[meta.id] ?? []), [seedAll, meta, passport])
  const [won, setWon] = useState(false)
  /** "Again" on a toy with no map starts the same link over. */
  const [round, setRound] = useState(0)
  // The stars belong to the activity that set them (`of`): a new activity starts with none. (Clearing them in an effect
  // here used to wipe the stars a game had just set, whenever its code was already loaded: a child's effects run first.)
  const [progressState, setProgressState] = useState<{ done: number; total: number; parts?: { done: number; total: number }; of?: string }>({ done: 0, total: 0 })
  const showing = useRef(activity)
  showing.current = activity
  const progress = progressState.of === activity ? progressState : { done: 0, total: 0, parts: undefined }

  const setProgress = useCallback((done: number, total: number, parts?: { done: number; total: number }) => setProgressState({ done, total, parts, of: showing.current }), [])
  // An activity can take over the top-left button while it's open (kit/topLeft.ts: a Koh Samet stop's way back to the beach).
  const topLeft = useTopLeftOverride()
  // This game was opened by its card on the home screen (home/Home.tsx): the way back, and the end of the game, bring her
  // home to the next pick, not to a country's map she never came through. Except when its stamp was the country's last:
  // the map then has the finale waiting. A game picked on the map ends on the map, so the map forgets the card.
  const onMap = !meta.noMap && !activity && !(meta.hubHome && section && section !== meta.hubHome)
  const fromHome = useMemo(() => cameFromHome(meta.id, route), [meta.id, route, section])
  useEffect(() => {
    if (onMap) leaveHome(null)
  }, [onMap])
  const [filled, setFilled] = useState(false)
  const home = meta.noMap || (fromHome && !filled)
  const backToMap = useCallback(() => (home ? go.world() : go.world(meta.id)), [home, meta.id])
  const openActivity = useCallback((id: string) => go.world(meta.id, id), [meta.id])
  const earnStamp = useCallback(
    (id: string) => {
      if (!addStamp(meta.id, id)) return
      capture('world_activity_completed', { place_id: meta.id, activity_id: id, stamp_count: stamps.length + 1 })
      if (stamps.length + 1 >= meta.activities.length) setFilled(true)
    },
    [meta, stamps.length],
  )
  const onWin = useCallback(() => {
    capture('world_trophy_won', { place_id: meta.id })
    setWon(true)
  }, [meta.id])

  // The finale stays mounted under the trophy: quiet its beds and loops while the trophy shows.
  useEffect(() => (won ? hushActivity() : undefined), [won])

  useEffect(() => {
    capture('world_place_opened', { place_id: meta.id, stamp_count: stamps.length })
    markVisited(meta.id)
    // Only when she arrives, not every time a stamp is added.
  }, [meta.id])

  useEffect(() => {
    if (activity) capture('world_activity_started', { place_id: meta.id, activity_id: activity })
  }, [activity, meta.id])

  useEffect(() => {
    window.__kaylee = { win: onWin }
    window.__kayleeWorld = { stampAll: () => setStamps(meta.id, meta.activities.map((a) => a.id)), reset: resetPassport }
    return () => {
      delete window.__kaylee
      delete window.__kayleeWorld
      stopSpeaking()
    }
  }, [onWin, meta])

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <Suspense
        fallback={
          <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', background: 'var(--lavender)' }}>
            <Mascot pose="think" />
          </div>
        }
      >
        {activity === 'theater' ? (
          <Theater
            places={[meta]}
            onExit={backToMap}
            exitIcon="🗺️"
            exitLabel="Back to the map"
            title={
              <>
                <Flag id={meta.flag} width="1.6em" style={{ borderRadius: 4 }} /> <DockGlyph kind="theater" />
              </>
            }
          />
        ) : (
          // Leaving an activity must discard its pending stamp/video before another one opens, and a new section link
          // (#/world/<place>/<activity>/<section>?<state>) starts the activity again from there.
          <SectionLinkProvider value={link}>
            {!bare && <Place key={`${route ?? 'map'}/${section ?? ''}?${query}#${round}`} meta={meta} activity={activity} stamps={stamps} openActivity={openActivity} backToMap={backToMap} home={home} earnStamp={earnStamp} onWin={onWin} setProgress={setProgress} />}
          </SectionLinkProvider>
        )}
      </Suspense>

      {/* The theater draws its own top bar (its back button goes to the shelf while a video plays). */}
      {activity === 'theater' ? null : !onMap ? (
        <TopBar
          {...(!topLeft && home ? homeBack : { tile: topLeft?.tile, icon: topLeft ? topLeft.icon : <span style={{ width: '58%', height: '58%' }}><MapIcon color="var(--lavender-dark)" /></span> })}
          label={topLeft ? topLeft.label : home ? 'Back to the games' : 'Back to the map'}
          onBack={() => {
            ends.topLeft()
            if (topLeft) topLeft.onBack()
            else backToMap()
          }}
        >
          {progress.total > 0 && (
            <BarPill>
              <StarProgress done={progress.done} total={progress.total} parts={progress.parts} size="clamp(22px, min(6vw, 6vh), 34px)" />
            </BarPill>
          )}
        </TopBar>
      ) : (
        <TopBar {...homeBack} label="Back to the games" onBack={() => go.world()}>
          {!!meta.puzzles?.length && (
            <motion.button aria-label="Puzzle book" whileTap={{ scale: 0.88, y: 3 }}
              onClick={() => { sounds.pop(); go.world('puzzles', meta.id) }}
              style={barTile('puzzles')}><DOCK.puzzles.Icon shade={DOCK.puzzles.shade} /></motion.button>
          )}
          {!!meta.videos?.length && online && (
            <motion.button
              aria-label="Theater"
              initial={{ scale: 0 }}
              animate={{ scale: 1, rotate: [-5, 5, -5] }}
              transition={{ scale: { type: 'spring', delay: 0.3 }, rotate: { repeat: Infinity, duration: 2.4, ease: 'easeInOut' } }}
              whileTap={{ scale: 0.85 }}
              onClick={() => {
                sounds.pop()
                openActivity('theater')
              }}
              style={barTile('theater')}
            >
              <DOCK.theater.Icon shade={DOCK.theater.shade} />
            </motion.button>
          )}
          {/* The stamp count always comes last, after the puzzle and theater tiles. */}
          {meta.activities.length > 0 && (
            <BarPill>
              <DockGlyph kind="passport" /> {stamps.length}/{meta.activities.length}
            </BarPill>
          )}
        </TopBar>
      )}

      {won && (
        <WinCeremony
          meta={trophyMeta(meta)}
          onPlayAgain={() => {
            setWon(false)
            if (meta.noMap) {
              setRound((n) => n + 1)
              go.world(meta.id, meta.activities[0].id)
            } else backToMap()
          }}
          onHome={() => go.world()}
        />
      )}
    </div>
  )
}

export function PlaceFrame({ id, activity, section, params }: { id: string; activity?: string; section?: string; params: Record<string, string> }) {
  const entry = findPlace(id)
  useEffect(() => {
    if (!entry) go.world()
  }, [entry])
  return entry ? <RunningPlace key={id} entry={entry} activity={activity} section={section} params={params} /> : null
}
