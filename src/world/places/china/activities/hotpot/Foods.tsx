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

// Noodles: a nest of long wavy strands with two loose ends curling out, egg yellow. Nothing else on the table is wavy.
function Noodles({ cooked }: { cooked?: boolean }) {
  const base = cooked ? '#FFCF5C' : '#FFE9A6'
  const shade = cooked ? '#EFA93A' : '#F2CC74'
  const strand = { fill: 'none', stroke: INK, strokeWidth: 3.4, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
  return (
    <svg viewBox="0 0 100 100" aria-hidden style={svg}>
      {/* the loose ends */}
      <path fill="none" stroke={INK} strokeWidth="13" strokeLinecap="round" d="M74 62 C88 64 92 76 84 84 M22 66 C10 70 8 82 16 88" />
      <path fill="none" stroke={base} strokeWidth="6.5" strokeLinecap="round" d="M74 62 C88 64 92 76 84 84 M22 66 C10 70 8 82 16 88" />
      {/* the nest */}
      <path {...ink} fill={base} d="M14 50 C10 30 30 16 50 16 C70 16 90 30 86 50 C84 68 68 78 50 78 C32 78 16 68 14 50Z" />
      <path fill={shade} d="M17 56 C22 70 36 75.500 50 75.500 C64 75.500 78 70 83 56 C74 66 62 69 50 69 C38 69 26 66 17 56Z" />
      <path {...strand} d="M22 34 C30 26 36 40 44 32 C52 24 58 40 66 32 C72 26 76 32 80 36" />
      <path {...strand} d="M18 47 C26 39 32 53 40 45 C48 37 54 53 62 45 C70 37 76 51 83 46" />
      <path {...strand} d="M22 60 C30 52 36 66 44 58 C52 50 58 66 66 58 C72 52 76 58 79 61" />
      <path fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.75" d="M30 24 C36 20 42 19 48 19" />
    </svg>
  )
}

// Tofu: a white cube seen from the table's camera (a top face and a front face), so it reads as a block, not a pillow.
function Tofu({ cooked }: { cooked?: boolean }) {
  const top = cooked ? '#FFF0C9' : '#FFFFFF'
  const front = cooked ? '#FFD98F' : '#F1ECFA'
  const shade = cooked ? '#F0B860' : '#DCD3F0'
  return (
    <svg viewBox="0 0 100 100" aria-hidden style={svg}>
      <path {...ink} fill={front} d="M14 38 L14 74 C14 80 18 84 24 84 L76 84 C82 84 86 80 86 74 L86 38Z" />
      <path fill={shade} d="M16.5 70 L83.5 70 L83.5 74 C83.5 78.500 80.500 81.500 76 81.500 L24 81.500 C19.500 81.500 16.500 78.500 16.500 74Z" />
      <path {...ink} fill={top} d="M24 16 L76 16 C80 16 83 18 84.500 22 L88 34 C89 38 87 41 83 41 L17 41 C13 41 11 38 12 34 L15.500 22 C17 18 20 16 24 16Z" />
      <path fill="none" stroke={cooked ? '#fff' : '#E4DCF5'} strokeWidth="4" strokeLinecap="round" d="M30 26 L44 26" />
      {cooked && (
        <>
          <circle cx="36" cy="58" r="3.6" fill={shade} />
          <circle cx="56" cy="64" r="3" fill={shade} />
          <circle cx="68" cy="54" r="2.600" fill={shade} />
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

// Corn: a chunk of cob on its side, bright yellow with round kernels in rows and a green husk leaf at one end.
function Corn({ cooked }: { cooked?: boolean }) {
  const base = cooked ? '#FFC21F' : '#FFDD55'
  const shade = cooked ? '#EE9A1C' : '#F2B93A'
  const kernel = cooked ? '#FFDF73' : '#FFF0A0'
  const rows = [34, 50, 66]
  const cols = [30, 43, 56, 69, 82]
  return (
    <svg viewBox="0 0 100 100" aria-hidden style={svg}>
      <path {...ink} fill="#8FD98C" d="M30 50 C14 44 4 30 6 18 C18 20 30 30 34 44Z" />
      <path {...ink} fill="#6DBB73" d="M30 52 C14 58 4 72 6 84 C18 82 30 72 34 58Z" />
      <rect {...ink} x="20" y="22" width="72" height="56" rx="24" fill={base} />
      <path fill={shade} d="M22.5 58 L89.5 58 C89.5 68 82 75.500 70 75.500 L42 75.500 C30 75.500 22.500 68 22.500 58Z" />
      {rows.map((y, r) => cols.map((x, c) => (r !== 1 && (c === 0 || c === 4) ? null : <ellipse key={`${r}${c}`} cx={x - (r === 1 ? 0 : 0)} cy={y} rx="5.2" ry="6.4" fill={kernel} stroke={shade} strokeWidth="1.8" />)))}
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
