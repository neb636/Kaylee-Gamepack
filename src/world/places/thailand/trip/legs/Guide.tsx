// Who's talking on the boat trip, out loud in their own recorded voices (lines.ts, cast.json): Sparkle in the corner
// (the few instructions and the facts; tap her to hear her last line again), and the family, Aunty Sri, the officer,
// the flight attendant and the village kids (their 3D mouths move with their voice). A short bubble shows the words
// for Dad, with who said them.
import { AnimatePresence, motion } from 'motion/react'
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { lineText, lineVoice, say, sounds, speakingVoice, SparklePuppet, type Line, type PuppetHandle, useTimers } from '../../../../../sdk'

export interface TripGuideHandle {
  /** Says it (`mute`: a greybox's line that isn't recorded yet, so only its bubble shows, for a while). */
  speak(line: Line, mute?: boolean): void
}

/** Who each voice is (the bubble's chip, and a film's words: FilmOverlay). */
export const WHO: Record<string, { name: string; icon: string; color: string }> = {
  ji: { name: 'Mom', icon: '🦄', color: '#FF8FB8' },
  nick: { name: 'Dad', icon: '🦄', color: '#7FD1B9' },
  agong: { name: 'Agong', icon: '🐼', color: '#B9A6F5' },
  jum: { name: 'Jum', icon: '🐘', color: '#FFB3CF' },
  joy: { name: 'Aunt Joy', icon: '🦊', color: '#FF9CC0' },
  gan: { name: 'Gan', icon: '🦊', color: '#7CC4F2' },
  ken: { name: 'Ken', icon: '🦊', color: '#8FE3C8' },
  bb: { name: 'BB', icon: '🐃', color: '#FFB3D6' },
  pui: { name: 'Pui', icon: '☁️', color: '#FFB8D2' },
  sri: { name: 'Aunty Sri', icon: '🐦', color: '#FFC83D' },
  officer: { name: 'Officer', icon: '🐘', color: '#A8B4E8' },
  attendant: { name: 'Flight attendant', icon: '🐧', color: '#FFD3E6' },
  kids: { name: 'The kids', icon: '⚽', color: '#FFD27A' },
  coach: { name: 'Coach', icon: '🐒', color: '#FF8A8A' },
  staff: { name: 'HarborLand', icon: '🐃', color: '#FFD27A' },
  server: { name: 'The Pizza Company', icon: '🦊', color: '#8FD9A8' },
  kid: { name: 'A friend', icon: '🧒', color: '#A8DCFF' },
  farmer: { name: 'Mushroom aunty', icon: '🐃', color: '#8FE3C8' },
  saltaunty: { name: 'Pa Kluea', icon: '🐴', color: '#9FD3F7' },
  kwai: { name: 'Lung Kwai', icon: '🐃', color: '#FF8FB8' },
  kai: { name: 'Pa Kai', icon: '🐔', color: '#FBEA9A' },
  nak: { name: 'Yai Nak', icon: '🦦', color: '#8FE3C8' },
  lung: { name: 'Lung Kham', icon: '🐒', color: '#7FA8E0' },
  otter: { name: 'The jet ski man', icon: '🦦', color: '#FFB067' },
  pelican: { name: 'The captain', icon: '🐦', color: '#8FB4F2' },
  sunbear: { name: 'The taxi driver', icon: '🐻', color: '#7FD6A3' },
  gecko: { name: 'The fire dancers', icon: '🦎', color: '#FF9A6B' },
  tuk: { name: 'Tuk', icon: '🦎', color: '#86A8E8' },
  kae: { name: 'Kae', icon: '🦎', color: '#7FD3B0' },
  taeng: { name: 'Grandma Taeng', icon: '🐢', color: '#7BBF8E' },
  pao: { name: 'Pao', icon: '🐦', color: '#FF9A3C' },
  moon: { name: 'Moon', icon: '🐻', color: '#8A6450' },
}

interface Props {
  /** Keep speech above a tray of tools that fills the bottom of the screen. */
  highCaption?: boolean
  /** A cast voice can also play a different role, e.g. the shopkeeper. */
  speakerName?: string
  hidden?: boolean
  /** Sit higher (over the bay's pose buttons). */
  raised?: boolean
  /** At the patio table, float the line over the horizon, above the family. */
  patio?: boolean
  /** What tapping Sparkle says before she has said anything (the bay: how to drive); none: she just hops. */
  idle?: Line
  /** Buttons in the bottom-right corner (CSS sizes): the bubble stops short of them, or goes above them on a narrow phone. */
  corner?: { width: string; height: string }
}

