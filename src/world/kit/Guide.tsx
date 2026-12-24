// Sparkle in a corner, for scenes where she can't stand in the middle (a 3D world, a full-screen 2D stage): a small
// live Sparkle who gives the instructions, with the line in a bubble beside her (for Dad), and a hint when nothing has
// been touched for a while. Tap her to hear the last line again. The friends speak for themselves (their own voices);
// Sparkle only says what to do. Thailand's house has its own (thailand/activities/hub/Guide.tsx).
import { AnimatePresence, motion } from 'motion/react'
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { lineText, say, speakingVoice, spendHint, SparklePuppet, type Line, type PuppetHandle, useTimers } from '../../sdk'

export interface GuideHandle {
  /** Say a line now. `after`: wait for the line before to finish instead of cutting it off. */
  speak(line: Line, after?: boolean): void
  /** Say a line the first time `key` comes up in this visit to the app (a fact the first time she pokes something). */
  once(key: string, line: Line, after?: boolean): void
}

/** Calls `fn` once nobody has been talking for a moment (so a payoff like the stamp doesn't cut off a cheer), or after
 *  `maxMs` at most. Returns a cancel. */
export function afterTalk(fn: () => void, maxMs = 12000): () => void {
  const t0 = performance.now()
  let quietSince = t0
  const timer = setInterval(() => {
    const now = performance.now()
    if (speakingVoice()) quietSince = now
    if (now - quietSince > 500 || now - t0 > maxMs) {
      clearInterval(timer)
      fn()
    }
  }, 100)
  return () => clearInterval(timer)
}

// Per visit to the app, like Thailand's house.
const told = new Set<string>()

export interface GuideProps {
  /** What to say when she's stuck (the current step's instruction). Changing it restarts the reminders; whether one
   *  is said out loud or only shown in the bubble is `spendHint`'s call (sdk/hints.ts), counted per visit. */
  hint?: Line | null
  /** Seconds with nothing touched (and nobody talking) before the hint. */
  stuckS?: number
  /** Seconds between the reminders after the first, and how many there are for one hint. */
  againS?: number
  maxHints?: number
  /** false: hints only show in the bubble, never said (a hub or a free-play toy). */
  voice?: boolean
  /** No hints (a cutscene, the stamp screen). */
  quiet?: boolean
  /** Her Santa hat (Christmas). */
  santaHat?: boolean
  /** Which bottom corner she stands in. */
  corner?: 'left' | 'right'
}

