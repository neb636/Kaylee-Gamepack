!function(){try{var e="undefined"!=typeof window?window:"undefined"!=typeof global?global:"undefined"!=typeof globalThis?globalThis:"undefined"!=typeof self?self:{};e._posthogReleaseId=e._posthogReleaseId||"01a27d09-3b53-0000-76d6-6b508d2cdd53";var n=(new e.Error).stack;n&&(e._posthogChunkIds=e._posthogChunkIds||{},e._posthogChunkIds[n]="6d2cb29f-4413-5c28-bb49-4c0e3e9742e9")}catch(e){}}();
import{$ as e,At as t,Ct as n,Ht as r,Ln as i,d as a,en as o,f as s,fr as c,k as l,mt as u,pt as d,q as f,qn as p,qt as m,wt as h,xr as g,y as _}from"./tune-MtiAVC9d.js";import{Ct as v,G as y,J as b,St as x,W as S,Y as C,Z as w,o as T,s as E,t as ee,ut as D,vt as O,xt as k}from"./plants-DWyA4-JN.js";var A=`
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
`,j={value:0},M=null;function N(){if(M)return M;let e=new t({vertexColors:!0,gradientMap:D(),side:2});return e.onBeforeCompile=e=>{e.uniforms.uWind=j,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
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
vec3 nonPerturbedNormal = normal;`)},e.customProgramCacheKey=()=>`leaf-toon`,M=e}var P=class{pos=[];nrm=[];col=[];tint=[];swy=[];idx=[];corner(e,t,n,r,i=1){return this.pos.push(e.x,e.y,e.z),this.nrm.push(t.x,t.y,t.z),this.col.push(n.r,n.g,n.b),this.tint.push(i),this.swy.push(r),this.pos.length/3-1}tri(e,t,n){this.idx.push(e,t,n)}done(){let e=new s,t=(t,n,r)=>e.setAttribute(t,new a(new Float32Array(n),r));return t(`position`,this.pos,3),t(`normal`,this.nrm,3),t(`color`,this.col,3),t(`tint`,this.tint,1),t(`sway`,this.swy,1),e.setIndex(this.idx),e}};function F(e,t,r={}){for(let t of Object.keys(e.attributes))t!==`position`&&t!==`normal`&&e.deleteAttribute(t);e.applyMatrix4(new n().compose(new g(...r.at??[0,0,0]),r.q??new m,new g(...r.scale??[1,1,1])));let i=new _(t),o=e.attributes.position.count;return e.setAttribute(`color`,new a(new Float32Array(Array.from({length:o},()=>[i.r,i.g,i.b]).flat()),3)),e.setAttribute(`tint`,new a(new Float32Array(o).fill(r.tint??0),1)),e.setAttribute(`sway`,new a(new Float32Array(o).fill(r.sway??0),1)),e}var I=new g(0,1,0);function L(e,t,n,r,i,a=7){let o=new g(...e),s=new g(...t).sub(o),c=new P,l=new m().setFromUnitVectors(I,s.clone().normalize()),u=new _(i).multiplyScalar(.78),d=new _(i);for(let e=0;e<=a;e++){let t=e/a*Math.PI*2,i=new g(Math.cos(t),0,Math.sin(t)).applyQuaternion(l);c.corner(o.clone().addScaledVector(i,n),i,u,0,0),c.corner(o.clone().add(s).addScaledVector(i,r),i,d,0,0),e<a&&(c.tri(e*2,e*2+1,e*2+2),c.tri(e*2+1,e*2+3,e*2+2))}return c.done()}var R=new _(.42,.56,.5),z=new _(.86,.94,.84),te=new _(1.16,1.16,1.06);function ne(e,t){let n=E(t.seed),r=new P,i=t.sway??.02,a=Math.min(...e.map(e=>e.at[1]-e.r*(e.s?.[1]??1))),o=Math.max(...e.map(e=>e.at[1]+e.r*(e.s?.[1]??1))),s=new _,c=(e,t,n)=>{let r=Math.min(1,Math.max(0,(e-a)/(o-a)*.65+(t*.5+.5)*.35));return r<.5?s.copy(R).lerp(z,r*2):s.copy(z).lerp(te,r*2-1),s.multiplyScalar(n)},l=new g,u=new g,d=new g,f=new g,p=new g,m=new g;for(let a of e){let o=new g(...a.s??[1,1,1]),s=new g(...a.at),h=[];for(let e=0;e<=6;e++)for(let t=0;t<=9;t++){let n=e/6*Math.PI,d=t/9*Math.PI*2;u.set(Math.sin(n)*Math.cos(d),Math.cos(n),Math.sin(n)*Math.sin(d)),l.copy(u).multiplyScalar(a.r*.86).multiply(o).add(s),h.push(r.corner(l,u,c(l.y,u.y,.7),i*.6))}for(let e=0;e<6;e++)for(let t=0;t<9;t++){let n=h[e*10+t],i=h[e*10+t+1],a=h[(e+1)*10+t],o=h[(e+1)*10+t+1];r.tri(n,i,a),r.tri(i,o,a)}let _=Math.round(4*Math.PI*a.r*a.r/(t.leaf*t.leaf*.5)*(t.cover??1));for(let h=0;h<_;h++){let g=1-2*(h+.5)/_,v=h*2.3999632+n()*.5,y=Math.sqrt(1-g*g);if(u.set(y*Math.cos(v),g,y*Math.sin(v)),l.copy(u).multiplyScalar(a.r*(.9+n()*.16)).multiply(o).add(s),e.some(e=>e!==a&&m.copy(l).sub(d.set(...e.at)).divide(p.set(...e.s??[1,1,1])).length()<e.r*.84)||u.y<-.75)continue;f.set(u.x,0,u.z).normalize().multiplyScalar(.5).addScaledVector(I,-.75+n()*.5),f.x+=(n()-.5)*1.1,f.z+=(n()-.5)*1.1,f.addScaledVector(u,-f.dot(u)).normalize(),f.addScaledVector(u,.28+n()*.4).normalize(),d.crossVectors(u,f).normalize(),p.crossVectors(f,d).normalize(),p.dot(u)<0&&p.negate();let b=t.leaf*(.75+n()*.5),x=b*.36,S=u.clone().multiplyScalar(.72).addScaledVector(p,.28).normalize(),C=.86+n()*.28,w=c(l.y,u.y,C*.8).clone(),T=c(l.y,u.y,C*1.08).clone(),E=(e,t,n)=>m.copy(l).addScaledVector(f,e*b).addScaledVector(d,t*x).addScaledVector(p,n*b);if(t.fine){let e=r.corner(E(0,0,0),S,w,i),t=r.corner(E(.32,.92,.08),S,T,i),n=r.corner(E(.7,.8,.06),S,T,i),a=r.corner(E(1,0,-.04),S,T,i),o=r.corner(E(.7,-.8,.06),S,T,i),s=r.corner(E(.32,-.92,.08),S,T,i);r.tri(e,t,n),r.tri(e,n,a),r.tri(e,a,o),r.tri(e,o,s)}else{let e=r.corner(E(0,0,0),S,w,i),t=r.corner(E(.46,.95,.08),S,T,i),n=r.corner(E(.94,.42,0),S,T,i),a=r.corner(E(.94,-.42,0),S,T,i),o=r.corner(E(.46,-.95,.08),S,T,i);r.tri(e,t,n),r.tri(e,n,a),r.tri(e,a,o)}}}return r.done()}function re(e,t=9){let n=E(e),r=new P,i=new _(.62,.76,.6),a=new _(.98,1,.9),o=new _(1.34,1.22,.9);for(let e=0;e<t;e++){let s=e/t*Math.PI*2+n()*.6,c=new g(Math.sin(s),0,Math.cos(s)),l=new g(c.z,0,-c.x),u=.62+n()*.42,d=.18+n()*.5,f=.075+n()*.04,p=c.clone().multiplyScalar(.05+n()*.16),m=I.clone().addScaledVector(c,.35).normalize(),h=p.clone().addScaledVector(c,d*.3).addScaledVector(I,u*.6),_=p.clone().addScaledVector(c,d).addScaledVector(I,u),v=r.corner(p.clone().addScaledVector(l,f),m,i,0),y=r.corner(p.clone().addScaledVector(l,-f),m,i,0),b=r.corner(h.clone().addScaledVector(l,f*.8),m,a,.05),x=r.corner(h.clone().addScaledVector(l,-f*.8),m,a,.05),S=r.corner(_,m,o,.14);r.tri(v,y,b),r.tri(y,x,b),r.tri(b,x,S)}return r.done()}function ie(e){let t=E(e.seed),n=new P,r=e.seg??8,i=new _(e.color??`#FFFFFF`),a=new _(e.rib??e.color??`#FFFFFF`),o=new g,s=new g,c=new g,l=e.sway??.05,u=[],d=e.lift;for(let f=0;f<=r;f++){let p=f/r;s.set(0,Math.sin(d),Math.cos(d)),c.set(0,Math.cos(d),-Math.sin(d));let m=e.wide/2*Math.max(0,Math.sin(Math.PI*Math.min(1,.04+p*.96)))**.62,h=n=>{let i=e.torn&&f>1&&f<r?1-e.torn*t():1;return o.clone().add(new g(n*m*i,0,0)).addScaledVector(c,m*.32)},_=(.82+p*.3)*(e.torn&&f%2?.88:1),v=a.clone().multiplyScalar(_),y=i.clone().multiplyScalar(_),b=c.clone().add(new g(.35,0,0)).normalize(),x=c.clone().add(new g(-.35,0,0)).normalize(),S=(e,t)=>o.clone().add(new g(e*m,0,0)).addScaledVector(c,m*t),C=e.thin?[n.corner(h(-1),c,y,l*p),n.corner(h(1),c,y,l*p)]:[n.corner(h(-1),b,y,l*p),n.corner(S(-.14,.03),b,y,l*p),n.corner(S(-.06,0),c,v,l*p),n.corner(S(.06,0),c,v,l*p),n.corner(S(.14,.03),x,y,l*p),n.corner(h(1),x,y,l*p)];if(f>0)for(let e=0;e<C.length-1;e++)n.tri(u[e],C[e],u[e+1]),n.tri(u[e+1],C[e],C[e+1]);u=C,o.addScaledVector(s,e.len/r),d-=e.droop/r*(.5+p)}return n.done()}function B(e=6){let t=new P,n=new _(`#6FA746`),r=new _(1,1,1),i=new _(.9,.8,.86),a=new _(`#FFC23A`),o=new g(1,0,0),s=(e,n,r,i,a,o,s)=>{let c=[e,n,r,i].map(e=>t.corner(new g(...e),o,a,.06*e[1],s));t.tri(c[0],c[1],c[2]),t.tri(c[0],c[2],c[3])};s([-.04,0,0],[.04,0,0],[.03,.8,.02],[-.03,.8,.02],n,I,0),s([0,.15,0],[.16,.34,.08],[.34,.4,.04],[.16,.24,-.04],n,I,0),s([0,.1,0],[-.16,.3,.1],[-.36,.34,.06],[-.18,.2,-.04],n,I,0);let c=new m().setFromAxisAngle(o,.6),l=(e,t,n)=>new g(e,t,n).applyQuaternion(c).add(new g(0,.84,.03)),u=new g(0,1,0).applyQuaternion(c);for(let n=0;n<e;n++){let a=n/e*Math.PI*2,o=(e,t,n)=>l(Math.sin(a+t)*e,n,Math.cos(a+t)*e),s=2.3/e,c=[t.corner(o(.05,0,0),u,i,.05),t.corner(o(.26,s,.05),u,r,.05),t.corner(o(.4,s*.5,.04),u,r,.05),t.corner(o(.4,-s*.5,.04),u,r,.05),t.corner(o(.26,-s,.05),u,r,.05)];for(let e=1;e<4;e++)t.tri(c[0],c[e],c[e+1])}let d=t.corner(l(0,.12,0),u,a,.05,0),f=Array.from({length:7},(e,n)=>t.corner(l(Math.sin(n/7*Math.PI*2)*.12,.05,Math.cos(n/7*Math.PI*2)*.12),u,a,.05,0));return f.forEach((e,n)=>t.tri(d,e,f[(n+1)%7])),t.done()}var V=e=>ee(e);function H(t,r,i,a={}){let o=new f;if(i.add(t),!r.length)return o;let s=i.add(new e(t,N(),r.length)),c=new n,l=new m,u=new m,d=new _;return r.forEach((e,t)=>{l.setFromAxisAngle(new g(0,0,1),e.lean?.[0]??0).premultiply(u.setFromAxisAngle(new g(1,0,0),e.lean?.[1]??0)),l.multiply(u.setFromAxisAngle(I,e.turn??0)),c.compose(new g(...e.at),l,typeof e.s==`number`?new g(e.s,e.s,e.s):new g(...e.s)),s.setMatrixAt(t,c),s.setColorAt(t,d.set(e.c))}),s.computeBoundingSphere(),a.shade===!1&&(s.userData.castShadow=!1),o.add(s),o}var U=[``,`soft`,`wood`,`straw`,`earth`,`grass`,`mud`];function W(e,t,n,r){let i=e*n,a=t*n,o=Math.floor(i),s=Math.floor(a),c=i-o,l=a-s,u=c*c*(3-2*c),d=l*l*(3-2*l),f=(e,t)=>T((e+n)%n,(t+n)%n,r),p=f(o,s),m=f(o+1,s),h=f(o,s+1),g=f(o+1,s+1);return p+(m-p)*u+(h-p)*d+(p-m-h+g)*u*d}var G=(e,t)=>Math.min(1,Math.max(0,(e-.5)*t+.5)),K=null;function q(){if(K)return K;let e=new Uint8Array(262144);for(let t=0;t<256;t++)for(let n=0;n<256;n++){let r=(n+.5)/256,i=(t+.5)/256,a=(W(r,i,4,1)+W(r,i,8,2)*.5+W(r,i,16,3)*.25)/1.75,o=(W(r,i,24,4)+W(r,i,48,5)*.7+W(r,i,96,6)*.5)/2.2,s=9,c=9,l=0,u=Math.floor(r*8),d=Math.floor(i*8);for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++){let n=(u+t+8)%8,a=(d+e+8)%8,o=Math.hypot(u+t+.15+.7*T(n,a,7)-r*8,d+e+.15+.7*T(n,a,8)-i*8);o<s?(c=s,s=o,l=T(n,a,9)):o<c&&(c=o)}e.set([G(a,1.9)*255,G(o,1.8)*255,Math.min(1,c-s)*255,l*255],(t*256+n)*4)}return K=new l(e,256,256,o,c),K.wrapS=K.wrapT=i,K.magFilter=d,K.minFilter=u,K.generateMipmaps=!0,K.anisotropy=4,K.needsUpdate=!0,K}var J=null;function ae(){if(J)return J;let e=new t({vertexColors:!0,gradientMap:D()});return e.onBeforeCompile=e=>{e.uniforms.uBreeze=j,e.uniforms.tNoise={value:q()},e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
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
        }`)},e.customProgramCacheKey=()=>`surface-toon`,J=e}var Y=0;function X(e,t,n,r={}){let i=e.attributes.position,o=(Y=(Y+.61803398875)%1)*.98+.01,s=U.indexOf(t)+o,c=new Float32Array(i.count*4);for(let e=0;e<i.count;e++){let t=[i.getX(e),i.getY(e),i.getZ(e)];c.set([t[n],t[(n+1)%3],t[(n+2)%3],s],e*4)}return e.setAttribute(`grain`,new a(c,4)),e.applyMatrix4(C(r))}var Z=(e,t,n)=>e>=t&&e>=n?0:t>=n?1:2,Q=e=>`#${new _(e).getHexString().toUpperCase()}`;function oe(e){if(!v)return{P:S,bake:y,merge:b,solid:w};let t=new Map(Object.entries(e).map(([e,t])=>[Q(e),t])),n=e=>{let n=t.get(Q(e));return n?[n[0],n[1]??e]:[`soft`,e]},r=(e,t,r,i)=>{let[a,o]=n(e);return X(i(o),a,r,t)};return{P:{box:(e,t,n,i,a)=>r(i,a,Z(e,t,n),r=>S.box(e,t,n,r)),rbox:(e,t,n,i,a,o)=>r(a,o,Z(e,t,n),r=>S.rbox(e,t,n,i,r)),cyl:(e,t,n,i,a,o)=>r(i,a,1,r=>S.cyl(e,t,n,r,{},o)),cone:(e,t,n,i,a)=>r(n,i,1,n=>S.cone(e,t,n,{},a)),sphere:(e,t,n,i)=>r(t,n,0,t=>S.sphere(e,t,{},i)),capsule:(e,t,n,i)=>r(n,i,1,n=>S.capsule(e,t,n)),torus:(e,t,n,i,a)=>r(n,i,2,n=>S.torus(e,t,n,{},a)),prism:(e,t,n,i)=>r(n,i,0,n=>S.prism(e,t,n))},bake:((e,t,n,i)=>r(t,n,0,t=>y(e,t,{},i))),merge:e=>{if(e.some(e=>e.attributes.grain))for(let t of e)t.attributes.grain||X(t,`soft`,0);return b(e)},solid:(e,t,n=!0)=>{let r=w(e,t,n);return e.attributes.grain&&(r.children[0].material=ae()),r}}}var se=e=>`
  varying vec3 vWorld;
  ${e.vertexPars}
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
    ${e.vertex(`w`)}
  }
