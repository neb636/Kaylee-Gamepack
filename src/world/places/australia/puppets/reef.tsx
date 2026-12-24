// Who lives on the Great Barrier Reef, each drawn by hand as a little puppet in the flat look (no outline: a base, a
// cool shade and a light on every part, like Shelly): the clownfish, the starfish, the shy octopus with her eight arms, the crab, the puffer fish and the seashell
// with a pearl inside. Shelly the sea turtle is in Shelly.tsx. They breathe, blink, watch a finger, and each has two
// actions: `wiggle` (a silly hello when she pokes them: the puffer puffs up, the crab snaps, the shell shows its pearl)
// and `cheer` (found!).
import { forwardRef, useId, type CSSProperties, type ReactNode } from 'react'
import { bell, setA, setT, show, smooth, span, usePuppet, wobble, type PuppetFrame, type PuppetHandle } from '../../../../sdk'
import { inkStyle } from '../../../kit/ink'

export const INK = '#3A2A33'
/** Thin strokes for small details only: a mouth, a shut eye, a crease. */
export const { line } = inkStyle(INK, 3.4, 0.75)

export type Parts = Record<string, SVGGraphicsElement | HTMLElement>
type PartRef = (name: string) => (el: SVGGraphicsElement | HTMLElement | null) => void
export interface CritterProps {
  height?: string
  style?: CSSProperties
}

/** Rises at the start of an action and settles at its end. */
export const env = (q: number) => smooth(span(q, 0, 0.15)) * (1 - smooth(span(q, 0.82, 1)))

const useClip = () => useId().replace(/[^a-z0-9]/gi, '')

/** A shape in its shade tone, with the same shape nudged up and left (`lit`) in its base tone on top, so a shade is left
 *  down its right and lower side (`litD`: another shape for the lit part). `marks` draws a pattern twice, in darker colors where the shade crosses it; `children`
 *  go on top, kept inside the shape. */
function Form({ id, d, base, shade, litD, lit = litD ? undefined : 'translate(-5 -6)', marks, children }: { id: string; d: string; base: string; shade: string; litD?: string; lit?: string; marks?: (lit: boolean) => ReactNode; children?: ReactNode }) {
  return (
    <>
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      {marks && (
        <clipPath id={`${id}-lit`}>
          <path d={litD ?? d} transform={lit} />
        </clipPath>
      )}
      <path d={d} fill={shade} />
      <g clipPath={`url(#${id})`}>
        {marks?.(false)}
        <path d={litD ?? d} fill={base} transform={lit} />
        {marks && <g clipPath={`url(#${id}-lit)`}>{marks(true)}</g>}
        {children}
      </g>
    </>
  )
}

/** An ink eye with two catchlights that blinks, looks around and smiles into a happy arc. */
export function Eye({ part, id, x, y, r }: { part: PartRef; id: string; x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g ref={part(`eye${id}`)}>
        <ellipse rx={r * 0.88} ry={r} fill={INK} />
        <g ref={part(`shine${id}`)}>
          <circle cx={-r * 0.26} cy={-r * 0.36} r={r * 0.36} fill="#fff" />
          <circle cx={r * 0.34} cy={r * 0.38} r={r * 0.17} fill="#fff" />
        </g>
      </g>
      <path ref={part(`happy${id}`)} d={`M${-r} ${r * 0.35}Q0 ${-r * 1.15} ${r} ${r * 0.35}`} {...line(Math.max(2.6, r * 0.36))} style={{ display: 'none' }} />
    </g>
  )
}
/** Call from the frame for each eye. */
export function eyes(f: PuppetFrame, p: Parts, ids: string[], r: number, happy: boolean) {
  for (const id of ids) {
    show(p[`eye${id}`], !happy)
    show(p[`happy${id}`], happy)
    setT(p[`eye${id}`], `scale(1 ${(0.12 + 0.88 * f.blink).toFixed(3)})`)
    setT(p[`shine${id}`], `translate(${(f.look.x * r * 0.22).toFixed(2)} ${(f.look.y * r * 0.22).toFixed(2)})`)
  }
}

const about = (x: number, y: number, t: string) => `translate(${x} ${y}) ${t} translate(${-x} ${-y})`
const box = (height: string, style?: CSSProperties, ratio = 1): CSSProperties => ({ height, aspectRatio: `${ratio}`, overflow: 'visible', display: 'block', ...style })

// --- The clownfish (she faces left, into the reef) ------------------------------------------------------------------

