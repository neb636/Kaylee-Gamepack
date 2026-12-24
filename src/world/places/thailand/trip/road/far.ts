// The Nan look's far away (build.ts, `look.jungle`; Dad's photos): range behind range of forested mountains round the
// land, their spurs and folds real ones, each range paler and bluer than the one before it until the last is nearly the
// sky; mist lying at their feet and torn cloud draped over their shoulders, creeping along (thicker when it's grey or
// raining); and a sky with quiet cloud in it, deeper overhead and pale at the horizon (it takes the weather's haze, and
// goes white inside the cloud). Near the road, soft wisps of mist hang on the hillsides (`buildWisps`): no hard white
// balls.
import { BackSide, BufferAttribute, BufferGeometry, CircleGeometry, Color, DataTexture, Group, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshToonMaterial, RGBAFormat, ShaderMaterial, SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import { type Box, hazy } from '../../../../engine3d/far'
import { WIND } from '../../../../engine3d/foliage'
import { fbm, rng } from '../../../../engine3d/noise'
import { noiseTexture } from '../../../../engine3d/surface'
import { toonGradient } from '../../../../engine3d/toon'

/** Each range: its green, how much of the haze is mixed in (the furthest nearly sky), how high its crest rises (m), how
 *  far out past the land it stands (m). */
const RANGES = [
  { color: '#47755A', haze: 0.1, h: [62, 140], out: 165 },
  { color: '#527F6E', haze: 0.32, h: [105, 205], out: 350 },
  { color: '#66909A', haze: 0.55, h: [140, 260], out: 550 },
  { color: '#83A3B8', haze: 0.74, h: [165, 305], out: 770 },
] as const
/** Seen from the village lane (the user's photos): lower, greyer, deeper in their cloud. */
const LANE_RANGES = [
  { color: '#2C4A35', haze: 0.02, h: [44, 112], out: 120 },
  { color: '#3C5A54', haze: 0.22, h: [90, 205], out: 280 },
  { color: '#58767F', haze: 0.48, h: [120, 260], out: 480 },
] as const

/** Sky and haze for the weather (and above the cloud, the sunshine): a cool soft blue-grey when it's cloudy, deeper when it
 *  rains. */
export const NAN_AIR = {
  cloud: { bg: '#CEE2EA', top: '#83A9CC', fog: '#CCDCE2', near: 100, far: 480 },
  rain: { bg: '#B6CFDE', top: '#647EA4', fog: '#B8CEDB', near: 60, far: 340 },
  sun: { bg: '#BFE3FF', top: '#7FC0F2', fog: '#E4F3FC', near: 160, far: 620 },
  above: { bg: '#9FD6FF', top: '#6FB6F0', fog: '#E6F5FF', near: 220, far: 760 },
  // (Misty, not a white wall: the road shows for a good way ahead.)
  inside: { bg: '#F2F0FA', top: '#F2F0FA', fog: '#F2F0FA', near: 10, far: 85 },
}

/** The village lane's own grey (the user's photos): a slate and pearl sky, the haze a shade darker than white. */
export const LANE_AIR = {
  cloud: { bg: '#C6D0D4', top: '#93A3AC', fog: '#BECACE', near: 80, far: 430 },
  rain: { bg: '#B0BDC4', top: '#74858F', fog: '#A9B8BE', near: 50, far: 330 },
}

/** How much mist lies on the ranges, 0 (a clear day) to 1 (rain): the drive sets it. */
export const MIST_ON_RANGES = { value: 0.3 }

/** `round`: how many meters round the range is (its forest is drawn along it, so nothing stretches); `capped`: cloud sits
 *  on its tops too. */
function rangeToon(haze: number, round: number, capped: boolean, bag: Bag) {
  const m = bag.add(new MeshToonMaterial({ vertexColors: true, gradientMap: toonGradient() }))
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uHaze = { value: haze }
    sh.uniforms.uCapped = { value: capped ? 1 : 0 }
    sh.uniforms.uMist = MIST_ON_RANGES
    sh.uniforms.uBreeze = WIND
    sh.uniforms.tNoise = { value: noiseTexture() }
    // `rise`: how far up its range a corner is, 0 at the foot, 1 at the crest.
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float rise;\nattribute float along;\nvarying float vAlong;\nvarying float vRise;\nvarying vec3 vOn;')
      .replace('#include <fog_vertex>', '#include <fog_vertex>\n#ifdef USE_FOG\nvFogDepth *= 0.32;\n#endif\nvRise = rise;\nvAlong = along;\nvOn = position;')
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uHaze;\nuniform float uCapped;\nvarying float vAlong;\nuniform float uMist;\nuniform float uBreeze;\nuniform sampler2D tNoise;\nvarying float vRise;\nvarying vec3 vOn;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        {
          // Forest: crowns packed side by side, whole slopes of a lighter or darker wood.
          // (Whole turns of the texture, so it meets itself where the range closes.)
          vec4 crowns = texture2D( tNoise, vec2( vAlong * ${Math.round(round * 0.011)}.0, vOn.y * 0.017 ) );
          vec4 wood = texture2D( tNoise, vec2( vAlong * ${Math.round(round * 0.0035)}.0, vOn.y * 0.006 ) );
          diffuseColor.rgb *= mix( 0.7, 1.28, crowns.g ) * mix( 0.84, 1.14, crowns.r );
          diffuseColor.rgb *= mix( vec3( 0.80, 0.88, 0.92 ), vec3( 1.16, 1.1, 0.92 ), wood.r );
        }`,
      )
      .replace(
        '#include <fog_fragment>',
        `#ifdef USE_FOG
        {
          float turn = atan( vOn.z, vOn.x ) / 6.2831853;
          float torn = texture2D( tNoise, vec2( turn * 5.0 + uBreeze * 0.0008, vRise * 0.5 + uHaze ) ).r * 0.65
            + texture2D( tNoise, vec2( turn * 17.0 - uBreeze * 0.0013, vRise * 1.3 ) ).r * 0.35;
          float foot = 1.0 - smoothstep( 0.12, 0.62, vRise + ( torn - 0.5 ) * 0.5 );
          float drape = smoothstep( 0.62 - 0.2 * uMist, 0.86 - 0.12 * uMist, torn ) * smoothstep( 0.2, 0.5, vRise );
          float cap = uCapped * smoothstep( 0.72, 1.0, vRise + ( torn - 0.5 ) * 0.9 );
          drape = max( drape, cap );
          float mist = max( foot * ( 0.42 + 0.4 * uMist ), drape * ( 0.25 + 0.6 * uMist ) );
          gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, max( uHaze, uHaze + ( 1.0 - uHaze ) * mist ) );
        }
        #endif
        #include <fog_fragment>`,
      )
  }
  m.customProgramCacheKey = () => `nan-range-${round}`
  return m
}

