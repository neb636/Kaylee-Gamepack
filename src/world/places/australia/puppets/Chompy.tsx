// Chompy the mama crocodile: a layered SVG puppet in side view, facing right. She breathes, blinks, watches her finger,
// her tail sways on springs (it lags and swishes after every move), and her long lower jaw is hinged: it opens with her
// voice and wider as a baby comes near her snout. Actions: snap, gulp, swim, cheer, dance, wiggle, nod.
// `inMouth` shows babies peeking out between her teeth; `babies` rides them on her head and back.
import { forwardRef, useId, useRef, type CSSProperties } from 'react'
import { bell, clamp, lerp, setA, setT, show, smooth, span, spring, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { art } from '../art'
import { inkPass, useInk } from '../../../kit/ink'

export interface ChompyProps {
  height: string
  style?: CSSProperties
  /** Babies peeking out of her mouth (0-3): mama crocs carry their hatchlings to the water in their mouths. */
  inMouth?: number
  /** Babies riding on her head and back (0-3). */
  babies?: number
}

// The same leaf green, cream and ink as her hatchlings (assets/baby-croc.svg), so they read as one family.
const INK = '#35532F'
const SKIN = '#97C76D'
const SKIN_LIGHT = '#C3E59A'
const SKIN_SHADE = '#7BAE56'
const SKIN_DARK = '#5B9447'
const BELLY = '#F7ECC0'
const BELLY_SHADE = '#EBD9A0'
const PLATE = '#DCC98F'
const PINK = '#FF9DA6'
const BOW = '#E97C96'
const THROAT = '#8E2A55'
const THROAT_DEEP = '#6B1D45'
const MOUTH = '#D9507F'
const TONGUE = '#FF8DB1'
const TONGUE_LINE = '#E86D98'
const TOOTH = '#FFF7F0'
const W = 5

// Key points (viewBox 0 0 720 400, ground at y = 380).
const HIP: [number, number] = [182, 268] // where the tail joins the body
const NECK: [number, number] = [430, 262] // the head turns here
const HINGE: [number, number] = [472, 262] // the lower jaw turns here
const UPPER_TIP: [number, number] = [662, 258]
/** The top edge of the lower jaw, in jaw space (the hinge is 0,0). */
const FLOOR_Y = -8
/** How far the throat reaches forward from the hinge before the mouth is open air. */
const THROAT_LEN = 74

/** The roof of her mouth: a pink band under the upper lip, `k` (0-1) thick. */
const palatePath = (k: number) => `M470 262 L654 254 C650 ${(258 + 22 * k).toFixed(1)} 612 ${(262 + 28 * k).toFixed(1)} 560 ${(263 + 26 * k).toFixed(1)} C520 ${(264 + 22 * k).toFixed(1)} 490 ${(264 + 12 * k).toFixed(1)} 470 262Z`
/** The floor of her mouth, in jaw space: a pink band lying on the lower jaw, `k` (0-1) thick. */
const floorPath = (k: number) => {
  const y = (h: number) => (FLOOR_Y - h * (0.3 + 0.7 * k)).toFixed(1)
  return `M-12 ${FLOOR_Y} C0 ${y(20)} 34 ${y(29)} 80 ${y(29)} C128 ${y(29)} 166 ${y(17)} 182 ${FLOOR_Y}Z`
}
/** The dark back of her mouth, where the two jaws meet: a wedge from the hinge with a hollow front edge. `a` in radians. */
function throatPath(a: number) {
  const ux = HINGE[0] + THROAT_LEN
  const uy = HINGE[1] - 3
  const lx = HINGE[0] + Math.cos(a) * THROAT_LEN - Math.sin(a) * FLOOR_Y
  const ly = HINGE[1] + Math.sin(a) * THROAT_LEN + Math.cos(a) * FLOOR_Y
  const pull = 0.2 // how far the front edge curves back toward the hinge
  const mx = lerp((ux + lx) / 2, HINGE[0], pull)
  const my = lerp((uy + ly) / 2, HINGE[1], pull)
  return `M${HINGE[0] - 18} ${HINGE[1] - 10} L${ux} ${uy} Q${mx.toFixed(1)} ${my.toFixed(1)} ${lx.toFixed(1)} ${ly.toFixed(1)} L${HINGE[0] - 18} ${HINGE[1] + 4}Z`
}

const BODY = 'M156 276 C150 208 236 186 318 186 C398 186 450 214 454 266 C458 322 404 348 316 350 C230 352 160 340 156 276Z'
const BELLY_PATH = 'M176 300 C222 330 300 340 362 336 C404 332 436 318 452 290 C448 334 402 350 316 350 C236 352 184 338 176 300Z'
// A big round dome of a head with a bump over each eye, and the long snout reaching forward and rising into a round
// nose bump, all one outline.
const HEAD = 'M396 226 C392 176 414 132 452 126 C460 100 506 96 520 116 C530 98 566 102 574 130 C578 148 579 166 580 180 C596 197 620 201 647 191 Q660 169 676 184 C695 180 705 198 700 216 Q699 247 662 256 C618 265 536 254 482 262 Q413 272 396 226Z'
// Lower jaw, drawn around its hinge (0,0) closed: tucked under the snout, with a pale chin and throat.
const JAW = 'M-26 -2 C-24 26 10 42 60 42 C110 42 158 30 186 10 C196 2 192 -8 180 -8 L-10 -8 C-22 -8 -26 -6 -26 -2Z'
const CHIN = 'M-22 12 C-6 34 30 42 60 42 C110 42 158 30 186 10 C176 26 140 18 100 20 C50 22 6 22 -22 12Z'
// Teeth: small rounded cream bumps. Upper ones hang from the upper jaw line, lower ones sit on the jaw.
const UPPER_TEETH = [510, 556, 602, 642]
const LOWER_TEETH = [70, 116, 158]
// Dark green speckles on her back, in little clusters: x, y, radius.
const SPOTS: [number, number, number][] = [
  [232, 228, 8], [248, 215, 5], [219, 245, 4.5],
  [300, 214, 9], [319, 226, 6], [287, 231, 4.5],
  [366, 220, 8], [384, 235, 5], [352, 237, 4.5],
  [262, 268, 6], [277, 281, 4],
  [338, 272, 6], [353, 284, 4],
  [412, 262, 5],
]

/** The tail as one tapered shape curling up behind her, bent a little more by `a` (base) and `b` (tip), in degrees. */
const TAIL_N = 16
function tailPath(a: number, b: number) {
  const pts: [number, number, number][] = []
  let x = HIP[0] + 20
  let y = HIP[1] + 6
  let ang = Math.PI + 0.12 // leaving the hip to the left, then curling up
  const len = 255
  for (let i = 0; i <= TAIL_N; i++) {
    const u = i / TAIL_N
    pts.push([x, y, ang])
    ang += 0.075 * (0.4 + u * 1.4) + ((a * (1 - u) + b * u) * Math.PI) / 180 / TAIL_N
    x += Math.cos(ang) * (len / TAIL_N)
    y += Math.sin(ang) * (len / TAIL_N)
  }
  const width = (u: number) => lerp(58, 8, u ** 0.85)
  // `side` = +1 is the outside (bottom) edge, -1 the inside (top) edge; `k` scales how far out from the middle.
  const edge = (side: number, k = 1) =>
    pts.map(([px, py, pa], i) => {
      const w = width(i / TAIL_N) * k * side
      return `${(px - Math.sin(pa) * w).toFixed(1)} ${(py + Math.cos(pa) * w).toFixed(1)}`
    })
  const top = edge(-1)
  const bottom = edge(1)
  const [tx, ty, ta] = pts[TAIL_N]
  const cap = `Q${(tx + Math.cos(ta) * 12).toFixed(1)} ${(ty + Math.sin(ta) * 12).toFixed(1)} `
  const d = `M${top.join(' L')} ${cap}${bottom[TAIL_N]} L${[...bottom].reverse().join(' L')}Z`
  // The pale underside: a band along the outside of the curl.
  const inner = edge(-1, 0.3)
  const band = `M${top.join(' L')} L${[...inner].reverse().join(' L')}Z`
  return { d, band, pts, width }
}

type Part =
  | 'root'
  | 'body'
  | 'tail'
  | 'tailBand'
  | 'tailSpots'
  | 'tailBumps'
  | 'head'
  | 'passengers'
  | 'jaw'
  | 'throat'
  | 'palate'
  | 'floor'
  | 'tongue'
  | 'legFL'
  | 'legFR'
  | 'legBL'
  | 'legBR'
  | 'tailInk'
  | 'blush'
  | 'bow'
  | 'rider0'
  | 'rider1'
  | 'rider2'
  | `eye${'N' | 'F'}${'Open' | 'Pupil' | 'Lid' | 'Happy'}`

/** Chompy the crocodile. Actions: snap, gulp, swim, cheer, dance, wiggle, nod. Voice: chompy. */
export const Chompy = forwardRef<PuppetHandle, ChompyProps>(function Chompy({ height, style, inMouth = 0, babies = 0 }, ref) {
  const id = useId().replace(/:/g, '')
  const ink = useInk<Part>()
  const st = useRef({ tailA: spring(60, 6), tailB: spring(40, 4.5), rootRot: 0, jaw: 0 }).current
  const props = useRef({ inMouth, babies })
  props.current = { inMouth, babies }

  const { svg, part } = usePuppet<Part>(ref, {
    voice: 'chompy',
    actions: { snap: 1.0, gulp: 1.0, swim: 2.2, cheer: 1.1, dance: 1.8, wiggle: 0.7, nod: 0.7 },
    eyes: [520, 160],
    reach: [630, 262],
    frame: (f, p) => {
      const { t, dt, look } = f
      const q = f.p
      const act = f.action
      const env = smooth(span(q, 0, 0.15)) * (1 - smooth(span(q, 0.85, 1)))

      // Idle: slow breathing, a lazy tail sway, the head bobbing a little.
      const breath = Math.sin(t * 1.9)
      let sx = 1 - breath * 0.006
      let sy = 1 + breath * 0.014
      let rootY = 0
      let rootX = 0
      let rootRot = 0
      let headRot = Math.sin(t * 1.1) * 1.5 + look.y * 2
      let tailTarget = Math.sin(t * 1.3) * 10
      let tipTarget = Math.sin(t * 1.3 - 0.8) * 16
      let jaw = f.mouth * 16 + (props.current.inMouth > 0 ? 15 : 0)
      let legSwing = 0
      let paddle = 0
      let eye: 'open' | 'happy' = 'open'
      let blush = 1
      let bow = Math.sin(t * 2.2) * 2

      // A baby coming close to her snout: she lifts her head and opens wide, gently.
      if (f.near > 0.05 && !act) {
        const n = (f.near - 0.05) / 0.95
        jaw = Math.max(jaw, 8 + 26 * n)
        headRot -= 5 * n
      }

      if (act === 'snap') {
        // Anticipation: the head dips back a little, then the jaw swings wide and slams shut.
        const dip = bell(span(q, 0, 0.14))
        const open = smooth(span(q, 0.1, 0.34))
        const shut = span(q, 0.34, 0.41)
        const settle = wobble(span(q, 0.41, 1), 2)
        jaw = shut > 0 ? lerp(38, 0, shut) : 38 * open
        headRot += 5 * dip - 10 * open * (1 - shut) + settle * 3
        sx *= 1 + (shut > 0 ? settle * 0.04 : -0.03 * open)
        sy *= 1 + (shut > 0 ? -settle * 0.05 : 0.04 * open)
        tipTarget += shut > 0 ? 40 * (1 - span(q, 0.4, 0.6)) : 0
        if (shut >= 1 && q < 0.8) eye = 'happy'
      } else if (act === 'gulp') {
        const open = bell(span(q, 0, 0.6))
        jaw = Math.max(jaw, 24 * open)
        headRot += -6 * open + wobble(span(q, 0.6, 1), 2) * 3
        if (q > 0.55) eye = 'happy'
        blush = 1 + 0.4 * env
        tailTarget += 14 * bell(span(q, 0.5, 1))
      } else if (act === 'swim') {
        const s = q * Math.PI * 6
        rootRot += Math.sin(s) * 3 * env
        rootY += Math.sin(s * 2) * 6 * env
        rootX += Math.sin(s) * 6 * env
        tailTarget += Math.sin(s) * 34 * env
        tipTarget += Math.sin(s - 1) * 50 * env
        paddle = Math.sin(s * 1.5) * 24 * env
        legSwing = -10 * env
        headRot += Math.sin(s + 0.5) * 3 * env
        eye = 'happy'
      } else if (act === 'cheer') {
        const crouch = bell(span(q, 0, 0.2))
        const air = bell(span(q, 0.2, 0.7))
        const land = wobble(span(q, 0.7, 1), 2)
        sx *= 1 + crouch * 0.06 - air * 0.03 + land * 0.05
        sy *= 1 - crouch * 0.1 + air * 0.06 - land * 0.07
        rootY -= air * 50
        rootRot -= air * 5
        jaw = Math.max(jaw, 22 * env)
        tipTarget += Math.sin(q * Math.PI * 6) * 40 * env
        legSwing = air * 30
        eye = 'happy'
      } else if (act === 'dance') {
        const beat = q * Math.PI * 8
        rootRot += Math.sin(beat / 2) * 6 * bell(q)
        rootY -= Math.abs(Math.sin(beat)) * 12 * env
        tailTarget += Math.sin(beat / 2) * 30 * env
        tipTarget += Math.sin(beat / 2 - 1) * 40 * env
        jaw = Math.max(jaw, 14 * env + Math.abs(Math.sin(beat)) * 10 * env)
        legSwing = Math.sin(beat) * 20 * env
        eye = 'happy'
      } else if (act === 'wiggle') {
        const w = wobble(q, 3)
        sx *= 1 + 0.05 * w
        sy *= 1 - 0.05 * w
        rootRot += w * 4
        tipTarget += w * 30
      } else if (act === 'nod') {
        headRot += bell(q) * 10
      }

      // Follow-through: the tail lags behind the body and swishes when it rotates or lands.
      const vel = (rootRot - st.rootRot) / Math.max(dt, 0.001)
      st.rootRot = rootRot
      const ta = st.tailA.step(tailTarget - vel * 0.6 + rootY * 0.15, dt)
      const tb = st.tailB.step(tipTarget - vel * 0.9 + rootY * 0.3, dt)
      const tail = tailPath(ta, tb)
      setA(p.tail, 'd', tail.d)
      setA(p.tailBand, 'd', tail.band)
      setA(p.tailInk, 'd', tail.d)
      // Bumps along the inside of the curl and spots on the tail follow the curve.
      const place = (group: Element | undefined, from: number, step: number, out: number) => {
        const kids = group?.children
        if (!kids) return
        for (let i = 0; i < kids.length; i++) {
          const k = from + i * step
          const [px, py, pa] = tail.pts[k]
          const w = tail.width(k / TAIL_N) * out
          kids[i].setAttribute('transform', `translate(${(px - Math.sin(pa) * w).toFixed(1)} ${(py + Math.cos(pa) * w).toFixed(1)}) rotate(${((pa * 180) / Math.PI + (out > 0 ? 0 : 180)).toFixed(1)}) scale(${(1 - k / (TAIL_N * 1.5)).toFixed(3)})`)
        }
      }
      place(p.tailBumps, 1, 2, 0.97)
      place(p.tailSpots, 2, 3, 0.2)

      st.jaw += (jaw - st.jaw) * Math.min(1, dt * 22)
      const j = Math.max(0, st.jaw)
      setT(p.root, `translate(${rootX} ${rootY}) rotate(${rootRot} 310 380) translate(310 380) scale(${sx} ${sy}) translate(-310 -380)`)
      setT(p.head, `rotate(${headRot} ${NECK[0]} ${NECK[1]})`)
      setT(p.jaw, `translate(${HINGE[0]} ${HINGE[1]}) rotate(${j})`)
      setT(p.passengers, `translate(${HINGE[0]} ${HINGE[1]}) rotate(${j})`)
      // Each jaw has its own pink lining, and they only meet in a dark throat at the back corner, so the open front of
      // her mouth is open air. The linings thicken as she opens (we see more of them) and hide when she shuts.
      const a = (j * Math.PI) / 180
      const k = clamp(j / 30)
      setA(p.palate, 'd', palatePath(k))
      setA(p.floor, 'd', floorPath(k))
      setT(p.tongue, `translate(0 ${FLOOR_Y}) scale(1 ${(0.3 + 0.7 * k).toFixed(3)}) translate(0 ${-FLOOR_Y})`)
      setA(p.throat, 'd', throatPath(a))
      show(p.palate, j > 1.5)
      show(p.throat, j > 1.5)
      // Legs swing together for hops and dances, and paddle in turn (diagonal pairs) when she swims.
      setT(p.legFL, `rotate(${legSwing + paddle} 404 300)`)
      setT(p.legBL, `rotate(${legSwing - paddle} 226 300)`)
      setT(p.legFR, `rotate(${-legSwing * 0.8 - paddle} 436 296)`)
      setT(p.legBR, `rotate(${-legSwing * 0.8 + paddle} 258 296)`)
      setT(p.blush, `translate(462 232) scale(${blush})`)
      ink.sync(p)
      setT(p.bow, `rotate(${bow} 452 118)`)

      // Babies riding on her back bob out of time with each other.
      for (let i = 0; i < 3; i++) {
        const r = p[`rider${i}` as Part]
        show(r, i < props.current.babies)
        setT(r, `translate(0 ${Math.sin(t * 3 + i * 1.7) * 3 - Math.max(0, -rootY) * 0.2 * i})`)
      }

      for (const side of ['N', 'F'] as const) {
        show(p[`eye${side}Open`], eye === 'open')
        show(p[`eye${side}Happy`], eye === 'happy')
        setT(p[`eye${side}Pupil`], `translate(${look.x * 3} ${look.y * 3})`)
        const closure = 1 - f.blink
        setA(p[`eye${side}Lid`], 'height', 54 * clamp(closure))
      }
    },
  })

  // The eye masks keep the blink inside each oval as the pupils track the pointer.
  const eye = (side: 'N' | 'F', x: number, y: number, s: number) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <clipPath id={`${id}-eye${side}`}>
        <ellipse rx="22" ry="25" />
      </clipPath>
      <g ref={part(`eye${side}Open`)}>
        <ellipse rx="22" ry="25" fill="#fff" stroke={INK} strokeWidth="4.5" />
        {/* A big dark eye with a green rim and two glints. */}
        <g ref={part(`eye${side}Pupil`)}>
          <ellipse cx="2.5" cy="1.5" rx="17.5" ry="20.5" fill={`url(#${id}-iris)`} />
          <circle cx="-4.5" cy="-7" r="6.6" fill="#fff" />
          <circle cx="9.5" cy="11" r="2.9" fill="#fff" />
        </g>
        <rect ref={part(`eye${side}Lid`)} x="-26" y="-27" width="52" height="0" fill={SKIN} clipPath={`url(#${id}-eye${side})`} />
      </g>
      <path ref={part(`eye${side}Happy`)} d="M-16 4 Q0 -16 16 4" fill="none" stroke={INK} strokeWidth="5.5" strokeLinecap="round" style={{ display: 'none' }} />
      {/* A soft green lid over the eye bump. */}
      <path d="M-23 -22 Q-2 -42 23 -23" fill="none" stroke={SKIN_DARK} strokeWidth="5" strokeLinecap="round" />
    </g>
  )

  // Chunky legs: a round haunch that melts into the body, a short ankle and a foot pointing forward with cream claws.
  // Near legs share one outline with the body and tail (the ink pass), so there is no seam where they join; a soft
  // crease over the haunch shows the leg. Far legs sit behind the body with their own outline, in a darker green.
  const legPath = (x: number, y: number) =>
    `M${x - 34} ${y - 14} C${x - 40} ${y + 20} ${x - 32} ${y + 48} ${x - 30} ${y + 62} C${x - 32} ${y + 74} ${x - 24} ${y + 80} ${x - 10} ${y + 80} L${x + 40} ${y + 80} C${x + 58} ${y + 80} ${x + 60} ${y + 60} ${x + 42} ${y + 56} C${x + 32} ${y + 54} ${x + 26} ${y + 46} ${x + 28} ${y + 34} C${x + 34} ${y + 8} ${x + 30} ${y - 18} ${x + 8} ${y - 26} C${x - 12} ${y - 32} ${x - 30} ${y - 28} ${x - 34} ${y - 14}Z`
  const claws = (x: number, y: number) =>
    [x + 6, x + 22, x + 38].map((tx) => (
      <path key={tx} d={`M${tx - 7} ${y + 80} C${tx - 8} ${y + 70} ${tx + 6} ${y + 68} ${tx + 8} ${y + 78} C${tx + 8} ${y + 84} ${tx - 6} ${y + 86} ${tx - 7} ${y + 80}Z`} fill={BELLY} stroke={INK} strokeWidth="3.2" />
    ))
  const farLeg = (name: Part, x: number, y: number) => (
    <g ref={part(name)}>
      <path d={legPath(x, y)} fill={SKIN_SHADE} stroke={INK} strokeWidth={W} />
      {claws(x, y)}
    </g>
  )
  const nearLeg = (name: Part, x: number, y: number) => (
    <g ref={part(name)}>
      <path d={legPath(x, y)} fill={SKIN} />
      <path d={`M${x - 33} ${y + 26} C${x - 36} ${y + 2} ${x - 26} ${y - 22} ${x - 2} ${y - 25} C${x + 20} ${y - 26} ${x + 32} ${y - 6} ${x + 30} ${y + 22}`} fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <circle cx={x - 8} cy={y + 12} r="8" fill={SKIN_DARK} />
      <circle cx={x + 10} cy={y + 24} r="5" fill={SKIN_DARK} />
      <circle cx={x - 4} cy={y + 34} r="4.5" fill={SKIN_DARK} />
      {claws(x, y)}
    </g>
  )
  const NEAR_LEGS: [Part, number, number][] = [
    ['legBL', 226, 300],
    ['legFL', 404, 300],
  ]

  // The riders sit low enough for their feet to meet her back and crown.
  const RIDERS = [
    { x: 250, y: 113, h: 82 },
    { x: 340, y: 111, h: 82 },
    { x: 516, y: 48, h: 74 },
  ]

  return (
    <svg ref={svg} viewBox="0 0 720 400" aria-label="Chompy the crocodile" style={{ height, aspectRatio: '720 / 400', overflow: 'visible', display: 'block', ...style }}>
      <defs>
        <radialGradient id={`${id}-throat`} gradientUnits="userSpaceOnUse" cx={HINGE[0] - 10} cy={HINGE[1]} r={THROAT_LEN + 14}>
          <stop offset="0.25" stopColor={THROAT_DEEP} />
          <stop offset="1" stopColor={THROAT} />
        </radialGradient>
        <linearGradient id={`${id}-floor`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="186" y2="0">
          <stop offset="0" stopColor={THROAT} />
          <stop offset="0.45" stopColor={MOUTH} />
        </linearGradient>
        <linearGradient id={`${id}-palate`} gradientUnits="userSpaceOnUse" x1={HINGE[0]} y1="0" x2={UPPER_TIP[0]} y2="0">
          <stop offset="0" stopColor={THROAT} />
          <stop offset="0.45" stopColor={MOUTH} />
        </linearGradient>
        <radialGradient id={`${id}-iris`} cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#3D5F3A" />
          <stop offset="0.55" stopColor="#1C2A22" />
          <stop offset="0.8" stopColor="#1C2A22" />
          <stop offset="1" stopColor="#4F8246" />
        </radialGradient>
        <radialGradient id={`${id}-blush`}>
          <stop offset="0.2" stopColor={PINK} stopOpacity="0.95" />
          <stop offset="1" stopColor={PINK} stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-body`}>
          <path d={BODY} />
        </clipPath>
      </defs>
      <g ref={part('root')} strokeLinejoin="round">
        {/* Far legs and the bumps on the back and tail sit behind, each with their own outline. */}
        {farLeg('legFR', 436, 296)}
        {farLeg('legBR', 258, 296)}
        <g ref={part('tailBumps')}>
          {Array.from({ length: 7 }, (_, i) => (
            <path key={i} d="M-16 2 L0 25 L16 2Z" fill={SKIN_DARK} stroke={INK} strokeWidth="4.5" />
          ))}
        </g>
        {[
          [206, 204],
          [242, 194],
          [278, 190],
          [314, 189],
          [350, 192],
          [386, 200],
        ].map(([x, y]) => (
          <path key={x} d={`M${x - 18} ${y + 10} L${x + 2} ${y - 19} L${x + 19} ${y + 10}Z`} fill={SKIN_DARK} stroke={INK} strokeWidth="4.5" />
        ))}
        {/* One outline around the tail, body and near legs together (see ink.ts), so they read as one animal. */}
        <g {...inkPass(W, INK)}>
          <path ref={part('tailInk')} d={tailPath(0, 0).d} />
          <path d={BODY} />
          {NEAR_LEGS.map(([name, x, y]) => (
            <path key={name} ref={ink.twin(name)} d={legPath(x, y)} />
          ))}
        </g>
        <g ref={part('body')}>
          <path d={BODY} fill={SKIN} />
          {/* Light along her back, shade above the cream belly, and belly plates. */}
          <g clipPath={`url(#${id}-body)`}>
            <path d="M176 232 C214 198 280 190 330 192 C380 194 420 206 440 232" fill="none" stroke={SKIN_LIGHT} strokeWidth="9" strokeLinecap="round" opacity="0.7" />
            <path d={BELLY_PATH} fill={SKIN_SHADE} transform="translate(0 -13)" opacity="0.8" />
          </g>
          <path d={BELLY_PATH} fill={BELLY} />
          <path d="M296 337 q-4 6 -3 13 M320 339 q-4 6 -3 12 M344 338 q-4 6 -3 12 M366 336 q-4 6 -3 13" fill="none" stroke={PLATE} strokeWidth="4" strokeLinecap="round" />
          {SPOTS.map(([x, y, r]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={SKIN_DARK} />
          ))}
        </g>
        {/* The tail is filled over the body, so its pale underside flows into her belly without a break. */}
        <path ref={part('tail')} d={tailPath(0, 0).d} fill={SKIN} />
        <path ref={part('tailBand')} d={tailPath(0, 0).band} fill={BELLY} />
        <g ref={part('tailSpots')}>
          {Array.from({ length: 5 }, (_, i) => (
            <ellipse key={i} rx="9" ry="7" fill={SKIN_DARK} />
          ))}
        </g>
        {nearLeg('legBL', 226, 300)}
        <g ref={part('head')}>
          {/* The inside of the mouth sits behind the upper head: a dark throat at the back, a pink roof under the upper
              lip, and a pink floor and tongue that swing with the lower jaw. */}
          <path ref={part('throat')} fill={`url(#${id}-throat)`} style={{ display: 'none' }} />
          <path ref={part('palate')} d={palatePath(0)} fill={`url(#${id}-palate)`} stroke={INK} strokeWidth="4" style={{ display: 'none' }} />
          <g ref={part('jaw')} transform={`translate(${HINGE[0]} ${HINGE[1]})`}>
            <path ref={part('floor')} d={floorPath(0)} fill={`url(#${id}-floor)`} stroke={INK} strokeWidth="4" />
            {/* A soft tongue lying along the lower jaw (hidden under the snout while the mouth is shut). */}
            <g ref={part('tongue')}>
              <path d="M-8 -8 C2 -22 40 -29 84 -28 C112 -27 132 -22 132 -15 C132 -10 124 -8 114 -8Z" fill={TONGUE} />
              <path d="M34 -18 C58 -21 84 -21 108 -17" fill="none" stroke={TONGUE_LINE} strokeWidth="3.5" strokeLinecap="round" />
            </g>
            {LOWER_TEETH.map((x) => (
              <path key={x} d={`M${x - 10} -6 C${x - 8} -28 ${x + 8} -28 ${x + 10} -6Z`} fill={TOOTH} stroke={INK} strokeWidth="3" />
            ))}
            {/* Her whole lower jaw is cream, like her belly, with plates under the chin. */}
            <path d={JAW} fill={BELLY} stroke={INK} strokeWidth={W} />
            <path d={CHIN} fill={BELLY_SHADE} />
            <path d="M34 14 q-3 9 0 20 M68 15 q-3 9 0 20 M102 14 q-3 8 0 17 M134 11 q-3 6 0 12" fill="none" stroke={PLATE} strokeWidth="3.5" strokeLinecap="round" />
          </g>
          <path d={HEAD} fill={SKIN} stroke={INK} strokeWidth={W} />
          <path d="M419 190q5-40 34-52l14-3q-29 20-38 55Z" fill={SKIN_LIGHT} opacity="0.8" />
          <path d="M590 200q30 12 54 5" stroke={SKIN_LIGHT} strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.8" />
          <g fill={SKIN_DARK}><circle cx="596" cy="216" r="3.6"/><circle cx="608" cy="221" r="2.8"/><circle cx="617" cy="214" r="2.2"/><circle cx="424" cy="212" r="4"/><circle cx="414" cy="226" r="3"/><circle cx="430" cy="228" r="2.4"/></g>
          {UPPER_TEETH.map((x) => (
            <path key={x} d={`M${x - 9} ${UPPER_TIP[1] - 2} Q${x} ${UPPER_TIP[1] + 20} ${x + 9} ${UPPER_TIP[1] - 2}Z`} fill={TOOTH} stroke={INK} strokeWidth="3" />
          ))}
          {/* Babies peek out between her lips. */}
          <g ref={part('passengers')}>
            {Array.from({ length: Math.min(3, inMouth) }, (_, i) => (
              <svg key={i} x={36 + i * 43} y={-32} width="58" height="42" viewBox="30 2 83 60">
                <image href={art.babyCroc} width="112" height="100" />
              </svg>
            ))}
          </g>
          {/* Two nostrils on top of the nose bump: the far one peeks over the near one. */}
          <ellipse cx="674" cy="192" rx="5" ry="6" fill={INK} transform="rotate(20 674 192)" />
          <ellipse cx="654" cy="196" rx="6.5" ry="8" fill={INK} transform="rotate(-10 654 196)" />
          <path d="M626 226 Q640 234 656 232" fill="none" stroke={SKIN_DARK} strokeWidth="5" strokeLinecap="round" />
          {eye('F', 547, 152, 0.86)}
          {eye('N', 497, 156, 1.06)}
          {/* A big smile curling up at the back of her mouth. */}
          <path d="M482 262 C470 262 456 256 450 244" fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
          <ellipse ref={part('blush')} rx="27" ry="17" fill={`url(#${id}-blush)`} transform="translate(462 232)" />
          <g transform="translate(-14 6)">
            <g ref={part('bow')}>
            <path d="M452 118 C424 88 406 120 418 134 C428 146 446 128 452 118Z M452 118 C474 84 500 108 490 128 C482 144 460 128 452 118Z" fill={BOW} stroke={INK} strokeWidth="4.5" />
            <circle cx="452" cy="120" r="10" fill={BOW} stroke={INK} strokeWidth="4.5" />
            </g>
          </g>
        </g>
        {nearLeg('legFL', 404, 300)}
        {RIDERS.map((r, i) => (
          <g key={i} ref={part(`rider${i}` as Part)} style={{ display: 'none' }}>
            <image href={art.babyCroc} x={r.x - r.h / 2} y={r.y} width={r.h} height={r.h} />
          </g>
        ))}
      </g>
    </svg>
  )
})
