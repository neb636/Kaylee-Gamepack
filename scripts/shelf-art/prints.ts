// Pictures printed on a cover's props: the half-colored page of the coloring book and the inside of the passport, drawn
// from the games' own line art and stickers. Loaded with the module, so covers.ts can use them right away.
import { CanvasTexture, SRGBColorSpace } from 'three'
import miuPage from '../../src/world/places/egypt/assets/bg-color-miu.webp'
import koko from '../../src/world/places/australia/assets/sticker-koko.svg'
import shelly from '../../src/world/places/australia/assets/sticker-shelly.svg'
import lupa from '../../src/world/places/italy/assets/sticker-lupa.svg'
import baobao from '../../src/world/places/china/assets/baobao.webp'

const load = async (src: string) => {
  const img = new Image()
  img.src = src
  await img.decode()
  return img
}

function canvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return { c, g: c.getContext('2d', { willReadFrequently: true })! }
}

const texture = (c: HTMLCanvasElement) => {
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 8
  return t
}

/** Miu's coloring page (the cat's part of it), one side colored in with crayon and the other still white. */
async function halfColored() {
  const img = await load(miuPage)
  const [W, H] = [img.naturalWidth, img.naturalHeight]
  const line = canvas(W, H)
  line.g.fillStyle = '#fff'
  line.g.fillRect(0, 0, W, H)
  line.g.drawImage(img, 0, 0)
  const px = line.g.getImageData(0, 0, W, H).data
  const wax = canvas(W, H)
  const out = wax.g.createImageData(W, H)
  /** Fill the shape at a point, up to its lines. */
  const fill = (color: string, ...spots: [number, number][]) => {
    const rgb = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16))
    const todo = spots.map(([x, y]) => y * W + x)
    while (todo.length) {
      const i = todo.pop()!
      if (out.data[i * 4 + 3] || px[i * 4] < 110) continue
      out.data.set([...rgb, 255], i * 4)
      const x = i % W
      if (x > 0) todo.push(i - 1)
      if (x < W - 1) todo.push(i + 1)
      if (i >= W) todo.push(i - W)
      if (i < W * (H - 1)) todo.push(i + W)
    }
  }
  const [FUR, DEEP] = ['#FF9AC6', '#F2559A']
  fill(DEEP, [530, 200], [1000, 260], [535, 498], [836, 560], [690, 545], [698, 474])
  fill('#FFFFFF', [545, 420], [619, 395], [875, 470], [820, 440])
  fill(FUR, [700, 300], [470, 250], [500, 760], [640, 880], [740, 850], [830, 820], [535, 950], [650, 960], [745, 955], [820, 940], [1040, 230], [380, 800])
  fill('#35C3CF', [610, 630], [740, 645])
  fill('#FFC83D', [682, 690], [665, 735], [700, 735])
  fill('#A5DEFF', [400, 40], [900, 60], [450, 620])
  fill('#5CC6A6', [100, 130], [230, 100], [330, 130], [380, 260], [300, 320])
  fill('#FFC83D', [250, 630], [400, 640])
  fill('#FFE08F', [240, 780], [900, 850], [240, 900], [440, 720], [900, 740])
  wax.g.putImageData(out, 0, 0)
  // Crayon strokes: paper shows through a little, all one way.
  wax.g.globalCompositeOperation = 'source-atop'
  wax.g.lineCap = 'round'
  for (let i = 0; i < 260; i++) {
    const at = i * 12 - 900
    wax.g.strokeStyle = i % 3 ? 'rgba(255,255,255,0.16)' : 'rgba(150,40,120,0.08)'
    wax.g.lineWidth = 3 + (i * 7) % 5
    wax.g.beginPath()
    wax.g.moveTo(at + ((i * 37) % 21), H)
    wax.g.lineTo(at + 760, 0)
    wax.g.stroke()
  }
  // Colored so far: a zigzag edge, where the crayon is going back and forth.
  wax.g.globalCompositeOperation = 'destination-in'
  wax.g.beginPath()
  wax.g.moveTo(0, 0)
  wax.g.lineTo(840, 0)
  for (let i = 0; i <= 17; i++) wax.g.lineTo((i % 2 ? 690 : 780) - i * 3 + ((i * 29) % 34), i * 60)
  wax.g.lineTo(0, H)
  wax.g.closePath()
  wax.g.lineJoin = 'round'
  wax.g.fill()
  const [X, Y, S, T] = [235, 0, 860, 1024]
  const { c, g } = canvas(S, T)
  g.fillStyle = '#FFFFFF'
  g.fillRect(0, 0, S, T)
  g.drawImage(wax.c, X, Y, S, T, 0, 0, S, T)
  g.globalCompositeOperation = 'multiply'
  // (A touch bolder than the page's own lines, so they hold up on a phone.)
  for (const [x, y] of [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]]) g.drawImage(line.c, X, Y, S, T, x, y, S, T)
  return texture(c)
}

/** Two pages of picture stamps: the friends' own stickers, each in its ring. */
async function stamped() {
  const [W, H] = [1200, 860]
  const { c, g } = canvas(W, H)
  g.fillStyle = '#FFF9EE'
  g.fillRect(0, 0, W, H)
  // Each: the sticker, where, how its face sits in the ring (its middle, and how much of the sticker's height shows).
  const stamps: [string, number, number, string, string, number, number, number][] = [
    [koko, 306, 224, '#8B63EA', '#DCCFFF', 0.5, 0.33, 0.76],
    [shelly, 288, 638, '#1FA58A', '#C9F3E3', 0.68, 0.3, 0.62],
    [lupa, 896, 222, '#3A8FE8', '#CBE7FF', 0.5, 0.3, 0.66],
    [baobao, 914, 636, '#F9508F', '#FFD0E2', 0.48, 0.3, 0.64],
  ]
  const r = 192
  for (const [src, x, y, ring, tint, mx, my, part] of stamps) {
    const img = await load(src)
    g.save()
    g.beginPath()
    g.arc(x, y, r, 0, Math.PI * 2)
    g.fillStyle = tint
    g.fill()
    g.clip()
    const h = (r * 2) / part
    const w = (h * img.naturalWidth) / img.naturalHeight
    g.drawImage(img, x - w * mx, y - h * my, w, h)
    g.restore()
    g.beginPath()
    g.arc(x, y, r, 0, Math.PI * 2)
    g.strokeStyle = ring
    g.lineWidth = 22
    g.stroke()
  }
  return texture(c)
}

export const PRINTS = { coloring: await halfColored(), passport: await stamped() }
