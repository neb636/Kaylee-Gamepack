// What goes in the hotpot, drawn by hand (docs/art.md): nine foods, each raw and cooked, the three things that make each
// soup, and the chopsticks that lift food out. She plays with these, so they carry China's brown ink line. No faces:
// this is dinner. One camera: every piece is seen from the front, like everything else at the table.
import type { CSSProperties } from 'react'
import { INK } from '../../puppets/ink'

export type FoodKind = 'noodles' | 'tofu' | 'mushroom' | 'bokChoy' | 'meatball' | 'corn' | 'lotus' | 'shrimp' | 'dumpling'
/** What makes the soups: chilies for the red side; a mushroom, a red date and spring onion for the gentle side. */
export type BaseKind = 'chili' | 'shiitake' | 'date' | 'onion'
export type Side = 'spicy' | 'mild'

export const FOOD_NAME: Record<FoodKind, string> = { noodles: 'noodles', tofu: 'tofu', mushroom: 'mushroom', bokChoy: 'bok choy', meatball: 'meatball', corn: 'corn', lotus: 'lotus root', shrimp: 'shrimp', dumpling: 'dumpling' }
/** Seconds in the soup before it floats up cooked: thin things are quick, round things take longer. */
export const COOK_S: Record<FoodKind, number> = { shrimp: 1.6, bokChoy: 1.9, noodles: 2.2, tofu: 2.5, mushroom: 2.6, lotus: 2.9, corn: 3, dumpling: 3.3, meatball: 3.4 }

