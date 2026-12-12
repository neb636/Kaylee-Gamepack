// Subtle grain on selected scenery, in local meters so it stays put when the camera or prop turns.
// All finishes share a single repeating tile. Mipmaps blend back to the painted color at a distance.
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, MeshToonMaterial, RepeatWrapping, Vector3, type BufferGeometry } from 'three'
import type { Bag } from '../../engine3d/dispose'
import { solid } from '../../engine3d/geo'
import { hash } from '../../engine3d/noise'
import { toonGradient } from '../../engine3d/toon'

// Smooth periodic noise. The grid wraps before interpolation so even the broad washes have no seam.
function wash(u: number, v: number, w: number, h: number) {
  const x = u * w, y = v * h
  const i = Math.floor(x), j = Math.floor(y)
  const at = (a: number, b: number) => hash(a % w, (b + h) % h, w + h) - 0.5
  const smooth = (t: number) => t * t * (3 - 2 * t)
  const s = smooth(x - i), t = smooth(y - j)
  return (at(i, j) * (1 - s) + at(i + 1, j) * s) * (1 - t) + (at(i, j + 1) * (1 - s) + at(i + 1, j + 1) * s) * t
}

function paintTile() {
  const n = 256
  const data = new Uint8ClampedArray(n * n * 4)
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x / n, v = y / n
    const i = (y * n + x) * 4
    const fleck = hash(x, y, 7) - 0.5
    const broad = wash(u, v, 6, 6)
    const dab = wash(u, v, 28, 36)
    // Earth and foliage, fine speckled paint, then long wavy wood fibers.
    data[i] = 128 + 105 * broad + 90 * dab + 64 * wash(u, v, 86, 90) + 48 * fleck
    data[i + 1] = 128 + 50 * broad + 45 * dab + 145 * fleck
    const ring = v + 0.035 * wash(u, v, 3, 6) + 0.006 * wash(u, v, 12, 18)
    data[i + 2] = 128 + 100 * wash(u, ring, 4, 28) + 122 * wash(u, ring, 9, 104) + 45 * fleck
    data[i + 3] = 255
  }
  const tile = new DataTexture(new Uint8Array(data.buffer), n, n)
  tile.wrapS = tile.wrapT = RepeatWrapping
  tile.magFilter = LinearFilter
  tile.minFilter = LinearMipmapLinearFilter
  tile.generateMipmaps = true
  tile.needsUpdate = true
  return tile
}

// Projection along a plank's length, or across the ground. A slight slant through the depth
// gives vertical faces a texture too, without seams at the edges or three samples per pixel.
const finishes = {
  earth: [[0.31, 0.11, 0], [0, 0.14, 0.31], [0.45, 0, 0]],
  paper: [[0.52, 0.18, 0], [0, 0.41, 0.52], [0.27, 0.14, 0]],
  paint: [[0.55, 0.23, 0], [0, 0.49, 0.55], [0.08, 0.22, 0]],
  woodX: [[0.4, 0, 0], [0, 0.34, 0.66], [0, 0, 0.63]],
  woodZ: [[0, 0, 0.4], [0.66, 0.34, 0], [0, 0, 0.63]],
  woodY: [[0, 0.4, 0], [0.66, 0, 0.66], [0, 0, 0.63]],
} as const
export type Finish = keyof typeof finishes
let tile: DataTexture | undefined

/** Add grain to a scene's own material before the engine applies daylight. Never modify shared toon(). */
export function addGrain(m: MeshToonMaterial, finish: Finish) {
  const [u, v, weights] = finishes[finish]
  const compile = m.onBeforeCompile
  const key = m.customProgramCacheKey()
  m.customProgramCacheKey = () => key + '|grain'
  m.onBeforeCompile = (s, renderer) => {
    compile.call(m, s, renderer)
    s.uniforms.uGrain = { value: tile ??= paintTile() }
    s.uniforms.uGrainU = { value: new Vector3(...u) }
    s.uniforms.uGrainV = { value: new Vector3(...v) }
    s.uniforms.uFibers = { value: new Vector3(...weights) }
    s.vertexShader = 'uniform vec3 uGrainU, uGrainV, uFibers; varying vec3 vGrain;\n' + s.vertexShader.replace(
      '#include <begin_vertex>', `#include <begin_vertex>
        vGrain.xy = vec2(dot(position, uGrainU), dot(position, uGrainV));
        // Fade the long fibers on the cut ends of the boards.
        vGrain.z = uFibers.b > 0.0 ? 1.0 - 0.75 * abs(dot(normal, normalize(uGrainU))) : 1.0;`,
    )
    s.fragmentShader = 'uniform sampler2D uGrain; uniform vec3 uFibers; varying vec3 vGrain;\n' + s.fragmentShader.replace(
      '#include <color_fragment>', `#include <color_fragment>
        vec3 grain = texture2D(uGrain, vGrain.xy).rgb - 128.0 / 255.0;
        diffuseColor.rgb *= 1.0 + vGrain.z * dot(grain, uFibers);`,
    )
  }
  return m
}

const materials = new Map<Finish, MeshToonMaterial>()
export function surfaceMaterial(finish: Finish) {
  let m = materials.get(finish)
  if (!m) {
    m = addGrain(new MeshToonMaterial({ vertexColors: true, gradientMap: toonGradient() }), finish)
    materials.set(finish, m)
  }
  return m
}

export function textured(finish: Finish, geometry: BufferGeometry, bag: Bag, px = 2) {
  return solid(geometry, bag, px, undefined, surfaceMaterial(finish))
}
