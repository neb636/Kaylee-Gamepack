// The Amur tiger of snowy Harbin (reference: assets/tiger.webp): a layered SVG puppet, drawn by hand
// in the flat look: no outlines, form from a base, a shade (right and underneath) and a light tone.
// Same rig as Hong and Bao Bao: round ears and a striped tail on springs, breathing, blinks, eyes that follow her
// finger, a mouth that opens with his voice. He is big and soft and always a bit cold: `shiver` hugs his arms in and
// shakes, and `whee` is the pose he slides down the ice in (arms up, leaning back, feet out).
//
//   <Tiger ref={tiger} height="40vh" />     await tiger.current?.play('shiver')
import { forwardRef, useId, useState, type CSSProperties, type ReactNode } from 'react'
import { bell, lerp, setA, setT, show, smooth, span, spring, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { EYE, INK, line } from './ink'

export const TIGER_ACTIONS: Record<string, number> = { cheer: 1.2, hop: 0.8, nod: 0.7, shake: 0.9, wiggle: 0.8, wave: 1.4, shiver: 1.3, whee: 1.6, lookUp: 1.5 }

type Part =
  | 'root' | 'shadow' | 'head' | 'earL' | 'earR' | 'tail' | 'face' | 'legL' | 'legR' | 'armL' | 'armR' | 'padsL' | 'padsR'
  | 'eyeL' | 'eyeR' | 'openL' | 'openR' | 'happyL' | 'happyR' | 'irisL' | 'irisR' | 'nose' | 'mouth' | 'tongue' | 'clip' | 'mouthG' | 'smile'
  | 'blushL' | 'blushR' | 'armShadeL' | 'armShadeR'

const ORANGE = '#F9A652'
const ORANGE_DARK = '#E88641'
const ORANGE_LIGHT = '#FFC27E'
/** What his chin and arms cast on him: see-through, over orange and cream alike. */
const ORANGE_SHADOW = '#D0602A'
const STRIPE = '#7A4024'
const STRIPE_DARK = '#642F1C'
// Creamy enough, with a peach shade, to stand on snow.
const CREAM = '#FFF0DA'
const CREAM_DARK = '#F7CFAA'
/** His tummy is a touch deeper, so cream paws show in front of it. */
const BELLY_CREAM = '#FDDDB8'
const BELLY_DARK = '#F2BD8E'
const CREAM_DEEP = '#D99B73'
const EAR_PINK = '#F9B7BE'
const EAR_PINK_DARK = '#EE98A6'
const PAD = '#F4A0A8'
const PAD_LIGHT = '#FBC0C4'
const BLUSH = '#F9B0AE'
const NOSE = '#D9606F'
const MOUTH_IN = '#9B2D3A'
const TONGUE_PINK = '#F7808F'

/** A fur's two tones: on the lit side, and in the shade. The pattern on top is drawn in both. */
interface Tones {
  fur: string
  stripe: string
  cream: string
  belly: string
}
const LIT: Tones = { fur: ORANGE, stripe: STRIPE, cream: CREAM, belly: BELLY_CREAM }
const SHADE: Tones = { fur: ORANGE_DARK, stripe: STRIPE_DARK, cream: CREAM_DARK, belly: BELLY_DARK }

const ARM = 'M-22 6 C-22 -20 22 -20 22 6 C22 26 19 40 21 54 C30 70 22 92 0 92 C-22 92 -30 70 -21 54 C-19 40 -22 26 -22 6Z'
const LEG = 'M0 -50 C28 -50 48 -28 48 2 C48 34 26 54 0 54 C-26 54 -48 34 -48 2 C-48 -28 -28 -50 0 -50Z'
const EAR = 'M0 -48 C28 -48 48 -28 48 -2 C48 24 28 42 0 42 C-28 42 -48 24 -48 -2 C-48 -28 -28 -48 0 -48Z'
const TAIL = 'M-24 16 C34 22 94 -14 105 -78 C113 -126 97 -168 66 -168 C39 -168 33 -140 37 -112 C41 -80 20 -46 -24 -32Z'
/** Round shoulders reach out to his arms, so a raised one still grows from his body. */
const TORSO = 'M200 278 C246 278 284 288 296 314 C302 332 305 356 305 378 C305 436 260 472 200 472 C140 472 95 436 95 378 C95 356 98 332 104 314 C116 288 154 278 200 278Z'
const BELLY = 'M200 300 C236 304 256 344 254 392 C252 440 232 468 200 468 C168 468 148 440 146 392 C144 344 164 304 200 300Z'
const HEAD = 'M200 62 C282 62 338 110 340 184 C342 252 290 304 200 304 C110 304 58 252 60 184 C62 110 118 62 200 62Z'
/** The cream of his face: two round cheeks and the muzzle between them, in one piece. */
const MASK = 'M200 176 C222 150 276 150 300 186 C322 222 300 280 250 292 C232 297 214 298 200 298 C186 298 168 297 150 292 C100 280 78 222 100 186 C124 150 178 150 200 176Z'
const MIRROR = 'matrix(-1 0 0 1 400 0)'

/** The Amur tiger. Actions: cheer, hop, nod, shake, wiggle, wave, shiver, whee, lookUp. Voice: tiger. */
export const Tiger = forwardRef<PuppetHandle, { height?: string; style?: CSSProperties; flip?: boolean; onTap?: () => void }>(function Tiger({ height, style, flip, onTap }, ref) {
  const [m] = useState(() => ({ earL: spring(150, 9), earR: spring(150, 9), tail: spring(70, 4.5), prevY: 0 }))
  const id = useId().replace(/:/g, '')
  const { svg, part } = usePuppet<Part>(ref, {
    voice: 'tiger',
    actions: TIGER_ACTIONS,
    eyes: [200, 200],
    reach: [200, 245],
    frame: (f, p) => {
      const { t, p: q, action: a } = f
      const breathe = Math.sin(t * 2.2)
      let sx = 1 - breathe * 0.007
      let sy = 1 + breathe * 0.012
      let lift = 0
      let lean = 0
      let head = Math.sin(t * 0.8) * 2 + f.look.x * 3
      let headY = breathe * 1.2
      let armL = -50 + Math.sin(t * 2.2) * 2
      let armR = -50 + Math.sin(t * 2.2 + 0.6) * 2
      let shL = 0
      let shR = 0
      let legL = 0
      let legR = 0
      let happy = false
      let open = 0.4
      let eyeS = 1
      let earPerk = 0
      let tailKick = 0

      head += Math.sin(t * 11) * f.mouth * 2.5
      headY -= f.mouth * 3

      if (a === 'shiver') {
        // Brrr: he hugs himself, sinks into his shoulders and shakes all over.
        const u = smooth(span(q, 0, 0.14)) * (1 - smooth(span(q, 0.84, 1)))
        const j = Math.sin(q * Math.PI * 22) * u
        lean += j * 2.2
        sx += u * 0.03
        sy -= u * 0.04
        headY += u * 10
        head += j * 2.5
        armL = lerp(armL, -86 + j * 4, u)
        armR = lerp(armR, -86 - j * 4, u)
        earPerk = -14 * u
        tailKick = j * 14
        open = 0.3 + Math.abs(j) * 0.25
        eyeS = 1 - u * 0.25
      } else if (a === 'whee') {
        // Sliding: leaning back, paws up in the air, feet out in front.
        const u = smooth(span(q, 0, 0.12)) * (1 - smooth(span(q, 0.88, 1)))
        lean -= 9 * u
        armL = lerp(armL, 152 + Math.sin(q * Math.PI * 9) * 10, u)
        armR = lerp(armR, 152 + Math.sin(q * Math.PI * 9 + 1) * 10, u)
        shL = shR = -18 * u
        legL = 14 * u
        legR = 14 * u
        happy = u > 0.4
        open = lerp(open, 0.75, u)
        earPerk = -10 * u
        tailKick = 30 * u
      } else if (a === 'lookUp') {
        // Something landed on his head: he looks up at it, wobbles, and shakes it off.
        const u = smooth(span(q, 0, 0.15)) * (1 - smooth(span(q, 0.7, 0.9)))
        const off = bell(span(q, 0.68, 1))
        headY -= u * 8
        head += Math.sin(q * Math.PI * 5) * 4 * u + Math.sin(q * Math.PI * 14) * 10 * off
        eyeS = 1 + u * 0.15
        open = 0.25 + u * 0.3
        earPerk = 8 * u
      } else if (a === 'hop' || a === 'cheer') {
        const cheer = a === 'cheer'
        const k = cheer ? (q < 0.5 ? q / 0.5 : (q - 0.5) / 0.5) : q
        const crouch = bell(span(k, 0, 0.24))
        const air = bell(span(k, 0.24, 0.72))
        const land = wobble(span(k, 0.72, 1), 2)
        sx += crouch * 0.12 - air * 0.06 + land * 0.1
        sy += -crouch * 0.15 + air * 0.11 - land * 0.12
        lift = air * (cheer ? 44 : 60)
        headY += crouch * 10 - air * 4
        const u = cheer ? smooth(span(q, 0, 0.1)) * (1 - smooth(span(q, 0.9, 1))) : air * 0.8 + crouch * 0.25
        armL = lerp(armL, cheer ? 150 + Math.sin(q * Math.PI * 8) * 14 : 100, u)
        armR = lerp(armR, cheer ? 150 + Math.sin(q * Math.PI * 8 + 1) * 14 : 100, u)
        shL = shR = -16 * u
        legL = -crouch * 8 + air * 22
        legR = -legL
        open = cheer ? 0.7 : 0.55
        happy = cheer || air > 0.3
        tailKick = air * 20
      } else if (a === 'wave') {
        const u = smooth(span(q, 0, 0.16)) * (1 - smooth(span(q, 0.84, 1)))
        armR = lerp(armR, 146 + Math.sin(q * Math.PI * 7) * 20, u)
        shR = -24 * u
        head += u * 6
        open = 0.35 + u * 0.3
        happy = u > 0.6 && q > 0.2 && q < 0.8
      } else if (a === 'nod') {
        const n = Math.abs(Math.sin(q * Math.PI * 2)) * bell(q)
        headY += n * 15
        head += n * 3
        happy = q > 0.15 && q < 0.85
        open = 0.35
      } else if (a === 'shake') {
        head += Math.sin(q * Math.PI * 6) * 13 * bell(q)
        earPerk = -8 * bell(q)
        open = 0.08
      } else if (a === 'wiggle') {
        const w = Math.sin(q * Math.PI * 6) * bell(q)
        lean += w * 8
        sx += Math.abs(w) * 0.04
        headY += Math.abs(w) * 4
        legL = legR = w * 18
        head -= w * 4
        happy = true
        open = 0.6
        tailKick = w * 30
      }

      const dt = Math.max(f.dt, 1 / 120)
      const y = -lift + headY * 0.6
      const v = (y - m.prevY) / dt
      m.prevY = y
      const drive = Math.max(-16, Math.min(22, v * 0.03))
      const eL = Math.max(-14, Math.min(46, m.earL.step(2 + drive + earPerk + (head - lean) * 0.5, f.dt)))
      const eR = Math.max(-14, Math.min(46, m.earR.step(2 + drive + earPerk - (head + lean) * 0.5, f.dt)))
      const tl = m.tail.step(Math.sin(t * 1.3) * 5 + drive * 1.2 + tailKick + lean * 1.5, f.dt)

      setT(p.root, `translate(0 ${-lift}) translate(200 468) rotate(${lean}) scale(${sx} ${sy}) translate(-200 -468)`)
      setT(p.shadow, `translate(200 472) scale(${1 - Math.min(0.5, lift / 160)})`)
      setT(p.head, `translate(0 ${headY}) rotate(${head} 200 290)`)
      setT(p.earL, `translate(104 104) rotate(${-8 + eL * 0.6})`)
      setT(p.earR, `translate(296 104) scale(-1 1) rotate(${-8 + eR * 0.6})`)
      setT(p.tail, `translate(286 430) rotate(${tl}) scale(${1.05})`)
      setT(p.face, `translate(${f.look.x * 5} ${f.look.y * 3.5})`)
      setT(p.armL, `translate(${104 + shL * 0.2} ${326 + shL}) rotate(${armL})`)
      setT(p.armShadeL, `translate(${104 + shL * 0.2} ${326 + shL}) rotate(${armL})`)
      setT(p.armR, `translate(${296 - shR * 0.2} ${326 + shR}) scale(-1 1) rotate(${armR})`)
      setT(p.armShadeR, `translate(${296 - shR * 0.2} ${326 + shR}) scale(-1 1) rotate(${armR})`)
      show(p.padsL, armL > 95)
      show(p.padsR, armR > 95)
      setT(p.legL, `translate(122 424) rotate(${-14 - legL})`)
      setT(p.legR, `translate(278 424) rotate(${14 + legR})`)
      for (const [blush, x] of [[p.blushL, 118], [p.blushR, 282]] as const) setT(blush, `translate(${x} 236)`)

      for (const [eye, openG, arc, iris, x] of [
        [p.eyeL, p.openL, p.happyL, p.irisL, 150],
        [p.eyeR, p.openR, p.happyR, p.irisR, 250],
      ] as const) {
        setT(eye, `translate(${x} 196) scale(${eyeS} ${happy ? 1 : Math.max(0.06, f.blink * eyeS)})`)
        show(openG, !happy)
        show(arc, happy)
        setT(iris, `translate(${f.look.x * 4} ${f.look.y * 4})`)
      }

      const mo = Math.min(1, Math.max(open, f.mouth * 1.15))
      const w = 24 + mo * 7
      const bot = 240 + 40 * mo
      const drop = 3 + mo * 5
      setA(p.mouth, 'd', `M${200 - w} 238 Q${200 - w * 0.5} ${238 + drop} 200 ${242 + mo * 2} Q${200 + w * 0.5} ${238 + drop} ${200 + w} 238 C${200 + w * 0.9} ${bot - 4} 212 ${bot + 2} 200 ${bot + 2} C188 ${bot + 2} ${200 - w * 0.9} ${bot - 4} ${200 - w} 238Z`)
      setA(p.clip, 'd', `M${200 - w} 238 Q200 ${244 + mo * 2} ${200 + w} 238 C${200 + w * 0.9} ${bot - 4} 212 ${bot + 2} 200 ${bot + 2} C188 ${bot + 2} ${200 - w * 0.9} ${bot - 4} ${200 - w} 238Z`)
      setA(p.tongue, 'd', `M${200 - w * 0.75} ${bot - 6} Q200 ${bot - 24 * Math.min(1, mo * 1.3)} ${200 + w * 0.75} ${bot - 6} L${200 + w} ${bot + 6} L${200 - w} ${bot + 6}Z`)
      show(p.mouthG, mo > 0.12)
      show(p.smile, mo <= 0.12)
    },
  })

  /** One soft form: the shape in its light tones, then again in the shade tones where the light doesn't reach. */
  const form = (name: string, d: string, dark: string, paint: (c: Tones) => ReactNode, light?: ReactNode) => (
    <>
      <clipPath id={`${id}-${name}`}>
        <path d={d} />
      </clipPath>
      <clipPath id={`${id}-${name}Shade`}>
        <path d={dark} />
      </clipPath>
      {paint(LIT)}
      <g clipPath={`url(#${id}-${name})`}>
        {light}
        <g clipPath={`url(#${id}-${name}Shade)`}>{paint(SHADE)}</g>
      </g>
    </>
  )
  /** Markings that run off the edge of a form. */
  const inside = (name: string, marks: ReactNode) => <g clipPath={`url(#${id}-${name})`}>{marks}</g>

  const tail = (
    <g ref={part('tail')}>
      {form('tail', TAIL, 'M120 -190 L66 -172 C96 -150 92 -88 72 -54 C48 -18 10 0 -30 -2 V30 H130Z', (c) => (
        <>
          <path fill={c.fur} d={TAIL} />
          {inside(
            'tail',
            <>
              <path fill={c.cream} d="M20 -180 H120 V-134 Q104 -146 92 -134 Q80 -146 66 -133 Q52 -144 28 -132Z" />
              <path fill="none" stroke={c.stripe} strokeWidth="13" d="M28 -108 Q70 -90 118 -108 M28 -72 Q62 -48 112 -60 M10 -48 Q34 -18 82 -12" />
            </>,
          )}
        </>
      ))}
    </g>
  )
  // His lower side (outside, when an arm is up) is the shaded one, on both arms.
  const arm = (s: 'L' | 'R') => (
    <g key={`arm${s}`} ref={part(s === 'L' ? 'armL' : 'armR')}>
      {form(
        `arm${s}`,
        ARM,
        'M-40 -20 H-18 C-14 14 -15 34 -14 54 C-16 74 -2 86 24 82 V100 H-40Z',
        (c) => (
          <>
            <path fill={c.fur} d={ARM} />
            {inside(
              `arm${s}`,
              <>
                <path fill={c.cream} d="M-40 62 Q0 44 40 62 V100 H-40Z" />
                <path fill={c.stripe} d="M-15 9 Q-2 7 12 15 Q-2 23 -15 19 Q-20 14 -15 9Z M-14 30 Q-2 28 11 36 Q-2 44 -14 40 Q-19 35 -14 30Z" />
              </>,
            )}
          </>
        ),
        <path fill={ORANGE_LIGHT} d="M4 -20 C16 -6 13 20 13 48 L40 52 V-20Z" />,
      )}
      <path {...line(3, CREAM_DEEP)} d="M-7 80 L-7 88 M7 80 L7 88" />
      <g ref={part(s === 'L' ? 'padsL' : 'padsR')}>
        <ellipse fill={PAD} cx="0" cy="76" rx="11" ry="10" />
        {[-13, 0, 13].map((x) => (
          <circle key={x} fill={PAD} cx={x} cy={x === 0 ? 58 : 62} r={x === 0 ? 5 : 4.6} />
        ))}
      </g>
    </g>
  )
  const leg = (s: 'L' | 'R') => (
    <g key={`leg${s}`} ref={part(s === 'L' ? 'legL' : 'legR')}>
      {form(`leg${s}`, LEG, 'M60 -60 L22 -48 C46 -12 42 26 12 41 C-14 52 -46 28 -42 -26 L-60 -20 V70 H60Z', (c) => (
        <path fill={c.cream} d={LEG} />
      ))}
      <g transform="translate(-2 0)">
        <ellipse fill={PAD} cx="0" cy="14" rx="18" ry="17" />
        <ellipse fill={PAD_LIGHT} cx="-6" cy="7" rx="6" ry="4" transform="rotate(-30 -6 7)" />
        {[-20, 0, 20].map((x) => (
          <circle key={x} fill={PAD} cx={x} cy={x === 0 ? -20 : -10} r={x === 0 ? 7 : 6.4} />
        ))}
      </g>
    </g>
  )
  const flank = <path d="M90 344 Q116 346 132 359 Q112 363 90 356Z M90 376 Q118 376 134 387 Q114 393 90 389Z M90 410 Q116 407 132 415 Q116 424 90 422Z" />
  const torso = form(
    'torso',
    TORSO,
    'M320 330 C288 340 296 412 246 438 C196 460 130 450 88 404 V490 H320Z',
    (c) => (
      <>
        <path fill={c.fur} d={TORSO} />
        <path fill={c.belly} d={BELLY} />
        {inside(
          'torso',
          <g fill={c.stripe}>
            {flank}
            <g transform={MIRROR}>{flank}</g>
          </g>,
        )}
      </>
    ),
  )
  const ear = (s: 'L' | 'R') => (
    <g ref={part(s === 'L' ? 'earL' : 'earR')}>
      {/* the right one is mirrored, so its shade is on the other side */}
      {form(`ear${s}`, EAR, s === 'L' ? 'M60 -30 L30 -20 C36 10 0 30 -50 12 V60 H60Z' : 'M-60 -60 L-20 -50 C-46 -20 -40 20 0 28 V60 H-60Z', (c) => (
        <path fill={c.fur} d={EAR} />
      ))}
      <path fill={EAR_PINK_DARK} d={EAR} transform="translate(2 5) scale(0.64)" />
      <path fill={EAR_PINK} d={EAR} transform="translate(3 9) scale(0.58)" />
    </g>
  )
  const cheek = <path d="M54 166 Q80 168 97 181 Q78 187 54 179Z M54 200 Q78 198 92 206 Q78 215 54 213Z" />
  const head = (
    <g ref={part('head')}>
      {ear('L')}
      {ear('R')}
      {form(
        'head',
        HEAD,
        'M310 60 C334 130 330 200 300 244 C262 292 130 300 70 236 L40 320 H360 V60Z',
        (c) => (
          <>
            <path fill={c.fur} d={HEAD} />
            {/* Stripes: three on the brow, two on each cheek. */}
            <path fill={c.stripe} d="M200 66 C209 80 209 102 200 120 C191 102 191 80 200 66Z M163 71 C175 84 179 100 174 116 C163 105 159 88 163 71Z M237 71 C225 84 221 100 226 116 C237 105 241 88 237 71Z" />
            {inside(
              'head',
              <g fill={c.stripe}>
                {cheek}
                <g transform={MIRROR}>{cheek}</g>
              </g>,
            )}
          </>
        ),
        <ellipse fill={ORANGE_LIGHT} cx="118" cy="122" rx="30" ry="13" transform="rotate(-42 118 122)" />,
      )}
      <g ref={part('face')}>
        {form('mask', MASK, 'M330 170 L296 176 C312 220 294 268 246 280 C200 290 140 290 96 256 L80 310 H330Z', (c) => (
          <path fill={c.cream} d={MASK} />
        ))}
        <ellipse fill={CREAM} cx="150" cy="150" rx="15" ry="8" transform="rotate(-14 150 150)" />
        <ellipse fill={CREAM} cx="250" cy="150" rx="15" ry="8" transform="rotate(14 250 150)" />
        <ellipse ref={part('blushL')} fill={BLUSH} rx="21" ry="13" />
        <ellipse ref={part('blushR')} fill={BLUSH} rx="21" ry="13" />
        {(['L', 'R'] as const).map((s) => {
          const k = s === 'L' ? 1 : -1
          return (
            <g key={s} ref={part(s === 'L' ? 'eyeL' : 'eyeR')}>
              <g ref={part(s === 'L' ? 'openL' : 'openR')}>
                <g ref={part(s === 'L' ? 'irisL' : 'irisR')}>
                  <ellipse fill="#2E150B" rx="16" ry="20" />
                  <circle fill="#fff" cx={-5 * k + 1} cy="-7" r="6" />
                  <circle fill="#fff" cx={5 * k} cy="8" r="2.6" />
                </g>
              </g>
              <path ref={part(s === 'L' ? 'happyL' : 'happyR')} {...line(5, '#2E150B')} d="M-16 5 Q0 -14 16 5" />
            </g>
          )
        })}
        <g ref={part('mouthG')}>
          <clipPath id={`${id}-mouth`}>
            <path ref={part('clip')} d="" />
          </clipPath>
          <path ref={part('mouth')} fill={MOUTH_IN} d="" />
          <g clipPath={`url(#${id}-mouth)`}>
            <path ref={part('tongue')} fill={TONGUE_PINK} d="" />
          </g>
          <path {...line(3.5, EYE)} d="M200 226 L200 242" />
        </g>
        <g ref={part('smile')}>
          <path {...line(4, EYE)} d="M174 238 Q187 254 200 240 Q213 254 226 238 M200 226 L200 240" />
        </g>
        <g ref={part('nose')}>
          <path fill={NOSE} d="M184 213 C186 204 214 204 216 213 C217 221 208 230 200 230 C192 230 183 221 184 213Z" />
          <ellipse fill="#F49AA4" cx="194" cy="212" rx="5" ry="2.6" transform="rotate(-10 194 212)" />
        </g>
      </g>
    </g>
  )
  return (
    <svg ref={svg} viewBox="0 0 400 480" onClick={onTap} role={onTap ? 'button' : undefined} aria-label={onTap ? 'the tiger' : undefined} style={{ height, overflow: 'visible', display: 'block', transform: flip ? 'scaleX(-1)' : undefined, ...style }}>
      <ellipse ref={part('shadow')} rx="120" ry="12" fill={INK} opacity="0.16" />
      <g ref={part('root')}>
        {tail}
        {torso}
        <path fill={ORANGE_SHADOW} opacity="0.54" clipPath={`url(#${id}-torso)`} d="M60 200 H340 C342 270 290 324 200 324 C110 324 58 270 60 200Z" />
        {leg('L')}
        {leg('R')}
        {/* the soft shade his arms cast, kept on his tummy and feet */}
        <clipPath id={`${id}-front`}>
          <path d={TORSO} />
          <path d={LEG} transform="translate(122 424) rotate(-14)" />
          <path d={LEG} transform="translate(278 424) rotate(14)" />
        </clipPath>
        <g clipPath={`url(#${id}-front)`} fill={ORANGE_SHADOW} opacity="0.38">
          {(['L', 'R'] as const).map((s) => (
            <g key={s} ref={part(s === 'L' ? 'armShadeL' : 'armShadeR')}>
              <path d={ARM} transform="translate(-7 5)" />
            </g>
          ))}
        </g>
        {head}
        {arm('L')}
        {arm('R')}
      </g>
    </svg>
  )
})
