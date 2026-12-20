import { motion } from 'motion/react'
import { useEffect, useRef, type CSSProperties } from 'react'
import { pick, SparklePuppet, sounds, useLandscape, type PuppetHandle, type SparkleAction, useTimers } from '../sdk'
import { unlockSpeech } from '../sdk/speech'
import { unlockSounds } from '../sdk/sounds'
import { Balloon, Cloud, HiKaylee, Pill, Rainbow, Sky, Wave } from './Sky'
import posthog, { isPostHogEnabled, isTester } from '../posthog'
import { worldLink } from '../router'
import { Covers, useCovers } from '../world/Covers'
import { cameBy, type Cover } from '../world/picks'
import { findPlace } from '../world/registry'

import { useHalloween } from './seasonal/season'
import { HalloweenGuest } from './seasonal/Halloween'
const TRICKS: SparkleAction[] = ['hop', 'dance', 'wiggle', 'cheer']

/** First screen: Sparkle on a cloud under a rainbow. Its big button is the tap iPad needs before we can play sounds and talk.
 *  `home` (the app opened on its own, not from a link to a game): three covers sit with the button, and a tap on one
 *  is that same first tap, so she lands straight in a game (world/Covers.tsx). The button still opens the world map. */
export function Splash({ onStart, home = false }: { onStart: () => void; home?: boolean }) {
  const timers = useTimers()
  const picked = useCovers()
  const covers = home ? picked : []
  const going = useRef(false)
  const play = ({ game, why }: Cover, slot: number) => {
    if (going.current) return
    going.current = true
    unlockSounds()
    unlockSpeech()
    sounds.whoosh()
    cameBy('cover')
    if (isPostHogEnabled) posthog.capture('world_cover_play', { game: game.key, why, slot })
    // The game's link first, the app after it: started on the old link it would show the globe (and say hello) for a
    // moment. The timer is for a link that somehow didn't change.
    const start = () => {
      removeEventListener('hashchange', start)
      onStart()
    }
    addEventListener('hashchange', start)
    timers.later(start, 400)
    location.hash = worldLink(game.place!, game.activity!, game.section)
  }
  // While she looks at the covers, fetch the countries behind them, so the tap isn't followed by a wait for the code.
  const behind = covers.map((c) => c.game.place).join()
  useEffect(() => {
    if (!behind) return
    const t = timers.later(() => {
      for (const id of new Set(behind.split(','))) void findPlace(id)?.load().catch(() => {})
    }, 900)
    return () => clearTimeout(t)
  }, [behind])
  const halloween = useHalloween()
  const CREAM = halloween ? '#fff3e3' : '#fff7f0'
  const landscape = useLandscape()
  const sparkle = useRef<PuppetHandle>(null)
  useEffect(() => {
    const t = timers.later(() => void sparkle.current?.play('wave'), 700)
    return () => clearTimeout(t)
  }, [])

  // Sparkle's height; the rainbow and her cloud are sized from it. With covers under her she is a little smaller.
  const some = covers.length > 0
  const h = some ? (landscape ? 'min(38vh, 340px, 30vw)' : 'min(30vh, 400px, 54vw)') : landscape ? 'min(44vh, 380px, 34vw)' : 'min(39vh, 440px, 60vw)'
  const title = <HiKaylee fontSize={some ? (landscape ? 'clamp(34px, 9.5vh, 84px)' : 'clamp(44px, 10.5vw, 104px)') : landscape ? 'clamp(40px, 12vh, 108px)' : 'clamp(56px, 13vw, 124px)'} style={{ justifyContent: 'center' }} />
  const row = some && <Covers covers={covers} onPlay={play} size={landscape ? 'min(25vh, 16vw, 210px)' : 'min(27vw, 17vh, 240px)'} gap={landscape ? 'clamp(12px, 2.2vw, 28px)' : 'clamp(12px, 3.4vw, 30px)'} />
  const button = (
    <motion.button
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.6 }}
      whileTap={{ scale: 0.92, y: 5 }}
      onClick={() => {
        unlockSounds()
        unlockSpeech()
        sounds.pop()
        onStart()
      }}
      style={{ minHeight: 88, paddingBottom: 10 }}
    >
      {/* The face breathes, not the button: tests and QA tap it and need it to hold still. With covers, the first
          cover is the one that breathes (only one way on does). */}
      <motion.span animate={some ? { scale: 1 } : { scale: [1, 1.04, 1] }} transition={{ repeat: some ? 0 : Infinity, duration: 1.8, ease: 'easeInOut', delay: 1.4 }} style={{ display: 'inline-block' }}>
        <Pill fontSize={some ? (landscape ? 'clamp(22px, 5.4vh, 38px)' : 'clamp(26px, 4.8vw, 42px)') : landscape ? 'clamp(26px, 6.5vh, 46px)' : 'clamp(32px, 6vw, 52px)'}>
          Let's play!
        </Pill>
      </motion.span>
    </motion.button>
  )
  return (
    <div className={`screen${halloween ? ' halloween' : ''}`} style={{ padding: 0, overflow: 'hidden', background: CREAM }}>
      {isTester && isPostHogEnabled && (
        // Only on the user's devices (docs/play-data.md): opening the app shows the tag worked, even in a Home Screen
        // app that has no address bar. A tester sends no play, so the data can't show it.
        <div
          aria-label="Tester device: this device sends errors and speed reports only"
          style={{ position: 'absolute', zIndex: 5, top: 'calc(var(--safe-top) + 10px)', left: 12, padding: '4px 10px', borderRadius: 999, background: 'rgba(255, 255, 255, 0.85)', color: '#7a5a8c', font: '600 13px/1.2 system-ui, sans-serif', pointerEvents: 'none' }}
        >
          🧪 Tester: errors and speed only
        </div>
      )}
      <Sky>
        {halloween ? <>
          <HalloweenGuest kind="pumpkin" style={{ left: '3%', top: landscape ? '15%' : '22%' }} />
          <HalloweenGuest kind="ghost" style={{ right: '3%', top: landscape ? '14%' : '30%' }} />
        </> : <>
        <Balloon width="clamp(46px, 7vw, 86px)" style={{ left: '5%', top: landscape ? '12%' : '22%' }} />
        <Balloon width="clamp(36px, 5.5vw, 64px)" delay={1.2} style={{ right: '7%', top: landscape ? '40%' : '34%' }} />
        </>}
      </Sky>

      <div
        style={{
          position: 'relative',
          flex: 1,
          minHeight: 0,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          paddingTop: 'calc(var(--safe-top) + 12px)',
          pointerEvents: 'none',
        }}
      >
        <div style={{ '--h': h, position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: landscape ? 'calc(var(--h) * -0.02)' : 'calc(var(--h) * 0.06)' } as CSSProperties}>
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            style={{ position: 'absolute', bottom: 'calc(var(--h) * 0.1)', left: '50%', width: 'calc(var(--h) * 1.9)', translate: '-50% 0', transformOrigin: '50% 100%' }}
          >
            <Rainbow style={{ width: '100%', height: 'auto' }} />
            <Cloud width="calc(var(--h) * 0.62)" style={{ position: 'absolute', left: '-14%', bottom: '-8%' }} />
            <Cloud width="calc(var(--h) * 0.56)" style={{ position: 'absolute', right: '-12%', bottom: '-6%' }} />
          </motion.div>
          <motion.div
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: 'spring', bounce: 0.5, delay: 0.1 }}
            onClick={() => {
              unlockSounds()
              sounds.sparkle()
              void sparkle.current?.play(pick(TRICKS))
            }}
            style={{ position: 'relative', pointerEvents: 'auto', cursor: 'pointer' }}
          >
            <SparklePuppet ref={sparkle} height="var(--h)" />
          </motion.div>
          <Cloud width="calc(var(--h) * 1.05)" style={{ position: 'relative', marginTop: 'calc(var(--h) * -0.12)' }} />
        </div>
      </div>

      <div
        style={{
          position: 'relative',
          background: CREAM,
          display: 'flex',
          flexDirection: landscape ? 'row' : 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: landscape ? (some ? 'clamp(16px, 3.4vw, 48px)' : 'clamp(24px, 5vw, 64px)') : some ? 'clamp(12px, 2.2vh, 26px)' : 'clamp(16px, 3vh, 32px)',
          padding: landscape ? (some ? '10px 24px calc(var(--safe-bottom) + clamp(14px, 3.4vh, 30px))' : '4px 24px calc(var(--safe-bottom) + 14px)') : some ? '8px 16px calc(var(--safe-bottom) + clamp(16px, 3vh, 40px))' : '8px 24px calc(var(--safe-bottom) + clamp(24px, 5vh, 56px))',
        }}
      >
        <Wave color="#ffc4dd" style={{ top: 0, height: 'clamp(30px, 6vh, 56px)', translate: '0 -100%', transform: 'scaleX(-1) translateY(-8px)' }} />
        <Wave color={CREAM} style={{ top: 1, height: 'clamp(30px, 6vh, 56px)', translate: '0 -100%' }} />
        {/* Sideways the hello and the button stand together beside the covers; upright the covers sit between them. */}
        {row && landscape ? (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'clamp(4px, 1.4vh, 14px)' }}>
              {title}
              {button}
            </div>
            {row}
          </>
        ) : (
          <>
            {title}
            {row}
            {button}
          </>
        )}
      </div>
    </div>
  )
}
