// Chef Fu: a big, round, jolly pig chef (reference: art/source/world/china/cheffu.png). A layered SVG puppet: his tall
// hat wobbles on a spring, his ears flop, his mustache twitches, and his arms knead, toss and wave. In the kitchen he
// stands behind the counter, so the head, hat, arms and hands carry every action (hands come up over the counter).
// Flat look, no outline: every material is a base, a shade (right and lower side) and a small light (top left). His
// whites have a warm cream rim and a rosy shade, so they show on a cream wall.
import { forwardRef, useState, type CSSProperties } from 'react'
import { bell, lerp, setA, setT, show, smooth, span, spring, usePuppet, wobble, type PuppetFrame, type PuppetHandle } from '../../../../sdk'
import { EYE, TONGUE } from './ink'

export const CHEFFU_ACTIONS: Record<string, number> = { knead: 1.6, toss: 1.4, laugh: 1.6, quick: 1.3, aiyo: 1.5, wave: 1.5, cheer: 1.2, nod: 0.7, shake: 1.0 }

type Part =
  | 'root' | 'shadow' | 'head' | 'hat' | 'earL' | 'earR' | 'armL' | 'foreL' | 'armR' | 'foreR'
  | 'eyeL' | 'eyeR' | 'openL' | 'openR' | 'happyL' | 'happyR' | 'browL' | 'browR'
  | 'mustL' | 'mustR' | 'mouth' | 'tongue' | 'smile' | 'sweat' | 'dough'

const PINK = '#FDADA8'
const PINK_SHADE = '#F28F8B'
const PINK_LIGHT = '#FFC6C0'
const SNOUT = '#F98F8F'
const SNOUT_SHADE = '#E67478'
const SNOUT_LIGHT = '#FFAFAC'
const HOOF = '#7A3B28'
const HOOF_SHADE = '#5F2B1D'
const WHITE = '#FBE9CF'
const WHITE_LIGHT = '#FFF8E9'
const WHITE_SHADE = '#E8CBBB'
const WHITE_DEEP = '#D6B0A2'
const APRON = '#FC9E7C'
const APRON_SHADE = '#EB7F60'
const APRON_LIGHT = '#FFBB9C'
const JADE = '#7CCBA2'
const JADE_SHADE = '#55A882'
const JADE_LIGHT = '#A2E0BF'
const RED = '#E8504F'
const RED_SHADE = '#B8323F'
const MUSTACHE = '#853D1C'
const MUSTACHE_LIGHT = '#A85A30'
const BLUSH_PIG = '#FB8583'
const MOUTH = '#B93C48'
const FLOUR = '#FFF4DC'

/** Thin details only: brows, happy eyes, creases. */
const line = (width: number, stroke: string) => ({ fill: 'none', stroke, strokeWidth: width, strokeLinecap: 'round', strokeLinejoin: 'round' }) as const

// Arm angles [shoulder, elbow] in degrees. 0 = hanging straight down; positive swings the hand outward and up.
type Arm = [number, number]
const REST: Arm = [112, 18]
const KNEAD_UP: Arm = [-137, 137]
const KNEAD_DOWN: Arm = [-107, 109]
const UP: Arm = [168, 6]
const CHEEK: Arm = [174, 70]
const BELLY: Arm = [-22, -62]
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
  sweat: number
  dough: number | null
  hatKick: number
}

