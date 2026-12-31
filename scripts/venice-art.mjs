#!/usr/bin/env node
// Venice's pictures, drawn by hand as SVG (docs/art.md: no generated pictures in this level).
//   node scripts/venice-art.mjs        writes src/world/places/italy/assets/venice-*.svg and prints each one's aspect
// The houses are one drawing in eight coats: change `HOUSES` (or a part like `windowAt`) and run it again rather than
// editing the files. Sizes are the canal's own units (activities/venice/canal.ts), so a house's door is where the
// game thinks it is. The script also prints where each house's "someone pops up" window is, for Scenery.tsx.
//
// Two looks, like Etna and the pizzeria (src/world/places/italy/STYLE.md):
// - Scenery (houses, bridges, the far skyline, clouds, the washing line) is in the game shelf's flat look
//   (src/world/shelf/STYLE.md): no outlines, a base, a shade and a light tone, light from the top left.
// - The critters (ducks, pigeons, the lion, the window friends) are flat too, like the puppets.
// - What she plays with (boats, posts, passing boats, the lantern) keeps Italy's brown ink line.
// One camera: straight-on side view, everything standing on the waterline.
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const OUT = 'src/world/places/italy/assets'
const INK = '#6E3B24'
const EYE = '#4A2616'
const BLUSH = '#F9C4C0'

const n = (v) => String(Math.round(v * 2) / 2)
/** Round coordinates to 0.5. Opacities and scales keep their own values (0.13 must not become 0). */
const tidy = (s) => s.replace(/(opacity="[^"]*"|scale\([^)]*\))|-?\d+\.\d+/g, (m, keep) => keep ?? n(parseFloat(m)))
const written = []
function save(name, w, h, title, body) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n(w)} ${n(h)}">\n  <title>${title}</title>\n${tidy(body)}\n</svg>\n`
  writeFileSync(join(OUT, `venice-${name}.svg`), svg)
  written.push({ name, aspect: w / h, kb: svg.length / 1024 })
}