const FISH = { base: '#FF9C57', shade: '#EE7F3E', deep: '#D9662C', light: '#FFC08C', white: '#FFFFFF', whiteShade: '#DCD3F3', tip: '#6A4656', tipShade: '#543546', fin: '#FFB277' }
const FISH_BODY = 'M38 101C39 75 67 57 101 57C131 57 151 74 164 91C169 97 169 104 164 110C151 127 131 143 101 143C67 143 39 127 38 101Z'
const FISH_TAIL = 'M-6 -9C10 -13 20 -33 39 -34C49 -34 51 -27 48 -19C44 -7 44 7 48 19C51 27 49 34 39 34C20 33 10 13 -6 9Z'
const FISH_BACK = 'M66 74C70 42 94 34 112 39C128 43 138 54 142 72C120 84 90 86 66 74Z'
const FISH_UNDER = 'M80 130C80 154 94 164 106 163C119 161 124 148 125 130Z'
const FISH_FIN = 'M-4 -5C10 -11 27 -3 30 11C31 18 27 22 20 21C8 20 -3 9 -4 -5Z'
/** Her three white bands, bowed with her round side. */
const FISH_BANDS = 'M72 48C61 80 61 120 72 152H91C80 120 80 80 91 48ZM109 48C101 80 101 120 109 152H128C120 120 120 80 128 48ZM145 48C140 80 140 120 145 152H157C152 120 152 80 157 48Z'

/** Actions: wiggle (a shimmy), cheer (a loop the loop). */
export const Clownfish = forwardRef<PuppetHandle, CritterProps>(function Clownfish({ height = '100%', style }, ref) {
  const id = useClip()
  const { svg, part } = usePuppet<string>(ref, {
    actions: { wiggle: 0.8, cheer: 1.3 },
    eyes: [58, 94],
    frame: (f, p) => {
      const cheer = f.action === 'cheer'
      const e = f.action ? env(f.p) : 0
      const swim = f.t * (5 + e * 9)
      const loop = cheer ? -360 * smooth(span(f.p, 0.08, 0.9)) : 0
      const shimmy = f.action === 'wiggle' ? wobble(f.p, 3) * 14 : 0
      setT(p.root, about(100, 100, `translate(0 ${(Math.sin(f.t * 1.7) * 3 - (cheer ? bell(f.p) * 26 : 0)).toFixed(2)}) rotate(${(loop + shimmy + Math.sin(f.t * 1.1) * 2.5).toFixed(2)})`))
      setT(p.tail, `translate(152 100) rotate(${(Math.sin(swim) * 15).toFixed(2)})`)
      setT(p.fin, `translate(98 112) rotate(${(Math.sin(swim + 1) * 20 - 6).toFixed(2)})`)
      eyes(f, p, ['A'], 9.5, cheer && e > 0.2)
    },
  })
  return (
    <svg ref={svg} viewBox="0 0 200 200" style={box(height, style)}>
      <g ref={part('root')}>
        <g ref={part('tail')} transform="translate(152 100)">
          <Form id={`${id}-tail`} d={FISH_TAIL} base={FISH.base} shade={FISH.shade} lit="translate(-3 -6)" marks={(lit) => (
            <>
              <path d="M22 -44C18 -12 18 12 22 44H37C32 12 32 -12 37 -44Z" fill={lit ? FISH.white : FISH.whiteShade} />
              <path d="M35 -44C30 -12 30 12 35 44H60V-44Z" fill={lit ? FISH.tip : FISH.tipShade} />
            </>
          )}>
            {/* the shade of her body on its root */}
            <path d="M-10 -24H8C17 -10 17 10 8 24H-10Z" fill={FISH.deep} />
          </Form>
        </g>
        <Form id={`${id}-back`} d={FISH_BACK} base={FISH.shade} shade={FISH.deep} lit="translate(-5 0)">
          <path d="M116 34C124 44 128 56 128 74H150V34Z" fill={FISH.tip} />
          <path d="M86 44C83 50 82 55 82 62M103 39C102 46 102 52 103 60" {...line(2.4, FISH.deep)} />
        </Form>
        <Form id={`${id}-under`} d={FISH_UNDER} base={FISH.shade} shade={FISH.deep}>
          <path d="M112 170C114 160 114 150 112 128H132V170Z" fill={FISH.tip} />
        </Form>
        <Form id={`${id}-body`} d={FISH_BODY} base={FISH.base} shade={FISH.shade} lit="translate(-5 -10)" marks={(lit) => <path d={FISH_BANDS} fill={lit ? FISH.white : FISH.whiteShade} />}>
          <ellipse cx="58" cy="113" rx="8" ry="5.4" fill="#FF7F92" />
        </Form>
        <path d="M46.5 87C50 80 55 75 61 72" {...line(5, FISH.light)} />
        <Eye part={part} id="A" x={56} y={94} r={9.5} />
        <path d="M41 107Q46 113.5 52.5 109.5" {...line(2.6)} />
        <g ref={part('fin')} transform="translate(98 112)">
          <Form id={`${id}-fin`} d={FISH_FIN} base={FISH.fin} shade={FISH.deep} lit="translate(-2.5 -3.5)">
            <path d="M7 1Q15 4 20 11M5 6Q10 10 14 15" {...line(1.9, FISH.shade)} />
          </Form>
        </g>
      </g>
    </svg>
  )
})

// --- The starfish ---------------------------------------------------------------------------------------------------

