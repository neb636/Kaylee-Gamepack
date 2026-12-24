import type { PlaceMeta } from '../../types'
import { art } from './art'
import { L } from './lines'

// Flamingo Key is a made-up island: her own beach house, a pet snake, a manatee in the shallows and a pelican who brings
// the mail. One activity so far, the house (free play; her first night's sleep earns the stamp). The town comes next.
const meta: PlaceMeta = {
  id: 'keys',
  name: 'Flamingo Key',
  emoji: '🦩',
  flag: 'keys',
  friend: { name: 'Skipper', img: art.skipper },
  trophyTitle: 'Island Explorer',
  activities: [{ id: 'house', name: 'Your Beach House', icon: '🏖️', pos: { x: 50, y: 50 }, sticker: { name: 'Noodle', img: art.noodle, fact: L.sticker } }],
  facts: [
    { icon: '🐍', label: 'Snakes', say: L.facts.snakes },
    { icon: '🌊', label: 'Manatees', say: L.facts.manatees },
    { icon: '🐟', label: 'Pelicans', say: L.facts.pelicans },
    { icon: '🏠', label: 'Stilt houses', say: L.facts.stilts },
  ],
  coloringPages: [],
  passportLine: L.passport,
  createdAt: '2026-12-23',
}
export default meta
