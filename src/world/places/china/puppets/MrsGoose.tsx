// Mrs Goose, a very proper lavender goose in a pink sun hat with a flower, and her pearls: a layered SVG puppet in
// China's sticker look. Her beak opens with her voice (the lower half drops), her hat flower bobs on a spring, and
// her wings are her arms. She sits behind her dining table.
import { forwardRef, useState, type CSSProperties } from 'react'
import { setT, show, spring, usePuppet, type PuppetHandle } from '../../../../sdk'
import { BLUSH, EYE, inkPass, line, useInk } from './ink'
import { SEATED_ACTIONS, seatedPose } from './seated'

type Part = 'root' | 'shadow' | 'neck' | 'head' | 'flower' | 'wingL' | 'wingR' | 'eyeL' | 'eyeR' | 'openL' | 'openR' | 'happyL' | 'happyR' | 'shineL' | 'shineR' | 'jaw' | 'mouthIn'

const FEATHER = '#E4DAFF'
const FEATHER_SHADE = '#C9BAF5'
const WHITE = '#FFFFFF'
const BEAK = '#FFB44D'
const BEAK_SHADE = '#F29A33'
const HAT = '#FFB3CB'
const HAT_SHADE = '#FF96B6'
const BAND = '#FF6FA0'

export const MrsGoose = forwardRef<PuppetHandle, { height?: string; style?: CSSProperties }>(function MrsGoose({ height, style }, ref) {
  const [m] = useState(() => ({ flower: spring(140, 8) }))
  const ink = useInk<Part>()
  const { svg, part } = usePuppet<Part>(ref, {
    voice: 'goose',
    actions: SEATED_ACTIONS,
    eyes: [200, 120],
    reach: [200, 160],
    frame: (f, p) => {
      const o = seatedPose(f, -14)
      setT(p.root, `translate(0 ${-o.lift}) translate(200 430) rotate(${o.lean}) scale(${o.sx} ${o.sy}) translate(-200 -430)`)
      setT(p.shadow, `translate(200 432) scale(${1 - Math.min(0.4, o.lift / 160)})`)
      // The long neck sways a little behind the head, so she looks graceful rather than stiff.
      setT(p.neck, `rotate(${o.head * 0.5} 200 300)`)
      setT(p.head, `translate(${o.head * 1.2} ${o.headY}) rotate(${o.head} 200 170)`)
      setT(p.flower, `rotate(${m.flower.step(o.swing * 20 + o.head * 0.6, f.dt)} 252 46)`)
      setT(p.wingL, `translate(116 290) rotate(${o.armL})`)
      setT(p.wingR, `translate(284 290) scale(-1 1) rotate(${o.armR})`)
      for (const [eye, open, arc, shine, x] of [
        [p.eyeL, p.openL, p.happyL, p.shineL, 172],
        [p.eyeR, p.openR, p.happyR, p.shineR, 228],
      ] as const) {
        setT(eye, `translate(${x} 122) scale(1 ${o.happy ? 1 : f.blink})`)
        show(open, !o.happy)
        show(arc, o.happy)
        setT(shine, `translate(${f.look.x * 3} ${f.look.y * 3})`)
      }
      const mo = Math.min(1, Math.max(o.open, f.mouth * 1.15))
      setT(p.jaw, `translate(0 ${mo * 14})`)
      setT(p.mouthIn, `translate(200 160) scale(1 ${Math.max(0.01, mo)})`)
      ink.sync(p)
    },
  })
  const r = (name: Part, pass: boolean) => (pass ? ink.twin(name) : part(name))

  const wing = (s: 'L' | 'R', pass: boolean) => (
    <g ref={r(s === 'L' ? 'wingL' : 'wingR', pass)}>
      <path fill={FEATHER} d="M-22 -10 C-30 24 -26 70 -2 100 C10 108 22 96 24 78 C26 44 22 10 14 -12 C4 -22 -14 -20 -22 -10Z" />
      {!pass && <path {...line(3)} d="M-14 62 C-6 76 6 80 16 76 M-18 34 C-8 46 6 50 18 46" />}
    </g>
  )
  const body = (pass: boolean) => (
    <>
      {/* Orange feet peeking out. */}
      <path fill={BEAK} d="M118 414 L150 398 L176 414 L162 430 H128Z M224 414 L250 398 L282 414 L272 430 H238Z" />
      <path fill={FEATHER} d="M84 340 C80 268 140 236 200 236 C260 236 320 268 316 340 C312 400 264 428 200 428 C136 428 88 400 84 340Z" />
      {!pass && (
        <>
          <path fill={FEATHER_SHADE} d="M90 372 C118 410 282 410 310 372 C298 412 256 430 200 430 C144 430 102 412 90 372Z" />
          <path fill={WHITE} opacity="0.75" d="M150 300 C170 286 230 286 250 300 C256 340 236 370 200 372 C164 370 144 340 150 300Z" />
          {/* Her pearls, where her neck meets her chest. */}
          {[-36, -24, -12, 0, 12, 24, 36].map((x) => (
            <circle key={x} {...line(2.4)} fill={WHITE} cx={200 + x} cy={248 + (x * x) / 110} r="6.5" />
          ))}
          {/* A little pink handbag on her lap. */}
          <path {...line(4)} fill="none" d="M236 344 C236 318 268 318 268 344" />
          <path {...line(4)} fill={HAT_SHADE} d="M226 344 H278 L272 384 H232Z" />
          <circle fill={WHITE} cx="252" cy="356" r="5" />
        </>
      )}
    </>
  )
  const neck = (pass: boolean) => (
    <g ref={r('neck', pass)}>
      <path fill={FEATHER} d="M160 300 C170 250 172 200 176 160 L224 160 C228 200 230 250 240 300Z" />
    </g>
  )
  const headG = (pass: boolean) => (
    <g ref={r('head', pass)}>
      <ellipse fill={FEATHER} cx="200" cy="124" rx="64" ry="60" />
      {!pass && (
        <>
          <ellipse fill={BLUSH} cx="156" cy="146" rx="14" ry="9" />
          <ellipse fill={BLUSH} cx="244" cy="146" rx="14" ry="9" />
          {(['L', 'R'] as const).map((s) => (
            <g key={s} ref={part(s === 'L' ? 'eyeL' : 'eyeR')}>
              <g ref={part(s === 'L' ? 'openL' : 'openR')}>
                <ellipse fill={EYE} rx="9" ry="11" />
                <g ref={part(s === 'L' ? 'shineL' : 'shineR')}>
                  <circle fill="#fff" cx="-3" cy="-4" r="3.6" />
                </g>
                {/* Lashes: she's elegant. */}
                <path {...line(3, EYE)} d={s === 'L' ? 'M-8 -8 L-15 -14 M-10 -2 L-18 -4' : 'M8 -8 L15 -14 M10 -2 L18 -4'} />
              </g>
              <path ref={part(s === 'L' ? 'happyL' : 'happyR')} {...line(4.5, EYE)} d="M-11 3 Q0 -9 11 3" />
            </g>
          ))}
          {/* The beak: dark inside when it opens, the lower half drops. */}
          <ellipse ref={part('mouthIn')} fill="#8E3432" rx="16" ry="12" cx="0" cy="6" />
          <path ref={part('jaw')} {...line(4)} fill={BEAK_SHADE} d="M184 160 Q200 172 216 160 Q212 180 200 182 Q188 180 184 160Z" />
          <path {...line(4)} fill={BEAK} d="M176 148 Q200 132 224 148 Q222 164 200 168 Q178 164 176 148Z" />
          <ellipse fill="#fff" opacity="0.6" cx="190" cy="146" rx="6" ry="3" />
        </>
      )}
      {/* The sun hat, tipped a little, with a pink band and a flower. */}
      <g transform="rotate(-8 200 70)">
        <ellipse fill={HAT} cx="200" cy="74" rx="112" ry="24" />
        <path fill={HAT} d="M146 74 C144 30 166 14 200 14 C234 14 256 30 254 74Z" />
        {!pass && (
          <>
            <path fill={HAT_SHADE} d="M88 74 C110 92 290 92 312 74 C300 96 100 96 88 74Z" />
            <path fill={BAND} d="M147 54 C170 62 230 62 253 54 L254 72 C230 80 170 80 146 72Z" />
          </>
        )}
      </g>
      <g ref={r('flower', pass)}>
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} fill={pass ? undefined : WHITE} cx="252" cy="36" rx="9" ry="13" transform={`rotate(${a} 252 46)`} />
        ))}
        {!pass && <circle fill="#FFE15C" cx="252" cy="46" r="7" />}
      </g>
    </g>
  )
  return (
    <svg ref={svg} viewBox="0 0 400 450" style={{ height, overflow: 'visible', display: 'block', ...style }}>
      <ellipse ref={part('shadow')} rx="130" ry="12" fill="#6E3B24" opacity="0.16" />
      <g ref={part('root')}>
        <g {...inkPass()}>{neck(true)}</g>
        {neck(false)}
        <g {...inkPass()}>{body(true)}</g>
        {body(false)}
        <g {...inkPass()}>{headG(true)}</g>
        {headG(false)}
        {(['L', 'R'] as const).map((s) => (
          <g key={s}>
            <g {...inkPass()}>{wing(s, true)}</g>
            {wing(s, false)}
          </g>
        ))}
      </g>
    </svg>
  )
})
