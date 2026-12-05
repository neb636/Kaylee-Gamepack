// 🍵 The Tea Hill (Hangzhou, Dragon Well green tea): "Nai Nai's birthday tea". Last year Bao Bao made her grandma's
// birthday tea herself, from grass, in a rain boot; this year she wants real tea, and Po Po the pangolin makes it the
// old way, all by hand. A film tells the story (Film.tsx); she picks the tips on the hill (Hill.tsx); in the farmyard
// she tosses them on a bamboo tray, roasts them in the wok, and hides it all when Nai Nai comes up the hill early
// (Yard.tsx); then she pours, and the tea party is the payoff (Party.tsx). It stands where the Magic Brush was (2026-12).
import { useEffect, useState } from 'react'
import { useSections } from '../../../../kit/sections'
import type { ActivityProps } from '../../Place'
import { TeaFilm } from './Film'
import { Hill, type Phase as HillPhase } from './Hill'
import { Party } from './Party'
import SECTIONS from './sections'
import { Yard, type Phase as YardPhase } from './Yard'

/** The pill's stars for the whole toy: picking 2, the toss 3, the wok 4, the pour 5, the party 6. */
export const TOTAL = 6
const HILL = ['pick', 'climb', 'mist']
const YARD = ['toss', 'roast', 'hide']

export function TeaHill({ onDone, setProgress }: ActivityProps) {
  const { start, enter } = useSections(SECTIONS)
  const [story, setStory] = useState(!start || start === 'story')
  const [place, setPlace] = useState<'hill' | 'yard' | 'party'>(!start || start === 'story' || HILL.includes(start) ? 'hill' : YARD.includes(start) ? 'yard' : 'party')
  // A link's section is where the first place starts; the places after it start at their beginning.
  const [first] = useState(start === 'story' ? null : start)
  useEffect(() => {
    if (story) enter('story')
  }, [])
  if (story) return <TeaFilm onDone={() => setStory(false)} />
  if (place === 'hill') return <Hill start={first && HILL.includes(first) ? (first as HillPhase) : null} onSection={enter} onDone={() => setPlace('yard')} setProgress={setProgress} />
  if (place === 'yard') return <Yard start={first && YARD.includes(first) ? (first as YardPhase) : null} onSection={enter} onDone={() => setPlace('party')} setProgress={setProgress} />
  return <Party start={first === 'party' ? 'party' : null} onSection={enter} onDone={onDone} setProgress={setProgress} />
}
