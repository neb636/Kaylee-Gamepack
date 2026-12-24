// The country's live tile on the home screen (home/LiveMap.tsx): the Thailand map, with this passport's pins.
import { HomeMap3D } from '../../engine3d/HomeMap3D'
import type { HomeMapProps } from '../../types'
import { pinsFor } from './activities/hub/map/geo'
import { MAP_CAM, ThaiMapWorld } from './activities/hub/map/world'

const nothing = () => {}

export default function HomeMap(props: HomeMapProps) {
  const { meta, stamps } = props
  return (
    <HomeMap3D
      {...props}
      settle={MAP_CAM.hold + MAP_CAM.intro}
      make={(renderer) => {
        const world = new ThaiMapWorld(renderer, { pin: nothing, poked: nothing, touched: nothing, revealed: nothing })
        const { pins, done } = pinsFor(meta, stamps)
        world.setPins(pins.map((p) => p.id), done, false)
        return world
      }}
    />
  )
}