const STAR = { base: '#FF86AE', shade: '#EA6596', light: '#FFC4DA', lightShade: '#F596B9' }
function star(cx: number, cy: number, R: number, r: number) {
  const at = (deg: number, rad: number) => `${(cx + Math.cos((deg * Math.PI) / 180) * rad).toFixed(1)} ${(cy + Math.sin((deg * Math.PI) / 180) * rad).toFixed(1)}`
  let d = `M${at(-126, r)}`
  for (let i = 0; i < 5; i++) {
    const a = -90 + i * 72
    d += `C${at(a - 10, R * 1.14)} ${at(a + 10, R * 1.14)} ${at(a + 36, r)}`
  }
  return `${d}Z`
}
const STAR_BODY = star(100, 106, 82, 36)
/** The lit part: up and to the left, and wider between the arms so no shade gets stuck there. */
const STAR_LIT = star(94, 98, 82, 49)
/** The little bumps down each arm. */
const BUMPS = [-90, -18, 54, 126, 198].flatMap((a) =>
  [[46, 4.8], [60, 3.4]].map(([rad, r]) => ({ x: 100 + Math.cos((a * Math.PI) / 180) * rad, y: 106 + Math.sin((a * Math.PI) / 180) * rad, r })),
)

/** Actions: wiggle (a jelly wobble), cheer (a cartwheel). */
export const Starfish = forwardRef<PuppetHandle, CritterProps>(function Starfish({ height = '100%', style }, ref) {
  const id = useClip()
  const { svg, part } = usePuppet<string>(ref, {
    actions: { wiggle: 0.8, cheer: 1.2 },
    eyes: [100, 100],
    frame: (f, p) => {
      const cheer = f.action === 'cheer'
      const w = f.action === 'wiggle' ? wobble(f.p, 3) : 0
      const hop = cheer ? bell(span(f.p, 0.1, 0.9)) : 0
      const spin = cheer ? 360 * smooth(span(f.p, 0.1, 0.9)) : 0
      const breath = Math.sin(f.t * 2)
      setT(p.root, about(100, 110, `translate(0 ${(-hop * 34).toFixed(2)}) rotate(${(spin + w * 16 + Math.sin(f.t * 0.9) * 3).toFixed(2)}) scale(${(1 + breath * 0.012 + w * 0.06).toFixed(3)} ${(1 - breath * 0.012 - w * 0.06).toFixed(3)})`))
      eyes(f, p, ['L', 'R'], 7, cheer && f.p > 0.1 && f.p < 0.92)
    },
  })
  return (
    <svg ref={svg} viewBox="0 0 200 200" style={box(height, style)}>
      <g ref={part('root')}>
        <Form id={id} d={STAR_BODY} base={STAR.base} shade={STAR.shade} litD={STAR_LIT} marks={(lit) => BUMPS.map(({ x, y, r }) => <circle key={`${x} ${y}`} cx={x} cy={y} r={r} fill={lit ? STAR.light : STAR.lightShade} />)} />
        <path d="M88.5 56C89 48 90.6 41 93.4 35.5M31.5 81.5C36 79.4 41 79.6 46 80.6" {...line(4.6, STAR.light)} />
        <ellipse cx="77" cy="112.5" rx="8" ry="5.4" fill="#FF5C93" />
        <ellipse cx="123" cy="112.5" rx="8" ry="5.4" fill="#FF5C93" />
        <Eye part={part} id="L" x={88} y={101} r={7} />
        <Eye part={part} id="R" x={112} y={101} r={7} />
        <path d="M93 112Q100 119 107 112" {...line(2.6)} />
      </g>
    </svg>
  )
})

// --- The octopus ----------------------------------------------------------------------------------------------------

const OCTO = { base: '#DDA9F5', shade: '#C38BE8', deep: '#A66FD3', light: '#F0D8FC' }
const OCTO_HEAD = 'M45 97C45 53 71 29 100 29C129 29 155 53 155 97C155 123 133 137 100 137C67 137 45 123 45 97Z'
/** Arm `i` of eight (0 is far left), with its tip swung out by `spread` and lifted by `lift`: plump at the top, slimmer
 *  toward a round tip. `lit` is the slimmer strip of base tone up its left side. */
