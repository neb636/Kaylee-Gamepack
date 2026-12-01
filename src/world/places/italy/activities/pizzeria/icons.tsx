// The pizzeria's little pictures, drawn by hand in the flat look of the game shelf (no outlines; a base, a shade
// and a light tone): the six stations of the progress bar, and the slice, star, heart and pointing hand that used to
// be system emoji (those look different on every device, and pasted on beside drawn art).
import type { CSSProperties, ReactNode } from 'react'

const svg = (children: ReactNode, style?: CSSProperties, box = '0 0 48 48') => (
  <svg viewBox={box} aria-hidden style={{ width: '1em', height: '1em', display: 'block', flex: 'none', overflow: 'visible', ...style }}>
    {children}
  </svg>
)

interface IconProps {
  /** A CSS size (default: 1em, so it follows the text around it). */
  size?: string
  style?: CSSProperties
}
const sized = ({ size, style }: IconProps): CSSProperties | undefined => (size ? { width: size, height: size, ...style } : style)

/** A slice of pizza Margherita. */
export function SliceIcon(p: IconProps) {
  return svg(
    <>
      <path d="M5 12.5C16 5 32 5 43 12.5L26.4 43.2a2.7 2.7 0 0 1-4.8 0Z" fill="#F2B872" />
      <path d="M8.6 14.6C18 9 30 9 39.4 14.6L24.9 41.4a1 1 0 0 1-1.8 0Z" fill="#E8574F" />
      <path d="M5 12.5C16 5 32 5 43 12.5l-1.9 3.4C31 9.600 17 9.600 6.900 15.900Z" fill="#F7CE93" />
      <circle cx="18.5" cy="18.5" r="4.2" fill="#FFF7EC" />
      <circle cx="29" cy="21" r="3.6" fill="#FFF7EC" />
      <circle cx="23.5" cy="29.500" r="3.3" fill="#FFF7EC" />
      <path d="M24 14.5c2.600-1.800 5.400-.6 6 1.600-2.400 1.400-5 .6-6-1.600Z" fill="#5DBB7A" />
      <path d="M17 26c1.200-2.400 3.800-2.800 5.400-1.400-.8 2.400-3.400 3.200-5.400 1.400Z" fill="#5DBB7A" />
    </>,
    sized(p),
  )
}

/** A gold star. */
export function StarIcon(p: IconProps) {
  return svg(
    <>
      <path d="M24 3.500l5.900 12.400 13.600 1.800-10 9.400 2.600 13.500L24 34l-12.100 6.600 2.600-13.500-10-9.400 13.600-1.800Z" fill="#FFC83D" stroke="#FFC83D" strokeWidth="3" strokeLinejoin="round" />
      <path d="M24 3.500l5.900 12.400 13.600 1.800-10 9.400 2.600 13.500L24 34Z" fill="#EBA123" opacity="0.55" />
      <path d="M17 13.500l3-6.200 1.800 3.700-2.300 4.500Z" fill="#FFE189" />
    </>,
    sized(p),
  )
}

/** A pink heart. */
export function HeartIcon(p: IconProps) {
  return svg(
    <>
      <path d="M24 42C10 32 3 24 3 15.500 3 9 8 4.500 13.800 4.500c4 0 7.800 2.200 10.200 6 2.400-3.800 6.200-6 10.200-6C40 4.500 45 9 45 15.500 45 24 38 32 24 42Z" fill="#FF6FA5" />
      <path d="M34.200 4.500C40 4.500 45 9 45 15.500 45 24 38 32 24 42c9-9 14-17 14-25 0-5-1.400-9.500-3.800-12.500Z" fill="#E7498A" opacity="0.6" />
      <ellipse cx="13.500" cy="13" rx="5" ry="3.400" fill="#FFC4DA" transform="rotate(-32 13.500 13)" />
    </>,
    sized(p),
  )
}

/** A hand pointing up, for "flick it up". */
export function HandIcon(p: IconProps) {
  return svg(
    <>
      <path d="M19 26V8.500a4 4 0 0 1 8 0V21l9.300 1.700A5.600 5.600 0 0 1 41 28.200V33c0 6.600-5.400 12-12 12h-4.400a11 11 0 0 1-8.600-4.200L8.300 31a3.600 3.600 0 0 1 5.300-4.800Z" fill="#FFF7EC" stroke="#6E3B24" strokeWidth="3" strokeLinejoin="round" />
      <path d="M27 21v6M33 23v5" fill="none" stroke="#6E3B24" strokeWidth="2.600" strokeLinecap="round" opacity="0.5" />
    </>,
    sized(p),
  )
}

