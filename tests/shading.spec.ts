import { expect, test } from '@playwright/test'

test('cheaper shading is used only when a link asks for it, and leaves with the scene', async ({ page }) => {
  test.slow()
  await page.goto('./#/world/canada/hub/map?contactPairs=4&shadowSize=1024')
  await page.getByRole('button', { name: /let's play/i }).click()
  const shading = (country: string) =>
    page.waitForFunction((c) => {
      const qa = c === 'canada' ? window.__canadaMapQA : window.__thaiNanQA
      const stats = qa?.().stats as { calls: number; contactPairs: number; shadowSize: number } | undefined
      const sun = window.__kaylee3d?.scene.children.find((o) => o.castShadow && 'shadow' in o) as { shadow: { map: unknown; radius: number } } | undefined
      return stats?.calls && sun?.shadow.map ? { pairs: stats.contactPairs, size: stats.shadowSize, reach: sun.shadow.radius / stats.shadowSize } : null
    }, country).then((h) => h.jsonValue())
  const cheap = await shading('canada')
  expect(cheap).toMatchObject({ pairs: 4, size: 1024 })
  // Another scene on the same renderer, with nothing (then something unknown) asked for: full quality.
  await page.evaluate(() => { location.hash = '#/world/thailand/nan-trip/map' })
  const full = await shading('thailand')
  expect(full).toMatchObject({ pairs: 8, size: 1536 })
  // (Both are floating maps: the shadow's softness covers the same share of the map at either size.)
  expect(cheap!.reach).toBeCloseTo(full!.reach, 6)
  await page.evaluate(() => { location.hash = '#/world/canada/hub/map?contactPairs=2&shadowSize=0' })
  expect(await shading('canada')).toMatchObject({ pairs: 8, size: 1536 })
})
