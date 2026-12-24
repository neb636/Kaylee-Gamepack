// Miu the kitten: a layered SVG puppet, drawn by hand in the flat look: no outlines, round shapes, form from a base, a
// shade (right and underneath) and a light tone, plain dark eyes with two highlights, ink only for the little face
// details. She breathes, blinks, watches her finger, flicks her ears and tail (springs, so they lag and settle), talks
// in her own voice, and can pounce, purr, stretch, cheer, wave, shake, sniff, dance and wiggle. `torch` puts a little
// flickering torch in her paw for the pyramid tunnels.
import { forwardRef, useId, useRef, type CSSProperties } from 'react'
import { bell, clamp, lerp, setA, setT, show, smooth, span, spring, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { INK } from '../../../kit/ink'

export interface MiuProps {
  height?: string
  style?: CSSProperties
  flip?: boolean
  onTap?: () => void
  /** Holds a torch (the flame flickers). */
  torch?: boolean
  /** Trotting along (bob, lean, swinging paws, a happy tail) while she's being moved. */
  walking?: boolean
}

const FUR = '#FFBF82'
const FUR_DARK = '#F2A366'
const FUR_DEEP = '#DE8A4E'
const FUR_LIGHT = '#FFD0A0'
const STRIPE = '#EE9A58'
const STRIPE_DARK = '#DE8647'
const CREAM = '#FFF4E3'
const CREAM_DARK = '#FBDDBB'
const INNER = '#FFA9BE'
const INNER_DARK = '#F58DA6'
const BLUSH = '#FF9DB0'
const GOLD = '#FFC83D'
const GOLD_DARK = '#EFA52A'
/** A thin line for the small details: smile, lashes, whiskers, toes. */
const line = (w: number, color = INK) => ({ fill: 'none', stroke: color, strokeWidth: w, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const })
/** Her tail: one fat line that curls up beside her. */
const TAIL = 'M250 436 C318 446 362 416 358 366 C356 340 344 322 328 310'
const BODY = 'M200 256 C254 256 296 306 296 384 C296 438 256 464 200 464 C144 464 104 438 104 384 C104 306 146 256 200 256 Z'
const THIGH = 'M134 364 C162 364 176 388 176 416 C176 444 158 462 132 462 C106 462 94 440 98 412 C101 384 114 364 134 364 Z'
const SKULL = 'M200 60 C276 60 338 108 338 184 C338 250 280 290 200 290 C120 290 62 250 62 184 C62 108 124 60 200 60 Z'
const BIB = 'M200 300 C213 302 212 326 214 346 C222 360 250 372 250 402 C250 438 232 456 200 456 C168 456 150 438 150 402 C150 372 178 360 186 346 C188 326 187 302 200 300 Z'
/** An arm, hanging down from its shoulder at 0 0. */
const ARM = 'M-19 0 C-19 -25 19 -25 19 0 C20 34 16 62 18 86 C27 124 -27 124 -18 86 C-16 62 -20 34 -19 0 Z'
const EAR = 'M88 158 C70 108 74 52 94 28 C102 18 113 18 123 27 C152 52 180 76 198 106 L176 160 Z'

export const MIU_ACTIONS = { pounce: 0.9, purr: 1.6, stretch: 1.2, cheer: 1, wave: 1.2, shake: 0.9, sniff: 1, dance: 1.8, wiggle: 0.6 }

type Part = 'root' | 'shadow' | 'head' | 'earL' | 'earR' | 'tail' | 'armL' | 'armR' | 'torch' | 'flame' | 'eyeL' | 'eyeR' | 'openL' | 'openR' | 'pupilL' | 'pupilR' | 'happyL' | 'happyR' | 'mouth' | 'tongue' | 'smile' | 'whiskers' | 'blushL' | 'blushR'

/** Miu the kitten. Actions: pounce, purr, stretch, cheer, wave, shake, sniff, dance, wiggle. Voice: miu. */
export const Miu = forwardRef<PuppetHandle, MiuProps>(function Miu({ height, style, flip, onTap, torch, walking }, ref) {
  const id = useId().replace(/:/g, '')
  const st = useRef({ headRot: 0, lift: 0, earL: spring(160, 8), earR: spring(160, 8), tail: spring(90, 6), flick: 0, nextFlick: 2 }).current
  const { svg, part } = usePuppet<Part>(ref, {
    voice: 'miu',
    actions: MIU_ACTIONS,
    eyes: [200, 180],
    frame: (f, p) => {
      const { t, dt, look } = f
      const q = f.p
      const act = f.action
      const env = smooth(span(q, 0, 0.15)) * (1 - smooth(span(q, 0.85, 1)))

      const breath = Math.sin(t * 2.4)
      let sx = 1 - breath * 0.008
      let sy = 1 + breath * 0.014
      let lift = 0
      let rot = 0
      let headRot = Math.sin(t * 1.2) * 2 + look.x * 5
      let headY = 0
      let armL = 5
      let armR = torch ? -62 : -5
      let happy = false
      let closed = 0
      let mouth = f.mouth
      let tailWag = Math.sin(t * 1.6) * 10
      let blush = 1

      if (walking && !act) {
        const step = t * 13
        lift = Math.abs(Math.sin(step)) * 14
        rot = 5 + Math.sin(step) * 3
        sy *= 1 - Math.abs(Math.cos(step)) * 0.04
        armL += Math.sin(step) * 16
        armR += Math.sin(step + Math.PI) * 10
        tailWag = 18 + Math.sin(step) * 16
        headRot += Math.sin(step) * 3
      }
      if (act === 'pounce' || act === 'cheer') {
        const crouch = bell(span(q, 0, 0.25))
        const air = bell(span(q, 0.25, 0.72))
        const land = wobble(span(q, 0.72, 1), 2)
        sx *= 1 + crouch * 0.14 - air * 0.08 + land * 0.1
        sy *= 1 - crouch * 0.16 + air * 0.12 - land * 0.12
        lift = air * (act === 'pounce' ? 110 : 70)
        headY += crouch * 10
        if (act === 'pounce') {
          rot = air * 8 - crouch * 4
          armL = lerp(5, 70, air)
          armR = lerp(armR, -70, air)
        } else {
          armL = lerp(5, 150, env) + Math.sin(q * Math.PI * 8) * 10 * env
          armR = lerp(armR, -150, env) - Math.sin(q * Math.PI * 8) * 10 * env
        }
        happy = air > 0.2 || act === 'cheer'
        mouth = Math.max(mouth, 0.55 * env)
        tailWag += air * 30
      } else if (act === 'purr') {
        happy = true
        headRot += Math.sin(q * Math.PI * 4) * 9 * env
        rot = Math.sin(q * Math.PI * 4) * 3 * env
        sx *= 1 + Math.sin(t * 60) * 0.004 * env
        blush = 1 + 0.35 * env
        tailWag = Math.sin(q * Math.PI * 6) * 24 * env
      } else if (act === 'stretch') {
        const e = bell(span(q, 0.05, 0.9))
        sy *= 1 + 0.1 * e
        sx *= 1 - 0.04 * e
        armL = lerp(armL, 165, e)
        armR = lerp(armR, -165, e)
        closed = e > 0.3 ? 1 : 0
        mouth = Math.max(mouth, e * 0.9)
        headRot -= 4 * e
      } else if (act === 'wave') {
        // Wave out to the side, above the shoulder, so the paw doesn't cover her face.
        armR = lerp(armR, -118, env) + Math.sin(q * Math.PI * 7) * 18 * env
        headRot += 6 * env
        happy = true
        mouth = Math.max(mouth, 0.3 * env)
      } else if (act === 'shake') {
        headRot += Math.sin(q * Math.PI * 6) * 14 * (1 - q)
        closed = 0.5 * env
      } else if (act === 'sniff') {
        headY += 10 * env
        headRot += Math.sin(q * Math.PI * 10) * 3 * env
        closed = 0.4 * env
        sy *= 1 - 0.03 * env
      } else if (act === 'dance') {
        const beat = q * Math.PI * 8
        rot = Math.sin(beat / 2) * 9 * bell(q)
        lift = Math.abs(Math.sin(beat)) * 22 * env
        armL = lerp(armL, 120 + Math.sin(beat) * 30, env)
        armR = lerp(armR, -120 + Math.sin(beat + Math.PI) * 30, env)
        headRot += Math.sin(beat / 2 + 0.6) * 7 * env
        happy = true
        mouth = Math.max(mouth, 0.4 * env)
        tailWag = Math.sin(beat) * 30
      } else if (act === 'wiggle') {
        const w = wobble(q, 3)
        sx *= 1 + 0.08 * w
        sy *= 1 - 0.08 * w
        rot += w * 6
        happy = true
      }
      // Talking: little head bobs.
      headRot += Math.sin(t * 11) * f.mouth * 3
      headY -= f.mouth * 3

      // Every few seconds one ear flicks.
      if (t > st.nextFlick) {
        st.flick = t
        st.nextFlick = t + 3 + Math.random() * 4
      }
      const flick = t - st.flick < 0.25 ? Math.sin(((t - st.flick) / 0.25) * Math.PI) * 18 : 0

      const vel = (headRot - st.headRot) / Math.max(dt, 0.001)
      st.headRot = headRot
      const liftVel = (lift - st.lift) / Math.max(dt, 0.001)
      st.lift = lift
      const earL = st.earL.step(clamp(-vel * 0.04 + liftVel * 0.03, -20, 20) - flick, dt)
      const earR = st.earR.step(clamp(-vel * 0.04 - liftVel * 0.03, -20, 20), dt)
      const tail = st.tail.step(tailWag + clamp(-liftVel * 0.08, -30, 30), dt)

      setT(p.root, `translate(0 ${-lift}) rotate(${rot} 200 470) translate(200 470) scale(${sx} ${sy}) translate(-200 -470)`)
      setT(p.shadow, `translate(200 472) scale(${1 - Math.min(0.5, lift / 250)})`)
      setT(p.head, `translate(0 ${headY}) rotate(${headRot} 200 260)`)
      setT(p.earL, `rotate(${earL} 132 100)`)
      setT(p.earR, `rotate(${earR} 268 100)`)
      setT(p.tail, `rotate(${tail} 272 440)`)
      setT(p.armL, `translate(170 338) rotate(${armL})`)
      setT(p.armR, `translate(230 338) rotate(${armR})`)
      // The torch stays upright whatever her arm does.
      if (torch) setT(p.torch, `translate(0 104) rotate(${-armR}) scale(1.3)`)
      if (torch) setT(p.flame, `translate(0 -64) scale(${1 + Math.sin(t * 17) * 0.08} ${1 + Math.sin(t * 13 + 1) * 0.12})`)
      setT(p.blushL, `translate(118 226) scale(${blush})`)
      setT(p.blushR, `translate(282 226) scale(${blush})`)

      const shut = Math.max(closed, 1 - f.blink)
      for (const [eye, open, arc, pupil, x] of [
        [p.eyeL, p.openL, p.happyL, p.pupilL, 150],
        [p.eyeR, p.openR, p.happyR, p.pupilR, 250],
      ] as const) {
        setT(eye, `translate(${x} 180) scale(1 ${happy ? 1 : Math.max(0.08, 1 - shut)})`)
        show(open, !happy)
        show(arc, happy)
        show(pupil, shut < 0.75)
        setT(pupil, `translate(${look.x * 4} ${look.y * 4})`)
      }

      const m = Math.min(1, mouth)
      if (m > 0.06) {
        const w = 13 + m * 5
        setA(p.mouth, 'd', `M${200 - w} 227 Q200 ${223 - m * 2} ${200 + w} 227 Q${200 + w * 0.8} ${227 + 26 * m} 200 ${229 + 26 * m} Q${200 - w * 0.8} ${227 + 26 * m} ${200 - w} 227Z`)
        setA(p.tongue, 'd', m > 0.25 ? `M191 ${227 + 22 * m} Q200 ${217 + 14 * m} 209 ${227 + 22 * m} Q205 ${229 + 24 * m} 200 ${229 + 24 * m} Q195 ${229 + 24 * m} 191 ${227 + 22 * m}Z` : '')
      } else {
        setA(p.mouth, 'd', '')
        setA(p.tongue, 'd', '')
      }
      show(p.smile, m <= 0.06)
      setT(p.whiskers, `translate(0 ${m * 3}) rotate(${Math.sin(t * 3) * 1.5} 200 212)`)
    },
  })

  const lower = (
    <>
      <g ref={part('tail')} fill="none" strokeLinecap="round">
        <path stroke={FUR_DARK} strokeWidth="38" d={TAIL} />
        <path stroke={STRIPE_DARK} strokeWidth="38" strokeLinecap="butt" pathLength="100" strokeDasharray="0 50 8 10 8 100" d={TAIL} />
        <g transform="translate(-3 -2.4)">
          <path stroke={FUR} strokeWidth="30" d={TAIL} />
          <path stroke={STRIPE} strokeWidth="30" strokeLinecap="butt" pathLength="100" strokeDasharray="0 50 8 10 8 100" d={TAIL} />
        </g>
      </g>
      <path fill={FUR} d={BODY} />
      <g clipPath={`url(#${id}-body)`}>
        {/* her far side falls into shade, so her arm and thigh stand out in front */}
        <path fill={FUR_DARK} d="M236 290 C258 326 262 350 254 400 L150 420 V480 H310 V250 Z" />
        {/* the soft shade under her chin */}
        <path fill={FUR_DARK} d="M100 250 H300 V300 Q200 346 100 300 Z" />
      </g>
      <path fill={CREAM} d={BIB} />
      <g clipPath={`url(#${id}-bib)`}>
        <path fill={CREAM_DARK} d="M140 404 Q200 432 230 398 Q240 380 230 356 H270 V470 H140 Z M170 290 H230 V326 Q200 336 170 326 Z" />
      </g>
      {/* round thighs, and her back paws peeking out on each side */}
      {(['L', 'R'] as const).map((s) => (
        <g key={s} transform={s === 'L' ? undefined : 'translate(400 0) scale(-1 1)'}>
          <path fill={FUR} d={THIGH} />
          <g clipPath={`url(#${id}-thigh)`}>
            {/* the torch arm's shade falls on this one */}
            {s === 'R' && torch && <path fill={FUR_DARK} d="M80 350 H190 V414 C166 394 128 388 80 410 Z" />}
            <path fill={FUR_DARK} d={s === 'L' ? 'M80 430 Q128 420 180 436 V470 H80 Z' : 'M80 350 H122 C108 376 108 404 122 424 Q150 424 180 436 V470 H80 Z'} />
          </g>
          {s === 'L' && <path fill={FUR_DARK} d="M157 326 C146 352 129 384 133 440 H164 L172 340 Z" />}
          <ellipse fill={FUR_DARK} cx="128" cy="451" rx="43" ry="20" />
          <ellipse fill={FUR} cx={s === 'L' ? 127 : 130} cy="447.5" rx="39" ry="16" />
          <path {...line(3.5, FUR_DEEP)} d="M112 454 v9 M130 456 v9" />
        </g>
      ))}
    </>
  )

  const arm = (s: 'L' | 'R') => (
    <g key={`arm${s}`} ref={part(s === 'L' ? 'armL' : 'armR')}>
      {s === 'R' && torch && (
        <g ref={part('torch')} transform="translate(0 104)">
          <rect x="-8" y="-60" width="16" height="74" rx="7" fill="#C99266" />
          <path d="M2 -60 H8 V7 Q8 14 1 14 Q3 10 2 4 Z" fill="#A9724A" />
          <g ref={part('flame')}>
            <path d="M0 2 C-26 -8 -22 -38 0 -62 C22 -38 26 -8 0 2 Z" fill="#FF9A3D" />
            <path d="M-1 0 C-20 -8 -16 -32 -1 -49 C14 -32 18 -8 -1 0 Z" fill="#FFC552" />
            <path d="M-1 -2 C-11 -8 -9 -22 -1 -33 C7 -22 9 -8 -1 -2 Z" fill="#FFF2A8" />
          </g>
          <path d="M-13 -68 H13 L9 -52 Q0 -48 -9 -52 Z" fill={GOLD} />
          <path d="M4 -68 H13 L9 -52 Q6 -50 2 -50 Z" fill={GOLD_DARK} />
        </g>
      )}
      <path fill={FUR} d={ARM} />
      <g clipPath={`url(#${id}-arm)`}>
        {/* the shade is on her far side, or under the arm that holds the torch out */}
        <path fill={FUR_DARK} d="M24 6 C14 24 10 56 10 92 H30 Z" transform={s === 'R' && torch ? 'scale(-1 1)' : undefined} />
        <path fill={CREAM} d="M-30 84 Q0 76 30 84 V124 H-30 Z" />
        <path fill={CREAM_DARK} d="M10 78 C11 98 4 108 -20 109 V124 H30 V78 Z" />
      </g>
      <path {...line(3.5, FUR_DEEP)} d="M-6 101 v10 M6 101 v10" />
    </g>
  )

  const head = (
    <g ref={part('head')}>
      <g ref={part('earL')}>
        <path fill={FUR} d={EAR} />
        <path fill={INNER} d="M104 126 C94 96 95 64 106 48 C126 62 146 80 160 102 Z" />
      </g>
      <g ref={part('earR')}>
        <g transform="translate(400 0) scale(-1 1)">
          <path fill={FUR_DARK} d={EAR} />
          <path fill={INNER_DARK} d="M104 126 C94 96 95 64 106 48 C126 62 146 80 160 102 Z" />
        </g>
      </g>
      <path fill={FUR} d={SKULL} />
      <g clipPath={`url(#${id}-skull)`}>
        <path fill={FUR_DARK} d="M288 60 C330 130 330 200 290 238 C240 284 130 284 60 214 V300 H350 V60 Z" />
        <path fill={FUR_LIGHT} d="M58 196 C54 104 120 56 204 58 C136 72 88 108 74 158 Q68 182 64 212 Z" />
      </g>
      <path {...line(10, STRIPE)} d="M200 74 V102 M172 80 L177 104 M228 80 L223 104" />
      <ellipse fill={CREAM_DARK} cx="200" cy="241" rx="69" ry="41" />
      <ellipse fill={CREAM} cx="197" cy="237" rx="64" ry="36" />
      <ellipse ref={part('blushL')} fill={BLUSH} opacity="0.8" rx="20" ry="12" transform="translate(118 226)" />
      <ellipse ref={part('blushR')} fill={BLUSH} opacity="0.8" rx="20" ry="12" transform="translate(282 226)" />
      {(['L', 'R'] as const).map((s) => (
        <g key={s} ref={part(s === 'L' ? 'eyeL' : 'eyeR')} transform={`translate(${s === 'L' ? 150 : 250} 180)`}>
          <g ref={part(s === 'L' ? 'openL' : 'openR')}>
            <path {...line(4.5)} d={s === 'L' ? 'M-17 -17 Q-25 -18 -29 -26 M-21 -7 Q-29 -6 -34 -12' : 'M17 -17 Q25 -18 29 -26 M21 -7 Q29 -6 34 -12'} />
            <ellipse fill="#2E1C1A" rx="23" ry="28" />
            <g ref={part(s === 'L' ? 'pupilL' : 'pupilR')}>
              <circle fill="#fff" cx="-6" cy="-9" r="8" />
              <circle fill="#fff" cx="7" cy="9" r="3.5" />
            </g>
          </g>
          <path ref={part(s === 'L' ? 'happyL' : 'happyR')} {...line(6)} d="M-23 6 Q0 -20 23 6" style={{ display: 'none' }} />
        </g>
      ))}
      <g ref={part('whiskers')}>
        <path {...line(3.5, '#9A5B3A')} d="M90 224 L42 214 M90 238 L44 246 M310 224 L358 214 M310 238 L356 246" />
      </g>
      <path ref={part('mouth')} fill="#B8323F" d="" />
      <path ref={part('tongue')} fill="#FF7F98" d="" />
      <path ref={part('smile')} {...line(4.5)} d="M182 226 Q191 238 200 226 Q209 238 218 226" />
      <path fill="#F0607F" d="M185 208 C185 199 215 199 215 208 C215 217 205 224 200 224 C195 224 185 217 185 208 Z" />
      <path fill="#FF8CA3" d="M187 207 C187 200 212 200 212 207 C211 213 203 218 199 218 C195 218 187 213 187 207 Z" />
    </g>
  )

  // The collar and its scarab charm sit over the neck.
  const collar = (
    <g>
      <path d="M148 284 Q200 308 252 284" {...line(18, GOLD_DARK)} />
      <path d="M148 281.5 Q200 305 251 281.5" {...line(12, GOLD)} />
      <ellipse cx="200" cy="311" rx="16" ry="18" fill="#5FBFA3" />
      <ellipse cx="198.5" cy="309" rx="14" ry="15.5" fill="#8FE3C8" />
      <path d="M199 306 V326 M187 302 Q199 310 212 302" {...line(3, '#45A68A')} />
    </g>
  )

  const body = (
    <>
      <defs>
        {(
          [
            ['body', BODY],
            ['bib', BIB],
            ['thigh', THIGH],
            ['arm', ARM],
            ['skull', SKULL],
          ] as const
        ).map(([name, d]) => (
          <clipPath key={name} id={`${id}-${name}`}>
            <path d={d} />
          </clipPath>
        ))}
      </defs>
      <ellipse ref={part('shadow')} rx="104" ry="12" fill="#6B3A2A" opacity="0.18" />
      <g ref={part('root')}>
        {lower}
        {head}
        {collar}
        {arm('L')}
        {arm('R')}
      </g>
    </>
  )
  return (
    <svg ref={svg} viewBox="0 0 400 480" onClick={onTap} role={onTap ? 'button' : undefined} aria-label="Miu the kitten" style={{ height, aspectRatio: '400 / 480', overflow: 'visible', display: 'block', transform: flip ? 'scaleX(-1)' : undefined, ...style }}>
      {body}
    </svg>
  )
})
