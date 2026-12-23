// Khaothong Hill's terrace, in meters: a wooden deck on the cliff's edge, looking out (-z) over Phang Nga Bay far
// below. The camera stands behind the table and never turns, so a drag on the sky always paints. Family and table move
// closer together on a narrow screen (`spreadFor`), so everyone is in the picture on an iPhone too.
import type { Rock } from '../bay/layout'
import type { Dip } from './paint'

export type HillSection = 'hill' | 'juices' | 'clouds' | 'stars'
export const HILL_SECTIONS: HillSection[] = ['hill', 'juices', 'clouds', 'stars']

/** The camera: its eye, how far it looks (the middle of the picture), and its lens. */
export const EYE = { y: 3, z: 7 }
export const LOOK = { y: 2.85, z: -5 }
export const FOV = 56
/** The sea, far below the deck. */
export const SEA_Y = -46

export const DECK = { w: 15, z0: -2.6, z1: 5 }
export const RAIL = { z: -2.45, h: 0.95 }
export const TABLE = { z: 0.62, top: 0.86, d: 0.95 }

/** Half the picture's width at the family's depth, so they sit inside it on every screen. */
export function spreadFor(aspect: number) {
  const half = Math.tan((FOV * Math.PI) / 360) * aspect * (EYE.z + 0.4)
  return Math.min(3.1, Math.max(1, half * 0.6))
}
/** Where everyone sits (x is times the spread): on orange bean bags, turned toward the table. `up`: how much higher than
 *  SEAT_H (Dad's hips are lower than Mom's, so at her height his shorts and hooves sank into the bag). */
export const SEATS = {
  // (Aunt Joy sits in the gap between Mom and Kaylee, a row back and a bit higher, so she shows on a narrow screen too.)
  joy: { x: -0.46, z: -1.75, face: 12, up: 0.2 },
  ji: { x: -1, z: -0.75, face: 23, up: 0 },
  kaylee: { x: 0, z: -1.05, face: 5, up: 0 },
  nick: { x: 0.98, z: -0.75, face: -22, up: 0.12 },
} as const
export type Sitter = keyof typeof SEATS
export const SITTERS: Sitter[] = ['ji', 'kaylee', 'nick', 'joy']
export const SEAT_H = 0.52

/** The glasses along the front of the table, left to right, and what each section puts out. */
export const GLASSES: Dip[] = ['mango', 'dragon', 'pea', 'lime', 'coconut', 'star']
export const OUT: Record<HillSection, Dip[]> = {
  hill: ['mango'],
  juices: ['mango', 'dragon', 'pea', 'lime'],
  // (Four at most, so each is easy to hit on an iPhone.)
  clouds: ['mango', 'dragon', 'pea', 'coconut'],
  stars: ['star'],
}

/** Pui: floating close for her paint, then on the rail. */
export const PUI = { close: [0, 4.15, -0.6], rail: [0.34, 1.78, -2.5] } as const

/** The sun: straight out over the bay, a little right (degrees), and how high it waits. */
export const SUN = { az: 7, el: 15, down: -4 }

/** The hill on a sunny day: the whole way up and the walk (ride/), and the terrace until the storm rolls in. */
export const SUNNY = { top: '#2E97EA', low: '#BFE6FB', haze: '#A9DBF8', deep: '#2F9CBC', shallow: '#74D3D1', sun: '#FFF7F0', ambient: '#FFF7F0' }
/** The storm as they sit down (seconds): how long the sun shines first (`after`); then, from when it starts, how long the
 *  clouds take to cover the sky, when Pui's color starts to wash off and how long that takes, and when the rain is over. */
export const STORM = { after: 2.4, roll: 2.4, washAt: 1.5, wash: 1.6, rainAt: 1, end: 4.2 }

/** The bay's limestone islands, far below. Phang Nga's towers, a few groups with open water between them. */
export const ISLES: Rock[] = [
  { x: -78, z: -190, r: 15, h: 58 },
  { x: -101, z: -206, r: 19, h: 42 },
  { x: -52, z: -226, r: 10, h: 38 },
  { x: 62, z: -170, r: 13, h: 50 },
  { x: 84, z: -186, r: 17, h: 34 },
  { x: 22, z: -260, r: 12, h: 47 },
  { x: -10, z: -330, r: 20, h: 44 },
  { x: 140, z: -290, r: 24, h: 66 },
  { x: -168, z: -310, r: 26, h: 60 },
  { x: 60, z: -360, r: 18, h: 52 },
]
