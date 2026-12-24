// The things she plays with in the Gum Tree Forest, drawn by hand: the gum leaf, the silly foods Koko won't eat, the
// butterfly, the hearts and the lullaby notes. The leaf and the foods wear an ink line; the butterfly is flat, like Koko.
import type { CSSProperties } from 'react'

const INK = '#3A2A33'
const ink = { stroke: INK, strokeWidth: 3.4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
const fit: CSSProperties = { display: 'block', width: '100%', height: '100%', overflow: 'visible' }

interface PicProps {
  style?: CSSProperties
}

/** One long, curved gum leaf on its little red stem. `ghost` is the empty slot in the tummy meter. */
export function GumLeaf({ style, ghost }: PicProps & { ghost?: boolean }) {
  if (ghost)
    return (
      <svg viewBox="0 0 100 100" aria-hidden style={{ ...fit, ...style }}>
        <path d="M27 77C20 48 42 20 86 12C90 48 64 78 27 77Z" fill="#CFC8E2" opacity="0.55" />
      </svg>
    )
  return (
    <svg viewBox="0 0 100 100" aria-hidden style={{ ...fit, ...style }}>
      <path d="M27 77L13 91" fill="none" stroke={INK} strokeWidth="10.5" strokeLinecap="round" />
      <path d="M27 77C20 48 42 20 86 12C90 48 64 78 27 77Z" fill="#8FD9A8" {...ink} />
      <path d="M27 77C46 60 66 36 86 12C90 48 64 78 27 77Z" fill="#62BF8B" />
      <path d="M27 77C46 60 66 36 86 12" fill="none" stroke="#DDF6DF" strokeWidth="3" strokeLinecap="round" />
      <path d="M44 61L41 49M56 48L52 36M68 34L64 24M47 59L59 60M59 45L71 45" fill="none" stroke="#DDF6DF" strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />
      <path d="M33 52C38 38 50 27 66 21" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" opacity="0.55" />
      <path d="M27 77L13 91" fill="none" stroke="#E58A7B" strokeWidth="4.5" strokeLinecap="round" />
    </svg>
  )
}

function PizzaSlice({ style }: PicProps) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden style={{ ...fit, ...style }}>
      <path d="M19 37Q50 23 81 37L53 91Q50 95 47 91Z" fill="#FFD76E" {...ink} />
      <path d="M62 31Q73 33 81 37L53 91Q50 95 50 90Z" fill="#F6BE4B" opacity="0.7" />
      <path d="M12 26Q50 4 88 26Q91 33 84 39Q50 22 16 39Q9 33 12 26Z" fill="#F2B872" {...ink} />
      <path d="M17 26Q50 9 83 26" fill="none" stroke="#FBD9A6" strokeWidth="4" strokeLinecap="round" />
      <circle cx="40" cy="43" r="7.5" fill="#F0635A" {...ink} strokeWidth="2.6" />
      <circle cx="61" cy="48" r="7" fill="#F0635A" {...ink} strokeWidth="2.6" />
      <circle cx="50" cy="68" r="6.5" fill="#F0635A" {...ink} strokeWidth="2.6" />
      <path d="M30 54l4 5M66 62l-3 5M49 54l3 3" fill="none" stroke="#5DBB7A" strokeWidth="3.4" strokeLinecap="round" />
    </svg>
  )
}

function IceCream({ style }: PicProps) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden style={{ ...fit, ...style }}>
      <path d="M31 50H69L52 93Q50 96 48 93Z" fill="#F4C583" {...ink} />
      <path d="M55 50H69L52 93Q50 96 50 92Z" fill="#E3A862" />
      <path d="M38 55L56 84M48 52L62 70M62 55L44 82M52 52L39 70" fill="none" stroke="#C98B4B" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M26 46C22 24 36 9 50 9C64 9 78 24 74 46C76 53 68 58 63 52C60 59 51 59 49 52C46 59 37 59 35 52C31 57 24 53 26 46Z" fill="#FF9DBD" {...ink} />
      <path d="M60 13C72 19 78 32 74 46C76 53 68 58 63 52C68 40 67 25 60 13Z" fill="#F27BA5" />
      <path d="M35 30C36 22 41 17 47 15" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" opacity="0.75" />
      <circle cx="50" cy="8" r="6.5" fill="#F0535A" {...ink} strokeWidth="2.6" />
    </svg>
  )
}

