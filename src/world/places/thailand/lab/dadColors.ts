// Dad's texture colors in the character lab, inside DimSum (M5): the draft in the Colors panel (Panels.tsx), its save
// into dad-colors.json and the recolor (`dad.texture`). The character lab owns one store for as long as it's open and
// feeds it the bridge's events (CharacterLab.tsx), so a save or a recolor that ends while the panel is closed (another
// tab, another character) still lands, and the panel shows the store when it opens again.
//
// Each color keeps the value its edit started from (`base`): a color you haven't touched follows the file (your save,
// the agent's edit, Undo), and one you have keeps its base, so a save is refused if the file changed under it.
import { useSyncExternalStore } from 'react'
import { callLabOrThrow } from '../../../labs/bridge/host'
import { DAD_COLORS_FILE, DAD_FAMILIES, LAB_METHODS, QUEUED_NOTE, isHexColor, isQueued, type DadColors, type Queued, type RunResult, type SaveColorsResult } from '../../../labs/bridge/protocol'

export type ColorsBusy = '' | 'saving' | 'waiting' | 'running'
export interface ColorsState {
  /** dad-colors.json as last read (null: not yet). */
  file: DadColors | null
  /** What the pickers show. */
  draft: DadColors
  /** What each color's edit started from (the file's value then). */
  base: DadColors
  busy: ColorsBusy
  note: string
}

const message = (error: unknown) => (error instanceof Error ? error.message : String(error))

/** dad-colors.json as it is now, from the dev server (not imported: a save would hot-update the panels). */
async function readDadColors(): Promise<DadColors> {
  const res = await fetch(`${import.meta.env.BASE_URL}${DAD_COLORS_FILE}?t=${Date.now()}`, { cache: 'no-store' })
  if (!res.ok) throw new Error(`${DAD_COLORS_FILE}: ${res.status}`)
  const json = (await res.json()) as Record<string, unknown>
  return Object.fromEntries(DAD_FAMILIES.flatMap((k) => (isHexColor(json[k]) ? [[k, json[k].toUpperCase()]] : [])))
}

/** The colors you changed (against what each started from). */
export const editedColors = (s: ColorsState) => DAD_FAMILIES.filter((k) => s.draft[k] !== undefined && s.draft[k] !== s.base[k])

export class DadColorsStore {
  private state: ColorsState = { file: null, draft: {}, base: {}, busy: '', note: '' }
  private listeners = new Set<() => void>()
  /** Recolor once the waiting save goes in. */
  private recolorAfter = false
  private reading: Promise<void> | null = null

  constructor(private toast: (text: string) => void) {}

  get = () => this.state
  subscribe = (l: () => void) => {
    this.listeners.add(l)
    return () => void this.listeners.delete(l)
  }
  private set(next: Partial<ColorsState>) {
    this.state = { ...this.state, ...next }
    for (const l of this.listeners) l()
  }

  /** Reads the file (once at a time); untouched colors follow it, and a color now equal to the file is in step again. */
  reread = (): Promise<void> => {
    this.reading ??= readDadColors()
      .then(
        (now) => {
          const { draft, base } = this.state
          const d: DadColors = {}
          const b: DadColors = {}
          for (const k of DAD_FAMILIES) {
            const touched = draft[k] !== undefined && draft[k] !== base[k]
            if (!touched || draft[k] === now[k]) {
              d[k] = touched ? draft[k] : now[k]
              b[k] = now[k]
            } else {
              d[k] = draft[k]
              b[k] = base[k]
            }
          }
          this.set({ file: now, draft: d, base: b })
        },
        (error: unknown) => this.set({ note: `Couldn’t read the colors: ${message(error)}` }),
      )
      .finally(() => {
        this.reading = null
      })
    return this.reading
  }

  pick(k: string, hex: string) {
    this.set({ draft: { ...this.state.draft, [k]: hex.toUpperCase() } })
  }
  /** Back to the file. */
  reset() {
    if (this.state.file) this.set({ draft: { ...this.state.file }, base: { ...this.state.file }, note: '' })
  }

  /** Save the colors you changed (then recolor), or only recolor. */
  save(thenRecolor: boolean) {
    const s = this.state
    if (s.busy) return
    const edited = editedColors(s)
    if (!edited.length) {
      if (thenRecolor) this.recolor()
      return
    }
    this.recolorAfter = thenRecolor
    this.set({ busy: 'saving', note: '' })
    const to = Object.fromEntries(edited.map((k) => [k, s.draft[k]]))
    const from = Object.fromEntries(edited.map((k) => [k, s.base[k]]))
    callLabOrThrow<SaveColorsResult | Queued>(LAB_METHODS.saveColors, { to, from }).then(
      (r) => (isQueued(r) ? this.set({ busy: 'waiting', note: `${QUEUED_NOTE}.` }) : this.saved(r)),
      (error: unknown) => {
        this.recolorAfter = false
        this.set({ busy: '', note: `Not saved: ${message(error)}` })
      },
    )
  }

  /** The answer to a save (now, or once the agent's turn ended: `lab.saved`). */
  saved(r: SaveColorsResult) {
    if (this.state.busy !== 'saving' && this.state.busy !== 'waiting') return
    if (!r.saved) {
      this.recolorAfter = false
      this.set({ busy: '', note: `Not saved: ${r.message}` })
      return
    }
    this.toast('Saved into dad-colors.json')
    void this.reread()
    if (this.recolorAfter) {
      this.recolorAfter = false
      this.recolor()
    } else this.set({ busy: '', note: 'Saved. Recolor to see him in them.' })
  }

  recolor() {
    this.set({ busy: 'running', note: 'Recoloring… (the drawer below shows it)' })
    callLabOrThrow<RunResult>(LAB_METHODS.run, { taskId: 'dad.texture', args: {} }).then(
      (r) => {
        if ('error' in r) this.set({ busy: '', note: `Not recolored: ${r.error}` })
        else if ('refused' in r) this.set({ busy: '', note: `Not recolored: missing ${r.missing.join(', ')}` })
      },
      (error: unknown) => this.set({ busy: '', note: `Not recolored: ${message(error)}` }),
    )
  }

  /** A `dad.texture` run ended (ours, or one the agent ran). */
  recolored(run: { state: string; error?: string }) {
    this.set({ busy: this.state.busy === 'running' ? '' : this.state.busy, note: run.state === 'succeeded' ? 'Recolored: the new Dad stands beside the old one.' : `Not recolored: ${run.error ?? run.state}` })
  }

  /** Files changed (files.changed, a turn's end): the colors file read again. */
  filesChanged(files: string[], unknown = false) {
    if (this.state.file && (unknown || files.includes(DAD_COLORS_FILE))) void this.reread()
  }
}

/** The store's state, for the panel. */
export const useDadColors = (store: DadColorsStore) => useSyncExternalStore(store.subscribe, store.get, store.get)
