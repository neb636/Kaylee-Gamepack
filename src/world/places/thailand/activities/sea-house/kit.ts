// What the sea house is made of: the modelling kit with real wood grain on its woods, its colors, and the five looks a
// thing in the house can wear (tap it while decorating and it changes to the next).
import { surfaces } from '../../../../engine3d/surface'

export const WOOD = { deck: '#DDB98C', deckB: '#D2AB7C', old: '#B7A189', oldB: '#A8937C', post: '#B08860', dark: '#8C6A4C', pale: '#EFD9B8', white: '#FFF6EA' } as const
/** The garden's soil. */
export const SOIL = '#8E5F42'

export const K = surfaces({
  [WOOD.deck]: ['wood'],
  [WOOD.deckB]: ['wood'],
  [WOOD.old]: ['wood'],
  [WOOD.oldB]: ['wood'],
  [WOOD.post]: ['wood'],
  [WOOD.dark]: ['wood'],
  [WOOD.pale]: ['wood'],
  [SOIL]: ['earth'],
})

/** One look: its main color, a second, a light one and a wood. */
export interface Look5 {
  a: string
  b: string
  c: string
  wood: string
}
export const LOOKS5: Look5[] = [
  { a: '#FF8FB8', b: '#FF5FA0', c: '#FFE3EE', wood: WOOD.pale },
  { a: '#8FE3C8', b: '#4FC3A5', c: '#E9FFF6', wood: WOOD.deck },
  { a: '#C3B1FF', b: '#9A83EE', c: '#F2ECFF', wood: WOOD.pale },
  { a: '#FFD872', b: '#FFB13D', c: '#FFF6D8', wood: WOOD.post },
  { a: '#8CCBFF', b: '#4E9FEA', c: '#E8F5FF', wood: WOOD.deck },
]
/** The new planks, one color each. */
export const CANDY = ['#FF9EC4', '#FFD27A', '#93E4C6', '#C3B1FF', '#94D0FF']
/** The paint pots: five colors and the rainbow one. */
export const PAINTS = ['#FF9CC3', '#C7B5FF', '#8FE3C8', '#FFE08A', '#8FD0FF', 'rainbow'] as const
export const RAINBOW = ['#FF8FB8', '#FFB98A', '#FFE08A', '#9BE7B0', '#8FD0FF', '#C7B5FF']
