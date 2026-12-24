// Santa's Village: one toy, Santa's Sleigh Ride (activities/ride/), so the bare link opens it too. She is her own
// unicorn from Thailand's house, in whatever she last put on in her wardrobe; her model loads before the world builds.
import { use } from 'react'
import { useStampFlow } from '../../kit/stampFlow'
import type { PlaceProps } from '../../types'
import { kayleeReady } from '../thailand/characters/kaylee-glb'
import { SantaRide } from './activities/ride/SantaRide'

export default function Place(props: PlaceProps) {
  use(kayleeReady())
  const { meta, onWin } = props
  // (The bare link has no activity in it; and after the stamp comes the trophy, then home.)
  const stamp = useStampFlow({ ...props, activity: meta.finale, home: false }, { layer: true, closeIcon: '🏆 ▶', closeLabel: () => 'On to the trophy', after: onWin })
  return (
    <>
      <SantaRide onDone={stamp.finishFor(meta.activities[0])} />
      {stamp.overlay}
    </>
  )
}
