// Santa's Sleigh Ride's place in the game: its name and its sticker. Loaded at startup: keep it pure data.
import type { ActivityInfo } from '../../../../types'
import { art } from '../../art'
import { L } from '../../lines'

const info: ActivityInfo = { id: 'ride', name: "Santa's Sleigh Ride", icon: '🎅', pos: { x: 50, y: 50 }, sticker: { name: 'Reindeer', img: art.stickers.reindeer, fact: L.stickers.santa } }
export default info
