import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { BigButton, Buddy, burst, HUD_ICONS, lineText, say, SparklePuppet, sounds, type PuppetHandle, useAlive, useLandscape, useTimers } from '../../sdk'
import { nameLine, type ShelfGame } from '../cards'
import { CoverFace } from '../Covers'
import { WORLD_LINES } from '../lines'
import type { ActivityInfo, PlaceFact } from '../types'
import { HudButton } from './Hud'

/** The stamp screen's ways on when it offers a next game (kit/stampFlow.tsx): the games to offer, best first (the
 *  dice steps through them), and what each button does. */
export interface NextUp {
  games: ShelfGame[]
  /** She picked the game on show; `rolls` is how many times she rolled the dice first. */
  onPlay: (game: ShelfGame, rolls: number) => void
  /** This game again from the start (left out where it can't restart). */
  onAgain?: () => void
}

/** A fact circle: raised like a button when it's the only row of things to tap; flat when the ways on sit under it,
 *  so the raised buttons there are the ones that go somewhere. */
const RAISED = { border: '4px solid #fff', background: 'var(--cream)', boxShadow: 'var(--shadow)' }
const FLAT = { border: '3px solid rgba(255, 255, 255, 0.7)', background: 'rgba(255, 255, 255, 0.35)', boxShadow: 'none' }

/** Stamp slam + animal sticker + one spoken fun fact, then back to the country map. `facts` (optional): a row of
 *  tap-to-hear extras about what she just played (never required; keep it to about ten so they fit in one or two rows).
 *  `closeIcon` (optional): what the way-on button shows, when it goes somewhere other than the map. `quiet`: shows the
 *  sticker's line without saying it (an activity still in the works, whose voices aren't recorded yet).
 *  `next` (optional): instead of the one button back to the map, three ways on: the map (small), this game again
 *  (small) and the next game as a big cover, with a dice beside it for another one. One tap takes her into the next
 *  game, so a game no longer ends on a map (issue #864). */
