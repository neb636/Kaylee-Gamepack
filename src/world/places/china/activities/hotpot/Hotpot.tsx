// 🍲 Hotpot Night (Chongqing). Hong meets her on the hill over the city at night; they ride the cable car across the
// river to Nai Nai's house and she lets them in (Arrival). Then the dinner (Table): she lights the fire, makes the two
// soups of a yuanyang pot (chilies in one side, mushrooms in the other), and cooks for the three friends, who each ask
// for something. The payoff is a toast with plum juice: "Gan bay!". Everything is drawn by hand; it took the place of
// the generated pictures and the spin-the-table game (2026-12).
import { useEffect, useState } from 'react'
import { useSections } from '../../../../kit/sections'
import { StoryBeat } from '../../../../kit/StoryBeat'
import { L } from '../../lines'
import { Hong } from '../../puppets/Hong'
import type { ActivityProps } from '../../Place'
import { Arrival } from './Arrival'
import { CityScene } from './City'
import SECTIONS from './sections'
import { Table, type Phase } from './Table'

type Step = 'story' | 'city' | 'door' | 'table'

export function Hotpot({ onDone, setProgress }: ActivityProps) {
  const { start, enter } = useSections(SECTIONS)
  const [step, setStep] = useState<Step>(!start || start === 'story' ? 'story' : start === 'city' || start === 'door' ? start : 'table')
  useEffect(() => {
    if (step !== 'table') enter(step)
  }, [step])
  if (step === 'story') return <StoryBeat lines={L.hotpot.arrive} friend={<Hong height="100%" />} scene={<CityScene still />} onDone={() => setStep('city')} />
  if (step === 'city' || step === 'door') return <Arrival at={step === 'door' ? 'door' : 'car'} onDone={() => setStep('table')} />
  const at = start && start !== 'story' && start !== 'city' && start !== 'door' ? (start as Phase) : null
  return <Table start={at} onSection={enter} onDone={onDone} setProgress={setProgress} />
}
