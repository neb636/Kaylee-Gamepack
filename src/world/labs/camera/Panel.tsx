// The camera lab's side panel: which scene, which screen, the camera itself (nudge the game's camera or lock your own),
// freeze and orbit, the guides, what the camera is doing now, and the hand-off (a link, a note for an agent, a PNG).
// Inside DimSum (M5): "Ask agent" puts the note in the lab agent's prompt with a picture of the lab as shown, and the PNG
// is saved into the worktree's qa-output/lab or attached to that prompt instead of downloaded.
import { shareLab } from '../share'
import { askAgent, dataUrlBytes, offers, savePng, useLabHost } from '../bridge/host'
import { COMPOSER, LAB_METHODS, isSolo } from '../bridge/protocol'
import { useEffect, useState } from 'react'
import type { Vector3 } from 'three'
import { worldLink } from '../../../router'
import { ScenePicker } from '../ScenePicker'
import { camLab } from '../../engine3d/camLab'
import { cinemaOn } from '../../engine3d/cinema'
import { TUNE } from '../../engine3d/tune'
import { Button, Chip, Field, Icon, IconButton, PanelHead, Section, Segmented, Sheet, Slider, Toggle, type LabLayout, type Snap } from '../ui'
import { camParams, FRAMES, STATE_KEYS, frameById, freshCamera, GUIDES, untouched, withoutCam, type CamView } from './link'

export interface PanelProps {
  place: string
  view: CamView
  set: (patch: Partial<CamView>) => void
  /** Showing the game's own camera for a moment (A/B). */
  ab: boolean
  setAb: (on: boolean) => void
  orbit: boolean
  setOrbit: (on: boolean) => void
  frozen: boolean
  onHide: () => void
  toast: (text: string) => void
  /** The real screen size the game is laid out at now. */
  screen: { w: number; h: number }
  /** Beside the game, or a sheet under it (a phone): how far up the sheet is. */
  layout: LabLayout
  snap: Snap
  setSnap: (to: Snap) => void
}

const f = (n: number, d = 2) => String(+n.toFixed(d))
const v3 = (v: Vector3) => `(${f(v.x)}, ${f(v.y)}, ${f(v.z)})`
const signed = (n: number, d = 1) => `${n > 0 ? '+' : ''}${f(n, d)}`

