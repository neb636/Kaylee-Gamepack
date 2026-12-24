// The country's live tile on the home screen (home/LiveMap.tsx).
import { DrawnHomeMap } from '../../kit/DrawnHomeMap'
import { PinPicture } from '../../kit/MapPin'
import type { HomeMapProps } from '../../types'
import { art } from './art'
import { EgyptMap, MAP_RATIO } from './EgyptMap'
import { PIN_IMG } from './pins'

export default function HomeMap(props: HomeMapProps) {
  return (
    <DrawnHomeMap {...props} ratio={MAP_RATIO} width={787} picture={art.map} pin={(a, done) => (done ? <PinPicture src={a.sticker.img} /> : <PinPicture src={PIN_IMG[a.id]} fill />)}>
      <EgyptMap />
    </DrawnHomeMap>
  )
}
