// How the home globe is painted: one look per art direction, so the user can compare them side by side
// (#/world?view=map&look=clay, night or candy). The look is saved once a link picks it; with none the globe is the
// classic one. Plain data: sphere.ts paints whichever look it is handed.
import type { LandColor } from './land'

export type LookId = 'classic' | 'clay' | 'night' | 'candy'
export const LOOK_IDS: LookId[] = ['classic', 'clay', 'night', 'candy']

/** A land shape's two paints: its top, and the side wall it stands on. */
export interface LandPaint {
  top: string
  wall: string
}

export interface Look {
  id: LookId
  /** The sea, light (where the sun is) to deep. */
  sea: [string, string, string]
  /** Each continent its own pastel ('pastel'), or every land one color, with ice its own. */
  land: 'pastel' | { land: LandPaint; ice: LandPaint }
  /** How tall the land stands off the sea, as a share of the radius (0: painted on, with a thin lip). */
  depth: number
  /** A light edge along the top of the land, toward the sun (0-1). */
  bevel: number
  /** The land's soft shadow on the sea (0-1). */
  landShadow: number
  /** A fine clay grain over the whole ball (0-1). */
  grain: number
  /**
   * The clouds. flat: two-tone shapes painted on the ball (classic). puffy: round shaded puffs riding on it.
   * wrap: puffs floating above the ground that turn with the globe and peek round its edge from behind.
   * belt: a ring of puffs orbiting the globe like a little moon-belt, in front and behind.
   */
  clouds: 'flat' | 'puffy' | 'wrap' | 'belt'
  cloud: { top: string; shade: string }
  /** The soft halo round the ball: an "r, g, b" color and how strong (0 for none). */
  glow: [string, number]
  /** A soft shadow on the floor under it, as if it hovers over a table. */
  floor?: boolean
  /** The ring round the ball's edge: an "r, g, b" color and how strong. */
  rim: [string, number]
  /** How dark the far side's shade gets (classic is 1). */
  shade: number
}

export const LOOKS: Record<LookId, Look> = {
  // What the globe was before this pass (without the sea's streaks).
  classic: {
    id: 'classic',
    sea: ['#98def7', '#7fd3f5', '#58aeee'],
    land: 'pastel',
    depth: 0,
    bevel: 0,
    landShadow: 0,
    grain: 0,
    clouds: 'flat',
    cloud: { top: '#ffffff', shade: '#e8ddff' },
    glow: ['255, 255, 255', 0.6],
    rim: ['255, 255, 255', 0.35],
    shade: 1,
  },
  // A. Clay toy: the same pastel continents, but thick and squishy, standing up off a deeper matte sea; fat shaded
  // cloud puffs. The pastel sky stays.
  clay: {
    id: 'clay',
    sea: ['#86d4f2', '#5fb9ec', '#3f8ed6'],
    land: 'pastel',
    depth: 0.05,
    bevel: 0.55,
    landShadow: 0.22,
    grain: 0.07,
    clouds: 'puffy',
    cloud: { top: '#ffffff', shade: '#d9ccf7' },
    glow: ['255, 255, 255', 0.55],
    rim: ['255, 255, 255', 0.25],
    shade: 1.15,
  },
  // B. Bedtime flight: a deep night sky with stars; a pale ice-blue sea, pink land in one color, and pink cotton
  // clouds that drift round the world and peek out from behind it.
  night: {
    id: 'night',
    sea: ['#e2fafc', '#bdeef6', '#8fd3ea'],
    land: { land: { top: '#ff9ec8', wall: '#d9609a' }, ice: { top: '#ffffff', wall: '#c6c0ec' } },
    depth: 0.032,
    bevel: 0.5,
    landShadow: 0.16,
    grain: 0.05,
    clouds: 'wrap',
    cloud: { top: '#ffe1ee', shade: '#ee9fc6' },
    glow: ['255, 168, 214', 0.32],
    rim: ['255, 255, 255', 0.5],
    shade: 1.25,
  },
  // C. Candy clay: a little plasticine world on a soft cream backdrop: a bright turquoise clay sea, grape-purple
  // land, and a ring of white puffs orbiting it.
  candy: {
    id: 'candy',
    sea: ['#7fdcee', '#47c0e2', '#2995cb'],
    land: { land: { top: '#8573e0', wall: '#5a49b3' }, ice: { top: '#fffdfa', wall: '#d6cfee' } },
    depth: 0.038,
    bevel: 0.35,
    landShadow: 0.2,
    grain: 0.11,
    clouds: 'belt',
    cloud: { top: '#ffffff', shade: '#d6d0ee' },
    glow: ['255, 255, 255', 0],
    floor: true,
    rim: ['255, 255, 255', 0.2],
    shade: 1.2,
  },
}

export const lookOf = (id?: string): Look => LOOKS[(LOOK_IDS as string[]).includes(id ?? '') ? (id as LookId) : 'classic']

/** The paints for one shape in a look ('pastel' takes the continents' own colors and their shades). */
export function paintOf(look: Look, color: LandColor, pastel: Record<LandColor, string>, shade: Record<LandColor, string>): LandPaint {
  if (look.land === 'pastel') return { top: pastel[color], wall: shade[color] }
  return color === 'ice' ? look.land.ice : look.land.land
}
