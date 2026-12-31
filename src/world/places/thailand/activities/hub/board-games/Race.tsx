import { ends } from '../../../../../ends'
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { burst, sounds, useTimers, type Line, type PuppetHandle } from '../../../../../../sdk'
import { HudButton } from '../../../../../kit/Hud'
import { L } from '../../../lines'
import { Friend } from './art/Friends'
import { Star } from './art/Toys'
import { Board, Piece, Ribbon, playerColor } from './Board'
import { Throw } from './Throw'
import { FEEL } from './feel'
import { fx } from './sounds'
import { NAMES } from './list'
import { cardToken } from './rules/candy'
import { easeOf, played } from './rules/ease'
import { advance, begin, checkpoint, cousinSwaps, human, land, moveTo, otherCard, position, rematch, stops, swapCard, throwTurn, type RaceId, type Round } from './rules/round'
import type { TableProps } from './TableUI'
import './race.css'

function hint(s: Round): Line | null {
  if (!human(s)) return null
  if (s.phase === 'awaiting') return L.games.howto[s.id]
  if (s.phase === 'placing') return s.hand?.card?.landmark ? L.games.picture : s.hand?.card ? L.games.sweet : L.games.dots
  if (s.phase === 'ride') return s.hand?.ride?.kind === 'ladder' ? L.games.ladder : L.games.slide
  return null
}

function info(s: Round) {
  const card = s.hand?.card, alt = otherCard(s)
  return {
    phase:s.phase, hint:hint(s), params:checkpoint(s),
    qa: {
      me:s.pos[0], them:s.pos[1], turn:s.turn ? 'cousin' : 'kaylee',
      winner:s.phase === 'finished' ? (s.turn ? 'cousin' : 'kaylee') : null,
      die:s.hand?.n, card:card && cardToken(card), alternate:alt && cardToken(alt),
      deck:s.deck.draw.length, discard:s.deck.discard.length,
      stops:stops(s), ride:s.hand?.ride?.kind, turns:s.turns,
    },
  }
}

