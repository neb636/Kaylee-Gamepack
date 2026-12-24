// Pip the joey: a layered SVG puppet in the flat look: no outlines, form from a base, a shade (right and underneath)
// and a light tone, dark lines only for the little face details. Parts move every frame (see roo.ts for the body
// mechanics).
import { forwardRef, useId, useState, type CSSProperties } from 'react'
import { setA, setT, show, usePuppet, type PuppetHandle } from '../../../../sdk'
import { line } from '../../../kit/ink'
import { Bow, SunHat, Sunglasses, WaterBottle } from './PipWear'
import { ROO_ACTIONS, rooMotion } from './roo'

export interface PipProps {
  height?: string
  style?: CSSProperties
  /** Things she is wearing (drawn on her, moving with her). */
  wearing?: { hat?: boolean; glasses?: boolean; water?: boolean }
  flip?: boolean
  onTap?: () => void
  /** Draw inside another puppet's SVG (e.g. Mama's pouch) at this spot and scale instead of as its own <svg>. */
  embed?: { x: number; y: number; scale: number }
}

type Part = 'root' | 'head' | 'earL' | 'earR' | 'tail' | 'armL' | 'foreL' | 'armR' | 'foreR' | 'footL' | 'footR' | 'eyeL' | 'eyeR' | 'openL' | 'openR' | 'happyL' | 'happyR' | 'pupilL' | 'pupilR' | 'browL' | 'browR' | 'mouth' | 'tongue' | 'smile' | 'shadow'

const FUR = '#F2B07A'
const FUR_DARK = '#E0935C'
const FUR_DEEP = '#C67646'
const FUR_LIGHT = '#FACB9E'
const CREAM = '#FFF1DE'
const CREAM_DARK = '#F8D6B6'
const INNER = '#F9A8B4'
const INNER_DARK = '#EE8C9F'

// Shapes that are both a fill and the clip for their own shade.
const TAIL = 'M16 -24 C-24 -14 -62 -26 -86 -70 C-92 -84 -112 -88 -116 -70 C-120 -22 -66 22 12 24 Z'
const FOOT = 'M-52 6 C-54 -13 -26 -24 6 -22 C38 -21 62 -10 60 5 C58 18 -48 19 -52 6 Z'
// The neck reaches well up under the head, so the head never floats off the body when she hops or talks.
const BODY = 'M200 188 C222 188 236 200 242 222 C250 254 260 286 266 320 C272 360 284 396 280 424 C274 450 236 454 200 454 C164 454 126 450 120 424 C116 396 128 360 134 320 C140 286 150 254 158 222 C164 200 178 188 200 188Z'
const BELLY = 'M200 206 C211 206 214 250 216 290 C220 318 238 322 242 350 C246 396 234 438 200 442 C166 438 154 396 158 350 C162 322 180 318 184 290 C186 250 189 206 200 206Z'
const THIGH_L = 'M148 340 C112 340 98 386 102 416 C106 446 142 454 170 446 C184 424 180 366 148 340Z'
const THIGH_R = 'M252 340 C288 340 302 386 298 416 C294 446 258 454 230 446 C216 424 220 366 252 340Z'
const EAR_L = 'M-24 8 C-40 -40 -30 -104 -2 -122 C24 -106 36 -44 22 8 Z'
const EAR_R = 'M-22 8 C-36 -44 -24 -106 2 -122 C30 -104 40 -40 24 8 Z'
const SKULL = 'M200 92 C256 92 288 126 290 168 C292 210 262 242 200 242 C138 242 108 210 110 168 C112 126 144 92 200 92Z'
const CLIPS = { tail: TAIL, foot: FOOT, body: BODY, belly: BELLY, thighL: THIGH_L, thighR: THIGH_R, earL: EAR_L, earR: EAR_R, skull: SKULL }