// ---------- little helpers ----------
const P = (d, fill, extra = '') => `<path d="${d}" fill="${fill}"${extra ? ' ' + extra : ''}/>`
const R = (x, y, w, h, rx, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"${extra ? ' ' + extra : ''}/>`
const C = (cx, cy, r, fill, extra = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${extra ? ' ' + extra : ''}/>`
const E = (cx, cy, rx, ry, fill, extra = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}"${extra ? ' ' + extra : ''}/>`
const S = (d, stroke, w, extra = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra ? ' ' + extra : ''}/>`
const G = (transform, ...els) => `<g transform="${transform}">${els.join('')}</g>`

/** Italy's ink line: the shapes once in ink with a fat stroke, then the shapes themselves on top (kit/ink.ts). */
function inked(lw, ...els) {
  const flat = els.join('')
  const ink = flat
    .replace(/ fill="[^"]*"/g, '')
    .replace(/ opacity="[^"]*"/g, '')
    .replace(/ stroke="[^"]*"/g, '')
  return `<g fill="${INK}" stroke="${INK}" stroke-width="${lw}" stroke-linejoin="round" stroke-linecap="round">${ink}</g>${flat}`
}
/** A fat line with an ink edge (a neck, a tail, a leg). */
const tube = (d, color, w, lw = 7) => S(d, INK, w + lw) + S(d, color, w)
const eye = (x, y, r = 4.4) => C(x, y, r, EYE) + C(x + r * 0.34, y - r * 0.34, r * 0.34, '#fff')
const happyEye = (x, y, w = 9, sw = 2.8) => S(`M${x - w / 2} ${y}q${w / 2} ${-w * 0.7} ${w} 0`, EYE, sw)
const blush = (x, y, rx = 6, ry = 4) => E(x, y, rx, ry, BLUSH)
const smile = (x, y, w = 10, sw = 2.6) => S(`M${x - w / 2} ${y}q${w / 2} ${w * 0.55} ${w} 0`, EYE, sw)
const heart = (x, y, s, fill, extra = '') => P(`M${x} ${y + s * 0.7}C${x - s * 1.2} ${y - s * 0.1} ${x - s * 0.6} ${y - s * 0.9} ${x} ${y - s * 0.35}C${x + s * 0.6} ${y - s * 0.9} ${x + s * 1.2} ${y - s * 0.1} ${x} ${y + s * 0.7}Z`, fill, extra)
const flower = (x, y, r, petal, mid = '#FFC83D') => [0, 72, 144, 216, 288].map((a) => C(x, y - r, r * 0.62, petal, `transform="rotate(${a} ${x} ${y})"`)).join('') + C(x, y, r * 0.5, mid)

// =====================================================================================================================
// The houses (flat look)
// =====================================================================================================================
const TRIM = '#FFF7F0'
const TRIM_SHADE = '#EFDCCD'
const STONE = '#F3E6D8'
const GLASS = '#7FC0EA'
const GLASS_LIGHT = '#B5DDF6'
const GLASS_DEEP = '#5EA3D8'
const ROOF = ['#E9785A', '#C65A45', '#F6A283']
const WOOD = ['#B17D56', '#8A5B3D', '#C99266']

/** The outline of an opening standing on y = base: 'arch' (round top), 'gothic' (Venice's pointed ogee) or 'rect'. */
function opening(kind, cx, base, w, h) {
  const x0 = cx - w / 2
  const x1 = cx + w / 2
  const top = base - h
  if (kind === 'arch') return `M${x0} ${base}V${top + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x1} ${top + w / 2}V${base}Z`
  if (kind === 'gothic') {
    const s = top + w * 0.78
    return `M${x0} ${base}V${s}C${x0} ${top + w * 0.34} ${cx - w * 0.2} ${top + w * 0.3} ${cx} ${top}C${cx + w * 0.2} ${top + w * 0.3} ${x1} ${top + w * 0.34} ${x1} ${s}V${base}Z`
  }
  const r = Math.min(5, w / 6)
  return `M${x0} ${base}V${top + r}Q${x0} ${top} ${x0 + r} ${top}H${x1 - r}Q${x1} ${top} ${x1} ${top + r}V${base}Z`
}

/** Flowers in a window box: leaves, then blooms in the house's own colors. */
function windowBox(cx, y, w, blooms) {
  let s = ''
  const count = Math.max(3, Math.round(w / 15))
  for (let i = 0; i < count; i++) {
    const x = cx - w / 2 + 6 + (i * (w - 12)) / (count - 1)
    s += C(x, y - 5 - (i % 2) * 3, 8.5, i % 2 ? '#48A96C' : '#73CF86')
  }
  s += R(cx - w / 2, y - 3, w, 11, 4, WOOD[2]) + R(cx - w / 2, y + 3, w, 5, 2.5, WOOD[0])
  for (let i = 0; i < count - 1; i++) {
    const x = cx - w / 2 + 12 + (i * (w - 24)) / Math.max(1, count - 2)
    s += flower(x, y - 10 - ((i + 1) % 2) * 4, 4.6, blooms[i % blooms.length], i % 2 ? '#FFF7F0' : '#FFC83D')
  }
  return s
}

/** One window: stone surround and sill, glass with a light half, glazing bars; shutters and a flower box if asked. */
function windowAt(kind, cx, sill, w, h, o) {
  let s = ''
  const { shutter, box, wallShade } = o
  if (shutter) {
    const sw = o.shutterW ?? 15
    const sh = kind === 'rect' ? h : h - w * 0.28
    for (const side of [-1, 1]) {
      const x = side < 0 ? cx - w / 2 - 6 - sw : cx + w / 2 + 6
      s += R(x, sill - sh, sw, sh, 3.5, shutter[0])
      if (side > 0) s += R(x, sill - sh, sw, sh, 3.5, shutter[1], 'opacity="0.4"')
      for (let k = 1; k <= 4; k++) s += S(`M${x + 3.5} ${sill - (sh * k) / 5}h${sw - 7}`, shutter[1], 2.4, 'opacity="0.85"')
    }
  }
  // surround
  s += P(opening(kind, cx, sill, w + 13, h + 6.5), TRIM)
  s += P(opening(kind, cx, sill, w, h), GLASS)
  // the light half of the glass (left) and a deep corner (bottom right)
  const half = `<clipPath id="c${o.id}"><path d="${opening(kind, cx, sill, w, h)}"/></clipPath>`
  s += `<defs>${half}</defs><g clip-path="url(#c${o.id})">${R(cx - w / 2, sill - h, w / 2, h, 0, GLASS_LIGHT)}${P(`M${cx + w / 2} ${sill - h * 0.5}V${sill}H${cx - w * 0.1}Z`, GLASS_DEEP, 'opacity="0.55"')}${o.curtain ? P(`M${cx - w / 2} ${sill - h}h${w}v${h * 0.3}q${-w * 0.25} ${-h * 0.02} ${-w / 2} ${-h * 0.2}q${-w * 0.25} ${h * 0.18} ${-w / 2} ${h * 0.2}z`, o.curtain, 'opacity="0.9"') : ''}</g>`
  s += R(cx - 2, sill - h + (kind === 'rect' ? 0 : w * 0.18), 4, h - (kind === 'rect' ? 0 : w * 0.18), 0, TRIM)
  s += R(cx - w / 2, sill - h * 0.5, w, 3.6, 0, TRIM)
  // sill and its shade on the wall
  s += R(cx - w / 2 - 10, sill + 7.5, w + 20, 4.5, 2, wallShade, 'opacity="0.55"')
  s += R(cx - w / 2 - 11, sill, w + 22, 8, 3, TRIM) + R(cx - w / 2 - 11, sill + 4.5, w + 22, 3.5, 1.75, TRIM_SHADE)
  if (kind !== 'rect' && o.keystone !== false) s += P(`M${cx - 5} ${sill - h - 9}h10l-2 9.5h-6z`, TRIM_SHADE)
  if (box) s += windowBox(cx, sill - 1, w + 16, box)
  return s
}

/** A stone balcony: a slab, a rail, and a row of fat balusters with the wall showing between them. */
function balcony(cx, y, w, wallShade) {
  let s = R(cx - w / 2 + 2, y + 8, w - 4, 6, 2, wallShade, 'opacity="0.55"')
  const count = Math.round((w - 14) / 11)
  for (let i = 0; i < count; i++) {
    const x = cx - w / 2 + 9 + (i * (w - 18)) / (count - 1)
    s += R(x - 2.2, y - 24, 4.4, 24, 2, i % 2 ? TRIM_SHADE : TRIM) + E(x, y - 11, 3.8, 5.5, i % 2 ? TRIM_SHADE : TRIM)
  }
  s += R(cx - w / 2, y - 29, w, 7, 3.5, TRIM) + R(cx - w / 2, y - 25, w, 3, 1.5, TRIM_SHADE)
  s += R(cx - w / 2 - 4, y, w + 8, 9, 3.5, TRIM) + R(cx - w / 2 - 4, y + 5, w + 8, 4, 2, TRIM_SHADE)
  return s
}

/** A striped shop awning with a scalloped edge. */
function awning(x, y, w, h, a, b) {
  const count = Math.round(w / 22)
  const sw = w / count
  let s = ''
  for (let i = 0; i < count; i++) {
    const x0 = x + i * sw
    s += P(`M${x0} ${y}h${sw}v${h}a${sw / 2} ${sw * 0.42} 0 0 1 ${-sw} 0z`, i % 2 ? b : a)
  }
  s += R(x, y + h - 3, w, 4, 0, '#4B3A8C', 'opacity="0.1"')
  s += R(x - 4, y - 6, w + 8, 9, 4.5, WOOD[2])
  return s
}

/** The front door: a stone arch, two wooden leaves (the right one in shade), gold knobs, a step down to the water. */
function door(kind, cx, base, w, h, wood, o = {}) {
  let s = ''
  s += P(opening(kind, cx, base, w + 24, h + 12), TRIM)
  s += P(opening(kind, cx, base, w, h), wood[0])
  s += `<defs><clipPath id="d${o.id}"><path d="${opening(kind, cx, base, w, h)}"/></clipPath></defs><g clip-path="url(#d${o.id})">${R(cx, base - h, w / 2, h, 0, wood[1])}${o.fanlight ? R(cx - w / 2, base - h, w, w * 0.5, 0, GLASS) + R(cx - w / 2, base - h, w / 2, w * 0.5, 0, GLASS_LIGHT) + S(`M${cx} ${base - h + w * 0.5}V${base - h}M${cx} ${base - h + w * 0.5}l${-w * 0.36} ${-w * 0.36}M${cx} ${base - h + w * 0.5}l${w * 0.36} ${-w * 0.36}`, TRIM, 3.4) + R(cx - w / 2, base - h + w * 0.5 - 3, w, 6, 0, TRIM) : ''}</g>`
  // panels
  const top = base - h + (o.fanlight ? w * 0.5 + 10 : kind === 'rect' ? 12 : w * 0.42)
  for (const side of [-1, 1]) {
    const px = side < 0 ? cx - w / 2 + 7 : cx + 5
    const pw = w / 2 - 12
    const ph = (base - 10 - top - 8) / 2
    s += R(px, top, pw, ph, 4, side < 0 ? wood[2] : wood[0], 'opacity="0.55"') + R(px, top + ph + 8, pw, ph, 4, side < 0 ? wood[2] : wood[0], 'opacity="0.55"')
  }
  s += R(cx - 1.4, base - h + (kind === 'rect' ? 0 : w * 0.1), 2.8, h - (kind === 'rect' ? 0 : w * 0.1), 0, wood[1])
  const ky = base - h * 0.42
  s += C(cx - 8, ky, 4.6, '#FFC83D') + C(cx + 8, ky, 4.6, '#EBA123') + C(cx - 9, ky - 1.2, 1.6, '#FFE189')
  if (kind !== 'rect') s += P(`M${cx - 7} ${base - h - 15}h14l-3 13h-8z`, TRIM_SHADE)
  // the step
  s += R(cx - w / 2 - 24, base, w + 48, 12, 4, TRIM) + R(cx - w / 2 - 24, base + 7, w + 48, 5, 2.5, TRIM_SHADE)
  return s
}

/** A Venetian chimney: a stem with a flared pot on top. */
function chimney(x, base, h) {
  return (
    R(x - 8, base - h + 20, 16, h - 16, 2, '#F6C9B4') +
    R(x, base - h + 20, 8, h - 16, 2, '#E5A88F') +
    P(`M${x - 8} ${base - h + 24}L${x - 16} ${base - h + 5}H${x + 16}L${x + 8} ${base - h + 24}Z`, '#F6C9B4') +
    P(`M${x} ${base - h + 24}V${base - h + 5}H${x + 16}L${x + 8} ${base - h + 24}Z`, '#E5A88F') +
    R(x - 18, base - h, 36, 8, 4, ROOF[0]) +
    R(x - 18, base - h, 36, 3.5, 1.75, ROOF[2])
  )
}

/** A wall lamp by the door. */
const lamp = (x, y) => S(`M${x} ${y - 16}h8v6`, '#8A5B3D', 3) + R(x + 2, y - 10, 12, 16, 4, '#FBEA9A') + R(x + 8, y - 10, 6, 16, 3, '#ECC95C', 'opacity="0.7"') + R(x, y - 13, 16, 5, 2.5, '#8A5B3D') + R(x + 3, y + 5, 10, 4, 2, '#8A5B3D')

/** A carnival half-mask, small (the mask shop's window and sign). */
const miniMask = (x, y, s, fill, feather) =>
  G(
    `translate(${x} ${y}) scale(${s})`,
    feather ? P('M10 -8C8 -24 16 -34 26 -36C24 -24 20 -14 14 -6Z', feather) + P('M2 -9C-2 -22 2 -34 8 -40C12 -28 10 -16 6 -8Z', '#FFC83D') : '',
    P('M0 -6C6 -12 16 -13 24 -9C29 -6 30 2 26 7C21 12 12 11 6 7C4 5.5 2 4.5 0 4C-2 4.5 -4 5.5 -6 7C-12 11 -21 12 -26 7C-30 2 -29 -6 -24 -9C-16 -13 -6 -12 0 -6Z', fill),
    E(-13, -1, 6, 3.6, '#5B4636'),
    E(13, -1, 6, 3.6, '#5B4636'),
    C(0, -8.5, 2, '#FFF7F0'),
  )

/**
 * One house. `floors` go top to bottom; the last is the ground floor with the door.
 *   floor: { kind, n, shutters, boxes, balcony: 'center' | 'full', loggia, tall (center window is a balcony door) }
 */
function house(name, title, spec) {
  const { H, aspect, wall, shutter, floors, doorShare, doorKind = 'arch', doorWood = WOOD, blooms = ['#FF8FB8', '#FFF7F0', '#FFC83D'], topPad = 30 } = spec
  const W = H * aspect
  let id = 0
  const [base, shade, light] = wall
  let s = ''
  const roofTop = topPad
  const roofBot = spec.roof === 'flat' ? topPad + 12 : topPad + 42
  const wallTop = roofBot + 6
  const x0 = 8
  const x1 = W - 8

  // ---- things on the roof ----
  for (const cx of spec.chimneys ?? []) s += chimney(W * cx, roofTop + 14, 40)
  if (spec.roof === 'flat') {
    // A roof terrace (an "altana"): posts, a beam, and vines in flower along it.
    s += R(x0 + 2, roofTop - 6, W - 20, 8, 3, WOOD[2])
    for (const px of [0.1, 0.36, 0.64, 0.9]) s += R(W * px - 4, roofTop - 48, 8, 50, 3, WOOD[2]) + R(W * px, roofTop - 48, 4, 50, 2, WOOD[0])
    s += R(W * 0.06, roofTop - 54, W * 0.88, 9, 4.5, WOOD[2]) + R(W * 0.06, roofTop - 49, W * 0.88, 4, 2, WOOD[0])
    for (let i = 0; i < 13; i++) {
      const x = W * 0.08 + (i * W * 0.84) / 12
      s += C(x, roofTop - 50 + (i % 3) * 5, 11 + (i % 2) * 3, i % 2 ? '#48A96C' : '#73CF86')
    }
    for (let i = 0; i < 7; i++) s += flower(W * 0.12 + (i * W * 0.76) / 6, roofTop - 50 + (i % 2) * 8, 5, i % 2 ? '#FF8FB8' : '#FFF7F0')
    s += R(0, roofTop, W, 14, 5, ROOF[0]) + R(0, roofTop, W, 5, 2.5, ROOF[2]) + R(0, roofTop + 9, W, 5, 2.5, ROOF[1])
  } else if (spec.roof === 'gable') {
    // A low gable with a little round window.
    s += P(`M0 ${roofBot}L${W / 2 - 10} ${roofTop - 16}Q${W / 2} ${roofTop - 22} ${W / 2 + 10} ${roofTop - 16}L${W} ${roofBot}Z`, ROOF[0])
    s += P(`M${W / 2} ${roofTop - 20}Q${W / 2 + 5} ${roofTop - 20} ${W / 2 + 10} ${roofTop - 16}L${W} ${roofBot}H${W / 2}Z`, ROOF[1], 'opacity="0.55"')
    s += P(`M22 ${roofBot}L${W / 2} ${roofTop + 4}L${W - 22} ${roofBot}Z`, base) + P(`M${W / 2} ${roofTop + 4}L${W - 22} ${roofBot}H${W / 2}Z`, shade, 'opacity="0.4"')
    s += C(W / 2, roofBot - 22, 15, TRIM) + C(W / 2, roofBot - 22, 10, GLASS) + P(`M${W / 2 - 10} ${roofBot - 22}a10 10 0 0 1 10 -10v20a10 10 0 0 1 -10 -10z`, GLASS_LIGHT)
  } else {
    s += P(`M3 ${roofBot}Q0 ${roofBot} 2 ${roofBot - 5}L22 ${roofTop + 5}Q24 ${roofTop} 30 ${roofTop}H${W - 30}Q${W - 24} ${roofTop} ${W - 22} ${roofTop + 5}L${W - 2} ${roofBot - 5}Q${W} ${roofBot} ${W - 3} ${roofBot}Z`, ROOF[0])
    s += P(`M26 ${roofTop + 2}Q27 ${roofTop} 30 ${roofTop}H${W - 30}Q${W - 27} ${roofTop} ${W - 26} ${roofTop + 2}L${W - 22} ${roofTop + 9}H22Z`, ROOF[2])
    s += P(`M${W * 0.62} ${roofTop}H${W - 30}Q${W - 24} ${roofTop} ${W - 22} ${roofTop + 5}L${W - 2} ${roofBot - 5}Q${W} ${roofBot} ${W - 3} ${roofBot}H${W * 0.72}Z`, ROOF[1], 'opacity="0.4"')
    // rows of round tile ends
    for (let row = 0; row < 3; row++) {
      const y = roofTop + 15 + row * 11
      const inset = 22 - ((y - roofTop) / (roofBot - roofTop)) * 20 + 6
      const count = Math.floor((W - inset * 2) / 15)
      let d = `M${inset} ${y}`
      for (let i = 0; i < count; i++) d += `q${(W - inset * 2) / count / 2} 7 ${(W - inset * 2) / count} 0`
      s += S(d, ROOF[1], 2.6, 'opacity="0.6"')
    }
  }
  if (spec.finial) s += R(W / 2 - 7, roofTop - 8, 14, 10, 3, '#EBA123') + C(W / 2, roofTop - 16, 9, '#FFC83D') + C(W / 2 - 3, roofTop - 19, 3, '#FFE189')

  // ---- the wall ----
  s += R(x0, wallTop - 4, x1 - x0, H - wallTop + 4, 3, base)
  s += R(x1 - 20, wallTop, 20, H - wallTop, 0, shade, 'opacity="0.42"')
  s += R(x0, wallTop, 9, H - wallTop, 0, light, 'opacity="0.6"')
  // worn plaster: a few soft patches of light, and bricks peeping through
  const rnd = (() => {
    let seed = name.length * 7919 + H
    return () => ((seed = (seed * 16807) % 2147483647), seed / 2147483647)
  })()
  for (let i = 0; i < 5; i++) {
    const px = x0 + 24 + rnd() * (W - 90)
    const py = wallTop + 30 + rnd() * (H - wallTop - 110)
    s += E(px, py, 16 + rnd() * 16, 7 + rnd() * 6, light, `opacity="0.55" transform="rotate(${-8 + rnd() * 16} ${px} ${py})"`)
  }
  for (const [bx, by] of spec.bricks ?? []) {
    const px = W * bx
    const py = H * by
    s += R(px, py, 15, 7, 2.5, '#E9A58C', 'opacity="0.85"') + R(px + 18, py, 11, 7, 2.5, '#E9A58C', 'opacity="0.7"') + R(px + 7, py + 10, 15, 7, 2.5, '#E9A58C', 'opacity="0.75"')
  }
  // the cornice under the roof
  s += R(x0, roofBot + 10, x1 - x0, 7, 0, shade, 'opacity="0.5"')
  s += R(3, roofBot - 2, W - 6, 13, 5, TRIM) + R(3, roofBot + 5, W - 6, 6, 3, TRIM_SHADE)

  // ---- floors ----
  const groundH = spec.groundH ?? 150
  const upper = floors.length - 1
  const upperH = (H - groundH - wallTop - 8) / upper
  const cols = spec.cols ?? [0.19, 0.5, 0.81]
  const windows = []
  const doorX = W * doorShare
  floors.forEach((f, fi) => {
    const ground = fi === upper
    const y0 = ground ? H - groundH : wallTop + 8 + fi * upperH
    const y1 = ground ? H : y0 + upperH
    // the string course above the ground floor and between floors
    if (fi > 0) s += R(x0, y0 + 5, x1 - x0, 5, 0, shade, 'opacity="0.45"') + R(4, y0 - 4, W - 8, 10, 4, TRIM) + R(4, y0 + 2, W - 8, 4, 2, TRIM_SHADE)
    const kind = f.kind ?? 'arch'
    const w = f.w ?? (kind === 'gothic' ? 44 : 40)
    const h = Math.min(f.h ?? 76, (ground ? groundH - 62 : upperH - 44))
    const sill = ground ? H - 50 : y1 - 24
    const wopt = (extra = {}) => ({ id: `${name}${id++}`, shutter: f.shutters === false ? null : shutter, box: f.boxes ? blooms : null, wallShade: shade, curtain: f.curtain, ...extra })
    if (f.loggia) {
      // A row of arches side by side, with one long balcony: the grand room.
      const count = f.loggia
      const lw = w + 4
      const span = count * (lw + 9)
      for (let i = 0; i < count; i++) s += windowAt(kind, W / 2 - span / 2 + (lw + 9) / 2 + i * (lw + 9), sill, lw, h + 8, wopt({ shutter: null, box: null }))
      s += balcony(W / 2, sill + 2, span + 26, shade)
      windows.push([W / 2 - span / 2 + (lw + 9) / 2, sill])
      for (const side of [0.11, 0.89]) if (f.sides) s += windowAt(f.sides, W * side, sill, 26, h - 6, wopt({ shutter: null, box: null }))
      return
    }
    for (const [ci, cx] of cols.entries()) {
      let x = W * cx
      if (ground) {
        if (ci === 1 || (spec.shop && ci === 0)) continue
        const edge = doorX + (ci === 0 ? -1 : 1) * ((spec.doorW ?? 70) / 2 + 12)
        x = ci === 0 ? (x0 + edge) / 2 : (x1 + edge) / 2
        if (spec.shop) continue
      }
      const tall = f.tall && ci === 1
      s += windowAt(kind, x, tall ? sill + 12 : sill, tall ? w + 6 : w, tall ? h + 18 : h, wopt(tall ? { box: null, shutter: f.tallShutters ? shutter : null } : {}))
      if (!ground && ci === 0) windows.push([x, sill])
      if (tall) s += balcony(x, sill + 14, w + 62, shade) + (f.boxes ? windowBox(x, sill - 17, w + 44, blooms) : '')
    }
    if (f.balcony === 'full') s += balcony(W / 2, sill + 10, W - 40, shade)
    if (f.dots) for (const cx of [0.345, 0.655]) s += C(W * cx, sill - h - 2, 8, TRIM) + C(W * cx, sill - h - 2, 4.4, GLASS)
  })

  // ---- the ground floor: the stone foot of the house, the door, its extras ----
  s += R(4, H - 34, W - 8, 34, 4, STONE) + R(4, H - 34, W - 8, 6, 3, TRIM)
  s += R(W - 40, H - 28, 36, 28, 0, TRIM_SHADE, 'opacity="0.7"')
  // the tide line: a darker damp band and a little green weed
  s += R(4, H - 12, W - 8, 12, 0, '#D9C2AE', 'opacity="0.85"')
  let weed = `M4 ${H}V${H - 5}`
  for (let x = 4; x < W - 8; x += 18) weed += `q4.5 -5 9 0t9 0`
  s += P(`${weed}V${H}Z`, '#7FCFA5', 'opacity="0.85"')
  const dw = spec.doorW ?? 70
  const dh = spec.doorH ?? 112
  if (spec.shop) {
    // The mask shop's window: masks on show under a striped awning.
    const sx = 26
    const sw = W * spec.shop - 30
    const sy = H - 132
    s += R(sx - 6, sy - 6, sw + 12, 92, 6, TRIM) + R(sx, sy, sw, 80, 3, '#FFE3EE') + R(sx, sy, sw, 80, 3, GLASS_LIGHT, 'opacity="0.45"')
    s += R(sx, sy + 62, sw, 18, 0, '#D8367F', 'opacity="0.25"')
    s += miniMask(sx + sw * 0.24, sy + 44, 1.05, '#FF4F9A', '#8FE3C8') + miniMask(sx + sw * 0.73, sy + 50, 1.05, '#FFC83D', '#B9A6F5') + miniMask(sx + sw * 0.5, sy + 26, 0.8, '#B9A6F5', null)
    s += R(sx - 10, sy + 80, sw + 20, 9, 3.5, TRIM) + R(sx - 10, sy + 85, sw + 20, 4, 2, TRIM_SHADE)
    s += awning(sx - 12, sy - 34, sw + 24, 26, '#FF6B9E', '#FFF7F0')
    // the shop's sign: a golden mask on a bracket (no writing)
    s += S(`M${doorX} ${H - dh - 62}v10`, '#8A5B3D', 3) + S(`M${doorX - 22} ${H - dh - 64}h44`, '#8A5B3D', 4)
    s += C(doorX, H - dh - 36, 20, '#FFF7F0') + C(doorX, H - dh - 36, 20, '#FFC2D6', 'opacity="0.6"') + miniMask(doorX, H - dh - 33, 0.56, '#FFC83D', '#FF4F9A')
  }
  s += door(doorKind, doorX, H - 12, dw, dh, doorWood, { id: name, fanlight: spec.fanlight })
  if (spec.heart) {
    // The pink house: a heart-shaped window over the door.
    s += C(doorX, H - dh - 48, 21, TRIM) + heart(doorX, H - dh - 49, 12.5, GLASS) + heart(doorX - 3, H - dh - 51, 5, GLASS_LIGHT)
  }
  if (spec.lamp) s += lamp(doorX + dw / 2 + 20, H - dh + 8)
  if (spec.pots) for (const side of [-1, 1]) {
    const px = doorX + side * (dw / 2 + 36)
    s += C(px - 5, H - 34, 9, '#48A96C') + C(px + 5, H - 37, 10, '#73CF86') + flower(px - 4, H - 40, 4.4, blooms[0]) + flower(px + 6, H - 44, 4.4, blooms[1] ?? blooms[0])
    s += P(`M${px - 11} ${H - 28}h22l-3 16h-16z`, ROOF[0]) + P(`M${px} ${H - 28}h11l-3 16h-8z`, ROOF[1], 'opacity="0.6"') + R(px - 13, H - 31, 26, 6, 3, ROOF[2])
  }
  save(`house-${name}`, W, H, title, s)
  return { name, W, H, window: windows[spec.peekFloor ?? Math.max(0, windows.length - 1)] }
}

const HOUSES = [
  house('butter', 'A yellow canal house', {
    H: 480, aspect: 0.658, doorShare: 0.5, wall: ['#FBE38A', '#E8C352', '#FFF3BF'], shutter: ['#57B37C', '#3E9E78'], chimneys: [0.2, 0.8], doorWood: ['#57B37C', '#3E9E78', '#8AD3A4'], blooms: ['#FF6B6B', '#FF8FB8', '#FFF7F0'],
    floors: [{ kind: 'arch' }, { kind: 'arch', tall: true, boxes: true }, { kind: 'arch', h: 62 }], bricks: [[0.08, 0.6], [0.78, 0.33]],
  }),
  house('coral', 'A red canal house', {
    H: 470, aspect: 0.65, doorShare: 0.5, doorKind: 'gothic', wall: ['#F07A68', '#D4574F', '#F9A292'], shutter: ['#B17D56', '#8A5B3D'], chimneys: [0.78],
    floors: [{ kind: 'gothic', shutters: false, dots: true, h: 70 }, { kind: 'gothic', loggia: 4, w: 36, h: 70, sides: null }, { kind: 'rect', w: 38, h: 54 }], bricks: [[0.74, 0.62], [0.07, 0.3]], doorH: 116,
  }),
  house('lavender', 'A purple canal house', {
    H: 500, aspect: 0.582, doorShare: 0.5, wall: ['#C6B5F8', '#A28EE6', '#E3D9FF'], shutter: ['#8B78E6', '#6A57C7'], chimneys: [0.24], doorKind: 'gothic', doorH: 118, blooms: ['#FF8FB8', '#FFF7F0', '#FFE27A'],
    floors: [{ kind: 'gothic', h: 78 }, { kind: 'gothic', h: 78, boxes: true }, { kind: 'gothic', h: 60, w: 38 }], pots: true, bricks: [[0.72, 0.52]],
  }),
  house('maskshop', "Gino's mask shop", {
    H: 450, aspect: 0.633, doorShare: 0.78, wall: ['#FFF1DF', '#EBD3B7', '#FFFFFF'], shutter: ['#3FC1CF', '#1F9CB3'], chimneys: [0.74], shop: 0.58, doorW: 64, doorH: 108, blooms: ['#FF4F9A', '#FFC83D', '#B9A6F5'],
    floors: [{ kind: 'arch', boxes: true }, { kind: 'arch', curtain: '#FFC2D6' }, { kind: 'arch' }], bricks: [[0.08, 0.42]],
  }),
  house('mint', 'A green canal house', {
    H: 440, aspect: 0.652, doorShare: 0.48, wall: ['#9BE6C9', '#69CBA8', '#D0F6E8'], shutter: ['#3E9E78', '#2B7A5F'], roof: 'gable', topPad: 34, blooms: ['#FF6B6B', '#FFF7F0', '#FFC83D'],
    floors: [{ kind: 'rect', h: 60 }, { kind: 'rect', h: 60, boxes: true, balcony: null }, { kind: 'rect', h: 54 }], bricks: [[0.76, 0.56]],
  }),
  house('peach', 'An orange canal house', {
    H: 360, aspect: 0.887, doorShare: 0.5, wall: ['#FFAB69', '#EC8A48', '#FFCDA0'], shutter: ['#57B37C', '#3E9E78'], roof: 'flat', topPad: 58, fanlight: true, doorW: 78, doorH: 118, blooms: ['#FFF7F0', '#FF8FB8', '#FFE27A'],
    floors: [{ kind: 'rect', h: 64, boxes: true }, { kind: 'rect', h: 56 }], pots: true, bricks: [[0.06, 0.52], [0.8, 0.5], [0.3, 0.86]], cols: [0.16, 0.5, 0.84],
  }),
  house('pink', 'The pink house', {
    H: 480, aspect: 0.627, doorShare: 0.5, wall: ['#FF9CC0', '#EC72A3', '#FFC9DE'], shutter: ['#FF4F9A', '#D8367F'], finial: true, heart: true, doorW: 62, doorH: 96, blooms: ['#FFF7F0', '#FFE27A', '#B9A6F5', '#FF4F9A'],
    floors: [{ kind: 'arch', boxes: true }, { kind: 'arch', boxes: true, curtain: '#FFF7F0' }, { kind: 'arch', h: 60, boxes: true }], pots: true,
  }),
  house('sky', 'A blue canal house', {
    H: 470, aspect: 0.662, doorShare: 0.53, wall: ['#93D2FF', '#62B3EC', '#CDEBFF'], shutter: ['#FFF7F0', '#DCCFE8'], chimneys: [0.18, 0.84],
    floors: [{ kind: 'rect', h: 62 }, { kind: 'arch', loggia: 3, w: 40, h: 70, sides: 'rect' }, { kind: 'rect', h: 54 }], bricks: [[0.75, 0.3]],
  }),
]

// =====================================================================================================================
// Bridges, the far city, clouds, the washing line (flat look)
// =====================================================================================================================
function bridge(name, W, H, rise) {
  // A brick footbridge seen from the side: an arch you can see through, pale stone along its edge, a railing on top.
  const BRICK = ['#F3B79E', '#DE957C', '#FBD3C1']
  const deck = (x) => H * 0.42 - rise * Math.sin((Math.PI * x) / W) // the road over the top
  let top = `M0 ${deck(0)}`
  for (let x = 0; x <= W; x += W / 24) top += `L${x} ${deck(x)}`
  const ax0 = W * 0.2
  const ax1 = W * 0.8
  const ay = Math.max(deck(W / 2) + 22, H - (ax1 - ax0) / 2 - 2)
  const arch = `M${ax1} ${H}V${ay + (ax1 - ax0) / 2}A${(ax1 - ax0) / 2} ${(ax1 - ax0) / 2} 0 0 0 ${ax0} ${ay + (ax1 - ax0) / 2}V${H}`
  let s = P(`${top}V${H}H${ax1}${arch.slice(arch.indexOf('V'))}H0Z`, BRICK[0])
  // the arch's pale stone ring, and shade on the right pier
  s += `<path d="M${ax1} ${H}V${ay + (ax1 - ax0) / 2}A${(ax1 - ax0) / 2} ${(ax1 - ax0) / 2} 0 0 0 ${ax0} ${ay + (ax1 - ax0) / 2}V${H}" fill="none" stroke="${TRIM}" stroke-width="11"/>`
  s += P(`M${ax1 + 5.5} ${H}V${deck(ax1) + 10}L${W} ${deck(W) + 10}V${H}Z`, BRICK[1], 'opacity="0.5"')
  for (const [bx, by] of [[0.05, 0.62], [0.1, 0.8], [0.88, 0.66], [0.92, 0.84], [0.03, 0.9]]) s += R(W * bx, H * by, 16, 7, 2.5, BRICK[2], 'opacity="0.8"')
  // coping and railing
  let cope = `M0 ${deck(0)}`
  let rail = `M0 ${deck(0) - 24}`
  for (let x = 0; x <= W; x += W / 24) (cope += `L${x} ${deck(x)}`), (rail += `L${x} ${deck(x) - 24}`)
  for (let i = 0; i <= 16; i++) {
    const x = 6 + (i * (W - 12)) / 16
    s += R(x - 2.5, deck(x) - 24, 5, 24, 2, i % 2 ? TRIM_SHADE : TRIM)
  }
  s += S(cope, TRIM_SHADE, 9, 'transform="translate(0 2)"') + S(cope, TRIM, 8) + S(rail, TRIM, 7) + S(rail, TRIM_SHADE, 2.5, 'transform="translate(0 2)"')
  save(`bridge-${name}`, W, H, 'A footbridge over a side canal', s)
}
bridge('low', 340, 115.5, 26)
bridge('mid', 340, 185, 56)

// The far city is hazy: pale, a little lavender, no dark tones, so it sits back behind the houses.
const HAZE = { wall: ['#F6E6DF', '#F1DCCB', '#E6DEF3', '#DDEDE6', '#F5D8DF', '#F3E3C8'], roof: '#F0B7A3', roofShade: '#E3A092', win: '#C3B8E0', white: '#FBF4EF', whiteShade: '#E8DEEA', brick: '#F1C2B0', brickShade: '#E3AC9F', copper: '#B5DDCB', copperShade: '#96C8B6' }

{
  // The bell tower: a brick shaft, a white belfry with arches, a green spire with a golden tip.
  const W = 87
  const H = 500
  let s = R(22, 150, 43, 350, 0, HAZE.brick) + R(49, 150, 16, 350, 0, HAZE.brickShade)
  for (let y = 180; y < 480; y += 62) s += R(40, y, 7, 20, 3.5, HAZE.win)
  for (const x of [29, 58]) s += R(x - 1.5, 156, 3, 344, 1.5, HAZE.brickShade, 'opacity="0.6"')
  s += R(14, 142, 59, 12, 4, HAZE.white) + R(14, 149, 59, 5, 2.5, HAZE.whiteShade)
  s += R(18, 92, 51, 52, 3, HAZE.white) + R(52, 92, 17, 52, 3, HAZE.whiteShade)
  for (const x of [28.5, 43.5, 58.5]) s += P(opening('arch', x, 140, 10, 36), HAZE.win)
  s += R(13, 84, 61, 11, 4, HAZE.white) + R(13, 90, 61, 5, 2.5, HAZE.whiteShade)
  s += R(22, 60, 43, 26, 2, HAZE.brick) + R(49, 60, 16, 26, 2, HAZE.brickShade)
  s += P('M20 62L43.5 12L67 62Z', HAZE.copper) + P('M43.5 12L67 62H43.5Z', HAZE.copperShade)
  s += C(43.5, 9, 5.5, '#FFD873') + C(42, 7.5, 2, '#FFEBB0')
  save('far-belltower', W, H, 'A bell tower, far away', s)
}
{
  // A big dome over the rooftops, with a small one beside it.
  const W = 488
  const H = 320
  let s = ''
  const block = (x, y, w, c, roof = true) => {
    s += R(x, y, w, H - y, 0, HAZE.wall[c]) + R(x + w * 0.72, y, w * 0.28, H - y, 0, '#B9A6D9', 'opacity="0.13"')
    if (roof) s += P(`M${x - 4} ${y}L${x + 8} ${y - 14}H${x + w - 8}L${x + w + 4} ${y}Z`, HAZE.roof) + P(`M${x + w * 0.6} ${y - 14}H${x + w - 8}L${x + w + 4} ${y}H${x + w * 0.7}Z`, HAZE.roofShade, 'opacity="0.6"')
    for (let wy = y + 16; wy < H - 20; wy += 30) for (let wx = x + 12; wx < x + w - 12; wx += 22) s += R(wx, wy, 8, 13, 4, HAZE.win, 'opacity="0.55"')
  }
  block(0, 196, 86, 0)
  block(82, 170, 60, 3)
  block(372, 182, 70, 4)
  block(430, 204, 58, 5)
  // the small dome
  block(300, 150, 78, 1, false)
  s += P('M306 152A33 36 0 0 1 372 152Z', HAZE.copper) + P('M339 116A33 36 0 0 1 372 152H339Z', HAZE.copperShade, 'opacity="0.7"') + R(300, 148, 78, 8, 4, HAZE.white) + R(336, 100, 6, 18, 3, HAZE.white) + C(339, 98, 4.5, '#FFD873')
  // the big one: a white front with columns, a drum with windows, the dome and its lantern
  s += R(136, 176, 170, 144, 0, HAZE.white) + R(258, 176, 48, 144, 0, HAZE.whiteShade)
  s += P('M130 178L221 138L312 178Z', HAZE.white) + P('M221 138L312 178H221Z', HAZE.whiteShade) + C(221, 164, 8, HAZE.win, 'opacity="0.7"')
  for (const x of [152, 186, 256, 290]) s += R(x - 5, 186, 10, 134, 4, '#FFFFFF', 'opacity="0.8"')
  s += P(opening('arch', 221, 320, 36, 96), HAZE.win, 'opacity="0.75"')
  s += R(160, 112, 122, 34, 3, HAZE.white) + R(246, 112, 36, 34, 3, HAZE.whiteShade)
  for (let x = 174; x < 276; x += 19) s += P(opening('arch', x, 142, 9, 22), HAZE.win, 'opacity="0.8"')
  s += R(152, 142, 138, 9, 4.5, HAZE.white) + R(152, 147, 138, 4, 2, HAZE.whiteShade)
  s += P('M160 114A61 68 0 0 1 282 114Z', HAZE.copper) + P('M221 46A61 68 0 0 1 282 114H221Z', HAZE.copperShade, 'opacity="0.75"') + P('M172 104A50 56 0 0 1 204 52A64 70 0 0 0 186 104Z', '#D3ECE0', 'opacity="0.8"')
  s += R(154, 108, 134, 9, 4.5, HAZE.white)
  s += R(211, 24, 20, 26, 4, HAZE.white) + R(223, 24, 8, 26, 4, HAZE.whiteShade) + P('M207 26A14 13 0 0 1 235 26Z', HAZE.copper) + R(219.5, 2, 3, 13, 1.5, '#FFD873') + C(221, 3, 4, '#FFD873')
  save('far-dome', W, H, 'A dome over the rooftops, far away', s)
}
{
  // A row of far houses: pale walls, low red roofs, chimneys, a little tower.
  const W = 594
  const H = 210
  let s = ''
  const row = [
    [0, 60, 62, 0], [58, 34, 50, 1], [104, 74, 70, 2], [170, 48, 44, 3], [210, 20, 34, 5], [240, 66, 74, 4], [310, 40, 56, 0], [362, 78, 66, 1], [424, 52, 48, 2], [468, 28, 54, 3], [518, 64, 76, 4],
  ]
  for (const [x, y, w, c] of row) {
    s += R(x, y, w, H - y, 0, HAZE.wall[c]) + R(x + w * 0.74, y, w * 0.26, H - y, 0, '#B9A6D9', 'opacity="0.13"')
    s += P(`M${x - 3} ${y}L${x + 7} ${y - 12}H${x + w - 7}L${x + w + 3} ${y}Z`, HAZE.roof) + P(`M${x + w * 0.62} ${y - 12}H${x + w - 7}L${x + w + 3} ${y}H${x + w * 0.72}Z`, HAZE.roofShade, 'opacity="0.6"')
    if (c % 2 === 0) s += R(x + w * 0.2, y - 26, 7, 16, 1.5, HAZE.brick) + P(`M${x + w * 0.2 - 3} ${y - 32}h13l-3 7h-7z`, HAZE.brick)
    for (let wy = y + 14; wy < H - 14; wy += 28) for (let wx = x + 10; wx < x + w - 14; wx += 19) s += R(wx, wy, 7, 12, 3.5, HAZE.win, 'opacity="0.5"')
  }
  // a little tower with a pointed cap, to break the line
  s += P('M214 22L227 2L240 22Z', HAZE.copper)
  save('far-rooftops', W, H, 'Rooftops, far away', s)
}
{
  const puff = (list, w, h, title, name) => {
    let s = ''
    for (const [x, y, r] of list) s += C(x, y, r, '#FFFFFF')
    s += R(list[0][0] - list[0][2] * 0.4, h - 26, w - (list[0][0] - list[0][2] * 0.4) * 2, 24, 12, '#FFFFFF')
    s += R(list[0][0], h - 13, w - list[0][0] * 2, 11, 5.5, '#E4DDF6')
    save(name, w, h, title, `<g opacity="0.94">${s}</g>`)
  }
  puff([[40, 68, 26], [84, 52, 36], [136, 40, 38], [186, 56, 32], [222, 72, 22]], 251, 100, 'A long cloud', 'cloud-1')
  puff([[34, 66, 26], [74, 42, 38], [116, 62, 30]], 150, 100, 'A little cloud', 'cloud-2')
}
{
  // The washing line: a dress, a stripy top, two socks, a towel and shorts, pegged to a rope.
  const W = 382
  const H = 100
  const rope = (x) => 8 + 14 * Math.sin((Math.PI * x) / W)
  let s = S(`M2 8Q${W / 2} 36 ${W - 2} 8`, '#B17D56', 3)
  const peg = (x) => R(x - 2.5, rope(x) - 6, 5, 13, 2, '#E5B78F')
  // dress
  let y = rope(52)
  s += P(`M38 ${y}h28l10 16l-9 6l-3 -5l12 46q-24 9 -48 0l12 -46l-3 5l-9 -6z`, '#FF8FB8') + P(`M52 ${y}h14l10 16l-9 6l-3 -5l12 46q-12 4.5 -24 4.5z`, '#E7699C', 'opacity="0.5"') + P(`M45 ${y}q7 9 14 0z`, '#FFF7F0') + peg(40) + peg(64)
  // stripy top
  y = rope(122)
  s += P(`M104 ${y}h36l14 14l-9 9l-7 -6v36h-32v-36l-7 6l-9 -9z`, '#FFF7F0')
  for (const dy of [14, 28, 42]) s += R(106, y + dy, 32, 6, 0, '#6EC3E6')
  s += P(`M122 ${y}h18l14 14l-9 9l-7 -6v36h-16z`, '#4B3A8C', 'opacity="0.1"') + P(`M114 ${y}q8 9 16 0z`, '#6EC3E6') + peg(108) + peg(136)
  // socks
  for (const x of [178, 200]) {
    y = rope(x)
    s += P(`M${x - 7} ${y}h14v24q0 6 -6 9l-12 6q-8 2 -9 -5q0 -5 6 -7l7 -4z`, '#FFE27A') + R(x - 7, y, 14, 8, 2, '#FF9C57') + peg(x)
  }
  // towel
  y = rope(256)
  s += R(232, y - 2, 48, 60, 4, '#B9A6F5') + R(256, y - 2, 24, 60, 4, '#937EE0', 'opacity="0.45"') + R(232, y + 40, 48, 6, 0, '#DDD2FF') + R(232, y + 49, 48, 3, 0, '#DDD2FF') + peg(238) + peg(274)
  // shorts
  y = rope(326)
  s += P(`M306 ${y}h40l4 44h-18l-6 -22l-6 22h-18z`, '#8FE3C8') + P(`M326 ${y}h20l4 44h-18l-6 -22z`, '#5CC6A6', 'opacity="0.55"') + R(306, y, 40, 8, 2, '#5CC6A6') + peg(310) + peg(342)
  save('laundry', W, H, 'Washing on a line', s)
}

// =====================================================================================================================
// What she plays with (Italy's ink line)
// =====================================================================================================================
{
  // The gondola: a long dark boat with a golden comb on its prow and a red seat.
  const hull = 'M12 22C2 50 22 86 62 93L236 95C270 93 290 60 293 12L280 13C278 40 268 56 250 59Q150 70 50 59C36 56 28 42 25 22Z'
  let s = inked(
    7,
    P('M279 18C275 6 284 1 293 2C300 4 301 10 296 13L302 16L295 19L302 23L295 26L301 30L292 33L281 31Z', '#FFC83D'),
    R(148, 42, 42, 26, 9, '#E8574F'),
    P(hull, '#4D4480'),
    C(17, 20, 8, '#FFC83D'),
  )
  s += P('M26 76C38 88 50 92 62 93L236 95C254 94 268 85 279 66C262 81 244 85 230 85L66 84C50 83 37 81 26 76Z', '#383266')
  s += P('M14 30C12 44 18 58 30 70C22 56 20 44 22 30Z', '#7469AD')
  s += S('M27 46C34 62 44 66 56 67Q150 78 248 67C264 65 277 50 283 30', '#FFC83D', 4.5)
  s += S('M156 49q13 -6 26 0', '#F28C8C', 3) + heart(169, 57, 5, '#FF8FB8')
  s += C(15, 18, 2.6, '#FFE189') + S('M286 8q4 -3 8 0', '#FFE189', 2.4)
  for (const x of [96, 208]) s += heart(x, 80, 4.5, '#FF8FB8')
  save('boat-gondola', 304, 112, 'A gondola', s)
}
{
  // The swan boat: pink, with a wing on her side, a curved neck and a little gold crown.
  const body = 'M50 96C34 86 20 64 12 34C1 64 5 96 24 119C40 141 70 153 104 153H214C250 153 275 131 275 104C275 90 263 82 250 84C238 86 228 96 206 96Z'
  const neck = 'M240 108C266 100 270 76 252 62C238 51 242 34 256 32'
  const crown = 'M246 20l1 -12l6 7l6 -10l6 10l6 -7l1 12z'
  let s = inked(7, R(112, 84, 84, 20, 8, '#B9A6F5'), P(body, '#FF9CC0'))
  s += P('M24 119C40 141 70 153 104 153H214C240 153 259 142 269 124C251 139 230 143 210 143H108C76 143 46 135 24 119Z', '#E7699C')
  s += S(neck, INK, 34) + inked(7, P('M272 26L298 35L274 44Z', '#FF9C57'), C(259, 34, 17, '#FF9CC0'), P(crown, '#FFC83D'))
  s += S(neck, '#FF9CC0', 27) + C(259, 34, 17, '#FF9CC0') + P(crown, '#FFC83D') + C(259, 13, 2, '#FF4F9A')
  s += S('M275 35.500h17', INK, 2.2)
  s += happyEye(262, 32, 10) + S('M268 30l4 -2.500', EYE, 2.2) + blush(256, 42, 5.5, 3.5)
  // wing and tail feathers
  s += inked(6, P('M92 104C120 92 170 94 206 108C200 122 188 132 172 134C168 140 156 144 144 142C136 146 122 146 112 140C92 136 72 126 62 110C74 112 84 110 92 104Z', '#FFC9DE'))
  s += S('M100 116q36 10 78 2M112 128q22 6 44 2', '#E7699C', 2.8) + S('M18 52q8 22 24 36M10 70q10 20 26 30', '#E7699C', 2.8)
  s += S('M238 112q16 -4 22 -18', '#FFC9DE', 5, 'opacity="0.9"')
  save('boat-swan', 304, 163, 'A swan boat', s)
}
{
  // The bathtub: white with pink hearts, golden feet and tap, bubbles, a rubber duck on the rim.
  let s = ''
  s += tube('M30 48V22q0 -10 10 -10h8', '#FFC83D', 7) + inked(6, R(44, 8, 12, 12, 4, '#FFC83D'))
  s += inked(
    7,
    P('M62 104q-10 6 -8 20q0 10 12 10q10 0 10 -10q0 -6 6 -12z', '#FFC83D'),
    P('M242 104q10 6 8 20q0 10 -12 10q-10 0 -10 -10q0 -6 -6 -12z', '#FFC83D'),
    P('M24 54C24 96 50 113 84 113H220C254 113 280 96 280 54Z', '#FFFDF8'),
    R(12, 42, 280, 18, 9, '#FFFDF8'),
  )
  s += P('M30 76C38 102 58 113 84 113H220C246 113 266 102 274 76C262 96 244 103 220 103H84C60 103 42 96 30 76Z', '#E4DDF6')
  s += R(18, 46, 268, 5, 2.5, '#FFFFFF') + R(16, 53, 272, 5, 2.5, '#E4DDF6')
  for (const [x, y] of [[80, 82], [152, 86], [224, 82]]) s += heart(x, y, 8, '#FF8FB8')
  for (const [x, y] of [[116, 88], [188, 88]]) s += heart(x, y, 4.5, '#FFC4DA')
  // bubbles
  for (const [x, y, r] of [[92, 34, 9], [108, 28, 6], [206, 34, 8], [84, 20, 5], [220, 24, 5]]) s += C(x, y, r, '#FFFFFF', `stroke="#A8DCFF" stroke-width="2.5"`) + C(x - r * 0.3, y - r * 0.3, r * 0.25, '#A8DCFF')
  // the rubber duck
  s += inked(6, P('M262 30l14 3l-13 5z', '#FF9C57'), E(246, 38, 17, 11, '#FFE27A'), C(254, 26, 10, '#FFE27A'))
  s += C(256, 24, 2.4, EYE) + P('M236 38q8 6 16 0q-8 -4 -16 0z', '#F2C94C')
  save('boat-bathtub', 304, 139, 'A bathtub boat', s)
}
{
  // The pizza boat: a slice on its side, the fat crust at the back, cheese running over the edge.
  let s = inked(
    7,
    P('M40 52L286 56C297 56 299 65 291 70C240 93 150 99 60 97C40 97 28 85 28 70Z', '#F2B872'),
    P('M20 72C6 52 14 22 40 19C62 17 72 34 68 54C66 72 52 85 38 85C29 85 23 80 20 72Z', '#F2B872'),
  )
  s += P('M34 84C40 92 50 97 60 97C150 99 240 93 291 70C240 84 150 89 62 87C50 87 40 86 34 84Z', '#DE9A52')
  // sauce, then cheese, running over the edge
  s += P('M56 50H282C294 50 297 58 289 62C282 66 274 62 266 64C256 66 256 78 246 78C236 78 236 66 224 66C210 66 210 82 198 82C186 82 188 66 174 66C160 66 162 76 150 76C138 76 140 66 126 66C112 66 114 84 102 84C90 84 92 68 80 66C68 64 60 62 56 56Z', '#E8574F')
  s += P('M60 48H280C290 48 293 54 286 57C278 60 272 56 264 58C254 60 254 70 246 70C238 70 238 60 226 60C212 60 212 74 200 74C188 74 190 60 176 60C162 60 162 68 152 68C142 68 142 60 128 60C114 60 114 76 104 76C94 76 94 62 82 60C72 58 64 56 60 52Z', '#FFF3D6')
  s += inked(5, P('M104 50a16 7 0 0 1 32 0z', '#D9485E'), P('M176 50a16 7 0 0 1 32 0z', '#D9485E'), P('M236 50C240 36 256 32 268 38C262 48 250 52 236 50Z', '#5DBB7A'), P('M142 50C144 38 156 34 166 38C162 47 152 51 142 50Z', '#5DBB7A'))
  s += S('M242 47q12 -8 20 -7M147 47q9 -7 15 -7', '#3E9E78', 2.2)
  s += E(34, 36, 9, 6, '#FFD9A0', 'transform="rotate(-30 34 36)"') + C(52, 66, 4, '#DE9A52') + C(30, 60, 3, '#DE9A52') + C(46, 46, 2.6, '#DE9A52')
  save('boat-pizza', 304, 113, 'A pizza boat', s)
}
for (const [name, a, b, title] of [['blue', '#6EC3E6', '#3FA5D0', 'A blue striped mooring post'], ['pink', '#FF8FB8', '#E7699C', 'A pink striped mooring post']]) {
  // A mooring post ("palina"): a candy-striped pole with a golden ball on top.
  let stripes = ''
  for (let y = -10; y < 210; y += 34) stripes += P(`M10 ${y + 22}L38 ${y}v17L10 ${y + 39}z`, a)
  let s = inked(7, R(14, 26, 20, 180, 5, '#FFFDF8'), R(9, 22, 30, 11, 5, '#FFC83D'), C(24, 13, 10, '#FFC83D'))
  s += `<defs><clipPath id="p"><rect x="14" y="26" width="20" height="180" rx="5"/></clipPath></defs><g clip-path="url(#p)">${stripes}${R(27, 26, 7, 180, 0, b, 'opacity="0.35"')}</g>`
  s += R(9, 22, 30, 11, 5, '#FFC83D') + R(9, 28, 30, 5, 2.5, '#EBA123') + C(24, 13, 10, '#FFC83D') + C(20.5, 9.500, 3, '#FFE189')
  save(`post-${name}`, 48, 200, title, s)
}
{
  // The water bus (vaporetto): yellow and white, a row of windows, a little flag at the back.
  let s = tube('M26 60V16', '#C99266', 3, 5)
  s += inked(5, P('M27 16h30v20h-30z', '#FFF7F0'))
  s += R(27, 16, 10, 20, 0, '#5DBB7A') + R(47, 16, 10, 20, 0, '#E8574F')
  s += inked(
    7,
    R(60, 12, 286, 14, 7, '#FFF7F0'),
    P('M72 24H334V64H72Z', '#FBEA9A'),
    P('M8 60H402C412 60 416 68 410 77C400 92 386 100 366 100H42C24 100 10 84 8 60Z', '#FFFDF8'),
  )
  s += P('M12 74C18 90 28 100 42 100H366C386 100 400 92 410 77Z', '#5DBB7A') + P('M20 88C26 96 32 100 42 100H366C380 100 392 96 400 88Z', '#3E9E78')
  s += R(10, 66, 402, 8, 0, '#FFC83D') + R(72, 24, 262, 6, 0, '#ECC95C', 'opacity="0.7"')
  for (let i = 0; i < 6; i++) {
    const x = 84 + i * 41
    s += R(x, 34, 30, 22, 7, INK) + R(x + 2.5, 36.500, 25, 17, 5, '#A8DCFF') + P(`M${x + 2.5} ${45}v-3.500q0 -5 5 -5h8z`, '#D6EEFF')
  }
  // someone waving in two of the windows
  s += C(140, 50, 6, '#FFB061') + C(263, 50, 6, '#B9B4CE')
  s += inked(5, C(374, 76, 10, '#FFFDF8')) + C(374, 76, 10, '#E8574F') + C(374, 76, 4.5, '#FFFDF8') + S('M374 66v20M364 76h20', '#FFFDF8', 3)
  s += S('M346 60V44h40V60', INK, 3.5) + S('M366 44v16', INK, 3)
  save('vaporetto', 420, 117, 'A water bus', s)
}
{
  // The ambulance boat: white with an orange stripe, a pink heart and a blue light.
  let s = inked(
    6,
    P('M118 16a9 9 0 0 1 18 0z', '#6EC3E6'),
    P('M66 48V26C66 20 70 16 76 16H176C190 16 200 22 208 32L224 48Z', '#FFFDF8'),
    P('M6 46H284C295 46 297 55 291 62C281 74 268 80 250 80H34C18 80 8 66 6 46Z', '#FFFDF8'),
  )
  s += C(124, 11, 2.2, '#D6EEFF')
  s += P('M10 58H293Q292 61 291 62Q286 68 280 72H22Q14 66 10 58Z', '#FF9C57') + P('M22 72H280Q268 80 250 80H34Q27 78 22 72Z', '#E4DDF6')
  s += R(78, 24, 40, 20, 5, INK) + R(80.500, 26.500, 35, 15, 3, '#A8DCFF') + P('M128 24h44q14 0 24 20h-68z', INK) + P('M130.500 26.500h41q11 0 19 15h-60z', '#A8DCFF') + P('M130.500 26.500h20l-12 15h-8z', '#D6EEFF')
  s += C(52, 62, 13, '#FFFDF8') + heart(52, 62, 8, '#FF4F9A')
  s += S('M236 46V34h30', INK, 3.5)
  save('ambulance', 300, 93, 'An ambulance boat', s)
}
{
  // The fire boat: red, with a white cabin and a golden water cannon that points up.
  let s = tube('M150 60L176 18', '#FFC83D', 9, 6) + inked(6, P('M168 22l10 -16l12 8l-10 16z', '#FFC83D'), R(136, 56, 30, 14, 5, '#EBA123'))
  s += inked(
    7,
    R(58, 22, 44, 30, 7, '#FFFDF8'),
    P('M36 74V52C36 46 40 42 46 42H124C130 42 134 46 134 52V74Z', '#FFFDF8'),
    P('M6 70H286C296 70 298 80 292 88C282 104 268 112 250 112H38C20 112 8 94 6 70Z', '#E8574F'),
  )
  s += P('M12 92C18 104 26 112 38 112H250C268 112 282 104 292 88C276 98 262 102 250 102H40C28 102 18 98 12 92Z', '#C4423B')
  s += R(8, 78, 286, 7, 0, '#FFFDF8') + R(52, 18, 56, 8, 4, '#E8574F')
  s += R(66, 30, 28, 16, 5, INK) + R(68.500, 32.500, 23, 11, 3, '#A8DCFF')
  for (const x of [46, 78, 106]) s += C(x + 6, 59, 8.5, INK) + C(x + 6, 59, 6, '#A8DCFF') + C(x + 4, 57, 2, '#D6EEFF')
  s += inked(5, C(228, 92, 10, '#FFFDF8')) + C(228, 92, 10, '#FFC83D') + C(228, 92, 4.5, '#FFFDF8')
  s += S('M196 70V56h56V70M224 56v14', INK, 3.5)
  s += C(180, 12, 2.5, '#FFE189')
  save('fireboat', 300, 134, 'A fire boat', s)
}

// ---------- critters ----------
// Flat like the houses (no outline): each form is a base with a cool shade on its lower right and a small light.
let forms = 0
/** A flat form: the shape in `fill`, then its tones and markings, cut to the shape. */
function form(d, fill, ...tones) {
  const id = `f${++forms}`
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>${P(d, fill)}<g clip-path="url(#${id})">${tones.join('')}</g>`
}
const oval = (cx, cy, rx, ry = rx) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 1 ${rx * 2} 0a${rx} ${ry} 0 1 1 ${-rx * 2} 0Z`
/** A round form lit from the top left: `t` is [base, shade, light]. */
const ball = (cx, cy, rx, ry, t, ...marks) =>
  form(oval(cx, cy, rx, ry), t[1], E(cx - rx * 0.13, cy - ry * 0.13, rx * 1.01, ry * 1.01, t[0]), E(cx - rx * 0.5, cy - ry * 0.6, rx * 0.3, ry * 0.15, t[2], `transform="rotate(-38 ${cx - rx * 0.5} ${cy - ry * 0.6})"`), ...marks)

// The pigeons wear the gondolier's own tones (puppets/Gino.tsx).
const PIGEON = {
  body: ['#CBC9E8', '#ABA8D3', '#DEDCF3'],
  head: ['#9BA3D6', '#838BC4', '#B4BAE4'],
  wing: ['#B7B5DE', '#9D9BCF', '#CFCDEC'],
  feather: '#8F8DC4',
  tip: '#6A68A6',
  deep: '#59578F',
  green: ['#6FC3A4', '#4FA58B', '#9ADFC0'],
  purple: ['#A779CF', '#8C60B8'],
  beak: ['#F9B45F', '#EC9548'],
  feet: ['#F58E57', '#DD7342'],
}
/** A small dark eye in a white ring, so it shows on a blue head. */
const ringEye = (x, y, r) => C(x, y, r * 1.3, '#fff') + eye(x, y, r)
/** A pigeon's tail (stretched out behind when it flies), body, neck and head, turned right; its wing and feet go on
 *  top and behind. */
function pigeonBird(flying = false) {
  let s = flying
    ? form('M38 56L-26 76C-31 78 -30 88 -24 90L42 88Z', PIGEON.feather, P('M-34 68L-10 66L-5 96H-34Z', PIGEON.tip), S('M-30 83L30 73', PIGEON.deep, 2.4))
    : form('M34 60L4 80C0 83 1 91 6 93L38 88Z', PIGEON.feather, P('M0 76L18 70L24 96H0Z', PIGEON.tip), S('M2 87L30 74', PIGEON.deep, 2.4))
  s += P('M87 19C93 18 97 22 96 26C95 29 90 30 85 29Z', PIGEON.beak[0]) + P('M85 25L96 25.5C95 29 90 31 85 30Z', PIGEON.beak[1])
  s += form(
    'M18 66C22 46 38 36 51 30H88C93 48 91 67 78 79C65 91 43 92 30 86C20 81 16 74 18 66Z',
    PIGEON.body[1],
    P('M10 60C20 40 40 20 60 26L88 34C90 50 86 62 74 72C60 83 38 84 20 78Z', PIGEON.body[0]),
    P('M44 28H98V54q-5 5 -9 1q-5 6 -10 2q-6 5 -11 -1q-6 2 -10 -4q-7 0 -10 -7Z', PIGEON.purple[0]),
    P('M82 28H98V54q-5 5 -9 1q-3 3 -5 3q4 -12 -2 -30Z', PIGEON.purple[1]),
    P('M44 26H98V46q-5 5 -9 1q-5 5 -10 1q-6 4 -11 -1q-6 1 -10 -5q-6 -1 -8 -5Z', PIGEON.green[0]),
    P('M44 26H62L60 43q-6 -1 -8 -5Z', PIGEON.green[2]),
    P('M50 32C58 42 80 46 92 38V26H50Z', PIGEON.green[1]),
  )
  return s + ball(70, 23, 20, 19, PIGEON.head) + blush(67, 31, 5, 3.4) + ringEye(76, 22, 4.6) + E(87, 19.5, 3.4, 2.4, '#FFF7F0')
}
{
  // A pigeon on the walkway.
  let s = S('M62 82V95M57 96H68', PIGEON.feet[1], 4.4) + S('M47 84V95M42 97H53', PIGEON.feet[0], 4.4)
  s += pigeonBird()
  s += form(
    'M59 51C69 58 65 74 52 80C38 86 20 84 5 89C13 80 18 67 28 58C37 50 50 46 59 51Z',
    PIGEON.wing[0],
    P('M0 100V60H20C27 68 30 78 28 90Z', PIGEON.tip),
    P('M22 58q9 3 9 10q7 2 6 9q5 3 3 10H22q4 -7 -3 -11q3 -9 3 -18Z', PIGEON.feather),
    P('M70 58C68 72 52 82 26 84L30 92L70 90Z', PIGEON.wing[1]),
    E(48, 56, 14, 5, PIGEON.wing[2], 'transform="rotate(-14 48 56)"'),
    S('M46 65q1 6 -5 7M55 63q2 7 -5 9', PIGEON.feather, 2.6),
  )
  save('pigeon', 97, 100, 'A pigeon', s)
}
{
  // The pigeon taking off: wings up.
  let s = G('translate(-4 4)', form('M46 58C28 46 14 26 17 5C18 1 22 1 24 4C27 8 29 9 31 8C34 7 36 9 37 12C44 24 54 36 62 48Z', PIGEON.feather, P('M8 -4H40V14L18 28Z', PIGEON.tip), S('M27 13L42 38', PIGEON.deep, 2.6)))
  s += S('M70 86L62 96', PIGEON.feet[1], 4) + S('M60 84L50 94', PIGEON.feet[0], 4)
  s += G('translate(36 13) rotate(6) scale(0.8)', pigeonBird(true))
  s += form(
    'M46 74C32 62 30 38 42 11C44 5 51 5 51 12C54 7 60 9 60 16C64 13 69 17 68 23C72 23 74 28 72 33C71 50 68 64 62 72C58 78 51 78 46 74Z',
    PIGEON.wing[0],
    P('M28 0H80V48q-4 5 -9 1q-5 4 -10 -1q-5 2 -9 -4q-6 1 -9 -5q-6 0 -8 -5Z', PIGEON.feather),
    P('M28 0H80V36q-5 4 -9 -1q-5 2 -8 -4q-6 1 -9 -5q-6 0 -8 -5q-5 0 -8 -4Z', PIGEON.tip),
    S('M51 12L49 24M60 17L56 29M68 24L64 33', PIGEON.deep, 2.4),
    P('M74 40C70 56 64 66 48 71L52 82L78 76Z', PIGEON.wing[1]),
    E(43, 54, 3.5, 9, PIGEON.wing[2], 'transform="rotate(-14 43 54)"'),
  )
  save('pigeon-fly', 115, 100, 'A pigeon flying off', s)
}
{
  // Mother duck, on the water.
  const DUCK = ['#D9A870', '#B98450', '#EBC596']
  const DEEP = '#96643F'
  let s = P('M120 28C131 28 143 34 142 40C141 46 130 49 119 46Z', '#FF9C57') + P('M120 38C130 41 138 41 142 39C142 46 130 49 119 46Z', '#EC7F42')
  s += form(
    'M3 42C12 51 23 55 33 53C50 45 72 46 92 54H122C130 57 133 64 132 71C129 88 104 97 68 97C30 97 8 85 9 66C9 58 5 51 3 42Z',
    DUCK[0],
    P('M0 66C14 80 40 87 68 87C98 87 122 78 126 52H140V100H0Z', DUCK[1]),
    P('M3 42C12 51 23 55 33 53L22 66C14 60 6 52 3 42Z', DUCK[1]),
    P('M82 44H132C131 60 122 68 110 69C98 69 86 60 82 44Z', DUCK[1]),
  )
  s += form(
    'M27 63C40 50 72 48 90 58C97 70 86 84 65 84C47 84 35 74 14 73C21 71 23 67 27 63Z',
    '#A5724A',
    P('M16 66C40 44 80 46 98 60C95 72 80 77 66 76q-4 -4 -9 -1q-4 -5 -10 -2q-5 -4 -10 -2q-8 -4 -21 -4Z', DUCK[0]),
    P('M98 58C95 72 80 77 66 76C80 73 86 66 84 54Z', DUCK[1]),
    E(58, 57, 17, 3.5, DUCK[2], 'transform="rotate(-6 58 57)"'),
    S('M50 63q4 5 9 1M63 64q4 5 9 1', DEEP, 2.4),
  )
  s += P('M84 44C92 55 114 57 124 47C125 52 123 56 120 59C108 64 92 61 86 53Z', '#F6E0BB') + P('M124 47C125 52 123 56 120 59C116 61 111 62 107 62C113 59 117 54 118 51Z', '#E2C08F')
  s += ball(105, 34, 23.5, 21.5, DUCK, P('M80 8H132V20C118 14 96 16 80 30Z', DEEP), P('M80 30C82 20 90 16 98 14L104 17C94 18 86 24 80 34Z', '#AD7A4E'))
  s += blush(100, 43, 6, 4) + eye(111, 32, 5.2) + S('M138 38.5q-7 3 -12 1', '#C9602F', 2)
  save('duck', 143, 100, 'A duck', s)
}
{
  // A duckling.
  const CHICK = ['#FFE27A', '#F4C34E', '#FFF1B0']
  let s = P('M94 32C104 31 114 37 113 42C111 47 101 49 92 47Z', '#FF9C57') + P('M94 40C102 42 109 42 113 41C112 47 101 49 92 47Z', '#EC7F42')
  s += S('M72 16Q70 6 79 4M78 16Q81 8 89 8', CHICK[1], 4)
  s += form(
    'M3 46C10 52 17 56 24 55C36 48 50 49 64 54H88C93 58 95 64 94 70C92 87 76 97 50 97C23 97 5 85 7 66C7 59 4 53 3 46Z',
    CHICK[0],
    P('M0 66C14 82 32 87 50 87C74 87 88 78 89 54H104V100H0Z', CHICK[1]),
    P('M56 50H96C94 62 86 67 77 67C66 67 58 61 56 50Z', CHICK[1]),
  )
  s += form('M26 67C34 57 56 56 64 66C64 78 56 85 44 84C34 83 28 80 18 80C23 76 23 71 26 67Z', CHICK[1], P('M18 66C34 50 58 54 66 66C62 74 54 77 47 76q-3 -5 -8 -2q-4 -5 -9 -3Z', '#FFD763'), E(42, 63, 10, 2.8, CHICK[2], 'transform="rotate(-8 42 63)"'))
  s += ball(77, 35, 24, 23, CHICK) + blush(70, 45, 6.5, 4.4) + eye(84, 33, 5.6) + S('M109 40.5q-6 3 -11 1', '#C9602F', 2)
  save('duckling', 115, 100, 'A duckling', s)
}
{
  // The winged lion on his column (the lion of Venice): a golden statue. He roars when tapped.
  const GOLD = ['#FFC83D', '#EBA123', '#FFE189']
  const DEEP = '#CC7F1E'
  const DARK_STONE = '#DCC4B2'
  // column: base, shaft with flutes, top slab
  let s = form('M41 148H81L83 188H39Z', STONE, R(69, 144, 20, 50, 0, DARK_STONE), S('M49 158v24M59 158v24', DARK_STONE, 3), R(34, 144, 54, 9, 0, '#CDB3A1'))
  s += form('M23 183H99Q102 183 102 187V194Q102 198 98 198H24Q20 198 20 194V187Q20 183 23 183Z', STONE, R(16, 191, 90, 9, 0, DARK_STONE), R(16, 182, 90, 3, 0, TRIM))
  s += form('M23 134H99Q104 134 104 140Q104 149 98 149H24Q18 149 18 140Q18 134 23 134Z', STONE, R(14, 143, 94, 8, 0, DARK_STONE), R(14, 133, 94, 3, 0, TRIM))
  // tail, far wing behind the mane, body, the near front leg, paws
  s += S('M44 129C26 131 14 119 19 104', GOLD[1], 7) + form('M20 109C10 106 9 95 17 88C28 90 33 101 27 108C25 110 22 110 20 109Z', DEEP, P('M20 109C10 106 9 95 17 88C20 94 20 102 20 109Z', GOLD[1]))
  s += form(
    'M58 106C32 102 12 80 7 46C6 41 11 41 13 44C18 52 25 56 33 57C28 46 26 34 29 22C30 18 34 18 36 22C44 42 54 52 66 58L72 100Z',
    GOLD[0],
    P('M33 57C46 60 56 66 70 78V56L40 16H24Z', '#DE9320'),
    S('M11 42C18 54 26 60 40 64', GOLD[2], 5),
    P('M4 40C16 72 34 90 72 96V110H40L4 70Z', GOLD[1]),
    S('M36 62C42 70 52 76 60 78M20 58C28 72 40 80 54 84', GOLD[1], 3),
  )
  s += form(
    'M40 136C33 112 40 90 58 82H84C97 96 101 116 99 136Z',
    GOLD[0],
    P('M84 80C98 96 102 116 100 138H86C89 116 90 98 78 80Z', GOLD[1]),
    P('M44 78H104C104 92 92 99 78 99C62 99 50 92 44 78Z', GOLD[1]),
    P('M36 138C36 120 46 110 58 112C66 116 66 128 63 138Z', GOLD[2]),
    P('M63 138C67 126 66 116 58 111C68 112 73 122 71 138Z', GOLD[1]),
    P('M84 138C82 126 83 114 84 104L87 104C87 116 88 128 88 138Z', DEEP),
  )
  s += P('M36 136C36 128 43 126 51 126C59 126 65 129 65 136Z', GOLD[0]) + P('M71 136C71 129 76 127 81 127C85 127 88 130 88 136Z', GOLD[2]) + P('M88 136C88 129 92 127 96 127C101 127 104 130 104 136Z', GOLD[1])
  // mane, ears, face
  const tuft = (i, r, fill) => C(77 + r * Math.cos((i * Math.PI) / 6), 59 + r * Math.sin((i * Math.PI) / 6), 10.5, fill)
  s += [...Array(12)].map((_, i) => tuft(i, 27, i < 3 || i === 11 ? DEEP : GOLD[1])).join('') + C(77, 59, 29, GOLD[1])
  s += ball(57, 39, 8, 8, GOLD) + C(57.5, 40, 4, '#FF9CC0') + ball(97, 39, 8, 8, GOLD) + C(96.5, 40, 4, '#FF9CC0')
  s += ball(77, 60, 25, 24, GOLD) + E(79, 70, 13, 9.5, '#FFF3D6')
  s += happyEye(67, 58, 10, 3) + happyEye(90, 58, 10, 3) + P('M74 63.5Q79 62 84 63.5Q83 69 79 69.5Q75 69 74 63.5Z', EYE) + S('M79 69v3q-4 4 -8 1M79 72q4 4 8 1', EYE, 2.2) + blush(60, 68, 5, 3.4) + blush(96, 67, 4.5, 3.4)
  save('lion', 121, 200, 'The winged lion on his column', s)
}
{
  // Who pops up in a window: a ginger cat, waving.
  const GINGER = ['#FFB061', '#EE9048', '#FFCB8F']
  const STRIPE = '#DE7936'
  const CREAM = '#FFF3D6'
  let s = form('M9 120C10 98 30 90 62 90C90 90 106 98 110 120Z', GINGER[0], P('M88 88C98 96 101 108 100 120H116V88Z', GINGER[1]), P('M20 88H106C104 101 84 108 62 108C40 108 24 101 20 88Z', GINGER[1]), form(oval(62, 120, 24, 19), CREAM, P('M20 88H106C104 101 84 108 62 108C40 108 24 101 20 88Z', '#EBCFA6')))
  s += form('M86 122C90 108 95 98 101 90L122 97C119 108 116 116 114 124Z', GINGER[0], P('M110 88L124 94L118 124H106C110 112 113 100 110 88Z', GINGER[1]))
  s += P('M22 44L18 8C18 3 23 2 27 4L56 24Z', GINGER[0]) + P('M27 32L25 14L42 26Z', '#FF9CC0') + P('M102 44L106 8C106 3 101 2 97 4L68 24Z', GINGER[1]) + P('M97 32L99 14L82 26Z', '#FF85AF')
  s += ball(62, 60, 49, 42, GINGER, S('M50 14V30M62 10V34M74 14V30', STRIPE, 5), S('M8 58H25M9 70H24', STRIPE, 4.5), S('M115 58H100M114 70H101', STRIPE, 4.5))
  s += E(62, 77, 24, 17, CREAM) + eye(43, 59, 7.4) + eye(81, 59, 7.4) + C(41, 62, 1.5, '#fff') + C(79, 62, 1.5, '#fff')
  s += P('M57 68Q62 66 67 68Q66 73 62 74Q58 73 57 68Z', '#F2719E') + S('M62 74v3q-5 5 -10 1M62 77q5 5 10 1', EYE, 2.6) + blush(32, 75, 8, 5) + blush(92, 75, 8, 5)
  s += ball(116, 80, 19, 18, GINGER) + E(115, 84, 7, 5.5, '#FF9CC0') + C(105, 75, 3, '#FF9CC0') + C(113, 70, 3, '#FF9CC0') + C(122, 73, 3, '#FF9CC0')
  save('cat-window', 140, 120, 'A cat waving from a window', s)
}
{
  // A pigeon nonna in a flowery headscarf and golden glasses, waving a wing.
  const SCARF = ['#FF8FB8', '#E7699C', '#FFB3CF']
  let s = form('M12 120C13 102 32 92 62 92C92 92 108 102 111 120Z', PIGEON.body[0], P('M90 90C100 100 102 110 101 122H118V90Z', PIGEON.body[1]), P('M18 90H106C104 106 86 113 62 113C38 113 20 106 18 90Z', PIGEON.body[1]))
  s += form(
    'M88 116C90 96 99 78 113 65C117 62 122 65 120 69C125 65 131 68 129 73C134 71 139 75 136 80C140 81 141 87 137 89C139 93 137 97 133 98C124 110 114 118 102 122Z',
    PIGEON.wing[0],
    P('M98 74q9 0 11 8q9 0 10 9q8 1 8 9q5 1 7 7L150 90V54H98Z', PIGEON.feather),
    P('M109 64q8 1 9 9q9 0 9 8q7 1 7 8q4 1 6 7L150 90V50H109Z', PIGEON.tip),
    P('M140 90C124 102 108 110 92 112L98 126L140 116Z', PIGEON.wing[1], 'opacity="0.8"'),
  )
  s += form('M17 66C13 30 34 8 62 8C90 8 111 30 107 66C104 88 88 102 62 102C36 102 20 88 17 66Z', SCARF[0], P('M86 6C110 24 106 70 84 100L124 110V6Z', SCARF[1]), E(35, 26, 15, 6, SCARF[2], 'transform="rotate(-42 35 26)"'))
  for (const [x, y] of [[43, 24], [66, 17], [88, 27], [27, 45], [98, 47]]) s += flower(x, y, 3.8, '#FFF7F0')
  s += form(oval(62, 68, 35, 32), PIGEON.head[1], E(59, 66, 33, 30, PIGEON.head[0]), P('M26 30H98V56C90 40 78 36 62 36C46 36 34 42 27 58Z', PIGEON.head[1]))
  // the knot under her chin
  s += P('M58 100C48 96 40 98 36 104C42 108 42 112 44 116C52 114 58 108 62 103Z', SCARF[0]) + P('M66 100C76 96 84 98 88 104C82 108 82 112 80 116C72 114 66 108 62 103Z', SCARF[1]) + ball(62, 101, 7, 6, SCARF)
  s += blush(38, 81, 6.5, 4.4) + blush(86, 81, 6.5, 4.4)
  s += C(45, 65, 11.5, '#FFF7F0', 'opacity="0.35"') + C(79, 65, 11.5, '#FFF7F0', 'opacity="0.35"') + S(`${oval(45, 65, 11.5)}${oval(79, 65, 11.5)}M56.5 63Q62 60 67.5 63`, '#F6BE3B', 3)
  s += happyEye(45, 67, 11, 3) + happyEye(79, 67, 11, 3)
  s += P('M53 78Q62 71 71 78Q69 89 62 91Q55 89 53 78Z', PIGEON.beak[0]) + P('M53 79Q62 85 71 79Q69 89 62 91Q55 89 53 79Z', PIGEON.beak[1]) + E(62, 75, 6.5, 3.4, '#FFF7F0')
  save('nonna-window', 140, 120, 'A pigeon grandma waving from a window', s)
}
{
  // A baby pigeon, all fluff, flapping hello.
  const FLUFF = ['#D5D0EE', '#B3ADDA', '#EAE6F8']
  let s = form('M46 116C24 110 6 92 2 68C1 63 6 61 9 64C11 59 16 59 18 63C21 59 26 61 27 65C40 70 50 82 56 96Z', FLUFF[0], P('M0 74C14 87 34 92 62 84V120H10Z', FLUFF[1]), S('M12 71L22 82M23 71L31 80', FLUFF[1], 3))
  s += form('M94 116C116 110 134 92 138 68C139 63 134 61 131 64C129 59 124 59 122 63C119 59 114 61 113 65C100 70 90 82 84 96Z', FLUFF[1], P('M78 84C106 92 126 87 140 74V56H78Z', FLUFF[0]), S('M128 71L118 82M117 71L109 80', FLUFF[1], 3))
  s += form('M16 120C17 100 36 90 70 90C104 90 123 100 124 120Z', FLUFF[0], P('M104 90C112 100 114 110 114 122H130V90Z', FLUFF[1]), P('M22 88H118C114 104 94 111 70 111C46 111 26 104 22 88Z', FLUFF[1]))
  s += S('M62 22Q58 8 67 4M71 20Q73 8 83 6M54 25Q46 17 49 8', FLUFF[1], 5)
  s += ball(70, 60, 46, 43, FLUFF) + E(70, 79, 22, 14, '#F4F1FB')
  s += eye(50, 57, 8) + eye(90, 57, 8) + C(48, 60.5, 1.6, '#fff') + C(88, 60.5, 1.6, '#fff') + blush(37, 74, 8, 5) + blush(103, 74, 8, 5)
  s += P('M61 71Q70 64 79 71Q77 82 70 84Q63 82 61 71Z', PIGEON.beak[0]) + P('M61 72Q70 78 79 72Q77 82 70 84Q63 82 61 72Z', PIGEON.beak[1]) + E(70, 68, 6, 3, '#FFF7F0')
  save('babypigeon-window', 140, 120, 'A baby pigeon flapping from a window', s)
}
{
  // A paper lantern: one for every friend she takes home.
  let s = tube('M40 4v10', '#EBA123', 3, 4) + tube('M40 84v8', '#FF4F9A', 3.4, 4)
  s += inked(6, P('M34 92h12l2 8h-16z', '#FF4F9A'), R(27, 12, 26, 9, 4, '#FFC83D'), R(29, 79, 22, 8, 4, '#FFC83D'), E(40, 50, 33, 31, '#FF8FB8'))
  s += P('M40 19C58 19 73 33 73 50C73 67 58 81 40 81C54 72 58 62 58 50C58 38 54 28 40 19Z', '#E7699C', 'opacity="0.6"')
  s += E(40, 50, 17, 22, '#FFE27A') + E(40, 50, 9, 14, '#FFF6CC')
  s += S('M40 20C26 28 22 40 22 50C22 60 26 72 40 80M40 20C54 28 58 40 58 50C58 60 54 72 40 80', '#FFC4DA', 2.4, 'opacity="0.9"')
  s += R(27, 12, 26, 4, 2, '#FFE189') + E(22, 36, 5, 8, '#FFC4DA', 'transform="rotate(24 22 36)"')
  save('lantern', 80, 100, 'A paper lantern', s)
}

// ---------- report ----------
mkdirSync(OUT, { recursive: true })
console.log('aspects (width / height):')
for (const w of written) console.log(`  ${w.name.padEnd(22)} ${w.aspect.toFixed(3)}   ${w.kb.toFixed(1)} KB`)
console.log('\nwindow where someone pops up (x share, sill y share):')
for (const h of HOUSES) console.log(`  ${h.name}: [${(h.window[0] / h.W).toFixed(3)}, ${(h.window[1] / h.H).toFixed(3)}],`)
