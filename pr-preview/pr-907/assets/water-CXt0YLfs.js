import{A as e,Bn as t,Et as n,J as r,Mt as i,Tt as a,Wt as o,Xn as s,Yt as c,d as l,et as u,f as d,gt as f,hr as p,ht as m,nn as h,wr as g,y as _}from"./tune-BIzlnstn.js";import{Bt as v,Lt as y,St as b,Vt as x,Z as S,c as C,l as w,lt as T,n as E,nt as D,ot as O,rt as ee,s as k,st as A,vt as j}from"./gait-BHBNeD-z.js";var M=`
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
`,N=class{radius;halfSpan;height;blink=new S;aperture={value:1};constructor(e,t=0,n=0){this.radius=e,this.halfSpan=t,this.height=n}cover(e,t,r=new g){let i=new g(this.halfSpan,this.height,1).divideScalar(this.radius);e.traverse(e=>{if(!(e instanceof n))return;let a=t.add(e.material.clone());a.onBeforeCompile=e=>{e.uniforms.uAperture=this.aperture,e.uniforms.uDot={value:i},e.uniforms.uOffset={value:r};let t=`varying vec2 vDot; uniform vec3 uDot;
`;e.vertexShader=t+`uniform vec3 uOffset;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
vDot = (position.xy + uOffset.xy) * uDot.z;`),e.fragmentShader=t+`uniform float uAperture;
`+e.fragmentShader.replace(`#include <color_fragment>`,`#include <color_fragment>
`+M)},e.material=a})}get open(){return this.aperture.value}pose(e){this.aperture.value=e}update(e,t=!1){this.pose(t?.1:this.blink.update(e))}},P=(e,t,n,r=.03)=>[D.sphere(r,j.ink,{at:[e,t,n]}),D.sphere(r,j.ink,{at:[-e,t,n]}),D.sphere(r*.35,`#FFFFFF`,{at:[e+r*.3,t+r*.4,n+r*.7]}),D.sphere(r*.35,`#FFFFFF`,{at:[-e+r*.3,t+r*.4,n+r*.7]})];function te(e,t,n,r,i,a,o=!1){let s=o?[...[-1,1].map(e=>D.sphere(a,`#FFF8F4`,{at:[e*n,r,i]},12)),...P(n+a*.14,r,i+a*.36,a*.8)]:P(n,r,i,a),c=T(O(s),t,!1);e.add(c);let l=new N(a,n,r);return l.cover(c,t),l}var F=`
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
`,I={value:0},L=null;function R(){if(L)return L;let e=new i({vertexColors:!0,gradientMap:b(),side:2});return e.onBeforeCompile=e=>{e.uniforms.uWind=I,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute float tint;
attribute float sway;
uniform float uWind;`).replace(`#include <color_vertex>`,`vColor = vec4( 1.0 );
        #if defined( USE_COLOR_ALPHA )
          vColor *= color;
        #elif defined( USE_COLOR )
          vColor.rgb *= color;
        #endif
        #ifdef USE_INSTANCING_COLOR
          vColor.rgb *= mix( vec3( 1.0 ), instanceColor.rgb, tint );
        #endif`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
        {
          #ifdef USE_INSTANCING
            vec3 root = instanceMatrix[ 3 ].xyz;
          #else
            vec3 root = modelMatrix[ 3 ].xyz;
          #endif
          // A slow lean that travels over the land, and each leaf's own small flutter.
          float lean = sin( uWind * 1.1 + root.x * 0.5 + root.z * 0.35 ) * 0.7 + 0.3 * sin( uWind * 2.3 + root.x );
          float flutter = sin( uWind * 3.1 + dot( position, vec3( 9.0, 7.0, 8.0 ) ) ) * 0.35;
          transformed.x += sway * ( lean + flutter );
          transformed.z += sway * 0.5 * ( lean * 0.6 - flutter );
        }`),e.fragmentShader=e.fragmentShader.replace(`#include <normal_fragment_begin>`,`vec3 normal = normalize( vNormal );
vec3 nonPerturbedNormal = normal;`)},e.customProgramCacheKey=()=>`leaf-toon`,L=e}var z=class{pos=[];nrm=[];col=[];tint=[];swy=[];idx=[];corner(e,t,n,r,i=1){return this.pos.push(e.x,e.y,e.z),this.nrm.push(t.x,t.y,t.z),this.col.push(n.r,n.g,n.b),this.tint.push(i),this.swy.push(r),this.pos.length/3-1}tri(e,t,n){this.idx.push(e,t,n)}get indexCount(){return this.idx.length}backFaces(e){for(let t=this.idx.length-1;t>=e;--t)this.idx.push(this.idx[t])}done(){let e=new d,t=(t,n,r)=>e.setAttribute(t,new l(new Float32Array(n),r));return t(`position`,this.pos,3),t(`normal`,this.nrm,3),t(`color`,this.col,3),t(`tint`,this.tint,1),t(`sway`,this.swy,1),e.setIndex(this.idx),e}};function B(e,t,n={}){for(let t of Object.keys(e.attributes))t!==`position`&&t!==`normal`&&e.deleteAttribute(t);e.applyMatrix4(new a().compose(new g(...n.at??[0,0,0]),n.q??new c,new g(...n.scale??[1,1,1])));let r=new _(t),i=e.attributes.position.count;return e.setAttribute(`color`,new l(new Float32Array(Array.from({length:i},()=>[r.r,r.g,r.b]).flat()),3)),e.setAttribute(`tint`,new l(new Float32Array(i).fill(n.tint??0),1)),e.setAttribute(`sway`,new l(new Float32Array(i).fill(n.sway??0),1)),e}var V=new g(0,1,0);function H(e,t,n,r,i,a=7){let o=new g(...e),s=new g(...t).sub(o),l=new z,u=new c().setFromUnitVectors(V,s.clone().normalize()),d=new _(i).multiplyScalar(.78),f=new _(i);for(let e=0;e<=a;e++){let t=e/a*Math.PI*2,i=new g(Math.cos(t),0,Math.sin(t)).applyQuaternion(u);l.corner(o.clone().addScaledVector(i,n),i,d,0,0),l.corner(o.clone().add(s).addScaledVector(i,r),i,f,0,0),e<a&&(l.tri(e*2,e*2+1,e*2+2),l.tri(e*2+1,e*2+3,e*2+2))}return l.done()}var ne=new _(.42,.56,.5),U=new _(.86,.94,.84),re=new _(1.16,1.16,1.06);function ie(e,t){let n=C(t.seed),r=new z,i=t.sway??.02,a=Math.min(...e.map(e=>e.at[1]-e.r*(e.s?.[1]??1))),o=Math.max(...e.map(e=>e.at[1]+e.r*(e.s?.[1]??1))),s=new _,c=(e,t,n)=>{let r=Math.min(1,Math.max(0,(e-a)/(o-a)*.65+(t*.5+.5)*.35));return r<.5?s.copy(ne).lerp(U,r*2):s.copy(U).lerp(re,r*2-1),s.multiplyScalar(n)},l=new g,u=new g,d=new g,f=new g,p=new g,m=new g;for(let a of e){let o=new g(...a.s??[1,1,1]),s=new g(...a.at),[h,_]=t.core??[6,9],v=[];for(let e=0;e<=h;e++)for(let t=0;t<=_;t++){let n=e/h*Math.PI,d=t/_*Math.PI*2;u.set(Math.sin(n)*Math.cos(d),Math.cos(n),Math.sin(n)*Math.sin(d)),l.copy(u).multiplyScalar(a.r*.86).multiply(o).add(s),v.push(r.corner(l,u,c(l.y,u.y,.7),i*.6))}for(let e=0;e<h;e++)for(let t=0;t<_;t++){let n=v[e*(_+1)+t],i=v[e*(_+1)+t+1],a=v[(e+1)*(_+1)+t],o=v[(e+1)*(_+1)+t+1];r.tri(n,i,a),r.tri(i,o,a)}let y=r.indexCount,b=Math.round(4*Math.PI*a.r*a.r/(t.leaf*t.leaf*.5)*(t.cover??1));for(let h=0;h<b;h++){let g=1-2*(h+.5)/b,_=h*2.3999632+n()*.5,v=Math.sqrt(1-g*g);if(u.set(v*Math.cos(_),g,v*Math.sin(_)),l.copy(u).multiplyScalar(a.r*(.9+n()*.16-(t.inset??0))).multiply(o).add(s),e.some(e=>e!==a&&m.copy(l).sub(d.set(...e.at)).divide(p.set(...e.s??[1,1,1])).length()<e.r*.84)||u.y<-.75)continue;f.set(u.x,0,u.z).normalize().multiplyScalar(.5).addScaledVector(V,-.75+n()*.5),f.x+=(n()-.5)*1.1,f.z+=(n()-.5)*1.1,f.addScaledVector(u,-f.dot(u)).normalize(),f.addScaledVector(u,.28+n()*.4).normalize(),d.crossVectors(u,f).normalize(),p.crossVectors(f,d).normalize(),p.dot(u)<0&&p.negate();let y=t.leaf*(.75+n()*.5),x=y*.36,S=u.clone().multiplyScalar(.72).addScaledVector(p,.28).normalize(),C=.86+n()*.28,w=c(l.y,u.y,C*.8).clone(),T=c(l.y,u.y,C*1.08).clone(),E=(e,t,n)=>m.copy(l).addScaledVector(f,e*y).addScaledVector(d,t*x).addScaledVector(p,n*y);if(t.fine){let e=r.corner(E(0,0,0),S,w,i),t=r.corner(E(.32,.92,.08),S,T,i),n=r.corner(E(.7,.8,.06),S,T,i),a=r.corner(E(1,0,-.04),S,T,i),o=r.corner(E(.7,-.8,.06),S,T,i),s=r.corner(E(.32,-.92,.08),S,T,i);r.tri(e,t,n),r.tri(e,n,a),r.tri(e,a,o),r.tri(e,o,s)}else{let e=r.corner(E(0,0,0),S,w,i),t=r.corner(E(.46,.95,.08),S,T,i),n=r.corner(E(.94,.42,0),S,T,i),a=r.corner(E(.94,-.42,0),S,T,i),o=r.corner(E(.46,-.95,.08),S,T,i);r.tri(e,t,n),r.tri(e,n,a),r.tri(e,a,o)}}t.leafBacks&&r.backFaces(y)}return r.done()}function ae(e,t=9){let n=C(e),r=new z,i=new _(.62,.76,.6),a=new _(.98,1,.9),o=new _(1.34,1.22,.9);for(let e=0;e<t;e++){let s=e/t*Math.PI*2+n()*.6,c=new g(Math.sin(s),0,Math.cos(s)),l=new g(c.z,0,-c.x),u=.62+n()*.42,d=.18+n()*.5,f=.075+n()*.04,p=c.clone().multiplyScalar(.05+n()*.16),m=V.clone().addScaledVector(c,.35).normalize(),h=p.clone().addScaledVector(c,d*.3).addScaledVector(V,u*.6),_=p.clone().addScaledVector(c,d).addScaledVector(V,u),v=r.corner(p.clone().addScaledVector(l,f),m,i,0),y=r.corner(p.clone().addScaledVector(l,-f),m,i,0),b=r.corner(h.clone().addScaledVector(l,f*.8),m,a,.05),x=r.corner(h.clone().addScaledVector(l,-f*.8),m,a,.05),S=r.corner(_,m,o,.14);r.tri(v,y,b),r.tri(y,x,b),r.tri(b,x,S)}return r.done()}function oe(e){let t=C(e.seed),n=new z,r=e.seg??8,i=new _(e.color??`#FFFFFF`),a=new _(e.rib??e.color??`#FFFFFF`),o=new g,s=new g,c=new g,l=e.sway??.05,u=[],d=e.lift;for(let f=0;f<=r;f++){let p=f/r;s.set(0,Math.sin(d),Math.cos(d)),c.set(0,Math.cos(d),-Math.sin(d));let m=e.wide/2*Math.max(0,Math.sin(Math.PI*Math.min(1,.04+p*.96)))**.62,h=n=>{let i=e.torn&&f>1&&f<r?1-e.torn*t():1;return o.clone().add(new g(n*m*i,0,0)).addScaledVector(c,m*.32)},_=(.82+p*.3)*(e.torn&&f%2?.88:1),v=a.clone().multiplyScalar(_),y=i.clone().multiplyScalar(_),b=c.clone().add(new g(.35,0,0)).normalize(),x=c.clone().add(new g(-.35,0,0)).normalize(),S=(e,t)=>o.clone().add(new g(e*m,0,0)).addScaledVector(c,m*t),C=e.thin?[n.corner(h(-1),c,y,l*p),n.corner(h(1),c,y,l*p)]:[n.corner(h(-1),b,y,l*p),n.corner(S(-.14,.03),b,y,l*p),n.corner(S(-.06,0),c,v,l*p),n.corner(S(.06,0),c,v,l*p),n.corner(S(.14,.03),x,y,l*p),n.corner(h(1),x,y,l*p)];if(f>0)for(let e=0;e<C.length-1;e++)n.tri(u[e],C[e],u[e+1]),n.tri(u[e+1],C[e],C[e+1]);u=C,o.addScaledVector(s,e.len/r),d-=e.droop/r*(.5+p)}return n.done()}function se(e=6){let t=new z,n=new _(`#6FA746`),r=new _(1,1,1),i=new _(.9,.8,.86),a=new _(`#FFC23A`),o=new g(1,0,0),s=(e,n,r,i,a,o,s)=>{let c=[e,n,r,i].map(e=>t.corner(new g(...e),o,a,.06*e[1],s));t.tri(c[0],c[1],c[2]),t.tri(c[0],c[2],c[3])};s([-.04,0,0],[.04,0,0],[.03,.8,.02],[-.03,.8,.02],n,V,0),s([0,.15,0],[.16,.34,.08],[.34,.4,.04],[.16,.24,-.04],n,V,0),s([0,.1,0],[-.16,.3,.1],[-.36,.34,.06],[-.18,.2,-.04],n,V,0);let l=new c().setFromAxisAngle(o,.6),u=(e,t,n)=>new g(e,t,n).applyQuaternion(l).add(new g(0,.84,.03)),d=new g(0,1,0).applyQuaternion(l);for(let n=0;n<e;n++){let a=n/e*Math.PI*2,o=(e,t,n)=>u(Math.sin(a+t)*e,n,Math.cos(a+t)*e),s=2.3/e,c=[t.corner(o(.05,0,0),d,i,.05),t.corner(o(.26,s,.05),d,r,.05),t.corner(o(.4,s*.5,.04),d,r,.05),t.corner(o(.4,-s*.5,.04),d,r,.05),t.corner(o(.26,-s,.05),d,r,.05)];for(let e=1;e<4;e++)t.tri(c[0],c[e],c[e+1])}let f=t.corner(u(0,.12,0),d,a,.05,0),p=Array.from({length:7},(e,n)=>t.corner(u(Math.sin(n/7*Math.PI*2)*.12,.05,Math.cos(n/7*Math.PI*2)*.12),d,a,.05,0));return p.forEach((e,n)=>t.tri(f,e,p[(n+1)%7])),t.done()}var ce=e=>E(e);function W(e,t,n,i={}){let o=new r;if(n.add(e),i.light&&n.add(i.light.geo),!t.length)return o;if(i.tile){let r=new Map;for(let e of t){let t=`${Math.floor(e.at[0]/i.tile)},${Math.floor(e.at[2]/i.tile)}`,n=r.get(t);n?n.push(e):r.set(t,[e])}for(let t of r.values())o.add(...W(e,t,n,{...i,tile:void 0}).children);return o}let s=n.add(new u(e,R(),t.length)),l=new a,d=new c,f=new c,p=new _;return t.forEach((e,t)=>{d.setFromAxisAngle(new g(0,0,1),e.lean?.[0]??0).premultiply(f.setFromAxisAngle(new g(1,0,0),e.lean?.[1]??0)),d.multiply(f.setFromAxisAngle(V,e.turn??0)),l.compose(new g(...e.at),d,typeof e.s==`number`?new g(e.s,e.s,e.s):new g(...e.s)),s.setMatrixAt(t,l),s.setColorAt(t,p.set(e.c))}),s.computeBoundingSphere(),i.shade===!1&&(s.userData.castShadow=!1),o.add(i.light?w(s,i.light,n):s),o}var le=[``,`soft`,`wood`,`straw`,`earth`,`grass`,`mud`];function G(e,t,n,r){let i=e*n,a=t*n,o=Math.floor(i),s=Math.floor(a),c=i-o,l=a-s,u=c*c*(3-2*c),d=l*l*(3-2*l),f=(e,t)=>k((e+n)%n,(t+n)%n,r),p=f(o,s),m=f(o+1,s),h=f(o,s+1),g=f(o+1,s+1);return p+(m-p)*u+(h-p)*d+(p-m-h+g)*u*d}var K=(e,t)=>Math.min(1,Math.max(0,(e-.5)*t+.5)),q=null;function J(){if(q)return q;let n=new Uint8Array(262144);for(let e=0;e<256;e++)for(let t=0;t<256;t++){let r=(t+.5)/256,i=(e+.5)/256,a=(G(r,i,4,1)+G(r,i,8,2)*.5+G(r,i,16,3)*.25)/1.75,o=(G(r,i,24,4)+G(r,i,48,5)*.7+G(r,i,96,6)*.5)/2.2,s=9,c=9,l=0,u=Math.floor(r*8),d=Math.floor(i*8);for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++){let n=(u+t+8)%8,a=(d+e+8)%8,o=Math.hypot(u+t+.15+.7*k(n,a,7)-r*8,d+e+.15+.7*k(n,a,8)-i*8);o<s?(c=s,s=o,l=k(n,a,9)):o<c&&(c=o)}n.set([K(a,1.9)*255,K(o,1.8)*255,Math.min(1,c-s)*255,l*255],(e*256+t)*4)}return q=new e(n,256,256,h,p),q.wrapS=q.wrapT=t,q.magFilter=m,q.minFilter=f,q.generateMipmaps=!0,q.anisotropy=4,q.needsUpdate=!0,q}var Y=null;function ue(){if(Y)return Y;let e=new i({vertexColors:!0,gradientMap:b()});return e.onBeforeCompile=e=>{e.uniforms.uBreeze=I,e.uniforms.tNoise={value:J()},e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec4 grain;
varying vec4 vGrain;
varying vec2 vGround;`).replace(`#include <project_vertex>`,`#include <project_vertex>
        vGrain = grain;
        {
          vec3 at = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;
          vec3 wn = abs( mat3( modelMatrix ) * objectNormal );
          // (Floors are read from above, walls from the side they face.)
          vGround = wn.y > 0.6 ? at.xz : vec2( wn.x > wn.z ? at.z : at.x, at.y * 1.6 );
        }`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform sampler2D tNoise;
uniform float uBreeze;
varying vec4 vGrain;
varying vec2 vGround;
float surfaceBump = 0.0;`).replace(`#include <color_fragment>`,`#include <color_fragment>
        {
          int kind = int( vGrain.w );
          float own = fract( vGrain.w );
          // Where to read the texture for this kind: a wide look and a close one.
          vec3 g = vGrain.xyz;
          float across = g.y + g.z;
          vec2 wide = vec2( g.x, across ) * 0.6 + own * 7.0;
          vec2 near = wide * 3.0;
          if ( kind == 2 ) { wide = vec2( g.x * 0.28 + own * 9.0, across * 1.5 + own * 5.0 ); near = vec2( g.x * 0.9 + own * 3.0, across * 5.5 ); }
          else if ( kind == 3 ) { wide = vec2( g.x * 0.5 + own * 9.0, across * 2.4 ); near = vec2( g.x * 0.8, across * 6.0 + own ); }
          else if ( kind == 4 ) { wide = vGround * 0.17; near = vGround * vec2( 0.62, 0.7 ); }
          else if ( kind == 5 ) { wide = vGround * 0.07; near = vGround * vec2( 0.85, 0.6 ); }
          else if ( kind == 6 ) { wide = vGround * 0.2; near = vGround * 0.42; }
          vec4 a = texture2D( tNoise, wide );
          vec4 b = texture2D( tNoise, near );
          vec3 c = diffuseColor.rgb;
          if ( kind == 2 ) {
            // Wood: long soft streaks, finer lines in them, every plank its own tone.
            c *= mix( 0.74, 1.2, a.r ) * mix( 0.86, 1.1, b.g ) * mix( 0.88, 1.12, own );
            c = mix( c, c * vec3( 1.06, 0.97, 0.86 ), a.g );
            surfaceBump = b.g * 0.003 + a.r * 0.004;
          } else if ( kind == 3 ) {
            // Straw: fine bright and dark stalks side by side.
            c *= mix( 0.72, 1.16, b.g ) * mix( 0.88, 1.1, a.r );
            surfaceBump = b.g * 0.016;
          } else if ( kind == 4 ) {
            // Earth: warm blots, grit, a pebble here and there.
            c *= mix( 0.84, 1.1, a.r ) * mix( 0.9, 1.08, b.g );
            float pebble = step( 0.84, b.a ) * smoothstep( 0.2, 0.42, b.b );
            c = mix( c, c * 0.35 + vec3( 0.42, 0.36, 0.33 ) * 0.9, pebble * 0.42 );
            surfaceBump = b.g * 0.012 + pebble * 0.01;
          } else if ( kind == 5 ) {
            // Grass: fresh, wet green patches drifting into deeper ones (Nan's rainy season), mottled with fine blades.
            c = mix( c * vec3( 0.72, 0.88, 0.76 ), c * vec3( 1.08, 1.07, 0.93 ), smoothstep( 0.22, 0.78, a.r * 0.7 + b.r * 0.3 ) );
            // Broad patches of cool cloud shadow move over the paddies as the rain passes.
            float opening = texture2D(tNoise, vGround * 0.026 + vec2(uBreeze * 0.004, 0.35)).r;
            c *= mix(vec3(0.42, 0.64, 0.82), vec3(1.30, 1.10, 0.88), smoothstep(0.28, 0.66, opening));
            c *= mix( 0.82, 1.14, b.g );
            surfaceBump = b.g * 0.022 + b.r * 0.03;
          } else if ( kind == 6 ) {
            // Dried mud: plates with cracks between them, some paler than others.
            float crack = 1.0 - smoothstep( 0.03, 0.13, b.b + ( b.g - 0.5 ) * 0.05 );
            c *= mix( 0.9, 1.08, b.a ) * mix( 0.9, 1.08, a.r ) * mix( 1.0, 0.56, crack );
            surfaceBump = smoothstep( 0.0, 0.3, b.b ) * 0.03 + b.g * 0.006;
          } else {
            c *= mix( 0.95, 1.04, a.r );
          }
          diffuseColor.rgb = c;
        }`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
        {
          // The light catches the surface's bumps (three.js's bump mapping, from the height worked out above).
          vec3 sx = dFdx( - vViewPosition );
          vec3 sy = dFdy( - vViewPosition );
          vec3 r1 = cross( sy, normal );
          vec3 r2 = cross( normal, sx );
          float det = dot( sx, r1 );
          vec3 grad = sign( det ) * ( dFdx( surfaceBump ) * r1 + dFdy( surfaceBump ) * r2 );
          normal = normalize( abs( det ) * normal - grad );
        }`)},e.customProgramCacheKey=()=>`surface-toon`,Y=e}var X=0;function Z(e,t,n,r={}){let i=e.attributes.position,a=(X=(X+.61803398875)%1)*.98+.01,o=le.indexOf(t)+a,s=new Float32Array(i.count*4);for(let e=0;e<i.count;e++){let t=[i.getX(e),i.getY(e),i.getZ(e)];s.set([t[n],t[(n+1)%3],t[(n+2)%3],o],e*4)}return e.setAttribute(`grain`,new l(s,4)),e.applyMatrix4(A(r))}var Q=(e,t,n)=>e>=t&&e>=n?0:t>=n?1:2,$=e=>`#${new _(e).getHexString().toUpperCase()}`;function de(e){let t=new Map(Object.entries(e).map(([e,t])=>[$(e),t])),n=e=>{let n=t.get($(e));return n?[n[0],n[1]??e]:[`soft`,e]},r=(e,t,r,i)=>{let[a,o]=n(e);return Z(i(o),a,r,t)};return{P:{box:(e,t,n,i,a)=>r(i,a,Q(e,t,n),r=>D.box(e,t,n,r)),rbox:(e,t,n,i,a,o)=>r(a,o,Q(e,t,n),r=>D.rbox(e,t,n,i,r)),cyl:(e,t,n,i,a,o)=>r(i,a,1,r=>D.cyl(e,t,n,r,{},o)),cone:(e,t,n,i,a)=>r(n,i,1,n=>D.cone(e,t,n,{},a)),sphere:(e,t,n,i)=>r(t,n,0,t=>D.sphere(e,t,{},i)),capsule:(e,t,n,i)=>r(n,i,1,n=>D.capsule(e,t,n)),torus:(e,t,n,i,a)=>r(n,i,2,n=>D.torus(e,t,n,{},a)),prism:(e,t,n,i)=>r(n,i,0,n=>D.prism(e,t,n))},bake:((e,t,n,i)=>r(t,n,0,t=>ee(e,t,{},i))),merge:e=>{if(e.some(e=>e.attributes.grain))for(let t of e)t.attributes.grain||Z(t,`soft`,0);return O(e)},solid:(e,t,n=!0)=>{let r=T(e,t,n);return e.attributes.grain&&(r.children[0].material=ue()),r}}}var fe=e=>`
  varying vec3 vWorld;
  ${e.vertexPars}
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
    ${e.vertex(`w`)}
  }
`,pe=(e,t)=>`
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
  ${t?F:``}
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
`,me=class{mesh;mat;constructor(e,t){let r=!!e.tropical,i=r?v(`andaman`):y;this.mat=t.add(new s({lights:r,uniforms:{...r&&{...x(),tBreeze:{value:J()}},uDeep:{value:new _(e.deep)},uShallow:{value:new _(e.shallow)},uDash:{value:new _(`#FFFFFF`)},uHaze:{value:new _(e.haze)},uTime:{value:0},uHazeNear:{value:e.hazeNear},uHazeFar:{value:e.hazeFar},uAlpha:{value:e.opacity??1}},vertexShader:fe(i),fragmentShader:pe(i,r),transparent:(e.opacity??1)<1})),this.mesh=new n(t.add(new o(e.size,e.size)),this.mat),this.mesh.rotation.x=-Math.PI/2}update(e){this.mat.uniforms.uTime.value=e}set opacity(e){this.mat.uniforms.uAlpha.value=e}setColors(e,t,n){let r=this.mat.uniforms;r.uDeep.value.set(e),r.uShallow.value.set(t),r.uHaze.value.set(n)}};function he(e,t,n){return .05*Math.sin(e*.21+n*1.3)+.04*Math.sin(t*.17-n*1.1)+.02*Math.sin((e-t)*.5+n*2.1)}export{N as _,z as a,ie as c,H as d,ce as f,F as g,B as h,de as i,se as l,ae as m,he as n,I as o,W as p,J as r,oe as s,me as t,R as u,P as v,te as y};