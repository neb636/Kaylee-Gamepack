// The seasonal themes. Everything seasonal lives in this folder; the rest of the app only calls useHalloween() and
// useChristmas(). They come back every year by the device's own date.
//   Halloween (Oct 30-31, or ?theme=halloween): home decorations, a guest on the splash and spooky music.
//   Christmas (Dec 23-31, or ?theme=christmas): the home screen only: snowfall, a string of lights, sleigh bells.
// ?theme=default shows the regular look on any day.
import { useEffect, useState } from 'react'

type Theme = 'halloween' | 'christmas'

/** Device-local dates match the day Kaylee sees. A normal query survives hash navigation. */
function inSeason(name: Theme, onDate: (date: Date) => boolean) {
  const theme = new URLSearchParams(location.search).get('theme')
  if (theme === name) return true
  if (theme === 'default' || theme === 'halloween' || theme === 'christmas') return false
  return onDate(new Date())
}

function useSeason(name: Theme, onDate: (date: Date) => boolean) {
  const [active, setActive] = useState(() => inSeason(name, onDate))
  useEffect(() => {
    // An iPad left open overnight returns to its regular look after the season.
    const refresh = () => setActive(inSeason(name, onDate))
    const timer = setInterval(refresh, 30_000)
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timer)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [name, onDate])
  return active
}

const halloweenDay = (d: Date) => d.getMonth() === 9 && d.getDate() === 31
const halloweenDays = (d: Date) => d.getMonth() === 9 && d.getDate() >= 30
/** Two days before Christmas until the new year begins. */
const christmasDays = (d: Date) => d.getMonth() === 11 && d.getDate() >= 23

export const useHalloween = (dayOnly = false) => useSeason('halloween', dayOnly ? halloweenDay : halloweenDays)
export const useChristmas = () => useSeason('christmas', christmasDays)
