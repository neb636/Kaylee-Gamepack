// The game card she picked on the home screen. While she's in that game, the way back and the end of the game bring her
// home to the next pick, not to a map she never came through (PlaceFrame). A country's tile remembers nothing: games
// picked on its map end on its map. Forgotten once she's home again, or on the country's own map.
import { useState } from 'react'

const KEY = 'kaylee-gamepack:from-home'

export interface HomeCard {
  place: string
  activity?: string
  section?: string
}

/** Leaving by a game's card: its link, after `#/world/` (null: she's home, or left by a country's tile). */
export function leaveHome(link: string | null) {
  try {
    if (link) sessionStorage.setItem(KEY, link)
    else sessionStorage.removeItem(KEY)
  } catch {
    // No session storage: the back button goes to the country's map instead.
  }
}

/** The card she came by, if she did. */
export function homeCard(): HomeCard | null {
  try {
    const link = sessionStorage.getItem(KEY)
    if (!link) return null
    const [place, activity, section] = link.split('?')[0].split('/')
    return { place, activity, section }
  } catch {
    return null
  }
}

/** She came to this activity by its card (one of its sections' cards counts). */
export function cameFromHome(place: string, activity?: string): boolean {
  const card = homeCard()
  return !!activity && card?.place === place && card.activity === activity
}

/** Inside a trip with a map or a hall of its own (`atHub`): she's still in the part her card dropped her in, so the
 *  top-left button goes straight home. Once she has been to the hub, a pin or a door goes back one level, to the hub. */
export function useOnCard(home: boolean | undefined, section: string, atHub: boolean): boolean {
  const [on, setOn] = useState(() => !!home && homeCard()?.section === section)
  if (on && atHub) setOn(false)
  return on && !atHub && !!home
}
