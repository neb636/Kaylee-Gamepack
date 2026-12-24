// Mama kangaroo: a layered SVG puppet with a real pouch, in the flat look like Pip: no outlines, form from a base, a
// shade (right and underneath) and a light tone. Whatever is passed as `pouch` (e.g. an embedded <Pip />) is drawn
// between her belly and the front of the pouch, so it peeks out and moves with her.
import { forwardRef, useId, useState, type CSSProperties, type ReactNode } from 'react'
import { setA, setT, show, usePuppet, type PuppetHandle } from '../../../../sdk'
import { line } from '../../../kit/ink'
import { ROO_ACTIONS, rooMotion } from './roo'

export interface MamaProps {
  height: string
  style?: CSSProperties
  /** Drawn peeking out of the pouch, in Mama's viewBox units (400 x 600): e.g. <Pip embed={MAMA_POUCH} />. */
  pouch?: ReactNode
  flip?: boolean
  onTap?: () => void
}

/** Where a joey sits in the pouch: pass to <Pip embed={MAMA_POUCH} />. */
export const MAMA_POUCH = { x: 116, y: 340, scale: 0.42 }

type Part = 'root' | 'head' | 'earL' | 'earR' | 'tail' | 'armL' | 'foreL' | 'armR' | 'foreR' | 'footL' | 'footR' | 'eyeL' | 'eyeR' | 'openL' | 'openR' | 'happyL' | 'happyR' | 'pupilL' | 'pupilR' | 'browL' | 'browR' | 'mouth' | 'tongue' | 'smile' | 'shadow'

// Pip's fur a step deeper, so the joey stands out in front of her.
const FUR = '#D99158'
const FUR_DARK = '#C0764A'
const FUR_DEEP = '#99552F'
const FUR_LIGHT = '#E9B07E'
const CREAM = '#FBE8CB'
const CREAM_DARK = '#EFCDA5'
const CREAM_LIGHT = '#FFF6E6'
const INNER = '#F6A0AE'
const INNER_DARK = '#E28195'
const PETAL = '#FF8FB8'
const PETAL_DARK = '#EC5F96'

// Shapes that are both a fill and the clip for their own shade.
const TAIL = 'M16 -28 C-30 -8 -84 4 -124 -34 C-132 -44 -150 -40 -146 -24 C-122 22 -62 36 16 28 Z'
const FOOT = 'M-66 6 C-68 -15 -34 -28 8 -26 C48 -25 79 -11 76 7 C73 21 -61 22 -66 6 Z'
// The neck reaches well up under the head, so the head stays on her shoulders through hops and talking.
const BODY = 'M200 192 C222 192 238 204 244 228 C252 262 264 300 272 350 C283 419 300 490 294 530 C288 562 244 568 200 568 C156 568 112 562 106 530 C100 490 117 419 128 350 C136 300 148 262 156 228 C162 204 178 192 200 192Z'
// Narrow between the shoulders (so a raised arm never sits on it), wide over the belly, ending behind the pouch.
const BELLY = 'M200 212 C212 212 215 262 217 308 C221 344 244 352 248 402 C250 450 232 520 200 524 C168 520 150 450 152 402 C156 352 179 344 183 308 C185 262 188 212 200 212Z'
const THIGH_L = 'M148 430 C104 428 86 492 91 530 C96 562 132 572 168 564 C184 538 182 462 148 430Z'
const THIGH_R = 'M252 430 C296 428 314 492 309 530 C304 562 268 572 232 564 C216 538 218 462 252 430Z'
const POUCH = 'M141 442 Q200 472 259 442 C264 504 239 541 200 541 C161 541 136 504 141 442Z'
const EAR_L = 'M-22 8 C-38 -44 -28 -112 -2 -132 C24 -114 34 -46 20 8 Z'
const EAR_R = 'M-20 8 C-34 -46 -24 -114 2 -132 C28 -112 38 -44 22 8 Z'
const SKULL = 'M200 86 C250 86 276 118 276 156 C276 200 246 234 200 234 C154 234 124 200 124 156 C124 118 150 86 200 86Z'
// Where the joey shows: anywhere above the rim, and below it only behind the pouch's front.
const PEEK = 'M40 0 H360 V443 H254 C257 500 235 535 200 535 C165 535 143 500 146 443 H40 Z'
const CLIPS = { tail: TAIL, foot: FOOT, body: BODY, belly: BELLY, thighL: THIGH_L, thighR: THIGH_R, pouch: POUCH, earL: EAR_L, earR: EAR_R, skull: SKULL, peek: PEEK }

