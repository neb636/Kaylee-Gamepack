// Tutu the mummy: a giggly little girl wrapped in pink bandages, who just woke up from a very, very long nap. A layered SVG
// puppet in the flat look, with no outlines: the bandages overlap in tones of pink, each one dropping a soft shade on the
// next, and her right side sits in a deeper pink. A loose bandage end on her head flutters on a spring, she blinks and watches her finger, talks in her own
// voice, and can yawn, wave, giggle, cheer, dance and wiggle. `asleep` closes her eyes.
import { forwardRef, useId, useRef, type CSSProperties } from 'react'
import { bell, clamp, lerp, setA, setT, show, smooth, span, spring, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { INK } from '../../../kit/ink'

export interface TutuProps {
  height?: string
  style?: CSSProperties
  asleep?: boolean
}

const WRAP = '#FF9DC0'
const WRAP_LIGHT = '#FFB4CF'
const WRAP_DARK = '#F07FA9'
const WRAP_DEEP = '#DD6595'
const FACE = '#FFC3D8'
const FACE_DARK = '#FCA9C7'
const TONGUE = '#FF8296'
const line = (width: number, stroke = INK) => ({ fill: 'none', stroke, strokeWidth: width, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const })

/** A bandage's three tones: most turns, every other turn, and the shade one turn drops on the next. */
type Tones = readonly [cloth: string, light: string, under: string]
const LIT: Tones = [WRAP, WRAP_LIGHT, WRAP_DARK]
const SHADED: Tones = [WRAP_DARK, '#F78DB4', WRAP_DEEP]

/** The lower edge of one turn: its height on the left, in the middle (the curve's pull) and on the right. */
type Edge = readonly [left: number, mid: number, right: number]

export const TUTU_ACTIONS = { yawn: 1.8, wave: 1.2, giggle: 1, cheer: 1, dance: 1.8, wiggle: 0.6 }

type Part = 'root' | 'shadow' | 'head' | 'ribbon' | 'armL' | 'armR' | 'eyesOpen' | 'eyesClosed' | 'eyesHappy' | 'pupilL' | 'pupilR' | 'mouth' | 'tongue' | 'smile' | 'blushL' | 'blushR'

/** Tutu the mummy. Actions: yawn, wave, giggle, cheer, dance, wiggle. Voice: tutu. */
export const Tutu = forwardRef<PuppetHandle, TutuProps>(function Tutu({ height, style, asleep = false }, ref) {
  const id = useId().replace(/:/g, '')
  const st = useRef({ ribbon: spring(70, 5), headRot: 0, lift: 0 }).current
  const { svg, part } = usePuppet<Part>(ref, {
    voice: 'tutu',
    actions: TUTU_ACTIONS,
    eyes: [180, 152],
    frame: (f, p) => {
      const { t, dt, look } = f
      const q = f.p
      const act = f.action
      const env = smooth(span(q, 0, 0.15)) * (1 - smooth(span(q, 0.85, 1)))

      const breath = Math.sin(t * (asleep ? 1.3 : 2.4))
      let sx = 1 - breath * 0.008
      let sy = 1 + breath * (asleep ? 0.02 : 0.012)
      let lift = 0
      let rot = 0
      let headRot = asleep ? 8 : Math.sin(t * 1.3) * 3 + look.x * 5
      let armL = 58
      let armR = -58
      let eyes: 'open' | 'closed' | 'happy' = asleep ? 'closed' : 'open'
      let mouth = f.mouth
      let blush = 1

      if (act === 'yawn') {
        const e = bell(span(q, 0.05, 0.85))
        mouth = Math.max(mouth, e)
        if (e > 0.3) eyes = 'closed'
        armL = lerp(armL, 160, e)
        armR = lerp(armR, -160, e)
        sy *= 1 + 0.07 * e
        headRot -= 6 * e
      } else if (act === 'wave') {
        armR = lerp(armR, -150, env) + Math.sin(q * Math.PI * 7) * 22 * env
        eyes = 'happy'
        mouth = Math.max(mouth, 0.3 * env)
        headRot += 6 * env
      } else if (act === 'giggle') {
        eyes = 'happy'
        rot = Math.sin(q * Math.PI * 10) * 4 * env
        sy *= 1 + Math.abs(Math.sin(q * Math.PI * 10)) * 0.03 * env
        armL = lerp(armL, 20, env)
        armR = lerp(armR, -20, env)
        mouth = Math.max(mouth, 0.4 * env)
        blush = 1 + 0.4 * env
      } else if (act === 'cheer') {
        const crouch = bell(span(q, 0, 0.22))
        const air = bell(span(q, 0.22, 0.72))
        const land = wobble(span(q, 0.72, 1), 2)
        sx *= 1 + crouch * 0.12 - air * 0.06 + land * 0.1
        sy *= 1 - crouch * 0.14 + air * 0.1 - land * 0.12
        lift = air * 60
        armL = lerp(armL, 150, env)
        armR = lerp(armR, -150, env)
        eyes = 'happy'
        mouth = Math.max(mouth, 0.6 * env)
      } else if (act === 'dance') {
        const beat = q * Math.PI * 8
        rot = Math.sin(beat / 2) * 10 * bell(q)
        lift = Math.abs(Math.sin(beat)) * 16 * env
        // Mummy arms: straight out in front, bobbing.
        armL = lerp(armL, 95 + Math.sin(beat) * 25, env)
        armR = lerp(armR, -95 + Math.sin(beat + Math.PI) * 25, env)
        headRot += Math.sin(beat / 2 + 0.6) * 8 * env
        eyes = 'happy'
        mouth = Math.max(mouth, 0.4 * env)
      } else if (act === 'wiggle') {
        const w = wobble(q, 3)
        sx *= 1 + 0.08 * w
        sy *= 1 - 0.08 * w
        rot += w * 6
        eyes = 'happy'
      }
      headRot += Math.sin(t * 10) * f.mouth * 3
      if (eyes === 'open' && f.blink < 0.4) eyes = 'closed'

      const vel = (headRot - st.headRot) / Math.max(dt, 0.001)
      st.headRot = headRot
      const liftVel = (lift - st.lift) / Math.max(dt, 0.001)
      st.lift = lift
      const ribbon = st.ribbon.step(Math.sin(t * 2.2) * 8 + clamp(-vel * 0.15 + liftVel * 0.1, -40, 40), dt)

      setT(p.root, `translate(0 ${-lift}) rotate(${rot} 180 466) translate(180 466) scale(${sx} ${sy}) translate(-180 -466)`)
      setT(p.shadow, `translate(180 468) scale(${1 - Math.min(0.5, lift / 250)})`)
      setT(p.head, `rotate(${headRot} 180 230)`)
      setT(p.ribbon, `rotate(${ribbon} 240 72)`)
      setT(p.armL, `translate(128 262) rotate(${armL})`)
      setT(p.armR, `translate(232 262) rotate(${armR})`)
      setT(p.blushL, `translate(120 180) scale(${blush})`)
      setT(p.blushR, `translate(240 180) scale(${blush})`)
      show(p.eyesOpen, eyes === 'open')
      show(p.eyesClosed, eyes === 'closed')
      show(p.eyesHappy, eyes === 'happy')
      setT(p.pupilL, `translate(${look.x * 3} ${look.y * 3})`)
      setT(p.pupilR, `translate(${look.x * 3} ${look.y * 3})`)
      const m = Math.min(1, mouth)
      if (m > 0.06) {
        const w = 12 + m * 6
        setA(p.mouth, 'd', `M${180 - w} 190 Q180 ${188 - m * 2} ${180 + w} 190 Q${180 + w * 0.8} ${196 + 26 * m} 180 ${198 + 26 * m} Q${180 - w * 0.8} ${196 + 26 * m} ${180 - w} 190Z`)
      } else setA(p.mouth, 'd', '')
      // Her tongue rests on the bottom of the open mouth.
      setA(p.tongue, 'd', m > 0.2 ? `M${180 - 5 - m * 4} ${194 + 25 * m} Q180 ${187 + 17 * m} ${185 + m * 4} ${194 + 25 * m} Q180 ${200 + 26 * m} ${175 - m * 4} ${194 + 25 * m}Z` : '')
      show(p.smile, m <= 0.06)
    },
  })

  // Bandages wound around a shape (clipped to it): drawn from the bottom turn up, so each one overlaps the next and
  // drops a wedge of shade on it, thick at one end like loose cloth.
  const turns = (x0: number, x1: number, edges: readonly Edge[], [cloth, light, under]: Tones) => {
    const mid = (x0 + x1) / 2
    return edges
      .map(([l, m, r], i) => (
        <g key={i}>
          <path fill={under} d={`M${x0} ${l} Q${mid} ${m} ${x1} ${r} V${r + (i % 2 ? 0 : 8)} Q${mid} ${m + 9} ${x0} ${l + (i % 2 ? 8 : 0)} Z`} />
          <path fill={i % 2 ? light : cloth} d={`M${x0} ${l} Q${mid} ${m} ${x1} ${r} V${edges[0][2] - 80} H${x0} Z`} />
        </g>
      ))
      .reverse()
  }
  // A wrapped shape: the lit turns, then the same turns again in the deeper tones on its shade side.
  const wrapped = (name: string, d: string, x0: number, x1: number, edges: readonly Edge[], shade: string) => (
    <>
      <clipPath id={`${id}-${name}`}>
        <path d={d} />
      </clipPath>
      <clipPath id={`${id}-${name}Shade`}>
        <path d={shade} />
      </clipPath>
      <path fill={edges.length % 2 ? WRAP_LIGHT : WRAP} d={d} />
      <g clipPath={`url(#${id}-${name})`}>
        {turns(x0, x1, edges, LIT)}
        <g clipPath={`url(#${id}-${name}Shade)`}>
          <path fill={edges.length % 2 ? SHADED[1] : SHADED[0]} d={d} />
          {turns(x0, x1, edges, SHADED)}
        </g>
      </g>
    </>
  )

  const BODY = 'M126 250 C126 228 144 222 180 222 C216 222 234 228 235 250 L247 362 C250 398 110 398 113 362 Z'
  const HEAD = 'M180 44 C246 44 282 92 282 144 C282 200 242 236 180 236 C118 236 78 200 78 144 C78 92 114 44 180 44 Z'
  // An arm with a round shoulder that hides behind her body, and a round mitten hand with a little thumb.
  const ARM = 'M-20 0 C-20 -26 20 -26 20 0 L18 66 C32 72 37 90 27 101 C16 112 -14 112 -24 102 C-29 97 -30 91 -28 87 C-37 82 -34 69 -24 69 C-21 69 -19 68 -18 64 Z'
  const RIBBON = 'M226 62 C262 36 298 46 324 24 C322 50 306 62 319 86 C290 80 262 94 230 92 Z'
  const FACE_SHAPE = 'M95 128 C140 112 220 112 265 128 C272 152 266 190 248 206 C222 226 138 226 112 206 C94 190 88 152 95 128 Z'

  const leg = (s: 'L' | 'R') => {
    const x = s === 'L' ? 0 : 47
    return wrapped(
      `leg${s}`,
      `M${135 + x} 370 L${133 + x} 440 C${131 + x} 460 ${140 + x} 465 ${156 + x} 465 C${172 + x} 465 ${180 + x} 460 ${179 + x} 440 L${178 + x} 370 Z`,
      128 + x,
      184 + x,
      s === 'L' ? [[398, 404, 396], [416, 418, 424], [440, 446, 436]] : [[396, 404, 398], [424, 418, 416], [436, 446, 440]],
      // The hem's shade on top, then her shade side.
      `M${126 + x} 366 V392 Q${156 + x} 404 ${166 + x} 398 C${170 + x} 420 ${170 + x} 446 ${158 + x} 470 H${190 + x} V366 Z`,
    )
  }
  const lower = (
    <>
      <path fill={WRAP_DEEP} d="M170 380 H190 V400 Q181 420 180 434 Q179 420 170 400 Z" />
      {leg('L')}
      {leg('R')}
      {wrapped(
        'body',
        BODY,
        108,
        252,
        [[258, 270, 250], [274, 288, 284], [308, 316, 300], [324, 340, 334], [358, 366, 350]],
        // Her head's shade across her shoulders, then her right side and the hem.
        'M100 216 V236 Q176 262 204 251 C216 249 221 262 223 280 C227 306 230 330 216 356 C196 378 146 380 108 366 V400 H260 V216 Z',
      )}
      <path fill={WRAP_DEEP} d="M110 210 H250 V232 Q180 254 110 232 Z" clipPath={`url(#${id}-body)`} />
      {/* A loose bandage end at her hip */}
      <path fill={WRAP_DARK} d="M122 334 C134 346 132 366 112 384 L108 350 Z" clipPath={`url(#${id}-body)`} />
      <path fill={WRAP_LIGHT} d="M126 326 C104 336 92 362 98 390 C110 384 122 368 130 346 C133 336 132 328 126 326 Z" />
      <path fill={WRAP} d="M126 326 C132 328 133 336 130 346 C122 368 110 384 98 390 C102 366 114 344 126 326 Z" />
    </>
  )
  // Drawn for her left; the other one is its mirror, so the shade is always underneath.
  const arm = (s: 'L' | 'R') => (
    <g key={`arm${s}`} ref={part(s === 'L' ? 'armL' : 'armR')}>
      <g transform={s === 'R' ? 'scale(-1 1)' : undefined}>
        {wrapped(
          `arm${s}`,
          ARM,
          -40,
          40,
          [[14, 14, 4], [26, 32, 38], [58, 52, 48], [62, 74, 70]],
          'M-40 -30 H40 V116 H-10 C14 108 22 92 14 76 C6 60 8 30 6 10 Q-10 4 -40 8 Z',
        )}
      </g>
    </g>
  )
  const head = (
    <g ref={part('head')}>
      <g ref={part('ribbon')}>
        <clipPath id={`${id}-ribbon`}>
          <path d={RIBBON} />
        </clipPath>
        <path fill={WRAP} d={RIBBON} />
        <path fill={WRAP_DARK} clipPath={`url(#${id}-ribbon)`} d="M226 74 C262 60 288 74 326 52 V100 H226 Z" />
      </g>
      {wrapped(
        'head',
        HEAD,
        72,
        288,
        [[84, 58, 62], [92, 84, 100], [128, 98, 118], [146, 150, 152], [172, 176, 166], [186, 196, 194]],
        'M236 40 C262 84 274 150 236 192 C206 222 140 222 98 190 L70 200 V250 H300 V40 Z',
      )}
      {/* Her face peeks out between the wraps: a soft pink window, shaded by the bandage over her brow */}
      <path fill={FACE} d={FACE_SHAPE} />
      <clipPath id={`${id}-face`}>
        <path d={FACE_SHAPE} />
      </clipPath>
      <g clipPath={`url(#${id}-face)`}>
        <path fill={FACE_DARK} d="M80 106 H280 V230 H96 V206 C150 224 226 220 248 184 C256 168 258 152 254 134 C210 122 140 122 90 138 Z" />
      </g>
      <ellipse ref={part('blushL')} fill="#FF6F9E" opacity="0.55" rx="17" ry="10" transform="translate(120 178)" />
      <ellipse ref={part('blushR')} fill="#FF6F9E" opacity="0.55" rx="17" ry="10" transform="translate(240 178)" />
      <g ref={part('eyesOpen')}>
        {[140, 220].map((x) => (
          <g key={x} transform={`translate(${x} 152)`}>
            <path {...line(3.5)} d={x === 140 ? 'M-15 -15 Q-22 -17 -25 -22 M-19 -7 Q-25 -7 -29 -10' : 'M15 -15 Q22 -17 25 -22 M19 -7 Q25 -7 29 -10'} />
            <ellipse fill="#2E1C1A" rx="21" ry="24" />
            <g ref={part(x === 140 ? 'pupilL' : 'pupilR')}>
              <circle fill="#fff" cx="-6" cy="-9" r="7.5" />
              <circle fill="#fff" cx="7" cy="7" r="3.2" />
            </g>
          </g>
        ))}
      </g>
      <g ref={part('eyesClosed')} style={{ display: 'none' }}>
        <path {...line(4.5)} d="M120 150 Q140 164 160 150 M200 150 Q220 164 240 150" />
      </g>
      <g ref={part('eyesHappy')} style={{ display: 'none' }}>
        <path {...line(5)} d="M120 158 Q140 138 160 158 M200 158 Q220 138 240 158" />
      </g>
      <path ref={part('mouth')} fill="#9C2F4A" d="" />
      <path ref={part('tongue')} fill={TONGUE} d="" />
      <g ref={part('smile')}>
        <path fill="#9C2F4A" d="M163 190 Q180 187 197 190 Q193 210 180 210 Q167 210 163 190Z" />
        <path fill={TONGUE} d="M170 204 Q180 196 190 204 Q186 210 180 210 Q174 210 170 204Z" />
      </g>
    </g>
  )

  return (
    <svg ref={svg} viewBox="0 0 360 480" aria-label="Tutu the mummy" style={{ height, aspectRatio: '360 / 480', overflow: 'visible', display: 'block', ...style }}>
      <ellipse ref={part('shadow')} rx="80" ry="10" fill="#6B3A2A" opacity="0.18" />
      <g ref={part('root')}>
        {(['L', 'R'] as const).map(arm)}
        {lower}
        {head}
      </g>
    </svg>
  )
})
