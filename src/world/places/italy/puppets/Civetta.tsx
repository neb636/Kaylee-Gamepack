// Professoressa Civetta, a little Italian owl scientist: a layered SVG puppet, drawn by hand in the flat look: no
// outlines, form from a base, a shade (right and underneath) and a light tone (top left). A chubby round owl (little owls have no ear tufts) with a speckled brown back, a
// cream belly with brown chevrons, huge lemon-yellow eyes behind round pink glasses and a tiny peach beak. Her signature
// move is `swivel`: like a real owl, her head turns all the way round to show the back of her head (little owls have two
// pale "false eye" spots there), then comes back from the other side. `hold` raises both wings out to the sides to hold
// things up; `flying` beats the wings and tucks the feet.
import { forwardRef, useId, useRef, useState, type CSSProperties } from 'react'
import { bell, lerp, setA, setT, show, smooth, span, spring, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { BLUSH, EYE, INK, TONGUE } from './ink'

export const CIVETTA_ACTIONS: Record<string, number> = { hop: 0.8, cheer: 1.2, flap: 1.0, swivel: 1.6, think: 1.8, nod: 0.7, wave: 1.4, hoot: 1.2 }

/** Where her wingtips are (viewBox units, 400 x 480) while `hold` is on, for placing held things next to them. */
export const CIVETTA_HOLD = { left: { x: -72, y: 240 }, right: { x: 472, y: 240 } }

type Part =
  | 'root' | 'shadow' | 'body' | 'head' | 'face' | 'back' | 'wingL' | 'wingR' | 'feet'
  | 'openL' | 'openR' | 'happyL' | 'happyR' | 'pupilL' | 'pupilR' | 'lidL' | 'lidR' | 'lidLineL' | 'lidLineR'
  | 'beakOpen' | 'beak' | 'wingF'

const BROWN = '#BF906B'
const BROWN_LIGHT = '#D3A884'
const BROWN_SHADE = '#A27553'
const BROWN_DEEP = '#875C42'
const SPECK = '#F9E8D0'
const SPECK_SHADE = '#DDBC98'
const CREAM = '#FBECD6'
const CREAM_SHADE = '#EBCDA9'
const CHEVRON = '#C4946C'
const CHEVRON_SHADE = '#A97A56'
const FACE = '#F8E4C9'
const FACE_SHADE = '#EACBA6'
const IRIS = '#FFE04A'
const IRIS_SHADE = '#F5B52E'
const GLASSES = '#F47FA2'
const GLASSES_SHADE = '#D95C86'
const GLASSES_LIGHT = '#FFB9CF'
const BEAK = '#F9AE7C'
const BEAK_SHADE = '#E88C58'
const FEET = '#F7A676'
const FEET_SHADE = '#DC8658'
/** A thin line for the small details: closed eyes, creases, chevrons. */
const line = (w: number, color: string) => ({ fill: 'none', stroke: color, strokeWidth: w, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const })

// Shapes (viewBox 400 x 480, feet at y 470). The head is a big wide round ball resting on a round body.
const HEAD = 'M200 34 C296 34 352 96 352 176 C352 254 286 300 200 300 C114 300 48 254 48 176 C48 96 104 34 200 34Z'
const BODY = 'M200 196 C308 196 354 288 348 372 C342 440 282 466 200 466 C118 466 58 440 52 372 C46 288 92 196 200 196Z'
const BELLY = 'M200 264 C270 264 300 326 296 382 C292 432 252 456 200 456 C148 456 108 432 104 382 C100 326 130 264 200 264Z'
// The face disc: a soft heart-ish oval around the eyes, lighter than the head.
const FACE_DISC = 'M200 108 C232 92 300 96 322 150 C340 196 312 244 256 252 C232 256 214 248 200 240 C186 248 168 256 144 252 C88 244 60 196 78 150 C100 96 168 92 200 108Z'
// A wing hangs from the shoulder (0,0): short speckled feathers with a scalloped hem over three long ones.
const COVERTS = 'M2 -30 C26 -28 38 -2 40 28 C42 54 41 76 36 96 A12 12 0 0 1 14 104 A12 12 0 0 1 -9 104 A12 12 0 0 1 -31 94 C-39 60 -38 22 -26 -6 C-20 -22 -12 -30 2 -30Z'
const FEATHERS = {
  inner: 'M8 70 L37 78 C38 104 32 128 21 137 C13 140 7 134 6 124Z',
  outer: 'M-34 70 L-4 78 L-8 126 C-11 138 -20 141 -26 133 C-33 120 -36 96 -34 70Z',
  middle: 'M-16 78 L18 78 C20 112 14 146 2 154 C-10 148 -18 112 -16 78Z',
}
const FOOT = 'M-20 -10 C-14 -18 14 -18 20 -10 C27 -4 28 9 19 11 C14 12 10 10 8 6 C6 14 -6 14 -8 6 C-10 10 -14 12 -19 11 C-28 9 -27 -4 -20 -10Z'

/** Cream speckles on the brown head and back (fixed spots so they don't twinkle). */
const HEAD_SPECKS: [number, number, number][] = [
  [140, 66, -24], [172, 56, -10], [204, 53, 2], [236, 58, 14], [267, 69, 26], [294, 87, 38], [112, 85, -38],
  [155, 85, -16], [188, 79, -4], [221, 81, 8], [252, 88, 20], [89, 110, -48], [317, 111, 48], [71, 140, -62], [334, 142, 62],
]
// These run on past the edges of her head, so it never looks bald while the face or the back slides round.
const SIDE_SPECKS: [number, number][] = [84, 122, 160, 198, 236].flatMap((y, row) =>
  [-140, -90, -40, 10, 390, 440, 490, 540].map((x): [number, number] => [x + (row % 2 ? 25 : 0) * (x < 200 ? -1 : 1), y]),
)
const BACK_SPECKS: [number, number][] = [84, 122, 160, 198, 236, 272].flatMap((y, row) =>
  Array.from({ length: 15 }, (_, i): [number, number] => [(row % 2 ? 25 : 0) - 150 + i * 50, y]).filter(([x, sy]) => !(sy > 150 && sy < 215 && x > 112 && x < 288)),
)
const BODY_SPECKS: [number, number][] = [[84, 340], [80, 374], [316, 340], [320, 374]]
const CHEVRONS: [number, number][] = [
  [170, 328], [200, 322], [230, 328], [152, 354], [184, 351], [216, 351], [248, 354], [136, 381], [168, 380], [200, 378], [232, 380], [264, 381], [152, 408], [184, 407], [216, 407], [248, 408], [170, 433], [200, 434], [230, 433],
]

/** Professoressa Civetta the little owl. Actions: hop, cheer, flap, swivel, think, nod, wave, hoot. Voice: civetta. */
export const Civetta = forwardRef<PuppetHandle, { height?: string; style?: CSSProperties; flip?: boolean; onTap?: () => void; hold?: boolean; flying?: boolean }>(function Civetta(
  { height, style, flip, onTap, hold = false, flying = false },
  ref,
) {
  const [m] = useState(() => ({ wingL: spring(150, 10), wingR: spring(150, 10), hold: 0, fly: 0, prevLift: 0, ruffle: 0 }))
  const holdRef = useRef(hold)
  holdRef.current = hold
  const flyRef = useRef(flying)
  flyRef.current = flying
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const { svg, part } = usePuppet<Part>(ref, {
    voice: 'civetta',
    actions: CIVETTA_ACTIONS,
    eyes: [200, 168],
    reach: [200, 210],
    frame: (f, p) => {
      const { t, dt, p: q, action: a } = f
      m.hold += ((holdRef.current ? 1 : 0) - m.hold) * Math.min(1, dt * 6)
      m.fly += ((flyRef.current ? 1 : 0) - m.fly) * Math.min(1, dt * 6)
      const HOLD = m.hold
      const FLY = m.fly

      const breathe = Math.sin(t * 2.2)
      let sx = 1 + breathe * 0.01
      let sy = 1 - breathe * 0.006
      let lift = 0
      let lean = 0
      let tilt = Math.sin(t * 0.8) * 3 + f.look.x * 5
      let headY = breathe * 1.5
      let wingL = 8 + breathe * 2
      let wingR = 8 + breathe * 2
      let feetUp = 0
      let happy = false
      let open = 0
      let lookUp = 0
      let front = false
      let turn = 0 // head turn in degrees (0 = facing us, 180 = back of the head)

      // Talking: little head bobs with the voice.
      tilt += Math.sin(t * 10) * f.mouth * 3
      headY -= f.mouth * 3

      // A little feather ruffle now and then: a quick shiver.
      m.ruffle -= dt
      if (m.ruffle < -4 - Math.random() * 4) m.ruffle = 0.35
      if (m.ruffle > 0) sx += Math.sin(m.ruffle * 60) * 0.015

      // Holding things up: both wings out at shoulder height, a proud straight posture.
      if (HOLD > 0.01) {
        wingL = lerp(wingL, 100 + Math.sin(t * 2) * 3, HOLD)
        wingR = lerp(wingR, 100 + Math.sin(t * 2 + 1) * 3, HOLD)
        sy += 0.02 * HOLD
      }
      // Flying: fast wingbeats, feet tucked, the body bobbing with each beat.
      if (FLY > 0.01) {
        const beat = Math.sin(t * 24)
        wingL = lerp(wingL, 70 + beat * 60, FLY)
        wingR = lerp(wingR, 70 + beat * 60, FLY)
        feetUp = FLY
        lift += FLY * (14 + Math.sin(t * 24 - 1) * 7)
        sy += FLY * beat * 0.02
      }

      if (a === 'hop' || a === 'cheer') {
        const cheer = a === 'cheer'
        const k = cheer ? (q < 0.5 ? q / 0.5 : (q - 0.5) / 0.5) : q
        const crouch = bell(span(k, 0, 0.24))
        const air = bell(span(k, 0.24, 0.74))
        const land = wobble(span(k, 0.74, 1), 2)
        sx += crouch * 0.12 - air * 0.07 + land * 0.1
        sy += -crouch * 0.15 + air * 0.11 - land * 0.11
        lift += air * (cheer ? 44 : 60)
        headY += crouch * 10 - air * 4
        const up = cheer ? smooth(span(q, 0, 0.1)) * (1 - smooth(span(q, 0.9, 1))) : air * 0.6
        wingL = lerp(wingL, 140 + Math.sin(t * 26) * 20, up)
        wingR = lerp(wingR, 140 + Math.sin(t * 26 + 0.5) * 20, up)
        feetUp = Math.max(feetUp, air * 0.6)
        if (cheer) ((happy = true), (open = 0.5))
      } else if (a === 'flap') {
        const env = bell(q)
        const beat = Math.sin(q * Math.PI * 10)
        wingL = lerp(wingL, 80 + beat * 60, env)
        wingR = lerp(wingR, 80 + beat * 60, env)
        lift += env * 22
        feetUp = Math.max(feetUp, env * 0.7)
        sy += beat * 0.02 * env
      } else if (a === 'swivel') {
        // Right round to the back, a peek of the back of her head, then back from the other side.
        const go = smooth(span(q, 0.05, 0.42))
        const back = smooth(span(q, 0.58, 0.95))
        turn = q < 0.5 ? 200 * go : -200 * (1 - back)
        sy += bell(span(q, 0.4, 0.62)) * 0.02
      } else if (a === 'think') {
        const env = smooth(span(q, 0, 0.18)) * (1 - smooth(span(q, 0.84, 1)))
        wingR = lerp(wingR, -100, env)
        front = env > 0.25
        tilt += 12 * env
        lookUp = env
        headY += 2 * env
      } else if (a === 'nod') {
        const n = Math.abs(Math.sin(q * Math.PI * 2)) * bell(q)
        headY += n * 16
        sy -= n * 0.03
      } else if (a === 'wave') {
        const up = smooth(span(q, 0, 0.16)) * (1 - smooth(span(q, 0.84, 1)))
        wingR = lerp(wingR, 150 + Math.sin(q * Math.PI * 8) * 22, up)
        tilt -= 6 * up
        happy = up > 0.5
        open = up * 0.25
      } else if (a === 'hoot') {
        // "Hoo hoo!": the body puffs up, the beak opens round, the head bobs twice.
        const env = bell(q)
        const bob = Math.abs(Math.sin(q * Math.PI * 2))
        sx += env * 0.07
        sy += env * 0.03
        headY += bob * 10 * env
        open = Math.max(open, bob * 0.9 * env)
        wingL += env * 14
        wingR += env * 14
      }

      const dtc = Math.max(dt, 1 / 120)
      const v = (lift - m.prevLift) / dtc
      m.prevLift = lift
      // The wings lag a little behind the body (follow-through) unless they're flapping on purpose.
      const drive = Math.max(-20, Math.min(20, v * 0.05))
      const wL = m.wingL.step(wingL + drive, dt)
      const wR = m.wingR.step(wingR + drive, dt)

      setT(p.root, `translate(0 ${-lift}) translate(200 468) rotate(${lean}) scale(${sx} ${sy}) translate(-200 -468)`)
      setT(p.shadow, `translate(200 470) scale(${1 - Math.min(0.55, lift / 180)})`)
      setT(p.head, `translate(0 ${headY}) rotate(${tilt} 200 290)`)
      setT(p.wingL, `translate(74 266) rotate(${wL})`)
      setT(p.wingR, `translate(326 266) scale(-1 1) rotate(${wR})`)
      // While thinking, the right wing comes up in front of her face (a front copy of it, drawn over the head).
      setT(p.wingF, `translate(326 266) scale(-1 1) rotate(${wR})`)
      show(p.wingF, front)
      show(p.wingR, !front)
      setT(p.feet, `translate(0 ${-feetUp * 16}) translate(200 462) scale(1 ${1 - feetUp * 0.45}) translate(-200 -462)`)

      // The head turn: the face slides round and squashes, then the back of the head (with its false-eye spots) shows.
      const th = (turn * Math.PI) / 180
      const faceOn = Math.cos(th) > 0
      show(p.face, faceOn)
      show(p.back, !faceOn)
      if (faceOn) setT(p.face, `translate(${Math.sin(th) * 120} 0) translate(200 176) scale(${Math.max(0.02, Math.cos(th))} 1) translate(-200 -176)`)
      else setT(p.back, `translate(${Math.sin(th + Math.PI) * 120} 0) translate(200 176) scale(${Math.max(0.02, -Math.cos(th))} 1) translate(-200 -176)`)

      // Eyes: owl blinks close from the top; happy arcs when cheering.
      const c = Math.max(0, Math.min(1, 1 - f.blink))
      const lidY = -42 + 84 * c
      const ly = Math.min(lidY, 30)
      const w = 40 * Math.sqrt(Math.max(0, 1 - (ly / 40) ** 2))
      for (const [openG, arc, pupil, lidP, lineP] of [
        [p.openL, p.happyL, p.pupilL, p.lidL, p.lidLineL],
        [p.openR, p.happyR, p.pupilR, p.lidR, p.lidLineR],
      ] as const) {
        show(openG, !happy)
        show(arc, happy)
        setT(pupil, `translate(${f.look.x * 9} ${f.look.y * 6 - lookUp * 9})`)
        setA(lidP, 'd', c > 0.02 ? `M-44 -44 L44 -44 L44 ${lidY} Q0 ${lidY + 8} -44 ${lidY} Z` : '')
        setA(lineP, 'd', c > 0.05 ? `M${-w - 2} ${ly + 2} Q0 ${ly + 8} ${w + 2} ${ly + 2}` : '')
      }

      // Beak: her voice (or a hoot) opens it into a little round "oo".
      const mo = Math.min(1, Math.max(open, f.mouth * 1.1))
      show(p.beakOpen, mo > 0.05)
      setT(p.beakOpen, `translate(200 214) scale(${0.6 + mo * 0.5} ${0.3 + mo * 0.9}) translate(-200 -214)`)
      setT(p.beak, `translate(0 ${-mo * 4})`)
    },
  })

  const wing = (s: 'L' | 'R' | 'F') => (
    <g ref={part(s === 'L' ? 'wingL' : s === 'R' ? 'wingR' : 'wingF')} style={s === 'F' ? { display: 'none' } : undefined}>
      <path fill={BROWN_DEEP} d={FEATHERS.inner} />
      <path fill={s === 'L' ? BROWN_SHADE : BROWN_DEEP} d={FEATHERS.outer} />
      <path fill={BROWN_SHADE} d={FEATHERS.middle} />
      <path {...line(3, BROWN_DEEP)} d="M2 116 L2 138" />
      {/* The light comes from the top left: it catches the left wing's outside, and leaves the right wing's in shade. */}
      <path fill={s === 'L' ? BROWN_LIGHT : BROWN_SHADE} d={COVERTS} />
      <path fill={BROWN} d="M2 -30 C26 -28 38 -2 40 28 C42 54 41 76 36 96 A12 12 0 0 1 14 104 A12 12 0 0 1 -9 104 C-22 78 -29 24 2 -30Z" />
      {[[2, 0], [20, 12], [-6, 28], [14, 40], [30, 54], [-4, 58], [14, 72], [-2, 88], [28, 86]].map(([x, y], i) => (
        <ellipse key={i} fill={SPECK} cx={x} cy={y} rx="5" ry="7.5" transform={`rotate(-8 ${x} ${y})`} />
      ))}
    </g>
  )
  const feet = (
    <g ref={part('feet')}>
      {[158, 242].map((x) => (
        <g key={x} transform={`translate(${x} 462) scale(1.2)`}>
          <path fill={FEET} d={FOOT} />
          {/* The round body shades the top of them. */}
          <path fill={FEET_SHADE} d="M-20 -10 C-14 -18 14 -18 20 -10 C23 -7 25 -3 25 1 C10 6 -10 6 -25 1 C-25 -3 -23 -7 -20 -10Z" />
        </g>
      ))}
    </g>
  )
  const body = (
    <>
      <clipPath id={`${uid}body`}>
        <path d={BODY} />
      </clipPath>
      <clipPath id={`${uid}belly`}>
        <path d={BELLY} />
      </clipPath>
      {/* Her back and sides sit in the shade behind the wings, so the wings read without a line. */}
      <path fill={BROWN_SHADE} d={BODY} />
      <g clipPath={`url(#${uid}body)`}>
        <path fill={BROWN_DEEP} d="M40 270 C90 330 310 330 360 270 L360 190 L40 190Z M40 404 C100 462 300 462 336 350 L370 300 L370 480 L40 480Z" />
      </g>
      {BODY_SPECKS.map(([x, y], i) => (
        <ellipse key={i} fill={SPECK_SHADE} cx={x} cy={y} rx="6" ry="8.5" />
      ))}
      <path fill={CREAM} d={BELLY} />
      <g clipPath={`url(#${uid}belly)`}>
        <path fill={CREAM_SHADE} d="M90 250 L90 296 C140 326 260 326 310 296 L310 250Z M274 280 C286 360 268 440 130 436 L130 470 L310 470 L310 280Z" />
      </g>
      {CHEVRONS.map(([x, y], i) => (
        <path key={i} {...line(4.5, x > 260 || y > 420 || (x > 240 && y > 400) ? CHEVRON_SHADE : CHEVRON)} d={`M${x - 8} ${y - 4} L${x} ${y + 4} L${x + 8} ${y - 4}`} />
      ))}
    </>
  )
  const eye = (s: 'L' | 'R') => (
    <g key={s} transform={`translate(${s === 'L' ? 142 : 258} 170)`}>
      <clipPath id={`${uid}eye${s}`}>
        <circle r="42" />
      </clipPath>
      {/* The hollow behind her glasses; her eyelids are the same color. */}
      <circle r="52" fill={FACE_SHADE} />
      <g ref={part(s === 'L' ? 'openL' : 'openR')}>
        <g clipPath={`url(#${uid}eye${s})`}>
          <circle r="42" fill={IRIS_SHADE} />
          <circle cx="-1" cy="4" r="36" fill={IRIS} />
          <g ref={part(s === 'L' ? 'pupilL' : 'pupilR')}>
            <circle r="27" fill={EYE} />
            <circle cx="-9" cy="-10" r="9" fill="#fff" />
            <circle cx="10" cy="10" r="4" fill="#fff" />
          </g>
          <path ref={part(s === 'L' ? 'lidL' : 'lidR')} fill={FACE_SHADE} d="" />
        </g>
        <path ref={part(s === 'L' ? 'lidLineL' : 'lidLineR')} {...line(5, EYE)} d="" />
      </g>
      <path ref={part(s === 'L' ? 'happyL' : 'happyR')} {...line(7, EYE)} d="M-26 8 Q0 -22 26 8" style={{ display: 'none' }} />
    </g>
  )
  const speck = ([x, y, rot = 0]: number[], i: number) => (
    <ellipse key={i} fill={(x > 312 && x < 340) || y > 250 ? SPECK_SHADE : SPECK} cx={x} cy={y} rx="6" ry="9" transform={`rotate(${rot} ${x} ${y})`} />
  )
  const head = (
    <g ref={part('head')}>
      <clipPath id={`${uid}head`}>
        <path d={HEAD} />
      </clipPath>
      <path fill={BROWN} d={HEAD} />
      <g clipPath={`url(#${uid}head)`}>
        <path fill={BROWN_LIGHT} d="M44 206 C58 122 130 66 262 44 L240 20 L40 20Z" />
        {/* Shade down the right and under her chin, where the ruff of feathers meets the body. */}
        <path fill={BROWN_SHADE} d="M306 60 C342 130 342 204 300 250 Q284 268 266 262 Q252 278 234 270 Q218 284 200 276 Q182 284 166 270 Q148 278 134 262 Q116 266 100 250 Q84 250 74 236 L40 220 L40 310 L370 310 L370 60Z" />
        {/* The back of her head: speckles and the two pale "false eye" spots real little owls have. */}
        <g ref={part('back')} style={{ display: 'none' }}>
          {BACK_SPECKS.map(speck)}
          <path fill={CREAM} d="M132 178 C146 156 178 160 184 184 C176 202 146 204 132 178Z M268 178 C254 156 222 160 216 184 C224 202 254 204 268 178Z" />
          <path {...line(4, BROWN_SHADE)} d="M200 132 L200 226" />
        </g>
        {/* The face: disc, eyes, glasses, beak, blush. It slides and squashes when her head turns. */}
        <g ref={part('face')}>
          {HEAD_SPECKS.map(speck)}
          {SIDE_SPECKS.map(speck)}
          <path fill={FACE_SHADE} d={FACE_DISC} />
          <path fill={FACE} d="M200 108 C232 92 288 96 308 146 C324 190 300 236 252 243 C230 246 214 240 200 232 C186 242 168 249 144 246 C90 238 62 194 78 150 C100 96 168 92 200 108Z" />
          <ellipse fill={BLUSH} cx="110" cy="228" rx="21" ry="12" />
          <ellipse fill={BLUSH} cx="290" cy="228" rx="21" ry="12" />
          {eye('L')}
          {eye('R')}
          {/* Round pink glasses: a lit rim, darker at the lower right, a bridge and little side arms. */}
          <g fill="none" strokeLinecap="round" strokeWidth="11">
            <path d="M88 166 L64 161 M312 166 L336 161" stroke={GLASSES_SHADE} />
            <path d="M193 153 Q200 147 207 153" stroke={GLASSES_SHADE} />
            {[142, 258].map((x) => (
              <g key={x} transform={`translate(${x} 170)`}>
                <circle r="53" stroke={GLASSES} />
                <path d="M55 -20 A58.5 58.5 0 0 1 -20 55 A73 73 0 0 0 55 -20Z" fill={GLASSES_SHADE} />
                <path d="M-51 -10 A52 52 0 0 1 -14 -50" stroke={GLASSES_LIGHT} strokeWidth="5" />
              </g>
            ))}
          </g>
          <g ref={part('beakOpen')} style={{ display: 'none' }}>
            <ellipse cx="200" cy="223" rx="20" ry="20" fill={BEAK_SHADE} />
            <ellipse cx="200" cy="222" rx="15" ry="15" fill="#8E3432" />
            <ellipse cx="200" cy="229" rx="9" ry="6" fill={TONGUE} />
          </g>
          <g ref={part('beak')}>
            <path fill={BEAK} d="M182 197 Q200 184 218 197 Q214 216 200 233 Q186 216 182 197Z" />
            <path fill={BEAK_SHADE} d="M205 190 Q212 192 218 197 Q214 216 200 233 Q208 210 205 190Z" />
          </g>
        </g>
      </g>
    </g>
  )
  return (
    <svg ref={svg} viewBox="0 0 400 480" onClick={onTap} role={onTap ? 'button' : undefined} aria-label={onTap ? 'Civetta' : undefined} style={{ height, overflow: 'visible', display: 'block', cursor: onTap ? 'pointer' : undefined, transform: flip ? 'scaleX(-1)' : undefined, ...style }}>
      <ellipse ref={part('shadow')} rx="130" ry="12" fill={INK} opacity="0.16" />
      <g ref={part('root')}>
        {feet}
        <g ref={part('body')}>{body}</g>
        {wing('L')}
        {wing('R')}
        {head}
        {wing('F')}
      </g>
    </svg>
  )
})
