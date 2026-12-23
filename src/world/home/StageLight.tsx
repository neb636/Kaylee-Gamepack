// What the home screen's stage is made of: the light behind the friend at the front, in that game's color, and the
// swooping edge every band of color ends in.
import { toneOf } from '../shelf/tones'

/** The light: one layer per game, and the one at the front shows. They cross-fade (opacity only, so a swipe stays smooth),
 *  and the ones beside the front are painted ahead of time. */
export function StageLight({ keys, front }: { keys: string[]; front: number }) {
  return (
    <div className="home-light" aria-hidden>
      {keys.map((key, i) => (
        <div key={key} className="home-light-color" style={{ ...toneOf(key), opacity: i === front ? 1 : 0, willChange: Math.abs(i - front) <= 1 ? 'opacity' : undefined }}>
          <i className="home-rays" />
        </div>
      ))}
      {CONFETTI.map(({ shape, left, top, size, turn, delay }, i) => (
        <svg key={i} viewBox="0 0 24 24" className="home-bit" style={{ left, top, width: size, rotate: `${turn}deg`, animationDelay: `${delay}s` }}>
          <path d={SHAPES[shape]} fill="currentColor" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      ))}
    </div>
  )
}

const SHAPES = {
  star: 'm12 3.6 2.5 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.1 2.8 1-5.8-4.2-4.1 5.8-.8z',
  heart: 'M12 20C5 15 3 11.5 3 8.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9 1.5C21 11.5 19 15 12 20z',
  glint: 'M12 2c1 7 3 9 10 10-7 1-9 3-10 10-1-7-3-9-10-10 7-1 9-3 10-10z',
}
const CONFETTI: { shape: keyof typeof SHAPES; left: string; top: string; size: string; turn: number; delay: number }[] = [
  { shape: 'glint', left: '3%', top: '34%', size: '3.4vmin', turn: 0, delay: 0 },
  { shape: 'heart', left: '67%', top: '5%', size: '3.6vmin', turn: -16, delay: -1.2 },
  { shape: 'star', left: '56%', top: '25%', size: '4.4vmin', turn: 14, delay: -2.4 },
  { shape: 'glint', left: '76%', top: '19%', size: '2.6vmin', turn: 0, delay: -0.7 },
  { shape: 'star', left: '45%', top: '74%', size: '3vmin', turn: -20, delay: -3.1 },
  { shape: 'heart', left: '91%', top: '30%', size: '4vmin', turn: 18, delay: -1.9 },
  { shape: 'glint', left: '66%', top: '78%', size: '3.6vmin', turn: 0, delay: -2.8 },
]

/** The curved top edge of a band, in the band's own color. */
export function Swoop({ className }: { className: string }) {
  return (
    <svg aria-hidden className={className} viewBox="0 0 1000 60" preserveAspectRatio="none">
      <path d="M0 40C170 2 330-4 520 22S850 58 1000 14V61H0Z" fill="currentColor" />
    </svg>
  )
}
