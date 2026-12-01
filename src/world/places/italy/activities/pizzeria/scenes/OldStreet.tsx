// Naples in 1889, drawn by hand (see stage.tsx for the look): the royal palace on the left (the Queen stands in front
// of it), the bay and Vesuvius down the street, a horse and carriage, and Raffaele's little pizzeria on the right
// with its oven glowing inside. It is a sepia storybook page (sepia.tsx) until the pizza is served.
import { memo, useId } from 'react'
import { Balustrade, BayArt, Paving } from './Bay'
import { COUNTER } from './FrontScene'
import type { Old } from './sepia'
import { C, SceneSvg } from './stage'

const PAL = '#FFE7C4'
const PAL_SHADE = '#F3CF9E'
const PAL_LIGHT = '#FFF6E2'
const GLASS = '#A9D2F2'
const GLASS_SHADE = '#7FB4E4'
const IRON = '#6C7CA6'
const IRON_SHADE = '#52608A'

/** A tall arched palace window, its sill at (x, y). */
function PalaceWindow({ x, y, w, h, balcony }: { x: number; y: number; w: number; h: number; balcony?: boolean }) {
  const r = w / 2
  return (
    <g>
      <path d={`M${x - r - 10} ${y}V${y - h + r}A${r + 10} ${r + 10} 0 0 1 ${x + r + 10} ${y - h + r}V${y}Z`} fill={PAL_LIGHT} />
      <path d={`M${x - r} ${y}V${y - h + r}A${r} ${r} 0 0 1 ${x + r} ${y - h + r}V${y}Z`} fill={GLASS_SHADE} />
      <path d={`M${x - r} ${y}V${y - h + r}A${r} ${r} 0 0 1 ${x} ${y - h}V${y}Z`} fill={GLASS} />
      <rect x={x - 3} y={y - h} width="6" height={h} fill={PAL_LIGHT} />
      <rect x={x - r} y={y - h * 0.5} width={w} height="6" fill={PAL_LIGHT} />
      {balcony ? (
        <>
          <rect x={x - r - 20} y={y - 6} width={w + 40} height="14" rx="6" fill={PAL_LIGHT} />
          {[-1, -0.5, 0, 0.5, 1].map((k) => (
            <rect key={k} x={x + k * (r + 8) - 3} y={y - 40} width="6" height="36" rx="3" fill={IRON} />
          ))}
          <rect x={x - r - 16} y={y - 44} width={w + 32} height="8" rx="4" fill={IRON_SHADE} />
        </>
      ) : (
        <rect x={x - r - 14} y={y - 4} width={w + 28} height="12" rx="6" fill={PAL_LIGHT} />
      )}
    </g>
  )
}

/** The royal palace from x = x0 to x1, standing on y. */
function Palace({ x0, x1, y, top }: { x0: number; x1: number; y: number; top: number }) {
  const w = x1 - x0
  const h = y - top
  const n = Math.max(2, Math.round(w / 150))
  const step = w / n
  const mid = x0 + w * 0.42
  return (
    <g>
      {/* The dome behind the roof. */}
      <path d={`M${mid - 110} ${top - 20}A110 124 0 0 1 ${mid + 110} ${top - 20}Z`} fill="#9CCFC6" />
      <path d={`M${mid + 20} ${top - 142}A110 124 0 0 1 ${mid + 110} ${top - 20}H${mid + 40}Q${mid + 44} ${top - 96} ${mid + 20} ${top - 142}Z`} fill="#78B5AB" />
      <rect x={mid - 16} y={top - 190} width="32" height="52" rx="8" fill={PAL_LIGHT} />
      <path d={`M${mid - 22} ${top - 186}Q${mid} ${top - 220} ${mid + 22} ${top - 186}Z`} fill="#78B5AB" />
      <circle cx={mid} cy={top - 216} r="8" fill={C.gold} />
      <rect x={mid - 130} y={top - 30} width="260" height="34" rx="8" fill={PAL_LIGHT} />
      {/* The front. */}
      <rect x={x0} y={top} width={w} height={h} fill={PAL} />
      <rect x={x1 - w * 0.12} y={top} width={w * 0.12} height={h} fill={PAL_SHADE} />
      <rect x={x0} y={top + h * 0.47} width={w} height="18" fill={PAL_LIGHT} />
      <rect x={x0} y={top + h * 0.47 + 14} width={w} height="6" fill={PAL_SHADE} />
      {/* Roof balustrade with urns. */}
      {Array.from({ length: Math.ceil(w / 34) }, (_, i) => (
        <rect key={i} x={x0 + i * 34 + 8} y={top - 34} width="14" height="30" rx="6" fill={i % 2 ? PAL_LIGHT : '#F9E4C4'} />
      ))}
      <rect x={x0 - 8} y={top - 42} width={w + 18} height="12" rx="6" fill={PAL_LIGHT} />
      <rect x={x0 - 12} y={top - 8} width={w + 26} height="26" rx="8" fill={PAL_LIGHT} />
      <rect x={x0 - 12} y={top + 10} width={w + 26} height="8" rx="4" fill={PAL_SHADE} />
      {Array.from({ length: n + 1 }, (_, i) => (
        <g key={i} transform={`translate(${x0 + i * step} ${top - 42})`}>
          <path d="M-12 0Q-20-22-8-34H8Q20-22 12 0Z" fill={PAL_LIGHT} />
          <path d="M2-34H8Q20-22 12 0H4Q10-18 2-34Z" fill={PAL_SHADE} />
        </g>
      ))}
      {/* Pilasters and windows. */}
      {Array.from({ length: n + 1 }, (_, i) => (
        <g key={i}>
          <rect x={x0 + i * step - 13} y={top + 18} width="26" height={h - 18} fill={PAL_LIGHT} opacity="0.9" />
          <rect x={x0 + i * step + 5} y={top + 18} width="8" height={h - 18} fill={PAL_SHADE} opacity="0.7" />
        </g>
      ))}
      {Array.from({ length: n }, (_, i) => {
        const cx = x0 + step * (i + 0.5)
        const ww = Math.min(74, step * 0.5)
        return (
          <g key={i}>
            <PalaceWindow x={cx} y={top + h * 0.42} w={ww} h={h * 0.3} balcony />
            <PalaceWindow x={cx} y={y - h * 0.08} w={ww} h={h * 0.34} />
          </g>
        )
      })}
      <rect x={x0} y={y - 22} width={w} height="22" fill={PAL_SHADE} />
    </g>
  )
}