export function StampEarned({ activity, onClose, facts, closeIcon = '🗺️ ▶', quiet = false, next }: { activity: ActivityInfo; onClose: () => void; facts?: PlaceFact[]; closeIcon?: string; quiet?: boolean; next?: NextUp }) {
  const timers = useTimers()
  const alive = useAlive()
  const [tapped, setTapped] = useState<string | null>(null)
  const [ready, setReady] = useState(false)
  const [roll, setRoll] = useState(0)
  // Sparkle names the next game after the sticker's line, unless she has already tapped something to hear.
  const heard = useRef(false)
  const offer = next?.games.length ? next.games[roll % next.games.length] : undefined
  const nameIt = (game: ShelfGame) => {
    const line = nameLine(game.key)
    if (line) void say(line)
  }
  const buddy = useRef<PuppetHandle>(null)
  const sparkle = useRef<PuppetHandle>(null)
  const roomy = window.innerHeight > 560 && window.innerWidth > 600
  // A phone on its side with the next game's cover under everything: the stamp and the sticker give it the room.
  const tight = !!next?.games.length && window.innerHeight < 480
  const drawn = closeIcon.startsWith('🗺️') ? 'map' : closeIcon.startsWith('🏠') ? 'home' : undefined
  // A phone held upright is too narrow for the four in a row (three buttons and the cover need about 395 px): the
  // cover gets a row of its own, bigger, and the round buttons sit under it.
  const stacked = !useLandscape() && window.innerWidth < 480
  // There, a long row of facts (Thailand's ten) would wrap to four rows and push the ways on off the screen: it becomes
  // one strip that slides sideways, its last circle cut off to say there is more.
  const strip = stacked && !!next?.games.length && (facts?.length ?? 0) * 74 > window.innerWidth - 40
  useEffect(() => {
    sounds.sparkle()
    const t1 = timers.later(() => {
      sounds.pop()
      burst(0.5, 0.45)
    }, 450)
    const t2 = timers.later(() => setReady(true), 900)
    const t3 = timers.later(() => {
      void buddy.current?.play('cheer')
      void sparkle.current?.play('cheer')
    }, 850)
    if (!quiet)
      void say(activity.sticker.fact).then(async () => {
        if (!offer || !alive() || heard.current) return
        await say(WORLD_LINES.next.up)
        if (alive() && !heard.current) nameIt(offer)
      })
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      clearTimeout(t3)
    }
  }, [activity])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{ position: 'absolute', inset: 0, zIndex: 40, background: 'rgba(217, 204, 255, 0.98)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: tight ? 'min(20px, 2vh)' : 'min(20px, 3vh)', padding: tight ? 'var(--top-clear) 20px calc(var(--safe-bottom) + 14px)' : 'var(--top-clear) 20px 20px' }}
    >
      <div style={{ position: 'relative', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 'min(24px, 4vw)', maxWidth: '100%' }}>
        <motion.div
          initial={{ scale: 3, rotate: -40, opacity: 0 }}
          animate={{ scale: 1, rotate: -12, opacity: 1 }}
          transition={{ type: 'spring', bounce: 0.35, delay: 0.25 }}
          style={{ width: tight ? 'min(200px, 23vh, 38vw)' : strip ? 'min(200px, 17vh, 38vw)' : 'min(200px, 30vh, 38vw)', aspectRatio: '1', borderRadius: '50%', border: `${tight ? 7 : 10}px dashed var(--hotpink)`, background: 'var(--cream)', display: 'grid', placeItems: 'center', fontSize: tight ? 'min(96px, 11vh, 18vw)' : strip ? 'min(96px, 8vh, 18vw)' : 'min(96px, 14vh, 18vw)', boxShadow: 'var(--shadow)' }}
        >
          {activity.icon}
        </motion.div>
        <motion.div
          initial={{ scale: 0, rotate: 30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ scale: { delay: 0.6, type: 'spring' }, rotate: { delay: 0.6 } }}
          style={{ display: 'flex', alignItems: 'flex-end', filter: 'drop-shadow(0 6px 0 rgba(0,0,0,.12))' }}
        >
          <Buddy ref={buddy} img={activity.sticker.img} alt={activity.sticker.name} height={tight ? 'min(240px, 26vh, 40vw)' : strip ? 'min(240px, 19vh, 40vw)' : 'min(240px, 34vh, 40vw)'} />
        </motion.div>
        {roomy && (
          <motion.div initial={{ x: 80, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.3, type: 'spring' }}>
            <SparklePuppet ref={sparkle} height="min(220px, 26vh, 26vw)" lookToward={-0.6} />
          </motion.div>
        )}
      </div>
      <p style={{ fontSize: 'clamp(22px, min(4vw, 5vh), 36px)', fontWeight: 600, textAlign: 'center', maxWidth: 720, background: '#fff', borderRadius: 'var(--radius)', padding: '12px 24px', boxShadow: 'var(--shadow)' }}>
        {lineText(activity.sticker.fact)}
      </p>
      {facts && facts.length > 0 && (
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.9 }}
          style={{ display: 'flex', gap: 'min(10px, 1.5vh)', maxWidth: 'min(100%, 1000px)', padding: '4px 8px', flexShrink: 0, ...(strip ? { justifyContent: 'flex-start', overflowX: 'auto', touchAction: 'pan-x', scrollbarWidth: 'none' } : { flexWrap: 'wrap', justifyContent: 'center' }) }}
        >
          {facts.map((f) => (
            <motion.button
              key={f.label}
              aria-label={f.label}
              animate={tapped === f.label ? { y: [0, -12, 0], scale: [1, 1.1, 1] } : { y: 0 }}
              transition={{ duration: 0.45 }}
              onClick={() => {
                sounds.pop()
                heard.current = true
                setTapped(f.label)
                timers.later(() => setTapped((t) => (t === f.label ? null : t)), 460)
                void say(f.say)
              }}
              style={{ flexShrink: 0, width: strip ? 64 : 'clamp(64px, 10vh, 88px)', height: strip ? 64 : 'clamp(64px, 10vh, 88px)', borderRadius: '50%', fontSize: 'clamp(30px, 5vh, 42px)', display: 'grid', placeItems: 'center', padding: 0, ...(next?.games.length ? FLAT : RAISED) }}
            >
              {f.icon}
            </motion.button>
          ))}
        </motion.div>
      )}
      {ready && !offer && (
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
          <BigButton onClick={onClose} ariaLabel="Back to the map">
            {closeIcon}
          </BigButton>
        </motion.div>
      )}
      {ready && offer && next && (
        <div
          data-testid="next-up"
          style={stacked ? { display: 'grid', gridTemplateColumns: 'repeat(3, auto)', justifyContent: 'center', justifyItems: 'center', alignItems: 'center', gap: '14px 10px', flexShrink: 0 } : { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'clamp(10px, 2.4vw, 24px)', flexShrink: 0 }}
        >
          {/* Where the map button goes, drawn like every other way back (the map, or Thailand's house): an emoji here
              would look like one more of the fact circles above it. A country's own picture (🍁 Canada) stays. */}
          <HudButton role="leave" icon={drawn} label="Back to the map" onClick={onClose}>
            {drawn ? null : closeIcon.replace(' ▶', '')}
          </HudButton>
          {next.onAgain && <HudButton role="again" icon="again" label="Again" delay={0.08} onClick={next.onAgain} />}
          <motion.button
            aria-label={`Play ${offer.name}`}
            data-next={offer.key}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 18, delay: 0.16 }}
            whileTap={{ scale: 0.9, y: 4 }}
            onClick={() => {
              sounds.whoosh()
              next.onPlay(offer, roll)
            }}
            style={{ flex: 'none', padding: 0, background: 'none', cursor: 'pointer', ...(stacked ? { gridColumn: '1 / -1', order: -1, width: 'min(44vw, 20vh, 200px)' } : { width: 'clamp(88px, min(24vh, 30vw), 200px)' }) }}
          >
            {/* The face breathes, not the button (the one way on of this screen). A new game flips in like a card. */}
            <motion.span animate={{ scale: [1, 1.06, 1] }} transition={{ repeat: Infinity, duration: 1.4, ease: 'easeInOut', delay: 0.8 }} style={{ display: 'block' }}>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span key={offer.key} initial={{ rotateY: 90, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} exit={{ rotateY: -90, opacity: 0 }} transition={{ duration: 0.22 }} style={{ display: 'block' }}>
                  <CoverFace game={offer}>
                    <span aria-hidden style={{ position: 'absolute', zIndex: 2, right: '-6%', bottom: '-6%', width: '36%', aspectRatio: '1', borderRadius: '50%', border: '4px solid #fff', background: 'var(--hotpink)', boxShadow: '0 3px 0 rgba(43, 35, 48, 0.14)', display: 'grid', placeItems: 'center', color: '#fff' }}>
                      <span style={{ display: 'grid', width: '58%', height: '58%' }}>{HUD_ICONS.play}</span>
                    </span>
                  </CoverFace>
                </motion.span>
              </AnimatePresence>
            </motion.span>
          </motion.button>
          {next.games.length > 1 && (
            <HudButton
              role="open"
              icon="dice"
              label="Another game"
              delay={0.24}
              pop={false}
              onClick={() => {
                heard.current = true
                const to = roll + 1
                sounds.note(Math.min(10, 3 + (to % 6)))
                setRoll(to)
                nameIt(next.games[to % next.games.length])
              }}
            />
          )}
        </div>
      )}
    </motion.div>
  )
}
