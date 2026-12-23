// Halloween decorates the home and the splash on Oct 30-31. Santa leads the home covers in December.
import { useEffect, useState } from 'react'

export type Season = 'halloween' | 'christmas' | 'default'

/** Device-local dates match the day Kaylee sees. A normal query survives hash navigation. */
export function season(date = new Date(), search = location.search, dayOnly = false): Season {
  const theme = new URLSearchParams(search).get('theme')
  if (theme === 'halloween' || theme === 'christmas' || theme === 'default') return theme
  if (date.getMonth() === 11) return 'christmas'
  if (date.getMonth() === 9 && (dayOnly ? date.getDate() === 31 : date.getDate() >= 30)) return 'halloween'
  return 'default'
}

export function useSeason(dayOnly = false) {
  const [active, setActive] = useState(() => season(new Date(), location.search, dayOnly))
  useEffect(() => {
    // An iPad left open overnight follows the calendar too.
    const refresh = () => setActive(season(new Date(), location.search, dayOnly))
    const timer = setInterval(refresh, 30_000)
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timer)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [dayOnly])
  return active
}

export function useHalloween(dayOnly = false) {
  return useSeason(dayOnly) === 'halloween'
}
