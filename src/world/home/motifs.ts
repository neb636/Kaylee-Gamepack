// The big quiet shapes on a card, behind its friend: hearts for dress up, paws for animals, bolts for going fast. White at a
// low opacity on the card's own color, cropped by its edges. One small SVG a kind, used as a CSS background (`--motif`).
import type { CSSProperties } from 'react'
import type { RowId } from '../cards'

/** Each shape is drawn in a 24 x 24 box around its middle. */
const SHAPES: Record<RowId, string> = {
  dressup: '<path d="M0 10C-8 4-11 0-11-4a5.8 5.8 0 0 1 11-2.6A5.8 5.8 0 0 1 11-4C11 0 8 4 0 10z"/>',
  play: '<path d="M0-11 3.3-3.9 11-3 5.3 2.3 6.8 10 0 6.2-6.8 10-5.3 2.3-11-3-3.3-3.9z" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>',
  animals: '<ellipse cx="-8.5" cy="-1" rx="2.6" ry="3.5" transform="rotate(-18 -8.5 -1)"/><ellipse cx="-3.3" cy="-6.5" rx="2.8" ry="3.8"/><ellipse cx="3.3" cy="-6.5" rx="2.8" ry="3.8"/><ellipse cx="8.5" cy="-1" rx="2.6" ry="3.5" transform="rotate(18 8.5 -1)"/><path d="M0-1c4 0 7.5 4 7.5 7.2C7.5 9 5 10 0 9c-5 1-7.5 0-7.5-2.8C-7.5 3-4 -1 0-1z"/>',
  yummy: '<path fill-rule="evenodd" d="M0-11a11 11 0 1 0 0 22 11 11 0 0 0 0-22zm0 7a4 4 0 1 1 0 8 4 4 0 0 1 0-8z"/>',
  zoom: '<path d="M3-12-8 2h6l-3 10L8-3H2z" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>',
  make: '<rect x="-9" y="-9" width="18" height="18" rx="4.5"/>',
  explore: '<path d="M0-12C1-3 3-1 12 0 3 1 1 3 0 12-1 3-3 1-12 0-3-1-1-3 0-12z"/>',
}

/** Where they go on a 100 x 100 card: x, y, size, turn, opacity. Round the edges, where the friend isn't. */
const SPOTS = [
  [15, 15, 0.8, -16, 0.34],
  [86, 16, 1.25, 14, 0.3],
  [91, 52, 0.6, -10, 0.36],
  [11, 50, 1, 20, 0.24],
  [50, 9, 0.5, 8, 0.36],
  [88, 82, 0.9, 24, 0.24],
  [14, 85, 0.65, -20, 0.3],
]

const url = (shape: string) => {
  const all = SPOTS.map(([x, y, size, turn, opacity]) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})" opacity="${opacity}">${shape}</g>`).join('')
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="#fff">${all}</svg>`)}")`
}

const KINDS = Object.keys(SHAPES) as RowId[]
const MOTIFS = new Map(KINDS.map((kind) => [kind, { '--motif': url(SHAPES[kind]) } as CSSProperties]))
export const motifOf = (kind: RowId) => MOTIFS.get(kind)
