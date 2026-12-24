import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useLayoutEffect, useRef, type ComponentType, type CSSProperties } from 'react'
import { useElementSize, useTimers, type PuppetHandle } from '../../../../../../sdk'
import { HUD_ICONS, HudButton } from '../../../../../kit/Hud'
import { useTopLeft } from '../../../../../kit/topLeft'
import { L } from '../../../lines'
import { COUSINS, NAMES, UNICORNS, type CousinId, type GameId } from './list'
import { fadeSeconds, type TablePlugin, type TableView } from './plugin'
import { fx } from './sounds'
import { DashBox, HungryBox, SlidesBox, SundaeBox } from './art/Boxes'
import { Friend, TINT } from './art/Friends'
import { Marquee, Night, Seal } from './art/Night'
import { COATS, Pony, Star } from './art/Toys'
import { Hungry } from './Hungry'
import { Race } from './Race'
import './table.css'

export interface TableProps { view: TableView; table: TablePlugin }

// The contract for a new box is a lid and a mounted game. A game reports hints,
// checkpoints and QA through table.report() and can use any kind of controls.
interface Box { Cover: ComponentType; Game: ComponentType<TableProps> }
const BOXES: Record<GameId, Box> = {
  unicorn: { Cover: DashBox, Game: props => <Race {...props} id="unicorn" /> },
  hungry: { Cover: HungryBox, Game: Hungry },
  candy: { Cover: SundaeBox, Game: props => <Race {...props} id="candy" /> },
  chutes: { Cover: SlidesBox, Game: props => <Race {...props} id="chutes" /> },
}

/** `home`: the table's own card on the home screen brought her, so the shell's top-left button takes her back there. */
export function TableUI({ view, table, home }: TableProps & { home?: boolean }) {
  useTopLeft(home ? null : {
    icon: <span style={{ width: '58%', height: '58%' }}>{HUD_ICONS.back}</span>,
    label: 'Leave the table', onBack: () => table.leave(),
  })
  useEffect(() => fx.evening(), [])
  const { section, round } = view
  const { Game } = BOXES[view.game]
  useEffect(() => {
    if (section !== 'table' && section !== 'colors') table.portrait()
  }, [section, table])
  return <>
    <div className="gn" inert={view.curtain}>
      {section === 'table' || section === 'colors'
        ? <Picker view={view} table={table}/>
        : <Game key={round} view={view} table={table}/>}
    </div>
    {section === 'table'
      ? <PlayerSwitch view={view} table={table}/>
      : <HudButton role="open" icon="dice" size="sm" slot="top-right" label="Games" onClick={() => table.shelf()}/>}
  </>
}

function PlayerSwitch({ view, table }: TableProps) {
  return <HudButton role={view.local ? 'done' : 'open'} size="sm" slot="top-right" label="Two players" aria-pressed={view.local} pop={false} onClick={() => table.togglePlayers()}>
    <svg viewBox="0 0 60 56" aria-hidden="true" overflow="visible">
      {(view.local ? [15,45] : [30]).map(x => <g key={x} transform={`translate(${x} 0)`} fill="white">
        <circle cy="15" r="11"/><path d="M-14 46V40A14 12 0 0 1 14 40V46Q13 50 0 50Q-13 50 -14 46"/>
      </g>)}
    </svg>
    <span className="gn-count">{view.local ? 2 : 1}</span>
  </HudButton>
}

function Picker({ view, table }: TableProps) {
  const colors = view.section === 'colors'
  const timers = useTimers()
  useEffect(() => {
    const id = timers.later(() => table.say(colors ? L.games.color : L.games.pick, colors ? 'color' : 'pick'), 390)
    return () => timers.cancel(id)
  }, [colors, table, timers])
  return <div className={'gn-picker' + (colors ? ' gn-colors' : '')}>
    <Night/>
    <Marquee colors={colors}/>
    {colors ? <Unicorns view={view} table={table}/> : <>
      <Shelf view={view} table={table}/>
      <div className="gn-tabletop"/>
      <div className="gn-friends">
        {COUSINS.map(c => <Seat key={c} who={c} on={view.vs === c} choose={() => table.chooseCousin(c)}/>)}
      </div>
      <HudButton role="go" size="lg" icon="play" slot="bottom-right" pulse label="Play" onClick={() => table.play()}/>
    </>}
  </div>
}

