// Kaylee as a modelled vinyl toy (docs/3d-models.md): a Tripo3D mesh split in Blender into the same pivots the
// code-built toys have (body, head at the neck, arms at the shoulders, tail at its root, eyes), plus a leg at each hip,
// so every walk, wave and pose in avatar.ts works on it. What she wears is fitted to her shape (model-wear.ts). The model's own texture is lit with the shared toon bands.
//
// She is the game's Kaylee: Place.tsx waits for the GLB (kayleeReady) before any Thailand scene builds, and every
// Kaylee after that clones it. She is the only Kaylee there is (the code-built unicorn she used to be is gone).
import { Group, Mesh, MeshToonMaterial, Quaternion, Vector3, Vector4, type BufferGeometry, type Object3D, type Texture } from 'three'
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import type { Bag } from '../../../engine3d/dispose'
import { blobShadow, P, solid } from '../../../engine3d/geo'
import { canGlow, weldedHull } from '../../../engine3d/glow'
import { toonGradient } from '../../../engine3d/toon'
import type { Rig } from '../../../engine3d/characters/animal'
import { layer, Spring } from '../../../engine3d/characters/talking'
import { aperture, bindLids } from '../../../engine3d/characters/blink'
import { clamp } from '../../../../sdk/math'
import { expressiveMouth } from '../../../engine3d/characters/mouth'
import { facePaint } from './model-face'
import { buildClosetItem } from './closet'
import { along, HOOF, modelWardrobe, onTunic } from './model-wear'
import { DEFAULT_PAINT, PAINTS, type PaintColor, type PaintPart } from './style'
import { glbModel } from './glb'
import url from './models/kaylee.glb?url'

/** How far each arm's swing plane turns forward (radians; see buildModelRig). */
const ARM_TILT = 2.0
/** Meters the face's smoothed hull stands off the surface (smoothHull). */
const HULL_LIFT = 0.004
/** How much bigger she stands than the 1 m model (Dad, 2026-10-25: she looked small next to the family). Everything
 *  on her (outfits, socks, what she holds) is inside the scaled root, so it grows with her. */
export const KAYLEE_SIZE = 1.25
/** Meters the hair's glow is drawn nearer the camera than its hull really is, so the bangs keep their line where they
 *  rest on the forehead. */
const HULL_BIAS = 0.007

/** The GLB, loaded once (glb.ts); the character lab can load it again when the file changes. */
export const kayleeGlb = glbModel(url, 'kaylee.glb', 'kayleeReady')

/** The loaded model. Thailand's Place and the character lab wait for kayleeReady() before they build anything. */
export function kayleeModel(): GLTF {
  return kayleeGlb.get()
}

/** Resolves once she's loaded. If the GLB can't be fetched it rejects, and the next call tries again. */
export function kayleeReady(): Promise<GLTF> {
  return kayleeGlb.ready()
}

const materials = new Map<Texture, MeshToonMaterial>()
/** One toon material per texture, shared by every Kaylee (like toon.ts's palette materials; Mom's models too). */
function toonFor(map: Texture) {
  let m = materials.get(map)
  if (!m) {
    m = new MeshToonMaterial({ map, gradientMap: toonGradient() })
    materials.set(map, m)
  }
  return m
}
/** The character lab, done with a model it loaded again: drops (and frees) the toon material made for its texture. */
export function forgetTexture(map: Texture) {
  materials.get(map)?.dispose()
  materials.delete(map)
}

// ---------------------------------------------------------------- painting her (the wardrobe's paint pots)
//
// Her colors are painted into the model's one texture (a 1k JPEG atlas), so a pot of paint can't just set a material
// color. Instead each texel is recolored in the toon shader, per mesh group and per hue band (measured on kaylee.glb):
// the dress is the pink band (~322°) on the body and the sleeves only, so the pink streaks in her hair and the insides of
// her ears stay pink; the hair is the brown band (~22°, darker than 0.55, so her gold horn stays gold) on the hair, the
// braids and the tail; the fur is the lilac band (~272°) on the face, arms, legs, ears and the body (her neck). Each
// texel keeps its own lightness and saturation relative to the band's, so the shading painted into the texture stays,
// and the band's edge is soft (the JPEG blends colors where they meet).

