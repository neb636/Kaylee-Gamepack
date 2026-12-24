// The country's live tile on the home screen (home/LiveMap.tsx): the globe, with the balloon over her next stop.
import { HomeMap3D } from '../../engine3d/HomeMap3D'
import type { HomeMapProps } from '../../types'
import { HOME, trail } from './activities/hub/stops'
import { PolesGlobe } from './globe/globe'

const nothing = () => {}
const EVENTS = { side: nothing, sunOut: nothing, summer: nothing, poke: nothing }

export default function HomeMap(props: HomeMapProps) {
  return (
    <HomeMap3D
      {...props}
      make={(renderer) => {
        const { stops, next } = trail(props.meta, props.stamps)
        return new PolesGlobe(renderer, { side: 'middle', sun: false, summer: 'middle', stops: stops.map((s) => ({ lat: s.lat, done: s.done, home: s.id === HOME })), next, arrive: false }, EVENTS)
      }}
    />
  )
}
