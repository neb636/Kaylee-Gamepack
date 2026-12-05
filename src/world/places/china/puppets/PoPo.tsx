// Po Po, the tiny old pangolin granny who grows Dragon Well tea on a hill in Hangzhou (activities/tea): a layered SVG
// puppet drawn by hand, on the same rig as Hong and Bao Bao (breathing, blinks, eyes that follow her finger, a mouth
// that opens with her voice, ears and tail on springs). What makes her a pangolin is her scales: rows of rounded
// pointed scales that overlap like a pinecone, on her back, her forehead, her arms and her thick tail. She wears a wide
// straw hat with a pink ribbon and a lavender scarf. Her special move is `roll`: real pangolins curl into a ball when
// they get a surprise, so she startles, tucks in, spins twice as a scaly ball and uncurls dizzy and happy.
//
//   <PoPo ref={popo} height="40vh" />     await popo.current?.play('roll')
//   <PoPo basket leaf />                  the picking basket on her back, a tea sprig stuck in her hat
//   <PoPo ball />                         she curls up and stays a ball (a "round rock") until `ball` goes false
import { forwardRef, useId, useState, type CSSProperties, type ReactNode } from 'react'
import { bell, clamp, lerp, setA, setT, show, smooth, span, spring, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { EYE, INK, inkPass, line, useInk } from './ink'

export const POPO_ACTIONS: Record<string, number> = { roll: 2, curl: 0.6, wave: 1.4, cheer: 1.2, hop: 0.8, nod: 0.7, wiggle: 0.8, pick: 1, flap: 1.2 }

type Part =
  | 'root' | 'shadow' | 'ball' | 'head' | 'earL' | 'earR' | 'tail' | 'face' | 'legL' | 'legR' | 'armL' | 'armR'
  | 'eyeL' | 'eyeR' | 'openL' | 'openR' | 'happyL' | 'happyR' | 'irisL' | 'irisR' | 'mouth' | 'tongue' | 'clip' | 'mouthG' | 'smile'
  | 'blushL' | 'blushR'

const SCALE = '#E3A873'
const SCALE_LIGHT = '#EDBB8A'
const SCALE_LINE = '#B9774B'
const SCALE_SHADE = '#CF8D5A'
const CREAM = '#FFF1DC'
const SNOUT = '#FFF9EE'
const BELLY = '#FBE6C8'
const CLAW = '#FFF9EE'
const EAR_IN = '#F4A0A8'
const HAT = '#FBEA9A'
const HAT_SHADE = '#ECC95C'
const HAT_LINE = '#D6A93F'
const PINK = '#FF8FB8'
const PINK_SHADE = '#E7699C'
const LAV = '#D9CCFF'
const LAV_SHADE = '#B9A6F5'
const BASKET = '#EBC47E'
const BASKET_SHADE = '#D6A55C'
const BASKET_LINE = '#B98444'
const LEAF = '#7BD46A'
const LEAF_DARK = '#4FB35A'
const BLUSH = '#F7A9A0'
const MOUTH_IN = '#9B2D3A'
const TONGUE_PINK = '#F7808F'

const ARM = 'M-20 8 C-20 -16 20 -16 20 8 L20 62 C20 92 -20 92 -20 62 Z'
const CLAWS = 'M-16 76 C-20 92 -16 104 -9 106 C-5 98 -5 86 -7 76Z M-5 80 C-7 98 -3 110 3 110 C7 100 6 88 5 80Z M8 76 C8 90 12 102 18 102 C21 94 19 84 17 76Z'
const HEAD = 'M200 100 C268 100 306 146 306 204 C306 250 264 300 200 300 C136 300 94 250 94 204 C94 146 132 100 200 100Z'
const FACE = 'M106 232 C108 206 150 190 200 198 C250 190 292 206 294 232 C290 268 256 298 200 298 C144 298 110 268 106 232Z'
const TAIL = 'M-26 14 C30 16 104 0 124 -62 C134 -104 116 -136 96 -130 C80 -124 86 -98 72 -68 C56 -38 16 -30 -22 -26Z'
const HAT_D = 'M200 32 C212 34 322 110 350 140 C360 156 300 170 200 170 C100 170 40 156 50 140 C78 110 188 34 200 32Z'
const HAT_SHADE_D = 'M200 32 C212 34 322 110 350 140 C358 154 318 165 252 169 C292 150 276 104 200 32Z'
const RIBBON = 'M96 120 Q200 148 304 120 L318 132 Q200 164 82 132Z'
const SCARF = 'M130 296 C160 316 240 316 270 296 C278 310 274 326 264 334 C232 346 168 346 136 334 C126 326 122 310 130 296Z'
const SCARF_TAIL = 'M232 326 C246 340 258 356 264 378 C250 374 238 370 226 362 C224 350 226 338 232 326Z'
const BASKET_D = 'M-76 0 L76 0 L62 150 C60 164 -60 164 -62 150Z'
const BASKET_RIM = 'M-82 -12 L82 -12 C92 -12 92 10 82 10 L-82 10 C-92 10 -92 -12 -82 -12Z'
const SPRIG = 'M0 0 C-4 -14 -2 -24 0 -34 C8 -30 10 -18 6 -6Z M-2 -4 C-18 -6 -30 -16 -34 -30 C-18 -32 -6 -22 -2 -4Z M2 -4 C16 -10 30 -8 40 -20 C26 -30 10 -24 2 -4Z'

/** One scale, hanging down from the middle of its top edge: rounded, with a soft point. */
const scale = (x: number, y: number, w: number, h: number) =>
  `M${x - w} ${y} C${x - w} ${y + h * 0.62} ${x - w * 0.42} ${y + h * 0.96} ${x} ${y + h * 1.1} C${x + w * 0.42} ${y + h * 0.96} ${x + w} ${y + h * 0.62} ${x + w} ${y}Z`
/** Rows of scales filling a box, drawn bottom row first so each row overlaps the one below it, like a pinecone. */
function scales(x0: number, x1: number, y0: number, y1: number, w: number, h: number): ReactNode {
  const rows: ReactNode[] = []
  const step = h * 0.7
  const n = Math.ceil((y1 - y0) / step) + 1
  for (let r = n - 1; r >= 0; r--) {
    const y = y0 - h * 0.5 + r * step
    let d = ''
    for (let x = x0 - w + (r % 2 ? w : 0); x <= x1 + w; x += w * 2) d += scale(Math.round(x), Math.round(y), w, h)
    rows.push(<path key={r} d={d} fill={r % 2 ? SCALE : SCALE_LIGHT} stroke={SCALE_LINE} strokeWidth="2.4" strokeLinejoin="round" />)
  }
  return rows
}
const BODY_SCALES = scales(96, 304, 286, 474, 21, 30)
const HEAD_SCALES = scales(92, 308, 150, 240, 15, 22)
const TAIL_SCALES = scales(-30, 136, -140, 18, 14, 20)
const ARM_SCALES = scales(-20, 20, -8, 70, 11, 17)
const BALL_SCALES = scales(-116, 116, -116, 116, 22, 31)

/** Her straw hat, in the head's coordinates (also drawn small on top of the ball). */
const hat = (pass: boolean, leaf: boolean) => (
  <g>
    <path fill={HAT} d={HAT_D} />
    {!pass && (
      <>
        <path fill={HAT_SHADE} d={HAT_SHADE_D} />
        <path {...line(2.6, HAT_LINE)} d="M164 66 Q200 78 236 66 M128 96 Q200 116 272 96 M200 36 L168 118 M200 36 L232 118 M200 36 L122 112 M200 36 L278 112" opacity="0.7" />
        <path fill={PINK} d={RIBBON} />
        <path fill={PINK_SHADE} d="M236 132.5 Q270 129 304 120 L318 132 Q279 142.5 240 146Z" />
        {/* The ribbon's bow, at the left of the brim. */}
        <path fill={PINK} stroke={PINK_SHADE} strokeWidth="2.5" strokeLinejoin="round" d="M112 138 C96 122 78 124 76 138 C76 150 96 152 112 138Z M112 138 C124 120 144 124 144 138 C144 152 124 152 112 138Z" />
        <circle fill={PINK_SHADE} cx="112" cy="138" r="6" />
        {leaf && (
          <g transform="translate(258 92) rotate(28) scale(1.25)">
            <path fill={LEAF} stroke={LEAF_DARK} strokeWidth="2.4" strokeLinejoin="round" d={SPRIG} />
            <path {...line(2, LEAF_DARK)} d="M-4 -8 Q-18 -14 -28 -26 M4 -8 Q18 -14 32 -20" />
          </g>
        )}
      </>
    )}
  </g>
)

/** Po Po the pangolin. Actions: roll, curl, wave, cheer, hop, nod, wiggle, pick, flap. Voice: popo. */
export const PoPo = forwardRef<PuppetHandle, { height?: string; style?: CSSProperties; flip?: boolean; onTap?: () => void; basket?: boolean; leaf?: boolean; ball?: boolean }>(function PoPo({ height, style, flip, onTap, basket, leaf, ball }, ref) {
  const [m] = useState(() => ({ earL: spring(150, 9), earR: spring(150, 9), tail: spring(70, 4.5), prevY: 0, curl: 0, want: false }))
  m.want = !!ball
  const ink = useInk<Part>()
  const id = useId().replace(/:/g, '')
  const { svg, part } = usePuppet<Part>(ref, {
    voice: 'popo',
    actions: POPO_ACTIONS,
    eyes: [200, 216],
    reach: [200, 256],
    frame: (f, p) => {
      const { t, p: q, action: a } = f
      const breathe = Math.sin(t * 2)
      let sx = 1 - breathe * 0.007
      let sy = 1 + breathe * 0.012
      let lift = 0
      let lean = 0
      let head = Math.sin(t * 0.7) * 2 + f.look.x * 3
      let headY = breathe * 1.2
      let armL = -50 + Math.sin(t * 2) * 2
      let armR = -50 + Math.sin(t * 2 + 0.6) * 2
      let shL = 0
      let shR = 0
      let legL = 0
      let legR = 0
      let happy = false
      let open = 0.3
      let eyeS = 1
      let shut = 0
      let earPerk = 0
      let tailKick = 0
      let cheek = 0
      let spin = 0
      let ballLift = 0
      let curlA = 0

      head += Math.sin(t * 10) * f.mouth * 2.5
      headY -= f.mouth * 3

      if (a === 'roll') {
        // A surprise: a little jump with wide eyes, tuck in, spin twice as a ball, uncurl dizzy.
        const jump = bell(span(q, 0, 0.12))
        const rolling = span(q, 0.2, 0.8)
        const out = span(q, 0.84, 1)
        curlA = smooth(span(q, 0.1, 0.2)) * (1 - smooth(span(q, 0.78, 0.86)))
        lift = jump * 22
        eyeS = 1 + jump * 0.35
        open = lerp(open, 0.7, jump)
        armL = lerp(armL, 120, jump)
        armR = lerp(armR, 120, jump)
        earPerk = jump * 14
        spin = 720 * smooth(rolling)
        ballLift = Math.abs(Math.sin(rolling * Math.PI * 4)) * 16 * bell(rolling)
        if (q > 0.84) {
          const w = wobble(out, 2.5)
          lean = w * 9
          sx += w * 0.06
          sy -= w * 0.06
          head += Math.sin(out * Math.PI * 5) * 9 * (1 - out)
          happy = out < 0.85
          open = 0.55
          tailKick = w * 30
        }
      } else if (a === 'curl') {
        curlA = smooth(span(q, 0.15, 0.85))
      } else if (a === 'hop' || a === 'cheer') {
        const cheer = a === 'cheer'
        const k = cheer ? (q < 0.5 ? q / 0.5 : (q - 0.5) / 0.5) : q
        const crouch = bell(span(k, 0, 0.24))
        const air = bell(span(k, 0.24, 0.72))
        const land = wobble(span(k, 0.72, 1), 2)
        sx += crouch * 0.12 - air * 0.06 + land * 0.1
        sy += -crouch * 0.15 + air * 0.11 - land * 0.12
        lift = air * (cheer ? 34 : 46)
        headY += crouch * 10 - air * 4
        const u = cheer ? smooth(span(q, 0, 0.1)) * (1 - smooth(span(q, 0.9, 1))) : air * 0.8 + crouch * 0.25
        armL = lerp(armL, cheer ? 150 + Math.sin(q * Math.PI * 8) * 14 : 100, u)
        armR = lerp(armR, cheer ? 150 + Math.sin(q * Math.PI * 8 + 1) * 14 : 100, u)
        shL = shR = -16 * u
        legL = -crouch * 8 + air * 18
        legR = -legL
        open = cheer ? 0.7 : 0.5
        happy = cheer || air > 0.3
        tailKick = air * 22
      } else if (a === 'wave') {
        const u = smooth(span(q, 0, 0.16)) * (1 - smooth(span(q, 0.84, 1)))
        armR = lerp(armR, 146 + Math.sin(q * Math.PI * 7) * 20, u)
        shR = -22 * u
        head += u * 6
        open = 0.3 + u * 0.3
        happy = u > 0.6 && q > 0.2 && q < 0.8
      } else if (a === 'nod') {
        const n = Math.abs(Math.sin(q * Math.PI * 2)) * bell(q)
        headY += n * 15
        head += n * 3
        happy = q > 0.15 && q < 0.85
      } else if (a === 'wiggle') {
        const w = Math.sin(q * Math.PI * 6) * bell(q)
        lean += w * 8
        sx += Math.abs(w) * 0.04
        headY += Math.abs(w) * 4
        legL = legR = w * 16
        head -= w * 4
        happy = true
        open = 0.55
        tailKick = w * 34
      } else if (a === 'pick') {
        // One paw reaches up, closes on a tip and plucks it with a little tug.
        const up = smooth(span(q, 0, 0.3)) * (1 - smooth(span(q, 0.7, 1)))
        const tug = bell(span(q, 0.4, 0.62))
        armR = lerp(armR, 158 - tug * 34, up)
        shR = -24 * up + tug * 10
        lean = -up * 5 + tug * 3
        head += up * 7 - tug * 5
        headY -= up * 4
        sy += up * 0.03 - tug * 0.04
        open = 0.3 + tug * 0.3
        happy = q > 0.62 && q < 0.92
        tailKick = tug * 16
      } else if (a === 'flap') {
        // "Hot hot hot!": one paw up, shaking fast, with little hops.
        const u = smooth(span(q, 0, 0.1)) * (1 - smooth(span(q, 0.86, 1)))
        armR = lerp(armR, 118 + Math.sin(q * Math.PI * 22) * 30, u)
        shR = -18 * u
        lift = Math.abs(Math.sin(q * Math.PI * 6)) * 12 * u
        lean = Math.sin(q * Math.PI * 6) * 4 * u
        eyeS = 1 + u * 0.3
        open = lerp(open, 0.75, u)
        earPerk = u * 12
        tailKick = Math.sin(q * 40) * 12 * u
      }

      // Curled up: the `ball` prop eases in and out on its own; an action can curl her too.
      m.curl = clamp(m.curl + (m.want ? 1 : -1) * (f.dt / 0.4))
      const curl = Math.max(smooth(m.curl), curlA)
      const tuck = clamp(curl / 0.6)
      const isBall = curl > 0.6
      if (tuck > 0) {
        sy -= tuck * 0.26
        sx += tuck * 0.05
        headY += tuck * 46
        armL = lerp(armL, -96, tuck)
        armR = lerp(armR, -96, tuck)
        shut = tuck
        open = lerp(open, 0.05, tuck)
        tailKick -= tuck * 40
      }

      const dt = Math.max(f.dt, 1 / 120)
      const y = -lift + headY * 0.6
      const v = (y - m.prevY) / dt
      m.prevY = y
      const drive = Math.max(-16, Math.min(22, v * 0.03))
      const eL = Math.max(-14, Math.min(40, m.earL.step(drive + earPerk + (head - lean) * 0.5, f.dt)))
      const eR = Math.max(-14, Math.min(40, m.earR.step(drive + earPerk - (head + lean) * 0.5, f.dt)))
      const tl = m.tail.step(Math.sin(t * 1.2) * 4 + drive * 1.1 + tailKick + lean * 1.5, f.dt)

      show(p.root, !isBall)
      show(p.ball, isBall)
      const pop = isBall ? 0.82 + 0.18 * smooth((curl - 0.6) / 0.4) + breathe * 0.008 : 1
      setT(p.ball, `translate(200 ${364 - ballLift}) rotate(${spin}) scale(${pop})`)
      setT(p.root, `translate(0 ${-lift}) translate(200 468) rotate(${lean}) scale(${sx} ${sy}) translate(-200 -468)`)
      setT(p.shadow, `translate(200 472) scale(${1 - Math.min(0.5, (lift + ballLift) / 160)})`)
      setT(p.head, `translate(0 ${headY}) rotate(${head} 200 300)`)
      setT(p.earL, `translate(100 200) rotate(${-eL})`)
      setT(p.earR, `translate(300 200) scale(-1 1) rotate(${-eR})`)
      setT(p.tail, `translate(284 440) rotate(${tl})`)
      setT(p.face, `translate(${f.look.x * 5} ${f.look.y * 3.5})`)
      setT(p.armL, `translate(${108 + shL * 0.2} ${330 + shL}) rotate(${armL})`)
      setT(p.armR, `translate(${292 - shR * 0.2} ${330 + shR}) scale(-1 1) rotate(${armR})`)
      setT(p.legL, `translate(146 454) rotate(${-legL})`)
      setT(p.legR, `translate(254 454) rotate(${legR})`)
      for (const [blush, x] of [[p.blushL, 126], [p.blushR, 274]] as const) setT(blush, `translate(${x} 246) scale(${1 + cheek * 0.35} ${1 + cheek * 0.25})`)

      for (const [eye, openG, arc, iris, x] of [
        [p.eyeL, p.openL, p.happyL, p.irisL, 154],
        [p.eyeR, p.openR, p.happyR, p.irisR, 246],
      ] as const) {
        setT(eye, `translate(${x} 218) scale(${eyeS} ${happy ? 1 : Math.max(0.06, f.blink * eyeS * (1 - shut))})`)
        show(openG, !happy)
        show(arc, happy)
        setT(iris, `translate(${f.look.x * 3.5} ${f.look.y * 3.5})`)
      }

      const mo = Math.min(1, Math.max(open, f.mouth * 1.15))
      const w = 15 + mo * 6
      const top = 254
      const bot = top + 2 + 26 * mo
      setA(p.mouth, 'd', `M${200 - w} ${top} Q200 ${top + 5 + mo * 2} ${200 + w} ${top} C${200 + w * 0.9} ${bot - 3} 210 ${bot + 2} 200 ${bot + 2} C190 ${bot + 2} ${200 - w * 0.9} ${bot - 3} ${200 - w} ${top}Z`)
      setA(p.clip, 'd', `M${200 - w} ${top} Q200 ${top + 5 + mo * 2} ${200 + w} ${top} C${200 + w * 0.9} ${bot - 3} 210 ${bot + 2} 200 ${bot + 2} C190 ${bot + 2} ${200 - w * 0.9} ${bot - 3} ${200 - w} ${top}Z`)
      setA(p.tongue, 'd', `M${200 - w * 0.75} ${bot - 4} Q200 ${bot - 18 * Math.min(1, mo * 1.3)} ${200 + w * 0.75} ${bot - 4} L${200 + w} ${bot + 6} L${200 - w} ${bot + 6}Z`)
      show(p.mouthG, mo > 0.14)
      show(p.smile, mo <= 0.14)
      ink.sync(p)
    },
  })

  const r = (name: Part, pass: boolean) => (pass ? ink.twin(name) : part(name))
  const clip = (name: string) => `${id}${name}`

  const tail = (pass: boolean) => (
    <g ref={r('tail', pass)}>
      <path fill={SCALE} d={TAIL} />
      {!pass && <g clipPath={`url(#${clip('tail')})`}>{TAIL_SCALES}</g>}
    </g>
  )
  const arm = (s: 'L' | 'R', pass: boolean) => (
    <g ref={r(s === 'L' ? 'armL' : 'armR', pass)}>
      <path fill={CLAW} d={CLAWS} />
      <path fill={SCALE} d={ARM} />
      {!pass && (
        <>
          <path {...line(2.2, '#E2CDB4')} d="M-11 84 L-11 98 M0 88 L0 102 M12 84 L13 96" />
          <g clipPath={`url(#${clip('arm')})`}>{ARM_SCALES}</g>
        </>
      )}
    </g>
  )
  const leg = (s: 'L' | 'R', pass: boolean) => (
    <g ref={r(s === 'L' ? 'legL' : 'legR', pass)}>
      <ellipse fill={SCALE} cx="0" cy="0" rx="38" ry="20" />
      {!pass && (
        <>
          <path fill={SCALE_SHADE} d="M-38 2 C-30 22 30 22 38 2 C30 14 -30 14 -38 2Z" />
          {[-20, 0, 20].map((x) => (
            <ellipse key={x} fill={CLAW} stroke={SCALE_LINE} strokeWidth="2" cx={x} cy={x === 0 ? 11 : 9} rx="6.5" ry="8" />
          ))}
        </>
      )}
    </g>
  )
  const basketG = (pass: boolean) => (
    <g transform="translate(112 262) rotate(-7)">
      <path fill={BASKET} d={BASKET_D} />
      {!pass && (
        <>
          <path fill={BASKET_SHADE} d="M30 0 L76 0 L62 150 C61 158 44 162 20 163Z" opacity="0.6" />
          <path {...line(2.6, BASKET_LINE)} d="M-72 32 L72 32 M-69 64 L69 64 M-66 96 L66 96 M-63 128 L63 128 M-46 4 L-40 158 M-16 4 L-14 160 M16 4 L14 160 M46 4 L40 158" opacity="0.75" />
          {/* Tea tips over the rim. */}
          <g fill={LEAF} stroke={LEAF_DARK} strokeWidth="2.4" strokeLinejoin="round">
            <path d={SPRIG} transform="translate(-48 -8) rotate(-18) scale(0.9)" />
            <path d={SPRIG} transform="translate(-14 -10) rotate(8)" />
            <path d={SPRIG} transform="translate(24 -8) rotate(24) scale(0.85)" />
          </g>
        </>
      )}
      <path fill={BASKET_SHADE} d={BASKET_RIM} />
      {!pass && <path {...line(2.4, BASKET_LINE)} d="M-70 -8 L-58 6 M-46 -8 L-34 6 M-22 -8 L-10 6 M2 -8 L14 6 M26 -8 L38 6 M50 -8 L62 6" opacity="0.7" />}
    </g>
  )
  const torso = (pass: boolean) => (
    <>
      <ellipse fill={SCALE} cx="200" cy="380" rx="100" ry="92" />
      {!pass && (
        <>
          <g clipPath={`url(#${clip('body')})`}>
            {BODY_SCALES}
            <path fill={SCALE_LINE} opacity="0.16" d="M96 400 C110 450 150 474 200 474 C250 474 290 450 304 400 C296 436 256 458 200 458 C144 458 104 436 96 400Z" />
          </g>
          <ellipse fill={BELLY} cx="200" cy="398" rx="64" ry="68" />
          <path fill="#F3D3AC" d="M140 420 C150 452 176 466 200 466 C224 466 250 452 260 420 C246 444 224 454 200 454 C176 454 154 444 140 420Z" />
          {basket && <path {...line(11, BASKET_SHADE)} d="M150 300 C136 332 134 372 144 412 M250 300 C264 332 266 372 256 412" />}
          <path fill={LAV} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" d={SCARF_TAIL} />
          <path fill={LAV} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" d={SCARF} />
          <path fill={LAV_SHADE} d="M138 330 C170 340 230 340 262 330 C254 338 232 344 200 344 C168 344 146 338 138 330Z" />
          <circle fill={LAV_SHADE} stroke={INK} strokeWidth="3" cx="236" cy="328" r="9" />
        </>
      )}
    </>
  )
  const ear = (s: 'L' | 'R', pass: boolean) => (
    <g ref={r(s === 'L' ? 'earL' : 'earR', pass)}>
      <ellipse fill={SCALE} cx="-4" cy="0" rx="17" ry="20" />
      {!pass && <ellipse fill={EAR_IN} cx="-3" cy="1" rx="8" ry="11" />}
    </g>
  )
  const headG = (pass: boolean) => (
    <g ref={r('head', pass)}>
      {ear('L', pass)}
      {ear('R', pass)}
      <path fill={SCALE} d={HEAD} />
      {!pass && (
        <>
          <g clipPath={`url(#${clip('head')})`}>{HEAD_SCALES}</g>
          <path fill={CREAM} d={FACE} />
          <g ref={part('face')}>
            <ellipse fill={SNOUT} cx="200" cy="254" rx="44" ry="33" />
            <ellipse ref={part('blushL')} fill={BLUSH} rx="17" ry="11" />
            <ellipse ref={part('blushR')} fill={BLUSH} rx="17" ry="11" />
            {/* Soft old eyebrows and a smile line at each eye's corner. */}
            <path {...line(4, '#E6C9A4')} d="M136 198 Q152 190 168 196 M232 196 Q248 190 264 198" />
            <path {...line(2.6, '#D9B48C')} d="M128 214 L120 210 M129 221 L121 222 M272 214 L280 210 M271 221 L279 222" />
            {(['L', 'R'] as const).map((s) => {
              const k = s === 'L' ? 1 : -1
              return (
                <g key={s} ref={part(s === 'L' ? 'eyeL' : 'eyeR')}>
                  <g ref={part(s === 'L' ? 'openL' : 'openR')}>
                    <g ref={part(s === 'L' ? 'irisL' : 'irisR')}>
                      <ellipse fill="#2E150B" rx="12" ry="15.5" />
                      <circle fill="#fff" cx={-4 * k + 1} cy="-6" r="4.6" />
                      <circle fill="#fff" cx={4 * k} cy="6" r="2" />
                    </g>
                  </g>
                  <path ref={part(s === 'L' ? 'happyL' : 'happyR')} {...line(5, '#2E150B')} d="M-13 5 Q0 -12 13 5" />
                </g>
              )
            })}
            <ellipse fill={EYE} cx="200" cy="240" rx="11" ry="7.5" />
            <ellipse fill="#fff" opacity="0.55" cx="196" cy="238" rx="3.2" ry="1.8" />
            <g ref={part('mouthG')}>
              <clipPath id={clip('mouth')}>
                <path ref={part('clip')} d="" />
              </clipPath>
              <path ref={part('mouth')} fill={MOUTH_IN} stroke={EYE} strokeWidth="3.6" strokeLinejoin="round" strokeLinecap="round" d="" />
              <g clipPath={`url(#${clip('mouth')})`}>
                <path ref={part('tongue')} fill={TONGUE_PINK} d="" />
              </g>
            </g>
            <g ref={part('smile')}>
              <path {...line(3.6, EYE)} d="M184 254 Q192 265 200 256 Q208 265 216 254" />
            </g>
          </g>
        </>
      )}
      {hat(pass, !!leaf)}
    </g>
  )
  // Curled up: a ball of scales with her tail wrapped round it and her hat still on (drawn about its own middle).
  const ballG = (pass: boolean) => (
    <>
      <g transform="translate(6 -92) rotate(10) scale(0.5) translate(-200 -150)">{hat(pass, !!leaf)}</g>
      <circle fill={SCALE} r="112" />
      {!pass && (
        <>
          <g clipPath={`url(#${clip('ball')})`}>
            {BALL_SCALES}
            <path fill={SCALE_LINE} opacity="0.16" d="M-112 10 C-100 76 -56 112 0 112 C56 112 100 76 112 10 C96 60 56 90 0 90 C-56 90 -96 60 -112 10Z" />
            {/* Her tail, wrapped round the ball: a band of darker scales that ends in a tip. */}
            <path fill={SCALE_LIGHT} stroke={SCALE_LINE} strokeWidth="3" strokeLinejoin="round" d="M-118 34 C-70 74 0 82 60 58 C84 46 96 28 92 14 C84 6 74 14 62 26 C20 52 -60 44 -112 4Z" />
            <path {...line(2.4, SCALE_LINE)} d="M-84 38 Q-76 52 -62 54 M-46 50 Q-36 62 -20 62 M-4 56 Q8 64 24 60 M36 50 Q48 54 60 46" />
          </g>
        </>
      )}
    </>
  )
  return (
    <svg ref={svg} viewBox="0 0 400 480" onClick={onTap} role={onTap ? 'button' : undefined} aria-label={onTap ? 'Po Po' : undefined} style={{ height, overflow: 'visible', display: 'block', transform: flip ? 'scaleX(-1)' : undefined, ...style }}>
      <defs>
        <clipPath id={clip('body')}>
          <ellipse cx="200" cy="380" rx="100" ry="92" />
        </clipPath>
        <clipPath id={clip('head')}>
          <path d={HEAD} />
        </clipPath>
        <clipPath id={clip('tail')}>
          <path d={TAIL} />
        </clipPath>
        <clipPath id={clip('arm')}>
          <path d={ARM} />
        </clipPath>
        <clipPath id={clip('ball')}>
          <circle r="112" />
        </clipPath>
      </defs>
      <ellipse ref={part('shadow')} rx="120" ry="12" fill={INK} opacity="0.16" />
      <g ref={part('root')}>
        {basket && (
          <>
            <g {...inkPass()}>{basketG(true)}</g>
            {basketG(false)}
          </>
        )}
        <g {...inkPass()}>{tail(true)}</g>
        {tail(false)}
        {(['L', 'R'] as const).map((s) => (
          <g key={s}>
            <g {...inkPass()}>{leg(s, true)}</g>
            {leg(s, false)}
          </g>
        ))}
        <g {...inkPass()}>{torso(true)}</g>
        {torso(false)}
        <g {...inkPass()}>{headG(true)}</g>
        {headG(false)}
        {(['L', 'R'] as const).map((s) => (
          <g key={s}>
            <g {...inkPass()}>{arm(s, true)}</g>
            {arm(s, false)}
          </g>
        ))}
      </g>
      <g ref={part('ball')} style={{ display: 'none' }}>
        <g {...inkPass()}>{ballG(true)}</g>
        {ballG(false)}
      </g>
    </svg>
  )
})
