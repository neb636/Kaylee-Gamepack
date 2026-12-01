// The pizzeria's scenes are drawn by hand in code, in the flat look of the game shelf (src/world/shelf/STYLE.md):
// no dark outlines, form from a base, a shade and a light tone, light from the top left, far things paler. What she
// plays with (the pizza, the toppings, the tools) and the characters keep Italy's brown ink line, like Egypt's Nile.
//
// A scene is drawn for the screen it is on, never stretched or cropped: the short side of its box is always 1000
// units and the long side is whatever the screen makes it, so each scene lays itself out from W and H.
import { useRef, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { useElementSize } from '../../../../../../sdk'
import { sepiaText, useSepiaCopy, type Old } from './sepia'

export interface Box {
  W: number
  H: number
}

/** The box of an element in scene units (its short side is 1000), or null until it is measured. */
export function useBox(ref: RefObject<Element | null>): Box | null {
  const { width, height } = useElementSize(ref)
  const u = Math.min(width, height) / 1000
  return u > 0 ? { W: width / u, H: height / u } : null
}

/** A full-box SVG whose short side is 1000 units. `children(box)` draws it once the box is measured.
 *  It is its own layer (`willChange`), so the puppets and toppings moving over it don't make it draw again.
 *  `old` shows it as the 1889 storybook page (sepia.tsx): a sepia copy lies over it until the colours come in. */
export function SceneSvg({ children, style, fill, old }: { children: (box: Box) => ReactNode; style?: CSSProperties; fill?: string; old?: Old }) {
  const ref = useRef<HTMLDivElement>(null)
  const box = useBox(ref)
  const { source, copy, copyStyle } = useSepiaCopy(old, box ? `${box.W}x${box.H}` : '')
  return (
    <div ref={ref} aria-hidden style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', background: fill, willChange: 'transform', ...style }}>
      <div ref={source} style={{ position: 'absolute', inset: 0 }}>
        {box && (
          <svg viewBox={`0 0 ${box.W} ${box.H}`} width="100%" height="100%" style={{ display: 'block' }}>
            {children(box)}
          </svg>
        )}
      </div>
      {old && <div ref={copy} style={{ ...copyStyle, background: fill && sepiaText(fill) }} />}
    </div>
  )
}

/** Shared tones (the shelf's base / shade / light, plus Italy's accents from ../../STYLE.md). */
export const C = {
  sky: '#8CCFFF',
  skyLow: '#D6EEFF',
  haze: '#FFEEDD',
  sea: '#58BFE6',
  seaDeep: '#3FA7DA',
  seaLight: '#B4E6F7',
  hill: '#B6B0E8',
  hillShade: '#9E97DB',
  hillLight: '#D2CEF4',
  cream: '#FFF4E4',
  creamShade: '#F3DFC6',
  wall: '#FFEFD6',
  wallShade: '#F8DDB8',
  peach: '#FFC2A8',
  peachShade: '#F09D80',
  butter: '#FBEA9A',
  butterShade: '#ECC95C',
  pink: '#FFC4DA',
  pinkShade: '#F29CBC',
  terracotta: '#E9785A',
  terracottaShade: '#C65A45',
  terracottaLight: '#F6A283',
  tile: '#F4A27F',
  tileLight: '#F9B998',
  leaf: '#73CF86',
  leafShade: '#48A96C',
  leafLight: '#AEE8B7',
  pine: '#3E9E78',
  sage: '#8FC3A6',
  sageShade: '#6FA98A',
  sageLight: '#B7DDC8',
  lemon: '#FFE27A',
  lemonShade: '#F2C94C',
  wood: '#C99266',
  woodShade: '#A46E4B',
  woodLight: '#E5B78F',
  woodDark: '#8A5B3D',
  sand: '#F5DBA8',
  sandShade: '#E3BB7A',
  sandLight: '#FDEECC',
  stone: '#D9D3E6',
  stoneShade: '#BCB6D6',
  stoneLight: '#EFECF7',
  marble: '#FBF5EE',
  marbleVein: '#E7DEEC',
  red: '#E8574F',
  redShade: '#CF4540',
  redLight: '#F58578',
  gold: '#FFC83D',
  white: '#FFFFFF',
} as const

/** A soft flat cloud around (x, y), `s` times the usual size. */
export function Cloud({ x, y, s = 1, tone = '#fff', opacity = 1 }: { x: number; y: number; s?: number; tone?: string; opacity?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
      <path d="M-70 16C-92 16-96-12-74-16C-72-40-38-46-26-28C-12-54 34-50 38-20C62-26 80-2 66 12C62 18 54 16 50 16Z" fill={tone} />
    </g>
  )
}
