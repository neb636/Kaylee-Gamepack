// The pizzeria's front room, drawn by hand (see stage.tsx for the look): a sunny wall, a big arched window on the Bay
// of Naples, a striped pelmet with a string of lights, garlic and tomatoes hanging from the beam, a lemon tree.
// `FrontBack` goes behind the customer and `FrontCounter` in front of them: both are laid out from the same numbers
// (`frontLayout`), which FrontRoom.tsx also uses to stand the customer and the pizza on the counter.
import { motion } from 'motion/react'
import { memo, useId, useRef } from 'react'
import { BayArt, LemonTree } from './Bay'
import type { Old } from './sepia'
import { C, SceneSvg, useBox, type Box } from './stage'

/** How much of the screen's height the counter takes (FrontRoom positions the customer and the pizza from this). */
export const COUNTER = { wide: 0.31, tall: 0.27 }
/** The share of the counter that is its top surface (the rest is its front). */
export const COUNTER_TOP = 0.6

export function frontLayout({ W, H }: Box) {
  const wide = W >= H
  const ct = H * (1 - (wide ? COUNTER.wide : COUNTER.tall))
  const floorY = ct - 40
  // A wide shop window: its sill sits just above the counter, and the volcano shows clear of the order ticket.
  const wx0 = wide ? W * 0.27 : W * 0.1
  const wx1 = wide ? W - 70 : W * 0.9
  const wy0 = wide ? 150 : Math.min(300, H * 0.2)
  const wy1 = ct - 36
  const hz = wy0 + (wy1 - wy0) * (wide ? 0.56 : 0.42)
  const vx = wx0 + (wx1 - wx0) * (wide ? 0.72 : 0.36)
  return { wide, ct, floorY, wx0, wx1, wy0, wy1, hz, vx }
}

const frame = (x0: number, y0: number, x1: number, y1: number, r: number) => `M${x0} ${y1}V${y0 + r}Q${x0} ${y0} ${x0 + r} ${y0}H${x1 - r}Q${x1} ${y0} ${x1} ${y0 + r}V${y1}Z`

function Geraniums({ x0, x1, y }: { x0: number; x1: number; y: number }) {
  const n = Math.max(3, Math.round((x1 - x0) / 74))
  const step = (x1 - x0) / n
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const cx = x0 + step * (i + 0.5)
        const up = (i % 3) * 8
        return (
          <g key={i}>
            <circle cx={cx - 18} cy={y - 22 - up} r="24" fill={i % 2 ? C.leaf : C.leafShade} />
            <circle cx={cx + 18} cy={y - 16} r="22" fill={i % 2 ? C.leafShade : C.leaf} />
            <circle cx={cx - 10} cy={y - 44 - up} r="14" fill={i % 2 ? '#FF8FB8' : C.red} />
            <circle cx={cx - 14} cy={y - 48 - up} r="5" fill={i % 2 ? '#FFC4DA' : C.redLight} />
            <circle cx={cx + 16} cy={y - 36} r="11" fill={i % 2 ? C.red : '#FF8FB8'} />
          </g>
        )
      })}
      <rect x={x0 - 8} y={y - 14} width={x1 - x0 + 16} height="40" rx="10" fill={C.terracotta} />
      <rect x={x0 - 8} y={y + 8} width={x1 - x0 + 16} height="18" rx="9" fill={C.terracottaShade} />
      <rect x={x0 - 14} y={y - 20} width={x1 - x0 + 28} height="16" rx="8" fill={C.terracottaLight} />
    </g>
  )
}

/** A red-and-cream scalloped pelmet under a wooden beam, from x = 0 to W. */
function Pelmet({ W }: { W: number }) {
  const n = Math.max(6, Math.round(W / 92))
  const step = W / n
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const x = i * step
        return <path key={i} d={`M${x} 36H${x + step}V70Q${x + step} ${70 + step * 0.4} ${x + step / 2} ${70 + step * 0.4}Q${x} ${70 + step * 0.4} ${x} 70Z`} fill={i % 2 ? C.cream : C.red} />
      })}
      {Array.from({ length: n }, (_, i) => {
        const x = i * step
        return <path key={i} d={`M${x + step * 0.7} 36H${x + step}V70Q${x + step} ${70 + step * 0.28} ${x + step * 0.7} ${70 + step * 0.37}Z`} fill={i % 2 ? C.creamShade : C.redShade} />
      })}
      <rect x="0" y="0" width={W} height="46" fill={C.wood} />
      <rect x="0" y="36" width={W} height="10" fill={C.woodShade} />
      <rect x="0" y="0" width={W} height="10" fill={C.woodLight} />
    </g>
  )
}

