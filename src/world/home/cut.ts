// What part of a country's map its tile shows (shelf/maps/looks.json, read by scripts/map-shots.mjs for the still pictures
// too, so the live map lands exactly over its picture): the middle of the cut (x, y, in fractions of the map), and how
// much of the widest 3:2 cut that fits is used (`wide`: under 1 is closer).
import LOOKS from '../shelf/maps/looks.json'

/** The cut of a `w` x `h` map for this country's tile, in the same units. */
export function cutOf(place: string, w: number, h: number) {
  const look = (LOOKS as Record<string, { x: number; y: number; wide: number }>)[place] ?? { x: 0.5, y: 0.5, wide: 1 }
  const width = Math.min(w, h * 1.5) * look.wide
  const height = width / 1.5
  const at = (mid: number, size: number, all: number) => Math.max(0, Math.min(all - size, mid * all - size / 2))
  return { left: at(look.x, width, w), top: at(look.y, height, h), width, height }
}
