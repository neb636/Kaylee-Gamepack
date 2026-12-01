// The wood-fired oven, drawn by hand (see stage.tsx for the look): a big plaster dome with a brick arch, the fire
// burning on the left of its floor, a stack of logs, and the baker's tools on the tiled wall. `ovenLayout` says where
// the oven's floor and fire are on the screen, so Oven.tsx can lay the pizza and the flickering glow on them.
import { memo, useId } from 'react'
import type { Old } from './sepia'
import { C, SceneSvg, type Box } from './stage'

/** Half the width of the oven's mouth, in the oven's own units (before `s`). */
const MOUTH_R = 250
/** The wall's tiles: a pale sea green, so the warm plaster oven stands out. */
const WALL = '#DDF0EF'

export function ovenLayout({ W, H }: Box) {
  const wide = W >= H
  const s = wide ? 0.8 : Math.min(0.98, (W * 0.97) / 1000)
  const cx = W / 2
  /** The middle of the oven floor, where the pizza lies. */
  const floorY = wide ? 560 : H * 0.5
  return { wide, s, cx, floorY, pizzaW: MOUTH_R * (wide ? 1.4 : 1.62) * s, fire: { x: cx - 152 * s, y: floorY - 38 * s }, fireW: 155 * s }
}

/** One arch brick: a wedge of the ring between r0 and r1, from angle a0 to a1 (degrees, 180 = left, 270 = top). */
function wedge(a0: number, a1: number, r0: number, r1: number) {
  const p = (a: number, r: number) => `${(Math.cos((a * Math.PI) / 180) * r).toFixed(1)} ${(Math.sin((a * Math.PI) / 180) * r).toFixed(1)}`
  return `M${p(a0, r1)}A${r1} ${r1} 0 0 1 ${p(a1, r1)}L${p(a1, r0)}A${r0} ${r0} 0 0 0 ${p(a0, r0)}Z`
}

/** The flames over the logs, around (0, 0) at their foot. Oven.tsx draws them as their own layer, so they can dance. */
export function Flames() {
  return (
    <g>
      <path d="M-58-4C-78-62-30-84-36-140C2-112 14-84 8-62C26-80 34-108 30-126C70-90 76-40 56-4Z" fill="#FF9C57" />
      <path d="M-36-4C-48-44-16-60-18-98C10-74 22-48 16-34C28-44 34-58 34-68C52-44 52-20 40-4Z" fill="#FFC83D" />
      <path d="M-16-4C-22-26-4-36-4-58C12-42 20-24 16-4Z" fill="#FFF6CC" />
    </g>
  )
}

function Logs() {
  return (
    <g>
      <rect x="-86" y="-22" width="150" height="30" rx="15" fill={C.woodDark} transform="rotate(-9)" />
      <rect x="-64" y="-22" width="150" height="30" rx="15" fill="#6B432E" transform="rotate(8)" />
      <ellipse cx="78" cy="2" rx="11" ry="14" fill={C.woodLight} transform="rotate(8)" />
    </g>
  )
}

/** A neat stack of logs seen end on, standing on (x, y). */
function LogPile({ x, y, s }: { x: number; y: number; s: number }) {
  const rows = [5, 4, 3, 2]
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {rows.flatMap((n, r) =>
        Array.from({ length: n }, (_, i) => {
          const cx = (i - (n - 1) / 2) * 76
          const cy = -38 - r * 66
          return (
            <g key={`${r}-${i}`}>
              <circle cx={cx} cy={cy} r="38" fill={C.woodShade} />
              <circle cx={cx - 2} cy={cy - 2} r="31" fill={C.woodLight} />
              <circle cx={cx - 2} cy={cy - 2} r="19" fill="#F2CFA8" />
              <circle cx={cx - 2} cy={cy - 2} r="7" fill={C.wood} />
            </g>
          )
        }),
      )}
    </g>
  )
}