/** Where the lights hang (FrontRoom twinkles a few of them). */
export function lightSpots(W: number) {
  const spans = Math.max(2, Math.round(W / 420))
  const span = W / spans
  const out: { x: number; y: number; c: string }[] = []
  for (let s = 0; s < spans; s++)
    for (let k = 1; k <= 5; k++) {
      const t = k / 6
      out.push({ x: s * span + span * t, y: 112 + Math.sin(t * Math.PI) * 40, c: ['#FFE27A', '#FFC4DA', '#FFF6CC', '#B7DDC8', '#FFD08A'][(s * 5 + k) % 5] })
    }
  return { spans, span, bulbs: out }
}

function Lights({ W }: { W: number }) {
  const { spans, span, bulbs } = lightSpots(W)
  let wire = ''
  for (let s = 0; s < spans; s++) wire += `M${s * span} 112Q${s * span + span / 2} ${112 + 80} ${(s + 1) * span} 112`
  return (
    <g>
      <path d={wire} fill="none" stroke={C.woodDark} strokeWidth="4" strokeLinecap="round" opacity="0.75" />
      {bulbs.map((b, i) => (
        <g key={i}>
          <circle cx={b.x} cy={b.y + 16} r="26" fill={b.c} opacity="0.28" />
          <rect x={b.x - 5} y={b.y - 4} width="10" height="10" rx="3" fill={C.woodDark} />
          <ellipse cx={b.x} cy={b.y + 17} rx="11" ry="14" fill={b.c} />
          <ellipse cx={b.x - 3} cy={b.y + 12} rx="3.5" ry="5" fill="#fff" opacity="0.8" />
        </g>
      ))}
    </g>
  )
}

/** Oil, a jar of tomatoes and a pot of basil standing on (x, y). */
function Pantry({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="70" cy="2" rx="118" ry="9" fill="#D9CCE3" opacity="0.55" />
      <g transform="translate(0 0)">
        {/* Olive oil */}
        <path d="M-20 0V-64Q-20-84-8-90V-118H8V-90Q20-84 20-64V0Z" fill="#9CC76B" />
        <path d="M4 0V-118H8V-90Q20-84 20-64V0Z" fill="#7BAA52" />
        <rect x="-10" y="-132" width="20" height="18" rx="5" fill={C.woodLight} />
        <rect x="-14" y="-56" width="24" height="30" rx="4" fill={C.cream} />
        <ellipse cx="-2" cy="-41" rx="6" ry="8" fill="#7BAA52" />
        <rect x="-14" y="-84" width="6" height="22" rx="3" fill="#fff" opacity="0.5" />
      </g>
      <g transform="translate(66 0)">
        {/* A jar of tomatoes */}
        <rect x="-30" y="-78" width="60" height="78" rx="14" fill="#F58578" />
        <path d="M10-78H16Q30-78 30-64V-14Q30 0 16 0H10Z" fill={C.red} />
        <circle cx="-10" cy="-48" r="13" fill={C.red} />
        <circle cx="10" cy="-24" r="12" fill={C.redShade} />
        <rect x="-34" y="-94" width="68" height="22" rx="8" fill={C.butter} />
        <rect x="8" y="-94" width="26" height="22" rx="8" fill={C.butterShade} />
        <rect x="-22" y="-70" width="8" height="40" rx="4" fill="#fff" opacity="0.5" />
      </g>
      <g transform="translate(138 0)">
        {/* Basil in a pot */}
        {[[-20, -70, 20], [14, -78, 22], [-2, -98, 20], [26, -56, 16], [-28, -50, 14]].map(([cx, cy, r], i) => (
          <ellipse key={i} cx={cx} cy={cy} rx={r} ry={r * 0.8} fill={i % 2 ? C.leafShade : C.leaf} transform={`rotate(${i * 50 - 40} ${cx} ${cy})`} />
        ))}
        <ellipse cx="-6" cy="-102" rx="8" ry="5" fill={C.leafLight} />
        <path d="M-28-44H28L22 0H-22Z" fill={C.terracotta} />
        <path d="M8-44H28L22 0H12Z" fill={C.terracottaShade} />
        <rect x="-32" y="-52" width="64" height="14" rx="7" fill={C.terracottaLight} />
      </g>
    </g>
  )
}

