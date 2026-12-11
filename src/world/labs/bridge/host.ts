// The lab's side of DimSum (.dimsum/extensions/lab/): when the lab is shown inside DimSum, this connects over the page
// bridge (page-bridge.ts, DimSum's own client, copied in) and tells the extension where the lab is, so a reload or a
// restart opens it there again. Deployed (Pages, the iPad) there's no DimSum: `connect()` gives up after 300 ms and the
// lab works exactly as it always has.
//
// Lab chunks only: LabBar is its one caller, so the kid routes never load this or wait on it. It connects lazily, on the
// first lab mount, never at app start.
import { useEffect, useRef, useSyncExternalStore } from 'react'
import { connect, type Bridge, type BridgeContext } from './page-bridge'
import { COMPOSER, LAB_METHODS, PAGE_METHODS, isLabPath, pngName, type LabHere, type LabTabId, type SavedNote, type SavePngResult } from './protocol'

export type LabHostState =
  /** Not asked yet, or still waiting for DimSum's answer. */
  | { status: 'idle' | 'connecting' }
  /** Shown inside DimSum. */
  | { status: 'framed'; context: BridgeContext }
  /** Opened plainly (a browser tab, the deployed lab, the iPad). */
  | { status: 'plain' }

let state: LabHostState = { status: 'idle' }
let bridge: Bridge | undefined
let started: Promise<Bridge | undefined> | undefined
const listeners = new Set<() => void>()
const set = (next: LabHostState) => {
  state = next
  listeners.forEach((l) => l())
}

/** Connects once (the first call), and resolves with the bridge, or undefined when the page isn't inside DimSum. */
export function labHost(): Promise<Bridge | undefined> {
  started ??= (async () => {
    set({ status: 'connecting' })
    const b = await connectPatiently()
    if (!b) {
      set({ status: 'plain' })
      return undefined
    }
    bridge = b
    set({ status: 'framed', context: b.context })
    b.onContextChanged((context) => set({ status: 'framed', context }))
    b.handle(PAGE_METHODS.navigate, (params) => navigate(params))
    b.handle(PAGE_METHODS.saved, (note) => {
      if (note && typeof note === 'object') savedListeners.forEach((l) => l(note as SavedNote))
    })
    followLocation(b)
    return b
  })()
  return started
}

/**
 * `connect()` answers undefined at once in a page that isn't framed (Pages, the iPad, a browser tab), so only a framed
 * lab ever waits here, and nothing waits on it. Framed, the 300 ms default is too short while the frame's thread is
 * busy loading a lab chunk: the timer can run before DimSum's answer (seen on a cold Vite start in WebKit). So it asks
 * again with longer waits; each hello replaces DimSum's previous connection.
 */
async function connectPatiently(): Promise<Bridge | undefined> {
  for (const timeout of [1000, 2500, 5000]) {
    const b = await connect({ timeout, client: { name: 'kaylee-lab', version: '1' } }).catch(() => undefined)
    if (b || window.parent === window) return b
  }
  return undefined
}

/** Where the lab stands with DimSum. Mounting it is what starts the connection. */
export function useLabHost(): LabHostState {
  useEffect(() => void labHost(), [])
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => state,
  )
}

/** Calls the extension's `method` when framed; does nothing otherwise. A refused call is logged, never thrown at the lab. */
export function callLab<T = unknown>(method: string, params?: unknown): Promise<T | undefined> {
  if (!bridge || !bridge.methods.includes(method)) return Promise.resolve(undefined)
  return bridge.call<T>(method, params).catch((error: unknown) => {
    console.warn(`Lab bridge: ${method} failed:`, error)
    return undefined
  })
}

/** Whether the extension offers `method` to this page (never when the lab isn't inside DimSum). */
export const offers = (method: string) => Boolean(bridge?.methods.includes(method))

/** Calls the extension's `method`, and throws what it answers wrong (a refused save is the caller's to show). */
export function callLabOrThrow<T>(method: string, params?: unknown): Promise<T> {
  if (!bridge || !bridge.methods.includes(method)) return Promise.reject(new Error('Only inside DimSum'))
  return bridge.call<T>(method, params)
}

/** A picture to go with an Ask (M5): the lab's own PNG (`attach`), or the frame as it's shown (`capture`). */
export interface AskPicture {
  capture?: boolean
  attach?: { name: string; data: Uint8Array }
}

/**
 * "Ask agent": adds `text` to the lab agent's prompt (below whatever is there) and puts the cursor in it. It never
 * sends: the person reads it, adds to it, and presses Send. Where the lab is goes along, so the `lab` chip on that
 * prompt is up to date, and a folded agent pane opens (`lab.ask`, M4). A picture goes along too when given (M5); with
 * no words, only the picture is attached (Export's Attach).
 */
export async function askAgent(text: string, picture: AskPicture = {}): Promise<void> {
  if (bridge && offers(LAB_METHODS.ask)) {
    const here = hereNow()
    const attach = picture.attach && { name: pngName(picture.attach.name), data: picture.attach.data }
    await bridge.call(LAB_METHODS.ask, { text, ...(isLabPath(here.path) ? { here } : {}), ...(picture.capture ? { capture: true } : {}), ...(attach ? { attach } : {}) })
    return
  }
  if (!bridge || !offers(COMPOSER.setDraft)) throw new Error('Only inside DimSum')
  await sendHere?.()
  await bridge.call(COMPOSER.setDraft, { text, mode: 'append' })
  if (offers(COMPOSER.focus)) await bridge.call(COMPOSER.focus, {}).catch(() => undefined)
}

