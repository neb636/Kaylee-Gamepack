// The ibis, the scribes' bird: a layered SVG puppet drawn by hand in the Nile's look (one bold ink line, round shapes,
// a base, a shade and a light tone), like Miu and the hippo. A white body with soft dark plumes at the tail, a dark
// head and neck, a long curved beak and a gold-and-blue collar. He breathes, blinks, watches her finger, talks in his
// own voice (the beak opens) and can nod, wiggle, dance, cheer, peck and flap. His plumes and wing tips trail on
// springs, so they lag and settle.
import { forwardRef, useRef, type CSSProperties } from 'react'
import { bell, clamp, setT, show, smooth, span, spring, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { INK, inkStyle, useInk } from '../../../kit/ink'

export interface IbisProps {
  height?: string
  style?: CSSProperties
  flip?: boolean
  onTap?: () => void
}

const WHITE = '#FFFDF9'
const SHADE = '#E9DFF4'
const DARK = '#4C3A4D'
const DARK_LIGHT = '#6D5870'
const BEAK = '#4A3848'
const BEAK_LIGHT = '#78637A'
const GOLD = '#FFC83D'
const LAPIS = '#7FA6F0'
const MINT = '#8FE3C8'
const BLUSH = '#FF9DB0'
// The hippo's and Miu's line: 6 units of ink around every part.
const { inkPass, line } = inkStyle(INK, 6, 0.75)

export const IBIS_ACTIONS = { nod: 0.8, wiggle: 0.6, dance: 1.8, cheer: 1.1, peck: 0.7, flap: 0.9 }

type Part = 'root' | 'shadow' | 'neck' | 'head' | 'jaw' | 'wing' | 'tail' | 'legL' | 'legR' | 'eye' | 'open' | 'pupil' | 'happy' | 'blush' | 'inside'

/** The ibis. Actions: nod, wiggle, dance, cheer, peck, flap. Voice: ibis. */
export const Ibis = forwardRef<PuppetHandle, IbisProps>(function Ibis({ height, style, flip, onTap }, ref) {
  const st = useRef({ neck: 0, lift: 0, tail: spring(120, 7), wing: spring(200, 11) }).current
  const ink = useInk<Part>()
  const { svg, part } = usePuppet<Part>(ref, {
    voice: 'ibis',
    actions: IBIS_ACTIONS,
    eyes: [302, 106],
    frame: (f, p) => {
      const { t, dt, look } = f
      const q = f.p
      const act = f.action
      const env = smooth(span(q, 0, 0.15)) * (1 - smooth(span(q, 0.85, 1)))

      const breath = Math.sin(t * 2.2)
      let sx = 1 - breath * 0.006
      let sy = 1 + breath * 0.012
      let lift = 0
      let rot = 0
      // The neck sways a little all the time, like a bird listening.
      let neck = Math.sin(t * 0.9) * 2.5 + look.y * 3
      let head = Math.sin(t * 1.3 + 1) * 3 + look.x * 4
      let wing = 0
      let legL = 0
      let legR = 0
      let happy = false
      let closed = 0
      let jaw = f.mouth * 16

      if (act === 'nod') {
        // Two deep, pleased bows: "yes, that's the one".
        const bow = Math.abs(Math.sin(q * Math.PI * 2)) * env
        neck += bow * 22
        head += bow * 10
        happy = q > 0.15 && q < 0.85
      } else if (act === 'peck') {
        const down = bell(span(q, 0.05, 0.55))
        neck += down * 34
        head += down * 22
        jaw = Math.max(jaw, bell(span(q, 0.3, 0.5)) * 14)
        sy *= 1 - down * 0.03
      } else if (act === 'wiggle') {
        const w = wobble(q, 3)
        sx *= 1 + 0.07 * w
        sy *= 1 - 0.07 * w
        rot += w * 5
        head -= w * 10
        closed = 0.6 * env
      } else if (act === 'flap' || act === 'cheer') {
        const flaps = act === 'cheer' ? 5 : 3
        wing = -(0.5 + 0.5 * Math.sin(q * Math.PI * 2 * flaps - Math.PI / 2)) * 70 * env
        if (act === 'cheer') {
          const crouch = bell(span(q, 0, 0.2))
          const air = bell(span(q, 0.2, 0.7))
          lift = air * 60
          sy *= 1 - crouch * 0.1 + air * 0.06
          sx *= 1 + crouch * 0.08
          legL = air * -14
          legR = air * 10
          neck -= air * 10
          happy = true
          jaw = Math.max(jaw, 10 * env)
        }
      } else if (act === 'dance') {
        const beat = q * Math.PI * 8
        lift = Math.abs(Math.sin(beat)) * 26 * env
        rot = Math.sin(beat / 2) * 6 * env
        wing = -(0.5 + 0.5 * Math.sin(beat)) * 40 * env
        neck += Math.sin(beat / 2 + 0.8) * 12 * env
        head += Math.sin(beat) * 8 * env
        legL = Math.sin(beat / 2) * 14 * env
        legR = -Math.sin(beat / 2) * 14 * env
        happy = true
        jaw = Math.max(jaw, 6 * env)
      }
      // Talking: little bobs of the head.
      head += Math.sin(t * 11) * f.mouth * 4

      // The plumes and the wing tips trail behind the body's moves.
      const liftVel = (lift - st.lift) / Math.max(dt, 0.001)
      st.lift = lift
      const neckVel = (neck - st.neck) / Math.max(dt, 0.001)
      st.neck = neck
      const tail = st.tail.step(clamp(liftVel * 0.06 + Math.sin(t * 1.4) * 2, -18, 18), dt)
      const wingTrail = st.wing.step(wing + clamp(-neckVel * 0.02, -6, 6), dt)

      setT(p.root, `translate(0 ${-lift}) rotate(${rot} 210 466) translate(210 466) scale(${sx} ${sy}) translate(-210 -466)`)
      setT(p.shadow, `translate(206 466) scale(${1 - Math.min(0.5, lift / 220)})`)
      setT(p.neck, `rotate(${neck} 254 264)`)
      setT(p.head, `rotate(${head} 288 150)`)
      setT(p.jaw, `rotate(${clamp(jaw, 0, 18)} 330 132)`)
      show(p.inside, jaw > 1.5)
      setT(p.wing, `rotate(${wingTrail} 252 266)`)
      setT(p.tail, `rotate(${tail} 140 278)`)
      setT(p.legL, `rotate(${legL} 186 360)`)
      setT(p.legR, `rotate(${legR} 226 360)`)

      const shut = Math.max(closed, 1 - f.blink)
      setT(p.eye, `translate(302 106) scale(1 ${happy ? 1 : Math.max(0.08, 1 - shut)})`)
      show(p.open, !happy)
      show(p.happy, happy)
      setT(p.pupil, `translate(${look.x * 3} ${look.y * 3})`)
      setT(p.blush, `translate(312 146) scale(${happy ? 1.2 : 1})`)
      ink.sync(p)
    },
  })

  const r = (name: Part, pass: boolean) => (pass ? ink.twin(name) : part(name))

  // A long thin leg that bends backwards at the ankle, and three toes spread on the ground.
  const leg = (s: 'L' | 'R', pass: boolean) => {
    const [hipX, kneeX, footX] = s === 'L' ? [186, 182, 170] : [226, 230, 236]
    const d = `M${hipX} 360 L${kneeX} 412 L${footX} 460 M${footX} 460 L${footX + 26} 464 M${footX} 460 L${footX - 22} 464 M${footX} 460 L${footX + 6} 468`
    return (
      <g ref={r(s === 'L' ? 'legL' : 'legR', pass)} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={d} stroke={pass ? INK : DARK} strokeWidth={pass ? 19 : 7} />
      </g>
    )
  }

  const tail = (pass: boolean) => (
    <g ref={r('tail', pass)}>
      {/* the soft dark plumes that drape over his tail */}
      <path fill={DARK} d="M146 262 C110 262 80 286 62 330 C76 326 86 332 86 344 C98 332 112 336 116 352 C124 336 136 332 148 342 C150 314 158 294 172 282Z" />
      {!pass && <path {...line(4, DARK_LIGHT)} d="M130 274 C108 284 92 302 80 322" />}
    </g>
  )

  const body = (pass: boolean) => (
    <g>
      <path fill={WHITE} d="M300 290 C304 342 262 372 204 372 C150 372 110 350 98 314 C90 290 104 262 132 248 C164 232 214 228 250 238 C282 248 298 266 300 290Z" />
      {!pass && (
        <>
          {/* his shaded belly, away from the light */}
          <path fill={SHADE} d="M299 306 C290 346 254 372 204 372 C158 372 122 354 106 330 C150 352 222 354 262 336 C280 328 292 318 299 306Z" />
          {/* a soft highlight on his back */}
          <path fill="#FFFFFF" d="M140 254 C170 240 206 236 234 240 C204 244 178 252 154 266Z" />
        </>
      )}
    </g>
  )

  const wing = (pass: boolean) => (
    <g ref={r('wing', pass)}>
      <path fill={WHITE} d="M268 274 C260 250 224 244 190 252 C156 262 128 286 116 314 C146 328 196 332 234 320 C260 310 274 294 268 274Z" />
      {/* dark feather tips at the back */}
      <path fill={DARK} d="M150 282 C134 292 122 302 116 314 C130 322 146 326 164 328 C156 318 156 310 162 304 C154 300 150 292 150 282Z" />
      {!pass && (
        <>
          {/* rows of feathers in the shade tone */}
          <path fill="none" stroke={SHADE} strokeWidth="5" strokeLinecap="round" d="M246 296 q-9 10 -20 6 q-9 10 -20 6 q-9 10 -20 6 M252 276 q-9 10 -20 6 q-9 10 -20 6" />
          <path fill="#FFFFFF" d="M196 256 C220 250 244 254 256 264 C236 262 216 262 196 266Z" />
        </>
      )}
    </g>
  )

  const neck = (pass: boolean) => (
    <g ref={r('neck', pass)}>
      <path fill={DARK} d="M238 270 C232 238 244 212 262 196 C272 186 276 174 274 160 L300 160 C304 180 298 200 286 214 C272 230 266 248 270 272Z" />
      {!pass && <path {...line(4, DARK_LIGHT)} d="M250 240 C252 222 260 208 272 196" />}
      <g ref={r('head', pass)}>
        {/* the lower half of his beak opens when he talks; the inside is pink */}
        {!pass && <path ref={part('inside')} fill="#E06A86" d="M334 118 C350 130 360 144 366 160 L336 136Z" />}
        <g ref={r('jaw', pass)}>
          <path fill={BEAK} d="M330 124 C352 134 368 158 378 198 C380 206 373 209 369 202 C360 172 346 150 326 140Z" />
        </g>
        <path fill={BEAK} d="M328 98 C362 106 386 140 396 198 C398 208 390 212 386 204 C376 162 356 134 328 128Z" />
        {!pass && <path {...line(4, BEAK_LIGHT)} d="M342 110 C362 122 376 146 384 176" />}
        <circle fill={DARK} cx="290" cy="116" r="50" />
        {!pass && (
          <>
            <path fill={DARK_LIGHT} d="M254 94 C262 80 278 72 294 72 C278 80 268 90 262 104Z" />
            <ellipse ref={part('blush')} fill={BLUSH} opacity="0.85" rx="13" ry="8" transform="translate(312 146)" />
            <g ref={part('eye')} transform="translate(302 106)">
              <g ref={part('open')}>
                <ellipse fill="#FFFFFF" rx="19" ry="22" />
                <ellipse fill="#24161E" cx="2" cy="1" rx="14" ry="17" />
                <g ref={part('pupil')}>
                  <circle fill="#fff" cx="-3" cy="-6" r="5.5" />
                  <circle fill="#fff" cx="6.5" cy="6.5" r="2.4" />
                </g>
              </g>
              <path ref={part('happy')} {...line(5, '#FFFFFF')} d="M-16 5 Q0 -15 16 5" style={{ display: 'none' }} />
            </g>
          </>
        )}
      </g>
    </g>
  )

  // His collar of gold, blue and mint beads, like the scribes wore.
  const collar = (
    <g>
      <path d="M234 246 C242 272 268 274 280 250" fill="none" stroke={INK} strokeWidth="26" strokeLinecap="round" />
      <path d="M234 246 C242 272 268 274 280 250" fill="none" stroke={GOLD} strokeWidth="15" strokeLinecap="round" />
      <path d="M238 254 C246 266 264 268 274 256" fill="none" stroke={LAPIS} strokeWidth="5.5" strokeLinecap="round" strokeDasharray="0.1 9" />
      <circle cx="258" cy="282" r="9" fill={MINT} stroke={INK} strokeWidth="5" />
    </g>
  )

  return (
    <svg ref={svg} viewBox="0 0 400 480" onClick={onTap} role={onTap ? 'button' : undefined} aria-label="The ibis" style={{ height, aspectRatio: '400 / 480', overflow: 'visible', display: 'block', transform: flip ? 'scaleX(-1)' : undefined, ...style }}>
      <ellipse ref={part('shadow')} rx="100" ry="11" fill="#6B3A2A" opacity="0.18" />
      <g ref={part('root')} strokeLinejoin="round">
        {leg('L', true)}
        {leg('L', false)}
        {leg('R', true)}
        {leg('R', false)}
        <g {...inkPass()}>{neck(true)}</g>
        {neck(false)}
        <g {...inkPass()}>
          {tail(true)}
          {body(true)}
        </g>
        {tail(false)}
        {body(false)}
        <g {...inkPass()}>{wing(true)}</g>
        {wing(false)}
        {collar}
      </g>
    </svg>
  )
})

