// Kooky the kookaburra: a layered SVG puppet, drawn by hand. A plump cream bird with a brown cap and eye stripe, brown
// wings with blue shoulders, a short barred tail and a big beak that opens with his voice. He breathes, blinks, watches
// her finger, and can nod, cheer, laugh (head back, beak wide, the kookaburra's "ha ha ha"), wave, dance and wiggle.
import { forwardRef, useId, useRef, type CSSProperties } from 'react'
import { bell, clamp, lerp, setA, setT, show, smooth, span, spring, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { inkPass as inkPassIn, line as lineIn, useInk } from '../../../kit/ink'

export interface KookyProps {
  height?: string
  style?: CSSProperties
  /** Mirror him, so his beak points left. */
  flip?: boolean
  onTap?: () => void
}

const CREAM = '#FCEFD9'
const CREAM_SHADE = '#F1D9B8'
const BROWN = '#A9714B'
const BROWN_DARK = '#8A5638'
const BROWN_LIGHT = '#C58F65'
const BLUE = '#7CCBF5'
const BLUE_DARK = '#4FA8E0'
const BEAK_TOP = '#5F4B57'
const BEAK_TOP_LIGHT = '#7D6774'
const BEAK_LOW = '#F7BC62'
const FOOT = '#F6A23C'
const PINK = '#FF9DB6'
const INK = '#3F2A26'
const inkPass = () => inkPassIn(undefined, INK)
const line = (width?: number) => lineIn(width, INK)

const HEAD = 'M188 58 C246 58 284 96 284 150 C284 204 246 238 188 238 C130 238 92 204 92 150 C92 96 130 58 188 58Z'
const BODY = 'M190 208 C250 208 290 262 290 322 C290 384 250 420 190 420 C130 420 90 384 90 322 C90 262 130 208 190 208Z'
// A wing hangs from its shoulder (0 0): round on top, three feather tips at the bottom.
const WING = 'M-4 -16 C20 -22 38 0 40 36 C42 70 36 102 20 126 C17 118 13 113 8 109 C6 119 0 126 -7 130 C-9 120 -12 113 -17 107 C-22 113 -28 116 -34 116 C-38 82 -34 22 -4 -16Z'
// The beak, from its hinge (0 0), pointing right.
const BEAK_UP = 'M-24 -34 C22 -46 98 -30 140 -6 C144 2 136 9 126 5 C88 2 40 5 -10 10Z'
const BEAK_DOWN = 'M-12 4 C40 2 88 0 124 3 C102 28 50 38 -8 30Z'
const HINGE = [234, 196] as const

type Part =
  | 'root'
  | 'shadow'
  | 'body'
  | 'head'
  | 'crest'
  | 'tail'
  | 'wingL'
  | 'wingR'
  | 'footL'
  | 'footR'
  | 'beakUp'
  | 'beakDown'
  | 'mouth'
  | 'tongue'
  | 'blush'
  | `eye${'L' | 'R'}${'' | 'Open' | 'Pupil' | 'Happy'}`

/** Kooky the kookaburra. Actions: nod, cheer, laugh, wave, dance, wiggle, jump. Voice: kooky. */
export const Kooky = forwardRef<PuppetHandle, KookyProps>(function Kooky({ height, style, flip, onTap }, ref) {
  const id = useId().replace(/:/g, '')
  const st = useRef({ headRot: 0, crest: spring(150, 8), tail: spring(120, 7) }).current
  const ink = useInk<Part>()
  const { svg, part } = usePuppet<Part>(ref, {
    voice: 'kooky',
    actions: { nod: 0.6, cheer: 1.1, laugh: 1.5, wave: 1.1, dance: 1.8, wiggle: 0.7, jump: 0.75 },
    eyes: [182, 140],
    frame: (f, p) => {
      const { t, dt, look } = f
      const q = f.p
      const act = f.action
      const env = smooth(span(q, 0, 0.15)) * (1 - smooth(span(q, 0.85, 1)))

      // Idle: breathing, a little head tilt now and then, wings tucked.
      const breath = Math.sin(t * 2.4)
      let sx = 1 - breath * 0.008
      let sy = 1 + breath * 0.014
      let rootY = 0
      let rootRot = 0
      let headRot = Math.sin(t * 0.9) * 3 + look.x * 4
      let headY = 0
      let wingL = 6 + breath * 1.5
      let wingR = 6 + breath * 1.5
      let tail = Math.sin(t * 1.7) * 3
      let open = f.mouth * 0.9
      let happy = false
      let feet = 0

      // Talking: the whole bird bobs a little with each syllable.
      sy += f.mouth * 0.03
      headRot -= f.mouth * 5

      if (act === 'nod') {
        const n = Math.sin(q * Math.PI * 2) * env
        headRot += Math.abs(n) * 13
        headY += Math.abs(n) * 7
        sy -= Math.abs(n) * 0.025
        happy = env > 0.3
      } else if (act === 'cheer' || act === 'jump') {
        const crouch = bell(span(q, 0, 0.2))
        const air = bell(span(q, 0.2, 0.7))
        const land = wobble(span(q, 0.7, 1), 2)
        sx += crouch * 0.1 - air * 0.06 + land * 0.08
        sy += -crouch * 0.13 + air * 0.08 - land * 0.1
        rootY -= air * (act === 'cheer' ? 70 : 50)
        const flap = Math.sin(q * Math.PI * 10) * 22
        wingL = lerp(wingL, 108 + flap, env)
        wingR = lerp(wingR, 108 - flap, env)
        feet = air * 24
        tail += air * 16
        happy = true
        open = Math.max(open, (act === 'cheer' ? 0.7 : 0.3) * env)
        headRot -= air * 8
      } else if (act === 'laugh') {
        // Head thrown back, beak wide, the whole bird shaking: ha ha ha!
        const ha = Math.abs(Math.sin(q * Math.PI * 7))
        headRot = lerp(headRot, -24 + ha * 7, env)
        headY -= env * 4
        open = Math.max(open, (0.45 + 0.55 * ha) * env)
        sy += ha * 0.03 * env
        sx -= ha * 0.015 * env
        rootY -= ha * 5 * env
        wingL = lerp(wingL, 34 + ha * 16, env)
        wingR = lerp(wingR, 34 + ha * 16, env)
        tail += ha * 12 * env
        happy = env > 0.2
      } else if (act === 'wave') {
        const w = Math.sin(q * Math.PI * 6) * 20
        wingL = lerp(wingL, 128 + w, env)
        headRot -= 6 * env
        rootRot = 3 * env
        happy = env > 0.3
        open = Math.max(open, 0.3 * env)
      } else if (act === 'dance') {
        const beat = q * Math.PI * 8
        rootRot = Math.sin(beat / 2) * 9 * bell(q)
        rootY -= Math.abs(Math.sin(beat)) * 16 * env
        wingL = lerp(wingL, 84 + Math.sin(beat) * 30, env)
        wingR = lerp(wingR, 84 - Math.sin(beat) * 30, env)
        headRot += Math.sin(beat / 2 + 0.6) * 9 * env
        tail += Math.sin(beat) * 14 * env
        feet = Math.abs(Math.sin(beat)) * 10 * env
        happy = true
        open = Math.max(open, 0.4 * env)
      } else if (act === 'wiggle') {
        const w = wobble(q, 3)
        sx += 0.07 * w
        sy -= 0.07 * w
        rootRot += w * 7
        wingL += Math.abs(w) * 30
        wingR += Math.abs(w) * 30
        tail += w * 18
      }

      // The crest and tail lag behind the head and body, then settle.
      const vel = (headRot - st.headRot) / Math.max(dt, 0.001)
      st.headRot = headRot
      const crest = st.crest.step(clamp(-vel * 0.06, -16, 16), dt)
      const tailLag = st.tail.step(tail + rootY * 0.12, dt)

      setT(p.root, `translate(0 ${rootY}) rotate(${rootRot} 190 430) translate(190 430) scale(${sx} ${sy}) translate(-190 -430)`)
      setT(p.shadow, `translate(190 434) scale(${1 + rootY / 220})`)
      setT(p.head, `translate(0 ${headY}) rotate(${headRot} 190 232)`)
      setT(p.crest, `rotate(${crest} 176 66)`)
      setT(p.tail, `translate(120 372) rotate(${tailLag})`)
      setT(p.wingL, `translate(106 262) rotate(${wingL})`)
      setT(p.wingR, `translate(274 262) scale(-1 1) rotate(${wingR})`)
      setT(p.footL, `translate(158 ${418 + feet * 0.3}) rotate(${-feet})`)
      setT(p.footR, `translate(222 ${418 + feet * 0.3}) rotate(${feet})`)

      // Eyes: blink, happy arcs, pupils toward her finger.
      for (const [side, x, y] of [
        ['L', 148, 142],
        ['R', 216, 139],
      ] as const) {
        setT(p[`eye${side}`], `translate(${x} ${y}) scale(1 ${happy ? 1 : f.blink})`)
        show(p[`eye${side}Open`], !happy)
        show(p[`eye${side}Happy`], happy)
        setT(p[`eye${side}Pupil`], `translate(${look.x * 3} ${look.y * 3})`)
      }
      setT(p.blush, `translate(122 186) scale(${happy ? 1.2 : 1})`)

      // Beak: the lower half drops, the upper half lifts a little, and the inside of the mouth shows between them.
      const m = clamp(open)
      const up = -7 - m * 13
      const down = -7 + m * 24
      setT(p.beakUp, `translate(${HINGE[0]} ${HINGE[1]}) rotate(${up})`)
      setT(p.beakDown, `translate(${HINGE[0]} ${HINGE[1]}) rotate(${down})`)
      show(p.mouth, m > 0.06)
      show(p.tongue, m > 0.3)
      if (m > 0.06) {
        const a = (up * Math.PI) / 180
        const b = (down * Math.PI) / 180
        const at = (ang: number, r: number, off: number) => `${(HINGE[0] + Math.cos(ang) * r - Math.sin(ang) * off).toFixed(1)} ${(HINGE[1] + Math.sin(ang) * r + Math.cos(ang) * off).toFixed(1)}`
        setA(p.mouth, 'd', `M${at(a, -12, 4)} L${at(a, 112, 4)} Q${at((a + b) / 2, 70, 4)} ${at(b, 112, 6)} L${at(b, -12, 14)}Z`)
      }
      ink.sync(p)
    },
  })

  // Each group is drawn twice: an ink copy (one outline around the whole group), then the fills and details on top.
  const r = (name: Part, pass: boolean) => (pass ? ink.twin(name) : part(name))

  const foot = (side: 'L' | 'R', pass: boolean) => (
    <g ref={r(side === 'L' ? 'footL' : 'footR', pass)}>
      {/* a short leg and three round toes */}
      <path d="M-7 -16 L7 -16 L8 2 C18 0 28 6 26 13 C24 18 14 18 9 15 C8 21 -8 21 -9 15 C-14 18 -24 18 -26 13 C-28 6 -18 0 -8 2Z" fill={FOOT} />
      {!pass && <path d="M-9 15 L-5 7 M9 15 L5 7" {...line(2.6)} />}
    </g>
  )

  const lower = (pass: boolean) => (
    <>
      <g ref={r('tail', pass)}>
        {/* three tail feathers fanning down and out to the left, brown with blue bars and pale tips */}
        <path d="M14 -22 C-14 -18 -50 2 -78 34 C-84 42 -78 52 -68 50 C-74 60 -66 70 -56 66 C-58 76 -48 82 -38 76 C-12 60 14 36 30 8Z" fill={BROWN} />
        {!pass && (
          <>
            <path d="M-78 34 C-84 42 -78 52 -68 50 C-74 60 -66 70 -56 66 C-58 76 -48 82 -38 76 C-34 73 -30 70 -26 67 C-36 56 -52 40 -66 22 C-70 26 -74 30 -78 34Z" fill={BLUE} />
            <path d="M-78 34 C-84 42 -78 52 -68 50 C-74 60 -66 70 -56 66 C-58 76 -48 82 -38 76 C-44 68 -62 48 -72 28Z" fill="#F6FBFF" opacity="0.75" />
            <path d="M-68 50 C-56 40 -44 30 -30 22 M-56 66 C-44 54 -30 42 -14 32" {...line(2.4)} />
          </>
        )}
      </g>
      {foot('L', pass)}
      {foot('R', pass)}
      <g ref={r('body', pass)}>
        <path d={BODY} fill={CREAM} />
        {!pass && (
          <g clipPath={`url(#${id}-body)`}>
            {/* shade down his right side and under his chin, away from the light */}
            <path d="M250 200 C300 250 304 370 240 430 L310 430 L310 200Z" fill={CREAM_SHADE} opacity="0.7" />
            <ellipse cx="190" cy="226" rx="84" ry="26" fill={CREAM_SHADE} opacity="0.7" />
            {/* soft chest feathers */}
            <path d="M150 300 q10 12 20 0 q10 12 20 0 q10 12 20 0 M162 334 q10 12 20 0 q10 12 20 0 M172 366 q9 11 18 0" fill="none" stroke={CREAM_SHADE} strokeWidth="4" strokeLinecap="round" />
          </g>
        )}
      </g>
    </>
  )

  const wing = (side: 'L' | 'R', pass: boolean) => (
    <g ref={r(side === 'L' ? 'wingL' : 'wingR', pass)}>
      <path d={WING} fill={BROWN} />
      {!pass && (
        <g clipPath={`url(#${id}-wing)`}>
          {/* the blue shoulder patch every kookaburra has, then rows of brown feathers */}
          <path d="M-46 30 C-30 22 10 22 50 34 L50 74 C14 60 -22 60 -46 72Z" fill={BLUE} />
          <path d="M-46 30 C-30 22 10 22 50 34 L50 44 C14 32 -22 32 -46 42Z" fill="#B5E3FB" />
          <path d="M-38 62 q10 12 20 0 q10 12 20 0 q10 12 20 0 q10 12 20 0" fill="none" stroke={BLUE_DARK} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M-50 86 C-20 74 20 76 52 90 L52 150 L-50 150Z" fill={BROWN_DARK} opacity="0.55" />
          <path d="M-12 -18 C12 -20 34 -6 42 20 C20 6 -6 4 -28 14 C-26 0 -20 -10 -12 -18Z" fill={BROWN_LIGHT} />
          <path d="M-20 110 L-14 88 M8 112 L8 90" {...line(2.4)} />
        </g>
      )}
    </g>
  )

  const eye = (side: 'L' | 'R') => (
    <g key={side} ref={part(`eye${side}`)}>
      <g ref={part(`eye${side}Open`)}>
        <ellipse rx="13.5" ry="16.5" fill="#2E1C1A" />
        <g ref={part(`eye${side}Pupil`)}>
          <circle cx="-4" cy="-6" r="5.2" fill="#fff" />
          <circle cx="4.500" cy="5" r="2.3" fill="#fff" />
        </g>
      </g>
      <path ref={part(`eye${side}Happy`)} d="M-14 5 Q0 -13 14 5" {...line(4.6)} style={{ display: 'none' }} />
    </g>
  )

  // The beak sits on the head and turns with it; its two halves open at the hinge.
  const beak = (pass: boolean) => (
    <>
      {!pass && <path ref={part('mouth')} fill="#8E2B3B" stroke={INK} strokeWidth="3" strokeLinejoin="round" style={{ display: 'none' }} />}
      <g ref={r('beakDown', pass)}>
        {!pass && <path ref={part('tongue')} d="M18 6 C40 -12 78 -10 96 6Z" fill="#FF8FA8" style={{ display: 'none' }} />}
        <path d={BEAK_DOWN} fill={BEAK_LOW} />
        {!pass && <path d="M-6 26 C40 32 86 24 112 10 C98 30 50 40 -8 32Z" fill="#E99A3C" />}
      </g>
      <g ref={r('beakUp', pass)}>
        <path d={BEAK_UP} fill={BEAK_TOP} />
        {!pass && (
          <>
            <path d="M-14 -30 C28 -38 86 -26 124 -8 C84 -20 30 -24 -16 -18Z" fill={BEAK_TOP_LIGHT} />
            <ellipse cx="6" cy="-14" rx="3.2" ry="2" fill="#3A2B33" />
          </>
        )}
      </g>
    </>
  )

  const head = (pass: boolean) => (
    <g ref={r('head', pass)}>
      <g ref={r('crest', pass)}>
        {/* a tufty crest that flops as his head moves */}
        <path d="M136 92 C122 74 126 56 142 62 C142 42 164 38 172 56 C184 36 208 42 204 64 C220 56 230 72 218 88Z" fill={BROWN} />
      </g>
      <path d={HEAD} fill={CREAM} />
      {!pass && (
        <>
          <g clipPath={`url(#${id}-head)`}>
            {/* brown cap with a feathery edge */}
            <path d="M80 40 H300 V118 C288 122 276 104 262 106 C248 108 236 92 220 96 C204 100 192 88 176 94 C160 100 146 94 130 106 C116 116 98 112 80 124Z" fill={BROWN} />
            <path d="M118 84 C140 64 190 58 232 70 C196 68 152 74 124 94Z" fill={BROWN_LIGHT} />
            {/* the stripe through each eye */}
            <path d="M84 142 C108 128 140 126 164 138 C158 164 130 190 96 200 C88 182 84 162 84 142Z" fill={BROWN} />
            <path d="M204 136 C230 124 262 126 290 140 C290 158 284 172 274 182 C248 178 220 162 204 136Z" fill={BROWN} />
            <path d="M228 196 C254 214 262 232 250 250 L300 250 L300 150 C296 180 270 196 228 196Z" fill={CREAM_SHADE} opacity="0.7" />
          </g>
          <ellipse ref={part('blush')} rx="19" ry="12" fill={PINK} opacity="0.85" />
          {eye('L')}
          {eye('R')}
          {/* the beak keeps its own outline over the face */}
          <g {...inkPass()}>{beak(true)}</g>
          {beak(false)}
        </>
      )}
    </g>
  )

  return (
    <svg ref={svg} viewBox="0 0 400 450" onClick={onTap} role={onTap ? 'button' : undefined} aria-label="Kooky the kookaburra" style={{ height, aspectRatio: '400 / 450', overflow: 'visible', display: 'block', transform: flip ? 'scaleX(-1)' : undefined, ...style }}>
      <defs>
        <clipPath id={`${id}-head`}>
          <path d={HEAD} />
        </clipPath>
        <clipPath id={`${id}-body`}>
          <path d={BODY} />
        </clipPath>
        <clipPath id={`${id}-wing`}>
          <path d={WING} />
        </clipPath>
      </defs>
      <ellipse ref={part('shadow')} rx="96" ry="10" fill="#2B2350" opacity="0.2" />
      <g ref={part('root')} strokeLinejoin="round">
        <g {...inkPass()}>{lower(true)}</g>
        {lower(false)}
        {(['L', 'R'] as const).map((s) => (
          <g key={s}>
            <g {...inkPass()}>{wing(s, true)}</g>
            {wing(s, false)}
          </g>
        ))}
        <g {...inkPass()}>{head(true)}</g>
        {head(false)}
      </g>
    </svg>
  )
})
