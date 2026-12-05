// The Amur tiger of snowy Harbin (reference: assets/tiger.webp): a layered SVG puppet, drawn by hand.
// Same rig as Hong and Bao Bao: round ears and a striped tail on springs, breathing, blinks, eyes that follow her
// finger, a mouth that opens with his voice. He is big and soft and always a bit cold: `shiver` hugs his arms in and
// shakes, and `whee` is the pose he slides down the ice in (arms up, leaning back, feet out).
//
//   <Tiger ref={tiger} height="40vh" />     await tiger.current?.play('shiver')
import { forwardRef, useId, useState, type CSSProperties } from 'react'
import { bell, lerp, setA, setT, show, smooth, span, spring, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { EYE, INK, inkPass, line, useInk } from './ink'

export const TIGER_ACTIONS: Record<string, number> = { cheer: 1.2, hop: 0.8, nod: 0.7, shake: 0.9, wiggle: 0.8, wave: 1.4, shiver: 1.3, whee: 1.6, lookUp: 1.5 }

type Part =
  | 'root' | 'shadow' | 'head' | 'earL' | 'earR' | 'tail' | 'face' | 'legL' | 'legR' | 'armL' | 'armR' | 'padsL' | 'padsR'
  | 'eyeL' | 'eyeR' | 'openL' | 'openR' | 'happyL' | 'happyR' | 'irisL' | 'irisR' | 'nose' | 'mouth' | 'tongue' | 'clip' | 'mouthG' | 'smile'
  | 'blushL' | 'blushR' | 'belly'

const ORANGE = '#F7A24B'
const STRIPE = '#7A4024'
const CREAM = '#FFF1DC'
const EAR_PINK = '#F9B7BE'
const PAD = '#F4A0A8'
const BLUSH = '#F9B0AE'
const MOUTH_IN = '#9B2D3A'
const TONGUE_PINK = '#F7808F'

const ARM = 'M-21 6 C-21 -18 21 -18 21 6 L21 62 C21 98 -21 98 -21 62 Z'
const LEG = 'M0 -50 C28 -50 48 -28 48 2 C48 34 26 54 0 54 C-26 54 -48 34 -48 2 C-48 -28 -28 -50 0 -50Z'
const EAR = 'M0 -48 C28 -48 48 -28 48 -2 C48 24 28 42 0 42 C-28 42 -48 24 -48 -2 C-48 -28 -28 -48 0 -48Z'
const TAIL = 'M0 0 C46 -6 92 -24 104 -84 C112 -132 84 -168 54 -162 C30 -156 36 -120 28 -86 C18 -48 -8 -28 -22 12Z'
const HEAD = 'M200 62 C282 62 338 110 340 184 C342 252 290 304 200 304 C110 304 58 252 60 184 C62 110 118 62 200 62Z'
/** The cream of his face: two round cheeks and the muzzle between them, in one piece. */
const MASK = 'M200 176 C222 150 276 150 300 186 C322 222 300 280 250 292 C232 297 214 298 200 298 C186 298 168 297 150 292 C100 280 78 222 100 186 C124 150 178 150 200 176Z'

/** The Amur tiger. Actions: cheer, hop, nod, shake, wiggle, wave, shiver, whee, lookUp. Voice: tiger. */
export const Tiger = forwardRef<PuppetHandle, { height?: string; style?: CSSProperties; flip?: boolean; onTap?: () => void }>(function Tiger({ height, style, flip, onTap }, ref) {
  const [m] = useState(() => ({ earL: spring(150, 9), earR: spring(150, 9), tail: spring(70, 4.5), prevY: 0 }))
  const ink = useInk<Part>()
  const clipId = useId().replace(/:/g, '')
  const tailClip = useId().replace(/:/g, '')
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
      setT(p.armR, `translate(${296 - shR * 0.2} ${326 + shR}) scale(-1 1) rotate(${armR})`)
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
      ink.sync(p)
    },
  })

  const r = (name: Part, pass: boolean) => (pass ? ink.twin(name) : part(name))

  const stripe = (d: string) => <path fill="none" stroke={STRIPE} strokeWidth="11" strokeLinecap="round" d={d} />
  const tail = (pass: boolean) => (
    <g ref={r('tail', pass)}>
      <clipPath id={tailClip}>
        <path d={TAIL} />
      </clipPath>
      <path fill={ORANGE} d={TAIL} />
      {!pass && (
        <g clipPath={`url(#${tailClip})`}>
          {[[26, -16, -62], [52, -40, -50], [70, -72, -28], [76, -106, -8], [70, -136, 18]].map(([x, y, a], i) => (
            <path key={i} fill={STRIPE} d="M-34 -6 L34 -6 L34 6 L-34 6Z" transform={`translate(${x} ${y}) rotate(${a})`} />
          ))}
          <ellipse fill={CREAM} cx="52" cy="-166" rx="32" ry="24" />
        </g>
      )}
    </g>
  )
  const arm = (s: 'L' | 'R', pass: boolean) => (
    <g ref={r(s === 'L' ? 'armL' : 'armR', pass)}>
      <path fill={ORANGE} d={ARM} />
      {!pass && (
        <>
          <path fill={CREAM} d="M-21 60 L21 60 L21 62 C21 98 -21 98 -21 62 Z" />
          {stripe('M-20 22 L-4 26')}
          {stripe('M-20 42 L-2 46')}
          <path {...line(3)} d="M-7 78 L-7 88 M7 78 L7 88" />
          <g ref={part(s === 'L' ? 'padsL' : 'padsR')}>
            <ellipse fill={PAD} cx="0" cy="78" rx="11" ry="12" />
            {[-12, 0, 12].map((x) => (
              <circle key={x} fill={PAD} cx={x} cy={x === 0 ? 56 : 61} r={x === 0 ? 5 : 4.6} />
            ))}
          </g>
        </>
      )}
    </g>
  )
  const leg = (s: 'L' | 'R', pass: boolean) => (
    <g ref={r(s === 'L' ? 'legL' : 'legR', pass)}>
      <path fill={CREAM} d={LEG} />
      {!pass && (
        <g transform="translate(0 4)">
          <ellipse fill={PAD} cx="0" cy="14" rx="17" ry="19" />
          {[-19, 0, 19].map((x) => (
            <circle key={x} fill={PAD} cx={x} cy={x === 0 ? -20 : -10} r={x === 0 ? 6.5 : 6} />
          ))}
        </g>
      )}
    </g>
  )
  const torso = (pass: boolean) => (
    <>
      <ellipse fill={ORANGE} cx="200" cy="376" rx="104" ry="96" />
      {!pass && (
        <>
          <g ref={part('belly')}>
            <path fill={CREAM} d="M200 300 C236 304 256 344 254 392 C252 440 232 468 200 468 C168 468 148 440 146 392 C144 344 164 304 200 300Z" />
          </g>
          {stripe('M100 352 L128 360')}
          {stripe('M98 384 L130 388')}
          {stripe('M104 416 L132 414')}
          {stripe('M300 352 L272 360')}
          {stripe('M302 384 L270 388')}
          {stripe('M296 416 L268 414')}
        </>
      )}
    </>
  )
  const ear = (s: 'L' | 'R', pass: boolean) => (
    <g ref={r(s === 'L' ? 'earL' : 'earR', pass)}>
      <path fill={ORANGE} d={EAR} />
      {!pass && <path fill={EAR_PINK} d={EAR} transform="translate(2 6) scale(0.6)" />}
    </g>
  )
  const headG = (pass: boolean) => (
    <g ref={r('head', pass)}>
      {ear('L', pass)}
      {ear('R', pass)}
      <path fill={ORANGE} d={HEAD} />
      {!pass && (
        <>
          {/* Stripes: three on the brow, two on each cheek. */}
          <path fill={STRIPE} d="M200 66 C208 80 208 100 200 116 C192 100 192 80 200 66Z" />
          <path fill={STRIPE} d="M164 72 C174 84 178 100 174 114 C164 104 160 88 164 72Z" />
          <path fill={STRIPE} d="M236 72 C226 84 222 100 226 114 C236 104 240 88 236 72Z" />
          {stripe('M66 176 L92 182')}
          {stripe('M64 206 L88 206')}
          {stripe('M334 176 L308 182')}
          {stripe('M336 206 L312 206')}
          <g ref={part('face')}>
            <path fill={CREAM} d={MASK} />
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
                      <ellipse fill="#2E150B" rx="15" ry="19" />
                      <circle fill="#fff" cx={-5 * k + 1} cy="-7" r="5.5" />
                      <circle fill="#fff" cx={5 * k} cy="8" r="2.4" />
                    </g>
                  </g>
                  <path ref={part(s === 'L' ? 'happyL' : 'happyR')} {...line(5, '#2E150B')} d="M-16 5 Q0 -14 16 5" />
                </g>
              )
            })}
            <path fill="#D9707A" stroke={EYE} strokeWidth="3.5" strokeLinejoin="round" d="M186 212 Q200 204 214 212 Q210 226 200 228 Q190 226 186 212Z" />
            <g ref={part('nose')} />
            <g ref={part('mouthG')}>
              <clipPath id={clipId}>
                <path ref={part('clip')} d="" />
              </clipPath>
              <path ref={part('mouth')} fill={MOUTH_IN} stroke={EYE} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" d="" />
              <g clipPath={`url(#${clipId})`}>
                <path ref={part('tongue')} fill={TONGUE_PINK} d="" />
              </g>
              <path {...line(4, EYE)} d="M200 228 L200 240" />
            </g>
            <g ref={part('smile')}>
              <path {...line(4, EYE)} d="M174 238 Q187 254 200 240 Q213 254 226 238 M200 228 L200 240" />
            </g>
          </g>
        </>
      )}
    </g>
  )
  return (
    <svg ref={svg} viewBox="0 0 400 480" onClick={onTap} role={onTap ? 'button' : undefined} aria-label={onTap ? 'the tiger' : undefined} style={{ height, overflow: 'visible', display: 'block', transform: flip ? 'scaleX(-1)' : undefined, ...style }}>
      <ellipse ref={part('shadow')} rx="120" ry="12" fill={INK} opacity="0.16" />
      <g ref={part('root')}>
        <g {...inkPass()}>{tail(true)}</g>
        {tail(false)}
        <g {...inkPass()}>{torso(true)}</g>
        {torso(false)}
        {(['L', 'R'] as const).map((s) => (
          <g key={s}>
            <g {...inkPass()}>{leg(s, true)}</g>
            {leg(s, false)}
          </g>
        ))}
        <g {...inkPass()}>{headG(true)}</g>
        {headG(false)}
        {(['L', 'R'] as const).map((s) => (
          <g key={s}>
            <g {...inkPass()}>{arm(s, true)}</g>
            {arm(s, false)}
          </g>
        ))}
      </g>
    </svg>
  )
})
