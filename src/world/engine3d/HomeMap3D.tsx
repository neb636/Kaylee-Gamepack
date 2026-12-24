// A 3D country's live tile on the home screen (home/LiveMap.tsx): a plain canvas that homeMaps.ts copies the map onto.
import { useEffect, useRef } from 'react'
import { cutOf } from '../home/cut'
import type { HomeMapProps } from '../types'
import { homeMap, VIEW, type HomeMapHandle, type MapMaker } from './homeMaps'

interface Props extends HomeMapProps {
  make: MapMaker
  /** The map's entrance, over before it shows (s). */
  settle?: number
}

export function HomeMap3D({ meta, on, onShown, make, settle = 0 }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const map = useRef<HomeMapHandle | null>(null)
  const shown = useRef(onShown)
  shown.current = onShown
  useEffect(() => {
    const m = homeMap(canvas.current!, make, cutOf(meta.id, VIEW.w, VIEW.h), settle, (yes) => shown.current(yes))
    map.current = m
    return () => m.dispose()
  }, [])
  useEffect(() => map.current?.show(on), [on])
  return <canvas ref={canvas} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
}
