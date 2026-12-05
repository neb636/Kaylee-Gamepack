// ❄️ The Ice Castle (Harbin): the Amur tiger is cold and wants an ice castle for the festival. She stacks ice blocks
// off a sled into towers (three sleds: blocks and the door, then windows and pointy tops, then more blocks and a star), night falls and she lights
// the ice from inside, a colour a tap. The payoff: the whole castle glows, fireworks go up and the far city lights up
// too. It took the Bullet Train's place (2026-12).
import { useEffect, useState } from 'react'
import { useSections } from '../../../../kit/sections'
import { StoryBeat } from '../../../../kit/StoryBeat'
import { L } from '../../lines'
import { Tiger } from '../../puppets/Tiger'
import type { ActivityProps } from '../../Place'
import { IceScene } from './Scene'
import SECTIONS from './sections'
import { Yard } from './Yard'

export function IceCastle({ onDone, setProgress }: ActivityProps) {
  const { start, enter } = useSections(SECTIONS)
  const [story, setStory] = useState(!start || start === 'story')
  useEffect(() => {
    if (story) enter('story')
  }, [])
  if (story) return <StoryBeat lines={L.ice.arrive} friend={<Tiger height="100%" />} scene={<IceScene still />} onDone={() => setStory(false)} />
  return <Yard start={start === 'story' ? null : start} onSection={enter} onDone={onDone} setProgress={setProgress} />
}
