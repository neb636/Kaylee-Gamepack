// The fennec fox pup: a layered SVG puppet, drawn by hand in Miu's and the hippo's look (one bold ink line around each
// group, round shapes, a sandy base, a cream tone, plain dark eyes with two highlights). Her huge ears are the whole
// character: they sit on springs, swivel toward her finger, flick now and then and flop when she lands. She breathes,
// blinks, talks in her own voice, swishes a bushy dark-tipped tail, and can jump, cheer, dance, wiggle, nod and perk up.
import { forwardRef, useRef, type CSSProperties } from 'react'
import { bell, clamp, lerp, setA, setT, show, smooth, span, spring, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { INK, inkStyle, useInk } from '../../../kit/ink'

export interface FennecProps {
  height?: string
  style?: CSSProperties
  flip?: boolean
  onTap?: () => void
}

const FUR = '#F7CF98'
const CREAM = '#FFF4E3'
const INNER = '#FFB3C4'
const TIP = '#9A6650'
const BLUSH = '#FF9DB0'
// Miu's line: 6 units of ink around every group.
const { inkPass, line } = inkStyle(INK, 6, 0.75)
/** Her tail: one fat line that curls up beside her; the last stretch is the dark tip. */
const TAIL = 'M258 446 C326 456 374 424 370 362 C368 330 352 308 330 296'

export const FENNEC_ACTIONS = { jump: 0.75, cheer: 1.1, dance: 1.6, wiggle: 0.6, nod: 0.6, perk: 0.9 }

type Part = 'root' | 'shadow' | 'head' | 'earL' | 'earR' | 'tail' | 'armL' | 'armR' | 'eyeL' | 'eyeR' | 'openL' | 'openR' | 'pupilL' | 'pupilR' | 'happyL' | 'happyR' | 'mouth' | 'tongue' | 'smile' | 'blushL' | 'blushR'

/** The fennec fox pup. Actions: jump, cheer, dance, wiggle, nod, perk. Voice: fennec. */
export const Fennec = forwardRef<PuppetHandle, FennecProps>(function Fennec({ height, style, flip, onTap }, ref) {
  const st = useRef({ headRot: 0, lift: 0, earL: spring(110, 7), earR: spring(110, 7), tail: spring(80, 6), flick: 0, flickSide: 1, nextFlick: 1.8 }).current
  const ink = useInk<Part>()
  const { svg, part } = usePuppet<Part>(ref, {
    voice: 'fennec',
    actions: FENNEC_ACTIONS,
    eyes: [200, 240],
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
      setT(p.head, `translate(0 ${headY}) rotate(${headRot} 200 300)`)
      setT(p.earL, `rotate(${earL} 148 178)`)
      setT(p.earR, `rotate(${earR} 252 178)`)
      setT(p.tail, `rotate(${tail} 262 446)`)
      setT(p.armL, `translate(166 350) rotate(${armL})`)
      setT(p.armR, `translate(234 350) rotate(${armR})`)
      setT(p.blushL, `translate(124 284) scale(${blush})`)
      setT(p.blushR, `translate(276 284) scale(${blush})`)

      const shut = 1 - f.blink
      const wide = act === 'perk' ? 1 + 0.12 * env : 1
      for (const [eye, open, arc, pupil, x] of [
        [p.eyeL, p.openL, p.happyL, p.pupilL, 152],
        [p.eyeR, p.openR, p.happyR, p.pupilR, 248],
      ] as const) {
        setT(eye, `translate(${x} 244) scale(${wide} ${happy ? 1 : Math.max(0.08, 1 - shut) * wide})`)
        show(open, !happy)
        show(arc, happy)
        setT(pupil, `translate(${look.x * 4} ${look.y * 4})`)
      }

      const m = Math.min(1, mouth)
      if (m > 0.06) {
        const w = 12 + m * 5
        setA(p.mouth, 'd', `M${200 - w} 298 Q200 ${294 - m * 2} ${200 + w} 298 Q${200 + w * 0.8} ${298 + 24 * m} 200 ${300 + 24 * m} Q${200 - w * 0.8} ${298 + 24 * m} ${200 - w} 298Z`)
        setA(p.tongue, 'd', m > 0.25 ? `M191 ${298 + 20 * m} Q200 ${288 + 13 * m} 209 ${298 + 20 * m} Q205 ${300 + 22 * m} 200 ${300 + 22 * m} Q195 ${300 + 22 * m} 191 ${298 + 20 * m}Z` : '')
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
      <g ref={r('tail', pass)} fill="none" strokeLinecap="round">
        <path stroke={pass ? INK : FUR} strokeWidth={pass ? 66 : 54} d={TAIL} />
        {!pass && <path stroke={TIP} strokeWidth="54" strokeLinecap="round" pathLength="100" strokeDasharray="0 74 26 0" d={TAIL} />}
      </g>
      <path fill={FUR} d="M200 300 C252 300 292 350 294 410 C296 452 258 472 200 472 C142 472 104 452 106 410 C108 350 148 300 200 300Z" />
      {/* her back paws peek out on each side */}
      <ellipse fill={FUR} cx="130" cy="458" rx="40" ry="19" />
      <ellipse fill={FUR} cx="270" cy="458" rx="40" ry="19" />
      {!pass && (
        <>
          {/* the fluffy cream bib */}
          <path fill={CREAM} d="M200 318 C230 318 250 344 250 372 L240 384 L248 396 C238 428 220 446 200 446 C180 446 162 428 152 396 L160 384 L150 372 C150 344 170 318 200 318Z" />
          <path {...line()} d="M96 448 C106 434 150 434 162 448 M238 448 C250 434 294 434 304 448" />
          <path {...line(3.5)} d="M118 464 v10 M136 466 v10 M264 466 v10 M282 464 v10" />
        </>
      )}
    </>
  )

  const arm = (s: 'L' | 'R', pass: boolean) => (
    <g ref={r(s === 'L' ? 'armL' : 'armR', pass)}>
      {pass ? <path fill="none" d="M-18 2 L-17 62 C-19 92 19 92 17 62 L18 2" /> : <path fill={FUR} d="M-18 -4 C-18 -12 18 -12 18 -4 L17 62 C19 92 -19 92 -17 62 Z" />}
      {!pass && (
        <>
          <path fill={CREAM} d="M-16 58 C-16 52 16 52 16 58 L16 64 C17 86 -17 86 -16 64Z" />
          <path {...line(3.5)} d="M-6 72 v10 M6 72 v10" />
        </>
      )}
    </g>
  )

  // Her ear, drawn on the left and mirrored for the right: tall and wide, pink inside with a cream tuft at the base.
  const earShape = (s: 'L' | 'R', pass: boolean) => (
    <g ref={r(s === 'L' ? 'earL' : 'earR', pass)}>
      <g transform={s === 'L' ? undefined : 'translate(400 0) scale(-1 1)'}>
        <path fill={FUR} d="M104 228 C66 184 18 124 8 52 C6 32 22 24 40 30 C118 60 184 110 208 170 Z" />
        {!pass && (
          <>
            <path fill={INNER} d="M112 194 C82 156 46 108 34 58 C96 84 150 124 178 164 Z" />
            <path fill={CREAM} d="M112 200 C106 176 100 162 90 146 C106 154 114 160 120 166 C120 150 118 138 114 124 C130 140 138 152 144 162 C148 150 148 142 146 132 C160 148 168 162 172 176 C160 184 128 196 112 200Z" />
          </>
        )}
      </g>
    </g>
  )

  const head = (pass: boolean) => (
    <g ref={r('head', pass)}>
      {earShape('L', pass)}
      {earShape('R', pass)}
      {/* a round head with a tuft on top and fluffy points at the cheeks */}
      <path fill={FUR} d="M200 156 L210 140 L220 158 C282 164 330 204 332 258 L356 274 L330 282 C316 318 266 340 200 340 C134 340 84 318 70 282 L44 274 L68 258 C70 204 118 164 180 158 L186 142 Z" />
      {!pass && (
        <>
          {/* the cream face around the muzzle and up under the eyes */}
          <path fill={CREAM} d="M200 252 C224 252 244 236 270 240 C292 244 306 266 302 290 C296 318 254 334 200 334 C146 334 104 318 98 290 C94 266 108 244 130 240 C156 236 176 252 200 252Z" />
          <ellipse ref={part('blushL')} fill={BLUSH} opacity="0.8" rx="20" ry="12" transform="translate(124 284)" />
          <ellipse ref={part('blushR')} fill={BLUSH} opacity="0.8" rx="20" ry="12" transform="translate(276 284)" />
          {/* little brows */}
          <path {...line(4.5)} d="M132 198 Q150 188 168 196 M232 196 Q250 188 268 198" />
          {(['L', 'R'] as const).map((s) => (
            <g key={s} ref={part(s === 'L' ? 'eyeL' : 'eyeR')} transform={`translate(${s === 'L' ? 152 : 248} 244)`}>
              <g ref={part(s === 'L' ? 'openL' : 'openR')}>
                <ellipse fill="#2E1C1A" rx="23" ry="28" />
                {/* one lash flick at the outside corner */}
                <path {...line(4.5)} d={s === 'L' ? 'M-20 -14 L-31 -22' : 'M20 -14 L31 -22'} />
                <g ref={part(s === 'L' ? 'pupilL' : 'pupilR')}>
                  <circle fill="#fff" cx="-6" cy="-9" r="8" />
                  <circle fill="#fff" cx="7" cy="9" r="3.5" />
                </g>
              </g>
              <path ref={part(s === 'L' ? 'happyL' : 'happyR')} {...line(6)} d="M-23 6 Q0 -20 23 6" style={{ display: 'none' }} />
            </g>
          ))}
          <path ref={part('mouth')} fill="#B8323F" stroke={INK} strokeWidth="4" strokeLinejoin="round" d="" />
          <path ref={part('tongue')} fill="#FF7F98" d="" />
          <path ref={part('smile')} {...line()} d="M182 296 Q191 308 200 296 Q209 308 218 296" />
          {/* her little black nose */}
          <path fill={INK} d="M186 276 C186 268 214 268 214 276 C214 284 205 290 200 290 C195 290 186 284 186 276Z" />
          <ellipse fill="#fff" opacity="0.7" cx="194" cy="274" rx="4" ry="2.5" />
        </>
      )}
    </g>
  )

  const body = (
    <>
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
