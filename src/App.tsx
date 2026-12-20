import { useEffect, useState } from 'react'
import { isLabLink, useRoute } from './router'
import { Splash } from './shell/Splash'
import { World } from './world/World'
import { ErrorCard } from './shell/ErrorCard'
import { HalloweenMusic } from './shell/seasonal/HalloweenMusic'
import { unlockSounds } from './sdk/sounds'
import { unlockSpeech } from './sdk/speech'

export default function App() {
  const route = useRoute()
  // The splash's tap unlocks audio on the iPad, so every build starts there. Lab links skip it (a reload in DimSum keeps
  // its place) and unlock audio on the first touch or click instead.
  const [labStart] = useState(() => isLabLink(location.hash))
  const [started, setStarted] = useState(labStart)
  useEffect(() => (labStart ? unlockOnFirstGesture() : undefined), [labStart])

  return <>
    <HalloweenMusic started={started} route={route} />
    {started ? <ErrorCard><StartedApp route={route} /></ErrorCard> : <Splash onStart={() => setStarted(true)} home={route.name === 'home' || (route.name === 'world' && !route.place && Object.keys(route.params).length === 0)} />}
  </>
}

/** What the Splash's button does for audio, on the first gesture anywhere. Safari unlocks on touchend, Chrome on pointerdown,
 *  so it listens until one whole gesture (pointerup, touchend or a key) is over. */
function unlockOnFirstGesture() {
  const unlock = () => {
    unlockSounds()
    unlockSpeech()
  }
  const done = () => {
    unlock()
    stop()
  }
  const opts = { capture: true, passive: true }
  const stop = () => {
    window.removeEventListener('pointerdown', unlock, opts)
    window.removeEventListener('pointerup', done, opts)
    window.removeEventListener('touchend', done, opts)
    window.removeEventListener('keydown', done, opts)
  }
  window.addEventListener('pointerdown', unlock, opts)
  window.addEventListener('pointerup', done, opts)
  window.addEventListener('touchend', done, opts)
  window.addEventListener('keydown', done, opts)
  return stop
}

function StartedApp({ route }: { route: ReturnType<typeof useRoute> }) {
  switch (route.name) {
    case 'world':
      return <World place={route.place} activity={route.activity} section={route.section} params={route.params} />
    default:
      // Around the World is the home screen: "Let's play!" lands on the world map.
      return <World />
  }
}
