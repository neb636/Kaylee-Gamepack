// Hungry Unicorns: four unicorns round a turning cake plate, everyone eating at once. She taps a treat and her unicorn
// stretches out and gobbles it (tapping the unicorn itself works too). Three courses pop out of the cake: berries, donuts
// that take two bites, then a rainbow star. Then what each one ate piles up on their heads, and the tallest tower wins.
// The rules and physics are rules/hungry.ts; the drawing is art/plate.ts.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { burst, clamp, sounds, useElementSize, useGameLoop, useTimers, type PuppetHandle } from '../../../../../../sdk'
import { ends } from '../../../../../ends'
import { HudButton } from '../../../../../kit/Hud'
import { L } from '../../../lines'
import { drawCount, drawCrumbs, drawPlate, FLAT, loadImages, project, R, ROW_Y, rowX, STAGE, type Crumb, type Images, type Look } from './art/plate'
import { Friend } from './art/Friends'
import { HUNGRY } from './feel'
import { COUSINS, NAMES, UNICORNS, cousinUnicorn, type CousinId, type TableParams, type UnicornColor } from './list'
import { chomp, COURSES, FULL, jiggle, OUT, SEATS, setPlate, step, winners, type Kind, type Plate, type Seat } from './rules/hungry'
import { fx } from './sounds'
import type { TableProps } from './TableUI'
import './hungry.css'

const COLOR: Record<Kind, string[]> = {
  strawberry: ['#F2405F', '#FF8CA0'], blueberry: ['#5B74E0', '#A9B7FF'], macaron: ['#8FE0C4', '#FFF6E6'], candy: ['#FF7A45', '#FFF3D6'],
  donut: ['#FF7FAE', '#E9A867'], bite: ['#FF7FAE', '#FFE2B8'], star: ['#FFD23F', '#FFF1A8'], bubble: ['#FFFFFF', '#FFFFFF'],
}
export const MANE: Record<UnicornColor, string> = { pink: '#F2689A', lavender: '#7E5CC9', mint: '#2BA392', sunny: '#F08A3C' }

/** A loss makes the cousins dreamier next time, a win wakes them up. Per visit. */
let ease = 0
const whole = (v: string | undefined, most: number) => clamp(Math.floor(Number(v)) || 0, 0, most)

/** What everyone had eaten, from a link and back into one. */
const eaten = ({ me, them, left, right }: TableParams) => ({
  me: whole(me, FULL), them: whole(them, FULL), left: left ? whole(left, FULL) : undefined, right: right ? whole(right, FULL) : undefined,
})
const checkpoint = (course: number, [me, them, left, right]: readonly number[]): TableParams => ({
  course: String(course), me: String(me), them: String(them), left: String(left), right: String(right),
})

/** Who sits where: her, the cousin she picked, then the other two; and everyone's own unicorn. */
function seating(vs: CousinId, piece: UnicornColor) {
  const cousins = [vs, ...COUSINS.filter((c) => c !== vs)]
  const coats = [piece, cousinUnicorn(vs, piece)]
  for (const c of cousins.slice(1)) {
    const own = cousinUnicorn(c, piece)
    coats.push(coats.includes(own) ? UNICORNS.find((u) => !coats.includes(u))! : own)
  }
  return { cousins, coats }
}

