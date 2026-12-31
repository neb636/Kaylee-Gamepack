// Kooky the kookaburra: a layered SVG puppet, drawn by hand in flat tones (no outline), seen from the side. A plump cream bird with a brown cap and eye stripe, brown
// wings with blue shoulders, a short barred tail and a big beak that opens with his voice. He breathes, blinks, watches
// her finger, and can nod, cheer, laugh (head back, beak wide, the kookaburra's "ha ha ha"), wave, dance and wiggle.
import { forwardRef, useId, useRef, type CSSProperties } from 'react'
import { bell, clamp, lerp, setA, setT, show, smooth, span, spring, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { line as lineIn } from '../../../kit/ink'

export interface KookyProps {
  height?: string
  style?: CSSProperties
  /** Mirror him, so his beak points left. */
  flip?: boolean
  onTap?: () => void
}

const CREAM = '#FCEFD9'
const CREAM_SHADE = '#E7BD9F'
const CREAM_DEEP = '#D4A283'
const BROWN = '#A9714B'
const BROWN_DARK = '#8A5638'
const BROWN_DEEP = '#74452F'
const BROWN_LIGHT = '#C58F65'
const BLUE = '#7CCBF5'
const BLUE_DARK = '#4FA8E0'
const BLUE_DEEP = '#3D8FC9'
const BLUE_LIGHT = '#B5E3FB'
const BEAK_TOP = '#6B5563'
const BEAK_TOP_LIGHT = '#8E7886'
const BEAK_TOP_DARK = '#533F4C'
const BEAK_LOW = '#F7BC62'
const BEAK_LOW_DARK = '#E99A3C'
const FOOT = '#F6A23C'
const FOOT_DARK = '#DB7F2B'
const PINK = '#FF9DB6'
const INK = '#3F2A26'
const line = (width: number, color = INK) => lineIn(width, color)

// He is drawn from the side, facing right: one eye, his beak out in front, a wing folded on his flank, tail behind.
const HEAD = 'M208 64 C260 64 298 100 298 150 C298 200 260 236 208 236 C156 236 118 200 118 150 C118 100 156 64 208 64Z'
const BODY = 'M178 196 C246 196 292 252 292 318 C292 382 250 420 184 420 C118 420 84 380 84 320 C84 254 118 196 178 196Z'
// His cream front, from his throat round to his tail end.
const FRONT = 'M206 180 C168 226 150 292 164 350 C172 388 196 412 232 430 L310 430 L310 180Z'
// A wing hangs from its shoulder (0 0): round on top, three soft feather tips at the bottom.
const WING = 'M-2 -17 C22 -22 38 0 40 36 C42 68 38 96 27 117 C22 126 12 126 9 116 C8 126 3 133 -5 133 C-13 133 -16 126 -16 116 C-20 122 -27 124 -33 120 C-39 116 -38 108 -39 100 C-42 60 -32 -12 -2 -17Z'
const WING_SHADE = 'M20 -24 C32 16 28 72 10 114 L12 140 H60 V-24Z'
// One tail feather, from its root (0 0), pointing right.
const FEATHER = 'M0 -12 L80 -13 C96 -13 103 -7 103 0 C103 7 96 13 80 13 L0 12Z'
// The beak, from its hinge (0 0), pointing right.
const BEAK_UP = 'M-10 -36 C34 -44 100 -30 138 -8 C146 -2 138 9 126 6 C88 2 40 5 -10 11 C-24 8 -26 -30 -10 -36Z'
const BEAK_DOWN = 'M-14 2 C40 2 88 0 122 3 C104 27 52 39 -4 32 C-16 28 -18 10 -14 2Z'
const HINGE = [282, 172] as const
/** The beak's size on his face. */
const BEAK = 0.8
const EYE = [238, 146] as const

type Part = 'root' | 'shadow' | 'body' | 'head' | 'crest' | 'tail' | 'wingL' | 'wingR' | 'footL' | 'footR' | 'beakUp' | 'beakDown' | 'mouth' | 'tongue' | 'blush' | 'eye' | 'eyeOpen' | 'eyePupil' | 'eyeHappy'

/** Kooky the kookaburra. Actions: nod, cheer, laugh, wave, dance, wiggle, jump. Voice: kooky. */
export const Kooky = forwardRef<PuppetHandle, KookyProps>(function Kooky({ height, style, flip, onTap }, ref) {
  const id = useId().replace(/:/g, '')
  const st = useRef({ headRot: 0, crest: spring(150, 8), tail: spring(120, 7) }).current
  const { svg, part } = usePuppet<Part>(ref, {
    voice: 'kooky',
    actions: { nod: 0.6, cheer: 1.1, laugh: 1.5, wave: 1.1, dance: 1.8, wiggle: 0.7, jump: 0.75 },
    eyes: [EYE[0], EYE[1]],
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
        wingL = lerp(wingL, 78 + flap, env)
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
        wingL = lerp(wingL, 74 + w, env)
        headRot -= 6 * env
        rootRot = 3 * env
        happy = env > 0.3
        open = Math.max(open, 0.3 * env)
      } else if (act === 'dance') {
        const beat = q * Math.PI * 8
        rootRot = Math.sin(beat / 2) * 9 * bell(q)
        rootY -= Math.abs(Math.sin(beat)) * 16 * env
        wingL = lerp(wingL, 56 + Math.sin(beat) * 26, env)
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
      setT(p.head, `translate(0 ${headY}) rotate(${headRot} 200 236)`)
      setT(p.crest, `rotate(${crest} 160 96)`)
      setT(p.tail, `translate(118 384) rotate(${tailLag - 8})`)
      // The near wing is folded on his flank; the far one hides behind his body until he lifts it.
      setT(p.wingL, `translate(146 252) rotate(${wingL + 12}) scale(1.28)`)
      setT(p.wingR, `translate(240 262) scale(-1 1) rotate(${wingR - 8})`)
      setT(p.footL, `translate(166 ${418 + feet * 0.3}) rotate(${-feet})`)
      setT(p.footR, `translate(218 ${418 + feet * 0.3}) rotate(${feet})`)

      // Eye: blink, a happy arc, the shine toward her finger.
      setT(p.eye, `translate(${EYE[0]} ${EYE[1]}) scale(1 ${happy ? 1 : f.blink})`)
      show(p.eyeOpen, !happy)
      show(p.eyeHappy, happy)
      setT(p.eyePupil, `translate(${look.x * 3} ${look.y * 3})`)
      setT(p.blush, `translate(246 192) scale(${happy ? 1.2 : 1})`)

      // Beak: the lower half drops, the upper half lifts a little, and the inside of the mouth shows between them.
      const m = clamp(open)
      const up = -5 - m * 13
      const down = -5 + m * 24
      setT(p.beakUp, `translate(${HINGE[0]} ${HINGE[1]}) rotate(${up}) scale(${BEAK})`)
      setT(p.beakDown, `translate(${HINGE[0]} ${HINGE[1]}) rotate(${down}) scale(${BEAK})`)
      show(p.mouth, m > 0.06)
      show(p.tongue, m > 0.3)
      if (m > 0.06) {
        const a = (up * Math.PI) / 180
        const b = (down * Math.PI) / 180
        const at = (ang: number, r: number, off: number) => `${(HINGE[0] + (Math.cos(ang) * r - Math.sin(ang) * off) * BEAK).toFixed(1)} ${(HINGE[1] + (Math.sin(ang) * r + Math.cos(ang) * off) * BEAK).toFixed(1)}`
        setA(p.mouth, 'd', `M${at(a, -12, 4)} L${at(a, 112, 4)} Q${at((a + b) / 2, 70, 4)} ${at(b, 112, 6)} L${at(b, -12, 14)}Z`)
      }
    },
  })

  // The far foot is in the shade tone.
  const foot = (side: 'L' | 'R') => (
    <g ref={part(side === 'L' ? 'footL' : 'footR')}>
      {/* a short leg and three round toes, pointing the way he looks */}
      <path d="M-8 -22 L8 -22 C7 -10 8 -4 11 -1 C24 -5 36 1 36 10 C36 18 24 20 16 16 C13 22 -4 22 -7 16 C-13 20 -22 17 -22 10 C-22 3 -14 0 -9 1 C-7 -4 -7 -12 -8 -22Z" fill={side === 'L' ? FOOT_DARK : FOOT} />
      {side === 'R' && <path d="M-8 -22 L8 -22 C7 -14 7 -9 9 -4 Q0 0 -8 -4Z" fill={FOOT_DARK} />}
      <path d="M-6 15 Q-6 10 -3 7 M16 15 Q15 10 11 7" {...line(2.6, side === 'L' ? '#BD6820' : FOOT_DARK)} />
    </g>
  )

  /** A wing's feathers in one set of tones: shoulder, the blue patch every kookaburra has, long feathers. */
  const plumage = (base: string, light: string, crease: string, blue: string, blueLight: string, blueEdge: string) => (
    <>
      <path d={WING} fill={base} />
      <path d="M-50 60 C-20 -30 20 -24 48 24 C20 10 -14 12 -50 34Z" fill={light} />
      <path d="M-16 118 C-18 108 -16 98 -12 88 M9 118 C11 108 11 98 9 88" {...line(3, crease)} />
      {/* three scallops of blue, darker along the hem */}
      {[blueEdge, blue].map((c, i) => (
        <path key={i} transform={i ? undefined : 'translate(0 6)'} d="M-50 40 C-30 32 12 34 50 46 V76 H44 a14.500 10 0 0 1 -29 -4 a14.500 10 0 0 1 -29 -1 a14.500 10 0 0 1 -29 1 H-50Z" fill={c} />
      ))}
      <path d="M-50 40 C-30 32 12 34 50 46 V56 C14 44 -24 42 -50 51Z" fill={blueLight} />
    </>
  )

  // Behind his body: the far wing (out of sight until he lifts it) and his tail.
  const behind = (
    <>
      <g ref={part('wingR')}>
        <g clipPath={`url(#${id}-wing)`}>{plumage(BROWN_DARK, BROWN_DARK, BROWN_DEEP, BLUE_DARK, BLUE_DARK, BLUE_DEEP)}</g>
      </g>
      <g ref={part('tail')}>
        {/* three tail feathers fanning down and back, brown with blue bars and pale tips */}
        {[128, 156, 142].map((turn) => (
          <g key={turn} transform={`translate(14 0) rotate(${turn})`} clipPath={`url(#${id}-feather)`}>
            <path d={FEATHER} fill={BROWN} />
            <path d="M62 -20 Q68 0 62 20 H90 V-20Z" fill={BLUE} />
            <path d="M84 -20 Q90 0 84 20 H110 V-20Z" fill="#EDF6FF" />
            {/* the lower edge of each feather */}
            <path d="M0 -20 H66 Q67 -12 67 -5 Q34 -5 0 -2Z" fill={BROWN_DARK} />
            <path d="M62 -20 Q64 -12 65 -5 L87 -5 Q87 -12 84 -20Z" fill={BLUE_DARK} />
            <path d="M84 -20 Q87 -12 87 -5 Q96 -5 104 0 L110 -20Z" fill="#C3DBF3" />
            {/* the shade of his body and wing */}
            <path d="M0 -20 H52 Q58 0 52 20 H0Z" fill={BROWN_DEEP} />
          </g>
        ))}
      </g>
    </>
  )

  const lower = (
    <>
      {foot('L')}
      {foot('R')}
      <g ref={part('body')} clipPath={`url(#${id}-body)`}>
        {/* a dark brown back, a big cream front, shade under his chin, down his chest and under his belly */}
        <path d="M80 190 H212 L190 300 L240 430 H80Z" fill={BROWN_DARK} />
        <path d="M84 318 C104 372 150 396 200 392 L240 430 H84Z" fill={BROWN_DEEP} />
        <path d={HEAD} transform="translate(-4 18)" fill={BROWN_DEEP} />
        <g clipPath={`url(#${id}-front)`}>
          <path d={BODY} fill={CREAM} />
          <path d="M232 212 C278 250 290 326 248 366 C222 390 188 386 160 352 L150 430 H310 V200Z" fill={CREAM_SHADE} />
          <path d={HEAD} transform="translate(-4 13)" fill={CREAM_DEEP} />
          {/* little flecks on his chest */}
          <path d="M222 286 q5 9 0 15 q-5 -6 0 -15Z M250 302 q5 9 0 15 q-5 -6 0 -15Z M226 330 q5 9 0 15 q-5 -6 0 -15Z M252 340 q5 9 0 15 q-5 -6 0 -15Z M206 356 q5 9 0 15 q-5 -6 0 -15Z" fill={BROWN_LIGHT} />
        </g>
      </g>
    </>
  )

  const wing = (
    <g ref={part('wingL')}>
      <g clipPath={`url(#${id}-wing)`}>
        {plumage(BROWN, BROWN_LIGHT, BROWN_DARK, BLUE, BLUE_LIGHT, BLUE_DARK)}
        {/* the shade side falls over every feather */}
        <g clipPath={`url(#${id}-wingShade)`}>{plumage(BROWN_DARK, BROWN, BROWN_DEEP, BLUE_DARK, BLUE, BLUE_DEEP)}</g>
      </g>
    </g>
  )

  // The beak sits on the head and turns with it; its two halves open at the hinge.
  const beak = (
    <>
      <path ref={part('mouth')} fill="#8E2B3B" style={{ display: 'none' }} />
      <g ref={part('beakDown')}>
        <path ref={part('tongue')} d="M18 6 C40 -12 78 -10 96 6Z" fill="#FF8FA8" style={{ display: 'none' }} />
        <path d={BEAK_DOWN} fill={BEAK_LOW} />
        <path d="M-15 20 C36 27 86 20 122 3 C104 27 52 39 -4 32 C-10 30 -14 26 -15 20Z" fill={BEAK_LOW_DARK} />
      </g>
      <g ref={part('beakUp')}>
        <path d={BEAK_UP} fill={BEAK_TOP} />
        <path d="M-20 -4 C40 -10 96 -8 141 -1 C140 5 134 8 126 6 C88 2 40 5 -10 11 C-16 9 -19 4 -20 -4Z" fill={BEAK_TOP_DARK} />
        <path d="M-6 -31 C32 -37 86 -26 122 -9 C84 -19 30 -24 -10 -19 C-14 -22 -12 -30 -6 -31Z" fill={BEAK_TOP_LIGHT} />
        <ellipse cx="14" cy="-13" rx="4" ry="2.400" fill={BEAK_TOP_DARK} />
      </g>
    </>
  )

  const head = (
    <g ref={part('head')}>
      <g ref={part('crest')}>
        {/* a spiky crest at the back of his head that flops as he moves: three plump feathers, darker underneath */}
        <path d="M190 74 C166 48 132 42 107 52 C102 54 102 59 107 61 C120 66 127 72 131 80 C112 78 96 86 88 98 C86 103 89 106 94 105 C108 102 118 104 124 110 C113 114 104 124 102 135 C102 140 106 141 110 138 C124 128 144 122 170 124Z" fill={BROWN} />
        <path d="M104 58 C126 58 146 66 158 82 L131 80 C127 72 120 66 107 61 C105 60 104 59 104 58Z M88 103 C106 92 128 94 144 104 L124 110 C118 104 108 102 94 105 C91 106 89 105 88 103Z M102 137 C112 122 128 114 150 114 L170 124 C144 122 124 128 110 138 C107 140 103 140 102 137Z" fill={BROWN_DARK} />
      </g>
      <g clipPath={`url(#${id}-head)`}>
        {/* a brown cap, running down the back of his head, and a cream face */}
        <path d={HEAD} fill={BROWN} />
        <path d="M310 112 C292 102 268 98 244 101 C212 106 186 104 162 116 C142 127 134 156 138 206 L100 230 V250 H310Z" fill={CREAM} />
        {/* shade down the front of his face and under his cheek */}
        <path d="M283 102 C294 152 270 206 212 222 C180 227 154 217 138 202 L100 230 V250 H310 V112 Q296 105 283 102Z" fill={CREAM_SHADE} />
        <path d="M146 100 C164 76 206 66 250 78 C212 78 182 84 160 104 C152 110 142 107 146 100Z" fill={BROWN_LIGHT} />
        {/* the stripe that runs back from his eye */}
        <path d="M240 128 C204 122 168 134 144 154 C136 162 140 192 158 202 C168 206 220 184 246 160Z" fill={BROWN} />
        <path d="M141 180 C172 178 214 168 246 148 V160 C220 184 168 206 158 202 C149 197 143 189 141 180Z" fill={BROWN_DARK} />
      </g>
      <ellipse ref={part('blush')} rx="17" ry="11" fill={PINK} opacity="0.85" />
      <g ref={part('eye')}>
        <g ref={part('eyeOpen')}>
          <ellipse rx="15" ry="18.500" fill="#2E1C1A" />
          <g ref={part('eyePupil')}>
            <circle cx="4" cy="-7" r="5.800" fill="#fff" />
            <circle cx="-4.500" cy="6" r="2.500" fill="#fff" />
          </g>
        </g>
        <path ref={part('eyeHappy')} d="M-15 6 Q0 -14 15 6" {...line(4.800)} style={{ display: 'none' }} />
      </g>
      {beak}
    </g>
  )

  return (
    <svg ref={svg} viewBox="0 0 400 450" onClick={onTap} role={onTap ? 'button' : undefined} aria-label="Kooky the kookaburra" style={{ height, aspectRatio: '400 / 450', overflow: 'visible', display: 'block', transform: flip ? 'scaleX(-1)' : undefined, ...style }}>
      <defs>
        {(
          [
            ['head', HEAD],
            ['body', BODY],
            ['front', FRONT],
            ['wing', WING],
            ['wingShade', WING_SHADE],
            ['feather', FEATHER],
          ] as const
        ).map(([name, d]) => (
          <clipPath key={name} id={`${id}-${name}`}>
            <path d={d} />
          </clipPath>
        ))}
      </defs>
      <ellipse ref={part('shadow')} rx="96" ry="10" fill="#2B2350" opacity="0.2" />
      <g ref={part('root')}>
        {behind}
        {lower}
        {head}
        {wing}
      </g>
    </svg>
  )
})