/** A shelf with basil and tomatoes, and a wooden peel hanging under it, its left end at (x, y). */
function ToolWall({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[[40, -64, 26], [84, -78, 30], [62, -104, 26], [112, -56, 20]].map(([cx, cy, r], i) => (
        <ellipse key={i} cx={cx} cy={cy} rx={r} ry={r * 0.82} fill={i % 2 ? C.leafShade : C.leaf} transform={`rotate(${i * 40 - 30} ${cx} ${cy})`} />
      ))}
      <path d="M36-44H116L106 0H46Z" fill={C.terracotta} />
      <path d="M88-44H116L106 0H92Z" fill={C.terracottaShade} />
      <rect x="30" y="-54" width="92" height="16" rx="8" fill={C.terracottaLight} />
      {[[170, -24], [214, -26], [192, -58]].map(([cx, cy], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r="24" fill={C.red} />
          <path d={`M${cx + 3} ${cy + 24}A24 24 0 0 0 ${cx + 24} ${cy}A30 30 0 0 1 ${cx + 3} ${cy + 24}Z`} fill={C.redShade} />
          <circle cx={cx - 8} cy={cy - 8} r="6" fill={C.redLight} />
          <path d={`M${cx - 9} ${cy - 21}L${cx} ${cy - 28}L${cx + 9} ${cy - 21}L${cx} ${cy - 17}Z`} fill={C.leafShade} />
        </g>
      ))}
      <rect x="0" y="0" width="260" height="20" rx="8" fill={C.woodLight} />
      <rect x="0" y="12" width="260" height="8" rx="4" fill={C.wood} />
      {/* The peel and a brush on their hooks. */}
      <circle cx="70" cy="56" r="9" fill={C.woodDark} />
      <rect x="62" y="56" width="16" height="180" rx="8" fill={C.wood} />
      <path d="M20 232Q20 208 44 208H96Q120 208 120 232V330Q120 372 70 372Q20 372 20 330Z" fill={C.woodLight} />
      <path d="M96 208Q120 208 120 232V330Q120 372 70 372Q104 356 100 320V232Q100 214 88 208Z" fill={C.wood} />
      <circle cx="190" cy="56" r="9" fill={C.woodDark} />
      <rect x="183" y="56" width="14" height="150" rx="7" fill={C.wood} />
      <rect x="166" y="200" width="48" height="26" rx="8" fill={C.woodDark} />
      <path d="M168 224H212L218 290H162Z" fill={C.sand} />
      <path d="M196 224H212L218 290H204Z" fill={C.sandShade} />
    </g>
  )
}