export function CamPanel({ place, view, set, ab, setAb, orbit, setOrbit, frozen, onHide, toast, screen, layout, snap, setSnap }: PanelProps) {
  // The readout follows the game a few times a second.
  const [, tick] = useState(0)
  useEffect(() => {
    const id = setInterval(() => tick((n) => n + 1), 250)
    return () => clearInterval(id)
  }, [])

  const world = camLab.world
  const shot = world?.rig.shot ?? null
  const framed = world?.rig.framed() ?? null
  const gameLens = world?.rig.fov ?? TUNE.fov
  const here = window.__kayleeSection
  const state = (() => {
    const qa = world?.qa() ?? {}
    return STATE_KEYS.filter((k) => ['string', 'number', 'boolean'].includes(typeof qa[k])).map((k) => `${k} ${qa[k]}`)
  })()
  const frame = frameById(view.frame)
  const tall = screen.w < screen.h
  const reach = Math.max(1, Math.ceil(Math.max(shot?.half.x ?? 1, shot?.half.y ?? 1, shot?.half.z ?? 1) * 2))

  // Another scene starts from the game's own camera, so what you change is only ever this scene's. (The lab reads the
  // new link's camera.)
  const open = (act: string, sec: string | undefined) => {
    location.hash = worldLink(place, act, sec, camParams(freshCamera(view)))
  }

  const setMode = (mode: CamView['mode']) => {
    if (mode === view.mode) return
    // Keep the camera where it is: nudges become the angles they add up to, and back.
    const g = shot ?? { yaw: 0, pitch: 0 }
    if (mode === 'lock') set({ mode, yaw: g.yaw + view.yaw, pitch: g.pitch + view.pitch })
    else set({ mode, yaw: view.yaw - g.yaw, pitch: view.pitch - g.pitch })
  }

  const reset = () => set(freshCamera(view))

  // The cinema camera (engine3d/cinema.ts): ?cine=1 in the address bar, read by the world every frame, so it's live.
  const cine = cinemaOn()
  const setCine = (on: boolean) => {
    const [path, query = ''] = location.hash.split('?')
    const q = new URLSearchParams(query)
    if (on) q.set('cine', '1')
    else q.delete('cine')
    const qs = q.toString().replace(/%2C/g, ',')
    history.replaceState(history.state, '', qs ? `${path}?${qs}` : path)
    tick((n) => n + 1)
  }

  const copy = (text: string, label: string) => {
    void shareLab(text, label).then(toast, error => toast(String(error)))
  }

  const forAgent = () => {
    if (!shot || !framed) return ''
    const link = `${location.origin}${location.pathname}${location.hash}`
    const plain = withoutCam(location.hash)
    const z = view.zoom
    const lines = [
      `Camera for ${plain} on ${frame.id === 'fill' ? 'a' : 'the'} ${frame.id === 'fill' ? `${screen.w}×${screen.h} window` : frame.label} (${tall ? 'tall' : 'wide'} screen)${state.length ? `, ${state.join(', ')}` : ''}`,
      `Game's shot: center ${v3(shot.center)} · half ${v3(shot.half)} · yaw ${f(shot.yaw, 1)} · pitch ${f(shot.pitch, 1)} · lens ${f(gameLens, 1)}${shot.minDist !== undefined ? ` · minDist ${f(shot.minDist)}` : ''}${shot.follow ? ' · follow' : ''}`,
      untouched(view)
        ? 'Change: none (the game’s own camera)'
        : `Change (${view.mode}): ${[
            view.mode === 'lock' ? `yaw ${f(view.yaw, 1)}` : view.yaw && `yaw ${signed(view.yaw)}`,
            view.mode === 'lock' ? `pitch ${f(view.pitch, 1)}` : view.pitch && `pitch ${signed(view.pitch)}`,
            z !== 1 && `zoom ×${f(z)}`,
            view.fov && `lens ${f(view.fov, 1)}`,
            view.px && `pan right ${f(view.px)} m`,
            view.py && `pan up ${f(view.py)} m`,
          ]
            .filter(Boolean)
            .join(' · ')}`,
      `As code: { center: new Vector3(${f(framed.center.x)}, ${f(framed.center.y)}, ${f(framed.center.z)}), half: new Vector3(${f(shot.half.x * z)}, ${f(shot.half.y * z)}, ${f(shot.half.z * z)}), yaw: ${f(framed.yaw, 1)}, pitch: ${f(framed.pitch, 1)}${shot.minDist !== undefined ? `, minDist: ${f(shot.minDist * z)}` : ''}${shot.maxDist !== undefined ? `, maxDist: ${f(shot.maxDist * z)}` : ''}${shot.follow ? ', follow: true' : ''} }${view.fov ? ` and this.rig.fov = ${f(view.fov, 1)}` : ''}`,
      `(Zoom is baked in by scaling half and minDist: the same framing.) Lab link: ${link}`,
    ]
    return lines.join('\n')
  }

  const pngName = () => [here?.activity, here?.id, frame.id === 'fill' ? `${screen.w}x${screen.h}` : frame.id].filter(Boolean).join('-')
  const png = () => {
    const url = world?.snapshot()
    if (!url) return
    const a = document.createElement('a')
    a.href = url
    a.download = `${pngName()}.png`
    a.click()
    toast('PNG saved')
  }

  // Inside DimSum: Ask agent (the note, a picture of the lab, the `lab` chip), and the PNG into the worktree or onto the
  // agent's prompt.
  const framedHost = useLabHost().status === 'framed'
  const canAsk = framedHost && (offers(LAB_METHODS.ask) || offers(COMPOSER.setDraft))
  const canSave = framedHost && offers(LAB_METHODS.savePng)
  const failed = (what: string) => (error: unknown) => toast(`Couldn’t ${what}: ${error instanceof Error ? error.message : String(error)}`)
  const ask = () => {
    askAgent(forAgent(), { capture: true }).then(() => toast('In the agent’s prompt: add to it, then Send'), failed('reach the agent'))
  }
  const savePicture = () => {
    const url = world?.snapshot()
    if (url) savePng(pngName(), dataUrlBytes(url)).then((path) => toast(`Saved ${path}`), failed('save'))
  }
  const attachPicture = () => {
    const url = world?.snapshot()
    if (url) askAgent('', { attach: { name: pngName(), data: dataUrlBytes(url) } }).then(() => toast('Attached to the agent’s prompt'), failed('attach'))
  }

  const scene = (
    <>
        <ScenePicker place={place} open={open}>
          {state.length > 0 && <div className="cl-sub cm-mono">{state.join(' · ')}</div>}
        </ScenePicker>

        <Section title="Screen" aside={<span className="cl-sub">{`${screen.w} × ${screen.h} · ${tall ? 'tall' : 'wide'}`}</span>}>
          <div className="cm-frames">
            {FRAMES.map((fr) => (
              <Chip key={fr.id} aria-pressed={view.frame === fr.id} title={fr.label} onClick={() => set({ frame: fr.id })}>
                {fr.short}
              </Chip>
            ))}
          </div>
        </Section>
    </>
  )
  const camera = (
    <Section
      title="Camera"
      aside={
        <span style={{ display: 'flex', gap: 2 }}>
          <Chip className="cm-ab" aria-pressed={ab} title="Hold to see the game's own camera" onPointerDown={() => setAb(true)} onPointerUp={() => setAb(false)} onPointerLeave={() => setAb(false)}>
            A/B
          </Chip>
          <IconButton icon="rotate" label="Back to the game's camera" small onClick={reset} />
        </span>
      }
    >
      <Segmented
        value={view.mode}
        options={[
          { id: 'nudge', label: 'Nudge the game’s' },
          { id: 'lock', label: 'Lock my own' },
        ]}
        onChange={setMode}
      />
      <div className="cl-sub" style={{ margin: '6px 2px 4px' }}>
        {view.mode === 'nudge' ? 'Added to every shot the game picks, so each round still frames its own box.' : 'One angle for every shot; the game still picks what to look at.'}
      </div>
      {view.mode === 'nudge' ? (
        <>
          <Slider label="Yaw ±" value={view.yaw} min={-180} max={180} step={1} digits={0} onChange={(yaw) => set({ yaw })} />
          <Slider label="Pitch ±" value={view.pitch} min={-60} max={60} step={1} digits={0} onChange={(pitch) => set({ pitch })} />
        </>
      ) : (
        <>
          <Slider label="Yaw" value={view.yaw} min={-180} max={180} step={1} digits={0} onChange={(yaw) => set({ yaw })} />
          <Slider label="Pitch" value={view.pitch} min={-10} max={89} step={1} digits={0} onChange={(pitch) => set({ pitch })} />
        </>
      )}
      <Slider label="Zoom ×" value={view.zoom} min={0.3} max={3} step={0.01} onChange={(zoom) => set({ zoom })} />
      <Slider label="Lens °" value={view.fov || gameLens} min={15} max={80} step={1} digits={0} onChange={(fov) => set({ fov: fov === gameLens ? 0 : fov })} />
      <Slider label="Pan →" value={view.px} min={-reach} max={reach} step={reach / 200} onChange={(px) => set({ px })} />
      <Slider label="Pan ↑" value={view.py} min={-reach} max={reach} step={reach / 200} onChange={(py) => set({ py })} />
    </Section>
  )

  return (
    <Sheet layout={layout} snap={snap} onSnap={setSnap} label="Camera lab" className="cam-panel cm-panel" peek={84}>
      <PanelHead logo={<div className="cl-logo"><Icon name="shot" size={17} /></div>} title="Camera lab" sub={layout === 'sheet' ? (frame.id === 'fill' ? `This screen · ${screen.w} × ${screen.h}` : frame.label) : 'Find the best camera for this scene'}>
        {layout !== 'sheet' && <IconButton icon="panelR" label="Hide the panel" small onClick={onHide} />}
        {!isSolo() && <IconButton icon="x" label="Close the camera lab" small onClick={() => (location.hash = withoutCam(location.hash))} />}
      </PanelHead>
      <div className="cl-panel-scroll">
        {/* Under a sheet the sliders come first: they are what a thumb is there for. */}
        {layout === 'sheet' ? (
          <>
            {camera}
            {scene}
          </>
        ) : (
          <>
            {scene}
            {camera}
          </>
        )}

        <Section title="Cinema">
          <Field label="Cinema camera">
            <Toggle on={cine} onChange={setCine} label="Cinema camera" />
          </Field>
          <div className="cl-sub" style={{ marginTop: 4 }}>
            {cine
              ? world?.rig.cinema
                ? `Cutscene shots with letterbox bars: now “${String(world.qa().cine ?? '')}”. The sliders above wait until it hands back (the lens still works).`
                : 'On, but this scene has no cutscene shots yet (or it has handed back to the game’s camera).'
              : 'Film it like a game’s cutscene: cuts between moving shots, letterbox bars. Scenes that have one: the speedboat to Koh Samet.'}
          </div>
        </Section>

        <Section title="Hands">
          <Field label="Freeze the moment">
            <Toggle on={frozen} onChange={(on) => camLab.setFrozen(on)} label="Freeze the moment" />
          </Field>
          <Field label="Orbit by hand">
            <Toggle on={orbit} onChange={setOrbit} label="Orbit by hand" />
          </Field>
          <div className="cl-sub" style={{ marginTop: 4 }}>
            {orbit ? 'Drag to turn · shift-drag to pan · scroll or pinch to zoom. Turn it off to play again.' : 'Taps play the game. Scroll or pinch over it to zoom.'}
          </div>
        </Section>

        <Section title="Guides">
          <div className="cl-chips">
            {GUIDES.map((g) => (
              <Chip key={g.id} aria-pressed={view.guides.includes(g.id)} onClick={() => set({ guides: view.guides.includes(g.id) ? view.guides.filter((x) => x !== g.id) : [...view.guides, g.id] })}>
                {g.label}
              </Chip>
            ))}
          </div>
          <div className="cl-sub" style={{ marginTop: 6 }}>
            Box: what the game asks the camera to fit. Targets: tap areas in px, red under 64 or under the top bar.
          </div>
        </Section>

        <Section title="Now">
          {shot && framed ? (
            <div className="cl-kv cm-mono">
              <span>game</span>
              <span>{`yaw ${f(shot.yaw, 1)} · pitch ${f(shot.pitch, 1)} · lens ${f(gameLens, 0)}`}</span>
              <span>center</span>
              <span>{v3(shot.center)}</span>
              <span>half</span>
              <span>{v3(shot.half)}</span>
              <span>framed</span>
              <span>{`yaw ${f(framed.yaw, 1)} · pitch ${f(framed.pitch, 1)} · lens ${f(framed.fov, 0)}`}</span>
              <span>distance</span>
              <span>{`${f(framed.dist)} m`}</span>
            </div>
          ) : (
            <div className="cl-sub">No 3D scene on screen.</div>
          )}
        </Section>
      </div>
      <div className="cm-actions">
        <Button onClick={() => copy(`${location.origin}${location.pathname}${location.hash}`, 'Link')}>
          Copy link
        </Button>
        {canAsk ? (
          <Button primary disabled={!shot} onClick={ask} title="The camera note and a picture of the lab, into the lab agent's prompt (you press Send)">
            Ask agent
          </Button>
        ) : (
          <Button disabled={!shot} onClick={() => copy(forAgent(), 'Camera lab changes')}>
            Copy for agent
          </Button>
        )}
        {canSave ? (
          <>
            <Button disabled={!world} onClick={savePicture} title="A PNG of the game's view into qa-output/lab/">
              Save
            </Button>
            {canAsk && (
              <Button disabled={!world} onClick={attachPicture} title="The PNG onto the lab agent's prompt">
                Attach
              </Button>
            )}
          </>
        ) : (
          <IconButton icon="download" label="Save a PNG" onClick={png} disabled={!world} />
        )}
      </div>
    </Sheet>
  )
}
