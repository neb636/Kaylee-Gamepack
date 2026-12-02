// Who lives on the Great Barrier Reef, each drawn by hand as a little puppet in Australia's ink line (like Koko and
// Pip): the clownfish, the starfish, the shy octopus with her eight arms, the crab, the puffer fish and the seashell
// with a pearl inside. Shelly the sea turtle is in Shelly.tsx. They breathe, blink, watch a finger, and each has two
// actions: `wiggle` (a silly hello when she pokes them: the puffer puffs up, the crab snaps, the shell shows its pearl)
// and `cheer` (found!).
import { forwardRef, type CSSProperties, type ReactNode } from 'react'
import { bell, setA, setT, show, smooth, span, usePuppet, wobble, type PuppetFrame, type PuppetHandle } from '../../../../sdk'
import { inkStyle } from '../../../kit/ink'

export const INK = '#3A2A33'
/** Outline width outside the fills, on the critters' 200-unit box. */
export const LINE = 3.4
export const { inkPass, line } = inkStyle(INK, LINE, 0.75)
export const BLUSH = '#FF8FB8'

export type Parts = Record<string, SVGGraphicsElement | HTMLElement>
type PartRef = (name: string) => (el: SVGGraphicsElement | HTMLElement | null) => void
export interface CritterProps {
  height?: string
  style?: CSSProperties
}

/** Rises at the start of an action and settles at its end. */
export const env = (q: number) => smooth(span(q, 0, 0.15)) * (1 - smooth(span(q, 0.82, 1)))

/** A group with one ink line around it: `shape` is its silhouette (fills only, no strokes), `children` what is drawn
 *  on top (shades, lights, details). */
export function Inked({ shape, children, width }: { shape: ReactNode; children?: ReactNode; width?: number }) {
  return (
    <>
      <g {...inkPass(width)}>{shape}</g>
      {shape}
      {children}
    </>
  )
}

/** A limb drawn as one fat round line (an arm, a leg, an eye stalk), with the ink line round it. `at` names it so the
 *  frame can bend it: `bend(p, 'arm3', d)`. */
export function Limb({ d, w, color, at, part }: { d: string; w: number; color: string; at?: string; part?: PartRef }) {
  return (
    <>
      <path ref={at && part ? part(`${at}Ink`) : undefined} d={d} fill="none" stroke={INK} strokeWidth={w + LINE * 2} strokeLinecap="round" strokeLinejoin="round" />
      <path ref={at && part ? part(at) : undefined} d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    </>
  )
}
export function bend(p: Parts, at: string, d: string) {
  setA(p[at], 'd', d)
  setA(p[`${at}Ink`], 'd', d)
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

const FISH = { base: '#FF9C57', shade: '#E57A35', light: '#FFC595', white: '#FFFFFF' }
const FISH_BODY = 'M40 100C40 74 68 58 100 58C134 58 160 76 160 100C160 124 134 142 100 142C68 142 40 126 40 100Z'

/** Actions: wiggle (a shimmy), cheer (a loop the loop). */
export const Clownfish = forwardRef<PuppetHandle, CritterProps>(function Clownfish({ height = '100%', style }, ref) {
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
      <defs>
        <clipPath id="reef-clownfish">
          <path d={FISH_BODY} />
        </clipPath>
      </defs>
      <g ref={part('root')}>
        <g ref={part('tail')} transform="translate(152 100)">
          <Inked shape={<path d="M0 -8C14 -24 34 -34 46 -30C42 -12 42 12 46 30C34 34 14 24 0 8Z" fill={FISH.base} />}>
            <path d="M33 -31C37 -33 42 -32 46 -30C42 -12 42 12 46 30C42 32 37 33 33 31C29 12 29 -12 33 -31Z" fill={INK} opacity="0.82" />
            <path d="M24 -27C20 -10 20 10 24 27C28 30 31 31 33 31C29 12 29 -12 33 -31C31 -31 28 -30 24 -27Z" fill={FISH.white} />
          </Inked>
        </g>
        <Inked
          shape={
            <>
              <path d="M72 68C76 40 112 32 136 64Z" fill={FISH.base} />
              <path d="M84 134C88 160 112 162 122 136Z" fill={FISH.base} />
            </>
          }
        >
          <path d="M118 46C126 50 132 56 136 64L122 64Z" fill={INK} opacity="0.82" />
          <path d="M110 156C116 152 120 146 122 136L108 138Z" fill={INK} opacity="0.82" />
        </Inked>
        <Inked shape={<path d={FISH_BODY} fill={FISH.base} />}>
          <g clipPath="url(#reef-clownfish)">
            <ellipse cx="106" cy="134" rx="62" ry="20" fill={FISH.shade} opacity="0.55" />
            {['M72 50C63 80 63 120 72 150L89 150C80 120 80 80 89 50Z', 'M108 50C101 80 101 120 108 150L126 150C119 120 119 80 126 50Z', 'M143 56C139 80 139 120 143 144L154 144C150 120 150 80 154 56Z'].map((d) => (
              <g key={d}>
                <path d={d} fill={FISH.white} />
                <path d={d} {...line(2.2)} />
              </g>
            ))}
          </g>
          <path d="M52 80C60 70 72 64 84 62" fill="none" stroke={FISH.light} strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="66" cy="113" rx="8" ry="5" fill={BLUSH} opacity="0.6" />
          <Eye part={part} id="A" x={58} y={94} r={9.5} />
          <path d="M41 108Q47 115 55 110" {...line(2.6)} />
        </Inked>
        <g ref={part('fin')} transform="translate(98 112)">
          <Inked shape={<path d="M0 -4C14 -7 27 3 27 18C14 21 2 12 0 -4Z" fill={FISH.light} />} width={2.6}>
            <path d="M8 2Q16 6 21 14" {...line(1.8)} opacity="0.55" />
          </Inked>
        </g>
      </g>
    </svg>
  )
})

