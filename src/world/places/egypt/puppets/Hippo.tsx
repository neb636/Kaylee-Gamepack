// The baby hippo of the Nile: a layered SVG puppet, drawn by hand in flat tones with no outline. She breathes, blinks, watches her finger, flicks her
// ears and talks in her own voice. In the river (`swimming`) only her head shows above the water: she can pop up, dive,
// blow a fountain and giggle. On land (the market, the light show) she stands on her stubby feet and can jump, dance,
// wiggle, cheer and nod like the other guests. She can balance a lotus on her head, or wear a lotus crown.
import { forwardRef, useId, useRef, type CSSProperties } from 'react'
import { bell, clamp, setA, setT, show, smooth, span, spring, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { INK } from '../../../kit/ink'
import { LotusArt } from '../Lotus'

export interface HippoProps {
  height?: string
  style?: CSSProperties
  onTap?: () => void
  /** In the river: everything below her chin is under water. */
  swimming?: boolean
  /** Starts under water (`play('pop')` brings her up). */
  under?: boolean
  /** A lotus balanced on her head. */
  lotus?: boolean
  /** Her lotus crown. */
  crown?: boolean
}

const SKIN = '#C9B8F6'
const SHADE = '#AE9BEA'
const LIGHT = '#E1D7FF'
const PINK = '#FFB3C4'
const PINK_SHADE = '#F497B4'
/** Skin in the shade under her chin. */
const DEEP_SHADE = '#9F8BE1'
/** Her muzzle's shade side. */
const MUZZLE_SHADE = '#C6B6F4'
const WATER = '#8CCFFF'
const WATER_SHADE = '#62B4F2'
/** Small face details only: her smile, lashes and happy eyes. */
const line = (w: number, color = INK) => ({ fill: 'none', stroke: color, strokeWidth: w, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const })

const BODY = 'M200 248 C284 248 334 290 334 342 C334 394 282 424 200 424 C118 424 66 394 66 342 C66 290 116 248 200 248 Z'
const HEAD = 'M200 90 C262 90 294 123 294 168 C294 180 292 190 288 198 C320 208 338 232 338 262 C338 301 291 324 200 324 C109 324 62 301 62 262 C62 232 80 208 112 198 C108 190 106 180 106 168 C106 123 138 90 200 90 Z'

export const HIPPO_ACTIONS = { pop: 0.7, dive: 0.6, spout: 1.1, giggle: 0.8, jump: 0.75, dance: 1.4, wiggle: 0.6, cheer: 1.2, nod: 0.6 }
/** How far down "under water" is, in her drawing's units. */
const DEEP = 250
/** The waterline in her drawing (of 440): place her so this row sits on the water. */
export const HIPPO_WATERLINE = 318 / 440

type Part = 'root' | 'head' | 'earL' | 'earR' | 'eyeL' | 'eyeR' | 'openL' | 'openR' | 'happyL' | 'happyR' | 'pupilL' | 'pupilR' | 'mouth' | 'tongue' | 'teeth' | 'smile' | 'spout' | 'ripple' | 'shadow'

/** The baby hippo. Actions: pop, dive, spout, giggle (river); jump, dance, wiggle, cheer, nod (land). Voice: hippo. */
export const Hippo = forwardRef<PuppetHandle, HippoProps>(function Hippo({ height, style, onTap, swimming, under, lotus, crown }, ref) {
  const st = useRef({ under: !!under, last: null as string | null, headRot: 0, earL: spring(150, 9), earR: spring(150, 9), flick: 0, nextFlick: 2.5 }).current
  const id = useId()
  const { svg, part } = usePuppet<Part>(ref, {
    voice: 'hippo',
    actions: HIPPO_ACTIONS,
    eyes: [200, 176],
    frame: (f, p) => {
      const { t, dt, look } = f
      const q = f.p
      const act = f.action
      if (st.last === 'dive' && act !== 'dive') st.under = true
      if (act === 'pop') st.under = false
      st.last = act
      const env = smooth(span(q, 0, 0.15)) * (1 - smooth(span(q, 0.85, 1)))

      const breath = Math.sin(t * 2.1)
      let sx = 1 - breath * 0.008
      let sy = 1 + breath * 0.012
      let y = swimming ? Math.sin(t * 1.7) * 5 : 0
      let rot = 0
      let headRot = Math.sin(t * 1.1) * 1.6 + look.x * 4
      let happy = false
      let mouth = f.mouth
      let spout = 0

      if (st.under) y = DEEP
      if (act === 'pop') {
        // Up through the surface: overshoot, then settle with a wobble.
        const up = smooth(span(q, 0, 0.45))
        y = DEEP * (1 - up) - bell(span(q, 0.3, 0.75)) * 34
        const land = wobble(span(q, 0.5, 1), 2)
        sx *= 1 + land * 0.07
        sy *= 1 - land * 0.07 + bell(span(q, 0.1, 0.5)) * 0.08
        happy = q > 0.3
        mouth = Math.max(mouth, 0.5 * bell(span(q, 0.3, 1)))
      } else if (act === 'dive') {
        const crouch = bell(span(q, 0, 0.3))
        y = -crouch * 16 + DEEP * smooth(span(q, 0.25, 1))
        sy *= 1 + crouch * 0.06
      } else if (act === 'spout' || act === 'cheer') {
        spout = bell(span(q, 0.08, 0.95))
        headRot += Math.sin(q * Math.PI * 4) * 4 * env
        happy = true
        mouth = Math.max(mouth, 0.45 * env)
        if (act === 'cheer') {
          const air = bell(span(q, 0.15, 0.7))
          y -= air * 46
          sy *= 1 + air * 0.08
          sx *= 1 - air * 0.05
        }
      } else if (act === 'giggle' || act === 'wiggle') {
        const w = wobble(q, 3)
        rot = w * 7
        sx *= 1 + w * 0.06
        sy *= 1 - w * 0.06
        happy = true
        mouth = Math.max(mouth, 0.5 * env)
      } else if (act === 'jump') {
        const crouch = bell(span(q, 0, 0.22))
        const air = bell(span(q, 0.22, 0.7))
        const land = wobble(span(q, 0.7, 1), 2)
        sx *= 1 + crouch * 0.12 - air * 0.07 + land * 0.1
        sy *= 1 - crouch * 0.15 + air * 0.1 - land * 0.12
        y -= air * 60
        happy = air > 0.2
      } else if (act === 'dance') {
        const beat = q * Math.PI * 6
        rot = Math.sin(beat) * 9 * bell(q)
        y -= Math.abs(Math.sin(beat)) * 24 * env
        headRot += Math.sin(beat + 0.6) * 6 * env
        happy = true
        mouth = Math.max(mouth, 0.35 * env)
      } else if (act === 'nod') {
        headRot += 0
        sy *= 1 - bell(q) * 0.07
        sx *= 1 + bell(q) * 0.04
        happy = true
      }
      // Talking: little bobs.
      headRot += Math.sin(t * 10) * f.mouth * 2.5
      y -= f.mouth * 3

      if (t > st.nextFlick) {
        st.flick = t
        st.nextFlick = t + 2.5 + Math.random() * 4
      }
      const flick = t - st.flick < 0.3 ? Math.sin(((t - st.flick) / 0.3) * Math.PI * 2) * 16 : 0
      const vel = (headRot - st.headRot) / Math.max(dt, 0.001)
      st.headRot = headRot
      const earL = st.earL.step(clamp(-vel * 0.05, -18, 18) - flick, dt)
      const earR = st.earR.step(clamp(-vel * 0.05, -18, 18) + flick * 0.4, dt)

      setT(p.root, `translate(0 ${y}) rotate(${rot} 200 420) translate(200 420) scale(${sx} ${sy}) translate(-200 -420)`)
      setT(p.head, `rotate(${headRot} 200 300)`)
      setT(p.earL, `rotate(${earL} 132 128)`)
      setT(p.earR, `rotate(${earR} 268 128)`)
      setT(p.shadow, `translate(200 428) scale(${clamp(1 + y / 200, 0.5, 1)})`)

      const shut = 1 - f.blink
      for (const [eye, open, arc, pupil, x] of [
        [p.eyeL, p.openL, p.happyL, p.pupilL, 156],
        [p.eyeR, p.openR, p.happyR, p.pupilR, 244],
      ] as const) {
        setT(eye, `translate(${x} 176) scale(1 ${happy ? 1 : Math.max(0.08, 1 - shut)})`)
        show(open, !happy)
        show(arc, happy)
        setT(pupil, `translate(${look.x * 3.5} ${look.y * 3.5})`)
      }

      const m = Math.min(1, mouth)
      if (m > 0.06) {
        const w = 44 + m * 10
        const d = 40 * m
        setA(p.mouth, 'd', `M${200 - w} 272 Q200 ${268 - m * 2} ${200 + w} 272 Q${200 + w * 0.8} ${272 + d} 200 ${274 + d} Q${200 - w * 0.8} ${272 + d} ${200 - w} 272Z`)
        // Her tongue lies on the bottom curve of the open mouth.
        setA(p.tongue, 'd', m > 0.25 ? `M${200 - w * 0.55} ${273 + d * 0.86} Q200 ${270 + d * 0.3} ${200 + w * 0.55} ${273 + d * 0.86} Q200 ${273 + d * 1.04} ${200 - w * 0.55} ${273 + d * 0.86}Z` : '')
        show(p.teeth, m > 0.3)
      } else {
        setA(p.mouth, 'd', '')
        setA(p.tongue, 'd', '')
        show(p.teeth, false)
      }
      show(p.smile, m <= 0.06)

      show(p.spout, spout > 0.02)
      setT(p.spout, `translate(200 110) scale(${0.7 + spout * 0.3} ${spout})`)
      // The ring she makes in the water: wider when she moves through the surface, gone when she's deep.
      if (swimming) {
        const through = 1 - clamp(Math.abs(y - DEEP * 0.5) / (DEEP * 0.5))
        const k = st.under && !act ? 0 : 1 + through * 0.35 + Math.sin(t * 2.4) * 0.03
        setT(p.ripple, `translate(200 318) scale(${k})`)
      }
    },
  })

  const ear = (s: 'L' | 'R') => {
    const x = s === 'L' ? 126 : 274
    return (
      <g ref={part(s === 'L' ? 'earL' : 'earR')}>
        <ellipse cx={x} cy="110" rx="29" ry="31" fill={s === 'L' ? SKIN : SHADE} />
        <ellipse cx={x} cy="113" rx="15" ry="17" fill={s === 'L' ? PINK : PINK_SHADE} />
      </g>
    )
  }

  // A stubby foot: its top melts into her leg, and three pale nails sit on the toes.
  const foot = (x: number) => (
    <g key={x}>
      <path fill={SKIN} d={`M${x - 36} 372 C${x - 34} 350 ${x + 34} 350 ${x + 36} 372 C${x + 38} 386 ${x + 47} 394 ${x + 47} 411 C${x + 47} 428 ${x + 28} 435 ${x} 435 C${x - 28} 435 ${x - 47} 428 ${x - 47} 411 C${x - 47} 394 ${x - 38} 386 ${x - 36} 372 Z`} />
      <path fill={SHADE} d={`M${x + 36} 366 C${x + 36} 368 ${x + 36} 370 ${x + 36} 372 C${x + 38} 386 ${x + 47} 394 ${x + 47} 411 C${x + 47} 428 ${x + 28} 435 ${x} 435 C${x + 24} 428 ${x + 33} 416 ${x + 30} 398 C${x + 28} 386 ${x + 30} 374 ${x + 36} 366 Z`} />
      <path fill={LIGHT} d={`M${x - 31} 427 C${x - 34} 412 ${x - 17} 410 ${x - 15} 431 Q${x - 24} 430 ${x - 31} 427 Z M${x - 10} 432 C${x - 11} 412 ${x + 11} 412 ${x + 10} 432 Q${x} 434 ${x - 10} 432 Z`} />
      <path fill="#D2C4FB" d={`M${x + 31} 427 C${x + 34} 412 ${x + 17} 410 ${x + 15} 431 Q${x + 24} 430 ${x + 31} 427 Z`} />
    </g>
  )

  return (
    <svg ref={svg} viewBox="0 0 400 440" onPointerDown={onTap && ((e) => (e.stopPropagation(), onTap()))} role={onTap ? 'button' : undefined} aria-label="Hippo" style={{ height, aspectRatio: '400 / 440', overflow: 'visible', display: 'block', touchAction: onTap ? 'none' : undefined, ...style }}>
      <defs>
        <clipPath id={`${id}-water`}>
          <rect x="-200" y="-400" width="800" height="718" />
        </clipPath>
        {(
          [
            ['body', BODY],
            ['head', HEAD],
          ] as const
        ).map(([name, d]) => (
          <clipPath key={name} id={`${id}-${name}`}>
            <path d={d} />
          </clipPath>
        ))}
      </defs>
      {!swimming && <ellipse ref={part('shadow')} rx="130" ry="13" fill="#4B3A8C" opacity="0.16" />}
      <g clipPath={swimming ? `url(#${id}-water)` : undefined}>
        <g ref={part('root')}>
          {/* body and feet (under water when she swims) */}
          <path fill={SKIN} d={BODY} />
          <g clipPath={`url(#${id}-body)`}>
            <path fill={SHADE} d="M322 270 C322 318 308 350 294 368 C288 384 256 394 200 394 C140 394 92 384 60 352 V440 H350 V270 Z" />
            {/* her head's soft shade on her chest */}
            <path fill={DEEP_SHADE} d="M50 240 H350 V288 C322 324 272 340 200 340 C128 340 78 324 50 288 Z" />
          </g>
          {[142, 258].map(foot)}
          <g ref={part('head')}>
            {ear('L')}
            {ear('R')}
            <path fill={SKIN} d={HEAD} />
            <g clipPath={`url(#${id}-head)`}>
              <path fill={SHADE} d="M250 80 C282 118 284 164 266 200 C300 212 324 234 322 262 C318 300 262 312 200 312 C130 312 82 300 62 262 L40 262 V340 H360 V80 Z" />
              <ellipse fill={LIGHT} cx="160" cy="113" rx="24" ry="8.5" transform="rotate(-28 160 113)" />
            </g>
            <path fill={MUZZLE_SHADE} d="M200 214 C264 214 322 232 322 263 C322 294 276 312 200 312 C124 312 78 294 78 263 C78 232 136 214 200 214 Z" />
            <path fill={LIGHT} d="M197 216 C258 216 312 232 312 259 C312 287 268 303 197 303 C126 303 82 288 82 261 C82 233 136 216 197 216 Z" />
            <ellipse cx="102" cy="254" rx="20" ry="12" fill="#FF9DB0" opacity="0.8" />
            <ellipse cx="298" cy="254" rx="20" ry="12" fill="#FF9DB0" opacity="0.8" />
            {(['L', 'R'] as const).map((s) => (
              <g key={s} ref={part(s === 'L' ? 'eyeL' : 'eyeR')} transform={`translate(${s === 'L' ? 156 : 244} 176)`}>
                <g ref={part(s === 'L' ? 'openL' : 'openR')}>
                  <path {...line(4)} d={s === 'L' ? 'M-13 -13 Q-20 -15 -24 -21 M-16 -5 Q-23 -5 -28 -9' : 'M13 -13 Q20 -15 24 -21 M16 -5 Q23 -5 28 -9'} />
                  <ellipse fill="#2E1C1A" rx="17" ry="21" />
                  <g ref={part(s === 'L' ? 'pupilL' : 'pupilR')}>
                    <circle fill="#fff" cx="-5" cy="-8" r="6.5" />
                    <circle fill="#fff" cx="6" cy="7" r="3" />
                  </g>
                </g>
                <path ref={part(s === 'L' ? 'happyL' : 'happyR')} {...line(6)} d="M-17 5 Q0 -15 17 5" style={{ display: 'none' }} />
              </g>
            ))}
            <ellipse cx="166" cy="240" rx="10" ry="6.5" fill="#7B66C4" transform="rotate(-14 166 240)" />
            <ellipse cx="234" cy="240" rx="10" ry="6.5" fill="#7B66C4" transform="rotate(14 234 240)" />
            <path ref={part('mouth')} fill="#9C2F4A" d="" />
            <path ref={part('tongue')} fill="#FF8296" d="" />
            <g ref={part('teeth')} style={{ display: 'none' }}>
              <rect x="172" y="270" width="16" height="13" rx="5" fill="#fff" />
              <rect x="212" y="270" width="16" height="13" rx="5" fill="#fff" />
            </g>
            <path ref={part('smile')} {...line(5)} d="M152 274 Q200 300 248 274" />
            {/* the fountain she blows */}
            <g ref={part('spout')} style={{ display: 'none' }}>
              <path fill={WATER} d="M-15 0 C-19 -62 -54 -100 -76 -68 C-52 -84 -32 -50 -9 0 Z" />
              <path fill={WATER_SHADE} d="M15 0 C19 -62 54 -100 76 -68 C52 -84 32 -50 9 0 Z" />
              <path fill={WATER} d="M-11 0 C-13 -70 -8 -114 0 -128 C8 -114 13 -70 11 0 Z" />
              <path fill={WATER_SHADE} d="M0 -128 C8 -114 13 -70 11 0 H3 C6 -60 5 -100 0 -128 Z" />
              <path {...line(4, '#E9F8FF')} d="M-3 -100 C-6 -76 -6 -40 -5 -10" />
              {[
                [-86, -44, 8],
                [86, -44, 8],
                [-34, -118, 7],
                [34, -118, 7],
              ].map(([x, y, d]) => (
                <g key={x}>
                  <circle cx={x} cy={y} r={d} fill={WATER} />
                  <circle cx={x - 2} cy={y - 2} r={d * 0.45} fill="#E9F8FF" />
                </g>
              ))}
            </g>
            {lotus && (
              <g transform="translate(140 22) scale(1.2)">
                <LotusArt pad={false} />
              </g>
            )}
            {crown && (
              <g>
                <g transform="translate(96 58) rotate(-20 50 64) scale(0.74)">
                  <LotusArt pad={false} />
                </g>
                <g transform="translate(230 58) rotate(20 50 64) scale(0.74)">
                  <LotusArt pad={false} />
                </g>
                <g transform="translate(156 34) scale(0.88)">
                  <LotusArt pad={false} />
                </g>
              </g>
            )}
          </g>
        </g>
      </g>
      {swimming && (
        <g ref={part('ripple')} transform="translate(200 318)">
          <ellipse rx="164" ry="19" fill="none" stroke="#fff" strokeWidth="7" opacity="0.75" />
          <ellipse rx="190" ry="24" fill="none" stroke="#fff" strokeWidth="4" opacity="0.4" />
        </g>
      )}
    </svg>
  )
})
