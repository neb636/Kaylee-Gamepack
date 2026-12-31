// Shelly the sea turtle, drawn by hand in the flat look (no outline: a base, a cool shade and a light on every
// part): a baby turtle seen three-quarters on, with a big head on a soft neck, big dark eyes with lashes (the same
// eyes as Koko, Pip and Sparkle), a pink spotty bow, a purple shell with gold stars on its plates, a cream tummy and
// pointed flippers with a mosaic of scales. She paddles, blinks, watches a finger, squeezes her eyes shut when she's
// happy and talks in her own voice (`shelly`). On the reef she swims (`pose="swim"`); at Pip's party she rests on
// the promenade. Her sticker (assets/sticker-shelly.svg) is a still of this puppet.
import { forwardRef, useId, useMemo, type ReactNode } from 'react'
import { bell, setA, setT, show, smooth, span, spring, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { env, INK, line, type CritterProps } from './reef'

const SKIN = '#96E4CB'
const SKIN_SHADE = '#6BCDB1'
const SKIN_FAR = '#74D0B5'
const SKIN_LIGHT = '#B9F1DE'
const SKIN_DEEP = '#4CB195'
const SCALE = '#56BEA3'
const SCALE_SHADE = '#3FA68B'
const SHELL = '#A98DEC'
const SHELL_LIGHT = '#C2ABF7'
const SHELL_DEEP = '#7F62D2'
const SHELL_SHADE = '#9275DF'
const RIM = '#9E82E8'
const RIM_LIGHT = '#BBA3F5'
const RIM_SHADE = '#8769D6'
const GLINT = '#DDD0FF'
const STAR = '#FFE37E'
const TUMMY = '#FCEFC6'
const TUMMY_SHADE = '#F0CE93'
const TUMMY_DEEP = '#DDB175'
const BOW = '#FF9CC6'
const BOW_LIGHT = '#FFBBD8'
const BOW_SHADE = '#F36FA4'
const BOW_DEEP = '#DB5089'
const CHEEK = '#FFADC3'
const MOUTH = '#B8325F'
const TONGUE = '#FF8FAE'

/** Fits her, bow and flipper tips and all, inside the box. */
const FIT = 'translate(12 22) scale(0.84)'
/** Her box is square: 240 by 240. */
export const SHELLY_RATIO = 1

// The shell: the dome, and the rim of little plates round its foot.
const DOME = 'M22 170C20 144 36 116 62 103C90 90 122 100 136 127C140 135 141 143 139 149C112 167 66 179 22 170Z'
const RIM_D = 'M22 168C14 172 13 184 22 189C66 199 118 186 143 163C148 158 147 150 139 147C112 167 66 179 22 168Z'
/** The seams between the dome's plates: three big plates across its face and a row along its top. */
const SEAMS = 'M38 111L65 123L83 110L106 115L122 102M83 110L82 90M65 123L66 178M106 115L118 162'
/** Each plate's lighter middle, some with a star. */
const PLATES: { d: string; star?: [number, number, number] }[] = [
  { d: 'M36 158C37 148 42 137 50 130L56 133L57 162C50 162 43 161 36 158Z', star: [46, 148, 5.4] },
  { d: 'M77 160L75 129L86 121L99 124L104 149C96 154 87 158 77 160Z', star: [89, 141, 7.4] },
  { d: 'M122 143L117 122L122 120C127 125 130 131 131 138C131 140 130 141 129 142Z' },
  { d: 'M60 113C65 109 70 106 75 105L75 107L65 115Z' },
  { d: 'M91 103C97 103 102 104 107 106L102 109L91 106Z' },
]
/** The dome's shade: its foot, and the side her head leans over. */
const DOME_SHADE = 'M14 160C46 171 90 168 104 144C111 131 108 112 99 90H156V196H14Z'
const star = ([x, y, r]: [number, number, number]) =>
  `M${Array.from({ length: 10 }, (_, i) => {
    const a = (-90 + i * 36 - 12) * (Math.PI / 180)
    const k = i % 2 ? r * 0.46 : r
    return `${(x + Math.cos(a) * k).toFixed(1)} ${(y + Math.sin(a) * k).toFixed(1)}`
  }).join('L')}Z`
/** Her tummy plate, like the hull of a little boat under the rim. */
const TUMMY_D = 'M44 189C60 208 126 212 174 174C177 169 173 163 167 165C128 190 84 196 44 189Z'
const NECK = 'M126 132C128 150 124 166 116 180L160 177C173 173 182 158 190 134Z'

// A flipper, drawn pointing right from its shoulder at 0,0 with its round leading edge on top and a pointed tip.
const FRONT = 'M-10 -6C0 -27 34 -35 60 -25C75 -18 84 -7 88 2.4C89.6 6 87.6 7.2 84.6 7.7C68 10 50 13 28 15C12 16 -2 13 -9 6C-12 2 -12 -3 -10 -6Z'
type Patch = [x: number, y: number, rx: number, ry: number, turn: number]
const FRONT_SCALES: Patch[] = [[17, -15, 7, 5, -30], [33, -22, 7.6, 5.2, -10], [50, -20, 7.6, 5.2, 12], [65, -12, 6.6, 4.8, 30], [77, -2, 5, 3.6, 40], [25, -4, 6.2, 4.4, -8], [41, -8, 6.6, 4.4, 4], [56, -3, 5.8, 4, 16], [11, -3, 4, 3.2, 0], [35, 6, 5, 3, 0], [49, 6, 4.2, 2.8, 6], [21, 7, 3.8, 2.6, 0], [66, 4, 3.4, 2.4, 14]]
const FAR_SCALES: Patch[] = [[20, -16, 6, 4.2, -26], [36, -22, 6.4, 4.4, -6], [52, -19, 6.2, 4.2, 14], [66, -11, 5, 3.6, 30]]
const BACK = 'M-6 -8C6 -19 30 -21 44 -11C51 -6 55.4 0 54 4.6C53 8 49.6 8.6 46 9.4C34 12.4 14 12 -4 9C-10 5 -10 -3 -6 -8Z'
const BACK_SCALES: Patch[] = [[13, -7, 5.2, 3.8, -18], [27, -11, 5.4, 3.8, 0], [39, -5, 4.8, 3.6, 20], [22, 1, 4.4, 3, 0], [36, 4, 3.4, 2.4, 8], [9, 2, 3, 2.4, 0]]

/** A flipper: the whole shape in shade, then the same shape nudged off the shaded side (`lit`) in its base tone, so the
 *  scales darken where the shade crosses them. */
function Flipper({ id, d, scales, far, lit, children }: { id: string; d: string; scales: Patch[]; far?: boolean; lit: string; children?: ReactNode }) {
  const patches = (fill: string) =>
    scales.map(([x, y, rx, ry, turn]) => <ellipse key={`${x} ${y}`} cx={x} cy={y} rx={rx} ry={ry} transform={`rotate(${turn} ${x} ${y})`} fill={fill} />)
  return (
    <>
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <clipPath id={`${id}-lit`}>
        <path d={d} transform={lit} />
      </clipPath>
      <path d={d} fill={far ? SKIN_DEEP : SKIN_SHADE} />
      <g clipPath={`url(#${id})`}>
        {patches(SCALE_SHADE)}
        <g clipPath={`url(#${id}-lit)`}>
          <path d={d} fill={far ? SKIN_FAR : SKIN} />
          {patches(SCALE)}
        </g>
        {children}
      </g>
    </>
  )
}

// Her head, turned a little toward us: the near eye is rounder and bigger than the far one. The eyes are the app's
// own: a dark oval with two white lights and lashes at the outer corner.
const HEAD_D = 'M160 22C198 20 228 46 231 84C233 106 224 126 208 138C196 147 180 152 164 151C140 150 116 142 105 122C98 110 97 96 99 84C104 46 126 23 160 22Z'
const EYES = [
  { id: 'L', x: 140, y: 87, rx: 15, ry: 18.5, out: -1 },
  { id: 'R', x: 211, y: 77, rx: 11, ry: 17, out: 1 },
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
        setT(p[`shine${eye.id}`], `translate(${(f.look.x * eye.rx * 0.2).toFixed(2)} ${(f.look.y * eye.ry * 0.16).toFixed(2)})`)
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
        <clipPath id={`${id}-domeShade`}>
          <path d={DOME_SHADE} />
        </clipPath>
        <clipPath id={`${id}-neck`}>
          <path d={NECK} />
        </clipPath>
        <clipPath id={`${id}-head`}>
          <path d={HEAD_D} />
        </clipPath>
        <clipPath id={`${id}-loop`}>
          <path d={LOOP} />
        </clipPath>
        <clipPath id={`${id}-mouth`}>
          <path ref={part('mouthClip')} />
        </clipPath>
      </defs>
      {!swim && <ellipse cx="116" cy="236" rx="84" ry="6" fill="#4b3a8c" opacity="0.14" />}
      <g ref={part('root')}>
        <g transform={FIT}>
        {/* the back flippers and the far front one, behind her */}
        <g ref={part('backS')} transform="translate(66 196) rotate(72) scale(0.56)">
          <Flipper id={`${id}-backS`} d={BACK} scales={[]} far lit="translate(9 5)" />
        </g>
        <g ref={part('backL')} transform="translate(48 188) rotate(156)">
          <Flipper id={`${id}-backL`} d={BACK} scales={BACK_SCALES} lit="translate(1 5)" />
        </g>
        <g ref={part('far')} transform="translate(176 158) rotate(25) scale(0.8)">
          <Flipper id={`${id}-far`} d={FRONT} scales={FAR_SCALES} far lit="translate(-1 -5)">
            {/* the shade of her head over its root */}
            <path d="M-16 -40H20C31 -26 25 4 6 22H-16Z" fill={SKIN_DEEP} />
          </Flipper>
        </g>
        {/* her neck, in the shade of her chin, and her cream tummy */}
        <path d={NECK} fill={SKIN_SHADE} />
        <g clipPath={`url(#${id}-neck)`}>
          <path d="M110 120H200V141C184 153 152 158 118 155Z" fill={SKIN_DEEP} />
          <path d="M132 168C146 171 160 170 176 163" {...line(1.8, SKIN_DEEP)} />
        </g>
        <path d={TUMMY_D} fill={TUMMY} />
        <g clipPath={`url(#${id}-tummy)`}>
          <path d="M40 186C64 206 126 206 180 168V220H40Z" fill={TUMMY_SHADE} />
          <path d="M40 180C84 194 122 188 150 162L154 168C130 194 84 202 40 190Z" fill={TUMMY_SHADE} />
          <path d="M78 190C80 196 82 202 86 208M112 186C114 193 117 199 121 204M144 176C147 182 150 187 154 192" {...line(1.8, TUMMY_DEEP)} />
        </g>
        {/* her shell: the rim, then the dome with its plates */}
        <path d={RIM_D} fill={RIM} />
        <g clipPath={`url(#${id}-rim)`}>
          <path d="M10 187C66 197 116 185 150 157V204H10Z" fill={RIM_SHADE} />
          <path d="M10 172C60 184 114 172 150 142V150C116 179 62 190 10 179Z" fill={RIM_LIGHT} />
          <path d="M10 166C60 181 114 169 150 138V142C116 172 62 183 10 170Z" fill={SHELL_DEEP} />
          <path d="M40 174L38 196M62 177L62 199M84 175L86 197M105 169L109 190M124 160L130 179" {...line(2, SHELL_DEEP)} />
        </g>
        <path d={DOME} fill={SHELL} />
        <g clipPath={`url(#${id}-dome)`}>
          {PLATES.map((pl) => (
            <path key={pl.d} d={pl.d} fill={SHELL_LIGHT} stroke={SHELL_LIGHT} strokeWidth="2.4" strokeLinejoin="round" />
          ))}
          <g clipPath={`url(#${id}-domeShade)`}>
            <path d={DOME} fill={SHELL_SHADE} />
            {PLATES.map((pl) => (
              <path key={pl.d} d={pl.d} fill={SHELL} stroke={SHELL} strokeWidth="2.4" strokeLinejoin="round" />
            ))}
          </g>
          <path d={SEAMS} {...line(3.6, SHELL_DEEP)} />
          {PLATES.map((pl) => pl.star && <path key={pl.d} d={star(pl.star)} fill={STAR} stroke={STAR} strokeWidth="1.6" strokeLinejoin="round" />)}
          <circle cx="60" cy="140" r="1.5" fill="#fff" />
          <circle cx="102" cy="130" r="1.7" fill="#fff" />
          <circle cx="78" cy="152" r="1.3" fill="#fff" />
          <circle cx="96" cy="103" r="1.3" fill="#fff" />
          <path d="M31 139C36 125 46 114 59 107.5" {...line(3.4, GLINT)} />
        </g>
        {/* her big head, with its bow */}
        <g ref={part('head')}>
          <g transform="translate(-10 -17) scale(1.08)">
            <path d={HEAD_D} fill={SKIN_SHADE} />
            <g clipPath={`url(#${id}-head)`}>
              <path d={HEAD_D} fill={SKIN} transform="translate(-7 -8)" />
              <path d="M96 100C90 48 124 16 168 20C134 27 107 52 104 82C103 89 100 96 96 100Z" fill={SKIN_LIGHT} />
              {/* the bow's shade on her head */}
              <path d="M100 66C116 72 130 62 134 50C146 54 162 50 166 36L150 14L96 40Z" fill={SKIN_SHADE} />
              <ellipse cx="127" cy="110" rx="14" ry="10" fill={CHEEK} />
              <ellipse cx="225" cy="98" rx="11" ry="9" fill={CHEEK} />
              <path d="M121 106L118 112M127 105L124 112M133 105L130 112M219 94L217 100M225 93L223 100" {...line(1.6, '#F27FA5')} />
            </g>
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
                    <path d={`M${out * rx * 0.55} ${-ry * 0.86}L${out * (rx * 0.7 + 5)} ${-ry - 5}M${out * rx * 0.88} ${-ry * 0.5}L${out * (rx + 7)} ${-ry * 0.74}`} {...line(2.6)} />
                    <ellipse rx={rx} ry={ry} fill={INK} />
                    <g ref={part(`shine${eye.id}`)}>
                      <circle cx={-rx * 0.26} cy={-ry * 0.32} r={rx * 0.35} fill="#fff" />
                      <circle cx={rx * 0.32} cy={ry * 0.26} r={rx * 0.15} fill="#fff" />
                    </g>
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
            <path ref={part('mouth')} fill={MOUTH} />
            <g clipPath={`url(#${id}-mouth)`}>
              <ellipse ref={part('tongue')} cx="186" cy="121" rx="10" ry="6" fill={TONGUE} />
            </g>
            <path d="M164 105C165.5 108 168 109.4 171 110C180 113.2 192 112.4 200 107.6C202.4 106 204 104 205 101.4" {...line(2.6)} />
            <g transform={`translate(${BOW_AT.x} ${BOW_AT.y}) rotate(${BOW_AT.turn})`}>
              {(['bowL', 'bowR'] as const).map((name) => (
                <g key={name} ref={part(name)} transform={name === 'bowR' ? 'scale(-1 1)' : undefined}>
                  <path d={LOOP} fill={BOW} />
                  <g clipPath={`url(#${id}-loop)`}>
                    <path d="M-44 -2C-44 -16 -36 -22 -26 -19C-34 -15 -38 -8 -38 4Z" fill={BOW_LIGHT} />
                    <path d="M2 -12C-10 4 -26 12 -46 9V26H4Z" fill={BOW_SHADE} />
                    {LOOP_DOTS.map(([x, y, r]) => (
                      <circle key={`${x} ${y}`} cx={x} cy={y} r={r} fill={y > 8 ? '#FFD9E8' : '#fff'} />
                    ))}
                    <path d="M-6 -3C-12 -6 -18 -7 -23 -6" {...line(1.8, BOW_DEEP)} />
                  </g>
                </g>
              ))}
              <ellipse rx="7.5" ry="9" fill={BOW_DEEP} />
              <ellipse cx="-0.9" cy="-1.1" rx="6.4" ry="7.7" fill={BOW} />
              <path d="M-2.5 -6C-4 -2 -4 2 -2.5 5M2 -6C3.4 -2 3.4 2 2 5" {...line(1.6, BOW_SHADE)} />
            </g>
          </g>
        </g>
        {/* the near front flipper, over her tummy */}
        <g ref={part('near')} transform="translate(116 172) rotate(130)">
          <Flipper id={`${id}-near`} d={FRONT} scales={FRONT_SCALES} lit="translate(-1 6)">
            <path d="M0 9.6C20 13.4 46 11 68 7.4C46 15 20 18 0 13Z" fill={SKIN_LIGHT} />
          </Flipper>
        </g>
        </g>
      </g>
    </svg>
  )
})