function octoArm(i: number, t: number, spread: number, lift: number, lit = false) {
  const u = (i - 3.5) / 3.5
  const bx = 100 + u * 40
  const tx = 100 + u * (80 + spread * 14) + (u < 0 ? -1 : 1) * (1 - Math.abs(u)) * lift * 16 + Math.sin(t * 1.6 + i * 0.9) * 4
  const ty = 172 - Math.abs(u) * 12 - lift * (10 + Math.abs(u) * 98) + Math.sin(t * 2 + i * 1.3) * 4
  const curl = (u < 0 ? -1 : 1) * (3 + Math.abs(u) * 20)
  const xs = [bx, bx, tx - curl, tx]
  const ys = [106, 150 - lift * 8, ty + 14, ty]
  const left: number[][] = []
  const right: number[][] = []
  for (let k = 0; k <= 12; k++) {
    const q = k / 12
    const at = (c: number[]) => (1 - q) ** 3 * c[0] + 3 * (1 - q) ** 2 * q * c[1] + 3 * (1 - q) * q * q * c[2] + q ** 3 * c[3]
    const slope = (c: number[]) => (1 - q) ** 2 * (c[1] - c[0]) + 2 * (1 - q) * q * (c[2] - c[1]) + q * q * (c[3] - c[2])
    const [dx, dy] = [slope(xs), slope(ys)]
    const w = (10 - 4 * q - (lit ? 2.1 : 0)) / (Math.hypot(dx, dy) || 1)
    const [x, y] = [at(xs) - (lit ? 1.6 : 0), at(ys) - (lit ? 1.8 : 0)]
    left.push([x + dy * w, y - dx * w])
    right.unshift([x - dy * w, y + dx * w])
  }
  const r = lit ? 3.9 : 6
  const pt = ([x, y]: number[]) => `${x.toFixed(1)} ${y.toFixed(1)}`
  // Round through the middles of the steps, so a tight curl has no corners.
  const curve = (side: number[][]) => side.slice(1, -1).map((p, k) => `Q${pt(p)} ${pt(k === side.length - 3 ? side[k + 2] : [(p[0] + side[k + 2][0]) / 2, (p[1] + side[k + 2][1]) / 2])}`).join('')
  return `M${pt(left[0])}${curve(left)}A${r} ${r} 0 0 1 ${pt(right[0])}${curve(right)}Z`
}
const ARMS = [0, 7, 1, 6, 2, 5, 3, 4]

/** She has eight arms (count them). Actions: wiggle (all eight wave), cheer (a happy bounce, arms in the air). */
export const Octopus = forwardRef<PuppetHandle, CritterProps>(function Octopus({ height = '100%', style }, ref) {
  const id = useClip()
  const { svg, part } = usePuppet<string>(ref, {
    actions: { wiggle: 0.9, cheer: 1.3 },
    eyes: [100, 94],
    frame: (f, p) => {
      const cheer = f.action === 'cheer'
      const e = f.action ? env(f.p) : 0
      const wave = f.action === 'wiggle' ? e : 0
      const hop = cheer ? Math.abs(Math.sin(f.p * Math.PI * 3)) * e : 0
      const breath = Math.sin(f.t * 1.8)
      for (const i of ARMS) {
        const pose = [i, f.t * (1 + e * 5), cheer ? e : wave * 0.4, cheer ? e * 0.8 : wave * (0.3 + 0.3 * Math.sin(f.t * 16 + i))] as const
        setA(p[`arm${i}`], 'd', octoArm(...pose))
        setA(p[`arm${i}Lit`], 'd', octoArm(...pose, true))
      }
      setT(p.root, `translate(0 ${(-hop * 16).toFixed(2)})`)
      setT(p.head, about(100, 130, `rotate(${(Math.sin(f.t * 1.2) * 3 + (f.action === 'wiggle' ? wobble(f.p, 3) * 10 : 0)).toFixed(2)}) scale(${(1 - breath * 0.012).toFixed(3)} ${(1 + breath * 0.02 + hop * 0.05).toFixed(3)})`))
      eyes(f, p, ['L', 'R'], 9.5, cheer && e > 0.2)
    },
  })
  return (
    <svg ref={svg} viewBox="0 0 200 200" style={box(height, style)}>
      <g ref={part('root')}>
        {ARMS.map((i) => (
          <g key={i}>
            <path ref={part(`arm${i}`)} d={octoArm(i, 0, 0, 0)} fill={OCTO.deep} />
            <path ref={part(`arm${i}Lit`)} d={octoArm(i, 0, 0, 0, true)} fill={i % 2 ? OCTO.base : OCTO.shade} />
          </g>
        ))}
        {/* the shade of her head on the tops of her arms */}
        <ellipse cx="100" cy="124" rx="48" ry="20" fill={OCTO.deep} />
        <g ref={part('head')}>
          <Form id={id} d={OCTO_HEAD} base={OCTO.base} shade={OCTO.shade} lit="translate(-9 -8)">
            <ellipse cx="67" cy="110" rx="10" ry="6.6" fill="#FF9CCB" />
            <ellipse cx="133" cy="110" rx="10" ry="6.6" fill="#FF9CCB" />
          </Form>
          <path d="M60 73C64 56 73 46 86 41" {...line(6.5, OCTO.light)} />
          <circle cx="112" cy="49" r="4.8" fill={OCTO.light} />
          <circle cx="126" cy="60" r="3.2" fill={OCTO.light} />
          <circle cx="99" cy="42" r="2.6" fill={OCTO.light} />
          <Eye part={part} id="L" x={82} y={94} r={9.5} />
          <Eye part={part} id="R" x={118} y={94} r={9.5} />
          <path d="M92 110Q100 118 108 110" {...line(2.8)} />
        </g>
      </g>
    </svg>
  )
})

// --- The crab -------------------------------------------------------------------------------------------------------

