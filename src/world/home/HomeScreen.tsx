// The app's home: every game as a big picture (Home.tsx), with Sparkle's hello.
import { useEffect } from 'react'
import { firstTime, lineText, say } from '../../sdk'
import { useChristmas, useHalloween } from '../../shell/seasonal/season'
import { WORLD_LINES } from '../lines'
import { leaveHome } from './from-home'
import { Home } from './Home'

export function HomeScreen() {
  const halloween = useHalloween()
  const christmas = useChristmas()

  useEffect(() => {
    // Back home: the card she left by is done with.
    leaveHome(null)
    // Once per visit to the app, and only when she comes here from somewhere: on a fresh start nothing can be heard
    // until her first tap, and that tap is a game.
    if (!navigator.userActivation?.hasBeenActive) return
    const hello = WORLD_LINES.shelf.hello
    if (firstTime(`world:${lineText(hello)}`)) void say(hello, { interrupt: false })
  }, [])

  return <Home halloween={halloween} christmas={christmas} />
}
