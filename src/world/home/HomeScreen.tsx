// The app's home, in two views: every game as a big picture (Home.tsx, what the app opens on) and the globe
// (globe/GlobeHome.tsx, #/world?view=map). Only the globe floats the dock; its blue tile goes back to the games.
import { motion } from 'motion/react'
import { useEffect, type ReactNode } from 'react'
import { go } from '../../router'
import { firstTime as firstTimeHere, lineText, say, sounds, useOnline } from '../../sdk'
import { useHalloween } from '../../shell/seasonal/season'
import { GlobeHome } from '../globe/GlobeHome'
import { DOCK, HOME } from '../HomeIcons'
import { WORLD_LINES } from '../lines'
import { totalStamps, usePassport } from '../stamps'
import { leaveHome } from './from-home'
import { Home } from './Home'

export function HomeScreen({ view }: { view?: string }) {
  const halloween = useHalloween()
  const passport = usePassport()
  const online = useOnline() // the Theater needs the internet
  const globe = view === 'map'
  const firstTime = passport.visited.length === 0

  useEffect(() => {
    // Back home: a country opened from the globe goes back to its own map again.
    leaveHome(null)
    // Once per visit to the app, and only when she comes here from somewhere: on a fresh start nothing can be heard
    // until her first tap, and that tap is a game.
    if (!navigator.userActivation?.hasBeenActive) return
    const hello = !globe ? WORLD_LINES.shelf.hello : firstTime ? WORLD_LINES.firstHello : WORLD_LINES.hello
    if (firstTimeHere(`world:${lineText(hello)}`)) void say(hello, { interrupt: false })
  }, [globe, firstTime])

  if (!globe) return <Home halloween={halloween} />

  const showGames = () => {
    void say(WORLD_LINES.shelf.showList)
    go.world()
  }

  const dock = (
    <div className="home-dock">
      <DockButton label="All the games" word="Games" {...HOME} onClick={showGames} />
      <DockButton label="My passport" word="Passport" {...DOCK.passport} badge={totalStamps(passport)} onClick={() => go.world('passport')} />
      <DockButton label="Coloring book" word="Coloring" {...DOCK.coloring} onClick={() => go.world('coloring')} />
      <DockButton label="Puzzle book" word="Puzzles" {...DOCK.puzzles} onClick={() => go.world('puzzles')} />
      {online && <DockButton label="Theater" word="Movies" {...DOCK.theater} onClick={() => go.world('theater')} />}
    </div>
  )

  return <GlobeHome dock={dock} halloween={halloween} />
}

/** One of the globe dock's buttons: a matte colored tile with a white picture and its word under it (the word is for Dad). */
function DockButton({ Icon, label, word, color, shade, onClick, badge }: { Icon: (p: { shade: string }) => ReactNode; label: string; word: string; color: string; shade: string; onClick: () => void; badge?: number }) {
  return (
    <motion.button
      aria-label={label}
      className="home-dock-tile"
      whileTap={{ scale: 0.92, y: 4 }}
      onClick={() => {
        sounds.pop()
        onClick()
      }}
      style={{ background: color, boxShadow: `0 6px 0 ${shade}` }}
    >
      <span className="home-dock-icon">
        <Icon shade={shade} />
      </span>
      <span className="home-dock-word">{word}</span>
      {badge !== undefined && badge > 0 && (
        <span className="home-dock-badge" style={{ color: shade, boxShadow: `0 3px 0 ${shade}55` }}>
          {badge}
        </span>
      )}
    </motion.button>
  )
}
