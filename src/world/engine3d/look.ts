// Which look the 3D worlds draw in, for the whole page:
//   ink   the toon look: flat light bands and an inked outline round every shape (toon.ts, outline.ts)
//   soft  the soft toy look: no outlines. Shapes read by their light instead, like vinyl toys under a soft lamp: a wide
//         soft shade that turns lavender (never grey), sky light from above and a cooler bounce from below, and a soft
//         contour: each edge deepens toward its own shade color, which keeps a shape apart from what's behind it (green
//         tree, green land) the way the ink line used to. And a contact shade (softPass.ts): where things meet or one
//         stands in front of another, a soft lilac shadow, like a clay toy under a soft lamp.
//   sunny and clay  two directions to choose between (toyLook.ts): no outlines, and the sun casts real shadows
//         (shadows.ts). `sunny` is a bright afternoon: a warm low sun, crisp cool shadows, rich color. `clay` is a
//         handmade toy set under a big soft lamp: wide soft shadows, pastel shade that glows in its own color, a haze of
//         light round bright things.
// Pick it with ?look=soft, ?look=sunny, ?look=clay or ?look=ink (before the # or after it); the choice is remembered on
// the device, so a section link that drops the query keeps it. Read once at load: switching reloads the page.
//
// It works on every material at once: the soft look rewrites three.js's toon shading (every MeshToonMaterial in the
// app, the shared toon() ones and each world's own), and the outline materials stop drawing. No world changes.
import { ShaderChunk } from 'three'
import { flag } from './flags'
import { TUNE } from './tune'

export const LOOKS = ['ink', 'soft', 'sunny', 'clay'] as const
export type Look = (typeof LOOKS)[number]
const isLook = (v: string | null): v is Look => (LOOKS as readonly string[]).includes(v ?? '')
const KEY = 'kaylee-look-3d'

function readLook(): Look {
  const asked = typeof location === 'undefined' ? null : flag('look')
  if (isLook(asked)) {
    try {
      localStorage.setItem(KEY, asked)
    } catch {}
    return asked
  }
  try {
    const kept = localStorage.getItem(KEY)
    if (isLook(kept)) return kept
  } catch {}
  return 'ink'
}

export const LOOK: Look = readLook()
/** True in every look without ink: no outlines, light draws the shapes (see the top of this file). */
export const SOFT = LOOK !== 'ink'
/** True in the two new directions: the sun casts shadows and the frame is finished in lookPass.ts (toyLook.ts). */
export const TOY = LOOK === 'sunny' || LOOK === 'clay'

/**
 * The soft look's numbers. The sun's share and the ambient share still add to 1 (tune.ts), so a face square to the sun
 * shows its exact palette color: the art's colors don't drift.
 */
export const SOFT_LOOK = {
  /** The sun's share of the light (the rest is ambient): more than the ink look's 0.4, since light now draws the form. */
  sun: 0.5,
  /** Where the shade begins and ends, as the cosine between a face and the sun: soft, and most of what faces her is
   *  fully lit (its exact color). */
  edge: [-0.25, 0.6] as [number, number],
  /** The sun's light on the shaded side, as RGB: a little lavender, so shade is a color, never grey... */
  shade: [0.52, 0.44, 0.74] as [number, number, number],
  /** ...and deeper in the shape's own hue (0 = none): yellow shades toward orange, pink toward rose, mint toward teal,
   *  instead of every color going grey-violet. White and grey keep the lavender. */
  rich: 0.55,
  /** A warm blush where the light turns to shade (light through soft vinyl), as RGB added on that band. */
  blush: [0.16, 0.07, 0.03] as [number, number, number],
  /** A broad satin sheen toward the sun: how strong and how wide (lower = wider). 0 for none. */
  sheen: 0.06,
  sheenPower: 10,
  /** The ambient light by which way a face points: from the sky (up) and the bounce from below (down). */
  sky: [1.04, 1.03, 1.0] as [number, number, number],
  ground: [0.84, 0.8, 0.93] as [number, number, number],
  /** The glow round every edge: how strong, how tight (higher = a thinner rim) and how white (0 = the shape's color).
   *  Kept faint: a white rim lightens an edge into a light background, which blurs shapes together. */
  rim: 0.3,
  rimPower: 4,
  rimWhite: 0.25,
  /** The soft contour that keeps shapes apart without a line: an edge turning away from the eye deepens toward its own
   *  shade color (green toward teal, pink toward rose), so a green tree keeps its edge on green land. How strong, how
   *  tight (higher = a thinner band), and how much more on near-white colors (a white cape on a white wall). */
  contour: 0.6,
  contourPower: 1.8,
  contourWhite: 0.2,
  /** Top light: faces pointing up get the full light and sides a little less, so things that stand up (trees, walls,
   *  characters) read against the floor they stand on. How much darker a wall is than a floor (0 = none). */
  upright: 0.14,
  /** The contact shade (softPass.ts): where things meet or one stands in front of another, the one behind gets a soft
   *  shadow in its own deeper hue, like a clay toy under a soft lamp. How strong (0 = off, and no extra pass). */
  ao: 1.3,
  /** How far it reaches, as a share of the screen's height. */
  aoRadius: 0.02,
  /** How much nearer something has to be (in sample-circle sizes) before its halo fades to faint: higher keeps a halo
   *  behind things standing well in front. */
  aoFar: 4,
  /** The shade's color, multiplied on the screen's color (lilac), and how much it deepens in the color's own hue. */
  aoTint: [0.62, 0.52, 0.84] as [number, number, number],
  aoRich: 0.5,
  /** 1 shows the contact shade alone, in grey (?soft=aoDebug:1), to tune it. */
  aoDebug: 0,
}