const CRAB = { base: '#FF7B6B', shade: '#E95C56', deep: '#CC4249', light: '#FFB7AA', leg: '#D94D4D', legShade: '#BC3A45' }
const CRAB_BODY = 'M47 112C47 91 71 79 100 79C129 79 153 91 153 112C153 133 129 145 100 145C71 145 47 133 47 112Z'
/** Three legs a side, plump at the hip and slim at the toe. */
const LEGS = ['M68 112C50 111 36 120 31 139C30 144 35 145 38 141C44 132 54 129 68 130Z', 'M76 124C58 126 46 137 42 154C41 159 46 160 49 156C56 146 64 142 78 142Z', 'M86 130C71 136 62 147 60 162C60 167 65 167 67 163C72 154 78 147 92 138Z']
const STALK = 'M78 94C79 84 77 76 74 66C76 60 88 60 90 66C89 76 90 84 93 94Z'
// Her claw: a round palm with one finger that stays still, and the one that snaps shut on it.
const PALM = 'M-23 -17C-35 -17 -42 -27 -41 -38C-41 -50 -38 -58 -31 -62C-28 -63.5 -26 -61.5 -27 -58.5C-28 -53 -26 -48 -20 -46C-10 -45 -4 -38 -4 -31C-4 -23 -12 -17 -23 -17Z'
const FINGER = 'M-3 3C-5 -6 -2 -11 3 -15C6 -18 7 -22 6 -27C6 -30 9 -31 11 -29C19 -21 21 -8 15 2C11 9 0 10 -3 3Z'

/** Actions: wiggle (snap, snap with both claws), cheer (claws up and a hop). */
export const Crab = forwardRef<PuppetHandle, CritterProps>(function Crab({ height = '100%', style }, ref) {
  const id = useClip()
  const { svg, part } = usePuppet<string>(ref, {
    actions: { wiggle: 0.9, cheer: 1.2 },
    eyes: [100, 62],
    frame: (f, p) => {
      const cheer = f.action === 'cheer'
      const e = f.action ? env(f.p) : 0
      const snap = f.action === 'wiggle' ? Math.abs(Math.sin(f.p * Math.PI * 3)) * e : cheer ? e * (0.5 + 0.5 * Math.abs(Math.sin(f.p * Math.PI * 4))) : Math.max(0, Math.sin(f.t * 1.4)) ** 6 * 0.6
      const up = e * (cheer ? 34 : 18)
      const hop = cheer ? bell(span(f.p, 0.15, 0.75)) : 0
      const step = Math.sin(f.t * 1.3)
      setT(p.root, `translate(${(step * 5 * (1 - e)).toFixed(2)} ${(-hop * 24).toFixed(2)})`)
      setT(p.body, about(100, 144, `scale(${(1 + Math.sin(f.t * 2.2) * 0.012).toFixed(3)} ${(1 - Math.sin(f.t * 2.2) * 0.018).toFixed(3)})`))
      setT(p.clawL, `translate(60 108) rotate(${(up + Math.sin(f.t * 1.9) * 4).toFixed(2)})`)
      setT(p.clawR, `translate(140 108) scale(-1 1) rotate(${(up + Math.sin(f.t * 1.9 + 1) * 4).toFixed(2)})`)
      setT(p.pinchL, `translate(-22 -34) rotate(${(-28 * snap).toFixed(2)})`)
      setT(p.pinchR, `translate(-22 -34) rotate(${(-28 * snap).toFixed(2)})`)
      setT(p.legsL, `translate(0 ${(Math.cos(f.t * 2.6) * 2.5 - hop * 4).toFixed(2)})`)
      setT(p.legsR, `translate(200 ${(-Math.cos(f.t * 2.6) * 2.5 - hop * 4).toFixed(2)}) scale(-1 1)`)
      eyes(f, p, ['L', 'R'], 9.5, cheer && e > 0.2)
    },
  })
  const claw = (side: 'L' | 'R') => (
    <g ref={part(`claw${side}`)} transform={side === 'L' ? 'translate(60 108)' : 'translate(140 108) scale(-1 1)'}>
      <path d="M4 8C-14 4 -27 -8 -30 -24L-15 -28C-14 -16 -6 -8 8 -6Z" fill={CRAB.deep} />
      <path d="M2 2C-12 -2 -22 -11 -25 -24L-18 -26C-16 -15 -8 -8 6 -5Z" fill={CRAB.shade} />
      <g ref={part(`pinch${side}`)} transform="translate(-22 -34)">
        <Form id={`${id}-finger${side}`} d={FINGER} base={CRAB.shade} shade={CRAB.deep} lit="translate(-3 -2)" />
      </g>
      <Form id={`${id}-palm${side}`} d={PALM} base={CRAB.base} shade={CRAB.shade} lit="translate(-3 -5)" />
      <path d="M-36 -35C-36.5 -41 -35.5 -46 -33 -50.5" {...line(3.8, CRAB.light)} />
    </g>
  )
  return (
    <svg ref={svg} viewBox="0 0 200 200" style={box(height, style)}>
      <ellipse cx="100" cy="164" rx="56" ry="6" fill="#4b3a8c" opacity="0.14" />
      <g ref={part('root')}>
        {(['L', 'R'] as const).map((s) => (
          <g key={s} ref={part(`legs${s}`)} transform={s === 'L' ? undefined : 'translate(200 0) scale(-1 1)'}>
            {LEGS.map((d, i) => (
              <Form key={d} id={`${id}-leg${s}${i}`} d={d} base={CRAB.leg} shade={CRAB.legShade} lit="translate(-1 -5)" />
            ))}
          </g>
        ))}
        {claw('L')}
        {claw('R')}
        {/* her eyes stand in front of her claws when she throws them up */}
        {(['L', 'R'] as const).map((s) => (
          <g key={s} transform={s === 'L' ? undefined : 'translate(200 0) scale(-1 1)'}>
            <path d={STALK} fill={CRAB.shade} />
            <circle cx="82" cy="60" r="13" fill={CRAB.shade} />
            <circle cx={s === 'L' ? 81 : 83} cy="58.8" r="11.6" fill={CRAB.base} />
          </g>
        ))}
        <g ref={part('body')}>
          <Form id={`${id}-body`} d={CRAB_BODY} base={CRAB.base} shade={CRAB.shade} lit="translate(-5 -10)">
            <ellipse cx="71" cy="118" rx="9" ry="6" fill="#FFB3BE" />
            <ellipse cx="129" cy="118" rx="9" ry="6" fill="#FFB3BE" />
          </Form>
          <path d="M60 100C65 92.5 74 88 86 86" {...line(5, CRAB.light)} />
          <circle cx="121" cy="92" r="3.2" fill={CRAB.light} />
          <circle cx="131" cy="99" r="2.3" fill={CRAB.light} />
          <path d="M90 114Q100 125 110 114" {...line(2.8)} />
        </g>
        <Eye part={part} id="L" x={82} y={60} r={9.5} />
        <Eye part={part} id="R" x={118} y={60} r={9.5} />
      </g>
    </svg>
  )
})

