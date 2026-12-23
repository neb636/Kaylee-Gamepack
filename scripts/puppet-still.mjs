// A sticker of a puppet friend is a still of the puppet (docs/art.md). This takes one from the puppet lab:
//   npm run dev -- --port 5199
//   node scripts/puppet-still.mjs baobao wave 0.25 src/world/places/china/assets/baobao.webp [--base=http://localhost:5199/] [--height=512]
// It plays the action, stops at the given second, copies the puppet's SVG (without its ground shadow) and saves it
// with a clear background, cropped to the drawing. An out file ending in .svg keeps the drawing as SVG (sharp at any size).
import { writeFileSync } from 'node:fs'
import { chromium } from '@playwright/test'
import sharp from 'sharp'

const [id, action, at, file] = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const flag = (name, fallback) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? fallback
if (!file) throw new Error('usage: node scripts/puppet-still.mjs <puppet id> <action|idle> <seconds> <out.webp>')

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 900, height: 1000 } })
await page.goto(`${flag('base', 'http://localhost:5199/')}#/world/puppets/${id}`)
await page.getByRole('button', { name: /let's play/i }).click({ timeout: 5000 }).catch(() => {})
const sel = `[data-puppet="${id}"] svg`
await page.waitForSelector(sel)
await page.waitForTimeout(600)
if (action !== 'idle') {
  void page.evaluate(([id, a]) => void window.__puppets[id].play(a), [id, action]).catch(() => {})
  await page.waitForTimeout(Number(at) * 1000)
}
const svg = await page.evaluate((sel) => {
  const el = document.querySelector(sel)
  const root = [...el.children].find((c) => c.tagName === 'g')
  // getBBox is in the root's own space, before its transform (a stand-up stretch, a hop): measure the box after it.
  const r = root.getBBox()
  const m = root.transform.baseVal.consolidate()?.matrix ?? new DOMMatrix()
  const pts = [[r.x, r.y], [r.x + r.width, r.y], [r.x, r.y + r.height], [r.x + r.width, r.y + r.height]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f])
  const xs = pts.map((p) => p[0])
  const ys = pts.map((p) => p[1])
  const b = { x: Math.min(...xs), y: Math.min(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) }
  const pad = 12 // room for the ink line, which getBBox leaves out
  const copy = el.cloneNode(true)
  // drop the ground shadow, keep what the drawing needs (its clip paths and gradients)
  for (const c of [...copy.children]) if (!['g', 'defs', 'clipPath', 'linearGradient', 'radialGradient', 'mask'].includes(c.tagName)) c.remove()
  // and what isn't showing (another pose's oar, closed eyes)
  for (const c of [...copy.querySelectorAll('[style*="display: none"]')]) c.remove()
  copy.setAttribute('viewBox', `${b.x - pad} ${b.y - pad} ${b.width + pad * 2} ${b.height + pad * 2}`)
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  copy.removeAttribute('style')
  return { text: copy.outerHTML, w: b.width + pad * 2, h: b.height + pad * 2 }
}, sel)
await browser.close()

if (file.endsWith('.svg')) {
  // Round the numbers (a still doesn't need 15 decimals) and drop what only the live puppet uses.
  const text = svg.text.replace(/-?\d+\.\d{3,}/g, (n) => String(Math.round(Number(n) * 100) / 100)).replace(/ (role|aria-label|data-[\w-]+)="[^"]*"/g, '')
  writeFileSync(file, text + '\n')
  console.log(`saved ${file}`)
  process.exit(0)
}

const height = Number(flag('height', 512))
// Render big, trim the clear edges (the box can run past the drawing: a springy tail's reach), then size it.
const big = height * 3
const sized = svg.text.replace('<svg ', `<svg width="${Math.round((svg.w / svg.h) * big)}" height="${big}" `)
const trimmed = await sharp(Buffer.from(sized)).trim({ threshold: 1 }).toBuffer()
const pad = Math.round(height * 0.02)
await sharp(trimmed).resize({ height: height - pad * 2 }).extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp({ quality: 90 }).toFile(file)
console.log(`saved ${file}`)