const svg: CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block', overflow: 'visible', pointerEvents: 'none' }
const ink = { stroke: INK, strokeWidth: 5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
const thin = { fill: 'none', stroke: INK, strokeWidth: 3.2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

function Noodles({ cooked }: { cooked?: boolean }) {
  const base = cooked ? '#FFD772' : '#FBE9B4'
  const shade = cooked ? '#F2B84B' : '#EFD592'
  return (
    <svg viewBox="0 0 100 100" aria-hidden style={svg}>
      <path {...ink} fill={base} d="M12 58 C8 38 24 22 44 24 C52 14 74 16 80 30 C94 36 94 60 84 68 C82 82 62 88 48 82 C32 90 14 78 12 58Z" />
      <path fill={shade} d="M16 64 C22 78 36 82 48 78 C62 84 78 78 82 66 C70 74 58 76 48 72 C36 76 24 74 16 64Z" />
      <path {...thin} d="M24 54 C24 40 40 34 50 42 C60 50 76 44 74 34 M30 66 C38 56 54 58 60 66 C66 72 78 68 80 58 M38 34 C44 28 56 28 62 34 M22 46 C30 50 36 60 46 62" />
      <path fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.7" d="M28 36 C32 30 38 28 44 29" />
    </svg>
  )
}

function Tofu({ cooked }: { cooked?: boolean }) {
  const base = cooked ? '#FFE3A6' : '#FFFAF0'
  const shade = cooked ? '#F4C272' : '#F0E2CB'
  return (
    <svg viewBox="0 0 100 100" aria-hidden style={svg}>
      <rect {...ink} x="14" y="20" width="72" height="62" rx="16" fill={base} />
      <path fill={shade} d="M16.5 62 L83.5 62 L83.5 66 C83.5 74 77 79.500 70 79.500 L30 79.500 C23 79.500 16.500 74 16.500 66Z" />
      <path fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity={cooked ? 0.75 : 1} d="M25 40 Q25 30 36 30" />
      {cooked && (
        <>
          <circle cx="62" cy="40" r="4" fill={shade} />
          <circle cx="48" cy="52" r="3" fill={shade} />
          <circle cx="70" cy="54" r="2.600" fill={shade} />
        </>
      )}
    </svg>
  )
}

function Mushroom({ cooked }: { cooked?: boolean }) {
  const cap = cooked ? '#A8683F' : '#C98B5E'
  const capShade = cooked ? '#8C5230' : '#B07449'
  return (
    <svg viewBox="0 0 100 100" aria-hidden style={svg}>
      <path {...ink} fill="#FFF3DF" d="M38 52 C36 68 34 78 40 84 C48 90 60 88 62 80 C64 72 62 62 62 52Z" />
      <path fill="#F0DDBF" d="M40 76 C44 84 56 84 60 78 C58 86 44 88 40 76Z" />
      <path {...ink} fill={cap} d="M10 50 C10 26 30 12 50 12 C70 12 90 26 90 50 C90 60 76 62 50 62 C24 62 10 60 10 50Z" />
      <path fill={capShade} d="M12.5 50 C18 56 34 59.500 50 59.500 C66 59.500 82 56 87.500 50 C86 44 80 50 50 50 C20 50 14 44 12.500 50Z" />
      {/* the cross cut into a shiitake's cap */}
      <path fill="none" stroke="#FFF3DF" strokeWidth="5.5" strokeLinecap="round" d="M40 24 L60 40 M60 24 L40 40" />
      <path fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.55" d="M22 36 C24 28 30 22 36 20" />
    </svg>
  )
}

function BokChoy({ cooked }: { cooked?: boolean }) {
  const leaf = cooked ? '#5DB779' : '#8FD98C'
  const leafShade = cooked ? '#3F9A62' : '#6DBB73'
  return (
    <svg viewBox="0 0 100 100" aria-hidden style={svg}>
      <path {...ink} fill={leaf} d="M50 56 C28 54 12 40 16 22 C20 8 40 8 46 22 C48 12 62 6 72 14 C88 26 82 50 50 56Z" />
      <path fill={leafShade} d="M50 53.500 C66 50 80 38 78 24 C76 36 66 44 52 46 C40 46 26 42 20 32 C22 44 34 52 50 53.500Z" />
      <path {...ink} fill="#FFFDF2" d="M34 46 C30 62 32 82 42 88 C48 92 54 92 60 88 C70 82 70 62 66 46 C58 52 42 52 34 46Z" />
      <path fill="#E6F2CF" d="M38 80 C44 88 56 88 62 80 C58 84 42 84 38 80Z" />
      <path {...thin} d="M44 54 C42 66 44 76 48 84 M56 54 C58 66 56 76 52 84 M32 20 C36 30 42 38 48 44 M68 20 C64 30 58 38 54 44" />
    </svg>
  )
}

function Meatball({ cooked }: { cooked?: boolean }) {
  const base = cooked ? '#C98A5A' : '#F7B3A8'
  const shade = cooked ? '#A96B3F' : '#E9968C'
  return (
    <svg viewBox="0 0 100 100" aria-hidden style={svg}>
      <circle {...ink} cx="50" cy="52" r="36" fill={base} />
      <path fill={shade} d="M17 62 C24 80 44 88 62 84 C76 80 84 70 85 60 C74 74 56 80 40 76 C30 74 22 70 17 62Z" />
      <circle cx="40" cy="54" r="3.4" fill={shade} />
      <circle cx="58" cy="44" r="3" fill={shade} />
      <circle cx="62" cy="62" r="2.600" fill={shade} />
      <path fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.7" d="M26 44 C28 34 36 26 46 24" />
    </svg>
  )
}

function Corn({ cooked }: { cooked?: boolean }) {
  const base = cooked ? '#FFCB3D' : '#FCE9A0'
  const shade = cooked ? '#F0A92B' : '#EFD27A'
  return (
    <svg viewBox="0 0 100 100" aria-hidden style={svg}>
      <rect {...ink} x="12" y="22" width="76" height="58" rx="22" fill={base} />
      <path fill={shade} d="M14.5 60 L85.5 60 C85.5 70 78 77.500 66 77.500 L34 77.500 C22 77.500 14.500 70 14.500 60Z" />
      <path {...thin} strokeWidth="2.800" d="M31 26 L31 76 M50 24.500 L50 77.500 M69 26 L69 76 M14 41 L86 41 M14 59 L86 59" />
      <path fill="none" stroke="#fff" strokeWidth="4.500" strokeLinecap="round" opacity="0.75" d="M20 34 Q22 28 28 28" />
    </svg>
  )
}

function Lotus({ cooked }: { cooked?: boolean }) {
  const base = cooked ? '#FBD9CC' : '#FFF8EC'
  const shade = cooked ? '#F0BBA9' : '#EFE0C8'
  const holes = [0, 1, 2, 3, 4, 5, 6].map((i) => [50 + Math.cos((i / 7) * Math.PI * 2 - Math.PI / 2) * 21, 52 + Math.sin((i / 7) * Math.PI * 2 - Math.PI / 2) * 21])
  return (
    <svg viewBox="0 0 100 100" aria-hidden style={svg}>
      <path {...ink} fill={base} d="M50 14 C62 12 70 18 76 24 C86 28 90 40 88 50 C92 62 84 76 74 80 C66 90 52 92 44 88 C30 90 18 82 14 70 C6 60 8 44 16 36 C20 22 36 12 50 14Z" />
      <path fill={shade} d="M14 66 C20 82 32 88 44 86 C54 90 66 88 74 78 C82 74 88 64 88 56 C82 68 72 74 62 76 C50 80 36 80 26 76 C20 74 16 70 14 66Z" />
      {holes.map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx="7" ry="7.5" fill={cooked ? '#E8A593' : '#E3CDAB'} stroke={INK} strokeWidth="3" />
      ))}
      <circle cx="50" cy="52" r="5" fill={cooked ? '#E8A593' : '#E3CDAB'} stroke={INK} strokeWidth="3" />
    </svg>
  )
}

