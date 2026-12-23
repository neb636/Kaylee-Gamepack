import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { isPostHogEnabled, isTester } from '../posthog'
import { useTimers } from '../sdk'

/** How long it stays before it fades (ms). */
const SHOWN = 3000

/** Once per launch: coming home from a game doesn't bring it back. */
let seen = false

/** Only on the user's devices (docs/play-data.md): opening the app shows the tag worked for a few seconds, even in a Home
 *  Screen app that has no address bar. A tester sends no play, so the data can't show it. */
export function TesterBadge() {
  const [state, setState] = useState<'shown' | 'fading' | 'gone'>(seen || !isTester || !isPostHogEnabled ? 'gone' : 'shown')
  const timers = useTimers()
  useEffect(() => {
    if (state !== 'shown') return
    const t = timers.later(() => {
      seen = true
      setState('fading')
    }, SHOWN)
    return () => timers.cancel(t)
  }, [])
  if (state === 'gone') return null
  return (
    <motion.div
      aria-label="Tester device: this device sends errors and speed reports only"
      initial={false}
      animate={{ opacity: state === 'fading' ? 0 : 1 }}
      transition={{ duration: 0.6 }}
      onAnimationComplete={() => state === 'fading' && setState('gone')}
      style={{ position: 'absolute', zIndex: 5, top: 'calc(var(--safe-top) + 4px)', left: 12, padding: '4px 10px', borderRadius: 999, background: 'rgba(255, 255, 255, 0.85)', color: '#7a5a8c', font: '600 13px/1.2 system-ui, sans-serif', pointerEvents: 'none' }}
    >
      🧪 Tester: errors and speed only
    </motion.div>
  )
}
