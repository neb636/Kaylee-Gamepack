// How slow steering is allowed to get. DON'T WIDEN THESE to make a check pass or to give a slider more room: the user
// drove the Nan race on an iPhone and it "super lags on touch", at a steady 60 fps (2026-12-13, PR #797). Nothing was slow to
// draw. Small delays in the steering itself added up (finger smoothing, the nose taking its time to swing, a chase point
// far ahead) to 0.4-0.7 s, and no fps or `touch_ms` number sees that. Inside these limits a push always answers at once,
// wherever the sliders are.
//
// scripts/check-knobs.mjs (npm run verify) holds every steering knob's value and range to them, and the numbers written
// straight into a game that uses engine3d/drive.ts. Want it calmer or heavier? Lower the top sideways speed (`slide`),
// the turn rate or the carve: slower movement feels heavy, a late answer feels broken.
// Plain numbers, no imports: the check reads this file in Node.

export interface SteerLimit {
  /** The slider may not go below / above this. */
  min?: number
  max?: number
  why: string
}

/** A finger wheel's group (engine3d/wheel.ts, or the same math): any knobs() group with `dead`, `curve` and `ease`. */
export const WHEEL_LIMITS: Record<string, SteerLimit> = {
  ease: { max: 0.05, why: 'finger smoothing is pure delay' },
  lead: { min: 2, why: 'without it a push waits for the slide to build up' },
  edge: { min: 6, why: 'how soon the bike answers a push' },
  dead: { max: 0.25, why: 'a push inside the dead middle does nothing' },
  curve: { max: 2, why: 'higher and an ordinary push barely steers' },
  aim: { max: 14, why: 'a chase point further ahead turns it later' },
}

/** Anything on the drive control (engine3d/drive.ts): a file that makes a `new Driver`. Knobs and plain numbers. */
export const DRIVE_LIMITS: Record<string, SteerLimit & { unit?: string }> = {
  snap: { min: 12, why: 'how soon the nose starts to swing' },
  gain: { min: 4, why: 'how hard it turns for a small push' },
  turn: { min: 0.6, unit: 'rad/s', why: 'how fast it can turn' },
  turnRate: { min: 0.6, unit: 'rad/s', why: 'how fast it can turn' },
  dead: { max: 0.25, unit: 'rad', why: 'a finger inside the straight-ahead zone does nothing' },
}

/** Swiping between lanes (any file). */
export const LANE_LIMITS: Record<string, SteerLimit> = {
  laneT: { max: 0.3, why: 'a lane change slower than this feels late' },
}
