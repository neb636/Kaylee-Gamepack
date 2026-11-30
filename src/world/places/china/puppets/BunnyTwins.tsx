// The Bunny Twins, two little cream bunnies in matching dresses (one pink, one mint) who do everything together: one
// layered SVG puppet in China's sticker look. Their long ears swing on springs, each a beat behind the other, and both
// mouths move with their (shared) voice. They sit side by side behind their table.
import { forwardRef, useState, type CSSProperties } from 'react'
import { setA, setT, show, spring, usePuppet, type PuppetHandle } from '../../../../sdk'
import { BLUSH, EYE, inkPass, line, TONGUE, useInk } from './ink'
import { openMouth, openTongue, SEATED_ACTIONS, seatedPose } from './seated'

type Twin = 'A' | 'B'
type Part =
  | 'root' | 'shadow'
  | `${'twin' | 'head' | 'earL' | 'earR' | 'armL' | 'armR' | 'eyeL' | 'eyeR' | 'openL' | 'openR' | 'happyL' | 'happyR' | 'shineL' | 'shineR' | 'mouth' | 'tongue' | 'smile'}${Twin}`

const FUR = '#FCEBDC'
const FUR_SHADE = '#F3D6C0'
const EAR_IN = '#FFC2D4'
const DRESS: Record<Twin, [string, string]> = { A: ['#FFC2DA', '#F7A6C6'], B: ['#BDEBD8', '#9CDCC2'] }
const BOW: Record<Twin, string> = { A: '#FF8FB8', B: '#7CCBA2' }
/** Where each twin sits (the middle of her face). */
const X: Record<Twin, number> = { A: 132, B: 348 }

