// Stage directions for lines: what the one who says it feels, and what the others feel hearing it. A place writes its
// own list (Koh Samet's: samet-trip/acting.ts) and hands it to its scenes' bags; the faces do the rest (living.ts).
import { lineText, lineVoice, type Line, type Said } from '../../../../sdk/speech'
import type { Feeling } from './emotions'

/** One feeling, or several with the second each of the later ones starts: ['surprise', 0.7, 'laugh']. A number first is
 *  a late start: [0.5, 'worry']. */
export type Steps = Feeling | readonly (Feeling | number)[]
/** `me`: whoever says it. The rest by their voice in cast.json ('nick', 'kae') or, for one who never talks, who they are ('kaylee', 'puppy'). */
export type LineCue = { readonly [who: string]: Steps | undefined; readonly me?: Steps }
export type Directions = (line: Said) => LineCue | undefined

/** Looks the cues up by voice and words. Several lines (pokes that take turns) can share one cue. */
export function directions(list: readonly (readonly [Line | readonly Line[], LineCue])[]): Directions {
  const cues = new Map<string, LineCue>()
  for (const [lines, cue] of list) for (const line of Array.isArray(lines) ? (lines as Line[]) : [lines as Line]) cues.set(lineVoice(line) + '|' + lineText(line), cue)
  return ({ text, voice }) => cues.get(voice + '|' + text)
}
