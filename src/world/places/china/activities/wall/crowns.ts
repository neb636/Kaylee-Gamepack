// The forest from further off: each tree as a crown facing the camera (two triangles), drawn in the same flat toon bands
// as the trees up close (lit on the sun's side, lavender in the shade, a darker rim), tinted its own green, in the
// golden hour's light and air (air.ts): looking away from the sun the crowns are mostly lit, looking into it mostly in
// shade with their edges shining gold. Near the camera they dissolve into the full trees (scenery.ts, the same dither), so
// every slope down to the valleys and up the far ridges is packed with crowns, like the hills round Nan.
import { type Color, DataTexture, Group, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, LinearMipmapLinearFilter, Mesh, BufferAttribute, RGBAFormat, ShaderMaterial, Sphere, UniformsLib, UniformsUtils, Vector3 } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import { AIR, AIR_GLSL, AIR_REL } from './air'

/** How wide the band is where a crown dissolves into its full tree (m), and the screen-door dither both sides use: a
 *  pixel shows the full tree where `near` (1 inside the band's inner edge, 0 at its outer) is over the pattern, and the
 *  crown everywhere else, so the two hand over a pixel at a time instead of a whole tree popping in at once. */
export const DISSOLVE = 14
/** How far past the band a crown's dark rim fades in (m). */
const RIM_FADE = 60
export const DITHER = /* glsl */ `
float bayer2(vec2 a) { a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
float dissolveAt(vec2 p) { return bayer2(0.5 * p) * 0.25 + bayer2(p) + 1.0 / 32.0; }
float dissolveNear(float d, float near) { return 1.0 - smoothstep(near, near + ${DISSOLVE.toFixed(1)}, d); }
`

/** One crown: where its picture's middle is, how wide and tall the picture is (m), its color and its shape (0 a round
 *  broadleaf crown, 1 a flat-topped pine). */
export interface Crown {
  x: number
  y: number
  z: number
  w: number
  h: number
  c: Color
  shape: 0 | 1
}

/** The two crown pictures' shapes as circles (x, y, r, squash; y up, in a 64 x 64 picture). */
type Circle = [number, number, number, number]
const ROUND: Circle[] = [[32, 30, 19, 1], [18, 26, 13, 1], [46, 26, 13, 1], [32, 44, 14, 1], [22, 40, 10, 1], [43, 41, 10, 1]]
const PINE: Circle[] = [[32, 44, 17, 0.42], [27, 33, 21, 0.4], [37, 22, 18, 0.42], [30, 52, 10, 0.5]]
/** Where each picture's leaves reach (fractions of the picture: across, and from its bottom up). */
const LEAVES = [ROUND, PINE].map((cs) => ({
  w: (Math.max(...cs.map(([x, , r]) => x + r)) - Math.min(...cs.map(([x, , r]) => x - r))) / 64,
  y0: Math.min(...cs.map(([, y, r, sq]) => y - r * sq)) / 64,
  y1: Math.max(...cs.map(([, y, r, sq]) => y + r * sq)) / 64,
}))

/** A full tree's leaves, for its crown: how wide they look from any side, and where they start and stop (m up). */
export interface Leaves {
  w: number
  y0: number
  y1: number
}

/** The crown that stands in for a tree whose leaves are `leaves` (already placed and sized): its picture's leaves as
 *  wide and as tall as the tree's, in the same place, so when the full tree dissolves in nothing grows or jumps. */
export function crownOver(x: number, z: number, leaves: Leaves, c: Color, shape: 0 | 1): Crown {
  const L = LEAVES[shape]
  const w = leaves.w / L.w
  const h = (leaves.y1 - leaves.y0) / (L.y1 - L.y0)
  return { x, z, y: (leaves.y0 + leaves.y1) / 2 - ((L.y0 + L.y1) / 2 - 0.5) * h, w, h, c, shape }
}

/** Two crown pictures side by side (64 x 64 each): a lumpy round crown and a pine of flat layers. Red is the light band
 *  (1 lit, 0.5 middle, 0 shade), green 1 for leaves and 0 for the trunk, blue the rim, alpha the shape. */
