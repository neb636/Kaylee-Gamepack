// Zio Bruno: a big, round, jolly Marsican brown bear (Italy's own rare bear) who runs the pizzeria in Naples
// (reference: art/source/world/italy/bruno.png). A layered SVG puppet in the flat look: no outlines, form from a base, a
// shade (right and underneath) and a light tone. The tall hat wobbles on a spring, the round ears flop, and the arms
// knead, toss and spin pizza dough; each arm's shade stays on its lower side as it turns. In the kitchen he stands
// behind the counter, so the head, hat, arms and paws carry every action.
import { forwardRef, useId, useState, type CSSProperties } from 'react'
import { bell, clamp, lerp, setA, setT, show, smooth, span, spring, usePuppet, wobble, type PuppetFrame, type PuppetHandle } from '../../../../sdk'
import { BLUSH, EYE, INK, line, TONGUE } from './ink'

export const BRUNO_ACTIONS: Record<string, number> = { toss: 1.4, spin: 2.2, knead: 1.6, laugh: 1.6, wow: 1.4, wave: 1.5, cheer: 1.2, nod: 0.7, shake: 1.0 }

type Part =
  | 'root' | 'shadow' | 'head' | 'hat' | 'earL' | 'earR' | 'armL' | 'foreL' | 'armR' | 'foreR'
  | 'eyeL' | 'eyeR' | 'openL' | 'openR' | 'happyL' | 'happyR' | 'browL' | 'browR'
  | 'shadeL' | 'foreShadeL' | 'shadeR' | 'foreShadeR'
  | 'mouth' | 'tongue' | 'smile' | 'dough' | 'doughDisc'

const FUR = '#B7773F'
const FUR_SHADE = '#9A5F31'
const FUR_DEEP = '#824D27'
const FUR_LIGHT = '#CB8D53'
const MUZZLE = '#F6DDB8'
const MUZZLE_SHADE = '#E5C093'
const EAR_IN = '#F4A99A'
const EAR_IN_SHADE = '#E08D80'
const PAW = '#6A3A1E'
const HAT = '#FCE6CA'
const HAT_SHADE = '#E6BD9A'
const HAT_LIGHT = '#FFF9EF'
const APRON = '#FFEFD9'
const APRON_SHADE = '#EFD3AE'
const APRON_DEEP = '#DDB88C'
const RED = '#E8574F'
const RED_SHADE = '#C93F42'
const RED_LIGHT = '#F47C70'
const MOUTH = '#A8343F'
const FLOUR = '#FFF8EC'
const DOUGH = '#FBEBD8'
const DOUGH_SHADE = '#EBC9A2'

// Arm angles [shoulder, elbow] in degrees. 0 = hanging straight down; positive swings the paw outward and up.
type Arm = [number, number]
const REST: Arm = [112, 18]
const KNEAD_UP: Arm = [-137, 137]
const KNEAD_DOWN: Arm = [-107, 109]
const UP: Arm = [168, 6]
const CHEEK: Arm = [174, 70]
const BELLY: Arm = [-22, -62]
const SPIN: Arm = [178, -8]
/** Slides an arm's shade to whichever side faces away from the light (top left) at this screen angle. */
const shadeAt = (angle: number, mirror: 1 | -1) => {
  const a = (angle * Math.PI) / 180
  return `translate(${-15 * clamp((mirror * Math.cos(a) * 0.5 + Math.sin(a) * 0.87) * 1.7, -1, 1)} 0)`
}
const mix = (a: Arm, b: Arm, p: number): Arm => [lerp(a[0], b[0], p), lerp(a[1], b[1], p)]

interface Pose {
  lift: number
  sx: number
  sy: number
  lean: number
  head: number
  headY: number
  armL: Arm
  armR: Arm
  happy: boolean
  open: number
  brow: number
  /** Dough ball height above his paws (toss), or null. */
  dough: number | null
  /** Spinning dough disc above his raised paw: spin angle, or null. */
  disc: number | null
  discSize: number
  hatKick: number
}

