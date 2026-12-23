// Christmas on the home screen (season.ts): light snow in front of the page, a string of lights over the header, and
// sleigh bells to tap. The sounds are mild: a quiet winter wind, and the bells ringing by themselves now and then.
import { useEffect, useState, type CSSProperties } from 'react'
import { sounds, useTimers } from '../../sdk'
import { speakingVoice } from '../../sdk/speech'
import { bed, clip, playClip } from '../../world/kit/clips'
import bellsUrl from '../../world/places/canada/sfx/snowman-bells.mp3'
import windUrl from '../../world/places/poles/sfx/hub-wind.mp3'
import './christmas.css'

/** Few, small and slow: it's weather, not something to watch. Spread evenly across, in a shuffled order. */
const FLAKES = Array.from({ length: 24 }, (_, i) => {
  const mix = (n: number) => ((i * n) % 24) / 24
  const seconds = 13 + mix(5) * 11
  return {
    left: `${mix(7) * 100 + 1.5}%`,
    width: 5 + mix(11) * 7,
    opacity: 0.65 + mix(13) * 0.3,
    animationDuration: `${seconds}s`,
    // Already falling when the page opens.
    animationDelay: `${-mix(17) * seconds}s`,
    '--drift': `${(mix(19) - 0.5) * 90}px`,
  } as CSSProperties
})

/** Never in the way of a tap. */
export function Snowfall() {
  return (
    <div className="christmas-snow" aria-hidden>
      {FLAKES.map((style, i) => (
        <span key={i} style={style} />
      ))}
    </div>
  )
}

/** The wind's level, and the bells' when they ring by themselves. */
const WIND = 0.12
const FAR_BELLS = 0.22

export function ChristmasBells() {
  const timers = useTimers()
  const [rings, setRings] = useState(0)
  const [ring] = useState(() => clip(bellsUrl, sounds.sparkle, { vol: 0.7 }))

  useEffect(() => bed(windUrl, WIND, { fadeIn: 4 }), [])
  useEffect(() => {
    const next = (ms: number) =>
      timers.later(() => {
        // Not over a voice, and not to an empty room.
        if (!document.hidden && !speakingVoice()) {
          playClip(bellsUrl, { vol: FAR_BELLS, rate: 0.94 })
          setRings((n) => n + 1)
        }
        next(30_000 + Math.random() * 20_000)
      }, ms)
    next(8_000)
    return () => timers.clear()
  }, [timers])

  return (
    <button
      className="christmas-bells"
      aria-label="Sleigh bells"
      onClick={() => {
        ring()
        setRings((n) => n + 1)
      }}
    >
      {/* A new key starts the swing again. */}
      <svg key={rings} className={rings ? 'christmas-swing' : undefined} viewBox="0 0 120 120" aria-hidden focusable="false">
        <g stroke="#624773" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
          <g transform="rotate(20 60 28)">
            <circle cx="60" cy="98" r="8" fill="#f2b04c" />
            <path d="M60 32c-19 0-23 17-24 34-1 12-5 17-10 24h68c-5-7-9-12-10-24-1-17-5-34-24-34z" fill="#ffd36e" />
            <path d="M47 50c-2 6-3 12-3 19" fill="none" stroke="#fff6d6" strokeWidth="6" />
          </g>
          <g transform="rotate(-20 60 28)">
            <circle cx="60" cy="98" r="8" fill="#f2b04c" />
            <path d="M60 32c-19 0-23 17-24 34-1 12-5 17-10 24h68c-5-7-9-12-10-24-1-17-5-34-24-34z" fill="#ffe08f" />
            <path d="M47 50c-2 6-3 12-3 19" fill="none" stroke="#fffbe8" strokeWidth="6" />
          </g>
          <path d="M55 32 43 54l13-4 4-15 4 15 13 4-12-22" fill="#ff8fb8" />
          <path d="M60 28C44 8 25 10 27 27s20 16 33 1zM60 28C76 8 95 10 93 27s-20 16-33 1z" fill="#ffaccb" />
          <circle cx="60" cy="28" r="8" fill="#ff8fb8" />
        </g>
      </svg>
    </button>
  )
}
