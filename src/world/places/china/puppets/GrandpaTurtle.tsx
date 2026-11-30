// Grandpa Turtle, the Dumpling House's first customer: a kind old green turtle in round glasses, a butter-yellow
// knitted vest and a white beard, with his newspaper on his lap. A layered SVG puppet in China's sticker look
// (warm brown line, flat cream and pastel fills); he sits, so the dining table hides his lower half.
import { forwardRef, type CSSProperties } from 'react'
import { setA, setT, show, usePuppet, type PuppetHandle } from '../../../../sdk'
import { BLUSH, EYE, inkPass, line, TONGUE, useInk } from './ink'
import { openMouth, openTongue, SEATED_ACTIONS, seatedPose } from './seated'

type Part = 'root' | 'shadow' | 'head' | 'armL' | 'armR' | 'eyeL' | 'eyeR' | 'openL' | 'openR' | 'happyL' | 'happyR' | 'shineL' | 'shineR' | 'mouth' | 'tongue' | 'smile' | 'browL' | 'browR'

const SKIN = '#A6D89C'
const SKIN_SHADE = '#8CC688'
const SHELL = '#9C7A55'
const SHELL_SHADE = '#7F6044'
const PLATE = '#B89466'
const VEST = '#FBD46E'
const VEST_SHADE = '#EDBB4E'
const SHIRT = '#FFF7F0'
const PAPER = '#FFFBF2'
const BEARD = '#FFFFFF'