/** A gas street lamp standing on (x, y). */
function Lamp({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-14 0Q-14-22-7-30V-250H7V-30Q14-22 14 0Z" fill={IRON} />
      <path d="M2-250H7V-30Q14-22 14 0H4Z" fill={IRON_SHADE} />
      <rect x="-18" y="-8" width="36" height="10" rx="5" fill={IRON_SHADE} />
      <circle cx="0" cy="-292" r="52" fill="#FFF6CC" opacity="0.5" />
      <path d="M-24-252H24L18-318H-18Z" fill="#FFF0B0" />
      <path d="M2-252H24L18-318H4Z" fill={C.butter} />
      <path d="M-30-318H30L14-340H-14Z" fill={IRON} />
      <rect x="-26" y="-258" width="52" height="10" rx="5" fill={IRON} />
      <circle cx="0" cy="-346" r="7" fill={IRON_SHADE} />
    </g>
  )
}

/** The Queen's horse and open carriage, wheels on (0, 0), facing left. */
function Carriage({ x, y, s }: { x: number; y: number; s: number }) {
  const wheel = (cx: number, r: number) => (
    <g>
      <circle cx={cx} cy={-r} r={r} fill="none" stroke="#B5762F" strokeWidth="9" />
      {[0, 45, 90, 135].map((d) => (
        <path key={d} d={`M${cx - r + 5} ${-r}H${cx + r - 5}`} stroke={C.gold} strokeWidth="5" strokeLinecap="round" transform={`rotate(${d} ${cx} ${-r})`} />
      ))}
      <circle cx={cx} cy={-r} r="10" fill={C.gold} />
    </g>
  )
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* The horse: a soft grey with a white mane. */}
      <g transform="translate(-250 0)">
        <rect x="-58" y="-80" width="16" height="80" rx="7" fill="#B3ADC6" />
        <rect x="30" y="-80" width="16" height="80" rx="7" fill="#B3ADC6" />
        <rect x="-34" y="-84" width="16" height="84" rx="7" fill="#CBC6DA" />
        <rect x="52" y="-84" width="16" height="84" rx="7" fill="#CBC6DA" />
        {[-50, -26, 38, 60].map((hx) => (
          <rect key={hx} x={hx - 9} y="-12" width="18" height="12" rx="5" fill="#7C7694" />
        ))}
        <ellipse cx="6" cy="-112" rx="84" ry="46" fill="#CBC6DA" />
        <path d="M-10-70C30-64 70-76 90-112C80-80 40-64 6-66Z" fill="#B3ADC6" />
        <path d="M-74-120C-96-170-104-196-96-226L-60-214C-60-180-50-150-30-132Z" fill="#CBC6DA" />
        <path d="M-130-198C-134-226-112-248-86-244C-66-242-56-226-58-208C-60-196-70-190-84-190L-116-176C-128-176-132-188-130-198Z" fill="#CBC6DA" />
        <path d="M-130-198C-128-188-120-182-116-176L-110-178C-120-184-126-192-130-198Z" fill="#B3ADC6" />
        <path d="M-78-250L-70-228L-90-232Z" fill="#B3ADC6" />
        <path d="M-70-240C-44-232-36-200-40-170C-52-190-62-214-78-226Z" fill="#fff" />
        <circle cx="-100" cy="-216" r="5" fill="#4A2616" />
        <path d="M88-124C120-120 124-80 110-52C108-80 100-100 80-108Z" fill="#fff" />
        <path d="M-58-214L-30-132" fill="none" stroke={C.red} strokeWidth="7" strokeLinecap="round" />
        <path d="M-46-150Q20-170 70-140" fill="none" stroke={C.red} strokeWidth="7" strokeLinecap="round" />
      </g>
      <path d="M-160-112H-60" stroke="#B5762F" strokeWidth="8" strokeLinecap="round" />
      {/* The carriage. */}
      <path d="M-70-150H150Q160-80 110-62H-30Q-76-80-70-150Z" fill="#D4577F" />
      <path d="M60-150H150Q160-80 110-62H70Q90-100 60-150Z" fill="#B43E68" />
      <path d="M-70-150H150" stroke={C.gold} strokeWidth="10" strokeLinecap="round" />
      <path d="M96-150Q100-250 170-250Q196-250 196-226Q150-222 150-150Z" fill="#E77A9E" />
      <path d="M150-150Q150-222 196-226Q196-200 176-150Z" fill="#B43E68" />
      <rect x="-30" y="-176" width="100" height="30" rx="12" fill="#FFC4DA" />
      <circle cx="40" cy="-104" r="14" fill={C.gold} />
      {wheel(-20, 46)}
      {wheel(112, 60)}
    </g>
  )
}

