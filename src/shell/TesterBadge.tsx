import { isPostHogEnabled, isTester } from '../posthog'

/** Only on the user's devices (docs/play-data.md): opening the app shows the tag worked, even in a Home Screen app that
 *  has no address bar. A tester sends no play, so the data can't show it. */
export function TesterBadge() {
  if (!isTester || !isPostHogEnabled) return null
  return (
    <div
      aria-label="Tester device: this device sends errors and speed reports only"
      style={{ position: 'absolute', zIndex: 5, top: 'calc(var(--safe-top) + 4px)', left: 12, padding: '4px 10px', borderRadius: 999, background: 'rgba(255, 255, 255, 0.85)', color: '#7a5a8c', font: '600 13px/1.2 system-ui, sans-serif', pointerEvents: 'none' }}
    >
      🧪 Tester: errors and speed only
    </div>
  )
}
