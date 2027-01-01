// The room a wardrobe stands in. The wardrobe toy (plugin.ts) asks its house only for what's here, so more than one house
// can have one: Agong's (her room upstairs) and her bedroom in the sea house (sea-house/closet.ts). Where the rug, Sparkle's wand and the
// camera go is measured from the wardrobe itself, so it can stand against any wall.
import { Vector3, type PerspectiveCamera, type Scene } from 'three'
import type { Avatar } from '../../../characters/avatar'
import type { Kit } from '../build/kit'
import { DIM } from '../layout'

/** A wardrobe's middle at the floor (world, m), and the way it faces (degrees, 0: +z, a quarter turn at a time). */
export interface WardrobeSpot {
  x: number
  y: number
  z: number
  turn: number
}
/** Agong's: against the left wall of her room upstairs, facing into it. */
export const AGONGS: WardrobeSpot = { x: DIM.left + DIM.wardrobe.d / 2, y: DIM.g0, z: DIM.wardrobe.z, turn: 90 }

export interface WardrobeRoom {
  readonly kit: Kit
  readonly scene: Scene
  readonly kaylee: Avatar
  /** Where she is: the wardrobe is only used `upstairs` (a house with one room always says so). */
  readonly view: string
  readonly rig: { readonly camera: PerspectiveCamera }
  readonly size: { w: number; h: number }
  /** The wardrobe is open: she keeps her shoes on to try them. */
  trying: boolean
  snapCamera(): void
  teleport(spot: 'upstairs', x: number, z: number, faceDeg: number): void
  walkTo(at: [number, number], then: () => void): boolean
  pokeThing(id: string): void
  /** A JPEG of the room from `cam`. */
  snap(cam: PerspectiveCamera, size: { w: number; h: number }): string
}

const deg = Math.PI / 180
/** The rug and the wand from the wardrobe's middle: to its right (x) and out in front (z). */
const RUG = [1.15, 1.375] as const
const WAND = [0.47, 1.075] as const

/** Everything around a wardrobe, in the world. */
export function aroundWardrobe(s: WardrobeSpot) {
  const sin = Math.sin(s.turn * deg)
  const cos = Math.cos(s.turn * deg)
  const at = (x: number, y: number, z: number) => new Vector3(s.x + x * cos + z * sin, s.y + y, s.z - x * sin + z * cos)
  /** Degrees: where its camera looks from, a little round toward the rug's side so she never hides the shelves. */
  const yaw = s.turn - 38
  return {
    rug: at(RUG[0], 0, RUG[1]),
    wand: at(WAND[0], 0, WAND[1]),
    yaw,
    /** The way to the camera from her: the pictures are taken from there. */
    toward: new Vector3(Math.sin(yaw * deg), 0, Math.cos(yaw * deg)),
    /** The wardrobe and her beside it, side by side across the screen (the box is the wardrobe's front and the rug). A
     *  tall screen is narrow: it fits the open left door (and its pictures) to her rug across the width. */
    frame(tall: boolean) {
      const across = tall ? 1.72 : 1.4
      return {
        center: at(tall ? 0.075 : 0.375, tall ? 0.85 : 1, 0.725),
        half: new Vector3(Math.abs(across * cos) + Math.abs(0.5 * sin), 1, Math.abs(across * sin) + Math.abs(0.5 * cos)),
      }
    },
  }
}
