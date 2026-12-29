// Where things are on each living character's head, for the soft skin (flesh.ts) and the drawn mouth (lips.ts): the
// corners of the mouth, the cheeks, the brow ridges, the ears. Everything is in head radii from the middle of the head
// (Rig.face), x out to either side. A new character starts from the plan nearest its own head.
import type { Rig } from '../animal'

export interface FleshPlan {
  /** A mouth corner (x, y) and how far round it the skin goes along. */
  corner: [x: number, y: number, r: number]
  /** The middle of a cheek (x, y) and its half-width and half-height. */
  cheek: [x: number, y: number, rx: number, ry: number]
  /** The middle of a brow ridge. */
  brow: [x: number, y: number]
  /** Where a hat sits: the brows push no higher than this. */
  hat?: number
  /** The nose's height. */
  nose: number
  /** How far forward the face starts (z): what's behind it (the back of the head, the hair) never moves. */
  front: number
  /** An ear's root, how far it reaches from there, how far along it starts to bend, which way it points and which
   *  meshes are ears (else the whole head is one piece). */
  ear?: { at: [x: number, y: number, z: number]; reach: number; root: number; along: [x: number, y: number]; on?: readonly string[] }
  /** Meshes that stay hard (glasses). */
  stiff?: readonly string[]
  /** The mouth, when it's drawn on the skin (none for a jaw or a bill). `size`: one mouth unit in head radii; `y`
   *  moves it up or down the muzzle; `cat`: the "w" of an animal's lip; `split`: the line from the nose down to it. */
  lips?: { size: number; y?: number; cat?: number; split?: number; rest: { half: number; curl: number; open?: number } }
  /** How strongly this face plays each kind of move (1: as written). A small or stiff face needs more. */
  gain?: { mouth?: number; flesh?: number; brow?: number }
}

const plans: Record<string, FleshPlan> = {
  kaylee: {
    corner: [0.24, -0.26, 0.2], cheek: [0.52, -0.2, 0.28, 0.19], brow: [0.5, 0.34], nose: -0.1, front: 0.35,
    ear: { at: [0.6, 0.92, -0.05], reach: 1.1, root: 0.3, along: [0.45, 0.9], on: ['ear_L', 'ear_R', 'ear_in_L', 'ear_in_R'] },
    lips: { size: 0.76, y: 0.02, rest: { half: 0.17, curl: 0.065, open: 0.12 } },
    gain: { mouth: 0.92 },
  },
  dad: {
    corner: [0.24, -0.46, 0.2], cheek: [0.52, -0.36, 0.3, 0.2], brow: [0.42, 0.2], nose: -0.28, front: 0.3,
    ear: { at: [0.5, 0.36, -0.1], reach: 0.95, root: 0.25, along: [0.6, 0.8], on: ['ears'] },
    lips: { size: 0.8, y: 0.025, rest: { half: 0.17, curl: 0.075 } },
  },
  mom: {
    corner: [0.22, -0.42, 0.19], cheek: [0.48, -0.32, 0.27, 0.19], brow: [0.4, 0.2], nose: -0.28, front: 0.25, stiff: ['glasses'],
    ear: { at: [0.46, 0.46, -0.1], reach: 0.95, root: 0.25, along: [0.6, 0.8], on: ['ears'] },
    lips: { size: 0.8, rest: { half: 0.17, curl: 0.08 } },
  },
  gecko: { corner: [0.86, -0.18, 0.34], cheek: [0.72, -0.08, 0.36, 0.24], brow: [0.58, 0.6], nose: 0, front: 0.05 },
  otter: {
    corner: [0.3, -0.42, 0.24], cheek: [0.56, -0.3, 0.32, 0.22], brow: [0.42, 0.3], hat: 0.46, nose: -0.2, front: 0.3,
    ear: { at: [0.86, 0.4, -0.1], reach: 0.4, root: 0.12, along: [0.9, 0.44] },
    lips: { size: 1, cat: 1, split: 0.09, rest: { half: 0.19, curl: 0.03 } },
  },
  pelican: { corner: [0.5, -0.5, 0.35], cheek: [0.6, -0.22, 0.3, 0.24], brow: [0.42, 0.4], hat: 0.6, nose: -0.3, front: 0.2 },
  bear: {
    corner: [0.28, -0.42, 0.2], cheek: [0.62, -0.22, 0.3, 0.24], brow: [0.36, 0.38], nose: -0.12, front: 0.3,
    ear: { at: [0.62, 0.68, 0], reach: 0.5, root: 0.14, along: [0.7, 0.7] },
    lips: { size: 0.78, cat: 0.5, split: 0.12, rest: { half: 0.24, curl: 0.06 } },
  },
  puppy: {
    corner: [0.28, -0.42, 0.22], cheek: [0.58, -0.28, 0.3, 0.22], brow: [0.42, 0.36], nose: -0.22, front: 0.3,
    ear: { at: [0.8, 0.55, 0], reach: 1.6, root: 0.32, along: [1, 0] },
    lips: { size: 1, cat: 0.7, split: 0.05, rest: { half: 0.22, curl: 0.07, open: 0.12 } },
  },
}

/** A plan for any head: its own, or one worked out from where its eyes and mouth are. */
export function planFor(rig: Rig): FleshPlan {
  const own = rig.species && plans[rig.species]
  if (own) return own
  const { R, headY, mouth } = rig.face
  const box = rig.eyes.userData.eyeBox as { x: number } | undefined
  const x = (box?.x ?? 0.4 * R) / R
  const y = (rig.eyes.position.y - headY) / R
  const my = (mouth[1] - headY) / R
  return {
    corner: [0.28, my, 0.21], cheek: [x * 1.3, (y + my) / 2 - 0.05, 0.3, 0.21], brow: [x, y + 0.3], nose: (y + my) / 2, front: 0.3,
    lips: { size: 0.95, rest: { half: 0.18, curl: 0.06 } },
  }
}
