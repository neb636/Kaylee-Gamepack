// A single drawing for the candy in the tin and the piece under her finger.
export const sweets = ['Peppermint', 'Jelly heart', 'Sugar star', 'Tree cookie', 'Icing bag'] as const
export const frost = {
  pink: ['#ffaccb', '#eb508b', '#a52d60'],
  mint: ['#84fce8', '#21c7bc', '#007e88'],
  lilac: ['#ddbeff', '#aa77ed', '#7643b4'],
  lemon: ['#fff6a1', '#ffbd35', '#db6829'],
}
export type Icing = keyof typeof frost
export const star = 'M50 8Q54 8 57 16L66 33L86 36Q98 38 88 49L74 63L77 84Q78 95 68 90L50 81L31 90Q20 95 23 82L26 63L11 48Q3 38 16 36L35 33L44 14Q46 8 50 8Z'
const heart = 'M50 28C26 -4 -6 27 14 55Q23 69 46 86Q50 89 54 86Q78 68 87 53C104 23 70 -2 50 28Z'
const tree = 'M45 9Q50 3 55 9L76 35Q80 42 69 42L83 57Q88 64 76 64L90 80Q93 88 79 87H21Q6 88 11 79L24 64Q12 64 17 57L31 42Q20 42 25 35Z'

export function Sweet({ kind, icing = 'pink' }: { kind: number; icing?: Icing }) {
  const [light, base, edge] = frost[icing]
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {kind === 0 ? <>
        <circle cx="50" cy="52" r="44" fill="#ac244c" stroke="#912244" strokeWidth="3" />
        <circle cx="50" cy="48" r="42" fill="#fff8e5" />
        {Array.from({ length: 7 }, (_, i) => (
          <path key={i} transform={`rotate(${i * 360 / 7} 50 48)`} d="M50 48Q27 33 36 8.4A42 42 0 0 1 55 6.3Q35 28 50 48" fill="#f32651" />
        ))}
        <path d="M10 61Q50 101 90 44A40 40 0 0 1 10 61" fill="#ab2145" opacity=".17" />
        <path d="M22 35Q28 21 44 19" fill="none" stroke="white" strokeWidth="8" opacity=".83" />
        <circle cx="19" cy="46" r="4" fill="white" />
      </> : kind === 1 ? <>
        <path d={heart} transform="translate(0 5)" fill="#bc1d64" stroke="#972557" strokeWidth="6" />
        <path d={heart} fill="#ff4180" stroke="#ffe0c9" strokeWidth="3" />
        <path d="M18 43Q20 25 35 29" fill="none" stroke="#ffb7ce" strokeWidth="9" />
        <path d="M40 69Q70 67 84 34Q89 51 51 80Z" fill="#ea1562" />
        <path d="M68 19Q69 33 81 34Q69 36 68 49Q66 36 54 34Q66 33 68 19" fill="white" />
      </> : kind === 2 ? <>
        <path d={star} transform="translate(0 4)" stroke="#b65028" strokeWidth="6" fill="#ef7221" />
        <path d={star} fill="#ffcc26" stroke="#fff3a6" strokeWidth="4" />
        <path d="M49 18L57 47L21 45L42 40Z" fill="#fff8b3" />
        <path d="M27 83L52 57L83 42L68 61L71 84L50 73Z" fill="#ff9625" />
        <circle cx="56" cy="46" r="5" fill="white" />
      </> : kind === 3 ? <>
        <rect x="39" y="77" width="22" height="21" rx="6" fill="#9e4727" />
        <path d={tree} fill="#ab5728" stroke="#924128" strokeWidth="7" />
        <path d={tree} fill="#1dc590" stroke="#fff5c7" strokeWidth="4" />
        <path d="M36 42Q49 48 65 39M28 61Q48 69 72 59M21 79Q49 84 78 75" stroke="#fffce9" strokeWidth="5" fill="none" />
        <circle cx="45" cy="44" r="6" fill="#ff315e" /><circle cx="59" cy="63" r="6" fill="#ffbf24" /><circle cx="35" cy="78" r="5" fill="#fd4580" />
      </> : <g transform="rotate(42 50 50)" strokeWidth="3">
        <path d="M43 77H57L54 95H46Z" fill="#d2eafa" stroke="#695d90" />
        <path d="M43 21L32 6Q50 -2 68 6L57 21Q90 22 57 79H43Q10 22 43 21" fill={base} stroke={edge}/>
        <path d="M44 23Q24 28 45 71L51 71L50 24" fill={light} />
        <path d="M28 40Q36 51 44 43Q52 51 59 44Q66 50 72 40" fill="none" stroke="#fff6dd" strokeWidth="6" />
        <rect x="39" y="14" width="22" height="9" rx="4" fill="#ffcf36" stroke="#ce5629" />
      </g>}
      {kind === 4 && Object.entries(frost).map(([color, shades], i) => (
        <circle key={color} cx={40 + 16*i} cy="87" r={icing === color ? 9 : 6.5}
          fill={shades[1]} stroke={icing === color ? shades[2] : 'white'} strokeWidth="3" />
      ))}
    </g>
  )
}