export const TripGuide = forwardRef<TripGuideHandle, Props>(function TripGuide({ hidden, raised, patio, idle, corner, highCaption, speakerName }, ref) {
  const timers = useTimers()
  const sparkle = useRef<PuppetHandle>(null)
  const [line, setLine] = useState<{ l: Line; n: number } | null>(null)
  const last = useRef<Line | null>(null)
  const hide = useRef<number>(undefined)
  /** Whose line was asked for last and hasn't finished: it counts as talking while its clip is still loading. */
  const asked = useRef<{ voice: string } | null>(null)
  /** Sparkle's lines queued behind someone else's, not played yet. */
  const waiting = useRef(0)

  useImperativeHandle(ref, () => ({
    speak(l, mute) {
      const voice = lineVoice(l)
      if (voice === 'sparkle') {
        // (Tapping her says her last line again: only one she can say out loud.)
        if (!mute) last.current = l
        void sparkle.current?.play('wave')
      }
      setLine((cur) => ({ l, n: (cur?.n ?? 0) + 1 }))
      clearTimeout(hide.current)
      if (mute) {
        hide.current = timers.later(() => setLine((cur) => (cur?.l === l ? null : cur)), 1400 + lineText(l).length * 55)
        return
      }
      // The family's reactions cut in on each other ("My horn!" right away), but Sparkle's lines and anything said
      // while Sparkle talks wait their turn, so a fact is never cut off.
      // (A line still loading counts too, so a friend's line then Sparkle's, back to back, play in that order.)
      // A Sparkle line still waiting its turn counts too: a reaction then queues behind it instead of cancelling it
      // (playtest QA 2026-11-05: her first instruction was dropped when she poked Dad at once).
      const now = speakingVoice() ?? asked.current?.voice
      const interrupt = waiting.current === 0 && (!now || (voice !== 'sparkle' && now !== 'sparkle'))
      const mine = { voice }
      asked.current = mine
      const queued = !interrupt && voice === 'sparkle'
      if (queued) waiting.current++
      void say(l, { interrupt }).then(() => {
        if (queued) waiting.current--
        if (asked.current === mine) asked.current = null
        hide.current = timers.later(() => setLine((cur) => (cur?.l === l ? null : cur)), 1600)
      })
    },
  }))
  useEffect(() => () => clearTimeout(hide.current), [])

  const who = line ? WHO[lineVoice(line.l)] : undefined
  const narrow = window.innerWidth < 600
  return (
    <div style={{ position: 'absolute', left: 'calc(var(--safe-left, 0px) + 8px + var(--roam-left, 0px))', bottom: 'calc(var(--safe-bottom) + 6px)', display: hidden ? 'none' : 'flex', alignItems: 'flex-end', gap: 6, zIndex: 33, pointerEvents: 'none', maxWidth: patio ? 'calc(100% - 24px)' : corner && !narrow ? `calc(100% - ${corner.width} - 24px)` : 'calc(100% - 140px - var(--roam-left, 0px))' }}>
      <button
        aria-label="Sparkle"
        onClick={() => {
          void sparkle.current?.play('hop')
          const l = last.current ?? idle
          if (!l) return sounds.sparkle()
          setLine((cur) => ({ l, n: (cur?.n ?? 0) + 1 }))
          clearTimeout(hide.current)
          void say(l).then(() => {
            hide.current = timers.later(() => setLine((cur) => (cur?.l === l ? null : cur)), 1600)
          })
        }}
        style={{ pointerEvents: 'auto', background: 'none', border: 'none', padding: 0, width: 'min(120px, 16vh, 24vw)', height: 'min(140px, 19vh, 28vw)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}
      >
        <SparklePuppet ref={sparkle} height="100%" lookToward={0.4} />
      </button>
      {/* popLayout: a line that cuts in takes the old bubble's place at once. In the default mode the old one stayed in
          the row while it faded, so the new one opened squeezed off to its right, then jumped back beside Sparkle. */}
      <AnimatePresence mode="popLayout" anchorY="bottom">
        {line && (
          <motion.div
            key={line.n}
            aria-live="polite"
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            // The gap under the bubble is padding, not margin: popLayout pins a fading bubble by its bottom, and a margin
            // would lift it by that much as it goes.
            // Over the pose buttons (on a narrow phone they sit higher, above Sparkle).
            style={highCaption ? {
              position: 'fixed', top: 'calc(var(--safe-top) + 12px)', left: '50%', translate: '-50% 0',
              width: 'max-content', maxWidth: 'calc(100% - 2 * var(--target) - 24px)', transformOrigin: 'top center',
            } : { paddingBottom: patio ? '39vh' : raised ? (window.innerWidth < 600 ? 'calc(min(150px, 20vh, 30vw) + 96px)' : 'clamp(80px, 14vmin, 128px)') : corner && narrow ? corner.height : 'min(60px, 8vh)', transformOrigin: 'bottom left' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.95)', borderRadius: 'var(--radius)', padding: who ? '6px 14px 6px 6px' : '10px 16px', boxShadow: 'var(--shadow)' }}>
              {who && (
                <span title={speakerName ?? who.name} style={{ flexShrink: 0, display: 'grid', placeItems: 'center', width: 46, height: 46, borderRadius: 23, background: who.color, fontSize: 24, border: '3px solid #fff' }}>
                  {who.icon}
                </span>
              )}
              <span style={{ fontSize: 'clamp(16px, min(3vw, 3.4vh), 26px)', fontWeight: 600, lineHeight: 1.15 }}>{lineText(line.l)}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
})
