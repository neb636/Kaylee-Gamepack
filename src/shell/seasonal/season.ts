// Christmas (all December to the 26th, or ?theme=christmas): snow, a tree and Sparkle's hat on the home screen, and the
// Christmas game first (Christmas.tsx). The Halloween theme (Oct 30-31, or ?theme=halloween): home decorations, a guest on the splash, the shelf banner and
// spooky music. Everything seasonal lives in this folder; the rest of the app only calls useHalloween() and useChristmas().
import { useEffect, useState } from 'react'

/** Device-local dates match the day Kaylee sees. A normal query survives hash navigation. */
export function isHalloween(date = new Date(), search = location.search, dayOnly = false) {
  const theme = new URLSearchParams(search).get('theme')
  if (theme === 'halloween') return true
  if (theme === 'default') return false
  return date.getMonth() === 9 && (dayOnly ? date.getDate() === 31 : date.getDate() >= 30)
}

export function isChristmas(date = new Date(), search = location.search) {
  const theme = new URLSearchParams(search).get('theme')
  if (theme) return theme === 'christmas'
  return date.getMonth() === 11 && date.getDate() <= 26
}

export const useHalloween = (dayOnly = false) => useSeason(() => isHalloween(new Date(), location.search, dayOnly))
export const useChristmas = () => useSeason(() => isChristmas())

function useSeason(isOn: () => boolean) {
  const [active, setActive] = useState(isOn)
  useEffect(() => {
    // An iPad left open overnight returns to its regular look when the day is over.
    const refresh = () => setActive(isOn())
    const timer = setInterval(refresh, 30_000)
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timer)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  return active
}