/** A braid of garlic and a bunch of tomatoes hanging from the beam at x. */
function Hanging({ x }: { x: number }) {
  return (
    <g>
      <rect x={x - 3} y="50" width="6" height="90" fill={C.sandShade} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${x + (i % 2 ? 16 : -16)} ${150 + i * 34})`}>
          <path d="M0-24C16-18 22 0 14 12C8 20-8 20-14 12C-22 0-16-18 0-24Z" fill="#FFF8EE" />
          <path d="M4-22C16-16 22 0 14 12C10 18 4 19 0 19C8 8 10-8 4-22Z" fill="#EADFD3" />
        </g>
      ))}
      <rect x={x + 66} y="50" width="5" height="70" fill={C.leafShade} />
      {[[60, 132], [84, 140], [70, 162], [94, 168], [78, 190]].map(([dx, y], i) => (
        <g key={i}>
          <circle cx={x + dx} cy={y} r="17" fill={C.red} />
          <path d={`M${x + dx + 2} ${y + 17}A17 17 0 0 0 ${x + dx + 17} ${y}A22 22 0 0 1 ${x + dx + 2} ${y + 17}Z`} fill={C.redShade} />
          <circle cx={x + dx - 6} cy={y - 6} r="4.5" fill={C.redLight} />
          <path d={`M${x + dx - 7} ${y - 15}L${x + dx} ${y - 20}L${x + dx + 7} ${y - 15}L${x + dx} ${y - 12}Z`} fill={C.leafShade} />
        </g>
      ))}
    </g>
  )
}

/** Everything behind the customer: wall, window on the bay, pelmet and lights, shelf, table, lemon tree, floor. */
export const FrontBack = memo(function FrontBack() {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <SceneSvg fill={C.wall}>
      {(box) => {
        const { W, H } = box
        const { wide, floorY, wx0, wx1, wy0, wy1, hz, vx } = frontLayout(box)
        const ww = wx1 - wx0
        const r = Math.min(120, ww * 0.16)
        const f = 22
        const panes = wide ? 3 : 2
        return (
          <>
            <defs>
              <clipPath id={`${id}-win`}>
                <path d={frame(wx0 + f, wy0 + f, wx1 - f, wy1, Math.max(8, r - f))} />
              </clipPath>
            </defs>
            {/* The wall: warm plaster with a paler patch where the sun falls. */}
            <rect x="0" y="0" width={W} height={floorY} fill={C.wall} />
            <path d={`M0 0H${W * 0.42}L${W * 0.16} ${floorY}H0Z`} fill="#FFF6E6" opacity="0.75" />
            {/* The floor: terracotta tiles (the counter hides most of it, until the party at the end). */}
            <rect x="0" y={floorY} width={W} height={H - floorY} fill={C.tile} />
            {Array.from({ length: Math.ceil((H - floorY) / 122) }, (_, j) =>
              Array.from({ length: Math.ceil(W / 190) + 1 }, (_, i) => <rect key={`${i}-${j}`} x={i * 190 - (j % 2) * 95 + 5} y={floorY + 18 + j * 122} width="180" height="112" rx="16" fill={C.tileLight} opacity={(i + j) % 2 ? 0.5 : 0.85} />),
            )}
            <rect x="0" y={floorY} width={W} height="14" fill={C.terracottaShade} opacity="0.3" />

            {/* The shop window on the bay. */}
            <path d={frame(wx0, wy0, wx1, wy1, r)} fill={C.sageShade} />
            <g clipPath={`url(#${id}-win)`}>
              <BayArt id={id} x0={wx0} x1={wx1} top={wy0} horizon={hz} bottom={wy1} vx={vx} vs={Math.min(0.66, ww / 900)} />
            </g>
            <path d={`${frame(wx0, wy0, wx1, wy1, r)}${frame(wx0 + f, wy0 + f, wx1 - f, wy1 + 2, Math.max(8, r - f))}`} fillRule="evenodd" fill={C.sage} />
            <path d={`M${wx0} ${wy1}V${wy0 + r}Q${wx0} ${wy0} ${wx0 + r} ${wy0}H${wx0 + r + 70}Q${wx0 + 12} ${wy0 + 8} ${wx0 + 10} ${wy0 + r + 50}V${wy1}Z`} fill={C.sageLight} />
            {Array.from({ length: panes - 1 }, (_, i) => {
              const x = wx0 + (ww / panes) * (i + 1)
              return (
                <g key={i}>
                  <rect x={x - 8} y={wy0 + f} width="16" height={wy1 - wy0 - f} fill={C.sage} />
                  <rect x={x + 2} y={wy0 + f} width="6" height={wy1 - wy0 - f} fill={C.sageShade} />
                </g>
              )
            })}
            <rect x={wx0 + f} y={wy0 + (wide ? 92 : 120)} width={ww - f * 2} height="12" fill={C.sage} />
            <rect x={wx0 - 30} y={wy1 - 4} width={ww + 60} height="26" rx="10" fill="#FFFDF8" />
            <rect x={wx0 - 30} y={wy1 + 12} width={ww + 60} height="10" rx="5" fill="#EADFD3" />
            <Geraniums x0={wx0 + 44} x1={wx1 - (wide ? 190 : 150)} y={wy1 - 24} />
            <LemonTree x={wx1 - (wide ? 70 : 50)} y={floorY + 60} s={wide ? 0.9 : 0.86} />

            <Pelmet W={W} />
            <Lights W={W} />
            <Hanging x={wide ? Math.min(90, wx0 * 0.24) : 54} />
          </>
        )
      }}
    </SceneSvg>
  )
})