export function Race({ id, view, table }: TableProps & { id: RaceId }) {
  const [s, set] = useState(() => begin(id, view.local, view.params))
  const timers = useTimers()
  const friend = useRef<PuppetHandle>(null)
  const lines = L.games.cousins[view.vs]
  const mine = human(s)
  const won = s.phase === 'finished'
  const show = s.phase === 'placing' || s.phase === 'ride'
  const cheers = useRef(0)
  const active = useRef(s)
  active.current = s
  const { round, vs, piece } = view

  useLayoutEffect(() => table.report(round, info(s)), [table, round, s])

  const hop = (n: number, direct = false) => {
    if (!mine) return
    const next = moveTo(s, n)
    if (next === s) return
    if (direct) {
      if (s.phase === 'ride') {
        if (s.hand?.ride?.kind === 'chute') fx.splash()
        else sounds.correct()
      } else if (s.hand?.card) fx.scoop()
      else fx.land()
      set(land(next, true))
    } else set(next)
  }
  const contact = () => {
    const at = land(s)
    if (at.phase === 'passing' && s.hand?.card) fx.scoop()
    else if (s.phase === 'riding' && s.hand?.ride?.kind === 'chute') fx.splash()
    else fx.step(Math.abs(position(at) - s.hand!.from)%10)
    set(at)
  }
  const celebrate = () => {
    fx.prize()
    burst(.5, .4)
    void friend.current?.play('cheer')
    if (!s.turn) {
      const yay = [L.games.won, ...L.games.wonAgain]
      table.say(yay[cheers.current++ % yay.length])
    } else table.say(lines.win)
  }
  const nudge = () => {
    if (mine && show) hop(stops(s)[0])
    else if (s.phase === 'rest') set(advance)
    else fx.lift()
  }

  useEffect(() => {
    let timer: number | undefined
    const later = (ms: number, fn: () => void) => { timer = timers.later(fn, ms) }
    const prompt = hint(s)
    switch (s.phase) {
      case 'awaiting':
        if (s.local && s.turn) {
          void friend.current?.play('wave')
          table.say(lines.roll[0], 'pass-' + vs)
        } else if (prompt) later(350, () => table.say(prompt, id))
        break
      case 'cousin':
        if (s.turns % 6 === 3) table.say(lines.roll[id === 'candy' ? 0 : Math.floor(s.turns/6) % 2])
        later(FEEL.cousinWait*1000, () => set(throwTurn(s)))
        break
      case 'rolling':
        if (s.turn) void friend.current?.play('roll')
        if (id === 'unicorn') fx.roll()
        if (id === 'candy') fx.flip()
        break
      case 'placing':
      case 'ride':
        if (!mine) {
          if (s.phase === 'ride') table.say(s.hand?.ride?.kind === 'chute' ? lines.slide : lines.ladder)
          const go = () => set(moveTo(s, stops(s).at(-1)!))
          // Two cards on the table: a look at both, and maybe a change of mind, slow enough to follow.
          if (cousinSwaps(s, easeOf('candy'))) later(750, () => { fx.flip(); set(swapCard) })
          else later(otherCard(s) ? 600 : 260, go)
        } else if (prompt) {
          const cue = s.phase === 'ride' ? s.hand!.ride!.kind : s.hand?.card ? s.hand.card.landmark ? 'picture' : 'sweet' : 'dots'
          const pair = !!otherCard(s)
          if (pair) table.say(L.games.choice, 'choice')
          later(pair ? 1800 : 780, () => table.say(prompt, cue))
        }
        break
      case 'riding':
        void friend.current?.play('ride')
        if (s.hand?.ride?.kind === 'chute') fx.swish()
        else for (let i=0; i<7; i++) timers.later(() => { if (active.current === s) fx.step(i) }, FEEL.rideTime*110*i)
        break
      case 'rest':
        if (s.turn) void friend.current?.play('snooze')
        fx.nap()
        if (mine) table.say(L.games.nap, 'nap')
        else table.say(lines.nap, 'nap-'+vs)
        later(1300, () => set(advance))
        break
      case 'passing':
        later(320, () => set(advance))
        break
      case 'finished':
        ends.finished()
        if (id === 'candy' && !view.local) played(id, !s.turn)
        fx.prize()
        void friend.current?.play('cheer')
        if (!s.turn || view.local) {
          sounds.fanfare()
          burst(.32,.56)
          later(365, () => burst(.7,.4))
        } else sounds.correct()
        table.say(s.turn ? lines.win : lines.lose)
        break
    }
    return () => timers.cancel(timer)
  }, [s, mine, table, lines, vs, id, timers, view.local])

  return <div className={'gn-race gn-'+id} data-phase={s.phase} style={{ '--current':playerColor[s.turn] } as CSSProperties}>
    <div className="gn-felt"/>
    <div className="gn-players">
      {([0,1] as const).map(who => <button key={who} aria-label={who ? NAMES[vs] : 'Me'} aria-current={who === s.turn}
        className="gn-player" style={{ '--player':playerColor[who] } as CSSProperties}
        onClick={() => {
          if (who) void friend.current?.play('wave')
          if (won && who === s.turn) celebrate()
          else if (who === s.turn && mine && show) nudge()
          else { fx.lift(); if (who && !won) table.say(lines.sit) }
        }}>
        {who ? <Friend who={vs} ref={friend}/> : <img alt="" src={view.portrait}/>}
        <span>{who ? NAMES[vs] : 'Me'}</span>
        <i><Piece id={id} who={who} vs={vs} piece={piece}/></i>
        {won && who === s.turn && <svg className="gn-crown" viewBox="0 0 100 70">
          <path d="M17 63L4 17L33 33L50 6L68 33L96 17L81 63Z" stroke="white" strokeWidth="6" strokeLinejoin="round" fill="#ffb529"/>
          <Star x={50} y={32} r={17} fill="#fff7ab"/>
        </svg>}
      </button>)}
    </div>
    <div className="gn-frame">
      <Board round={s} piece={piece} vs={vs} hop={hop} contact={contact} nudge={nudge}/>
      {won && <Ribbon id={id} who={s.turn} piece={piece} vs={vs} cheer={celebrate}/>}
    </div>
    <div className="gn-tools">
      {won ? <HudButton role="again" icon="again" size="lg" label="Play again" pulse onClick={() => table.again(rematch(s))}/>
        : <>
          <Throw key={s.turns} round={s} start={() => set(throwTurn(s))} settle={() => set(advance)} nudge={nudge}
            swap={() => { if (!mine) return fx.lift(); fx.flip(); set(swapCard) }}/>
          {s.hand && !s.hand.card && !s.hand.nap && s.phase !== 'rolling' && <div className="gn-beads" aria-hidden="true">
            {Array.from({ length:s.hand.to-s.hand.from },(_,i) => <i key={i} className={position(s) > s.hand!.from+i ? 'gn-spent' : ''}/>)}
          </div>}
        </>}
    </div>
  </div>
}
