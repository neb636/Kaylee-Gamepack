// The fennec fox pup: a layered SVG puppet, drawn by hand in the flat look: no outlines, form from a peachy base, a
// shade (right and underneath) and a light tone, ink only for the little face details. She is all ears and fluff: two
// huge round ears with soft cream tufts, a wide little face with fluffy cheeks, a bushy dark-tipped tail. The ears sit
// on springs, swivel toward her finger, flick now and then and flop when she lands. She breathes, blinks, talks in her
// own voice, and can jump, cheer, dance, wiggle, nod and perk up.
import { forwardRef, useId, useRef, type CSSProperties } from 'react'
import { bell, clamp, lerp, setA, setT, show, smooth, span, spring, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { INK } from '../../../kit/ink'

export interface FennecProps {
  height?: string
  style?: CSSProperties
  flip?: boolean
  onTap?: () => void
}

// Peachier than the sand she sits on, so her edge holds without a line.
const FUR = '#F9BF88'
const FUR_SHADE = '#E9A069'
const FUR_DEEP = '#D38852'
const FUR_LIGHT = '#FFCF9E'
const CREAM = '#FFF3E0'
const CREAM_SHADE = '#F4C193'
const INNER = '#FFB3C4'
const INNER_SHADE = '#F796AE'
const TIP = '#9A6650'
const TIP_SHADE = '#7F4F3F'
const BLUSH = '#FF9DB0'
const EYE = '#2E1C1A'
/** A thin line for the small details: smile, lashes, toes. */
const line = (w: number, color = INK) => ({ fill: 'none', stroke: color, strokeWidth: w, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const })
/** The shapes that clip the tones painted inside them. Ears are drawn on the left and mirrored. */
const EAR = 'M100 256 C54 218 9 142 9 72 C8 38 34 22 60 33 C114 56 166 110 194 184 Z'
const HEAD =
  'M200 160 C264 160 316 194 323 246 C326 257 337 264 349 266 C355 268 355 273 350 276 C343 281 336 285 330 288 C333 291 336 293 340 295 C345 298 345 303 340 306 C329 313 318 315 306 316 C282 340 246 349 200 349 C154 349 118 340 94 316 C82 315 71 313 60 306 C55 303 55 298 60 295 C64 293 67 291 70 288 C64 285 57 281 50 276 C45 273 45 268 51 266 C63 264 74 257 77 246 C84 194 136 160 200 160Z'
const TAIL =
  'M236 462 C300 482 384 460 392 392 C396 350 378 318 352 297 C347 293 343 295 343 301 C343 322 334 334 323 345 C332 368 322 394 294 406 C274 414 256 416 236 422 C222 428 222 456 236 462 Z'
const TORSO = 'M200 322 C244 322 277 366 283 414 C287 454 250 472 200 472 C150 472 113 454 117 414 C123 366 156 322 200 322Z'
const ARM = 'M-15 -2 C-15 -18 15 -18 15 -2 C16 26 20 44 20 64 C20 92 -20 92 -20 64 C-20 44 -16 26 -15 -2Z'
const BIB =
  'M200 330 C222 330 238 350 240 380 C234 380 230 386 230 394 C223 392 217 399 215 410 C208 407 203 413 200 424 C197 413 192 407 185 410 C183 399 177 392 170 394 C170 386 166 380 160 380 C162 350 178 330 200 330Z'
/** The shade on her head: down the right side and under the chin. */
const HEAD_SHADE = 'M250 150 C296 180 315 216 311 258 C311 270 318 278 325 287 C326 300 316 308 298 312 C258 336 160 344 96 309 C84 309 70 304 57 297 L40 300 V370 H370 V150 Z'
/** The cream of her face: around each eye, over the muzzle and out to the cheeks. */
const MASK = 'M40 292 C62 283 82 277 99 273 C92 238 112 202 146 202 C174 202 193 224 196 252 Q200 262 204 252 C207 224 226 202 254 202 C288 202 308 238 301 273 C318 277 338 283 360 292 V360 H40Z'

export const FENNEC_ACTIONS = { jump: 0.75, cheer: 1.1, dance: 1.6, wiggle: 0.6, nod: 0.6, perk: 0.9 }

type Part = 'root' | 'shadow' | 'head' | 'earL' | 'earR' | 'tail' | 'armL' | 'armR' | 'eyeL' | 'eyeR' | 'openL' | 'openR' | 'pupilL' | 'pupilR' | 'happyL' | 'happyR' | 'mouth' | 'tongue' | 'smile' | 'blushL' | 'blushR'

/** The fennec fox pup. Actions: jump, cheer, dance, wiggle, nod, perk. Voice: fennec. */
export const Fennec = forwardRef<PuppetHandle, FennecProps>(function Fennec({ height, style, flip, onTap }, ref) {
  const id = useId().replace(/:/g, '')
  const st = useRef({ headRot: 0, lift: 0, earL: spring(110, 7), earR: spring(110, 7), tail: spring(80, 6), flick: 0, flickSide: 1, nextFlick: 1.8 }).current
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
    },
  })

  const lower = (
    <>
      <g ref={part('tail')}>
        <path fill={FUR} d={TAIL} />
        <g clipPath={`url(#${id}-tail)`}>
          {/* shade along the outside of the curl, and at the root where it tucks in behind her */}
          <path fill={FUR_SHADE} d="M210 400 H282 C290 424 292 436 306 442 C346 438 368 414 366 372 L400 340 V490 H210 Z" />
          {/* the dark tip, with a fluffy edge */}
          <path fill={TIP} d="M300 280 H410 V398 C398 396 390 388 385 376 C382 390 374 397 365 400 C361 392 359 386 358 376 C352 386 346 390 338 391 C335 384 334 378 334 370 C329 374 322 376 312 376 Z" />
          <path fill={TIP_SHADE} d="M350 288 C370 318 372 346 364 380 L365 400 C374 397 382 390 385 376 C390 388 398 396 410 398 V280 Z" />
        </g>
      </g>
      {/* her body sits in the shade of her big head, so her front legs stand out from it */}
      <path fill={FUR_SHADE} d={TORSO} />
      <g clipPath={`url(#${id}-torso)`}>
        <path fill={FUR_DEEP} d="M246 330 C262 370 268 410 258 480 H300 V330 Z" />
      </g>
      {/* the fluffy cream bib: soft locks along its lower edge */}
      <path fill={CREAM} d={BIB} />
      <path fill={FUR_SHADE} clipPath={`url(#${id}-bib)`} d="M140 320 H260 V356 Q200 374 140 356 Z" />
      {/* her back paws peek out on each side */}
      {[138, 262].map((x) => (
        <g key={x} transform={`translate(${x} 456)`}>
          <ellipse fill={FUR_SHADE} rx="42" ry="21" />
          <path fill={FUR} d="M-42 0 C-42 -28 42 -28 42 0 C38 17 -30 19 -42 0Z" />
          <path {...line(3.5, FUR_DEEP)} d={x < 200 ? 'M-22 7 v8 M-6 9 v8' : 'M22 7 v8 M6 9 v8'} />
        </g>
      ))}
    </>
  )

  // Her shoulder is the same shade as her body, so the joint never shows as the arm swings.
  const arm = (s: 'L' | 'R') => (
    <g key={`arm${s}`} ref={part(s === 'L' ? 'armL' : 'armR')}>
      <path fill={FUR_SHADE} d={ARM} />
      <g clipPath={`url(#${id}-arm)`}>
        <path fill={FUR} d="M-24 0 C-8 2 2 6 8 18 C13 34 15 60 12 90 H-24 Z" />
        <path fill={CREAM_SHADE} d="M-24 58 Q-12 48 -4 55 Q4 48 10 55 Q16 50 24 58 V96 H-24Z" />
        <path fill={CREAM} d="M-24 58 Q-12 48 -4 55 Q4 48 10 55 C16 64 14 80 -2 80 C-12 80 -17 75 -20 66 Z" />
      </g>
      <path {...line(3.5, FUR_SHADE)} d="M-6 72 v8 M6 72 v8" />
    </g>
  )

  // Her ear: huge and round-tipped, pink inside (a deeper pink down its outer side), with a soft cream tuft growing
  // from the base.
  const ear = (s: 'L' | 'R') => (
    <g ref={part(s === 'L' ? 'earL' : 'earR')}>
      <g transform={s === 'L' ? undefined : 'translate(400 0) scale(-1 1)'}>
        <path fill={FUR} d={EAR} />
        {/* the light catches the left one; the right one has a shade side */}
        <path
          clipPath={`url(#${id}-ear)`}
          fill={s === 'L' ? FUR_LIGHT : FUR_SHADE}
          d={s === 'L' ? 'M27 140 C16 104 13 72 18 56 C24 38 46 34 72 48 C48 44 30 48 26 66 C23 84 24 112 27 140 Z' : 'M0 10 L62 32 C34 34 21 48 22 78 C24 140 60 204 112 248 L90 270 H0 Z'}
        />
        <path fill={INNER} d="M106 236 C70 200 34 138 33 78 C32 60 46 52 60 58 C104 78 146 120 170 176 Z" />
        <path fill={INNER_SHADE} d="M106 236 C70 200 34 138 33 78 C32 60 46 52 60 58 C50 76 54 124 72 166 C82 190 94 214 106 236 Z" />
        <path fill={CREAM} d="M162 196 C162 164 148 134 126 100 C132 116 132 130 128 142 C116 130 102 124 88 124 C100 138 106 152 106 166 C96 162 86 162 76 168 C90 184 104 206 118 226 Z" />
        <path fill={CREAM_SHADE} d="M182 186 C170 150 150 122 126 100 C146 134 152 160 148 184 C138 178 130 178 122 182 C132 194 138 204 140 216 Z" />
      </g>
    </g>
  )

  const head = (
    <g ref={part('head')}>
      {ear('L')}
      {ear('R')}
      {/* a little tuft on top */}
      <path fill={FUR_SHADE} d="M176 176 C176 156 183 145 192 136 C195 133 198 135 198 139 C198 146 200 150 203 153 C207 146 213 142 219 139 C223 137 225 140 224 144 C221 154 222 166 226 176 Z" />
      {/* a wide round head with fluffy cheeks */}
      <path fill={FUR} d={HEAD} />
      <g clipPath={`url(#${id}-head)`}>
        <path fill={FUR_LIGHT} d="M80 244 C70 180 130 150 206 158 C150 168 104 190 80 244 Z" />
        <path fill={FUR_SHADE} d={HEAD_SHADE} />
        <path fill={CREAM} d={MASK} />
        <path fill={CREAM_SHADE} clipPath={`url(#${id}-mask)`} d={HEAD_SHADE} />
      </g>
      {/* soft brows, a shade darker than the fur */}
      <path {...line(7, FUR_SHADE)} d="M134 190 Q147 182 160 187 M240 187 Q253 182 266 190" />
      <ellipse ref={part('blushL')} fill={BLUSH} opacity="0.75" rx="21" ry="12" transform="translate(110 298)" />
      <ellipse ref={part('blushR')} fill={BLUSH} opacity="0.75" rx="21" ry="12" transform="translate(290 298)" />
      {(['L', 'R'] as const).map((s) => (
        <g key={s} ref={part(s === 'L' ? 'eyeL' : 'eyeR')} transform={`translate(${s === 'L' ? 150 : 250} 256)`}>
          <g ref={part(s === 'L' ? 'openL' : 'openR')}>
            {/* two lashes at the outside corner */}
            <path {...line(4.5)} d={s === 'L' ? 'M-20 -19 Q-27 -21 -32 -29 M-25 -9 Q-33 -9 -39 -14' : 'M20 -19 Q27 -21 32 -29 M25 -9 Q33 -9 39 -14'} />
            <ellipse fill={EYE} rx="27" ry="32" />
            <ellipse fill="#5B3A30" cx="0" cy="9" rx="18" ry="17" />
            <ellipse fill={EYE} cx="0" cy="2" rx="15" ry="17" />
            <g ref={part(s === 'L' ? 'pupilL' : 'pupilR')}>
              <circle fill="#fff" cx="-8" cy="-11" r="9.5" />
              <circle fill="#fff" cx="9" cy="11" r="4" />
            </g>
          </g>
          <path ref={part(s === 'L' ? 'happyL' : 'happyR')} {...line(6)} d="M-25 8 Q0 -24 25 8" style={{ display: 'none' }} />
        </g>
      ))}
      <path ref={part('mouth')} fill="#9C2F4A" d="" />
      <path ref={part('tongue')} fill="#FF7F98" d="" />
      <path ref={part('smile')} {...line(4)} d="M200 296 V304 M183 303 Q191 315 200 304 Q209 315 217 303" />
      {/* her little black nose */}
      <path fill={INK} d="M187 286 C187 279 213 279 213 286 C213 293 205 298 200 298 C195 298 187 293 187 286Z" />
      <ellipse fill="#fff" opacity="0.7" cx="195" cy="284" rx="4" ry="2.5" />
    </g>
  )

  const body = (
    <>
      <defs>
        {(
          [
            ['tail', TAIL],
            ['torso', TORSO],
            ['bib', BIB],
            ['arm', ARM],
            ['ear', EAR],
            ['head', HEAD],
            ['mask', MASK],
          ] as const
        ).map(([name, d]) => (
          <clipPath key={name} id={`${id}-${name}`}>
            <path d={d} />
          </clipPath>
        ))}
      </defs>
      <ellipse ref={part('shadow')} rx="110" ry="12" fill="#6B3A2A" opacity="0.18" />
      <g ref={part('root')}>
        {lower}
        {head}
        {arm('L')}
        {arm('R')}
      </g>
    </>
  )
  return (
    <svg ref={svg} viewBox="0 0 400 480" onClick={onTap} role={onTap ? 'button' : undefined} aria-label="Fennec fox" style={{ height, aspectRatio: '400 / 480', overflow: 'visible', display: 'block', transform: flip ? 'scaleX(-1)' : undefined, ...style }}>
      {body}
    </svg>
  )
})