/** Nan's ranges round the land (`box`), from `y0` (the lowest the road goes). */
export function buildRidges(box: Box, y0: number, seed: number, bag: Bag, lane = false) {
  const g = new Group()
  const cx = (box.x0 + box.x1) / 2
  const cz = (box.z0 + box.z1) / 2
  const hx = (box.x1 - box.x0) / 2
  const hz = (box.z1 - box.z0) / 2
  const foot = y0 - 40
  const N = 260
  // Across a range, from its foot up to the crest and a little way down the back: [out (m), how high (0..1)].
  const ROWS: [number, number][] = [[-150, 0], [-130, 0.14], [-110, 0.28], [-90, 0.43], [-70, 0.58], [-51, 0.72], [-33, 0.85], [-16, 0.95], [0, 1], [22, 0.93], [70, 0.6]]
  ;(lane ? LANE_RANGES : RANGES).forEach((L, k) => {
    const ph = rng(seed * 17 + k * 101)() * 100
    const pos: number[] = []
    const col: number[] = []
    const rise: number[] = []
    const along: number[] = []
    const base = new Color(L.color)
    const lit = new Color(L.color).offsetHSL(-0.01, 0.02, 0.05)
    const c = new Color()
    for (let i = 0; i <= N; i++) {
      const a = ((i % N) / N) * Math.PI * 2
      const ca = Math.cos(a)
      const sa = Math.sin(a)
      const n = fbm(ca * 2.6 + ph, sa * 2.6 + ph, seed + k)
      const peak = 1 - Math.abs(fbm(ca * 6 + ph * 2, sa * 6, seed + k + 9))
      const crest = L.h[0] + (L.h[1] - L.h[0]) * (0.5 + 0.45 * n + 0.45 * (peak - 0.6))
      for (const [off, up] of ROWS) {
        const R = L.out + off
        let x = cx + ca * (hx * 1.08 + R)
        let z = cz + sa * (hz * 1.08 + R)
        // Spurs and valleys running down off the crest: noise in the land's own meters, so nothing fans out in rays.
        const spur = 1 - 2 * Math.abs(fbm(x / 115 + ph, z / 115, seed + k + 3))
        const small = fbm(x / 38, z / 38 + ph, seed + k + 21)
        const mid = up * (1.25 - up)
        const h = (crest + 40) * up + (spur * 0.5 * crest + small * 0.13 * crest) * mid
        x += ca * spur * 26 * mid
        z += sa * spur * 26 * mid
        pos.push(x, foot + h, z)
        rise.push(up)
        along.push(i / N)
        c.copy(base).lerp(lit, Math.min(1, Math.max(0, up * 0.6 + spur * 0.4)))
        col.push(c.r, c.g, c.b)
      }
    }
    const idx: number[] = []
    const R = ROWS.length
    for (let i = 0; i < N; i++)
      for (let j = 0; j < R - 1; j++) {
        const a = i * R + j
        const b = (i + 1) * R + j
        idx.push(a, a + 1, b, b, a + 1, b + 1)
      }
    const geo = new BufferGeometry()
    geo.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
    geo.setAttribute('color', new BufferAttribute(new Float32Array(col), 3))
    geo.setAttribute('rise', new BufferAttribute(new Float32Array(rise), 1))
    geo.setAttribute('along', new BufferAttribute(new Float32Array(along), 1))
    geo.setIndex(idx)
    geo.computeVertexNormals()
    const mesh = new Mesh(bag.add(geo), rangeToon(L.haze, Math.PI * ((hx + hz) * 1.08 + 2 * L.out), lane, bag))
    // (Seen from both sides: from above the 3, the back slopes show.)
    mesh.material.side = 2
    mesh.userData.castShadow = false
    mesh.userData.receiveShadow = false
    g.add(mesh)
  })
  // The valley floor under everything, out to the furthest range (nothing shows through to the sky below the land).
  const fg = new CircleGeometry(Math.max(hx, hz) * 1.1 + 900, 48).rotateX(-Math.PI / 2)
  const fc = new Color('#446F50')
  fg.setAttribute('color', new BufferAttribute(new Float32Array(fg.attributes.position.count * 3).map((_, i) => [fc.r, fc.g, fc.b][i % 3]), 3))
  const floor = new Mesh(bag.add(fg), hazy(0.2, bag))
  floor.position.set(cx, foot + 2, cz)
  floor.userData.castShadow = false
  g.add(floor)
  return g
}

