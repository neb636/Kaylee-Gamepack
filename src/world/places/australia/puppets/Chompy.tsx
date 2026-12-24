// Chompy the mama crocodile: a layered SVG puppet in side view, facing right, drawn flat with no outline: every part has
// a base, a shade below and to the right, and a light on top, and tones alone keep the parts apart. She breathes, blinks, watches her finger,
// her tail sways on springs (it lags and swishes after every move), and her long lower jaw is hinged: it opens with her
// voice and wider as a baby comes near her snout. Actions: snap, gulp, swim, cheer, dance, wiggle, nod.
// `inMouth` shows babies peeking out between her teeth; `babies` rides them on her head and back.
import { forwardRef, useId, useRef, type CSSProperties } from 'react'
import { bell, clamp, lerp, setA, setT, show, smooth, span, spring, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { art } from '../art'

export interface ChompyProps {
  height: string
  style?: CSSProperties
  /** Babies peeking out of her mouth (0-3): mama crocs carry their hatchlings to the water in their mouths. */
  inMouth?: number
  /** Babies riding on her head and back (0-3). */
  babies?: number
}

// The same leaf green, cream and pink as her hatchlings (assets/baby-croc.svg), so they read as one family.
const INK = '#35532F'
const SKIN = '#97C76D'
const SKIN_LIGHT = '#C3E59A'
const SKIN_SHADE = '#7BAE56'
const SKIN_FAR = '#6AA04C' // the far legs, behind everything
const SKIN_DARK = '#5B9447'
const SKIN_DEEP = '#4A7E3A'
const BELLY = '#F7ECC0'
const BELLY_SHADE = '#DDC285'
const PLATE = '#CFB273'
const PINK = '#FBA8A6'
const BOW = '#EE7F9C'
const BOW_SHADE = '#CF5C80'
const BOW_LIGHT = '#FBAFC1'
const THROAT = '#8E2A55'
const THROAT_DEEP = '#6B1D45'
const MOUTH = '#D9507F'
const TONGUE = '#FF8DB1'
const TONGUE_LINE = '#E86D98'
const TOOTH = '#FFFDF8'
const TOOTH_SHADE = '#E6DBD6'

// Key points (viewBox 0 0 720 400, ground at y = 380).
const HIP: [number, number] = [182, 268] // where the tail joins the body
const NECK: [number, number] = [430, 262] // the head turns here
const HINGE: [number, number] = [472, 262] // the lower jaw turns here
const UPPER_TIP: [number, number] = [662, 258]
/** The top edge of the lower jaw, in jaw space (the hinge is 0,0). */
const FLOOR_Y = -8
/** How far the throat reaches forward from the hinge before the mouth is open air. */
const THROAT_LEN = 74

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
// nose bump, all one shape.
const HEAD = 'M396 226 C392 176 414 132 452 126 C460 100 506 96 520 116 C530 98 566 102 574 130 C578 148 579 166 580 180 C596 197 620 201 647 191 Q660 169 676 184 C695 180 705 198 700 216 Q699 247 662 256 C618 265 536 254 482 262 Q413 272 396 226Z'
// Lower jaw, drawn around its hinge (0,0) closed: tucked under the snout, with a pale chin and throat.
const JAW = 'M-26 -2 C-24 26 10 42 60 42 C110 42 158 30 186 10 C196 2 192 -8 180 -8 L-10 -8 C-22 -8 -26 -6 -26 -2Z'
const CHIN = 'M-22 12 C-6 34 30 42 60 42 C110 42 158 30 186 10 C176 26 140 18 100 20 C50 22 6 22 -22 12Z'
/** The shade her upper lip drops on the top of the jaw, so the white teeth show against it. */
const LIP_SHADE = 'M-26 -8 L188 -8 C196 -6 194 4 186 10 C150 13 120 12 90 12 C40 13 0 14 -25 8Z'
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
  // `side` = +1 is the outside (bottom) edge, -1 the inside (top) edge; `k` scales how far out from the middle (a function of `u` tapers it).
  const edge = (side: number, k: number | ((u: number) => number) = 1) =>
    pts.map(([px, py, pa], i) => {
      const w = width(i / TAIL_N) * (typeof k === 'number' ? k : k(i / TAIL_N)) * side
      return `${(px - Math.sin(pa) * w).toFixed(1)} ${(py + Math.cos(pa) * w).toFixed(1)}`
    })
  const top = edge(-1)
  const bottom = edge(1)
  const [tx, ty, ta] = pts[TAIL_N]
  const cap = `Q${(tx + Math.cos(ta) * 12).toFixed(1)} ${(ty + Math.sin(ta) * 12).toFixed(1)} `
  const d = `M${top.join(' L')} ${cap}${bottom[TAIL_N]} L${[...bottom].reverse().join(' L')}Z`
  /** A stripe along the tail, from `k1` to `k2` of the way out from the middle. */
  const stripe = (k1: number, k2: number) => `M${edge(1, k1).join(' L')} L${edge(1, k2).reverse().join(' L')}Z`
  // The pale underside (a band along the outside of the curl) with its shade, the green shade above it, and the light on top.
  return { d, band: stripe(-1, -0.3), rim: stripe(-1, -0.76), shade: stripe(-0.32, -0.06), light: `M${edge(1).join(' L')} L${edge(1, (u) => 1 - 0.24 * Math.min(1, u * 3)).reverse().join(' L')}Z`, pts, width }
}

