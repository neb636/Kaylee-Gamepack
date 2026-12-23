// Baan Chang's way on (plan: thailand/baan-chang.md (retired; in git history)): one big pulsing button top right once the place she's at is done,
// never forced (she can keep playing): 🥤 after a photo at the sign wall (up to the cafe), 🐘 once her chocolate milk is
// ready (out onto the boardwalk), and after the splash 🗺️ back to the Krabi map (the real elephants' video plays first,
// chang/video.ts). Khaothong Hill's too: 🍹 the new juices, ☁️ the clouds, 🌅 the sun going down, then 🗺️.
import { AnimatePresence, motion } from 'motion/react'
import { sounds } from '../../../../../../sdk'
import type { BoatSection } from '../sections'

interface Props {
  section: BoatSection
  /** The way on is open (the world says when). */
  ready: boolean
  onOnward: () => void
  /** After the last part (the splash, the stars): back to the Krabi map. */
  onMap: () => void
}

const ICON: Partial<Record<BoatSection, { icon: string; label: string }>> = {
  sign: { icon: '🥤', label: 'To the cafe' },
  drinks: { icon: '🐘', label: 'To the elephants' },
  hill: { icon: '🍹', label: 'New juices' },
  juices: { icon: '☁️', label: 'Paint clouds' },
  clouds: { icon: '🌅', label: 'The sun goes down' },
}

export function ChangLayer({ section, ready, onOnward, onMap }: Props) {
  // Leave the corners of the sky free for the cloud animals and the fry.
  const sky = ['hill', 'juices', 'clouds', 'stars'].includes(section)
  const size = 'clamp(66px, 10vmin, 94px)'
  const last = section === 'splash' || section === 'stars'
  const b = last ? { icon: '🗺️', label: section === 'stars' ? 'Finish the sunset and return to the Krabi map' : 'Back to the Krabi map' } : ICON[section]
  return (
    <AnimatePresence>
      {ready && b && (
        <motion.button
          key={`${section}-${b.icon}`}
          aria-label={b.label}
          initial={{ scale: 0, y: 40 }}
          animate={{ scale: [1, 1.08, 1], y: 0 }}
          exit={{ scale: 0, transition: { duration: 0.2 } }}
          transition={{ scale: { repeat: Infinity, duration: 1.4, repeatDelay: sky ? 1.4 : 0, ease: 'easeInOut' }, y: { type: 'spring' } }}
          whileTap={{ scale: 0.9 }}
          onClick={() => {
            sounds.pop()
            if (!last) onOnward()
            else onMap()
          }}
          style={{ position: 'absolute', right: 'calc(var(--safe-right, 0px) + 18px)', top: sky ? 'calc(var(--safe-top, 0px) + 14px)' : 'calc(var(--top-clear) + 12px)', minWidth: sky ? size : 'clamp(110px, 18vw, 150px)', height: sky ? size : 'clamp(88px, 13vmin, 110px)', borderRadius: 999, border: '5px solid #fff', background: 'var(--butter)', fontSize: sky ? 'clamp(33px, 5vmin, 46px)' : 'clamp(40px, 7vmin, 56px)', boxShadow: '0 0 0 6px rgba(255,79,154,.45), var(--shadow)', zIndex: 33, padding: sky ? 0 : '0 20px' }}
        >
          {b.icon}
        </motion.button>
      )}
    </AnimatePresence>
  )
}