/** A PNG into the worktree's qa-output/lab/<name>.png (M5): the lab's Save inside DimSum. Answers the path. */
export async function savePng(name: string, data: Uint8Array): Promise<string> {
  const result = await callLabOrThrow<SavePngResult>(LAB_METHODS.savePng, { name: pngName(name), data })
  if ('error' in result) throw new Error(result.error)
  return result.path
}

/** A data: URL's bytes (a canvas's toDataURL). */
export function dataUrlBytes(url: string): Uint8Array {
  const bin = atob(url.slice(url.indexOf(',') + 1))
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

/** The source file of what the lab shows, for the agent's `lab` chip (the character lab sets it as you pick someone). */
let hereFile: string | undefined
export function setHereFile(file: string | undefined): void {
  if (file === hereFile) return
  hereFile = file
  void sendHere?.(true)
}

/** The extension's `lab.show` (an agent showing the person something): another lab link, in place when it can be. */
function navigate(params: unknown): { ok: boolean } {
  const path = (params as { path?: unknown } | null)?.path
  if (!isLabPath(path)) return { ok: false }
  const url = new URL(path, location.href)
  if (url.origin !== location.origin) return { ok: false }
  // Same page, another hash: the router follows without a reload.
  if (url.pathname === location.pathname && url.search === location.search) location.hash = url.hash
  else location.assign(url.href)
  return { ok: true }
}

const savedListeners = new Set<(note: SavedNote) => void>()
/**
 * A save that waited for the agent's turn to end went in (`lab.saved`): its result, for the lab that made it. The
 * listener may change every render; the subscription doesn't.
 */
export function useLabSaved(listener: (note: SavedNote) => void): void {
  const latest = useRef(listener)
  latest.current = listener
  useEffect(() => {
    const l = (note: SavedNote) => latest.current(note)
    savedListeners.add(l)
    return () => void savedListeners.delete(l)
  }, [])
}

/** Whether the extension lets the page hear `event`: named, by a family (`task.*`) or for some files (`files.changed:<glob>`). */
const allows = (events: string[], event: string) =>
  events.some((e) => e === event || e.startsWith(`${event}:`) || (e.endsWith('.*') && event.startsWith(e.slice(0, -1))))

/**
 * Hears one of DimSum's events (`task.finished`, `files.changed`...) while the lab is inside DimSum and the extension lets
 * the page hear it. The listener may change every render; the subscription doesn't.
 */
export function useLabEvent<T = unknown>(event: string, listener: (data: T) => void): void {
  const framed = useLabHost().status === 'framed'
  const latest = useRef(listener)
  latest.current = listener
  useEffect(() => {
    if (!framed || !bridge || !allows(bridge.events, event)) return undefined
    return bridge.on(event, (data) => latest.current(data as T))
  }, [framed, event])
}

/** Sends `lab.here` now (not after the address bar settles), once following the location has started (`force`: even
 *  at the same address, because what it says about it changed). */
let sendHere: ((force?: boolean) => Promise<void>) | undefined

/** The lab tab a link opens, if it's a lab link at all (World.tsx decides the same from the route). */
export function tabOf(hash: string): LabTabId | undefined {
  const [path, query = ''] = hash.replace(/^#/, '').split('?')
  const [, first, second] = path.split('/')
  if (first !== 'world') return undefined
  if (second === 'characters' || second === 'dialogue') return second
  const params = new URLSearchParams(query)
  if (second && second !== 'lab' && params.has('cam')) return 'camera'
  if (params.has('feel')) return 'feel'
  return undefined
}

const LABEL: Record<LabTabId, string> = { characters: 'Characters', camera: 'Camera', feel: 'Feel', dialogue: 'Dialogue' }

/** `lab.here` for the address bar as it is now. */
export function hereNow(loc: Pick<Location, 'pathname' | 'search' | 'hash'> = location): LabHere {
  const path = `${loc.pathname}${loc.search}${loc.hash}`
  const tab = tabOf(loc.hash)
  const [route] = loc.hash.replace(/^#\/world\/?/, '').split('?')
  const where = tab === 'characters' || tab === 'dialogue' ? route.split('/').slice(1).join('/') : route
  const label = tab ? (where ? `${LABEL[tab]} · ${decodeSafe(where)}` : LABEL[tab]) : where ? decodeSafe(where) : 'World map'
  return { path, ...(tab ? { tab } : {}), label, ...(hereFile && tab === 'characters' ? { file: hereFile } : {}) }
}

const decodeSafe = (s: string) => {
  try {
    return decodeURIComponent(s)
  } catch {
    return s
  }
}

/** How long the address bar must sit still before `lab.here` goes: a game writes its state with replaceState as she plays. */
const SETTLE_MS = 250

/**
 * Tells the extension where the lab is whenever the address changes. The labs and the games write the URL with
 * `history.replaceState` (no hashchange fires), so both history methods are wrapped too.
 */
function followLocation(b: Bridge) {
  if (!b.methods.includes(LAB_METHODS.here)) return
  let last = ''
  let timer: ReturnType<typeof setTimeout> | undefined
  const send = async (force = false) => {
    if (timer !== undefined) clearTimeout(timer)
    timer = undefined
    const here = hereNow()
    if ((here.path === last && !force) || !isLabPath(here.path)) return
    last = here.path
    await callLab(LAB_METHODS.here, here)
  }
  sendHere = send
  const schedule = () => {
    if (timer !== undefined) clearTimeout(timer)
    timer = setTimeout(() => void send(), SETTLE_MS)
  }
  for (const name of ['pushState', 'replaceState'] as const) {
    const original = history[name]
    history[name] = function (this: History, ...args: Parameters<History['pushState']>) {
      original.apply(this, args)
      schedule()
    }
  }
  window.addEventListener('hashchange', schedule)
  window.addEventListener('popstate', schedule)
  schedule()
}