function Shelf({ view, table }: TableProps) {
  const rail = useRef<HTMLDivElement>(null)
  const shelf = useRef<HTMLDivElement>(null)
  const { width, height } = useElementSize(shelf)
  const games = table.games
  const chosen = games.findIndex(g => g.id === view.game)
  // A small phone sees one large box with the neighbours peeking in. More boxes
  // extend the same snap rail on any screen. A mouse can always use the two arrows.
  // Every box stands out at once wherever they'd still be a good size.
  const room = Math.max(3, Math.floor(width / 255))
  const count = width < 560 && height > width * .48 ? 1 : Math.min(games.length, room)
  const size = Math.min(width / (count === 1 ? 1.74 : count * 1.22), height * .7)
  const shift = (d: number) => {
    const index = (chosen + d + games.length) % games.length
    table.chooseGame(games[index].id)
  }
  const scrollable = count < games.length
  const first = Math.max(0, Math.min(games.length - count, chosen - Math.floor(count / 2)))
  const left = first * size * 1.15
  const snap = () => { rail.current?.scrollTo({ left, behavior: 'smooth' }) }
  useLayoutEffect(snap, [left, chosen])
  const swipe = useRef<{ id: number; x: number; left: number } | null>(null)
  const dragged = useRef(false)
  return <div className="gn-shelf" ref={shelf}>
    <div className="gn-ledge"/>
    <div ref={rail} className="gn-rail" style={{ '--box': size + 'px', '--visible': count } as CSSProperties}
      onPointerDown={e => {
        if (!e.isPrimary || e.button !== 0) return
        dragged.current = false
        if (!scrollable) return
        // Keep the drag when a mouse crosses the arrow or a box edge. Capture
        // on the original button so a short press is still a normal click.
        if (e.target instanceof Element) e.target.setPointerCapture(e.pointerId)
        swipe.current = { id:e.pointerId, x:e.clientX, left:e.currentTarget.scrollLeft }
      }}
      onPointerMove={e => {
        const grab = swipe.current
        if (!grab || grab.id !== e.pointerId) return
        const dx = e.clientX - grab.x
        if (Math.abs(dx) > 8) dragged.current = true
        if (dragged.current) e.currentTarget.scrollLeft = grab.left - dx
      }}
      onPointerUp={e => {
        if (swipe.current?.id !== e.pointerId) return
        const dx = e.clientX - swipe.current.x
        swipe.current = null
        if (Math.abs(dx) > 28) {
          dragged.current = true
          shift(dx < 0 ? 1 : -1)
        } else snap()
      }}
      onClickCapture={e => { if (e.detail && dragged.current) e.stopPropagation() }}
      onLostPointerCapture={e => {
        if (swipe.current?.id !== e.pointerId) return
        swipe.current = null
        snap()
      }}>
      {games.map(g => {
        const { Cover } = BOXES[g.id]
        const selected = view.game === g.id
        return <button key={g.id} aria-label={g.name} aria-pressed={selected} className="gn-box"
          onClick={() => table.chooseGame(g.id)}>
          <span className="gn-lid"><Cover/></span>
          {selected && <Seal/>}
        </button>
      })}
    </div>
    {scrollable && ([-1,1] as const).map(d => <button key={d} className="gn-page" aria-label={d === 1 ? 'Next game' : 'Previous game'} onClick={() => shift(d)}>
      <svg viewBox="0 0 64 64" style={{ transform: `scaleX(${d})` }}><circle cx="32" cy="32" r="29" fill="#fffaf3"/>
        <path d="M26 18L40 32L26 46" stroke="#77619a" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      </svg>
    </button>)}
  </div>
}

function Seat({ who, on, choose }: { who: CousinId; on: boolean; choose: () => void }) {
  const friend = useRef<PuppetHandle>(null)
  return <button className="gn-seat" aria-label={NAMES[who]} aria-pressed={on}
    style={{ '--shirt': TINT[who] } as CSSProperties} onClick={() => { void friend.current?.play('wave'); choose() }}>
    <Friend who={who} ref={friend}/>
    <span>{NAMES[who]}</span>
    {on && <Seal/>}
  </button>
}

function Unicorns({ view, table }: TableProps) {
  return <div className="gn-ponies">
    {UNICORNS.map(c => <button key={c} aria-label={c + ' unicorn'} aria-pressed={view.piece === c}
      style={{ '--mane': COATS[c].mane, '--edge': COATS[c].dark } as CSSProperties} onClick={() => table.choosePiece(c)}>
      <svg viewBox="0 0 210 200" overflow="visible"><Pony color={c}/></svg>
    </button>)}
  </div>
}

export function Curtain({ on }: { on: boolean }) {
  return <AnimatePresence>
    {on && <motion.div className="gn-curtain" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: fadeSeconds }}>
      <motion.svg viewBox="-48 -48 96 96" initial={{ scale: .2, rotate: -90 }} animate={{ scale: 1, rotate: 15 }} exit={{ scale: 2, rotate: 90 }}>
        <Star r={39}/>
      </motion.svg>
    </motion.div>}
  </AnimatePresence>
}
