import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { burst, sounds, useGameLoop, useTimers, type PuppetHandle } from '../../../../../../../sdk'
import { ends } from '../../../../../../ends'
import { HudButton } from '../../../../../../kit/Hud'
import { L } from '../../../../lines'
import { Friend } from '../art/Friends'
import { Glove, Heart, Shine, Star } from '../art/Toys'
import { NAMES } from '../list'
import type { Who } from '../rules/turns'
import { fx } from '../sounds'
import type { TableProps } from '../TableUI'
import { Candy, Dish, Sky } from './BoardArt'
import { Feast, lip, servings, sides, type Event } from './feast'
import { bite } from './feel'
import { hungryFx } from './sounds'
import { Hooves, Neck, neckline, Unicorn } from './Unicorn'
import './hungry.css'

const place = (x: number, y: number) => ({ left: x / 10 + '%', top: y / 6 + '%' })

function Pop({ x, y, points }: { x: number; y: number; points: number }) {
  return <div className="hu-pop" style={place(x, y)} aria-hidden="true">
    <svg viewBox="-60 -60 120 120" overflow="visible">
      {sides.map(i => <g key={i} transform={i ? 'scale(-1 1)' : undefined}>
        <Star x={58} y={-23} r={16} tilt={25}/><Shine x={37} y={-51}/><Heart x={53} y={14} r={10}/>
      </g>)}
    </svg>
    <b>+{points}</b>
  </div>
}

