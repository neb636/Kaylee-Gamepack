// Which country she's in because of a card on the home screen: there the way back, and the end of a game, bring her home
// to the next pick instead of leaving her on the country's map (PlaceFrame). Lasts until she's home again.
const KEY = 'kaylee-gamepack:from-home'

/** Leaving for a game of this place (null: she's home). */
export function leaveHome(place: string | null) {
  try {
    if (place) sessionStorage.setItem(KEY, place)
    else sessionStorage.removeItem(KEY)
  } catch {
    // No session storage: the back button goes to the country's map instead.
  }
}

export function cameFromHome(place: string): boolean {
  try {
    return sessionStorage.getItem(KEY) === place
  } catch {
    return false
  }
}
