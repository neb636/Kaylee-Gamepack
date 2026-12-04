// A sticker of a puppet friend is a still of the puppet (docs/art.md). This takes one from the puppet lab:
//   npm run dev -- --port 5199
//   node scripts/puppet-still.mjs baobao wave 0.25 src/world/places/china/assets/baobao.webp [--base=http://localhost:5199/] [--height=512]
// It plays the action, stops at the given second, copies the puppet's SVG (without its ground shadow) and saves it
// with a clear background, cropped to the drawing.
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
  const b = root.getBBox()
  const pad = 12 // room for the ink line, which getBBox leaves out
  const copy = el.cloneNode(true)
  for (const c of [...copy.children]) if (c.tagName !== 'g') c.remove()
  copy.setAttribute('viewBox', `${b.x - pad} ${b.y - pad} ${b.width + pad * 2} ${b.height + pad * 2}`)
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  copy.removeAttribute('style')
  return { text: copy.outerHTML, w: b.width + pad * 2, h: b.height + pad * 2 }
}, sel)
await browser.close()

const height = Number(flag('height', 512))
const sized = svg.text.replace('<svg ', `<svg width="${Math.round((svg.w / svg.h) * height)}" height="${height}" `)
await sharp(Buffer.from(sized)).webp({ quality: 90 }).toFile(file)
console.log(`saved ${file}`)
