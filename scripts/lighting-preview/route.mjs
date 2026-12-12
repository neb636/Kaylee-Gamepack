// A real pointer trace, replayed against the game after warm-up. No backdoor moves.
const path = {
  map: [
    [870, 505],
    [620, 551],
    [360, 506],
    [765, 445],
    [880, 505],
  ],
  city: [
    [870, 505],
    [620, 551],
    [360, 506],
    [765, 445],
    [880, 505],
  ],
  hall: [
    [225, 725],
    [210, 712],
    [831, 706],
    [963, 711],
    [831, 715],
  ],
  barber: [
    [403, 685],
    [458, 332],
    [572, 242],
    [693, 300],
    [604, 382],
    [496, 293],
    [559, 220],
    [685, 311],
  ],
  boat: [
    [597, 374],
    [638, 332],
    [678, 292],
    [495, 295],
    [511, 333],
    [610, 305],
  ],
  rice: [
    [438, 559],
    [278, 542],
    [152, 510],
    [305, 505],
    [471, 509],
    [500, 547],
  ],
  farm: [
    [421, 470],
    [421, 470],
    [513, 473],
    [513, 473],
    [615, 475],
    [615, 475],
    [715, 478],
    [715, 478],
  ],
}
export async function route(page, id, duration) {
  const t0 = performance.now()
  async function stroke(points, at, span) {
    await page.mouse.move(...points[0])
    await page.mouse.down()
    const steps = Math.round(span / 40)
    for (let i = 1; i <= steps; i++) {
      const t = ((points.length - 1) * i) / steps
      const k = Math.min(points.length - 2, Math.floor(t))
      const pos = points[k].map((v, axis) => v + (points[k + 1][axis] - v) * (t - k))
      const wait = at + (span * i) / steps - (performance.now() - t0)
      if (wait > 1) await page.waitForTimeout(wait)
      await page.mouse.move(...pos)
    }
    await page.mouse.up()
  }
  if (id === 'barber') {
    await stroke(path[id], 0, duration * 0.49)
    await stroke(
      [
        [573, 632],
        [410, 341],
        [756, 349],
        [457, 324],
        [707, 291],
      ],
      duration * 0.49,
      duration * 0.51,
    )
  } else await stroke(path[id], 0, duration)
}
