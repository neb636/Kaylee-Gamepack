// Koko's moving layers for her card (scripts/shelf-alive.mjs): her sticker is a still of her puppet, so its own groups
// are the parts (the head turns on her neck, each ear on the head), and the lids close the way the puppet's do.
import sharp from 'sharp'

export const KOKO = 'australia/forest'

/** The group that opens with this tag, whole. */
function group(svg, tag) {
  const start = svg.indexOf(tag)
  if (start < 0) throw new Error(`Koko's sticker has no ${tag}`)
  let depth = 0
  for (const m of svg.slice(start).matchAll(/<(\/?)g\b[^>]*>/g)) {
    depth += m[1] ? -1 : 1
    if (depth === 0) return svg.slice(start, start + m.index + m[0].length)
  }
}
const HEAD = '<g transform="translate(0 0) rotate(1.67 250 297)">'
const EARS = { earL: '<g transform="rotate(-0.11 150 150)">', earR: '<g transform="rotate(-0.11 350 150)">' }
/** Where each turns, in the sticker's own units. */
const JOINTS = { head: [250, 292], earL: [122, 158], earR: [378, 158] }

const OPEN = 'M-28 0C-28 -41 28 -41 28 0C28 38 -28 38 -28 0Z'
const LASH = 'M-28 0C-28 -41 28 -41 28 0M-25 -13.53q-6-1-9-7'
/** The puppet's eyelid (Koko.tsx `eyelid`), `closed` 0..1. */
function lids(svg, closed) {
  const mix = (a, b) => +(a + (b - a) * closed).toFixed(2)
  const [y, top, lower] = [5 * closed, mix(-41, 25), mix(38, 25)]
  const arc = `M-28 ${y}C-28 ${top} 28 ${top} 28 ${y}`
  return svg.replaceAll(OPEN, `${arc}C28 ${lower} -28 ${lower} -28 ${y}Z`).replaceAll(LASH, `${arc}M-25 ${+(y + (top - y) * 0.33).toFixed(2)}q-6-1-9-7`)
}
const LOOKS = {
  half: (svg) => lids(svg, 0.55),
  shut: (svg) => lids(svg, 1),
  // (Down at the leaf by her foot, and back.)
  aside: (svg) => svg.replaceAll('translate(0 5) scale(1)', 'translate(-9 6) scale(1)'),
}

export async function koko(draw) {
  const file = 'src/world/places/australia/assets/sticker-koko.svg'
  /** The card with `change` made to her drawing; `alone`: without the branch she sits on. */
  const shot = (change, alone = true) => draw(KOKO, (what, svg) => (what.icon ? (alone ? null : svg) : change(svg)))
  const bare = (svg) => Object.values(EARS).reduce((s, tag) => s.replace(group(s, tag), ''), svg)
  const lone = (svg, keep) => {
    // Keep her outer group, and in it only this.
    const outer = svg.match(/<svg[^>]*><g[^>]*>/)[0]
    return `${outer}${keep}</g></svg>`
  }
  const head = (svg) => lone(svg, bare(group(svg, HEAD)))
  const ear = (id) => (svg) => lone(svg, `${HEAD}${group(svg, EARS[id])}</g>`)

  const full = await shot((svg) => svg, false)
  const size = (await sharp(full).metadata()).width
  // A dot on each joint says where it lands in the shot.
  const spot = async ([x, y]) => {
    const { info } = await sharp(await shot((svg) => lone(svg, `<circle cx="${x}" cy="${y}" r="6"/>`))).trim({ threshold: 2 }).png().toBuffer({ resolveWithObject: true })
    return [(-info.trimOffsetLeft + info.width / 2) / size, (-info.trimOffsetTop + info.height / 2) / size]
  }
  const part = async (id, change, looks = {}, on) => {
    const whole = await shot(change)
    const drawn = {}
    for (const [look, how] of Object.entries(looks)) drawn[look] = await shot((svg) => how(change(svg)))
    return { id, on, joint: await spot(JOINTS[id]), whole, front: whole, looks: drawn }
  }
  return {
    full,
    body: await shot((svg) => svg.replace(group(svg, HEAD), ''), false),
    // Her ears grow from behind her face.
    parts: [await part('earL', ear('earL'), {}, 'head'), await part('earR', ear('earR'), {}, 'head'), await part('head', head, LOOKS)],
  }
}
