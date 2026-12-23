// How a shot becomes a home screen card's picture: trimmed, sized and stood on the card. Shared by the covers
// (scripts/shelf-art.mjs) and their moving layers (scripts/shelf-alive.mjs), which must land on the very same pixels.
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import sharp from 'sharp'

export const OUT = 'src/world/shelf/covers'
/** Every picture is this big: its card is the bottom 640 x 640, and the 128 above is where a tall friend breaks out. */
export const [WIDE, TALL, CARD] = [640, 768, 640]
/** Taller than wide, but all of it shows (a bike has wheels, a tower has a bottom). The others stand a little below the
 *  card's edge, so their faces come out bigger. */
const WHOLE = new Set(['australia/forest', 'canada/bike', 'canada/snowman', 'canada/bath', 'thailand/blocks', 'thailand/cafe', 'thailand/mountain', 'thailand/upstairs', 'thailand/skypod', 'poles/floe', 'poles/slide', 'surprise', 'china/dumplings', 'italy/pizzeria', 'china/hotpot', 'thailand/bangkok', 'thailand/mall', 'thailand/mushrooms', 'thailand/pizza', 'thailand/nan', 'thailand/cup', 'poles/huddle', 'extras/puzzles', 'extras/coloring', 'extras/theater', 'extras/passport', 'thailand/three'])

/** Long or busy pictures, closer (and a square box, a little further): [how much, which way (px)]. What runs past the sides is cut off by the card. */
const CLOSER = { 'thailand/pizza': [0.9, 0], 'thailand/bangkok': [1.05, 0], 'thailand/nan': [1.08, 0], 'thailand/bay': [1.5, 90], 'thailand/pier': [1.6, 130], 'thailand/street': [1.16, 0], 'canada/campfire': [1.06, 0], 'australia/croc': [1.05, 0] }

/** Pictures with a ground of their own (a splash): as wide as the card, standing on its bottom edge. [how much wider]. */
const GROUND = { 'poles/narwhal': 1.12, 'thailand/krabi': 1.22 }

/** Where a card's shot goes: the part of it to `cut`, how much smaller (`k`), and where that lands in the picture. */
export async function framing(key, png) {
  const { info } = await sharp(png).trim({ threshold: 2 }).png().toBuffer({ resolveWithObject: true })
  const cut = { left: -(info.trimOffsetLeft ?? 0), top: -(info.trimOffsetTop ?? 0), width: info.width, height: info.height }
  const shape = cut.height / cut.width
  const whole = shape < 1.08 || WHOLE.has(key)
  // Whole: inside the card's sides, up to the top of the picture. Standing: 9% of it below the edge.
  const [closer, aside] = CLOSER[key] ?? [1, 0]
  const ground = GROUND[key]
  const k = ground ? (WIDE * ground) / cut.width : Math.min(600 / cut.width, (whole ? 716 : 830) / cut.height) * closer
  const [w, h] = [Math.round(cut.width * k), Math.round(cut.height * k)]
  const top = ground ? Math.max(0, TALL - Math.round(h * 0.95)) : whole ? TALL - h - Math.max(26, Math.round((CARD - h) * 0.42)) : TALL - Math.round(h * 0.91)
  return { cut, k, w, h, left: Math.round((WIDE - w) / 2 + aside), top }
}

/** The shot, framed: a clear picture as big as every card's. */
export async function framed(png, { cut, w, h, left, top }) {
  const sized = await sharp(png).extract(cut).resize({ width: w, height: h, fit: 'fill' }).png().toBuffer()
  const from = Math.max(0, -left)
  const shown = await sharp(sized).extract({ left: from, top: 0, width: Math.min(w - from, WIDE - Math.max(0, left)), height: Math.min(h, TALL - top) }).png().toBuffer()
  return sharp({ create: { width: WIDE, height: TALL, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: shown, left: Math.max(0, left), top }])
    .png()
    .toBuffer()
}

export async function saveCover(key, picture) {
  const file = `${OUT}/${key}.webp`
  mkdirSync(dirname(file), { recursive: true })
  await sharp(picture).webp({ quality: 84, alphaQuality: 90, effort: 5 }).toFile(file)
}
