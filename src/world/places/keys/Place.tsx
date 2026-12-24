// Flamingo Key: a made-up island in the warm sea, and on it her own beach house (activities/house/). So far the house is
// the whole island, so the island opens straight into it. The town, with its map, taxi and shop, comes next: until then
// the finale (route `party`) is a "soon" card.
import { use, useEffect } from 'react'
import { go } from '../../../router'
import { useStampFlow } from '../../kit/stampFlow'
import type { PlaceProps } from '../../types'
import { kayleeReady } from '../thailand/characters/kaylee-glb'
import { House } from './activities/house/House'
import { TownSoon } from './TownSoon'

export default function Place(props: PlaceProps) {
  const { meta, activity } = props
  // Her unicorn's model loads before the house builds (PlaceFrame's Suspense shows Sparkle thinking meanwhile).
  use(kayleeReady())
  // After her first night the stamp shows over the house; closing it leaves her there on her new morning.
  const stamps = useStampFlow(props, { closeIcon: '🏖️ ▶', closeLabel: () => 'Back to the beach house', layer: true, after: () => {} })
  useEffect(() => {
    if (!activity) location.replace(`#/world/${meta.id}/house`)
  }, [activity, meta.id])
  if (activity === 'party') return <TownSoon onHouse={() => go.world(meta.id, 'house')} />
  const info = meta.activities.find((a) => a.id === activity)
  if (!info) return null
  return (
    <>
      <House stamped={props.stamps.includes(info.id)} onDone={stamps.finishFor(info)} />
      {stamps.overlay}
    </>
  )
}
