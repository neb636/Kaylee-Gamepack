// Shelly the sea turtle, drawn by hand in Australia's ink line after the picture of her everyone liked: a big round
// laughing head, mint skin with teal freckles, a lavender shell with mint plates round its rim, and four spotted
// flippers. She paddles, blinks, watches a finger, squeezes her eyes shut when she giggles and talks in her own voice
// (`shelly`). On the reef she swims (`pose="swim"`); at Pip's party she rests on the promenade. Her sticker
// (assets/sticker-shelly.svg) is a still of this puppet's cheer.
import { forwardRef, useId, useState } from 'react'
import { bell, setA, setT, show, smooth, span, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { env, INK, Inked, line, type CritterProps } from './reef'

const SKIN = '#A0F0D5'
const SKIN_SHADE = '#74DCBC'
const SKIN_FAR = '#8AE6C8'
const SKIN_LIGHT = '#D6FBEE'
const SPOT = '#56C2AA'
const SCUTE = '#BBA4F7'
const SCUTE_LIGHT = '#D6C8FD'
const SCUTE_DEEP = '#9F86EC'
const PLATE = '#78DFC0'
const PLATE_SHADE = '#55C8A5'
const BELLY = '#E4D9FE'
const BELLY_SHADE = '#C6B4F7'
const BAND = '#A98DF0'
const CHEEK = '#FF9DB8'
const MOUTH = '#C93A66'
const TONGUE = '#FF8FAE'

/** Her box: 276 wide, 200 tall. */
export const SHELLY_RATIO = 1.38

// The shell: the dome on top, the band round its rim and the belly plate under it.
const DOME = 'M58 98C50 60 84 24 130 23C164 22 186 42 188 70C190 94 176 112 156 118C124 128 80 126 58 98Z'
const BAND_D = 'M56 98C53 106 58 114 70 120C100 134 150 130 176 114C186 108 190 98 188 86C182 104 170 114 156 118C124 128 80 126 56 98Z'
const BELLY_D = 'M58 106C62 140 100 166 142 162C174 158 194 134 192 100C176 126 100 136 58 106Z'
/** The middle scute and the ring round it: two hexagons about the same point, turned to her tilt. */
const HEX = { x: 102, y: 71, turn: -14 }
const hex = (r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = ((HEX.turn + i * 60) * Math.PI) / 180
    return [HEX.x + Math.cos(a) * r, HEX.y + Math.sin(a) * r * 0.94] as const
  })
const poly = (pts: readonly (readonly [number, number])[]) => `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`
const MID = hex(27)
const RING = hex(44)
const RIM = hex(96)

// A flipper, drawn pointing right from its shoulder at 0,0 with its round edge on top.
const FRONT = 'M-10 -6C-4 -34 28 -58 64 -52C88 -48 108 -28 106 -10C104 0 94 4 82 3C56 0 24 14 -4 14C-15 10 -15 0 -10 -6Z'
const FRONT_SPOTS: [number, number, number, number, number][] = [[24, -17, 8.4, 5.8, -28], [45, -35, 7.4, 5.2, -14], [68, -33, 8, 5.8, 20], [48, -15, 6.4, 4.6, 4], [88, -18, 5.2, 4, 56], [66, -12, 3.6, 2.8, 0], [10, -4, 3, 2.4, 0], [30, -34, 2.6, 2.2, 0]]
const BACK = 'M-6 -8C4 -22 32 -26 50 -11C57 -5 57 4 50 8C34 14 12 13 -5 9C-11 4 -11 -3 -6 -8Z'
const BACK_SPOTS: [number, number, number, number, number][] = [[15, -6, 5, 3.6, -12], [30, -11, 4.2, 3.2, 4], [42, -3, 4.2, 3.2, 16], [26, 3, 3.2, 2.5, 0], [8, 3, 2.2, 1.8, 0]]

/** She swims uphill a little, nose first. */
const TILT = -7
/** Fits her, flippers out, inside the box. */
const FIT = 'translate(50 28) scale(0.735)'
const HEAD = { x: 207, y: 58, rx: 63, ry: 58 }
const EYE = 11.4

function Flipper({ d, spots, far, light }: { d: string; spots: [number, number, number, number, number][]; far?: boolean; light?: string }) {
  return (
    <Inked shape={<path d={d} fill={far ? SKIN_FAR : SKIN} />}>
      {light && <path d={light} fill="none" stroke={SKIN_LIGHT} strokeWidth="4" strokeLinecap="round" />}
      {spots.map(([x, y, rx, ry, turn]) => (
        <ellipse key={`${x} ${y}`} cx={x} cy={y} rx={rx} ry={ry} transform={`rotate(${turn} ${x} ${y})`} fill={SPOT} opacity={far ? 0.8 : 1} />
      ))}
    </Inked>
  )
}

