// A xiaolongbao soup dumpling as a tiny puppet, drawn by hand in the flat look: no outlines, dough from a base, a shade
// (right and underneath) and a light tone, blush, dot or arc eyes, and pleats that run up into a twisted top.
// One component covers every state she makes it through, so the same little character squishes, gets filled, folded,
// steamed and eaten:
//   dough → (smooth) dough → wrapper → filled → pleated (sleepy) → steaming (wobbly, "ooh") → cooked (shiny) → nibbled → eaten
import { forwardRef, useId, type CSSProperties } from 'react'
import { bell, setA, setT, show, span, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { EYE, TONGUE } from './ink'

export type DumplingState = 'dough' | 'wrapper' | 'filled' | 'pleated' | 'steaming' | 'cooked' | 'nibbled' | 'eaten'
export type DumplingFace = 'happy' | 'smile' | 'content' | 'surprised' | 'giggle' | 'none'
export type DoughColor = 'cream' | 'pink' | 'green' | 'yellow'

/** Each dough: its base, shade, light tone and the deep tone in the creases (colored xiaolongbao are real in Shanghai). */
export const DOUGH: Record<DoughColor, { fill: string; shade: string; light: string; deep: string; name: string }> = {
  cream: { fill: '#FADDCB', shade: '#E7B495', light: '#FFF2E5', deep: '#CF8F6E', name: 'cream' },
  pink: { fill: '#FCCBD5', shade: '#F2A5B8', light: '#FFE5EA', deep: '#DD7D98', name: 'pink' },
  green: { fill: '#D0E9BB', shade: '#A9D08D', light: '#EAF7DC', deep: '#7FAE64', name: 'green' },
  yellow: { fill: '#FDE69D', shade: '#F0C562', light: '#FFF7D2', deep: '#D29C38', name: 'yellow' },
}
/** Pinker than the pink dough, so her cheeks show on every color. */
export const CHEEK = '#F78DA1'
const MOUTH = '#8E3B2E'

export const DUMPLING_ACTIONS: Record<string, number> = { squish: 0.45, hop: 0.7, wobble: 0.9, giggle: 0.6, pop: 0.35, boing: 0.6 }

const FACE_FOR: Record<DumplingState, DumplingFace> = { dough: 'content', wrapper: 'smile', filled: 'smile', pleated: 'content', steaming: 'surprised', cooked: 'happy', nibbled: 'happy', eaten: 'happy' }
const PLEATS = 5 // pleats drawn at the top (the real thing has 18 folds; five chunky ones read clearly at this size)

/** A two-tooth bite out of the bun's top right, `r` wider than the hole itself. */
const bite = (r: number, fill: string) => (
  <>
    <circle cx={150} cy={65} r={17 + r} fill={fill} />
    <circle cx={168} cy={84} r={18 + r} fill={fill} />
  </>
)

type Part = 'root' | 'body' | 'face' | 'eyeL' | 'eyeR' | 'mouth' | 'steam' | 'puff' | 'shine'

export interface DumplingProps {
  state: DumplingState
  face?: DumplingFace
  color?: DoughColor
  /** 0..1 of the pleats folded so far (the pleat gesture reveals them); `pleated` and later default to all. */
  pleats?: number
  /** For `dough`: 0 = lumpy, 1 = kneaded smooth and shiny. */
  smooth?: number
  /** Soft steam curls rising (hot out of the basket). */
  steam?: boolean
  /** CSS width (the dumpling is square). */
  size: string
  style?: CSSProperties
  onTap?: () => void
  label?: string
}

export const Dumpling = forwardRef<PuppetHandle, DumplingProps>(function Dumpling({ state, face, color = 'cream', pleats, smooth = 1, steam, size, style, onTap, label }, ref) {
  const c = DOUGH[color]
  const uid = useId().replace(/:/g, '')
  const f = face ?? FACE_FOR[state]
  const bun = state === 'pleated' || state === 'steaming' || state === 'cooked' || state === 'nibbled'
  const folded = pleats ?? (bun ? 1 : 0)
  const { svg, part } = usePuppet<Part>(ref, {
    actions: DUMPLING_ACTIONS,
    eyes: [100, 128],
    frame: (fr, p) => {
      const t = fr.t
      const q = fr.p
      let sx = 1 + Math.sin(t * 2.4) * 0.012
      let sy = 1 - Math.sin(t * 2.4) * 0.018
      let y = 0
      let rot = 0
      if (state === 'steaming') {
        // Wobbling in the steamer: a little jelly jiggle all the time.
        rot += Math.sin(t * 11) * 2.5
        sx += Math.sin(t * 13) * 0.025
        sy -= Math.sin(t * 13) * 0.03
      }
      if (fr.action === 'squish') {
        const press = bell(span(q, 0, 0.35))
        const back = wobble(span(q, 0.35, 1), 2)
        sx += press * 0.28 + back * 0.1
        sy -= press * 0.3 + back * 0.12
      } else if (fr.action === 'hop' || fr.action === 'boing') {
        const crouch = bell(span(q, 0, 0.22))
        const air = fr.action === 'hop' ? bell(span(q, 0.22, 0.7)) : 0
        const land = wobble(span(q, fr.action === 'hop' ? 0.7 : 0, 1), 2)
        sx += crouch * 0.18 - air * 0.1 + land * 0.16
        sy += -crouch * 0.2 + air * 0.14 - land * 0.18
        y -= air * 46
      } else if (fr.action === 'wobble') {
        rot += wobble(q, 3) * 10
        sx += wobble(q, 4) * 0.06
      } else if (fr.action === 'giggle') {
        rot += Math.sin(q * Math.PI * 8) * 7 * bell(q)
        y -= Math.abs(Math.sin(q * Math.PI * 4)) * 6
      } else if (fr.action === 'pop') {
        const b = bell(q)
        sx += b * 0.12
        sy += b * 0.12
      }
      setT(p.root, `translate(0 ${y}) translate(100 186) rotate(${rot}) scale(${sx} ${sy}) translate(-100 -186)`)
      // Dot eyes blink and glance toward her finger; arcs stay put.
      const dots = f === 'smile' || f === 'surprised'
      for (const eye of [p.eyeL, p.eyeR]) setA(eye, 'transform', dots ? `translate(${fr.look.x * 2.5} ${fr.look.y * 2}) scale(1 ${fr.blink})` : '')
      if (p.steam) {
        const k = (t * 0.6) % 1
        setT(p.steam, `translate(0 ${-k * 14})`)
        ;(p.steam as SVGElement).style.opacity = String(0.9 * bell(k))
      }
      if (p.shine) (p.shine as SVGElement).style.opacity = String(0.75 + Math.sin(t * 3) * 0.2)
      show(p.puff, state === 'eaten')
    },
  })

  // Body shapes (viewBox 200x200, sitting on y = 186).
  const bunBody = 'M28 130 C28 84 60 58 100 58 C140 58 172 84 172 130 C172 168 142 186 100 186 C58 186 28 168 28 130Z'
  const bunShade = 'M151 76.8 C164 89 172 107 172 130 C172 168 142 186 100 186 C79 186 61 181.5 48 172 C82 179 121 176 142 156 C161 138 162 106 151 76.8Z'
  const bunLight = 'M36 124 C36 96 56 74 86 67 C70 80 58 98 55 122 C53 136 37 136 36 124Z'
  const knot = 'M70 76 C62 65 70 53 81 56 C80 43 93 39 100 47 C106 38 119 42 118 54 C130 51 138 64 130 76 C118 84 82 84 70 76Z'
  const kneaded = smooth > 0.5
  const doughBody = kneaded ? 'M34 150 C30 112 60 88 100 88 C140 88 170 112 166 150 C164 178 136 186 100 186 C64 186 36 178 34 150Z' : 'M36 152 C26 130 44 100 70 96 C82 84 110 84 124 94 C150 96 172 120 164 150 C170 172 144 186 100 186 C60 188 30 176 36 152Z'
  const doughShade = kneaded
    ? 'M149.5 104.8 C161.5 115.5 168 131 166 150 C164 178 136 186 100 186 C76 186 58 183 46 174 C82 180 122 178 142 160 C158 146 158 124 149.5 104.8Z'
    : 'M146 102 C162 111 169 131 164 150 C170 172 144 186 100 186 C74 187 54 183 43 173 C62 180 78 172 94 176 C112 180 124 172 134 164 C150 158 142 144 150 134 C156 124 153 112 146 102Z'
  const disc = { cx: 100, cy: 160, rx: 86, ry: 30 }

  // Face placement per shape: eyes wide and low on the bun, smaller on the flat wrapper.
  const faceAt = bun ? 'translate(0 0)' : state === 'dough' ? 'translate(100 150) scale(0.86) translate(-100 -132)' : 'translate(100 158) scale(0.62) translate(-100 -130)'
  const eyes = (s: 'L' | 'R') => {
    const x = s === 'L' ? 70 : 130
    const k = s === 'L' ? 'eyeL' : 'eyeR'
    if (f === 'smile' || f === 'surprised')
      return (
        <g transform={`translate(${x} 128)`}>
          <g ref={part(k)}>
            <ellipse rx={f === 'surprised' ? 8 : 7} ry={f === 'surprised' ? 9.5 : 8.8} fill={EYE} />
            <circle cx={-2} cy={-3} r={2.6} fill="#fff" />
            <circle cx={2.4} cy={3} r={1.2} fill="#fff" />
          </g>
        </g>
      )
    // Arcs: happy/giggle look up (^ ^), content is closed (‿ ‿).
    const d = f === 'content' ? 'M-9 -2 Q0 6 9 -2' : 'M-9 3 Q0 -8 9 3'
    return <path transform={`translate(${x} 128)`} d={d} fill="none" stroke={EYE} strokeWidth={4.5} strokeLinecap="round" />
  }
  const mouth = () => {
    if (f === 'happy' || f === 'giggle')
      return (
        <g>
          <path d="M86.5 139 Q86 136 89 136 Q100 138 111 136 Q114 136 113.5 139 Q111.5 158 100 158 Q88.5 158 86.5 139Z" fill={MOUTH} />
          <path d="M91.5 152 Q100 144.5 108.5 152 Q105 156 100 156 Q95 156 91.5 152Z" fill={TONGUE} />
        </g>
      )
    if (f === 'surprised') return <ellipse cx={100} cy={145} rx={7} ry={8.5} fill={MOUTH} />
    return <path d="M89 140 Q100 150 111 140" fill="none" stroke={EYE} strokeWidth={4} strokeLinecap="round" />
  }

  // Pleats: tapered folds from the knot fanning down over the top of the bun, revealed one by one.
  const shown = Math.round(folded * PLEATS)
  const pleatFolds = Array.from({ length: PLEATS }, (_, i) => {
    const a = (i - (PLEATS - 1) / 2) / ((PLEATS - 1) / 2) // -1..1
    const x0 = 100 + a * 22
    const x1 = 100 + a * 39
    const y1 = 110 - Math.abs(a) * 8
    return (
      <g key={i} style={{ opacity: i < shown ? 1 : 0, transition: 'opacity .2s' }}>
        <path d={`M${x0 - 4} 64 Q${x0 + a * 13 - 3} 84 ${x1} ${y1} Q${x0 + a * 13 + 10} 84 ${x0 + 9} 64Z`} fill={c.shade} />
        <path d={`M${x0 - 4} 64 Q${x0 + a * 13 - 3} 84 ${x1} ${y1} Q${x0 + a * 13 + 3} 84 ${x0 + 2.5} 64Z`} fill={c.deep} />
      </g>
    )
  })

  const eatenOnly = state === 'eaten'
  return (
    <svg ref={svg} viewBox="0 0 200 200" onClick={onTap} role={onTap ? 'button' : undefined} aria-label={onTap ? (label ?? 'dumpling') : undefined} style={{ width: size, display: 'block', overflow: 'visible', ...style }}>
      <g ref={part('root')}>
        {!eatenOnly && (
          <g ref={part('body')}>
            {state === 'dough' && (
              <>
                <path d={doughBody} fill={c.fill} />
                <path d={doughShade} fill={c.shade} />
                {kneaded ? (
                  <>
                    <path d="M42 142 C41 118 58 101 84 96 C70 107 60 121 58 140 C56 152 43 152 42 142Z" fill={c.light} />
                    <ellipse cx={72} cy={108} rx={10} ry={5} fill="#fff" transform="rotate(-32 72 108)" />
                  </>
                ) : (
                  // Lumpy: every lump has its own light, and a crease beside it.
                  <>
                    <path d="M44 138 C41 120 52 106 68 104 C78 104 76 112 68 116 C58 121 57 128 56 138 C54 147 46 147 44 138Z M90 96 C98 90 112 92 118 98 C120 104 110 104 102 102 C94 103 86 102 90 96Z" fill={c.light} />
                    <path d="M69 97 Q81 100 82 112 M125 95 Q121 106 129 114 M36 152 Q46 151 50 160" fill="none" stroke={c.deep} strokeWidth={3.4} strokeLinecap="round" />
                  </>
                )}
              </>
            )}
            {(state === 'wrapper' || state === 'filled') && (
              <>
                {/* a flat round of dough: its thick edge underneath, then the top with a thin dip in the middle */}
                <ellipse {...disc} fill={c.shade} />
                <ellipse cx={100} cy={156.5} rx={86} ry={26.5} fill={c.light} />
                <ellipse cx={101} cy={158} rx={82} ry={24} fill={c.fill} />
                <path d="M38 158 C38 146 64 139 100 139 C136 139 162 146 162 158 C154 149 130 144.5 100 144.5 C70 144.5 46 149 38 158Z" fill={c.shade} />
                {state === 'filled' && (
                  <g>
                    <ellipse cx={103} cy={169} rx={42} ry={8} fill={c.shade} />
                    <path d="M62 158 C62 134 78 120 100 120 C122 120 138 134 138 158 C138 176 62 176 62 158Z" fill="#E8A07C" />
                    <path d="M122 126 C132 133 138 145 138 158 C138 172 92 175 72 168 C98 170 120 164 125 150 C128 142 126 133 122 126Z" fill="#CF7F5D" />
                    <path d="M69 148 C71 136 80 128 92 126 C86 133 80 139 78 148 C76 154 68 154 69 148Z" fill="#F8C4A4" />
                    <path d="M98 131 l7 -3 M116 138 l5 4 M92 141 l5 3" fill="none" stroke="#8FC46C" strokeWidth={5} strokeLinecap="round" />
                  </g>
                )}
              </>
            )}
            {bun && (
              <g mask={state === 'nibbled' ? `url(#bitemask-${uid})` : undefined}>
                <defs>
                  <mask id={`bitemask-${uid}`} maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="200">
                    <rect width="200" height="200" fill="#fff" />
                    {bite(0, '#000')}
                  </mask>
                  <clipPath id={`bite-${uid}`}>
                    <path d={bunBody} />
                  </clipPath>
                </defs>
                <path d={bunBody} fill={c.fill} />
                <path d={bunShade} fill={c.shade} />
                <path d={bunLight} fill={c.light} />
                {pleatFolds}
                {state === 'nibbled' && (
                  <g clipPath={`url(#bite-${uid})`}>
                    {/* the cut edge of the dough, then golden soup */}
                    {bite(11, c.light)}
                    {bite(6.5, '#F2AE3C')}
                    <path d="M149 99 Q154 105 162 106" fill="none" stroke="#FFDD86" strokeWidth={3.5} strokeLinecap="round" />
                  </g>
                )}
                {folded > 0 && (
                  <g style={{ transform: `scaleY(${0.3 + folded * 0.7})`, transformOrigin: '100px 74px' }}>
                    {/* the shade under the knot, then its three twisted lobes */}
                    <path d="M69 74 C80 90 122 91 132 73 C120 82 82 82 69 74Z" fill={c.deep} />
                    <path d={knot} fill={c.fill} />
                    <path d="M118 54 C130 51 138 64 130 76 C118 84 96 83 84 80 C104 80 118 72 118 54Z" fill={c.shade} />
                    <path d="M73 66 C72 59 78 57 84 60 C82 66 80 71 78 74 C75 73 73 70 73 66Z M87 54 C87 47 94 45 98 50 C93 54 90 59 88 64 C86 61 86 58 87 54Z" fill={c.light} />
                    <path d="M81 56 Q85 65 81 74 M100 47 Q104 60 97 73 M118 54 Q117 66 110 74" fill="none" stroke={c.deep} strokeWidth={3.2} strokeLinecap="round" />
                  </g>
                )}
                {(state === 'cooked' || state === 'nibbled') && <ellipse ref={part('shine')} cx={53} cy={95} rx={10} ry={5.5} fill="#fff" transform="rotate(-50 53 95)" />}
              </g>
            )}
            {f !== 'none' && (
              <g ref={part('face')} transform={faceAt}>
                <ellipse cx={f === 'giggle' ? 54 : 56} cy={145} rx={12} ry={7} fill={CHEEK} opacity={0.62} />
                <ellipse cx={f === 'giggle' ? 146 : 144} cy={145} rx={12} ry={7} fill={CHEEK} opacity={0.62} />
                {eyes('L')}
                {eyes('R')}
                <g ref={part('mouth')}>{mouth()}</g>
              </g>
            )}
          </g>
        )}
        {/* Eaten: a happy little puff of steam where the dumpling was. */}
        <g ref={part('puff')} style={{ display: 'none' }}>
          <path d="M60 150 C44 150 40 128 56 122 C54 104 76 96 88 106 C94 90 120 90 124 108 C140 100 160 114 150 130 C164 136 158 156 142 154 C130 166 76 166 60 150Z" fill="#F3E4F2" />
          <path d="M150 130 C164 136 158 156 142 154 C130 166 76 166 60 150 C54 150 50 147 48 143 C66 152 82 142 98 150 C114 156 124 146 134 146 C148 146 144 134 150 130Z" fill="#D9C2E2" />
          <path d="M54 134 C52 126 60 124 64 126 C60 112 78 106 87 114 C78 118 72 124 70 134 C66 142 56 142 54 134Z M97 108 C102 99 116 101 118 110 C111 108 104 109 100 113 C96 114 95 111 97 108Z" fill="#fff" />
          <path d="M84 130 Q90 124 96 130 M104 130 Q110 124 116 130" fill="none" stroke={EYE} strokeWidth={3.5} strokeLinecap="round" />
          <path d="M94 140 Q100 146 106 140" fill="none" stroke={EYE} strokeWidth={3.5} strokeLinecap="round" />
        </g>
        {steam && (
          <g ref={part('steam')} fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.9}>
            <path d="M80 44 C70 32 90 24 80 10" />
            <path d="M118 40 C108 28 128 20 118 6" />
          </g>
        )}
      </g>
    </svg>
  )
})