function Shrimp({ cooked }: { cooked?: boolean }) {
  const base = cooked ? '#FF9F80' : '#C3CEDA'
  const shade = cooked ? '#F47A5C' : '#A3B2C2'
  const tail = cooked ? '#FF7A59' : '#96A7BA'
  return (
    <svg viewBox="0 0 100 100" aria-hidden style={svg}>
      {/* the tail fan */}
      <path {...ink} fill={tail} d="M62 78 C70 74 82 76 90 84 C82 86 80 92 72 94 C70 88 64 84 62 78Z" />
      {/* a curled body */}
      <path {...ink} fill={base} d="M22 34 C20 18 36 8 54 10 C76 12 90 30 88 50 C86 68 74 82 60 84 C54 84 52 76 58 72 C66 66 68 56 66 48 C64 38 54 32 46 36 C40 40 40 48 34 50 C26 50 22 42 22 34Z" />
      <path fill={shade} d="M85.5 50 C84 66 74 78 62 81.500 C72 72 78 62 78 50 C78 36 68 24 54 20 C70 20 86 32 85.500 50Z" />
      <path {...thin} d="M56 12 C54 20 54 26 58 32 M70 18 C66 24 64 32 66 38 M82 32 C76 36 72 42 70 48 M86 50 C80 52 74 56 70 62 M78 70 C74 68 70 68 66 70" />
      <circle cx="33" cy="32" r="3.6" fill={INK} />
      <path {...thin} strokeWidth="2.600" d="M26 26 C18 20 14 12 14 6 M30 22 C26 14 26 8 28 2" />
    </svg>
  )
}

