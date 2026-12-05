// 🍵 The Tea Hill (Hangzhou, Dragon Well green tea): "Nai Nai's birthday tea". Last year Bao Bao made her grandma's
// birthday tea herself, from grass, in a rain boot; this year she wants real tea, and Po Po the pangolin makes it the
// old way, all by hand. A film tells the story (Film.tsx), then she picks the tips (Hill.tsx). Still to come, in
// lines.ts already: tossing the leaves on a bamboo tray, roasting them in a wok, hiding it all when Nai Nai comes up
// the hill early, pouring, and the tea party. It stands where the Magic Brush was (2026-12).
import { useEffect, useState } from 'react'
import { useSections } from '../../../../kit/sections'
import type { ActivityProps } from '../../Place'
import { TeaFilm } from './Film'
import { Hill } from './Hill'
import SECTIONS from './sections'

export function TeaHill({ onDone, setProgress }: ActivityProps) {
  const { start, enter } = useSections(SECTIONS)
  const [story, setStory] = useState(!start || start === 'story')
  useEffect(() => {
    if (story) enter('story')
  }, [])
  if (story) return <TeaFilm onDone={() => setStory(false)} />
  return <Hill start={start === 'story' ? null : start} onSection={enter} onDone={onDone} setProgress={setProgress} />
}