/** The oven itself around its floor's middle at (0, 0). */
const OvenArt = memo(function OvenArt({ id, deep }: { id: string; deep: number }) {
  const R = MOUTH_R
  const AR = R + 86
  const cy = -70
  const tiles: [number, number, string][] = [[-380, -150, C.butter], [-300, -330, C.pink], [-420, 0 - 40, C.terracottaLight], [-180, -470, C.terracottaLight], [-40, -520, C.butter], [130, -486, C.pink], [262, -400, C.butter], [340, -300, C.terracottaLight], [392, -180, C.pink], [-240, -420, C.butter], [-350, -240, C.terracottaLight], [410, -70, C.butter]]
  const n = 11
  return (
    <g>
      {/* The chimney. */}
      <rect x="-104" y="-2400" width="208" height="1840" fill="#FFDDB8" />
      <rect x="40" y="-2400" width="64" height="1840" fill="#F5C59A" />
      <rect x="-124" y="-640" width="248" height="34" rx="12" fill={C.terracotta} />
      <rect x="-124" y="-618" width="248" height="12" rx="6" fill={C.terracottaShade} />
      {/* The dome: plaster with a few bright tiles pressed into it. */}
      <path d="M-500 34C-500-320-270-580 0-580C270-580 500-320 500 34Z" fill="#FFF1DC" />
      <path d="M230-530C400-440 500-240 500 34H380C392-200 340-400 230-530Z" fill="#F7D2AC" />
      <path d="M-460-150C-420-360-250-520-60-552C-230-490-340-340-372-150Z" fill="#FFFAF0" />
      {tiles.map(([x, y, c], i) => (
        <rect key={i} x={x - 22} y={y - 22} width="44" height="44" rx="10" fill={c} opacity="0.9" transform={`rotate(${(i * 23) % 40 - 20} ${x} ${y})`} />
      ))}
      {/* Inside: dark and warm, lit by the fire on the left; the stone floor. */}
      <path d={`M${-R} 34V${cy}A${R} ${R} 0 0 1 ${R} ${cy}V34Z`} fill="#5E2F2A" />
      <path d={`M${-R} 34V${cy}A${R} ${R} 0 0 1 ${R} ${cy}V34Z`} fill={`url(#${id}-glow)`} />
      <path d={`M${-R} 34V-36Q0-78 ${R}-36V34Z`} fill="#B98466" />
      <path d={`M${-R} 34V-36Q0-78 ${R}-36V-22Q0-62 ${-R}-22Z`} fill="#D3A283" />
      <g transform="translate(-152 -38) scale(0.86)">
        <Logs />
      </g>
      {/* The brick arch. */}
      <g transform={`translate(0 ${cy})`}>
        {Array.from({ length: n }, (_, i) => (
          <path key={i} d={wedge(180 + (180 / n) * i, 180 + (180 / n) * (i + 1), R, AR)} fill={i % 2 ? C.terracottaLight : C.terracotta} />
        ))}
        <path d={wedge(270, 360, AR - 20, AR)} fill={C.terracottaShade} opacity="0.5" />
        <path d="M-34-352L34-352L26-244H-26Z" fill="#FFF4E4" />
        <path d="M10-352H34L26-244H12Z" fill="#F3DFC6" />
      </g>
      {[0, 1].map((side) => (
        <g key={side} transform={side ? 'scale(-1 1)' : undefined}>
          <rect x={-AR} y={cy} width={AR - R} height={34 - cy} fill={C.terracotta} />
          <rect x={-AR} y={cy + 52} width={AR - R} height="52" fill={C.terracottaLight} />
        </g>
      ))}
      <rect x={R} y={cy} width="20" height={34 - cy} fill={C.terracottaShade} opacity="0.5" transform={`translate(${AR - R - 20} 0)`} />
      {/* The ledge in front and the base. */}
      <rect x="-560" y="34" width="1120" height={deep} fill="#F6D3AE" />
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={-540 + i * 122} y="118" width="104" height="104" rx="18" fill={i % 2 ? '#FFE9CF' : '#FBDDB9'} />
      ))}
      <rect x="-590" y="22" width="1180" height="74" rx="22" fill="#FFF4E4" />
      <rect x="-590" y="66" width="1180" height="30" rx="15" fill="#EFD5B5" />
    </g>
  )
})

export const OvenScene = memo(function OvenScene({ old }: { old?: Old }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <SceneSvg fill={WALL} old={old}>
      {(box) => {
        const { W, H } = box
        const { wide, s, cx, floorY } = ovenLayout(box)
        const baseY = floorY + 96 * s
        const side = cx - 590 * s
        return (
          <>
            <defs>
              <radialGradient id={`${id}-glow`} gradientUnits="userSpaceOnUse" cx="-152" cy="-70" r="330">
                <stop offset="0" stopColor="#FFB347" stopOpacity="0.95" />
                <stop offset="0.5" stopColor="#E9785A" stopOpacity="0.55" />
                <stop offset="1" stopColor="#5E2F2A" stopOpacity="0" />
              </radialGradient>
            </defs>
            {/* The wall: cream tiles, a paler patch of sun. */}
            <rect width={W} height={H} fill={WALL} />
            {Array.from({ length: Math.ceil(W / 150) + 1 }, (_, i) =>
              Array.from({ length: Math.ceil(H / 150) + 1 }, (_, j) => <rect key={`${i}-${j}`} x={i * 150 - 40 + 6} y={j * 150 - 30 + 6} width="138" height="138" rx="16" fill={(i + j) % 2 ? '#EDF8F7' : '#E6F4F3'} />),
            )}
            {/* The floor. */}
            <rect x="0" y={baseY + 190 * s} width={W} height={H} fill={C.tile} />
            <rect x="0" y={baseY + 190 * s} width={W} height="14" fill={C.terracottaShade} opacity="0.35" />
            {side > 190 && <LogPile x={side * 0.5} y={baseY + 190 * s} s={Math.min(0.8, side / 420)} />}
            {side > 190 && <ToolWall x={W - side * 0.5 - 130 * Math.min(0.86, side / 330)} y={wide ? 250 : H * 0.2} s={Math.min(0.86, side / 330)} />}
            <g transform={`translate(${cx} ${floorY}) scale(${s})`}>
              <OvenArt id={id} deep={(H - floorY) / s + 40} />
            </g>
          </>
        )
      }}
    </SceneSvg>
  )
})