// --- The puffer fish ------------------------------------------------------------------------------------------------

const PUFF = { base: '#FBE07A', shade: '#EFC04F', deep: '#D99F38', light: '#FFF4BF', belly: '#FFF9F3', bellyShade: '#E9D6E0', spot: '#EDAE4E', spotShade: '#DA9438', fin: '#F8D266' }
const BALL = 'M50 104A50 50 0 0 1 150 104A50 50 0 0 1 50 104Z'
/** Sixteen little spikes, tucked inside her until she puffs: gold round her back, pale round her tummy. */
const spikes = (belly: boolean) =>
  Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2 + 0.2
    const pt = (da: number, rad: number) => `${(100 + Math.cos(a + da) * rad).toFixed(1)} ${(104 + Math.sin(a + da) * rad).toFixed(1)}`
    return (Math.sin(a) > 0.3) === belly ? `M${pt(-0.15, 46)}L${pt(-0.02, 57.4)}Q${pt(0, 59)} ${pt(0.02, 57.4)}L${pt(0.15, 46)}Z` : ''
  }).join('')
const PUFF_TAIL = 'M-8 -7C8 -10 16 -20 28 -20C36 -20 37 -14 34 -8C36 -3 36 3 34 8C38 14 36 21 28 21C16 20 8 10 -8 7Z'
const PUFF_FIN = 'M6 -9C-8 -15 -22 -11 -26 -3C-28 1 -26 4 -23 5C-24 10 -20 13 -15 12C-6 13 4 9 8 3Z'

