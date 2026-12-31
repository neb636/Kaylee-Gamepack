// How hard the cousins try, in the games where that can change (the dice games are fair rolls, always). She should win
// most of the time but not every time: each win wakes them up a little, and one loss is enough to make them dreamy again.
// Per visit, and only from games she plays against them.
/** -2 (wide awake) to 3 (very dreamy); a visit starts at 0. */
export const nextEase = (ease: number, won: boolean) => (won ? Math.max(-2, ease - 1) : Math.min(3, Math.max(0, ease) + 1))

const now = { hungry: 0, candy: 0 }
export const easeOf = (id: keyof typeof now) => now[id]
export const played = (id: keyof typeof now, won: boolean) => { now[id] = nextEase(now[id], won) }