type Part =
  | 'root'
  | 'body'
  | 'tail'
  | 'tailBand'
  | 'tailRim'
  | 'tailShade'
  | 'tailLight'
  | 'tailSpots'
  | 'tailBumps'
  | 'head'
  | 'passengers'
  | 'jaw'
  | 'throat'
  | 'floor'
  | 'tongue'
  | 'legFL'
  | 'legFR'
  | 'legBL'
  | 'legBR'
  | 'blush'
  | 'bow'
  | 'rider0'
  | 'rider1'
  | 'rider2'
  | `eye${'N' | 'F'}${'Open' | 'Pupil' | 'Lid' | 'Happy'}`

/** Chompy the crocodile. Actions: snap, gulp, swim, cheer, dance, wiggle, nod. Voice: chompy. */
export const Chompy = forwardRef<PuppetHandle, ChompyProps>(function Chompy({ height, style, inMouth = 0, babies = 0 }, ref) {
  const id = useId().replace(/:/g, '')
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
      setA(p.tailRim, 'd', tail.rim)
      setA(p.tailShade, 'd', tail.shade)
      setA(p.tailLight, 'd', tail.light)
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
      // The pink inside belongs to the lower jaw only (a floor and a tongue that swing with it); the upper jaw has none.
      // They meet in a dark throat at the back corner, so the open front of her mouth is open air.
      const a = (j * Math.PI) / 180
      const k = clamp(j / 30)
      setA(p.floor, 'd', floorPath(k))
      setT(p.tongue, `translate(0 ${FLOOR_Y}) scale(1 ${(0.3 + 0.7 * k).toFixed(3)}) translate(0 ${-FLOOR_Y})`)
      setA(p.throat, 'd', throatPath(a))
      show(p.throat, j > 1.5)
      // Legs swing together for hops and dances, and paddle in turn (diagonal pairs) when she swims.
      setT(p.legFL, `rotate(${legSwing + paddle} 404 300)`)
      setT(p.legBL, `rotate(${legSwing - paddle} 226 300)`)
      setT(p.legFR, `rotate(${-legSwing * 0.8 - paddle} 436 296)`)
      setT(p.legBR, `rotate(${-legSwing * 0.8 + paddle} 258 296)`)
      setT(p.blush, `translate(462 232) scale(${blush})`)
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
        <ellipse rx="24" ry="28" />
      </clipPath>
      <g ref={part(`eye${side}Open`)}>
        <ellipse rx="22" ry="25" fill="#fff" />
        {/* A big dark eye with a green rim and two glints. */}
        <g ref={part(`eye${side}Pupil`)}>
          <ellipse cx="2.5" cy="1.5" rx="17.5" ry="20.5" fill={`url(#${id}-iris)`} />
          <circle cx="-4.5" cy="-7" r="6.6" fill="#fff" />
          <circle cx="9.5" cy="11" r="2.9" fill="#fff" />
        </g>
        <path d="M-23 -7 C-20 -21 -9 -27 1 -27 C11 -27 20 -20 22.5 -7 C17 -16 10 -21.5 1 -21.5 C-9 -21.5 -17 -17 -23 -7Z" fill={INK} />
        {/* The lid's round lower edge is her lash line and slides over the upper one, so a blink reads as a closed eye. */}
        <rect ref={part(`eye${side}Lid`)} x="-28" y="-32" width="56" height="0" rx="28" ry="22" fill={SKIN} stroke={INK} strokeWidth="5" clipPath={`url(#${id}-eye${side})`} />
        <path d={side === 'N' ? 'M-20 -13 L-29 -17 M-14 -20 L-21 -27' : 'M19 -13 L27 -18 M13 -20 L19 -27'} stroke={INK} strokeWidth="4" strokeLinecap="round" />
      </g>
      <path ref={part(`eye${side}Happy`)} d="M-16 4 Q0 -16 16 4" fill="none" stroke={INK} strokeWidth="5.5" strokeLinecap="round" style={{ display: 'none' }} />
      {/* A soft light on the eye bump. */}
      <path d="M-17 -34 Q0 -46 18 -35 Q1 -40 -17 -34Z" fill={SKIN_LIGHT} />
    </g>
  )

  // Chunky legs: a round haunch, a short ankle and a foot pointing forward with cream claws. A crescent of shade on the
  // body behind each near haunch lifts it off her side. Far legs sit behind the body in a darker green.
  const legPath = (x: number, y: number) =>
    `M${x - 34} ${y - 14} C${x - 40} ${y + 20} ${x - 32} ${y + 48} ${x - 30} ${y + 62} C${x - 32} ${y + 74} ${x - 24} ${y + 80} ${x - 10} ${y + 80} L${x + 40} ${y + 80} C${x + 58} ${y + 80} ${x + 60} ${y + 60} ${x + 42} ${y + 56} C${x + 32} ${y + 54} ${x + 26} ${y + 46} ${x + 28} ${y + 34} C${x + 34} ${y + 8} ${x + 30} ${y - 18} ${x + 8} ${y - 26} C${x - 12} ${y - 32} ${x - 30} ${y - 28} ${x - 34} ${y - 14}Z`
  const claws = (x: number, y: number, fill: string) =>
    [x + 5, x + 22, x + 39].map((tx) => <path key={tx} d={`M${tx - 6.5} ${y + 80} C${tx - 8} ${y + 66} ${tx + 6} ${y + 64} ${tx + 7} ${y + 80}Z`} fill={fill} />)
  /** A leg in its shade tone with the base laid over it, up and to the left, clipped to the leg. */
  const leg = (name: Part, x: number, y: number, base: string, shade: string) => (
    <>
      <clipPath id={`${id}-${name}`}>
        <path d={legPath(x, y)} />
      </clipPath>
      <path d={legPath(x, y)} fill={shade} />
      <g clipPath={`url(#${id}-${name})`}>
        <path d={legPath(x, y)} fill={base} transform="translate(-9 -5)" />
      </g>
    </>
  )
  const farLeg = (name: Part, x: number, y: number) => (
    <g ref={part(name)}>
      {leg(name, x, y, SKIN_FAR, SKIN_DARK)}
      {claws(x, y, BELLY_SHADE)}
    </g>
  )
  const nearLeg = (name: Part, x: number, y: number) => (
    <g ref={part(name)}>
      <path d={`M${x - 24} ${y - 25} C${x - 4} ${y - 42} ${x + 44} ${y - 36} ${x + 41} ${y + 6} C${x + 40} ${y + 20} ${x + 36} ${y + 28} ${x + 28} ${y + 34} L${x} ${y}Z`} fill={SKIN_SHADE} />
      {leg(name, x, y, SKIN, SKIN_SHADE)}
      <path d={`M${x - 30} ${y + 8} C${x - 30} ${y - 12} ${x - 18} ${y - 23} ${x + 2} ${y - 22} C${x - 12} ${y - 16} ${x - 22} ${y - 8} ${x - 30} ${y + 8}Z`} fill={SKIN_LIGHT} />
      <circle cx={x - 8} cy={y + 12} r="8" fill={SKIN_DARK} />
      <circle cx={x + 10} cy={y + 24} r="5" fill={SKIN_DARK} />
      <circle cx={x - 4} cy={y + 34} r="4.5" fill={SKIN_DARK} />
      {claws(x, y, BELLY)}
    </g>
  )
  /** A rounded scute, `h` tall, its right side in shade. */
  const scute = (h: number) => (
    <>
      <path d={`M-19 2 Q-9 ${-h * 0.45} -3 ${-h + 2} Q0 ${-h - 2} 3 ${-h + 2} Q9 ${-h * 0.45} 19 2Z`} fill={SKIN_DARK} />
      <path d={`M1 ${-h} Q2 ${-h} 3 ${-h + 2} Q9 ${-h * 0.45} 19 2 L6 2 Q5 ${-h * 0.5} 1 ${-h}Z`} fill={SKIN_DEEP} />
    </>
  )
  const TAIL = tailPath(0, 0)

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
        <radialGradient id={`${id}-iris`} cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#3D5F3A" />
          <stop offset="0.55" stopColor="#1C2A22" />
          <stop offset="0.8" stopColor="#1C2A22" />
          <stop offset="1" stopColor="#4F8246" />
        </radialGradient>
        <clipPath id={`${id}-body`}>
          <path d={BODY} />
        </clipPath>
        <clipPath id={`${id}-belly`}>
          <path d={BELLY_PATH} />
        </clipPath>
        <clipPath id={`${id}-head`}>
          <path d={HEAD} />
        </clipPath>
        <clipPath id={`${id}-jaw`}>
          <path d={JAW} />
        </clipPath>
      </defs>
      <g ref={part('root')} strokeLinejoin="round">
        {/* Far legs and the bumps on the back and tail sit behind. */}
        {farLeg('legFR', 436, 296)}
        {farLeg('legBR', 258, 296)}
        <g ref={part('tailBumps')}>
          {Array.from({ length: 7 }, (_, i) => (
            <g key={i}>
              <g transform="scale(-1 -1)">{scute(27)}</g>
            </g>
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
          <g key={x} transform={`translate(${x + 1} ${y + 8})`}>
            {scute(30)}
          </g>
        ))}
        <g ref={part('body')}>
          <path d={BODY} fill={SKIN} />
          {/* Light along her back, shade above the cream belly and under her head, and belly plates. */}
          <g clipPath={`url(#${id}-body)`}>
            <path d="M190 224 C230 180 290 178 330 180 C380 182 420 198 446 232 C416 206 376 199 326 198 C276 197 226 204 190 224Z" fill={SKIN_LIGHT} />
            <path d={BELLY_PATH} fill={SKIN_SHADE} transform="translate(0 -15)" />
            <path d={HEAD} fill={SKIN_SHADE} transform="translate(-13 9)" />
          </g>
          <path d={BELLY_PATH} fill={BELLY_SHADE} />
          <g clipPath={`url(#${id}-belly)`}>
            <path d="M150 260 H470 V300 C440 330 400 340 316 341 C240 342 190 330 150 300Z" fill={BELLY} />
          </g>
          <path d="M296 337 q-4 6 -3 11 M320 339 q-4 5 -3 9 M344 338 q-4 5 -3 10 M366 336 q-4 5 -3 11" fill="none" stroke={PLATE} strokeWidth="4" strokeLinecap="round" />
          {SPOTS.map(([x, y, r]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={SKIN_DARK} />
          ))}
        </g>
        {/* The tail is filled over the body, so its pale underside flows into her belly without a break. */}
        <path ref={part('tail')} d={TAIL.d} fill={SKIN} />
        <path ref={part('tailLight')} d={TAIL.light} fill={SKIN_LIGHT} />
        <path ref={part('tailShade')} d={TAIL.shade} fill={SKIN_SHADE} />
        <path ref={part('tailBand')} d={TAIL.band} fill={BELLY} />
        <path ref={part('tailRim')} d={TAIL.rim} fill={BELLY_SHADE} />
        <g ref={part('tailSpots')}>
          {Array.from({ length: 5 }, (_, i) => (
            <ellipse key={i} rx="9" ry="7" fill={SKIN_DARK} />
          ))}
        </g>
        {nearLeg('legBL', 226, 300)}
        <g ref={part('head')}>
          {/* The inside of the mouth sits behind the upper head: a dark throat at the back, and a pink floor and tongue
              that swing with the lower jaw. */}
          <path ref={part('throat')} fill={`url(#${id}-throat)`} style={{ display: 'none' }} />
          <g ref={part('jaw')} transform={`translate(${HINGE[0]} ${HINGE[1]})`}>
            <path ref={part('floor')} d={floorPath(0)} fill={`url(#${id}-floor)`} />
            {/* A soft tongue lying along the lower jaw (hidden under the snout while the mouth is shut). */}
            <g ref={part('tongue')}>
              <path d="M-8 -8 C2 -22 40 -29 84 -28 C112 -27 132 -22 132 -15 C132 -10 124 -8 114 -8Z" fill={TONGUE} />
              <path d="M34 -18 C58 -21 84 -21 108 -17" fill="none" stroke={TONGUE_LINE} strokeWidth="3.5" strokeLinecap="round" />
            </g>
            {LOWER_TEETH.map((x) => (
              <g key={x}>
                <path d={`M${x - 11} -6 C${x - 8} -30 ${x + 8} -30 ${x + 11} -6Z`} fill={TOOTH_SHADE} />
                <path d={`M${x - 11} -6 C${x - 8} -28 ${x + 2} -28 ${x + 5} -6Z`} fill={TOOTH} />
              </g>
            ))}
            {/* Her whole lower jaw is cream, like her belly, with plates under the chin. */}
            <path d={JAW} fill={BELLY} />
            <g clipPath={`url(#${id}-jaw)`}>
              <path d={CHIN} fill={BELLY_SHADE} transform="translate(0 7)" />
              <path d={LIP_SHADE} fill={BELLY_SHADE} />
            </g>
            <path d="M34 19 q-3 7 0 15 M68 20 q-3 7 0 15 M102 19 q-3 6 0 12 M134 17 q-3 4 0 7" fill="none" stroke={PLATE} strokeWidth="3.5" strokeLinecap="round" />
          </g>
          <path d={HEAD} fill={SKIN_SHADE} />
          <g clipPath={`url(#${id}-head)`}>
            <path d={HEAD} fill={SKIN} transform="translate(-6 -9)" />
            {/* Light on the crown and along the top of her snout. */}
            <path d="M400 206 C396 164 418 128 456 122 L474 128 C440 138 420 160 414 206 C412 216 402 216 400 206Z" fill={SKIN_LIGHT} />
            <path d="M584 184 C604 200 624 201 644 190 C652 180 660 176 670 181 C660 184 655 192 648 199 C626 210 602 206 584 184Z" fill={SKIN_LIGHT} />
          </g>
          <g fill={SKIN_DARK}><circle cx="596" cy="216" r="3.6"/><circle cx="608" cy="221" r="2.8"/><circle cx="617" cy="214" r="2.2"/><circle cx="424" cy="212" r="4"/><circle cx="414" cy="226" r="3"/><circle cx="430" cy="228" r="2.4"/></g>
          {UPPER_TEETH.map((x) => (
            <path key={x} d={`M${x - 10} ${UPPER_TIP[1] - 2} C${x - 7} ${UPPER_TIP[1] + 16} ${x + 7} ${UPPER_TIP[1] + 16} ${x + 10} ${UPPER_TIP[1] - 2}Z`} fill={TOOTH} />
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
          <ellipse ref={part('blush')} rx="22" ry="13" fill={PINK} transform="translate(462 232)" />
          <g transform="translate(-14 6)">
            <g ref={part('bow')}>
              <path d="M452 118 C424 84 402 116 415 135 C426 150 446 130 452 118Z M452 118 C474 80 504 106 493 129 C484 148 460 130 452 118Z" fill={BOW} />
              <path d="M452 119 C440 118 428 124 417 137 C428 148 446 130 452 119Z M452 119 C466 118 480 122 491 132 C482 146 460 130 452 119Z" fill={BOW_SHADE} />
              <path d="M416 118 C418 107 427 103 435 107 C427 108 421 112 416 118Z M470 107 C478 99 488 102 491 111 C484 106 478 105 470 107Z" fill={BOW_LIGHT} />
              <circle cx="452" cy="120" r="11.5" fill={BOW_SHADE} />
              <circle cx="451" cy="118.5" r="9.5" fill={BOW} />
              <path d="M444 117 C445 111 451 109 455 112 C450 112 447 114 444 117Z" fill={BOW_LIGHT} />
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
