import { expect, test } from '@playwright/test'

test('old comparison choices cannot switch off daylight or bring back the toggle', async ({ page }) => {
  test.slow()
  await page.addInitScript(() => {
    localStorage.setItem('kaylee-look-3d', 'ink')
    localStorage.setItem('thailand-daylight', '75')
  })
  await page.goto('./?look=ink#/world/thailand/hub/upstairs')
  await page.getByRole('button', { name: /let's play/i }).click()
  for (const place of ['thailand', 'canada']) {
    if (place === 'canada') await page.evaluate(() => { location.hash = '#/world/canada/hub/map' })
    // Wait for a new shadow map on each world, even when the two share a renderer.
    await page.waitForFunction((country) => {
      const ready = country === 'canada' ? window.__canadaMapQA : window.__thaiHouseQA
      const world = window.__kaylee3d
      return ready && world?.scene.children.some((o) => o.castShadow && 'shadow' in o && !!(o.shadow as { map: unknown }).map)
    }, place)
    await expect(page.getByRole('button', { name: /^Daylight / })).toHaveCount(0)
  }
})