/** Shelly. Actions: wiggle, cheer (a happy roll on the reef, a hop at the party), dance, jump, nod. Voice: shelly. */
export const Shelly = forwardRef<PuppetHandle, CritterProps & { pose?: 'swim' | 'rest' }>(function Shelly({ height = '100%', style, pose = 'rest' }, ref) {
  const swim = pose === 'swim'
  const id = useId().replace(/[^a-z0-9]/gi, '')
  const [phase] = useState(() => Math.random() * 6)
  const { svg, part } = usePuppet<string>(ref, {
    voice: 'shelly',
    actions: { wiggle: 0.8, cheer: 1.3, dance: 1.6, jump: 0.8, nod: 0.6 },
    eyes: [HEAD.x, HEAD.y + 4],
    frame: (f, p) => {
      const q = f.p
      const act = f.action
      const e = act ? env(q) : 0
      // Now and then she squeezes her eyes shut in a little giggle, like her picture.
      const giggle = !act && (f.t + phase) % 7.5 > 6.3
      const happy = giggle || ((act === 'cheer' || act === 'dance' || act === 'wiggle' || act === 'jump') && e > 0.2)
      // Paddling: slow and easy on the reef, a lazy shuffle on land, quick when she's excited.
      const beat = f.t * (swim ? 2.4 : 1.3) + e * Math.sin(f.t * 13) * 0.5
      const reach = (swim ? 1 : 0.3) + e * 0.6
      let rot = TILT + (swim ? Math.sin(f.t * 1.3) * 2.5 : Math.sin(f.t * 1.1) * 1)
      let y = swim ? Math.sin(f.t * 1.3 + 1) * 3 : 0
      let sx = 1 + Math.sin(f.t * 2) * 0.008
      let sy = 1 - Math.sin(f.t * 2) * 0.012 + f.mouth * 0.02
      let head = Math.sin(f.t * 1.5) * 2.5 + f.look.x * 3 + f.mouth * Math.sin(f.t * 9) * 3 + (giggle ? Math.sin(f.t * 16) * 1.6 : 0)
      if (act === 'wiggle') rot += wobble(q, 3) * 12
      else if (act === 'cheer' && swim) {
        rot -= 360 * smooth(span(q, 0.1, 0.9))
        y -= bell(q) * 14
      } else if (act === 'cheer' || act === 'jump') {
        const crouch = bell(span(q, 0, 0.2))
        const air = bell(span(q, 0.2, 0.7))
        const land = wobble(span(q, 0.7, 1), 2)
        sx += crouch * 0.1 - air * 0.05 + land * 0.08
        sy += -crouch * 0.12 + air * 0.08 - land * 0.1
        y -= air * (act === 'cheer' ? 44 : 30)
        head -= air * 8
      } else if (act === 'dance') {
        rot += Math.sin(q * Math.PI * 6) * 9 * bell(q)
        y -= Math.abs(Math.sin(q * Math.PI * 6)) * 16 * e
        head += Math.sin(q * Math.PI * 6 + 0.6) * 7 * e
      } else if (act === 'nod') head += bell(q) * 12
      setT(p.root, `translate(0 ${y.toFixed(2)}) rotate(${rot.toFixed(2)} 134 96) translate(134 196) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(-134 -196)`)
      setT(p.head, `rotate(${head.toFixed(2)} 176 96)`)
      const flap = Math.sin(beat) * 13 * reach
      setT(p.frontL, `translate(56 104) rotate(${(214 + flap + (happy ? 10 * e : 0)).toFixed(2)})`)
      setT(p.frontR, `translate(196 118) rotate(${(28 - flap - (happy ? 14 * e : 0)).toFixed(2)}) scale(1 -1)`)
      setT(p.backL, `translate(50 124) rotate(${(142 + Math.sin(beat + 2) * 11 * reach).toFixed(2)})`)
      setT(p.backM, `translate(104 160) rotate(${(116 + Math.sin(beat + 2.7) * 11 * reach).toFixed(2)}) scale(1 -1)`)
      for (const side of ['L', 'R']) {
        const shut = !happy && f.blink < 0.4
        show(p[`eye${side}`], !happy && !shut)
        show(p[`shut${side}`], shut)
        show(p[`happy${side}`], happy)
        setT(p[`eye${side}`], `scale(1 ${(0.2 + 0.8 * f.blink).toFixed(3)})`)
        setT(p[`shine${side}`], `translate(${(f.look.x * EYE * 0.2).toFixed(2)} ${(f.look.y * EYE * 0.2).toFixed(2)})`)
      }
      // Her mouth is always a little open in a smile; it opens with her voice and wide when she laughs.
      const open = 12 + (f.talking ? -5 + f.mouth * 13 : 0) + (happy ? (giggle ? 3 + Math.sin(f.t * 16) * 1.5 : 6 * e) : 0)
      const d = `M-17 0Q0 3.5 17 0C17 ${(open * 0.72).toFixed(1)} 9 ${open.toFixed(1)} 0 ${open.toFixed(1)}C-9 ${open.toFixed(1)} -17 ${(open * 0.72).toFixed(1)} -17 0Z`
      setA(p.mouth, 'd', d)
      setA(p.mouthClip, 'd', d)
      setA(p.tongue, 'cy', (open + 1.5).toFixed(1))
    },
  })
  const face = `translate(${HEAD.x} ${HEAD.y}) rotate(5)`
  return (
    <svg ref={svg} viewBox="0 0 276 200" aria-label="Shelly the sea turtle" style={{ height, aspectRatio: `${SHELLY_RATIO}`, overflow: 'visible', display: 'block', ...style }}>
      <defs>
        <clipPath id={`${id}-dome`}>
          <path d={DOME} />
        </clipPath>
        <clipPath id={`${id}-belly`}>
          <path d={BELLY_D} />
        </clipPath>
        <clipPath id={`${id}-head`}>
          <ellipse rx={HEAD.rx} ry={HEAD.ry} />
        </clipPath>
        <clipPath id={`${id}-mouth`}>
          <path ref={part('mouthClip')} />
        </clipPath>
      </defs>
      {!swim && <ellipse cx="140" cy="194" rx="84" ry="6" fill="#4b3a8c" opacity="0.14" />}
      <g ref={part('root')}>
        <g transform={FIT}>
        {/* the far flippers, behind the shell */}
        <g ref={part('frontR')} transform="translate(196 118) rotate(28) scale(1 -1)">
          <Flipper d={FRONT} spots={FRONT_SPOTS} far />
        </g>
        <g ref={part('backL')} transform="translate(50 124) rotate(142)">
          <Flipper d={BACK} spots={BACK_SPOTS} far />
        </g>
        <g ref={part('backM')} transform="translate(104 160) rotate(116) scale(1 -1)">
          <Flipper d={BACK} spots={BACK_SPOTS} />
        </g>
        {/* the shell */}
        <g transform="translate(-14 -11) scale(1.12)">
        <Inked
          shape={
            <>
              <path d={BELLY_D} fill={BELLY} />
              <path d={BAND_D} fill={BAND} />
              <path d={DOME} fill={PLATE} />
            </>
          }
        >
          <g clipPath={`url(#${id}-belly)`}>
            <path d="M118 166C158 166 192 146 196 100L186 120C170 144 148 156 118 166Z" fill={BELLY_SHADE} />
            <path d="M74 132C102 152 152 150 186 124M104 132C104 142 108 152 114 160M146 132C148 142 150 150 154 158" {...line(1.8)} opacity="0.32" />
          </g>
          <path d="M56 98C53 106 58 114 70 120C100 134 150 130 176 114C186 108 190 98 188 86" {...line(2.4)} />
          <g clipPath={`url(#${id}-dome)`}>
            <path d={poly(RING)} fill={SCUTE_LIGHT} />
            <path d={poly(MID)} fill={SCUTE} />
            <path d="M40 110C80 136 150 132 196 96V140H40Z" fill={PLATE_SHADE} opacity="0.5" />
            <path d={`M${MID[2][0]} ${MID[2][1]}L${MID[1][0]} ${MID[1][1]}L${MID[0][0]} ${MID[0][1]}L${MID[5][0] + 4} ${MID[5][1] + 6}L${MID[1][0] - 4} ${MID[1][1] - 7}Z`} fill={SCUTE_DEEP} opacity="0.4" />
            <path d="M64 62C70 50 80 41 92 36" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.6" />
            <path d={`M${MID[3][0] + 5} ${MID[3][1] - 1}L${MID[4][0] + 3} ${MID[4][1] + 5}`} fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" opacity="0.55" />
            {RING.map(([x, y], i) => (
              <path key={i} d={`M${x.toFixed(1)} ${y.toFixed(1)}L${RIM[i][0].toFixed(1)} ${RIM[i][1].toFixed(1)}`} {...line(2.4)} />
            ))}
            <path d={poly(RING)} {...line(2.4)} />
            <path d={poly(MID)} {...line(2.4)} />
          </g>
          <g clipPath={`url(#${id}-dome)`}>
            <ellipse cx={(HEAD.x + 14) / 1.12 - 6} cy={(HEAD.y + 11) / 1.12 + 6} rx={HEAD.rx / 1.12} ry={HEAD.ry / 1.12} fill="#3D2C78" opacity="0.16" />
          </g>
          <path d="M58 98C80 126 124 128 156 118C170 114 182 104 188 86" {...line(2.4)} />
        </Inked>
        </g>
        {/* her big round head */}
        <g ref={part('head')}>
          <g transform={face}>
            <Inked shape={<ellipse rx={HEAD.rx} ry={HEAD.ry} fill={SKIN} />}>
              <g clipPath={`url(#${id}-head)`}>
                <ellipse rx={HEAD.rx} ry={HEAD.ry} fill={SKIN_SHADE} />
                <ellipse cx="-4" cy="-4.5" rx={HEAD.rx} ry={HEAD.ry} fill={SKIN} />
              </g>
              <path d="M-49 -20C-45 -32 -36 -42 -24 -48" fill="none" stroke={SKIN_LIGHT} strokeWidth="6" strokeLinecap="round" />
              <ellipse cx="13" cy="-44" rx="8" ry="5.4" transform="rotate(12 13 -44)" fill={SPOT} />
              <ellipse cx="32" cy="-36" rx="5.6" ry="4.2" transform="rotate(32 32 -36)" fill={SPOT} />
              <ellipse cx="21" cy="-31" rx="3.4" ry="2.8" fill={SPOT} />
              <ellipse cx="40" cy="-24" rx="2.6" ry="2.2" fill={SPOT} />
              <ellipse cx="-44" cy="21" rx="11" ry="7.6" fill={CHEEK} opacity="0.9" />
              <ellipse cx="44" cy="21" rx="11" ry="7.6" fill={CHEEK} opacity="0.9" />
              {(['L', 'R'] as const).map((side) => {
                const out = side === 'L' ? -1 : 1
                return (
                  <g key={side} transform={`translate(${out * 30} 5)`}>
                    <g ref={part(`eye${side}`)}>
                      <path d={`M${out * EYE * 0.62} ${-EYE * 0.8}L${out * EYE * 1.12} ${-EYE * 1.28}M${out * EYE * 0.86} ${-EYE * 0.42}L${out * EYE * 1.42} ${-EYE * 0.74}`} {...line(2.4)} />
                      <ellipse rx={EYE * 0.88} ry={EYE} fill={INK} />
                      <g ref={part(`shine${side}`)}>
                        <circle cx={-EYE * 0.26} cy={-EYE * 0.36} r={EYE * 0.36} fill="#fff" />
                        <circle cx={EYE * 0.34} cy={EYE * 0.38} r={EYE * 0.17} fill="#fff" />
                      </g>
                    </g>
                    <g ref={part(`shut${side}`)} style={{ display: 'none' }}>
                      <path d={`M${-EYE * 0.95} ${EYE * 0.1}Q0 ${EYE * 0.75} ${EYE * 0.95} ${EYE * 0.1}`} {...line(3.2)} />
                      <path d={`M${out * EYE * 0.95} ${EYE * 0.1}L${out * EYE * 1.5} ${-EYE * 0.1}M${out * EYE * 0.6} ${EYE * 0.42}L${out * EYE * 1.1} ${EYE * 0.6}`} {...line(2.2)} />
                    </g>
                    <g ref={part(`happy${side}`)} style={{ display: 'none' }}>
                      <path d={`M${-EYE * 1.1} ${EYE * 0.45}Q0 ${-EYE * 1.25} ${EYE * 1.1} ${EYE * 0.45}`} {...line(3.4)} />
                      <path d={`M${out * EYE * 1.1} ${EYE * 0.45}L${out * EYE * 1.7} ${EYE * 0.2}M${out * EYE * 0.86} ${-EYE * 0.12}L${out * EYE * 1.42} ${-EYE * 0.5}`} {...line(2.4)} />
                    </g>
                  </g>
                )
              })}
              <circle cx="-4.5" cy="15" r="1.5" fill={INK} opacity="0.8" />
              <circle cx="4.5" cy="15" r="1.5" fill={INK} opacity="0.8" />
              <g transform="translate(0 24) scale(1.12)">
                <path ref={part('mouth')} fill={MOUTH} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
                <g clipPath={`url(#${id}-mouth)`}>
                  <ellipse ref={part('tongue')} cx="1" cy="13" rx="10" ry="6.5" fill={TONGUE} />
                </g>
              </g>
            </Inked>
          </g>
        </g>
        {/* the near front flipper, over the shell */}
        <g ref={part('frontL')} transform="translate(56 104) rotate(214)">
          <Flipper d={FRONT} spots={FRONT_SPOTS} light="M8 8C28 6 48 -3 72 -4" />
        </g>
        </g>
      </g>
    </svg>
  )
})
