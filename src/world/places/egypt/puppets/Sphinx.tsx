// The Great Sphinx: a lion's body lying in the sand with a friendly face under a striped headdress (and, like the real
// one, no nose). A layered SVG puppet, drawn by hand in the flat look: no outlines, form from a stone base, a shade
// (right and underneath) and a light tone, plain dark eyes with two highlights. He sleeps (`asleep`), wakes, blinks,
// watches her finger, talks in his big booming voice, and can sneeze (ah... ah... CHOO), smile, cheer, dance and wiggle.
import { forwardRef, useId, useRef, type CSSProperties } from 'react'
import { bell, setA, setT, show, smooth, span, spring, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { INK } from '../../../kit/ink'
import type { RevealRegion } from '../../../kit/ScratchReveal'

export interface SphinxProps {
  height?: string
  style?: CSSProperties
  /** Eyes shut, slow sleepy breathing, a little "z". */
  asleep?: boolean
}

// Warmer than the sand he lies on, so his edge holds without a line.
const STONE = '#F0B674'
const SHADE = '#DB9A5B'
const DEEP = '#C07E46'
const LIGHT = '#F8C98E'
const CREAM = '#FCE6BC'
const CREAM_DARK = '#F1C78D'
const SKIN = '#FAD5A2'
const SKIN_DARK = '#EDB57C'
const GOLD = '#FFD25A'
const GOLD_DARK = '#EFAA3A'
const GOLD_LIGHT = '#FFE182'
const BLUE = '#79B8F2'
const BLUE_DARK = '#5794DC'
const BLUE_LIGHT = '#A3D1FA'
const BLUSH = '#FF9DB0'
/** A thin line for the small details: smile, closed eyes, creases. */
const line = (w: number, color = INK) => ({ fill: 'none', stroke: color, strokeWidth: w, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const })

/** The drawing's size (viewBox units), and where his parts are in % of it (for rubbing the sand off in stages). */
export const SPHINX_BOX: [number, number] = [600, 400]
export const SPHINX_REGIONS: Record<'face' | 'paws' | 'back', RevealRegion> = {
  face: { x: 24, y: 3, w: 36, h: 55 },
  paws: { x: 4, y: 82, w: 68, h: 17 },
  back: { x: 68, y: 44, w: 31, h: 55 },
}
export const SPHINX_ACTIONS = { wake: 1.2, sneeze: 1.3, smile: 1, cheer: 1.1, dance: 1.8, wiggle: 0.6 }

type Part = 'root' | 'head' | 'tail' | 'eyesOpen' | 'eyesSleep' | 'eyesHappy' | 'eyesSqueeze' | 'pupilL' | 'pupilR' | 'mouth' | 'tongue' | 'smile' | 'zzz' | 'pawL' | 'blush'

/** The Sphinx. Actions: wake, sneeze, smile, cheer, dance, wiggle. Voice: sphinx. */
export const Sphinx = forwardRef<PuppetHandle, SphinxProps>(function Sphinx({ height, style, asleep = false }, ref) {
  const id = useId().replace(/:/g, '')
  const st = useRef({ tail: spring(40, 4), sleep: asleep ? 1 : 0 }).current
  const { svg, part } = usePuppet<Part>(ref, {
    voice: 'sphinx',
    actions: SPHINX_ACTIONS,
    eyes: [252, 152],
    frame: (f, p) => {
      const { t, dt, look } = f
      const q = f.p
      const act = f.action
      const env = smooth(span(q, 0, 0.15)) * (1 - smooth(span(q, 0.85, 1)))
      st.sleep += ((asleep ? 1 : 0) - st.sleep) * Math.min(1, dt * 3)
      const sl = st.sleep

      const breath = Math.sin(t * (1.4 - 0.6 * sl))
      let sy = 1 + breath * (0.008 + 0.01 * sl)
      let sx = 1 - breath * 0.004
      let headRot = Math.sin(t * 0.7) * 1.5 * (1 - sl) + look.x * 3 * (1 - sl) + sl * 4
      let headY = sl * 4
      let lift = 0
      let eyes: 'open' | 'sleep' | 'happy' | 'squeeze' = sl > 0.6 ? 'sleep' : 'open'
      let mouth = f.mouth
      let paw = 0
      let tailWag = Math.sin(t * 1.1) * 8

      if (act === 'wake') {
        const e = bell(span(q, 0, 0.8))
        eyes = q < 0.3 ? 'sleep' : q < 0.6 ? 'squeeze' : 'open'
        mouth = Math.max(mouth, e * 0.8)
        headRot -= e * 6
        sy *= 1 + e * 0.04
      } else if (act === 'sneeze') {
        // Ah... ah... (head tips back, eyes squeeze) CHOO! (snaps forward), then settles.
        const ah = smooth(span(q, 0, 0.55))
        const choo = bell(span(q, 0.55, 0.8))
        const settle = wobble(span(q, 0.75, 1), 2)
        headRot += -ah * 12 * (1 - span(q, 0.55, 0.62)) + choo * 14 + settle * 4
        headY += -ah * 6 * (1 - span(q, 0.55, 0.62)) + choo * 8
        eyes = q < 0.85 ? 'squeeze' : 'open'
        mouth = Math.max(mouth, q < 0.55 ? ah * 0.5 : choo)
        sx *= 1 + choo * 0.03
        sy *= 1 - choo * 0.04
      } else if (act === 'smile') {
        eyes = 'happy'
        headRot += Math.sin(q * Math.PI * 2) * 6 * env
        mouth = Math.max(mouth, 0.2 * env)
      } else if (act === 'cheer') {
        const up = bell(span(q, 0.1, 0.8))
        lift = up * 16
        sy *= 1 + up * 0.04
        eyes = 'happy'
        mouth = Math.max(mouth, 0.6 * env)
        paw = up * 18
        tailWag += up * 30 * Math.sin(q * Math.PI * 6)
      } else if (act === 'dance') {
        const beat = q * Math.PI * 8
        headRot += Math.sin(beat / 2) * 10 * env
        lift = Math.abs(Math.sin(beat)) * 8 * env
        paw = Math.abs(Math.sin(beat)) * 14 * env
        eyes = 'happy'
        mouth = Math.max(mouth, 0.4 * env)
        tailWag = Math.sin(beat) * 30
      } else if (act === 'wiggle') {
        const w = wobble(q, 3)
        sx *= 1 + 0.04 * w
        sy *= 1 - 0.04 * w
        headRot += w * 5
        eyes = 'happy'
      }
      headRot += Math.sin(t * 7) * f.mouth * 2
      if (eyes === 'open' && f.blink < 0.4) eyes = 'sleep' // a blink
      const tail = st.tail.step(tailWag, dt)

      setT(p.root, `translate(0 ${-lift}) translate(300 392) scale(${sx} ${sy}) translate(-300 -392)`)
      setT(p.head, `translate(0 ${headY}) rotate(${headRot} 252 290)`)
      setT(p.tail, `rotate(${tail * 0.6} 556 372)`)
      setT(p.pawL, `translate(0 ${-paw})`)
      show(p.eyesOpen, eyes === 'open')
      show(p.eyesSleep, eyes === 'sleep')
      show(p.eyesHappy, eyes === 'happy')
      show(p.eyesSqueeze, eyes === 'squeeze')
      setT(p.pupilL, `translate(${look.x * 3} ${look.y * 3})`)
      setT(p.pupilR, `translate(${look.x * 3} ${look.y * 3})`)
      const m = Math.min(1, mouth)
      if (m > 0.06) setA(p.mouth, 'd', `M230 196 Q252 ${192 - m * 2} 274 196 Q270 ${198 + 26 * m} 252 ${200 + 26 * m} Q234 ${198 + 26 * m} 230 196Z`)
      else setA(p.mouth, 'd', '')
      // His tongue sits on the bottom curve of the open mouth.
      const low = 200 + 26 * m
      setA(p.tongue, 'd', m > 0.3 ? `M239 ${low - 8 * m} Q252 ${low - 15 * m} 265 ${low - 8 * m} Q261 ${low - 1} 252 ${low - 1} Q243 ${low - 1} 239 ${low - 8 * m} Z` : '')
      show(p.smile, m <= 0.06)
      show(p.zzz, sl > 0.6)
      if (sl > 0.6) setT(p.zzz, `translate(${350 + Math.sin(t * 1.3) * 5} ${40 - ((t * 16) % 26)})`)
    },
  })

  // Three soft creases between the toes of a paw whose front is at x.
  const toes = (x: number) => <path {...line(4.5, DEEP)} d={`M${x + 16} 373 Q${x + 11} 381 ${x + 15} 389 M${x + 35} 375 Q${x + 30} 382 ${x + 34} 390 M${x + 54} 373 Q${x + 49} 381 ${x + 53} 389`} />

  const BACK = 'M290 396 L290 226 C350 200 436 206 494 230 C546 252 580 298 580 346 C580 380 568 396 546 396 Z'
  const HAUNCH = 'M470 396 C432 372 428 300 470 270 C500 250 540 254 560 280 C574 300 580 322 580 346 C580 380 568 396 546 396 Z'
  const FOOT = 'M474 348 C496 346 512 352 532 352 C562 354 562 396 532 396 L472 396 C438 396 438 350 474 348 Z'
  const PAW_L = 'M66 335 C96 333 116 342 146 340 C180 338 206 326 250 326 L250 396 L66 396 C26 396 26 337 66 335 Z'
  const PAW_R = 'M290 335 C316 333 334 342 358 339 C382 335 396 322 420 328 C452 338 452 396 420 396 L290 396 C250 396 250 337 290 335 Z'
  const CHEST = 'M194 396 C184 396 180 392 180 382 C177 320 184 254 198 206 L306 206 C322 254 329 320 326 396 Z'
  const BIB = 'M210 396 C204 332 218 268 252 246 C286 268 300 332 294 396 Z'

  const bodyShapes = (
    <>
      <g ref={part('tail')}>
        <path fill="none" stroke={SHADE} strokeWidth="17" strokeLinecap="round" d="M548 376 C600 374 612 330 594 304" />
        <path fill={DEEP} d="M604 312 C592 322 572 314 568 296 C565 282 570 268 576 262 C592 266 612 284 610 300 C609 305 607 309 604 312 Z" />
      </g>
      {/* Back, behind the head */}
      <path fill={STONE} d={BACK} />
      <g clipPath={`url(#${id}-back)`}>
        <path fill={LIGHT} d="M340 200 C420 196 500 214 552 274 C500 230 430 218 340 224 Z" />
        {/* the shade the headdress throws on his side, running into the shade of his belly */}
        <path fill={SHADE} d="M280 210 H368 C376 244 380 280 388 304 C410 322 440 318 470 312 V400 H280 Z" />
        {/* a few old stone blocks */}
        <path {...line(8, SHADE)} d="M396 248 h42 M456 244 h26 M402 278 h28" />
      </g>
      {/* The haunch: a big round thigh, with the back paw peeking out from under it */}
      <path fill={STONE} d={HAUNCH} />
      <g clipPath={`url(#${id}-haunch)`}>
        <path fill={SHADE} d="M430 338 C470 350 524 346 546 320 C558 304 560 286 556 266 L600 250 V400 H420 Z" />
      </g>
      <path {...line(5, SHADE)} d="M442 332 C444 304 454 281 470 270" />
      <path fill={STONE} d={FOOT} />
      <g clipPath={`url(#${id}-foot)`}>
        <path fill={SHADE} d="M440 390 C480 394 530 392 544 350 L570 350 V400 H440 Z" />
      </g>
      {toes(446)}
      {/* The left front paw comes out from under the chest */}
      <g ref={part('pawL')}>
        <path fill={STONE} d={PAW_L} />
        <g clipPath={`url(#${id}-pawL)`}>
          <path fill={LIGHT} d="M40 352 C48 330 90 330 118 338 C96 340 62 340 52 356 Z" />
          <path fill={SHADE} d="M30 389 C90 392 140 386 158 366 C166 354 164 340 160 324 H260 V400 H30 Z" />
        </g>
        {toes(38)}
      </g>
      {/* Chest and neck under the head */}
      <path fill={STONE} d={CHEST} />
      <path fill={CREAM} d={BIB} />
      <g clipPath={`url(#${id}-chest)`}>
        <path fill={SHADE} d="M170 190 H336 V400 H306 C312 340 304 300 288 270 C270 282 234 282 216 270 C206 284 200 296 196 312 L170 312 Z" />
        <g clipPath={`url(#${id}-bib)`}>
          <path fill={CREAM_DARK} d="M200 240 H304 V400 H282 C286 350 282 306 272 278 C258 283 234 281 200 262 Z M236 400 C234 350 250 324 300 322 V400 Z" />
        </g>
      </g>
      {/* The right front paw, in front of the chest */}
      <path fill={STONE} d={PAW_R} />
      <g clipPath={`url(#${id}-pawR)`}>
        <path fill={LIGHT} d="M264 352 C272 330 314 330 342 338 C320 340 286 340 276 356 Z" />
        <path fill={SHADE} d="M254 389 C330 393 410 392 430 340 L460 330 V400 H254 Z" />
      </g>
      {toes(262)}
      {/* where one shade meets the same shade, cover the hairline between them */}
      <path {...line(2.5, SHADE)} d="M433 335 C450 348 448 394 420 394.5 M543 354 C562 362 558 394 532 394.5 M325 312 C326 318 327 324 327 332" />
    </>
  )

  const NEMES = 'M150 132 C142 46 200 6 252 6 C304 6 362 46 354 132 C356 186 364 240 370 288 C372 302 364 310 354 310 L314 310 C306 310 300 304 299 296 L290 208 L214 208 L205 296 C204 304 198 310 190 310 L150 310 C140 310 132 302 134 288 C140 240 148 186 150 132 Z'
  const FACE = 'M252 92 C304 88 330 118 330 154 C330 201 298 231 252 231 C206 231 174 201 174 154 C174 118 200 88 252 92 Z'
  const BAND = 'M175 112 C202 78 302 78 329 112 C331 119 330 127 326 133 C300 102 204 102 178 133 C174 127 173 119 175 112 Z'
  // The striped cloth, once in each tone (a see-through shade would turn the stripes grey).
  const cloth = (gold: string, blue: string) => (
    <>
      <path fill={gold} d={NEMES} />
      <g clipPath={`url(#${id}-nemes)`} fill="none" stroke={blue} strokeWidth="14">
        {Array.from({ length: 10 }, (_, i) => (
          <path key={i} d={`M120 ${54 + i * 28} Q252 ${26 + i * 28} 384 ${54 + i * 28}`} />
        ))}
      </g>
    </>
  )

  const head = (
    <g ref={part('head')}>
      {/* The nemes headdress: a round top and two wide flaps down to the chest. */}
      {cloth(GOLD, BLUE)}
      <g clipPath={`url(#${id}-lit)`}>{cloth(GOLD_LIGHT, BLUE_LIGHT)}</g>
      <g clipPath={`url(#${id}-dim)`}>{cloth(GOLD_DARK, BLUE_DARK)}</g>
      {/* his ears poke out of the headdress */}
      <ellipse fill={SKIN} cx="171" cy="156" rx="16" ry="22" />
      <ellipse fill={SKIN_DARK} cx="172" cy="157" rx="9" ry="14" />
      <ellipse fill={SKIN_DARK} cx="333" cy="156" rx="16" ry="22" />
      <ellipse fill={SHADE} cx="332" cy="157" rx="9" ry="14" />
      <path fill={SKIN} d={FACE} />
      <g clipPath={`url(#${id}-face)`}>
        {/* the band's soft shade on his forehead, and the shade side of his cheek and chin */}
        <path fill={SKIN_DARK} d="M170 142 C202 104 302 104 318 134 C328 184 298 221 250 221 C224 221 200 212 184 194 L170 240 H340 V90 H170 Z" />
      </g>
      <path fill={CREAM} d="M252 170 C282 170 302 181 302 197 C302 211 282 218 252 218 C222 218 202 211 202 197 C202 181 222 170 252 170Z" opacity="0.75" />
      {/* the gold band across his forehead, with a pink jewel */}
      <path fill={GOLD} d={BAND} />
      <g clipPath={`url(#${id}-band)`}>
        <path fill={GOLD_LIGHT} d="M170 116 C196 82 236 82 262 84 C230 90 204 96 182 118 Z" />
        <path fill={GOLD_DARK} d="M296 80 C304 94 308 104 308 124 L340 140 V80 Z" />
      </g>
      <circle fill="#EE6C8E" cx="252" cy="98" r="10" />
      <circle fill={BLUSH} cx="250.5" cy="96.5" r="8" />
      <circle fill="#fff" cx="248" cy="93.5" r="2.4" />
      <ellipse ref={part('blush')} fill={BLUSH} opacity="0.8" cx="202" cy="186" rx="16" ry="10" />
      <ellipse fill={BLUSH} opacity="0.8" cx="302" cy="186" rx="16" ry="10" />
      {/* Where his nose used to be: just a little flat spot. */}
      <path {...line(4, SHADE)} d="M245 178 Q252 183 259 178" />
      <g ref={part('eyesOpen')}>
        {[222, 282].map((x) => (
          <g key={x} transform={`translate(${x} 152)`}>
            <ellipse fill="#2E1C1A" rx="15" ry="19" />
            <g ref={part(x === 222 ? 'pupilL' : 'pupilR')}>
              <circle fill="#fff" cx="-4.5" cy="-7" r="5.5" />
              <circle fill="#fff" cx="5" cy="6" r="2.6" />
            </g>
          </g>
        ))}
      </g>
      <g ref={part('eyesSleep')} style={{ display: 'none' }}>
        <path {...line(5)} d="M207 152 Q222 165 237 152 M267 152 Q282 165 297 152" />
      </g>
      <g ref={part('eyesHappy')} style={{ display: 'none' }}>
        <path {...line(5.5)} d="M207 157 Q222 140 237 157 M267 157 Q282 140 297 157" />
      </g>
      <g ref={part('eyesSqueeze')} style={{ display: 'none' }}>
        <path {...line(5.5)} d="M210 141 L232 152 L210 163 M294 141 L272 152 L294 163" />
      </g>
      <path ref={part('mouth')} fill="#9C2F4A" d="" />
      <path ref={part('tongue')} fill="#FF8296" d="" />
      <path ref={part('smile')} {...line(4.5)} d="M232 196 Q252 212 272 196" />
    </g>
  )

  return (
    <svg ref={svg} viewBox={`0 0 ${SPHINX_BOX[0]} ${SPHINX_BOX[1]}`} aria-label="The Sphinx" style={{ height, aspectRatio: `${SPHINX_BOX[0]} / ${SPHINX_BOX[1]}`, overflow: 'visible', display: 'block', ...style }}>
      <defs>
        {(
          [
            ['back', BACK],
            ['haunch', HAUNCH],
            ['foot', FOOT],
            ['pawL', PAW_L],
            ['pawR', PAW_R],
            ['chest', CHEST],
            ['bib', BIB],
            ['nemes', NEMES],
            ['face', FACE],
            ['band', BAND],
            // the headdress's light (top left), and its shade: the right side, and where the flaps tuck under his face
            ['lit', 'M130 150 C130 50 190 0 262 0 C204 24 176 66 172 150 Z'],
            ['dim', 'M290 0 C332 40 334 90 334 140 C338 200 344 260 348 320 H390 V0 Z M160 150 C164 204 196 244 240 246 H264 C310 246 340 204 344 150 Z'],
          ] as const
        ).map(([name, d]) => (
          <clipPath key={name} id={`${id}-${name}`}>
            <path d={d} />
          </clipPath>
        ))}
      </defs>
      <g ref={part('root')}>
        {bodyShapes}
        {head}
        <g ref={part('zzz')} style={{ display: 'none' }} fontFamily="Fredoka, sans-serif" fontWeight="700" fill="#7E6FC7">
          <text fontSize="40">z</text>
          <text x="24" y="-26" fontSize="30">z</text>
        </g>
      </g>
    </svg>
  )
})