function bearMotion() {
  const hat = spring(120, 7)
  const hatY = spring(200, 9)
  const ear = spring(150, 8)
  let prevLift = 0
  let prevVy = 0
  return (f: PuppetFrame) => {
    const { t, p, action } = f
    const breathe = Math.sin(t * 2.1)
    const pose: Pose = {
      lift: 0,
      sx: 1 + breathe * 0.008,
      sy: 1 - breathe * 0.012,
      lean: 0,
      head: Math.sin(t * 0.9) * 1.5 + f.look.x * 2,
      headY: breathe * 1.2,
      armL: [REST[0] + Math.sin(t * 1.6) * 3, REST[1] + Math.sin(t * 1.6 + 1) * 4],
      armR: [REST[0] + Math.sin(t * 1.6 + 2) * 3, REST[1] + Math.sin(t * 1.6 + 3) * 4],
      happy: false,
      open: 0.4,
      brow: 0,
      dough: null,
      disc: null,
      discSize: 1,
      hatKick: 0,
    }
    pose.head += Math.sin(t * 10) * f.mouth * 2.5
    pose.headY -= f.mouth * 2.5
    const into = (a: Arm, b: Arm, q: number, inEnd = 0.18, outStart = 0.82) => {
      const k = q < inEnd ? smooth(q / inEnd) : q > outStart ? 1 - smooth((q - outStart) / (1 - outStart)) : 1
      return [mix(a, b, k), k] as const
    }

    if (action === 'knead') {
      const [base, k] = into(pose.armL, KNEAD_UP, p, 0.15, 0.85)
      const push = Math.max(bell(span(p, 0.2, 0.48)), bell(span(p, 0.5, 0.78)))
      pose.armL = mix(base, KNEAD_DOWN, push * k)
      pose.armR = mix(into(pose.armR, KNEAD_UP, p, 0.15, 0.85)[0], KNEAD_DOWN, push * k)
      pose.sy -= push * 0.05
      pose.sx += push * 0.03
      pose.headY += push * 7
      pose.happy = push > 0.4
      pose.open = 0.3 + push * 0.2
    } else if (action === 'toss') {
      // Crouch, fling the dough up with a little hop, watch it, catch it (arms dip), settle.
      const crouch = bell(span(p, 0, 0.22))
      const air = bell(span(p, 0.2, 0.52))
      const catchDip = bell(span(p, 0.72, 0.92))
      const [arms] = into(pose.armL, UP, p, 0.26, 0.86)
      const armsDown: Arm = [UP[0] - 40, UP[1] + 20]
      pose.armL = mix(mix(pose.armL, [60, 10], crouch), arms, 1 - crouch)
      pose.armL = mix(pose.armL, armsDown, catchDip)
      pose.armR = pose.armL
      pose.lift = air * 16
      pose.sy += -crouch * 0.07 + air * 0.05 - catchDip * 0.05
      pose.sx += crouch * 0.05 - air * 0.03 + catchDip * 0.03
      const fly = span(p, 0.24, 0.8)
      pose.dough = p > 0.22 && p < 0.84 ? Math.sin(fly * Math.PI) * 120 : null
      pose.head = -Math.sin(fly * Math.PI) * 4
      pose.headY -= Math.sin(fly * Math.PI) * 6
      pose.open = 0.35 + Math.sin(fly * Math.PI) * 0.4
      pose.happy = p > 0.8
      pose.hatKick = air
    } else if (action === 'spin') {
      // Show-off: one paw up, the dough disc spins on it and grows, a little hip sway, then a proud bounce.
      const [arm, k] = into(pose.armR, SPIN, p, 0.14, 0.86)
      pose.armR = arm
      pose.armL = into(pose.armL, BELLY, p, 0.2, 0.8)[0]
      pose.disc = k > 0.3 ? p * 1600 : null
      pose.discSize = 0.8 + span(p, 0.1, 0.7) * 0.6
      pose.lean = Math.sin(p * Math.PI * 4) * 4 * k
      pose.head = -8 * k + Math.sin(p * Math.PI * 4) * 2
      pose.headY -= 4 * k
      pose.happy = true
      pose.open = 0.5 * k
      const bounce = bell(span(p, 0.78, 0.98))
      pose.lift = bounce * 12
      pose.hatKick = bounce
    } else if (action === 'laugh') {
      const [arms] = into(pose.armL, BELLY, p, 0.15, 0.85)
      pose.armL = arms
      pose.armR = arms
      const env = bell(span(p, 0.05, 0.95))
      const ho = Math.abs(Math.sin(span(p, 0.1, 0.9) * Math.PI * 4))
      pose.sy += ho * 0.05 * env
      pose.sx -= ho * 0.025 * env
      pose.headY -= ho * 6 * env
      pose.head = -8 * env + Math.sin(p * Math.PI * 8) * 2 * env
      pose.happy = env > 0.15
      pose.open = 0.5 + ho * 0.5 * env
      pose.hatKick = ho * env * 0.6
    } else if (action === 'wow') {
      // Paws to his cheeks, brows up, a little jump: "Mamma mia, what a pizza!"
      const [arms, k] = into(pose.armL, CHEEK, p, 0.14, 0.82)
      pose.armL = arms
      pose.armR = arms
      pose.brow = k
      pose.open = 0.7 * k
      pose.lift = bell(span(p, 0.1, 0.4)) * 14
      pose.sy += bell(span(p, 0, 0.14)) * -0.05 + bell(span(p, 0.1, 0.4)) * 0.05
      pose.head = Math.sin(span(p, 0.3, 0.8) * Math.PI * 4) * 5 * k
      pose.hatKick = bell(span(p, 0.1, 0.5))
    } else if (action === 'wave') {
      const [arm, k] = into(pose.armR, [150, 20], p, 0.16, 0.84)
      pose.armR = [arm[0], arm[1] + Math.sin(span(p, 0.14, 0.86) * Math.PI * 6) * 26 * k]
      pose.head = -6 * k
      pose.happy = k > 0.5
      pose.open = 0.35 + 0.2 * k
    } else if (action === 'cheer') {
      const crouch = bell(span(p, 0, 0.22))
      const air = bell(span(p, 0.2, 0.62))
      const land = wobble(span(p, 0.6, 1), 2)
      const [arms] = into(pose.armL, UP, p, 0.25, 0.8)
      pose.armL = [arms[0] + Math.sin(p * Math.PI * 6) * 8, arms[1]]
      pose.armR = [arms[0] - Math.sin(p * Math.PI * 6) * 8, arms[1]]
      pose.lift = air * 28
      pose.sy += -crouch * 0.09 + air * 0.06 - land * 0.06
      pose.sx += crouch * 0.06 - air * 0.03 + land * 0.04
      pose.happy = p > 0.15
      pose.open = 0.35 + 0.55 * bell(span(p, 0.1, 0.9))
      pose.hatKick = air
    } else if (action === 'nod') {
      const n = Math.sin(p * Math.PI * 2)
      pose.headY += Math.max(0, n) * 9 + Math.max(0, -n) * 3
      pose.head += n * 1.5
      pose.happy = true
    } else if (action === 'shake') {
      const env = bell(p)
      pose.head = Math.sin(p * Math.PI * 4) * 8 * env
      pose.brow = -0.5 * env
      pose.open = 0.3 * (1 - env)
    }

    const dt = Math.max(1 / 240, f.dt)
    const vy = (pose.lift - prevLift) / dt
    const ay = (vy - prevVy) / dt
    prevLift = pose.lift
    prevVy = vy
    const hatAngle = hat.step(pose.head + pose.lean, f.dt)
    const hatLag = (hatAngle - (pose.head + pose.lean)) * 1.6 + pose.hatKick * Math.sin(t * 22) * 5
    const hatSquash = hatY.step(Math.max(-0.12, Math.min(0.12, -ay * 0.00006)), f.dt)
    const ears = ear.step(Math.max(-25, Math.min(25, vy * 0.06)) + pose.headY * 0.4, f.dt)
    return { ...pose, hatLag, hatSquash, ears }
  }
}

