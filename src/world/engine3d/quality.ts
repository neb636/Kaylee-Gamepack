// How sharp a 3D scene is drawn on this device, and what each scene settled on last time.
//
// A scene that can't keep up steps down while it plays (View3D): cheaper edges, then a lower pixel ratio (a map the other way round). How many
// steps it took is kept per scene, so a heavy ride opens at the level it can hold and never costs a light game its
// picture. The way back up is only ever between visits: after a smooth visit the next one tries one step sharper. If
// that try isn't smooth, the scene goes back and leaves it alone for a good while, longer each time.
//
// Plain logic with no imports: scripts/quality.test.mjs runs it.

const STEP = 0.25
/** Less play than this says nothing about how smooth a scene is. */
const ENOUGH_S = 20
/** The most slow frames in a smooth visit. */
const SMOOTH = 0.1
/** Smooth visits to wait after a sharper try failed: doubled each time, up to the most. */
const WAIT = 8
const WAIT_MOST = 32
/** Frames since the page was last hidden that say she is playing again. */
const PLAYING = 60

/** The finest pixel ratio on this screen. A phone has the densest screen and a small one: at 2.5x even
 *  the biggest iPhone draws fewer pixels than her iPad does at 1.75x. Her iPad is a 10th gen, an older chip than most
 *  phones: 1.75x is 23% fewer pixels than 2x, and side by side only the finest speckles look softer. */
export const finestDpr = (touch: boolean, shortSide: number) => (!touch ? 2 : shortSide < 600 ? 2.5 : 1.75)

export interface Quality {
  msaa: boolean
  dpr: number
}

/** A scene's best picture here, and which way it gives it up. */
export interface FullQuality extends Quality {
  /** Give up smooth edges last instead of first: for a map, whose thin lines shimmer under FXAA as it slowly drifts. A
   *  game in motion hides that, and keeps its sharp picture by giving up the smoothing first. */
  edgesLast?: boolean
}

const pixelSteps = (full: Quality) => Math.ceil(Math.max(0, full.dpr - 1) / STEP)
const mostSteps = (full: Quality) => pixelSteps(full) + (full.msaa ? 1 : 0)

/** `full` after `down` steps: 4x multisampling to FXAA, and the pixel ratio a step at a time, to 1 at the lowest. */
export function stepped(full: FullQuality, down: number): Quality {
  const edgesAt = full.edgesLast ? mostSteps(full) : 1
  const msaa = full.msaa && down < edgesAt
  const lower = Math.min(pixelSteps(full), full.msaa && !msaa ? down - 1 : down)
  return { msaa, dpr: lower > 0 ? Math.max(1, full.dpr - lower * STEP) : full.dpr }
}

interface Kept {
  /** Steps below full quality. */
  down: number
  /** Smooth visits left before a sharper try. */
  wait: number
  /** Sharper tries that failed in a row. */
  fails: number
}

const count = (x: unknown) => (typeof x === 'number' && Number.isInteger(x) && x >= 0 ? x : 0)

/** `storage` is asked for each time: just reading `localStorage` throws where it's blocked. */
interface Memory {
  storage: () => Storage
  key: string
}

function readAll({ storage, key }: Memory): Record<string, Kept> {
  try {
    const saved: unknown = JSON.parse(storage().getItem(key) ?? '{}')
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? (saved as Record<string, Kept>) : {}
  } catch {
    return {}
  }
}

/** One visit to a scene: the level it opens at, and what it teaches for the next one. */
export class SceneQuality {
  down: number
  // (Not constructor shorthand: Node can't strip it for the test.)
  private readonly scene: string
  private readonly full: FullQuality
  private readonly memory: Memory | null
  private readonly most: number
  private readonly before: Kept
  /** This visit opened one step sharper than the scene is known to hold. */
  private readonly trying: boolean
  private frames = 0
  private slow = 0
  private seconds = 0
  private dropped = false
  private lost = false
  /** Frames played when the visit was last saved. */
  private savedAt = 0

  /** `memory`: null keeps nothing (a robot, or a link that fixes the quality or the frame rate). */
  constructor(scene: string, full: FullQuality, memory: Memory | null) {
    // Steps only mean something from the level they're counted from: a scene that starts lower from one door (the boat
    // trip's pier), or a window on another screen, keeps its own.
    this.scene = `${scene} ${full.dpr}x${full.msaa ? '' : ' fxaa'}`
    this.full = full
    this.memory = memory
    this.most = mostSteps(full)
    const saved = memory ? readAll(memory)[this.scene] : undefined
    this.before = { down: Math.min(this.most, count(saved?.down)), wait: count(saved?.wait), fails: count(saved?.fails) }
    this.trying = this.before.down > 0 && this.before.wait === 0
    this.down = this.before.down - (this.trying ? 1 : 0)
    // A try counts as failed until it proves smooth: if the page dies in the middle of it, the next visit doesn't repeat it.
    if (this.trying) this.keep(this.failed(this.before.down))
  }

  get now(): Quality {
    return stepped(this.full, this.down)
  }

  /** A frame of play, not idle or paused. */
  frame(dt: number, slow: boolean) {
    this.frames++
    this.seconds += dt
    if (slow) this.slow++
  }

  /** The scene can't keep up: one step down, kept at once. False if there is nothing left to give. */
  drop(): boolean {
    if (this.down >= this.most) return false
    this.down++
    this.dropped = true
    this.keep(this.trying ? this.failed(this.down) : { ...this.before, down: this.down, wait: Math.max(1, this.before.wait) })
    return true
  }

  /** The GPU was taken away. In the middle of play, a sharper try has failed. Straight after the page was hidden it says
   *  nothing (iOS takes it back from any page in the background): what was saved then stands. */
  gpuLost() {
    if (this.trying && !this.dropped && this.frames - this.savedAt > PLAYING) this.keep(this.failed(this.before.down))
    this.lost = true
  }

  /** The visit is over, or may be (the page was hidden: iOS can close it without another word). Safe to call again when
   *  it goes on. `headroom`: false when its frame rate can't say there was power to spare (a 30 Hz screen). */
  end(headroom = true) {
    const { before } = this
    if (this.dropped || this.lost || !before.down) return
    this.savedAt = this.frames
    if (this.seconds < ENOUGH_S || !headroom) this.keep(before) // too little to go on: as if she hadn't been
    else if (this.slow > this.frames * SMOOTH) this.keep(this.trying ? this.failed(before.down) : before)
    else this.keep(this.trying ? { down: this.down, wait: 0, fails: 0 } : { ...before, wait: before.wait - 1 })
  }

  private failed(down: number): Kept {
    const fails = this.before.fails + 1
    return { down, wait: Math.min(WAIT_MOST, WAIT * 2 ** (fails - 1)), fails }
  }

  private keep(k: Kept) {
    if (!this.memory) return
    try {
      const all = readAll(this.memory)
      if (k.down) all[this.scene] = k
      else delete all[this.scene]
      this.memory.storage().setItem(this.memory.key, JSON.stringify(all))
    } catch {
      // Storage full or blocked: the scene finds its level again next time.
    }
  }
}