function Dumpling({ cooked }: { cooked?: boolean }) {
  const base = cooked ? '#FFF6E6' : '#F7E7DA'
  const shade = cooked ? '#F0D9BE' : '#F2D2BE'
  return (
    <svg viewBox="0 0 100 100" aria-hidden style={svg}>
      <path {...ink} fill={base} d="M8 66 C8 44 26 26 50 26 C74 26 92 44 92 66 C92 78 78 82 50 82 C22 82 8 78 8 66Z" />
      <path fill={shade} d="M10.500 68 C14 77 30 79.500 50 79.500 C70 79.500 86 77 89.500 68 C80 74 66 75 50 75 C34 75 20 74 10.500 68Z" />
      {/* the pleats along the top */}
      <path {...ink} fill={base} d="M22 40 C26 28 34 24 40 30 C44 20 56 20 60 30 C66 24 74 28 78 40 C70 36 64 36 60 40 C54 34 46 34 40 40 C36 36 30 36 22 40Z" />
      <path {...thin} d="M40 40 C40 46 42 50 44 52 M60 40 C60 46 58 50 56 52 M28 40 C28 46 30 50 34 54 M72 40 C72 46 70 50 66 54" />
      {cooked && <path fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" d="M18 60 Q18 50 26 46" />}
    </svg>
  )
}

/** One piece of food. `cooked` is how it looks once it floats up. Fills its (positioned) parent. */
export function Food({ kind, cooked }: { kind: FoodKind; cooked?: boolean }) {
  switch (kind) {
    case 'noodles':
      return <Noodles cooked={cooked} />
    case 'tofu':
      return <Tofu cooked={cooked} />
    case 'mushroom':
      return <Mushroom cooked={cooked} />
    case 'bokChoy':
      return <BokChoy cooked={cooked} />
    case 'meatball':
      return <Meatball cooked={cooked} />
    case 'corn':
      return <Corn cooked={cooked} />
    case 'lotus':
      return <Lotus cooked={cooked} />
    case 'shrimp':
      return <Shrimp cooked={cooked} />
    case 'dumpling':
      return <Dumpling cooked={cooked} />
  }
}

/** What flavours a soup. Fills its (positioned) parent. */
export function Base({ kind }: { kind: BaseKind }) {
  if (kind === 'shiitake') return <Mushroom />
  if (kind === 'chili')
    return (
      <svg viewBox="0 0 100 100" aria-hidden style={svg}>
        <path {...ink} fill="#E8504F" d="M24 30 C36 22 50 26 60 38 C72 52 84 66 92 86 C74 82 56 74 40 62 C28 54 18 42 24 30Z" />
        <path fill="#C93A3F" d="M30 52 C44 66 64 78 88 84 C70 76 52 64 40 50 C36 46 30 46 30 52Z" />
        <path {...ink} fill="#7CCBA2" d="M18 34 C16 26 20 20 28 20 C30 14 28 10 24 6 C32 6 38 12 36 22 C34 28 26 34 18 34Z" />
        <path fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.7" d="M34 34 C42 32 50 38 56 46" />
      </svg>
    )
  if (kind === 'date')
    return (
      <svg viewBox="0 0 100 100" aria-hidden style={svg}>
        <ellipse {...ink} cx="50" cy="54" rx="30" ry="36" fill="#C9483F" />
        <path fill="#A8322F" d="M22 62 C28 82 44 90 58 86 C70 82 78 72 79 60 C70 76 54 80 40 76 C32 74 26 68 22 62Z" />
        <path {...thin} d="M50 18 C50 12 54 8 60 8" />
        <path fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.6" d="M32 42 C34 32 40 26 46 24" />
      </svg>
    )
  return (
    <svg viewBox="0 0 100 100" aria-hidden style={svg}>
      {/* a little bundle of spring onion */}
      <path {...ink} fill="#FFFDF2" d="M30 60 C28 74 30 86 36 90 C44 94 56 94 64 90 C70 86 72 74 70 60Z" />
      <path {...ink} fill="#8FD98C" d="M30 62 C24 44 22 24 28 8 C38 20 42 38 44 62Z" />
      <path {...ink} fill="#6DBB73" d="M70 62 C76 44 78 26 72 10 C62 22 58 40 56 62Z" />
      <path {...ink} fill="#A9E6A0" d="M42 62 C40 40 44 20 50 6 C56 20 60 40 58 62Z" />
      <path {...ink} fill="#FF8FB8" d="M26 62 L74 62 L74 72 L26 72Z" />
    </svg>
  )
}

/** The chopsticks that hold what she lifts out of the soup: two sticks crossing just above the food, tips down. Drawn
 *  over a food of the same box, reaching up and to the right out of it. */
export function Chopsticks() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden style={{ ...svg, overflow: 'visible' }}>
      {[
        { x1: 34, y1: 58, x2: 132, y2: -74 },
        { x1: 62, y1: 62, x2: 150, y2: -64 },
      ].map((s, i) => (
        <g key={i}>
          <path d={`M${s.x1} ${s.y1} L${s.x2} ${s.y2}`} stroke={INK} strokeWidth="13" strokeLinecap="round" />
          <path d={`M${s.x1} ${s.y1} L${s.x2} ${s.y2}`} stroke="#F2C48A" strokeWidth="7" strokeLinecap="round" />
          <path d={`M${s.x1 + (s.x2 - s.x1) * 0.66} ${s.y1 + (s.y2 - s.y1) * 0.66} L${s.x2} ${s.y2}`} stroke="#FF8FB8" strokeWidth="7" strokeLinecap="round" />
          <path d={`M${s.x1 + (s.x2 - s.x1) * 0.6} ${s.y1 + (s.y2 - s.y1) * 0.6} L${s.x1 + (s.x2 - s.x1) * 0.66} ${s.y1 + (s.y2 - s.y1) * 0.66}`} stroke="#FFC83D" strokeWidth="7" />
        </g>
      ))}
    </svg>
  )
}

/** Which soup a wish is for: a little drop of the red soup (with a chili) or of the gentle one. */
export function SoupDrop({ side }: { side: Side }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden style={svg}>
      <path {...ink} strokeWidth="7" fill={side === 'spicy' ? '#E8504F' : '#FFF1C9'} d="M50 8 C64 30 84 46 84 64 C84 82 68 94 50 94 C32 94 16 82 16 64 C16 46 36 30 50 8Z" />
      <path fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity="0.7" d="M32 62 C32 52 38 44 44 38" />
      {side === 'spicy' && <path fill="#FFC83D" stroke={INK} strokeWidth="4" strokeLinejoin="round" d="M44 56 C52 52 60 56 64 64 C68 72 70 78 72 84 C62 82 52 76 46 68 C42 64 40 60 44 56Z" />}
    </svg>
  )
}
