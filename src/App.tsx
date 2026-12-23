import { useEffect, useState } from 'react'
import { isHomeLink, isLabLink, useRoute } from './router'
import { Splash } from './shell/Splash'
import { World } from './world/World'
import { ErrorCard } from './shell/ErrorCard'
import { HalloweenMusic } from './shell/seasonal/HalloweenMusic'
import { unlockSounds } from './sdk/sounds'
import { unlockSpeech } from './sdk/speech'

export default function App() {
  const route = useRoute()
  // Audio on the iPad needs a tap first. The home screen takes it from her first touch, which is usually already her pick
  // (issue #864: the Splash and a globe home page were 40 seconds of the way in). A link straight into a game still starts at the
  // Splash, whose button is that tap. Lab links skip it too (a reload in DimSum keeps its place).
  const [noSplash] = useState(() => isLabLink(location.hash) || isHomeLink(location.hash))
  const [started, setStarted] = useState(noSplash)
  useEffect(() => (noSplash ? unlockOnFirstGesture() : undefined), [noSplash])

  return <>
    <HalloweenMusic started={started} route={route} />
    {started ? <ErrorCard><StartedApp route={route} /></ErrorCard> : <Splash onStart={() => setStarted(true)} />}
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
      // Around the World is the home screen: every game as a big picture.
      return <World />
  }
}
