// Lulu the otter, Chef Fu's helper, home sick in bed: she calls the Dumpling House on the phone at the end. A layered
// SVG puppet in China's sticker look: a round brown head over a pink quilt, a striped scarf, a hot-water bottle, and
// a big sneeze ('achoo': head back, then a snap forward and a puff).
import { forwardRef, type CSSProperties } from 'react'
import { setA, setT, show, usePuppet, type PuppetHandle } from '../../../../sdk'
import { BLUSH, EYE, inkPass, line, TONGUE, useInk } from './ink'
import { openMouth, openTongue, SEATED_ACTIONS, seatedPose } from './seated'

type Part = 'root' | 'head' | 'pawL' | 'pawR' | 'eyeL' | 'eyeR' | 'openL' | 'openR' | 'happyL' | 'happyR' | 'shineL' | 'shineR' | 'mouth' | 'tongue' | 'smile' | 'puff'

const FUR = '#B98A62'
const FUR_SHADE = '#A1734D'
const MUZZLE = '#F6E3CC'
const QUILT = '#FFB3CB'
const QUILT_SHADE = '#FF96B6'
const PILLOW = '#FFF7F0'

export const Lulu = forwardRef<PuppetHandle, { height?: string; style?: CSSProperties }>(function Lulu({ height, style }, ref) {
  const ink = useInk<Part>()
  const { svg, part } = usePuppet<Part>(ref, {
    voice: 'lulu',
    actions: SEATED_ACTIONS,
    eyes: [200, 160],
    reach: [200, 200],
    frame: (f, p) => {
      const o = seatedPose(f, 0)
      setT(p.root, `translate(0 ${-o.lift * 0.4})`)
      setT(p.head, `translate(0 ${o.headY}) rotate(${o.head + o.lean} 200 250)`)
      // Her paws rest on the quilt; they fly up to cover her nose for the sneeze.
      const up = Math.max(o.achoo, (o.armL - 0) / 150)
      setT(p.pawL, `translate(${-up * 14} ${-up * 70})`)
      setT(p.pawR, `translate(${up * 14} ${-up * 70})`)
      show(p.puff, o.achoo > 0.1)
      setT(p.puff, `translate(200 214) scale(${0.4 + o.achoo})`)
      for (const [eye, open, arc, shine, x] of [
        [p.eyeL, p.openL, p.happyL, p.shineL, 166],
        [p.eyeR, p.openR, p.happyR, p.shineR, 234],
      ] as const) {
        setT(eye, `translate(${x} 160) scale(1 ${o.happy ? 1 : f.blink})`)
        show(open, !o.happy)
        show(arc, o.happy)
        setT(shine, `translate(${f.look.x * 3} ${f.look.y * 3})`)
      }
      const mo = Math.min(1, Math.max(o.open, f.mouth * 1.15))
      setA(p.mouth, 'd', mo > 0.05 ? openMouth(200, 210, 11, mo) : '')
      setA(p.tongue, 'd', mo > 0.05 ? openTongue(200, 210, 11, mo) : '')
      show(p.smile, mo <= 0.05)
      ink.sync(p)
    },
  })
  const r = (name: Part, pass: boolean) => (pass ? ink.twin(name) : part(name))

  const back = () => (
    <>
      {/* The pillow behind her, and her shoulders under the scarf. */}
      <path fill={PILLOW} d="M46 200 C40 140 90 120 200 120 C310 120 360 140 354 200 C360 260 330 300 200 300 C70 300 40 260 46 200Z" />
      <path fill={FUR} d="M96 360 C96 300 140 270 200 270 C260 270 304 300 304 360Z" />
    </>
  )
  const headG = (pass: boolean) => (
    <g ref={r('head', pass)}>
      <circle fill={FUR} cx="104" cy="138" r="19" />
      <circle fill={FUR} cx="296" cy="138" r="19" />
      <ellipse fill={FUR} cx="200" cy="180" rx="108" ry="80" />
      {!pass && (
        <>
          <circle fill={FUR_SHADE} cx="106" cy="140" r="9" />
          <circle fill={FUR_SHADE} cx="294" cy="140" r="9" />
          {/* A wide pale face from the eyes down, like a real otter's. */}
          <path fill={MUZZLE} d="M112 196 C116 166 150 176 172 172 Q200 168 228 172 C250 176 284 166 288 196 C290 236 248 258 200 258 C152 258 110 236 112 196Z" />
          {[[176, 206], [168, 220], [224, 206], [232, 220]].map(([x, y]) => (
            <circle key={`${x}${y}`} fill={FUR_SHADE} cx={x} cy={y} r="3" />
          ))}
          <ellipse fill={BLUSH} cx="134" cy="204" rx="16" ry="10" />
          <ellipse fill={BLUSH} cx="266" cy="204" rx="16" ry="10" />
          {(['L', 'R'] as const).map((s) => (
            <g key={s} ref={part(s === 'L' ? 'eyeL' : 'eyeR')}>
              <g ref={part(s === 'L' ? 'openL' : 'openR')}>
                <ellipse fill={EYE} rx="10" ry="12" />
                <g ref={part(s === 'L' ? 'shineL' : 'shineR')}>
                  <circle fill="#fff" cx="-3" cy="-4.5" r="4" />
                </g>
              </g>
              <path ref={part(s === 'L' ? 'happyL' : 'happyR')} {...line(5, EYE)} d="M-12 4 Q0 -10 12 4" />
            </g>
          ))}
          {/* A little red nose (she has a cold). */}
          <ellipse fill="#E8756F" cx="200" cy="188" rx="15" ry="11" />
          <ellipse fill="#fff" opacity="0.6" cx="195" cy="184" rx="5" ry="3" />
          <path {...line(2.4)} d="M160 208 L112 200 M160 216 L110 222 M240 208 L288 200 M240 216 L290 222" />
          <path ref={part('mouth')} {...line(3, EYE)} fill="#8E3432" d="" />
          <path ref={part('tongue')} fill={TONGUE} d="" />
          <path ref={part('smile')} {...line(3.6, EYE)} d="M186 212 Q193 220 200 211 Q207 220 214 212" />
        </>
      )}
    </g>
  )
  const scarf = (pass: boolean) => (
    <>
      <path fill="#FFF7F0" d="M120 266 C150 288 250 288 280 266 L286 296 C250 318 150 318 114 296Z" />
      {!pass && <path fill="#FF8FB8" d="M118 282 C150 302 250 302 282 282 L284 292 C250 312 150 312 116 292Z" />}
      <path fill="#FFF7F0" d="M236 298 L268 300 L262 352 L232 348Z" />
      {!pass && <path fill="#FF8FB8" d="M235 320 L265 322 L264 334 L234 332Z" />}
    </>
  )
  const quilt = (pass: boolean) => (
    <>
      <path fill={QUILT} d="M6 330 C40 300 120 312 200 312 C280 312 360 300 394 330 L400 400 H0Z" />
      {!pass && (
        <>
          <path fill={QUILT_SHADE} d="M0 372 C80 362 320 362 400 372 V400 H0Z" />
          <path {...line(3)} d="M60 326 L54 400 M140 316 L136 400 M260 316 L264 400 M340 326 L346 400" />
          {[[96, 352], [200, 340], [302, 352]].map(([x, y]) => (
            <path key={x} fill="#FFF7F0" d={`M${x} ${y - 10} L${x + 4} ${y - 3} L${x + 11} ${y} L${x + 4} ${y + 3} L${x} ${y + 10} L${x - 4} ${y + 3} L${x - 11} ${y} L${x - 4} ${y - 3}Z`} />
          ))}
        </>
      )}
    </>
  )
  const paw = (s: 'L' | 'R', pass: boolean) => (
    <g ref={r(s === 'L' ? 'pawL' : 'pawR', pass)}>
      <ellipse fill={FUR} cx={s === 'L' ? 160 : 240} cy="320" rx="26" ry="20" />
      {!pass && <path {...line(2.6)} d={s === 'L' ? 'M152 330 v6 M164 331 v6' : 'M236 331 v6 M248 330 v6'} />}
    </g>
  )
  return (
    <svg ref={svg} viewBox="0 0 400 400" style={{ height, overflow: 'visible', display: 'block', ...style }}>
      <g ref={part('root')}>
        <g {...inkPass()}>{back()}</g>
        {back()}
        <g {...inkPass()}>{scarf(true)}</g>
        {scarf(false)}
        <g {...inkPass()}>{headG(true)}</g>
        {headG(false)}
        <g {...inkPass()}>{quilt(true)}</g>
        {quilt(false)}
        {(['L', 'R'] as const).map((s) => (
          <g key={s}>
            <g {...inkPass()}>{paw(s, true)}</g>
            {paw(s, false)}
          </g>
        ))}
        {/* The sneeze puff. */}
        <g ref={part('puff')} opacity="0.9">
          {[[-30, 10, 16], [0, 24, 20], [30, 10, 16], [-14, 40, 12], [16, 42, 12]].map(([x, y, rr]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r={rr} fill="#FFFFFF" stroke="#D9CCFF" strokeWidth="3" />
          ))}
        </g>
      </g>
    </svg>
  )
})
