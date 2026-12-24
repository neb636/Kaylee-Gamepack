import{Cr as e,Tt as t}from"./tune-B9OprA7p.js";import{P as n,et as r,gt as i,it as a,st as o}from"./animal-BKJXsu4Y.js";var s=`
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
`,c=class{radius;halfSpan;height;blink=new n;aperture={value:1};constructor(e,t=0,n=0){this.radius=e,this.halfSpan=t,this.height=n}cover(n,r,i=new e){let a=new e(this.halfSpan,this.height,1).divideScalar(this.radius);n.traverse(e=>{if(!(e instanceof t))return;let n=r.add(e.material.clone());n.onBeforeCompile=e=>{e.uniforms.uAperture=this.aperture,e.uniforms.uDot={value:a},e.uniforms.uOffset={value:i};let t=`varying vec2 vDot; uniform vec3 uDot;
`;e.vertexShader=t+`uniform vec3 uOffset;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
vDot = (position.xy + uOffset.xy) * uDot.z;`),e.fragmentShader=t+`uniform float uAperture;
`+e.fragmentShader.replace(`#include <color_fragment>`,`#include <color_fragment>
`+s)},e.material=n})}get open(){return this.aperture.value}pose(e){this.aperture.value=e}update(e,t=!1){this.pose(t?.1:this.blink.update(e))}},l=(e,t,n,a=.03)=>[r.sphere(a,i.ink,{at:[e,t,n]}),r.sphere(a,i.ink,{at:[-e,t,n]}),r.sphere(a*.35,`#FFFFFF`,{at:[e+a*.3,t+a*.4,n+a*.7]}),r.sphere(a*.35,`#FFFFFF`,{at:[-e+a*.3,t+a*.4,n+a*.7]})];function u(e,t,n,i,s,u,d=!1){let f=d?[...[-1,1].map(e=>r.sphere(u,`#FFF8F4`,{at:[e*n,i,s]},12)),...l(n+u*.14,i,s+u*.36,u*.8)]:l(n,i,s,u),p=o(a(f),t,!1);e.add(p);let m=new c(u,n,i);return m.cover(p,t),m}export{l as n,u as r,c as t};