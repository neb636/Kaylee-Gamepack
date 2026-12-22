// The picture beside each row's title on the home screen: one quiet set, flat shapes in one color with their details cut
// out to the page, so a row says what it is without a word and the photos keep the rest of the color.
import type { ReactNode } from 'react'
import type { KindId } from '../cards'

const LOOK: Record<KindId, { art: (shade: string) => ReactNode }> = {
  again: {
    art: () => (
      <g fill="none" stroke="currentColor" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round">
        <path d="M76 50a26 26 0 1 1-8.5-19.300" />
        <path d="M70 13v19H51" />
      </g>
    ),
  },
  dressup: {
    art: (shade) => (
      <>
        <path d="M37 12c1 9 5 13 13 13s12-4 13-13l9 5-6 26 18 37c-10 7-58 7-68 0l18-37-6-26z" fill="currentColor" strokeLinejoin="round" />
        <path d="M34 43h32v8H34z" fill={shade} />
        <circle cx="39" cy="68" r="4" fill={shade} />
        <circle cx="54" cy="73" r="4" fill={shade} />
        <circle cx="63" cy="62" r="4" fill={shade} />
      </>
    ),
  },
  play: {
    art: (shade) => (
      <>
        <circle cx="50" cy="50" r="36" fill="currentColor" />
        <path d="m50 26 7 15.5 17 2-12.5 11.5 3.5 16.5L50 63l-15 8.5 3.5-16.5L26 43.5l17-2z" fill={shade} stroke={shade} strokeWidth="4" strokeLinejoin="round" />
      </>
    ),
  },
  animals: {
    art: () => (
      <g fill="currentColor">
        <ellipse cx="22" cy="46" rx="9" ry="12" transform="rotate(-18 22 46)" />
        <ellipse cx="40" cy="28" rx="9.5" ry="13" transform="rotate(-6 40 28)" />
        <ellipse cx="61" cy="28" rx="9.5" ry="13" transform="rotate(6 61 28)" />
        <ellipse cx="79" cy="46" rx="9" ry="12" transform="rotate(18 79 46)" />
        <path d="M50 48c13 0 26 14 26 25 0 8-6 12-13 11-5-1-8-2-13-2s-8 1-13 2c-7 1-13-3-13-11 0-11 13-25 26-25z" />
      </g>
    ),
  },
  yummy: {
    art: (shade) => (
      <>
        <path d="M26 58h48l-6 26a6 6 0 0 1-6 5H38a6 6 0 0 1-6-5z" fill="currentColor" opacity="0.8" />
        <path d="M40 60l3 26M60 60l-3 26" stroke={shade} strokeWidth="4" strokeLinecap="round" />
        <path d="M22 58a10 10 0 0 1 3-19c-1-9 8-15 15-12 4-9 18-8 21 1 9-1 16 6 14 13a9 9 0 0 1 3 17z" fill="currentColor" />
        <circle cx="50" cy="15" r="7.5" fill={shade} />
      </>
    ),
  },
  zoom: {
    art: (shade) => (
      <g transform="rotate(42 50 50)">
        <path d="M34 58 22 72v14l15-8zM66 58l12 14v14l-15-8z" fill="currentColor" opacity="0.8" />
        <path d="M50 5c13 12 17 27 17 42 0 12-3 22-7 31H40c-4-9-7-19-7-31C33 32 37 17 50 5z" fill="currentColor" />
        <circle cx="50" cy="40" r="9" fill={shade} />
        <path d="M42 83h16c0 6-4 10-8 15-4-5-8-9-8-15z" fill="currentColor" opacity="0.8" />
      </g>
    ),
  },
  make: {
    art: (shade) => (
      <>
        <rect x="14" y="52" width="34" height="34" rx="6" fill="currentColor" />
        <rect x="52" y="52" width="34" height="34" rx="6" fill="currentColor" />
        <path d="M50 13 72 48H28z" fill="currentColor" stroke="currentColor" strokeWidth="5" strokeLinejoin="round" />
        <circle cx="31" cy="69" r="8" fill={shade} />
        <rect x="62" y="62" width="14" height="14" rx="3" fill={shade} />
      </>
    ),
  },
  explore: {
    art: (shade) => (
      <>
        <circle cx="50" cy="50" r="37" fill="currentColor" />
        <path d="m68 32-11 25-25 11 11-25z" fill={shade} stroke={shade} strokeWidth="5" strokeLinejoin="round" />
        <circle cx="50" cy="50" r="5.5" fill="currentColor" />
      </>
    ),
  },
  places: {
    art: (shade) => (
      <>
        <path d="M23 90V14" stroke="currentColor" strokeWidth="9" strokeLinecap="round" />
        <path d="M27 17c16-9 28 8 51-1v38c-23 9-35-8-51 1z" fill="currentColor" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
        <path d="M52 48c-7-5-11-8.5-11-13a5.5 5.5 0 0 1 11-1.5A5.5 5.5 0 0 1 63 35c0 4.5-4 8-11 13z" fill={shade} />
      </>
    ),
  },
}

export function KindIcon({ kind }: { kind: KindId }) {
  const { art } = LOOK[kind]
  return (
    <span aria-hidden className="home-kind">
      <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ display: 'block' }}>
        {art('var(--page)')}
      </svg>
    </span>
  )
}