/** The sky: a dome round the camera, deeper overhead and pale at the horizon, with quiet cloud drifting in it. `set` it to
 *  the weather's colors (the horizon is the fog's color, so the far ranges melt into it) and how much cloud there is.
 *  `heavy`: no blue at all, a low ceiling of rain cloud in slate and pearl. */
export function buildSky(bag: Bag, heavy = false) {
  const top = new Color()
  const horizon = new Color()
  const cloud = { value: 0.5 }
  const mat = bag.add(
    new ShaderMaterial({
      uniforms: { uTop: { value: top }, uHorizon: { value: horizon }, uCloud: cloud, uHeavy: { value: heavy ? 1 : 0 }, uBreeze: WIND, tNoise: { value: noiseTexture() } },
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uTop;
        uniform vec3 uHorizon;
        uniform float uCloud;
        uniform float uHeavy;
        uniform float uBreeze;
        uniform sampler2D tNoise;
        varying vec3 vDir;
        void main() {
          vec3 dir = normalize(vDir);
          float k = smoothstep(-0.02, 0.5, dir.y);
          vec3 col = mix(uHorizon, uTop, k * k * (3.0 - 2.0 * k));
          // Cloud on a flat ceiling far overhead, so it crowds together toward the horizon.
          vec2 at = dir.xz / (max(dir.y, 0.0) + 0.22);
          float lump = texture2D(tNoise, at * 0.11 + uBreeze * 0.0007).r * 0.62 + texture2D(tNoise, at * 0.27 - uBreeze * 0.0004).r * 0.28 + texture2D(tNoise, at * 0.8).g * 0.1;
          float there = smoothstep(0.6 - 0.22 * uCloud, 0.8 - 0.1 * uCloud, lump) * smoothstep(0.0, 0.16, dir.y);
          vec3 white = mix(uHorizon, vec3(1.0), 0.6) * mix(1.0, 0.93, smoothstep(0.6, 0.95, lump));
          col = mix(col, white, there * 0.8);
          if (uHeavy > 0.5) {
            // Bellies of slate, torn edges of light between them, all of it sinking into the haze at the horizon.
            vec2 roll = dir.xz / (max(dir.y, 0.0) + 0.3);
            float big = textureLod(tNoise, roll * 0.13 + uBreeze * 0.0006, 2.5).r;
            float mid = textureLod(tNoise, roll * 0.31 - uBreeze * 0.0005 + big * 0.08, 1.5).r;
            float torn = big * 0.6 + mid * 0.32 + textureLod(tNoise, roll * 0.8 + big * 0.1, 1.0).r * 0.08;
            vec3 over = mix(uTop * 0.9, mix(uHorizon, vec3(1.0), 0.6), smoothstep(0.34, 0.62, torn));
            col = mix(uHorizon, over, smoothstep(0.1, 0.4, dir.y + (torn - 0.5) * 0.12) * (0.55 + 0.45 * uCloud));
          }
          gl_FragColor = vec4(col, 1.0);
          #include <colorspace_fragment>
        }
      `,
      side: BackSide,
      depthWrite: false,
    }),
  )
  const mesh = new Mesh(bag.add(new SphereGeometry(1300, 24, 16)), mat)
  mesh.renderOrder = -10
  mesh.frustumCulled = false
  return {
    mesh,
    set(t: Color, h: Color, clouds = 0.5) {
      top.copy(t)
      horizon.copy(h)
      cloud.value = clouds
    },
  }
}

/** One bank of mist as a picture: long and low, torn at its edges. (Pixels by hand, not a canvas gradient: those speckle on
 *  an iPad, engine3d/softTexture.ts.) */
function mistPicture(seed: number) {
  const W = 128
  const H = 64
  const data = new Uint8Array(W * H * 4)
  const ss = (a: number, b: number, v: number) => {
    const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
    return t * t * (3 - 2 * t)
  }
  for (let row = 0; row < H; row++)
    for (let x = 0; x < W; x++) {
      const u = x / (W - 1)
      const v = row / (H - 1)
      const fuzz = fbm(u * 5 + seed, v * 2.4, seed) * 0.5 + 0.5
      const mid = 0.46 + fbm(u * 2.2, seed, seed + 4) * 0.14
      const body = Math.exp(-(((v - mid) / (0.17 + fuzz * 0.12)) ** 2)) * ss(0, 0.3, u) * ss(1, 0.7, u) * ss(0, 0.14, v) * ss(1, 0.86, v)
      const i = (row * W + x) * 4
      const k = 226 + 26 * ss(0.3, 0.75, v)
      data[i] = k
      data[i + 1] = Math.min(255, k + 3)
      data[i + 2] = Math.min(255, k + 6)
      data[i + 3] = 255 * ss(0.12, 0.72, body * (0.5 + fuzz))
    }
  const tex = new DataTexture(data, W, H, RGBAFormat)
  tex.colorSpace = SRGBColorSpace
  tex.magFilter = LinearFilter
  tex.minFilter = LinearMipmapLinearFilter
  tex.generateMipmaps = true
  tex.needsUpdate = true
  return tex
}

/** Soft wisps of mist at `spots` ([x, y, z, width] in meters). Each fades away as the camera comes up to it, so she
 *  drives into cloud and never through a picture of one. */
export function buildWisps(spots: [number, number, number, number][], opacity: number, bag: Bag) {
  const g = new Group()
  const mats = [3, 11, 27].map((seed) => {
    const m = bag.add(new SpriteMaterial({ map: bag.add(mistPicture(seed)), transparent: true, opacity, depthWrite: false, fog: true }))
    m.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader.replace('#include <fog_fragment>', '#include <fog_fragment>\n#ifdef USE_FOG\ngl_FragColor.a *= smoothstep( 9.0, 30.0, vFogDepth );\n#endif')
    }
    m.customProgramCacheKey = () => 'nan-wisp'
    return m
  })
  spots.forEach(([x, y, z, w], i) => {
    const s = new Sprite(mats[i % 3])
    s.position.set(x, y, z)
    s.scale.set(w, w * 0.4, 1)
    s.raycast = () => {}
    g.add(s)
  })
  return g
}