/** Raffaele's pizzeria: a plaster front from x0 to x1 with a striped awning over an arch and the oven glowing inside. */
function OldPizzeria({ x0, x1, y, top }: { x0: number; x1: number; y: number; top: number }) {
  const w = x1 - x0
  const ax = x0 + w * 0.46
  const aw = Math.min(170, w * 0.36)
  const ah = Math.min(360, (y - top) * 0.62)
  return (
    <g>
      <rect x={x0} y={top} width={w + 40} height={y - top} fill="#FFD3B8" />
      <rect x={x0} y={top} width="34" height={y - top} fill="#FFE4D2" />
      <rect x={x0 - 10} y={top - 16} width={w + 60} height="26" rx="8" fill={C.terracotta} />
      <rect x={x0 - 10} y={top + 2} width={w + 60} height="8" fill={C.terracottaShade} />
      {/* An upstairs window with a flower box. */}
      <g transform={`translate(${ax} ${top + (y - top - ah) * 0.44})`}>
        <rect x="-58" y="-62" width="24" height="112" rx="4" fill={C.sage} />
        <rect x="34" y="-62" width="24" height="112" rx="4" fill={C.sageShade} />
        <rect x="-34" y="-62" width="68" height="112" rx="6" fill={GLASS_SHADE} />
        <rect x="-34" y="-62" width="34" height="112" rx="6" fill={GLASS} />
        <rect x="-46" y="44" width="92" height="22" rx="8" fill={C.terracotta} />
        {[-30, -8, 16, 34].map((fx, i) => (
          <circle key={fx} cx={fx} cy={36 - (i % 2) * 8} r="13" fill={i % 2 ? '#FF8FB8' : C.red} />
        ))}
      </g>
      {/* The arch: warm and dark inside, with the oven's fire. */}
      <path d={`M${ax - aw} ${y}V${y - ah + aw}A${aw} ${aw} 0 0 1 ${ax + aw} ${y - ah + aw}V${y}Z`} fill="#8A4B3A" />
      <path d={`M${ax - aw} ${y}V${y - ah + aw}A${aw} ${aw} 0 0 1 ${ax - aw * 0.3} ${y - ah + aw * 0.05}Q${ax - aw * 0.7} ${y - ah + aw} ${ax - aw * 0.66} ${y}Z`} fill="#A65E47" />
      <g transform={`translate(${ax + aw * 0.1} ${y})`}>
        <path d={`M${-aw * 0.62} -30V-110A${aw * 0.62} ${aw * 0.62} 0 0 1 ${aw * 0.62} -110V-30Z`} fill="#F6C9A6" />
        <path d={`M${-aw * 0.36} -40V-96A${aw * 0.36} ${aw * 0.36} 0 0 1 ${aw * 0.36} -96V-40Z`} fill="#5E2F2A" />
        <circle cx="0" cy="-76" r={aw * 0.5} fill="#FFB347" opacity="0.35" />
        <path d="M-26-40C-34-64-14-74-16-98C2-86 6-74 4-64C12-72 16-84 14-92C32-76 34-54 26-40Z" fill="#FF9C57" />
        <path d="M-12-40C-16-54-4-60-4-74C8-64 14-52 10-40Z" fill={C.lemon} />
        <rect x={-aw * 0.74} y="-32" width={aw * 1.48} height="32" rx="8" fill="#E9B58F" />
      </g>
      {/* The awning. */}
      {(() => {
        const n = 6
        const sx = ax - aw - 36
        const sw = (aw * 2 + 72) / n
        const ay = y - ah - 46
        return (
          <g>
            {Array.from({ length: n }, (_, i) => (
              <path key={i} d={`M${sx + i * sw} ${ay}H${sx + (i + 1) * sw}L${sx + (i + 1) * sw + 10} ${ay + 70}Q${sx + (i + 0.5) * sw + 10} ${ay + 100} ${sx + i * sw + 10} ${ay + 70}Z`} fill={i % 2 ? C.cream : C.red} />
            ))}
            <rect x={sx - 6} y={ay - 12} width={n * sw + 12} height="18" rx="8" fill={C.woodShade} />
          </g>
        )
      })()}
      {/* A lantern, a barrel and a pot of basil by the door. */}
      <g transform={`translate(${ax - aw - 60} ${y - ah * 0.52})`}>
        <path d="M0 0H40" stroke={IRON_SHADE} strokeWidth="7" strokeLinecap="round" />
        <circle cx="40" cy="34" r="40" fill="#FFF6CC" opacity="0.5" />
        <path d="M24 6H56L50 58H30Z" fill="#FFF0B0" />
        <path d="M42 6H56L50 58H44Z" fill={C.butter} />
        <rect x="20" y="0" width="40" height="10" rx="5" fill={IRON} />
      </g>
      <g transform={`translate(${Math.min(x1 - 40, ax + aw + 74)} ${y + 6})`}>
        <path d="M-40 0Q-56-60-40-120H40Q56-60 40 0Z" fill={C.wood} />
        <path d="M10-120H40Q56-60 40 0H14Q28-60 10-120Z" fill={C.woodShade} />
        <rect x="-46" y="-98" width="92" height="12" rx="6" fill={IRON} />
        <rect x="-46" y="-34" width="92" height="12" rx="6" fill={IRON} />
        {[[-20, -150, 22], [14, -158, 24], [-2, -176, 20]].map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} fill={i % 2 ? C.leafShade : C.leaf} />
        ))}
        <path d="M-26-140H26L20-116H-20Z" fill={C.terracotta} />
      </g>
    </g>
  )
}

