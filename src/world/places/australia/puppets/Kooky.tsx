// Kooky the kookaburra, drawn by hand as a puppet in Australia's ink line (like the reef's friends): a round cream
// bird with a brown cap, a dark stripe behind her eye, blue on her wings and a big bill. She faces left, toward the
// stars. She breathes, blinks, watches a finger, and her bill opens with her own voice; when she laughs she throws
// her head back, the way kookaburras do.
import { forwardRef, useId, type CSSProperties } from 'react'
import { bell, setA, setT, show, smooth, span, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { BLUSH, env, Eye, eyes, INK, Inked, line, type CritterProps } from './reef'

const C = {
  cream: '#FCEBD2',
  creamShade: '#F0D2AC',
  brown: '#93603F',
  brownDark: '#6E4530',
  brownLight: '#B4805A',
  blue: '#6CC4F3',
  blueLight: '#B5E3FB',
  bill: '#5F4C4C',
  billLight: '#857070',
  jaw: '#F6BA6C',
  jawShade: '#E39A4C',
  mouth: '#C2445F',
  tongue: '#FF93AC',
  feet: '#F7A640',
  tail: '#C9743F',
}

/** Width over height of what she draws. */
export const KOOKY_RATIO = 1

const HEAD = 'M54 70C54 42 76 28 100 28C126 28 146 44 146 72C146 96 127 110 101 110C76 110 54 97 54 70Z'
const TUFT = 'M88 33L86 20L95 27L100 15L106 27L114 20L113 34Z'
const BODY = 'M104 96C134 96 150 120 150 144C150 168 132 184 104 184C76 184 58 168 58 144C58 120 74 96 104 96Z'
const WING = 'M2 -6C-16 2 -24 28 -16 56C-2 52 12 34 14 8C14 0 8 -6 2 -6Z'
const HINGE = [97, 88] as const
const JAW_TIP = [50, 96] as const
const BILL_TIP = [45, 92] as const
const about = (x: number, y: number, t: string) => `translate(${x} ${y}) ${t} translate(${-x} ${-y})`
const box = (height: string, style?: CSSProperties): CSSProperties => ({ height, aspectRatio: `${KOOKY_RATIO}`, overflow: 'visible', display: 'block', ...style })

/** Kooky the kookaburra. Actions: laugh (head back, bill wide), cheer and jump (a hop with her wings up), dance,
 *  wiggle (a feather shake), nod. Voice: kooky. */
export const Kooky = forwardRef<PuppetHandle, CritterProps>(function Kooky({ height = '100%', style }, ref) {
  const id = useId().replace(/:/g, '')
  const { svg, part } = usePuppet<string>(ref, {
    voice: 'kooky',
    actions: { laugh: 1.5, cheer: 1.1, jump: 0.75, dance: 1.5, wiggle: 0.7, nod: 0.6 },
    eyes: [100, 62],
    frame: (f, p) => {
      const q = f.p
      const e = f.action ? env(q) : 0
      const breathe = Math.sin(f.t * 2.1)
      let y = 0
      let lean = 0
      let squash = 0
      let head = f.look.x * 5 + Math.sin(f.t * 0.7) * 1.5
      let open = f.mouth * 0.75
      let flap = 0
      let tail = Math.sin(f.t * 1.3) * 4
      let happy = false
      // Her head bobs back a little with each syllable.
      head += f.mouth * 7
      if (f.action === 'laugh') {
        const ha = Math.abs(Math.sin(q * Math.PI * 7))
        head += e * (22 + ha * 8)
        open = Math.max(open, e * (0.45 + ha * 0.55))
        flap = e * (0.25 + ha * 0.2)
        squash = e * ha * 0.03
        happy = e > 0.2
      } else if (f.action === 'cheer' || f.action === 'jump') {
        const crouch = bell(span(q, 0, 0.2))
        const air = bell(span(q, 0.2, 0.72))
        const land = wobble(span(q, 0.72, 1), 2)
        squash = crouch * 0.12 - air * 0.07 + land * 0.08
        y = -air * (f.action === 'cheer' ? 30 : 20)
        flap = smooth(span(q, 0.12, 0.3)) * (1 - smooth(span(q, 0.7, 0.9))) * (0.75 + Math.sin(q * Math.PI * 10) * 0.25)
        head += air * 10
        open = Math.max(open, air * 0.6)
        happy = f.action === 'cheer' && e > 0.2
      } else if (f.action === 'dance') {
        const beat = q * Math.PI * 6
        lean = Math.sin(beat) * 9 * bell(q)
        y = -Math.abs(Math.sin(beat)) * 10 * bell(q)
        flap = (0.3 + Math.abs(Math.sin(beat)) * 0.35) * e
        head -= lean * 0.6
        tail += Math.sin(beat) * 16 * e
        happy = e > 0.2
      } else if (f.action === 'wiggle') {
        lean = wobble(q, 3) * 9
        flap = Math.abs(wobble(q, 4)) * 0.6
        tail += wobble(q, 4) * 22
      } else if (f.action === 'nod') {
        head -= bell(q) * 14
      }
      const sy = 1 + breathe * 0.012 - squash
      const sx = 1 - breathe * 0.008 + squash * 0.8
      setT(p.root, about(104, 186, `translate(0 ${y.toFixed(2)}) rotate(${lean.toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)})`))
      setT(p.head, about(102, 104, `rotate(${head.toFixed(2)})`))
      const jaw = -open * 26
      setT(p.jaw, about(HINGE[0], HINGE[1], `rotate(${jaw.toFixed(2)})`))
      setT(p.bill, about(HINGE[0], HINGE[1], `rotate(${(open * 7).toFixed(2)})`))
      // The inside of her mouth: from the hinge to both tips, wherever the jaw is now.
      const a = (jaw * Math.PI) / 180
      const dx = JAW_TIP[0] - HINGE[0]
      const dy = JAW_TIP[1] - HINGE[1]
      const tx = HINGE[0] + dx * Math.cos(a) - dy * Math.sin(a)
      const ty = HINGE[1] + dx * Math.sin(a) + dy * Math.cos(a)
      show(p.mouth, open > 0.05)
      setA(p.mouth, 'd', `M${HINGE[0] + 4} ${HINGE[1]}L${BILL_TIP[0] + 8} ${BILL_TIP[1]}L${(tx + 6).toFixed(1)} ${(ty + 1).toFixed(1)}Z`)
      setT(p.wingL, `translate(64 110) rotate(${(flap * 78 + breathe * 1.5).toFixed(2)})`)
      setT(p.wingR, `translate(144 110) scale(-1 1) rotate(${(flap * 78 + breathe * 1.5).toFixed(2)})`)
      setT(p.tail, `translate(136 164) rotate(${tail.toFixed(2)})`)
      eyes(f, p, ['L', 'R'], 9, happy)
    },
  })
  const wing = (
    <Inked shape={<path d={WING} fill={C.brown} />}>
      <path d="M2 -6C-10 0 -18 14 -19 32C-10 24 -2 10 8 -4C6 -5 4 -6 2 -6Z" fill={C.brownLight} opacity="0.7" />
      <path d="M-20 34C-21 42 -19 50 -16 56C-6 53 4 43 10 28C0 34 -10 36 -20 34Z" fill={C.blue} />
      <path d="M-20 34C-12 37 -2 35 10 28C8 33 6 37 3 41C-5 44 -13 44 -20 40Z" fill={C.blueLight} />
      <path d="M-17 46Q-9 46 -1 40M-12 36Q-6 36 2 32" {...line(1.8)} opacity="0.4" />
    </Inked>
  )
  return (
    <svg ref={svg} viewBox="0 0 200 200" style={box(height, style)}>
      <defs>
        <clipPath id={`${id}-head`}>
          <path d={HEAD} />
        </clipPath>
        <clipPath id={`${id}-body`}>
          <path d={BODY} />
        </clipPath>
      </defs>
      <g ref={part('root')}>
        <g ref={part('tail')} transform="translate(136 164)">
          <Inked shape={<path d="M-6 -10C10 -8 34 2 46 18C38 26 22 28 8 22C0 16 -6 4 -6 -10Z" fill={C.tail} />}>
            <path d="M12 -2L8 20M24 6L20 25M35 12L33 25" {...line(2.6, C.brownDark)} opacity="0.75" />
            <path d="M40 13C43 15 45 16 46 18C43 21 39 24 34 25Z" fill="#fff" opacity="0.8" />
          </Inked>
        </g>
        <Inked
          shape={
            <>
              <path d="M78 182C78 176 86 176 88 180C90 176 98 176 98 182L98 190C92 192 84 192 78 190Z" fill={C.feet} />
              <path d="M110 182C110 176 118 176 120 180C122 176 130 176 130 182L130 190C124 192 116 192 110 190Z" fill={C.feet} />
            </>
          }
        >
          <path d="M88 181V189M120 181V189" {...line(1.8)} opacity="0.5" />
        </Inked>
        <Inked shape={<path d={BODY} fill={C.cream} />}>
          <g clipPath={`url(#${id}-body)`}>
            <path d="M150 110C156 140 146 176 110 190L160 196Z" fill={C.creamShade} />
            <path d="M58 150C70 178 104 188 140 172L150 196L50 196Z" fill={C.creamShade} opacity="0.7" />
          </g>
          <path d="M88 128Q95 134 102 128Q109 134 116 128M96 146Q103 152 110 146" {...line(2)} stroke={C.creamShade} />
        </Inked>
        <g ref={part('wingR')} transform="translate(144 110) scale(-1 1)">
          {wing}
        </g>
        <g ref={part('wingL')} transform="translate(64 110)">
          {wing}
        </g>
        <g ref={part('head')}>
          <Inked
            shape={
              <>
                <path d={TUFT} fill={C.brown} />
                <path d={HEAD} fill={C.cream} />
              </>
            }
          >
            <g clipPath={`url(#${id}-head)`}>
              <path d="M146 60C150 84 136 104 108 112L150 116Z" fill={C.creamShade} />
              {/* her cap, and the dark stripe that runs back from her eye */}
              <path d="M50 58C60 44 78 40 100 40C122 40 140 46 150 60L150 20L50 20Z" fill={C.brown} />
              <path d="M70 40C80 34 92 32 104 32C96 36 84 40 76 46Z" fill={C.brownLight} opacity="0.7" />
              <path d="M126 56C136 54 144 58 150 66L150 88C144 78 136 72 128 70Z" fill={C.brownDark} />
            </g>
            <path d={TUFT} fill={C.brown} />
            <ellipse cx="128" cy="86" rx="9" ry="5.5" fill={BLUSH} opacity="0.6" />
            <ellipse cx="66" cy="76" rx="6.5" ry="4.5" fill={BLUSH} opacity="0.55" />
            <Eye part={part} id="R" x={120} y={62} r={9} />
            <Eye part={part} id="L" x={80} y={59} r={9} />
          </Inked>
          <path ref={part('mouth')} fill={C.mouth} stroke={INK} strokeWidth="3" strokeLinejoin="round" style={{ display: 'none' }} />
          <g ref={part('jaw')}>
            <Inked shape={<path d="M100 87C84 88 66 91 51 94C49 97 51 100 55 101C70 106 90 105 102 97C104 93 103 89 100 87Z" fill={C.jaw} />} width={2.8}>
              <path d="M55 101C70 106 90 105 102 97L101 93C88 100 70 102 55 101Z" fill={C.jawShade} />
            </Inked>
          </g>
          <g ref={part('bill')}>
            <Inked shape={<path d="M101 75C86 67 62 74 46 87C43 90 44 94 48 94C66 93 86 93 101 93C106 89 106 79 101 75Z" fill={C.bill} />} width={2.8}>
              <path d="M97 77C84 72 66 77 54 85C68 80 84 79 98 82Z" fill={C.billLight} opacity="0.8" />
            </Inked>
          </g>
        </g>
      </g>
    </svg>
  )
})