function Donut({ style }: PicProps) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden style={{ ...fit, ...style }}>
      <path fillRule="evenodd" d="M50 10A40 38 0 1 1 49.9 10ZM50 39A11 10 0 1 0 50.1 39Z" fill="#EDB36E" {...ink} />
      <path fillRule="evenodd" d="M50 14C68 13 86 27 86 46C86 52 80 52 77 57C74 62 68 58 64 62C60 66 55 62 50 64C45 66 41 62 36 63C31 64 28 59 23 57C18 55 14 52 14 46C14 27 32 13 50 14ZM50 39A11 10 0 1 0 50.1 39Z" fill="#FF8FB8" />
      <path d="M25 33C29 25 36 20 45 18" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" opacity="0.7" />
      <path d="M62 24l5 3M74 40l2 5M30 45l-2 5M40 28l5-2M66 52l5-1M36 56l5 1M52 26l1 5" fill="none" strokeWidth="3.6" strokeLinecap="round" stroke="#fff" />
      <path d="M70 31l4 4M27 38l3-4M57 57l4 2M45 22l3 3" fill="none" strokeWidth="3.6" strokeLinecap="round" stroke="#8B78E6" />
      <path d="M78 47l-4 3M33 28l4 3M48 58l-4 2" fill="none" strokeWidth="3.6" strokeLinecap="round" stroke="#FFE27A" />
    </svg>
  )
}

export const FOODS = { pizza: PizzaSlice, icecream: IceCream, donut: Donut }
export type FoodName = keyof typeof FOODS

/** A pink butterfly seen from above, no outline. Flap it by squeezing the whole picture sideways (`scaleX`). */
export function Butterfly({ style }: PicProps) {
  return (
    <svg viewBox="0 0 60 50" aria-hidden style={{ ...fit, ...style }}>
      {/* the lower wings sit behind; the right side is a tone darker */}
      <path d="M30 23C20 23 8 29 11 39C15 49 29 41 31 27Z" fill="#B9A6F5" />
      <path d="M30 23C40 23 52 29 49 39C45 49 31 41 29 27Z" fill="#9C86E2" />
      <path d="M27 30C21 30 15 33 16 38C18 42 25 37 27 30Z" fill="#D8CCFF" />
      <path d="M33 30C39 30 45 33 44 38C42 42 35 37 33 30Z" fill="#B9A6F5" />
      <path d="M31 26C25 5 5 -1 2.5 13C1 25 17 30 31 26Z" fill="#FF8FB8" />
      <path d="M29 26C35 5 55 -1 57.5 13C59 25 43 30 29 26Z" fill="#F0709F" />
      <path d="M27 21C23 11 12 5 8 12C5.5 19 17 24 27 21Z" fill="#FFB8D2" />
      <path d="M33 21C37 11 48 5 52 12C54.5 19 43 24 33 21Z" fill="#FF8FB8" />
      <circle cx="13" cy="13.5" r="3.4" fill="#FFF6CC" />
      <circle cx="47" cy="13.5" r="3.4" fill="#FFE9A6" />
      <path d="M29 15C27 10 24.5 7.5 21.5 7M31 15C33 10 35.5 7.5 38.5 7" fill="none" stroke="#7A5596" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="21.5" cy="7" r="1.7" fill="#7A5596" />
      <circle cx="38.5" cy="7" r="1.7" fill="#7A5596" />
      <path d="M30 18C34 18 34 30 30 39C26 30 26 18 30 18Z" fill="#7A5596" />
      <circle cx="30" cy="17" r="3.6" fill="#7A5596" />
      <path d="M28.8 21C28 26 28.5 30 29.5 33" fill="none" stroke="#A681C4" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

export function Heart({ style }: PicProps) {
  return (
    <svg viewBox="0 0 60 56" aria-hidden style={{ ...fit, ...style }}>
      <path d="M30 51C12 39 4 28 4 18C4 4 22 0 30 13C38 0 56 4 56 18C56 28 48 39 30 51Z" fill="#FF7FAE" stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
      <path d="M13 17C13 12 17 9 21 9" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
    </svg>
  )
}

/** Two joined lullaby notes. */
export function Note({ style, color = '#6A57C7' }: PicProps & { color?: string }) {
  return (
    <svg viewBox="0 0 60 60" aria-hidden style={{ ...fit, ...style }}>
      <path d="M21 13L50 6V16L21 23Z" fill={color} />
      <path d="M21 14V44M50 8V38" fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="14" cy="45" rx="9.5" ry="7.5" fill={color} transform="rotate(-18 14 45)" />
      <ellipse cx="43" cy="39" rx="9.5" ry="7.5" fill={color} transform="rotate(-18 43 39)" />
    </svg>
  )
}