function crownTexture() {
  const W = 128
  const H = 64
  const data = new Uint8Array(W * H * 4)
  const L = [-0.55, 0.83]
  // Each shape as circles (ROUND, PINE), squashed for the pine's layers.
  for (const [ox, shapes] of [[0, ROUND], [64, PINE]] as [number, Circle[]][])
    for (let j = 0; j < H; j++)
      for (let i = 0; i < 64; i++) {
        const x = i + 0.5
        const y = j + 0.5
        // The circle this pixel is most inside (its depth in it, 0 at the edge).
        let best = -Infinity
        let nx = 0
        let ny = 0
        for (const [cx, cy, r, sq] of shapes) {
          const dx = x - cx
          const dy = (y - cy) / sq
          const d = r - Math.hypot(dx, dy)
          if (d > best) {
            best = d
            const l = Math.hypot(dx, dy * sq) || 1
            nx = dx / l
            ny = (dy * sq) / l
          }
        }
        // (The pine's trunk under its layers.)
        const trunk = ox === 64 && Math.abs(x - 31) < 2.2 && y > 2 && y < 30
        const k = ((j * W + ox + i) * 4) as number
        if (best <= 0 && !trunk) {
          data[k + 3] = 0
          continue
        }
        const lit = nx * L[0] + ny * L[1]
        const leaf = best > 0
        data[k] = lit > 0.25 ? 255 : lit > -0.3 ? 128 : 0
        data[k + 1] = leaf ? 255 : 0
        data[k + 2] = leaf && best < 1.8 ? 255 : 0
        data[k + 3] = 255
      }
  const t = new DataTexture(data, W, H, RGBAFormat)
  t.magFilter = LinearFilter
  t.minFilter = LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.needsUpdate = true
  return t
}

export class Crowns {
  readonly root = new Group()
  readonly material: ShaderMaterial
  private count = 0

