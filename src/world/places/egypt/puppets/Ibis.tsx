// The ibis, the scribes' bird: a layered SVG puppet drawn by hand in the flat look (no outlines, round shapes, form from
// a base, a shade and a light tone), like Jamal. A white body whose edges are pale lavender, so he shows on cream, with
// soft dark plumes at the tail, a dark head and neck, a long curved beak and a gold-and-blue collar. He breathes,
// blinks, watches her finger, talks in his own voice (the beak opens) and can nod, wiggle, dance, cheer, peck and flap.
// His plumes and wing tips trail on springs, so they lag and settle.
import { forwardRef, useId, useRef, type CSSProperties } from 'react'
import { bell, clamp, setT, show, smooth, span, spring, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'

export interface IbisProps {
  height?: string
  style?: CSSProperties
  flip?: boolean
  onTap?: () => void
}

const WHITE = '#FFFDF9'
const FEATHER = '#F4EEFC'
const SHADE = '#D8C9EE'
const SHADE_DEEP = '#C3B0E0'
const DARK = '#4C3A4D'
const DARK_LIGHT = '#6D5870'
const DARK_SHADE = '#3B2B3F'
const BEAK = '#6B5670'
const BEAK_LIGHT = '#8D7792'
const BEAK_DARK = '#554158'
const GOLD = '#FFC83D'
const GOLD_DARK = '#EFA52B'
const LAPIS = '#7FA6F0'
const LAPIS_DARK = '#5F86D8'
const MINT = '#8FE3C8'
const MINT_DARK = '#6CCDB0'
const BLUSH = '#FF9DB0'
const line = (w: number, color: string) => ({ fill: 'none', stroke: color, strokeWidth: w, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const })

const BODY = 'M302 292 C304 342 262 374 204 374 C150 374 108 350 98 314 C90 286 106 260 134 247 C166 232 214 228 250 238 C284 248 301 266 302 292 Z'
const WING = 'M272 276 C268 246 226 240 190 250 C154 260 124 286 108 318 C142 334 196 336 234 322 C262 312 276 298 272 276 Z'
const NECK = 'M232 262 C230 236 242 212 260 196 C270 186 273 174 271 150 L305 150 C308 178 302 200 289 215 C276 230 274 246 277 262 C276 292 234 292 232 262 Z'

export const IBIS_ACTIONS = { nod: 0.8, wiggle: 0.6, dance: 1.8, cheer: 1.1, peck: 0.7, flap: 0.9 }

type Part = 'root' | 'shadow' | 'neck' | 'head' | 'jaw' | 'wing' | 'tail' | 'legL' | 'legR' | 'eye' | 'open' | 'pupil' | 'happy' | 'blush' | 'inside'

/** The ibis. Actions: nod, wiggle, dance, cheer, peck, flap. Voice: ibis. */
export const Ibis = forwardRef<PuppetHandle, IbisProps>(function Ibis({ height, style, flip, onTap }, ref) {
  const st = useRef({ neck: 0, lift: 0, tail: spring(120, 7), wing: spring(200, 11) }).current
  const id = useId().replace(/:/g, '')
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
        happy = true
      } else if (act === 'flap' || act === 'cheer') {
        const flaps = act === 'cheer' ? 5 : 3
        wing = (0.5 + 0.5 * Math.sin(q * Math.PI * 2 * flaps - Math.PI / 2)) * 55 * env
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
        wing = (0.5 + 0.5 * Math.sin(beat)) * 35 * env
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
      setT(p.wing, `rotate(${wingTrail} 246 262)`)
      setT(p.tail, `rotate(${tail} 140 278)`)
      setT(p.legL, `rotate(${legL} 186 360)`)
      setT(p.legR, `rotate(${legR} 226 360)`)

      const shut = Math.max(closed, 1 - f.blink)
      setT(p.eye, `translate(302 106) scale(1 ${happy ? 1 : Math.max(0.08, 1 - shut)})`)
      show(p.open, !happy)
      show(p.happy, happy)
      setT(p.pupil, `translate(${look.x * 3} ${look.y * 3})`)
      setT(p.blush, `translate(312 146) scale(${happy ? 1.2 : 1})`)
    },
  })

  // A slim leg that bends backwards at the ankle, with a feathery thigh and three toes spread on the ground.
  const leg = (s: 'L' | 'R') => {
    const [hipX, kneeX, footX] = s === 'L' ? [186, 182, 170] : [226, 230, 236]
    const far = s === 'L'
    const color = far ? DARK_SHADE : DARK
    return (
      <g ref={part(far ? 'legL' : 'legR')}>
        <path {...line(11, color)} d={`M${footX} 455 L${footX + 25} 462 M${footX} 455 L${footX - 21} 462 M${footX} 455 L${footX + 5} 465`} />
        <path {...line(12, color)} d={`M${hipX} 360 L${kneeX} 412 L${footX} 456`} />
        <circle fill={color} cx={kneeX} cy="412" r="8.5" />
        {!far && <path {...line(3.5, DARK_LIGHT)} d={`M${kneeX - 3} 396 L${kneeX - 3} 411 L${footX - 3} 442`} />}
        <path fill={far ? SHADE_DEEP : SHADE} d={`M${hipX - 23} 350 C${hipX - 21} 376 ${hipX - 12} 391 ${hipX - 1} 393 C${hipX + 11} 391 ${hipX + 20} 376 ${hipX + 22} 350 Z`} />
      </g>
    )
  }

  // The soft dark plumes that drape over his tail, the far ones darker
  const tail = (
    <g ref={part('tail')}>
      <path fill={DARK_SHADE} d="M128 276 C108 306 102 332 112 356 C134 350 150 322 160 290 Z" />
      <path fill={DARK} d="M122 262 C92 288 76 318 78 350 C108 346 134 316 150 284 Z" />
      <path fill={DARK_LIGHT} d="M136 252 C98 258 66 288 52 328 C88 330 124 306 150 276 Z" />
      <path fill={DARK} d="M142 262 C108 272 78 296 52 328 C88 330 124 306 150 276 Z" />
    </g>
  )

  const body = (
    <g>
      <path fill={FEATHER} d={BODY} />
      <g clipPath={`url(#${id}-body)`}>
        {/* his shaded belly and chest, away from the light */}
        <path fill={SHADE} d="M90 324 C136 366 216 368 258 340 C282 322 290 296 286 250 H320 V390 H90 Z" />
      </g>
    </g>
  )

  const wing = (
    <g ref={part('wing')}>
      <path fill={WHITE} d={WING} />
      <g clipPath={`url(#${id}-wing)`}>
        <path fill={SHADE} d="M150 325 C200 330 254 316 262 270 L290 260 V345 H150 Z" />
        {/* dark feather tips at the back */}
        <path fill={DARK} d="M156 250 C150 266 152 280 162 286 C154 294 156 306 168 310 C162 318 164 328 172 340 H90 V250 Z" />
        <path fill={DARK_LIGHT} d="M156 250 C151 262 151 270 154 277 C138 288 122 302 108 318 L90 300 V250 Z" />
      </g>
      {/* rows of feathers in the shade tone */}
      <path {...line(4.5, SHADE)} d="M240 300 q-9 10 -20 5 q-9 10 -20 5 q-8 8 -17 4 M238 278 q-9 10 -20 5 q-9 10 -20 5" />
    </g>
  )

  const neck = (
    <g ref={part('neck')}>
      <path fill={DARK} d={NECK} />
      <g clipPath={`url(#${id}-neck)`}>
        <path fill={DARK_SHADE} d="M312 150 C296 196 262 214 262 296 H330 V150 Z" />
        {/* his head's shade */}
        <circle fill={DARK_SHADE} cx="290" cy="130" r="51" />
      </g>
      <path {...line(5, DARK_LIGHT)} d="M242 242 C244 226 252 212 262 203" />
      <g ref={part('head')}>
        {/* the lower half of his beak opens when he talks; the inside is pink */}
        <path ref={part('inside')} fill="#E06A86" d="M330 116 C354 126 372 148 380 176 L364 160 L332 140 Z" />
        <g ref={part('jaw')}>
          <path fill={BEAK_DARK} d="M322 118 C352 126 374 152 385 188 C386 195 380 197 376 191 C364 166 348 150 322 148 Z" />
        </g>
        <path fill={BEAK} d="M322 88 C366 98 394 138 400 200 C401 211 390 213 387 204 C378 164 358 136 322 130 Z" />
        <path {...line(5, BEAK_LIGHT)} d="M344 107 C364 119 378 140 385 166" />
        <circle fill={DARK} cx="290" cy="116" r="50" />
        <g clipPath={`url(#${id}-head)`}>
          <path fill={DARK_SHADE} d="M330 70 C340 120 322 152 246 146 L240 180 H350 V70 Z" />
          <ellipse fill={DARK_LIGHT} cx="264" cy="86" rx="19" ry="9" transform="rotate(-42 264 86)" />
        </g>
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
      </g>
    </g>
  )

  // His collar of gold, blue and mint beads, like the scribes wore. The back of the ring goes behind his neck.
  const collarBack = (
    <g>
      <path fill={SHADE_DEEP} d="M222 256 C226 299 279 306 290 262 Z" />
      <ellipse fill={GOLD_DARK} cx="255" cy="250" rx="34" ry="17" transform="rotate(10 255 250)" />
    </g>
  )
  const collar = (
    <g>
      <path fill={GOLD} d="M221 242 C220 296 284 304 289 254 C282 272 230 268 221 242 Z" />
      <path fill={GOLD_DARK} d="M289 254 C287 278 272 288 256 287 C266 282 272 274 274 266 C281 263 286 260 289 254 Z" />
      <path {...line(6, LAPIS)} strokeDasharray="0.1 9.5" d="M228 261 C236 282 268 286 281 268" />
      <path {...line(6, LAPIS_DARK)} strokeDasharray="0.1 9.5" d="M281 268 C278 272 275 275 271 277" />
      <circle cx="254" cy="293" r="9.5" fill={MINT_DARK} />
      <circle cx="252.5" cy="291.5" r="7" fill={MINT} />
    </g>
  )

  return (
    <svg ref={svg} viewBox="0 0 400 480" onClick={onTap} role={onTap ? 'button' : undefined} aria-label="The ibis" style={{ height, aspectRatio: '400 / 480', overflow: 'visible', display: 'block', transform: flip ? 'scaleX(-1)' : undefined, ...style }}>
      <defs>
        <clipPath id={`${id}-body`}>
          <path d={BODY} />
        </clipPath>
        <clipPath id={`${id}-wing`}>
          <path d={WING} />
        </clipPath>
        <clipPath id={`${id}-neck`}>
          <path d={NECK} />
        </clipPath>
        <clipPath id={`${id}-head`}>
          <circle cx="290" cy="116" r="50" />
        </clipPath>
      </defs>
      <ellipse ref={part('shadow')} rx="100" ry="11" fill="#6B3A2A" opacity="0.18" />
      <g ref={part('root')}>
        {leg('L')}
        {leg('R')}
        {tail}
        {body}
        {wing}
        {collarBack}
        {neck}
        {collar}
      </g>
    </svg>
  )
})