/** Dev overrides for a look's numbers, to compare by eye: ?soft=contour:0.5,upright:0.15, and a color or a pair as
 *  ?soft=shade:0.5/0.5/0.8 (look.ts, flags.ts). */
export function override(numbers: object) {
  const asked = typeof location === 'undefined' ? null : flag('soft')
  if (!asked) return
  const L = numbers as Record<string, unknown>
  for (const pair of asked.split(',')) {
    const [k, v] = pair.split(':')
    const old = L[k]
    const ns = (v ?? '').split('/').map(Number)
    if (!ns.every(Number.isFinite)) continue
    if (typeof old === 'number' && ns.length === 1) L[k] = ns[0]
    else if (Array.isArray(old) && old.length === ns.length) L[k] = ns
  }
}

const f = (n: number) => n.toFixed(4)
const v3 = (c: [number, number, number]) => `vec3(${c.map(f).join(', ')})`

/** Rewrites three's toon shading into the soft look. Runs once, before any shader compiles (toon.ts imports it). */
function softenToon() {
  const L = SOFT_LOOK
  ShaderChunk.lights_toon_pars_fragment = /* glsl */ `
varying vec3 vViewPosition;

struct ToonMaterial {
  vec3 diffuseColor;
};

// Which way is up, in view space (faces pointing up get the sky; floors get no rim).
vec3 softUp() {
  return normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
}

// How near white a color is (0 below a light pastel, 1 at white).
float softWhite( vec3 c ) {
  return smoothstep( 0.72, 0.95, min( min( c.r, c.g ), c.b ) );
}

// A light multiplier that deepens a color in its own hue: 1 for white and greys, toward the color's chroma for the rest.
vec3 softRich( vec3 c, float k ) {
  float top = max( max( c.r, c.g ), max( c.b, 1e-3 ) );
  return mix( vec3( 1.0 ), c / top, k );
}

// The soft contour (SOFT_LOOK.contour): a multiplier that deepens an edge turning away from the eye toward the color's
// own shade, faded on floors and table tops (a low camera would darken a whole floor).
vec3 softContour( vec3 normal, vec3 viewDir, vec3 c ) {
  float edge = pow( 1.0 - saturate( dot( normal, viewDir ) ), ${f(L.contourPower)} );
  edge *= 1.0 - smoothstep( 0.45, 0.9, dot( normal, softUp() ) );
  float k = edge * ( ${f(L.contour)} + ${f(L.contourWhite)} * softWhite( c ) );
  return mix( vec3( 1.0 ), ${v3(L.shade)} * softRich( c, ${f(L.rich)} ), saturate( k ) );
}

void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
  float dotNL = dot( geometryNormal, directLight.direction );
  float lit = smoothstep( ${f(L.edge[0])}, ${f(L.edge[1])}, dotNL );
  vec3 shade = mix( ${v3(L.shade)} * softRich( material.diffuseColor, ${f(L.rich)} ), vec3( 1.0 ), lit );
  // Light through soft vinyl: a warm band just where the light turns to shade.
  float band = smoothstep( ${f(L.edge[0])}, 0.15, dotNL ) * ( 1.0 - smoothstep( 0.15, ${f(L.edge[1])}, dotNL ) );
  shade += band * ${v3(L.blush)};
  shade *= softContour( geometryNormal, geometryViewDir, material.diffuseColor );
  reflectedLight.directDiffuse += shade * directLight.color * BRDF_Lambert( material.diffuseColor );

  // A broad, faint satin sheen (no glossy spot).
  vec3 halfDir = normalize( directLight.direction + geometryViewDir );
  float sheen = pow( saturate( dot( geometryNormal, halfDir ) ), ${f(L.sheenPower)} ) * lit;
  reflectedLight.directDiffuse += sheen * ${f(L.sheen)} * directLight.color * RECIPROCAL_PI;

  // The edge glow: strongest where a face turns away from the eye, faded on floors and table tops (they'd glow at a
  // low camera) and dimmer on the shaded side.
  float facing = saturate( dot( geometryNormal, geometryViewDir ) );
  float rim = pow( 1.0 - facing, ${f(L.rimPower)} );
  rim *= 1.0 - smoothstep( 0.35, 0.85, dot( geometryNormal, softUp() ) );
  rim *= mix( 0.3, 1.0, lit );
  rim *= 1.0 - 0.8 * softWhite( material.diffuseColor );
  vec3 rimColor = mix( material.diffuseColor, vec3( 1.0 ), ${f(L.rimWhite)} );
  reflectedLight.directDiffuse += rim * ${f(L.rim)} * rimColor * directLight.color * RECIPROCAL_PI;
}

void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
  float up = dot( geometryNormal, softUp() ) * 0.5 + 0.5;
  vec3 hemi = mix( ${v3(L.ground)} * softRich( material.diffuseColor, ${f(L.rich * 0.5)} ), ${v3(L.sky)}, up );
  hemi *= mix( 1.0 - ${f(L.upright)}, 1.0, smoothstep( 0.2, 0.85, dot( geometryNormal, softUp() ) ) );
  hemi *= softContour( geometryNormal, geometryViewDir, material.diffuseColor );
  reflectedLight.indirectDiffuse += irradiance * hemi * BRDF_Lambert( material.diffuseColor );
}

#define RE_Direct RE_Direct_Toon
#define RE_IndirectDiffuse RE_IndirectDiffuse_Toon
`
}

if (LOOK === 'soft') {
  override(SOFT_LOOK)
  softenToon()
  TUNE.sun = SOFT_LOOK.sun
  TUNE.ambient = 1 - SOFT_LOOK.sun
}
