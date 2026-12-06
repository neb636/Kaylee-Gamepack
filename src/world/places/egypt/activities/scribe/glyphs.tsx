// Hieroglyphs for K-A-Y-L-E-E, drawn as SVG so they stay crisp (never generated: pictures of writing come out wrong).
// These are the real signs Egyptologists use for these sounds: basket = k, vulture = a, two reeds = y, lion = l, reed =
// i/e. The animals face the start of the line, as on the real walls. Each sign comes two ways: stamped in ink (one
// flat tone, what the stamp leaves) and painted (the bright colors the scribes filled them in with), which is how her
// name lights up when the cartouche turns gold.
import type { CSSProperties, ReactElement } from 'react'

export type GlyphId = 'basket' | 'vulture' | 'reeds' | 'lion' | 'reed'

export const GLYPH_INK = '#3A2230'
const PAPER = '#FBEBC8'

interface Paint {
  /** A fill: the ink when stamped, a color when painted. */
  c: (painted: string) => string
  painted: boolean
}

function Reed({ x, p }: { x: number; p: Paint }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M0 90 V50" stroke={p.c('#55A874')} strokeWidth="8" strokeLinecap="round" />
      <path d="M0 6 C19 22 19 42 3 56 C-11 42 -11 22 0 6 Z" fill={p.c('#73CF86')} />
      {p.painted ? (
        <>
          <path d="M0 8 C7 14 11 20 12 27 C6 24 1 22 -4 22 C-4 16 -2 12 0 8 Z" fill="#FFC83D" />
          <path d="M-4 52 H5" stroke="#FF8FB8" strokeWidth="5" strokeLinecap="round" />
        </>
      ) : (
        <path d="M1 18 C6 28 6 38 2 46" stroke={PAPER} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      )}
    </g>
  )
}