/** Mama kangaroo. Actions: hop, cheer, wave, dance, wiggle, shake, fan, hug. Voice: mama. */
export const Mama = forwardRef<PuppetHandle, MamaProps>(function Mama({ height, style, pouch, flip, onTap }, ref) {
  const [motion] = useState(() => rooMotion(110))
  const id = useId().replace(/:/g, '')
  const clip = (name: keyof typeof CLIPS) => `url(#${id}-${name})`
  const { svg, part } = usePuppet<Part>(ref, {
    voice: 'mama',
    actions: ROO_ACTIONS,
    eyes: [200, 150],
    frame: (f, p) => {
      const r = motion(f)
      setT(p.root, `translate(0 ${-r.lift}) translate(200 590) rotate(${r.lean}) scale(${r.sx} ${r.sy}) translate(-200 -590)`)
      setT(p.shadow, `translate(200 592) scale(${1 - Math.min(0.5, r.lift / 300)})`)
      setT(p.head, `translate(0 ${r.crouch * 14 + r.headY}) rotate(${r.head} 200 236)`)
      setT(p.earL, `translate(170 104) rotate(${-14 - r.ears * 0.9})`)
      setT(p.earR, `translate(230 104) rotate(${14 + r.ears})`)
      setT(p.tail, `translate(126 526) rotate(${r.tail * 0.8}) scale(0.86)`)
      setT(p.armL, `translate(165 302) rotate(${r.armL[0] + 12})`)
      setT(p.foreL, `translate(0 44) rotate(${r.armL[1] + 12})`)
      setT(p.armR, `translate(235 302) scale(-1 1) rotate(${r.armR[0] + 12})`)
      setT(p.foreR, `translate(0 44) rotate(${r.armR[1] + 12})`)
      setT(p.footL, `translate(146 574) rotate(${r.feet} 56 0)`)
      setT(p.footR, `translate(254 574) rotate(${r.feet} 56 0)`)
      for (const [eye, open, arc, pupil, x] of [
        [p.eyeL, p.openL, p.happyL, p.pupilL, 174],
        [p.eyeR, p.openR, p.happyR, p.pupilR, 226],
      ] as const) {
        setT(eye, `translate(${x} 150) scale(1 ${r.happy ? 1 : f.blink})`)
        show(open, !r.happy)
        show(arc, r.happy)
        setT(pupil, `translate(${f.look.x * 3} ${f.look.y * 3})`)
      }
      setT(p.browL, `translate(0 ${-r.brow * 6}) rotate(${r.brow < 0 ? -r.brow * 12 : 0} 174 126)`)
      setT(p.browR, `translate(0 ${-r.brow * 6}) rotate(${r.brow < 0 ? r.brow * 12 : 0} 226 126)`)
      const m = Math.min(1, Math.max(r.open, f.mouth * 1.1))
      if (m > 0.05) {
        const w = 14 + m * 3
        setA(p.mouth, 'd', `M${200 - w} 198 Q200 ${196 - m * 2} ${200 + w} 198 Q${200 + w * 0.8} ${198 + 22 * m} 200 ${200 + 22 * m} Q${200 - w * 0.8} ${198 + 22 * m} ${200 - w} 198Z`)
        setA(p.tongue, 'd', m > 0.3 ? `M190 ${196 + 20 * m} Q200 ${190 + 12 * m} 210 ${196 + 20 * m} Q205 ${199 + 22 * m} 200 ${199 + 22 * m} Q195 ${199 + 22 * m} 190 ${196 + 20 * m}Z` : '')
      } else {
        setA(p.mouth, 'd', '')
        setA(p.tongue, 'd', '')
      }
      show(p.smile, m <= 0.05)
    },
  })

  const foot = (s: 'L' | 'R') => (
    <g ref={part(s === 'L' ? 'footL' : 'footR')}>
      <path fill={FUR} d={FOOT} />
      <g clipPath={clip('foot')}>
        <path fill={FUR_DARK} d="M-74 7 C-36 14 38 14 62 -17 L86 -12 V28 H-74 Z" />
      </g>
      <path {...line(2.8, FUR_DEEP)} d="M52 -4 L56 8 M36 -6 L38 9" />
    </g>
  )
  const lower = (
    <>
      <g ref={part('tail')}>
        {/* Thick at the base (hidden behind the haunch), resting out along the ground and curling up at the tip. */}
        <path fill={FUR} d={TAIL} />
        <g clipPath={clip('tail')}>
          <path fill={FUR_LIGHT} d="M16 34 C-62 42 -126 26 -152 -26 C-122 6 -66 19 14 14 Z" />
          <path fill={FUR_DARK} d="M-46 -20 C-54 -4 -52 18 -44 36 H20 V-32 Z" />
        </g>
      </g>
      {foot('L')}
      {foot('R')}
      {/* A pear-shaped body: shade under her chin, behind her arms and down her right side. */}
      <path fill={FUR} d={BODY} />
      <g clipPath={clip('body')}>
        <path fill={FUR_DARK} d="M140 180 H310 V580 H238 V340 C246 324 251 314 251 300 C251 284 247 268 240 254 C214 274 176 272 150 246 C148 290 150 340 162 372 L160 500 H240 V580 H90 V262 Z" />
      </g>
      <path fill={CREAM} d={BELLY} />
      <g clipPath={clip('belly')}>
        <path fill={CREAM_DARK} d="M140 200 H260 V256 C230 274 180 272 140 246 Z M246 372 C236 392 234 420 236 450 H262 V372 Z" />
      </g>
      {/* The thighs sit over the belly. */}
      {([['thighL', THIGH_L], ['thighR', THIGH_R]] as const).map(([name, d]) => (
        <g key={name}>
          <path fill={FUR} d={d} />
          <g clipPath={clip(name)}>
            <path fill={FUR_DARK} d={name === 'thighL' ? 'M148 424 C164 470 168 520 146 538 C126 550 104 546 86 530 V576 H190 V424 Z' : 'M280 424 C300 470 302 516 282 536 C264 550 240 550 216 542 V576 H320 V424 Z'} />
          </g>
        </g>
      ))}
    </>
  )
  // Inside of the pouch, the joey, then the pouch front with its soft turned-over rim.
  const pocket = (
    <>
      <path fill="#C98468" d="M145 444 Q200 416 255 444 Q252 468 200 474 Q148 468 145 444Z" />
      <g clipPath={clip('peek')}>{pouch}</g>
      <path fill={CREAM} d={POUCH} />
      <g clipPath={clip('pouch')}>
        <path fill={CREAM_DARK} d="M241 440 C246 492 222 520 184 524 C166 525 152 518 142 506 L150 550 H270 V440 Z" />
        <path fill={CREAM_DARK} d="M136 451 Q200 485 264 451 V458 Q200 494 136 458 Z" />
        <path fill={CREAM_LIGHT} d="M136 436 V451 Q200 485 264 451 V436 Q200 472 136 436 Z" />
      </g>
    </>
  )
  // Arms: upper arm → forearm → paw. Both ends of the upper arm are round, so the shoulder and elbow turn without a seam.
  const arm = (s: 'L' | 'R') => (
    <g ref={part(s === 'L' ? 'armL' : 'armR')}>
      <path fill={FUR} d="M-16 0 C-16 -21 16 -21 16 0 C16 16 14 30 14 44 C14 62 -14 62 -14 44 C-14 30 -16 16 -16 0 Z" />
      <path fill={FUR_DARK} d="M16 2 C16 16 14 30 14 44 C14 52 9 57 3 57 C7 38 7 20 16 2 Z" />
      <g ref={part(s === 'L' ? 'foreL' : 'foreR')}>
        <path fill={FUR} d="M-14 0 C-14 -18 14 -18 14 0 C14 11 13 18 14 26 C23 32 21 53 0 53 C-21 53 -23 32 -14 26 C-13 18 -14 11 -14 0 Z" />
        <path fill={FUR_DARK} d="M-14 2 C-14 11 -13 18 -14 26 C-23 32 -21 53 0 53 C7 53 12 51 15 47 C2 48 -9 43 -9 32 C-7 21 -10 12 -14 2 Z" />
        <path {...line(2.6, FUR_DEEP)} d="M-5 42 L-5 49 M5 42 L5 49" />
      </g>
    </g>
  )
  const head = (
    <g ref={part('head')}>
      <g ref={part('earL')}>
        <path fill={FUR} d={EAR_L} />
        <g clipPath={clip('earL')}>
          <path fill={FUR_DARK} d="M-2 -136 C15 -108 22 -48 5 -20 C-6 -14 -20 -16 -40 -20 V20 H40 V-136 Z" />
        </g>
        <path fill={INNER} d="M-11 -6 C-22 -48 -15 -96 -2 -112 C11 -96 18 -48 9 -6 Z" />
        <path fill={INNER_DARK} d="M-2 -112 C11 -96 18 -48 9 -6 H-11 L-13 -18 C9 -24 7 -84 -2 -112 Z" />
      </g>
      <g ref={part('earR')}>
        <path fill={FUR} d={EAR_R} />
        <g clipPath={clip('earR')}>
          <path fill={FUR_DARK} d="M2 -136 C19 -108 26 -48 11 -20 C0 -14 -20 -16 -40 -20 V20 H44 V-136 Z" />
        </g>
        <path fill={INNER} d="M-9 -6 C-18 -48 -11 -96 2 -112 C15 -96 22 -48 11 -6 Z" />
        <path fill={INNER_DARK} d="M2 -112 C15 -96 22 -48 11 -6 H-9 L-11 -18 C13 -24 11 -84 2 -112 Z" />
      </g>
      {/* A little tuft of hair between her ears */}
      <path fill={FUR_DARK} d="M181 98 C176 77 190 71 198 83 C203 68 219 74 218 98 Z" />
      <path fill={FUR} d={SKULL} />
      <g clipPath={clip('skull')}>
        <path fill={FUR_DARK} d="M250 80 C268 112 272 156 256 186 C242 212 210 222 180 219 C154 215 138 204 126 184 L110 240 H290 V80 Z" />
        <ellipse fill={FUR_LIGHT} cx="143" cy="130" rx="19" ry="8" transform="rotate(-58 143 130)" />
      </g>
      <ellipse fill="#FF8FA8" opacity="0.8" cx="152" cy="186" rx="14" ry="8.5" />
      <ellipse fill="#FF8FA8" opacity="0.8" cx="248" cy="186" rx="14" ry="8.5" />
      <ellipse fill={CREAM_DARK} cx="200" cy="192" rx="40" ry="30" />
      <path fill={CREAM} d="M160 192 C160 175 177 162 200 162 C221 162 235 172 236 187 C236 204 219 215 196 215 C176 215 160 206 160 192 Z" />
      {(['L', 'R'] as const).map((s) => (
        <g key={s} ref={part(s === 'L' ? 'eyeL' : 'eyeR')}>
          <g ref={part(s === 'L' ? 'openL' : 'openR')}>
            <ellipse fill="#2E1C1A" rx="10.5" ry="13" />
            <g ref={part(s === 'L' ? 'pupilL' : 'pupilR')}>
              <circle fill="#fff" cx="-3" cy="-5" r="4.2" />
              <circle fill="#fff" cx="3.5" cy="4" r="1.8" />
            </g>
            <path {...line(2.6)} d={s === 'L' ? 'M-8 -10 L-15 -15 M-10 -4 L-17 -6' : 'M8 -10 L15 -15 M10 -4 L17 -6'} />
          </g>
          <path ref={part(s === 'L' ? 'happyL' : 'happyR')} {...line(4)} d="M-11 3 Q0 -10 11 3" />
        </g>
      ))}
      <path ref={part('browL')} {...line(3)} d="M164 128 Q173 123 184 126" />
      <path ref={part('browR')} {...line(3)} d="M216 126 Q227 123 236 128" />
      <path ref={part('mouth')} fill="#B8323F" d="" />
      <path ref={part('tongue')} fill="#FF7F98" d="" />
      <path ref={part('smile')} {...line(3.2)} d="M185 197 Q192 205 200 197 Q208 205 215 197" />
      <path fill="#2E1C1A" d="M188 180 C188 171 212 171 212 180 C212 188 204 192 200 192 C196 192 188 188 188 180Z" />
      <ellipse fill="#fff" opacity="0.55" cx="195" cy="178" rx="3.5" ry="2.2" />
      {/* A pink flower behind her ear */}
      <g transform="translate(240 100)">
        {[0, 72, 144, 216, 288].map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <ellipse fill={PETAL} cy="-12" rx="9.5" ry="13" />
            <path fill={PETAL_DARK} d="M0 -1 C5 -1 9.5 -5 9.5 -12 C9.5 -16 8 -20 6 -22 C7 -14 4 -7 0 -1Z" />
          </g>
        ))}
        <circle fill="#FFC83D" r="7" />
        <path fill="#EFA02C" d="M6.2 -3.2 A7 7 0 1 1 -5 4.9 C1 6 6 2 6.2 -3.2Z" />
      </g>
    </g>
  )

  return (
    <svg ref={svg} viewBox="0 0 400 600" onClick={onTap} role={onTap ? 'button' : undefined} aria-label="Mama kangaroo" style={{ height, overflow: 'visible', display: 'block', transform: flip ? 'scaleX(-1)' : undefined, ...style }}>
      <defs>
        {Object.entries(CLIPS).map(([name, d]) => (
          <clipPath key={name} id={`${id}-${name}`}>
            <path d={d} />
          </clipPath>
        ))}
      </defs>
      <ellipse ref={part('shadow')} rx="110" ry="12" fill="#6B3A2A" opacity="0.18" />
      <g ref={part('root')}>
        {lower}
        {/* Her arms go behind the joey, so her paws hold Pip instead of covering her face. */}
        {arm('L')}
        {arm('R')}
        {pocket}
        {head}
      </g>
    </svg>
  )
})