  constructor(list: Crown[], bag: Bag, tileOf: (c: Crown) => string) {
    const tex = bag.add(crownTexture())
    this.material = bag.add(
      new ShaderMaterial({
        uniforms: { ...UniformsUtils.merge([UniformsLib.fog, { uMap: { value: null }, uCam: { value: new Vector3() }, uNear: { value: 150 } }]), ...AIR },
        vertexShader: /* glsl */ `
          #include <fog_pars_vertex>
          attribute vec4 inst;
          attribute vec4 icol;
          attribute float itall;
          uniform vec3 uCam;
          uniform float uNear;
          varying vec2 vUv;
          varying vec3 vCol;
          varying float vNear;
          varying float vRim;
          varying vec3 vAirRel;
          varying float vFace;
          varying vec4 vHaze;
          #ifdef USE_FOG
          uniform float fogNear;
          uniform float fogFar;
          #endif
          ${AIR_GLSL}
          ${DITHER}
          void main() {
            // (Near the camera the full trees take over, dissolving in over the band; inside it, nothing left to draw.
            // The full trees there have no ink line yet, so a crown's dark rim fades out before it reaches the band.)
            float d = distance(inst.xz, uCam.xz);
            vNear = dissolveNear(d, uNear);
            vRim = smoothstep(uNear + ${DISSOLVE.toFixed(1)}, uNear + ${(DISSOLVE + RIM_FADE).toFixed(1)}, d);
            vec4 mvPosition = viewMatrix * vec4(inst.xyz, 1.0);
            mvPosition.xy += position.xy * vec2(inst.w, inst.w * itall) * (vNear < 1.0 ? 1.0 : 0.0);
            gl_Position = projectionMatrix * mvPosition;
            ${AIR_REL}
            // (The picture is lit from the upper left: turned round when the sun is to the right on screen. And how much
            // of the sunlit side the camera sees: all of it with the sun behind the camera, little looking into it.)
            vec3 sv = (viewMatrix * vec4(uSunDir, 0.0)).xyz;
            float px = sv.x > 0.0 ? -position.x : position.x;
            vFace = dot(normalize(-vAirRel), uSunDir);
            vUv = vec2((px + 0.5 + icol.w) * 0.5, position.y + 0.5);
            vCol = icol.rgb;
            // (The haze over the whole crown, from its middle: it's small, so the same all over it.)
            #ifdef USE_FOG
            vHaze = airHazeAt(inst.xyz - cameraPosition, fogNear, fogFar);
            #else
            vHaze = vec4(0.0);
            #endif
            #include <fog_vertex>
          }
        `,
        fragmentShader: /* glsl */ `
          #include <fog_pars_fragment>
          uniform sampler2D uMap;
          varying vec2 vUv;
          varying vec3 vCol;
          varying float vNear;
          varying float vRim;
          varying float vFace;
          varying vec4 vHaze;
          ${AIR_GLSL}
          ${DITHER}
          void main() {
            if (vNear > dissolveAt(gl_FragCoord.xy)) discard;
            vec4 t = texture2D(uMap, vUv);
            if (t.a < 0.5) discard;
            // (The toon bands: lavender shade, a light middle, lit; more of it lit with the sun behind the camera.)
            float sun = t.r < 0.25 ? 0.0 : t.r < 0.75 ? 0.5 : 1.0;
            float lit = clamp(sun + vFace * 0.55, 0.0, 1.0);
            vec3 albedo = mix(vec3(0.3, 0.2, 0.15), vCol, t.g);
            vec3 col = albedo * (mix(uGroundAmb, uSkyAmb, 0.7) + uSunCol * lit + uShade * (1.0 - lit));
            // (A darker rim; looking into the sun, its edge toward the sun shines gold instead.)
            float back = smoothstep(0.2, 0.85, -vFace) * (0.25 + 0.75 * sun);
            col = mix(col * (1.0 - 0.38 * t.b * vRim), col + uSunCol * 0.45 + uGlow * 0.3, t.b * back);
            gl_FragColor = vec4(col, 1.0);
            #include <colorspace_fragment>
            #ifdef USE_FOG
            gl_FragColor.rgb = mix(gl_FragColor.rgb, vHaze.rgb, vHaze.a);
            #endif
          }
        `,
        fog: true,
      }),
    )
    this.material.uniforms.uMap.value = tex
    // Tiles (by `tileOf`), so the ones behind the camera aren't drawn.
    const tiles = new Map<string, Crown[]>()
    for (const c of list) {
      const key = tileOf(c)
      const l = tiles.get(key)
      if (l) l.push(c)
      else tiles.set(key, [c])
    }
    for (const l of tiles.values()) {
      const g = new InstancedBufferGeometry()
      g.setAttribute('position', new BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3))
      g.setIndex([0, 1, 2, 0, 2, 3])
      const inst = new Float32Array(l.length * 4)
      const col = new Float32Array(l.length * 4)
      const tall = new Float32Array(l.length)
      const box = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity, z0: Infinity, z1: -Infinity }
      l.forEach((c, i) => {
        inst.set([c.x, c.y, c.z, c.w], i * 4)
        col.set([c.c.r, c.c.g, c.c.b, c.shape], i * 4)
        tall[i] = c.h / c.w
        box.x0 = Math.min(box.x0, c.x)
        box.x1 = Math.max(box.x1, c.x)
        box.y0 = Math.min(box.y0, c.y)
        box.y1 = Math.max(box.y1, c.y)
        box.z0 = Math.min(box.z0, c.z)
        box.z1 = Math.max(box.z1, c.z)
      })
      g.setAttribute('inst', new InstancedBufferAttribute(inst, 4))
      g.setAttribute('icol', new InstancedBufferAttribute(col, 4))
      g.setAttribute('itall', new InstancedBufferAttribute(tall, 1))
      g.instanceCount = l.length
      const ctr = new Vector3((box.x0 + box.x1) / 2, (box.y0 + box.y1) / 2, (box.z0 + box.z1) / 2)
      g.boundingSphere = new Sphere(ctr, Math.hypot(box.x1 - box.x0, box.y1 - box.y0, box.z1 - box.z0) / 2 + 12)
      const m = new Mesh(bag.add(g), this.material)
      this.root.add(m)
    }
    this.count = list.length
  }

  get total() {
    return this.count
  }

  /** Each frame: where the camera is, how near the full trees reach, and how far the haze lets her see. (The light is
   *  the golden hour's, air.ts.) */
  update(cam: Vector3, near: number, reach: number) {
    // (Tiles wholly past the haze aren't drawn.)
    for (const m of this.root.children as Mesh[]) {
      const sph = m.geometry.boundingSphere!
      m.visible = sph.center.distanceTo(cam) - sph.radius < reach
    }
    const u = this.material.uniforms
    u.uCam.value.copy(cam)
    u.uNear.value = near
  }
}
