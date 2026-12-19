// What the character lab's panels share: the state CharacterLab.tsx owns (in the link) and the ways to change it.
import type { RefObject } from 'react'
import type { CastEntry } from './catalog'
import type { DadColorsStore } from './dadColors'
import type { CastFilter } from './facets'
import type { Portraits } from './portraits'
import type { Studio, StudioView } from './studio'

export interface LabApi {
  view: StudioView
  set: (patch: Partial<StudioView>) => void
  /** Puts someone on the turntable (in a lineup, in the selected one's place). */
  select: (id: string) => void
  toggleLineup: (id: string) => void
  /** The next or the last character of the filtered list. */
  step: (dir: 1 | -1) => void
  /** The camera back where it starts: from the front, the whole of them in the frame. */
  recenter: () => void
  /** The cast browser's search, country and facets, and who they leave. */
  filter: CastFilter
  setFilter: (patch: Partial<CastFilter>) => void
  shown: CastEntry[]
  entry: CastEntry
  studio: RefObject<Studio | null>
  portraits: Portraits
  toast: (text: string) => void
  /** Copies text (a path, a color, eye props) and says so. */
  copy: (text: string, what: string) => void
  /** Inside DimSum: puts a note in the lab agent's prompt (you press Send). Elsewhere there is none. */
  ask?: (text: string) => void
  /** Dad's colors inside DimSum (dadColors.ts): the lab owns the store, so a save or a recolor outlives the panel. */
  dadColors: DadColorsStore
}

export const BACKDROPS = [
  { id: 'studio', color: '#F2F2F3', label: 'Studio' },
  { id: 'cream', color: '#FFF7F0', label: 'Cream' },
  { id: 'pink', color: '#FFE3EE', label: 'Pink' },
  { id: 'lavender', color: '#ECE6FF', label: 'Lavender' },
  { id: 'sky', color: '#DDF0FF', label: 'Sky' },
  { id: 'night', color: '#2D2A4A', label: 'Night' },
] as const