// --- The starfish ---------------------------------------------------------------------------------------------------

const STAR = { base: '#FF86AE', shade: '#E8608F', light: '#FFC4DA' }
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

/** Actions: wiggle (a jelly wobble), cheer (a cartwheel). */
export const Starfish = forwardRef<PuppetHandle, CritterProps>(function Starfish({ height = '100%', style }, ref) {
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
      <defs>
        <clipPath id="reef-starfish">
          <path d={STAR_BODY} />
        </clipPath>
      </defs>
      <g ref={part('root')}>
        <Inked shape={<path d={STAR_BODY} fill={STAR.base} />}>
          <g clipPath="url(#reef-starfish)">
            <path d={star(112, 122, 82, 36)} fill={STAR.shade} opacity="0.55" />
            <path d={STAR_BODY} fill={STAR.base} transform="translate(-5 -7)" />
          </g>
          {/* little bumps down each arm */}
          {[-90, -18, 54, 126, 198].map((a) =>
            [46, 60].map((rad, k) => (
              <circle key={`${a}-${rad}`} cx={100 + Math.cos((a * Math.PI) / 180) * rad} cy={106 + Math.sin((a * Math.PI) / 180) * rad} r={k ? 3.2 : 4.4} fill={STAR.light} />
            )),
          )}
          <ellipse cx="78" cy="112" rx="8" ry="5" fill="#FF5C93" opacity="0.5" />
          <ellipse cx="122" cy="112" rx="8" ry="5" fill="#FF5C93" opacity="0.5" />
          <Eye part={part} id="L" x={88} y={101} r={7} />
          <Eye part={part} id="R" x={112} y={101} r={7} />
          <path d="M93 112Q100 119 107 112" {...line(2.6)} />
        </Inked>
      </g>
    </svg>
  )
})

// --- The octopus ----------------------------------------------------------------------------------------------------

const OCTO = { base: '#DDA9F5', shade: '#BC86E3', light: '#F0D8FC' }
const OCTO_HEAD = 'M46 96C46 52 72 30 100 30C128 30 154 52 154 96C154 122 132 136 100 136C68 136 46 122 46 96Z'
/** Arm `i` of eight (0 is far left), with its tip swung out by `spread` and lifted by `lift`. */
function octoArm(i: number, t: number, spread: number, lift: number) {
  const u = (i - 3.5) / 3.5
  const bx = 100 + u * 40
  const tx = 100 + u * (80 + spread * 14) + Math.sin(t * 1.6 + i * 0.9) * 4
  const ty = 172 - Math.abs(u) * 12 - lift * (30 + Math.abs(u) * 78) + Math.sin(t * 2 + i * 1.3) * 4
  const curl = u < 0 ? -1 : 1
  return `M${bx.toFixed(1)} 118C${bx.toFixed(1)} ${(150 - lift * 8).toFixed(1)} ${(tx - curl * 22).toFixed(1)} ${(ty + 14).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}`
}
const ARMS = [0, 7, 1, 6, 2, 5, 3, 4]

