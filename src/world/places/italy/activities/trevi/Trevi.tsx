// ⛲ The Trevi Fountain (Rome). The fountain is dry! The Romans carried water from a spring in the hills to Rome over
// a water bridge (an aqueduct), and it still fills the Trevi Fountain about 2,000 years later. Here she is the one who
// brings it. One verb all the way: her finger leads the water (Lead.tsx).
//   1. The hill: knock the rock off the spring, then lead the water down, past whoever is thirsty.
//   2. The valley: lead it across and stone arches rise under it. Let go and it's a waterfall.
//   3. Rome: down the streets to Cesare's tub, Gino's bath, the lemon tree and the fountain's pipe.
//   4. The fountain fills; she tosses coins (the side verb), Lupa wishes she could sing (Fountain.tsx).
// Water only flows downhill: she feels it, because the water won't follow her finger up.
import { useEffect, useState } from 'react'
import { useSections } from '../../../../kit/sections'
import { StoryBeat } from '../../../../kit/StoryBeat'
import { L } from '../../lines'
import type { ActivityProps } from '../../Place'
import { Lupa } from '../../puppets/Lupa'
import { useWord, WordCard } from '../../WordCard'
import { Fountain } from './Fountain'
import { DryFountain } from './FountainScene'
import { Lead } from './Lead'
import SECTIONS from './sections'

const T = L.trevi
/** Stars: the spring, the hill, half the bridge, the bridge, Rome, the fountain, two coins. */
const TOTAL = 8
type SectionId = (typeof SECTIONS.sections)[number]['id']
/** Stars already earned when each section begins (a deep link starts with these). */
const STARS_AT: Record<SectionId, number> = { story: 0, spring: 0, hill: 1, valley: 2, rome: 4, fountain: 5 }

export function Trevi({ onDone, setProgress }: ActivityProps) {
  const { start, enter } = useSections(SECTIONS)
  const [scene, setScene] = useState<SectionId>(start ?? 'story')
  const [done, setDone] = useState(() => STARS_AT[start ?? 'story'])
  const [word, showWord] = useWord()
  useEffect(() => setProgress(done, TOTAL), [done])
  useEffect(() => enter(scene), [scene])
  const star = () => setDone((n) => Math.min(TOTAL, n + 1))

  return (
    <>
      {scene === 'story' && <StoryBeat lines={[T.dry, T.where]} friend={<Lupa height="100%" />} scene={<DryFountain />} onDone={() => setScene('spring')} />}
      {(scene === 'spring' || scene === 'hill') && <Lead key="hill" level="hill" sealed={start !== 'hill'} onStar={star} onOpen={() => setScene('hill')} onDone={() => setScene('valley')} showWord={showWord} />}
      {scene === 'valley' && <Lead key="valley" level="valley" onStar={star} onDone={() => setScene('rome')} showWord={showWord} />}
      {scene === 'rome' && <Lead key="rome" level="rome" onStar={star} onDone={() => setScene('fountain')} showWord={showWord} />}
      {scene === 'fountain' && <Fountain onStar={star} showWord={showWord} onDone={onDone} />}
      <WordCard word={word} />
    </>
  )
}
