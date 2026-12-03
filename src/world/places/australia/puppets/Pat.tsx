// Pat the platypus, the Beach Postcard's sticker and a party guest: a puppet drawn by hand in Australia's dark ink
// line, like the reef critters (reef.tsx) and lit like them from the top left. A round brown body with a cream belly, a big rounded grey bill, a flat
// paddle tail and webbed feet. She breathes, blinks, watches a finger and opens her bill when she talks (voice: pat).
// Actions: wiggle (a tail slap), cheer (a little hop with her front feet up), dance (a waddle side to side), nod.
import { forwardRef } from 'react'
import { bell, setT, smooth, span, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { BLUSH, env, Eye, eyes, INK, Inked, type CritterProps } from './reef'

const PAT = {
  base: '#B97C52',
  shade: '#975D3B',
  light: '#DAA27A',
  belly: '#FDE6C8',
  bellyShade: '#F1CDA4',
  tail: '#8F5838',
  tailLight: '#AE7550',
  bill: '#6F7691',
  billShade: '#575D77',
  billLight: '#979EB8',
  mouth: '#B8323F',
  tongue: '#FF8FA8',
}

/** Her ink line: finer than the reef critters', since she stands at the party beside Pip, Koko and Mama, who are
 *  drawn bigger in their boxes. */
const LINE_W = 2

/** The viewBox is 200 wide and 160 tall (she is long and low); her feet stand on y = 150. */
export const PAT_RATIO = 200 / 160

const BODY = 'M50 118C48 88 72 70 102 70C132 70 156 88 156 116C156 138 134 146 102 146C70 146 52 140 50 118Z'
const HEAD = 'M88 64C88 40 106 26 128 26C150 26 168 40 168 62C168 86 152 100 128 100C104 100 88 88 88 64Z'
const BILL = 'M118 80C118 71 132 67 150 68C168 69 190 70 195 79C199 88 188 92 173 91C156 90 134 93 124 90C119 88 118 84 118 80Z'
const JAW = 'M122 89C138 93 158 93 172 92C179 92 181 97 176 100C166 105 142 105 130 101C124 99 121 94 122 89Z'
const MOUTH = 'M120 87C140 90 166 91 186 89C184 101 168 109 148 108C134 107 124 100 120 87Z'
const TAIL = 'M8 -9C-6 -17 -28 -21 -44 -17C-60 -12 -62 6 -48 13C-34 19 -10 15 8 9Z'
const LEG = 'M-12 -20C-12 -27 12 -27 12 -20L11 -6L-11 -6Z'
const FOOT = 'M-8 -10C-17 -8 -23 -2 -21 3C-17 7 -12 3 -8 5C-3 8 2 8 7 5C11 3 16 7 20 3C22 -2 16 -8 7 -10Z'

const about = (x: number, y: number, t: string) => `translate(${x} ${y}) ${t} translate(${-x} ${-y})`

/** Pat the platypus. Actions: wiggle (tail slap), cheer (hop, front feet up), dance (waddle), nod. Voice: pat. */
export const Pat = forwardRef<PuppetHandle, CritterProps>(function Pat({ height = '100%', style }, ref) {
  const { svg, part } = usePuppet<string>(ref, {
    voice: 'pat',
    actions: { wiggle: 1, cheer: 1.2, dance: 1.4, nod: 0.6 },
    eyes: [130, 58],
    frame: (f, p) => {
      const a = f.action
      const e = a ? env(f.p) : 0
      const breath = Math.sin(f.t * 2.1)

      // A hop for cheer: crouch, up, a squashy landing.
      const crouch = a === 'cheer' ? bell(span(f.p, 0, 0.22)) : 0
      const air = a === 'cheer' ? bell(span(f.p, 0.22, 0.72)) : 0
      const land = a === 'cheer' ? wobble(span(f.p, 0.72, 1), 2) : 0
      // The waddle: side to side, a foot lifting on each step.
      const step = a === 'dance' ? Math.sin(f.p * Math.PI * 6) * bell(f.p) : 0
      // The tail slap: up, a hard smack down, a jelly settle.
      // (Positive turns the tail up, it points left.)
      const slap = a !== 'wiggle' ? 0 : f.p < 0.4 ? 34 * smooth(span(f.p, 0, 0.4)) : f.p < 0.48 ? 34 - 70 * smooth(span(f.p, 0.4, 0.48)) : -36 * wobble(span(f.p, 0.48, 1), 2)
      const smack = a === 'wiggle' ? bell(span(f.p, 0.44, 0.62)) : 0

      const sx = 1 + breath * 0.012 + crouch * 0.08 - air * 0.05 + land * 0.06 + smack * 0.05
      const sy = 1 - breath * 0.016 - crouch * 0.1 + air * 0.08 - land * 0.07 - smack * 0.06
      setT(p.root, `translate(${(step * 7).toFixed(2)} ${(-air * 34 - Math.abs(step) * 5).toFixed(2)}) ${about(102, 150, `rotate(${(step * 7).toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`)}`)
      setT(p.shadow, `translate(102 150) scale(${(1 - air * 0.35).toFixed(3)})`)

      // Talking bobs the head a little with each sound; nod dips it.
      const nod = a === 'nod' ? Math.sin(span(f.p, 0, 1) * Math.PI * 2) * 9 * bell(f.p) : 0
      const tilt = Math.sin(f.t * 1.3) * 2 + f.look.x * 3 + Math.sin(f.t * 9) * f.mouth * 2.5 + nod + (a === 'dance' ? -step * 6 : 0) - air * 4
      setT(p.head, about(124, 98, `translate(0 ${(crouch * 3 - f.mouth * 1.5).toFixed(2)}) rotate(${tilt.toFixed(2)})`))

      // Her bill rests a little open in a smile, opens with her voice, and wide when she cheers.
      const m = Math.min(1, Math.max(0.42, f.mouth * 1.15, a === 'cheer' ? e * 0.7 : 0, a === 'dance' ? e * 0.35 : 0))
      setT(p.jaw, about(122, 90, `rotate(${(m * 22).toFixed(2)})`))

      // Tail: a lazy sway, a wag in the dance, the slap.
      const tail = 16 + Math.sin(f.t * 1.6) * 4 + slap + (a === 'dance' ? Math.sin(f.p * Math.PI * 12) * 14 * bell(f.p) : 0) - air * 14
      setT(p.tail, `translate(58 120) rotate(${tail.toFixed(2)})`)

      // Feet: front feet up for cheer, steps in the dance.
      const lift = a === 'cheer' ? e : 0
      const up = (s: number) => Math.max(0, s) * 8
      setT(p.legFN, `translate(132 150) ${about(0, -20, `rotate(${(-lift * 70).toFixed(2)})`)} translate(0 ${(-up(-step)).toFixed(2)})`)
      setT(p.legFF, `translate(152 146) ${about(0, -20, `rotate(${(-lift * 60).toFixed(2)})`)} translate(0 ${(-up(step)).toFixed(2)})`)
      setT(p.legBN, `translate(72 150) translate(0 ${(-up(step)).toFixed(2)})`)

      eyes(f, p, ['L', 'R'], 8.5, (a === 'cheer' || a === 'dance') && e > 0.2)
    },
  })

  const leg = (name: string, x: number, y: number, far: boolean) => (
    <g ref={part(name)} transform={`translate(${x} ${y})`}>
      <Inked
        width={LINE_W}
        shape={
          <>
            <path d={LEG} fill={far ? PAT.shade : PAT.base} />
            <path d={FOOT} fill={far ? PAT.billShade : PAT.bill} />
          </>
        }
      >
        {!far && <path d="M-7 -20C-7 -16 -7 -12 -7 -9" fill="none" stroke={PAT.light} strokeWidth="3" strokeLinecap="round" opacity="0.8" />}
        <path d="M-7 -2L-10 3M6 -2L9 3" fill="none" stroke={far ? PAT.bill : PAT.billLight} strokeWidth="2.2" strokeLinecap="round" />
      </Inked>
    </g>
  )

  return (
    <svg ref={svg} viewBox="0 0 200 160" role="img" aria-label="Pat" style={{ height, aspectRatio: `${PAT_RATIO}`, overflow: 'visible', display: 'block', ...style }}>
      <defs>
        <clipPath id="pat-body">
          <path d={BODY} />
        </clipPath>
        <clipPath id="pat-head">
          <path d={HEAD} />
        </clipPath>
      </defs>
      <ellipse ref={part('shadow')} rx="66" ry="6" fill="#4b3a8c" opacity="0.14" transform="translate(102 150)" />
      <g ref={part('root')}>
        <g ref={part('tail')} transform="translate(58 120) rotate(16)">
          <Inked width={LINE_W} shape={<path d={TAIL} fill={PAT.tail} />}>
            <path d="M-6 -6C-20 -10 -36 -11 -46 -6C-52 -2 -50 4 -44 6C-30 8 -14 4 -6 -6Z" fill={PAT.tailLight} opacity="0.75" />
          </Inked>
        </g>
        {leg('legFF', 152, 146, true)}
        <Inked width={LINE_W} shape={<path d={BODY} fill={PAT.base} />}>
          <g clipPath="url(#pat-body)">
            <path d="M40 124C60 146 134 150 166 112V160H40Z" fill={PAT.shade} opacity="0.55" />
            <ellipse cx="114" cy="128" rx="36" ry="24" fill={PAT.belly} />
            <path d="M148 118C144 136 128 150 104 152H150Z" fill={PAT.bellyShade} opacity="0.7" />
          </g>
          <path d="M60 100C66 86 78 78 92 75" fill="none" stroke={PAT.light} strokeWidth="5" strokeLinecap="round" />
        </Inked>
        {leg('legBN', 72, 150, false)}
        {leg('legFN', 132, 150, false)}
        <g ref={part('head')}>
          <Inked width={LINE_W} shape={<path d={HEAD} fill={PAT.base} />}>
            <g clipPath="url(#pat-head)">
              <path d="M150 34C164 44 170 60 168 72C164 92 148 102 124 100C148 92 160 76 160 58C160 48 156 40 150 34Z" fill={PAT.shade} opacity="0.6" />
            </g>
            <path d="M98 50C102 40 110 33 120 30" fill="none" stroke={PAT.light} strokeWidth="5" strokeLinecap="round" />
            <ellipse cx="104" cy="78" rx="9" ry="5.5" fill={BLUSH} opacity="0.6" />
            <ellipse cx="160" cy="62" rx="6" ry="4" fill={BLUSH} opacity="0.6" />
            <Eye part={part} id="L" x={112} y={57} r={8.5} />
            <Eye part={part} id="R" x={145} y={55} r={8.5} />
          </Inked>
          {/* The bill: the inside of the mouth, the lower jaw that opens when she talks, then the upper bill. */}
          <g>
            <path d={MOUTH} fill={PAT.mouth} stroke={INK} strokeWidth={LINE_W * 2} strokeLinejoin="round" />
            <ellipse cx="156" cy="103" rx="13" ry="5" fill={PAT.tongue} />
          </g>
          <g ref={part('jaw')}>
            <Inked width={LINE_W} shape={<path d={JAW} fill={PAT.billShade} />} />
          </g>
          <Inked width={LINE_W} shape={<path d={BILL} fill={PAT.bill} />}>
            <path d="M126 76C138 72 156 72 170 73" fill="none" stroke={PAT.billLight} strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="179" cy="77" rx="2" ry="1.5" fill={INK} />
            <ellipse cx="187" cy="78" rx="2" ry="1.5" fill={INK} />
          </Inked>
        </g>
      </g>
    </svg>
  )
})
