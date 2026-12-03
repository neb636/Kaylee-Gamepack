// Where everything on the reef is, as fractions of the play box (under the prompt, down to the bottom of the screen).
// The game (Reef.tsx) and the picture (Scene.tsx) both read these, so the friends always sit where their homes are drawn.
export type Pt = [number, number]

export type CritterId = 'turtle' | 'clownfish' | 'starfish' | 'octopus' | 'crab' | 'puffer' | 'shell'
/** x/y in % of the play box; size in % of its smaller side. The octopus is small and tucked in her cave: the hardest
 *  find is last. */
export const CRITTERS: { id: CritterId; x: number; y: number; size: number; swims?: boolean }[] = [
  { id: 'turtle', x: 28, y: 27, size: 30, swims: true },
  { id: 'crab', x: 13, y: 85, size: 17 },
  { id: 'clownfish', x: 74, y: 31, size: 20 },
  { id: 'puffer', x: 50, y: 50, size: 17, swims: true },
  { id: 'starfish', x: 38, y: 86, size: 18 },
  { id: 'shell', x: 57, y: 89, size: 14 },
  { id: 'octopus', x: 90, y: 67, size: 17 },
]

/** The top of the sand. */
export const SAND = 0.745
/** The foot of the clownfish's anemone, on the right reef's ledge. */
export const ANEMONE = { x: 74, y: 45 }
/** The octopus's cave, in the right reef's wall. */
export const CAVE = { x: 90, y: 67 }

/** The left reef's outline, clockwise from its foot at the screen's edge. Scene.tsx stands corals on these corners. */
export const REEF_LEFT: Pt[] = [[-0.04, 0.83], [-0.04, 0.5], [0.03, 0.44], [0.09, 0.46], [0.12, 0.56], [0.14, 0.63], [0.2, 0.64], [0.23, 0.72], [0.25, 0.79], [0.15, 0.82]]
/** The right reef: its foot, the low step, the wall up to the anemone's ledge, then up to the top at the screen's edge. */
export const REEF_RIGHT: Pt[] = [[1.04, 0.87], [0.67, 0.84], [0.61, 0.8], [0.625, 0.73], [0.665, 0.7], [0.675, 0.56], [0.65, 0.48], [0.675, 0.445], [0.82, 0.45], [0.845, 0.36], [0.84, 0.27], [0.89, 0.22], [1.04, 0.2]]
/** The little reef in the middle, far off: its two ends on the sand. */
export const REEF_MID: Pt[] = [[0.43, 0.74], [0.56, 0.74]]
/** Sea grass that sways at the front: x/y in % of the play box, s its size. */
export const WEEDS = [
  { x: 2, y: 100, s: 1.25 },
  { x: 30, y: 99, s: 0.75 },
  { x: 71, y: 100, s: 0.9 },
  { x: 97, y: 100, s: 1.3 },
  { x: 47, y: 77, s: 0.55 },
]
