// The 1889 story is an old sepia storybook page that fills with colour when the pizza is served. The tint is baked
// into a second copy of the drawing (every colour in its markup is put through the same sums as CSS `sepia()` and
// `saturate()`), and that copy fades away to show the colours. No CSS `filter`: a filter over a full-screen layer is
// worked out again on every frame a puppet moves in front of it, which costs frames (measured at 4x CPU slowdown).
import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react'

/** How brown, and how faded. */
const SEPIA = 0.42
const SATURATE = 0.78

const clamp255 = (n: number) => Math.max(0, Math.min(255, Math.round(n)))

/** One colour as the old page shows it. */
export function sepiaRgb(r: number, g: number, b: number): [number, number, number] {
  const k = 1 - SEPIA
  const r1 = (0.393 + 0.607 * k) * r + (0.769 - 0.769 * k) * g + (0.189 - 0.189 * k) * b
  const g1 = (0.349 - 0.349 * k) * r + (0.686 + 0.314 * k) * g + (0.168 - 0.168 * k) * b
  const b1 = (0.272 - 0.272 * k) * r + (0.534 - 0.534 * k) * g + (0.131 + 0.869 * k) * b
  const s = SATURATE
  return [
    clamp255((0.213 + 0.787 * s) * r1 + (0.715 - 0.715 * s) * g1 + (0.072 - 0.072 * s) * b1),
    clamp255((0.213 - 0.213 * s) * r1 + (0.715 + 0.285 * s) * g1 + (0.072 - 0.072 * s) * b1),
    clamp255((0.213 - 0.213 * s) * r1 + (0.715 - 0.715 * s) * g1 + (0.072 + 0.928 * s) * b1),
  ]
}

const hex2 = (n: number) => n.toString(16).padStart(2, '0')

/** Every colour in a piece of markup or CSS (`#rgb`, `#rrggbb`, `#rrggbbaa`, `rgb()`, `rgba()`), as the old page shows it. */
export function sepiaText(text: string) {
  return text
    .replace(/#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-fA-F])/g, (_all, h: string) => {
      const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h
      const [r, g, b] = sepiaRgb(parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16))
      return `#${hex2(r)}${hex2(g)}${hex2(b)}${full.slice(6)}`
    })
    .replace(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/g, (all, r: string, g: string, b: string) => `${all.startsWith('rgba') ? 'rgba' : 'rgb'}(${sepiaRgb(+r, +g, +b).join(', ')}`)
}

/** A drawing's markup as the old page shows it. Its ids get a prefix, so its gradients and clips are its own. */
export function sepiaMarkup(html: string) {
  return sepiaText(html)
    .replace(/\bid="/g, 'id="old-')
    .replace(/url\((&quot;|"|')?#/g, (_all, q: string | undefined) => `url(${q ?? ''}#old-`)
}

/** 'sepia': the old page. 'color': the same picture once its colours have come in. */
export type Old = 'sepia' | 'color'

/** The layer that holds the sepia copy of `source`'s markup, over it; it fades out when `old` turns to 'color'.
 *  `stamp` changes when the drawing does (a new screen shape), so the copy is made again. */
export function useSepiaCopy(old: Old | undefined, stamp: unknown) {
  const source = useRef<HTMLDivElement>(null)
  const copy = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (copy.current && source.current) copy.current.innerHTML = sepiaMarkup(source.current.innerHTML)
  }, [old !== undefined, stamp])
  const copyStyle: CSSProperties = { position: 'absolute', inset: 0, pointerEvents: 'none', opacity: old === 'sepia' ? 1 : 0, transition: 'opacity 1.6s', willChange: 'opacity' }
  return { source, copy, copyStyle }
}

/** Small still pictures (the props on the worktop, the chef's nook) as the old page shows them. */
export function Sepia({ old, children }: { old: Old | undefined; children: ReactNode }) {
  const { source, copy, copyStyle } = useSepiaCopy(old, 0)
  return (
    <>
      <div ref={source} style={{ position: 'absolute', inset: 0 }}>
        {children}
      </div>
      {old && <div ref={copy} aria-hidden style={copyStyle} />}
    </>
  )
}
