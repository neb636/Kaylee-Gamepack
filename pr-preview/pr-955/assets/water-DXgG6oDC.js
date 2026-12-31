import{Cr as e,Tt as t,Ut as n,Yn as r,y as i}from"./tune-BBqcroY1.js";import{At as a,J as o,Nt as s,Pt as c,Q as l,U as u,tt as d,ut as f}from"./gait-DDMZYN1S.js";import{h as p,t as m}from"./surface-BZKl-9_t.js";var h=`
  float shut = clamp((1. - uAperture) / .9, 0., 1.);
  if (shut > .001) {
    float x = abs(vDot.x) - uDot.x;
    float y = vDot.y - uDot.y;
    float seam = .38 * x*x - .24;
    float upper = mix(1.32 - .28*x*x, seam, shut);
    float lower = mix(-1.25 + .22*x*x, seam, shut);
    float width = .115 * shut;
    if (y > upper + width || y < lower - width) discard;
    if (y > upper - width) diffuseColor.rgb = vec3(.025, .015, .03);
  }
`,g=class{radius;halfSpan;height;blink=new u;aperture={value:1};constructor(e,t=0,n=0){this.radius=e,this.halfSpan=t,this.height=n}cover(n,r,i=new e){let a=new e(this.halfSpan,this.height,1).divideScalar(this.radius);n.traverse(e=>{if(!(e instanceof t))return;let n=r.add(e.material.clone());n.onBeforeCompile=e=>{e.uniforms.uAperture=this.aperture,e.uniforms.uDot={value:a},e.uniforms.uOffset={value:i};let t=`varying vec2 vDot; uniform vec3 uDot;
`;e.vertexShader=t+`uniform vec3 uOffset;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
vDot = (position.xy + uOffset.xy) * uDot.z;`),e.fragmentShader=t+`uniform float uAperture;
`+e.fragmentShader.replace(`#include <color_fragment>`,`#include <color_fragment>
`+h)},e.material=n})}get open(){return this.aperture.value}pose(e){this.aperture.value=e}update(e,t=!1){this.pose(t?.1:this.blink.update(e))}},_=(e,t,n,r=.03)=>[o.sphere(r,f.ink,{at:[e,t,n]}),o.sphere(r,f.ink,{at:[-e,t,n]}),o.sphere(r*.35,`#FFFFFF`,{at:[e+r*.3,t+r*.4,n+r*.7]}),o.sphere(r*.35,`#FFFFFF`,{at:[-e+r*.3,t+r*.4,n+r*.7]})];function v(e,t,n,r,i,a,s=!1){let c=s?[...[-1,1].map(e=>o.sphere(a,`#FFF8F4`,{at:[e*n,r,i]},12)),..._(n+a*.14,r,i+a*.36,a*.8)]:_(n,r,i,a),u=d(l(c),t,!1);e.add(u);let f=new g(a,n,r);return f.cover(u,t),f}var y=e=>`
  varying vec3 vWorld;
  ${e.vertexPars}
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
    ${e.vertex(`w`)}
  }
`,b=(e,t)=>`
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
  ${t?p:``}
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
    `:`
    vec3 col = mix(uDeep, uShallow, smoothstep(0.34, 0.5, blot));
    // The sky mirrored where she looks along the water, and small stars of sunlight that wink on and off close by.
    // (Sums only, no pictures to read: open water can fill the whole screen.)
    vec3 eye = normalize(cameraPosition - vWorld);
    float low = 1.0 - clamp(eye.y, 0.0, 1.0);
    col = mix(col, uHaze, low * low * low * 0.34);
    vec2 g = p * vec2(1.5, 2.3);
    float h = hash(floor(g) + 17.0);
    float star = 1.0 - smoothstep(0.0, 0.2, length((fract(g) - 0.5) * vec2(1.0, 1.7)));
    col += step(0.8, h) * star * max(0.0, sin(uTime * (1.4 + h * 2.4) + h * 90.0)) * 0.55 * (1.0 - smoothstep(12.0, 40.0, distance(cameraPosition.xz, p)));
    `}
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
`,x=class{mesh;mat;constructor(e,o){let l=!!e.tropical,u=l?s(`andaman`):a;this.mat=o.add(new r({lights:l,uniforms:{...l&&{...c(),tBreeze:{value:m()}},uDeep:{value:new i(e.deep)},uShallow:{value:new i(e.shallow)},uDash:{value:new i(`#FFFFFF`)},uHaze:{value:new i(e.haze)},uTime:{value:0},uHazeNear:{value:e.hazeNear},uHazeFar:{value:e.hazeFar},uAlpha:{value:e.opacity??1}},vertexShader:y(u),fragmentShader:b(u,l),transparent:(e.opacity??1)<1})),this.mesh=new t(o.add(new n(e.size,e.size)),this.mat),this.mesh.rotation.x=-Math.PI/2}update(e){this.mat.uniforms.uTime.value=e}set opacity(e){this.mat.uniforms.uAlpha.value=e}setColors(e,t,n){let r=this.mat.uniforms;r.uDeep.value.set(e),r.uShallow.value.set(t),r.uHaze.value.set(n)}};function S(e,t,n){return .05*Math.sin(e*.21+n*1.3)+.04*Math.sin(t*.17-n*1.1)+.02*Math.sin((e-t)*.5+n*2.1)}export{v as a,_ as i,S as n,g as r,x as t};