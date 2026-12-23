// Three things to put in the hand: a tumbling die, a card pack and a flywheel.
// The pointer moves the object immediately. On release its last direction and
// speed drive the throw. The result is independent of strength and handedness.
import { useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { clamp, lerp, smooth, TO_DEG, useGameLoop, wrapAngle } from '../../../../../../sdk'
import { FLAVORS, Glove, Heart, Shine, Star, Sweet, SweetMark } from './art/Toys'
import { drawDie, FACES } from './art/die'
import { Seal } from './art/Night'
import { FEEL } from './feel'
import { fx } from './sounds'
import { reflect } from './layout'
import { cardToken, type Card } from './rules/candy'
import { otherCard, type Round } from './rules/round'

function Wheel() {
  return <svg viewBox="-122 -122 244 244" className="gn-wheel">
    <circle r="120" fill="#19458e"/><circle r="114" fill="#fff4dc" />
    {['#ef4277','#ef852f','#ffbf22','#1bc595','#238fe4','#9757d9'].map((c,i) =>
      <g key={c} transform={`rotate(${i*60})`}>
        <path d="M0 0L-52 -90A104 104 0 0 1 52 -90Z" fill={c} strokeWidth="2.5" stroke="#fff4da"/>
        <path d="M-51 -91A104 104 0 0 1 51 -91" stroke={i%2 ? '#ff6666':'#fff9e6'} strokeWidth="14" fill="none"/>
        <circle cx="52" cy="-90" r="6" fill="#cb812a"/><circle cx="52" cy="-92" r="5" fill="#ffdc5c"/>
        <text y="-49" fontSize="52" fontWeight="700" fill="white" textAnchor="middle" paintOrder="stroke" stroke="#562f81" strokeWidth="5">{i+1}</text>
      </g>)}
    <circle r="34" fill="#223a8c"/><circle cy="-2" r="31" fill="#fff3ce"/>
  </svg>
}

function PlayingCard({ card }: { card?: Card }) {
  return <svg viewBox="-60 -80 120 160">
    <rect x="-55" y="-75" width="110" height="150" rx="15" fill="#fff9eb" stroke="#8c4264" strokeWidth="4"/>
    <rect x="-48" y="-68" width="96" height="136" rx="10" fill={card ? card.landmark ? '#ffd87b' : FLAVORS[card.color] : '#d33e78'}/>
    {!card ? <>
      <rect x="-42" y="-62" width="84" height="124" rx="8" fill="none" stroke="#ffb3bd" strokeWidth="3" strokeDasharray="4 4"/>
      <circle r="34" fill="#fff9cf"/><Sweet kind="icecream"/>
      <Shine x={-24} y={-43} s={.62}/><Shine x={24} y={43} s={.62}/>
    </> : card.landmark ? <g transform="scale(1.56)"><Sweet kind={card.landmark}/></g>
      : (card.double ? [-28,28] : [0]).map(y => <g key={y} transform={`translate(0 ${y}) scale(${card.double ? 1.44 : 2.1})`}><SweetMark color={card.color}/></g>)}
  </svg>
}

function Pack({ round }: { round: Round }) {
  return <div className="gn-pack">
    {!round.hand && [-9,7].map(a => <div key={a} style={{ transform: `rotate(${a}deg) translateY(3%)` }}><PlayingCard/></div>)}
    <div className="gn-flipper">
      <div className="gn-back"><PlayingCard/></div>
      <div className="gn-front" key={round.hand?.card && cardToken(round.hand.card)}><PlayingCard card={round.hand?.card}/></div>
    </div>
  </div>
}

export interface ThrowProps {
  round: Round
  start(): void
  settle(): void
  nudge(): void
  swap(): void
}

function gesture() {
  return { id: -1, x: 0, y: 0, t: 0, dx: 0, dy: 0, speed: 0, angle: 0, lastAngle: 0, sign: 1, time: 0, tick: 0 }
}
export function Throw({ round: s, start, settle, nudge, swap }: ThrowProps) {
  const cup = useRef<HTMLButtonElement>(null)
  const die = useRef<HTMLCanvasElement>(null)
  const flight = useRef(gesture())
  const { phase, hand, id } = s
  const wheel = id === 'chutes', deck = id === 'candy'
  const alt = otherCard(s)
  // Changing the selection moves the check mark, never the card she touched.
  const [second, setSecond] = useState(false)
  const rolling = phase === 'rolling'
  const value = (deck || !hand) ? 1 : hand.n
  const dim = (e: PointerEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX-r.left)/r.width - .5, y = (e.clientY-r.top)/r.height - .5
    return { x,y, angle: Math.atan2(y,x) }
  }
  const paint = (transform: string) => {
    const toy = cup.current?.querySelector<HTMLElement>('.gn-wheel,.gn-flipper')
    if (toy) toy.style.transform = transform
  }
  const [rx, ry] = FACES[value-1]
  const rest = wheel ? `rotate(${hand && !rolling ? (1-value)*60 : 0}deg)`
    : `rotateY(${hand && !rolling ? -180 : 0}deg)`
  function toss(x:number, y:number, ax:number, ay:number, tilt = 0) {
    if (!die.current) return
    drawDie(die.current,ax,ay)
    die.current.style.transform = `translate(${x/1.76}%,${y/1.76}%) rotate(${tilt}deg)`
  }
  useLayoutEffect(() => {
    if (!die.current || rolling) return
    if (hand) toss(0,0,-rx,-ry)
    else toss(0,0,-21,28)
  }, [hand, rolling, rx, ry])

  function down(e: PointerEvent<HTMLButtonElement>) {
    if (phase !== 'awaiting' || !e.isPrimary || e.button !== 0 || flight.current.id !== -1) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const { x,y,angle } = dim(e)
    flight.current = { ...gesture(), id:e.pointerId, x,y, t:e.timeStamp, lastAngle:angle }
    fx.lift()
    if (deck) paint('translateY(-9%) rotate(-6deg)')
    if (die.current) toss(0,-9,-26,29)
  }
  function drag(e: PointerEvent<HTMLButtonElement>) {
    const f = flight.current
    if (e.pointerId !== f.id || phase !== 'awaiting') return
    const { x,y,angle } = dim(e)
    const delta = wrapAngle(angle - f.lastAngle)
    const ms = Math.max(8,e.timeStamp - f.t)
    const dx = x-f.x, dy = y-f.y
    f.speed = clamp((wheel ? Math.abs(delta) : Math.hypot(dx-f.dx,dy-f.dy)*4)*50/ms)
    if (Math.abs(delta) > .01) f.sign = Math.sign(delta)
    f.angle += delta * TO_DEG
    f.dx = dx
    f.dy = dy
    f.t = e.timeStamp
    f.lastAngle = angle
    if (wheel) {
      paint(`rotate(${f.angle}deg)`)
      tick(f.angle)
    } else if (deck) {
      paint(`translate(${clamp(dx,-.32,.32)*100}%,${clamp(dy,-.52,.24)*100}%) rotate(${dx*15}deg) rotateY(${clamp(Math.abs(dx)+Math.abs(dy)) * -68}deg)`)
    } else {
      toss(clamp(dx,-.32,.32)*100, clamp(dy,-.32,.32)*100, -21-dy*200, 28+dx*200)
    }
  }
  function tick(deg: number) {
    const k = Math.round(deg / 60)
    if (k !== flight.current.tick) fx.tick()
    flight.current.tick = k
  }
  function up(e: PointerEvent<HTMLButtonElement>) {
    if (flight.current.id !== e.pointerId) return
    flight.current.id = -1
    if (phase === 'awaiting') start()
  }
  function cancel(e: PointerEvent<HTMLButtonElement>) {
    if (flight.current.id !== e.pointerId) return
    flight.current = gesture()
    if (phase === 'awaiting') { paint(rest); toss(0,0,-21,28) }
  }

  useGameLoop(dt => {
    const f = flight.current
    const duration = (wheel ? FEEL.spinTime : deck ? FEEL.flipTime : FEEL.rollTime) * (s.phase === 'rolling' && s.turn && !s.local ? .7 : 1)
    f.time += dt
    const t = clamp(f.time/duration)
    const ease = 1 - (1-t)**3
    if (wheel) {
      const turns = 2 + Math.round(2 * f.speed)
      const end = (1 - value) * 60
      const offset = f.sign * ((f.sign*(end-f.angle)%360+360)%360 + turns*360)
      const angle = f.angle + offset * ease
      paint(`rotate(${angle}deg)`)
      tick(angle)
    } else if (deck) {
      const lift = Math.sin(Math.PI*t)
      paint(`translate(${f.dx * 30 * (1-t)}%,${-lift*16}%) rotateY(${-180 * smooth(t)}deg)`)
    } else {
      // Three impacts at decreasing heights. Reflect horizontally at the felt lip.
      const hop = (a: number, b: number) => { const u = clamp((t-a)/(b-a)); return 4*u*(1-u) }
      const height = 33*hop(0,.55) + 11*hop(.55,.84) + 3*hop(.84,1)
      const power = 1 + f.speed * .7
      const side = (f.dx < 0 ? -1 : 1) * power
      const x = reflect(clamp(f.dx,-.32,.32) + side*ease, .36) * 100 * (1-smooth((t-.72)/.28))
      const y = reflect(clamp(f.dy,-.32,.32) + (f.dy < 0 ? -.66 : .66)*ease, .36) * 100 * (1-t)
      const spinX = (f.dy > 0 ? -1 : 1) * (f.speed>.55 ? 1080 : 720)
      toss(x, y-height, lerp(-21-f.dy*200,spinX-rx,ease), lerp(28+f.dx*200,Math.sign(side)*720-ry,ease), Math.sin(t*2*Math.PI)*18)
    }
    if (t >= 1) settle()
  }, rolling)

  const pair = alt ? second ? ' gn-pair gn-second' : ' gn-pair' : ''
  return <div className={'gn-throw' + pair + (phase === 'awaiting' ? ' gn-ready' : '')}>
    <button ref={cup} className={'gn-cup gn-' + (wheel ? 'spinner' : deck ? 'deck' : 'die')}
      aria-pressed={alt ? true : undefined}
      aria-label={deck ? 'Cards' : wheel ? 'Spinner' : 'Die'} data-anchor={deck ? 'trip:table:deck' : wheel ? 'trip:table:spinner' : 'trip:table:die'}
      style={{ '--rest': rest } as CSSProperties}
      onPointerDown={down} onPointerMove={drag} onPointerUp={up} onPointerCancel={cancel} onLostPointerCapture={cancel}
      onClick={e => { if (phase === 'awaiting') { if (!e.detail) start() } else if (!rolling) nudge() }}>
      {wheel ? <>
        <Wheel/>
        <svg viewBox="-122 -122 244 244" className="gn-peg">
          <path d="M-17 -122Q0 -133 17 -122L5 -88Q0 -79 -5 -88Z" stroke="#58265c" fill="#ff4d7d" strokeWidth="5"/>
          {hand && !rolling ? <text y="15" textAnchor="middle" fontSize="50" fontWeight="700" fill="#5e2880">{value}</text> : <Star r={23}/>}
        </svg>
      </> : deck ? <Pack round={s}/> : <div className="gn-perspective"><canvas className="gn-cube" ref={die} width={440} height={440}/></div>}
      {alt && <Seal key={cardToken(alt)}/>}
      {s.local && <svg className="gn-owner" viewBox="-40 -40 80 80" aria-hidden="true">
        <circle r="35" fill="var(--current)" stroke="white" strokeWidth="6"/>
        {s.turn ? <Star r={24} fill="#fffaaa"/> : <Heart r={21} fill="white"/>}
      </svg>}
    </button>
    {phase === 'awaiting' && <Glove/>}
    {alt && <button className="gn-alt" aria-pressed={false} aria-label={`Swap for ${cardToken(alt)}`} onClick={() => { setSecond(!second); swap() }}><PlayingCard card={alt}/></button>}
  </div>
}