export const GrandpaTurtle = forwardRef<PuppetHandle, { height?: string; style?: CSSProperties }>(function GrandpaTurtle({ height, style }, ref) {
  const ink = useInk<Part>()
  const { svg, part } = usePuppet<Part>(ref, {
    voice: 'grandpa',
    actions: SEATED_ACTIONS,
    eyes: [200, 150],
    reach: [200, 196],
    frame: (f, p) => {
      const o = seatedPose(f, -24)
      setT(p.root, `translate(0 ${-o.lift}) translate(200 430) rotate(${o.lean}) scale(${o.sx} ${o.sy}) translate(-200 -430)`)
      setT(p.shadow, `translate(200 432) scale(${1 - Math.min(0.4, o.lift / 160)})`)
      setT(p.head, `translate(0 ${o.headY}) rotate(${o.head} 200 236)`)
      setT(p.armL, `translate(122 292) rotate(${o.armL})`)
      setT(p.armR, `translate(278 292) scale(-1 1) rotate(${o.armR})`)
      // His bushy brows go up when he's pleased.
      setT(p.browL, `translate(0 ${o.happy ? -6 : 0})`)
      setT(p.browR, `translate(0 ${o.happy ? -6 : 0})`)
      for (const [eye, open, arc, shine, x] of [
        [p.eyeL, p.openL, p.happyL, p.shineL, 160],
        [p.eyeR, p.openR, p.happyR, p.shineR, 240],
      ] as const) {
        setT(eye, `translate(${x} 150) scale(1 ${o.happy ? 1 : f.blink})`)
        show(open, !o.happy)
        show(arc, o.happy)
        setT(shine, `translate(${f.look.x * 3} ${f.look.y * 3})`)
      }
      const mo = Math.min(1, Math.max(o.open, f.mouth * 1.15))
      setA(p.mouth, 'd', mo > 0.05 ? openMouth(200, 192, 12, mo) : '')
      setA(p.tongue, 'd', mo > 0.05 ? openTongue(200, 192, 12, mo) : '')
      show(p.smile, mo <= 0.05)
      ink.sync(p)
    },
  })
  const r = (name: Part, pass: boolean) => (pass ? ink.twin(name) : part(name))

  const arm = (s: 'L' | 'R', pass: boolean) => (
    <g ref={r(s === 'L' ? 'armL' : 'armR', pass)}>
      <path fill={VEST} d="M-24 -10 C-26 20 -22 40 -18 50 L18 50 C22 40 26 20 24 -10 C10 -22 -10 -22 -24 -10Z" />
      <path fill={SKIN} d="M-18 44 C-22 64 -18 78 -14 84 L14 84 C18 78 22 64 18 44Z" />
      <ellipse fill={SKIN} cx="0" cy="88" rx="20" ry="17" />
      {!pass && <path {...line(3)} d="M-17 50 C-6 54 6 54 17 50" />}
      {!pass && <path {...line(2.6)} d="M-8 98 L-8 104 M3 100 L3 106" />}
    </g>
  )
  const body = (pass: boolean) => (
    <>
      {/* The shell behind him, with its plates. */}
      <ellipse fill={SHELL} cx="200" cy="320" rx="152" ry="128" />
      {!pass && (
        <>
          <path fill={SHELL_SHADE} d="M60 370 C90 430 310 430 340 370 C330 420 270 448 200 448 C130 448 70 420 60 370Z" />
          <path fill={PLATE} d="M82 262 L118 230 L150 262 L136 300 L96 300Z M250 262 L282 230 L318 262 L304 300 L264 300Z M66 330 L96 312 L120 340 L104 372 L74 366Z M280 340 L304 312 L334 330 L326 366 L296 372Z" />
        </>
      )}
      {/* Neck (the vest's collar covers its foot). */}
      <path fill={SKIN} d="M172 200 L228 200 L232 250 L168 250Z" />
      {/* Feet. */}
      <ellipse fill={SKIN} cx="138" cy="420" rx="40" ry="20" />
      <ellipse fill={SKIN} cx="262" cy="420" rx="40" ry="20" />
      {/* His knitted vest over a cream shirt. */}
      <path fill={VEST} d="M118 248 C150 232 250 232 282 248 C296 300 300 360 292 408 C250 424 150 424 108 408 C100 360 104 300 118 248Z" />
      {!pass && (
        <>
          <path fill={VEST_SHADE} d="M108 380 C150 398 250 398 292 380 L292 408 C250 424 150 424 108 408Z" />
          <path fill={SHIRT} d="M166 238 C176 236 224 236 234 238 L200 300Z" />
          <path {...line(3)} d="M166 238 L200 300 L234 238" />
          {[318, 352].map((y) => (
            <circle key={y} fill="#C98E5C" cx="200" cy={y} r="6" />
          ))}
          <path {...line(2.4, VEST_SHADE)} d="M128 280 l8 10 l8 -10 M256 280 l8 10 l8 -10 M136 330 l8 10 l8 -10 M248 330 l8 10 l8 -10" />
          {/* The newspaper on his lap (just lines and a little picture: no writing). */}
          <g transform="rotate(-4 200 380)">
            <path {...line(4)} fill={PAPER} d="M132 360 H268 L262 430 H138Z" />
            <path {...line(3, '#C9B8A8')} d="M146 376 H196 M146 390 H196 M146 404 H190 M208 376 H254" />
            <rect fill="#BFE2FF" x="210" y="386" width="40" height="28" rx="4" />
            <path {...line(2.6)} d="M200 362 L200 430" />
          </g>
        </>
      )}
    </>
  )
  const headG = (pass: boolean) => (
    <g ref={r('head', pass)}>
      <ellipse fill={SKIN} cx="200" cy="146" rx="100" ry="88" />
      {!pass && (
        <>
          <path fill={SKIN_SHADE} d="M106 170 C126 222 274 222 294 170 C292 206 252 234 200 234 C148 234 108 206 106 170Z" />
          <path {...line(3)} d="M170 72 Q200 64 230 72 M178 86 Q200 80 222 86" />
          <ellipse fill={BLUSH} cx="134" cy="182" rx="17" ry="10" />
          <ellipse fill={BLUSH} cx="266" cy="182" rx="17" ry="10" />
          {(['L', 'R'] as const).map((s) => (
            <g key={s} ref={part(s === 'L' ? 'eyeL' : 'eyeR')}>
              <g ref={part(s === 'L' ? 'openL' : 'openR')}>
                <ellipse fill={EYE} rx="11" ry="13" />
                <g ref={part(s === 'L' ? 'shineL' : 'shineR')}>
                  <circle fill="#fff" cx="-3.5" cy="-5" r="4.2" />
                </g>
              </g>
              <path ref={part(s === 'L' ? 'happyL' : 'happyR')} {...line(5, EYE)} d="M-13 4 Q0 -10 13 4" />
            </g>
          ))}
          {/* Round glasses. */}
          <g {...line(6)} fill="#fff" fillOpacity="0.22">
            <circle cx="160" cy="150" r="31" />
            <circle cx="240" cy="150" r="31" />
            <path fill="none" d="M191 146 Q200 138 209 146 M129 146 L108 138 M271 146 L292 138" />
          </g>
          {/* White bushy brows. */}
          <g ref={part('browL')}>
            <path {...line(3)} fill={BEARD} d="M132 110 Q140 96 154 102 Q164 94 176 104 Q182 116 168 116 Q150 120 134 118Z" />
          </g>
          <g ref={part('browR')}>
            <path {...line(3)} fill={BEARD} d="M268 110 Q260 96 246 102 Q236 94 224 104 Q218 116 232 116 Q250 120 266 118Z" />
          </g>
          {/* The beard under his smile. */}
          <path {...line(3.4)} fill={BEARD} d="M168 206 Q176 200 200 200 Q224 200 232 206 Q236 222 224 232 Q220 248 210 244 Q204 258 196 246 Q186 252 182 238 Q166 230 168 206Z" />
          <path ref={part('mouth')} {...line(3.2, EYE)} fill="#8E3432" d="" />
          <path ref={part('tongue')} fill={TONGUE} d="" />
          <path ref={part('smile')} {...line(4, EYE)} d="M186 190 Q200 202 214 190" />
        </>
      )}
    </g>
  )
  return (
    <svg ref={svg} viewBox="0 0 400 450" style={{ height, overflow: 'visible', display: 'block', ...style }}>
      <ellipse ref={part('shadow')} rx="140" ry="12" fill="#6E3B24" opacity="0.16" />
      <g ref={part('root')}>
        <g {...inkPass()}>{body(true)}</g>
        {body(false)}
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