`,ce=(e,t)=>`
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
  ${t?A:``}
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
`,le=class{mesh;mat;constructor(e,t){let n=v&&!!e.tropical,i=n?k(`andaman`):O;this.mat=t.add(new p({lights:n,uniforms:{...n&&{...x(),tBreeze:{value:q()}},uDeep:{value:new _(e.deep)},uShallow:{value:new _(e.shallow)},uDash:{value:new _(`#FFFFFF`)},uHaze:{value:new _(e.haze)},uTime:{value:0},uHazeNear:{value:e.hazeNear},uHazeFar:{value:e.hazeFar},uAlpha:{value:e.opacity??1}},vertexShader:se(i),fragmentShader:ce(i,n),transparent:(e.opacity??1)<1})),this.mesh=new h(t.add(new r(e.size,e.size)),this.mat),this.mesh.rotation.x=-Math.PI/2}update(e){this.mat.uniforms.uTime.value=e}set opacity(e){this.mat.uniforms.uAlpha.value=e}setColors(e,t,n){let r=this.mat.uniforms;r.uDeep.value.set(e),r.uShallow.value.set(t),r.uHaze.value.set(n)}};function $(e,t,n){return .05*Math.sin(e*.21+n*1.3)+.04*Math.sin(t*.17-n*1.1)+.02*Math.sin((e-t)*.5+n*2.1)}export{j as a,B as c,V as d,H as f,A as h,oe as i,N as l,F as m,$ as n,ie as o,re as p,q as r,ne as s,le as t,L as u};
//# chunkId=6d2cb29f-4413-5c28-bb49-4c0e3e9742e9