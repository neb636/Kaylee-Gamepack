// Snow on a Volcano's own pictures, drawn by hand as SVG (docs/art.md: no generated pictures in this level).
// Scenery (the far volcano, clouds, trees, the cactus, lava rocks, the umbrella, the granita stand) is in the game
// shelf's flat look (src/world/shelf/STYLE.md): no outlines, a base, a shade and a light tone, light from the top
// left. What she plays with and the critters (the fruit, the snow drifts, the crab, the gull) keep Italy's brown ink
// line, like the puppets. Every one is a straight-on side view, standing on the trail's ground line.
// Kept here rather than in ../../art.ts so only this activity imports them.
import chestnut from '../../assets/etna-chestnut-tree.svg'
import cloud1 from '../../assets/etna-cloud-1.svg'
import cloud2 from '../../assets/etna-cloud-2.svg'
import crab from '../../assets/etna-crab.svg'
import farVolcano from '../../assets/etna-far-volcano.svg'
import lavaRock from '../../assets/etna-lava-rock.svg'
import lemonTree from '../../assets/etna-lemon-tree.svg'
import lemon from '../../assets/etna-lemon.svg'
import orange from '../../assets/etna-orange.svg'
import pine from '../../assets/etna-pine-snow.svg'
import cactus from '../../assets/etna-prickly-pear.svg'
import gull from '../../assets/etna-seagull.svg'
import drift from '../../assets/etna-snowdrift.svg'
import standBack from '../../assets/etna-stand-back.svg'
import standFront from '../../assets/etna-stand-front.svg'
import umbrella from '../../assets/etna-umbrella.svg'

export const etnaArt = { chestnut, crab, farVolcano, standBack, standFront, lavaRock, lemonTree, lemon, orange, pine, cactus, gull, drift, umbrella, cloud1, cloud2 }

/** width / height of each picture (its viewBox). */
export const ASPECT = {
  chestnut: 1,
  crab: 1.32,
  farVolcano: 2.052,
  stand: 1.174,
  lavaRock: 1.367,
  lemonTree: 0.974,
  lemon: 1.18,
  orange: 0.935,
  pine: 0.875,
  cactus: 0.937,
  gull: 1.11,
  drift: 1.515,
  umbrella: 1,
  cloud1: 2.382,
  cloud2: 1.5,
} as const

/** Where the granita stand's parts are, as shares of its height: the awning's lowest scallop, the window's top (just
 *  under the scallops), and the counter's top. The stand is two pictures: its back (posts and the shady inside), then
 *  the friends, then its front (awning and counter) over them. */
export const STAND_BANDS = { awning: 0.28, window: 0.31, counter: 0.549 } as const
