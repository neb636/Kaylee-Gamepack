// The country's live tile on the home screen (home/LiveMap.tsx).
import { DrawnHomeMap } from '../../kit/DrawnHomeMap'
import { PinPicture } from '../../kit/MapPin'
import type { HomeMapProps, ActivityInfo } from '../../types'
import { art } from './art'
import { ItalyMap, MAP_RATIO } from './ItalyMap'
import { SPOTS } from './spots'

export default function HomeMap(props: HomeMapProps) {
  const pin = (a: ActivityInfo, done: boolean) => {
    const spot = SPOTS.find((s) => s.id === a.id)
    return spot && (done ? <PinPicture src={spot.face} /> : <PinPicture src={spot.pin} fill />)
  }
  return (
    <DrawnHomeMap {...props} ratio={MAP_RATIO} width={802} picture={art.map} pin={pin}>
      <ItalyMap />
    </DrawnHomeMap>
  )
}