/** She has eight arms (count them). Actions: wiggle (all eight wave), cheer (a happy bounce, arms in the air). */
export const Octopus = forwardRef<PuppetHandle, CritterProps>(function Octopus({ height = '100%', style }, ref) {
  const { svg, part } = usePuppet<string>(ref, {
    actions: { wiggle: 0.9, cheer: 1.3 },
    eyes: [100, 94],
    frame: (f, p) => {
      const cheer = f.action === 'cheer'
      const e = f.action ? env(f.p) : 0
      const wave = f.action === 'wiggle' ? e : 0
      const hop = cheer ? Math.abs(Math.sin(f.p * Math.PI * 3)) * e : 0
      const breath = Math.sin(f.t * 1.8)
      for (const i of ARMS) bend(p, `arm${i}`, octoArm(i, f.t * (1 + e * 5), cheer ? e : wave * 0.4, cheer ? e * 0.8 : wave * (0.3 + 0.3 * Math.sin(f.t * 16 + i))))
      setT(p.root, `translate(0 ${(-hop * 16).toFixed(2)})`)
      setT(p.head, about(100, 130, `rotate(${(Math.sin(f.t * 1.2) * 3 + (f.action === 'wiggle' ? wobble(f.p, 3) * 10 : 0)).toFixed(2)}) scale(${(1 - breath * 0.012).toFixed(3)} ${(1 + breath * 0.02 + hop * 0.05).toFixed(3)})`))
      eyes(f, p, ['L', 'R'], 9.5, cheer && e > 0.2)
    },
  })
  return (
    <svg ref={svg} viewBox="0 0 200 200" style={box(height, style)}>
      <g ref={part('root')}>
        {ARMS.map((i) => (
          <path key={i} ref={part(`arm${i}Ink`)} d={octoArm(i, 0, 0, 0)} fill="none" stroke={INK} strokeWidth={15 + LINE * 2} strokeLinecap="round" />
        ))}
        {ARMS.map((i) => (
          <path key={i} ref={part(`arm${i}`)} d={octoArm(i, 0, 0, 0)} fill="none" stroke={i % 2 ? OCTO.base : OCTO.shade} strokeWidth="15" strokeLinecap="round" />
        ))}
        <g ref={part('head')}>
          <Inked shape={<path d={OCTO_HEAD} fill={OCTO.base} />}>
            <path d="M128 40C146 54 154 74 154 96C154 122 132 136 100 136C124 130 140 114 140 92C140 72 136 54 128 40Z" fill={OCTO.shade} opacity="0.7" />
            <path d="M62 70C66 54 76 44 90 40" fill="none" stroke={OCTO.light} strokeWidth="6" strokeLinecap="round" />
            <circle cx="112" cy="50" r="4.5" fill={OCTO.light} />
            <circle cx="126" cy="60" r="3" fill={OCTO.light} />
            <circle cx="100" cy="44" r="2.6" fill={OCTO.light} />
            <ellipse cx="68" cy="110" rx="10" ry="6" fill={BLUSH} opacity="0.65" />
            <ellipse cx="132" cy="110" rx="10" ry="6" fill={BLUSH} opacity="0.65" />
            <Eye part={part} id="L" x={82} y={94} r={9.5} />
            <Eye part={part} id="R" x={118} y={94} r={9.5} />
            <path d="M92 110Q100 118 108 110" {...line(2.8)} />
          </Inked>
        </g>
      </g>
    </svg>
  )
})

// --- The crab -------------------------------------------------------------------------------------------------------

const CRAB = { base: '#FF7B6B', shade: '#E2574F', light: '#FFB7AA' }
const CRAB_BODY = 'M48 112C48 92 72 80 100 80C128 80 152 92 152 112C152 132 128 144 100 144C72 144 48 132 48 112Z'
const LEGS = ['M62 122Q44 122 36 138', 'M68 132Q52 136 46 152', 'M78 138Q68 146 64 160']

