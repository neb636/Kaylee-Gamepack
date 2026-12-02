// Shelly the sea turtle, drawn by hand in Australia's ink line: mint skin, a lilac shell with pink plates and a butter
// tummy. She paddles with all four flippers, blinks, watches a finger and talks in her own voice (`shelly`). On the
// reef she swims (`pose="swim"`); at Pip's party she rests on her flippers. Her sticker (assets/sticker-shelly.svg)
// is a still of this puppet.
import { forwardRef } from 'react'
import { bell, setA, setT, show, smooth, span, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { BLUSH, env, Eye, eyes, INK, Inked, line, type CritterProps } from './reef'

const SKIN = '#8FE3C8'
const SKIN_SHADE = '#5CC6A6'
const SKIN_LIGHT = '#C7F3E4'
const SHELL = '#B9A6F5'
const SHELL_SHADE = '#937EE0'
const PLATE = '#FFC4DA'
const PLATE_SHADE = '#F29CBC'
const TUMMY = '#FBEA9A'
const TUMMY_SHADE = '#ECC95C'
const MOUTH = '#8E2B3B'

const SHELL_D = 'M52 112C46 74 84 50 126 52C166 54 190 78 186 108C182 136 150 150 114 148C80 146 56 138 52 112Z'
const PLATES = ['M96 66L118 60L138 68L136 88L114 96L94 86Z', 'M146 66L164 72L174 90L164 104L144 100L140 82Z', 'M66 90L88 92L92 112L76 124L60 114Z', 'M100 102L124 100L136 116L126 132L104 134L94 118Z', 'M142 108L160 110L166 124L150 134L138 126Z', 'M70 70L88 64L90 82L72 86Z']

export const SHELLY_ACTIONS = ['wiggle', 'cheer', 'dance', 'jump', 'nod'] as const

/** Shelly. Actions: wiggle, cheer (a happy roll on the reef, a hop at the party), dance, jump, nod. Voice: shelly. */
export const Shelly = forwardRef<PuppetHandle, CritterProps & { pose?: 'swim' | 'rest' }>(function Shelly({ height = '100%', style, pose = 'rest' }, ref) {
  const swim = pose === 'swim'
  const { svg, part } = usePuppet<string>(ref, {
    voice: 'shelly',
    actions: { wiggle: 0.8, cheer: 1.3, dance: 1.6, jump: 0.8, nod: 0.6 },
    eyes: [204, 76],
    frame: (f, p) => {
      const q = f.p
      const act = f.action
      const e = act ? env(q) : 0
      const happy = (act === 'cheer' || act === 'dance') && e > 0.2
      // Paddling: slow and easy on the reef, a lazy shuffle on land, quick when she's excited.
      const beat = f.t * (swim ? 2.6 : 1.4) + e * Math.sin(f.t * 13) * 0.5
      const reach = (swim ? 1 : 0.3) + e * 0.5
      let rot = swim ? -8 + Math.sin(f.t * 1.3) * 2 : Math.sin(f.t * 1.1) * 1
      let y = swim ? Math.sin(f.t * 1.3 + 1) * 4 : 0
      let sx = 1 + Math.sin(f.t * 2) * 0.008
      let sy = 1 - Math.sin(f.t * 2) * 0.012 + f.mouth * 0.02
      let head = Math.sin(f.t * 1.5) * 3 + f.look.x * 3 + f.mouth * Math.sin(f.t * 9) * 3
      if (act === 'wiggle') rot += wobble(q, 3) * 12
      else if (act === 'cheer' && swim) {
        rot -= 360 * smooth(span(q, 0.1, 0.9))
        y -= bell(q) * 18
      } else if (act === 'cheer' || act === 'jump') {
        const crouch = bell(span(q, 0, 0.2))
        const air = bell(span(q, 0.2, 0.7))
        const land = wobble(span(q, 0.7, 1), 2)
        sx += crouch * 0.1 - air * 0.05 + land * 0.08
        sy += -crouch * 0.12 + air * 0.08 - land * 0.1
        y -= air * (act === 'cheer' ? 44 : 30)
        head -= air * 10
      } else if (act === 'dance') {
        rot += Math.sin(q * Math.PI * 6) * 9 * bell(q)
        y -= Math.abs(Math.sin(q * Math.PI * 6)) * 16 * e
        head += Math.sin(q * Math.PI * 6 + 0.6) * 8 * e
      } else if (act === 'nod') head += bell(q) * 14
      setT(p.root, `translate(0 ${y.toFixed(2)}) rotate(${rot.toFixed(2)} 124 110) translate(124 150) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(-124 -150)`)
      setT(p.head, `rotate(${head.toFixed(2)} 176 96)`)
      setT(p.farF, `translate(150 64) rotate(${(Math.sin(beat) * 20 * reach).toFixed(2)})`)
      setT(p.farB, `translate(68 110) rotate(${(Math.sin(beat + 2) * 12 * reach).toFixed(2)})`)
      setT(p.nearF, `translate(160 122) rotate(${(Math.sin(beat + 0.6) * 24 * reach + (happy ? -30 * e : 0)).toFixed(2)})`)
      setT(p.nearB, `translate(80 134) rotate(${(Math.sin(beat + 2.6) * 14 * reach).toFixed(2)})`)
      eyes(f, p, ['L', 'R'], 8, happy)
      const m = Math.max(f.mouth, happy ? 0.5 * e : 0)
      show(p.mouth, m > 0.06)
      show(p.smile, m <= 0.06)
      if (m > 0.06) setA(p.mouth, 'd', `M194 91Q205 ${(96 + m * 18).toFixed(1)} 216 90Q205 95 194 91Z`)
    },
  })
  return (
    <svg ref={svg} viewBox="0 0 260 200" aria-label="Shelly the sea turtle" style={{ height, aspectRatio: '1.3', overflow: 'visible', display: 'block', ...style }}>
      <defs>
        <clipPath id="shelly-shell">
          <path d={SHELL_D} />
        </clipPath>
        <clipPath id="shelly-head">
          <circle cx="204" cy="76" r="32" />
        </clipPath>
      </defs>
      {!swim && <ellipse cx="124" cy="190" rx="92" ry="8" fill="#4b3a8c" opacity="0.14" />}
      <g ref={part('root')}>
        {/* the far flippers and the tail, behind the shell */}
        <g ref={part('farF')} transform="translate(150 64)">
          <Inked shape={<path d="M8 8C4 -14 -12 -32 -38 -38C-40 -22 -28 -2 -8 12Z" fill={SKIN_SHADE} />} />
        </g>
        <g ref={part('farB')} transform="translate(68 110)">
          <Inked shape={<path d="M6 -8C-12 -12 -32 -4 -44 12C-26 18 -8 14 8 4Z" fill={SKIN_SHADE} />} />
        </g>
        <Inked shape={<path d="M58 118L34 128L58 136Z" fill={SKIN} />} />
        {/* her tummy peeking under the shell, then the shell */}
        <Inked
          shape={
            <>
              <path d="M56 122C62 150 92 158 122 158C156 158 184 142 188 112Z" fill={TUMMY} />
              <path d={SHELL_D} fill={SHELL} />
            </>
          }
        >
          <path d="M120 158C156 158 184 142 188 112L176 128C160 144 142 150 120 158Z" fill={TUMMY_SHADE} />
          <g clipPath="url(#shelly-shell)">
            {PLATES.map((d, i) => (
              <path key={d} d={d} fill={i % 3 === 1 ? PLATE_SHADE : PLATE} stroke={i % 3 === 1 ? PLATE_SHADE : PLATE} strokeWidth="2.5" strokeLinejoin="round" />
            ))}
            <path d="M40 132C80 150 150 150 196 116V160H40Z" fill={SHELL_SHADE} opacity="0.55" />
          </g>
          <path d="M66 86C74 70 90 60 110 58" fill="none" stroke="#DDD2FF" strokeWidth="6" strokeLinecap="round" />
          <path d="M56 122C62 138 80 146 114 148C150 150 182 136 186 108" {...line(2.4)} />
        </Inked>
        {/* her neck and head */}
        <g ref={part('head')}>
          <Inked
            shape={
              <>
                <path d="M166 86C176 74 188 68 200 68L206 100C194 102 182 106 172 112Z" fill={SKIN} />
                <circle cx="204" cy="76" r="32" fill={SKIN} />
              </>
            }
          >
            <g clipPath="url(#shelly-head)">
              <path d="M226 50C238 64 240 86 230 100C220 112 204 112 190 106C208 104 222 92 226 74C228 66 228 58 226 50Z" fill={SKIN_SHADE} opacity="0.75" />
            </g>
            <circle cx="190" cy="56" r="4" fill={SKIN_LIGHT} />
            <circle cx="202" cy="50" r="3" fill={SKIN_LIGHT} />
            <circle cx="180" cy="66" r="2.4" fill={SKIN_LIGHT} />
            <ellipse cx="184" cy="92" rx="9" ry="5.5" fill={BLUSH} opacity="0.6" />
            <ellipse cx="225" cy="88" rx="7.5" ry="5" fill={BLUSH} opacity="0.6" />
            <Eye part={part} id="L" x={194} y={78} r={8} />
            <Eye part={part} id="R" x={217} y={76} r={7.4} />
            <path ref={part('smile')} d="M195 91Q205 100 216 90" {...line(2.8)} />
            <path ref={part('mouth')} fill={MOUTH} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" style={{ display: 'none' }} />
          </Inked>
        </g>
        {/* the near flippers, in front */}
        <g ref={part('nearB')} transform="translate(80 134)">
          <Inked shape={<path d="M-8 -6C-18 8 -24 26 -18 44C-4 36 8 20 12 2Z" fill={SKIN} />}>
            <path d="M-4 0C-12 12 -15 24 -14 34" fill="none" stroke={SKIN_LIGHT} strokeWidth="4" strokeLinecap="round" />
          </Inked>
        </g>
        <g ref={part('nearF')} transform="translate(160 122)">
          <Inked shape={<path d="M-12 -10C6 12 8 46 -14 76C-30 58 -32 28 -22 0Z" fill={SKIN} />}>
            <path d="M-12 -10C6 12 8 46 -14 76C-6 52 -4 26 -8 4Z" fill={SKIN_SHADE} opacity="0.8" />
            <path d="M-18 10C-24 28 -22 46 -16 60" fill="none" stroke={SKIN_LIGHT} strokeWidth="4.5" strokeLinecap="round" />
          </Inked>
        </g>
      </g>
    </svg>
  )
})