/** Per-puppet motion state: springs remember velocity between frames. */
function chefMotion() {
  const hat = spring(120, 7)
  const hatY = spring(200, 9)
  const ear = spring(150, 8)
  const must = spring(260, 11)
  let prevLift = 0
  let prevVy = 0
  let nextTwitch = 2.5
  let twitchAt = -10
  return (f: PuppetFrame) => {
    const { t, p, action } = f
    const breathe = Math.sin(t * 2.1)
    const pose: Pose = {
      lift: 0,
      sx: 1 + breathe * 0.008,
      sy: 1 - breathe * 0.012,
      lean: 0,
      head: Math.sin(t * 0.9) * 1.5,
      headY: breathe * 1.2,
      armL: [REST[0] + Math.sin(t * 1.6) * 3, REST[1] + Math.sin(t * 1.6 + 1) * 4],
      armR: [REST[0] + Math.sin(t * 1.6 + 2) * 3, REST[1] + Math.sin(t * 1.6 + 3) * 4],
      happy: false,
      open: 0.45,
      brow: 0,
      sweat: 0,
      dough: null,
      hatKick: 0,
    }
    // Idle arms: into and out of an action pose, so the arms never jump.
    const into = (a: Arm, b: Arm, q: number, inEnd = 0.18, outStart = 0.82) => {
      const k = q < inEnd ? smooth(q / inEnd) : q > outStart ? 1 - smooth((q - outStart) / (1 - outStart)) : 1
      return [mix(a, b, k), k] as const
    }

    if (action === 'knead') {
      // Two pushes down onto the counter: lean in, arms press, body squashes; settle back.
      const [base, k] = into(pose.armL, KNEAD_UP, p, 0.15, 0.85)
      const push = Math.max(bell(span(p, 0.2, 0.48)), bell(span(p, 0.5, 0.78)))
      pose.armL = mix(base, KNEAD_DOWN, push * k)
      pose.armR = mix(into(pose.armR, KNEAD_UP, p, 0.15, 0.85)[0], KNEAD_DOWN, push * k)
      pose.sy -= push * 0.05
      pose.sx += push * 0.03
      pose.headY += push * 7
      pose.head += push * 0
      pose.lean = 0
      pose.happy = push > 0.4
      pose.open = 0.35 + push * 0.2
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
      // The dough flies up and falls back into his hands.
      const fly = span(p, 0.24, 0.8)
      pose.dough = p > 0.22 && p < 0.84 ? Math.sin(fly * Math.PI) * 110 : null
      pose.head = -Math.sin(fly * Math.PI) * 4
      pose.headY -= Math.sin(fly * Math.PI) * 6
      pose.open = 0.35 + Math.sin(fly * Math.PI) * 0.4
      pose.happy = p > 0.8
      pose.hatKick = air
    } else if (action === 'laugh') {
      // Belly laugh: hands on his belly, bouncing ho-ho-ho, eyes squeezed happy.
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
    } else if (action === 'quick') {
      // A flurry of hands at the counter, each hand out of step with the other.
      const [base, k] = into(pose.armL, KNEAD_UP, p, 0.12, 0.88)
      const q = span(p, 0.1, 0.9) * Math.PI * 14
      pose.armL = [base[0] + Math.sin(q) * 12 * k, base[1] + Math.cos(q) * 22 * k]
      const baseR = into(pose.armR, KNEAD_UP, p, 0.12, 0.88)[0]
      pose.armR = [baseR[0] + Math.sin(q + 2) * 12 * k, baseR[1] + Math.cos(q + 2) * 22 * k]
      pose.headY += Math.abs(Math.sin(q)) * 3 * k
      pose.head = Math.sin(q * 0.5) * 3 * k
      pose.happy = true
    } else if (action === 'aiyo') {
      // Flustered: hands fly to his cheeks, a worried head shake, the hat wobbles, a sweat drop.
      const [arms, k] = into(pose.armL, CHEEK, p, 0.14, 0.82)
      pose.armL = arms
      pose.armR = arms
      const shake = Math.sin(span(p, 0.12, 0.8) * Math.PI * 6) * k
      pose.head = shake * 7
      pose.brow = -k
      pose.open = 0.4 * k
      pose.sweat = k
      pose.sy += bell(span(p, 0, 0.18)) * 0.04
      pose.lift = bell(span(p, 0, 0.2)) * 6
      pose.hatKick = Math.abs(shake) * 0.8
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
      pose.open = 0.35 * (1 - env)
    }

    // Follow-through: the tall hat lags behind the head, and kicks when he hops; the ears flop with vertical speed.
    const dt = Math.max(1 / 240, f.dt)
    const vy = (pose.lift - prevLift) / dt
    const ay = (vy - prevVy) / dt
    prevLift = pose.lift
    prevVy = vy
    const hatAngle = hat.step(pose.head + pose.lean, f.dt)
    const hatLag = (hatAngle - (pose.head + pose.lean)) * 1.6 + pose.hatKick * Math.sin(t * 22) * 5
    const hatSquash = hatY.step(Math.max(-0.12, Math.min(0.12, -ay * 0.00006)), f.dt)
    const ears = ear.step(Math.max(-25, Math.min(25, vy * 0.06)) + pose.headY * 0.4, f.dt)
    // Mustache: a twitch every few seconds, and a bounce with every syllable.
    if (t > nextTwitch) {
      twitchAt = t
      nextTwitch = t + 2.5 + Math.random() * 3.5
    }
    const since = t - twitchAt
    const twitchTarget = (since < 0.35 ? Math.sin(since * Math.PI * 8) * 9 : 0) + f.mouth * 10 + pose.open * 6
    const mustache = must.step(twitchTarget, f.dt)
    return { ...pose, hatLag, hatSquash, ears, mustache }
  }
}

