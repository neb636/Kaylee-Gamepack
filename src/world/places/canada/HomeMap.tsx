// The country's live tile on the home screen (home/LiveMap.tsx): the Canada map, with the friends she has brought home.
import { HomeMap3D } from '../../engine3d/HomeMap3D'
import type { HomeMapProps } from '../../types'
import { CanadaMapWorld, MAP_CAM } from './map/world'
import { teamOf } from './story/chapters'

const nothing = () => {}
const EVENTS = { pick: nothing, locked: nothing, team: nothing, poked: nothing, spot: nothing, moved: nothing, cabin: nothing, touched: nothing, revealed: nothing }

export default function HomeMap(props: HomeMapProps) {
  return <HomeMap3D {...props} settle={MAP_CAM.hold + MAP_CAM.intro} make={(renderer) => new CanadaMapWorld(renderer, EVENTS, teamOf(props.stamps), null)} />
}
