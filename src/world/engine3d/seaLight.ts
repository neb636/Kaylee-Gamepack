// Sun on the Andaman Sea and the Gulf. Two readings of the same small, mipmapped
// noise texture drift across one another. Use their slopes to break the sky's
// reflection into short glints. Boats and swimmers still ride their own swell.
export const seaLight = /* glsl */ `
  uniform sampler2D tBreeze;
  vec3 seaLight(vec3 water, vec3 world, vec3 sky, float light, float t) {
    vec2 q = world.xz * vec2(0.084, 0.105);
    vec4 a = texture2D(tBreeze, q + vec2(t * 0.018, t * 0.027));
    vec4 b = texture2D(tBreeze, q.yx * vec2(1.69, 1.13) - vec2(t * 0.035, t * 0.014));
    vec3 view = normalize(cameraPosition - world);
    float distanceFade = 1.0 - smoothstep(30.0, 115.0, distance(cameraPosition, world));
    float bend = a.r * 0.52 + b.r * 0.30 + (a.g + b.g) * 0.09;
    float skyward = clamp(1.0 - abs(view.y) + (bend - 0.52) * 0.72, 0.0, 1.0);
    float reflection = skyward * skyward * skyward;
    vec3 color = mix(water * (0.77 + bend * 0.42), sky, 0.26 * reflection);
    float fleck = smoothstep(0.70, 0.87, a.g * 0.34 + b.g * 0.25 + bend * 0.41);
    float shine = smoothstep(0.64, 0.82, bend) * (0.12 + 0.38 * reflection);
    return mix(color, vec3(1.0, 0.99, 0.91), min(1.0, shine + fleck) * distanceFade * light);
  }
`