/** Chef Fu. Actions: knead, toss, laugh, quick, aiyo, wave, cheer, nod, shake. Voice: cheffu. */
export const ChefFu = forwardRef<PuppetHandle, { height?: string; style?: CSSProperties; flip?: boolean; onTap?: () => void }>(function ChefFu({ height, style, flip, onTap }, ref) {
  const [motion] = useState(() => chefMotion())
  const { svg, part } = usePuppet<Part>(ref, {
    voice: 'cheffu',
    actions: CHEFFU_ACTIONS,
    eyes: [200, 160],
    frame: (f, p) => {
      const r = motion(f)
      setT(p.root, `translate(0 ${-r.lift}) translate(200 470) rotate(${r.lean}) scale(${r.sx} ${r.sy}) translate(-200 -470)`)
      setT(p.shadow, `translate(200 473) scale(${1 - Math.min(0.4, r.lift / 120)})`)
      setT(p.head, `translate(0 ${r.headY}) rotate(${r.head} 200 262)`)
      setT(p.hat, `rotate(${-4 + r.hatLag} 200 116) translate(200 116) scale(${1 - r.hatSquash * 0.5} ${1 + r.hatSquash}) translate(-200 -116)`)
      setT(p.earL, `rotate(${-r.ears} 124 126)`)
      setT(p.earR, `rotate(${r.ears} 276 126)`)
      setT(p.armL, `translate(90 262) rotate(${r.armL[0]})`)
      setT(p.foreL, `translate(0 44) rotate(${r.armL[1]})`)
      setT(p.armR, `translate(310 262) scale(-1 1) rotate(${r.armR[0]})`)
      setT(p.foreR, `translate(0 44) rotate(${r.armR[1]})`)

      for (const [eye, open, arc, x] of [
        [p.eyeL, p.openL, p.happyL, 156],
        [p.eyeR, p.openR, p.happyR, 244],
      ] as const) {
        setT(eye, `translate(${x + (r.happy ? 0 : f.look.x * 3)} ${158 + (r.happy ? 0 : f.look.y * 2.5)}) scale(1 ${r.happy ? 1 : f.blink})`)
        show(open, !r.happy)
        show(arc, r.happy)
      }
      setT(p.browL, `translate(0 ${-Math.abs(r.brow) * 6}) rotate(${r.brow * 14} 156 136)`)
      setT(p.browR, `translate(0 ${-Math.abs(r.brow) * 6}) rotate(${-r.brow * 14} 244 136)`)
      setT(p.mustL, `translate(200 210) scale(1.25) rotate(${-r.mustache})`)
      setT(p.mustR, `translate(200 210) scale(-1.25 1.25) rotate(${-r.mustache})`)

      // Mouth: the voice opens it; laughing and cheering add to it.
      const m = Math.min(1, Math.max(r.open, f.mouth * 1.15))
      if (m > 0.05) {
        const w = 16 + m * 8
        const d = 12 + 30 * m
        setA(p.mouth, 'd', `M${200 - w} 219 Q200 223 ${200 + w} 219 Q${200 + w * 0.85} ${219 + d} 200 ${220 + d} Q${200 - w * 0.85} ${219 + d} ${200 - w} 219Z`)
        setA(p.tongue, 'd', m > 0.25 ? `M${200 - w * 0.62} ${217 + d * 0.92} Q200 ${209 + d * 0.5} ${200 + w * 0.62} ${217 + d * 0.92} Q200 ${221 + d} ${200 - w * 0.62} ${217 + d * 0.92}Z` : '')
      } else {
        setA(p.mouth, 'd', '')
        setA(p.tongue, 'd', '')
      }
      show(p.smile, m <= 0.05)
      show(p.sweat, r.sweat > 0.1)
      setT(p.sweat, `translate(0 ${(1 - r.sweat) * -10 + Math.sin(f.t * 3) * 2})`)
      show(p.dough, r.dough !== null)
      if (r.dough !== null) setT(p.dough, `translate(0 ${-r.dough}) rotate(${r.dough * 1.5} 200 -6)`)
    },
  })

  // Legs, round body, chef jacket and apron.
  const body = (
    <>
      {[144, 256].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path fill={PINK} d="M-27 396 L27 396 C27 420 24 436 25 454 L-25 454 C-24 436 -27 420 -27 396Z" />
          <path fill={PINK_SHADE} d="M-27 396 L27 396 C27 420 24 436 25 454 L15 454 C16 447 16 443 14 439 C2 442 -14 441 -25.5 434 C-25.5 424 -27 414 -27 396Z" />
          <path fill={HOOF} d="M-25 449 C-14 454 14 454 25 449 C29 456 29 463 26 467 C22 472 -22 472 -26 467 C-29 463 -29 456 -25 449Z" />
          <path fill={HOOF_SHADE} d="M25 449 C29 456 29 463 26 467 C22 472 -22 472 -26 467 C-10 467 14 468 25 449Z" />
          <path {...line(2.6, HOOF_SHADE)} d="M0 458 L0 468" />
        </g>
      ))}
      {/* The belly under the apron, all in its shade */}
      <path fill={PINK_SHADE} d="M84 380 C86 424 132 438 200 438 C268 438 314 424 316 380Z" />
      {/* Jacket: a cream rim, a big light front, a rosy shade down the right side */}
      <path fill={WHITE} d="M92 250 C120 238 280 238 308 250 C326 268 334 312 327 356 L73 356 C66 312 74 268 92 250Z" />
      <path fill={WHITE_LIGHT} d="M112 262 C160 250 240 250 270 262 C284 290 284 326 280 356 L90 356 C84 320 92 284 112 262Z" />
      <path fill={WHITE_SHADE} d="M308 250 C326 268 334 312 327 356 L290 356 C300 318 300 282 284 246 C294 247 302 248 308 250Z" />
      {/* Shade under his chin and scarf */}
      <path fill={WHITE_SHADE} d="M94 250 C140 238 260 238 306 250 L297 268 C262 296 138 296 103 268Z" />
      <path {...line(2.6, WHITE_DEEP)} d="M134 290 C132 306 132 324 133 340 M266 290 C268 306 268 324 267 340" />
      {/* Red knot buttons */}
      {[
        [152, 304],
        [248, 304],
        [152, 327],
        [248, 327],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`} fill={RED}>
          <circle cx="-3.6" cy="-3.6" r="3.8" />
          <circle cx="3.6" cy="-3.6" r="3.8" />
          <circle cx="-3.6" cy="3.6" r="3.8" />
          <circle cx="3.6" cy="3.6" r="3.8" />
          <circle r="2.2" fill={RED_SHADE} />
        </g>
      ))}
      {/* Apron, wrapped right round his waist */}
      <path fill={WHITE_SHADE} d="M72 334 C140 342 260 342 328 334 L327 354 L73 354Z" />
      <path fill={APRON} d="M71 342 C140 350 260 350 329 342 C330 366 325 388 317 405 C264 419 136 419 83 405 C75 388 70 366 71 342Z" />
      <path fill={APRON_SHADE} d="M329 342 C330 366 325 388 317 405 C264 419 136 419 83 405 C81 401 79 396 77 391 C140 404 240 404 284 392 C292 376 296 362 296 346 C308 345 320 343 329 342Z" />
      <path fill={APRON_LIGHT} d="M71 342 C140 350 260 350 329 342 L329 355 C260 363 140 363 71 355Z" />
      <path fill={APRON} d="M296 346 C308 345 320 343 329 342 L329 355 C318 356.5 306 358 294 359Z" />
      <path {...line(2.6, APRON_SHADE)} d="M112 370 C113 380 115 388 118 394" />
    </>
  )
  const bow = (
    <g transform="translate(322 350)">
      <path fill={APRON} d="M-3 2 C5 14 3 30 -5 43 C0 47 6 47 11 44 C17 30 14 14 4 0Z" />
      <path fill={APRON_SHADE} d="M4 4 C10 16 10 32 4 46 C7 46 9 45 11 44 C17 30 14 14 4 0Z" />
      <path fill={APRON} d="M0 2 C14 8 22 24 22 41 C27 41 32 39 35 36 C33 18 20 4 4 -2Z" />
      <path fill={APRON} d="M0 0 C6 -20 28 -22 30 -7 C31 6 13 11 0 0Z" />
      <path fill={APRON_LIGHT} d="M5 -5 C10 -16 22 -18 25 -10 C18 -12 10 -9 5 -5Z" />
      <circle fill={APRON_SHADE} r="7" />
      <circle fill={APRON} cx="-1" cy="-1" r="5" />
    </g>
  )
  const scarf = (
    <>
      <path fill={JADE_SHADE} d="M103 254 C150 274 250 274 297 254 C299 262 297 269 293 274 C250 297 150 297 107 274 C103 269 101 262 103 254Z" />
      <path fill={JADE} d="M105 270 C152 290 248 290 292 271 L293 274 C250 297 150 297 107 274Z" />
      <path fill={JADE} d="M200 288 C184 298 170 310 163 322 C172 336 191 334 199 320Z" />
      <path fill={JADE_SHADE} d="M200 288 C216 298 230 310 237 322 C228 336 209 334 201 320Z" />
      <path fill={JADE} d="M200 288 C214 298 224 308 230 320 C222 328 210 326 202 316Z" />
      <path {...line(2.6, JADE_SHADE)} d="M188 304 L179 318 M212 304 L219 316" />
      <circle fill={JADE_SHADE} cx="201" cy="293" r="13" />
      <circle fill={JADE} cx="199.5" cy="291" r="12" />
      <path fill={JADE_LIGHT} d="M190 289 C191 282 198 280 204 282 C198 283 193 285 190 289Z" />
    </>
  )
  // Arm: a sleeve that ends in a circle round the elbow, then the cuff and a trotter hand (dark two-toed hoof tip).
  const arm = (s: 'L' | 'R') => (
    <g ref={part(s === 'L' ? 'armL' : 'armR')}>
      <path fill={WHITE} d="M-23 0 C-23 -29 23 -29 23 0 C23 16 20 30 19 44 C19 69 -19 69 -19 44 C-20 30 -23 16 -23 0Z" />
      <path fill={WHITE_LIGHT} d="M-16 0 C-16 -17 7 -17 7 0 C6 14 1 26 -7 35 C-10 38 -13 36 -13 32 C-13 22 -16 12 -16 0Z" />
      <path fill={WHITE_SHADE} d="M23 2 C22 18 20 30 19 44 C19 58 6 65 -5 62 C6 56 9 48 10 38 C12 24 16 12 23 2Z" />
      <g ref={part(s === 'L' ? 'foreL' : 'foreR')}>
        <path fill={PINK} d="M-15 0 L15 0 C15 10 18 18 18 30 L-18 30 C-18 18 -15 10 -15 0Z" />
        <path fill={PINK_SHADE} d="M-15 2 L15 2 C15.5 12 18 18 18 30 L9 30 C10 22 10 16 8 11 C0 13 -9 13 -15.5 10Z" />
        <path fill={HOOF} d="M-18 25 C-8 31 8 31 18 25 C21 36 14 44 0 44 C-14 44 -21 36 -18 25Z" />
        <path fill={HOOF_SHADE} d="M18 25 C21 36 14 44 0 44 C-5 44 -9 43 -12 41 C4 42 12 36 13 27.500Z" />
        <path {...line(2.6, HOOF_SHADE)} d="M0 33 L0 42" />
        <path fill={WHITE} d="M-19 0 C-19 -25 19 -25 19 0 L19.5 3 C10 9 -10 9 -19.5 3Z" />
        <path fill={WHITE_SHADE} d="M19.5 3 C19.5 -4 17 -11 12 -14 C12 -9 11 -4 8 -1 C1 3 -9 3 -19 -1 L-19.5 3 C-10 9 10 9 19.5 3Z" />
      </g>
    </g>
  )
  const head = (
    <g ref={part('head')}>
      <g ref={part('earL')}>
        <path fill={PINK} d="M160 112 C146 94 124 85 104 89 C84 93 68 112 60 136 C59 140 61 142 65 141 C80 139 94 143 104 154 C120 146 146 140 166 136Z" />
        <path fill={PINK_LIGHT} d="M136 95 C124 89 114 87 104 89 C88 92 75 106 66 122 C80 104 100 92 136 95Z" />
        <path fill={PINK_SHADE} d="M146 113 C130 103 112 102 100 108 C92 113 88 121 88 131 C96 135 102 140 106 147 C118 138 134 128 150 124Z" />
      </g>
      <g ref={part('earR')}>
        <path fill={PINK} d="M240 112 C254 94 276 85 296 89 C316 93 332 112 340 136 C341 140 339 142 335 141 C320 139 306 143 296 154 C280 146 254 140 234 136Z" />
        <path fill={PINK_SHADE} d="M254 113 C270 103 288 102 300 108 C308 113 312 121 312 131 C304 135 298 140 294 147 C282 138 266 128 250 124Z M296 89 C316 93 332 112 340 136 C341 140 339 142 335 141 C332 140.6 329 140.5 326 140.7 C324 122 314 102 296 89Z" />
      </g>
      <path fill={PINK} d="M200 104 C270 104 318 140 320 194 C322 244 272 274 200 274 C128 274 78 244 80 194 C82 140 130 104 200 104Z" />
      <path fill={PINK_SHADE} d="M240 108 C290 119 318.5 152 320 194 C322 244 272 274 200 274 C128 274 78 244 80 194 C88 236 136 260 200 260 C262 259 304 236 304 192 C304 156 282 126 240 108Z" />
      <path fill={PINK_LIGHT} d="M90 172 C98 148 116 130 142 122 C124 134 108 150 102 170 C99 180 88 182 90 172Z" />
      <ellipse fill={BLUSH_PIG} opacity="0.8" cx="117" cy="202" rx="20" ry="13" />
      <ellipse fill={BLUSH_PIG} opacity="0.8" cx="283" cy="202" rx="20" ry="13" />
      {/* Shade on his forehead, under the hat */}
      <path fill={PINK_SHADE} d="M140 110 C170 100 230 100 260 110 L259 124 C226 134 176 134 143 126Z" />
      {/* Eyes: dots that look around and blink, or happy arcs */}
      {(['L', 'R'] as const).map((s) => (
        <g key={s} ref={part(s === 'L' ? 'eyeL' : 'eyeR')}>
          <g ref={part(s === 'L' ? 'openL' : 'openR')}>
            <ellipse fill={EYE} rx="9.5" ry="11.5" />
            <circle fill="#fff" cx="-3" cy="-4.2" r="3.6" />
            <circle fill="#fff" cx="3.2" cy="4.4" r="1.7" />
          </g>
          <path ref={part(s === 'L' ? 'happyL' : 'happyR')} {...line(4.5, EYE)} d="M-12 4 Q0 -10 12 4" />
        </g>
      ))}
      <path ref={part('browL')} {...line(4, MUSTACHE)} d="M146 138 Q156 131 166 136" />
      <path ref={part('browR')} {...line(4, MUSTACHE)} d="M234 136 Q244 131 254 138" />
      {/* Flour on his snout and cheeks */}
      {[
        [172, 166, 2.6],
        [161, 180, 2.8],
        [229, 167, 2.8],
        [239, 180, 2.6],
        [196, 153, 2.6],
        [208, 147, 2],
      ].map(([x, y, rr]) => (
        <circle key={`${x}-${y}`} fill={FLOUR} cx={x} cy={y} r={rr} />
      ))}
      {/* Mouth (open when he talks or laughs), then the snout and mustache over its top edge */}
      <path ref={part('mouth')} fill={MOUTH} d="" />
      <path ref={part('tongue')} fill={TONGUE} d="" />
      <path ref={part('smile')} {...line(3.6, MOUTH)} d="M184 222 Q200 234 216 222" />
      <ellipse fill={SNOUT_SHADE} cx="200" cy="188" rx="36" ry="26" />
      <ellipse fill={SNOUT} cx="198.5" cy="185.5" rx="34" ry="23.3" />
      <path fill={SNOUT_LIGHT} d="M170 183 C172 171 186 165 202 165 C190 168 180 174 176 184 C174 188 169 188 170 183Z" />
      <ellipse fill={EYE} cx="188.5" cy="187" rx="4.8" ry="7" />
      <ellipse fill={EYE} cx="211" cy="187" rx="4.8" ry="7" />
      <circle fill={FLOUR} cx="214" cy="173" r="2.4" />
      <circle fill={FLOUR} cx="222" cy="179" r="1.7" />
      {(['L', 'R'] as const).map((s) => (
        <g key={s} ref={part(s === 'L' ? 'mustL' : 'mustR')}>
          <path
            fill={MUSTACHE}
            d="M3 -9 C-8 -13 -21 -13 -32 -6.5 C-39 -2.5 -44 -4 -46 -8 C-48 -12 -46 -16.5 -42.5 -16 C-40.5 -15.5 -40.5 -13.5 -42 -12.5 C-39.5 -9.5 -35 -11.5 -35.5 -16 C-36 -21 -42 -23.5 -47 -21 C-53.5 -17.5 -54.5 -9.5 -51 -3.5 C-47 2.5 -42 2.5 -38 0 C-31 5.5 -22 9.5 -12 9.5 C-4 9.5 3 6 3 1Z"
          />
          <path {...line(2.6, MUSTACHE_LIGHT)} d="M-9 -7 C-18 -8 -26 -6 -33 -2" />
        </g>
      ))}
      {/* Sweat drop (aiyo!) */}
      <g ref={part('sweat')}>
        <path fill="#8FCBF5" d="M300 114 C306 127 314 137 308 147 C302 154 290 150 290.5 139 C291 131 298 125 300 114Z" />
        <path fill="#D8F0FF" d="M298 127 C294 133 292 138 294 143 C297 141 298 134 298 127Z" />
      </g>
      {/* The tall puffy hat, on its own spring so it can wobble */}
      <g ref={part('hat')}>
        <path fill={WHITE} d="M146 60 L256 60 L259 118 C222 127 180 127 143 118Z" />
        <path fill={WHITE_LIGHT} d="M158 74 L206 74 C210 88 210 102 206 117 C190 118 174 117 157 114Z" />
        <path fill={WHITE_SHADE} d="M146 64 L256 64 L259 118 C252 120 244 121.5 236 122.5 C238 108 238 98 236 88 C206 93 172 91 145 84Z" />
        {/* Puffs: right one in shade, then left, then the tall middle one */}
        <path fill={WHITE_SHADE} d="M236 22 C258 10 286 22 289 46 C291 68 274 81 250 82 L206 82Z" />
        <path fill={WHITE} d="M234 24 C252 14 272 22 275 42 C277 60 262 71 244 72 L206 76Z" />
        <path fill={WHITE} d="M160 20 C140 11 117 21 113 43 C110 65 128 81 152 82 L200 82Z" />
        <path fill={WHITE_LIGHT} d="M158 27 C142 20 126 28 123 45 C121 60 134 70 152 70 L190 70Z" />
        <path fill={WHITE_SHADE} d="M160 20 C172 40 172 66 164 82 L240 82 C252 62 250 40 239 22Z" />
        <path fill={WHITE_SHADE} d="M128 75 C160 82 230 82 270 77 C264 80.5 257 82 250 82 L152 82 C143 81.5 134.5 79 128 75Z" />
        <path fill={WHITE} d="M156 34 C156 8 176 -7 202 -6 C228 -5 246 12 245 38 C244 58 234 72 222 80 L176 80 C164 70 156 54 156 34Z" />
        <path fill={WHITE_LIGHT} d="M166 36 C166 14 182 2 202 3 C220 4 230 18 229 38 C228 54 220 66 210 74 L184 74 C174 64 166 52 166 36Z" />
        <path {...line(2.8, WHITE_SHADE)} d="M186 74 C182 64 180 56 180 48 M208 74 C212 64 213 56 213 48" />
      </g>
    </g>
  )

  return (
    <svg
      ref={svg}
      viewBox="0 0 400 480"
      onClick={onTap}
      role={onTap ? 'button' : undefined}
      aria-label={onTap ? 'Chef Fu' : undefined}
      style={{ height, overflow: 'visible', display: 'block', transform: flip ? 'scaleX(-1)' : undefined, ...style }}
    >
      <ellipse ref={part('shadow')} rx="110" ry="11" fill="#6E3B24" opacity="0.16" />
      <g ref={part('root')}>
        {body}
        {bow}
        {scarf}
        {head}
        {arm('L')}
        {arm('R')}
        {/* The dough ball he tosses (only during toss) */}
        <g ref={part('dough')} style={{ display: 'none' }}>
          <ellipse fill="#E3B99B" cx="200" cy="-6" rx="29" ry="25" />
          <ellipse fill="#F6DCC0" cx="197.5" cy="-9" rx="26" ry="21.5" />
          <path fill="#FFF3E0" d="M176 -10 C177 -21 190 -28 203 -27 C193 -24 186 -18 183 -9 C181 -5 176 -6 176 -10Z" />
        </g>
      </g>
    </svg>
  )
})
