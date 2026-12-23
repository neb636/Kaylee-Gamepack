import { forwardRef, useId } from 'react'
import { bell, setT, usePuppet, type PuppetHandle } from '../../../../../../../sdk'
import type { CousinId } from '../list'
import pivots from './cousins/pivots.json'

export const TINT = { bb: '#f4a3b5', gan: '#9cc3e6', ken: '#9ad3bd' }

// The cousins as they are in the house, shot in loose layers in the home screen's studio (scripts/table-art.mjs).
const pictures = import.meta.glob<string>('./cousins/*.webp', { eager: true, import: 'default', query: '?no-inline' })
const FACES = ['rest', 'half', 'open', 'blink', 'happy'] as const
type Face = (typeof FACES)[number]

/** The pictures are 300 square, their head's middle in the middle. The viewBox is the seat's circle, 200 across. */
const LEFT = -50, TOP = -74

// They sit behind their round seat: below its middle they stay inside it, and above it a horn, an ear or a waving
// hand reaches out. The head turns on the neck and the arm on the shoulder; the faces change like a flip book, over
// the resting one, so there's a head while a picture is still loading.
export const Friend = forwardRef<PuppetHandle, { who: CousinId; className?: string }>(function Friend({ who, className }, ref) {
  const id = useId()
  const [nx, ny] = [pivots[who].neck[0] + LEFT, pivots[who].neck[1] + TOP]
  const [sx, sy] = [pivots[who].shoulder[0] + LEFT, pivots[who].shoulder[1] + TOP]
  const { svg, part } = usePuppet<'body' | 'head' | 'arm' | Face>(ref, {
    voice: who + 'play', eyes: [100, 84], actions: { wave: 1.1, cheer: 1.3, roll: .67, ride: .82, snooze: 1.2 },
    frame: (f, p) => {
      const beat = bell(f.p)
      const act = f.action
      const up = act === 'wave' || act === 'cheer' ? Math.min(1, beat * 1.7) : 0
      const roll = act === 'roll' ? beat : 0
      const nap = act === 'snooze' ? Math.min(1, beat * 2) : 0
      const slide = act === 'ride' ? beat * Math.sin(f.p * Math.PI * 2) : 0
      const hop = act === 'cheer' ? 9 * Math.abs(Math.sin(f.p * Math.PI * 3)) : 0
      const breath = Math.sin(f.t * 2.2)
      const tilt = breath * .8 + f.look.x * 3 + up * 5 + roll * 8 + nap * 12 + slide * 14
      setT(p.body, `translate(0 ${.7 * breath - hop + roll * 3})`)
      setT(p.head, `translate(${f.look.x * 1.6} ${f.look.y * 1.2 + .5 * breath + roll * 3 + nap * 5 - 2 * f.mouth}) rotate(${tilt} ${nx} ${ny})`)
      setT(p.arm, `rotate(${-up * (128 + 16 * Math.sin(f.p * Math.PI * 6)) - f.mouth * 12 - roll * 52} ${sx} ${sy})`)
      const face: Face = nap > .3 ? 'blink'
        : act === 'cheer' || act === 'ride' ? 'happy'
        : f.mouth > .5 ? 'open' : f.mouth > .12 || up > .3 ? 'half'
        : f.blink < .5 ? 'blink' : 'rest'
      for (const name of FACES) p[name]?.setAttribute('opacity', name === face || name === 'rest' ? '1' : '0')
    },
  })
  const layer = (name: string) => ({ href: pictures[`./cousins/${who}-${name}.webp`], x: LEFT, y: TOP, width: 300, height: 300 })
  return <svg ref={svg} className={className} viewBox="0 0 200 200" overflow="visible" aria-hidden="true">
    <clipPath id={id}><path d="M-80 -90H280V100H200A100 100 0 0 1 0 100H-80Z"/></clipPath>
    <g clipPath={`url(#${id})`}>
      <g ref={part('body')}>
        <g ref={part('arm')}><image {...layer('arm')}/></g>
        <image {...layer('body')}/>
        <g ref={part('head')}>
          {FACES.map(name => <image key={name} ref={part(name)} opacity={name === 'rest' ? 1 : 0} {...layer(name)}/>)}
        </g>
      </g>
    </g>
  </svg>
})
