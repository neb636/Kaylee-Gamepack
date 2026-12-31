// Hong, a shy red panda from Sichuan (reference: art/source/world/china/hong.png; redrawn 2026-12 toward a fluffier
// reference: cheek ruffs, a tummy in his own fur, a dark-tipped tail): a layered SVG puppet in flat
// tones, no ink line: each fur has a base, a warm shade on its right and underside, and a light on its top left.
// Same rig as Bao Bao: ears and a ringed tail on springs (they lag and flop), breathing, blinks, eyes that follow her
// finger, a mouth that opens with his voice, paws that wave and cheer. His special move is `standUp`: real red pandas
// rise on their back legs to look big when surprised, so he crouches, stretches tall with paws up, holds it, and sits.
//
//   <Hong ref={hong} height="40vh" />     await hong.current?.play('standUp')
import { forwardRef, useId, useState, type CSSProperties } from 'react'
import { bell, lerp, setA, setT, show, smooth, span, spring, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { EYE, INK, line } from './ink'

export const HONG_ACTIONS: Record<string, number> = { standUp: 2.6, cheer: 1.2, hop: 0.8, nod: 0.7, shake: 0.9, wiggle: 0.8, munch: 1.4, wave: 1.4 }

type Part =
  | 'root' | 'shadow' | 'head' | 'earL' | 'earR' | 'tail' | 'face' | 'legL' | 'legR' | 'armL' | 'armR' | 'padsL' | 'padsR'
  | 'eyeL' | 'eyeR' | 'openL' | 'openR' | 'happyL' | 'happyR' | 'irisL' | 'irisR' | 'nose' | 'mouth' | 'tongue' | 'clip' | 'mouthG' | 'smile'
  | 'blushL' | 'blushR' | 'belly'

const RED = '#E4703C'
const RED_LIGHT = '#F0894F'
const RUST = '#C9572E'
const RUST_DEEP = '#AE4727'
const CHIN_SHADE = '#BB4E2A'
const TUMMY = '#F39A63'
const TUMMY_DARK = '#E58850'
const RING = '#FAD3AA'
const RING_DARK = '#E9B086'
const TIP = '#A9452A'
const TIP_DARK = '#8E3824'
/** His dark socks: the arms a step lighter than the feet, so a paw resting on a foot still reads. */
const SOCK = '#74402F'
const DARK = '#5B2F24'
const SOCK_DEEP = '#472219'
const CREAM = '#FFF1DC'
const CREAM_DARK = '#F2C69F'
const PAD = '#F4A0A8'
const BLUSH = '#F7A9A0'
const MOUTH_IN = '#9B2D3A'
const TONGUE_PINK = '#F7808F'

const ARM = 'M-17 2 C-17 -20 17 -20 17 2 C17 24 23 42 23 64 C23 98 -23 98 -23 64 C-23 42 -17 24 -17 2Z'
const LEG = 'M0 -50 C28 -50 48 -28 48 2 C48 34 26 54 0 54 C-26 54 -48 34 -48 2 C-48 -28 -28 -50 0 -50Z'
const EAR = 'M-46 14 C-60 -34 -36 -80 -8 -89 C0 -92 8 -90 16 -85 C50 -64 58 -28 46 14 C22 26 -22 26 -46 14Z'
const EAR_IN = 'M-32 8 C-38 -28 -22 -58 2 -68 C26 -52 38 -26 32 8 C14 16 -14 16 -32 8Z'
const TAIL = 'M0 0 C50 -8 104 -32 116 -92 C124 -142 96 -178 62 -174 C34 -168 36 -128 26 -94 C14 -52 -8 -28 -22 12Z'
/** The pale rings, curved round the tail from its root to its tip. */
const RINGS = ['M-8 -52 Q34 -40 50 14', 'M12 -86 Q66 -80 106 -26', 'M18 -124 Q74 -132 132 -88']
/** A plump pear, wide enough at the shoulders to hold both arms. */
const BODY = 'M200 262 C254 262 298 288 306 326 C314 350 312 402 298 430 C282 460 246 472 200 472 C154 472 118 460 102 430 C88 402 86 350 94 326 C102 288 146 262 200 262Z'
const HEAD = 'M200 70 C290 70 342 118 350 186 C352 214 340 244 318 266 C290 298 250 304 200 304 C150 304 110 298 82 266 C60 244 48 214 50 186 C58 118 110 70 200 70Z'
// The cheek ruffs stick out past his round head in three soft tufts each side (the reference's look).
const RUFF = 'C358 190 366 200 362 208 C358 212 352 212 350 214 C360 220 362 230 358 236 C354 240 348 240 344 242 C350 250 348 260 340 264 C332 268 324 266 318 266'
/** A cheek patch: cream from under the eye out to the tips of the ruff (the right one; the left is its mirror). */
const CHEEK = `M270 230 C282 196 318 180 350 186 ${RUFF} C300 274 280 262 272 250 C268 244 268 236 270 230Z`

/** Hong the red panda. Actions: standUp, cheer, hop, nod, shake, wiggle, munch, wave. Voice: hong. */
export const Hong = forwardRef<PuppetHandle, { height?: string; style?: CSSProperties; flip?: boolean; onTap?: () => void }>(function Hong({ height, style, flip, onTap }, ref) {
  const [m] = useState(() => ({ earL: spring(150, 9), earR: spring(150, 9), tail: spring(70, 4.5), prevY: 0 }))
  const id = useId().replace(/:/g, '')
  const { svg, part } = usePuppet<Part>(ref, {
    voice: 'hong',
    actions: HONG_ACTIONS,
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
      let cheek = 0
      let bellyS = 1
      let up = 0

      head += Math.sin(t * 11) * f.mouth * 2.5
      headY -= f.mouth * 3

      if (a === 'standUp') {
        const crouch = bell(span(q, 0, 0.12))
        up = smooth(span(q, 0.1, 0.28)) * (1 - smooth(span(q, 0.82, 0.96)))
        const settle = wobble(span(q, 0.82, 1), 2)
        sy += -crouch * 0.12 + up * 0.36 + settle * 0.03
        sx += crouch * 0.1 - up * 0.1
        lift = up * 6
        headY += crouch * 8 - up * 18
        armL = lerp(armL, 138 + Math.sin(q * Math.PI * 10) * 8, up)
        armR = lerp(armR, 138 + Math.sin(q * Math.PI * 10 + 1) * 8, up)
        shL = shR = -22 * up
        legL = up * 10
        legR = up * 10
        open = lerp(0.4, 0.62, up)
        eyeS = 1 + up * 0.12
        earPerk = up * 12
        tailKick = up * 26 * Math.sin(q * 20)
        bellyS = 1 + up * 0.1
        happy = false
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
      } else if (a === 'munch') {
        const ext = smooth(span(q, 0, 0.12)) * (1 - smooth(span(q, 0.88, 1)))
        const c = Math.abs(Math.sin(q * Math.PI * 2 * 3.5)) * ext
        armL = lerp(armL, -138 - c * 6, ext)
        armR = lerp(armR, -138 - c * 6, ext)
        shL = shR = -3 * ext
        happy = ext > 0.4
        open = lerp(open, 0.08 + c * 0.42, ext)
        headY += c * 6 * ext
        cheek = ext * (0.4 + c * 0.6)
        earPerk += c * 6
        tailKick = Math.sin(q * 16) * 8 * ext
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
      setT(p.earL, `translate(112 118) rotate(${-20 + eL})`)
      setT(p.earR, `translate(288 118) scale(-1 1) rotate(${-20 + eR})`)
      setT(p.tail, `translate(286 430) rotate(${tl}) scale(${1.05})`)
      setT(p.face, `translate(${f.look.x * 5} ${f.look.y * 3.5})`)
      setT(p.armL, `translate(${104 + shL * 0.2} ${326 + shL}) rotate(${armL})`)
      setT(p.armR, `translate(${296 - shR * 0.2} ${326 + shR}) scale(-1 1) rotate(${armR})`)
      show(p.padsL, armL > 95)
      show(p.padsR, armR > 95)
      setT(p.legL, `translate(122 424) rotate(${-14 - legL})`)
      setT(p.legR, `translate(278 424) rotate(${14 + legR})`)
      setT(p.belly, `translate(200 400) scale(${bellyS}) translate(-200 -400)`)
      for (const [blush, x] of [[p.blushL, 118], [p.blushR, 282]] as const) setT(blush, `translate(${x} 244) scale(${1 + cheek * 0.35} ${1 + cheek * 0.25})`)

      for (const [eye, openG, arc, iris, x] of [
        [p.eyeL, p.openL, p.happyL, p.irisL, 148],
        [p.eyeR, p.openR, p.happyR, p.irisR, 252],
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

  const rings = (color: string, tip: string) => (
    <>
      {RINGS.map((d) => (
        <path key={d} {...line(19, color)} strokeLinecap="butt" d={d} />
      ))}
      <path fill={tip} d="M20 -142 Q72 -166 134 -132 L134 -190 H20Z" />
    </>
  )
  const tail = (
    <g ref={part('tail')}>
      <path fill={RED} d={TAIL} />
      <g clipPath={`url(#${id}-tail)`}>
        {rings(RING, TIP)}
        {/* The shade side runs down his whole tail, so the rings are drawn again in their darker colors. */}
        <g clipPath={`url(#${id}-tailShade)`}>
          <path fill={RUST} d={TAIL} />
          {rings(RING_DARK, TIP_DARK)}
        </g>
      </g>
    </g>
  )
  const arm = (s: 'L' | 'R') => (
    <g key={`arm${s}`} ref={part(s === 'L' ? 'armL' : 'armR')}>
      <path fill={SOCK} d={ARM} />
      <path clipPath={`url(#${id}-arm)`} fill={DARK} d="M-30 14 H-17 C-14 30 -17 46 -15 62 C-12 78 0 83 18 80 V100 H-30Z" />
      <g ref={part(s === 'L' ? 'padsL' : 'padsR')}>
        <ellipse fill={PAD} cx="0" cy="75" rx="11" ry="11" />
        {[-13, 0, 13].map((x) => (
          <circle key={x} fill={PAD} cx={x} cy={x === 0 ? 54 : 59} r={x === 0 ? 5 : 4.6} />
        ))}
      </g>
    </g>
  )
  const leg = (s: 'L' | 'R') => (
    <g key={`leg${s}`} ref={part(s === 'L' ? 'legL' : 'legR')}>
      <path fill={DARK} d={LEG} />
      <g clipPath={`url(#${id}-leg)`}>
        {/* under his resting paw, and round the right and bottom of the foot */}
        <path fill={SOCK_DEEP} d="M60 -60 V60 H-50 C-20 52 32 50 36 6 C38 -16 20 -34 -4 -36 C-22 -37 -34 -30 -48 -16 V-60Z" />
      </g>
      <g transform="translate(0 4)">
        <ellipse fill={PAD} cx="0" cy="14" rx="17" ry="19" />
        {[-19, 0, 19].map((x) => (
          <circle key={x} fill={PAD} cx={x} cy={x === 0 ? -20 : -10} r={x === 0 ? 6.5 : 6} />
        ))}
      </g>
    </g>
  )
  const torso = (
    <>
      <path fill={RED} d={BODY} />
      <g clipPath={`url(#${id}-body)`}>
        <path fill={RUST} d="M320 290 H284 C292 340 292 400 262 440 C230 462 160 462 100 436 V480 H320Z" />
        <g ref={part('belly')}>
          <ellipse fill={TUMMY_DARK} cx="200" cy="404" rx="62" ry="66" />
          <path fill={TUMMY} d="M138 404 C138 366 164 338 200 338 C230 338 250 360 251 392 C252 430 228 454 190 454 C158 454 138 436 138 404Z" />
        </g>
        {/* his head's soft shade on his chest */}
        <ellipse fill={CHIN_SHADE} cx="200" cy="286" rx="96" ry="38" />
      </g>
    </>
  )
  const ear = (s: 'L' | 'R') => (
    <g ref={part(s === 'L' ? 'earL' : 'earR')}>
      <path fill={s === 'L' ? RED : RUST} d={EAR} />
      <path fill={s === 'L' ? CREAM : CREAM_DARK} d={EAR_IN} transform="translate(0 2) scale(1.08)" />
      <path fill="#6E2E20" d={EAR_IN} transform="translate(0 8) scale(0.8)" />
      <path fill={s === 'L' ? CREAM : CREAM_DARK} d="M-28 14 Q-24 -6 -14 -16 Q-10 -2 -2 -8 Q0 -26 8 -32 Q12 -12 20 -14 Q26 -2 28 14Z" />
    </g>
  )
  // A cheek: its tips and underside in the shade tone, so the pale fluff shows on a pale wall.
  const cheek = (
    <g clipPath={`url(#${id}-cheek)`}>
      <path fill={CREAM_DARK} d={CHEEK} />
      <path fill={CREAM} d={CHEEK} transform="translate(-11 -8)" />
    </g>
  )
  const headG = (
    <g ref={part('head')}>
      {ear('L')}
      {ear('R')}
      <path fill={RED} d={HEAD} />
      <g clipPath={`url(#${id}-head)`}>
        <path fill={RUST} d="M290 70 C326 104 336 150 330 200 C324 252 286 292 180 304 V320 H380 V70Z" />
        <path fill={RED_LIGHT} d="M62 196 C58 122 108 84 172 80 C124 98 92 132 82 196Z" />
      </g>
      {cheek}
      <g transform="translate(400 0) scale(-1 1)">{cheek}</g>
      <path {...line(3, '#D79A72')} d="M72 204 L88 208 M70 226 L86 226 M328 204 L312 208 M330 226 L314 226" />
      <g ref={part('face')}>
        <ellipse fill={CREAM_DARK} cx="200" cy="240" rx="72" ry="52" />
        <path fill={CREAM} d="M128 238 C128 208 160 188 200 188 C238 188 264 206 265 232 C266 264 236 284 194 284 C156 284 128 268 128 238Z" />
        <ellipse fill={CREAM} cx="148" cy="150" rx="21" ry="12" transform="rotate(-12 148 150)" />
        <ellipse fill={CREAM} cx="252" cy="150" rx="21" ry="12" transform="rotate(12 252 150)" />
        {/* Rusty tear marks from the eyes down through the cream, thinning as they go. */}
        <path fill={RUST} d="M134 214 C144 218 146 230 140 246 C136 256 130 262 126 262 C128 248 128 230 134 214Z" />
        <path fill={RUST_DEEP} d="M266 214 C256 218 254 230 260 246 C264 256 270 262 274 262 C272 248 272 230 266 214Z" />
        <ellipse ref={part('blushL')} fill={BLUSH} rx="19" ry="12" />
        <ellipse ref={part('blushR')} fill={BLUSH} rx="19" ry="12" />
        {(['L', 'R'] as const).map((s) => {
          const k = s === 'L' ? 1 : -1
          return (
            <g key={s} ref={part(s === 'L' ? 'eyeL' : 'eyeR')}>
              <g ref={part(s === 'L' ? 'openL' : 'openR')}>
                <g ref={part(s === 'L' ? 'irisL' : 'irisR')}>
                  <ellipse fill="#2E150B" rx="16" ry="21" />
                  <circle fill="#fff" cx={-5 * k + 1} cy="-8" r="6" />
                  <circle fill="#fff" cx={5 * k} cy="8" r="2.6" />
                </g>
              </g>
              <path ref={part(s === 'L' ? 'happyL' : 'happyR')} {...line(5, '#2E150B')} d="M-16 5 Q0 -14 16 5" />
            </g>
          )
        })}
        <ellipse fill={EYE} cx="200" cy="214" rx="15" ry="10" />
        <ellipse fill="#fff" opacity="0.55" cx="194" cy="211" rx="4" ry="2.2" />
        <g ref={part('nose')} />
        <g ref={part('mouthG')}>
          <clipPath id={`${id}-mouth`}>
            <path ref={part('clip')} d="" />
          </clipPath>
          <path {...line(4, EYE)} d="M200 222 L200 240" />
          <path ref={part('mouth')} fill={MOUTH_IN} d="" />
          <g clipPath={`url(#${id}-mouth)`}>
            <path ref={part('tongue')} fill={TONGUE_PINK} d="" />
          </g>
        </g>
        <g ref={part('smile')}>
          <path {...line(4, EYE)} d="M172 236 Q186 254 200 240 Q214 254 228 236 M200 222 L200 240" />
        </g>
      </g>
    </g>
  )
  return (
    <svg ref={svg} viewBox="0 0 400 480" onClick={onTap} role={onTap ? 'button' : undefined} aria-label={onTap ? 'Hong' : undefined} style={{ height, overflow: 'visible', display: 'block', transform: flip ? 'scaleX(-1)' : undefined, ...style }}>
      <defs>
        {(
          [
            ['tail', TAIL],
            ['tailShade', 'M-30 20 C50 14 96 -34 98 -96 C100 -132 88 -158 66 -190 H150 V30Z'],
            ['arm', ARM],
            ['leg', LEG],
            ['body', BODY],
            ['head', HEAD],
            ['cheek', CHEEK],
          ] as const
        ).map(([name, d]) => (
          <clipPath key={name} id={`${id}-${name}`}>
            <path d={d} />
          </clipPath>
        ))}
      </defs>
      <ellipse ref={part('shadow')} rx="120" ry="12" fill={INK} opacity="0.16" />
      <g ref={part('root')}>
        {tail}
        {torso}
        {leg('L')}
        {leg('R')}
        {headG}
        {arm('L')}
        {arm('R')}
      </g>
    </svg>
  )
})
