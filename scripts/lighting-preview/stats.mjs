import { readFileSync, writeFileSync } from 'node:fs'

// Compute percentiles from all intervals. Averaging per-scene percentiles loses the longest frames.
export function summarize(name = 'timings') {
  const path = 'qa-output/studio/' + name + '.json'
  const report = JSON.parse(readFileSync(path))
  report.summary = {}
  for (const look of new Set(report.records.map((r) => r.look))) {
    const frames = []
    const calls = []
    for (const scene of report.records.filter((r) => r.look === look)) {
      const { measures } = JSON.parse(readFileSync('qa-output/' + name + '-' + scene.id + '-' + look + '.json'))
      for (let i = 0; i < measures.length; i++) {
        calls.push(measures[i][1])
        if (i) frames.push(measures[i][0] - measures[i - 1][0])
      }
    }
    frames.sort((a, b) => a - b)
    const mean = (a) => a.reduce((sum, value) => sum + value, 0) / a.length
    report.summary[look] = {
      n: frames.length,
      mean: mean(frames),
      p95: frames[Math.ceil(frames.length * 0.95) - 1],
      over25: frames.filter((v) => v > 25).length,
      submit: mean(calls),
    }
  }
  writeFileSync(path, JSON.stringify(report, null, 2) + '\n')
}