/** Every other bulb on the string glows softly in and out: each is its own small layer over the still drawing. */
export function FrontLights() {
  const ref = useRef<HTMLDivElement>(null)
  const box = useBox(ref)
  return (
    <div ref={ref} aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      {box &&
        lightSpots(box.W)
          .bulbs.filter((_, i) => i % 2 === 0)
          .map((b, i) => (
            <motion.div
              key={i}
              animate={{ opacity: [0.1, 0.95, 0.1] }}
              transition={{ repeat: Infinity, duration: 2.2 + (i % 3) * 0.7, delay: (i * 0.37) % 2 }}
              style={{ position: 'absolute', left: `${(b.x / box.W) * 100}%`, top: `${((b.y + 17) / box.H) * 100}%`, width: `${(84 / box.W) * 100}%`, aspectRatio: '1', translate: '-50% -50%', borderRadius: '50%', background: `radial-gradient(circle, #fff 0 14%, ${b.c} 30%, rgba(255,255,255,0) 70%)`, willChange: 'opacity' }}
            />
          ))}
    </div>
  )
}

/** A majolica tile: cream with a blue flower and a lemon heart. */
function Majolica({ x, y, s, alt }: { x: number; y: number; s: number; alt: boolean }) {
  const a = alt ? '#8CCFFF' : C.lemon
  const b = alt ? C.lemon : '#8CCFFF'
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-s / 2} y={-s / 2} width={s} height={s} rx={s * 0.16} fill="#FFF8EE" />
      {[0, 90, 180, 270].map((d) => (
        <ellipse key={d} cx="0" cy={-s * 0.24} rx={s * 0.11} ry={s * 0.17} fill={a} transform={`rotate(${d})`} />
      ))}
      {[45, 135, 225, 315].map((d) => (
        <circle key={d} cx="0" cy={-s * 0.4} r={s * 0.055} fill={C.terracottaLight} transform={`rotate(${d})`} />
      ))}
      <circle r={s * 0.1} fill={b} />
    </g>
  )
}