export const BunnyTwins = forwardRef<PuppetHandle, { height?: string; style?: CSSProperties }>(function BunnyTwins({ height, style }, ref) {
  const [m] = useState(() => ({ A: [spring(120, 7), spring(120, 7)], B: [spring(110, 7), spring(110, 7)] }))
  const ink = useInk<Part>()
  const { svg, part } = usePuppet<Part>(ref, {
    voice: 'bunnies',
    actions: SEATED_ACTIONS,
    eyes: [240, 170],
    reach: [240, 210],
    frame: (f, p) => {
      const o = seatedPose(f, 10)
      setT(p.root, `translate(0 ${-o.lift}) translate(240 430) scale(${o.sx} ${o.sy}) translate(-240 -430)`)
      setT(p.shadow, `translate(240 432) scale(${1 - Math.min(0.4, o.lift / 160)})`)
      for (const s of ['A', 'B'] as Twin[]) {
        const x = X[s]
        // Twin B is a beat behind twin A, and they lean toward each other.
        const lag = s === 'A' ? 0 : 1
        const lean = (s === 'A' ? 1 : -1) * 3 + o.lean * (s === 'A' ? 1 : 0.8)
        const head = o.head * (s === 'A' ? 1 : -0.8) + Math.sin(f.t * 0.9 + lag) * 1.5
        setT(p[`twin${s}`], `rotate(${lean} ${x} 430)`)
        setT(p[`head${s}`], `translate(0 ${o.headY}) rotate(${head} ${x} 236)`)
        const [eL, eR] = m[s]
        setT(p[`earL${s}`], `rotate(${-6 + eL.step(o.swing * 22 - o.lift * 0.3 + head, f.dt)} ${x - 34} 96)`)
        setT(p[`earR${s}`], `rotate(${6 + eR.step(o.swing * 22 + o.lift * 0.3 + head, f.dt)} ${x + 34} 96)`)
        setT(p[`armL${s}`], `translate(${x - 52} 300) rotate(${o.armL})`)
        setT(p[`armR${s}`], `translate(${x + 52} 300) scale(-1 1) rotate(${o.armR})`)
        for (const side of ['L', 'R'] as const) {
          setT(p[`eye${side}${s}`], `translate(${x + (side === 'L' ? -32 : 32)} 178) scale(1 ${o.happy ? 1 : f.blink})`)
          show(p[`open${side}${s}`], !o.happy)
          show(p[`happy${side}${s}`], o.happy)
          setT(p[`shine${side}${s}`], `translate(${f.look.x * 3} ${f.look.y * 3})`)
        }
        const mo = Math.min(1, Math.max(o.open, f.mouth * 1.15))
        setA(p[`mouth${s}`], 'd', mo > 0.05 ? openMouth(x, 200, 10, mo) : '')
        setA(p[`tongue${s}`], 'd', mo > 0.05 ? openTongue(x, 200, 10, mo) : '')
        show(p[`smile${s}`], mo <= 0.05)
      }
      ink.sync(p)
    },
  })
  const r = (name: Part, pass: boolean) => (pass ? ink.twin(name) : part(name))

  const bunny = (s: Twin, pass: boolean) => {
    const x = X[s]
    const [dress, dressShade] = DRESS[s]
    const ear = (side: 'L' | 'R') => (
      <g ref={r(`ear${side}${s}`, pass)}>
        <ellipse fill={FUR} cx={x + (side === 'L' ? -34 : 34)} cy="40" rx="24" ry="66" />
        {!pass && <ellipse fill={EAR_IN} cx={x + (side === 'L' ? -34 : 34)} cy="44" rx="11" ry="46" />}
      </g>
    )
    const arm = (side: 'L' | 'R') => (
      <g ref={r(`arm${side}${s}`, pass)}>
        <path fill={dress} d="M-18 -12 C-24 8 -22 26 -16 34 L16 34 C22 26 24 8 18 -12 C8 -22 -8 -22 -18 -12Z" />
        <ellipse fill={FUR} cx="0" cy="50" rx="18" ry="20" />
        {!pass && <path {...line(2.6)} d="M-6 62 L-6 68 M5 63 L5 69" />}
      </g>
    )
    return (
      <g ref={r(`twin${s}`, pass)}>
        {/* Dress (a bell shape with a round white collar), feet in front. */}
        <path fill={dress} d={`M${x - 52} 268 C${x - 30} 252 ${x + 30} 252 ${x + 52} 268 C${x + 70} 320 ${x + 86} 380 ${x + 88} 412 C${x + 40} 430 ${x - 40} 430 ${x - 88} 412 C${x - 86} 380 ${x - 70} 320 ${x - 52} 268Z`} />
        {!pass && (
          <>
            <path fill={dressShade} d={`M${x - 86} 392 C${x - 40} 410 ${x + 40} 410 ${x + 86} 392 L${x + 88} 412 C${x + 40} 430 ${x - 40} 430 ${x - 88} 412Z`} />
            <path {...line(3)} fill="#FFFFFF" d={`M${x - 40} 262 C${x - 30} 290 ${x - 6} 290 ${x} 270 C${x + 6} 290 ${x + 30} 290 ${x + 40} 262 C${x + 20} 254 ${x - 20} 254 ${x - 40} 262Z`} />
            {[320, 350].map((y) => (
              <circle key={y} fill="#FFFFFF" cx={x} cy={y} r="5" />
            ))}
          </>
        )}
        <ellipse fill={FUR} cx={x - 40} cy="420" rx="28" ry="16" />
        <ellipse fill={FUR} cx={x + 40} cy="420" rx="28" ry="16" />
        {!pass && <ellipse fill={EAR_IN} cx={x - 40} cy="422" rx="11" ry="7" />}
        {!pass && <ellipse fill={EAR_IN} cx={x + 40} cy="422" rx="11" ry="7" />}
        <g ref={r(`head${s}`, pass)}>
          {ear('L')}
          {ear('R')}
          <ellipse fill={FUR} cx={x} cy="186" rx="84" ry="76" />
          {!pass && (
            <>
              <path fill={FUR_SHADE} d={`M${x - 80} 210 C${x - 50} 262 ${x + 50} 262 ${x + 80} 210 C${x + 74} 246 ${x + 40} 262 ${x} 262 C${x - 40} 262 ${x - 74} 246 ${x - 80} 210Z`} />
              <ellipse fill={BLUSH} cx={x - 50} cy="206" rx="15" ry="9" />
              <ellipse fill={BLUSH} cx={x + 50} cy="206" rx="15" ry="9" />
              {(['L', 'R'] as const).map((side) => (
                <g key={side} ref={part(`eye${side}${s}`)}>
                  <g ref={part(`open${side}${s}`)}>
                    <ellipse fill={EYE} rx="10" ry="12" />
                    <g ref={part(`shine${side}${s}`)}>
                      <circle fill="#fff" cx="-3" cy="-4.5" r="4" />
                    </g>
                  </g>
                  <path ref={part(`happy${side}${s}`)} {...line(5, EYE)} d="M-12 4 Q0 -10 12 4" />
                </g>
              ))}
              <ellipse fill="#F49AB0" cx={x} cy="190" rx="7" ry="5" />
              <path ref={part(`mouth${s}`)} {...line(3, EYE)} fill="#8E3432" d="" />
              <path ref={part(`tongue${s}`)} fill={TONGUE} d="" />
              <path ref={part(`smile${s}`)} {...line(3.6, EYE)} d={`M${x - 14} 198 Q${x - 7} 207 ${x} 197 Q${x + 7} 207 ${x + 14} 198`} />
              {/* A bow at the foot of one ear. */}
              <g transform={`translate(${x + (s === 'A' ? -40 : 40)} 112) rotate(${s === 'A' ? -16 : 16})`}>
                <path {...line(3)} fill={BOW[s]} d="M0 0 L-22 -14 C-30 -2 -26 12 -18 16 Z M0 0 L22 -16 C30 -4 26 12 18 14 Z" />
                <circle {...line(3)} fill={BOW[s]} r="6.5" />
              </g>
            </>
          )}
        </g>
        {arm('L')}
        {arm('R')}
      </g>
    )
  }
  return (
    <svg ref={svg} viewBox="0 0 480 450" style={{ height, overflow: 'visible', display: 'block', ...style }}>
      <ellipse ref={part('shadow')} rx="200" ry="12" fill="#6E3B24" opacity="0.16" />
      <g ref={part('root')}>
        {(['A', 'B'] as Twin[]).map((s) => (
          <g key={s}>
            <g {...inkPass()}>{bunny(s, true)}</g>
            {bunny(s, false)}
          </g>
        ))}
      </g>
    </svg>
  )
})
