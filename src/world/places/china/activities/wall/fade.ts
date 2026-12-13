// The wall's hand-off from near to far: each sector is drawn in full with its ink line near the camera and simply far
// off (wallGeo.ts), and the two dissolve into each other a pixel at a time over a band (the trees' dither, crowns.ts),
// measured at each pixel, so no stretch of wall swaps its steps, merlons and ink line in one frame as the films sweep
// in. The ink line thins away over the same band.
import { type Material, type MeshToonMaterial, ShaderMaterial } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import { outlineMaterial } from '../../../../engine3d/outline'
import { DITHER } from './crowns'

/** Where the hand-off starts (m, flat from the camera), and how wide it is (m). Past WALL_NEAR + WALL_BAND only the
 *  simple sector is drawn. */
export const WALL_NEAR = 380
export const WALL_BAND = 60

/** How much of the full sector shows at a pixel (1 inside the band .. 0 past it). */
const NEAR_K = /* glsl */ `
float wallNearK(vec2 xz) { return 1.0 - smoothstep(${WALL_NEAR.toFixed(1)}, ${(WALL_NEAR + WALL_BAND).toFixed(1)}, distance(xz, cameraPosition.xz)); }
`

/** The brick toon for one side of the hand-off: 'near' (the full sector, gone past the band) or 'far' (the simple one,
 *  gone inside it). The two never draw the same pixel. */
export function fadingBrick(brick: MeshToonMaterial, keep: 'near' | 'far', bag: Bag): Material {
  const m = bag.add(brick.clone())
  m.onBeforeCompile = (sh, r) => {
    brick.onBeforeCompile(sh, r)
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vWallXZ;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWallXZ = (modelMatrix * vec4(transformed, 1.0)).xz;')
    const test = keep === 'near' ? '<=' : '>'
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec2 vWallXZ;\n${DITHER}\n${NEAR_K}`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\nif (wallNearK(vWallXZ) ${test} dissolveAt(gl_FragCoord.xy)) discard;`)
  }
  m.customProgramCacheKey = () => `wall-brick-${keep}`
  return m
}

/** The sectors' ink line, thinning to nothing across the band (by each corner's distance, like the trees' line), and
 *  dissolving with the full sector: a hull thinned to nothing is still the shape in ink, and would show through where
 *  the full sector's bricks are dithered away. */
export function fadingInk(px: number, color: string, bag: Bag): ShaderMaterial {
  const base = outlineMaterial(px, color)
  const fade = `vec2 wallXZ = (modelMatrix * vec4(position, 1.0)).xz;\n    vWallXZ = wallXZ;\n    float w = uPx * uScale * clamp(14.0 / max(clip.w, 1.0), 0.55, 1.0) * wallNearK(wallXZ);`
  const vertexShader = base.vertexShader.replace(/float w = [^\n]*;/, fade).replace('void main() {', `varying vec2 vWallXZ;\n${NEAR_K}\nvoid main() {`)
  const fragmentShader = base.fragmentShader.replace('void main() {', `varying vec2 vWallXZ;\n${DITHER}\n${NEAR_K}\nvoid main() {\n    if (wallNearK(vWallXZ) <= dissolveAt(gl_FragCoord.xy)) discard;`)
  if (!vertexShader.includes('wallNearK(wallXZ)') || fragmentShader === base.fragmentShader) throw new Error("outline shader changed: the wall's ink fade needs updating")
  return bag.add(new ShaderMaterial({ uniforms: base.uniforms, vertexShader, fragmentShader, side: base.side, fog: true, visible: base.visible }))
}