/** The counter in front of the customer: a marble top and a tiled front (or, in 1889, a wooden street table). */
export const FrontCounter = memo(function FrontCounter({ old }: { old?: Old }) {
  return (
    <SceneSvg old={old}>
      {(box) => {
        const { W, H } = box
        const { ct, wide } = frontLayout(box)
        const ch = H - ct
        const lip = ct + ch * COUNTER_TOP
        const fh = H - lip - 22
        const ts = Math.min(110, fh * 0.74)
        const n = Math.max(3, Math.floor(W / (ts * 1.5)))
        if (old)
          return (
            <>
              <rect x="0" y={ct} width={W} height={ch} fill={C.woodLight} />
              {[0.22, 0.48, 0.76].map((t, i) => (
                <rect key={i} x="0" y={ct + (lip - ct) * t} width={W} height="5" fill={C.wood} opacity="0.55" />
              ))}
              {Array.from({ length: Math.ceil(W / 330) }, (_, i) => (
                <path key={i} d={`M${i * 330 + 60} ${ct + 30 + (i % 3) * 40}q60-10 120 0`} fill="none" stroke={C.wood} strokeWidth="5" strokeLinecap="round" opacity="0.5" />
              ))}
              <rect x="0" y={ct} width={W} height="8" fill="#F2CFA8" />
              <rect x="0" y={lip} width={W} height={H - lip} fill={C.wood} />
              <rect x="0" y={lip} width={W} height="22" fill={C.woodShade} />
              {Array.from({ length: Math.ceil(W / 240) }, (_, i) => (
                <rect key={i} x={i * 240 + 120} y={lip + 22} width="6" height={H - lip} fill={C.woodShade} opacity="0.6" />
              ))}
            </>
          )
        return (
          <>
            {/* The marble top: a light back edge, a few fine veins, a rounded front lip. */}
            <rect x="0" y={ct} width={W} height={lip - ct + 4} fill={C.marble} />
            <rect x="0" y={ct} width={W} height={(lip - ct) * 0.34} fill="#fff" opacity="0.7" />
            {Array.from({ length: Math.ceil(W / 520) + 1 }, (_, i) => {
              const x = i * 520 - 200 + (i % 2) * 90
              const y0 = ct + (lip - ct) * 0.36
              const d = lip - y0
              return (
                <g key={i}>
                  <path d={`M${x + d * 0.5} ${y0}h120l${-d * 0.5} ${d}h-120Z`} fill="#fff" opacity="0.75" />
                  <path d={`M${x + 170 + d * 0.5} ${y0}h34l${-d * 0.5} ${d}h-34Z`} fill="#fff" opacity="0.6" />
                  <path d={`M${x + 290} ${y0 + d * 0.3}q46-22 90 0t84 2`} fill="none" stroke={C.marbleVein} strokeWidth="5" strokeLinecap="round" opacity="0.7" />
                </g>
              )
            })}
            <rect x="0" y={lip} width={W} height="22" fill="#EFE5DA" />
            <rect x="0" y={lip} width={W} height="6" fill="#FFFDF8" />
            {/* The front: terracotta with a row of painted tiles. */}
            <rect x="0" y={lip + 22} width={W} height={H - lip - 22} fill={C.terracotta} />
            <rect x="0" y={lip + 22} width={W} height="14" fill={C.terracottaShade} opacity="0.7" />
            <rect x="0" y={H - 16} width={W} height="16" fill={C.terracottaShade} />
            {Array.from({ length: n }, (_, i) => (
              <Majolica key={i} x={(W / n) * (i + 0.5)} y={lip + 22 + fh / 2 + 2} s={ts} alt={i % 2 === 1} />
            ))}
            {/* Oil, tomatoes and basil at the end of the counter. */}
            <Pantry x={wide ? 44 : 30} y={ct + (lip - ct) * 0.3} s={wide ? 0.82 : 0.6} />
          </>
        )
      }}
    </SceneSvg>
  )
})
