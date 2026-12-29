import { useEffect, useState } from 'react'
import { useTimers } from '../../../../sdk'
import { EXPRESSIONS } from '../../../engine3d/characters/expressions'
import { Button, Chip, Icon, Section, Slider } from '../../../labs/ui'
import type { LabApi } from './api'

const title = (name: string) => name[0].toUpperCase() + name.slice(1)

/** The same portraits as the buttons, at print size, in a single shareable image. */
async function download(photos: string[], id: string, name: string) {
  const canvas = document.createElement('canvas')
  canvas.width = 1040
  canvas.height = 100 + Math.ceil(photos.length / 3) * 382
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#fff8f4'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = '#412d4a'
  ctx.font = '600 36px Fredoka, sans-serif'
  ctx.fillText(name, 26, 58)
  ctx.textAlign = 'right'
  ctx.fillStyle = '#875679'
  ctx.font = '500 26px Fredoka, sans-serif'
  ctx.fillText('Expression sheet', 1014, 56)
  ctx.fillStyle = '#412d4a'
  ctx.textAlign = 'center'
  await Promise.all(photos.map(async (src, i) => {
    const img = new Image()
    img.src = src
    await img.decode()
    const x = 20 + (i % 3) * 340
    const y = 86 + Math.floor(i / 3) * 382
    ctx.save()
    ctx.beginPath()
    ctx.roundRect(x, y, 320, 320, 28)
    ctx.clip()
    ctx.drawImage(img, x, y)
    ctx.restore()
    ctx.fillText(title(EXPRESSIONS[i]), x + 160, y + 354)
  }))
  const a = document.createElement('a')
  a.href = canvas.toDataURL('image/png')
  a.download = id + '-expressions.png'
  a.click()
}

export function ExpressionSheet({ lab }: { lab: LabApi }) {
  const { studio, entry, view, set } = lab
  const [photos, setPhotos] = useState<string[]>([])
  const [playing, play] = useState(false)
  const timers = useTimers()
  const supported = entry.kind !== 'critter' || !!entry.toyFace
  useEffect(() => {
    if (!supported) return
    // View3D may still be loading the studio on a direct link. Wait for its first frame.
    let frame: number
    const capture = () => {
      if (!studio.current) frame = requestAnimationFrame(capture)
      else setPhotos(studio.current.expressionSheet(entry, view.eye))
    }
    frame = requestAnimationFrame(capture)
    return () => cancelAnimationFrame(frame)
  }, [studio, entry, supported, view.eye, view.bg])
  useEffect(() => {
    if (!playing) return
    const next = (EXPRESSIONS.indexOf(view.expression) + 1) % EXPRESSIONS.length
    const id = timers.later(() => set({ expression: EXPRESSIONS[next] }), view.slow ? 2300 : 1250)
    return () => timers.cancel(id)
  }, [timers, playing, view.expression, view.slow, set])

  const closeUp = view.shot === 'body' ? { shot: 'face' as const, zoom: 1.35 } : {}
  return (
    <Section title="Expression sheet" aside={supported && <span className="cl-sub">{view.ids.length > 1 ? 'Shared across the lineup' : entry.name}</span>}>
      {supported ? (
        <>
          <div className="cl-tiles cl-faces">
            {EXPRESSIONS.map((expression, i) => (
              <button key={expression} className="cl-tile" aria-pressed={expression === view.expression} onClick={() => {
                play(false)
                set({ expression, feeling: null, ...closeUp })
              }}>
                {photos[i] && <img src={photos[i]} alt="" />}
                <small>{title(expression)}</small>
              </button>
            ))}
          </div>
          <Slider label="Strength" min={0} max={1} step={0.05} value={view.strength} onChange={(strength) => set({ strength })} />
          <div className="cl-chips">
            <Button primary onClick={() => { play(!playing); set({ feeling: null, ...closeUp }) }}>
              <Icon name={playing ? 'pause' : 'play'} size={14} /> {playing ? 'Pause' : 'Play all'}
            </Button>
            <Button disabled={!photos.length} onClick={() => void download(photos, entry.id, entry.name)}>
              <Icon name="download" size={14} /> Sheet PNG
            </Button>
          </div>
          <p className="cl-sub">Choose a face, then try a line or an action. The sheet shows each expression at full strength.</p>
        </>
      ) : (
        <>
          <p>{entry.name} has a custom face. Try the sheet on a friend with shared eyes.</p>
          <div className="cl-chips">
            <Chip onClick={() => lab.select('patient-puppy')}>Puppy</Chip>
            <Chip onClick={() => lab.select('fire-dancer-1')}>Tuk</Chip>
          </div>
        </>
      )}
    </Section>
  )
}
