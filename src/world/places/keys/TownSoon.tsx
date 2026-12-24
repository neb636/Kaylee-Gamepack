// The finale is a trip to town (the map, the taxi, the shop), and it isn't built yet: a "soon" card.
import { useEffect } from 'react'
import { BigButton, say, sounds } from '../../../sdk'
import { useSections } from '../../kit/sections'
import SOON_SECTIONS from './activities/Party.sections'
import { L } from './lines'

export function TownSoon({ onHouse }: { onHouse: () => void }) {
  const { enter } = useSections(SOON_SECTIONS)
  useEffect(() => {
    enter('soon')
    sounds.sparkle()
    void say(L.soon)
  }, [enter])
  return (
    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(#BFE9F5, #FFE4EE)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 'min(24px, 4vh)', padding: 'var(--top-clear) 20px calc(var(--safe-bottom) + 28px)' }}>
      <div style={{ fontSize: 'clamp(64px, min(16vw, 16vh), 140px)' }}>🚕🏖️🚧</div>
      <div style={{ background: '#fff', borderRadius: 'var(--radius)', padding: '14px 28px', boxShadow: 'var(--shadow)', fontSize: 'clamp(22px, min(4vw, 5vh), 38px)', fontWeight: 600, textAlign: 'center', maxWidth: 640 }}>The town is still being built!</div>
      <BigButton onClick={onHouse} ariaLabel="Back to the beach house">
        🏖️ ▶
      </BigButton>
    </div>
  )
}
