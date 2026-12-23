import { memo, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { bell, clamp, sounds } from '../../../../../../sdk'
import { BoardArt, RideArt } from './art/Boards'
import { Duck, Sundae } from './art/Boxes'
import { Glove, Heart, Pony, Shine, Star, Sweet } from './art/Toys'
import { FEEL } from './feel'
import { H, W, foot, hitStop, mix, ridePoint, rideProgress, spot, stride, tokenWidth, type Point } from './layout'
import { cousinUnicorn, type CousinId, type UnicornColor } from './list'
import { FINISH, human, nextSpace, position, stops, type RaceId, type Round } from './rules/round'
import { other, type Who } from './rules/turns'
import { fx } from './sounds'

export const playerColor = ['#ff3982','#6143d4']
const at = ({ x,y }: Point) => ({ left:x/W*100+'%', top:y/H*100+'%' })

interface PieceProps { id: RaceId; who: Who; piece: UnicornColor; vs: CousinId; asleep?: boolean }
export const Piece = memo(function Piece({ id, who, piece, vs, asleep }: PieceProps) {
  const paint = playerColor[who]
  return <svg viewBox="0 0 160 160" overflow="visible" aria-hidden="true">
    <ellipse cx="80" cy="135" rx="60" ry="17" fill="#482765" opacity=".32"/>
    <path d="M18 113V127C18 154 142 154 142 127V113" fill={who ? '#352073':'#a81860'} stroke="#502851" strokeWidth="4"/>
    <ellipse cx="80" cy="113" rx="62" ry="20" fill={paint} stroke="white" strokeWidth="5"/>
    {id === 'unicorn' ? <g transform="translate(0 -18) scale(.75)"><Pony color={who ? cousinUnicorn(vs,piece) : piece} asleep={asleep}/></g>
      : id === 'chutes' ? <g transform={who ? 'translate(80 59) scale(.92)' : 'translate(80 59) scale(-.92 .92)'}><Duck glasses={!!who}/>{!who && <Heart x={18} y={-61} r={22}/>}</g>
      : <g transform="translate(80 51) scale(.64)"><Sundae/>{who && <path d="M-53 -34Q0 -105 54 -34Q32 -19 19 -27Q-7 -13 -18 -35Q-39 -25 -53 -34" fill="#964937"/>}</g>}
    <g transform="translate(80 129)"><circle r="18" fill={paint} stroke="white" strokeWidth="4"/>
      {who ? <Star r={12} fill="#fff9bb"/> : <Heart r={13} fill="white"/>}</g>
  </svg>
})

// A paper ribbon on the board itself. Her piece stays at the finish and the
// Play Again button is available from the moment it lands.
export function Ribbon({ cheer, ...piece }: PieceProps & { cheer():void }) {
  const [pop, setPop] = useState(0)
  return <button className="gn-ribbon" aria-label="Celebrate" onClick={() => { setPop(p => p+1); cheer() }}>
    <svg key={pop} viewBox="-160 -155 320 350" overflow="visible" aria-hidden="true">
      {[-1,1].map(d => <g key={d} transform={`scale(${d} 1)`}>
        <path d="M24 54L8 177L57 155L85 189L108 71Z" fill="var(--current)" stroke="#fff6c4" strokeWidth="8" strokeLinejoin="round"/>
        <path d="M31 97L26 149L58 134L76 157L88 97" stroke="white" opacity=".6" strokeWidth="4" fill="none"/>
      </g>)}
      <g>
        {Array.from({length:18},(_,i) => <g key={i} transform={`rotate(${i*20})`}>
          <path d="M-29 -103Q0 -171 29 -103L0 -67Z" fill="#ffb52f" stroke="#fffad3" strokeWidth="7"/>
          <path d="M-11 -115L2 -128L9 -106" fill="#ffe870"/>
        </g>)}
      </g>
      <circle r="110" stroke="#e78328" strokeWidth="6" fill="#ffeb81"/>
      <circle r="95" stroke="white" strokeWidth="9" fill="var(--current)"/>
      <circle r="81" fill="#fff0d6"/>
      <svg x="-76" y="-72" width="152" height="152" overflow="visible"><Piece {...piece}/></svg>
      {[-1,1].map(d => <g key={d} transform={`scale(${d} 1)`}>
        <Star x={104} y={-81} r={34} tilt={26}/><Shine x={142} y={-46} s={1.6}/>
        <Star x={134} y={33} r={23} tilt={16}/><Shine x={-17} y={-129} s={1.2}/>
      </g>)}
    </svg>
    <Spray id={piece.id} key={'spray'+pop} large/>
  </button>
}

function Spray({ id, large = false }: { id:RaceId; large?:boolean }) {
  const n = large ? 16 : 6
  return <div aria-hidden="true" className="gn-spray">
    {Array.from({ length:n },(_,i) => {
      const a = i/n*Math.PI*2
      const distance = (large ? 430 : 159) + i%3 * 55
      const style = { '--x':Math.cos(a)*distance+'%', '--y':Math.sin(a)*distance+'%', '--spin':(i%2 ? 1:-1)*(large?125:34)+'deg' } as CSSProperties
      return <svg key={i} viewBox="-32 -32 64 64" style={style}>
        {i%2 ? <Star r={23}/> : id === 'candy' ? <Sweet kind={i%4 ? 'lollipop':'icecream'}/>
        : id === 'chutes' ? <g><path d="M0 -28Q40 15 0 27Q-40 15 0 -28" fill="#49d9ff" stroke="white" strokeWidth="4"/><Shine x={-6} y={1} s={.68}/></g>
        : <Heart r={21} fill={i%4 ? '#ff629f':'#b460f4'}/>}
      </svg>
    })}
  </div>
}

interface BoardProps {
  round: Round
  piece: UnicornColor
  vs: CousinId
  hop(n: number, direct?: boolean): void
  contact(): void
  nudge(): void
}

// The top layer of lights has the same coordinates as the printed track.
function Lights({ round: s, hop }: Pick<BoardProps,'round'|'hop'>) {
  const path = stops(s)
  const origin = foot(s.id, position(s), s.turn, s.pos[0] === s.pos[1])
  const goal = spot(s.id, path[0])
  const prompt = { ...at(origin), '--x':(goal.x-origin.x)/W*100+'%', '--y':(goal.y-origin.y)/H*100+'%' } as CSSProperties
  const ride = s.phase === 'ride' ? s.hand?.ride : null
  return <>
    <svg className="gn-route" viewBox={`0 0 ${W} ${H}`}>
      {ride ? <RideArt ride={ride}/> : path.map((n,i) => {
        const a = i ? spot(s.id,path[i-1]) : origin, b = spot(s.id,n)
        const distance = Math.hypot(b.x-a.x,b.y-a.y)
        if (distance < 25 || s.hand?.card) return null
        const t = Math.min(.42,52/distance)
        const p = mix(a,b,t), q = mix(a,b,1-t)
        return <path key={n} d={`M${p.x} ${p.y}L${q.x} ${q.y}`} fill="none" stroke="#fffdd3" strokeWidth="13" strokeLinecap="round" strokeDasharray="1 22"/>
      })}
    </svg>
    {s.phase !== 'moving' && <div key={path[0]} className={'gn-coach' + (goal.x > .8*W ? ' gn-left-hand' : '')} style={prompt}><Glove/></div>}
    {path.map((n,i) => {
      const end = i === path.length-1
      return <button key={n} className={'gn-light' + (end ? ' gn-destination' : '')}
        style={{ ...at(spot(s.id,n)), '--ring':stride[s.id] * .83/W * 100 + 'cqw' } as CSSProperties}
        data-stop={n} aria-label={ride ? (ride.kind === 'chute' ? 'Slide down' : 'Climb up') : 'Hop to '+n}
        onClick={e => {
          e.stopPropagation()
          const p = trackPoint(e.currentTarget.parentElement!,e.clientX,e.clientY)
          hop(e.detail ? hitStop(s.id,path,p,p,Infinity) ?? n : n)
        }}>
        <span/>
        {end && <svg viewBox="-50 -50 100 100" overflow="visible"><Star x={0} y={-49} r={17}/><Shine x={38} y={25} s={.93}/><Shine x={-45} y={-20} s={.74}/></svg>}
      </button>
    })}
  </>
}

function trackPoint(el: HTMLElement, clientX: number, clientY: number): Point {
  const rect = el.getBoundingClientRect()
  return { x:(clientX-rect.left)*W/rect.width, y:(clientY-rect.top)*H/rect.height }
}

function relative(from: Point, to: Point, size: number, tilt = 0, scale = 1) {
  return `translate(${(to.x-from.x)*100/size}%,${(to.y-from.y)*100/size}%) rotate(${tilt}deg) scale(${scale})`
}

function Counter({ round:s, who, piece, vs, hop, contact, nudge }: BoardProps & { who: Who }) {
  const button = useRef<HTMLButtonElement>(null)
  const grab = useRef<{ id:number; start:Point; last:Point; touched?:number; moved:boolean } | null>(null)
  const handled = useRef(false)
  const hand = s.hand
  const active = who === s.turn
  const canLift = active && human(s) && (s.phase === 'placing' || s.phase === 'ride')
  const ride = s.phase === 'ride' || s.phase === 'riding' ? hand?.ride : undefined
  const sharing = s.pos[0] === s.pos[1]
  const here = s.pos[who]
  const from = foot(s.id,here,who,sharing)
  const size = tokenWidth[s.id]*(sharing ? .76 : 1)
  const ready = s.phase === 'awaiting'
  const flying = active && (s.phase === 'moving' || s.phase === 'riding')
  const target = flying ? nextSpace(s) : here
  const asleep = active && s.phase === 'rest'
  const won = active && s.phase === 'finished'
  // Show which piece to lift and give it a little hop toward the first light.
  // Move the art inside the button so its hit area stays put.
  const lead = canLift ? spot(s.id,stops(s)[0]) : from
  const d = Math.max(1, Math.hypot(lead.x-from.x,lead.y-from.y))
  const landRef = useRef(contact)
  landRef.current = contact

  // A hop commits exactly once, on landing. Queuing more hops doesn't interrupt
  // the one in the air. Cancelling a round removes its animation and callback.
  useLayoutEffect(() => {
    const el = button.current!
    if (!flying) return
    const to = foot(s.id,target,who,target === s.pos[other(who)])
    const jump = Math.abs(target-here) > 1
    const slide = ride?.kind === 'chute'
    const frames = Array.from({ length: ride ? 41 : 15 }, (_, i) => {
      const t = i/(ride ? 40 : 14)
      let p: Point, tilt: number
      if (ride) {
        const k = slide ? t*t : t
        p = ridePoint(ride,k)
        if (!slide) p.y -= Math.abs(Math.sin(k*7*Math.PI))*14
        if (t < .14) p = mix(from,p,t/.14)
        if (t > .86) p = mix(p,to,(t-.86)/.14)
        tilt = (slide ? Math.sin(t*Math.PI*3)*24 : Math.sin(t*Math.PI*8)*8)*bell(t)
      } else {
        p = mix(from,to,t)
        p.y -= 4*t*(1-t)*Math.min(from.y-36,to.y-36,stride[s.id]*FEEL.hopArc*(jump ? 2 : 1))
        tilt = (to.x<from.x?-1:1)*bell(t)*13
      }
      const scale = 1 + .12*bell(t) - .09*bell((t-.77)/.23)
      return { transform:relative(from,p,size,tilt,scale) }
    })
    const duration = ride ? FEEL.rideTime : jump ? .57 : FEEL.hopTime * (s.id === 'candy' ? .66 : 1)
    const a = el.animate(frames, { duration:duration*1000*(human(s) ? 1 : .83), fill:'forwards' })
    a.onfinish = () => landRef.current()
    return () => { a.onfinish = null; a.cancel() }
  }, [flying,here,target,who,s.id,s.turn,s.local,ride])

  useLayoutEffect(() => {
    // Also release a held piece if the other hand touched a card or a light.
    if (!grab.current) return
    grab.current = null
    button.current!.style.transform = ''
    button.current!.classList.remove('gn-held')
    button.current!.parentElement!.querySelector('.gn-touching')?.classList.remove('gn-touching')
  }, [s])

  function down(e: PointerEvent<HTMLButtonElement>) {
    if (e.button !== 0 || !e.isPrimary || grab.current) return
    handled.current = canLift
    if (!canLift) return
    const el = e.currentTarget
    el.setPointerCapture(e.pointerId)
    const p = trackPoint(el.parentElement!,e.clientX,e.clientY)
    grab.current = { id:e.pointerId, start:p, last:from, moved:false }
    el.classList.add('gn-held')
    fx.lift()
  }
  function drag(e: PointerEvent<HTMLButtonElement>) {
    const g = grab.current
    if (!g || g.id !== e.pointerId) return
    const el = e.currentTarget, b = el.parentElement!
    const touch = trackPoint(b,e.clientX,e.clientY)
    const dx = touch.x-g.start.x, dy = touch.y-g.start.y
    if (!g.moved && Math.hypot(dx,dy)*b.clientWidth/W < 6) return
    g.moved = true
    const p = { x:clamp(from.x+dx,35,W-35), y:clamp(from.y+dy,42,H-20) }
    if (ride) {
      const progress = rideProgress(ride,p)
      const onRide = ridePoint(ride,progress)
      if (progress > .6) g.touched = ride.to
      if (Math.floor(progress*7) !== Math.floor(rideProgress(ride,g.last)*7)) fx.step(Math.floor(progress*7))
      el.style.transform = relative(from,onRide,size,(ride.kind === 'chute' ? 16 : 6)*Math.sin(progress*Math.PI*4),1.08)
    } else {
      const radius = stride[s.id]*FEEL.magnet
      const options = stops(s)
      const hit = hitStop(s.id, options, g.last, p, radius)
      if (hit != null && hit !== g.touched) {
        b.querySelector('.gn-touching')?.classList.remove('gn-touching')
        b.querySelector(`[data-stop="${hit}"]`)?.classList.add('gn-touching')
        g.touched = hit
        fx.step(options.indexOf(hit))
      }
      el.style.transform = relative(from,{ x:p.x,y:p.y-22 },size,clamp((p.x-g.last.x)*.2,-14,14),1.14)
    }
    g.last = p
  }
  function release(e: PointerEvent<HTMLButtonElement>, cancel = false) {
    const g = grab.current
    if (!g || g.id !== e.pointerId) return
    if (!cancel) drag(e)
    const el = e.currentTarget, end = el.style.transform
    el.style.transform = ''
    el.classList.remove('gn-held')
    el.parentElement!.querySelector('.gn-touching')?.classList.remove('gn-touching')
    grab.current = null
    if (!cancel && !g.moved) { nudge(); return }
    if (!cancel && g.touched != null) {
      hop(g.touched, true)
      return
    }
    if (end) el.animate([{ transform:end },{ transform:'none' }], { duration:210, easing:'ease-out' })
    fx.land()
  }
  function poke() {
    if (active && human(s) && !flying && !ready && !won) nudge()
    else {
      button.current?.firstElementChild?.animate([{ transform:'rotate(0)' },{ transform:'translateY(-21%) rotate(16deg)' },{ transform:'rotate(-10deg)' },{ transform:'rotate(0)' }], { duration:440 })
      if (won) fx.prize()
      else fx.lift()
    }
  }
  return <button ref={button} className={['gn-piece',active && 'gn-active',canLift && 'gn-lift',ready && active && s.local && 'gn-pass',asleep && 'gn-asleep',won && 'gn-won',flying && 'gn-air'].filter(Boolean).join(' ')}
    aria-label={who ? 'Cousin piece' : 'My piece'} data-anchor={'trip:table:piece'+who} data-space={here}
    style={{ ...at(from), width:(size/W*100)+'%', '--player':playerColor[who],
      '--lead-x':(lead.x-from.x)/d*19+'%', '--lead-y':(lead.y-from.y)/d*14+'%' } as CSSProperties}
    onPointerDown={down} onPointerMove={drag} onPointerUp={e => release(e)} onPointerCancel={e => release(e,true)} onLostPointerCapture={e => release(e,true)}
    onClick={e => { e.stopPropagation(); if (!e.detail || !handled.current) poke() }}>
    <span><Piece id={s.id} who={who} vs={vs} piece={piece} asleep={asleep}/></span>
    {asleep && <b>Zzz</b>}
    {active && hand && here !== hand.from && !flying && !asleep && <Spray id={s.id} key={here}/>}
  </button>
}

export function Board(props: BoardProps) {
  const { round:s,hop } = props
  const [poke, setPoke] = useState<{ p:Point; key:number }>()
  const lit = (s.phase === 'placing' || s.phase === 'ride' || s.phase === 'moving') && human(s)
  return <div className="gn-board" data-board={s.id} onClick={e => {
    if (s.phase === 'moving' || s.phase === 'riding') return
    const p = trackPoint(e.currentTarget,e.clientX,e.clientY)
    const ride = s.hand?.ride
    if (lit && ride && s.phase === 'ride' && Math.abs(p.x - ridePoint(ride,rideProgress(ride,p)).x)<76 && Math.abs(p.y-ridePoint(ride,rideProgress(ride,p)).y)<74) {
      hop(ride.to)
      return
    }
    const finish = spot(s.id,FINISH[s.id])
    if (Math.hypot(p.x-finish.x,p.y-finish.y)<118) fx.prize()
    else if (s.id === 'candy') fx.scoop()
    else if (s.id === 'chutes') fx.splash()
    else sounds.note(Math.floor(p.x/W*10))
    setPoke({ p, key:performance.now() })
  }}>
    <BoardArt id={s.id}/>
    {lit && <Lights round={s} hop={hop}/>}
    {([0,1] as const).map(who => <Counter key={who} who={who} {...props}/>)}
    {poke && <svg key={poke.key} style={at(poke.p)} className="gn-pop" viewBox="-60 -60 120 120">
      <Star r={31} tilt={-14}/><Shine x={-34} y={12}/><Shine x={19} y={-39}/><Heart x={38} y={-11} r={14}/>
    </svg>}
  </div>
}
