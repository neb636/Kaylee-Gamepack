// A drawn country's live tile on the home screen (home/LiveMap.tsx): the hub's own map and pins, laid out as big as on an
// iPad and scaled down to the tile, so the clouds drift, the friends move and the pins bob just as they do inside.
import { useEffect, useRef, type ReactNode } from 'react'
import { useElementSize, useTimers } from '../../sdk'
import { cutOf } from '../home/cut'
import type { HomeMapProps, ActivityInfo } from '../types'
import { MapPin } from './MapPin'

/** The map's white rim and a little more, left out of the tile (px). */
const RIM = 7
/** The pins have popped in (ms). */
const SETTLED = 900

interface Props extends HomeMapProps {
  /** The map's width over its height, and how wide the hub draws it in a 1200 x 800 window (px). */
  ratio: number
  width: number
  /** The map's own picture: nothing shows until it is there. */
  picture: string
  /** What's in a place's pin. */
  pin: (activity: ActivityInfo, done: boolean) => ReactNode
  /** The map. */
  children: ReactNode
}

export function DrawnHomeMap(props: Props) {
  const box = useRef<HTMLDivElement>(null)
  const size = useElementSize(box)
  const height = props.width / props.ratio
  const cut = cutOf(props.meta.id, props.width - 2 * RIM, height - 2 * RIM)
  const scale = size.width / cut.width
  return (
    <div ref={box} style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      {props.on && scale > 0 && (
        <div style={{ position: 'absolute', left: 0, top: 0, width: props.width, height, containerType: 'size', transformOrigin: '0 0', transform: `scale(${scale}) translate(${-cut.left - RIM}px, ${-cut.top - RIM}px)` }}>
          <Map {...props} />
        </div>
      )}
    </div>
  )
}

/** Only there while the tile is on screen, so nothing moves out of sight. */
function Map({ meta, stamps, picture, pin, onShown, children }: Props) {
  const timers = useTimers()
  const shown = useRef(onShown)
  shown.current = onShown
  useEffect(() => {
    let gone = false
    const image = new Image()
    image.src = picture
    const settled = new Promise<void>((done) => void timers.later(done, SETTLED))
    // (A picture that won't load leaves the still one in place.)
    void Promise.all([image.decode(), settled]).then(
      () => gone || shown.current(true),
      () => {},
    )
    return () => {
      gone = true
      shown.current(false)
    }
  }, [picture, timers])
  return (
    <>
      {children}
      {meta.activities.map((a, i) => (
        <MapPin key={a.id} label={a.name} x={a.pos.x} y={a.pos.y} index={i} done={stamps.includes(a.id)} onTap={() => {}}>
          {pin(a, stamps.includes(a.id))}
        </MapPin>
      ))}
    </>
  )
}
