// The first screen's three covers (shell/Splash.tsx): where she left off, the game she plays most and one she hasn't
// tried, each a big picture from the game shelf. The tap that turns the sound on is also the pick, so one tap lands
// her in a game (picks.ts says why and how the three are chosen). `CoverFace` is the picture alone: the stamp screen's
// next game wears it too (kit/StampEarned.tsx).
import { motion } from 'motion/react'
import { useMemo, type CSSProperties, type ReactNode } from 'react'
import { HUD_ICONS, savedKey } from '../sdk'
import { shelfRows, type ShelfGame } from './cards'
import { gamesOf, pickCovers, readPlays, triedKeys, type Cover, type Why } from './picks'
import { useListed } from './registry'
import { usePassport } from './stamps'

/** The corner badge that says why a cover is there, in pictures: ▶ to go on where she was, a heart on her favorite,
 *  a twinkle on the new one. */
const BADGE: Record<Why, { face: string; at: CSSProperties; mark: ReactNode }> = {
  last: { face: 'var(--hotpink)', at: { right: '-6%', bottom: '-6%' }, mark: <span style={{ display: 'grid', width: '58%', height: '58%', color: '#fff' }}>{HUD_ICONS.play}</span> },
  favorite: { face: '#fff', at: { right: '-6%', top: '-6%' }, mark: '❤️' },
  new: { face: 'var(--lavender-dark)', at: { right: '-6%', top: '-6%' }, mark: '✨' },
}

/** A game's picture as a cover: the shelf's icon in a white ring with a soft lip (its emoji on a pastel tile until it
 *  has an icon). */
export function CoverFace({ game, lip = 'rgba(255, 79, 154, 0.3)', children }: { game: Pick<ShelfGame, 'icon' | 'emoji'>; lip?: string; children?: ReactNode }) {
  return (
    <span style={{ position: 'relative', display: 'block', width: '100%', aspectRatio: '1', containerType: 'inline-size' }}>
      <span style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: '24%', border: '5px solid #fff', background: 'var(--lavender)', boxShadow: `0 7px 0 ${lip}`, display: 'grid', placeItems: 'center' }}>
        {game.icon ? <img src={game.icon} alt="" draggable={false} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }} /> : <span style={{ fontSize: '46cqw', lineHeight: 1 }}>{game.emoji}</span>}
      </span>
      {children}
    </span>
  )
}

/** The three covers for this device, picked once per showing. */
export function useCovers(): Cover[] {
  const listed = useListed()
  const passport = usePassport()
  return useMemo(() => {
    const log = readPlays()
    let shelfPlayed: string[] = []
    try {
      shelfPlayed = JSON.parse(localStorage.getItem(savedKey('world:played')) ?? '[]') as string[]
    } catch {
      // No saved list: the stamps and the play log still say what she tried.
    }
    return pickCovers(gamesOf(shelfRows(listed)), log, triedKeys(log, passport, shelfPlayed))
  }, [listed, passport])
}

/** The row of covers. `size` is one cover's width (a CSS length); the first one breathes, as the way on. */
export function Covers({ covers, size, gap, onPlay }: { covers: Cover[]; size: string; gap: string; onPlay: (cover: Cover, slot: number) => void }) {
  return (
    <div data-testid="covers" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap }}>
      {covers.map((cover, i) => (
        <motion.button
          key={cover.game.key}
          aria-label={`Play ${cover.game.name}`}
          data-cover={cover.why}
          initial={{ y: 60, opacity: 0, scale: 0.6, rotate: i === 1 ? 0 : i ? 5 : -5 }}
          animate={{ y: 0, opacity: 1, scale: 1, rotate: i === 1 ? 0 : i ? 2.5 : -2.5 }}
          transition={{ type: 'spring', bounce: 0.5, delay: 0.45 + i * 0.12 }}
          whileTap={{ scale: 0.9, y: 5 }}
          onClick={() => onPlay(cover, i)}
          style={{ width: size, flex: 'none', padding: 0, background: 'none', cursor: 'pointer' }}
        >
          {/* The face moves, not the button: tests and QA tap it and need it to hold still. */}
          <motion.span animate={i === 0 ? { scale: [1, 1.05, 1] } : { y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: i === 0 ? 1.8 : 2.6, ease: 'easeInOut', delay: 1.4 + i * 0.4 }} style={{ display: 'block' }}>
            <CoverFace game={cover.game}>
              <span aria-hidden style={{ position: 'absolute', zIndex: 2, width: '32%', aspectRatio: '1', borderRadius: '50%', border: '4px solid #fff', background: BADGE[cover.why].face, boxShadow: '0 3px 0 rgba(43, 35, 48, 0.14)', display: 'grid', placeItems: 'center', fontSize: '15cqw', lineHeight: 1, ...BADGE[cover.why].at }}>
                {BADGE[cover.why].mark}
              </span>
            </CoverFace>
          </motion.span>
        </motion.button>
      ))}
    </div>
  )
}