export function Hungry({ view, table }: TableProps) {
  const { vs, piece, local, params, round, portrait } = view
  const [plate] = useState<Plate>(() => setPlate({ course: clamp(whole(params.course, COURSES + 1), 1, COURSES + 1), ...eaten(params), two: local, ease, feel: HUNGRY }))
  const [{ cousins, coats }] = useState(() => seating(vs, piece))
  const [phase, setPhase] = useState<'playing' | 'counting' | 'finished'>(plate.phase === 'done' ? 'counting' : 'playing')
  const [scores, setScores] = useState<readonly number[]>(plate.phase === 'done' ? [0, 0, 0, 0] : [...plate.scores])
  const [course, setCourse] = useState(plate.course)
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const images = useRef<Images | null>(null)
  const friends = useRef<(PuppetHandle | null)[]>([])
  const crumbs = useRef<Crumb[]>([])
  const look = useRef<Look>({ coats, poked: [9, 9, 9, 9], cake: 9 })
  const count = useRef({ n: 0, wait: 0.9, shown: 0 })
  const combo = useRef({ n: 0, at: 0 })
  const crowned = useRef<Seat[]>([])
  const phaseNow = useRef(phase)
  phaseNow.current = phase
  const cheers = useRef(0)
  const timers = useTimers()
  const { width, height } = useElementSize(box)
  const tall = height > width
  const wide = tall ? STAGE.tall : STAGE.wide
  // Between the top bar and the screen's foot, whole.
  const scale = Math.min(width / wide, height / STAGE.high)

  useEffect(() => {
    let gone = false
    void loadImages().then((i) => { if (!gone) images.current = i })
    return () => { gone = true }
  }, [])

  // A link to here starts the course again with what everyone had then.
  const [from, setFrom] = useState<TableParams>(() => ({ ...params }))
  useLayoutEffect(() => {
    table.report(round, {
      phase, hint: phase === 'playing' ? L.games.howto.hungry : null, params: from,
      qa: {
        get me() { return plate.scores[0] }, get them() { return plate.scores[1] }, get scores() { return [...plate.scores] }, course,
        winner: phase === 'finished' ? (crowned.current.includes(0) ? 'kaylee' : 'cousin') : null,
        /** Where the treats are on the screen, for the robot's finger. */
        get treats() {
          const r = canvas.current?.getBoundingClientRect()
          if (!r) return []
          const k = r.width / wide
          return plate.treats.filter((t) => t.kind !== 'bubble' && t.z < 0.1).map((t) => {
            const [x, y] = project(t.x, t.y)
            return { kind: t.kind, y: t.y, at: [r.left + (wide / 2 + x) * k, r.top + (STAGE.midY + y) * k] }
          })
        },
      },
    })
  }, [table, round, phase, course, from, plate, wide])

  useEffect(() => {
    if (plate.phase !== 'done') timers.later(() => table.say(L.games.howto.hungry, 'hungry'), 500)
    else timers.later(() => table.say(L.games.most), 200)
  }, [plate, table, timers])

  const spray = (x: number, y: number, colors: readonly string[], n: number, shape: Crumb['shape'], speed = 260, size = 9) => {
    if (crumbs.current.length > 140) return
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2
      const v = speed * (0.4 + Math.random() * 0.8)
      crumbs.current.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.8 - speed * 0.6, t: 0, life: 0.45 + Math.random() * 0.4, size: size * (0.6 + Math.random() * 0.8), color: colors[i % colors.length], shape })
    }
  }

  function hear() {
    const events = plate.events.splice(0)
    let ate = false
    for (const e of events) {
      if (e.is === 'pop') {
        fx.popOut()
        if (look.current.cake > 0.35) look.current.cake = 0.02
        if (e.kind === 'star') {
          sounds.sparkle()
          table.say(L.games.star, 'star')
        }
      } else if (e.is === 'course') {
        if (e.course > 1) fx.pour()
        look.current.cake = 0
        setCourse(e.course)
        setFrom(checkpoint(e.course, plate.scores))
      } else if (e.is === 'chomp') {
        if (plate.people.includes(e.seat)) fx.stretch()
      } else if (e.is === 'far') {
        if (plate.people.includes(e.seat)) fx.boing()
      } else if (e.is === 'eat') {
        ate = true
        const mine = plate.people.includes(e.seat)
        const [x, y] = project(e.x, e.y, 0.1)
        spray(x, y, COLOR[e.kind], mine ? 9 : 5, 'crumb')
        if (mine) {
          // Bites that follow quickly climb the scale.
          const now = plate.still + performance.now() / 1000
          combo.current = { n: now - combo.current.at < 2.2 ? combo.current.n + 1 : 0, at: now }
          fx.munch(combo.current.n)
          if (combo.current.n > 1) spray(x, y, ['#FFD23F', '#FFFFFF', '#FF9CC0'], 4, combo.current.n % 2 ? 'star' : 'heart', 200, 12)
        } else fx.nibble()
        if (e.seat > 0 && Math.random() < 0.3) void friends.current[e.seat - 1]?.play('cheer')
        if (e.seat === 1 && !local && plate.course > 1) table.say(L.games.cousins[vs].munch, 'munch-' + vs)
      } else if (e.is === 'star') {
        fx.prize()
        const [x, y] = project(...OUT[e.seat].map((k) => k * 0.9) as [number, number], 0.3)
        spray(x, y, ['#FF6B9A', '#FFA552', '#FFE066', '#6FD9A8', '#6CC4F5', '#B08CF0'], 24, 'star', 420, 15)
      } else if (e.is === 'hiccup') {
        fx.hiccup()
        const [x, y] = project(OUT[e.seat][0] * 0.95, OUT[e.seat][1] * 0.95, 0.35)
        spray(x, y, ['#FFFFFF'], 7, 'bubble', 130, 15)
      } else if (e.is === 'clear') fx.burp()
      else if (e.is === 'done') begin()
    }
    if (ate) setScores([...plate.scores])
  }

  const begin = () => {
    setScores([0, 0, 0, 0])
    setFrom(checkpoint(COURSES + 1, plate.scores))
    setPhase('counting')
    fx.pour()
    table.say(L.games.most)
  }

  /** The towers climb together, one bite each at a time, till only the tallest is still going. */
  function pile(dt: number) {
    const c = count.current
    if ((c.wait -= dt) > 0) return
    const most = Math.max(...plate.scores)
    c.n = Math.min(most, c.n + dt * Math.max(6, most / 4.2))
    const now = Math.floor(c.n)
    if (now > c.shown) {
      c.shown = now
      sounds.note(Math.round((now / most) * 10))
      setScores(plate.scores.map((s) => Math.min(s, now)))
    }
    if (c.n >= most) finish()
  }
  function finish() {
    crowned.current = winners(plate.scores)
    const won = crowned.current.includes(0)
    ease = won ? Math.max(0, ease - 1) : ease + 1
    setScores([...plate.scores])
    setPhase('finished')
    ends.finished()
    fx.prize()
    for (const s of crowned.current) if (s) void friends.current[s - 1]?.play('cheer')
    if (won || local) {
      sounds.fanfare()
      burst(0.35, 0.5)
      timers.later(() => burst(0.66, 0.42), 360)
    } else sounds.correct()
    // Her cousin across the table has the last word, unless one of the others won.
    const lines = L.games.cousins[won ? vs : cousins[crowned.current[0] - 1]]
    table.say(won ? lines.lose : lines.win)
  }

  useGameLoop((dt, time) => {
    const el = canvas.current
    const img = images.current
    if (!el || !img || !scale) return
    const lk = look.current
    for (const s of SEATS) lk.poked[s] += dt
    lk.cake += dt
    if (phaseNow.current === 'playing') {
      step(plate, dt)
      hear()
    } else if (phaseNow.current === 'counting') pile(dt)
    for (const k of crumbs.current) {
      k.t += dt
      k.vy += (k.shape === 'bubble' ? -120 : 620) * dt
      k.x += k.vx * dt
      k.y += k.vy * dt
    }
    crumbs.current = crumbs.current.filter((k) => k.t < k.life)

    const dpr = Math.min(2, devicePixelRatio || 1)
    const [w, h] = [Math.round(wide * scale * dpr), Math.round(STAGE.high * scale * dpr)]
    if (el.width !== w || el.height !== h) (el.width = w), (el.height = h)
    const c = el.getContext('2d')!
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.clearRect(0, 0, w, h)
    c.setTransform(scale * dpr, 0, 0, scale * dpr, w / 2, STAGE.midY * scale * dpr)
    if (phaseNow.current === 'playing') drawPlate(c, img, plate, time, lk)
    else drawCount(c, img, plate, time, count.current.n, lk, tall, crowned.current)
    drawCrumbs(c, crumbs.current)
  })

  function poke(seat: Seat) {
    look.current.poked[seat] = 0
    fx.giggle()
    if (seat) void friends.current[seat - 1]?.play('wave')
    if (phaseNow.current === 'finished' && crowned.current.includes(seat)) {
      fx.prize()
      burst(0.5, 0.4)
      if (!seat) table.say([L.games.won, ...L.games.wonAgain][cheers.current++ % 3])
    }
  }
  function pokeCake() {
    jiggle(plate)
    look.current.cake = 0
    fx.boing()
  }

  /** A finger anywhere on the table, at once on the way down. Both hands and both players can tap together. */
  function down(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return
    const r = canvas.current!.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width - 0.5) * wide
    const y = ((e.clientY - r.top) / r.height) * STAGE.high - STAGE.midY
    if (phase !== 'playing') {
      const near = SEATS.reduce((a, b) => (Math.abs(rowX(a, tall) - x) < Math.abs(rowX(b, tall) - x) ? a : b))
      if (Math.abs(rowX(near, tall) - x) < 116 && y < ROW_Y + 90) poke(near)
      return
    }
    const [px, py] = [x / R, y / (R * FLAT)]
    const far = Math.hypot(px, py)
    if (far > 1.02) {
      // Off the plate: whoever sits there. Hers is always hungry.
      const seat = SEATS.reduce((a, b) => (px * OUT[a][0] + py * OUT[a][1] > px * OUT[b][0] + py * OUT[b][1] ? a : b))
      if (plate.people.includes(seat)) chomp(plate, seat)
      else if (far < 1.75) poke(seat)
      return
    }
    const cake = Math.abs(x) < 66 && y > -118 && y < 44
    if (cake && !plate.treats.some((t) => Math.hypot(t.x - px, t.y - py) < 0.11)) return pokeCake()
    chomp(plate, local && py < 0 ? 1 : 0, { x: px, y: py })
  }

  const spot = (x: number, y: number, size: number) => ({ left: `${50 + (x / wide) * 100}%`, top: `${((STAGE.midY + y) / STAGE.high) * 100}%`, width: `${(size / wide) * 100}%` })
  const badge = (s: Seat) => {
    if (phase !== 'playing') return spot(rowX(s, tall), ROW_Y + 118, 104)
    const size = tall ? 124 : 112
    return s === 0 ? spot(218, 376, size) : s === 1 ? spot(-212, -392, size) : spot(OUT[s][0] * (tall ? 386 : 452), tall ? 196 : 178, size)
  }
  const name = (s: Seat) => (s ? NAMES[cousins[s - 1]] : 'Me')
  return <div ref={box} className={'gn-hungry' + (phase === 'playing' ? '' : ' gn-counting')} data-phase={phase} data-course={course} onPointerDown={down}>
    <div className="gn-gingham"/>
    <div className="gn-stage" style={{ width: wide * scale, height: STAGE.high * scale, '--u': `${scale}px` } as CSSProperties}>
      <canvas ref={canvas} aria-hidden="true"/>
      {/* The canvas answers the finger; these are for a keyboard and VoiceOver. */}
      {SEATS.map((s) => {
        const [x, y] = phase === 'playing' ? project(OUT[s][0] * 1.24, OUT[s][1] * 1.24, 0.2) : [rowX(s, tall), ROW_Y - 40]
        return <button key={s} className="gn-spot" aria-label={s ? `${name(s)}'s unicorn` : 'My unicorn'} style={spot(x, y, 170)}
          onClick={(e) => { if (!e.detail) phase === 'playing' && plate.people.includes(s) ? chomp(plate, s) : poke(s) }}/>
      })}
      {phase === 'playing' && <button className="gn-spot" aria-label="Cake" style={spot(0, -34, 120)} onClick={(e) => { if (!e.detail) pokeCake() }}/>}
      {SEATS.map((s) => <div key={s} className={'gn-badge' + (s === 3 ? ' gn-lefty' : '') + (phase === 'finished' && crowned.current.includes(s) ? ' gn-top' : '')} style={{ ...badge(s), '--player': MANE[coats[s]] } as CSSProperties}>
        {s ? <Friend who={cousins[s - 1]} ref={(f) => { friends.current[s - 1] = f }}/> : <img alt="" src={portrait}/>}
        <b key={scores[s]}>{scores[s]}</b>
      </div>)}
    </div>
    {phase === 'finished' && <HudButton role="again" icon="again" size="lg" slot="bottom-right" label="Play again" pulse onClick={() => table.again()}/>}
  </div>
}
