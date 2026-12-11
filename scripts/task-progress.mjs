// Progress for DimSum's task drawer (the lab's Record, a reel): the standard terminal sequences, OSC 9;4 for the bar and
// OSC 2 (the window title) for its label. Printed only when DimSum runs the script as a task (it sets DIMSUM_TASK_RUN),
// so a terminal or a CI log stays clean.
//
//   import { progress } from './task-progress.mjs'
//   progress.step(3, 14, 'Recording 3 of 14')   a bar at 21%, labelled
//   progress.busy('Checking the lines')         a moving bar
//   progress.done() / progress.failed()         clears it / shows it failed
const on = Boolean(process.env.DIMSUM_TASK_RUN)
const write = (state, percent, label) => {
  if (!on) return
  const title = label === undefined ? '' : `\x1b]2;${String(label).replace(/[\x00-\x1f\x7f]/g, ' ').slice(0, 120)}\x07`
  process.stdout.write(`\x1b]9;4;${state};${percent}\x07${title}`)
}

export const progress = {
  step: (done, total, label) => write(1, total > 0 ? Math.max(0, Math.min(100, Math.round((done / total) * 100))) : 0, label),
  busy: (label) => write(3, 0, label),
  done: (label) => write(0, 0, label),
  failed: (label) => write(2, 100, label),
}