/** `story`: the whole street with no table in front (the storybook page where Raffaele tells his plan). */
export const OldStreet = memo(function OldStreet({ story, old = 'sepia' }: { story?: boolean; old?: Old }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <SceneSvg fill={C.sky} old={old}>
      {({ W, H }) => {
        const wide = W >= H
        const table = story ? H * (wide ? 0.82 : 0.86) : H * (1 - (wide ? COUNTER.wide : COUNTER.tall))
        const gy = table - (wide ? 150 : 250)
        const hz = gy - (wide ? 60 : 90)
        const px1 = W * (wide ? 0.47 : 0.5)
        const zx0 = W * (wide ? 0.7 : 0.66)
        const top = wide ? 250 : H * 0.22
        return (
          <>
            <BayArt id={id} x0={0} x1={W} top={0} horizon={hz} bottom={gy} vx={(px1 + zx0) / 2 + 20} vs={Math.min(0.62, (zx0 - px1) / 420)} boats={false} />
            <Paving W={W} y={gy} bottom={H} base="#F6E7D2" slab="#EBD6B8" far="#D9BE9A" />
            <Balustrade x0={px1 - 20} x1={zx0 + 20} y={gy - 62} h={66} />
            <Palace x0={-30} x1={px1} y={gy + 8} top={top} />
            <OldPizzeria x0={zx0} x1={W} y={gy + 8} top={top + (wide ? 20 : 110)} />
            <Lamp x={px1 + 46} y={gy + 26} s={wide ? 0.95 : 0.9} />
                        <Carriage x={wide ? zx0 - 150 : W * 0.66} y={gy + (wide ? 110 : 170)} s={wide ? 0.6 : 0.56} />
          </>
        )
      }}
    </SceneSvg>
  )
})