/** Pip the joey. Actions: hop, cheer, wave, dance, wiggle, shake (no-no), fan (too hot), hug. Voice: pip. */
export const Pip = forwardRef<PuppetHandle, PipProps>(function Pip({ height, style, wearing = {}, flip, onTap, embed }, ref) {
  const [motion] = useState(() => rooMotion(150))
  const id = useId().replace(/:/g, '')
  const clip = (name: keyof typeof CLIPS) => `url(#${id}-${name})`
  const { svg, part } = usePuppet<Part>(ref, {
    voice: 'pip',
    actions: ROO_ACTIONS,
    eyes: [200, 160],
    frame: (f, p) => {
      const r = motion(f)
      setT(p.root, `translate(0 ${-r.lift}) translate(200 470) rotate(${r.lean}) scale(${r.sx} ${r.sy}) translate(-200 -470)`)
      setT(p.shadow, `translate(200 472) scale(${1 - Math.min(0.5, r.lift / 300)})`)
      setT(p.head, `translate(0 ${r.crouch * 12 + r.headY}) rotate(${r.head} 200 238)`)
      setT(p.earL, `translate(162 112) rotate(${-18 - r.ears * 0.9})`)
      setT(p.earR, `translate(238 112) rotate(${18 + r.ears})`)
      setT(p.tail, `translate(134 420) rotate(${r.tail})`)
      setT(p.armL, `translate(165 284) rotate(${r.armL[0] + 6})`)
      setT(p.foreL, `translate(0 36) rotate(${r.armL[1] - 16})`)
      setT(p.armR, `translate(235 284) scale(-1 1) rotate(${r.armR[0] + 6})`)
      setT(p.foreR, `translate(0 36) rotate(${r.armR[1] - 16})`)
      setT(p.footL, `translate(150 458) rotate(${r.feet} 44 0)`)
      setT(p.footR, `translate(250 458) rotate(${r.feet} 44 0)`)

      // Eyes: blink, happy arcs, pupils look toward her finger.
      const happy = r.happy
      for (const [eye, open, arc, pupil, x] of [
        [p.eyeL, p.openL, p.happyL, p.pupilL, 168],
        [p.eyeR, p.openR, p.happyR, p.pupilR, 232],
      ] as const) {
        setT(eye, `translate(${x} 160) scale(1 ${happy ? 1 : f.blink})`)
        show(open, !happy)
        show(arc, happy)
        setT(pupil, `translate(${f.look.x * 3.5} ${f.look.y * 3.5})`)
      }
      setT(p.browL, `translate(0 ${-r.brow * 7}) rotate(${r.brow < 0 ? -r.brow * 14 : 0} 168 132)`)
      setT(p.browR, `translate(0 ${-r.brow * 7}) rotate(${r.brow < 0 ? r.brow * 14 : 0} 232 132)`)

      // Mouth: the voice opens it; expressions add to it.
      const m = Math.min(1, Math.max(r.open, f.mouth * 1.1))
      if (m > 0.05) {
        const w = 17 + m * 3
        setA(p.mouth, 'd', `M${200 - w} 206 Q200 ${203 - m * 3} ${200 + w} 206 Q${200 + w * 0.8} ${206 + 26 * m} 200 ${208 + 26 * m} Q${200 - w * 0.8} ${206 + 26 * m} ${200 - w} 206Z`)
        setA(p.tongue, 'd', r.tongue ? `M190 ${210 + 18 * m} Q200 ${204 + 10 * m} 210 ${210 + 18 * m} Q212 ${234 + 20 * m} 200 ${236 + 20 * m} Q188 ${234 + 20 * m} 190 ${210 + 18 * m}Z` : m > 0.3 ? `M188 ${204 + 24 * m} Q200 ${196 + 14 * m} 212 ${204 + 24 * m} Q206 ${207 + 26 * m} 200 ${207 + 26 * m} Q194 ${207 + 26 * m} 188 ${204 + 24 * m}Z` : '')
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
        <path fill={FUR_DARK} d="M-60 6 C-30 12 30 12 48 -14 L70 -10 V24 H-60 Z" />
      </g>
      <path {...line(2.6, FUR_DEEP)} d="M40 -3 L43 7 M26 -5 L27 8" />
    </g>
  )
  const lower = (
    <>
      <g ref={part('tail')}>
        {/* Thick at the base (hidden behind the haunch), sweeping out and curling up to a round tip; pale underneath. */}
        <path fill={FUR} d={TAIL} />
        <g clipPath={clip('tail')}>
          <path fill={CREAM_DARK} d="M12 24 C-66 22 -120 -22 -116 -70 C-104 -34 -64 4 10 10 Z" />
          <path fill={FUR_DARK} d="M-32 -26 C-40 -8 -36 14 -28 30 H20 V-30 Z" />
        </g>
      </g>
      {foot('L')}
      {foot('R')}
      {/* A pear-shaped body: shade under her chin, behind her arms and down her right side. */}
      <path fill={FUR} d={BODY} />
      <g clipPath={clip('body')}>
        <path fill={FUR_DARK} d="M140 180 H280 V460 H110 V262 H147 C150 292 152 322 166 350 L160 420 H238 V300 C234 290 226 282 218 270 C198 275 170 272 146 246 Z" />
      </g>
      <path fill={CREAM} d={BELLY} />
      <g clipPath={clip('belly')}>
        <path fill={CREAM_DARK} d="M150 200 H250 V262 C226 276 184 275 150 252 Z M250 330 C228 372 232 412 176 428 L170 450 H250 Z" />
      </g>
      {/* The thighs sit over the belly. */}
      {([['thighL', THIGH_L], ['thighR', THIGH_R]] as const).map(([name, d]) => (
        <g key={name}>
          <path fill={FUR} d={d} />
          <g clipPath={clip(name)}>
            <path fill={FUR_DARK} d={name === 'thighL' ? 'M152 330 C172 372 170 416 148 428 C130 437 112 432 98 418 V460 H190 V330 Z' : 'M276 330 C290 372 288 408 270 424 C254 436 236 436 218 430 V460 H310 V330 Z'} />
          </g>
        </g>
      ))}
    </>
  )
  // Arms: upper arm → forearm → paw. Both ends of the upper arm are round, so the shoulder and elbow turn without a seam.
  const arm = (s: 'L' | 'R') => (
    <g ref={part(s === 'L' ? 'armL' : 'armR')}>
      <path fill={FUR} d="M-15 0 C-15 -20 15 -20 15 0 C15 14 13 24 13 36 C13 53 -13 53 -13 36 C-13 24 -15 14 -15 0 Z" />
      <path fill={FUR_DARK} d="M15 2 C15 14 13 24 13 36 C13 44 8 48 2 49 C6 34 6 18 15 2 Z" />
      <g ref={part(s === 'L' ? 'foreL' : 'foreR')}>
        <path fill={FUR} d="M-13 0 C-13 -17 13 -17 13 0 C13 10 13 16 14 22 C22 28 19 47 0 47 C-19 47 -22 28 -14 22 C-13 16 -13 10 -13 0 Z" />
        <path fill={FUR_DARK} d="M-13 2 C-13 10 -13 16 -14 22 C-22 28 -19 47 0 47 C6 47 11 45 14 41 C2 43 -9 38 -9 28 C-7 18 -10 10 -13 2 Z" />
        <path {...line(2.4, FUR_DEEP)} d="M-5 37 L-5 43 M5 37 L5 43" />
      </g>
    </g>
  )
  const head = (
    <g ref={part('head')}>
      <g ref={part('earL')}>
        <path fill={FUR} d={EAR_L} />
        <g clipPath={clip('earL')}>
          <path fill={FUR_DARK} d="M-2 -126 C16 -100 24 -44 6 -20 C-6 -14 -20 -16 -40 -20 V20 H40 V-126 Z" />
        </g>
        <path fill={INNER} d="M-12 -6 C-24 -44 -16 -90 -2 -104 C12 -90 20 -44 10 -6 Z" />
        <path fill={INNER_DARK} d="M-2 -104 C12 -90 20 -44 10 -6 H-12 L-14 -18 C10 -24 8 -78 -2 -104 Z" />
      </g>
      <g ref={part('earR')}>
        <path fill={FUR} d={EAR_R} />
        <g clipPath={clip('earR')}>
          <path fill={FUR_DARK} d="M2 -126 C20 -100 28 -44 12 -20 C0 -14 -20 -16 -40 -20 V20 H44 V-126 Z" />
        </g>
        <path fill={INNER} d="M-10 -6 C-20 -44 -12 -90 2 -104 C16 -90 24 -44 12 -6 Z" />
        <path fill={INNER_DARK} d="M2 -104 C16 -90 24 -44 12 -6 H-10 L-12 -18 C14 -24 12 -78 2 -104 Z" />
      </g>
      {/* A little tuft of hair between her ears */}
      <path fill={FUR_DARK} d="M178 104 C172 80 188 73 196 88 C201 70 220 77 219 104 Z" />
      <path fill={FUR} d={SKULL} />
      <g clipPath={clip('skull')}>
        <path fill={FUR_DARK} d="M258 84 C280 118 284 166 266 196 C250 222 214 231 180 227 C150 223 130 210 116 190 L100 250 H300 V84 Z" />
        {wearing.hat ? (
          <ellipse fill={FUR_DARK} cx="200" cy="121" rx="106" ry="26" transform="rotate(-5 200 110)" />
        ) : (
          <ellipse fill={FUR_LIGHT} cx="132" cy="143" rx="22" ry="9" transform="rotate(-60 132 143)" />
        )}
      </g>
      <ellipse fill="#FF9DB0" opacity="0.85" cx="146" cy="200" rx="17" ry="10" />
      <ellipse fill="#FF9DB0" opacity="0.85" cx="254" cy="200" rx="17" ry="10" />
      <ellipse fill={CREAM_DARK} cx="200" cy="200" rx="46" ry="33" />
      <path fill={CREAM} d="M154 200 C154 182 174 167 200 167 C224 167 241 178 242 194 C242 213 222 226 196 226 C172 226 154 216 154 200 Z" />
      {/* Eyes */}
      {(['L', 'R'] as const).map((s) => (
        <g key={s} ref={part(s === 'L' ? 'eyeL' : 'eyeR')}>
          <g ref={part(s === 'L' ? 'openL' : 'openR')}>
            <ellipse fill="#2E1C1A" rx="12.5" ry="15.5" />
            <g ref={part(s === 'L' ? 'pupilL' : 'pupilR')}>
              <circle fill="#fff" cx="-3.5" cy="-6" r="5" />
              <circle fill="#fff" cx="4.5" cy="4.5" r="2.2" />
            </g>
            <path {...line(2.6)} d={s === 'L' ? 'M-10 -11 L-17 -16 M-12 -5 L-19 -7' : 'M10 -11 L17 -16 M12 -5 L19 -7'} />
          </g>
          <path ref={part(s === 'L' ? 'happyL' : 'happyR')} {...line(4.5)} d="M-13 4 Q0 -12 13 4" />
        </g>
      ))}
      <path ref={part('browL')} {...line(3)} d="M156 134 Q166 128 178 132" />
      <path ref={part('browR')} {...line(3)} d="M222 132 Q234 128 244 134" />
      {/* Mouth, nose */}
      <path ref={part('mouth')} fill="#B8323F" d="" />
      <path ref={part('tongue')} fill="#FF7F98" d="" />
      <path ref={part('smile')} {...line(3.2)} d="M182 205 Q191 214 200 205 Q209 214 218 205" />
      <path fill="#2E1C1A" d="M186 188 C186 178 214 178 214 188 C214 197 205 202 200 202 C195 202 186 197 186 188Z" />
      <ellipse fill="#fff" opacity="0.55" cx="194" cy="185" rx="4" ry="2.6" />
      {!wearing.hat && (
        <g transform="translate(150 112) rotate(-12)">
          <Bow />
        </g>
      )}
      {wearing.glasses && <Sunglasses />}
      {wearing.hat && <SunHat />}
    </g>
  )

  const body = (
    <>
      <defs>
        {Object.entries(CLIPS).map(([name, d]) => (
          <clipPath key={name} id={`${id}-${name}`}>
            <path d={d} />
          </clipPath>
        ))}
      </defs>
      <ellipse ref={part('shadow')} rx="92" ry="11" fill="#6B3A2A" opacity="0.18" />
      <g ref={part('root')}>
        {lower}
        {wearing.water && <WaterBottle />}
        {arm('L')}
        {arm('R')}
        {head}
      </g>
    </>
  )
  if (embed) return <g ref={svg} transform={`translate(${embed.x} ${embed.y}) scale(${embed.scale})`}>{body}</g>
  return (
    <svg ref={svg} viewBox="0 0 400 480" onClick={onTap} role={onTap ? 'button' : undefined} aria-label="Pip" style={{ height, overflow: 'visible', display: 'block', transform: flip ? 'scaleX(-1)' : undefined, ...style }}>
      {body}
    </svg>
  )
})
