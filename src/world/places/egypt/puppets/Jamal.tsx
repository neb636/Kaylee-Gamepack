// Jamal the camel: a layered SVG puppet, drawn by hand in the flat look: no outlines, form from a base, a shade
// (right and underneath) and a light tone, ink only for the little face details. Side view with his head turned to her.
// His long neck sways on a spring (so his head lags and bobs when he walks), his droopy eyelids blink slowly, his jaw
// chews, and his tail swishes. Actions: walk (four legs stepping), chew, cheer, shake (no, no), nod, wiggle, dance.
// Voice: jamal.
import { forwardRef, useId, useRef, type CSSProperties } from 'react'
import { bell, clamp, lerp, setA, setT, show, smooth, span, spring, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { INK } from '../../../kit/ink'

export interface JamalProps {
  height?: string
  style?: CSSProperties
  flip?: boolean
  onTap?: () => void
}

// Warmer than the sand he stands on, so his edge holds without a line.
const FUR = '#F1BD85'
const FUR_DARK = '#DC9D66'
const FUR_DEEP = '#C98853'
const FUR_LIGHT = '#F8D2A4'
const MUZZLE = '#FFE9CC'
const MUZZLE_DARK = '#F6CDA0'
const HOOF = '#93593F'
const HOOF_DARK = '#74422F'
const CLOTH = '#FF8FB8'
const CLOTH_DARK = '#EE6C9E'
const CLOTH_LIGHT = '#FFB3CF'
const GOLD = '#FFC83D'
const GOLD_DARK = '#EFA52A'
/** A thin line for the small details: smile, lashes, creases. */
const line = (w: number, color = INK) => ({ fill: 'none', stroke: color, strokeWidth: w, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const })
/** His eyes: where they are, and how big. */
const EYES = [426, 474]
const EYE = { y: 95, rx: 13, ry: 16 }

export const JAMAL_ACTIONS = { walk: 1.1, chew: 1.3, cheer: 1.1, shake: 0.9, nod: 0.7, wiggle: 0.6, dance: 1.8 }

type Leg = 'legBL' | 'legBR' | 'legFL' | 'legFR'
type Part = 'root' | 'shadow' | 'neck' | 'head' | 'tail' | Leg | 'eyes' | 'lidL' | 'lidR' | 'lidLineL' | 'lidLineR' | 'happy' | 'jaw' | 'mouth' | 'tongue' | 'smile' | 'earL' | 'earR'

// Leg tops (hips and shoulders), in viewBox units.
const LEGS: { id: Leg; x: number; back: boolean; phase: number }[] = [
  { id: 'legBR', x: 158, back: true, phase: Math.PI },
  { id: 'legFR', x: 330, back: true, phase: 0 },
  { id: 'legBL', x: 202, back: false, phase: 0 },
  { id: 'legFL', x: 370, back: false, phase: Math.PI },
]

/** Jamal the camel. Actions: walk, chew, cheer, shake, nod, wiggle, dance. Voice: jamal. */
export const Jamal = forwardRef<PuppetHandle, JamalProps>(function Jamal({ height, style, flip, onTap }, ref) {
  const id = useId().replace(/:/g, '')
  const st = useRef({ neck: spring(60, 7), head: spring(90, 8), tail: spring(50, 4), ears: spring(120, 7), neckRot: 0 }).current
  const { svg, part } = usePuppet<Part>(ref, {
    voice: 'jamal',
    actions: JAMAL_ACTIONS,
    eyes: [450, 95],
    frame: (f, p) => {
      const { t, dt, look } = f
      const q = f.p
      const act = f.action
      const env = smooth(span(q, 0, 0.15)) * (1 - smooth(span(q, 0.85, 1)))

      const breath = Math.sin(t * 1.6)
      let sx = 1 + breath * 0.006
      let sy = 1 - breath * 0.004
      let lift = 0
      let rot = 0
      let neckTarget = Math.sin(t * 0.9) * 3 + look.y * 3
      let headTarget = look.x * 6 + Math.sin(t * 1.3) * 2
      let lid = 0 // wide, friendly eyes; his heavy lids come down when he chews
      let happy = false
      let jaw = f.mouth * 0.9
      let tailWag = Math.sin(t * 1.4) * 8
      const legs: Record<Leg, number> = { legBL: 0, legBR: 0, legFL: 0, legFR: 0 }

      if (act === 'walk') {
        const cyc = q * Math.PI * 4
        for (const l of LEGS) legs[l.id] = Math.sin(cyc + l.phase) * 16 * env
        lift = Math.abs(Math.sin(cyc)) * 6 * env
        neckTarget += Math.sin(cyc * 2) * 5 * env
        tailWag += Math.sin(cyc) * 16
      } else if (act === 'chew') {
        jaw = Math.max(jaw, (0.2 + 0.25 * Math.abs(Math.sin(q * Math.PI * 7))) * env)
        headTarget += Math.sin(q * Math.PI * 7) * 3 * env
        lid = lerp(lid, 0.7, env)
        happy = true
      } else if (act === 'cheer') {
        const crouch = bell(span(q, 0, 0.22))
        const air = bell(span(q, 0.22, 0.7))
        const land = wobble(span(q, 0.7, 1), 2)
        sx *= 1 + crouch * 0.08 - air * 0.04 + land * 0.06
        sy *= 1 - crouch * 0.1 + air * 0.08 - land * 0.08
        lift = air * 50
        rot = -air * 6
        neckTarget -= air * 14
        legs.legFL = legs.legFR = -air * 24
        legs.legBL = legs.legBR = air * 14
        happy = true
        lid = 0
        jaw = Math.max(jaw, 0.6 * env)
        tailWag += air * 30
      } else if (act === 'shake') {
        headTarget += Math.sin(q * Math.PI * 6) * 18 * (1 - q)
      } else if (act === 'nod') {
        neckTarget += bell(q) * 12
        happy = true
      } else if (act === 'wiggle') {
        const w = wobble(q, 3)
        sx *= 1 + 0.05 * w
        sy *= 1 - 0.05 * w
        rot += w * 3
        happy = true
      } else if (act === 'dance') {
        const beat = q * Math.PI * 8
        rot = Math.sin(beat / 2) * 5 * bell(q)
        lift = Math.abs(Math.sin(beat)) * 14 * env
        neckTarget += Math.sin(beat / 2) * 12 * env
        headTarget += Math.sin(beat / 2 + 1) * 10 * env
        for (const l of LEGS) legs[l.id] = Math.sin(beat + l.phase) * 12 * env
        happy = true
        jaw = Math.max(jaw, 0.4 * env)
        tailWag = Math.sin(beat) * 30
      }
      // Talking nods his head a little.
      neckTarget += Math.sin(t * 9) * f.mouth * 3

      // The neck lags, then the head lags the neck.
      const neck = st.neck.step(neckTarget - lift * 0.1, dt)
      const vel = (neck - st.neckRot) / Math.max(dt, 0.001)
      st.neckRot = neck
      const head = st.head.step(headTarget + clamp(-vel * 0.2, -12, 12), dt)
      const ears = st.ears.step(clamp(-vel * 0.5, -25, 25), dt)
      const tail = st.tail.step(tailWag, dt)

      setT(p.root, `translate(0 ${-lift}) rotate(${rot} 260 460) translate(260 460) scale(${sx} ${sy}) translate(-260 -460)`)
      setT(p.shadow, `translate(262 464) scale(${1 - Math.min(0.4, lift / 200)})`)
      setT(p.neck, `rotate(${neck} 352 236)`)
      setT(p.head, `rotate(${head} 440 150)`)
      setT(p.tail, `rotate(${tail} 102 228)`)
      setT(p.earL, `rotate(${-ears} 414 70)`)
      setT(p.earR, `rotate(${ears} 490 70)`)
      for (const l of LEGS) setT(p[l.id], `rotate(${legs[l.id]} ${l.x} 300)`)

      const closed = happy ? 0 : Math.max(lid, 1 - f.blink)
      show(p.eyes, !happy)
      show(p.happy, happy)
      // Heavy eyelids: a fur-colored lid slides down inside each eye, with a line along its edge.
      for (const [lidEl, edge, x] of [
        [p.lidL, p.lidLineL, EYES[0]],
        [p.lidR, p.lidLineR, EYES[1]],
      ] as const) {
        const top = EYE.y - EYE.ry
        const y = top + 2 + (EYE.ry * 2 - 2) * clamp(closed)
        setA(lidEl, 'd', closed <= 0.04 ? '' : `M${x - EYE.rx - 2} ${top - 4} H${x + EYE.rx + 2} V${y} Q${x} ${y - 4} ${x - EYE.rx - 2} ${y} Z`)
        const w = EYE.rx * Math.sqrt(Math.max(0, 1 - ((y - EYE.y) / EYE.ry) ** 2))
        setA(edge, 'd', closed > 0.04 ? `M${x - w} ${y} Q${x} ${y - 4} ${x + w} ${y}` : '')
      }
      const j = Math.min(1, jaw)
      setT(p.jaw, `translate(0 ${j * 6})`)
      show(p.smile, j <= 0.05)
      const drop = 9 + 19 * j
      setA(p.mouth, 'd', j > 0.05 ? `M448 146 Q472 ${146 + drop} 496 146 Q472 149 448 146 Z` : '')
      // His tongue sits on the bottom curve of the open mouth.
      setA(p.tongue, 'd', j > 0.25 ? `M460 ${146 + drop * 0.375} Q472 ${146 + drop * 0.625} 484 ${146 + drop * 0.375} Q472 ${146 + drop * 0.2} 460 ${146 + drop * 0.375} Z` : '')
    },
  })

  // A plump leg: a round hip that hides in the body as it swings, a soft knee, a wide two-toed foot.
  const leg = ({ id: name, x, back }: (typeof LEGS)[number]) => {
    const d = `M${x - 29} 298 C${x - 29} 260 ${x + 25} 260 ${x + 25} 298 C${x + 25} 326 ${x + 19} 344 ${x + 19} 368 C${x + 19} 388 ${x + 16} 406 ${x + 17} 430 L${x - 16} 430 C${x - 15} 406 ${x - 20} 388 ${x - 19} 368 C${x - 19} 346 ${x - 29} 330 ${x - 29} 298 Z`
    return (
      <g key={name} ref={part(name)}>
        <clipPath id={`${id}-${name}`}>
          <path d={d} />
        </clipPath>
        <path fill={HOOF} d={`M${x - 16} 424 C${x - 24} 436 ${x - 25} 459 ${x - 8} 459 H${x + 11} C${x + 28} 459 ${x + 26} 436 ${x + 17} 424 Z`} />
        <path {...line(3.5, HOOF_DARK)} d={`M${x + 3} 446 V456`} />
        <path fill={back ? FUR_DARK : FUR} d={d} />
        <g clipPath={`url(#${id}-${name})`}>
          {/* a far leg sits in his belly's shade; a near one has a shade side */}
          {back ? (
            <path fill={FUR_DEEP} d={`M${x - 40} 290 H${x + 40} V356 Q${x} 372 ${x - 40} 354 Z`} />
          ) : (
            <path fill={FUR_DARK} d={`${name === 'legFL' ? `M${x + 32} 262 L${x + 10} 266 C${x + 13} 296` : `M${x + 32} 270 C${x + 18} 292`} ${x + 9} 340 ${x + 8} 370 L${x + 7} 434 H${x + 32} Z`} />
          )}
        </g>
      </g>
    )
  }

  const tail = (
    <g ref={part('tail')}>
      <path fill={FUR_DARK} d="M118 216 C88 228 74 262 82 312 L98 310 C94 276 102 256 124 246 Z" />
      <path fill={HOOF} d="M80 300 C68 318 72 342 92 348 C108 338 112 316 100 299 C94 294 86 294 80 300 Z" />
      <path {...line(3.5, HOOF_DARK)} d="M90 314 C87 322 88 330 91 336" />
    </g>
  )

  // A round body with one big hump
  const trunk = 'M100 244 C100 200 136 180 178 178 C190 118 232 92 262 92 C298 92 330 124 342 178 C382 180 408 206 408 248 C408 308 364 342 300 342 L184 342 C132 342 100 306 100 244 Z'
  const body = (
    <>
      <path fill={FUR} d={trunk} />
      <g clipPath={`url(#${id}-trunk)`}>
        <path fill={FUR_DARK} d="M96 268 C122 330 330 330 362 302 C382 284 380 228 391 195 L400 180 L430 190 V360 H90 Z" />
        <path fill={FUR_LIGHT} d="M96 262 C92 200 130 172 184 174 V188 C140 190 114 212 101 272 L96 272 Z" />
        {/* the blanket's soft shade on his side */}
        <path fill={FUR_DARK} opacity="0.55" d="M166 232 H350 Q353 246 343 250 Q262 271 173 250 Q163 246 166 232 Z" />
      </g>
    </>
  )

  const neckShape = 'M306 236 C318 190 362 156 386 126 C402 108 430 106 444 124 C456 140 452 162 438 174 C420 192 408 214 406 240 C402 300 306 300 306 236 Z'
  const skull = 'M452 46 C494 46 517 73 515 105 C530 118 531 150 507 164 C488 175 456 175 436 167 C408 155 394 131 396 102 C398 70 420 46 452 46 Z'
  const neckAndHead = (
    <g ref={part('neck')}>
      <path fill={FUR} d={neckShape} />
      <g clipPath={`url(#${id}-neck)`}>
        <path fill={FUR_DARK} d="M380 120 C388 156 410 176 420 178 C408 184 398 190 392 202 C388 216 386 236 386 250 L430 260 L470 120 Z" />
      </g>
      <g ref={part('head')}>
        <g ref={part('earL')}>
          <path fill={FUR} d="M404 88 C384 70 382 48 392 40 C410 42 428 56 430 74 Z" />
          <path fill="#FF9DB0" d="M405 77 C394 66 391 54 395 49 C406 53 416 62 418 72 Z" />
        </g>
        <g ref={part('earR')}>
          <path fill={FUR_DARK} d="M502 88 C522 70 524 48 514 40 C496 42 478 56 476 74 Z" />
          <path fill="#F5879F" d="M501 77 C512 66 515 54 511 49 C500 53 490 62 488 72 Z" />
        </g>
        {/* A round head and a big soft muzzle */}
        <path fill={FUR} d={skull} />
        <g clipPath={`url(#${id}-skull)`}>
          <path fill={FUR_DARK} d="M486 40 C508 70 508 96 502 112 C520 150 490 166 462 164 C436 164 412 146 400 128 L390 180 H540 V40 Z" />
          <ellipse fill={FUR_LIGHT} cx="426" cy="66" rx="20" ry="9" transform="rotate(-40 426 66)" />
        </g>
        {/* a tuft of hair between his ears */}
        <path fill={FUR_DARK} d="M428 58 C420 42 434 30 446 37 C450 24 470 26 470 39 C484 36 488 50 478 58 C474 66 464 66 460 60 C456 70 444 70 441 61 C437 64 431 63 428 58 Z" />
        <g ref={part('jaw')}>
          <path fill={MUZZLE_DARK} d="M432 136 C432 118 458 110 482 112 C508 114 520 128 516 146 C512 160 490 166 468 164 C446 162 432 152 432 136 Z" />
          <path fill={MUZZLE} d="M432 136 C432 118 458 110 482 112 C502 114 512 126 509 139 C505 153 486 159 466 157 C446 155 433 148 432 136 Z" />
          <path ref={part('mouth')} fill="#9C2F4A" d="" />
          <path ref={part('tongue')} fill="#FF8296" d="" />
          <path ref={part('smile')} {...line(4)} d="M450 143 Q472 155 494 143" />
          <ellipse cx="466" cy="127" rx="5" ry="3.6" fill="#B98556" transform="rotate(-14 466 127)" />
          <ellipse cx="490" cy="126" rx="5" ry="3.6" fill="#B98556" transform="rotate(14 490 126)" />
        </g>
        <ellipse fill="#FF9DB0" opacity="0.8" cx="414" cy="128" rx="13" ry="8" />
        <g ref={part('eyes')}>
          <path {...line(3.5)} d="M415 88 Q410 87 407 82 M485 88 Q490 87 493 82" />
          {EYES.map((x, i) => (
            <g key={x}>
              <clipPath id={`${id}-eye${i}`}>
                <ellipse cx={x} cy={EYE.y} rx={EYE.rx} ry={EYE.ry} />
              </clipPath>
              <g transform={`translate(${x} ${EYE.y})`}>
                <ellipse fill="#2E1C1A" rx={EYE.rx} ry={EYE.ry} />
                <circle fill="#fff" cx="-4" cy="-6" r="5" />
                <circle fill="#fff" cx="5" cy="6" r="2.4" />
              </g>
              <path ref={part(i === 0 ? 'lidL' : 'lidR')} fill={FUR} clipPath={`url(#${id}-eye${i})`} d="" />
              <path ref={part(i === 0 ? 'lidLineL' : 'lidLineR')} {...line(4)} d="" />
            </g>
          ))}
        </g>
        <g ref={part('happy')} style={{ display: 'none' }}>
          <path {...line(5)} d="M413 100 Q426 85 439 100 M461 100 Q474 85 487 100" />
        </g>
      </g>
    </g>
  )

  // The cloth follows the hump's silhouette all the way over its peak. Clip the weave
  // to the drape so the colored bands never spill over its curved edges.
  const drape = 'M172 182 C184 118 232 88 262 88 C302 88 336 124 346 182 L353 232 Q354 240 346 242 Q262 262 170 242 Q162 240 163 232 Z'
  const weave = (band: string, zigzag: string, hem: string) => (
    <>
      <path d="M160 188 Q262 216 356 188" {...line(17, band)} />
      <path d="M170 168 L186 152 L202 166 L218 152 L234 166 L250 152 L266 166 L282 152 L298 166 L314 152 L330 166 L346 152" {...line(6, zigzag)} />
      <path d="M158 224 Q262 250 358 224" {...line(7, hem)} />
    </>
  )
  const blanket = (
    <g>
      {[186, 224, 262, 300, 338].map((x) => (
        <g key={x} transform={`translate(${x} ${248 - 11 * ((x - 262) / 92) ** 2})`}>
          <path d="M-5 8 C-9 18 -10 25 -8 29 Q0 33 8 29 C10 25 9 18 5 8 Z" fill={GOLD} />
          <path d="M2 10 C4 18 4 25 3 31 Q7 30 8 29 C10 25 9 18 5 8 Z" fill={GOLD_DARK} />
          <circle cy="6" r="7.5" fill={GOLD} />
        </g>
      ))}
      <path d={drape} fill={CLOTH} />
      <g clipPath={`url(#${id}-blanket)`}>
        <path d="M160 190 C176 110 226 80 290 84 C240 96 212 130 204 190 Z" fill={CLOTH_LIGHT} opacity="0.6" />
        {weave('#8FE3C8', GOLD, '#FFD3E3')}
      </g>
      {/* the shade side falls over the whole weave */}
      <g clipPath={`url(#${id}-blanket)`}>
        <g clipPath={`url(#${id}-clothShade)`}>
          <path d={drape} fill={CLOTH_DARK} />
          {weave('#6CCDB0', GOLD_DARK, '#F9AFCB')}
        </g>
      </g>
    </g>
  )

  const all = (
    <>
      <defs>
        {(
          [
            ['trunk', trunk],
            ['neck', neckShape],
            ['skull', skull],
            ['blanket', drape],
            ['clothShade', 'M280 80 C314 112 328 160 330 270 H370 V80 Z'],
          ] as const
        ).map(([name, d]) => (
          <clipPath key={name} id={`${id}-${name}`}>
            <path d={d} />
          </clipPath>
        ))}
      </defs>
      <ellipse ref={part('shadow')} rx="170" ry="14" fill="#6B3A2A" opacity="0.18" />
      <g ref={part('root')}>
        {tail}
        {LEGS.filter((l) => l.back).map(leg)}
        {/* His neck tucks in behind his chest, so the joint stays smooth as it sways. */}
        {neckAndHead}
        {body}
        {LEGS.filter((l) => !l.back).map(leg)}
        {blanket}
      </g>
    </>
  )
  return (
    <svg ref={svg} viewBox="60 40 470 430" onClick={onTap} role={onTap ? 'button' : undefined} aria-label="Jamal the camel" style={{ height, aspectRatio: '470 / 430', overflow: 'visible', display: 'block', transform: flip ? 'scaleX(-1)' : undefined, ...style }}>
      {all}
    </svg>
  )
})