/** Actions: wiggle (snap, snap with both claws), cheer (claws up and a hop). */
export const Crab = forwardRef<PuppetHandle, CritterProps>(function Crab({ height = '100%', style }, ref) {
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
      <Limb d="M0 0Q-18 -6 -22 -24" w={11} color={CRAB.shade} />
      <g ref={part(`pinch${side}`)} transform="translate(-22 -34)">
        <Inked shape={<path d="M-2 -2C-10 -20 4 -32 16 -24C10 -18 8 -10 8 -2Z" fill={CRAB.base} />} />
      </g>
      <Inked shape={<ellipse cx="-22" cy="-32" rx="17" ry="14" fill={CRAB.base} transform="rotate(-20 -22 -32)" />}>
        <path d="M-34 -40C-30 -45 -24 -47 -18 -46" fill="none" stroke={CRAB.light} strokeWidth="4" strokeLinecap="round" />
      </Inked>
    </g>
  )
  return (
    <svg ref={svg} viewBox="0 0 200 200" style={box(height, style)}>
      <ellipse cx="100" cy="164" rx="56" ry="6" fill="#4b3a8c" opacity="0.14" />
      <g ref={part('root')}>
        {(['L', 'R'] as const).map((s) => (
          <g key={s} ref={part(`legs${s}`)} transform={s === 'L' ? undefined : 'translate(200 0) scale(-1 1)'}>
            {LEGS.map((d) => (
              <Limb key={d} d={d} w={9} color={CRAB.shade} />
            ))}
          </g>
        ))}
        <Limb d="M86 88L82 66" w={7} color={CRAB.base} />
        <Limb d="M114 88L118 66" w={7} color={CRAB.base} />
        {claw('L')}
        {claw('R')}
        <g ref={part('body')}>
          <Inked shape={<path d={CRAB_BODY} fill={CRAB.base} />}>
            <path d="M50 120C60 138 82 144 100 144C128 144 152 132 152 112C146 126 124 134 100 134C80 134 62 130 50 120Z" fill={CRAB.shade} opacity="0.8" />
            <path d="M62 98C68 90 78 86 90 84" fill="none" stroke={CRAB.light} strokeWidth="5" strokeLinecap="round" />
            <circle cx="122" cy="94" r="3" fill={CRAB.light} />
            <circle cx="132" cy="102" r="2.2" fill={CRAB.light} />
            <ellipse cx="72" cy="118" rx="9" ry="5.5" fill="#FFD0D8" opacity="0.8" />
            <ellipse cx="128" cy="118" rx="9" ry="5.5" fill="#FFD0D8" opacity="0.8" />
            <path d="M90 114Q100 125 110 114" {...line(2.8)} />
          </Inked>
        </g>
        <Eye part={part} id="L" x={82} y={60} r={9.5} />
        <Eye part={part} id="R" x={118} y={60} r={9.5} />
      </g>
    </svg>
  )
})

// --- The puffer fish ------------------------------------------------------------------------------------------------

const PUFF = { base: '#FBE58A', shade: '#ECC95C', light: '#FFF6CC', belly: '#FFF7F0', bellyShade: '#EFDCCD', spot: '#E7A64A' }
const SPIKES = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2 + 0.2
  const pt = (da: number, rad: number) => `${(100 + Math.cos(a + da) * rad).toFixed(1)} ${(104 + Math.sin(a + da) * rad).toFixed(1)}`
  return `M${pt(-0.13, 47)}L${pt(0, 59)}L${pt(0.13, 47)}Z`
}).join('')

/** Actions: wiggle (she puffs right up, spikes out, then lets the air go), cheer (a puff and a spin). */
export const Puffer = forwardRef<PuppetHandle, CritterProps>(function Puffer({ height = '100%', style }, ref) {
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
      setT(p.spikesInk, about(100, 104, `scale(${(0.86 + puff * 0.2).toFixed(3)})`))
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
  const fin = <path d="M0 -6C-12 -11 -24 -3 -24 8C-13 13 -3 8 0 -6Z" fill={PUFF.shade} />
  return (
    <svg ref={svg} viewBox="0 0 200 200" style={box(height, style)}>
      <defs>
        <clipPath id="reef-puffer">
          <circle cx="100" cy="104" r="50" />
        </clipPath>
      </defs>
      <g ref={part('root')}>
        <g ref={part('tail')} transform="translate(137 99) rotate(-12)">
          <Inked shape={<path d="M0 -6C12 -17 25 -20 32 -15C28 -5 28 6 32 17C25 20 12 15 0 6Z" fill={PUFF.shade} />} />
        </g>
        <g ref={part('finL')} transform="translate(65 115)">
          <Inked shape={fin} />
        </g>
        <g ref={part('finR')} transform="translate(135 117) scale(-1 1)">
          <Inked shape={fin} />
        </g>
        <g ref={part('ball')}>
          <g {...inkPass()}>
            <path ref={part('spikesInk')} d={SPIKES} />
            <circle cx="100" cy="104" r="50" />
          </g>
          <path ref={part('spikes')} d={SPIKES} fill={PUFF.shade} />
          <circle cx="100" cy="104" r="50" fill={PUFF.base} />
          <>
            <g clipPath="url(#reef-puffer)">
              <path d="M44 112Q100 138 156 112V160H44Z" fill={PUFF.belly} />
              <path d="M112 152C134 146 150 130 154 112V160H100Z" fill={PUFF.bellyShade} opacity="0.8" />
              <path d="M132 64C146 76 152 92 150 108L156 112V60Z" fill={PUFF.shade} opacity="0.7" />
            </g>
            <path d="M64 82C70 70 80 62 92 58" fill="none" stroke={PUFF.light} strokeWidth="6" strokeLinecap="round" />
            {[[84, 66, 4.5], [104, 60, 3.6], [122, 68, 4.5], [136, 82, 3.2], [116, 78, 2.6]].map(([cx, cy, r]) => (
              <circle key={`${cx}`} cx={cx} cy={cy} r={r} fill={PUFF.spot} opacity="0.75" />
            ))}
            <g ref={part('cheeks')}>
              <ellipse cx="66" cy="112" rx="9" ry="6" fill={BLUSH} opacity="0.6" />
              <ellipse cx="132" cy="110" rx="9" ry="6" fill={BLUSH} opacity="0.6" />
            </g>
            <Eye part={part} id="L" x={82} y={96} r={9.5} />
            <Eye part={part} id="R" x={116} y={94} r={9.5} />
            <ellipse ref={part('pout')} cx="99" cy="113" rx="5.5" ry="4.6" fill="#F0688E" stroke={INK} strokeWidth="2.4" />
            <path ref={part('held')} d="M93 112Q99 117 105 112" {...line(2.8)} style={{ display: 'none' }} />
          </>
        </g>
      </g>
    </svg>
  )
})