export function Hungry({ table, view: { params, local, round, vs, portrait } }: TableProps) {
  const [game] = useState(() => new Feast(params, local, bite))
  const [state, setState] = useState(() => game.checkpoint)
  const [phase, setPhase] = useState(game.phase)
  const [pop, setPop] = useState<{ x: number; y: number; points: number; key: number }[]>([])
  const friend = useRef<PuppetHandle>(null)
  const pieces = useRef<(HTMLDivElement | null)[]>([])
  const heads = useRef<(HTMLDivElement | null)[]>([])
  const necks = useRef<(SVGPathElement | null)[]>([])
  const hands = useRef<(number | undefined)[]>([])
  const timers = useTimers()
  const done = phase === 'finished'
  const winner = game.score[1] > game.score[0] ? 1 : 0
  const cue = local ? L.games.hungry.pair : L.games.hungry.solo
  const cousin = L.games.cousins[vs]

  useLayoutEffect(() => {
    table.report(round, {
      phase, params: state, hint: done ? null : cue,
      qa: { me: +state.me!, them: +state.them!, feast: +state.feast!, left: +state.left!,
        winner: done ? winner ? 'cousin' : 'kaylee' : null },
    })
  }, [table, round, state, phase, cue, done, winner])

  const celebrate = () => {
    fx.prize()
    burst(winner ? .75 : .25, .4)
    void friend.current?.play('cheer')
  }
  useEffect(() => {
    if (done) {
      ends.finished()
      celebrate()
      if (!winner || local) sounds.fanfare()
      table.say(winner ? cousin.win : cousin.lose)
      return
    }
    hungryFx.pour()
    const id = timers.later(() => {
      if (game.phase === 'awaiting') table.say(cue, local ? 'hungry-pair' : 'hungry')
    }, 330)
    return () => timers.cancel(id)
  }, [done])

  function event(e: Event) {
    if (e.kind === 'chomp') {
      hungryFx.lunge()
      if (e.who) void friend.current?.play('roll')
    } else if (e.kind === 'catch') {
      const { star } = e.sweet
      hungryFx.munch()
      if (star) hungryFx.star()
      const score = game.score[e.who]
      setPop(prev => {
        const next = prev.slice()
        next[e.who] = { x: e.who ? 820 : 180, y: 105, points: star ? 2 : 1, key: score }
        return next
      })
    } else if (e.kind === 'pour') {
      hungryFx.pour()
      table.say(L.games.hungry.star, 'hungry-star')
    }
  }

  // The simulation moves the actual mouth and the sweets. React only
  // updates on bites and phase changes, never on a rolling marble.
  useGameLoop(dt => {
    const before = game.sweets.length
    game.step(dt, event)
    for (const s of game.sweets) {
      const el = pieces.current[s.id]
      if (el) Object.assign(el.style, place(s.x, s.y))
    }
    for (const who of sides) {
      const p = game.ponies[who], head = heads.current[who]
      if (!head) continue
      if (p.progress === 1 && !head.classList.contains('hu-reaching')) continue
      head.classList.toggle('hu-reaching', p.progress < 1)
      const reach = Math.sin(Math.PI * p.progress)
      const jaw = p.caught ? 0 : Math.sin(Math.PI * Math.min(1, p.progress * 1.65))
      necks.current[who]?.setAttribute('d', neckline(p.x, p.y))
      head.style.left = p.x / 10 + '%'
      head.style.top = p.y / 6 + '%'
      head.style.transform = 'rotate(' + (p.aim * .08 * reach - 7 * jaw) + 'deg)'
      head.style.setProperty('--jaw', (jaw * 30) + 'deg')
      head.classList.toggle('hu-yum', p.caught && p.progress < .89)
    }
    if (phase !== game.phase) setPhase(game.phase)
    if (before !== game.sweets.length) setState(game.checkpoint)
  }, !done)

  function press(who: Who, e?: PointerEvent<HTMLButtonElement>) {
    if (done) return celebrate()
    if (who && !local) {
      void friend.current?.play('wave')
      fx.lift()
      return
    }
    if (e) {
      if (hands.current[who] !== undefined || e.button !== 0) return
      e.currentTarget.setPointerCapture(e.pointerId)
      hands.current[who] = e.pointerId
    }
    game.press(who, !!e)
  }
  function release(who: Who, id: number) {
    if (hands.current[who] !== id) return
    hands.current[who] = undefined
    game.ponies[who].held = false
  }

  return <div className="hu" data-phase={phase}>
    <Sky/>
    <div className="hu-field">
      <div className="hu-pool" onPointerDown={e => {
        if (done) return celebrate()
        const r = e.currentTarget.getBoundingClientRect()
        game.flick((e.clientX - r.left) * 1000 / r.width, (e.clientY - r.top) * 600 / r.height)
        fx.tick()
      }}>
        <Dish/>
        {game.sweets.map(s => <div className="hu-sweet" key={game.serving + '-' + s.id} ref={el => { pieces.current[s.id] = el }} style={place(s.x, s.y)}>
          <svg viewBox="-26 -26 52 52" overflow="visible"><Candy n={s.id + game.serving} star={s.star}/></svg>
        </div>)}
      </div>
      {sides.map(who => <div key={who} className={'hu-side' + (who ? ' hu-right' : '')}>
        <Neck purple={!!who} ref={el => { necks.current[who] = el }}/>
        <div className="hu-head" ref={el => { heads.current[who] = el }} style={place(lip,300)}>
          <svg viewBox="-250 -208 260 260" overflow="visible" aria-hidden="true">
            <Unicorn purple={!!who}/>
          </svg>
        </div>
        <svg className="hu-feet" viewBox="0 -50 184 114" overflow="visible" aria-hidden="true"><Hooves purple={!!who}/></svg>
        <button className="hu-chomp" aria-label={who ? 'Lavender unicorn' : 'Pink unicorn'}
          onPointerDown={e => press(who, e)} onLostPointerCapture={e => release(who,e.pointerId)}
          onPointerUp={e => release(who,e.pointerId)} onPointerCancel={e => release(who,e.pointerId)}
          onClick={e => { if (!e.detail) press(who) }}>
          {phase === 'awaiting' && (!who || local) && <Glove/>}
        </button>
      </div>)}
      {pop.map(({ key, ...p },i) => <Pop key={i+'-'+key} {...p}/>)}
      {done && <div className="hu-prize">
        <svg viewBox="-140 -126 280 252" overflow="visible" aria-hidden="true">
          <Star r={119}/><Shine x={101} y={-75} s={2.4}/><Shine x={-114} y={64} s={1.7}/>
          <circle r="74" fill={winner ? '#9361ef' : '#fa478f'} stroke="white" strokeWidth="7"/>
          <g transform="translate(55 39) scale(.49)"><Unicorn purple={!!winner} open/></g>
        </svg>
        <HudButton role="again" icon="again" size="lg" label="Play again" pulse onClick={() => table.again()}/>
      </div>}
    </div>
    <div className="hu-scores">
      {sides.map(who => <button key={who} className={'hu-score' + (who ? ' hu-purple' : '')}
        aria-label={(who ? NAMES[vs] : 'Me') + ' ' + game.score[who]} onClick={() => press(who)}>
        <span>{who ? <Friend who={vs} ref={friend}/> : <img alt="" src={portrait}/>}</span>
        <b key={game.score[who]}>{game.score[who]}</b>
        {done && who === winner && <svg className="hu-crown" viewBox="0 0 88 60"><path d="M14 56L3 13L27 26L44 4L60 26L85 13L74 56Z" stroke="#fff" strokeWidth="5" fill="#ffbc20" strokeLinejoin="round"/></svg>}
      </button>)}
      <div className="hu-servings" aria-hidden="true">
        {servings.map((_,i) => <svg viewBox="-30 -30 60 60" key={i}>
          <Heart r={24} fill={i < game.serving ? '#ff478b' : '#d8bde9'}/>
        </svg>)}
      </div>
    </div>
  </div>
}
