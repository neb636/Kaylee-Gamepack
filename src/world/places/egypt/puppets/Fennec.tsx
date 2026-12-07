// The fennec fox pup: a layered SVG puppet, drawn by hand in Miu's and the hippo's look (one bold ink line around each
// group, a sandy base, a cream tone, big dark eyes with two highlights). She is all ears and fluff: two huge round ears
// with soft cream tufts, a wide little face with fluffy cheeks, a bushy dark-tipped tail. The ears sit on springs,
// swivel toward her finger, flick now and then and flop when she lands. She breathes, blinks, talks in her own voice,
// and can jump, cheer, dance, wiggle, nod and perk up.
import { forwardRef, useId, useRef, type CSSProperties } from 'react'
import { bell, clamp, lerp, setA, setT, show, smooth, span, spring, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { INK, inkStyle, useInk } from '../../../kit/ink'

export interface FennecProps {
  height?: string
  style?: CSSProperties
  flip?: boolean
  onTap?: () => void
}

const FUR = '#F8D09C'
const FUR_SHADE = '#EDBB80'
const CREAM = '#FFF3E0'
const INNER = '#FFB3C4'
const INNER_SHADE = '#F796AE'
const TIP = '#9A6650'
const BLUSH = '#FF9DB0'
const EYE = '#2E1C1A'
// Miu's line: 6 units of ink around every group.
const { inkPass, line } = inkStyle(INK, 6, 0.75)
/** The outlines that get drawn twice (ink, then fill) or clip what is painted inside them. Ears are drawn on the left
 *  and mirrored. */
const EAR = 'M100 252 C58 216 12 142 12 72 C11 42 34 26 58 36 C112 58 162 110 188 178 Z'
const HEAD =
  'M200 162 C262 162 314 196 320 248 C322 258 334 266 346 268 C338 276 330 282 324 286 C330 292 336 296 342 298 C328 306 316 310 306 312 C282 336 244 346 200 346 C156 346 118 336 94 312 C84 310 72 306 58 298 C64 296 70 292 76 286 C70 282 62 276 54 268 C66 266 78 258 80 248 C86 196 138 162 200 162Z'
const TAIL = 'M246 456 C300 474 374 454 382 392 C386 354 372 324 348 302 C346 326 338 338 328 346 C338 372 328 402 298 412 C278 418 260 420 246 424 Z'

export const FENNEC_ACTIONS = { jump: 0.75, cheer: 1.1, dance: 1.6, wiggle: 0.6, nod: 0.6, perk: 0.9 }

type Part = 'root' | 'shadow' | 'head' | 'earL' | 'earR' | 'tail' | 'armL' | 'armR' | 'eyeL' | 'eyeR' | 'openL' | 'openR' | 'pupilL' | 'pupilR' | 'happyL' | 'happyR' | 'mouth' | 'tongue' | 'smile' | 'blushL' | 'blushR'

/** The fennec fox pup. Actions: jump, cheer, dance, wiggle, nod, perk. Voice: fennec. */
export const Fennec = forwardRef<PuppetHandle, FennecProps>(function Fennec({ height, style, flip, onTap }, ref) {
  const id = useId()
  const st = useRef({ headRot: 0, lift: 0, earL: spring(110, 7), earR: spring(110, 7), tail: spring(80, 6), flick: 0, flickSide: 1, nextFlick: 1.8 }).current
  const ink = useInk<Part>()
  const { svg, part } = usePuppet<Part>(ref, {
    voice: 'fennec',
    actions: FENNEC_ACTIONS,
    eyes: [200, 256],
    frame: (f, p) => {
      const { t, dt, look } = f
      const q = f.p
      const act = f.action
      const env = smooth(span(q, 0, 0.15)) * (1 - smooth(span(q, 0.85, 1)))

      const breath = Math.sin(t * 2.6)
      let sx = 1 - breath * 0.008
      let sy = 1 + breath * 0.014
      let lift = 0
      let rot = 0
      let headRot = Math.sin(t * 1.3) * 2 + look.x * 5
      let headY = 0
      let armL = 6
      let armR = -6
      let happy = false
      let mouth = f.mouth
      let tailWag = Math.sin(t * 1.8) * 12
      let blush = 1
      // How far the ears lean out (+) or stand up tall (-), on top of their springs.
      let spread = look.x * 0
      let earTurn = look.x * 8

      if (act === 'jump' || act === 'cheer') {
        const crouch = bell(span(q, 0, 0.22))
        const air = bell(span(q, 0.22, 0.7))
        const land = wobble(span(q, 0.7, 1), 2)
        sx *= 1 + crouch * 0.13 - air * 0.08 + land * 0.1
        sy *= 1 - crouch * 0.15 + air * 0.12 - land * 0.12
        lift = air * (act === 'jump' ? 80 : 60)
        headY += crouch * 8
        if (act === 'cheer') {
          armL = lerp(6, 150, env) + Math.sin(q * Math.PI * 8) * 10 * env
          armR = lerp(-6, -150, env) - Math.sin(q * Math.PI * 8) * 10 * env
          blush = 1 + 0.3 * env
        }
        happy = air > 0.2 || act === 'cheer'
        mouth = Math.max(mouth, 0.55 * env)
        tailWag += air * 34
      } else if (act === 'dance') {
        const beat = q * Math.PI * 8
        rot = Math.sin(beat / 2) * 9 * bell(q)
        lift = Math.abs(Math.sin(beat)) * 20 * env
        armL = lerp(armL, 120 + Math.sin(beat) * 30, env)
        armR = lerp(armR, -120 + Math.sin(beat + Math.PI) * 30, env)
        headRot += Math.sin(beat / 2 + 0.6) * 7 * env
        happy = true
        mouth = Math.max(mouth, 0.4 * env)
        tailWag = Math.sin(beat) * 32
      } else if (act === 'wiggle') {
        const w = wobble(q, 3)
        sx *= 1 + 0.08 * w
        sy *= 1 - 0.08 * w
        rot += w * 6
        happy = true
        mouth = Math.max(mouth, 0.35 * env)
      } else if (act === 'nod') {
        headY += bell(q) * 12
        headRot += Math.sin(q * Math.PI * 2) * 3
        happy = true
      } else if (act === 'perk') {
        // Ears shoot up tall, eyes wide, a little hop of interest.
        spread -= 16 * env
        headY -= 8 * env
        sy *= 1 + 0.04 * env
        mouth = Math.max(mouth, 0.25 * env)
        tailWag += 20 * env
      }
      // Talking: little head bobs.
      headRot += Math.sin(t * 11) * f.mouth * 3
      headY -= f.mouth * 3

      // Every couple of seconds one big ear flicks.
      if (t > st.nextFlick) {
        st.flick = t
        st.flickSide = Math.random() < 0.5 ? -1 : 1
        st.nextFlick = t + 2 + Math.random() * 3.5
      }
      const flick = t - st.flick < 0.3 ? Math.sin(((t - st.flick) / 0.3) * Math.PI) * 14 : 0

      const vel = (headRot - st.headRot) / Math.max(dt, 0.001)
      st.headRot = headRot
      const liftVel = (lift - st.lift) / Math.max(dt, 0.001)
      st.lift = lift
      // Big ears lag a lot: they swing against the head's turn and flop out when she drops.
      const swing = clamp(-vel * 0.06, -22, 22)
      const flop = clamp(-liftVel * 0.04, -22, 22)
      const earL = st.earL.step(swing + earTurn - flop - spread - (st.flickSide < 0 ? flick : 0), dt)
      const earR = st.earR.step(swing + earTurn + flop + spread + (st.flickSide > 0 ? flick : 0), dt)
      const tail = st.tail.step(tailWag + clamp(-liftVel * 0.08, -30, 30), dt)

      setT(p.root, `translate(0 ${-lift}) rotate(${rot} 200 470) translate(200 470) scale(${sx} ${sy}) translate(-200 -470)`)
      setT(p.shadow, `translate(200 474) scale(${1 - Math.min(0.5, lift / 250)})`)
      setT(p.head, `translate(0 ${headY}) rotate(${headRot} 200 310)`)
      setT(p.earL, `rotate(${earL} 146 206)`)
      setT(p.earR, `rotate(${earR} 254 206)`)
      setT(p.tail, `rotate(${tail} 258 440)`)
      setT(p.armL, `translate(170 366) rotate(${armL})`)
      setT(p.armR, `translate(230 366) rotate(${armR})`)
      setT(p.blushL, `translate(110 298) scale(${blush})`)
      setT(p.blushR, `translate(290 298) scale(${blush})`)

      const shut = 1 - f.blink
      const wide = act === 'perk' ? 1 + 0.12 * env : 1
      for (const [eye, open, arc, pupil, x] of [
        [p.eyeL, p.openL, p.happyL, p.pupilL, 150],
        [p.eyeR, p.openR, p.happyR, p.pupilR, 250],
      ] as const) {
        setT(eye, `translate(${x} 256) scale(${wide} ${happy ? 1 : Math.max(0.08, 1 - shut) * wide})`)
        show(open, !happy)
        show(arc, happy)
        setT(pupil, `translate(${look.x * 4} ${look.y * 4})`)
      }

      const m = Math.min(1, mouth)
      if (m > 0.06) {
        const w = 12 + m * 5
        const y = 306
        setA(p.mouth, 'd', `M${200 - w} ${y} Q200 ${y - 4 - m * 2} ${200 + w} ${y} Q${200 + w * 0.8} ${y + 22 * m} 200 ${y + 2 + 22 * m} Q${200 - w * 0.8} ${y + 22 * m} ${200 - w} ${y}Z`)
        setA(p.tongue, 'd', m > 0.25 ? `M191 ${y + 18 * m} Q200 ${y - 10 + 12 * m} 209 ${y + 18 * m} Q205 ${y + 2 + 20 * m} 200 ${y + 2 + 20 * m} Q195 ${y + 2 + 20 * m} 191 ${y + 18 * m}Z` : '')
      } else {
        setA(p.mouth, 'd', '')
        setA(p.tongue, 'd', '')
      }
      show(p.smile, m <= 0.06)
      ink.sync(p)
    },
  })

  const r = (name: Part, pass: boolean) => (pass ? ink.twin(name) : part(name))

  const lower = (pass: boolean) => (
    <>
      <g ref={r('tail', pass)}>
        <path fill={FUR} d={TAIL} />
        {/* the dark tip, with a fluffy edge */}
        {!pass && <path clipPath={`url(#${id}tail)`} fill={TIP} d="M300 290 H400 V404 L384 388 L372 404 L360 386 L346 400 L336 382 L322 392 Z" />}
      </g>
      <path fill={FUR} d="M200 322 C244 322 276 366 280 414 C284 452 250 470 200 470 C150 470 116 452 120 414 C124 366 156 322 200 322Z" />
      {/* her back paws peek out on each side */}
      <ellipse fill={FUR} cx="138" cy="458" rx="38" ry="18" />
      <ellipse fill={FUR} cx="262" cy="458" rx="38" ry="18" />
      {!pass && (
        <>
          {/* the fluffy cream bib: soft locks along its lower edge */}
          <path fill={CREAM} d="M200 336 C230 336 248 358 250 384 C242 382 238 388 238 396 C230 392 224 398 222 408 C214 402 206 408 200 420 C194 408 186 402 178 408 C176 398 170 392 162 396 C162 388 158 382 150 384 C152 358 170 336 200 336Z" />
          <path {...line()} d="M104 450 C114 436 156 436 168 450 M232 450 C244 436 286 436 296 450" />
          <path {...line(3.5)} d="M126 464 v9 M144 466 v9 M256 466 v9 M274 464 v9" />
        </>
      )}
    </>
  )

  const arm = (s: 'L' | 'R', pass: boolean) => (
    <g ref={r(s === 'L' ? 'armL' : 'armR', pass)}>
      {pass ? <path fill="none" d="M-14 2 C-15 26 -18 44 -18 64 C-18 90 18 90 18 64 C18 44 15 26 14 2" /> : <path fill={FUR} d="M-14 -4 C-14 -12 14 -12 14 -4 C15 26 18 44 18 64 C18 90 -18 90 -18 64 C-18 44 -15 26 -14 -4Z" />}
      {!pass && (
        <>
          <path fill={CREAM} d="M-17 58 C-12 52 12 52 17 58 C18 60 18 62 18 64 C18 86 -18 86 -18 64 C-18 62 -18 60 -17 58Z" />
          <path {...line(3.5)} d="M-6 73 v9 M6 73 v9" />
        </>
      )}
    </g>
  )

  // Her ear: huge and round-tipped, pink inside (a deeper pink down its outer side), with a soft cream tuft growing
  // from the base.
  const earShape = (s: 'L' | 'R', pass: boolean) => (
    <g ref={r(s === 'L' ? 'earL' : 'earR', pass)}>
      <g transform={s === 'L' ? undefined : 'translate(400 0) scale(-1 1)'}>
        <path fill={FUR} d={EAR} />
        {!pass && (
          <>
            <path fill={INNER} d="M106 236 C70 200 34 138 33 78 C32 60 46 52 60 58 C104 78 146 120 170 176 Z" />
            <path fill={INNER_SHADE} d="M106 236 C70 200 34 138 33 78 C32 60 46 52 60 58 C50 76 54 124 72 166 C82 190 94 214 106 236 Z" />
            <path fill={CREAM} d="M186 182 C174 148 154 118 126 96 C132 114 132 128 128 140 C116 128 102 122 88 122 C100 136 106 150 106 164 C96 160 86 160 76 166 C90 182 104 204 118 222 Z" />
          </>
        )}
      </g>
    </g>
  )

  const head = (pass: boolean) => (
    <g ref={r('head', pass)}>
      {earShape('L', pass)}
      {earShape('R', pass)}
      {/* a little tuft on top */}
      <path fill={FUR} d="M180 176 C180 156 186 146 194 138 C195 148 198 153 203 156 C206 148 212 143 220 140 C217 152 219 164 222 176 Z" />
      {/* a wide round head with fluffy cheeks */}
      <path fill={FUR} d={HEAD} />
      {!pass && (
        <>
          {/* the cream of her face: around each eye, over the muzzle and out to the cheeks (the sand comes down between
              the eyes) */}
          <g clipPath={`url(#${id}head)`} fill={CREAM}>
            <ellipse cx="146" cy="254" rx="50" ry="52" />
            <ellipse cx="254" cy="254" rx="50" ry="52" />
            <path d="M40 292 C100 268 300 268 360 292 V360 H40Z" />
          </g>
          {/* soft brows, a shade darker than the fur */}
          <path fill="none" stroke={FUR_SHADE} strokeWidth="8" strokeLinecap="round" d="M134 195 Q147 187 160 192 M240 192 Q253 187 266 195" />
          <ellipse ref={part('blushL')} fill={BLUSH} opacity="0.75" rx="21" ry="12" transform="translate(110 298)" />
          <ellipse ref={part('blushR')} fill={BLUSH} opacity="0.75" rx="21" ry="12" transform="translate(290 298)" />
          {(['L', 'R'] as const).map((s) => (
            <g key={s} ref={part(s === 'L' ? 'eyeL' : 'eyeR')} transform={`translate(${s === 'L' ? 150 : 250} 256)`}>
              <g ref={part(s === 'L' ? 'openL' : 'openR')}>
                {/* two lashes at the outside corner */}
                <path {...line(5)} d={s === 'L' ? 'M-21 -19 L-32 -29 M-26 -8 L-39 -13' : 'M21 -19 L32 -29 M26 -8 L39 -13'} />
                <ellipse fill={EYE} rx="27" ry="32" />
                <ellipse fill="#5B3A30" cx="0" cy="9" rx="18" ry="17" />
                <ellipse fill={EYE} cx="0" cy="2" rx="15" ry="17" />
                <g ref={part(s === 'L' ? 'pupilL' : 'pupilR')}>
                  <circle fill="#fff" cx="-8" cy="-11" r="9.5" />
                  <circle fill="#fff" cx="9" cy="11" r="4" />
                </g>
              </g>
              <path ref={part(s === 'L' ? 'happyL' : 'happyR')} {...line(6.5)} d="M-25 8 Q0 -24 25 8" style={{ display: 'none' }} />
            </g>
          ))}
          <path ref={part('mouth')} fill="#B8323F" stroke={INK} strokeWidth="4" strokeLinejoin="round" d="" />
          <path ref={part('tongue')} fill="#FF7F98" d="" />
          <path ref={part('smile')} {...line()} d="M200 296 V304 M183 303 Q191 315 200 304 Q209 315 217 303" />
          {/* her little black nose */}
          <path fill={INK} d="M187 286 C187 279 213 279 213 286 C213 293 205 298 200 298 C195 298 187 293 187 286Z" />
          <ellipse fill="#fff" opacity="0.7" cx="195" cy="284" rx="4" ry="2.5" />
        </>
      )}
    </g>
  )

  const body = (
    <>
      <defs>
        <clipPath id={`${id}head`}>
          <path d={HEAD} />
        </clipPath>
        <clipPath id={`${id}tail`}>
          <path d={TAIL} />
        </clipPath>
      </defs>
      <ellipse ref={part('shadow')} rx="110" ry="12" fill="#6B3A2A" opacity="0.18" />
      <g ref={part('root')} strokeLinejoin="round">
        <g {...inkPass()}>{lower(true)}</g>
        {lower(false)}
        <g {...inkPass()}>{head(true)}</g>
        {head(false)}
        {(['L', 'R'] as const).map((s) => (
          <g key={s}>
            <g {...inkPass()}>{arm(s, true)}</g>
            {arm(s, false)}
          </g>
        ))}
      </g>
    </>
  )
  return (
    <svg ref={svg} viewBox="0 0 400 480" onClick={onTap} role={onTap ? 'button' : undefined} aria-label="Fennec fox" style={{ height, aspectRatio: '400 / 480', overflow: 'visible', display: 'block', transform: flip ? 'scaleX(-1)' : undefined, ...style }}>
      {body}
    </svg>
  )
})