// --- The seashell ---------------------------------------------------------------------------------------------------

const SHELL = { base: '#FFB3CF', shade: '#F08DB4', light: '#FFDCEA', inside: '#B9507E', cream: '#FFF7F0' }
const LID = 'M28 124C28 72 60 50 100 50C140 50 172 72 172 124C150 136 50 136 28 124Z'

/** A scallop with a pearl inside. Actions: wiggle (it opens wide and the pearl shines), cheer (open, and a hop). */
export const Seashell = forwardRef<PuppetHandle, CritterProps>(function Seashell({ height = '100%', style }, ref) {
  const { svg, part } = usePuppet<string>(ref, {
    actions: { wiggle: 1.3, cheer: 1.3 },
    frame: (f, p) => {
      const open = f.action ? smooth(span(f.p, 0, 0.2)) * (1 - smooth(span(f.p, 0.75, 1))) : Math.max(0, Math.sin(f.t * 0.9)) ** 8 * 0.18
      const hop = f.action === 'cheer' ? bell(span(f.p, 0.1, 0.6)) : 0
      setT(p.root, about(100, 160, `translate(0 ${(-hop * 20).toFixed(2)}) rotate(${(f.action === 'wiggle' ? wobble(f.p, 2) * 5 : 0).toFixed(2)})`))
      setT(p.lid, about(100, 128, `translate(0 ${(-open * 34).toFixed(2)}) rotate(${(-open * 7).toFixed(2)}) scale(1 ${(1 - open * 0.1).toFixed(3)})`))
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
        <Inked shape={<path d="M30 124C56 98 144 98 170 124C150 136 50 136 30 124Z" fill={SHELL.inside} />}>
          <circle cx="100" cy="118" r="14" fill="#fff" />
          <path d="M108 107A14 14 0 0 1 100 132A14 14 0 0 0 108 107Z" fill="#DDD2FF" />
          <circle cx="95" cy="113" r="4" fill="#fff" />
        </Inked>
        <Inked shape={<path d="M26 124C36 172 164 172 174 124C150 136 50 136 26 124Z" fill={SHELL.shade} />}>
          <path d="M44 146Q100 172 156 146" fill="none" stroke={SHELL.base} strokeWidth="5" strokeLinecap="round" opacity="0.8" />
        </Inked>
        <g ref={part('lid')}>
          <Inked shape={<path d={LID} fill={SHELL.base} />}>
            <path d="M138 62C160 76 172 96 172 124C164 128 154 131 142 133C150 108 150 82 138 62Z" fill={SHELL.shade} opacity="0.75" />
            {['M100 126L50 88', 'M100 126L72 64', 'M100 126L100 56', 'M100 126L128 64', 'M100 126L150 88'].map((d) => (
              <path key={d} d={d} fill="none" stroke={SHELL.light} strokeWidth="6" strokeLinecap="round" />
            ))}
            <ellipse cx="100" cy="128" rx="13" ry="6" fill={SHELL.cream} />
            <path d="M87 128A13 6 0 0 1 113 128" {...line(2.4)} />
          </Inked>
        </g>
        <path ref={part('glint')} d="M0 -13Q2.5 -2.5 13 0Q2.5 2.5 0 13Q-2.5 2.5 -13 0Q-2.5 -2.5 0 -13Z" fill="#fff" style={{ opacity: 0 }} />
      </g>
    </svg>
  )
})