interface Band {
  /** Hue center and half-width (degrees). */
  hue: number
  width: number
  /** The band's typical saturation and lightness (the texel's own are kept relative to these). */
  s: number
  l: number
  /** Only texels this light (0..1): keeps the gold horn out of the brown hair. */
  lmin: number
  lmax: number
}
export const BANDS: Record<PaintPart, Band> = {
  fur: { hue: 272, width: 30, s: 0.61, l: 0.71, lmin: 0.25, lmax: 0.93 },
  dress: { hue: 322, width: 24, s: 0.84, l: 0.74, lmin: 0.4, lmax: 0.95 },
  hair: { hue: 22, width: 30, s: 0.53, l: 0.28, lmin: 0, lmax: 0.55 },
}
/** Which bands each of her meshes takes (by name). The eyes take none. */
export function bandsOf(mesh: string): PaintPart[] {
  if (/^(hair|tail|braid)/.test(mesh)) return ['hair']
  if (/^(body|arm)/.test(mesh)) return ['fur', 'dress']
  if (/^(face|leg|ear)/.test(mesh)) return ['fur']
  return []
}

const RECOLOR_GLSL = /* glsl */ `
uniform vec3 kBand[3];
uniform vec4 kRef[3];
uniform vec3 kTo[3];
vec3 kRgb2Hsl(vec3 c) {
  float mx = max(c.r, max(c.g, c.b));
  float mn = min(c.r, min(c.g, c.b));
  float l = (mx + mn) * 0.5;
  float d = mx - mn;
  if (d < 1e-5) return vec3(0.0, 0.0, l);
  float s = l > 0.5 ? d / (2.0 - mx - mn) : d / (mx + mn);
  float h = mx == c.r ? (c.g - c.b) / d + (c.g < c.b ? 6.0 : 0.0) : mx == c.g ? (c.b - c.r) / d + 2.0 : (c.r - c.g) / d + 4.0;
  return vec3(h / 6.0, s, l);
}
float kHue(float p, float q, float t) {
  t = fract(t);
  if (t < 1.0 / 6.0) return p + (q - p) * 6.0 * t;
  if (t < 0.5) return q;
  if (t < 2.0 / 3.0) return p + (q - p) * (2.0 / 3.0 - t) * 6.0;
  return p;
}
vec3 kHsl2Rgb(vec3 h) {
  if (h.y < 1e-5) return vec3(h.z);
  float q = h.z < 0.5 ? h.z * (1.0 + h.y) : h.z + h.y - h.z * h.y;
  float p = 2.0 * h.z - q;
  return vec3(kHue(p, q, h.x + 1.0 / 3.0), kHue(p, q, h.x), kHue(p, q, h.x - 1.0 / 3.0));
}
vec3 kRecolor(vec3 lin) {
  vec3 c = pow(max(lin, vec3(0.0)), vec3(1.0 / 2.2));
  vec3 hsl = kRgb2Hsl(c);
  vec3 outc = c;
  for (int i = 0; i < 3; i++) {
    if (kBand[i].x < 0.5) continue;
    float d = abs(hsl.x - kBand[i].y);
    d = min(d, 1.0 - d);
    float w = (1.0 - smoothstep(kBand[i].z * 0.55, kBand[i].z, d)) * smoothstep(0.12, 0.24, hsl.y);
    w *= smoothstep(kRef[i].z - 0.06, kRef[i].z, hsl.z) * (1.0 - smoothstep(kRef[i].w, kRef[i].w + 0.06, hsl.z));
    vec3 to = vec3(kTo[i].x, clamp(kTo[i].y * hsl.y / kRef[i].x, 0.0, 1.0), clamp(kTo[i].z + (hsl.z - kRef[i].y), 0.03, 0.97));
    outc = mix(outc, kHsl2Rgb(to), w);
  }
  return pow(outc, vec3(2.2));
}
`

const painted = new Map<string, MeshToonMaterial>()
/** The toon material for a mesh taking `parts` in these colors: the shared plain one while they're all her own, else a
 *  recoloring one (shared by every Kaylee painted the same; one shader program for all of them). */
