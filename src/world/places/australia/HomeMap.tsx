// The country's live tile on the home screen (home/LiveMap.tsx).
import { DrawnHomeMap } from '../../kit/DrawnHomeMap'
import { PinPicture } from '../../kit/MapPin'
import type { HomeMapProps } from '../../types'
import { art } from './art'
import { AustraliaMap, MAP_RATIO } from './AustraliaMap'

export default function HomeMap(props: HomeMapProps) {
  return (
    <DrawnHomeMap {...props} ratio={MAP_RATIO} width={802} picture={art.map} pin={(a) => <PinPicture src={a.sticker.img} />}>
      <AustraliaMap />
    </DrawnHomeMap>
  )
}
