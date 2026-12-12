// Saving Dad's texture colors into dad-colors.json: the character lab's Colors (inside DimSum) sends `{ to, from }`, and
// the lab extension runs this on the file through `ctx.files.update` (the same code runs in scripts/bake.test.mjs). The
// file is a flat object of colors, rewritten as 2-space JSON. A family whose color in the file is no longer `from`
// (someone changed it since the lab read it) is refused. Then `dad.texture` (scripts/dad-texture.mjs --colors) recolors
// his GLB from it.
//
// No DOM: plain TypeScript that Node runs as it is.
import { DAD_FAMILIES, type SaveColorsParams } from '../bridge/protocol.ts'

/** The file's text with `to` put in, or why not: a family whose color isn't `from` any more was changed by someone else. */
export function patchDadColors(text: string, { to, from }: SaveColorsParams): { ok: true; text: string; changed: boolean } | { ok: false; reason: 'changed' | 'not-json'; message: string } {
  let json: unknown
  try {
    json = JSON.parse(text)
  } catch (error) {
    return { ok: false, reason: 'not-json', message: `dad-colors.json isn't JSON: ${error instanceof Error ? error.message : String(error)}` }
  }
  if (!json || typeof json !== 'object' || Array.isArray(json)) return { ok: false, reason: 'not-json', message: "dad-colors.json isn't an object of colors" }
  const colors = json as Record<string, unknown>
  for (const k of DAD_FAMILIES) {
    if (!(k in to)) continue
    const was = colors[k]
    if (typeof was === 'string' && from[k] !== undefined && was.toUpperCase() !== from[k]!.toUpperCase())
      return { ok: false, reason: 'changed', message: `${k} is ${was} in the file now (you started from ${from[k]})` }
  }
  const next = { ...colors }
  for (const k of DAD_FAMILIES) if (to[k] !== undefined) next[k] = to[k]!.toUpperCase()
  const out = `${JSON.stringify(next, null, 2)}\n`
  return { ok: true, text: out, changed: out !== text }
}
