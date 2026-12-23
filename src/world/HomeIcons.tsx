// The home screen's button pictures: one flat style for all of them (white shapes, details in the button's darker
// shade, no outlines, no gloss), so they read as one set instead of unrelated stickers.
type Icon = { shade: string }

const SVG = { viewBox: '0 0 100 100', width: '100%', height: '100%', 'aria-hidden': true, style: { display: 'block' } } as const

export function PassportIcon({ shade }: Icon) {
  return (
    <svg {...SVG}>
      <rect x="22" y="12" width="56" height="76" rx="10" fill="#fff" />
      <rect x="22" y="12" width="11" height="76" rx="5" fill={shade} opacity="0.35" />
      <circle cx="55" cy="42" r="15" fill="none" stroke={shade} strokeWidth="5" />
      <path d="M40 42h30M55 27c-7 8-7 22 0 30M55 27c7 8 7 22 0 30" fill="none" stroke={shade} strokeWidth="4" strokeLinecap="round" />
      <rect x="42" y="68" width="26" height="6" rx="3" fill={shade} />
    </svg>
  )
}

export function CrayonIcon({ shade }: Icon) {
  return (
    <svg {...SVG}>
      <g transform="rotate(-38 50 50)">
        <path d="M36 28h28v52a6 6 0 0 1-6 6H42a6 6 0 0 1-6-6z" fill="#fff" />
        <path d="M38 28 50 8l12 20z" fill="#fff" />
        <path d="M46 15 50 8l4 7z" fill={shade} />
        <rect x="36" y="40" width="28" height="7" fill={shade} />
        <rect x="36" y="68" width="28" height="7" fill={shade} />
      </g>
    </svg>
  )
}

export function PuzzleIcon({ shade }: Icon) {
  return (
    <svg {...SVG}>
      <path
        d="M22 30a6 6 0 0 1 6-6h12a10 10 0 1 1 20 0h12a6 6 0 0 1 6 6v12a10 10 0 1 1 0 20v10a6 6 0 0 1-6 6H60a10 10 0 1 0-20 0H28a6 6 0 0 1-6-6V62a10 10 0 1 0 0-20z"
        fill="#fff"
      />
      <circle cx="42" cy="47" r="4" fill={shade} />
      <circle cx="58" cy="47" r="4" fill={shade} />
      <path d="M41 57q9 8 18 0" fill="none" stroke={shade} strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

export function TheaterIcon({ shade }: Icon) {
  return (
    <svg {...SVG}>
      <rect x="14" y="22" width="72" height="52" rx="12" fill="#fff" />
      <path d="M44 36v24l20-12z" fill={shade} strokeLinejoin="round" stroke={shade} strokeWidth="4" />
      <rect x="34" y="80" width="32" height="7" rx="3.5" fill="#fff" />
    </svg>
  )
}

export function MapIcon({ color }: { color: string }) {
  return (
    <svg {...SVG}>
      <path d="M14 26 36 18l28 10 22-8v56l-22 8-28-10-22 8z" fill={color} strokeLinejoin="round" stroke={color} strokeWidth="6" />
      <path d="M36 18v56M64 28v56" stroke="rgba(255,255,255,0.7)" strokeWidth="5" />
    </svg>
  )
}

/** A little house with a heart: the way back to all the games. */
export function HomeIcon({ shade }: Icon) {
  return (
    <svg {...SVG}>
      <path d="M72 18h10v22H72z" fill="#fff" />
      <path d="M50 12 10 48a5 5 0 0 0 3.4 8.7H20V82a7 7 0 0 0 7 7h46a7 7 0 0 0 7-7V56.7h6.600A5 5 0 0 0 90 48z" fill="#fff" strokeLinejoin="round" />
      <path d="M50 75C40 68 33.5 62 33.5 54.5a8.5 8.5 0 0 1 16.5-3 8.5 8.5 0 0 1 16.5 3C66.5 62 60 68 50 75z" fill={shade} />
    </svg>
  )
}

/**
 * The four places, each with its tile color, the darker shade for its details and press lip, and its picture.
 * Everything that stands for one of them (a screen's title, a country's top-bar buttons) uses these, so the
 * passport always looks like the passport.
 */
export const DOCK = {
  passport: { color: '#ff6fa8', shade: '#e2508c', Icon: PassportIcon },
  coloring: { color: '#ffab4c', shade: '#e88c2a', Icon: CrayonIcon },
  puzzles: { color: '#3fc6a4', shade: '#25a686', Icon: PuzzleIcon },
  theater: { color: '#9d82f2', shade: '#7c60d8', Icon: TheaterIcon },
} as const
export type DockKind = keyof typeof DOCK

/** A dock picture on its own little colored tile, sized to the text around it (for title pills and counts). */
export function DockGlyph({ kind, size = '1.25em' }: { kind: DockKind; size?: string }) {
  const { color, shade, Icon } = DOCK[kind]
  return (
    <span aria-hidden style={{ display: 'inline-block', flex: '0 0 auto', width: size, height: size, borderRadius: '28%', background: color, padding: `calc(${size} * 0.08)`, boxSizing: 'border-box', verticalAlign: 'middle' }}>
      <Icon shade={shade} />
    </span>
  )
}

/** Spread into a `TopBar` for the way back to all the games: `<TopBar {...homeBack} label="All the games" ...>`. */
export const homeBack = { icon: <HomeIcon shade="#3893d6" />, tile: { color: '#5ab4f0', shade: '#3893d6' } }