export const Guide = forwardRef<GuideHandle, GuideProps>(function Guide({ hint = null, stuckS = 10, againS = 25, maxHints = 3, voice = true, quiet = false, corner = 'left', santaHat }, ref) {
  const timers = useTimers()
  const sparkle = useRef<PuppetHandle>(null)
  const [line, setLine] = useState<Line | null>(null)
  const last = useRef<Line | null>(hint)
  const lastTouch = useRef(performance.now())
  const lastTalk = useRef(0)
  const hints = useRef({ count: 0, last: 0 })
  const hide = useRef<number>(undefined)
  const hintRef = useRef(hint)
  hintRef.current = hint

  const speak = (l: Line, after = false) => {
    last.current = l
    lastTalk.current = performance.now()
    setLine(l)
    void sparkle.current?.play('wave')
    clearTimeout(hide.current)
    void say(l, { interrupt: !after }).then(() => {
      lastTalk.current = performance.now()
      hide.current = timers.later(() => setLine((cur) => (cur === l ? null : cur)), 2200)
    })
  }
  /** A hint without the voice: she waves and the bubble shows it for a moment (tap her to hear it). */
  const show = (l: Line) => {
    last.current = l
    setLine(l)
    void sparkle.current?.play('wave')
    clearTimeout(hide.current)
    hide.current = timers.later(() => setLine((cur) => (cur === l ? null : cur)), 4000)
  }
  useImperativeHandle(ref, () => ({
    speak,
    once(key, l, after) {
      if (told.has(key)) return
      told.add(key)
      speak(l, after)
    },
  }))

  // A new hint: the reminders start again.
  useEffect(() => {
    hints.current = { count: 0, last: 0 }
    if (hint && !last.current) last.current = hint
  }, [hint])

  // Any touch anywhere resets the "stuck" clock; after a while with nothing touched, the hint.
  useEffect(() => {
    // A finger down, or a finger held and moving (steering, rubbing, carrying), is playing, not being stuck.
    const touch = () => (lastTouch.current = performance.now())
    const move = (e: PointerEvent) => {
      if (e.buttons || e.pointerType === 'touch') touch()
    }
    window.addEventListener('pointerdown', touch, true)
    window.addEventListener('pointermove', move, true)
    const timer = timers.every(() => {
      const now = performance.now()
      const h = hintRef.current
      // Someone talking (a friend's line) counts as talk too: the hint never cuts them off.
      if (speakingVoice()) lastTalk.current = now
      if (quiet || !h || now - lastTouch.current < stuckS * 1000 || now - lastTalk.current < stuckS * 1000) return
      const r = hints.current
      if (r.count >= maxHints || (r.count > 0 && now - r.last < againS * 1000)) return
      r.count++
      r.last = now
      if (!voice) dispatchEvent(new Event('kaylee:hint')) // spendHint counts the others (her play data, world/diary.ts)
      if (voice && spendHint(h)) speak(h)
      else show(h)
    }, 500)
    return () => {
      window.removeEventListener('pointerdown', touch, true)
      window.removeEventListener('pointermove', move, true)
      clearInterval(timer)
      clearTimeout(hide.current)
    }
  }, [quiet, voice, stuckS, againS, maxHints])

  const right = corner === 'right'
  return (
    <div
      style={{
        position: 'absolute',
        [right ? 'right' : 'left']: `calc(var(--safe-${right ? 'right' : 'left'}, 0px) + 8px)`,
        bottom: 'calc(var(--safe-bottom) + 6px)',
        display: 'flex',
        flexDirection: right ? 'row-reverse' : 'row',
        alignItems: 'flex-end',
        gap: 6,
        zIndex: 25,
        pointerEvents: 'none',
        maxWidth: 'calc(100% - 120px)',
      }}
    >
      <button
        aria-label="Sparkle"
        onClick={() => {
          void sparkle.current?.play('hop')
          if (last.current) speak(last.current)
        }}
        style={{ pointerEvents: 'auto', background: 'none', border: 'none', padding: 0, width: 'min(120px, 16vh, 24vw)', height: 'min(140px, 19vh, 28vw)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}
      >
        <SparklePuppet ref={sparkle} height="100%" lookToward={right ? -0.4 : 0.4} flip={right} santaHat={santaHat} />
      </button>
      {/* popLayout: a line that cuts in takes the old bubble's place at once. In the default mode the old one stayed in
          the row while it faded, so the new one opened squeezed off to its right, then jumped back beside Sparkle. */}
      <AnimatePresence mode="popLayout" anchorX={right ? 'right' : 'left'} anchorY="bottom">
        {line && (
          <motion.div
            key={lineText(line)}
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            // The gap under the bubble is padding on a wrapper, not margin: popLayout pins a fading bubble by its bottom, and a
            // margin would lift it by that much as it goes.
            style={{ paddingBottom: 'min(64px, 8vh)', transformOrigin: right ? 'bottom right' : 'bottom left' }}
          >
            <div style={{ background: 'rgba(255,255,255,0.95)', color: 'var(--ink)', borderRadius: 'var(--radius)', padding: '10px 16px', boxShadow: 'var(--shadow)', fontSize: 'clamp(16px, min(2.8vw, 3.2vh), 26px)', fontWeight: 600, lineHeight: 1.15 }}>{lineText(line)}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
})