export function paintedToon(map: Texture, parts: PaintPart[], colors: Record<PaintPart, PaintColor>): MeshToonMaterial {
  const on = parts.filter((p) => colors[p] !== DEFAULT_PAINT[p])
  if (!on.length) return toonFor(map)
  const key = `${map.uuid}|${on.map((p) => `${p}:${colors[p]}`).join(',')}`
  let m = painted.get(key)
  if (!m) {
    const band: Vector3[] = []
    const ref: Vector4[] = []
    const to: Vector3[] = []
    for (let i = 0; i < 3; i++) {
      const p = on[i]
      const b = p ? BANDS[p] : null
      const [h, s, l] = p ? PAINTS[colors[p]].hsl : [0, 0, 0]
      band.push(new Vector3(b ? 1 : 0, (b?.hue ?? 0) / 360, (b?.width ?? 0) / 360))
      ref.push(new Vector4(b?.s ?? 1, b?.l ?? 0, b?.lmin ?? 0, b?.lmax ?? 1))
      to.push(new Vector3(h / 360, s, l))
    }
    m = new MeshToonMaterial({ map, gradientMap: toonGradient() })
    m.onBeforeCompile = (shader) => {
      shader.uniforms.kBand = { value: band }
      shader.uniforms.kRef = { value: ref }
      shader.uniforms.kTo = { value: to }
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\n${RECOLOR_GLSL}`)
        .replace('#include <map_fragment>', '#include <map_fragment>\n\tdiffuseColor.rgb = kRecolor(diffuseColor.rgb);')
    }
    m.customProgramCacheKey = () => 'kaylee-recolor'
    painted.set(key, m)
  }
  return m
}

/** Where a modelled toy was cut apart in Blender (x, y, z in the mesh's own model meters): those caps get no glow. */
export type OnCut = (x: number, y: number, z?: number) => boolean

/** The glow's hull for a scanned-looking mesh: glow.ts's welded copy, smoothed (Taubin: a shrink step and a
 *  slightly bigger grow step, so it keeps its size). The line then follows the shape instead of every low-poly zigzag
 *  on the hair tips and bangs, and its normals stop pointing every which way in tight creases. */
function smoothHull(geometry: BufferGeometry, rounds: number, lift: number, onCut: OnCut | null) {
  const g = weldedHull(geometry)
  const pos = g.attributes.position.array as Float32Array
  const original = pos.slice()
  const idx = g.index!.array
  const n = pos.length / 3
  const near: Set<number>[] = Array.from({ length: n }, () => new Set())
  for (let i = 0; i < idx.length; i += 3) {
    const [a, b, c] = [idx[i], idx[i + 1], idx[i + 2]]
    near[a].add(b).add(c)
    near[b].add(a).add(c)
    near[c].add(a).add(b)
  }
  const next = new Float32Array(pos.length)
  for (let r = 0; r < rounds * 2; r++) {
    const k = r % 2 ? -0.53 : 0.5
    for (let v = 0; v < n; v++) {
      let x = 0
      let y = 0
      let z = 0
      for (const u of near[v]) {
        x += pos[u * 3]
        y += pos[u * 3 + 1]
        z += pos[u * 3 + 2]
      }
      const m = near[v].size || 1
      next[v * 3] = pos[v * 3] + k * (x / m - pos[v * 3])
      next[v * 3 + 1] = pos[v * 3 + 1] + k * (y / m - pos[v * 3 + 1])
      next[v * 3 + 2] = pos[v * 3 + 2] + k * (z / m - pos[v * 3 + 2])
    }
    pos.set(next)
  }
  g.computeVertexNormals()
  if (lift) {
    // Smoothing sinks the hull into the surface at bumps and tips (and the line with it): stand it back off. The face
    // wants that: its sculpted dimples and eye sockets stay clear.
    const nor = g.attributes.normal.array as Float32Array
    for (let i = 0; i < pos.length; i++) pos[i] += nor[i] * lift
  } else {
    // Everything else keeps the smoothed normals but goes back on the real surface: the line hugs the shape (no gap
    // under the bangs, where a smoothed hull sags below them) and is pushed out along directions that don't zigzag.
    pos.set(original)
  }
  // No line on the flat caps where the arms and legs were cut off: at rest the sleeve reads as one piece, and a raised
  // arm shows the shoulder (a leg out in front, the hip) without a line across it.
  if (!onCut) return g
  const cut = (v: number) => onCut(original[v * 3], original[v * 3 + 1], original[v * 3 + 2])
  const kept: number[] = []
  for (let i = 0; i < idx.length; i += 3) {
    if (!(cut(idx[i]) && cut(idx[i + 1]) && cut(idx[i + 2]))) kept.push(idx[i], idx[i + 1], idx[i + 2])
  }
  g.setIndex(kept)
  return g
}

/** A modelled piece's texture, lit with the shared toon bands. */
export function toonPiece(m: Mesh) {
  const map = (m.material as { map?: Texture | null }).map
  if (map) {
    m.material = toonFor(map)
    m.userData.map = map
  }
}

/** The toon look on a modelled toy's pieces: each texture lit with the shared toon bands. */
export function toonPieces(meshes: Mesh[]) {
  for (const m of meshes) toonPiece(m)
}

/** Lets a modelled toy's pieces light up (Mom's and Dad's, when the mouse is over them in the house), except the glossy
 *  eye domes (names starting with "eye"). `onCut` as in smoothHull; `faceLift` is how far the face's hull stands off it
 *  (model meters). The smoothing is slow (a neighbour set per vertex, then 12 to 36 passes), so it waits for the first
 *  glow; clones of the model share its geometries, so it happens once. */
export function glowPieces(meshes: Mesh[], onCut: OnCut | null, faceLift = HULL_LIFT) {
  for (const { geometry, name } of meshes) {
    if (name.startsWith('eye')) continue
    // The face gets extra rounds and stands off: the sculpted mouth's dimples otherwise poke through.
    const hull = () => (name.startsWith('face') ? smoothHull(geometry, 18, faceLift, onCut) : smoothHull(geometry, 6, 0, onCut))
    canGlow(geometry, { hull, bias: name.startsWith('hair') ? HULL_BIAS : 0 })
  }
}

/** Turns an arm's swing plane forward by `tilt` (radians; `s` -1 left, 1 right): a tilted frame around the pivot and the
 *  opposite turn inside it, so the rest pose is unchanged and an arm raised the code-built way (rotation.z, out to the
 *  side) comes up in front instead of into big hair. Returns the inner group (turned like the body). */
export function swingForward(arm: Group, s: -1 | 1, tilt: number): Group {
  const frame = new Group()
  frame.position.copy(arm.position)
  frame.rotation.y = -s * tilt
  arm.parent!.add(frame)
  arm.position.set(0, 0, 0)
  frame.add(arm)
  const inner = new Group()
  inner.rotation.y = s * tilt
  inner.add(...arm.children)
  arm.add(inner)
  return inner
}

/** A rig like buildAnimal's, from the model. */
export function buildModelRig(gltf: GLTF, bag: Bag): Rig {
  const scene = gltf.scene.clone(true)
  const node = (name: string): Group => {
    const n = scene.getObjectByName(name)
    if (!n) throw new Error(`kaylee.glb has no ${name}`)
    return n as Group
  }
  const meshes: Mesh[] = []
  scene.traverse((o: Object3D) => {
    if (o instanceof Mesh) meshes.push(o)
  })
  // The walk bends the knee in this instance only. All other meshes still share the GLB.
  for (const m of meshes) if (/^leg[LR]_mesh/.test(m.name)) m.geometry = bag.add(m.geometry.clone())
  toonPieces(meshes)

  const root = new Group()
  const [body, head, eyes, armL, armR, tail, legL, legR] = ['body', 'head', 'eyes', 'armL', 'armR', 'tail', 'legL', 'legR'].map(node)
  root.add(blobShadow(0.26, bag), body)
  root.scale.setScalar(KAYLEE_SIZE)
  // Her hair is as wide as her reach, so an arm raised the code-built way (rotation.z, out to the side) ends up inside
  // it. Each arm swings in a plane turned forward instead: a tilted frame around the pivot and the opposite turn inside
  // it, so the rest pose is unchanged and a raised hoof comes up in front of her.
  // A held thing goes in a group at each hoof, inside that turn back (so it's turned like her body at rest).
  const hands: Group[] = []
  for (const [arm, s] of [[armL, -1], [armR, 1]] as const) {
    const hand = new Group()
    hand.position.set(...along(s, HOOF))
    swingForward(arm, s, ARM_TILT).add(hand)
    hands.push(hand)
  }

  // Keep the GLB's glossy domes and painted lashes. Each cream lid grows
  // down from the top of its eye, so a wink can overlap a natural blink.
  eyes.userData.eyeBox = { size: 0.046, x: 0.109, z: 0.02 }
  const lids = [-1, 1].map(side => {
    const lid = new Group()
    lid.position.set(side * 0.109, 0.047, 0.006)
    lid.add(solid(P.sphere(0.058, '#F6E2DF', { at: [0, -0.05, 0], scale: [1, 0.95, 0.6] }), bag))
    lid.visible = false
    eyes.add(lid)
    return lid
  })
  let closed = 0, wink = 0
  const poseLids = (open: number) => {
    const blink = clamp((1 - open) / 0.9)
    for (let i = 0; i < lids.length; i++) {
      const held = clamp(closed + (i === 0 ? wink : 0))
      const shut = held + blink * (1 - held)
      lids[i].visible = shut > 0.02
      lids[i].scale.y = Math.max(0.001, shut)
    }
  }
  bindLids(eyes, poseLids)

  const surface = head.getObjectByName('face_mesh') as Mesh
  const paintFace = facePaint(surface, true, bag)
  const mouth = new Group()
  const talk = new Group()
  talk.visible = false
  const smile = new Vector3(0, 0.531, 0.265)
  mouth.position.copy(smile).sub(head.position)
  talk.position.copy(mouth.position)
  head.add(mouth, talk)
  const lips = expressiveMouth(head, surface, mouth, talk, 0.16, 'child', bag, smile)

  return {
    root,
    body,
    head,
    eyes,
    mouth,
    talk,
    open: false,
    lips,
    act(p) {
      closed = p.shut
      wink = p.wink
      poseLids(aperture(eyes))
    },
    armL,
    armR,
    tail,
    legL,
    legR,
    mane: null,
    height: KAYLEE_SIZE,
    radius: 0.16 * KAYLEE_SIZE,
    // Her hair reaches 0.34 m behind her neck and her heels 0.03 m behind her feet: lying, she tips up ~27° so both
    // touch, her head on the hair like a pillow.
    lie: { lift: 0.06, tilt: 0.46 },
    phone: null,
    // Her face (model-wear.ts measures it): a sphere of 0.24 around her eyes, the painted smile under them.
    face: { R: 0.24, headY: 0.148, mouth: [0, 0.06, 0.21] },
    wardrobe: modelWardrobe(ARM_TILT),
    closet: (id, b) => buildClosetItem(id, b, ARM_TILT),
    paint(colors) {
      for (const m of meshes) {
        const map = m.userData.map as Texture | undefined
        if (!map) continue
        const material = paintedToon(map, bandsOf(m.name), colors)
        if (m === surface) paintFace(material)
        else m.material = material
      }
    },
    hands: [hands[0], hands[1]],
    // Round the dress at 0.29 m, where it narrows above the skirt (model-wear.ts's tunic, less its few mm).
    waist: { y: 0.29, z: 0.045, rx: 0.155, rz: 0.14 },
    front: (x, y) => onTunic(x, y) - 0.006,
  }
}

// Aim each hoof at the middle of her chest in the tilted frame used
// for a wave. The rounded ends touch, with space to cradle a hat.
const wai = [-1, 1].map(side => {
  const up = new Vector3(0, 1, 0)
  const rest = new Vector3(...along(side, HOOF)).normalize().applyAxisAngle(up, side * ARM_TILT)
  const to = new Vector3(-side * 0.083, -0.023, 0.164).normalize().applyAxisAngle(up, side * ARM_TILT)
  return new Quaternion().setFromUnitVectors(rest, to)
})

export function waiHands(rig: Rig, progress: number) {
  rig.armL.quaternion.identity().slerp(wai[0], progress)
  rig.armR.quaternion.identity().slerp(wai[1], progress)
}

/** The bead and tuft hang from the end of the plait. Let them carry on
 *  swinging after a turn, then settle. Pivot the ears inside the hair. */
export function followThrough(rig: Rig) {
  const tip = new Group()
  rig.head.add(tip)
  for (const name of ['braid', 'braid_134']) tip.add(rig.head.getObjectByName(name)!)
  const plait = layer(tip, new Vector3(-0.238, 0.512, 0.184).sub(rig.head.position))
  const ears = [-1, 1].map(side => layer(rig.head.getObjectByName(side < 0 ? 'ear_R' : 'ear_L')!,
    new Vector3(side * 0.145, 0.819, 0).sub(rig.head.position)))
  const forward = new Spring(21, 0.56), across = new Spring(17, 0.54), perk = new Spring(25, 0.48)
  return (dt: number, turn: number, jump: number) => {
    const step = rig.gait?.beat ?? 0
    const spring = perk.to(0.115 * step + 0.29 * jump, dt)
    const sway = across.to(-0.28 * turn - rig.head.rotation.z - 0.2 * step, dt)
    const toss = forward.to(0.18 * step - 0.42 * jump - 0.1 * Math.abs(turn), dt)
    plait.set(toss, 0, sway)
    for (let i = 0; i < 2; i++) {
      const s = i * 2 - 1
      ears[i].set(-0.64 * spring, 0, s * 0.46 * spring + 0.28 * sway)
    }
  }
}
