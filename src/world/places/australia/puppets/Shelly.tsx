// Shelly the sea turtle, drawn by hand in Australia's ink line: a baby turtle seen three-quarters on, with a big head
// on a soft neck, huge glossy eyes with lashes, a pink spotty bow, a purple shell with a gold star on every plate, a
// cream tummy and pointed flippers with a mosaic of scales. She paddles, blinks, watches a finger, squeezes her eyes
// shut when she's happy and talks in her own voice (`shelly`). On the reef she swims (`pose="swim"`); at Pip's party
// she rests on the promenade. Her sticker (assets/sticker-shelly.svg) is a still of this puppet.
import { forwardRef, useId, useMemo } from 'react'
import { bell, setA, setT, show, smooth, span, spring, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { env, INK, Inked, line, type CritterProps } from './reef'

const SKIN = '#96E4CB'
const SKIN_SHADE = '#66C9AC'
const SKIN_FAR = '#7AD3B7'
const SKIN_LIGHT = '#C4F4E3'
const SCALE = '#4DB79C'
const SHELL = '#A98DEC'
const SHELL_LIGHT = '#C2ABF7'
const SHELL_DEEP = '#7F62D2'
const RIM = '#9274E0'
const RIM_LIGHT = '#B79EF3'
const STAR = '#FFE37E'
const TUMMY = '#FCEFC6'
const TUMMY_SHADE = '#EBD397'
const BOW = '#FF9CC6'
const BOW_SHADE = '#F36FA4'
const IRIS = '#9A6BE0'
const IRIS_LIGHT = '#C9A7FA'
const PUPIL = '#2E1D4A'
const CHEEK = '#FF9DB8'
const MOUTH = '#B8325F'
const TONGUE = '#FF8FAE'

/** Fits her, bow and flipper tips and all, inside the box. */
const FIT = 'translate(12 22) scale(0.84)'
/** Her box is square: 240 by 240. */
export const SHELLY_RATIO = 1

// The shell: the dome, and the rim of little plates round its foot.
const DOME = 'M22 170C20 144 36 116 62 103C90 90 122 100 136 127C140 135 141 143 139 149C112 167 66 179 22 170Z'
const RIM_D = 'M22 168C14 172 13 184 22 189C66 199 118 186 143 163C148 158 147 150 139 147C112 167 66 179 22 168Z'
/** The dome's plates: three big ones across its face and a row along its top, each with a lighter middle. */
const PLATES: { d: string; inner: string; star?: [number, number, number] }[] = [
  { d: 'M28 163C28 147 36 130 48 120L62 126L64 168C52 169 40 168 28 163Z', inner: 'M36 158C37 148 42 137 50 130L56 133L57 162C50 162 43 161 36 158Z', star: [46, 148, 5.4] },
  { d: 'M70 168L68 125L84 113L104 118L112 153C100 160 86 165 70 168Z', inner: 'M77 160L75 129L86 121L99 124L104 149C96 154 87 158 77 160Z', star: [89, 141, 7.4] },
  { d: 'M118 150L110 117L122 113C130 119 135 128 137 138C137 142 136 145 134 148C129 149 124 150 118 150Z', inner: 'M122 143L117 122L122 120C127 125 130 131 131 138C131 140 130 141 129 142Z' },
  { d: 'M52 115C60 107 70 102 80 100L80 108L64 120Z', inner: 'M60 113C65 109 70 106 75 105L75 107L65 115Z' },
  { d: 'M86 99C96 98 106 100 114 105L104 112L87 108Z', inner: 'M91 103C97 103 102 104 107 106L102 109L91 106Z' },
]
const star = ([x, y, r]: [number, number, number]) =>
  `M${Array.from({ length: 10 }, (_, i) => {
    const a = (-90 + i * 36 - 12) * (Math.PI / 180)
    const k = i % 2 ? r * 0.46 : r
    return `${(x + Math.cos(a) * k).toFixed(1)} ${(y + Math.sin(a) * k).toFixed(1)}`
  }).join('L')}Z`
/** Her tummy plate, like the hull of a little boat under the rim. */
const TUMMY_D = 'M44 189C60 208 126 212 174 174C177 169 173 163 167 165C128 190 84 196 44 189Z'
const NECK = 'M126 132C128 150 124 166 116 180L176 176C180 164 186 152 190 138Z'

// A flipper, drawn pointing right from its shoulder at 0,0 with its round leading edge on top and a pointed tip.
const FRONT = 'M-10 -6C0 -27 34 -35 60 -25C76 -18 86 -5 89 6C72 9 50 13 28 15C12 16 -2 13 -9 6C-12 2 -12 -3 -10 -6Z'
type Patch = [x: number, y: number, rx: number, ry: number, turn: number]
const FRONT_SCALES: Patch[] = [[17, -15, 7, 5, -30], [33, -22, 7.6, 5.2, -10], [50, -20, 7.6, 5.2, 12], [65, -12, 6.6, 4.8, 30], [77, -2, 5, 3.6, 40], [25, -4, 6.2, 4.4, -8], [41, -8, 6.6, 4.4, 4], [56, -3, 5.8, 4, 16], [11, -3, 4, 3.2, 0], [35, 6, 5, 3, 0], [49, 6, 4.2, 2.8, 6], [21, 7, 3.8, 2.6, 0], [66, 4, 3.4, 2.4, 14]]
const FAR_SCALES: Patch[] = [[20, -16, 6, 4.2, -26], [36, -22, 6.4, 4.4, -6], [52, -19, 6.2, 4.2, 14], [66, -11, 5, 3.6, 30]]
const BACK = 'M-6 -8C6 -19 30 -21 44 -11C52 -5 55 3 51 8C36 13 14 12 -4 9C-10 5 -10 -3 -6 -8Z'
const BACK_SCALES: Patch[] = [[13, -7, 5.2, 3.8, -18], [27, -11, 5.4, 3.8, 0], [39, -5, 4.8, 3.6, 20], [22, 1, 4.4, 3, 0], [36, 4, 3.4, 2.4, 8], [9, 2, 3, 2.4, 0]]

function Flipper({ d, scales, far, light }: { d: string; scales: Patch[]; far?: boolean; light?: string }) {
  return (
    <Inked shape={<path d={d} fill={far ? SKIN_FAR : SKIN} />}>
      {scales.map(([x, y, rx, ry, turn]) => (
        <ellipse key={`${x} ${y}`} cx={x} cy={y} rx={rx} ry={ry} transform={`rotate(${turn} ${x} ${y})`} fill={SCALE} opacity={far ? 0.7 : 0.95} />
      ))}
      {light && <path d={light} fill="none" stroke={SKIN_LIGHT} strokeWidth="3" strokeLinecap="round" />}
    </Inked>
  )
}

// Her head, turned a little toward us: the near eye is rounder and bigger than the far one.
const HEAD_D = 'M160 22C198 20 228 46 231 84C233 106 224 126 208 138C196 147 180 152 164 151C140 150 116 142 105 122C98 110 97 96 99 84C104 46 126 23 160 22Z'
const EYES = [
  { id: 'L', x: 139, y: 86, rx: 18, ry: 21.5, out: -1 },
  { id: 'R', x: 212, y: 76, rx: 12, ry: 19.5, out: 1 },
] as const
const BOW_AT = { x: 124, y: 36, turn: -34 }
const LOOP = 'M-3 0C-12 -17 -36 -24 -41 -9C-44 2 -40 15 -31 19C-20 22 -9 9 -3 0Z'
const LOOP_DOTS: [number, number, number][] = [[-17, -11, 2.6], [-31, -9, 2.8], [-34, 6, 2.6], [-22, 2, 2.8], [-25, 13, 2.2], [-11, -1, 1.8]]

/** Shelly. Actions: wiggle, cheer (a happy roll on the reef, a hop at the party), dance, jump, nod. Voice: shelly. */
export const Shelly = forwardRef<PuppetHandle, CritterProps & { pose?: 'swim' | 'rest' }>(function Shelly({ height = '100%', style, pose = 'rest' }, ref) {
  const swim = pose === 'swim'
  const id = useId().replace(/[^a-z0-9]/gi, '')
  const bow = useMemo(() => spring(140, 9), [])
  const { svg, part } = usePuppet<string>(ref, {
    voice: 'shelly',
    actions: { wiggle: 0.8, cheer: 1.3, dance: 1.6, jump: 0.8, nod: 0.6 },
    eyes: [176, 82],
    frame: (f, p) => {
      const q = f.p
      const act = f.action
      const e = act ? env(q) : 0
      const happy = (act === 'cheer' || act === 'dance' || act === 'wiggle' || act === 'jump') && e > 0.2
      // Paddling: slow and easy on the reef, a lazy shuffle on land, quick when she's excited.
      const beat = f.t * (swim ? 2.4 : 1.3) + e * Math.sin(f.t * 13) * 0.5
      const reach = (swim ? 1 : 0.3) + e * 0.6
      let rot = swim ? Math.sin(f.t * 1.3) * 2.5 : Math.sin(f.t * 1.1) * 1
      let y = swim ? Math.sin(f.t * 1.3 + 1) * 3 : 0
      let sx = 1 + Math.sin(f.t * 2) * 0.008
      let sy = 1 - Math.sin(f.t * 2) * 0.012 + f.mouth * 0.015
      let head = Math.sin(f.t * 1.5) * 2.5 + f.look.x * 3 + f.mouth * Math.sin(f.t * 9) * 2.5
      if (act === 'wiggle') {
        rot += wobble(q, 3) * 11
        head += wobble(q, 3) * -6
      } else if (act === 'cheer' && swim) {
        rot -= 360 * smooth(span(q, 0.1, 0.9))
        y -= bell(q) * 12
      } else if (act === 'cheer' || act === 'jump') {
        const crouch = bell(span(q, 0, 0.2))
        const air = bell(span(q, 0.2, 0.7))
        const land = wobble(span(q, 0.7, 1), 2)
        sx += crouch * 0.1 - air * 0.05 + land * 0.08
        sy += -crouch * 0.12 + air * 0.08 - land * 0.1
        y -= air * (act === 'cheer' ? 44 : 30)
        head -= air * 7
      } else if (act === 'dance') {
        rot += Math.sin(q * Math.PI * 6) * 8 * bell(q)
        y -= Math.abs(Math.sin(q * Math.PI * 6)) * 15 * e
        head += Math.sin(q * Math.PI * 6 + 0.6) * 7 * e
      } else if (act === 'nod') head += bell(q) * 11
      setT(p.root, `translate(0 ${y.toFixed(2)}) rotate(${rot.toFixed(2)} 120 130) translate(120 236) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(-120 -236)`)
      setT(p.head, `rotate(${head.toFixed(2)} 162 150)`)
      // Her bow lags behind her head and flops after it.
      const flop = bow.step(head + rot * 0.4, f.dt) - (head + rot * 0.4)
      setT(p.bowL, `rotate(${(flop * 1.6).toFixed(2)})`)
      setT(p.bowR, `scale(-1 1) rotate(${(flop * 1.6).toFixed(2)})`)
      const flap = Math.sin(beat) * 12 * reach
      setT(p.near, `translate(116 172) rotate(${(130 + flap + (happy ? -16 * e : 0)).toFixed(2)})`)
      setT(p.far, `translate(176 158) rotate(${(25 - flap * 0.8 - (happy ? 14 * e : 0)).toFixed(2)}) scale(0.8)`)
      setT(p.backL, `translate(48 188) rotate(${(156 + Math.sin(beat + 2) * 11 * reach).toFixed(2)})`)
      setT(p.backS, `translate(66 196) rotate(${(72 + Math.sin(beat + 2.7) * 12 * reach).toFixed(2)}) scale(0.56)`)
      for (const eye of EYES) {
        const shut = !happy && f.blink < 0.4
        show(p[`eye${eye.id}`], !happy && !shut)
        show(p[`shut${eye.id}`], shut)
        show(p[`happy${eye.id}`], happy)
        setT(p[`eye${eye.id}`], `scale(1 ${(0.25 + 0.75 * f.blink).toFixed(3)})`)
        setT(p[`iris${eye.id}`], `translate(${(-eye.out * 1.1 + f.look.x * eye.rx * 0.12).toFixed(2)} ${(f.look.y * eye.ry * 0.08).toFixed(2)})`)
      }
      // A little open smile; it opens with her voice and wide when she's happy.
      const open = 14 + (f.talking ? -6 + f.mouth * 13 : 0) + (happy ? 5 * e : 0)
      const d = `M170.5 109.8C180 113.2 192 112.4 200.4 107.4C199 ${(108 + open).toFixed(1)} 175 ${(111 + open).toFixed(1)} 170.5 109.8Z`
      setA(p.mouth, 'd', d)
      setA(p.mouthClip, 'd', d)
      setA(p.tongue, 'cy', (109.5 + open).toFixed(1))
    },
  })
  return (
    <svg ref={svg} viewBox="0 0 240 240" aria-label="Shelly the sea turtle" style={{ height, aspectRatio: `${SHELLY_RATIO}`, overflow: 'visible', display: 'block', ...style }}>
      <defs>
        <clipPath id={`${id}-dome`}>
          <path d={DOME} />
        </clipPath>
        <clipPath id={`${id}-rim`}>
          <path d={RIM_D} />
        </clipPath>
        <clipPath id={`${id}-tummy`}>
          <path d={TUMMY_D} />
        </clipPath>
        <clipPath id={`${id}-neck`}>
          <path d={NECK} />
        </clipPath>
        <clipPath id={`${id}-head`}>
          <path d={HEAD_D} />
        </clipPath>
        <clipPath id={`${id}-mouth`}>
          <path ref={part('mouthClip')} />
        </clipPath>
        {EYES.map((eye) => (
          <clipPath key={eye.id} id={`${id}-eye${eye.id}`}>
            <ellipse rx={eye.rx} ry={eye.ry} />
          </clipPath>
        ))}
      </defs>
      {!swim && <ellipse cx="116" cy="236" rx="84" ry="6" fill="#4b3a8c" opacity="0.14" />}
      <g ref={part('root')}>
        <g transform={FIT}>
        {/* the back flippers and the far front one, behind her */}
        <g ref={part('backS')} transform="translate(66 196) rotate(72) scale(0.56)">
          <Flipper d={BACK} scales={[]} far />
        </g>
        <g ref={part('backL')} transform="translate(48 188) rotate(156)">
          <Flipper d={BACK} scales={BACK_SCALES} />
        </g>
        <g ref={part('far')} transform="translate(176 158) rotate(25) scale(0.8)">
          <Flipper d={FRONT} scales={FAR_SCALES} far />
        </g>
        {/* her neck and her cream tummy */}
        <Inked
          shape={
            <>
              <path d={NECK} fill={SKIN} />
              <path d={TUMMY_D} fill={TUMMY} />
            </>
          }
        >
          <g clipPath={`url(#${id}-neck)`}>
            <path d="M120 126H200V150C176 142 150 142 120 150Z" fill={SKIN_SHADE} opacity="0.7" />
            <path d="M134 158C148 162 164 162 180 157M130 168C146 172 162 172 176 168" {...line(1.8)} opacity="0.35" />
          </g>
          <g clipPath={`url(#${id}-tummy)`}>
            <path d="M40 200C90 216 150 204 180 172V220H40Z" fill={TUMMY_SHADE} opacity="0.75" />
            <path d="M78 190C80 196 82 202 86 208M112 186C114 193 117 199 121 204M144 176C147 182 150 187 154 192" {...line(1.8)} opacity="0.3" />
          </g>
          <path d="M44 189C84 196 128 190 167 165" {...line(2.2)} />
        </Inked>
        {/* her shell */}
        <Inked
          shape={
            <>
              <path d={RIM_D} fill={RIM} />
              <path d={DOME} fill={SHELL_DEEP} />
            </>
          }
        >
          <g clipPath={`url(#${id}-rim)`}>
            <path d="M18 172C60 184 114 172 146 150V160C116 180 62 192 18 180Z" fill={RIM_LIGHT} opacity="0.75" />
            <path d="M40 174L38 194M62 177L62 197M84 175L86 195M105 169L109 188M124 160L130 177" {...line(2)} opacity="0.55" />
          </g>
          <g clipPath={`url(#${id}-dome)`}>
            {PLATES.map((pl) => (
              <g key={pl.d}>
                <path d={pl.d} fill={SHELL} stroke={SHELL} strokeWidth="3" strokeLinejoin="round" />
                <path d={pl.inner} fill={SHELL_LIGHT} stroke={SHELL_LIGHT} strokeWidth="2.4" strokeLinejoin="round" opacity="0.8" />
                {pl.star && <path d={star(pl.star)} fill={STAR} stroke={STAR} strokeWidth="1.6" strokeLinejoin="round" />}
              </g>
            ))}
            <path d="M96 176C116 170 134 160 146 146V186H90Z" fill={SHELL_DEEP} opacity="0.35" />
            <circle cx="60" cy="140" r="1.5" fill="#fff" opacity="0.9" />
            <circle cx="102" cy="130" r="1.7" fill="#fff" opacity="0.9" />
            <circle cx="78" cy="152" r="1.3" fill="#fff" opacity="0.9" />
            <circle cx="96" cy="103" r="1.3" fill="#fff" opacity="0.9" />
            <path d="M32 138C38 124 48 114 60 108" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" opacity="0.55" />
          </g>
          <path d="M22 169C66 179 112 167 139 148" {...line(2.4)} />
        </Inked>
        {/* her big head, with its bow */}
        <g ref={part('head')}>
          <g transform="translate(-10 -17) scale(1.08)">
          <Inked shape={<path d={HEAD_D} fill={SKIN} />}>
            <g clipPath={`url(#${id}-head)`}>
              <path d={HEAD_D} fill={SKIN_SHADE} />
              <path d={HEAD_D} fill={SKIN} transform="translate(-4 -5)" />
              <ellipse cx="127" cy="110" rx="14" ry="10" fill={CHEEK} opacity="0.75" />
              <ellipse cx="225" cy="98" rx="11" ry="9" fill={CHEEK} opacity="0.75" />
              <path d="M121 106L118 112M127 105L124 112M133 105L130 112M219 94L217 100M225 93L223 100" fill="none" stroke="#F0769E" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
            </g>
            <path d="M107 70C110 56 117 45 126 38" fill="none" stroke={SKIN_LIGHT} strokeWidth="4.5" strokeLinecap="round" />
            <ellipse cx="172" cy="33" rx="10" ry="6.2" transform="rotate(8 172 33)" fill={SCALE} />
            <ellipse cx="192" cy="41" rx="7" ry="5" transform="rotate(30 192 41)" fill={SCALE} />
            <ellipse cx="179" cy="48" rx="5.4" ry="4" transform="rotate(10 179 48)" fill={SCALE} />
            <ellipse cx="206" cy="53" rx="4.4" ry="3.6" transform="rotate(48 206 53)" fill={SCALE} />
            <ellipse cx="160" cy="44" rx="4" ry="3" fill={SCALE} />
            <ellipse cx="105" cy="98" rx="2.8" ry="3.8" fill={SCALE} />
            <ellipse cx="108" cy="112" rx="2.4" ry="3" fill={SCALE} />
            {EYES.map((eye) => {
              const { rx, ry, out } = eye
              return (
                <g key={eye.id} transform={`translate(${eye.x} ${eye.y})`}>
                  <g ref={part(`eye${eye.id}`)}>
                    <path d={`M${out * rx * 0.55} ${-ry * 0.92}L${out * (rx * 0.75 + 4)} ${-ry - 6}M${out * rx * 0.86} ${-ry * 0.62}L${out * (rx + 6.5)} ${-ry * 0.9}M${out * rx} ${-ry * 0.24}L${out * (rx + 7)} ${-ry * 0.3}`} {...line(2.4)} />
                    <ellipse cy="-1.4" rx={rx + 1.8} ry={ry + 2} fill={INK} />
                    <ellipse rx={rx} ry={ry} fill="#fff" />
                    <g clipPath={`url(#${id}-eye${eye.id})`}>
                      <g ref={part(`iris${eye.id}`)}>
                        <ellipse cy="1.5" rx={rx * 0.95} ry={ry * 0.94} fill={IRIS} />
                        <ellipse cy={ry * 0.52} rx={rx * 0.66} ry={ry * 0.32} fill={IRIS_LIGHT} />
                        <ellipse cy={-ry * 0.1} rx={rx * 0.62} ry={ry * 0.62} fill={PUPIL} />
                      </g>
                      <ellipse cy={-ry * 1.02} rx={rx * 1.3} ry={ry * 0.42} fill={PUPIL} opacity="0.22" />
                    </g>
                    <circle cx={-rx * 0.34} cy={-ry * 0.4} r={rx * 0.33} fill="#fff" />
                    <circle cx={rx * 0.36} cy={ry * 0.38} r={rx * 0.15} fill="#fff" />
                  </g>
                  <g ref={part(`shut${eye.id}`)} style={{ display: 'none' }}>
                    <path d={`M${-rx} ${ry * 0.1}Q0 ${ry * 0.7} ${rx} ${ry * 0.1}`} {...line(3.2)} />
                    <path d={`M${out * rx} ${ry * 0.1}L${out * (rx + 6)} ${-ry * 0.1}M${out * rx * 0.62} ${ry * 0.4}L${out * (rx * 0.62 + 6)} ${ry * 0.62}`} {...line(2.2)} />
                  </g>
                  <g ref={part(`happy${eye.id}`)} style={{ display: 'none' }}>
                    <path d={`M${-rx} ${ry * 0.3}Q0 ${-ry * 0.95} ${rx} ${ry * 0.3}`} {...line(3.4)} />
                    <path d={`M${out * rx} ${ry * 0.3}L${out * (rx + 6.5)} ${ry * 0.12}M${out * rx * 0.78} ${-ry * 0.12}L${out * (rx * 0.78 + 6)} ${-ry * 0.42}`} {...line(2.4)} />
                  </g>
                </g>
              )
            })}
            <circle cx="185" cy="96" r="1.4" fill={INK} opacity="0.75" />
            <circle cx="194" cy="94.6" r="1.4" fill={INK} opacity="0.75" />
            <path d="M164 105C165.5 108 168 109.4 171 110C180 113.2 192 112.4 200 107.6C202.4 106 204 104 205 101.4" {...line(2.6)} />
            <path ref={part('mouth')} fill={MOUTH} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
            <g clipPath={`url(#${id}-mouth)`}>
              <ellipse ref={part('tongue')} cx="186" cy="121" rx="10" ry="6" fill={TONGUE} />
            </g>
            <g transform={`translate(${BOW_AT.x} ${BOW_AT.y}) rotate(${BOW_AT.turn})`}>
              {(['bowL', 'bowR'] as const).map((name) => (
                <g key={name} ref={part(name)} transform={name === 'bowR' ? 'scale(-1 1)' : undefined}>
                  <Inked shape={<path d={LOOP} fill={BOW} />}>
                    <path d="M-3 0C-10 6 -20 14 -31 19C-22 12 -14 6 -8 -2Z" fill={BOW_SHADE} opacity="0.7" />
                    {LOOP_DOTS.map(([x, y, r]) => (
                      <circle key={`${x} ${y}`} cx={x} cy={y} r={r} fill="#fff" />
                    ))}
                    <path d="M-6 -3C-12 -6 -18 -7 -23 -6" {...line(1.8)} opacity="0.45" />
                  </Inked>
                </g>
              ))}
              <Inked shape={<ellipse rx="7.5" ry="9" fill={BOW} />}>
                <path d="M-2.5 -6C-4 -2 -4 2 -2.5 6M2.5 -6C4 -2 4 2 2.5 6" {...line(1.6)} opacity="0.4" />
              </Inked>
            </g>
          </Inked>
          </g>
        </g>
        {/* the near front flipper, over her tummy */}
        <g ref={part('near')} transform="translate(116 172) rotate(130)">
          <Flipper d={FRONT} scales={FRONT_SCALES} light="M4 10C22 12 44 10 64 7" />
        </g>
        </g>
      </g>
    </svg>
  )
})