/** Zio Bruno. Actions: toss, spin, knead, laugh, wow, wave, cheer, nod, shake. Voice: bruno. */
export const Bruno = forwardRef<PuppetHandle, { height?: string; style?: CSSProperties; flip?: boolean; onTap?: () => void }>(function Bruno({ height, style, flip, onTap }, ref) {
  const [motion] = useState(() => bearMotion())
  const id = useId().replace(/:/g, '')
  const { svg, part } = usePuppet<Part>(ref, {
    voice: 'bruno',
    actions: BRUNO_ACTIONS,
    eyes: [200, 160],
    frame: (f, p) => {
      const r = motion(f)
      setT(p.root, `translate(0 ${-r.lift}) translate(200 470) rotate(${r.lean}) scale(${r.sx} ${r.sy}) translate(-200 -470)`)
      setT(p.shadow, `translate(200 473) scale(${1 - Math.min(0.4, r.lift / 120)})`)
      setT(p.head, `translate(0 ${r.headY}) rotate(${r.head} 200 262)`)
      setT(p.hat, `rotate(${-4 + r.hatLag} 200 108) translate(200 108) scale(${1 - r.hatSquash * 0.5} ${1 + r.hatSquash}) translate(-200 -108)`)
      setT(p.earL, `rotate(${-r.ears} 116 118)`)
      setT(p.earR, `rotate(${r.ears} 284 118)`)
      setT(p.armL, `translate(92 272) rotate(${r.armL[0]})`)
      setT(p.foreL, `translate(0 44) rotate(${r.armL[1]})`)
      setT(p.armR, `translate(308 272) scale(-1 1) rotate(${r.armR[0]})`)
      setT(p.foreR, `translate(0 44) rotate(${r.armR[1]})`)
      setT(p.shadeL, shadeAt(r.armL[0], 1))
      setT(p.foreShadeL, shadeAt(r.armL[0] + r.armL[1], 1))
      setT(p.shadeR, shadeAt(r.armR[0], -1))
      setT(p.foreShadeR, shadeAt(r.armR[0] + r.armR[1], -1))

      for (const [eye, open, arc, x] of [
        [p.eyeL, p.openL, p.happyL, 158],
        [p.eyeR, p.openR, p.happyR, 242],
      ] as const) {
        setT(eye, `translate(${x + (r.happy ? 0 : f.look.x * 3)} ${160 + (r.happy ? 0 : f.look.y * 2.5)}) scale(1 ${r.happy ? 1 : f.blink})`)
        show(open, !r.happy)
        show(arc, r.happy)
      }
      setT(p.browL, `translate(0 ${-Math.abs(r.brow) * 7}) rotate(${r.brow * 12} 158 132)`)
      setT(p.browR, `translate(0 ${-Math.abs(r.brow) * 7}) rotate(${-r.brow * 12} 242 132)`)

      const m = Math.min(1, Math.max(r.open, f.mouth * 1.15))
      if (m > 0.05) {
        const w = 17 + m * 8
        const d = 12 + 28 * m
        setA(p.mouth, 'd', `M${200 - w} 214 Q200 218 ${200 + w} 214 Q${200 + w * 0.85} ${214 + d} 200 ${215 + d} Q${200 - w * 0.85} ${214 + d} ${200 - w} 214Z`)
        setA(p.tongue, 'd', m > 0.25 ? `M${200 - w * 0.62} ${212 + d * 0.92} Q200 ${204 + d * 0.5} ${200 + w * 0.62} ${212 + d * 0.92} Q200 ${216 + d} ${200 - w * 0.62} ${212 + d * 0.92}Z` : '')
      } else {
        setA(p.mouth, 'd', '')
        setA(p.tongue, 'd', '')
      }
      show(p.smile, m <= 0.05)
      show(p.dough, r.dough !== null)
      if (r.dough !== null) setT(p.dough, `translate(0 ${-r.dough}) rotate(${r.dough * 1.5} 200 -6)`)
      show(p.doughDisc, r.disc !== null)
      if (r.disc !== null) setT(p.doughDisc, `translate(0 0) scale(${r.discSize} 1) rotate(${r.disc % 360})`)
    },
  })

  const clip = (name: string) => `url(#${id}-${name})`
  const clipShape = (name: string, d: string) => (
    <clipPath id={`${id}-${name}`}>
      <path d={d} />
    </clipPath>
  )

  const leg = (x: number) => {
    const d = `M${x - 28} 392 H${x + 28} C${x + 27} 416 ${x + 26} 430 ${x + 32} 446 C${x + 40} 466 ${x + 26} 473 ${x} 473 C${x - 26} 473 ${x - 40} 466 ${x - 32} 446 C${x - 26} 430 ${x - 27} 416 ${x - 28} 392 Z`
    return (
      <g key={x}>
        {clipShape(`leg${x}`, d)}
        <path fill={FUR} d={d} />
        <g clipPath={clip(`leg${x}`)}>
          <path fill={FUR_SHADE} d={`M${x + 40} 390 H${x + 17} C${x + 14} 420 ${x + 18} 438 ${x + 24} 448 C${x + 28} 458 ${x + 20} 468 ${x + 4} 476 H${x + 44} Z`} />
          {/* his belly's shade */}
          <path fill={FUR_DEEP} d={`M${x - 40} 390 H${x + 40} V441 Q${x} 450 ${x - 40} 441 Z`} />
          {/* toes */}
          {[-18, 0, 18].map((dx) => (
            <ellipse key={dx} fill={dx === 18 ? MUZZLE_SHADE : MUZZLE} cx={x + dx} cy={dx ? 464 : 466} rx="7.5" ry="6.5" />
          ))}
        </g>
      </g>
    )
  }

  const trunk = 'M200 238 C286 238 330 300 326 370 C322 424 272 440 200 440 C128 440 78 424 74 370 C70 300 114 238 200 238Z'
  const bib = 'M150 256 C176 250 224 250 250 256 C250 280 252 302 257 320 C264 338 136 338 143 320 C148 302 150 280 150 256 Z'
  const skirt = 'M85 344 C88 328 112 320 144 317 C180 313 220 313 256 317 C288 320 312 328 315 344 C318 372 312 400 305 418 C303 424 299 426 294 427 C250 437 150 437 106 427 C101 426 97 424 95 418 C88 400 82 372 85 344 Z'
  const body = (
    <>
      {[144, 256].map(leg)}
      {/* his neck and shoulders, in the shade of his chin, so no arm move opens a gap beside the scarf */}
      <path fill={FUR_SHADE} d="M88 288 C86 250 108 234 140 226 H260 C292 234 314 250 312 288 Z" />
      {clipShape('trunk', trunk)}
      <path fill={FUR} d={trunk} />
      <g clipPath={clip('trunk')}>
        <path fill={FUR_SHADE} d="M340 300 C322 306 316 316 316 344 C316 392 300 424 200 432 C140 430 100 420 80 396 V450 H340 Z" />
        <path fill={FUR_LIGHT} d="M66 372 C70 346 78 322 92 306 C84 330 80 352 82 382 Z" />
      </g>
      {clipShape('bib', bib)}
      <path fill={APRON} d={bib} />
      <g clipPath={clip('bib')}>
        {/* the shade of his chin and scarf */}
        <path fill={APRON_SHADE} d="M140 250 H262 V340 H243 C240 318 238 304 238 290 C246 300 246 312 240 324 C228 336 212 326 203 316 C190 334 168 332 162 316 C156 304 150 296 140 292 Z" />
      </g>
      {clipShape('skirt', skirt)}
      <path fill={APRON} d={skirt} />
      <g clipPath={clip('skirt')}>
        <path fill={APRON_SHADE} d="M322 320 H286 C296 350 294 384 280 408 C230 420 140 418 90 402 V440 H322 Z" />
        {/* waistband */}
        <path fill="none" stroke={APRON_SHADE} strokeWidth="14" d="M80 350 C140 361 260 361 320 350" />
        <path fill="none" stroke={APRON_DEEP} strokeWidth="14" d="M292 354.5 L322 350" />
        <path fill="none" stroke={HAT_LIGHT} strokeWidth="5" strokeLinecap="round" d="M104 333 C118 328 134 326 150 325" />
        {/* Flour handprint on the apron */}
        {[
          [252, 390, 6],
          [241, 381, 3.4],
          [250, 377, 3.4],
          [260, 380, 3.4],
        ].map(([x, y, rr]) => (
          <circle key={`${x}-${y}`} fill="#FFFBF5" cx={x} cy={y} r={rr} />
        ))}
      </g>
    </>
  )
  const band = 'M116 240 C160 264 240 264 284 240 L280 262 C240 286 160 286 120 262 Z'
  const scarf = (
    <>
      <path fill={RED_SHADE} d={band} />
      <path fill={RED} d="M192 268 C176 282 164 296 157 310 C162 328 188 330 198 312 C202 300 202 284 200 272 Z" />
      <path fill={RED_LIGHT} d="M182 284 C172 292 164 302 160 311 C162 316 165 319 169 320 C170 306 175 294 185 286 Z" />
      <path fill={RED_SHADE} d="M208 268 C226 282 240 298 249 315 C240 334 214 330 204 312 C200 300 200 284 201 272 Z" />
      <path fill={RED} d="M206 274 C218 284 230 300 236 318 C228 328 212 324 204 312 C200 300 200 288 202 276 Z" />
      <path {...line(2.8, RED_SHADE)} d="M190 292 L181 310 M212 294 L221 311" />
      <circle fill={RED_SHADE} cx="200" cy="276" r="15" />
      <circle fill={RED} cx="198" cy="274" r="12.5" />
    </>
  )

  // Arm: a plump upper arm whose shoulder melts into his side, a round elbow, then the forearm with a big soft paw
  // (dark pads on the palm side). Both shades wait just outside the arm; the frame slides one of them in.
  const upper = 'M-25 -2 C-25 -28 25 -28 25 -2 C25 14 22 28 22 44 C22 56.2 12.2 66 0 66 C-12.2 66 -22 56.2 -22 44 C-22 28 -25 14 -25 -2 Z'
  const fore = 'M-22 0 C-22 -12.2 -12.2 -22 0 -22 C12.2 -22 22 -12.2 22 0 C22 10 25 16 25 27 C25 58 -25 58 -25 27 C-25 16 -22 10 -22 0 Z'
  const arm = (s: 'L' | 'R') => (
    <g key={`arm${s}`} ref={part(s === 'L' ? 'armL' : 'armR')}>
      <path fill={FUR} d={upper} />
      <g clipPath={clip('upper')}>
        <path ref={part(s === 'L' ? 'shadeL' : 'shadeR')} fill={FUR_SHADE} d="M40 -2 C28 12 24 26 24 44 V80 H60 V-2 Z M-40 -2 C-28 12 -24 26 -24 44 V80 H-60 V-2 Z" />
      </g>
      <g ref={part(s === 'L' ? 'foreL' : 'foreR')}>
        <path fill={FUR} d={fore} />
        <g clipPath={clip('fore')}>
          <path ref={part(s === 'L' ? 'foreShadeL' : 'foreShadeR')} fill={FUR_SHADE} d="M24 -30 V4 C25 14 31 20 31 29 C31 38 25 46 14 54 H70 V-30 Z M-24 -30 V4 C-25 14 -31 20 -31 29 C-31 38 -25 46 -14 54 H-70 V-30 Z" />
        </g>
        <ellipse fill={PAW} cx="0" cy="35" rx="10" ry="7.5" />
        {[-11.5, 0, 11.5].map((x) => (
          <circle key={x} fill={PAW} cx={x} cy={x === 0 ? 20 : 23} r="4.4" />
        ))}
      </g>
    </g>
  )

  const skull = 'M200 96 C272 96 322 136 324 194 C326 246 274 276 200 276 C126 276 74 246 76 194 C78 136 128 96 200 96Z'
  const toque = 'M145 62 C122 60 112 47 116 31 C121 14 142 6 158 14 C164 -6 184 -16 204 -12 C224 -8 236 4 238 16 C256 6 282 14 286 34 C289 48 277 60 256 62 C255 78 256 92 258 106 C258 111 256 113 252 114 C220 119 182 119 150 114 C146 113 144 111 144 106 C147 92 147 78 145 62 Z'
  const head = (
    <g ref={part('head')}>
      <g ref={part('earL')}>
        <circle fill={FUR} cx="112" cy="112" r="36" />
        <path fill={FUR_LIGHT} d="M78 116 C74 92 94 74 116 78 C98 82 86 96 84 118 Z" />
        <circle fill={EAR_IN_SHADE} cx="114" cy="114" r="20" />
        <circle fill={EAR_IN} cx="116" cy="118" r="17" />
      </g>
      <g ref={part('earR')}>
        <circle fill={FUR_SHADE} cx="288" cy="112" r="36" />
        <path fill={FUR} d="M252 112 C252 90 268 76 288 76 C304 77 314 86 317 94 C300 84 278 96 270 134 C258 130 252 122 252 112 Z" />
        <circle fill={EAR_IN_SHADE} cx="286" cy="114" r="20" />
        <circle fill={EAR_IN} cx="283" cy="118" r="16" />
      </g>
      {clipShape('skull', skull)}
      <path fill={FUR} d={skull} />
      <g clipPath={clip('skull')}>
        <path fill={FUR_SHADE} d="M262 84 C308 128 318 188 296 222 C274 254 236 262 200 262 C152 262 112 250 88 226 L70 290 H336 V100 Z" />
        <path fill={FUR_LIGHT} d="M70 226 C70 156 100 116 150 100 V112 C112 128 86 162 78 226 Z" />
        {/* the hat's shade on his forehead */}
        <path fill={FUR_SHADE} d="M138 90 H266 V112 C264 122 254 125 246 126 C218 130 182 130 156 125 C146 123 140 118 138 108 Z" />
      </g>
      <ellipse fill={BLUSH} cx="118" cy="204" rx="19" ry="12" />
      <ellipse fill={BLUSH} cx="282" cy="204" rx="19" ry="12" />
      {(['L', 'R'] as const).map((s) => (
        <g key={s} ref={part(s === 'L' ? 'eyeL' : 'eyeR')}>
          <g ref={part(s === 'L' ? 'openL' : 'openR')}>
            <ellipse fill={EYE} rx="12" ry="14.5" />
            <circle fill="#fff" cx="-3.5" cy="-5.5" r="4.6" />
            <circle fill="#fff" cx="4" cy="5.5" r="2.2" />
          </g>
          <path ref={part(s === 'L' ? 'happyL' : 'happyR')} {...line(5, EYE)} d="M-13 4 Q0 -11 13 4" />
        </g>
      ))}
      <path ref={part('browL')} {...line(4.5, PAW)} d="M144 135 Q158 126 172 133" />
      <path ref={part('browR')} {...line(4.5, PAW)} d="M228 133 Q242 126 256 135" />
      {/* Muzzle; the mouth opens under the nose */}
      <ellipse fill={MUZZLE_SHADE} cx="200" cy="208" rx="54" ry="44" />
      <path fill={MUZZLE} d="M146 208 C146 184 170 164 200 164 C228 164 248 182 248 204 C248 230 226 245 196 245 C166 245 146 232 146 208 Z" />
      <path ref={part('mouth')} fill={MOUTH} d="" />
      <path ref={part('tongue')} fill={TONGUE} d="" />
      <path ref={part('smile')} {...line(3.6, EYE)} d="M180 216 Q200 230 220 216" />
      <path {...line(3, EYE)} d="M200 204 L200 215" />
      <path fill={EYE} d="M178 186 C178 174 222 174 222 186 C222 198 208 206 200 206 C192 206 178 198 178 186Z" />
      <ellipse fill="#fff" opacity="0.55" cx="190" cy="184" rx="6" ry="3.2" />
      {/* Flour on his nose */}
      {[
        [206, 178, 4],
        [214, 184, 2.6],
        [222, 176, 2],
        [170, 196, 2.4],
      ].map(([x, y, rr]) => (
        <circle key={`${x}-${y}`} fill={FLOUR} cx={x} cy={y} r={rr} />
      ))}
      {/* The tall puffy hat */}
      <g ref={part('hat')}>
        {clipShape('toque', toque)}
        <path fill={HAT} d={toque} />
        <g clipPath={clip('toque')}>
          <path fill={HAT_SHADE} d="M268 8 C280 26 276 44 256 50 C226 60 190 62 146 56 L140 66 C180 74 226 74 238 69 C240 84 240 98 238 120 H270 V68 H296 V0 Z" />
          <path fill={HAT_LIGHT} d="M122 40 C120 26 134 14 150 18 C140 24 132 32 130 44 C128 48 123 46 122 40 Z M168 14 C172 0 188 -8 204 -5 C190 0 180 10 176 22 C172 26 167 22 168 14 Z" />
          <path {...line(3.4, HAT_SHADE)} d="M158 15 C163 22 166 30 167 38 M204 14 C203 24 203 32 204 40 M238 17 C236 24 235 32 236 38" />
        </g>
      </g>
    </g>
  )

  return (
    <svg ref={svg} viewBox="0 0 400 480" onClick={onTap} role={onTap ? 'button' : undefined} aria-label={onTap ? 'Zio Bruno' : undefined} style={{ height, overflow: 'visible', display: 'block', transform: flip ? 'scaleX(-1)' : undefined, ...style }}>
      {clipShape('upper', upper)}
      {clipShape('fore', fore)}
      <ellipse ref={part('shadow')} rx="112" ry="11" fill={INK} opacity="0.16" />
      <g ref={part('root')}>
        {body}
        {scarf}
        {head}
        {(['L', 'R'] as const).map(arm)}
        {/* The dough ball he tosses (only during toss) */}
        <g ref={part('dough')} style={{ display: 'none' }}>
          <ellipse fill={DOUGH_SHADE} cx="200" cy="-6" rx="32" ry="26" />
          <path fill={DOUGH} d="M168 -8 C168 -22 182 -32 200 -32 C216 -32 227 -22 227 -10 C227 6 212 14 194 14 C178 14 168 4 168 -8 Z" />
          <ellipse fill="#FFF9EF" cx="186" cy="-18" rx="9" ry="5" transform="rotate(-28 186 -18)" />
        </g>
        {/* The pizza dough spinning over his raised right paw (only during spin). The paw ends up at about 330, 150. */}
        <g transform="translate(336 118)">
          <g ref={part('doughDisc')} style={{ display: 'none' }}>
            <g transform="scale(1 0.34)">
              <circle fill={DOUGH_SHADE} r="69" />
              <circle fill={DOUGH} r="60" />
              <circle fill="none" stroke={DOUGH_SHADE} strokeWidth={6} r="44" />
              <path fill="none" stroke="#FFF9EF" strokeWidth={9} strokeLinecap="round" d="M-26 -14 Q0 -30 26 -14" />
            </g>
          </g>
        </g>
      </g>
    </svg>
  )
})