// Each sign: its shapes, given its paint. Strokes and fills only (no outlines): the painted version gets its ink line
// from a thick ink copy drawn underneath (see `Glyph`).
const DRAW: Record<GlyphId, (p: Paint) => ReactElement> = {
  basket: (p) => (
    <g>
      {/* A wide woven basket with a little loop handle at the back, as on the walls */}
      <path d="M86 50 C96 50 96 62 87 63" fill="none" stroke={p.c('#C99266')} strokeWidth="5" strokeLinecap="round" />
      <path d="M4 46 H90 C90 70 72 84 47 84 C22 84 4 70 4 46 Z" fill={p.c('#F2C98E')} />
      {p.painted && <path d="M10 66 C30 74 66 74 86 62 C80 76 66 84 47 84 C28 84 14 78 10 66 Z" fill="#DDA766" />}
      <path d="M4 46 H90 V53 H4 Z" fill={p.c('#FF8FB8')} />
      {/* the weave: a criss-cross of reeds */}
      <path d="M14 58 L30 82 M26 57 L44 84 M40 57 L58 84 M54 57 L70 82 M68 57 L80 74 M80 57 L64 82 M66 57 L50 84 M52 57 L36 84 M38 57 L22 82 M24 57 L12 72" stroke={p.painted ? '#A46E4B' : PAPER} strokeWidth="2.8" strokeLinecap="round" opacity={p.painted ? 0.7 : 1} />
      {!p.painted && <path d="M6 53 H88" stroke={PAPER} strokeWidth="2.8" strokeLinecap="round" />}
    </g>
  ),
  vulture: (p) => (
    <g>
      {/* The Egyptian vulture, facing left: hooked beak, bare head, a big folded wing and a long tail behind */}
      <path d="M46 76 L44 92 M60 78 L62 92 M38 92 H50 M56 92 H68" stroke={p.c(GLYPH_INK)} strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M30 42 C30 32 40 28 50 31 C66 35 78 47 83 62 L96 82 L76 78 C68 81 56 81 46 77 C34 72 28 58 30 42 Z" fill={p.c('#B9A6F5')} />
      <path d="M24 30 C28 34 32 38 36 44 L28 50 C24 44 22 38 20 34 Z" fill={p.c('#FFB3C4')} />
      <circle cx="20" cy="24" r="9" fill={p.c('#FFB3C4')} />
      <path d="M13 20 C8 21 4 25 4 31 L9 28 L14 28 Z" fill={p.c('#FFC83D')} />
      <path d="M40 42 C55 38 72 47 82 64 C66 63 52 60 40 53 Z" fill={p.c('#937EE0')} />
      {p.painted ? (
        <>
          <path d="M44 48 C54 47 64 51 72 57 M48 54 C58 54 66 58 74 62" stroke="#DDD2FF" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <circle cx="18" cy="22" r="2.6" fill={GLYPH_INK} />
        </>
      ) : (
        <path d="M36 44 C44 40 54 40 62 46" stroke={PAPER} strokeWidth="3" fill="none" strokeLinecap="round" />
      )}
    </g>
  ),
  reeds: (p) => (
    <g>
      <Reed x={36} p={p} />
      <Reed x={64} p={p} />
    </g>
  ),
  reed: (p) => <Reed x={50} p={p} />,
  lion: (p) => (
    <g>
      {/* A lion lying down, facing left: a big round mane, front paws stretched out, tail curled up behind */}
      <path d="M90 64 C102 58 100 42 90 38" fill="none" stroke={p.c('#E9A23B')} strokeWidth="5" strokeLinecap="round" />
      <path d="M90 32 C96 32 98 40 92 42 C86 44 84 34 90 32 Z" fill={p.c('#FF9C57')} />
      <path d="M30 78 C28 62 36 52 50 52 H76 C88 52 94 60 94 70 V78 Z" fill={p.c('#FFC83D')} />
      <circle cx="80" cy="68" r="12" fill={p.c('#EBA123')} />
      <path d="M2 78 H42 V84 H5 C1 84 0 78 2 78 Z" fill={p.c('#FFC83D')} />
      {/* the mane: a ring of fluffy tufts */}
      <path d="M30 24 C36 22 40 26 42 30 C48 30 52 34 50 40 C56 44 56 50 52 54 C54 60 50 66 44 66 C42 72 36 74 30 70 C24 74 18 72 16 66 C10 66 6 60 8 54 C4 50 4 44 10 40 C8 34 12 30 18 30 C20 26 24 22 30 24 Z" fill={p.c('#FF9C57')} />
      <circle cx="26" cy="48" r="13" fill={p.c('#FFD877')} />
      <path d="M8 50 C8 44 14 42 18 46 L16 58 C11 58 8 55 8 50 Z" fill={p.c('#FFD877')} />
      {p.painted ? (
        <>
          <circle cx="21" cy="44" r="2.6" fill={GLYPH_INK} />
          <path d="M8 49 C10 48 12 49 12 51" stroke={GLYPH_INK} strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path d="M52 58 C62 56 72 57 78 60" stroke="#FFE189" strokeWidth="3" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          {/* paper lines so the mane, the face and the paws read apart in one ink: a smile, the mane's edge, the paw */}
          <circle cx="20" cy="44" r="2.6" fill={PAPER} />
          <path d="M9 52 C12 55 16 55 18 52" stroke={PAPER} strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path d="M38 34 C44 42 44 54 38 62" stroke={PAPER} strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d="M44 72 V78 M14 78 H40" stroke={PAPER} strokeWidth="2.4" strokeLinecap="round" />
        </>
      )}
    </g>
  ),
}

const INK_PAINT: Paint = { c: () => GLYPH_INK, painted: false }
const COLOR_PAINT: Paint = { c: (painted) => painted, painted: true }

/** One hieroglyph. `faint` draws it as a light hint; `painted` fills it with the scribes' colors and an ink line. */
export function Glyph({ id, size, faint, painted, style }: { id: GlyphId; size: string; faint?: boolean; painted?: boolean; style?: CSSProperties }) {
  const Draw = DRAW[id]
  return (
    <svg viewBox="0 0 100 100" aria-hidden data-glyph={id} style={{ width: size, height: size, display: 'block', overflow: 'visible', opacity: faint ? 0.2 : 1, ...style }}>
      {painted ? (
        <>
          {/* the ink line: the same sign in ink, a little fatter, underneath */}
          <g stroke={GLYPH_INK} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round">
            {Draw(INK_PAINT)}
          </g>
          {Draw(COLOR_PAINT)}
        </>
      ) : (
        Draw(INK_PAINT)
      )}
    </svg>
  )
}

/** Her name, one sign per letter. */
export const NAME_GLYPHS: { letter: string; glyph: GlyphId }[] = [
  { letter: 'K', glyph: 'basket' },
  { letter: 'A', glyph: 'vulture' },
  { letter: 'Y', glyph: 'reeds' },
  { letter: 'L', glyph: 'lion' },
  { letter: 'E', glyph: 'reed' },
  { letter: 'E', glyph: 'reed' },
]
export const ALL_GLYPHS: GlyphId[] = ['basket', 'vulture', 'reeds', 'lion', 'reed']
