import type { PlaceMeta } from '../../types'
import ride from './activities/ride/info'
import { art } from './art'
import { L } from './lines'

// Christmas Eve at Santa's Village. Not a country, so it has no map (`noMap`): its card on the home screen
// opens it (catalog.ts), first in line through December. One long toy, whose stamp brings the trophy.
const meta: PlaceMeta = {
  id: 'christmas',
  name: "Santa's Village",
  emoji: '🎄',
  flag: 'christmas',
  friend: { name: 'Santa', img: art.friend },
  trophyTitle: 'Christmas Helper',
  finale: 'ride',
  noMap: true,
  activities: [ride],
  facts: [
    { icon: '❄️', label: 'Six arms', say: L.facts.snowflake },
    { icon: '🦌', label: 'Antlers', say: L.facts.antlers },
    { icon: '👣', label: 'Snowshoe feet', say: L.facts.hooves },
    { icon: '🎄', label: 'Tree lights', say: L.facts.tree },
  ],
  coloringPages: [],
  passportLine: L.passport,
  createdAt: '2026-12-24',
}
export default meta
