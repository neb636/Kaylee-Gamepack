import{Tt as e,Ut as t,Yn as n,y as r}from"./tune-B9OprA7p.js";import{Ft as i,Pt as a,jt as o}from"./animal-CW3xpFcz.js";import{t as s}from"./surface-BSiok-iD.js";var c=`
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
`,l=e=>`
  varying vec3 vWorld;
  ${e.vertexPars}
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
    ${e.vertex(`w`)}
  }
`,u=(e,t)=>`
  uniform vec3 uDeep;
  uniform vec3 uShallow;
  uniform vec3 uDash;
  uniform vec3 uHaze;
  uniform float uTime;
  uniform float uHazeNear;
  uniform float uHazeFar;
  uniform float uAlpha;
  varying vec3 vWorld;
  ${e.fragmentPars}
  ${t?c:``}
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  void main() {
    vec2 p = vWorld.xz;
    // On warm seas the bottom has long, irregular shelves under the moving surface.
    // (Not called "patch": that's a reserved word in WebGL2's shading language, and the shader would silently fail.)
    float blot = sin(p.x * 0.045 + uTime * 0.05) * sin(p.y * 0.038 - uTime * 0.04) + 0.35 * sin((p.x + p.y) * 0.11);
    ${t?`
    vec4 shelf = texture2D(tBreeze, p * 0.008);
    float sand = smoothstep(-0.7, 0.94, blot + (shelf.r - 0.5) * 1.55);
    vec3 col = mix(uDeep, uShallow, sand);
    col *= 0.88 + 0.25 * shelf.g;
    vec4 dapples = texture2D(tBreeze, p * 0.096 + vec2(0.011, 0.025) * uTime + 0.081 * shelf.rg);
    float caustic = (1.0 - smoothstep(0.0, 0.08, dapples.b)) * smoothstep(0.3, 0.78, dapples.r);
    col += vec3(0.045, 0.13, 0.11) * caustic * sand * (1.0 - smoothstep(13.0, 37.0, distance(p, cameraPosition.xz)));
    col = seaLight(col, vWorld, uHaze, 0.95, uTime);
    `:`vec3 col = blot > 0.42 ? uShallow : uDeep;`}
    // Wave dashes: short white strokes in rows, broken up cell by cell, drifting slowly.
    vec2 q = vec2(p.x * 0.7 + uTime * 0.35, p.y * 0.9);
    vec2 cell = floor(q / vec2(3.0, 1.0));
    float on = step(0.86, hash(cell));
    vec2 f = fract(q / vec2(3.0, 1.0));
    float dash = on * step(0.2, f.x) * step(f.x, 0.6) * step(0.4, f.y) * step(f.y, 0.6);
    float dist = distance(cameraPosition.xz, p);
    // Dashes thin out with distance (no shimmering far away).
    dash *= 1.0 - smoothstep(14.0, 42.0, dist);
    ${t?`
    // Tapered wavelets moving past the hull keep the sense of speed while steering.
    vec2 tip = (f - vec2(0.4, 0.5)) * vec2(6.8, 11.0);
    dash = on * (1.0 - smoothstep(0.4, 1.0, dot(tip, tip))) * (1.0 - smoothstep(15.0, 46.0, dist))
      * (0.47 + 0.32 * sin(uTime * 2.7 + cell.y * 13.0));
    `:``}
    col = sunShadowed(mix(col, uDash, dash * 0.7));
    float haze = smoothstep(uHazeNear, uHazeFar, dist);
    col = mix(col, uHaze, haze);
    // (Far off it turns solid, so the haze matches the sky's; dashes are never see-through.)
    gl_FragColor = vec4(col, mix(uAlpha, 1.0, max(haze, dash * 0.7)));
    // The colors are linear (like every material's): convert for the screen, as three's own materials do.
    #include <colorspace_fragment>
  }
`,d=class{mesh;mat;constructor(c,d){let f=!!c.tropical,p=f?a(`andaman`):o;this.mat=d.add(new n({lights:f,uniforms:{...f&&{...i(),tBreeze:{value:s()}},uDeep:{value:new r(c.deep)},uShallow:{value:new r(c.shallow)},uDash:{value:new r(`#FFFFFF`)},uHaze:{value:new r(c.haze)},uTime:{value:0},uHazeNear:{value:c.hazeNear},uHazeFar:{value:c.hazeFar},uAlpha:{value:c.opacity??1}},vertexShader:l(p),fragmentShader:u(p,f),transparent:(c.opacity??1)<1})),this.mesh=new e(d.add(new t(c.size,c.size)),this.mat),this.mesh.rotation.x=-Math.PI/2}update(e){this.mat.uniforms.uTime.value=e}set opacity(e){this.mat.uniforms.uAlpha.value=e}setColors(e,t,n){let r=this.mat.uniforms;r.uDeep.value.set(e),r.uShallow.value.set(t),r.uHaze.value.set(n)}};function f(e,t,n){return .05*Math.sin(e*.21+n*1.3)+.04*Math.sin(t*.17-n*1.1)+.02*Math.sin((e-t)*.5+n*2.1)}export{f as n,c as r,d as t};