/** Actions: wiggle (she puffs right up, spikes out, then lets the air go), cheer (a puff and a spin). */
export const Puffer = forwardRef<PuppetHandle, CritterProps>(function Puffer({ height = '100%', style }, ref) {
  const id = useClip()
  const { svg, part } = usePuppet<string>(ref, {
    actions: { wiggle: 1.5, cheer: 1.4 },
    eyes: [98, 96],
    frame: (f, p) => {
      const cheer = f.action === 'cheer'
      // In fast, a wobbly hold, out slowly.
      const puff = f.action ? smooth(span(f.p, 0, 0.14)) * (1 - smooth(span(f.p, 0.7, 1))) : 0
      const jitter = puff * Math.sin(f.t * 30) * 0.012
      const s = 0.8 + puff * 0.36 + Math.sin(f.t * 2.1) * 0.012 + jitter
      const spin = cheer ? 360 * smooth(span(f.p, 0.15, 0.85)) : 0
      setT(p.root, about(100, 104, `translate(0 ${(Math.sin(f.t * 1.5) * 3).toFixed(2)}) rotate(${(spin + Math.sin(f.t * 0.9) * 3).toFixed(2)})`))
      setT(p.ball, about(100, 104, `scale(${s.toFixed(3)})`))
      setT(p.spikes, about(100, 104, `scale(${(0.86 + puff * 0.2).toFixed(3)})`))
      const wag = Math.sin(f.t * (7 + puff * 10)) * 16
      setT(p.tail, `translate(${(100 + 46 * s).toFixed(1)} ${(104 - 6 * s).toFixed(1)}) rotate(${(wag * 0.7 - 12).toFixed(2)})`)
      setT(p.finL, `translate(${(100 - 44 * s).toFixed(1)} ${(104 + 14 * s).toFixed(1)}) rotate(${wag.toFixed(2)})`)
      setT(p.finR, `translate(${(100 + 44 * s).toFixed(1)} ${(104 + 16 * s).toFixed(1)}) scale(-1 1) rotate(${wag.toFixed(2)})`)
      show(p.pout, puff < 0.3)
      show(p.held, puff >= 0.3)
      setT(p.cheeks, about(100, 112, `scale(${(1 + puff * 0.5).toFixed(3)})`))
      eyes(f, p, ['L', 'R'], 9.5, cheer && puff > 0.3)
    },
  })
  const fin = (side: 'L' | 'R') => (
    <Form id={`${id}-fin${side}`} d={PUFF_FIN} base={PUFF.fin} shade={PUFF.deep} lit="translate(0 -5)">
      <path d="M-20 -3Q-12 -4 -5 -2M-17 5Q-11 3 -5 3" {...line(2, PUFF.deep)} />
    </Form>
  )
  return (
    <svg ref={svg} viewBox="0 0 200 200" style={box(height, style)}>
      <g ref={part('root')}>
        <g ref={part('tail')} transform="translate(137 99) rotate(-12)">
          <Form id={`${id}-tail`} d={PUFF_TAIL} base={PUFF.shade} shade={PUFF.deep} lit="translate(-2 -5)">
            <path d="M14 -7Q22 -10 28 -11M15 0H29M14 6Q21 9 27 11" {...line(2.2, PUFF.deep)} />
          </Form>
        </g>
        <g ref={part('finL')} transform="translate(65 115)">
          {fin('L')}
        </g>
        <g ref={part('finR')} transform="translate(135 117) scale(-1 1)">
          {fin('R')}
        </g>
        <g ref={part('ball')}>
          <g ref={part('spikes')}>
            <path d={spikes(false)} fill={PUFF.shade} />
            <path d={spikes(true)} fill={PUFF.bellyShade} />
          </g>
          <Form id={`${id}-ball`} d={BALL} base={PUFF.base} shade={PUFF.shade} lit="translate(-7 -7)" marks={(lit) => (
            <>
              {[[84, 66, 4.5], [104, 60, 3.6], [122, 68, 4.8], [137, 82, 3.6], [115, 79, 2.6]].map(([cx, cy, r]) => (
                <circle key={cx} cx={cx} cy={cy} r={r} fill={lit ? PUFF.spot : PUFF.spotShade} />
              ))}
              <path d="M40 111Q100 139 160 111V160H40Z" fill={lit ? PUFF.belly : PUFF.bellyShade} />
            </>
          )} />
          <path d="M61 86C65 75 71 67.5 79 62.5" {...line(6, PUFF.light)} />
          {/* her cheeks swell when she holds her breath, but stay on her face */}
          <g clipPath={`url(#${id}-ball)`}>
            <g ref={part('cheeks')}>
              <ellipse cx="66" cy="112" rx="9" ry="6" fill="#FFABBE" />
              <ellipse cx="132" cy="110" rx="9" ry="6" fill="#FFABBE" />
            </g>
          </g>
          <Eye part={part} id="L" x={82} y={96} r={9.5} />
          <Eye part={part} id="R" x={116} y={94} r={9.5} />
          <g ref={part('pout')}>
            <ellipse cx="99" cy="113" rx="6.8" ry="5.8" fill="#F0688E" />
            <ellipse cx="99" cy="113.4" rx="3.6" ry="2.8" fill="#A82F58" />
          </g>
          <path ref={part('held')} d="M93 112Q99 117 105 112" {...line(2.8)} style={{ display: 'none' }} />
        </g>
      </g>
    </svg>
  )
})

// --- The seashell ---------------------------------------------------------------------------------------------------