/** A ripe tomato (the sauce meter's cap, the sauce station). */
export function TomatoIcon(p: IconProps) {
  return svg(
    <>
      <path d="M24 11c11.500-3 20 4 20 15S35.500 44 24 44 4 37 4 26s8.500-18 20-15Z" fill="#E8574F" />
      <path d="M34 11.500c6 2.500 10 8 10 14.500 0 11-8.500 18-20 18 9-3 14-10 14-19 0-5-1.500-10-4-13.500Z" fill="#CF4540" />
      <ellipse cx="14" cy="21" rx="4.500" ry="3" fill="#F58578" transform="rotate(-30 14 21)" />
      <path d="M24 13c-4-1-7.500-4-8-7 3 .5 5 2 6.500 3.500L24 4l1.500 5.500C27 8 29 6.500 32 6c-.5 3-4 6-8 7Z" fill="#48A96C" />
    </>,
    sized(p),
  )
}

const order = (
  <>
    <rect x="9" y="6" width="30" height="38" rx="5" fill="#FFF7EC" />
    <path d="M30 6h4a5 5 0 0 1 5 5v28a5 5 0 0 1-5 5h-4Z" fill="#F3DFC6" />
    <rect x="18" y="2.500" width="12" height="8" rx="3" fill="#B9A6F5" />
    <circle cx="22" cy="24" r="8" fill="#F2B872" />
    <circle cx="22" cy="24" r="5.600" fill="#E8574F" />
    <rect x="14" y="36" width="16" height="3.600" rx="1.800" fill="#E3BB7A" />
  </>
)
const dough = (
  <>
    <ellipse cx="24" cy="38" rx="19" ry="5" fill="#E3BB7A" opacity="0.5" />
    <path d="M6 28c0-10 8-17 18-17s18 7 18 17c0 7-8 10-18 10S6 35 6 28Z" fill="#F7E7DA" />
    <path d="M36 16.500c4 3 6 7 6 11.500 0 7-8 10-18 10 8-2 13-6 13-13 0-3-.3-6-1-8.500Z" fill="#EBCDB4" />
    <ellipse cx="16.500" cy="19.500" rx="5" ry="3" fill="#fff" transform="rotate(-28 16.500 19.500)" />
  </>
)
const topping = (
  <>
    <path d="M6 32C4 18 16 8 30 9c2 12-8 24-24 23Z" fill="#5DBB7A" />
    <path d="M6 32C14 28 24 20 30 9c2 12-8 24-24 23Z" fill="#48A96C" />
    <ellipse cx="33" cy="33" rx="11" ry="10" fill="#5B4368" />
    <path d="M40 25.500c2.500 2 4 4.500 4 7.500 0 5.500-5 10-11 10 5-2.500 8-6 8-11 0-2.300-.3-4.400-1-6.500Z" fill="#43304F" />
    <ellipse cx="29" cy="28.500" rx="3.400" ry="2.200" fill="#9C84A8" transform="rotate(-30 29 28.500)" />
  </>
)
const oven = (
  <>
    <path d="M24 3c2 8 14 12 14 25 0 9-6 16-14 16S10 37 10 28c0-6 3-9 5-13 1 4 3 6 5 6 0-7 1-13 4-18Z" fill="#FF9C57" />
    <path d="M24 3c2 8 14 12 14 25 0 9-6 16-14 16 6-3 9-8 9-15 0-9-7-14-9-26Z" fill="#E57A35" />
    <path d="M24 22c1 5 7 7 7 13a7 7 0 0 1-14 0c0-3 2-5 3-7 1 2 2 3 3 3 0-3 0-6 1-9Z" fill="#FFE27A" />
  </>
)
const cut = (
  <>
    <rect x="20" y="24" width="8" height="21" rx="4" fill="#FF8FB8" />
    <path d="M24 24h4v17a4 4 0 0 1-4 4Z" fill="#E7699C" />
    <circle cx="24" cy="17" r="14" fill="#DCE6F2" />
    <path d="M32 5.500A14 14 0 0 1 24 31c6-3 9-8 9-14 0-4-.3-8-1-11.500Z" fill="#B9C6DA" />
    <circle cx="24" cy="17" r="4" fill="#8A97B5" />
    <ellipse cx="17" cy="10.500" rx="4" ry="2.400" fill="#fff" transform="rotate(-35 17 10.500)" />
  </>
)
const sauce = (
  <>
    <path d="M24 11c11.500-3 20 4 20 15S35.500 44 24 44 4 37 4 26s8.500-18 20-15Z" fill="#E8574F" />
    <path d="M34 11.500c6 2.500 10 8 10 14.500 0 11-8.500 18-20 18 9-3 14-10 14-19 0-5-1.500-10-4-13.500Z" fill="#CF4540" />
    <ellipse cx="14" cy="21" rx="4.500" ry="3" fill="#F58578" transform="rotate(-30 14 21)" />
    <path d="M24 13c-4-1-7.500-4-8-7 3 .5 5 2 6.500 3.500L24 4l1.500 5.500C27 8 29 6.500 32 6c-.5 3-4 6-8 7Z" fill="#48A96C" />
  </>
)

/** The pictures of the six stations, in the order a pizza visits them. */
export const STATION_ICONS = { order, dough, sauce, toppings: topping, oven, cut } as const

export function StationIcon({ id, size }: { id: keyof typeof STATION_ICONS; size?: string }) {
  return svg(STATION_ICONS[id], size ? { width: size, height: size } : undefined)
}
