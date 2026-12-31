// Venice's own pictures, drawn by hand as SVG (docs/art.md: no generated pictures in this level). They are written by
// `node scripts/venice-art.mjs`: change the drawing there and run it again; it prints the aspects below.
// Scenery (the houses, the bridges, the far city, clouds, the washing line) is in the game shelf's flat look
// (src/world/shelf/STYLE.md): no outlines, a base, a shade and a light tone, light from the top left. The critters
// (ducks, pigeons, the lion, the window friends) are flat too, like the puppets. What she plays with (the boats, the
// posts, the passing boats, the lantern) keeps Italy's brown ink line. Every one is a straight-on side view.
// Kept here rather than in ../../art.ts so only this activity imports them.
import ambulance from '../../assets/venice-ambulance.svg'
import babypigeonWindow from '../../assets/venice-babypigeon-window.svg'
import catWindow from '../../assets/venice-cat-window.svg'
import duck from '../../assets/venice-duck.svg'
import duckling from '../../assets/venice-duckling.svg'
import fireboat from '../../assets/venice-fireboat.svg'
import lantern from '../../assets/venice-lantern.svg'
import laundry from '../../assets/venice-laundry.svg'
import lion from '../../assets/venice-lion.svg'
import nonnaWindow from '../../assets/venice-nonna-window.svg'
import pigeonFly from '../../assets/venice-pigeon-fly.svg'
import pigeon from '../../assets/venice-pigeon.svg'
import vaporetto from '../../assets/venice-vaporetto.svg'
import boatBathtub from '../../assets/venice-boat-bathtub.svg'
import boatGondola from '../../assets/venice-boat-gondola.svg'
import boatPizza from '../../assets/venice-boat-pizza.svg'
import boatSwan from '../../assets/venice-boat-swan.svg'
import bridgeLow from '../../assets/venice-bridge-low.svg'
import bridgeMid from '../../assets/venice-bridge-mid.svg'
import cloud1 from '../../assets/venice-cloud-1.svg'
import cloud2 from '../../assets/venice-cloud-2.svg'
import farBelltower from '../../assets/venice-far-belltower.svg'
import farDome from '../../assets/venice-far-dome.svg'
import farRooftops from '../../assets/venice-far-rooftops.svg'
import butter from '../../assets/venice-house-butter.svg'
import coral from '../../assets/venice-house-coral.svg'
import lavender from '../../assets/venice-house-lavender.svg'
import maskshop from '../../assets/venice-house-maskshop.svg'
import mint from '../../assets/venice-house-mint.svg'
import peach from '../../assets/venice-house-peach.svg'
import pink from '../../assets/venice-house-pink.svg'
import sky from '../../assets/venice-house-sky.svg'
import postBlue from '../../assets/venice-post-blue.svg'
import postPink from '../../assets/venice-post-pink.svg'
import type { Facade } from './canal'

export const houses: Record<Facade, string> = { butter, coral, lavender, maskshop, mint, peach, pink, sky }

/** Boats, all side view facing right. aspect = width / height of the picture; waterline = where the hull meets the water
 *  (share of the height from the top); gino / sparkle = where each rider stands (share of the width from the left, share
 *  of the height from the bottom). */
export const BOATS = {
  gondola: { img: boatGondola, aspect: 2.714, waterline: 0.8, gino: [0.05, 0.4], sparkle: [0.6, 0.36] },
  swan: { img: boatSwan, aspect: 1.865, waterline: 0.84, gino: [0.04, 0.34], sparkle: [0.5, 0.3] },
  bathtub: { img: boatBathtub, aspect: 2.187, waterline: 0.72, gino: [0.08, 0.5], sparkle: [0.6, 0.48] },
  pizza: { img: boatPizza, aspect: 2.69, waterline: 0.82, gino: [0.12, 0.44], sparkle: [0.6, 0.36] },
} as const
export type BoatKind = keyof typeof BOATS
export const BOAT_ORDER: BoatKind[] = ['gondola', 'swan', 'bathtub', 'pizza']
/** Each boat handles a little differently: top speed, how fast it slows when let go, how much it rocks. */
export const BOAT_FEEL: Record<BoatKind, { speed: number; drag: number; rock: number }> = {
  gondola: { speed: 1, drag: 1, rock: 1 },
  swan: { speed: 0.95, drag: 0.75, rock: 0.8 },
  bathtub: { speed: 0.9, drag: 1.15, rock: 1.9 },
  pizza: { speed: 1.15, drag: 1, rock: 1.1 },
}

/** Bridges, side view. opening = how high the arch opening reaches (share of the height from the bottom). */
export const BRIDGES = {
  low: { img: bridgeLow, aspect: 2.944, opening: 0.3 },
  mid: { img: bridgeMid, aspect: 1.838, opening: 0.5 },
} as const

export const skyline = { belltower: { img: farBelltower, aspect: 0.174 }, dome: { img: farDome, aspect: 1.525 }, rooftops: { img: farRooftops, aspect: 2.829 } } as const
export const clouds = { 1: { img: cloud1, aspect: 2.51 }, 2: { img: cloud2, aspect: 1.501 } } as const
export const posts = { near: postBlue, front: postPink, aspect: 0.24 } as const

/** Things to poke and passers-by. aspect = width / height. */
export const critters = {
  pigeon: { img: pigeon, aspect: 0.97 },
  pigeonFly: { img: pigeonFly, aspect: 1.15 },
  duck: { img: duck, aspect: 1.43 },
  duckling: { img: duckling, aspect: 1.15 },
  lion: { img: lion, aspect: 0.605 },
} as const
/** Who pops up in a window when she taps a house. */
export const windowFriends = [
  { img: catWindow, aspect: 1.167 },
  { img: nonnaWindow, aspect: 1.167 },
  { img: babypigeonWindow, aspect: 1.167 },
] as const
export const TRAFFIC = {
  vaporetto: { img: vaporetto, aspect: 3.59, length: 420 },
  ambulance: { img: ambulance, aspect: 3.226, length: 300 },
  fireboat: { img: fireboat, aspect: 2.239, length: 300 },
} as const
export type TrafficKind = keyof typeof TRAFFIC
export const ui = { lantern: { img: lantern, aspect: 0.8 } } as const
export const props = { laundry: { img: laundry, aspect: 3.82 } } as const