const SHELL = { base: '#FFB3CF', shade: '#F593B9', deep: '#E0729F', light: '#FFD3E4', inside: '#B9507E', cream: '#FFF7F0', creamShade: '#EFD3E4' }
/** The lid is seven ribs fanned out from the front: `RIBS` are the dips between them, along its scalloped edge. */
const RIBS = Array.from({ length: 8 }, (_, i) => {
  const a = Math.PI * (1 - i / 7)
  return [100 + Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.9 * 72, 122 - Math.sin(a) ** 0.85 * 70]
})
const LID = `M28 122${RIBS.slice(1).map(([x, y], i) => {
  const [px, py] = RIBS[i]
  const [mx, my] = [(px + x) / 2 - 100, (py + y) / 2 - 122]
  const k = 1.27
  return `Q${(100 + mx * k).toFixed(1)} ${(122 + my * k).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`
}).join('')}C172 126 171 127 168 128C146 137 54 137 32 128C29 127 28 126 28 122Z`
/** A slim wedge from the front of the lid out to its edge, between two places along the ribs (0 to 7). */
const wedge = (a: number, b: number, reach = 1.2) => {
  const at = (u: number) => {
    const i = Math.min(6, Math.floor(u))
    const [p, q] = [RIBS[i], RIBS[i + 1]]
    return `${(100 + (p[0] + (q[0] - p[0]) * (u - i) - 100) * reach).toFixed(1)} ${(126 + (p[1] + (q[1] - p[1]) * (u - i) - 126) * reach).toFixed(1)}`
  }
  return `M100 126L${at(a)}L${at(b)}Z`
}
const SHELL_LOW = 'M25 124C24 119 30 119 36 122C66 134 134 134 164 122C170 119 176 119 175 124C168 154 136 163 100 163C64 163 32 154 25 124Z'

/** A scallop with a pearl inside. Actions: wiggle (it opens wide and the pearl shines), cheer (open, and a hop). */
export const Seashell = forwardRef<PuppetHandle, CritterProps>(function Seashell({ height = '100%', style }, ref) {
  const id = useClip()
  const { svg, part } = usePuppet<string>(ref, {
    actions: { wiggle: 1.3, cheer: 1.3 },
    frame: (f, p) => {
      const open = f.action ? smooth(span(f.p, 0, 0.2)) * (1 - smooth(span(f.p, 0.75, 1))) : Math.max(0, Math.sin(f.t * 0.9)) ** 8 * 0.18
      const hop = f.action === 'cheer' ? bell(span(f.p, 0.1, 0.6)) : 0
      setT(p.root, about(100, 160, `translate(0 ${(-hop * 20).toFixed(2)}) rotate(${(f.action === 'wiggle' ? wobble(f.p, 2) * 5 : 0).toFixed(2)})`))
      setT(p.lid, about(100, 128, `translate(0 ${(-open * 34).toFixed(2)}) rotate(${(-open * 7).toFixed(2)}) scale(1 ${(1 - open * 0.1).toFixed(3)})`))
      // The dark inside, from the bottom shell up to wherever the lid's edge is.
      const turn = (-open * 7 * Math.PI) / 180
      const edge = (x: number) => `${(100 + (x - 100) * Math.cos(turn)).toFixed(1)} ${(124 - open * 34 + (x - 100) * Math.sin(turn)).toFixed(1)}`
      setA(p.gape, 'd', `M${edge(36)}L${edge(164)}L168 126C140 140 60 140 32 126Z`)
      const glint = p.glint as SVGGraphicsElement | undefined
      if (glint) glint.style.opacity = `${Math.max(0, open - 0.4) * 1.6 * (0.6 + 0.4 * Math.sin(f.t * 14))}`
      setT(p.glint, `translate(118 100) rotate(${(f.t * 60).toFixed(1)}) scale(${(0.7 + open * 0.5).toFixed(2)})`)
    },
  })
  return (
    <svg ref={svg} viewBox="0 0 200 200" style={box(height, style)}>
      <ellipse cx="100" cy="164" rx="66" ry="6" fill="#4b3a8c" opacity="0.14" />
      <g ref={part('root')}>
        {/* the inside and the pearl, seen when the lid lifts */}
        <path ref={part('gape')} fill={SHELL.inside} />
        <circle cx="100" cy="116" r="15" fill="#D3C4F5" />
        <circle cx="98" cy="114" r="12.6" fill="#FFFFFF" />
        <Form id={`${id}-low`} d={SHELL_LOW} base={SHELL.shade} shade={SHELL.deep} lit="translate(-4 -9)">
          <path d="M25 118C60 138 140 138 175 118V126C140 142 60 142 25 126Z" fill={SHELL.deep} />
          <path d="M44 143C58 150 76 153.5 94 154" {...line(4.4, SHELL.base)} />
        </Form>
        <g ref={part('lid')}>
          <Form id={`${id}-lid`} d={LID} base={SHELL.base} shade={SHELL.shade} litD="M100 126L175 28V0H0V140H100Z" marks={(lit) => (
            <>
              {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                <path key={i} d={wedge(i + 0.2, i + 0.58)} fill={lit ? SHELL.light : SHELL.base} />
              ))}
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <path key={i} d={wedge(i - 0.07, i + 0.07)} fill={lit ? SHELL.shade : SHELL.deep} />
              ))}
            </>
          )}>
            <path d="M20 122C54 135 146 135 180 122V140H20Z" fill={SHELL.shade} />
          </Form>
          <ellipse cx="100" cy="126" rx="14" ry="8" fill={SHELL.creamShade} />
          <ellipse cx="99" cy="124.6" rx="12.4" ry="6.4" fill={SHELL.cream} />
        </g>
        <path ref={part('glint')} d="M0 -13Q2.5 -2.5 13 0Q2.5 2.5 0 13Q-2.5 2.5 -13 0Q-2.5 -2.5 0 -13Z" fill="#fff" style={{ opacity: 0 }} />
      </g>
    </svg>
  )
})
