!function(){try{var e="undefined"!=typeof window?window:"undefined"!=typeof global?global:"undefined"!=typeof globalThis?globalThis:"undefined"!=typeof self?self:{};e._posthogReleaseId=e._posthogReleaseId||"01a2c7bc-e57c-0000-ef9d-c734374fd63a";var n=(new e.Error).stack;n&&(e._posthogChunkIds=e._posthogChunkIds||{},e._posthogChunkIds[n]="a00dffcf-c283-5d28-b745-18ef8c1670dd")}catch(e){}}();
import{Al as e,Ap as t,Cf as n,Co as r,Dp as i,Gd as a,Hd as o,Jd as s,Ml as c,Mp as l,Ol as u,Op as d,Pp as f,So as p,Sp as m,To as h,Ud as g,Vd as _,Wd as v,Yd as y,_o as b,bo as x,go as S,kl as C,kp as w,vo as T,wf as E,yo as D,zd as O}from"./index-BxgYn3wL.js";import{A as k,Ar as A,B as j,Bn as M,Br as N,C as P,Cr as F,Ct as I,D as L,Dr as R,Dt as ee,E as te,Er as ne,Et as re,F as ie,Fn as ae,Fr as z,Ft as B,G as oe,H as V,Ht as se,I as ce,Ir as le,J as ue,Jn as de,Jt as fe,K as H,Kn as pe,L as me,Ln as he,Lr as U,Lt as W,M as ge,Mn as _e,Mr as ve,Mt as ye,N as be,Nn as xe,Nr as Se,Nt as Ce,O as G,Or as we,Ot as Te,P as Ee,Pn as K,Pr as De,Pt as q,R as Oe,Rn as ke,Rr as Ae,S as je,Sr as J,St as Me,T as Ne,Tt as Pe,U as Fe,Ut as Ie,Vn as Le,Vr as Re,Vt as ze,X as Be,Xn as Ve,Y as He,Yn as Ue,Zt as We,_ as Ge,_t as Ke,a as qe,b as Je,br as Ye,ct as Xe,d as Y,dr as Ze,dt as Qe,et as $e,f as et,fr as tt,g as nt,gr as rt,gt as it,h as at,ht as ot,jr as st,jt as ct,k as lt,kr as ut,l as dt,lr as ft,mr as pt,mt,n as ht,nn as gt,nr as _t,pr as vt,pt as yt,qn as bt,r as xt,rr as St,s as Ct,sr as wt,st as Tt,t as Et,tn as Dt,u as Ot,ur as kt,ut as At,v as jt,vr as Mt,vt as Nt,w as Pt,wr as Ft,wt as It,x as Lt,xr as Rt,y as X,yr as zt,z as Bt,zn as Vt,zr as Ht,zt as Ut}from"./tune-0Mtd5YcB.js";var Wt=f(l(),1);function Gt(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function Kt(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var qt={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},Z={common:{diffuse:{value:new X(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new I},alphaMap:{value:null},alphaMapTransform:{value:new I},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new I}},envmap:{envMap:{value:null},envMapRotation:{value:new I},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new I}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new I}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new I},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new I},normalScale:{value:new J(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new I},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new I}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new I}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new I}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new X(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new X(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new I},alphaTest:{value:0},uvTransform:{value:new I}},sprite:{diffuse:{value:new X(0xffffff)},opacity:{value:1},center:{value:new J(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new I},alphaMap:{value:null},alphaMapTransform:{value:new I},alphaTest:{value:0}}},Jt={basic:{uniforms:U([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.fog]),vertexShader:qt.meshbasic_vert,fragmentShader:qt.meshbasic_frag},lambert:{uniforms:U([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,Z.lights,{emissive:{value:new X(0)},envMapIntensity:{value:1}}]),vertexShader:qt.meshlambert_vert,fragmentShader:qt.meshlambert_frag},phong:{uniforms:U([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,Z.lights,{emissive:{value:new X(0)},specular:{value:new X(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:qt.meshphong_vert,fragmentShader:qt.meshphong_frag},standard:{uniforms:U([Z.common,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.roughnessmap,Z.metalnessmap,Z.fog,Z.lights,{emissive:{value:new X(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:qt.meshphysical_vert,fragmentShader:qt.meshphysical_frag},toon:{uniforms:U([Z.common,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.gradientmap,Z.fog,Z.lights,{emissive:{value:new X(0)}}]),vertexShader:qt.meshtoon_vert,fragmentShader:qt.meshtoon_frag},matcap:{uniforms:U([Z.common,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,{matcap:{value:null}}]),vertexShader:qt.meshmatcap_vert,fragmentShader:qt.meshmatcap_frag},points:{uniforms:U([Z.points,Z.fog]),vertexShader:qt.points_vert,fragmentShader:qt.points_frag},dashed:{uniforms:U([Z.common,Z.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:qt.linedashed_vert,fragmentShader:qt.linedashed_frag},depth:{uniforms:U([Z.common,Z.displacementmap]),vertexShader:qt.depth_vert,fragmentShader:qt.depth_frag},normal:{uniforms:U([Z.common,Z.bumpmap,Z.normalmap,Z.displacementmap,{opacity:{value:1}}]),vertexShader:qt.meshnormal_vert,fragmentShader:qt.meshnormal_frag},sprite:{uniforms:U([Z.sprite,Z.fog]),vertexShader:qt.sprite_vert,fragmentShader:qt.sprite_frag},background:{uniforms:{uvTransform:{value:new I},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:qt.background_vert,fragmentShader:qt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new I}},vertexShader:qt.backgroundCube_vert,fragmentShader:qt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:qt.cube_vert,fragmentShader:qt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:qt.equirect_vert,fragmentShader:qt.equirect_frag},distance:{uniforms:U([Z.common,Z.displacementmap,{referencePosition:{value:new F},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:qt.distance_vert,fragmentShader:qt.distance_frag},shadow:{uniforms:U([Z.lights,Z.fog,{color:{value:new X(0)},opacity:{value:1}}]),vertexShader:qt.shadow_vert,fragmentShader:qt.shadow_frag}};Jt.physical={uniforms:U([Jt.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new I},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new I},clearcoatNormalScale:{value:new J(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new I},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new I},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new I},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new I},sheen:{value:0},sheenColor:{value:new X(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new I},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new I},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new I},transmissionSamplerSize:{value:new J},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new I},attenuationDistance:{value:0},attenuationColor:{value:new X(0)},specularColor:{value:new X(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new I},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new I},anisotropyVector:{value:new J},anisotropyMap:{value:null},anisotropyMapTransform:{value:new I}}]),vertexShader:qt.meshphysical_vert,fragmentShader:qt.meshphysical_frag};var Yt={r:0,b:0,g:0},Xt=new It,Zt=new I;Zt.set(-1,0,0,0,1,0,0,0,1);function Qt(e,t,n,r,i,a){let o=new X(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t){let r=!1,i=p(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function h(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new Pe(new Ot(1,1,1),new Ue({name:`BackgroundCubeMaterial`,uniforms:ut(Jt.backgroundCube.uniforms),vertexShader:Jt.backgroundCube.vertexShader,fragmentShader:Jt.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(Xt.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(Zt),l.material.toneMapped=Je.getTransfer(i.colorSpace)!==bt,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new Pe(new Ie(2,2),new Ue({name:`BackgroundMaterial`,uniforms:ut(Jt.background.uniforms),vertexShader:Jt.background.vertexShader,fragmentShader:Jt.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=Je.getTransfer(i.colorSpace)!==bt,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function g(t,r){t.getRGB(Yt,z(e)),n.buffers.color.setClear(Yt.r,Yt.g,Yt.b,r,a)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:m,addToRenderList:h,dispose:_}}function $t(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function en(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function tn(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(Ht(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),f=n.logarithmicDepthBuffer===!0&&d===!1;n.reversedDepthBuffer===!0&&d===!1&&Ht(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&d===!0&&Ht(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function nn(e){let t=this,n=null,r=0,i=!1,a=!1,o=new se,s=new I,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var rn=class extends R{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new Pt(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new Ot(5,5,5),i=new Ue({name:`CubemapFromEquirect`,uniforms:ut(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new Pe(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=mt),new je(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},an=256,on=3,sn=20,cn=256,ln=16,un=3,dn=new F,fn=new X,pn=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new je(1,10,null),this._boxMesh=new Pe(new Ot(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=dn}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(fn));let h=new je(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=bn(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=yn(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(an,Se(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?an:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=mn(e,!1,!1),n=Math.log2(e)-on;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=mn(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=bn()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=yn()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=gn(),this._integrationMaterial=_n());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/ln);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-un)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(cn*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=vn());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function mn(e,t,n){return new rn(e,{minFilter:ot,generateMipmaps:t,type:He,colorSpace:Ke,depthBuffer:n})}function hn(e,t,n){return new Ue({name:e,uniforms:t,vertexShader:qt.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function gn(){return hn(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${cn}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function _n(){return hn(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:ln}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function vn(){return hn(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${sn}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function yn(){return hn(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function bn(){return hn(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function xn(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return s(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new rn(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new pn(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new pn(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function Sn(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&N(`WebGLRenderer: `+e+` extension not supported.`),t}}}function Cn(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t}function u(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function d(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,s=new(r.count>=65535?tt:Ze)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}function f(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&d(e)}else d(e);return a.get(e)}function p(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}return{get:l,update:u,getWireframeAttribute:f,dispose:p}}function wn(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function Tn(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:ve(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function En(e,t,n){let r=new WeakMap,i=new Ft;function a(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new lt(h,p,m,u);g.type=Fe,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new J(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:a}}function Dn(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var On={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function kn(e,t,n,r,i,a){let o=new R(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new et;u.setAttribute(`position`,new V([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new V([0,2,0,0,2,0],2));let d=new K({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new Pe(u,d),p=new Ut(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new R(t,n,{type:He,depthBuffer:!1,stencilBuffer:!1}),c=new R(t,n,{type:He,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new Ee(t,n),a===!0&&(l.format=be,l.type=rt)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e,t){e.toneMapping=_,g=!0;let n=o,r=s;for(let i=0;i<y.length;i++){let a=y[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},Je.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=On[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),u.dispose(),d.dispose()}}var An=new wt,jn=new Ee(1,1),Mn=new P(1),Nn=new lt,Pn=new G,Fn=new Pt,In=[],Ln=[],Rn=new Float32Array(16),zn=new Float32Array(9),Bn=new Float32Array(4);function Vn(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=In[i];if(a===void 0&&(a=new Float32Array(i),In[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function Hn(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function Un(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function Wn(e,t){let n=Ln[t];n===void 0&&(n=new Int32Array(t),Ln[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function Gn(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function Kn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Hn(n,t))return;e.uniform2fv(this.addr,t),Un(n,t)}}function qn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(Hn(n,t))return;e.uniform3fv(this.addr,t),Un(n,t)}}function Jn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Hn(n,t))return;e.uniform4fv(this.addr,t),Un(n,t)}}function Yn(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Hn(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),Un(n,t)}else{if(Hn(n,r))return;Bn.set(r),e.uniformMatrix2fv(this.addr,!1,Bn),Un(n,r)}}function Xn(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Hn(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),Un(n,t)}else{if(Hn(n,r))return;zn.set(r),e.uniformMatrix3fv(this.addr,!1,zn),Un(n,r)}}function Zn(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Hn(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),Un(n,t)}else{if(Hn(n,r))return;Rn.set(r),e.uniformMatrix4fv(this.addr,!1,Rn),Un(n,r)}}function Qn(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function $n(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Hn(n,t))return;e.uniform2iv(this.addr,t),Un(n,t)}}function er(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(Hn(n,t))return;e.uniform3iv(this.addr,t),Un(n,t)}}function tr(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Hn(n,t))return;e.uniform4iv(this.addr,t),Un(n,t)}}function nr(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function rr(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Hn(n,t))return;e.uniform2uiv(this.addr,t),Un(n,t)}}function ir(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(Hn(n,t))return;e.uniform3uiv(this.addr,t),Un(n,t)}}function ar(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Hn(n,t))return;e.uniform4uiv(this.addr,t),Un(n,t)}}function or(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function sr(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_2D_SHADOW?or(jn):An,n.setTexture2D(t||a,i)}function cr(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||Pn,i)}function lr(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_CUBE_SHADOW?or(Mn):Fn,n.setTextureCube(t||a,i)}function ur(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||Nn,i)}function dr(e){switch(e){case 5126:return Gn;case 35664:return Kn;case 35665:return qn;case 35666:return Jn;case 35674:return Yn;case 35675:return Xn;case 35676:return Zn;case 5124:case 35670:return Qn;case 35667:case 35671:return $n;case 35668:case 35672:return er;case 35669:case 35673:return tr;case 5125:return nr;case 36294:return rr;case 36295:return ir;case 36296:return ar;case 35678:case 36198:case 36298:case 36306:case 35682:return sr;case 35679:case 36299:case 36307:return cr;case 35680:case 36300:case 36308:case 36293:return lr;case 36289:case 36303:case 36311:case 36292:return ur}}function fr(e,t){e.uniform1fv(this.addr,t)}function pr(e,t){let n=Vn(t,this.size,2);e.uniform2fv(this.addr,n)}function mr(e,t){let n=Vn(t,this.size,3);e.uniform3fv(this.addr,n)}function hr(e,t){let n=Vn(t,this.size,4);e.uniform4fv(this.addr,n)}function gr(e,t){let n=Vn(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function _r(e,t){let n=Vn(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function vr(e,t){let n=Vn(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function yr(e,t){e.uniform1iv(this.addr,t)}function br(e,t){e.uniform2iv(this.addr,t)}function xr(e,t){e.uniform3iv(this.addr,t)}function Sr(e,t){e.uniform4iv(this.addr,t)}function Cr(e,t){e.uniform1uiv(this.addr,t)}function wr(e,t){e.uniform2uiv(this.addr,t)}function Tr(e,t){e.uniform3uiv(this.addr,t)}function Er(e,t){e.uniform4uiv(this.addr,t)}function Dr(e,t,n){let r=this.cache,i=t.length,a=Wn(n,i);Hn(r,a)||(e.uniform1iv(this.addr,a),Un(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?or(jn):An;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function Or(e,t,n){let r=this.cache,i=t.length,a=Wn(n,i);Hn(r,a)||(e.uniform1iv(this.addr,a),Un(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||Pn,a[e])}function kr(e,t,n){let r=this.cache,i=t.length,a=Wn(n,i);Hn(r,a)||(e.uniform1iv(this.addr,a),Un(r,a));let o;o=this.type===e.SAMPLER_CUBE_SHADOW?or(Mn):Fn;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function Ar(e,t,n){let r=this.cache,i=t.length,a=Wn(n,i);Hn(r,a)||(e.uniform1iv(this.addr,a),Un(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||Nn,a[e])}function jr(e){switch(e){case 5126:return fr;case 35664:return pr;case 35665:return mr;case 35666:return hr;case 35674:return gr;case 35675:return _r;case 35676:return vr;case 5124:case 35670:return yr;case 35667:case 35671:return br;case 35668:case 35672:return xr;case 35669:case 35673:return Sr;case 5125:return Cr;case 36294:return wr;case 36295:return Tr;case 36296:return Er;case 35678:case 36198:case 36298:case 36306:case 35682:return Dr;case 35679:case 36299:case 36307:return Or;case 35680:case 36300:case 36308:case 36293:return kr;case 36289:case 36303:case 36311:case 36292:return Ar}}var Mr=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=dr(t.type)}},Nr=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=jr(t.type)}},Pr=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},Fr=/(\w+)(\])?(\[|\.)?/g;function Ir(e,t){e.seq.push(t),e.map[t.id]=t}function Lr(e,t,n){let r=e.name,i=r.length;for(Fr.lastIndex=0;;){let a=Fr.exec(r),o=Fr.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){Ir(n,l===void 0?new Mr(s,e,t):new Nr(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new Pr(s),Ir(n,e)),n=e}}}var Rr=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);Lr(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function zr(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var Br=37297,Vr=0;function Hr(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var Ur=new I;function Wr(e){Je._getMatrix(Ur,Je.workingColorSpace,e);let t=`mat3( ${Ur.elements.map(e=>e.toFixed(4))} )`;switch(Je.getTransfer(e)){case Nt:return[t,`LinearTransferOETF`];case bt:return[t,`sRGBTransferOETF`];default:return Ht(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function Gr(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+Hr(e.getShaderSource(t),r)}return i}function Kr(e,t){let n=Wr(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}var qr={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function Jr(e,t){let n=qr[t];return n===void 0?(Ht(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var Yr=new F;function Xr(){return Je.getLuminanceCoefficients(Yr),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${Yr.x.toFixed(4)}, ${Yr.y.toFixed(4)}, ${Yr.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function Zr(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(ei).join(`
`)}function Qr(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function $r(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function ei(e){return e!==``}function ti(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function ni(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var ri=/^[ \t]*#include +<([\w\d./]+)>/gm;function ii(e){return e.replace(ri,ai)}function ai(e,t){let n=qt[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return ii(n)}var oi=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function si(e){return e.replace(oi,ci)}function ci(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function li(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var ui={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function di(e){return ui[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var fi={302:`ENVMAP_MODE_REFRACTION`};function pi(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:fi[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var mi={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function hi(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:mi[e.combine]||`ENVMAP_BLENDING_NONE`}function gi(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=di(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=pi(n),d=hi(n),f=Zr(n),p=Qr(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(ei).join(`
`),h.length>0&&(h+=`
`),g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(ei).join(`
`),g.length>0&&(g+=`
`)):(h=[li(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(ei).join(`
`),g=[li(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:qt.tonemapping_pars_fragment,n.toneMapping===0?``:Jr(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,qt.colorspace_pars_fragment,Kr(`linearToOutputTexel`,n.outputColorSpace),Xr(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(ei).join(`
`)),o=ii(o),o=ti(o,n),o=ni(o,n),s=ii(s),s=ti(s,n),s=ni(s,n),o=si(o),s=si(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=zr(i,i.VERTEX_SHADER,v),x=zr(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=Gr(i,b,`vertex`),n=Gr(i,x,`fragment`);ve(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):Ht(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new Rr(i,m),w=$r(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,Br)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=Vr++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var _i=0,vi=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new yi(e),t.set(e,n)),n}},yi=class{constructor(e){this.id=_i++,this.code=e,this.usedTimes=0}};function bi(e){return e===1030||e===37490||e===36285}function xi(e,t,n,r,i,a){let o=new Xe,s=new vi,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(i,o,l,u,m,h){let g=u.fog,_=m.geometry,v=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,b=t.get(i.envMap||v,y),x=f[i.type],S=r.precision;i.precision!==null&&(S=r.getMaxPrecision(i.precision),S!==i.precision&&Ht(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,S,`instead.`));let C=_.morphAttributes.position||_.morphAttributes.normal||_.morphAttributes.color,w=C===void 0?0:C.length,T=0;_.morphAttributes.position!==void 0&&(T=1),_.morphAttributes.normal!==void 0&&(T=2),_.morphAttributes.color!==void 0&&(T=3);let E,D,O,k;if(x){let e=Jt[x];E=e.vertexShader,D=e.fragmentShader}else{E=i.vertexShader,D=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),O=e.id,k=t.id}let A=e.getRenderTarget(),j=e.state.buffers.depth.getReversed(),M=m.isInstancedMesh===!0,N=m.isBatchedMesh===!0,P=!!i.map,F=!!i.matcap,I=!!b,L=I&&b.isPMREMTexture===!0,R=!!i.aoMap,ee=!!i.lightMap,te=!!i.bumpMap&&i.wireframe===!1,ne=!!i.normalMap,re=!!i.displacementMap,ie=!!i.emissiveMap,ae=!!i.metalnessMap,z=!!i.roughnessMap,B=i.anisotropy>0,oe=i.clearcoat>0,V=i.diffuseRoughness>0,se=i.dispersion>0,ce=i.retroreflectivity>0,le=i.iridescence>0,ue=i.sheen>0,de=i.transmission>0,fe=B&&!!i.anisotropyMap,H=oe&&!!i.clearcoatMap,pe=oe&&!!i.clearcoatNormalMap,me=oe&&!!i.clearcoatRoughnessMap,he=V&&!!i.diffuseRoughnessMap,U=le&&!!i.iridescenceMap,W=le&&!!i.iridescenceThicknessMap,ge=ue&&!!i.sheenColorMap,_e=ue&&!!i.sheenRoughnessMap,ve=!!i.specularMap,ye=!!i.specularColorMap,be=!!i.specularIntensityMap,xe=de&&!!i.transmissionMap,Se=de&&!!i.thicknessMap,Ce=!!i.gradientMap,G=!!i.alphaMap,we=i.alphaTest>0,Te=!!i.alphaHash,Ee=!!i.extensions,K=0;i.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(K=e.toneMapping);let De=L?b.isCompressedCubeTexture?b.image[0].mipmaps:b.mipmaps:null,q={shaderID:x,shaderType:i.type,shaderName:i.name,vertexShader:E,fragmentShader:D,defines:i.defines,customVertexShaderID:O,customFragmentShaderID:k,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:S,batching:N,batchingColor:N&&m._colorsTexture!==null,instancing:M,instancingColor:M&&m.instanceColor!==null,instancingMorph:M&&m.morphTexture!==null,outputColorSpace:A===null?e.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:Je.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:P,matcap:F,envMap:I,envMapMode:I&&b.mapping,envMapPMREM:L,envMapMaxLod:L?De.length-1:null,envMapSize:L?De[0].width:null,aoMap:R,lightMap:ee,bumpMap:te,normalMap:ne,displacementMap:re,emissiveMap:ie,normalMapObjectSpace:ne&&i.normalMapType===1,normalMapTangentSpace:ne&&i.normalMapType===0,packedNormalMap:ne&&i.normalMapType===0&&bi(i.normalMap.format),metalnessMap:ae,roughnessMap:z,anisotropy:B,anisotropyMap:fe,clearcoat:oe,clearcoatMap:H,clearcoatNormalMap:pe,clearcoatRoughnessMap:me,diffuseRoughness:V,diffuseRoughnessMap:he,dispersion:se,retroreflection:ce,iridescence:le,iridescenceMap:U,iridescenceThicknessMap:W,sheen:ue,sheenColorMap:ge,sheenRoughnessMap:_e,specularMap:ve,specularColorMap:ye,specularIntensityMap:be,transmission:de,transmissionMap:xe,thicknessMap:Se,gradientMap:Ce,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:G,alphaTest:we,alphaHash:Te,combine:i.combine,mapUv:P&&p(i.map.channel),aoMapUv:R&&p(i.aoMap.channel),lightMapUv:ee&&p(i.lightMap.channel),bumpMapUv:te&&p(i.bumpMap.channel),normalMapUv:ne&&p(i.normalMap.channel),displacementMapUv:re&&p(i.displacementMap.channel),emissiveMapUv:ie&&p(i.emissiveMap.channel),metalnessMapUv:ae&&p(i.metalnessMap.channel),roughnessMapUv:z&&p(i.roughnessMap.channel),anisotropyMapUv:fe&&p(i.anisotropyMap.channel),clearcoatMapUv:H&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:pe&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:me&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:he&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:U&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:W&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:ge&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:_e&&p(i.sheenRoughnessMap.channel),specularMapUv:ve&&p(i.specularMap.channel),specularColorMapUv:ye&&p(i.specularColorMap.channel),specularIntensityMapUv:be&&p(i.specularIntensityMap.channel),transmissionMapUv:xe&&p(i.transmissionMap.channel),thicknessMapUv:Se&&p(i.thicknessMap.channel),alphaMapUv:G&&p(i.alphaMap.channel),vertexTangents:!!_.attributes.tangent&&(ne||B),vertexNormals:!!_.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!_.attributes.color&&_.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!_.attributes.uv&&(P||G),fog:!!g,useFog:i.fog===!0,fogExp2:!!g&&g.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||_.attributes.normal===void 0&&ne===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:j,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:_.attributes.position!==void 0,morphTargets:_.morphAttributes.position!==void 0,morphNormals:_.morphAttributes.normal!==void 0,morphColors:_.morphAttributes.color!==void 0,morphTargetsCount:w,morphTextureStride:T,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:K,decodeVideoTexture:P&&i.map.isVideoTexture===!0&&Je.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:ie&&i.emissiveMap.isVideoTexture===!0&&Je.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:Ee&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(Ee&&i.extensions.multiDraw===!0||N)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return q.vertexUv1s=c.has(1),q.vertexUv2s=c.has(2),q.vertexUv3s=c.has(3),c.clear(),q}function h(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(g(n,t),_(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function g(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function _(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function v(e){let t=f[e.type],n;if(t){let e=Jt[t];n=vt.clone(e.uniforms)}else n=e.uniforms;return n}function y(t,n){let r=u.get(n);return r===void 0?(r=new gi(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function b(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function x(e){s.remove(e)}function S(){s.dispose()}return{getParameters:m,getProgramCacheKey:h,getUniforms:v,acquireProgram:y,releaseProgram:b,releaseShaderCache:x,programs:l,dispose:S}}function Si(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function Ci(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function wi(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Ti(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||Ci),r.length>1&&r.sort(t||wi),i.length>1&&i.sort(t||wi)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function Ei(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new Ti,e.set(t,[i])):n>=r.length?(i=new Ti,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function Di(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new F,color:new X};break;case`SpotLight`:n={position:new F,direction:new F,color:new X,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new F,color:new X,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new F,skyColor:new X,groundColor:new X};break;case`RectAreaLight`:n={color:new X,position:new F,halfWidth:new F,halfHeight:new F}}return e[t.id]=n,n}}}function Oi(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new J};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new J,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var ki=0;function Ai(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function ji(e){let t=new Di,n=Oi(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new F);let i=new F,a=new It,o=new It;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(Ai);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=Z.LTC_FLOAT_1,r.rectAreaLTC2=Z.LTC_FLOAT_2):(r.rectAreaLTC1=Z.LTC_HALF_1,r.rectAreaLTC2=Z.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=ki++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function Mi(e){let t=new ji(e),n=[],r=[],i=[];function a(e){u.camera=e,n.length=0,r.length=0,i.length=0}function o(e){e.isLightProbeGrid?i.push(e):n.push(e)}function s(e){r.push(e)}function c(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)}function l(e){t.setupView(n,e)}let u={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:u,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:s}}function Ni(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new Mi(e),t.set(n,[a])):r>=i.length?(a=new Mi(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var Pi=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Fi=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Ii=[new F(1,0,0),new F(-1,0,0),new F(0,1,0),new F(0,-1,0),new F(0,0,1),new F(0,0,-1)],Li=[new F(0,-1,0),new F(0,-1,0),new F(0,0,1),new F(0,0,-1),new F(0,-1,0),new F(0,-1,0)],Ri=new It,zi=new F,Bi=new F;function Vi(e,t,n){let r=new oe,i=new J,a=new J,o=new Ft,s=new ee,c=new Te,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new Ue({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new J},radius:{value:4}},vertexShader:Pi,fragmentShader:Fi}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new et;m.setAttribute(`position`,new Y(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new Pe(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(Ht(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){Ht(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){Ht(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new R(i.x,i.y,{format:_e,type:He,minFilter:mt,magFilter:mt,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new Ee(i.x,i.y,Fe),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=ge,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=Ce,d.map.depthTexture.magFilter=Ce}else l.isPointLight?(d.map=new rn(i.x),d.map.depthTexture=new P(i.x,Mt)):(d.map=new R(i.x,i.y),d.map.depthTexture=new Ee(i.x,i.y,Mt)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=ge,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=mt,d.map.depthTexture.magFilter=mt):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=Ce,d.map.depthTexture.magFilter=Ce);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let _=d.camera.layers.mask&0xfffffffe?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),zi.setFromMatrixPosition(l.matrixWorld),e.position.copy(zi),Bi.copy(e.position),Bi.add(Ii[t]),e.up.copy(Li[t]),e.lookAt(Bi),e.updateMatrixWorld(),n.makeTranslation(-zi.x,-zi.y,-zi.z),Ri.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(Ri,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,_,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new R(i.x,i.y,{format:_e,type:He}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=y(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)b(l[e],i,a,o,s,c)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function Hi(e,t){function n(){let t=!1,n=new Ft,r=null,i=new Ft(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?z(e.DEPTH_TEST):B(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=M[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?z(e.STENCIL_TEST):B(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c={},l=new WeakMap,u={},d={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new X(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,N=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),P=!1,F=0,I=e.getParameter(e.VERSION);I.indexOf(`WebGL`)===-1?I.indexOf(`OpenGL ES`)!==-1&&(F=parseFloat(/^OpenGL ES (\d)/.exec(I)[1]),P=F>=2):(F=parseFloat(/^WebGL (\d)/.exec(I)[1]),P=F>=1);let L=null,R={},ee=e.getParameter(e.SCISSOR_BOX),te=e.getParameter(e.VIEWPORT),ne=new Ft().fromArray(ee),re=new Ft().fromArray(te);function ie(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let ae={};ae[e.TEXTURE_2D]=ie(e.TEXTURE_2D,e.TEXTURE_2D,1),ae[e.TEXTURE_CUBE_MAP]=ie(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ae[e.TEXTURE_2D_ARRAY]=ie(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ae[e.TEXTURE_3D]=ie(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),z(e.DEPTH_TEST),o.setFunc(3),fe(!1),H(1),z(e.CULL_FACE),ue(0);function z(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function B(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function oe(t,n){return f[t]!==n&&(e.bindFramebuffer(t,n),f[t]=n,t===e.DRAW_FRAMEBUFFER&&(f[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(f[e.DRAW_FRAMEBUFFER]=n),!0)}function V(t,n){let r=m,i=!1;if(t){r=p.get(n),r===void 0&&(r=[],p.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function se(t){return h!==t&&(e.useProgram(t),h=t,!0)}let ce={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};ce[103]=e.MIN,ce[104]=e.MAX;let le={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function ue(t,n,r,i,a,o,s,c,l,u){if(t===0)g===!0&&(B(e.BLEND),g=!1);else if(g===!1&&(z(e.BLEND),g=!0),t!==5){if(t!==_||u!==E){if((v!==100||x!==100)&&(e.blendEquation(e.FUNC_ADD),v=100,x=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:ve(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:ve(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:ve(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:ve(`WebGLState: Invalid blending: `,t)}y=null,b=null,S=null,C=null,w.set(0,0,0),T=0,_=t,E=u}}else a||=n,o||=r,s||=i,(n!==v||a!==x)&&(e.blendEquationSeparate(ce[n],ce[a]),v=n,x=a),(r!==y||i!==b||o!==S||s!==C)&&(e.blendFuncSeparate(le[r],le[i],le[o],le[s]),y=r,b=i,S=o,C=s),(c.equals(w)===!1||l!==T)&&(e.blendColor(c.r,c.g,c.b,l),w.copy(c),T=l),_=t,E=!1}function de(t,n){t.side===2?B(e.CULL_FACE):z(e.CULL_FACE);let r=t.side===1;n&&(r=!r),fe(r),t.blending===1&&t.transparent===!1?ue(0):ue(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),me(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?z(e.SAMPLE_ALPHA_TO_COVERAGE):B(e.SAMPLE_ALPHA_TO_COVERAGE)}function fe(t){D!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),D=t)}function H(t){t===0?B(e.CULL_FACE):(z(e.CULL_FACE),t!==O&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),O=t}function pe(t){t!==k&&(P&&e.lineWidth(t),k=t)}function me(t,n,r){t?(z(e.POLYGON_OFFSET_FILL),(A!==n||j!==r)&&(A=n,j=r,o.getReversed()&&(n=-n,r=-r),e.polygonOffset(n,r))):B(e.POLYGON_OFFSET_FILL)}function he(t){t?z(e.SCISSOR_TEST):B(e.SCISSOR_TEST)}function U(t){t===void 0&&(t=e.TEXTURE0+N-1),L!==t&&(e.activeTexture(t),L=t)}function W(t,n,r){r===void 0&&(r=L===null?e.TEXTURE0+N-1:L);let i=R[r];i===void 0&&(i={type:void 0,texture:void 0},R[r]=i),(i.type!==t||i.texture!==n)&&(L!==r&&(e.activeTexture(r),L=r),e.bindTexture(t,n||ae[t]),i.type=t,i.texture=n)}function ge(){let t=R[L];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function _e(){try{e.compressedTexImage2D(...arguments)}catch(e){ve(`WebGLState:`,e)}}function ye(){try{e.compressedTexImage3D(...arguments)}catch(e){ve(`WebGLState:`,e)}}function be(){try{e.texSubImage2D(...arguments)}catch(e){ve(`WebGLState:`,e)}}function xe(){try{e.texSubImage3D(...arguments)}catch(e){ve(`WebGLState:`,e)}}function Se(){try{e.compressedTexSubImage2D(...arguments)}catch(e){ve(`WebGLState:`,e)}}function Ce(){try{e.compressedTexSubImage3D(...arguments)}catch(e){ve(`WebGLState:`,e)}}function G(){try{e.texStorage2D(...arguments)}catch(e){ve(`WebGLState:`,e)}}function we(){try{e.texStorage3D(...arguments)}catch(e){ve(`WebGLState:`,e)}}function Te(){try{e.texImage2D(...arguments)}catch(e){ve(`WebGLState:`,e)}}function Ee(){try{e.texImage3D(...arguments)}catch(e){ve(`WebGLState:`,e)}}function K(t){return d[t]===void 0?e.getParameter(t):d[t]}function De(t,n){d[t]!==n&&(e.pixelStorei(t,n),d[t]=n)}function q(t){ne.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ne.copy(t))}function Oe(t){re.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),re.copy(t))}function ke(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))}function Ae(t,n,r){let i=l.get(n).get(t);c[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),c[i]=r)}function je(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},d={},L=null,R={},f={},c={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new X(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,ne.set(0,0,e.canvas.width,e.canvas.height),re.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:z,disable:B,bindFramebuffer:oe,drawBuffers:V,useProgram:se,setBlending:ue,setMaterial:de,setFlipSided:fe,setCullFace:H,setLineWidth:pe,setPolygonOffset:me,setScissorTest:he,activeTexture:U,bindTexture:W,unbindTexture:ge,compressedTexImage2D:_e,compressedTexImage3D:ye,texImage2D:Te,texImage3D:Ee,pixelStorei:De,getParameter:K,updateUBOMapping:ke,uniformBlockBinding:Ae,texStorage2D:G,texStorage3D:we,texSubImage2D:be,texSubImage3D:xe,compressedTexSubImage2D:Se,compressedTexSubImage3D:Ce,scissor:q,viewport:Oe,reset:je}}function Ui(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new J,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,h=new FinalizationRegistry(e=>m.delete(e)),g=!1;try{g=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function _(e,t){return g?new OffscreenCanvas(e,t):st(`canvas`)}function v(e,t,n){let r=1,i=me(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=_(n,a));let o=t?_(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),Ht(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&Ht(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function y(e){return e.generateMipmaps}function b(t){e.generateMipmap(t)}function x(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function S(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];Ht(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&(c=t.get(`EXT_texture_norm16`),c||Ht(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?Nt:Je.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function C(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,Ht(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function w(e,t){return y(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function T(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),h.register(e,t,t)}function E(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),h.unregister(t))}function D(e){k(e.target)}function O(e){A(e.target)}function k(e){e.removeEventListener(`dispose`,D),E(e),j(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function A(e){e.removeEventListener(`dispose`,O),E(e),N(e)}function j(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&M(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}function M(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}function N(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&k(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}let P=0;function F(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function I(t,i){let a=r.get(t);if(t.isVideoTexture&&H(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)Ht(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)Ht(`WebGLRenderer: Texture marked for update but image is incomplete`);else{z(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function L(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?oe(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let R={[Vt]:e.REPEAT,[jt]:e.CLAMP_TO_EDGE,[ye]:e.MIRRORED_REPEAT},ee={[Ce]:e.NEAREST,[B]:e.NEAREST_MIPMAP_NEAREST,[q]:e.NEAREST_MIPMAP_LINEAR,[mt]:e.LINEAR,[it]:e.LINEAR_MIPMAP_NEAREST,[ot]:e.LINEAR_MIPMAP_LINEAR},te={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function ne(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&Ht(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,R[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,R[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,R[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,ee[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,ee[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,te[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function re(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,D),T(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=F(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&M(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function ie(e,t,n){return Math.floor(Math.floor(e/n)/t)}function ae(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=ie(n.start,r.width,4),c=ie(t.start,r.width,4);n.start<=i+1&&a===c&&ie(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function z(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=re(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=Je.getPrimaries(Je.workingColorSpace),r=o.colorSpace===``?null:Je.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let t=v(o.image,!1,i.maxTextureSize);t=pe(o,t);let r=a.convert(o.format,o.colorSpace),p=a.convert(o.type),m=S(o.internalFormat,r,p,o.normalized,o.colorSpace,o.isVideoTexture);ne(c,o);let h,g=o.mipmaps,_=o.isVideoTexture!==!0,x=f.__version===void 0||l===!0,T=u.dataReady,E=w(o,t);if(o.isDepthTexture)m=C(o.format===be,o.type),x&&(_?n.texStorage2D(e.TEXTURE_2D,1,m,t.width,t.height):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,null));else if(o.isDataTexture){if(g.length>0){_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data);o.generateMipmaps=!1}else _?(x&&n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height),T&&ae(o,t,r,p)):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,t.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){_&&x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,g[0].width,g[0].height,t.depth);for(let i=0,a=g.length;i<a;i++)if(h=g[i],o.format!==1023){if(r!==null){if(_){if(T){if(o.layerUpdates.size>0){let t=De(h.width,h.height,o.format,o.type);for(let a of o.layerUpdates){let o=h.data.subarray(a*t/h.data.BYTES_PER_ELEMENT,(a+1)*t/h.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,a,h.width,h.height,1,r,o)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,h.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,h.data,0,0)}else Ht(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else _?T&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,p,h.data):n.texImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,r,p,h.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],o.format===1023?_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data):r===null?Ht(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):_?T&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,h.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,h.data)}}else if(o.isDataArrayTexture){if(_){if(x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,t.width,t.height,t.depth),T){if(o.layerUpdates.size>0){let i=De(t.width,t.height,o.format,o.type);for(let a of o.layerUpdates){let o=t.data.subarray(a*i/t.data.BYTES_PER_ELEMENT,(a+1)*i/t.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,t.width,t.height,1,r,p,o)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,t.width,t.height,t.depth,0,r,p,t.data)}else if(o.isData3DTexture)_?(x&&n.texStorage3D(e.TEXTURE_3D,E,m,t.width,t.height,t.depth),T&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)):n.texImage3D(e.TEXTURE_3D,0,m,t.width,t.height,t.depth,0,r,p,t.data);else if(o.isFramebufferTexture){if(x){if(_)n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height);else{let i=t.width,a=t.height;for(let t=0;t<E;t++)n.texImage2D(e.TEXTURE_2D,t,m,i,a,0,r,p,null),i>>=1,a>>=1}}}else if(o.isHTMLTexture){if(`texElementImage2D`in e){let n=e.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),t.parentNode!==n){n.appendChild(t),d.add(o),n.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(g.length>0){if(_&&x){let t=me(g[0]);n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height)}for(let t=0,i=g.length;t<i;t++)h=g[t],_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,r,p,h):n.texImage2D(e.TEXTURE_2D,t,m,r,p,h);o.generateMipmaps=!1}else if(_){if(x){let r=me(t);n.texStorage2D(e.TEXTURE_2D,E,m,r.width,r.height)}T&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,r,p,t)}else n.texImage2D(e.TEXTURE_2D,0,m,r,p,t);y(o)&&o.mipmapsAutoUpdate===!0&&b(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function oe(t,o,s){if(o.image.length!==6)return;let c=re(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=Je.getPrimaries(Je.workingColorSpace),r=o.colorSpace===``?null:Je.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=v(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=pe(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),x=S(o.internalFormat,g,_,o.normalized,o.colorSpace),T=o.isVideoTexture!==!0,E=u.__version===void 0||c===!0,D=l.dataReady,O=w(o,h);ne(e.TEXTURE_CUBE_MAP,o);let k;if(o.isDepthTexture){if(x=C(o.format===be,o.type),E){if(T)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,x,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,h.width,h.height,0,g,_,null)}}else if(f){T&&E&&n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,h.width,h.height);for(let t=0;t<6;t++){k=m[t].mipmaps;for(let r=0;r<k.length;r++){let i=k[r];o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,g,_,i.data):g===null?Ht(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,i.data)}}}else{if(k=o.mipmaps,T&&E){k.length>0&&O++;let t=me(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,t.width,t.height)}for(let t=0;t<6;t++)if(p){T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<k.length;r++){let i=k[r].image[t].image;T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,i.width,i.height,0,g,_,i.data)}}else{T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,g,_,m[t]);for(let r=0;r<k.length;r++){let i=k[r];T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,g,_,i.image[t])}}}y(o)&&o.mipmapsAutoUpdate===!0&&b(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function V(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=S(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),fe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,de(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function se(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=C(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;fe(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,de(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,de(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=S(o.internalFormat,c,l,o.normalized,o.colorSpace);fe(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,de(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,de(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function ce(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?L(i.depthTexture,0):I(i.depthTexture,0);let u=c.__webglTexture,d=de(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)fe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)fe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function le(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)ce(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?ce(i.__webglFramebuffer[0],t,0):ce(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),se(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),se(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let ue=[];function de(e){return Math.min(i.maxSamples,e.samples)}function fe(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function H(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}function pe(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(Je.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&Ht(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):ve(`WebGLTextures: Unsupported texture color space:`,n)),t}function me(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=P;return e>=i.maxTextures&&Ht(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),P+=1,e},this.resetTextureUnits=function(){P=0},this.getTextureUnits=function(){return P},this.setTextureUnits=function(e){P=e},this.setTexture2D=I,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?z(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?z(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=L,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&V(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&le(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,O),T(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&fe(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=S(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=de(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),se(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),ne(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)V(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else V(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);y(i)?b(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),ne(c,a),V(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),y(a)&&b(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),ne(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)V(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else V(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);y(i)?b(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&le(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(y(a)&&a.mipmapsAutoUpdate===!0){let t=x(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),b(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(fe(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(ue.length=0,ue.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&ue.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,ue))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=le,this.setupFrameBufferTexture=V,this.useMultisampledRTT=fe,this.dispose=function(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?A(t):k(t))}m.clear(),d.clear()}}function Wi(e,t){function n(n,r=``){let i,a=Je.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var Gi=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Ki=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,qi=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Bt(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Ue({vertexShader:Gi,fragmentShader:Ki,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Pe(new Ie(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Ji=class extends Oe{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new qi,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new J,C=null,w=null,T=new ze;T.viewport=new Ft;let E=new ze;E.viewport=new Ft;let D=[T,E],O=new Ct,k=null,A=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new we,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new we,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new we,b[e]=t),t.getHandSpace()};function j(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function M(){r.removeEventListener(`select`,j),r.removeEventListener(`selectstart`,j),r.removeEventListener(`selectend`,j),r.removeEventListener(`squeeze`,j),r.removeEventListener(`squeezestart`,j),r.removeEventListener(`squeezeend`,j),r.removeEventListener(`end`,M),r.removeEventListener(`inputsourceschange`,N);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}k=null,A=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,ee.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(S.width,S.height,!1),w!==null){let e=w.camera;e.fov=w.fov,e.zoom=w.zoom,e.updateProjectionMatrix(),w=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&Ht(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&Ht(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if(r=l,r!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,j),r.addEventListener(`selectstart`,j),r.addEventListener(`selectend`,j),r.addEventListener(`squeeze`,j),r.addEventListener(`squeezestart`,j),r.addEventListener(`squeezeend`,j),r.addEventListener(`end`,M),r.addEventListener(`inputsourceschange`,N),_.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?be:ge,a=_.stencil?rt:Mt);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new R(d.textureWidth,d.textureHeight,{format:Dt,type:pt,depthTexture:new Ee(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new R(f.framebufferWidth,f.framebufferHeight,{format:Dt,type:pt,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),ee.setContext(r),ee.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function N(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function P(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),O.near=E.near=T.near=t,O.far=E.far=T.far=n,(k!==O.near||A!==O.far)&&(r.updateRenderState({depthNear:O.near,depthFar:O.far}),k=O.near,A=O.far),O.layers.mask=e.layers.mask|6,T.layers.mask=O.layers.mask&-5,E.layers.mask=O.layers.mask&-3;let i=e.parent,a=O.cameras;P(O,i);for(let e=0;e<a.length;e++)P(a[e],i);O.projectionMatrix.copy(T.projectionMatrix),O.projectionMatrixInverse.copy(T.projectionMatrixInverse),w===null&&e.isPerspectiveCamera&&(w={camera:e,fov:e.fov,zoom:e.zoom}),F(e,O,i)};function F(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=We*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(O)},this.getCameraTexture=function(e){return g[e]};let I=null;function L(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==O.cameras.length&&(O.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=D[n];o===void 0&&(o=new ze,o.layers.enable(n),o.viewport=new Ft,D[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(O.matrix.copy(o.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),i===!0&&O.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new Bt,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}I&&I(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}let ee=new Gt;ee.setAnimationLoop(L),this.setAnimationLoop=function(e){I=e},this.dispose=function(){}}},Yi=new It,Xi=new I;Xi.set(-1,0,0,0,1,0,0,0,1);function Zi(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,z(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(Yi.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(Xi),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function Qi(e,t,n,r){let i={},a={};function o(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])}function s(e,n){let o=i[e.id];o===void 0&&(m(e),o=c(e),i[e.id]=o,e.addEventListener(`dispose`,g));let s=n.program;r.updateUBOMapping(e,s);let u=t.render.frame;a[e.id]!==u&&(l(e),a[e.id]=u)}function c(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}function l(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)u(t[n],e,n,a);else u(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function u(t,n,r,i){if(f(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=h(i,!0);d(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else d(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function d(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function f(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)p(i[n],e,n)===!0&&(t=!0);return t}return p(i,r,a)}function p(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function m(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=h(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function h(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?Ht(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):Ht(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function g(t){let n=t.target;n.removeEventListener(`dispose`,g),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function _(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}return{bind:o,update:s,dispose:_}}var $i=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),ea=null;function ta(){return ea===null&&(ea=new k($i,16,16,_e,He),ea.name=`DFG_LUT`,ea.minFilter=mt,ea.magFilter=mt,ea.wrapS=jt,ea.wrapT=jt,ea.generateMipmaps=!1,ea.needsUpdate=!0),ea}var na=class{constructor(e={}){let{canvas:t=A(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=pt}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([gt,xe,ke]),g=new Set([pt,Mt,Rt,rt,zt,Ye]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[]},b=null,x=null,S=[],C=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,E=!1,D=null,O=null,k=null,j=null;this._outputColorSpace=pe;let M=0,N=0,P=null,I=-1,L=null,ee=new Ft,te=new Ft,re=null,ie=new X(0),ae=0,z=t.width,B=t.height,V=1,se=null,ce=null,ue=new Ft(0,0,z,B),de=new Ft(0,0,z,B),fe=!1,me=new oe,he=new H,U=!1,W=!1,ge=new It,_e=new F,ye=new Ft,be={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Se=!1;function Ce(){return P===null?V:1}let G=n;function we(e,n){return t.getContext(e,n)}let Te,Ee,K,De,q,Oe,je,J,Me,Ne,Pe,Fe,Ie,Le,Re,ze,Be,Ve,Ue,We,Ge,Ke,qe;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,Ze,!1),t.addEventListener(`webglcontextrestored`,Qe,!1),t.addEventListener(`webglcontextcreationerror`,$e,!1),G===null){let t=`webgl2`;if(G=we(t,e),G===null)throw we(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}Xe()}catch(e){throw t.removeEventListener(`webglcontextlost`,Ze,!1),t.removeEventListener(`webglcontextrestored`,Qe,!1),t.removeEventListener(`webglcontextcreationerror`,$e,!1),ve(`WebGLRenderer: `+e.message),e}function Xe(){Te=new Sn(G),Te.init(),Ge=new Wi(G,Te),Ee=new tn(G,Te,e,Ge),K=new Hi(G,Te),Ee.reversedDepthBuffer&&d&&K.buffers.depth.setReversed(!0),O=G.createFramebuffer(),k=G.createFramebuffer(),j=G.createFramebuffer(),De=new Tn(G),q=new Si,Oe=new Ui(G,Te,K,q,Ee,Ge,De),je=new xn(T),J=new Kt(G),Ke=new $t(G,J),Me=new Cn(G,J,De,Ke),Ne=new Dn(G,Me,J,Ke,De),Ve=new En(G,Ee,Oe),Re=new nn(q),Pe=new xi(T,je,Te,Ee,Ke,Re),Fe=new Zi(T,q),Ie=new Ei,Le=new Ni(Te),Be=new Qt(T,je,K,Ne,p,s),ze=new Vi(T,Ne,Ee),qe=new Qi(G,De,Ee,K),Ue=new en(G,Te,De),We=new wn(G,Te,De),De.programs=Pe.programs,T.capabilities=Ee,T.extensions=Te,T.properties=q,T.renderLists=Ie,T.shadowMap=ze,T.state=K,T.info=De}m!==1009&&(w=new kn(m,t.width,t.height,o,r,i));let Y=new Ji(T,G);this.xr=Y,this.getContext=function(){return G},this.getContextAttributes=function(){return G.getContextAttributes()},this.forceContextLoss=function(){let e=Te.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=Te.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return V},this.setPixelRatio=function(e){e!==void 0&&(V=e,this.setSize(z,B,!1))},this.getSize=function(e){return e.set(z,B)},this.setSize=function(e,n,r=!0){Y.isPresenting?Ht(`WebGLRenderer: Can't change size while VR device is presenting.`):(z=e,B=n,t.width=Math.floor(e*V),t.height=Math.floor(n*V),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(z*V,B*V).floor()},this.setDrawingBufferSize=function(e,n,r){z=e,B=n,V=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)ve(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){Ht(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}w.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(ee)},this.getViewport=function(e){return e.copy(ue)},this.setViewport=function(e,t,n,r){e.isVector4?ue.set(e.x,e.y,e.z,e.w):ue.set(e,t,n,r),K.viewport(ee.copy(ue).multiplyScalar(Ce()).round())},this.getScissor=function(e){return e.copy(de)},this.setScissor=function(e,t,n,r){e.isVector4?de.set(e.x,e.y,e.z,e.w):de.set(e,t,n,r),K.scissor(te.copy(de).multiplyScalar(Ce()).round())},this.getScissorTest=function(){return fe},this.setScissorTest=function(e){K.setScissorTest(fe=e)},this.setOpaqueSort=function(e){se=e},this.setTransparentSort=function(e){ce=e},this.getClearColor=function(e){return e.copy(Be.getClearColor())},this.setClearColor=function(){Be.setClearColor(...arguments)},this.getClearAlpha=function(){return Be.getClearAlpha()},this.setClearAlpha=function(){Be.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(P!==null){let t=P.texture.format;e=h.has(t)}if(e){let e=P.texture.type,t=g.has(e),n=Be.getClearColor(),r=Be.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,G.clearBufferuiv(G.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,G.clearBufferiv(G.COLOR,0,v))}else r|=G.COLOR_BUFFER_BIT}t&&(r|=G.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=G.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&G.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),D=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,Ze,!1),t.removeEventListener(`webglcontextrestored`,Qe,!1),t.removeEventListener(`webglcontextcreationerror`,$e,!1),Be.dispose(),Ie.dispose(),Le.dispose(),Oe.dispose(),q.dispose(),je.dispose(),Ne.dispose(),Me.dispose(),Ke.dispose(),qe.dispose(),Pe.dispose(),Y.dispose(),Y.removeEventListener(`sessionstart`,ct),Y.removeEventListener(`sessionend`,lt),ut.stop()};function Ze(e){e.preventDefault(),le(`WebGLRenderer: Context Lost.`),E=!0}function Qe(){le(`WebGLRenderer: Context Restored.`),E=!1;let e=De.autoReset,t=ze.enabled,n=ze.autoUpdate,r=ze.needsUpdate,i=ze.type;Xe(),De.autoReset=e,ze.enabled=t,ze.autoUpdate=n,ze.needsUpdate=r,ze.type=i}function $e(e){ve(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function et(e){let t=e.target;t.removeEventListener(`dispose`,et),tt(t)}function tt(e){nt(e),q.remove(e)}function nt(e){let t=q.get(e).programs;t!==void 0&&(t.forEach(function(e){Pe.releaseProgram(e)}),e.isShaderMaterial&&Pe.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=be);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=Ct(e,t,n,r,i);K.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=Me.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;Ke.setup(i,r,s,n,c);let h,g=Ue;if(c!==null&&(h=J.get(c),g=We,g.setIndex(h)),i.isMesh)r.wireframe===!0?(K.setLineWidth(r.wireframeLinewidth*Ce()),g.setMode(G.LINES)):g.setMode(G.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),K.setLineWidth(e*Ce()),i.isLineSegments?g.setMode(G.LINES):i.isLineLoop?g.setMode(G.LINE_LOOP):g.setMode(G.LINE_STRIP)}else i.isPoints?g.setMode(G.POINTS):i.isSprite&&g.setMode(G.TRIANGLES);if(i.isBatchedMesh){if(Te.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?J.get(c).bytesPerElement:1,o=q.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(G,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function it(e,t,n,r){D!==null&&e.isNodeMaterial&&D.setObject(r,e),U===!0&&Re.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,yt(e,t,r),e.side=0,e.needsUpdate=!0,yt(e,t,r),e.side=2):yt(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),D!==null&&D.renderStart(e,t,n),x=Le.get(n),x.init(t),C.push(x),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),x.setupLights(),D!==null&&D.updateLights(x.state.lightsArray),W=this.localClippingEnabled,U=Re.init(this.clippingPlanes,W),U===!0&&Re.setGlobalState(this.clippingPlanes,t),D!==null&&ze.render(x.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];it(o,n,t,e),r.add(o)}else it(i,n,t,e),r.add(i)}}),x=C.pop(),D!==null&&D.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=q.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}Te.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let at=null;function st(e){at&&at(e)}function ct(){ut.stop()}function lt(){ut.start()}let ut=new Gt;ut.setAnimationLoop(st),typeof self<`u`&&ut.setContext(self),this.setAnimationLoop=function(e){at=e,Y.setAnimationLoop(e),e===null?ut.stop():ut.start()},Y.addEventListener(`sessionstart`,ct),Y.addEventListener(`sessionend`,lt),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){ve(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(E===!0)return;D!==null&&D.renderStart(e,t);let n=Y.enabled===!0&&Y.isPresenting===!0,r=w!==null&&(P===null||n)&&w.begin(T,P);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),Y.enabled===!0&&Y.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(Y.cameraAutoUpdate===!0&&Y.updateCamera(t),t=Y.getCamera()),e.isScene===!0&&e.onBeforeRender(T,e,t,P),x=Le.get(e,C.length),x.init(t),x.state.textureUnits=Oe.getTextureUnits(),C.push(x),ge.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?he.setFromArrayCamera(t):me.setFromProjectionMatrix(ge,ne,t.reversedDepth),W=this.localClippingEnabled,U=Re.init(this.clippingPlanes,W),b=Ie.get(e,S.length),b.init(),S.push(b),this.info.render.frame++,Y.enabled===!0&&Y.isPresenting===!0){let e=T.xr.getDepthSensingMesh();e!==null&&dt(e,t,-1/0,T.sortObjects)}dt(e,t,0,T.sortObjects),b.finish(),D!==null&&D.updateLights(x.state.lightsArray),T.sortObjects===!0&&b.sort(se,ce),Se=Y.enabled===!1||Y.isPresenting===!1||Y.hasDepthSensing()===!1,Se&&Be.addToRenderList(b,e),this.info.autoReset===!0&&this.info.reset(),U===!0&&Re.beginShadows();let i=x.state.shadowsArray;if(ze.render(i,e,t),U===!0&&Re.endShadows(),(r&&w.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(x.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)mt(n,r,e,i[t]);Se&&Be.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];ft(b,e,n,n.viewport)}}else r.length>0&&mt(n,r,e,t),Se&&Be.render(e),ft(b,e,t)}P!==null&&N===0&&(Oe.updateMultisampleRenderTarget(P),Oe.updateRenderTargetMipmap(P)),r&&w.end(T),e.isScene===!0&&e.onAfterRender(T,e,t),Ke.resetDefaultState(),I=-1,L=null,C.pop(),C.length>0?(x=C[C.length-1],Oe.setTextureUnits(x.state.textureUnits),U===!0&&Re.setGlobalState(T.clippingPlanes,x.state.camera)):x=null,S.pop(),b=S.length>0?S[S.length-1]:null,D!==null&&D.renderEnd()};function dt(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)x.pushLight(e),e.castShadow&&x.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?he:me;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&ye.setFromMatrixPosition(e.matrixWorld).applyMatrix4(ge);let i=Ne.update(e),a=e.material;a.visible&&b.push(e,i,a,n,ye.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?he:me;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=Ne.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),ye.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),ye.copy(e.boundingSphere.center)),ye.applyMatrix4(e.matrixWorld).applyMatrix4(ge)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,ye.z,s,t)}}else a.visible&&b.push(e,i,a,n,ye.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)dt(i[e],t,n,r)}function ft(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;x.setupLightsView(n),U===!0&&Re.setGlobalState(T.clippingPlanes,n),r&&K.viewport(ee.copy(r)),i.length>0&&ht(i,t,n),a.length>0&&ht(a,t,n),o.length>0&&ht(o,t,n),K.buffers.depth.setTest(!0),K.buffers.depth.setMask(!0),K.buffers.color.setMask(!0),K.setPolygonOffset(!1)}function mt(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[r.id]===void 0){let e=Te.has(`EXT_color_buffer_half_float`)||Te.has(`EXT_color_buffer_float`);x.state.transmissionRenderTarget[r.id]=new R(1,1,{generateMipmaps:!0,type:e?He:pt,minFilter:ot,samples:Math.max(4,Ee.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Je.workingColorSpace})}let a=x.state.transmissionRenderTarget[r.id],o=r.viewport||ee;a.setSize(o.z*T.transmissionResolutionScale,o.w*T.transmissionResolutionScale);let s=T.getRenderTarget(),c=T.getActiveCubeFace(),l=T.getActiveMipmapLevel();T.setRenderTarget(a),T.getClearColor(ie),ae=T.getClearAlpha(),ae<1&&T.setClearColor(0xffffff,.5),T.clear(),Se&&Be.render(n);let u=T.toneMapping;T.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),x.setupLightsView(r),U===!0&&Re.setGlobalState(T.clippingPlanes,r),ht(e,n,r),Oe.updateMultisampleRenderTarget(a),Oe.updateRenderTargetMipmap(a),Te.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,_t(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(Oe.updateMultisampleRenderTarget(a),Oe.updateRenderTargetMipmap(a))}T.setRenderTarget(s,c,l),T.setClearColor(ie,ae),d!==void 0&&(r.viewport=d),T.toneMapping=u}function ht(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&_t(o,t,n,s,l,c)}}function _t(e,t,n,r,i,a){D!==null&&i.isNodeMaterial&&D.setObject(e,i),e.onBeforeRender(T,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(T,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=2):T.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(T,t,n,r,i,a)}function vt(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function yt(e,t,n){t.isScene!==!0&&(t=be);let r=q.get(e),i=x.state.lights,a=x.state.shadowsArray,o=i.state.version,s=Pe.getParameters(e,i.state,a,t,n,x.state.lightProbeGridArray),c=Pe.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=je.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,et),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return St(e,s),d}else s.uniforms=Pe.getUniforms(e),D!==null&&e.isNodeMaterial&&D.build(e,n,s),e.onBeforeCompile(s,T),d=Pe.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=Re.uniform),St(e,s),r.needsLights=Tt(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=vt(x.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function bt(e,t,n,r,i){let a=q.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=yt(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function xt(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=Rr.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function St(e,t){let n=q.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function Ct(e,t,n,r,i){t.isScene!==!0&&(t=be),Oe.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=P===null?T.outputColorSpace:P.isXRRenderTarget===!0?P.texture.colorSpace:Je.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=je.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(P===null||P.isXRRenderTarget===!0)&&(h=T.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=q.get(r),b=x.state.lights;if(U===!0&&(W===!0||e!==L)){let t=e===L&&r.id===I;Re.setState(r,e,t)}let S=!1,C=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?S=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==Re.numPlanes||v.numIntersection!==Re.numIntersection)?S=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===vt(x.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(C=!0):S=!0:S=!0:(S=!0,v.__version=r.version);let w=v.currentProgram;(S===!0||C===!0)&&(w=C===!0?bt(r,t,i,s,h):yt(r,t,i),D&&r.isNodeMaterial&&D.onUpdateProgram(r,w,v));let E=!1,O=!1,k=!1,A=w.getUniforms(),j=v.uniforms;if(K.useProgram(w.program)&&(E=!0,O=!0,k=!0),r.id!==I&&(I=r.id,O=!0),E||L!==e){K.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),A.setValue(G,`projectionMatrix`,e.projectionMatrix),A.setValue(G,`viewMatrix`,e.matrixWorldInverse);let t=A.map.cameraPosition;t!==void 0&&t.setValue(G,_e.setFromMatrixPosition(e.matrixWorld)),Ee.logarithmicDepthBuffer&&A.setValue(G,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&A.setValue(G,`isOrthographic`,e.isOrthographicCamera===!0),L!==e&&(L=e,O=!0,k=!0)}if(v.needsLights&&(b.state.sunShadowMap.length>0&&A.setValue(G,`sunShadowMap`,b.state.sunShadowMap,Oe),b.state.directionalShadowMap.length>0&&A.setValue(G,`directionalShadowMap`,b.state.directionalShadowMap,Oe),b.state.spotShadowMap.length>0&&A.setValue(G,`spotShadowMap`,b.state.spotShadowMap,Oe),b.state.pointShadowMap.length>0&&A.setValue(G,`pointShadowMap`,b.state.pointShadowMap,Oe)),i.isSkinnedMesh){A.setOptional(G,i,`bindMatrix`),A.setOptional(G,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),A.setValue(G,`boneTexture`,e.boneTexture,Oe))}i.isBatchedMesh&&(A.setOptional(G,i,`batchingTexture`),A.setValue(G,`batchingTexture`,i._matricesTexture,Oe),A.setOptional(G,i,`batchingIdTexture`),A.setValue(G,`batchingIdTexture`,i._indirectTexture,Oe),A.setOptional(G,i,`batchingColorTexture`),i._colorsTexture!==null&&A.setValue(G,`batchingColorTexture`,i._colorsTexture,Oe));let M=n.morphAttributes;if((M.position!==void 0||M.normal!==void 0||M.color!==void 0)&&Ve.update(i,n,w),(O||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,A.setValue(G,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(j.envMapIntensity.value=t.environmentIntensity),j.dfgLUT!==void 0&&(j.dfgLUT.value=ta()),O){if(A.setValue(G,`toneMappingExposure`,T.toneMappingExposure),v.needsLights&&wt(j,k),a&&r.fog===!0&&Fe.refreshFogUniforms(j,a),Fe.refreshMaterialUniforms(j,r,V,B,x.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=y,t=0;for(let n of x.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;j.probesSH.value=e.textures,j.probesMin.value=e.min,j.probesMax.value=e.max,j.probesResolution.value=e.resolution}Rr.upload(G,xt(v),j,Oe)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(Rr.upload(G,xt(v),j,Oe),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&A.setValue(G,`center`,i.center),A.setValue(G,`modelViewMatrix`,i.modelViewMatrix),A.setValue(G,`normalMatrix`,i.normalMatrix),A.setValue(G,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];qe.update(n,w),qe.bind(n,w)}}return w}function wt(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function Tt(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return M},this.getActiveMipmapLevel=function(){return N},this.getRenderTarget=function(){return P},this.setRenderTargetTextures=function(e,t,n){let r=q.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),q.get(e.texture).__webglTexture=t,q.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=q.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){P=e,M=t,N=n;let r=null,i=!1,a=!1;if(e){let o=q.get(e);if(o.__useDefaultFramebuffer!==void 0){K.bindFramebuffer(G.FRAMEBUFFER,o.__webglFramebuffer),ee.copy(e.viewport),te.copy(e.scissor),re=e.scissorTest,K.viewport(ee),K.scissor(te),K.setScissorTest(re),I=-1;return}if(o.__webglFramebuffer===void 0)Oe.setupRenderTarget(e);else if(o.__hasExternalTextures)Oe.rebindTextures(e,q.get(e.texture).__webglTexture,q.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&q.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);Oe.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=q.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&Oe.useMultisampledRTT(e)===!1?q.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,ee.copy(e.viewport),te.copy(e.scissor),re=e.scissorTest}else ee.copy(ue).multiplyScalar(V).floor(),te.copy(de).multiplyScalar(V).floor(),re=fe;if(n!==0&&(r=O),K.bindFramebuffer(G.FRAMEBUFFER,r)&&K.drawBuffers(e,r),K.viewport(ee),K.scissor(te),K.setScissorTest(re),i){let r=q.get(e.texture);G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=q.get(e.textures[t]);G.framebufferTextureLayer(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=q.get(e.texture);G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,t.__webglTexture,n)}I=-1};function Et(e){let t=q.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Ee.textureFormatReadable(e.format),t.__typeReadable=Ee.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){ve(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=q.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){K.bindFramebuffer(G.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&G.readBuffer(G.COLOR_ATTACHMENT0+s);let u=Et(o);if(u.__formatReadable===!1){ve(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){ve(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&G.readPixels(t,n,r,i,Ge.convert(c),Ge.convert(l),a)}finally{let e=P===null?null:q.get(P).__webglFramebuffer;K.bindFramebuffer(G.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=q.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){K.bindFramebuffer(G.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&G.readBuffer(G.COLOR_ATTACHMENT0+s);let d=Et(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=G.createBuffer();G.bindBuffer(G.PIXEL_PACK_BUFFER,f),G.bufferData(G.PIXEL_PACK_BUFFER,a.byteLength,G.STREAM_READ),G.readPixels(t,n,r,i,Ge.convert(l),Ge.convert(u),0),G.bindBuffer(G.PIXEL_PACK_BUFFER,null);let p=P===null?null:q.get(P).__webglFramebuffer;K.bindFramebuffer(G.FRAMEBUFFER,p);let m=G.fenceSync(G.SYNC_GPU_COMMANDS_COMPLETE,0);return G.flush(),await Ae(G,m,4),G.bindBuffer(G.PIXEL_PACK_BUFFER,f),G.getBufferSubData(G.PIXEL_PACK_BUFFER,0,a),G.bindBuffer(G.PIXEL_PACK_BUFFER,null),G.deleteBuffer(f),G.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;Oe.setTexture2D(e,0),G.copyTexSubImage2D(G.TEXTURE_2D,n,0,0,o,s,i,a),K.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=Ge.convert(t.format),_=Ge.convert(t.type),v;t.isData3DTexture?(Oe.setTexture3D(t,0),v=G.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(Oe.setTexture2DArray(t,0),v=G.TEXTURE_2D_ARRAY):(Oe.setTexture2D(t,0),v=G.TEXTURE_2D),K.activeTexture(G.TEXTURE0),K.pixelStorei(G.UNPACK_FLIP_Y_WEBGL,t.flipY),K.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),K.pixelStorei(G.UNPACK_ALIGNMENT,t.unpackAlignment);let y=K.getParameter(G.UNPACK_ROW_LENGTH),b=K.getParameter(G.UNPACK_IMAGE_HEIGHT),x=K.getParameter(G.UNPACK_SKIP_PIXELS),S=K.getParameter(G.UNPACK_SKIP_ROWS),C=K.getParameter(G.UNPACK_SKIP_IMAGES);K.pixelStorei(G.UNPACK_ROW_LENGTH,h.width),K.pixelStorei(G.UNPACK_IMAGE_HEIGHT,h.height),K.pixelStorei(G.UNPACK_SKIP_PIXELS,l),K.pixelStorei(G.UNPACK_SKIP_ROWS,u),K.pixelStorei(G.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=q.get(e),r=q.get(t),h=q.get(n.__renderTarget),g=q.get(r.__renderTarget);K.bindFramebuffer(G.READ_FRAMEBUFFER,h.__webglFramebuffer),K.bindFramebuffer(G.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(G.framebufferTextureLayer(G.READ_FRAMEBUFFER,G.COLOR_ATTACHMENT0,q.get(e).__webglTexture,i,d+n),G.framebufferTextureLayer(G.DRAW_FRAMEBUFFER,G.COLOR_ATTACHMENT0,q.get(t).__webglTexture,a,m+n)),G.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,G.DEPTH_BUFFER_BIT,G.NEAREST);K.bindFramebuffer(G.READ_FRAMEBUFFER,null),K.bindFramebuffer(G.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||q.has(e)){let n=q.get(e),r=q.get(t);K.bindFramebuffer(G.READ_FRAMEBUFFER,k),K.bindFramebuffer(G.DRAW_FRAMEBUFFER,j);for(let e=0;e<c;e++)w?G.framebufferTextureLayer(G.READ_FRAMEBUFFER,G.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):G.framebufferTexture2D(G.READ_FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,n.__webglTexture,i),T?G.framebufferTextureLayer(G.DRAW_FRAMEBUFFER,G.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):G.framebufferTexture2D(G.DRAW_FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,r.__webglTexture,a),i===0?T?G.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):G.copyTexSubImage2D(v,a,f,p,l,u,o,s):G.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,G.COLOR_BUFFER_BIT,G.NEAREST);K.bindFramebuffer(G.READ_FRAMEBUFFER,null),K.bindFramebuffer(G.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?G.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?G.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):G.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?G.texSubImage2D(G.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?G.compressedTexSubImage2D(G.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):G.texSubImage2D(G.TEXTURE_2D,a,f,p,o,s,g,_,h);K.pixelStorei(G.UNPACK_ROW_LENGTH,y),K.pixelStorei(G.UNPACK_IMAGE_HEIGHT,b),K.pixelStorei(G.UNPACK_SKIP_PIXELS,x),K.pixelStorei(G.UNPACK_SKIP_ROWS,S),K.pixelStorei(G.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&G.generateMipmap(v),K.unbindTexture()},this.initRenderTarget=function(e){q.get(e).__webglFramebuffer===void 0&&Oe.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?Oe.setTextureCube(e,0):e.isData3DTexture?Oe.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?Oe.setTexture2DArray(e,0):Oe.setTexture2D(e,0),K.unbindTexture()},this.resetState=function(){M=0,N=0,P=null,K.reset(),Ke.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return ne}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Je._getDrawingBufferColorSpace(e),t.unpackColorSpace=Je._getUnpackColorSpace()}};function ra(e){let t=new At({vertexColors:!0,transparent:!0,opacity:.65,depthWrite:!1,depthTest:!1}),n=new yt(new et,t);n.renderOrder=1e4,n.raycast=()=>{},e.add(n);let r,i=-1;function a(e){if(r===e&&i===e.version)return;r&&(r.debug=!1),e.debug=!0,r=e,i=e.version,n.position.y=e.floorY;let t=[],a=[],o=new X;function s(e,n){t.push(e.x,e.y,e.z,n.x,n.y,n.z),a.push(o.r,o.g,o.b,o.r,o.g,o.b)}function c(e){let t=Array.from({length:8},(t,n)=>new F(n&1?1:-1,n&2?1:-1,n&4?1:-1).multiply(e.halfSize).applyMatrix3(e.rotation).add(e.center));for(let e=0;e<8;e++)for(let n of[1,2,4])e&n||s(t[e],t[e|n])}o.set(3574527);for(let t of e.routes)c(t.body);for(let t of e.solids)if(o.set(e.hits.has(t)?0xff153b:e.warnings.has(t)?0xffcf00:2419849),t.kind===`box`)c(t.box);else{let e=(e,n)=>{let r=Math.cos(e*Math.PI/6)*t.reach,i=Math.sin(e*Math.PI/6)*t.reach;return t.kind===`disc`?new F(t.x+r,n?t.top:t.bottom,t.z+i):new F(n===2?0:r,n===0?0:i,n===0?i:n===1?0:r).add(t.sphere.center)};for(let n=0;n<12;n++){for(let r=0;r<(t.kind===`disc`?2:3);r++)s(e(n,r),e(n+1,r));t.kind===`disc`&&!(n%3)&&s(e(n,0),e(n,1))}}n.geometry.dispose(),n.geometry=new et,n.geometry.setAttribute(`position`,new V(t,3)),n.geometry.setAttribute(`color`,new V(a,3))}return{update:a,dispose(){r&&(r.debug=!1),n.removeFromParent(),n.geometry.dispose(),t.dispose()}}}var ia=30,aa=6,oa=4,sa=2,ca=3e3,la=500,ua=class{host;gl;waiting=[];timer=0;since=ia;touched=NaN;tapped=!1;down=new Set;lifted=-1/0;constructor(e,t){this.host=t,this.gl=e.getContext(),t.addEventListener(`pointerdown`,this.onDown,{capture:!0,passive:!0}),t.addEventListener(`pointermove`,this.onMove,{capture:!0,passive:!0}),addEventListener(`pointerup`,this.onUp,{capture:!0,passive:!0}),addEventListener(`pointercancel`,this.onUp,{capture:!0,passive:!0})}onDown=e=>{this.down.add(e.pointerId),this.tapped=!0,this.mark(e)};onMove=e=>{this.down.has(e.pointerId)&&this.mark(e)};onUp=e=>{this.down.delete(e.pointerId)&&(this.lifted=performance.now(),this.tapped=!0,this.mark(e))};mark(e){let t=performance.now()-e.timeStamp;isNaN(this.touched)&&t>=0&&t<ca&&(this.touched=e.timeStamp)}touchedSince(e){return this.down.size>0||this.lifted+la>e}drawn(e){let{touched:t,tapped:n,gl:r}=this;if(this.forget(),this.since++,!(this.since>=ia||!isNaN(t)&&(n||this.since>=aa))||this.waiting.length>=oa)return;let i=r.fenceSync(r.SYNC_GPU_COMMANDS_COMPLETE,0);i&&(this.since=0,this.waiting.push({sync:i,at:performance.now(),touch:t,sink:e}),this.timer||=window.setTimeout(this.poll,sa))}forget(){this.touched=NaN,this.tapped=!1}poll=()=>{let{gl:e,waiting:t}=this;for(this.timer=0;t.length;){let n=t[0],r=e.clientWaitSync(n.sync,e.SYNC_FLUSH_COMMANDS_BIT,0),i=performance.now(),a=r===e.ALREADY_SIGNALED||r===e.CONDITION_SATISFIED;if(!a&&r!==e.WAIT_FAILED&&i-n.at<ca)break;a&&n.sink.delay(i-n.at,isNaN(n.touch)?void 0:i-n.touch),e.deleteSync(n.sync),t.shift()}t.length&&(this.timer=window.setTimeout(this.poll,sa))};drop(){clearTimeout(this.timer),this.timer=0;for(let e of this.waiting)this.gl.deleteSync(e.sync);this.waiting.length=0,this.down.clear(),this.forget()}dispose(){this.drop(),this.host.removeEventListener(`pointerdown`,this.onDown,{capture:!0}),this.host.removeEventListener(`pointermove`,this.onMove,{capture:!0}),removeEventListener(`pointerup`,this.onUp,{capture:!0}),removeEventListener(`pointercancel`,this.onUp,{capture:!0})}},da={calls:0,tris:0};function fa(e){let{shadowMap:t,info:n}=e,r=t.render.bind(t);t.render=(...e)=>{let{calls:t,triangles:i}=n.render;r(...e),n.autoReset&&(da.calls+=n.render.calls-t,da.tris+=n.render.triangles-i)}}function pa(){let e={...da};return da.calls=da.tris=0,e}function ma(e){return e.userData.lightStyle}function ha(e){return e.userData.airStyle??e.userData.lightStyle}function ga(e,t,n=1){e.userData.airTo=t&&{style:t,k:n}}function _a(e){let t=typeof location>`u`?null:xt(`soft`);if(!t)return;let n=e;for(let e of t.split(`,`)){let[t,r]=e.split(`:`),i=n[t],a=(r??``).split(`/`).map(Number);a.every(Number.isFinite)&&(typeof i==`number`&&a.length===1?n[t]=a[0]:Array.isArray(i)&&i.length===a.length&&(n[t]=a))}}var va=`
varying vec3 vViewPosition;
struct ToonMaterial { vec3 diffuseColor; };
uniform vec3 uSoftSun;
vec3 softLight = vec3(0.0);

vec3 dayShade() { return vec3(0.39, 0.33, 0.45); }
vec3 daySun() { return vec3(1.0, 1.0, 0.972); }
vec3 dayAmbient() { return vec3(1.0, 1.028, 1.067); }

// Deepen colors toward their own hue. White and grey keep the lavender shade.
vec3 rich(vec3 c, float k) {
  return mix(vec3(1.0), c / max(max(c.r, c.g), max(c.b, 0.001)), k);
}
float whiteAmount(vec3 c) {
  return smoothstep(0.72, 0.95, min(min(c.r, c.g), c.b));
}
vec3 tint(vec3 c, bool day) {
  return day ? dayShade() * rich(c, 0.41) : vec3(0.52, 0.44, 0.74) * rich(c, 0.55);
}
// A darker contour where a shape turns away from the eye. Fade it out across floors and tables.
vec3 contour(vec3 c, float edge, float up, bool day) {
  float k = day ? 0.32 + 0.09 * whiteAmount(c) : 0.60 + 0.20 * whiteAmount(c);
  k *= pow(edge, 1.8) * (1.0 - smoothstep(0.45, 0.9, up));
  return mix(vec3(1.0), tint(c, day), k);
}

vec3 directToy(vec3 c, vec3 n, vec3 eye, vec3 sun, bool day) {
  float up = dot(n, viewMatrix[1].xyz);
  float edge = 1.0 - saturate(dot(n, eye));
  float d = dot(n, sun);
  vec2 ramp = day ? vec2(-0.24, 0.97) : vec2(-0.25, 0.6);
  float lit = smoothstep(ramp.x, ramp.y, d);
  vec3 shade = mix(tint(c, day), vec3(1.0), lit);
  float band = smoothstep(ramp.x, 0.15, d) * (1.0 - smoothstep(0.15, ramp.y, d));
  shade += band * (day ? vec3(0.085, 0.025, 0.018) : vec3(0.16, 0.07, 0.03));
  shade *= contour(c, edge, up, day);
  float sheen = pow(saturate(dot(n, normalize(sun + eye))), day ? 30.0 : 10.0) * lit;
  float rim = pow(edge, day ? 3.5 : 4.0) * (1.0 - smoothstep(0.35, 0.85, up));
  rim *= mix(0.3, 1.0, lit) * (1.0 - 0.8 * whiteAmount(c));
  vec3 rimColor = mix(c, vec3(1.0), day ? 0.5 : 0.25);
  return shade * c + sheen * (day ? 0.14 : 0.06) + rim * (day ? 0.21 : 0.3) * rimColor;
}

vec3 ambientToy(vec3 c, vec3 n, vec3 eye, bool day) {
  float up = dot(n, viewMatrix[1].xyz);
  vec3 ground = day ? vec3(0.78, 0.80, 1.03) : vec3(0.84, 0.80, 0.93);
  vec3 sky = day ? vec3(1.0, 1.04, 1.11) : vec3(1.04, 1.03, 1.0);
  vec3 hemi = mix(ground * rich(c, day ? 0.205 : 0.275), sky, up * 0.5 + 0.5);
  hemi *= mix(day ? 0.82 : 0.86, 1.0, smoothstep(0.2, 0.85, up));
  return hemi * contour(c, 1.0 - saturate(dot(n, eye)), up, day) * c;
}

// makeLights supplies one sun and ambient at 40/60. Scale their current colors so authored
// changes (sunset, the fire show) carry through both looks. Only daylight gets a cast shadow.
void directDaylight(const in IncidentLight light, const in vec3 pos, const in vec3 n, const in vec3 eye,
  const in vec3 clearcoat, const in ToonMaterial toy, inout ReflectedLight result) {
  #if NUM_DIR_LIGHTS > 0
    #if NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0
      // Keep the lanterns, firelight and flashlight local. They contribute once, at the same
      // brightness in both pictures, and must never add another copy of the sun.
      if (any(notEqual(light.direction, directionalLights[0].direction))) {
        vec3 local = directToy(toy.diffuseColor, n, eye, light.direction, false) * light.color * RECIPROCAL_PI;
        softLight += local;
        result.directDiffuse += local;
        return;
      }
    #endif
    vec3 softDir = normalize(mat3(viewMatrix) * uSoftSun);
    softLight += directToy(toy.diffuseColor, n, eye, softDir, false)
      * directionalLights[0].color * (0.50 / 0.40) * RECIPROCAL_PI;
  #endif
  result.directDiffuse += directToy(toy.diffuseColor, n, eye, light.direction, true)
    * light.color * daySun() * (0.66 / 0.40) * RECIPROCAL_PI;
}
void indirectDaylight(const in vec3 irradiance, const in vec3 pos, const in vec3 n, const in vec3 eye,
  const in vec3 clearcoat, const in ToonMaterial toy, inout ReflectedLight result) {
  softLight += ambientToy(toy.diffuseColor, n, eye, false) * irradiance * (0.50 / 0.60) * RECIPROCAL_PI;
  result.indirectDiffuse += ambientToy(toy.diffuseColor, n, eye, true)
    * irradiance * dayAmbient() * (0.34 / 0.60) * RECIPROCAL_PI;
}
#define RE_Direct directDaylight
#define RE_IndirectDiffuse indirectDaylight
`,ya=`
#include <colorspace_fragment>
vec3 softPixel = linearToOutputTexel(vec4(softLight + totalEmissiveRadiance, 1.0)).rgb;
gl_FragColor.rgb = mix(saturate(softPixel), saturate(gl_FragColor.rgb), 0.60);
`,ba=`packDepthToRGBA( fragCoordZ )`,xa=qt.shadowmap_pars_fragment.replace(`unpackRGBAToDepth( texture2D( depths, uv ) )`,`texture2D( depths, uv ).r`),Sa=Jt.depth.fragmentShader.includes(ba)&&xa!==qt.shadowmap_pars_fragment,Ca=e=>Sa&&e.extensions.has(`EXT_color_buffer_float`),wa=(e,t)=>{Ca(t)&&(e.fragmentShader=e.fragmentShader.replace(ba,`vec4( fragCoordZ )`))},Ta=(e,t,n,r,i,a)=>{a.onBeforeCompile=wa;let o=i.userData.steepIndices;o!==void 0&&a.side===1&&r.matrixWorld.elements[9]>Math.SQRT1_2&&i.setDrawRange(0,o)},Ea=new F(5,10,7),Da={value:Ea.clone()},Oa=new WeakMap;function ka(e){return Oa.get(e)??{compile:e.onBeforeCompile,key:e.customProgramCacheKey()}}var Aa=0;function ja(e,t=`daylight`,n=Ma){let r=Oa.get(e);if(r?.style===t)return;r?(Aa++,r.style=t):(r={compile:e.onBeforeCompile,key:e.customProgramCacheKey(),style:t},Oa.set(e,r));let{compile:i,key:a}=r;e.onBeforeCompile=(t,r)=>{i.call(e,t,r),t.uniforms.uSoftSun=Da,n.call(e,t,r)},e.customProgramCacheKey=()=>a+`|`+t,e.needsUpdate=!0}var Ma=(e,t)=>{Ca(t)&&(e.fragmentShader=e.fragmentShader.replace(`#include <shadowmap_pars_fragment>`,xa)),e.fragmentShader=e.fragmentShader.replace(`#include <lights_toon_pars_fragment>`,va).replace(`#include <colorspace_fragment>`,ya)},Na=new F(3.6,10,7.8),Pa=new F;function Fa(e,t){ma(e)||(Da.value.copy(Ea),e.traverseVisible(e=>{if(e instanceof ie&&e.layers.test(t.layers)){Pa.subVectors(e.position,e.target.position),Pa.distanceToSquared(Ea)<1e-8?e.position.copy(e.target.position).add(Na):Pa.distanceToSquared(Na)>1e-8&&Da.value.copy(Pa);return}if(!(e instanceof Pe))return;let n=e.material,r=!1;if(Array.isArray(n)){let e=!1;for(let t of n)t instanceof ct&&!t.userData.ownLighting&&(ja(t),e=!0,t.transparent||(r=!0));if(!e)return}else{if(!(n instanceof ct)||n.userData.ownLighting)return;ja(n),r=!n.transparent}e.onBeforeShadow=Ta,e.receiveShadow=!0,e.castShadow=r}))}function Ia(e,t){if(ma(t))return()=>{t.traverse(e=>{e instanceof ie&&e.shadow.dispose()})};let n=[],r=4.8;return t.traverse(t=>{if(!(t instanceof ie))return;n.push(t);let i=t.shadow;i.mapSize.set(1536,1536),Ca(e)&&(i.map=new R(i.mapSize.x,i.mapSize.y,{type:Fe,format:he,minFilter:Ce,magFilter:Ce})),Object.assign(i.camera,{left:-4.8,right:r,top:r,bottom:-4.8,near:.1,far:30}),i.camera.updateProjectionMatrix(),i.intensity=.54,i.radius=6,i.bias=-15e-5,i.normalBias=.018,t.castShadow=!0}),()=>{for(let e of n)e.shadow.dispose()}}var La=xt(`fps`),Ra=La!==null&&!isNaN(+La)?+La:ht?30:60,za=(e,t=d())=>e>1.2/Math.min(60,Ra>0?Ra:60,Math.max(30,t||60)),Ba=performance.now();for(let e of[`pointerdown`,`pointermove`,`keydown`,`wheel`,`touchstart`])addEventListener(e,()=>Ba=performance.now(),{capture:!0,passive:!0});function Va(e,t=()=>!1){let n=0,r=-1/0,i=performance.now(),a=!1,o=s=>{if(a||(n=requestAnimationFrame(o),document.hidden))return;let c=s-Ba,l=Ra,u=!1;if(La===null&&(ht&&c>3e4?l=4:!ht&&c>8e3&&t()&&(l=30,u=!0)),l>0){let e=1e3/l;if(s-r<e-1.5)return;r=s-r>e*2?s:r+e}let d=Math.min(.1,Math.max(0,(s-i)/1e3));i=s,e(s,d,u)};return n=requestAnimationFrame(o),()=>{a=!0,cancelAnimationFrame(n)}}var Ha=25,Ua=300,Wa=120,Ga=2.5,Ka=.6,qa=450,Ja=class{static on=xt(`perf`)===`1`;el;chart;ctx;text;copyBtn;times=new Float32Array(Wa);n=0;log=[];events=[];moves=0;start=performance.now();lastPrograms=-1;worst=0;slow=0;copiedUntil=0;prev=null;view=null;jerks=0;onMove=()=>this.moves++;constructor(e){let t=this.el=document.createElement(`div`);t.style.cssText=`position:absolute;right:8px;top:calc(var(--top-clear, 104px) + 8px);z-index:60;width:220px;padding:6px;border-radius:10px;background:rgba(20,16,30,.72);color:#fff;font:11px/1.35 ui-monospace,Menlo,monospace;pointer-events:auto;touch-action:none`;for(let e of[`pointerdown`,`click`])t.addEventListener(e,e=>e.stopPropagation());let n=this.chart=document.createElement(`canvas`);n.width=416,n.height=112,n.style.cssText=`display:block;width:208px;height:56px`,this.ctx=n.getContext(`2d`),this.text=document.createElement(`div`),this.text.style.cssText=`margin:4px 0;white-space:pre-wrap`;let r=document.createElement(`div`);r.style.cssText=`display:flex;gap:6px`;let i=(e,t)=>{let n=document.createElement(`button`);return n.textContent=e,n.style.cssText=`flex:1;height:40px;border:none;border-radius:8px;background:#F7B6D2;color:#3A1E3A;font:600 13px system-ui`,n.addEventListener(`click`,t),r.appendChild(n),n};this.copyBtn=i(`Copy`,()=>this.copy()),i(`Clear`,()=>this.clear()),t.append(n,this.text,r),e.appendChild(t),addEventListener(`pointermove`,this.onMove,{capture:!0,passive:!0})}event(e){this.events.push(e)}frame(e,t,n){n&&this.jerk(e,t,n);let r=[...this.events];this.events.length=0,this.lastPrograms>=0&&t.programs>this.lastPrograms&&r.push(`programs +${t.programs-this.lastPrograms}`),this.lastPrograms=t.programs;let i=this.prev;if(this.prev={now:e,f:t,extra:r},!i)return;let a=e-i.now,o=i.f;this.times[this.n++%Wa]=a;let s=((performance.now()-this.start)/1e3).toFixed(1);if(a>Ha){this.slow++,this.worst=Math.max(this.worst,a);let e=this.times[(this.n-2+Wa)%Wa];this.log.push(`${s}s ${a.toFixed(0)}ms (prev ${e.toFixed(0)}) upd ${o.update.toFixed(1)} rnd ${o.render.toFixed(1)} calls ${o.calls} tris ${(o.tris/1e3).toFixed(0)}k dpr ${o.dpr} moves ${this.moves} ${o.finger?`finger`:`no-finger`}`+(o.note?` | ${o.note}`:``)+(i.extra.length?` | ${i.extra.join(`, `)}`:``)),this.log.length>Ua&&this.log.shift()}else i.extra.length&&this.log.push(`${s}s event: ${i.extra.join(`, `)}`);this.moves=0,this.n%6==0&&this.draw(o),this.copiedUntil&&performance.now()>this.copiedUntil&&(this.copiedUntil=0,this.copyBtn.textContent=`Copy`)}jerk(e,t,n){let r=n.m,i=[r[12],r[13],r[14]],a=[-r[8],-r[9],-r[10]],o=this.view,s=this.times[(this.n-1+Wa)%Wa];if(this.view={now:e,p:i,d:a,s:n.focus?{...n.focus}:null},!o)return;let c=(e-o.now)/1e3;if(c<=0)return;let l=i.map((e,t)=>(e-o.p[t])/c),u=a.map((e,t)=>(e-o.d[t])/c),d=n.focus&&o.s?[(n.focus.x-o.s.x)/c,(n.focus.y-o.s.y)/c]:void 0;if(Object.assign(this.view,{v:l,w:u,sv:d}),!o.v||!o.w||c*1e3>Ha||s>Ha)return;let f=(e,t)=>Math.hypot(...e.map((e,n)=>e-t[n])),p=f(l,o.v),m=f(u,o.w),h=d&&o.sv?f(d,o.sv):0,g=[p>Ga&&`camera speed Δ${p.toFixed(1)}m/s`,m>Ka&&`camera turn Δ${m.toFixed(2)}rad/s`,h>qa&&`on screen Δ${h.toFixed(0)}px/s`].filter(Boolean);if(!g.length)return;this.jerks++;let _=((performance.now()-this.start)/1e3).toFixed(1);this.log.push(`${_}s jerk: ${g.join(`, `)} (${(c*1e3).toFixed(0)}ms) ${t.finger?`finger`:`no-finger`}${t.note?` | ${t.note}`:``}`),this.log.length>Ua&&this.log.shift()}draw(e){let t=this.ctx;if(t){let e=this.chart.width,n=this.chart.height,r=e=>n-Math.min(1,e/66)*n;t.clearRect(0,0,e,n);let i=e/Wa,a=Math.min(this.n,Wa);for(let e=0;e<a;e++){let o=this.times[(this.n-a+e+240)%Wa];t.fillStyle=o>33?`#FF5A6E`:o>Ha?`#FFC24B`:`#7EE2A8`,t.fillRect(e*i,r(o),Math.max(1,i-1),n-r(o))}t.fillStyle=`rgba(255,255,255,.5)`,t.fillRect(0,r(16.7),e,2),t.fillRect(0,r(33.3),e,2)}let n=0,r=Math.min(this.n,Wa);for(let e=0;e<r;e++)n+=this.times[e];this.text.textContent=`fps ${Math.round(1e3/(n/Math.max(1,r)))}  slow ${this.slow}  worst ${this.worst.toFixed(0)}ms  jerks ${this.jerks}\ncalls ${e.calls}  tris ${(e.tris/1e3).toFixed(0)}k  dpr ${e.dpr}\nupd ${e.update.toFixed(1)}  rnd ${e.render.toFixed(1)} ms`+(e.note?`\n${e.note}`:``)}report(){return[`perf log ${new Date().toISOString()}`,`${navigator.userAgent}`,`screen ${screen.width}x${screen.height} devicePixelRatio ${devicePixelRatio} page ${location.hash}`,`slow frames (> ${Ha}ms): ${this.slow}, worst ${this.worst.toFixed(0)}ms, jerks ${this.jerks}, frames ${this.n}`,``].concat(this.log).join(`
`)}copy(){let e=this.report(),t=()=>{this.copyBtn.textContent=`Copied!`,this.copiedUntil=performance.now()+1500},n=()=>{let n=document.createElement(`textarea`);n.value=e,n.style.cssText=`position:fixed;left:0;top:0;opacity:0`,document.body.appendChild(n),n.select();try{document.execCommand(`copy`),t()}finally{n.remove()}};navigator.clipboard?.writeText?navigator.clipboard.writeText(e).then(t,n):n()}clear(){this.log.length=0,this.prev=null,this.view=null,this.jerks=0,this.slow=0,this.worst=0,this.start=performance.now()}dispose(){removeEventListener(`pointermove`,this.onMove,{capture:!0}),this.el.remove()}},Ya=5,Xa=1e3,Za=25,Qa=100,$a=50,eo=3e3,to=1e4,no=3,ro=90,io=3001,ao=50,oo=5,so=new Set([`lab`,`characters`,`dialogue`,`puppets`,`sections`]),co=(e,t=10)=>Math.round(e*t)/t,lo=class{hist=new Uint32Array(io);n=0;add(e){this.n++,this.hist[Math.max(0,Math.min(3e3,Math.round(e)))]++}within(e){let t=this.n*e;for(let e=0;e<3e3;e++)if((t-=this.hist[e])<=0)return e;return 3e3}},uo=class{frames=0;ms=0;times=new lo;gpu=new lo;touch=new lo;touchWorst=0;low=1/0;secondMs=0;secondFrames=0;slow=0;hitches=0;worst=0;update=0;render=0;calls=0;tris=0;firstFrames=0;firstMs=0;blockFrames=new Float64Array(no);blockMs=new Float64Array(no);block=0;add(e,t,n,r,i,a=!1){this.frames++,this.ms+=e,this.times.add(e),a&&e>this.touchWorst&&(this.touchWorst=e),e>Za&&this.slow++,e>Qa&&this.hitches++,e>this.worst&&(this.worst=e),this.secondMs+=e,this.secondFrames++,this.secondMs>=1e3&&(this.low=Math.min(this.low,this.secondFrames*1e3/this.secondMs),this.secondMs=this.secondFrames=0),this.update+=t,this.render+=n,this.calls+=r,this.tris+=i,this.firstMs<to*no&&(this.firstFrames++,this.firstMs+=e),this.blockMs[this.block]>=to&&(this.block=(this.block+1)%no,this.blockMs[this.block]=this.blockFrames[this.block]=0),this.blockMs[this.block]+=e,this.blockFrames[this.block]++}delay(e,t){this.gpu.add(e),t!==void 0&&this.touch.add(t)}summary(){let e=Math.max(1,this.frames),t=this.ms/1e3,n=this.blockMs.reduce((e,t)=>e+t,0),r=this.blockFrames.reduce((e,t)=>e+t,0);return{seconds:co(t),fps:co(this.frames*1e3/Math.max(1,this.ms)),...this.low<1/0?{fps_low:co(this.low)}:{},frame_p95_ms:this.times.within(.95),slow_pct:co(this.slow/e*100),hitches:this.hitches,worst_ms:Math.round(this.worst),...t>=ro?{fps_first:co(this.firstFrames*1e3/this.firstMs),fps_last:co(r*1e3/n)}:{},...this.gpu.n>=oo?{gpu_ms:this.gpu.within(.5),gpu_p95_ms:this.gpu.within(.95)}:{},...this.touch.n>=oo?{touch_ms:this.touch.within(.5),touch_p95_ms:this.touch.within(.95)}:{},...this.touchWorst?{touch_worst_ms:Math.round(this.touchWorst)}:{},update_ms:co(this.update/e,100),render_ms:co(this.render/e,100),calls:Math.round(this.calls/e),tris_k:Math.round(this.tris/e/1e3)}}},fo=()=>[`fps`,`dpr`,`aa`,`look`,`cam`,`cine`,`debug`,`perf`,`feel`].flatMap(e=>xt(e)===null?[]:[`${e}=${xt(e)}`]).join(` `),po=class{dpr;since;gpu;stats=new uo;scene=C();link=location.href;prev=NaN;idled=NaN;startWorst=0;settleUntil=NaN;drops=0;freezes=0;dprStart;readyMs;switches=fo();offScene;constructor(e,t=performance.now(),n){this.dpr=e,this.since=t,this.gpu=n,this.dprStart=e,this.offScene=u(()=>{let e=C(),t=this.scene;e.place===t.place&&e.activity===t.activity&&e.section===t.section||(this.end(e.place===t.place&&e.activity===t.activity?`next`:`away`),this.scene=e),this.link=location.href}),document.addEventListener(`visibilitychange`,this.onHide),window.addEventListener(`pagehide`,this.onLeave)}onHide=()=>{document.hidden&&this.end(`hidden`)};onLeave=()=>this.end(`hidden`);frame(e,t,n,r,i,a){this.readyMs===void 0&&(this.readyMs=Math.round(performance.now()-this.since),this.settleUntil=e+Xa);let{prev:o,idled:s}=this;this.prev=t?e:NaN,this.idled=t?NaN:e;let c=pa();if(!t){this.gpu?.forget();return}let l=e-s>ao?s:o,u=e-l;u>$a&&u<eo&&this.freezes++,l<this.settleUntil?u<eo&&(this.startWorst=Math.max(this.startWorst,u)):u<eo&&this.stats.add(u,n,r,i+c.calls,a+c.tris,this.gpu?.touchedSince(l)),e>this.settleUntil?this.gpu?.drawn(this.stats):this.gpu?.forget()}skip(){this.prev=this.idled=NaN,this.gpu?.forget()}quality(e){this.drops++,this.dpr=e}end(e){this.send();let{stats:t,scene:n,drops:r,dprStart:i,freezes:a}=this;if(this.prev=this.idled=NaN,(e===`hidden`||e===`gpu_lost`)&&this.gpu?.drop(),t.frames===0||(this.stats=new uo,this.drops=this.freezes=0,this.dprStart=this.dpr,t.ms<Ya*1e3||so.has(n.place)))return;let o=this.readyMs;this.readyMs=null;let s={...n,...t.summary(),run_minute:w(),quality_drops:r,freezes:a,dpr_start:i,dpr_end:this.dpr,...typeof o==`number`?{ready_ms:o,start_worst_ms:Math.round(this.startWorst)}:{},...this.switches?{overrides:this.switches}:{},ended:e,link:this.link};this.waiting=s,e===`next`?this.sendSoon=setTimeout(this.send):this.send()}waiting=null;sendSoon;send=()=>{clearTimeout(this.sendSoon);let{waiting:e}=this;this.waiting=null,e&&i(e)};dispose(){this.end(`away`),this.gpu?.dispose(),this.offScene(),document.removeEventListener(`visibilitychange`,this.onHide),window.removeEventListener(`pagehide`,this.onLeave)}},mo=.25,ho=20,go=.1,_o=8,vo=32,yo=60,bo=(e,t)=>e?t<600?2.5:1.75:2,xo=e=>Math.ceil(Math.max(0,e.dpr-1)/mo),So=e=>xo(e)+ +!!e.msaa;function Co(e,t){let n=e.edgesLast?So(e):1,r=e.msaa&&t<n,i=Math.min(xo(e),e.msaa&&!r?t-1:t);return{msaa:r,dpr:i>0?Math.max(1,e.dpr-i*mo):e.dpr}}var wo=e=>typeof e==`number`&&Number.isInteger(e)&&e>=0?e:0;function To({storage:e,key:t}){try{let n=JSON.parse(e().getItem(t)??`{}`);return n&&typeof n==`object`&&!Array.isArray(n)?n:{}}catch{return{}}}var Eo=class{down;scene;full;memory;most;before;trying;frames=0;slow=0;seconds=0;dropped=!1;lost=!1;savedAt=0;constructor(e,t,n){this.scene=`${e} ${t.dpr}x${t.msaa?``:` fxaa`}`,this.full=t,this.memory=n,this.most=So(t);let r=n?To(n)[this.scene]:void 0;this.before={down:Math.min(this.most,wo(r?.down)),wait:wo(r?.wait),fails:wo(r?.fails)},this.trying=this.before.down>0&&this.before.wait===0,this.down=this.before.down-+!!this.trying,this.trying&&this.keep(this.failed(this.before.down))}get now(){return Co(this.full,this.down)}frame(e,t){this.frames++,this.seconds+=e,t&&this.slow++}drop(){return this.down>=this.most?!1:(this.down++,this.dropped=!0,this.keep(this.trying?this.failed(this.down):{...this.before,down:this.down,wait:Math.max(1,this.before.wait)}),!0)}gpuLost(){this.trying&&!this.dropped&&this.frames-this.savedAt>yo&&this.keep(this.failed(this.before.down)),this.lost=!0}end(e=!0){let{before:t}=this;this.dropped||this.lost||!t.down||(this.savedAt=this.frames,this.seconds<ho||!e?this.keep(t):this.slow>this.frames*go?this.keep(this.trying?this.failed(t.down):t):this.keep(this.trying?{down:this.down,wait:0,fails:0}:{...t,wait:t.wait-1}))}failed(e){let t=this.before.fails+1;return{down:e,wait:Math.min(vo,_o*2**(t-1)),fails:t}}keep(e){if(this.memory)try{let t=To(this.memory);e.down?t[this.scene]=e:delete t[this.scene],this.memory.storage().setItem(this.memory.key,JSON.stringify(t))}catch{}}},Do={sun:.66,sunAt:[8,8,2.6],sunTint:[1.12,1.03,.86],edge:[-.25,.62],shade:[.15,.12,.32],rich:.4,blush:[.1,.035,0],sky:[1.02,1.02,1.08],ground:[1.06,.92,.8],upright:.06,rim:.26,rimPower:3,rimTint:[1,.93,.74],sheen:.06,sheenPower:12,shadow:.94,shadowMap:1536,shadowSoft:3.6,shadowEvery:1,ao:.9,aoRadius:.014,aoRange:2,aoTint:[.58,.5,.7],aoRich:.5,bloom:.15,bloomFrom:.66,saturation:1.04,contrast:.16,darks:[1,.97,1.03],brights:[1.01,1,.99],haze:.22,hazeColor:[.93,.95,.96],hazeFrom:1.15,hazeTo:4.5,focus:.32,focusFrom:1.7,focusTo:4,glare:.13,glareTint:[1,.86,.6],vignette:.05,vignetteTint:[.7,.5,.7],vignetteRich:.4,debug:0},Oo={sunny:Do,room:{...Do,sun:.53,sunAt:[5.6,9,4],shade:[.26,.22,.42],shadowSoft:4,haze:.07,glare:0,bloom:.09,focus:.16},monsoon:{...Do,sun:.6,sunAt:[8,9,2.6],sunTint:[1.14,1.09,.98],sky:[.91,1.05,1.24],ground:[.85,.99,.94],shade:[.13,.19,.4],edge:[-.31,.72],rim:.32,rimTint:[1,.96,.82],sheen:.09,sheenPower:17,shadowSoft:4.5,shadowMap:2048,ao:1,aoTint:[.45,.53,.67],haze:.27,hazeColor:[.71,.84,.89],hazeFrom:1.12,hazeTo:3.5,darks:[.9,.99,1.08],brights:[1.02,1.01,.99],contrast:.22,glare:.09,glareTint:[1,.94,.8],vignette:.09,focus:.28},andaman:{...Do,sunAt:[7,10,4],sunTint:[1.12,1.07,.97],sky:[.94,1.09,1.23],ground:[.78,1.12,1.14],shade:[.13,.22,.39],shadowSoft:2.6,haze:.13,hazeColor:[.65,.86,1],hazeFrom:1.6,hazeTo:6.5,focus:.15,glare:.08,bloom:.14,darks:[.9,1,1.07]},gulf:{...Do,sunAt:[6,11,4],sunTint:[1.07,1.03,.95],sky:[.92,1.06,1.29],ground:[1.11,1.03,.92],shade:[.16,.21,.44],shadowSoft:2.8,haze:.1,hazeColor:[.66,.85,1],hazeFrom:1.5,hazeTo:6,focus:.14,glare:.055,bloom:.09,bloomFrom:.78,contrast:.12},evening:{...Do,sun:.42,sunAt:[5,10,7],glare:0,haze:0,bloom:.18,sunTint:[1,1,1],ground:[1,1,1],sky:[1,1,1],contrast:.08},city:{...Do,sun:.64,sunAt:[8,9,4],sunTint:[1.13,1.04,.88],sky:[.95,1.02,1.17],ground:[1.1,.96,.86],shade:[.17,.15,.38],haze:.3,hazeColor:[.8,.9,1],hazeFrom:1.1,hazeTo:3.6,bloom:.17,bloomFrom:.72,glare:.15,contrast:.18,focus:.22},mall:{...Do,sun:.52,sunAt:[5,10,4.6],sunTint:[1.12,1.04,.9],sky:[1.01,1,1.05],ground:[1.12,.96,.88],shade:[.28,.22,.37],rim:.32,sheen:.1,sheenPower:18,shadowSoft:4.4,haze:.05,hazeColor:[.95,.9,1],glare:0,bloom:.2,bloomFrom:.74,contrast:.19,saturation:1.03,focus:.14,vignette:.09,vignetteTint:[.66,.5,.74]},sunset:{...Do,sun:.48,sunAt:[2.6,6.2,-6.4],sunTint:[1.16,1,.84],sky:[1.02,.96,1.08],ground:[1.12,.94,.88],edge:[-.55,.6],shade:[.42,.32,.5],rim:.5,rimPower:2.6,rimTint:[1.1,.82,.55],blush:[.14,.05,0],haze:.1,hazeColor:[1,.78,.62],hazeFrom:1.5,hazeTo:7,bloom:.3,bloomFrom:.62,glare:.16,glareTint:[1,.7,.42],contrast:.14,vignette:.09,vignetteTint:[.62,.42,.72],focus:.12},firelight:{...Do,sun:.42,sunAt:[-4,10,6],sunTint:[1,1,1.04],sky:[1,1.01,1.02],ground:[1.04,.97,.96],shade:[.15,.14,.3],blush:[.04,.015,.05],rim:.34,rimTint:[.86,.92,1.2],glare:0,haze:0,bloom:.46,bloomFrom:.52,contrast:.12,saturation:1.02,darks:[.97,.98,1.05],brights:[1.03,1,.97],vignette:.14,vignetteTint:[.4,.38,.72],focus:.1},autumn:{...Do,sun:.64,sunAt:[8,7.4,3.4],sunTint:[1.17,1.02,.8],sky:[.94,1.01,1.2],ground:[1.12,.94,.76],shade:[.17,.15,.37],rich:.45,shadowSoft:3,haze:.26,hazeColor:[.83,.88,.97],hazeFrom:2.2,hazeTo:14,bloom:.17,glare:.17,glareTint:[1,.82,.5],contrast:.18,saturation:1.07,focus:.16,focusFrom:3,focusTo:12},glacier:{...Do,sun:.6,sunAt:[7,9,4],sunTint:[1.1,1.04,.93],sky:[.9,1.05,1.24],ground:[.8,1.06,1.1],shade:[.16,.25,.45],shadowSoft:2.8,haze:.2,hazeColor:[.76,.9,.97],hazeFrom:1.8,hazeTo:9,bloom:.16,bloomFrom:.76,glare:.12,glareTint:[1,.93,.76],darks:[.92,1,1.06],contrast:.18,saturation:1.08,focus:.12,focusFrom:3,focusTo:10},rainforest:{...Do,sun:.6,sunAt:[5.6,10,3.4],sunTint:[1.13,1.09,.82],sky:[.9,1.05,1.02],ground:[.92,1.05,.8],shade:[.17,.25,.32],shadowSoft:4.4,haze:.26,hazeColor:[.83,.95,.84],hazeFrom:1.15,hazeTo:4,bloom:.2,bloomFrom:.76,glare:.17,glareTint:[1,.96,.66],darks:[.92,1,.98],contrast:.18,saturation:1.05,vignette:.09,vignetteTint:[.45,.62,.55],focus:.24},coast:{...Do,sun:.6,sunAt:[6.6,9.4,4.6],sunTint:[1.12,1.05,.92],sky:[.93,1.04,1.2],ground:[.84,1.03,1.1],shade:[.17,.22,.42],shadowSoft:2.8,rim:.34,haze:.22,hazeColor:[.78,.9,.97],hazeFrom:1.6,hazeTo:8,bloom:.18,bloomFrom:.72,glare:.14,glareTint:[1,.92,.74],darks:[.92,.99,1.06],contrast:.2,saturation:1.06,focus:.1,focusFrom:3,focusTo:10},snowday:{...Do,sun:.6,sunAt:[-7.4,7.6,4.4],sunTint:[1.03,.98,.92],sky:[.9,.98,1.16],ground:[.9,.95,1.12],edge:[-.3,.75],shade:[.34,.42,.72],rich:.3,blush:[.07,.03,.03],upright:.12,shadowSoft:3.4,aoTint:[.6,.66,.86],haze:.16,hazeColor:[.86,.92,1],hazeFrom:1.4,hazeTo:6,bloom:.12,bloomFrom:.9,glare:.1,glareTint:[1,.84,.58],darks:[.95,.98,1.05],brights:[.985,.985,1],contrast:.14,saturation:1.12,focus:.14,vignette:.24,vignetteTint:[.72,.8,1],vignetteRich:0},rinkdusk:{...Do,sun:.56,sunAt:[-7.6,6.6,4],sunTint:[1.16,.98,.86],sky:[.98,.95,1.16],ground:[1.02,.9,1.02],edge:[-.32,.7],shade:[.38,.33,.66],rich:.3,blush:[.11,.03,.04],rim:.34,rimTint:[1.06,.84,.72],shadowSoft:3.4,aoTint:[.62,.56,.82],haze:.14,hazeColor:[.97,.82,.88],hazeFrom:1.4,hazeTo:5,bloom:.24,bloomFrom:.84,glare:.14,glareTint:[1,.68,.52],contrast:.2,saturation:1.1,vignette:.08,vignetteTint:[.56,.44,.76],focus:.14},cabin:{...Do,sun:.56,sunAt:[-5.4,7.4,6],sunTint:[1.15,1.03,.86],sky:[.98,.98,1.05],ground:[1.14,.93,.76],shade:[.24,.19,.34],rich:.5,shadowSoft:4.6,rim:.32,sheen:.09,sheenPower:16,haze:0,glare:.09,glareTint:[1,.86,.6],bloom:.2,bloomFrom:.74,contrast:.2,focus:.1,vignette:.2,vignetteTint:[.6,.4,.42]},campfire:{...Do,sun:.4,sunAt:[-5,10,6],sunTint:[1.06,1.02,1.04],sky:[1.08,1.02,1],ground:[1.12,.94,.92],shade:[.32,.27,.4],blush:[.03,.01,.05],rim:.42,rimTint:[.8,.9,1.3],glare:0,haze:0,focus:.08,bloom:.55,bloomFrom:.38,contrast:.08,saturation:1,darks:[1.02,1,1.06],brights:[1.04,1,.95],vignette:.14,vignetteTint:[.42,.38,.74]},polar:{...Do,sun:.6,sunAt:[-7.4,7.2,4],sunTint:[1.06,.98,.87],sky:[.88,.99,1.2],ground:[.76,.97,1.18],edge:[-.3,.72],shade:[.28,.42,.76],rich:.3,blush:[.08,.035,.02],upright:.12,rim:.32,rimTint:[1.05,.93,.76],shadowSoft:3,aoTint:[.55,.68,.9],haze:.16,hazeColor:[.88,.94,1],hazeFrom:1.8,hazeTo:9,bloom:.16,bloomFrom:.88,glare:.15,glareTint:[1,.86,.6],darks:[.92,.99,1.06],contrast:.2,saturation:1.08,focus:.1,focusFrom:3,focusTo:10},polarnight:{...Do,sun:.52,sunAt:[-6.4,9,5.4],sunTint:[1.12,1.12,1.04],sky:[.86,.96,.98],ground:[.84,.86,1],shade:[.24,.32,.52],rich:.3,blush:[.03,.02,.03],rim:.44,rimTint:[.84,.94,1.3],sheen:.09,aoTint:[.52,.54,.84],glare:0,haze:0,focus:.08,bloom:.36,bloomFrom:.62,contrast:.2,saturation:.98,darks:[.92,.98,1.06],brights:[1.03,1.02,.99],vignette:.16,vignetteTint:[.42,.42,.78]},film:{...Do,sun:.58,sunAt:[6.4,8.6,5],sunTint:[1.03,.97,.89],sky:[.89,.97,1.11],ground:[1,.95,.97],shade:[.27,.28,.5],shadowSoft:3.2},wall:{...Do,haze:0,focus:0,glare:0,bloom:.3,bloomFrom:.64,contrast:.16,saturation:1.06,ao:.95,aoTint:[.6,.48,.62],darks:[.97,.96,1.05],brights:[1.02,1,.97],vignette:.13,vignetteTint:[.6,.42,.62]},globe:{...Do,haze:0,focus:0,glare:0,bloom:.16,bloomFrom:.86,contrast:.12,saturation:1.05,aoTint:[.6,.62,.84],vignette:.1,vignetteTint:[.72,.64,1],vignetteRich:0},snownight:{...Do,sun:.5,sunAt:[-6,10,6.5],glare:0,haze:0,focus:.1,sunTint:[.94,.98,1.16],sky:[.66,.72,1.06],ground:[.74,.62,.92],shade:[.2,.2,.5],blush:[.03,.01,.05],rim:.34,rimTint:[.86,.92,1.25],sheen:.08,bloom:.5,bloomFrom:.8,contrast:.14,saturation:1.1,darks:[.95,.95,1.08],brights:[1.02,1,1],vignette:.1,vignetteTint:[.42,.4,.75],shadowMap:2048}},ko=e=>Oo[e];for(let e of Object.values(Oo))_a(e);var Ao;function jo(e){let t=Oo[ha(e)],n=e.userData.airTo;if(!n||n.k<=0)return t;let r=Oo[n.style];if(n.k>=1)return r;if(Ao?.a!==t||Ao.b!==r||Ao.k!==n.k){let e=(e,t)=>e+(t-e)*n.k,i=Object.fromEntries(Object.entries(t).map(([t,n])=>{let i=r[t];return[t,Array.isArray(n)?n.map((t,n)=>e(t,i[n])):e(n,i)]}));Ao={a:t,b:r,k:n.k,look:i}}return Ao.look}var Mo=e=>e.toFixed(4),No=e=>`vec3(${e.map(Mo).join(`, `)})`;function Po(e){return`
varying vec3 vViewPosition;

struct ToonMaterial {
  vec3 diffuseColor;
};

// How much of the sun reaches this pixel past what stands in its way (shadows.ts): 1 in the open, 0 in a shadow.
float goldSun = 1.0;

// Which way is up, in view space.
vec3 goldUp() {
  return normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
}

// A light multiplier that deepens a color in its own hue: 1 for white and greys, toward the color's chroma for the rest.
vec3 goldRich( vec3 c, float k ) {
  float top = max( max( c.r, c.g ), max( c.b, 1e-3 ) );
  return mix( vec3( 1.0 ), c / top, k );
}

void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
  float dotNL = dot( geometryNormal, directLight.direction );
  #if NUM_DIR_LIGHTS > 0 && ( NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
    // A fire, a lantern, a flashlight: its own color, wrapped softly round the shape, and none of the sun's shade
    // (which would lift the dark side of everything in its reach).
    if ( any( notEqual( directLight.direction, directionalLights[ 0 ].direction ) ) ) {
      reflectedLight.directDiffuse += smoothstep( -0.35, 0.75, dotNL ) * directLight.color * BRDF_Lambert( material.diffuseColor );
      return;
    }
  #endif
  // A shape's own shaded side and a shadow cast on it are one shade: the darker of the two, never both.
  float form = smoothstep( ${Mo(e.edge[0])}, ${Mo(e.edge[1])}, dotNL );
  float lit = min( form, mix( 1.0, goldSun, ${Mo(e.shadow)} ) );
  vec3 light = mix( ${No(e.shade)} * goldRich( material.diffuseColor, ${Mo(e.rich)} ), ${No(e.sunTint)}, lit );
  // Light through soft vinyl: a warm band where the light turns to shade, and along a shadow's edge.
  light += 4.0 * lit * ( 1.0 - lit ) * ${No(e.blush)};
  reflectedLight.directDiffuse += light * directLight.color * BRDF_Lambert( material.diffuseColor );

  // A broad, faint satin sheen (no glossy spot).
  vec3 halfDir = normalize( directLight.direction + geometryViewDir );
  float sheen = pow( saturate( dot( geometryNormal, halfDir ) ), ${Mo(e.sheenPower)} ) * lit;
  reflectedLight.directDiffuse += sheen * ${Mo(e.sheen)} * directLight.color * RECIPROCAL_PI;

  // A soft light along the edges the sun reaches (never on floors: they'd glow under a low camera).
  float rim = pow( 1.0 - saturate( dot( geometryNormal, geometryViewDir ) ), ${Mo(e.rimPower)} );
  rim *= 1.0 - smoothstep( 0.35, 0.85, dot( geometryNormal, goldUp() ) );
  rim *= lit * saturate( dotNL * 0.6 + 0.6 );
  reflectedLight.directDiffuse += rim * ${Mo(e.rim)} * ${No(e.rimTint)} * mix( material.diffuseColor, vec3( 1.0 ), 0.35 ) * directLight.color * RECIPROCAL_PI;
}

void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
  float up = dot( geometryNormal, goldUp() );
  vec3 hemi = mix( ${No(e.ground)} * goldRich( material.diffuseColor, ${Mo(e.rich*.5)} ), ${No(e.sky)}, up * 0.5 + 0.5 );
  hemi *= mix( 1.0 - ${Mo(e.upright)}, 1.0, smoothstep( 0.2, 0.85, up ) );
  reflectedLight.indirectDiffuse += irradiance * hemi * BRDF_Lambert( material.diffuseColor );
}

#define RE_Direct RE_Direct_Toon
#define RE_IndirectDiffuse RE_IndirectDiffuse_Toon
`}var Fo=qt.lights_fragment_begin.replace(`directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap`,`goldSun = ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap`),Io=new Map;function Lo(e,t){if(!(e instanceof ct)||e.userData.ownLighting)return;let n=Io.get(t);if(!n){let e=Po(Oo[t]);n=t=>{t.fragmentShader=t.fragmentShader.replace(`#include <lights_toon_pars_fragment>`,e).replace(`#include <lights_fragment_begin>`,Fo)},Io.set(t,n)}ja(e,t,n)}var Ro=()=>vt.clone(Z.lights),zo={vertexPars:``,vertex:e=>``,fragmentPars:`
vec3 sunShadowed( vec3 color ) {
  return color;
}
`};function Bo(e){return{vertexPars:`
#include <common>
#include <shadowmap_pars_vertex>
`,vertex:e=>`
{
  vec4 worldPosition = ${e};
  vec3 transformedNormal = normalMatrix * normal;
#include <shadowmap_vertex>
}
`,fragmentPars:`
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
vec3 sunShadowed( vec3 color ) {
  #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
    DirectionalLightShadow s = directionalLightShadows[ 0 ];
    float sun = receiveShadow ? getShadow( directionalShadowMap[ 0 ], s.shadowMapSize, s.shadowIntensity, s.shadowBias, s.shadowRadius, vDirectionalShadowCoord[ 0 ] ) : 1.0;
    // Wide oceans extend far past the moving shadow map. Feather its edges.
    vec2 uv = vDirectionalShadowCoord[0].xy / vDirectionalShadowCoord[0].w;
    vec2 edge = min(uv, 1.0 - uv);
    sun = mix(1.0, sun, smoothstep(0.0, 0.08, min(edge.x, edge.y)));
    float top = max( max( color.r, color.g ), max( color.b, 1e-3 ) );
    vec3 dark = mix( vec3( 1.0 ), color / top, ${Mo(e.rich)} ) * ${No(e.shade)} * ${Mo(e.sun)} + ${Mo(1-e.sun)};
    float lit = mix( 1.0, sun, ${Mo(e.shadow)} );
    return color * ( mix( dark, vec3( 1.0 ), lit ) + 4.0 * lit * ( 1.0 - lit ) * ${No(e.blush)} * ${Mo(e.sun)} );
  #else
    return color;
  #endif
}
`}}var Vo=e=>Bo(Oo[e]),Ho=Vo(`sunny`),Uo=new WeakMap,Wo=0,Go=!1;function Ko(){if(Go)return;Go=!0;let e=W.prototype.add;W.prototype.add=function(...t){return Wo++,e.apply(this,t)}}var qo=new _t,Jo=new It,Yo=new It,Xo=new F,Zo=new F,Qo=new F(0,1,0),$o=new F,es=new F,ts=new F;function ns(e,t){if(typeof t==`boolean`)return t;let n=Array.isArray(e.material)?e.material[0]:e.material;return!!n&&n.isMeshToonMaterial===!0&&!n.transparent&&n.depthWrite&&n.side!==1&&n.visible&&n.opacity>=1}function rs(e,t,n,r){n.sun=null,n.box.makeEmpty();let i=(e,a,o)=>{let s=a&&e.visible,c=typeof e.userData.castShadow==`boolean`?e.userData.castShadow:o,l=e;l.isDirectionalLight&&s&&!n.sun&&l.layers.test(t.layers)&&(n.sun=l);let u=e;if(u.isMesh){if(Array.isArray(u.material))for(let e of u.material)Lo(e,r);else Lo(u.material,r);if(u.userData.blobShadow&&u.layers.disableAll(),u.castShadow=ns(u,c),u.receiveShadow=u.userData.receiveShadow!==!1,u.castShadow&&s&&u.geometry){let e=u;e.isInstancedMesh?(e.boundingSphere||e.computeBoundingSphere(),e.boundingSphere&&qo.copy(e.boundingSphere)):(u.geometry.boundingSphere||u.geometry.computeBoundingSphere(),qo.copy(u.geometry.boundingSphere)),qo.applyMatrix4(u.matrixWorld),Number.isFinite(qo.radius)&&qo.radius>0&&qo.radius<4e3&&(n.box.expandByPoint($o.copy(qo.center).addScalar(qo.radius)),n.box.expandByPoint($o.copy(qo.center).addScalar(-qo.radius)))}}for(let t of e.children)i(t,s,c)};i(e,!0,void 0)}var is={focus:10,toward:new F(.69,.69,.22)};function as(e,t,n){let r=ma(t);if(!r)return;let i=ko(r);Ko();let a=Uo.get(t);a||Uo.set(t,a={sun:null,box:new dt,revision:-1,stamp:-1,frame:0,n:0,layers:0});let o=e.info.render.frame;(a.revision!==Aa||a.layers!==n.layers.mask||a.stamp!==Wo&&o-a.frame>=10||o-a.frame>=45)&&(t.updateMatrixWorld(),rs(t,n,a,r),a.layers=n.layers.mask,a.revision=Aa,a.stamp=Wo,a.frame=o);let s=a.sun,c=n;if(!s||!c.isPerspectiveCamera||a.box.isEmpty())return;let l=s.shadow;s.castShadow||(s.castShadow=!0,l.mapSize.set(i.shadowMap,i.shadowMap)),l.radius=i.shadowSoft,l.intensity=1,s.updateMatrixWorld(),s.target.updateMatrixWorld(),Xo.setFromMatrixPosition(s.matrixWorld),Zo.setFromMatrixPosition(s.target.matrixWorld),Jo.lookAt(Xo,Zo,Qo).setPosition(Xo),is.toward.subVectors(Xo,Zo).normalize(),Yo.copy(Jo).invert(),c.updateMatrixWorld(),Xo.setFromMatrixPosition(c.matrixWorld);let u=Math.max(2,Xo.distanceTo(Zo));is.focus=u;let d=Math.min(c.far,u*2.4),f=Math.tan(c.fov*Math.PI/360),p=f*f*(1+c.aspect*c.aspect),m=Math.min(d,d*(1+p)/2),h=Math.sqrt((d-m)*(d-m)+d*d*p);c.getWorldDirection(es),$o.copy(Xo).addScaledVector(es,m).applyMatrix4(Yo);let g=$o.x-h,_=$o.x+h,v=$o.y-h,y=$o.y+h,b=$o.z+h,x=$o.z-h,S=1/0,C=-1/0,w=1/0,T=-1/0,E=1/0,D=-1/0;for(let e=0;e<8;e++)ts.set(e&1?a.box.max.x:a.box.min.x,e&2?a.box.max.y:a.box.min.y,e&4?a.box.max.z:a.box.min.z).applyMatrix4(Yo),S=Math.min(S,ts.x),C=Math.max(C,ts.x),w=Math.min(w,ts.y),T=Math.max(T,ts.y),E=Math.min(E,ts.z),D=Math.max(D,ts.z);g=Math.max(g,S),_=Math.min(_,C),v=Math.max(v,w),y=Math.min(y,T);let O=t.userData.sunReach;if(O&&($o.copy(O.at).applyMatrix4(Yo),g=Math.max(g,$o.x-O.r),_=Math.min(_,$o.x+O.r),v=Math.max(v,$o.y-O.r),y=Math.min(y,$o.y+O.r),x=Math.max(x,$o.z-O.r*1.5)),_<=g||y<=v)return;b=O?Math.min(D,$o.z+O.r*1.5):Math.max(b,D),x=Math.max(x,E);let k=Math.max(_-g,y-v)*1.04,A=1.1**Math.ceil(Math.log(k)/Math.log(1.1)),j=A/i.shadowMap,M=Math.round((g+_)/2/j)*j,N=Math.round((v+y)/2/j)*j,P=l.camera;P.left=M-A/2,P.right=M+A/2,P.bottom=N-A/2,P.top=N+A/2,P.near=-b-2,P.far=-x+2,P.updateProjectionMatrix();let F=P.far-P.near;l.normalBias=j*(1.2+i.shadowSoft*.5),l.bias=-(j*1.5+.01)/F;let I=Math.max(1,Math.round(i.shadowEvery));l.autoUpdate=I===1,I>1&&a.n++%I===0&&(l.needsUpdate=!0)}var os=`
uniform sampler2D tDepth;
uniform vec2 uUnproject;
uniform float uBg;
uniform vec4 uBounds;

// Distance from the eye (view-space depth) at a pixel of the full-size buffer; < 0 for the cleared background.
float eyeZ( vec2 px ) {
  // (The texel under the point: rounding the same way for every sample keeps opposite pairs symmetric.)
  px = floor( clamp( px, uBounds.xy, uBounds.zw ) );
  float d = texelFetch( tDepth, ivec2( px ), 0 ).r;
  if ( d == uBg ) return -1.0;
  return 1.0 / ( uUnproject.x * d + uUnproject.y );
}
`,ss=`
void main() {
  gl_Position = vec4( position.xy, 0.0, 1.0 );
}
`,cs=`
${os}
uniform float uRadius;
uniform float uScale;
uniform float uRange;
uniform float uHeight;

void main() {
  vec2 px = floor( gl_FragCoord.xy ) * 2.0 + 0.5;
  float z = eyeZ( px );
  if ( z <= 0.0 ) {
    gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
    return;
  }
  // Pairs of samples on a spiral, turned per pixel (the way up smooths the grain). Pairs opposite each other cancel on
  // any flat surface (1/z is linear across a plane on screen), so floors and walls don't shade themselves.
  float spin = 6.2831853 * fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) );
  float r = uRadius * uHeight;
  float sum = 0.0;
  for ( int i = 0; i < 6; i++ ) {
    float t = ( float( i ) + 0.5 ) / 6.0;
    float a = spin + float( i ) * 2.3999632;
    vec2 o = vec2( cos( a ), sin( a ) ) * r * sqrt( t );
    for ( int s = -1; s <= 1; s += 2 ) {
      float zs = eyeZ( px + float( s ) * o );
      // How much nearer the sample is, in sample-circle sizes (> 0: it's in front).
      float d = zs > 0.0 ? ( z / zs - 1.0 ) / uScale : -1.0;
      // Only what's close in front shades: something standing well in front leaves no halo.
      float w = 1.0 - smoothstep( 1.0, uRange, abs( d ) );
      sum += clamp( d, -1.0, 1.0 ) * w;
    }
  }
  gl_FragColor = vec4( max( sum / 12.0, 0.0 ), 0.0, 0.0, 1.0 );
}
`,ls=`
${os}
uniform sampler2D tColor;
uniform vec2 uTexel;
uniform vec3 uFocus;

void main() {
  vec2 at = floor( gl_FragCoord.xy ) * 4.0 + 2.0;
  vec3 c = vec3( 0.0 );
  float wsum = 0.0;
  for ( int y = -1; y <= 1; y += 2 ) {
    for ( int x = -1; x <= 1; x += 2 ) {
      vec2 p = at + vec2( x, y );
      float w = 0.02;
      if ( uFocus.z > 0.0 ) {
        float z = eyeZ( p );
        w += z > 0.0 ? smoothstep( uFocus.x, uFocus.y, z ) : 1.0;
      }
      c += texture2D( tColor, p * uTexel ).rgb * w;
      wsum += w;
    }
  }
  gl_FragColor = vec4( c / wsum, 1.0 );
}
`,us=`
uniform sampler2D tSrc;
uniform vec2 uTexel;
uniform float uFrom;

void main() {
  vec2 uv = gl_FragCoord.xy * 2.0 * uTexel;
  vec3 c = texture2D( tSrc, uv ).rgb * 4.0;
  for ( int y = -1; y <= 1; y += 2 ) for ( int x = -1; x <= 1; x += 2 ) c += texture2D( tSrc, uv + vec2( x, y ) * uTexel ).rgb;
  c /= 8.0;
  // (Bright, not just colorful: a white wall glows, a strong pink doesn't.)
  float bright = dot( c, vec3( 0.299, 0.587, 0.114 ) ) * 0.7 + min( c.r, min( c.g, c.b ) ) * 0.3;
  gl_FragColor = vec4( c * smoothstep( uFrom, 1.0, bright ), 1.0 );
}
`,ds=`
uniform sampler2D tSrc;
uniform sampler2D tAdd;
uniform vec2 uTexel;
uniform vec2 uAddTexel;

void main() {
  vec2 uv = gl_FragCoord.xy * uAddTexel;
  vec3 c = vec3( 0.0 );
  for ( int y = -1; y <= 1; y += 2 ) for ( int x = -1; x <= 1; x += 2 ) c += texture2D( tSrc, uv + vec2( x, y ) * uTexel ).rgb;
  gl_FragColor = vec4( c * 0.25 * 0.6 + texture2D( tAdd, uv ).rgb * 0.4, 1.0 );
}
`,fs=`
${os}
uniform sampler2D tColor;
uniform sampler2D tAO;
uniform sampler2D tGlow;
uniform sampler2D tSoft;
uniform vec2 uSoftTexel;
uniform vec3 uFocus;
uniform vec2 uAOSize;
uniform vec2 uSize;
uniform float uAO;
uniform vec3 uAOTint;
uniform float uAORich;
uniform float uGlow;
uniform float uSaturation;
uniform float uContrast;
uniform vec3 uDarks;
uniform vec3 uBrights;
uniform float uHaze;
uniform vec3 uHazeColor;
uniform vec2 uHazeSpan;
uniform vec2 uFogSpan;
uniform vec3 uGlare;
uniform vec2 uSunAt;
uniform float uVignette;
uniform vec3 uVignetteTint;
uniform float uVignetteRich;
uniform int uDebug;
uniform bool uSmooth;

// Smoothed edges, when the world was drawn with one sample per pixel: where the picture steps (an edge), blend along
// it (FXAA, Timothy Lottes' short version).
float edgeTone( vec3 c ) { return dot( c, vec3( 0.35, 0.5, 0.15 ) ) + 0.25 * abs( c.r - c.b ); }
vec3 smoothed( vec2 px ) {
  vec2 inv = 1.0 / uSize;
  vec2 uv = px * inv;
  vec3 m = texture2D( tColor, uv ).rgb;
  float nw = edgeTone( texture2D( tColor, uv + vec2( -1.0, -1.0 ) * inv ).rgb );
  float ne = edgeTone( texture2D( tColor, uv + vec2( 1.0, -1.0 ) * inv ).rgb );
  float sw = edgeTone( texture2D( tColor, uv + vec2( -1.0, 1.0 ) * inv ).rgb );
  float se = edgeTone( texture2D( tColor, uv + vec2( 1.0, 1.0 ) * inv ).rgb );
  float mid = edgeTone( m );
  float lo = min( mid, min( min( nw, ne ), min( sw, se ) ) );
  float hi = max( mid, max( max( nw, ne ), max( sw, se ) ) );
  if ( hi - lo < max( 0.02, hi * 0.06 ) ) return m;
  vec2 dir = vec2( -( ( nw + ne ) - ( sw + se ) ), ( nw + sw ) - ( ne + se ) );
  float least = max( ( nw + ne + sw + se ) * 0.03125, 0.0078125 );
  dir = clamp( dir / ( min( abs( dir.x ), abs( dir.y ) ) + least ), -8.0, 8.0 ) * inv;
  vec3 a = 0.5 * ( texture2D( tColor, uv + dir * ( 1.0 / 3.0 - 0.5 ) ).rgb + texture2D( tColor, uv + dir * ( 2.0 / 3.0 - 0.5 ) ).rgb );
  vec3 b = a * 0.5 + 0.25 * ( texture2D( tColor, uv - dir * 0.5 ).rgb + texture2D( tColor, uv + dir * 0.5 ).rgb );
  float tone = edgeTone( b );
  return tone < lo || tone > hi ? a : b;
}

void main() {
  vec2 px = floor( gl_FragCoord.xy ) + 0.5;
  vec3 c = uSmooth ? smoothed( px ) : texelFetch( tColor, ivec2( px ), 0 ).rgb;
  float z = eyeZ( px );
  float k = 0.0;
  vec2 uv = gl_FragCoord.xy / uSize;
  // How near the sun's side of the picture this is (it warms the air there, and glows over all of it below).
  float sunny = 1.0 - smoothstep( 0.0, 1.05, length( ( uv - uSunAt ) * vec2( 1.0, 0.85 ) ) );
  sunny *= sunny;
  // Soft focus: far things (and the sky) take the small soft copy of the frame.
  if ( uFocus.z > 0.0 ) {
    float far = uFocus.z * ( z > 0.0 ? smoothstep( uFocus.x, uFocus.y, z ) : 1.0 );
    if ( far > 0.003 ) {
      vec3 soft = texture2D( tSoft, uv ).rgb * 2.0;
      for ( int y = -1; y <= 1; y += 2 ) for ( int x = -1; x <= 1; x += 2 ) soft += texture2D( tSoft, uv + vec2( x, y ) * uSoftTexel * 1.3 ).rgb;
      c = mix( c, soft / 6.0, far );
    }
  }
  if ( z > 0.0 ) {
    // The half-size shade under this pixel and its three neighbors, skipping those at another depth, so it doesn't
    // bleed across a silhouette.
    vec2 hp = px * 0.5 - 0.5;
    vec2 base = floor( hp );
    vec2 fr = hp - base;
    float ao = 0.0;
    float wsum = 0.0;
    for ( int y = 0; y <= 1; y++ ) {
      for ( int x = 0; x <= 1; x++ ) {
        vec2 q = clamp( base + vec2( x, y ), vec2( 0.0 ), uAOSize - 1.0 );
        float zq = eyeZ( q * 2.0 + 0.5 );
        float w = zq > 0.0 ? exp( -abs( zq / z - 1.0 ) * 60.0 ) : 0.0;
        w *= ( x == 0 ? 1.0 - fr.x : fr.x ) * ( y == 0 ? 1.0 - fr.y : fr.y ) + 0.05;
        ao += texelFetch( tAO, ivec2( q ), 0 ).r * w;
        wsum += w;
      }
    }
    k = clamp( ao / max( wsum, 1e-4 ) * uAO, 0.0, 1.0 );
    // (What the fog has hidden takes no shade: it would come back as specks on the white.)
    if ( uFogSpan.y > 0.0 ) k *= 1.0 - smoothstep( uFogSpan.x, uFogSpan.y, z );
    // The shade deepens toward the color's own hue (green toward teal, pink toward rose).
    float top = max( max( c.r, c.g ), max( c.b, 1e-3 ) );
    c *= mix( vec3( 1.0 ), uAOTint * mix( vec3( 1.0 ), c / top, uAORich ), k );
    // Air between the camera and far things.
    c = mix( c, min( uHazeColor + uGlare * sunny, vec3( 1.0 ) ), uHaze * smoothstep( uHazeSpan.x, uHazeSpan.y, z ) );
  }
  if ( uDebug == 1 ) {
    gl_FragColor = vec4( vec3( 1.0 - k ), 1.0 );
    return;
  }
  // Glow, laid on like light (never past white).
  vec3 glow = texture2D( tGlow, uv ).rgb * uGlow;
  if ( uDebug == 2 ) {
    gl_FragColor = vec4( glow, 1.0 );
    return;
  }
  c = 1.0 - ( 1.0 - c ) * ( 1.0 - glow );
  // Color: richness, then contrast (an S curve: darks a little deeper, brights a little brighter, the ends held).
  float luma = dot( c, vec3( 0.299, 0.587, 0.114 ) );
  c = mix( vec3( luma ), c, uSaturation );
  c = clamp( c, 0.0, 1.0 );
  c = mix( c, c * c * ( 3.0 - 2.0 * c ), uContrast );
  c *= mix( uDarks, uBrights, smoothstep( 0.0, 1.0, luma ) );
  // The sun's own glow.
  c = 1.0 - ( 1.0 - c ) * ( 1.0 - uGlare * sunny );
  // Darker corners, deeper in each color's own hue (the edge of a lamp's pool of light).
  vec2 v = ( uv - 0.5 ) * vec2( 1.0, uSize.y / uSize.x * 1.3 );
  float vtop = max( max( c.r, c.g ), max( c.b, 1e-3 ) );
  c *= mix( vec3( 1.0 ), uVignetteTint * mix( vec3( 1.0 ), c / vtop, uVignetteRich ), uVignette * smoothstep( 0.3, 0.8, length( v ) ) );
  gl_FragColor = vec4( c, 1.0 );
}
`;function ps(e,t,n,r){let i=xt(`aa`),a=i!==`fxaa`,o=new R(1,1,{samples:a?4:0,depthBuffer:!0});o.depthTexture=new Ee(1,1,Fe),o.isXRRenderTarget=!0;let s=()=>new R(1,1,{depthBuffer:!1,minFilter:mt,magFilter:mt}),c=new R(1,1,{depthBuffer:!1}),l=s(),u=s(),d=s(),f=s(),p={tDepth:{value:o.depthTexture},uUnproject:{value:new J},uBg:{value:+!t},uBounds:{value:new Ft}},m=(e,t)=>new Ue({vertexShader:ss,fragmentShader:e,uniforms:t,depthTest:!1,depthWrite:!1}),h=m(cs,{...p,uRadius:{value:0},uScale:{value:.05},uRange:{value:2},uHeight:{value:1}}),g={value:new F},_=m(ls,{...p,tColor:{value:o.texture},uTexel:{value:new J},uFocus:g}),v=m(us,{tSrc:{value:l.texture},uTexel:{value:new J},uFrom:{value:0}}),y=m(ds,{tSrc:{value:d.texture},tAdd:{value:u.texture},uTexel:{value:new J},uAddTexel:{value:new J}}),b=m(fs,{...p,tColor:{value:o.texture},tAO:{value:c.texture},tGlow:{value:f.texture},tSoft:{value:l.texture},uSoftTexel:{value:new J},uFocus:g,uAOSize:{value:new J},uSize:{value:new J},uAO:{value:0},uAOTint:{value:[1,1,1]},uAORich:{value:0},uGlow:{value:0},uSaturation:{value:1},uContrast:{value:0},uDarks:{value:[1,1,1]},uBrights:{value:[1,1,1]},uHaze:{value:0},uHazeColor:{value:[1,1,1]},uHazeSpan:{value:new J},uFogSpan:{value:new J},uGlare:{value:new F},uSunAt:{value:new J(1.04,1.08)},uVignette:{value:0},uVignetteTint:{value:[1,1,1]},uVignetteRich:{value:0},uDebug:{value:0},uSmooth:{value:!a}});o.texture.minFilter=o.texture.magFilter=mt;let x=new Pe(new Ie(2,2));x.frustumCulled=!1;let S=new de;S.add(x);let C=new Ut,w=null;function T(e){if(e===w)return;w=e,h.uniforms.uRadius.value=e.aoRadius,h.uniforms.uRange.value=e.aoRange;let t=b.uniforms;t.uAO.value=e.ao,t.uAOTint.value=e.aoTint,t.uAORich.value=e.aoRich,t.uSaturation.value=e.saturation,t.uContrast.value=e.contrast,t.uDarks.value=e.darks,t.uBrights.value=e.brights,t.uHaze.value=e.haze,t.uHazeColor.value=e.hazeColor,t.uVignette.value=e.vignette,t.uVignetteTint.value=e.vignetteTint,t.uVignetteRich.value=e.vignetteRich,t.uDebug.value=e.debug}let E=new J,D=new Ft,O=new Ft,k=new F,A=!1;function j(t,n){(o.width!==t||o.height!==n||A)&&(A=!1,o.dispose(),o.samples=a?4:0,o.texture.colorSpace=``,o.setSize(t,n),e.initRenderTarget(o),o.texture.colorSpace=pe,c.setSize(Math.ceil(t/2),Math.ceil(n/2)),l.setSize(Math.ceil(t/4),Math.ceil(n/4)),u.setSize(Math.ceil(l.width/2),Math.ceil(l.height/2)),f.setSize(u.width,u.height),d.setSize(Math.ceil(u.width/2),Math.ceil(u.height/2)),b.uniforms.uAOSize.value.set(c.width,c.height),b.uniforms.uSize.value.set(t,n),b.uniforms.uSoftTexel.value.set(1/l.width,1/l.height))}let M=(t,r)=>{x.material=t,e.setRenderTarget(r),n(S,C)};return{drawFrame:(i,a)=>{let s=a;if(e.getRenderTarget()!==null||!s.isPerspectiveCamera||!i.isScene)return n(i,a);let m=r(i);T(m),ma(i)?as(e,i,a):Fa(i,a),k.copy(is.toward).transformDirection(s.matrixWorldInverse);let x=Math.max(-1,Math.min(1,k.x/.5));b.uniforms.uSunAt.value.set(.5+.54*x,1.08),b.uniforms.uGlare.value.set(...m.glareTint).multiplyScalar(m.glare*(1-Math.max(0,Math.min(1,(k.z-.35)/.65))*.7));let S=e.getPixelRatio();e.getDrawingBufferSize(E),j(E.x,E.y),e.getViewport(D).multiplyScalar(S).floor(),e.getScissor(O).multiplyScalar(S).floor();let C=e.getScissorTest();o.viewport.copy(D),o.scissor.copy(O),o.scissorTest=C,e.info.reset(),e.info.autoReset=!1;try{e.setRenderTarget(o),n(i,a)}catch(t){throw e.info.autoReset=!0,t}let w=s.projectionMatrix.elements,{11:A,15:N}=s.projectionMatrixInverse.elements;t?p.uUnproject.value.set(A,N):p.uUnproject.value.set(2*A,N-A);let P=p.uBounds.value;P.set(D.x,D.y,D.x+D.z-1,D.y+D.w-1),C&&(P.x=Math.max(P.x,O.x),P.y=Math.max(P.y,O.y),P.z=Math.min(P.z,O.x+O.z-1),P.w=Math.min(P.w,O.y+O.w-1)),h.uniforms.uHeight.value=D.w,h.uniforms.uScale.value=2*m.aoRadius/w[5];let F=s.userData.focus??is.focus;b.uniforms.uHazeSpan.value.set(F*m.hazeFrom,F*m.hazeTo);let I=i.fog;I&&`far`in I&&i.userData.fogHidesShade?b.uniforms.uFogSpan.value.set(I.near,I.far):b.uniforms.uFogSpan.value.set(0,0);let L=P.x<=0&&P.y<=0&&P.z>=E.x-1&&P.w>=E.y-1,R=L&&m.bloom>0,ee=L&&m.focus>0;b.uniforms.uGlow.value=R?m.bloom:0,g.value.set(F*m.focusFrom,F*m.focusTo,ee?m.focus:0);try{m.ao>0&&M(h,c),(R||ee)&&(e.setScissorTest(!1),_.uniforms.uTexel.value.set(1/E.x,1/E.y),M(_,l),R&&(v.uniforms.tSrc.value=l.texture,v.uniforms.uTexel.value.set(1/l.width,1/l.height),v.uniforms.uFrom.value=m.bloomFrom,M(v,u),v.uniforms.tSrc.value=u.texture,v.uniforms.uTexel.value.set(1/u.width,1/u.height),v.uniforms.uFrom.value=0,M(v,d),y.uniforms.uTexel.value.set(1/d.width,1/d.height),y.uniforms.uAddTexel.value.set(1/f.width,1/f.height),M(y,f)),e.setScissorTest(C)),M(b,null)}finally{e.info.autoReset=!0}},multisample(e){return i===`msaa`||i===`fxaa`||e===a||(a=e,b.uniforms.uSmooth.value=!e,A=!0),a},dispose(){o.depthTexture?.dispose();for(let e of[o,c,l,u,d,f])e.dispose();for(let e of[h,_,v,y,b])e.dispose();x.geometry.dispose()}}}var ms=.008,hs=`
uniform sampler2D tDepth;
uniform vec2 uUnproject;
uniform float uBg;
uniform vec4 uBounds;

// Distance from the eye (view-space depth) at a pixel of the full-size buffer; < 0 for the cleared background.
float softZ( vec2 px ) {
  // (The texel under the point, and its center: rounding the same way for every sample keeps pairs symmetric.)
  px = floor( clamp( px, uBounds.xy, uBounds.zw ) ) + 0.5;
  float d = texelFetch( tDepth, ivec2( px ), 0 ).r;
  if ( d == uBg ) return -1.0;
  return 1.0 / ( uUnproject.x * d + uUnproject.y );
}
`,gs=`
void main() {
  gl_Position = vec4( position.xy, 0.0, 1.0 );
}
`,_s=`
${hs}
uniform float uRadius;
uniform float uHeight;
uniform float uScale;

void main() {
  vec2 px = floor( gl_FragCoord.xy ) * 2.0 + 0.5;
  float z = softZ( px );
  if ( z <= 0.0 ) {
    gl_FragColor = vec4( 0.0 );
    return;
  }
  // Pairs of samples on a spiral, turned per pixel (the blur on the way up smooths the grain). Pairs opposite each other
  // cancel on any flat surface (1/z is linear across a plane on screen), so floors and walls don't shade themselves.
  float spin = 6.2831853 * fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) );
  float r = uRadius * uHeight;
  float sum = 0.0;
  for ( int i = 0; i < 8; i++ ) {
    float t = ( float( i ) + 0.5 ) / 8.0;
    float a = spin + float( i ) * 2.3999632;
    vec2 o = vec2( cos( a ), sin( a ) ) * r * sqrt( t );
    for ( int s = -1; s <= 1; s += 2 ) {
      float zs = softZ( px + float( s ) * o );
      // How much nearer the sample is, as a share of the distance (> 0: it's in front).
      float d = zs > 0.0 ? ( z / zs - 1.0 ) / uScale : -1.0;
      // Something far in front (a character against the distant hills) contributes nothing.
      float w = 1.0 - smoothstep( 0.6, 2.15, abs( d ) );
      sum += clamp( d, -1.0, 1.0 ) * w;
    }
  }
  sum /= 16.0;
  gl_FragColor = vec4( max( sum, 0.0 ), z, 0.0, 1.0 );
}
`,vs=`
${hs}
uniform sampler2D tColor;
uniform sampler2D tAO;
uniform vec4 uAOBounds;
uniform vec2 uTexel;
uniform bool uSmooth;

vec3 colorAt( vec2 px ) {
  return texture2D( tColor, clamp( px, uBounds.xy + 0.5, uBounds.zw + 0.5 ) * uTexel ).rgb;
}
// How bright a color looks, plus some of its hue, so pink on green of the same brightness still counts as an edge.
float edgeTone( vec3 c ) {
  return dot( c, vec3( 0.35, 0.5, 0.15 ) ) + 0.25 * abs( c.r - c.b );
}
float toneAt( vec2 px ) {
  return edgeTone( colorAt( px ) );
}
// FXAA 3.11 (Timothy Lottes' quality version): find which way the edge runs, walk along it both ways to its ends, and
// shift the pixel toward the edge by how far along the stair step it sits. Long, nearly level edges come out as even
// ramps instead of steps.
vec3 smoothed( vec2 px ) {
  vec3 m = texelFetch( tColor, ivec2( px ), 0 ).rgb;
  float mid = edgeTone( m );
  float n = toneAt( px + vec2( 0.0, -1.0 ) );
  float s = toneAt( px + vec2( 0.0, 1.0 ) );
  float w = toneAt( px + vec2( -1.0, 0.0 ) );
  float e = toneAt( px + vec2( 1.0, 0.0 ) );
  float hi = max( mid, max( max( n, s ), max( w, e ) ) );
  float lo = min( mid, min( min( n, s ), min( w, e ) ) );
  float range = hi - lo;
  if ( range < max( 0.0312, hi * 0.125 ) ) return m;
  float nw = toneAt( px + vec2( -1.0, -1.0 ) );
  float ne = toneAt( px + vec2( 1.0, -1.0 ) );
  float sw = toneAt( px + vec2( -1.0, 1.0 ) );
  float se = toneAt( px + vec2( 1.0, 1.0 ) );
  float level = abs( nw + sw - 2.0 * w ) + 2.0 * abs( n + s - 2.0 * mid ) + abs( ne + se - 2.0 * e );
  float upright = abs( nw + ne - 2.0 * n ) + 2.0 * abs( w + e - 2.0 * mid ) + abs( sw + se - 2.0 * s );
  bool flat_ = level >= upright;
  // The two neighbors across the edge, and which of them the edge lies toward.
  float a = flat_ ? n : w;
  float b = flat_ ? s : e;
  float ga = abs( a - mid );
  float gb = abs( b - mid );
  bool first = ga >= gb;
  float side = first ? -1.0 : 1.0;
  float gradient = 0.25 * max( ga, gb );
  float pairTone = 0.5 * ( ( first ? a : b ) + mid );
  bool below = mid < pairTone;
  vec2 across = flat_ ? vec2( 0.0, side ) : vec2( side, 0.0 );
  vec2 along = flat_ ? vec2( 1.0, 0.0 ) : vec2( 0.0, 1.0 );
  // Walk the line between the two rows (the bilinear read averages them) until the tone leaves the edge's.
  vec2 start = px + across * 0.5;
  float dn = 0.0;
  float dp = 0.0;
  float en = 0.0;
  float ep = 0.0;
  bool doneN = false;
  bool doneP = false;
  for ( int i = 0; i < 8; i++ ) {
    float stepBy = i < 1 ? 1.0 : i < 2 ? 1.5 : i < 6 ? 2.0 : i < 7 ? 4.0 : 8.0;
    if ( !doneN ) {
      dn += stepBy;
      en = toneAt( start - along * dn ) - pairTone;
      doneN = abs( en ) >= gradient;
    }
    if ( !doneP ) {
      dp += stepBy;
      ep = toneAt( start + along * dp ) - pairTone;
      doneP = abs( ep ) >= gradient;
    }
    if ( doneN && doneP ) break;
  }
  bool nearN = dn < dp;
  bool good = ( ( nearN ? en : ep ) < 0.0 ) != below;
  float shift = good ? 0.5 - min( dn, dp ) / ( dn + dp ) : 0.0;
  // A lone speck or a line thinner than a pixel: blend it with its neighbors by how much it stands out.
  float speck = clamp( abs( ( 2.0 * ( n + s + w + e ) + nw + ne + sw + se ) / 12.0 - mid ) / range, 0.0, 1.0 );
  speck = speck * speck * ( 3.0 - 2.0 * speck );
  shift = max( shift, speck * speck * 0.75 );
  return colorAt( px + across * shift );
}

void main() {
  vec2 px = floor( gl_FragCoord.xy ) + 0.5;
  vec3 c;
  if ( uSmooth ) c = smoothed( px );
  else c = texelFetch( tColor, ivec2( px ), 0 ).rgb;
  float z = softZ( px );
  if ( z <= 0.0 ) {
    gl_FragColor = vec4( c, 1.0 );
    return;
  }
  // A 3x3 blur of the half-size shade that skips pixels at another depth, so it doesn't bleed across a silhouette.
  vec2 hp = floor( px * 0.5 );
  float ao = 0.0;
  float wsum = 0.0;
  for ( int y = -1; y <= 1; y++ ) {
    for ( int x = -1; x <= 1; x++ ) {
      vec2 near = texelFetch( tAO, ivec2( clamp( hp + vec2( x, y ), uAOBounds.xy, uAOBounds.zw ) ), 0 ).rg;
      float w = near.g > 0.0 ? exp( -abs( near.g / z - 1.0 ) * 60.0 ) : 0.0;
      w *= ( x == 0 && y == 0 ) ? 2.0 : 1.0;
      ao += near.r * w;
      wsum += w;
    }
  }
  ao /= max( wsum, 1e-4 );
  float k = clamp( ao * 1.03, 0.0, 1.0 );
  // The shade deepens toward the color's own hue (green toward teal, pink toward rose), lilac on whites and greys.
  float top = max( max( c.r, c.g ), max( c.b, 1e-3 ) );
  vec3 tint = vec3( 0.53, 0.49, 0.57 ) * mix( vec3( 1.0 ), c / top, 0.2 );
  c *= mix( vec3( 1.0 ), tint, k );
  gl_FragColor = vec4( c, 1.0 );
}
`;function ys(e,t,n){let r=xt(`aa`),i=r!==`fxaa`,a=new R(1,1,{samples:i?4:0,depthBuffer:!0});a.depthTexture=new Ee(1,1,Fe),a.isXRRenderTarget=!0;let o=new R(1,1,{depthBuffer:!1,format:_e,type:He,minFilter:Ce,magFilter:Ce}),s={tDepth:{value:a.depthTexture},uUnproject:{value:new J},uBg:{value:+!t},uBounds:{value:new Ft}},c=new Ue({vertexShader:gs,fragmentShader:_s,uniforms:{...s,uRadius:{value:ms},uHeight:{value:1},uScale:{value:.05}},depthTest:!1,depthWrite:!1}),l=new Ue({vertexShader:gs,fragmentShader:vs,uniforms:{...s,tColor:{value:a.texture},tAO:{value:o.texture},uAOBounds:{value:new Ft},uTexel:{value:new J},uSmooth:{value:!i}},depthTest:!1,depthWrite:!1}),u=new Pe(new Ie(2,2),c);u.frustumCulled=!1;let d=new de;d.add(u);let f=new Ut,p=new J,m=new Ft,h=new Ft,g=!1;function _(t,n){(a.width!==t||a.height!==n||g)&&(g=!1,a.dispose(),a.samples=i?4:0,a.texture.colorSpace=``,a.setSize(t,n),e.initRenderTarget(a),a.texture.colorSpace=pe,o.setSize(Math.ceil(t/2),Math.ceil(n/2)),l.uniforms.uTexel.value.set(1/t,1/n))}return{drawFrame:(r,i)=>{Fa(r,i);let g=i;if(e.getRenderTarget()!==null||!g.isPerspectiveCamera)return n(r,i);let v=e.getPixelRatio();e.getDrawingBufferSize(p),_(p.x,p.y),e.getViewport(m).multiplyScalar(v).floor(),e.getScissor(h).multiplyScalar(v).floor(),a.viewport.copy(m),a.scissor.copy(h),a.scissorTest=e.getScissorTest();let y=s.uBounds.value;y.set(m.x,m.y,m.x+m.z-1,m.y+m.w-1),a.scissorTest&&(y.x=Math.max(y.x,h.x),y.y=Math.max(y.y,h.y),y.z=Math.min(y.z,h.x+h.z-1),y.w=Math.min(y.w,h.y+h.w-1)),l.uniforms.uAOBounds.value.copy(y).multiplyScalar(.5).floor();let{11:b,15:x}=g.projectionMatrixInverse.elements;t?s.uUnproject.value.set(b,x):s.uUnproject.value.set(2*b,x-b),c.uniforms.uHeight.value=m.w,c.uniforms.uScale.value=2*ms/g.projectionMatrix.elements[5];let S=e.info.autoReset;try{e.setRenderTarget(a),n(r,i),e.info.autoReset=!1,u.material=c,e.setRenderTarget(o),n(d,f),u.material=l,e.setRenderTarget(null),n(d,f)}finally{e.info.autoReset=S,e.getRenderTarget()&&e.setRenderTarget(null)}},multisample(e){return r===`msaa`||r===`fxaa`||e===i||(i=e,l.uniforms.uSmooth.value=!e,g=!0),i},dispose(){a.depthTexture?.dispose(),a.dispose(),o.dispose(),c.dispose(),l.dispose(),u.geometry.dispose()}}}var bs=null;function xs(){if(bs)return clearTimeout(bs.timer),bs.users++,bs.renderer;let e=document.createElement(`canvas`),t=e.getContext(`webgl2`,{antialias:!1,alpha:!1,stencil:!1,depth:!0,powerPreference:`high-performance`,preserveDrawingBuffer:ht});if(!t)throw Error(`WebGL2 is not available`);let n=new na({canvas:e,context:t,reversedDepthBuffer:!0}),r=n.state.buffers.depth.getReversed(),i=Ss(n,r);return n.shadowMap.enabled=!0,r&&Cs(n),n.outputColorSpace=pe,n.toneMapping=0,fa(n),n.debug.checkShaderErrors=!1,n.localClippingEnabled=!0,e.style.cssText=`display:block;width:100%;height:100%;touch-action:none;-webkit-tap-highlight-color:transparent;outline:none`,bs={renderer:n,users:1,pass:i},n}function Ss(e,t){let n=e.render.bind(e),r,i,a=!0;function o(o){let s=!!ha(o);return i&&s===r||(i?.dispose(),r=s,i=s?ps(e,t,n,jo):ys(e,t,n),i.multisample(a)),i}return e.render=(t,r)=>{if(e.getRenderTarget()!==null)return ma(t)||Fa(t,r),n(t,r);o(t).drawFrame(t,r)},{multisample(e,t){let n=o(t);return a=e,n.multisample(e)},dispose(){i?.dispose()}}}function Cs(e){let t=e.render.bind(e);e.render=(e,n)=>{let r=n;if(!r.updateProjectionMatrix||r._reversedDepth)return t(e,n);r._reversedDepth=!0,r.updateProjectionMatrix();try{t(e,n)}finally{r._reversedDepth=!1,r.updateProjectionMatrix()}}}function ws(e,t,n){return bs?.renderer===e?bs.pass.multisample(n,t):n}function Ts(e){if(!bs||bs.renderer!==e||(bs.users--,bs.users>0))return;let t=bs;t.timer=setTimeout(()=>{bs!==t||t.users>0||(bs=null,t.pass.dispose(),t.renderer.dispose(),t.renderer.forceContextLoss())},6e4)}function Es(e){bs?.renderer===e&&(bs=null)}function Ds(e){let t=[],n=[],r=(e,i)=>{let a=i||!e.visible;e.isLight?a&&e.visible&&(e.visible=!1,n.push(e)):e.visible||(e.visible=!0,t.push(e));for(let t of e.children)r(t,a)};return r(e,!1),()=>{for(let e of t)e.visible=!1;for(let e of n)e.visible=!0}}function Os(e,t,n,r=null){let i=Ds(t),a;try{Fa(t,n),ma(t)&&t.isScene&&as(e,t,n),a=e.compile(t,n,r)}finally{i()}let o=e.properties;return new Promise(t=>{let n=()=>{for(let e of a){let t=o.get(e).currentProgram;(!t||t.isReady())&&a.delete(e)}a.size===0?t():setTimeout(n,10)};e.extensions.has(`KHR_parallel_shader_compile`)?n():setTimeout(n,10)})}var ks=1500;function As(e,t,n){let r=Ds(t),i=[];t.traverse(e=>{e instanceof Pe&&e.frustumCulled&&(e.frustumCulled=!1,i.push(e))});try{e.setScissor(0,0,8,8),e.setScissorTest(!0),e.render(t,n)}finally{e.setScissorTest(!1);for(let e of i)e.frustumCulled=!0;r()}let a=e.getContext(),o=a.fenceSync(a.SYNC_GPU_COMMANDS_COMPLETE,0);if(!o)return Promise.resolve();let s=performance.now();return new Promise(e=>{let t=()=>{if(a.clientWaitSync(o,a.SYNC_FLUSH_COMMANDS_BIT,0)===a.TIMEOUT_EXPIRED&&performance.now()-s<ks)return void setTimeout(t,5);a.deleteSync(o),e()};t()})}var js=`mapTouch`,Ms=c(`mapTouch`,`Map gestures`,`src/world/engine3d/roam.ts`,{lag:{value:.045,min:.01,max:.1,step:.005,label:`Touch smoothing`,unit:`s`,note:`how closely the map follows a turn or pinch`,main:!0}},{shared:!0}),Ns=`roam`,Ps=c(Ns,`Roblox controls`,`src/world/engine3d/roam.ts`,{turn:{value:.32,min:.05,max:1,step:.01,label:`Camera turn`,unit:`°/px`,note:`degrees the camera swings per pixel of drag, side to side`,main:!0},tilt:{value:.22,min:.05,max:1,step:.01,label:`Camera tilt`,unit:`°/px`,note:`degrees it tilts per pixel of drag, up and down`},dragStart:{value:10,min:2,max:30,step:1,label:`Drag starts`,unit:`px`,note:`how far a finger moves before it turns the camera instead of tapping`},stickSide:{value:.5,min:.25,max:.7,step:.01,label:`Stick side`,note:`a drag that starts left of this share of the screen is the thumbstick`},stickReach:{value:.38,min:.2,max:.6,step:.01,label:`Stick reach`,note:`how far the knob travels, as a share of the stick`},stickDead:{value:.14,min:0,max:.4,step:.01,label:`Stick dead zone`,note:`a push smaller than this does nothing`,main:!0},speed:{value:1.25,min:.5,max:2.5,step:.05,label:`Walk speed`,unit:`×`,note:`a full push, times her walking speed`,main:!0}},{shared:!0}),Fs=Math.PI/180;function Is(e,t,n){let r=Math.min(1,Math.hypot(t,n)),i=Ps.stickDead;if(r<=i)return{x:0,z:0,k:0};let a=(r-i)/(1-i),o=e*Fs,s=-Math.sin(o),c=-Math.cos(o),l=Math.cos(o),u=-Math.sin(o),d=t/r,f=n/r;return{x:l*d+s*f,z:u*d+c*f,k:a}}var Ls=m(),Rs=`clamp(72px, 12vmin, 88px)`,zs=()=>Math.max(112,Math.min(184,Math.min(window.innerWidth,window.innerHeight)*.22))*Ps.stickReach,Bs=20,Vs=5e4,Hs=()=>{document.documentElement.style.removeProperty(`--roam-left`)},Us=(0,Wt.forwardRef)(function({onStick:e},t){let n=s(),r=(0,Wt.useRef)(null),i=(0,Wt.useRef)(null),a=(0,Wt.useRef)(null),o=(0,Wt.useRef)(null),c=(0,Wt.useRef)({walk:!1}),l=(0,Wt.useRef)(null),u=()=>{l.current!==null&&clearTimeout(l.current),l.current=null,r.current&&(r.current.style.opacity=`0`,r.current.style.pointerEvents=`none`),document.documentElement.style.removeProperty(`--roam-left`)},d=()=>{u(),r.current&&(r.current.style.opacity=`0.8`,r.current.style.pointerEvents=`auto`),document.documentElement.style.setProperty(`--roam-left`,`calc(${Rs} + ${Bs}px)`),l.current=n.later(u,2e3)};(0,Wt.useEffect)(()=>()=>{l.current!==null&&clearTimeout(l.current),Hs()},[]);let f=(t,n,a)=>{let o=Math.hypot(t,n);o>a&&(t*=a/o,n*=a/o);let s=(r.current?.offsetWidth??72)*Ps.stickReach;i.current&&(i.current.style.transform=`translate(calc(-50% + ${(t/a*s).toFixed(1)}px), calc(-50% + ${(n/a*s).toFixed(1)}px))`),e(t/a,-n/a)},p=()=>{a.current=null,i.current&&(i.current.style.transform=`translate(-50%, -50%)`),r.current?.style.setProperty(`--lit`,`0`),e(0,0)};(0,Wt.useImperativeHandle)(t,()=>({show(e){let t=!!e?.walk,n=c.current;t!==n.walk&&(!t&&n.walk&&(a.current||o.current)&&(o.current=null,p()),t||u(),n.walk=t,r.current&&(r.current.style.display=t?``:`none`))},float(e,t,n,i){let s=r.current;if(!s||!c.current.walk||a.current)return;let l=o.current;l||(s.style.setProperty(`--lit`,`1`),l=o.current={cx:e,cy:t,r:zs()},d()),f(n-l.cx,i-l.cy,l.r)},sink(){o.current&&(o.current=null,p())}}));let m=e=>{let t=a.current;t&&t.pointer===e.pointerId&&f(e.clientX-t.cx,e.clientY-t.cy,t.r)};return(0,Ls.jsx)(Ls.Fragment,{children:(0,Ls.jsxs)(`div`,{ref:r,"aria-label":`Walk`,"data-roam":`stick`,onPointerDown:e=>{if(e.stopPropagation(),o.current)return;let t=r.current.getBoundingClientRect();r.current.setPointerCapture(e.pointerId),a.current={pointer:e.pointerId,cx:t.left+t.width/2,cy:t.top+t.height/2,r:zs()},r.current.style.setProperty(`--lit`,`1`),d(),m(e)},onPointerMove:m,onPointerUp:e=>a.current?.pointer===e.pointerId&&p(),onPointerCancel:e=>a.current?.pointer===e.pointerId&&p(),onLostPointerCapture:e=>a.current?.pointer===e.pointerId&&p(),style:{display:`none`,position:`absolute`,left:`calc(var(--safe-left, 0px) + ${Bs}px)`,bottom:`calc(var(--safe-bottom, 0px) + ${Bs}px)`,width:Rs,height:Rs,borderRadius:`50%`,background:`radial-gradient(circle, rgba(255,255,255,.55) 0 30%, rgba(255,182,214,.5) 31% 100%)`,border:`3px solid rgba(255,255,255,.9)`,boxShadow:`0 4px 14px rgba(43,35,48,.22), inset 0 0 0 calc(var(--lit, 0) * 6px) rgba(255,79,154,.45)`,zIndex:Vs,touchAction:`none`,opacity:0,pointerEvents:`none`,transition:`opacity .3s ease-out`},children:[(0,Ls.jsx)(`svg`,{viewBox:`-50 -50 100 100`,width:`100%`,height:`100%`,style:{position:`absolute`,inset:0,pointerEvents:`none`,opacity:.85},children:[0,90,180,270].map(e=>(0,Ls.jsx)(`path`,{d:`M0,-44 L-8,-33 L8,-33 Z`,fill:`#fff`,transform:`rotate(${e})`},e))}),(0,Ls.jsx)(`div`,{ref:i,style:{position:`absolute`,left:`50%`,top:`50%`,width:`46%`,height:`46%`,transform:`translate(-50%, -50%)`,borderRadius:`50%`,background:`radial-gradient(circle at 38% 34%, #ff9ccb, var(--hotpink, #ff4f9a) 70%)`,border:`3px solid #fff`,boxShadow:`0 4px 10px rgba(43,35,48,.3)`,pointerEvents:`none`}})]})})});function Ws({make:n,name:r,qaKey:i,onMode:a,worldRef:o,anchors:c,tabletStart:l,edgesLast:u,paused:f=!1}){let p=s(),m=(0,Wt.useRef)(f);m.current=f;let h=(0,Wt.useRef)(null),g=(0,Wt.useRef)(null),_=(0,Wt.useRef)(new Map),v=(0,Wt.useRef)(a);v.current=a;let b=(0,Wt.useRef)(null),x=(0,Wt.useRef)(null),S=(0,Wt.useRef)(null);return(0,Wt.useEffect)(()=>{let a=h.current,s=performance.now(),c=xs(),f;try{f=n(c)}catch(e){throw Ts(c),Error(`${r} could not be built`,{cause:e})}let C=xt(`debug`)===`collisions`?ra(f.scene):null,w=Ia(c,f.scene);o.current=f,f.setAnchorElements(_.current);let T=c.domElement;a.prepend(T);let E={rig:f.rig,qa:()=>f.qa(),host:a,renderer:c,snapshot:()=>(f.render(),T.toDataURL(`image/png`))};Re.attach(E);let D={scene:f.scene,camera:f.rig.camera,renderer:c,render:()=>f.render(),qa:()=>f.qa(),multisample:e=>ws(c,f.scene,e)};ht&&(window.__kaylee3d=D);let O=Number(xt(`dpr`)),k=O>0?O:0,A=navigator.maxTouchPoints>0,j=Math.min(window.screen.width,window.screen.height),M=A&&j>=600?l:void 0,N=Math.min(bo(A,j),M?.maxDpr??1/0),P={msaa:!M?.fxaa,dpr:Math.min(window.devicePixelRatio||1,N),edgesLast:u},F=!ht&&[`dpr`,`aa`,`fps`,`cam`,`cine`].every(e=>xt(e)===null),I=new Eo(`${location.hash.split(`?`)[0].split(`/`)[2]??``}/${r}`,P,F?{storage:()=>localStorage,key:y(`scene-quality`)}:null),L=k||I.now.dpr,R=ws(c,f.scene,I.now.msaa),ee=xt(`aa`)===`msaa`,te=Ja.on?new Ja(a):null,ne=ht?null:new po(L,s,t?new ua(c,a):void 0),re=!1,ie=!1,ae,z=()=>{ae=void 0;let e=a.getBoundingClientRect(),t=a.offsetWidth?e.width/a.offsetWidth:1,n=e.width/t,r=e.height/t;c.setPixelRatio(L),c.setSize(n,r,!1),te?.event(`resize ${Math.round(n)}x${Math.round(r)} dpr ${L}`),f.setSize(n,r,g.current?.offsetHeight??104),re&&!ie&&f.render()};z();let B=new ResizeObserver(z);B.observe(a);let oe=0,V=()=>{clearTimeout(oe),oe=p.later(z,250)};window.addEventListener(`orientationchange`,V),window.visualViewport?.addEventListener(`resize`,V);let se=[],ce=[],le=0,ue=0,de=()=>{},fe=()=>{for(;I.drop();){let e=I.now;if(R&&!e.msaa&&!ee)te?.event(`edges msaa→fxaa`),R=ws(c,f.scene,e.msaa);else if(e.dpr<L&&!k)te?.event(`dpr ${L}→${e.dpr}`),L=e.dpr,z();else continue;ne?.quality(L),ue=0;return}},H=()=>I.end(!d()||d()>32),pe=()=>{document.hidden&&H()};document.addEventListener(`visibilitychange`,pe);let me,he=null,U=()=>{re||ie||(re=!0,de=Va((t,n,r)=>{if(m.current){ne?.skip();return}let i=performance.now();Re.frozen?f.rig.update(n):f.update(n),C?.update(f.collisions);let a=performance.now();f.render();let o=performance.now();T.style.visibility&&(T.style.visibility=``),ne?.frame(t,!r&&!Re.frozen,a-i,o-a,f.stats.calls,f.stats.tris),te&&te.frame(t,{update:a-i,render:o-a,calls:f.stats.calls,tris:f.stats.tris,dpr:L,programs:c.info.programs?.length??0,finger:ve.size>0,note:f.perfNote?.()??``},{m:f.rig.camera.matrixWorld.elements,focus:f.perfFocus?.()??null}),f.placeAnchors();let s=f.roam?.()??null;S.current?.show(s);let l=s?.walk?Ns:s&&f.rig.shot?.objectFit?js:void 0;if(l!==me&&(he?.(),me=l,he=l?e.claim(l):null),se[le++%120]=n*1e3,le%30==0){let e=Math.min(le,120),t=0;for(let t=0;t<e;t++)ce[t]=se[t];ce.length=e,ce.sort((e,t)=>e-t);for(let n=0;n<e;n++)t+=ce[n];f.stats.fps=Math.round(1e3/(t/e)),f.stats.p95=Math.round(ce[Math.floor(e*.95)]??0)}if(!ht&&!r&&!f.calm){let e=za(n);I.frame(n,e),ue=e?ue+1:Math.max(0,ue-2),ue>90&&fe()}},()=>m.current||f.calm))},W=!1,ge=Os(c,f.scene,f.rig.camera);ge.then(()=>W=!0,()=>W=!0),T.style.visibility=`hidden`,ge.then(()=>ie?void 0:As(c,f.scene,f.rig.camera)).then(U,U);let _e=(e,t=!1)=>{if(!t||!ae){let e=a.getBoundingClientRect();ae={left:e.left,top:e.top,scale:a.offsetWidth?e.width/a.offsetWidth:1}}let{left:n,top:r,scale:i}=ae;return{x:(e.clientX-n)/i,y:(e.clientY-r)/i}},ve=new Map,ye=null,be=!1,xe=null,Se=()=>[...ve.keys()].filter(e=>e!==xe?.pointer),Ce=()=>!!f.roam?.()&&f.rig.turnable,G=(e,t)=>{let n=ve.get(e),r=ve.get(t);return n&&r?Math.max(1,Math.hypot(n.x-r.x,n.y-r.y)):0},we=e=>{if(xe?.pointer===e.pointerId){S.current?.float(xe.cx,xe.cy,e.clientX,e.clientY);return}let t=ye,n=_e(e,!!t);ve.has(e.pointerId)&&ve.set(e.pointerId,n);let r=e.pointerType===`touch`;if(t?.kind===`pinch`){if(e.pointerId===t.a||e.pointerId===t.b){let e=G(t.a,t.b),n=ve.get(t.a),i=ve.get(t.b);e&&n&&i&&f.rig.zoomAt(t.z0*t.d0/e,(n.x+i.x)/2,(n.y+i.y)/2,r)}return}let i=b.current,o=!!i&&i.pointer===e.pointerId;if(o&&t?.kind===`turn`){f.rig.turn(-(n.x-t.x)*Ps.turn,(n.y-t.y)*Ps.tilt,r),t.x=n.x,t.y=n.y;return}let s=o&&!be?Math.hypot(n.x-i.x,n.y-i.y):0;if(o&&s>Ps.dragStart){if(f.roam?.()?.walk&&!xe&&i.x<a.offsetWidth*Ps.stickSide){f.pointerUp(),xe={pointer:i.pointer,cx:i.cx,cy:i.cy},b.current=null,S.current?.float(i.cx,i.cy,e.clientX,e.clientY);return}if(Ce()){if(f.pointerUp(),ye={kind:`turn`,x:n.x,y:n.y},r&&f.rig.shot?.objectFit){let e=1-Ps.dragStart/s;f.rig.turn(-(n.x-i.x)*e*Ps.turn,(n.y-i.y)*e*Ps.tilt,!0)}return}}f.pointerMove(n.x,n.y,i?.x??n.x,i?.y??n.y,o)},Te=e=>{let t=ve.delete(e.pointerId);if(xe?.pointer===e.pointerId){xe=null,S.current?.sink();return}let n=ye;if(n?.kind===`pinch`){t&&!Se().length&&(ye=null);return}let r=b.current;if(!r||r.pointer!==e.pointerId)return;if(b.current=null,be=!1,n?.kind===`turn`){ye=null;return}let i=_e(e);f.pointerUp(),Math.hypot(i.x-r.x,i.y-r.y)<14&&performance.now()-r.t<900&&f.tap(i.x,i.y,r.id)},Ee=(e,t)=>{if(e.button>0)return;let n=_e(e);if(ve.set(e.pointerId,n),ye?.kind===`pinch`)return;let r=Se();if(r.length===2&&Ce()&&!be){let[e,t]=r;b.current&&ye?.kind!==`turn`&&f.pointerUp(),b.current=null,ye={kind:`pinch`,a:e,b:t,d0:G(e,t),z0:f.rig.user.zoom}}else b.current||(b.current={x:n.x,y:n.y,cx:e.clientX,cy:e.clientY,t:performance.now(),pointer:e.pointerId,id:t},f.pointerDown(n.x,n.y,t),be=f.roamGrabbed?.()??!1)},K=new Set,De={KeyW:[0,1],ArrowUp:[0,1],KeyS:[0,-1],ArrowDown:[0,-1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]},q=()=>{let e=0,t=0;for(let n of K)e+=De[n][0],t+=De[n][1];let n=Math.hypot(e,t)||1;f.roamStick?.(e/n,t/n)},Oe=e=>e.target instanceof HTMLElement&&(e.target.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)),ke=e=>{let t=f.roam?.();!t||Oe(e)||e.metaKey||e.ctrlKey||e.altKey||De[e.code]&&t.walk&&(K.add(e.code),q(),e.preventDefault())},Ae=e=>{K.delete(e.code)&&q()},je=()=>{K.size&&(K.clear(),q())};window.addEventListener(`keydown`,ke),window.addEventListener(`keyup`,Ae),window.addEventListener(`blur`,je);let J=e=>Ee(e);T.addEventListener(`pointerdown`,J),window.addEventListener(`pointermove`,we),window.addEventListener(`pointerup`,Te),window.addEventListener(`pointercancel`,Te),x.current=(e,t)=>Ee(e.nativeEvent,t);let Me=e=>e.preventDefault(),Ne=navigator.maxTouchPoints===0,Pe=null,Fe=e=>{e.preventDefault(),Ne&&Ce()&&(Pe=f.rig.user.zoom)},Ie=e=>{e.preventDefault();let t=e;if(Pe===null||!t.scale||!Ce())return;let n=t.clientX!==void 0&&t.clientY!==void 0?_e({clientX:t.clientX,clientY:t.clientY}):{x:a.offsetWidth/2,y:a.offsetHeight/2};f.rig.zoomAt(Pe/t.scale,n.x,n.y)},Le=e=>{e.preventDefault(),Pe=null},ze=e=>{if(!Ce()||(e.preventDefault(),Pe!==null))return;let t=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?400:1),n=e.ctrlKey?.01:.002,r=_e(e);f.rig.zoomAt(f.rig.user.zoom*Math.exp(Math.max(-60,Math.min(60,t))*n),r.x,r.y)};a.addEventListener(`gesturestart`,Fe),a.addEventListener(`gesturechange`,Ie),a.addEventListener(`gestureend`,Le),a.addEventListener(`wheel`,ze,{passive:!1}),a.addEventListener(`dblclick`,Me);let Be=e=>{e.preventDefault(),de(),ne?.end(`gpu_lost`),I.gpuLost(),Es(c),v.current(`lost`)};T.addEventListener(`webglcontextlost`,Be);let Ve=()=>{let e=0;return f.scene.traverseVisible(t=>{let n=t.geometry;t.isMesh&&n?.attributes.position&&(e+=n.attributes.position.count*(t.isInstancedMesh?t.count:1))}),e};return window[i]=()=>({mode:`webgl`,...f.qa(),stats:{...f.stats,dpr:L,msaa:R,programs:c.info.programs?.length??0,vertices:Ve()},memory:f.memory()}),()=>{de(),H(),document.removeEventListener(`visibilitychange`,pe),ne?.dispose(),te?.dispose(),he?.(),Re.detach(E),window.__kaylee3d===D&&delete window.__kaylee3d,B.disconnect(),clearTimeout(oe),window.removeEventListener(`orientationchange`,V),window.visualViewport?.removeEventListener(`resize`,V),T.removeEventListener(`pointerdown`,J),window.removeEventListener(`pointermove`,we),window.removeEventListener(`pointerup`,Te),window.removeEventListener(`pointercancel`,Te),window.removeEventListener(`keydown`,ke),window.removeEventListener(`keyup`,Ae),window.removeEventListener(`blur`,je),T.removeEventListener(`webglcontextlost`,Be),a.removeEventListener(`gesturestart`,Fe),a.removeEventListener(`gesturechange`,Ie),a.removeEventListener(`gestureend`,Le),a.removeEventListener(`wheel`,ze),a.removeEventListener(`dblclick`,Me),x.current=null,window[i]&&delete window[i],ie=!0,f.timers?.dispose();let e=()=>{C?.dispose(),w(),f.dispose()};W?e():ge.then(e,e),o.current=null,T.remove(),Ts(c)}},[]),(0,Ls.jsxs)(`div`,{ref:h,style:{position:`absolute`,inset:0,isolation:`isolate`,touchAction:`none`,userSelect:`none`,WebkitUserSelect:`none`},children:[(0,Ls.jsx)(`div`,{ref:g,style:{position:`absolute`,left:0,top:0,width:0,height:`var(--top-clear)`,pointerEvents:`none`}}),c({onDown:(e,t)=>x.current?.(e,t),onKey:e=>o.current?.tap(0,0,e),onHover:e=>o.current?.hoverAnchor?.(e)},_.current),(0,Ls.jsx)(Us,{ref:S,onStick:(e,t)=>o.current?.roamStick?.(e,t)})]})}var Gs=Math.PI/180,Ks=1.2,qs=class{camera=new ze(Et.fov,1,.3,300);w=1;h=1;top=0;goal=null;cur={center:new F,yaw:0,pitch:30,dist:20};fits=new Map;probe=new ze;lag=.35;fov=null;over=null;quick=0;touch=!1;user={yaw:0,pitch:0,zoom:1,panX:0,panZ:0};cine=null;handBack=0;setCine(e){if(e)this.cine=e;else{if(!this.cine)return;let e=this.cine,t=e.eye.clone().sub(e.look),n=Math.max(.5,t.length()),r=Math.atan2(t.x,t.z)/Gs,i=this.goal?this.aim(this.goal).yaw:r;r+=Math.round((i-r)/360)*360,this.cur.center.copy(e.look),this.cur.yaw=r,this.cur.pitch=Math.asin(Math.max(-1,Math.min(1,t.y/n)))/Gs,this.cur.dist=n,this.cine=null,this.handBack=Ks,this.place()}}get cinema(){return!!this.cine}get lens(){return this.over?.fov??this.fov??Et.fov}setSize(e,t,n){this.w=Math.max(1,e),this.h=Math.max(1,t),this.top=Math.max(0,Math.min(n,t*.4)),this.fits.clear();let r=this.camera;r.fov=this.lens,r.aspect=this.w/(this.h+this.top),r.setViewOffset(this.w,this.h+this.top,0,0,this.w,this.h),r.updateProjectionMatrix(),this.place()}setShot(e,t=!1){if(this.goal=e,t){let t=this.aim(e);this.cur.center.copy(t.center),this.cur.yaw=t.yaw,this.cur.pitch=t.pitch,this.cur.dist=t.dist,this.place()}}get shot(){return this.goal}setOverride(e,t=!1){let n=this.lens;this.over=e,this.lens!==n&&this.setSize(this.w,this.h,this.top),this.quick=.4,this.touch=!1,t&&this.goal&&this.setShot(this.goal,!0)}framed(){if(this.cine){let e=this.cine,t=e.eye.clone().sub(e.look),n=t.length();return{center:e.look.clone(),yaw:Math.atan2(t.x,t.z)/Gs,pitch:Math.asin(t.y/Math.max(1e-6,n))/Gs,dist:n,fov:e.fov}}return this.goal?{...this.aim(this.goal),fov:this.lens}:null}turn(e,t,n=!1){let r=this.goal?.roam;if(!r)return!1;let i=this.user;return i.yaw=Xs(i.yaw+e,r.yaw),i.pitch=Xs(i.pitch+t,r.pitch),this.touch=n,this.quick=Math.max(this.quick,.12),!0}zoomAt(e,t,n,r=!1){let i=t/this.w*2-1,a=1-n/(this.h+this.top)*2,o=this.goal,s=o?.roam;if(!o||!s)return!1;let c=this.user,l=c.zoom,u=Xs(e,s.zoom);if(u!==l&&o.objectFit){let e=this.cur.dist*Math.tan(this.camera.fov*Gs/2),t=e*this.camera.aspect,n=this.cur.yaw*Gs,r=1-u/l,o=i*t*r,s=a*e*r/Math.max(.35,Math.sin(this.cur.pitch*Gs));c.panX+=Math.cos(n)*o-Math.sin(n)*s,c.panZ+=-Math.sin(n)*o-Math.cos(n)*s}return c.zoom=u,this.touch=r,this.clampPan(o),this.quick=Math.max(this.quick,.12),!0}clampPan(e){let t=this.user,n=e.objectFit?Math.max(e.half.x,e.half.z)*Math.max(0,1-t.zoom):0;t.panX=Math.max(-n,Math.min(n,t.panX)),t.panZ=Math.max(-n,Math.min(n,t.panZ))}resetTurn(){this.user.yaw=this.user.pitch=0,this.user.zoom=1,this.user.panX=this.user.panZ=0}get turnable(){return!!this.goal?.roam}refit(){this.fits.clear(),this.camera.fov!==this.lens&&this.setSize(this.w,this.h,this.top)}update(e){let t=this.goal;if(!t){this.cine&&this.place();return}let n=this.touch&&t.objectFit&&t.roam?Ms.lag:.06,r=this.quick>0?Math.min(this.lag,n):this.handBack>0?Math.max(this.lag,.32+.5*(this.handBack/Ks)):this.lag;this.quick=Math.max(0,this.quick-e),this.handBack=Math.max(0,this.handBack-e);let i=1-Math.exp(-e/Math.max(.01,r));!this.cine&&Math.abs(this.camera.fov-this.lens)>.001&&(this.camera.fov=this.handBack>0?this.camera.fov+(this.lens-this.camera.fov)*i:this.lens,this.camera.updateProjectionMatrix());let a=this.aim(t);this.cur.center.lerp(a.center,i),this.cur.yaw+=(a.yaw-this.cur.yaw)*i,this.cur.pitch+=(a.pitch-this.cur.pitch)*i,this.cur.dist+=(a.dist-this.cur.dist)*i,this.place()}get yaw(){return this.cur.yaw}get moving(){if(this.cine)return!0;let e=this.goal;if(!e)return!1;let t=this.aim(e);return this.cur.center.distanceToSquared(t.center)>1e-4||Math.abs(t.yaw-this.cur.yaw)>.05||Math.abs(t.dist-this.cur.dist)>.02}aim(e){let t=this.turned(e),n=this.over;if(!n){let n=this.fit(e);return{center:this.panned(t,this.centered(t,t.yaw,t.pitch,n)),yaw:t.yaw,pitch:t.pitch,dist:n*(t.zoom??1)}}let r=n.mode===`lock`?n.yaw:t.yaw+n.yaw,i=Math.max(-20,Math.min(89,n.mode===`lock`?n.pitch:t.pitch+n.pitch)),a=this.fit({...t,yaw:r,pitch:i})*n.zoom,o=a*(t.zoom??1),s=r*Gs,c=this.panned(t,this.centered(t,r,i,a));return c.x+=Math.cos(s)*n.px,c.z-=Math.sin(s)*n.px,c.y+=n.py,{center:c,yaw:r,pitch:i,dist:o}}panned(e,t){return!e.roam||!e.objectFit||(t.x+=this.user.panX,t.z+=this.user.panZ),t}turned(e){let t=e.roam;if(!t)return e;let n=this.user;return n.yaw=Xs(n.yaw,t.yaw),n.pitch=Xs(n.pitch,t.pitch),n.zoom=Xs(n.zoom,t.zoom),this.clampPan(e),!n.yaw&&!n.pitch&&n.zoom===1?e:{...e,yaw:e.yaw+n.yaw,pitch:Math.max(-20,Math.min(85,e.pitch+n.pitch)),zoom:n.zoom}}place(){let e=this.cine;if(e){let t=this.over?.fov??e.fov;Math.abs(this.camera.fov-t)>.001&&(this.camera.fov=t,this.camera.updateProjectionMatrix()),this.camera.position.copy(e.eye),this.camera.lookAt(e.look),this.camera.userData.focus=e.eye.distanceTo(e.look),e.roll&&this.camera.rotateZ(e.roll);return}let{center:t,yaw:n,pitch:r,dist:i}=this.cur;this.camera.position.copy(t).add(Js(n,r,i)),this.camera.lookAt(t),this.camera.userData.focus=i}get room(){return{x:.94,y:(this.h-this.top)/(this.h+this.top)*.94}}lensProbe(){let e=this.probe;return e.fov=this.lens,e.aspect=this.camera.aspect,e.updateProjectionMatrix(),e}spread(e,t,n,r){let i=this.lensProbe();i.position.copy(Js(t,n,r)),i.lookAt(0,0,0);let a=i.position.clone(),o=new F(1,0,0).applyQuaternion(i.quaternion),s=new F(0,1,0).applyQuaternion(i.quaternion),c=Math.tan(i.fov*Gs/2),l=c*i.aspect,u=new F,d=0,f=0,p=0,m=0;for(let t=0;t<5;t++){i.position.copy(a).addScaledVector(o,d).addScaledVector(s,f),i.updateMatrixWorld();let t=1/0,n=-1/0,h=1/0,g=-1/0;for(let r of[-1,1])for(let a of[-1,1])for(let o of[-1,1]){if(u.set(r*e.x,a*e.y,o*e.z).project(i),u.z>1)return null;t=Math.min(t,u.x),n=Math.max(n,u.x),h=Math.min(h,u.y),g=Math.max(g,u.y)}p=(n-t)/2,m=(g-h)/2,d+=(t+n)/2*r*l,f+=(h+g)/2*r*c}return{ax:d,ay:f,ex:p,ey:m,right:o,up:s}}centered(e,t,n,r){let i=e.center.clone();if(!e.objectFit||e.follow)return i;let a=this.spread(e.half,t,n,r);return a?i.addScaledVector(a.right,a.ax).addScaledVector(a.up,a.ay):i}fit(e){let t=e.follow?0:e.yaw,n=e.follow?void 0:e.objectFit,r=`${e.half.x.toFixed(2)},${e.half.y.toFixed(2)},${e.half.z.toFixed(2)},${t.toFixed(2)},${e.pitch.toFixed(2)},${e.minDist},${e.maxDist},${n}`,i=this.fits.get(r);if(i!==void 0)return i;let a=this.room;if(n){let i=Ys(r=>{let i=this.spread(e.half,t,e.pitch,r);if(!i)return!1;let o=i.ex/a.x,s=i.ey/a.y;return(n===`cover`?Math.min(o,s):Math.max(o,s))<=1},e.minDist??2,e.maxDist??120);return this.fits.set(r,i),i}let o=this.lensProbe(),s=a.y,c=a.x,l=new F,u=n=>{o.position.copy(Js(t,e.pitch,n)),o.lookAt(0,0,0),o.updateMatrixWorld();for(let t of[-1,1])for(let n of[-1,1])for(let r of[-1,1])if(l.set(t*e.half.x,n*e.half.y,r*e.half.z).project(o),l.z>1||Math.abs(l.x)>c||Math.abs(l.y)>s)return!1;return!0},d=e.minDist??2,f=e.maxDist??120;if(u(d))f=d;else for(let e=0;e<28;e++){let e=(d+f)/2;u(e)?f=e:d=e}return this.fits.set(r,f),f}};function Js(e,t,n){let r=e*Gs,i=t*Gs;return new F(Math.sin(r)*Math.cos(i),Math.sin(i),Math.cos(r)*Math.cos(i)).multiplyScalar(n)}function Ys(e,t,n){if(e(t))return t;for(let r=0;r<28;r++){let r=(t+n)/2;e(r)?n=r:t=r}return n}var Xs=(e,[t,n])=>Math.max(t,Math.min(n,e)),Zs={c:null,u:[new F,new F,new F],e:[]},Qs={c:null,u:[new F,new F,new F],e:[]},$s=[[],[],[]],ec=[[],[],[]],tc=[],nc=new F,rc=new F,ic=new F,ac=new F,oc=new F,sc=new F,cc=new I,lc=new dt,uc=new It,dc=new It,fc=new ae,pc=class{constructor(e=new F,t=new F,n=new I){this.center=e,this.halfSize=t,this.rotation=n}set(e,t,n){return this.center=e,this.halfSize=t,this.rotation=n,this}copy(e){return this.center.copy(e.center),this.halfSize.copy(e.halfSize),this.rotation.copy(e.rotation),this}clone(){return new this.constructor().copy(this)}getSize(e){return e.copy(this.halfSize).multiplyScalar(2)}clampPoint(e,t){let n=this.halfSize;ac.subVectors(e,this.center),this.rotation.extractBasis(nc,rc,ic),t.copy(this.center);let r=Me.clamp(ac.dot(nc),-n.x,n.x);t.add(nc.multiplyScalar(r));let i=Me.clamp(ac.dot(rc),-n.y,n.y);t.add(rc.multiplyScalar(i));let a=Me.clamp(ac.dot(ic),-n.z,n.z);return t.add(ic.multiplyScalar(a)),t}containsPoint(e){return ac.subVectors(e,this.center),this.rotation.extractBasis(nc,rc,ic),Math.abs(ac.dot(nc))<=this.halfSize.x&&Math.abs(ac.dot(rc))<=this.halfSize.y&&Math.abs(ac.dot(ic))<=this.halfSize.z}intersectsBox3(e){return this.intersectsOBB(mc.fromBox3(e))}intersectsSphere(e){return this.clampPoint(e.center,sc),sc.distanceToSquared(e.center)<=e.radius*e.radius}intersectsOBB(e,t=2**-52){Zs.c=this.center,Zs.e[0]=this.halfSize.x,Zs.e[1]=this.halfSize.y,Zs.e[2]=this.halfSize.z,this.rotation.extractBasis(Zs.u[0],Zs.u[1],Zs.u[2]),Qs.c=e.center,Qs.e[0]=e.halfSize.x,Qs.e[1]=e.halfSize.y,Qs.e[2]=e.halfSize.z,e.rotation.extractBasis(Qs.u[0],Qs.u[1],Qs.u[2]);for(let e=0;e<3;e++)for(let t=0;t<3;t++)$s[e][t]=Zs.u[e].dot(Qs.u[t]);ac.subVectors(Qs.c,Zs.c),tc[0]=ac.dot(Zs.u[0]),tc[1]=ac.dot(Zs.u[1]),tc[2]=ac.dot(Zs.u[2]);for(let e=0;e<3;e++)for(let n=0;n<3;n++)ec[e][n]=Math.abs($s[e][n])+t;let n,r;for(let e=0;e<3;e++)if(n=Zs.e[e],r=Qs.e[0]*ec[e][0]+Qs.e[1]*ec[e][1]+Qs.e[2]*ec[e][2],Math.abs(tc[e])>n+r)return!1;for(let e=0;e<3;e++)if(n=Zs.e[0]*ec[0][e]+Zs.e[1]*ec[1][e]+Zs.e[2]*ec[2][e],r=Qs.e[e],Math.abs(tc[0]*$s[0][e]+tc[1]*$s[1][e]+tc[2]*$s[2][e])>n+r)return!1;return n=Zs.e[1]*ec[2][0]+Zs.e[2]*ec[1][0],r=Qs.e[1]*ec[0][2]+Qs.e[2]*ec[0][1],!(Math.abs(tc[2]*$s[1][0]-tc[1]*$s[2][0])>n+r||(n=Zs.e[1]*ec[2][1]+Zs.e[2]*ec[1][1],r=Qs.e[0]*ec[0][2]+Qs.e[2]*ec[0][0],Math.abs(tc[2]*$s[1][1]-tc[1]*$s[2][1])>n+r)||(n=Zs.e[1]*ec[2][2]+Zs.e[2]*ec[1][2],r=Qs.e[0]*ec[0][1]+Qs.e[1]*ec[0][0],Math.abs(tc[2]*$s[1][2]-tc[1]*$s[2][2])>n+r)||(n=Zs.e[0]*ec[2][0]+Zs.e[2]*ec[0][0],r=Qs.e[1]*ec[1][2]+Qs.e[2]*ec[1][1],Math.abs(tc[0]*$s[2][0]-tc[2]*$s[0][0])>n+r)||(n=Zs.e[0]*ec[2][1]+Zs.e[2]*ec[0][1],r=Qs.e[0]*ec[1][2]+Qs.e[2]*ec[1][0],Math.abs(tc[0]*$s[2][1]-tc[2]*$s[0][1])>n+r)||(n=Zs.e[0]*ec[2][2]+Zs.e[2]*ec[0][2],r=Qs.e[0]*ec[1][1]+Qs.e[1]*ec[1][0],Math.abs(tc[0]*$s[2][2]-tc[2]*$s[0][2])>n+r)||(n=Zs.e[0]*ec[1][0]+Zs.e[1]*ec[0][0],r=Qs.e[1]*ec[2][2]+Qs.e[2]*ec[2][1],Math.abs(tc[1]*$s[0][0]-tc[0]*$s[1][0])>n+r)||(n=Zs.e[0]*ec[1][1]+Zs.e[1]*ec[0][1],r=Qs.e[0]*ec[2][2]+Qs.e[2]*ec[2][0],Math.abs(tc[1]*$s[0][1]-tc[0]*$s[1][1])>n+r)||(n=Zs.e[0]*ec[1][2]+Zs.e[1]*ec[0][2],r=Qs.e[0]*ec[2][1]+Qs.e[1]*ec[2][0],Math.abs(tc[1]*$s[0][2]-tc[0]*$s[1][2])>n+r))}intersectsPlane(e){this.rotation.extractBasis(nc,rc,ic);let t=this.halfSize.x*Math.abs(e.normal.dot(nc))+this.halfSize.y*Math.abs(e.normal.dot(rc))+this.halfSize.z*Math.abs(e.normal.dot(ic)),n=e.distanceToPoint(this.center);return Math.abs(n)<=t}intersectRay(e,t){return this.getSize(oc),lc.setFromCenterAndSize(ac.set(0,0,0),oc),uc.setFromMatrix3(this.rotation),uc.setPosition(this.center),dc.copy(uc).invert(),fc.copy(e).applyMatrix4(dc),fc.intersectBox(lc,t)?t.applyMatrix4(uc):null}intersectsRay(e){return this.intersectRay(e,ac)!==null}fromBox3(e){return e.getCenter(this.center),e.getSize(this.halfSize).multiplyScalar(.5),this.rotation.identity(),this}equals(e){return e.center.equals(this.center)&&e.halfSize.equals(this.halfSize)&&e.rotation.equals(this.rotation)}applyMatrix4(e){let t=e.elements,n=ac.set(t[0],t[1],t[2]).length(),r=ac.set(t[4],t[5],t[6]).length(),i=ac.set(t[8],t[9],t[10]).length();e.determinant()<0&&(n=-n),cc.setFromMatrix4(e);let a=1/n,o=1/r,s=1/i;return cc.elements[0]*=a,cc.elements[1]*=a,cc.elements[2]*=a,cc.elements[3]*=o,cc.elements[4]*=o,cc.elements[5]*=o,cc.elements[6]*=s,cc.elements[7]*=s,cc.elements[8]*=s,this.rotation.premultiply(cc),this.halfSize.x*=Math.abs(n),this.halfSize.y*=r,this.halfSize.z*=i,ac.setFromMatrixPosition(e),this.center.add(ac),this}},mc=new pc;function hc(e,t,n,r,i=0,a=2,o=15){return{kind:`disc`,id:e,x:t,z:n,r,reach:r,bottom:i,top:a,layers:o}}function gc(e,t,n=15){let{x:r,y:i,z:a}=t.center,o=t.radius;return{kind:`sphere`,id:e,x:r,z:a,sphere:t,reach:o,bottom:i-o,top:i+o,layers:n}}function _c(e,t,n,r,i,a,o,s=0,c=15){let l=new I().setFromMatrix4(new It().makeRotationY(s));return{kind:`box`,id:e,x:t,z:n,box:new pc(new F(t,(a+o)/2,n),new F(r,(o-a)/2,i),l),yaw:s,reach:Math.hypot(r,i),bottom:a,top:o,layers:c}}function vc(e,t,n,r,i,a){if(e.top<=i||e.bottom>=a)return null;let o=t-e.x,s=n-e.z;if(e.kind!==`box`){let t=e.kind===`sphere`?e.sphere.center.y:0,n=e.kind===`sphere`?Math.max(0,i-t,t-a):0,c=n?Math.sqrt(Math.max(0,e.reach**2-n**2)):e.reach,l=Math.hypot(o,s);return l<r+c?{nx:l?o/l:1,nz:l?s/l:0,depth:r+c-l}:null}let c=Math.cos(e.yaw),l=Math.sin(e.yaw),u=o*c-s*l,d=o*l+s*c,f=Math.abs(u)-e.box.halfSize.x,p=Math.abs(d)-e.box.halfSize.z,m=Math.hypot(Math.max(f,0),Math.max(p,0)),h=r-(m||Math.max(f,p));if(h<=0)return null;let g=(Math.sign(u)||1)*(m?Math.max(f,0)/m:+(f>=p)),_=(Math.sign(d)||1)*(m?Math.max(p,0)/m:+(p>f));return{nx:c*g+l*_,nz:-l*g+c*_,depth:h}}function yc(e,t,n,r,i,a){let o=n-e,s=r-t;if(!o&&Math.abs(e)>=i||!s&&Math.abs(t)>=a)return!1;let c=o?(-i-e)/o:-1/0,l=o?(i-e)/o:1/0,u=s?(-a-t)/s:-1/0,d=s?(a-t)/s:1/0;return Math.max(0,Math.min(c,l),Math.min(u,d))<Math.min(1,Math.max(c,l),Math.max(u,d))}function bc(e,t,n,r,i,a){if(e.top<=i||e.bottom>=a)return!1;let o=n.x-t.x,s=n.z-t.z,c=o*o+s*s,l=(e,n)=>Math.max(0,Math.min(1,((e-t.x)*o+(n-t.z)*s)/(c||1)));if(e.kind!==`box`){let n=l(e.x,e.z);return!!vc(e,t.x+n*o,t.z+n*s,r,i,a)}let u=Math.cos(e.yaw),d=Math.sin(e.yaw),f=u*(t.x-e.x)-d*(t.z-e.z),p=d*(t.x-e.x)+u*(t.z-e.z),m=f+o*u-s*d,h=p+o*d+s*u,{x:g,z:_}=e.box.halfSize;if(yc(f,p,m,h,g+r,_)||yc(f,p,m,h,g,_+r))return!0;for(let n of[-g,g])for(let i of[-_,_]){let a=e.x+u*n+d*i,c=e.z-d*n+u*i,f=l(a,c);if((t.x+f*o-a)**2+(t.z+f*s-c)**2<r*r)return!0}return!1}var xc=e=>Math.floor(e/6),Sc=class{cells=new Map;keys(e,t,n,r){for(let i=xc(e-n);i<=xc(e+n);i++)for(let e=xc(t-n);e<=xc(t+n);e++)r(i*1e6+e)}add(e,t,n,r){this.keys(t,n,r,t=>{let n=this.cells.get(t);n?n.push(e):this.cells.set(t,[e])})}near(e,t,n){if(xc(e-n)===xc(e+n)&&xc(t-n)===xc(t+n))return this.cells.get(xc(e)*1e6+xc(t))??[];let r=new Set;return this.keys(e,t,n,e=>this.cells.get(e)?.forEach(e=>r.add(e))),r}clear(){this.cells.clear()}};function Cc(e,t,n){let r=n?e.clone():e;if(n&&r.halfSize.addScalar(n),t.kind===`box`)return r.intersectsOBB(t.box);if(t.kind===`sphere`)return r.intersectsSphere(t.sphere);if(Math.abs(r.rotation.elements[4])===1)return t.bottom>=r.center.y+r.halfSize.y||t.top<=r.center.y-r.halfSize.y?!1:r.intersectsSphere(new _t(new F(t.x,r.center.y,t.z),t.r));let i=Math.max(1,Math.ceil((t.top-t.bottom)/t.r)),a=(t.top-t.bottom)/i,o=new _t(new F(t.x,0,t.z),Math.hypot(t.r,a/2));for(let e=0;e<i;e++)if(o.center.y=t.bottom+(e+.5)*a,r.intersectsSphere(o))return!0;return!1}var wc=class{solids=[];routes=[];warnings=new Map;hits=new Map;grid=new Sc;reserved=new Sc;version=0;debug=!1;floorY=0;corridor(e,t,n,r,i,a=2){let o=n.x-t.x,s=n.z-t.z,c=Math.hypot(o,s),l=new F((t.x+n.x)/2,(t.y+n.y+i)/2,(t.z+n.z)/2),u=new I().setFromMatrix4(new It().makeRotationY(Math.atan2(o,s)));this.protect(e,new pc(l,new F(r,(i+Math.abs(n.y-t.y))/2,c/2+.35),u),.25,a)}protect(e,t,n=.25,r=2){let i={name:e,body:t,margin:n,layer:r};this.routes.push(i);let{x:a,z:o}=t.center,s=t.halfSize.length()+2*n;this.reserved.add(i,a,o,s);for(let e of this.grid.near(a,o,s))this.check(i,e);this.version++}check(e,t){e.layer&t.layers&&(Cc(e.body,t,0)?this.hits.set(t,e.name):e.margin&&Cc(e.body,t,e.margin)&&this.warnings.set(t,e.name))}fits(e){for(let t of this.reserved.near(e.x,e.z,e.reach))if(t.layer&e.layers&&Cc(t.body,e,t.margin))return!1;return!0}add(e){if(!Number.isFinite(e.x+e.z+e.bottom+e.top+e.reach)||e.top<=e.bottom||e.reach<=0)throw Error(`Invalid collider `+e.id);this.solids.push(e),this.grid.add(e,e.x,e.z,e.reach);for(let t of this.reserved.near(e.x,e.z,e.reach))this.check(t,e);this.version++}clearSolids(){this.grid.clear(),this.solids.length=0,this.hits.clear(),this.warnings.clear(),this.version++}near(e,t,n){return this.grid.near(e,t,n)}blocked(e,t,n,r=0,i=1,a=1){for(let o of this.near(e,t,n))if(o.layers&a&&vc(o,e,t,n,r,i))return!0;return!1}sweep(e,t,n,r,i,a,o=!1){for(let s of this.near((e.x+t.x)/2,(e.z+t.z)/2,n+Math.max(Math.abs(e.x-t.x),Math.abs(e.z-t.z))/2)){if(!(s.layers&a)||!bc(s,e,t,n,r,i))continue;let c=o&&vc(s,e.x,e.z,n,r,i);if(!(c&&c.nx*(t.x-e.x)+c.nz*(t.z-e.z)>0))return s}return null}filmSteps=0;filmStep(e,t,n,r){if(this.filmSteps++,!this.solids.length)return;let i=this.sweep(t,n,r*.2,Math.min(t.y,n.y),Math.max(t.y,n.y)+r,8);i&&!this.hits.has(i)&&(this.hits.set(i,e),this.debug&&console.warn(e,`intersects`,i.id,i.x,i.z),this.version++)}assertClear(){if(this.hits.size)throw Error([...this.hits].map(([e,t])=>t+` hits `+e.id+` at `+e.x.toFixed(2)+`, `+e.z.toFixed(2)).join(`
`))}},Tc=class{collisions=new wc;items=new Set;add(e){return this.items.add(e),e}dispose(){for(let e of this.items)e.dispose();this.items.clear()}},Ec=new F;function Dc(e,t,n,r,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;Ec.copy(t),Ec[r]=0,Ec.normalize();let l=.5*o/(o+s),u=1-Ec.angleTo(e)/c;return Math.sign(Ec[n])===1?u*l:s/(o+s)+l+l*(1-u)}var Oc=class e extends Ot{constructor(e=1,t=1,n=1,r=2,i=.1){let a=r*2+1;if(i=Math.min(e/2,t/2,n/2,i),super(1,1,1,a,a,a),this.type=`RoundedBoxGeometry`,this.parameters={width:e,height:t,depth:n,segments:r,radius:i},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let s=new F,c=new F,l=new F(e,t,n).divideScalar(2).subScalar(i),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,p=u.length/6,m=new F,h=.5/a;for(let r=0,a=0;r<u.length;r+=3,a+=2)switch(s.fromArray(u,r),c.copy(s),c.x-=Math.sign(c.x)*h,c.y-=Math.sign(c.y)*h,c.z-=Math.sign(c.z)*h,c.normalize(),u[r+0]=l.x*Math.sign(s.x)+c.x*i,u[r+1]=l.y*Math.sign(s.y)+c.y*i,u[r+2]=l.z*Math.sign(s.z)+c.z*i,d[r+0]=c.x,d[r+1]=c.y,d[r+2]=c.z,Math.floor(r/p)){case 0:m.set(1,0,0),f[a+0]=Dc(m,c,`z`,`y`,i,n),f[a+1]=1-Dc(m,c,`y`,`z`,i,t);break;case 1:m.set(-1,0,0),f[a+0]=1-Dc(m,c,`z`,`y`,i,n),f[a+1]=1-Dc(m,c,`y`,`z`,i,t);break;case 2:m.set(0,1,0),f[a+0]=1-Dc(m,c,`x`,`z`,i,e),f[a+1]=Dc(m,c,`z`,`x`,i,n);break;case 3:m.set(0,-1,0),f[a+0]=1-Dc(m,c,`x`,`z`,i,e),f[a+1]=1-Dc(m,c,`z`,`x`,i,n);break;case 4:m.set(0,0,1),f[a+0]=1-Dc(m,c,`x`,`y`,i,e),f[a+1]=1-Dc(m,c,`y`,`x`,i,t);break;case 5:m.set(0,0,-1),f[a+0]=Dc(m,c,`x`,`y`,i,e),f[a+1]=1-Dc(m,c,`y`,`x`,i,t)}}static fromJSON(t){return new e(t.width,t.height,t.depth,t.segments,t.radius)}};function kc(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new et;c.morphTargetsRelative=s;let l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0,p=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let t in d.morphAttributes){if(!i.has(t))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;if(d.morphAttributes[t].length!==e[0].morphAttributes[t].length)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have the same number of morph targets for the "`+t+`" morph attribute.`),null;o[t]===void 0&&(o[t]=[]),o[t].push(d.morphAttributes[t]),p++}if(p!==i.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of morph attributes.`),null;if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=Ac(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=Ac(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function Ac(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(i===-1&&(i=s.gpuType),i!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new Y(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}function jc(e,t=1e-4){t=Math.max(t,2**-52);let n={},r=e.getIndex(),i=e.getAttribute(`position`),a=r?r.count:i.count,o=0,s=Object.keys(e.attributes),c=[],l=new Map,u=[],d=[`getX`,`getY`,`getZ`,`getW`],f=t*.5,p=10**Math.log10(1/t),m=f*p;for(let t=0;t<a;t++){let i=r?r.getX(t):t,a=``;for(let t=0,n=s.length;t<n;t++){let n=s[t],r=e.getAttribute(n),o=r.itemSize;for(let e=0;e<o;e++)a+=`${Math.trunc(r[d[e]](i)*p+m)},`}a in n?u.push(n[a]):(c.push(i),n[a]=o,u.push(o),o++)}let h=e.clone();for(let t in e.attributes)h.setAttribute(t,Pc(e.attributes[t],c,l));for(let t in e.morphAttributes)h.morphAttributes[t]=e.morphAttributes[t].map(e=>Pc(e,c,l));return h.setIndex(u),h}function Mc(e,t){if(t===0)return console.warn(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles.`),e;if(t===2||t===1){let n=e.getIndex();if(n===null){let t=[],r=e.getAttribute(`position`);if(r!==void 0){for(let e=0;e<r.count;e++)t.push(e);e.setIndex(t),n=e.getIndex()}else return console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible.`),e}let r=n.count-2,i=[];if(t===2)for(let e=1;e<=r;e++)i.push(n.getX(0)),i.push(n.getX(e)),i.push(n.getX(e+1));else for(let e=0;e<r;e++)e%2==0?(i.push(n.getX(e)),i.push(n.getX(e+1)),i.push(n.getX(e+2))):(i.push(n.getX(e+2)),i.push(n.getX(e+1)),i.push(n.getX(e)));return i.length/3!==r&&console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.`),e.setIndex(i),e.clearGroups(),e}return console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:`,t),e}function Nc(e,t=Math.PI/3){let n=e.index?e.toNonIndexed():e,r=n.attributes.position,i=r.count,a;if(r.isBufferAttribute===!0&&r.itemSize===3&&r.normalized===!1)a=r.array;else{a=new Float64Array(i*3);for(let e=0;e<i;e++)a[3*e+0]=r.getX(e),a[3*e+1]=r.getY(e),a[3*e+2]=r.getZ(e)}let o=Math.cos(t),s=(1+1e-10)*100,c=i/3,l=new Float64Array(c*3);for(let e=0;e<c;e++){let t=9*e,n=a[t+0],r=a[t+1],i=a[t+2],o=a[t+3],s=a[t+4],c=a[t+5],u=a[t+6],d=a[t+7],f=a[t+8],p=u-o,m=d-s,h=f-c,g=n-o,_=r-s,v=i-c,y=m*v-h*_,b=h*g-p*v,x=p*_-m*g,S=1/(Math.sqrt(y*y+b*b+x*x)||1);l[3*e+0]=y*S,l[3*e+1]=b*S,l[3*e+2]=x*S}let u=new Int32Array(i),d=new Float64Array(i*3),f=1;for(;f<i*2;)f<<=1;let p=f-1,m=new Int32Array(f),h=0;for(let e=0;e<i;e++){let t=3*e,n=Math.trunc(a[t+0]*s),r=Math.trunc(a[t+1]*s),i=Math.trunc(a[t+2]*s),o=(Math.imul(n,73856093)^Math.imul(r,19349663)^Math.imul(i,83492791))&p;for(;;){let t=m[o];if(t===0){let t=3*h;d[t+0]=n,d[t+1]=r,d[t+2]=i,m[o]=h+1,u[e]=h++;break}let a=3*(t-1);if(d[a+0]===n&&d[a+1]===r&&d[a+2]===i){u[e]=t-1;break}o=o+1&p}}let g=new Int32Array(h+1);for(let e=0;e<i;e++)g[u[e]+1]++;for(let e=0;e<h;e++)g[e+1]+=g[e];let _=new Int32Array(i),v=g.slice(0,h);for(let e=0;e<c;e++){let t=3*e;_[v[u[t+0]]++]=e,_[v[u[t+1]]++]=e,_[v[u[t+2]]++]=e}let y=new Float32Array(i*3);for(let e=0;e<c;e++){let t=3*e,n=l[t+0],r=l[t+1],i=l[t+2];for(let e=0;e<3;e++){let a=t+e,s=u[a],c=0,d=0,f=0;for(let e=g[s],t=g[s+1];e<t;e++){let t=3*_[e],a=l[t+0],s=l[t+1],u=l[t+2];n*a+r*s+i*u>o&&(c+=a,d+=s,f+=u)}let p=1/(Math.sqrt(c*c+d*d+f*f)||1);y[3*a+0]=c*p,y[3*a+1]=d*p,y[3*a+2]=f*p}}return n.setAttribute(`normal`,new Y(y,3,!1)),n}function Pc(e,t,n=new Map){let r=e.isInterleavedBufferAttribute,i=r?e.data:e,a=r?i.stride:e.itemSize,o=r?n.get(i):void 0;if(o===void 0){let s=new i.array.constructor(t.length*a);for(let e=0;e<t.length;e++)for(let n=0;n<a;n++)s[e*a+n]=i.array[t[e]*a+n];o=r?new i.constructor(s,a,i.meshPerAttribute):new e.constructor(s,e.itemSize,e.normalized,e.meshPerAttribute),o.setUsage(i.usage),r&&n.set(i,o)}let s=r?new e.constructor(o,e.itemSize,e.offset,e.normalized):o;return s.name=e.name,r||(s.gpuType=e.gpuType),s}var Fc={pink:`#FF8FB8`,hotpink:`#FF4F9A`,lavender:`#D9CCFF`,lavenderDark:`#B9A6F5`,butter:`#FBEA9A`,mint:`#8FE3C8`,sky:`#A8DCFF`,peach:`#FFC2A8`,cream:`#FFF7F0`,gold:`#FFC83D`,ink:`#2B2330`},Ic=null;function Lc(){return Ic||(Ic=new k(new Uint8Array(Et.bands.length*4),Et.bands.length,1,Dt),Ic.minFilter=Ic.magFilter=Ce,Ic.generateMipmaps=!1,Rc()),Ic}function Rc(){if(!Ic)return;let e=Ic.image.data;Et.bands.forEach((t,n)=>t.forEach((t,r)=>e[n*4+r]=Math.round(t*255))),Et.bands.forEach((t,n)=>e[n*4+3]=255),Ic.needsUpdate=!0}var zc=new Map;function Bc(e=`#ffffff`,t=!1){let n=`${new X(e).getHexString()}|${t}`,r=zc.get(n);return r||(r=new ct({color:e,vertexColors:t,gradientMap:Lc()}),zc.set(n,r)),r}function Vc(e,t,n=1,r){let i=t?ko(t):void 0;i&&(e.userData.lightStyle=t);let a=i?n:1,[o,s,c]=i?.sunAt??[5,10,7],l=new qe(`#FFF7F0`,(i?1-i.sun:Et.ambient)*Math.PI),u=new ie(`#FFF7F0`,(i?.sun??Et.sun)*Math.PI);return u.position.set(o*a,s,c),e.add(l,u,u.target),r&&(e.userData.sunReach={at:u.target.position,r}),{ambient:l,sun:u,follow(e,t,n){u.target.position.set(e,t,n),u.position.set(e+o*a,t+s,n+c),l.intensity=(i?1-i.sun:Et.ambient)*Math.PI,u.intensity=(i?.sun??Et.sun)*Math.PI}}}var Hc=1.5,Uc=Fc.hotpink,Wc={uRes:{value:new J(1,1)},...vt.clone(Z.fog)},Gc=`
  #include <fog_pars_vertex>
  uniform vec2 uRes;
  uniform float uBias;
  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    // Slid toward the camera along its own view ray (same spot on screen, only nearer), so a line where one piece
    // rests on another (bangs on the forehead) isn't hidden by the surface it rests on.
    mvPosition.xyz -= normalize(mvPosition.xyz) * uBias;
    vec4 clip = projectionMatrix * mvPosition;
    vec3 n = normalMatrix * normal;
    vec2 dir = (projectionMatrix * vec4(n, 0.0)).xy;
    float len = length(dir);
    dir = len > 1e-5 ? dir / len : vec2(0.0);
    // Thinner lines on things far away, never thicker than PX.
    float w = ${Hc.toFixed(2)} * clamp(14.0 / max(clip.w, 1.0), 0.55, 1.0);
    clip.xy += dir * w * 2.0 / uRes * clip.w;
    gl_Position = clip;
    #include <fog_vertex>
  }
`,Kc=`
  #include <fog_pars_fragment>
  uniform vec3 uColor;
  void main() {
    gl_FragColor = vec4(uColor, 1.0);
    #include <fog_fragment>
  }
`,qc=new Map;function Jc(e,t){let n=`${e}|${t}`,r=qc.get(n);return r||(r=new Ue({uniforms:{...Wc,uColor:{value:new X(e)},uBias:{value:t}},vertexShader:Gc,fragmentShader:Kc,side:1,fog:!0}),qc.set(n,r)),r}var Yc=new WeakMap;function Xc(e,t={}){Yc.set(e,t)}function Zc(e){let t=Yc.get(e);if(!t)return;let n=n=>{for(let t of[`position`,`normal`])n.setAttribute(t,e.attributes[t]);return n.index=e.index,n.setDrawRange(0,t.count??1/0),n},r=$c.get(e);r&&(r.dispose(),n(r)),t.hull=()=>n(new et)}function Qc(e,t){let n=e.clone();for(let e of Object.keys(n.attributes))e!==`position`&&n.deleteAttribute(e);t!==void 0&&n.index&&n.setIndex(Array.from(n.index.array.slice(0,t)));let r=jc(n,.001);return n.dispose(),r.computeVertexNormals(),r}var $c=new WeakMap;function el(e,t){let n=$c.get(e);if(!n){let r=t.hull?.()??Qc(e,t.count),i=()=>{e.removeEventListener(`dispose`,i),$c.delete(e),r.dispose()};e.addEventListener(`dispose`,i),$c.set(e,n=r)}return n}var tl=new WeakMap;function nl(e,t){let n=[];e.traverse(e=>{let t=e instanceof Pe&&Yc.get(e.geometry);t&&n.push([e,t])});for(let[e,r]of n){let n=tl.get(e);if(!n){if(t===null)continue;n=new Pe(el(e.geometry,r)),n.raycast=()=>{},n.onBeforeRender=e=>void e.getSize(Wc.uRes.value),tl.set(e,n),e.add(n)}n.visible=t!==null,t!==null&&(n.material=Jc(t,r.bias??0))}}function rl(e,t,n,r){let i=new Uint8Array(e*t*4);for(let a=0;a<t;a++)for(let o=0;o<e;o++){let s=((t-1-a)*e+o)*4;i[s]=n[0],i[s+1]=n[1],i[s+2]=n[2],i[s+3]=Math.round(Math.min(1,Math.max(0,r(o+.5,a+.5)))*255)}let a=new k(i,e,t,Dt,pt);return a.magFilter=mt,a.minFilter=ot,a.generateMipmaps=!0,a.needsUpdate=!0,a}function il(e,t,n){let r=e/t;if(r<=n[0][0])return n[0][1];for(let e=1;e<n.length;e++){let[t,i]=n[e];if(r<=t){let[a,o]=n[e-1];return o+(i-o)*(r-a)/(t-a||1)}}return n[n.length-1][1]}var al=e=>1-e.reduce((e,t)=>e*(1-t),1),ol=(e={})=>new It().compose(new F(...e.at??[0,0,0]),new fe().setFromEuler(new me(...e.rot??[0,0,0],e.order??`XYZ`)),new F(...e.scale??[1,1,1])),sl=new X;function cl(e,t,n={},r=!1){let i=e.index&&!r?e.toNonIndexed():e;i!==e&&e.dispose();for(let e of Object.keys(i.attributes))e!==`position`&&e!==`normal`&&i.deleteAttribute(e);i.applyMatrix4(ol(n)),sl.set(t);let a=i.attributes.position.count,o=new Float32Array(a*3);for(let e=0;e<a;e++)o.set([sl.r,sl.g,sl.b],e*3);return i.setAttribute(`color`,new Y(o,3)),i}var Q={box:(e,t,n,r,i)=>cl(new Ot(e,t,n),r,i,!0),rbox:(e,t,n,r,i,a)=>cl(new Oc(e,t,n,2,Math.min(r,e/2,t/2,n/2)*.999),i,a,!0),cyl:(e,t,n,r,i,a=16,o=1)=>cl(new L(e,t,n,a,o),r,i,!0),cone:(e,t,n,r,i=16)=>cl(new Lt(e,t,i),n,r,!0),sphere:(e,t,n,r=18)=>cl(new St(e,r,Math.round(r*.7)),t,n,!0),capsule:(e,t,n,r)=>cl(new at(e,t,5,14),n,r,!0),torus:(e,t,n,r,i=Math.PI*2,a=24,o=8)=>cl(new ft(e,t,o,a,i),n,r,!0),prism:(e,t,n,r)=>{let i=new Ve(e.map(([e,t])=>new J(e,t)));return cl(new j(i,{depth:t,bevelEnabled:!1}).translate(0,0,-t/2),n,r)}};function ll(e,t){let{position:n,color:r}=e.attributes;for(let e=0;e<n.count;e++){let i=t(n.getX(e),n.getY(e),n.getZ(e),e);r.setXYZ(e,i.r,i.g,i.b)}return e}function $(e,t,n,r){let i=Q.sphere(1,e,{},t),a=i.attributes.position,o=new F;for(let e=0;e<a.count;e++)n(o.fromBufferAttribute(a,e)),a.setXYZ(e,o.x,o.y,o.z);i.computeVertexNormals();let s=i.attributes.normal,c=new Map,l=e=>`${Math.round(a.getX(e)*1e4)},${Math.round(a.getY(e)*1e4)},${Math.round(a.getZ(e)*1e4)}`;for(let e=0;e<a.count;e++){let t=l(e),n=c.get(t);n?n.add(o.fromBufferAttribute(s,e)):c.set(t,new F().fromBufferAttribute(s,e))}for(let e=0;e<a.count;e++){let t=o.copy(c.get(l(e))).normalize();s.setXYZ(e,t.x,t.y,t.z)}return i.applyMatrix4(ol(r))}function ul(e,t,n){let r=[...e].sort((e,t)=>e.z-t.z),i=r[0].pts.length,a=[],o=[],s=new X,c=(e,t,n,r)=>{a.push(...e,...t,...n),s.set(r);for(let e=0;e<3;e++)o.push(s.r,s.g,s.b)},l=e=>Array.isArray(t)?t[e%t.length]:t,u=(e,t)=>[e.pts[t%i][0],e.pts[t%i][1],e.z];for(let e=0;e+1<r.length;e++)for(let t=0;t<i;t++){let n=u(r[e],t),i=u(r[e],t+1),a=u(r[e+1],t+1),o=u(r[e+1],t);c(n,i,a,l(t)),c(n,a,o,l(t))}for(let[e,t]of[[r[0],-1],[r[r.length-1],1]]){let n=[e.pts.reduce((e,t)=>e+t[0],0)/i,e.pts.reduce((e,t)=>e+t[1],0)/i,e.z];for(let r=0;r<i;r++)t>0?c(n,u(e,r),u(e,r+1),l(r)):c(n,u(e,r+1),u(e,r),l(r))}let d=new et;return d.setAttribute(`position`,new Y(new Float32Array(a),3)),d.applyMatrix4(ol(n)),d.computeVertexNormals(),d.setAttribute(`color`,new Y(new Float32Array(o),3)),d}function dl(e){if(e.some(e=>e.index))for(let t of e)t.index||t.setIndex(fl(t.attributes.position.count));let t=kc(e,!1);for(let t of e)t.dispose();if(!t)throw Error(`merge: parts have different attributes`);return t}var fl=e=>{let t=e>65535?new Uint32Array(e):new Uint16Array(e);for(let n=0;n<e;n++)t[n]=n;return new Y(t,1)};function pl(e,t,n=!0){let r=new ue;return r.add(new Pe(t.add(e),Bc(`#ffffff`,!0))),n&&Xc(e),r}function ml(e,t,n){let r=e.reduce((e,t)=>e+(t.index??t.attributes.position).count,0),i=dl([...e,...t]),a=pl(i,n,!1);return r&&Xc(i,{count:r}),a}var hl=null;function gl(e,t){hl??=rl(64,64,[43,35,48],(e,t)=>il(Math.hypot(e-32,t-32),32,[[0,.34],[.62,.2],[1,0]]));let n=new Pe(t.add(new Ie(e*2,e*2)),vl());return n.rotation.x=-Math.PI/2,n.userData.blobShadow=!0,n.position.y=.012,n.renderOrder=1,n}var _l=null,vl=()=>_l??=new re({map:hl,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4}),yl=new It,bl=new fe,xl=new F,Sl=new F,Cl=new fe().setFromAxisAngle(new F(1,0,0),-Math.PI/2),wl=class{o;mesh;pool=[];next=0;live=0;palette;constructor(e,t){this.o=e;let n=e.kind===`foam`?new Ge(.5,16):new Be(.5,0),r=new re({color:e.color??`#FFFFFF`,transparent:(e.opacity??1)<1,opacity:e.opacity??1,depthWrite:e.kind!==`foam`});e.kind===`foam`&&(r.polygonOffset=!0,r.polygonOffsetFactor=-2),this.mesh=t.add(new $e(t.add(n),t.add(r),e.count)),this.mesh.instanceMatrix.setUsage(ce),this.mesh.frustumCulled=!1,this.mesh.renderOrder=+(e.kind===`foam`);for(let t=0;t<e.count;t++)this.pool.push({x:0,y:0,z:0,vx:0,vy:0,vz:0,age:1,life:0,size:0,color:0});if(this.palette=(e.colors??[]).map(e=>new X(e)),this.palette.length)for(let t=0;t<e.count;t++)this.mesh.setColorAt(t,this.palette[0]);this.mesh.count=0}emit(e,t,n,r,i,a,o,s,c=-1){let l=this.pool[this.next];this.next=(this.next+1)%this.pool.length,l.x=e,l.y=t,l.z=n,l.vx=r,l.vy=i,l.vz=a,l.age=0,l.life=o,l.size=s,l.color=this.palette.length?c>=0?c%this.palette.length:Math.floor(Math.random()*this.palette.length):0}burst(e,t,n,r,i,a,o=.22,s=-1){for(let c=0;c<r;c++){let r=Math.random()*Math.PI*2,c=i*(.4+Math.random()*.6);this.emit(e,t,n,Math.cos(r)*c,a*(.6+Math.random()*.6),Math.sin(r)*c,.5+Math.random()*.4,o*(.6+Math.random()*.8),s)}}get busy(){return this.live>0}update(e){if(this.live===0&&!this.pool.some(e=>e.age<e.life)){this.mesh.visible=!1;return}let t=this.o.kind===`foam`,n=0;for(let r of this.pool){if(r.age>=r.life||(r.age+=e,r.age>=r.life))continue;let i=r.age/r.life;r.x+=r.vx*e,r.z+=r.vz*e;let a;t?(r.vx*=Math.exp(-2*e),r.vz*=Math.exp(-2*e),a=r.size*Math.sqrt(Math.min(1,i*4))*(1-i*i),bl.copy(Cl)):(r.vy-=(this.o.gravity??14)*e,r.y+=r.vy*e,r.y<0&&(r.age=r.life),a=r.size*(1-i),bl.identity()),yl.compose(xl.set(r.x,r.y,r.z),bl,Sl.set(a,a,a)),this.palette.length&&this.mesh.setColorAt(n,this.palette[r.color]),this.mesh.setMatrixAt(n++,yl)}if(this.live=n,this.mesh.count=n,this.mesh.visible=n>0,n===0)return;let r=this.mesh.instanceMatrix;r.clearUpdateRanges(),r.addUpdateRange(0,n*16),r.needsUpdate=!0;let i=this.mesh.instanceColor;i&&(i.clearUpdateRanges(),i.addUpdateRange(0,n*3),i.needsUpdate=!0)}};function Tl(e){return 1-.9*a(0,.072,e)*(1-a(.111,.245,e))}var El=class{left=.85+3*Math.random();age=1;pair=!1;update(e){return this.left-=e,this.left<=0&&(this.pair=!this.pair&&Math.random()<.14,this.left=this.pair?.34:2.3+Math.random()*3.6,this.age=0),this.age+=e,this.age<.245?Tl(this.age):1}},Dl=new WeakMap;function Ol(e,t){Dl.set(e,{open:1,move:t})}function kl(e){return Dl.get(e)?.open??1}function Al(e,t){let n=Dl.get(e);n&&n.open!==t&&(n.open=t,n.move(t))}var jl=`
  vec2 q = (vMapUv - 0.5) * uSocket.x;
  float widen = max(0., -uLids.x) + uLife.x;
  // Only the opening grows in surprise. Paint the iris on a separate
  // coordinate system, so looking to the side never bends a pupil.
  mat2 turn = mat2(uSocket.z, -uSocket.w, uSocket.w, uSocket.z);
  vec2 aperture = vec2(q.x, q.y / (1. + widen));
  vec4 eye = texture2D(map, 0.5 + aperture / uSocket.x);
  vec2 localEye = turn * aperture;
  float x = localEye.x / uSocket.y;
  float y = localEye.y;
  float aa = clamp(fwidth(y) * 0.63, 0.012, 0.2);
  vec2 p = (turn * (q - uLook.xy) - uIris.xy) / uIris.z;
  p.x /= uToy.y;
  float r = length(p);
  float edge = aa / uIris.z;
  float pupil = uIris.w * (1. + uLife.y);
  float iris = 1. - smoothstep(1. - edge, 1. + edge, r);
  float openEye = 1. - smoothstep(0.97 - aa, 1. + aa, length(vec2(x,y)));
  if (uRim.x < 0.25) openEye *= 1. - smoothstep(0.15, 0.21, y + 0.08*x*x);
  float gleam = smoothstep(0.04, 0.82, -p.y) * smoothstep(0.53, 0.92, r);
  // A dark limbal ring and a soft, jewel-coloured lower crescent.
  // (uRim.w: a plain toy's iris, flat with a thin edge and a crisp pupil.)
  float glossy = 1. - uRim.w;
  vec3 colour = mix(uPigment, uPigment * 0.23, smoothstep(-0.27, 0.73, p.y) * mix(0.22, 1., glossy));
  colour = mix(colour, uPigment * 2.42 + vec3(0.13, 0.067, 0.05), gleam * glossy);
  colour = mix(colour, vec3(0.024, 0.007, 0.014), smoothstep(mix(0.88, 0.81, glossy), 1., r) * mix(0.6, 1., glossy));
  float blur = 0.045 * mix(0.35, 1., glossy);
  colour = mix(colour, vec3(0.01, 0.005, 0.009), 1. - smoothstep(pupil - blur - edge, pupil + blur + edge, r));
  // A modelled toy's iris (uToy.x; eyes.ts TOY_EYES): plain brown paint, darker under the lid and warmer below, with a soft brown pupil.
  if (uToy.x > 0.5) {
    colour = uPigment * mix(uToyShade.x, uToyShade.y, smoothstep(uToyShade.z, uToyShade.w, p.y));
    colour *= 1. - 0.4 * smoothstep(0.88, 1., r);
    colour = mix(colour, uPigment * vec3(0.3, 0.32, 0.4), 1. - smoothstep(pupil - 0.05 - edge, pupil + 0.05 + edge, r));
  }
  // The light comes from the same side in both eyes (a plain toy's or vinyl toy's from the nose's side of each). A small parallax
  // shift leaves the glints on the cornea when the gaze changes.
  vec2 spec = p + turn * uLook.xy * 0.42;
  float spot = length((spec - uSpark.xy) * mix(vec2(1., 1.12), vec2(uToy.y, 1.), uToy.x));
  float gloss = 1. - smoothstep(uSpark.z - edge, uSpark.z + edge, spot);
  float pin = 1. - smoothstep(0.087 - edge, 0.087 + edge, length(spec + 1.31 * uSpark.xy));
  gloss = max(gloss, 0.84 * pin * uSpark.w);
  colour = mix(colour, vec3(1.), gloss);
  // The socket picture already contains the shadow of the upper lid.
  // An ink line, a lash or an opaque hood always covers the iris.
  eye.rgb *= mix(vec3(1.), colour, iris * openEye);

  float blink = uLook.w * (1. - uLids.z);
  float shut = uLids.z + blink;
  float bow = (uLids.w - 0.34 * blink) * (0.61 - x*x);
  float seam = bow + uLook.z * x - 0.07 * blink;
  float roof = uRim.x * sqrt(max(0., 1. - x*x));
  float top = mix(roof + 0.12 - max(0., uLids.x) + uLook.z*x, seam, shut);
  // The corners stay put while the upper lid sweeps down. The
  // lower lid rounds the opening and only rises late in the blink.
  float rim = -1.085 * sqrt(max(0., 1. - 0.96*x*x));
  float cheek = max(rim, -1.09 + uRim.y + uLids.y - 0.25*x*x);
  float bottom = mix(cheek, seam, shut * shut);
  float closing = smoothstep(0., 0.13, shut);
  float lid = max(smoothstep(0., 0.2, uLids.x), closing);
  float lower = max(closing, smoothstep(0., 0.14, uLids.y));
  float under = smoothstep(-aa, aa, top - y);
  float over = smoothstep(-aa, aa, y - bottom);
  float base = eye.a;
  eye.a *= mix(1., under, lid) * mix(1., over, lower) * (1. - smoothstep(0.88, 0.99, shut));
  eye.rgb *= 1. - lower * 0.45 * (1. - smoothstep(bottom, bottom + 0.06 + aa, y));
  eye.rgb *= 1. - lid * 0.41 * smoothstep(top - 0.32, top, y);

  // Warm translucent shade picks up the actual coat below the lid, even
  // on a patch of dark fur. A thin fold catches the light above the lash.
  float endK = 1. - smoothstep(0.71, 1.04, abs(x));
  float fold = y - top;
  float skin = lid * endK * (1. - under) * (1. - smoothstep(roof - 0.13, roof + 0.06, y));
  float shade = skin * (0.065 + 0.19 * exp(-6. * max(0., fold)));
  float shine = skin * 0.088 * (1. - smoothstep(0., 0.23, abs(fold - 0.25)));
  vec3 tint = mix(vec3(0.15, 0.038, 0.055), vec3(1., 0.81, 0.7), shine / max(0.001, shade + shine));
  float layer = (shine + shade) * (1. - eye.a);
  eye.rgb = mix(eye.rgb, tint, layer / max(0.001, eye.a + layer));
  eye.a += layer;

  // A tapered moving lash. Its outside corner follows the top lid down.
  float width = (0.081 - 0.028*x + 0.014*shut) * sqrt(endK);
  float ink = 1. - smoothstep(width - aa, width + aa, abs(fold));
  ink *= lid * smoothstep(0., 0.21, endK) * mix(base, 1., smoothstep(0.15, 0.68, shut));
  float wing = clamp((-x - 0.63) / 0.53, 0., 1.);
  float flick = abs(y - (uLids.w - 0.34 * blink) * (0.61 - 0.52) + 0.07 * blink + 0.72 * uLook.z - 0.18 * wing*wing);
  ink = max(ink, uRim.z * smoothstep(0.5, 0.98, shut) * smoothstep(0., 0.28, wing) *
     (1. - smoothstep(0.65, 1., wing)) * (1. - smoothstep(0.06 - aa, 0.065 + aa, flick)));
  eye.rgb = mix(eye.rgb, mix(vec3(0.024, 0.01, 0.023), vec3(0.075, 0.02, 0.006), uToy.x), ink / max(0.001, ink + eye.a * (1. - ink)));
  eye.a += ink * (1. - eye.a);
  float glint = shut * endK * (1. - smoothstep(0.012, 0.086 + aa, abs(fold + width + 0.026)));
  glint *= 0.27 * (1. - eye.a);
  eye.rgb = mix(eye.rgb, vec3(1., 0.74, 0.6), glint / max(0.001, eye.a + glint));
  eye.a += glint;

  diffuseColor *= eye;
`;function Ml(e,t,n,r,i,a){let o=i.tilt*O,s=i.shine??1,c=i.style===`round`,l=c?i.plain??0:0,u=a.toy,d=new X(i.color),f=new Ft(a.cx,a.cy,a.r,i.pupil),p=new J(+!!u,a.squash??1),m=new Ft(...u?.shade??[1,1,0,1]),h=u?new Ft(u.shine[0],u.shine[1],u.shine[2]*s,0):new Ft((r&&l<.5?-1:1)*.31,.39,(c?.29:.243)*s,_((s-.46)*2.7)*(1-l)),g=new Ft(2*t,n,Math.cos(o),Math.sin(o)),v=new Ft(i.lid?.21:1-.5*i.hood,.62*i.cheek,+!!i.lashes,l),y=new Ft(0,0,0,0),b=new Ft(0,0,0,0),x=new Ft;return e.onBeforeCompile=e=>{e.uniforms.uIris={value:f},e.uniforms.uToy={value:p},e.uniforms.uToyShade={value:m},e.uniforms.uSpark={value:h},e.uniforms.uPigment={value:d},e.uniforms.uSocket={value:g},e.uniforms.uRim={value:v},e.uniforms.uLook={value:y},e.uniforms.uLids={value:b},e.uniforms.uLife={value:x},e.fragmentShader=`uniform vec2 uToy; uniform vec4 uSocket, uLook, uLids, uRim, uLife, uIris, uSpark, uToyShade; uniform vec3 uPigment;
`+e.fragmentShader.replace(`#include <map_fragment>`,jl)},{pose(e){let t=e.shut+(r?0:e.wink);b.set(e.lid,e.cheek,t,e.arc*t),y.set(r?-e.x:e.x,e.y,e.slant,y.w),x.y=e.pupil},blink(e){y.w=_((1-e)/.9),x.x=Math.max(0,e-1)}}}var Nl={width:1.02,iris:[.84,.84],irisAt:[.22,-.07],pupil:[.345,.345],pupilAt:[.02,-.05],shine:[.36,.32,.2],reach:1.5,scale:1.04,turn:.15},Pl={style:`painted`,color:`#633219`,width:1,height:1,iris:1,irisX:0,pupil:.62,irisY:0,hood:0,cheek:0,tilt:8,spacing:1,y:0,patch:1,lashes:!1,lashCount:3,lashLength:1,lidLine:0,rim:0,shine:1,lidShow:0,plain:0},Fl={iris:.8,irisAt:.15,hoodDrop:.5,cheekRise:.62,shine:[.3,.36,.29,.25],glint:[.4,-.44,.1],shineK:.8,line:[.03,.15],shadow:.4,shadowK:.32,socket:[.24,.2]},Il=[[-25,0],[0,.4],[25,.95],[70,1],[115,.75],[155,.3],[185,0]],Ll={monkey:{width:.95,height:.8,iris:1.06,irisX:.4,spacing:.77},bear:{width:1.05,height:.92,iris:1.06,irisX:.4,spacing:.9,color:`#8A5426`},hornbill:{width:.95,height:.85,iris:1.06,irisX:.4,spacing:1},pelican:{color:`#8A4A1C`,width:.95,height:.95,iris:1,irisX:.5,spacing:.95},hen:{width:.95,height:.85,iris:1.12,irisX:.5,spacing:.85,tilt:2},puppy:{width:1.1,height:1,iris:1.06,irisX:.4,spacing:.95,tilt:4},pony:{width:1.1,height:1,iris:1.06,irisX:.4,spacing:.95,tilt:4},buffalo:{width:1.05,height:.95,iris:1.06,irisX:.4,spacing:.9,tilt:5},beaver:{width:1.1,height:1,iris:1.06,irisX:.45,spacing:.95,tilt:4},panda:{width:1.1,height:1,iris:1.06,irisX:.4,spacing:.92,tilt:4},elephant:{width:1.1,height:1,iris:1.06,irisX:.4,spacing:.945,tilt:4},raccoon:{width:1,height:.92,iris:1.06,irisX:.4,spacing:.935,tilt:4},otter:{width:1,height:.92,iris:1.06,irisX:.4,spacing:.88,tilt:4},tortoise:{width:1,height:.92,iris:1.06,irisX:.4,spacing:.9,tilt:4},gecko:{width:.9,height:.7,iris:1.06,irisX:.4,spacing:.98,tilt:4}},Rl={width:1,height:.95,iris:1,irisX:.75,pupil:.5,irisY:0,hood:.12,cheek:0,tilt:2},zl={beaver:{color:`#69351B`,width:.94,height:.9,iris:.97,irisX:.35,pupil:.64,irisY:-.2,hood:.09,cheek:.21,tilt:9,spacing:.92,y:.01},moose:{color:`#79411E`,width:.91,height:.91,iris:.94,irisX:.29,pupil:.56,irisY:-.22,hood:.29,cheek:.09,tilt:3,spacing:.83,y:.07},otter:{color:`#7A4424`,width:.92,height:.92,iris:1,irisX:.5,pupil:.6,irisY:-.05,hood:.12,cheek:.1,tilt:4,spacing:.88,y:-.035},"sea-otter":{color:`#49302B`,width:.89,height:.86,iris:1.03,irisX:.36,pupil:.72,irisY:-.21,cheek:.17,tilt:5,spacing:.94},penguin:{color:`#573522`,width:.89,height:.85,iris:1,irisX:.36,pupil:.66,irisY:-.2,hood:.08,cheek:.14,tilt:6,spacing:.9,y:-.025},hornbill:{color:`#633219`,width:.85,height:.785,iris:.81,irisX:.6,pupil:.55,irisY:-.26,hood:.18,cheek:.06,tilt:4,spacing:.85,y:.1},tern:{color:`#394E69`,width:.87,height:.8,iris:.98,irisX:.32,pupil:.65,irisY:-.17,hood:.09,cheek:.15,tilt:9,spacing:.92,y:-.03},tiger:{color:`#984716`,width:.96,height:1.075,iris:1.045,irisX:.5,pupil:.73,irisY:-.235,hood:.08,cheek:.28,tilt:5,lidLine:.72,rim:.08,shine:.92,lashLength:.68},fox:{color:`#914711`,width:.93,height:.83,iris:.97,irisX:.36,pupil:.62,irisY:-.18,hood:.16,cheek:.21,tilt:12,spacing:.9,y:-.025},pony:{color:`#4C9A50`,width:.87,height:1.01,iris:.93,irisX:.03,pupil:.8,irisY:-.112,hood:.12,cheek:.16,tilt:5,spacing:.96,y:-.012,shine:.55,lashCount:3,lashLength:.85},tortoise:{color:`#D9781E`,width:1.05,height:.885,iris:.945,irisX:.22,pupil:.7,irisY:-.16,hood:.1,cheek:.12,tilt:9,spacing:.91,y:.03,lashCount:3,lashLength:.7,lidLine:.5,rim:.1,shine:.68,lidShow:.15},dragon:{color:`#914715`,width:.964,height:1.076,iris:.862,irisX:.06,pupil:.75,irisY:-.3,hood:.12,cheek:.28,tilt:4,lidLine:.48,shine:.45},puppy:{color:`#572816`,width:1.025,height:1,spacing:1,iris:.95,pupil:.69,irisX:.17,irisY:-.23,hood:.07,cheek:.18,tilt:4,shine:.52,lidLine:.31},panda:{color:`#33201A`,width:.8,height:.8,iris:1.2,irisX:1,pupil:.72,irisY:-.15,hood:0,cheek:0,tilt:0,spacing:.94,y:-.02,patch:1.25},bear:{width:.88,height:.88,iris:.8,irisX:.08,pupil:.6,irisY:-.08,hood:.2,cheek:.08,tilt:4,spacing:.84,lidLine:.6,rim:.6,shine:.5},polarbear:{width:.88,height:.88,iris:.8,irisX:.08,pupil:.6,irisY:-.08,hood:.2,cheek:.08,tilt:4,spacing:.84,lidLine:.6,rim:.6,shine:.5},buffalo:{color:`#5E3418`,spacing:.92},hen:{color:`#6A3818`,width:1,height:1,iris:.64,irisX:.15,pupil:.62,irisY:-.3,hood:1,cheek:0,tilt:10,spacing:.8,lidShow:1,lidLine:.35,rim:.3,shine:.5,lashCount:5,lashLength:1.3},pelican:{color:`#8A4A1C`,width:.85,height:.785,iris:.93,irisX:.35,pupil:.67,irisY:-.18,hood:.36,cheek:.1,tilt:5,spacing:.93,y:-.06},raccoon:{color:`#3E2416`,width:1,height:.97,iris:.98,irisX:.5,pupil:.72,irisY:-.18,hood:.05,cheek:0,tilt:2,spacing:.92},gecko:{color:`#C26A1A`,width:1,height:.92,iris:1.04,irisX:.14,pupil:.74,irisY:-.27,hood:.24,cheek:.12,tilt:4,spacing:1.18},elephant:{color:`#3A2418`,width:.95,height:.95,iris:.89,irisX:.2,pupil:.58,irisY:-.3,hood:0,cheek:.14,tilt:8,spacing:.92},monkey:{color:`#82491B`,height:.835,width:.85,tilt:3,spacing:.77,iris:.87,irisX:.2,irisY:-.22,pupil:.58,cheek:.16,hood:.06,rim:0,lidLine:0,shine:.65,y:.03}},Bl={style:`soft`,angle:-9,gap:1.5,length:.9,thickness:2.1,arch:.36,soft:.45,hairs:.5},Vl={style:`comma`,color:`#623520`,angle:-10,length:.86,gap:2.2,arch:.12,inner:.9,outer:.46},Hl={style:`line`,gap:1.35,angle:-5},Ul={style:`round`,...zl.monkey,lashes:!1,brow:null},Wl={style:`round`,lashes:!1,brow:null},Gl={style:`round`,brow:null},Kl={style:`painted`,color:`#3A2418`,width:.85,height:.785,iris:.97,irisX:0,tilt:7,spacing:.825,brow:{style:`straight`,color:`#2F2A3A`,thickness:1.4,angle:-6}},ql={style:`painted`,color:`#3A2418`,width:1,height:.885,iris:1,irisX:.15,tilt:7,spacing:.93,lashes:!0,brow:{style:`comma`,angle:-10,gap:1.4,color:`#53476F`}},Jl={unicorn:()=>({style:`painted`,brow:{style:`soft`,color:`#805178`}}),pony:({mane:e})=>({style:`round`,brow:{style:`bold`,color:Yl(e?.[0]??`#804A35`),angle:-20,gap:1.76,length:.86,thickness:.68,arch:.32}}),tiger:({dark:e})=>({style:`round`,brow:{style:`bold`,color:e,angle:-12,gap:1.4,length:.86,thickness:1.32,arch:.24,hairs:.44}}),fox:()=>D,panda:e=>r(e)?{...Gl,color:`#773F25`,iris:1.045,irisX:.16,pupil:.79,irisY:-.17,lidLine:.8,rim:.75,shine:1.1}:Gl,buffalo:({lashes:e})=>e?ql:Kl,beaver:({dark:e})=>({style:`round`,brow:{style:`swoop`,color:e,gap:1.3,angle:-5,length:.95,peak:.46,hairs:.43}}),moose:()=>({style:`round`,brow:{style:`bushy`,color:`#4C3027`,angle:-2,gap:1.45,length:1.04,arch:.21,inner:.86,outer:.32,soft:.48}}),otter:({dark:e})=>({style:`round`,brow:{style:`bold`,color:e,angle:-11,gap:1.05,length:1.15,thickness:1.25,arch:.3}}),"sea-otter":()=>({style:`round`,brow:{style:`soft`,color:`#594142`,length:.8,gap:1.18,angle:-4,thickness:1.3,hairs:.4}}),penguin:()=>({style:`round`,brow:{style:`dot`,color:`#615169`,angle:-1,gap:.75,thickness:.84}}),tern:()=>({style:`round`,brow:{style:`comma`,color:`#454054`,angle:4,gap:1.05,slide:.12,thickness:.91}}),hornbill:()=>({style:`round`,brow:{style:`soft`,color:`#302235`,angle:-6,gap:.7,length:.72,thickness:1.12}}),hen:()=>({style:`round`,lashes:!0,brow:{style:`line`,color:`#D9B48C`,gap:.9,angle:-9,arch:.3,thickness:.8}}),pelican:()=>({style:`round`,brow:{style:`soft`,color:`#5C3A2A`,thickness:1.25,gap:1.05,angle:-8,length:.8,arch:.3}}),tortoise:()=>({style:`round`,brow:null}),gecko:e=>Zl(e.fur),bear:({fur:e})=>h($l(e),{irisX:0,irisY:-.16,cheek:0,rim:.32,brow:{gap:2.2,length:1.01,inner:.9,soft:.12,hairs:0}}),polarbear:e=>$l(e.fur),dragon:({fur:e})=>({style:`round`,brow:{style:`bold`,color:Yl(e),gap:1.42,angle:5,length:.94,thickness:1.18,arch:.32,inner:.36,outer:.24}}),puppy:()=>({style:`round`,brow:Vl}),elephant:e=>Ql(e.fur),monkey:()=>Ul,raccoon:()=>Wl};function Yl(e){let[t,n,r]=tu(e);return nu(t,Math.min(.5,n),Math.min(.3,r*.62))}var Xl={style:`soft`,gap:.3,angle:-10,length:1.1,thickness:.7,arch:.4,peak:.5,inner:.2,outer:.2,soft:.3};function Zl(e){let[t,n,r]=tu(e);return{style:`round`,brow:{...Xl,color:nu(t,n*.72,r*.8)}}}function Ql(e){let[t,n]=tu(e),r=nu(t+20,Math.min(.2,n*.5),.24);return{style:`round`,color:`#3A2418`,lashes:!1,brow:{...Hl,color:r}}}function $l(e){let t=parseInt(e.slice(1),16),n=[t>>16,t>>8&255,t&255],[r,i,a]=tu(e),o=(Math.max(...n)-Math.min(...n))/255>.15?nu(r+10,Math.min(.76,Math.max(.5,i*1.6)),.44):`#8A5220`,s=Math.min(.6,.42/Math.max(a,.01)),c=`#`+n.map(e=>Math.round(e*s).toString(16).padStart(2,`0`)).join(``).toUpperCase();return{style:`round`,color:o,...a>.75?{lidLine:.35,rim:.2}:{},brow:{...Bl,color:c}}}function eu(e){return h(Jl[e.species](e),e.eye??{})}function tu(e){let t=parseInt(e.slice(1),16),n=(t>>16)/255,r=(t>>8&255)/255,i=(t&255)/255,a=Math.max(n,r,i),o=Math.min(n,r,i),s=(a+o)/2,c=a-o;if(!c)return[0,0,s];let l=c/(1-Math.abs(2*s-1));return[((a===n?(r-i)/c%6:a===r?(i-n)/c+2:(n-r)/c+4)*60+360)%360,l,s]}function nu(e,t,n){let r=r=>{let i=(r+e/30)%12;return Math.round(255*(n-t*Math.min(n,1-n)*Math.max(-1,Math.min(i-3,9-i,1))))};return`#`+[r(0),r(8),r(4)].map(e=>e.toString(16).padStart(2,`0`)).join(``).toUpperCase()}var ru={width:[.75,1.3],height:[.685,1.3],iris:[.6,1.2],irisX:[0,1],pupil:[.4,.85],irisY:[-.3,.3],hood:[0,1.2],cheek:[0,.6],tilt:[-4,16],spacing:[.77,1.3],y:[-.1,.1],lashCount:[2,7],lashLength:[.6,1.8],patch:[.7,1.6],lidLine:[0,1],rim:[0,1],shine:[.3,1.3],lidShow:[0,1],plain:[0,1]},iu={soft:{thick:.095,span:1,arch:.17,peak:.45,inner:.65,outer:.1,soft:.1,hairs:0},line:{thick:.07,span:1.04,arch:.24,peak:.42,inner:.4,outer:.05,soft:.35,hairs:.45},bold:{thick:.16,span:.96,arch:.2,peak:.52,inner:.3,outer:.08,soft:.3,hairs:.3},swoop:{thick:.16,span:.92,arch:.3,peak:.6,inner:1,outer:.05,soft:.45,hairs:.25},comma:{thick:.12,span:.55,arch:.16,peak:.55,inner:.65,outer:.1,soft:.1,hairs:0},dot:{thick:.115,span:.34,arch:.07,peak:.5,inner:1,outer:.75,soft:.2,hairs:0},straight:{thick:.11,span:1,arch:.06,peak:.5,inner:.65,outer:.1,soft:.1,hairs:0},bushy:{thick:.2,span:1,arch:.12,peak:.45,inner:.7,outer:.2,soft:.3,hairs:.8}},au={color:`#7A4A38`,gap:1,slide:0,angle:0,length:1,thickness:1},ou=su(`soft`);function su(e){let{arch:t,peak:n,inner:r,outer:i,soft:a,hairs:o}=iu[e];return{style:e,...au,arch:t,peak:n,inner:r,outer:i,soft:a,hairs:o}}var cu={gap:[.3,2.2],slide:[-.5,.5],angle:[-25,25],length:[.5,1.4],thickness:[.4,2.2],arch:[-.15,.5],peak:[.2,.8],inner:[0,1],outer:[0,1],soft:[0,1],hairs:[0,1]};function lu(e){if(!e)return null;let t=su(e.style&&b.includes(e.style)?e.style:`soft`);e.color&&/^#[0-9a-f]{6}$/i.test(e.color)&&(t.color=e.color);for(let n of S){let[r,i]=cu[n],a=e[n]===void 0?NaN:Number(e[n]);Number.isFinite(a)&&(t[n]=Math.min(i,Math.max(r,a)))}return t}function uu(e,t){let n=e?.style===`round`?{...Rl,...t&&zl[t]}:t&&Ll[t],r={...Pl,...n,...e};for(let e of Object.keys(ru)){let[t,n]=ru[e],i=Number(r[e]);r[e]=Number.isFinite(i)?Math.min(n,Math.max(t,i)):Pl[e]}return r.lashCount=Math.round(r.lashCount??3),/^#[0-9a-f]{6}$/i.test(r.color)||(r.color=Pl.color),T.includes(r.style)||(r.style=Pl.style),r}function du(e){let t=Math.min(1.4,Nl.width*e.width/e.height),n=Math.min(e.iris*Math.sqrt(t/Nl.width),t*.86/Nl.iris[0],.97/Nl.iris[1]),r=Nl.iris[0]*n,i=Nl.iris[1]*n,a=(t-r-.02)*(1-e.irisX),o=Nl.irisAt[1]+e.irisY;return{A:t,ia:r,ib:i,icx:a,icy:o,pupil:[Nl.pupil[0]*(r/Nl.iris[0]),Nl.pupil[1]*(i/Nl.iris[1])],pupilAt:[a+Nl.pupilAt[0],o+Nl.pupilAt[1]],shine:[a+(Nl.shine[0]-Nl.irisAt[0])*n,o+(Nl.shine[1]-Nl.irisAt[1])*n,Nl.shine[2]*n],tilt:e.tilt*Math.PI/180,reach:fu(t,e)}}var fu=(e,t)=>Math.max(Nl.reach,e+.42)+(t.style===`round`&&t.lashes?.45*Math.max(0,(t.lashLength??1)-1):0),pu=e=>[parseInt(e.slice(1,3),16),parseInt(e.slice(3,5),16),parseInt(e.slice(5,7),16)],mu=(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n],hu=e=>e<0?0:e>1?1:e,gu=(e,t)=>Math.sqrt(e*e+t*t),_u=(e,t,n)=>{let r=hu((n-e)/(t-e));return r*r*(3-2*r)};function vu([e,t,n]){e/=255,t/=255,n/=255;let r=Math.max(e,t,n),i=Math.min(e,t,n),a=(r+i)/2,o=r-i;if(o<1e-6)return[0,0,a];let s=a>.5?o/(2-r-i):o/(r+i);return[(r===e?(t-n)/o+(t<n?6:0):r===t?(n-e)/o+2:(e-t)/o+4)/6,s,a]}function yu(e,t,n){if(t<1e-6)return[n*255,n*255,n*255];let r=n<.5?n*(1+t):n+t-n*t,i=2*n-r,a=e=>(e-=Math.floor(e),e<1/6?i+(r-i)*6*e:e<.5?r:e<2/3?i+(r-i)*(2/3-e)*6:i);return[a(e+1/3)*255,a(e)*255,a(e-1/3)*255]}var bu=pu(`#2E1A16`),xu=pu(`#5A3A34`),Su=[255,255,255],Cu=pu(`#D6CEE2`),wu=pu(`#E4DDEA`),Tu=pu(`#FDFBFF`),Eu=pu(`#5B4A78`),Du=pu(`#3A2438`),Ou=pu(`#6E4E58`),ku=pu(`#8A5230`);function Au(e,t){e[t]=bu[0],e[t+1]=bu[1],e[t+2]=bu[2]}function ju(e,t,n,r){let i=(1+(t+r)/Math.min(e,1))**2;return(t,a)=>{if((t/e)**2+a*a<i)return!1;for(let e of n)if(t>=e.box[0]-r&&t<=e.box[2]+r&&a>=e.box[1]-r&&a<=e.box[3]+r)return!1;return!0}}function Mu(e,t,n,r,i,a){let o=(e-n)/i,s=(t-r)/a,c=gu(o,s);if(c<1e-6)return-Math.min(i,a);let l=gu(o/i,s/a)/c;return(c-1)/l}function Nu(e,t){if(t<=e[0][0])return e[0][1];for(let n=1;n<e.length;n++)if(t<=e[n][0]){let[r,i]=e[n-1],[a,o]=e[n];return i+(o-i)*(t-r)/(a-r)}return e[e.length-1][1]}var Pu=[[-6,0],[10,.17],[35,.27],[65,.25],[95,.18],[125,.1],[150,.04],[168,0]];function Fu(e,t,n,r){let i=[],a=[];for(let o=0;o<=14;o++){let s=o/14,c=1-s;i.push([c*c*e[0]+2*c*s*t[0]+s*s*n[0],c*c*e[1]+2*c*s*t[1]+s*s*n[1]]),a.push(r*(1-s)**.85+.004)}let o=i.map(e=>e[0]),s=i.map(e=>e[1]);return{pts:i,r:a,box:[Math.min(...o)-r,Math.min(...s)-r,Math.max(...o)+r,Math.max(...s)+r]}}function Iu(e,t,n){if(t<e.box[0]||t>e.box[2]||n<e.box[1]||n>e.box[3])return 1;let r=1;for(let i=1;i<e.pts.length;i++){let[a,o]=e.pts[i-1],[s,c]=e.pts[i],l=s-a,u=c-o,d=hu(((t-a)*l+(n-o)*u)/(l*l+u*u||1)),f=gu(t-a-l*d,n-o-u*d)-(e.r[i-1]+(e.r[i]-e.r[i-1])*d);f<r&&(r=f)}return r}function Lu(e,t){let n=t*Math.PI/180,r=[-Math.cos(n)/e,Math.sin(n)],i=gu(r[0],r[1]);return{at:[-e*Math.cos(n),Math.sin(n)],out:[r[0]/i,r[1]/i]}}function Ru(e){let t=(t,n,r,i)=>{let{at:a,out:o}=Lu(e,t),s=[o[0]-i,o[1]+.1],c=gu(s[0],s[1]),l=[s[0]/c,s[1]/c],u=[a[0]-o[0]*.04,a[1]-o[1]*.04],d=[u[0]+l[0]*n,u[1]+l[1]*n+.04];return Fu(u,[u[0]+l[0]*n*.55,u[1]+l[1]*n*.55-.015],d,r)},{at:n}=Lu(e,12);return[Fu([n[0]+.1,n[1]+.02],[n[0]-.06,n[1]-.01],[n[0]-.2,n[1]-.07],.11),t(34,.19,.075,.6),t(56,.15,.06,.5)]}var zu=e=>(t,n,r,i)=>{let{at:a,out:o}=Lu(e,t),s=[a[0]-o[0]*.03,a[1]-o[1]*.03];return Fu(s,[s[0]+n*.6,s[1]+r*.35],[s[0]+n,s[1]+r],i)},Bu={vinyl:{width:1.01,iris:.93,squash:.9,irisAt:.02,lid:.13,round:[[-22,0],[5,.55],[40,.95],[75,1],[105,.8],[140,.3],[175,0]],line:pu(`#54280F`),lash:pu(`#74401C`),lashes:e=>[zu(e)(27,-.42,.1,.15),zu(e)(42,-.48,.3,.17),zu(e)(58,-.4,.3,.15)],shine:[.33,.36,.265],shade:[1.25,.58,-.75,.85]},doll:{width:.967,iris:.985,squash:.78,irisAt:.01,lid:.27,round:[[-4,0],[8,.4],[25,.8],[50,1],[90,1],[115,.8],[140,.42],[165,.14],[185,0]],line:pu(`#33170B`),lash:pu(`#33170B`),lashes:e=>[zu(e)(8,-.3,.1,.17),zu(e)(22,-.36,.2,.17),zu(e)(36,-.38,.29,.16)],shine:[.37,.48,.21],shade:[1.2,.42,-.9,-.1]}},Vu=e=>e.style===`vinyl`||e.style===`doll`?Bu[e.style]:null;function Hu(e,t){let n=Math.min(1.4,e.width*t.width/t.height),r=Math.min(e.iris*t.iris,Math.max(.97,e.iris),n/e.squash);return{A:n,r,toy:e,squash:e.squash,cx:(n-r*e.squash)*(1-t.irisX),cy:e.irisAt+t.irisY,tilt:t.tilt*Math.PI/180,reach:Math.max(fu(n,t),1.26*(1+e.lid))}}function Uu(e,t,n){let r=new Uint8Array(n*n*4),{A:i,r:a,squash:o,cx:s,cy:c,tilt:l,reach:u}=Hu(e,t),d=2*u/n,f=e=>hu(.5-e/d),p=t.lashes?e.lashes(i):[],m=Math.cos(l),h=Math.sin(l),g=ju(i,e.lid,p,d);for(let t=0;t<n;t++){let l=(t+.5)/n*2*u-u;for(let _=0;_<n;_++){let v=(_+.5)/n*2*u-u,y=v*m+l*h,b=l*m-v*h,x=(t*n+_)*4;if(g(y,b)){Au(r,x);continue}let S=e.line,C=0,w=(e,t)=>{if(t<=0)return;let n=t+C*(1-t);S=mu(S,e,C<=0?1:t/n),C=n};for(let t of p){let n=Iu(t,y,b);n<d&&w(mu(e.line,e.lash,_u(-.01,-.07,n)),f(n))}let T=Mu(y,b,0,0,i,1),E=Math.atan2(b,-y/i)*180/Math.PI,D=e.lid*Nu(e.round,E);D>0&&w(e.line,f(T-D)*_u(0,.03,D));let O=Mu(y,b,s,c,a*o,a),k=_u(-.06,-.02,O),A=mu(Su,Cu,_u(.12,0,O)*.6*_u(-.15,-.5,y)*k);A=mu(A,Cu,_u(.35,.95,b)*.75*k),w(mu(A,wu,_u(-.12,0,T)*.6*k),f(T)),w(e.line,f(Math.abs(T+.012)-.02)*_u(.05,0,O)*_u(-.2,.25,y)*.7),r[x]=Math.round(S[0]),r[x+1]=Math.round(S[1]),r[x+2]=Math.round(S[2]),r[x+3]=Math.round(C*255)}}return r}function Wu(e){let t=Math.min(1.4,Nl.width*e.width/e.height),n=Math.min(Fl.iris*e.iris*Math.sqrt(t/Nl.width),t-.06),r=(t-n-.06+.09*(e.plain??0))*(1-e.irisX),i=Fl.irisAt+e.irisY,a=1-Fl.hoodDrop*e.hood,o=(n,r)=>r>0&&e.hood>0?Mu(n,r,0,0,t,a):-1/0,[s,c]=[t*1.35,.75],l=-1-c+Fl.cheekRise*e.cheek;return{A:t,r:n,cx:r,cy:i,lidTo:o,cheekTo:(t,n)=>e.cheek>0?-Mu(t,n,0,l,s,c):-1/0,tilt:e.tilt*Math.PI/180,reach:fu(t,e)}}function Gu(e,t,n=!1,r=!1){let i=new Uint8Array(t*t*4),{A:a,r:o,cx:s,cy:c,lidTo:l,cheekTo:u,tilt:d,reach:f}=Wu(e),p=2*f/t,m=e=>hu(.5-e/p),[h,g,_]=vu(pu(e.color)),v=pu(e.color),y=yu(h,Math.min(1,g*1.1),_*.42),b=yu(h,Math.min(1,g*.9),_*.22),x=yu(h,Math.min(1,g*1.2+.1),Math.min(.8,_+(1-_)*.5)),S=yu(h,g*.35,.05),C=o*e.pupil,w=n?-1:1,T=e.shine??1,E=Fl.shineK+(1-Fl.shineK)*hu((1-T)/.5),D=_u(.5,.85,T),[O,k,A,j]=[s+w*Fl.shine[0]*o,c+Fl.shine[1]*o,Fl.shine[2]*o*T,Fl.shine[3]*o*T],[M,N,P]=[s-w*Fl.glint[0]*o,c+Fl.glint[1]*o,Fl.glint[2]*o],F=e.lidLine??0,I=e.rim??0,L=mu(xu,bu,F),R=e.hood>0?e.lidShow??0:0,ee=e.lashes?Ku(a,1-Fl.hoodDrop*e.hood,e.lashCount??3,e.lashLength??1):[],te=e.lid?pu(e.lid):null,ne=Math.cos(d),re=Math.sin(d),ie=ju(a,Fl.socket[0],ee,p);for(let n=0;n<t;n++){let d=(n+.5)/t*2*f-f;for(let h=0;h<t;h++){let g=(h+.5)/t*2*f-f,_=g*ne+d*re,w=d*ne-g*re;if(ie(_,w)){Au(i,(n*t+h)*4);continue}let T=bu,ae=0,z=(e,t)=>{if(t<=0)return;let n=t+ae*(1-t);T=mu(T,e,ae<=0?1:t/n),ae=n},B=Mu(_,w,0,0,a,1),oe=l(_,w),V=u(_,w),se=Math.max(B,oe,V),ce=Math.max(I*.8,Nu(Il,Math.atan2(w,-_/a)*180/Math.PI)),le=(Fl.line[0]+(Fl.line[1]-Fl.line[0])*ce)*(1+.5*F);if(se>0&&se<Fl.socket[0]&&z(Du,Fl.socket[1]*(1-_u(0,Fl.socket[0],se))*(.55+.45*_u(-.6,.9,w))),R>0&&oe>0&&B<.05&&V<=0&&(z(ku,R*(.2+.14*_u(.3,0,oe))*m(B)),z(L,R*.45*m(Math.abs(B+.012)-.014)*_u(0,.25,w))),se<le){let t=mu(Tu,wu,_u(-.42,0,B)*.8);t=mu(t,Su,_u(-.3,-.9,w)*.5),z(t,m(se));let n=gu(_-s,w-c)/o,i=(n-1)*o;if(!r&&i<p){let t=(w-c)/o,r=mu(v,y,_u(-.15,.85,t)*.8);r=mu(r,x,_u(-.05,-.85,t)*_u(e.pupil*.8,.9,n)*.85);let a=Math.sin(Math.atan2(w-c,_-s)*26)*.07*_u(e.pupil,.9,n)*(1-_u(.85,1,n));r=mu(r,a>0?x:y,Math.abs(a)),r=mu(r,b,_u(.8,1,n)*.9),z(r,Math.min(m(i),m(se))),z(S,_u(.04,-.04,(n*o-C)/o)*m(se))}z(Eu,_u(-Fl.shadow,0,Math.max(B,oe))*_u(-.2,.55,w)*Fl.shadowK*m(se)),r||z(Su,m(Mu(_,w,O,k,A,j))*m(se)*E),r||z(Su,m(gu(_-M,w-N)-P)*m(se)*.95*Fl.shineK*D),te&&z(te,m(.2+.08*(1-(_/a)**2)-w)*m(se));let l=Math.min(m(-se-.004),m(se-le));z(mu(Ou,L,_u(.15,.55,ce)),l*(.5+.5*_u(0,.4,ce)))}for(let e of ee){let t=Iu(e,_,w);t<p&&z(bu,m(t)*m(-se))}let ue=(n*t+h)*4;i[ue]=Math.round(T[0]),i[ue+1]=Math.round(T[1]),i[ue+2]=Math.round(T[2]),i[ue+3]=Math.round(ae*255)}}return i}function Ku(e,t,n=3,r=1){let i=(n,r,i,a)=>{let o=Lu(e,n),s=[o.at[0],o.at[1]*t],c=o.out,l=[-c[1],c[0]],u=[s[0]-c[0]*.09,s[1]-c[1]*.09],d=[u[0]+(c[0]+l[0]*a)*r*.6,u[1]+(c[1]+l[1]*a)*r*.6];return Fu(u,d,[d[0]+(c[0]+l[0]*a*.2)*r*.45,d[1]+(c[1]+l[1]*a*.2)*r*.45+r*.3],i)};if(n===3)return[i(12,.34*r,.12,.55),i(32,.42*r,.13,.6),i(54,.34*r,.11,.65)];let a=.125*Math.sqrt(3/n);return Array.from({length:n},(e,t)=>{let o=t/(n-1);return i(14+56*o,(.32+.1*Math.sin(Math.PI*Math.min(1,o*1.25)))*r,a*(1-.15*o),.5+.2*o)})}function qu(e,t=512,n=!1,r=!1){if(e.style===`round`)return Gu(e,t,n,r);let i=Vu(e);if(i)return Uu(i,e,t);let a=new Uint8Array(t*t*4),{A:o,ia:s,ib:c,icx:l,icy:u,pupil:[d,f],pupilAt:[p,m],shine:[h,g,_],tilt:v,reach:y}=du(e),b=2*y/t,x=e=>hu(.5-e/b),[S,C,w]=vu(pu(e.color)),T=pu(e.color),E=yu(S,Math.min(1,C*1.05),w*.42),D=yu(S,Math.min(1,C*1.08),Math.min(.8,w+(1-w)*.24)),O=yu(S,C*.7,w*.24),k=e.lashes?Ru(o):[],A=e.lashes?1:.8,j=e.lid?pu(e.lid):null,M=Math.cos(v),N=Math.sin(v),P=ju(o,.06,k,b);for(let e=0;e<t;e++){let n=(e+.5)/t*2*y-y;for(let i=0;i<t;i++){let v=(i+.5)/t*2*y-y,S=v*M+n*N,C=n*M-v*N;if(P(S,C)){Au(a,(e*t+i)*4);continue}let w=bu,F=0,I=(e,t)=>{if(t<=0)return;let n=t+F*(1-t);w=mu(w,e,F<=0?1:t/n),F=n},L=Mu(S,C,0,0,o,1),R=Math.atan2(C,-S/o)*180/Math.PI;if(L<.06){let e=mu(Su,Cu,_u(.25,.85,C)*.9);e=mu(e,wu,_u(-.14,0,L)*.8),I(e,x(L));let t=Mu(S,C,l,u,s,c);if(!r&&t<b){let e=(C-u)/c,n=gu((S-l)/s,e),r=mu(T,E,_u(-.2,.85,e)*.9);r=mu(r,D,_u(-.35,-.95,e)*.55*(1-_u(.9,1,n))),r=mu(r,E,_u(.75,1,n)*.55),r=mu(r,O,_u(.07,-.07,Mu(S,C,p,m,d,f))*.6),I(r,Math.min(x(t),x(L)))}if(r||I(Su,x(gu(S-h,C-g)-_)*x(L)),j){let e=.16+.1*(1-(S/o)**2);I(j,x(e-C)*x(L-.02)),I(bu,x(Math.abs(C-e)-.045*(.5+.5*_u(.6,-.8,S/o)))*x(L))}let n=j?.16+.1*(1-(S/o)**2):1/0;if(I(bu,x(Math.abs(L+.004)-.016)*.32*x(C-n)),!j&&R>0){let e=Nu(Pu,R)*A;e>0&&I(bu,Math.min(x(L-Math.min(.035,e*.3)),x(-(L+e))))}}for(let e of k){let t=Iu(e,S,C);t<b&&I(bu,x(t))}let ee=(e*t+i)*4;a[ee]=Math.round(w[0]),a[ee+1]=Math.round(w[1]),a[ee+2]=Math.round(w[2]),a[ee+3]=Math.round(F*255)}}return a}function Ju(e,t){let n=du(e).A,r=iu[t.style],i=r.thick*t.thickness,a=((1-Math.min(1,r.span))*.12+t.slide*.6)*n,o=-n*t.length*1.02*r.span+a,s=n*t.length*.72*r.span+a,c=Math.log(.5)/Math.log(t.peak),l=Math.tan(((e.tilt-8)*.6+t.angle)*Math.PI/180),u=new Float32Array(41),d=new Float32Array(41),f=new Float32Array(41),p=e=>Math.sin(Math.PI/2*hu(e))**.85,m=0;for(let e=0;e<=40;e++){let n=e/40;u[e]=o+(s-o)*n,d[e]=t.arch*(Math.sin(Math.PI*n**c)-.5)-l*u[e];let r=t.outer+(1-t.outer)*p(n/.55),a=t.inner+(1-t.inner)*p((1-n)/.45);f[e]=i*Math.max(.07,r*a),m=Math.max(m,Math.abs(u[e])+f[e],Math.abs(d[e])+f[e])}return{xs:u,ys:d,rs:f,N:40,thick:i,length:s-o,up:.98+.28*t.gap+i,reach:Math.max(.6,m+i*(.5*t.soft+.5*t.hairs)+.12)}}function Yu(e,t,n=Xu,r=Ju(e,t).reach){let i=new Uint8Array(n*n*4),{xs:a,ys:o,rs:s,N:c,thick:l,length:u}=Ju(e,t),d=2*r/n,f=pu(t.color),p=mu(f,bu,.55),m=mu(f,[255,255,255],.35),h=(f[0]*.3+f[1]*.59+f[2]*.11)/255>.8?.8:0,g=d*.75+t.soft*(.6*l+.025),_=t.hairs*l*.75,v=l+g+_+d,y=1/0,b=-1/0;for(let e=0;e<=c;e++)y=Math.min(y,o[e]),b=Math.max(b,o[e]);let x=e=>Math.min(n,Math.max(0,Math.round((e+r)/(2*r)*n))),S=(a[c]-a[0])/c,C=Math.ceil(v/S)+1;for(let e=x(y-v);e<x(b+v);e++){let d=(e+.5)/n*2*r-r;for(let y=x(a[0]-v);y<x(a[c]+v);y++){let v=(y+.5)/n*2*r-r,b=1/0,x=0,w=0,T=Math.floor((v-a[0])/S);for(let e=Math.max(0,T-C);e<Math.min(c,T+C+1);e++){let t=a[e],n=o[e],r=a[e+1]-t,i=o[e+1]-n,l=hu(((v-t)*r+(d-n)*i)/(r*r+i*i)),u=v-t-r*l,f=d-n-i*l,p=Math.sqrt(u*u+f*f),m=p-(s[e]+(s[e+1]-s[e])*l);m<b&&(b=m,x=(e+l)/c,w=r*f-i*u>0?p:-p)}if(b>g+_)continue;let E=x*u-w*1.5,D=.5+.5*Math.sin(E*86+1.9*Math.sin(E*31+1.3)+.8*Math.sin(E*190)),O=b+_*(D-.35)*(w>0?1:.55),k=1-_u(-g,g*.6,O);if(k*=1-.45*t.soft*(1-x)**2,k<=.004)continue;let A=h?mu(f,p,_u(-.04,0,b)*h):f;t.hairs&&(A=mu(A,D>.5?p:m,t.hairs*.22*Math.abs(D-.5)*2*_u(-l*.9,-l*.2,b)));let j=(e*n+y)*4;i[j]=Math.round(A[0]),i[j+1]=Math.round(A[1]),i[j+2]=Math.round(A[2]),i[j+3]=Math.round(k*255)}}return i}var Xu=512,Zu=96,Qu=new Map;function $u(e,t){return ed([`socket`,e.style,+!!e.lashes,e.lid??``,e.width,e.height,e.hood,e.cheek,e.tilt,e.lashCount??3,e.lashLength??1,e.lidLine??0,e.rim??0,e.lidShow??0,...Vu(e)?[e.iris,e.irisX,e.irisY]:[]].join(`|`),t,()=>qu(e,t,!1,!0))}function ed(e,t,n){e=t+`|`+e;let r=Qu.get(e);if(r)Qu.delete(e),Qu.set(e,r);else{let i=new k(n(),t,t,Dt,pt);if(i.colorSpace=pe,i.magFilter=mt,i.minFilter=ot,i.generateMipmaps=!0,i.anisotropy=4,i.needsUpdate=!0,r=new ct({map:i,gradientMap:Lc(),transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),Qu.set(e,r),Qu.size>Zu){let[e,t]=Qu.entries().next().value;Qu.delete(e),t.map?.dispose(),t.dispose()}}return r}var td=26,nd=10;function rd(e,t,n,r,i){let a=t.reach*t.b,o=Math.cos(t.yaw),s=Math.sin(t.yaw),c=new F(o,0,-s),l=new F(s,0,o),u=new F(t.x,t.y,id(e,t.x,t.y)),d=[],f=Array.from({length:100},()=>[]),p=e=>Math.min(9,Math.max(0,Math.floor((e+a)/(2*a)*nd))),m=new F,h=new F;for(let t of e){let e=t.attributes.position,n=t.attributes.normal;if(!e||!n)continue;let r=t.index,i=r?r.count:e.count,o=Array(18);for(let t=0;t+2<i;t+=3){let i=1/0,s=-1/0,g=1/0,_=-1/0,v=-1/0;for(let a=0;a<3;a++){let d=r?r.getX(t+a):t+a;m.set(e.getX(d),e.getY(d),e.getZ(d)).sub(u);let f=m.dot(c),p=m.y,y=m.dot(l);h.set(n.getX(d),n.getY(d),n.getZ(d)),o[a*6]=f,o[a*6+1]=p,o[a*6+2]=y,o[a*6+3]=h.x,o[a*6+4]=h.y,o[a*6+5]=h.z,i=Math.min(i,f),s=Math.max(s,f),g=Math.min(g,p),_=Math.max(_,p),v=Math.max(v,y)}if(v<-a||s<-a||i>a||_<-a||g>a)continue;let y=d.length/18;d.push(...o);for(let e=p(i);e<=p(s);e++)for(let t=p(g);t<=p(_);t++)f[t*nd+e].push(y)}}let g=new Float32Array(2187),_=new Float32Array(2187),v=new Float32Array(1458),y=new Uint8Array(729);for(let e=0;e<27;e++)for(let t=0;t<27;t++){let o=-a+2*a*t/td,s=-a+2*a*e/td,b=-1/0,x=0,S=0,C=0;for(let e of f[p(s)*nd+p(o)]){let t=e*18,n=d[t],r=d[t+1],i=d[t+6],a=d[t+7],c=d[t+12],l=d[t+13],u=(a-l)*(n-c)+(c-i)*(r-l);if(Math.abs(u)<1e-14)continue;let f=((a-l)*(o-c)+(c-i)*(s-l))/u,p=((l-r)*(o-c)+(n-c)*(s-l))/u,m=1-f-p;if(f<-1e-7||p<-1e-7||m<-1e-7)continue;let h=f*d[t+2]+p*d[t+8]+m*d[t+14];h<=b||(b=h,x=f*d[t+3]+p*d[t+9]+m*d[t+15],S=f*d[t+4]+p*d[t+10]+m*d[t+16],C=f*d[t+5]+p*d[t+11]+m*d[t+17])}let w=e*27+t;b!==-1/0&&(y[w]=1,m.copy(u).addScaledVector(c,o).addScaledVector(l,b+n),m.y+=s,m.sub(i),g.set([m.x,m.y,m.z],w*3),h.set(x,S,C).normalize(),_.set([h.x,h.y,h.z],w*3),v.set([r?1-t/td:t/td,e/td],w*2))}let b=[];for(let e=0;e<td;e++)for(let t=0;t<td;t++){let n=e*27+t,r=n+1,i=n+27,a=i+1;y[n]&&y[r]&&y[i]&&y[a]&&b.push(n,r,a,n,a,i)}let x=new et;return x.setAttribute(`position`,new Y(g,3)),x.setAttribute(`normal`,new Y(_,3)),x.setAttribute(`uv`,new Y(v,2)),x.setIndex(b),x.computeBoundingSphere(),x}function id(e,t,n){let r=-1/0;for(let i of e){let e=i.attributes.position;if(!e)continue;let a=i.index,o=a?a.count:e.count;for(let i=0;i+2<o;i+=3){let o=a?a.getX(i):i,s=a?a.getX(i+1):i+1,c=a?a.getX(i+2):i+2,l=e.getX(o),u=e.getY(o),d=e.getX(s),f=e.getY(s),p=e.getX(c),m=e.getY(c);if(t<l&&t<d&&t<p||t>l&&t>d&&t>p||n<u&&n<f&&n<m||n>u&&n>f&&n>m)continue;let h=(f-m)*(l-p)+(p-d)*(u-m);if(Math.abs(h)<1e-14)continue;let g=((f-m)*(t-p)+(p-d)*(n-m))/h,_=((m-u)*(t-p)+(l-p)*(n-m))/h,v=1-g-_;g<-1e-7||_<-1e-7||v<-1e-7||(r=Math.max(r,g*e.getZ(o)+_*e.getZ(s)+v*e.getZ(c)))}}return r===-1/0?0:r}var ad=new WeakMap;function od(e,t,n,r,i,a=Xu){let o=r.size*Nl.scale*t.height,{icx:s,icy:c,ia:l,...u}=du(t),d=Vu(t),f=d&&Hu(d,t),{reach:p,A:m}=f??u,h=f??(t.style===`round`?Wu(t):{cx:s,cy:c,r:l}),g=r.x,_=[-1,1].map(e=>({x:e*g,y:r.y,yaw:r.yaw(e*g),b:o,reach:p})),v=r.lift??.004*r.R,y=[],b=_.map((r,o)=>{let s=i.add($u(t,a).clone()),c=Ml(s,p,m,o===1,t,h);y.push(c);let l=new Pe(i.add(rd(n,r,v,o===1,e.position)),s);return e.add(l),l}),x=lu(t.brow),C=x?new ue:null,w=[];if(x&&C){C.position.copy(e.position);let{up:r,reach:s}=Ju(t,x),c=ed([`brow`,x.style,x.color,...S.map(e=>x[e]),t.width,t.height,t.tilt].join(`|`),a,()=>Yu(t,x,a));for(let[e,t]of _.entries()){let a={...t,y:t.y+r*o,reach:s};w.push(a);let l=new Pe(i.add(rd(n,a,v,e===1,C.position)),c);l.userData.span=2*o*s,C.add(l)}}let T={width:m,lids:y,radius:Math.max(r.R,2*g),places:_,lift:v,meshes:b,bag:i,brows:C,browPlaces:w};return ad.set(e,T),Ol(e,e=>{for(let t of y)t.blink(e)}),C}function sd(e){let t=ad.get(e);if(!t)return;let n=t.meshes[0].geometry.attributes.position,r=t.radius;return{group:e,R:r,z:n.getZ((n.count-1)/2)-r*.7}}function cd(e,t,n){let r=e.children[t];r.userData.voice=n,ld(r,r.userData.lift??0,r.userData.slope??0)}function ld(e,t,n){let r=e.userData,i=((r.voice??0)+t)/r.span;if(i===r.offset&&n===r.slope)return;r.lift=t,r.slope=n,r.offset=i;let a=e.geometry.attributes.uv,o=e.userData.base??=a.array.slice();for(let e=0;e<a.count;e++)a.setY(e,o[2*e+1]-i-(o[2*e]-.5)*n);a.needsUpdate=!0}function ud(e){let t=ad.get(e);if(!t)return;let{places:n,width:r,brows:i,lids:a}=t;return e=>{for(let t=0;t<2;t++)if(a[t].pose(e),i){let a=e.brow+e.ask*(t?1:-.28);ld(i.children[t],a*n[t].b,e.slope/r)}}}function dd(e,t){let n=ad.get(e);if(!n)return;let r=e.position.y-n.places[0].y;n.brows?.position.copy(e.position);let i=(i,a,o)=>{a.y+=r;let s=n.bag.add(rd(t,a,n.lift,o===1,e.position));i.geometry.dispose(),i.geometry=s,delete i.userData.base,delete i.userData.offset};n.meshes.forEach((e,t)=>i(e,n.places[t],t)),n.brows?.children.forEach((e,t)=>i(e,n.browPlaces[t],t))}var fd={brow:0,slope:0,ask:0,lid:0,cheek:0,slant:0,shut:0,arc:0,wink:0,x:0,y:0,pupil:0,width:0,curl:0,jaw:0},pd={neutral:fd,curious:{pupil:.11,ask:.5,lid:-.1,cheek:.15,x:.08,y:.07,width:.105,curl:.03,jaw:.29},focused:{pupil:-.08,brow:-.16,slope:-.42,lid:.38,slant:-.36,cheek:.24,y:-.1,width:.14,curl:.01},worried:{brow:.07,slope:.51,lid:.56,slant:.48,cheek:.16,y:.04,width:.145,curl:-.078,jaw:.07},wince:{brow:-.22,slope:.42,shut:1,arc:-.22,slant:.32,width:.14,curl:-.095},surprised:{pupil:-.17,brow:.48,lid:-.23,y:.1,width:.114,jaw:.88},relieved:{brow:.04,slope:.11,shut:1,arc:-.35,width:.21,curl:.11,jaw:.04},delighted:{brow:.24,shut:1,arc:.53,width:.265,curl:.136,jaw:.97},wink:{ask:.41,cheek:.38,wink:1,arc:.39,width:.23,curl:.12,jaw:.49}},md=Object.keys(pd),hd=Object.keys(fd),gd=class{rig;drawEyes;drawMouth;pose={...fd};goal={...fd};amount=0;strength=0;constructor(e){this.rig=e,this.drawEyes=ud(e.eyes),this.drawMouth=e.lips}set(e,t=1,n=0,r=0){let i=pd[e];this.strength=e===`neutral`?0:_(t);for(let e of hd)this.goal[e]=(i[e]??0)*this.strength;this.goal.x=_(this.goal.x+n*.23,-.26,.26),this.goal.y=_(this.goal.y+r*.19,-.23,.23)}accent(e,t,n){let r=e*(1-this.strength);this.goal.brow+=r*(.11+.18*t),this.goal.cheek+=r*t*.11,this.goal.ask+=.18*Math.abs(n),this.goal.pupil+=r*.08}update(e,t=0,n=.5){let r=this.pose,i=o(e,29),a=o(e,17),s=o(e,12);for(let e of hd){let t=e===`x`||e===`y`?i:e===`jaw`||e===`width`||e===`curl`?s:a;r[e]=Math.abs(r[e]-this.goal[e])<1e-4?this.goal[e]:g(r[e],this.goal[e],t)}this.amount=g(this.amount,this.strength,s),this.drawEyes?.(r),this.rig.act?.(r);let{beak:c}=this.rig;c&&c.open(c.k+(1-c.k)*r.jaw*.63*(1-t)),(this.amount>.003||t>.012)&&(this.drawMouth??=this.rig.muzzle?.()),this.drawMouth?.(r,this.amount,t,n)}},_d=new WeakMap;function vd(e,...t){let n=t.map(e=>e.length);return()=>t.forEach((t,r)=>{for(let i=n[r];i<t.length;i++)_d.set(t[i],e)})}var yd=new WeakMap;function bd(e,t,n){let r=[],i=0;for(let e of[...t,...n]){let t=_d.get(e),n=e.attributes.position.count;if(t){let e=r.at(-1);e?.side===t&&e.start+e.count===i?e.count+=n:r.push({side:t,start:i,count:n})}i+=n}r.length&&(yd.set(e,r),Zc(e.children[0].geometry))}var xd=new F,Sd=new F,Cd=new F,wd=new F,Td=new It,Ed=new It,Dd=new It,Od=new It,kd=new It,Ad=new It,jd=new It,Md=new It;function Nd(e,t,n,r,i,a,o){let s=(n.y-t.y)/r,c=(n.z-t.z)/r,l=1/Math.max(.001,Math.hypot(s,c));e.set(1,(t.x-n.x)/r,0,t.x,0,-s,c*l*.24,t.y,0,-c,.76-s*l*.24,t.z,0,0,0,1).multiply(Td.makeTranslation(-a,-i,-o))}var Pd=class{start;local;pos;nor;vertices;normals;weights;inverse;constructor(e,t,n,r,i,o){this.start=t,this.local=r,this.inverse=r.clone().invert(),this.pos=e.attributes.position,this.nor=e.attributes.normal,this.vertices=this.pos.array.slice(t*3,(t+n)*3),this.normals=this.nor.array.slice(t*3,(t+n)*3),this.weights=new Float32Array(n);for(let e=0;e<n;e++){let t=(xd.fromArray(this.vertices,e*3).applyMatrix4(r).y-o)/(i-o);this.weights[e]=a(.105,.38,t)+a(.34,.7,t)+a(.71,1,t)}}pose(e,t,n){let r=jd.multiplyMatrices(this.inverse,n).multiply(this.local).elements,i=Ad.multiplyMatrices(this.inverse,t).multiply(this.local).elements,a=kd.multiplyMatrices(this.inverse,e).multiply(this.local).elements,o=this.vertices,s=this.normals,c=this.start*3,l=this.pos.array,u=this.nor.array;for(let e=0,t=0;e<this.weights.length;e++,t+=3){let n=this.weights[e],d=n<1?r:n<2?i:a,f=n<1?i:n<2?a:Md.elements,p=n<1?n:n<2?n-1:n-2;for(let e=0;e<3;e++){let n=d[e]+p*(f[e]-d[e]),r=d[e+4]+p*(f[e+4]-d[e+4]),i=d[e+8]+p*(f[e+8]-d[e+8]);l[c+t+e]=o[t]*n+o[t+1]*r+o[t+2]*i+d[e+12]+p*(f[e+12]-d[e+12]),u[c+t+e]=s[t]*n+s[t+1]*r+s[t+2]*i}}Fd(this.pos,c,o.length),Fd(this.nor,c,s.length),this.pos.needsUpdate=this.nor.needsUpdate=!0}};function Fd(e,t,n){let r=e.updateRanges[0];if(!r)e.addUpdateRange(t,n);else{let e=Math.max(r.start+r.count,t+n);r.start=Math.min(r.start,t),r.count=e-r.start}}var Id=class e{hip;ankleY;webbed;bend;patches=[];dressed;clothes=new WeakMap;constructor(e,t,n=!1,r=1){this.hip=e,this.ankleY=t,this.webbed=n,this.bend=r}static forRig(t,n,r,i){let a=n<0?t.legL:t.legR,o=a?.position.clone()??new F(n*.085*r,.19*r,0),s=new e(o,o.y*(t.closet?.39:.26),i);if(a){let e=a.children[0],n=e instanceof Pe?e:e.children[0];Zc(n.geometry),n.updateMatrix();let r=new It().makeTranslation(o.x,o.y,o.z).multiply(n.matrix);s.patches.push(new Pd(n.geometry,0,n.geometry.attributes.position.count,r,o.y,s.ankleY)),t.closet&&(s.dressed=a)}else s.bind(t.body.children[0],n);return s}bind(e,t){for(let n of yd.get(e)??[]){if(n.side!==t)continue;let r=e.children[0];this.patches.push(new Pd(r.geometry,n.start,n.count,Md,this.hip.y,this.ankleY))}}pose(e,t,n,r,i){let a=this.hip,o=(a.y-this.ankleY)*.5;Od.makeRotationX(r),Od.setPosition(0,n+i*Math.sin(r),t+i*(1-Math.cos(r))),Od.premultiply(e),wd.set(a.x,this.ankleY,a.z).applyMatrix4(Od),Cd.lerpVectors(a,wd,.5);let s=a.distanceTo(wd)*.5,c=Math.min(o*.65,Math.sqrt(Math.max(0,o*o-s*s)));Sd.set(0,wd.z-a.z,a.y-wd.y).normalize(),Cd.addScaledVector(Sd,this.bend*c),Nd(Ed,a,Cd,o,a.y,a.x,a.z),Nd(Dd,Cd,wd,o,a.y-o,a.x,a.z);for(let e of this.patches)e.pose(this.webbed?Od:Ed,this.webbed?Od:Dd,Od);if(this.dressed)for(let e of this.dressed.children){if(!(e instanceof ue))continue;let r=this.clothes.get(e);if(!r&&e.visible){let t=new It().makeTranslation(a.x,a.y,a.z),n=[],i=e=>{for(let r of e.children)r instanceof ue?i(r):r instanceof Pe&&r.geometry.attributes.normal&&(Zc(r.geometry),n.push(new Pd(r.geometry,0,r.geometry.attributes.position.count,t,a.y,this.ankleY)))};i(e),this.clothes.set(e,r=n)}if(r&&(e.visible||!t&&!n))for(let e of r)e.pose(Ed,Dd,Od)}}},Ld={R:.26,headY:.22,shoulder:[.124,.488,0],eyeX:.45,eyeY:.1,eyeSize:.22,radius:.172,tail:[0,.2,-.1]},Rd=`#FF9DB8`,zd=`#7A2745`,Bd=`#8FC9F5`,Vd=`#6FB0E6`,Hd=(e,t,n)=>`#`+new X(e).lerp(new X(t),n).getHexString(),Ud=e=>e.paws??Hd(e.fur,e.dark,.6);function Wd(e){let t=e.length;return n=>{if(n<=e[0][0])return e[0][1];if(n>=e[t-1][0])return e[t-1][1];let r=0;for(;n>e[r+1][0];)r++;let[i,a]=e[r],[o,s]=e[r+1],[c,l]=e[Math.max(0,r-1)],[u,d]=e[Math.min(t-1,r+2)],f=o-i,p=r>0?(s-l)/(o-c):(s-a)/f,m=r+2<t?(d-a)/(u-i):(s-a)/f,h=(n-i)/f,g=h*h,_=g*h;return(2*_-3*g+1)*a+(_-2*g+h)*f*p+(-2*_+3*g)*s+(_-g)*f*m}}function Gd(e,t){let n=e[0].length,r=[];for(let t of e)for(let e of t)r.push(e.x,e.y,e.z);let i=e=>e.reduce((e,t)=>e.add(t),new F).multiplyScalar(1/n),a=i(e[0]),o=i(e[e.length-1]),s=e.length*n;r.push(a.x,a.y,a.z,o.x,o.y,o.z);let c=[];for(let t=0;t+1<e.length;t++)for(let e=0;e<n;e++){let r=t*n+e,i=t*n+(e+1)%n,a=(t+1)*n+(e+1)%n,o=(t+1)*n+e;c.push(r,i,a,r,a,o)}let l=(e.length-1)*n;for(let e=0;e<n;e++)c.push(s,(e+1)%n,e),c.push(s+1,l+e,l+(e+1)%n);let u=0,d=new F,f=new F,p=new F;for(let e=0;e<c.length;e+=3)d.fromArray(r,c[e]*3),f.fromArray(r,c[e+1]*3),p.fromArray(r,c[e+2]*3),u+=d.dot(f.cross(p));if(u<0)for(let e=0;e<c.length;e+=3)[c[e+1],c[e+2]]=[c[e+2],c[e+1]];let m=new et;m.setAttribute(`position`,new Y(new Float32Array(r),3)),m.setIndex(c),m.computeVertexNormals();let h=m.attributes.normal,g=new Map,_=e=>`${Math.round(r[e*3]*2e4)},${Math.round(r[e*3+1]*2e4)},${Math.round(r[e*3+2]*2e4)}`,v=r.length/3;for(let e=0;e<v;e++){let t=_(e),n=g.get(t);n?n.add(d.fromBufferAttribute(h,e)):g.set(t,new F().fromBufferAttribute(h,e))}for(let e=0;e<v;e++)d.copy(g.get(_(e))).normalize(),h.setXYZ(e,d.x,d.y,d.z);let y=cl(m,`#FFFFFF`,{},!0),b=y.attributes.color,x=new X;for(let r=0;r<e.length;r++)for(let i=0;i<n;i++)x.set(t(e[r][i],r,i)),b.setXYZ(r*n+i,x.r,x.g,x.b);return x.set(t(a,0,0)),b.setXYZ(s,x.r,x.g,x.b),x.set(t(o,e.length-1,0)),b.setXYZ(s+1,x.r,x.g,x.b),y}function Kd(e,t,n,r,i,o,s=1){let c=[];for(let e=0;e<=n;e++)c.push(e/n);let l=-1;i.edge!==void 0&&!i.fade&&(l=Math.round(i.edge*n),c.splice(l,0,c[l])),i.tuck&&c.push(1);let u=i.upright?new F(0,0,1):new F(0,1,0),d=c.map((n,a)=>{let l=e(n),d=e(Math.min(1,n+.01)).sub(e(Math.max(0,n-.01))).normalize(),f=new F().crossVectors(d,u).normalize(),p=new F().crossVectors(f,d).normalize(),m=t(n)-(i.tuck&&a===c.length-1?i.tuck:0),h=[];for(let e=0;e<r;e++){let t=e/r*Math.PI*2,i=m*(o?o(n,t):1);h.push(new F().copy(l).addScaledVector(f,Math.cos(t)*i*s).addScaledVector(p,Math.sin(t)*i/s))}return h});if(i.fade&&i.edge!==void 0&&i.to){let e=new X(i.from),t=new X(i.to),n=new X;return Gd(d,(r,o)=>n.copy(e).lerp(t,a(i.edge-i.fade,i.edge+i.fade,c[o])))}return Gd(d,(e,t)=>l>=0&&t>l?i.to??i.from:i.from)}var qd=(e,t)=>e>=t?1:Math.sqrt(Math.max(0,1-(1-e/t)**2)),Jd=[.088,.607],Yd=Wd([[.088,.03],[.1,.112],[.13,.153],[.17,.174],[.22,.182],[.28,.178],[.34,.168],[.409,.156],[.478,.144],[.524,.134],[.558,.112],[.587,.08],[.607,.03]]),Xd=Wd([[.088,.03],[.1,.098],[.13,.146],[.17,.162],[.22,.172],[.28,.173],[.34,.163],[.409,.15],[.478,.138],[.524,.12],[.558,.1],[.587,.072],[.607,.03]]),Zd=Wd([[.088,.03],[.1,.094],[.13,.138],[.17,.162],[.22,.168],[.28,.16],[.34,.148],[.409,.136],[.478,.124],[.524,.112],[.558,.098],[.587,.074],[.607,.03]]);function Qd(e,t,n,r,i=0,a=new F){let o=Math.sin(r),s=Math.cos(r);return a.set(o*(Yd(n)+i)*t[0]*e,n*e,s*((s>0?Xd(n):Zd(n))+i)*t[2]*e)}var $d=Wd([[.135,0],[.142,.04],[.16,.08],[.2,.108],[.27,.12],[.363,.11],[.455,.1],[.524,.1],[.593,.13]]);function ef(e,t,n,r,i,a,o,s,c){let l=[],u=i===0;for(let e=0;e<=a;e++)l.push(u?n+(r-n)*(1-Math.cos(Math.PI*e/a))/2:n+(r-n)*e/a);let d=u?[]:[0,l.length+1];return u||(l.unshift(n),l.push(r)),Gd(l.map((n,r)=>{let a=[],s=d.includes(r)?-.02:i+(c?c(n):0);for(let r=0;r<o;r++)a.push(Qd(e,t,n,r/o*Math.PI*2,s));return a}),(e,t,n)=>s(e,l[t],n/o*Math.PI*2))}function tf(e,t,n,r){let i=e.height,o=Wd([[0,.058],[.004,.078],[.012,.09],[.026,.094],[.04,.09],[.054,.08],[.07,.071],[.12,.07],[.17,.07],[.2,.06]]),s=Wd([[0,.082],[.004,.106],[.012,.12],[.026,.126],[.04,.116],[.054,.096],[.07,.077],[.12,.07],[.17,.07],[.2,.06]]),c=Wd([[0,.038],[.004,.052],[.012,.06],[.026,.063],[.04,.064],[.054,.066],[.07,.067],[.12,.068],[.17,.068],[.2,.06]]),l=[0,.004,.008,.012,.019,.026,.033,.04,.047,.054,.062,.07,.085,.1,.12,.145,.17,.2],u=t*.22,d=(e,t)=>1+.15*a(.062,.03,e)*a(1.3,.85,Math.abs(Math.atan2(Math.sin(t),Math.cos(t))))*(Math.cos(t*5.4)-.25),f=l.map(e=>{let t=[];for(let a=0;a<60;a++){let l=a/60*Math.PI*2,f=Math.cos(l),p=Math.sin(l)*o(e)*r,m=f*(f>0?s(e)*d(e,l):c(e))*r;t.push(new F((n+p*Math.cos(u)+m*Math.sin(u))*i,e*i,(-p*Math.sin(u)+m*Math.cos(u)+.004)*i))}return t}),p=new X(Ud(e)),m=new X(e.fur),h=new X;return Gd(f,e=>h.copy(p).lerp(m,a(.028,.105,e.y/i)))}var nf=e=>.088*(1+(e-1)*.7);function rf(e,t,n,r,i){let a=.215,o=.06,s=.008,c=[Math.max(.9*(Yd(a)+s),(r+.071*i+.014)/t[0]),Math.max(.7*(Xd(a)+s),(.077*i+.03)/t[2]),Math.max(.8*(Zd(a)+s),(.067*i+.02)/t[2])],l=(n,r)=>{let i=Math.sin(r),o=Math.cos(r),l=Math.max(n,a),u=n>=a?0:((a-n)/.155)**1.4,d=Yd(l)+s+(c[0]-Yd(a)-s)*u,f=(o>0?Xd(l):Zd(l))+s+(c[o>0?1:2]-(o>0?Xd(a):Zd(a))-s)*u;return new F(i*d*t[0]*e,n*e,o*f*t[2]*e)},u=Hd(n.color,`#FFFFFF`,.6),d=[[.3,.196,n.color],[.196,.189,u],[.189,.172,n.color],[.172,.165,u],[.165,.121,n.color],[.121,.114,`#FFE7A8`],[.114,o,n.band]],f=[],p=[],m=(e,t,n=1)=>{let r=[];for(let t=0;t<72;t++){let i=l(e,t/72*Math.PI*2);r.push(i.set(i.x*n,i.y,i.z*n))}f.push(r),p.push(t)};m(d[0][0],n.color,.9);for(let[e,t,n]of d){let r=Math.max(1,Math.round((e-t)/.007));for(let i=0;i<=r;i++)m(e+(t-e)*i/r,n)}return m(o,n.band,.86),Gd(f,(e,t)=>p[t])}function af(e,t){let n=e.height,r=e.chub??1,i=new X(e.fur),o=new X(e.light),s=new X,c=[],l=[];c.push(ef(n,t,Jd[1],Jd[0],0,42,80,(r,c)=>{if(e.outfit?.shorts&&c<.135)return e.outfit.shorts;let l=($d(c+.004)-$d(c-.004))/.008,u=r.z>0?a(-.009,.009,($d(c)-Math.abs(r.x)/(n*t[0]))/Math.hypot(1,l)):0;return s.copy(i).lerp(o,u)}));let u=1+(r-1)*.6;for(let t of[-1,1]){let n=vd(t,c);c.push(tf(e,t,t*nf(r),u)),n()}let d=e.outfit;if(d){let e=.011,i=d.kind===`dress`?.125:d.kind===`shirt`?.215:d.skirt?.272:.248,o=e=>d.kind===`dress`?.075*a(.34,.125,e):.004*a(i+.06,i,e);c.push(ef(n,t,.584,i,e,20,64,()=>d.color,o));let s=(r,i=0,a=.004)=>{let s=(Xd(r)+e+o(r))*Math.sqrt(Math.max(0,1-(i/(Yd(r)+e))**2));return[i*t[0]*n,r*n,(s+a)*t[2]*n]};if(d.shorts){c.push(ef(n,t,.275,.118,.007,16,64,()=>d.shorts));let e=Hd(d.shorts,`#1E1830`,.16);for(let t of[-1,1]){let i=vd(t,c);c.push(Kd(e=>new F(t*(nf(r)+.004)*n,(.215-.127*e)*n,.016*n),e=>(.089+.009*e)*u*n,12,40,{from:d.shorts,to:e,edge:.84,tuck:.022*n,upright:!0},void 0,.9)),i()}}d.skirt&&c.push(rf(n,t,d.skirt,nf(r),u));let f=d.lace??(d.kind===`blouse`?`#FFFFFF`:null);if(d.kind===`polo`||d.kind===`shirt`&&d.print){for(let e of[-1,1])c.push(Q.rbox(.085*n,.014*n,.062*n,.006*n,d.color,{at:[e*.05*n,.566*n,.108*n*t[2]],rot:[.62,0,e*-.42]}));l.push(...(d.kind===`polo`?[.51,.455]:[.48,.4,.32]).map(e=>Q.sphere(.009*n,`#FFFFFF`,{at:s(e),scale:[1,1,.5]},12)))}else d.kind===`shirt`?l.push(...[.51,.435,.36,.285].map(e=>Q.sphere(.011*n,`#E8B85C`,{at:s(e),scale:[1,1,.5]},12))):f&&(c.push(Q.torus(.118*n,.014*n,f,{at:[0,.572*n,.004*n],rot:[Math.PI/2-.12,0,0],scale:[t[0],t[2],1]})),l.push(...[.5,.43].map(e=>Q.sphere(.009*n,d.lace??`#FFE7A8`,{at:s(e),scale:[1,1,.5]},12))),d.lace&&c.push(Q.torus((Yd(i)+e+.004)*n,.007*n,d.lace,{at:[0,i*n,.011*n*t[2]],rot:[Math.PI/2,0,0],scale:[t[0],t[2]*((Xd(i)+Zd(i))/(2*Yd(i))),1]})))}return{outlined:c,plain:l}}function of(e,t){let n=e.height,r=new nt([new F(-t*.006,.016,0),new F(t*.036,-.07,.002),new F(t*.074,-.14,.012),new F(t*.094,-.21,.03)].map(e=>e.multiplyScalar(n))),i=e=>r.getPoint(e),a=Wd([[0,.054],[.3,.051],[.62,.046],[.8,.056],[.9,.056],[1,.05]]),o=e=>a(e)*n*qd(e,.1)*qd(1-e,.13),s=t>0?Math.PI*.3:Math.PI*.7,c=[Kd(i,o,24,36,{from:e.fur,to:Ud(e),edge:.66,fade:.1,upright:!0},(e,t)=>{let n=Math.atan2(Math.sin(t-s),Math.cos(t-s));return 1+.3*Math.exp(-((n/.5)**2)-((e-.8)/.075)**2)})],l=e.outfit;if(l){let e=l.kind===`shirt`?.5:.4,t=.064*n,r=i(.2).normalize(),o=i(e),s=o.length();c.push(Kd(e=>{let n=(s+t)*e-t;return n<=0?r.clone().multiplyScalar(n):r.clone().multiplyScalar(n).lerp(o.clone().multiplyScalar(n/s),n/s)},r=>{let i=(s+t)*r-t;return i<0?Math.sqrt(Math.max(0,t**2-i*i)):t+((a(e)+.012)*n-t)*(i/s)},18,36,{from:l.color,tuck:.018*n,upright:!0})),l.lace&&c.push(Kd(t=>i(e*(.94+.06*t)),()=>(a(e)+.016)*n,2,36,{from:l.lace,upright:!0}))}return c}function sf(e,t){let n=e.height,[r,i,a]=Ld.tail,o=new nt([[r,i,a],[-.015,.158,-.235],[-.065,.12,-.36],[-.14,.098,-.47],[-.225,.092,-.565],[-.31,.104,-.645],[-.385,.135,-.705]].map(([e,r,i])=>new F(e*n,r*n,i*n*t[2]))),s=Wd([[0,.086],[.25,.079],[.5,.063],[.75,.043],[1,.02]]);return Kd(e=>o.getPoint(e),e=>s(e)*n*qd(1-e,.045)*qd(e,.05),34,36,{from:e.fur},void 0,1.07)}function cf(e,t){let n=n=>{let r=((e-n)/.29)**2+((t+.32)/.24)**2;return Math.exp(-(r**1.5))};return .244*(n(.222)+n(-.222))}var lf=e=>1.07-.07*e,uf=e=>.956-.036*e,df=-1.3,ff=Wd([[-1.3,.6],[-1.08,.6],[-1,.595],[-.92,.6],[-.82,.68],[-.72,.825],[-.6,.93],[-.45,1.01],[-.3,1.056],[-.15,1.074],[0,1.07],[.15,1.053]]),pf=Wd([[-1.3,.55],[-1.08,.55],[-1,.545],[-.92,.545],[-.82,.575],[-.7,.71],[-.57,.865],[-.4,.94],[-.2,.972],[0,.956],[.15,.93]]),mf=Wd([[-1.3,.43],[-1.08,.45],[-1,.465],[-.92,.49],[-.82,.52],[-.7,.63],[-.57,.78],[-.4,.89],[-.2,.925],[0,.92],[.15,.91]]),hf=.4,gf=-Ld.headY/Ld.R,_f=gf-hf;function vf(e,t){let n=Math.sqrt(Math.max(0,hf**2-Math.min(0,t-gf)**2)),r=a(-.72,-1,t),i=Math.hypot(e.x,e.z),o=1+(Math.min(1,n/i)-1)*r;return e.x*=o,e.z*=o,e}function yf(e,t,n=new F){let r=Math.cos(e),i=Math.sin(e),a=i*Math.cos(t);return n.set(i*Math.sin(t)*lf(r),r*(1-.04*r*r),a*(a>0?uf(r):.92)-.02),a>0&&(n.z+=cf(n.x,n.y)),n}function bf(e,t,n,r=new F){let i=Math.sin(t),o=Math.cos(t),s=a(-.9,-1.2,e);return r.set(i*ff(e)*(1+(n[0]-1)*s),e,o*(o>0?pf(e):mf(e))*(1+(n[2]-1)*s)-.02),o>0&&(r.z+=cf(r.x,e)),r}function xf(e,t){if(t<0){let n=Math.max(-1,Math.min(1,e/ff(t)));return Math.sqrt(1-n*n)*pf(t)-.02+cf(e,t)}let n=t;for(let e=0;e<3;e++)n=Math.min(.999,t/(1-.04*n*n));let r=Math.sqrt(1-n*n),i=Math.max(-1,Math.min(1,e/(r*lf(n))));return r*Math.sqrt(1-i*i)*uf(n)-.02+cf(e,t)}var Sf=Wd([[0,-.17],[.1,-.13],[.2,-.075],[.3,-.1],[.42,-.2],[.6,-.16],[.85,.06],[1.1,.035],[1.3,-.18],[1.45,-.5],[1.55,-.9],[1.65,-2.6]]);function Cf(e,t,n,r=!0){let{R:i,headY:o}=t,s=(e,t,n)=>[i*e,o+i*t,i*n],c=(e,t,n=0)=>s(e,t,xf(e,t)+n),l=new X(e.fur),u=new X(e.light),d=new X(Rd),f=new X,p=[],m=e=>{let t=[];for(let n=0;n<120;n++)t.push(e(n/120*Math.PI*2));p.push(t)};for(let e=1;e<=24;e++)m(t=>yf(Math.PI/2*(e/24),t));for(let t=1;t<=46;t++)e.outfit?m(e=>vf(bf(_f*t/46,e,n),_f*t/46)):m(e=>bf(df*t/46,e,n));let h=Gd(p,t=>{let n=Math.atan2(Math.abs(t.x),t.z+.12),r=(Sf(n+.02)-Sf(n-.02))/.04/.9,i=(1.5-.86*a(-.6,-1.04,t.y)-Math.atan2(Math.abs(t.x),t.z+.02))*.6,o=a(-.115,.115,Math.min((Sf(n)-t.y)/Math.hypot(1,r),i));return f.copy(l).lerp(u,o),e.blush!==!1&&t.z>0&&f.lerp(d,.3*o*Math.exp(-(((Math.abs(t.x)-.63)/.15)**2)-((t.y+.34)/.1)**2)),f});h.scale(i,i,i).translate(0,o,0);let g=[h],_=[],v=e.ear??Hd(e.fur,e.dark,.45);for(let t of[-1,1]){let n=[0,t*.5,-t*.2];g.push($(e.fur,28,e=>e.set(e.x*.17,e.y*.175,e.z*.085),{at:s(t*1.01,.25,-.04),rot:n,scale:[i,i,i]})),_.push($(v,20,e=>e.set(e.x*.1,e.y*.108,e.z*.04),{at:s(t*1.03,.25,.035),rot:n,scale:[i,i,i]}));for(let e of[0,1]){let n=-.29-e*.085,r=xf(.34,n);_.push(Kd(i=>new F(...s(t*(.34+(.91-e*.08)*i),n+(.09-e*.115)*i-.18*i*i,r-.008-.31*i*i)),e=>i*(.009-.006*e),12,5,{from:`#FFFFFF`}))}for(let[n,r]of[[.21,-.32],[.32,-.345],[.255,-.39]])_.push(Q.sphere(.017*i,Hd(e.light,e.fur,.5),{at:c(t*n,r,-.006),scale:[1,1,.5]},10))}if(r)for(let[t,n,r,a]of[[.02,.05,1,-.5],[-.09,-.03,.66,.4]])g.push($(e.fur,24,e=>{let t=(e.y+1)/2,n=1-.7*t**1.3;e.set(e.x*.17*n+.07*t*t,t*.13,e.z*.2*n-.17*t*t)},{at:s(t,.915,n),rot:[0,a,0],scale:[i*r,i*r,i*r]}));let y=-.195,b=xf(0,y);g.push($(e.dark,32,e=>e.set(e.x*.219*(1+.15*e.y-.42*e.y**2),e.y*.176,e.z*.155),{at:s(0,y,b-.014),rot:[.2,0,0],scale:[i,i,i]})),_.push(Q.sphere(.04*i,Hd(e.dark,`#FFFFFF`,.32),{at:s(-.05,-.133,b+.13),rot:[.55,0,.2],scale:[1.6,.6,.4]},12));let x=-.45,S=c(0,x,.004),C=Hd(e.dark,zd,.35),w=(e,t)=>new F(...c(e,t,.006)).sub(new F(...S)),T=e=>new nt(e.map(([e,t])=>w(e,t))),E=[cl(new kt(T([[0,-.265],[0,-.32],[0,-.36],[0,-.405],[0,x]]),6,.013*i,6,!1),C,{},!0)];for(let e of[-1,1])E.push(cl(new kt(T([[0,x],[e*.07,-.49],[e*.15,-.485],[e*.215,-.438]]),14,.013*i,6,!1),C,{},!0),Q.sphere(.013*i,C,{at:w(e*.215,-.438).toArray()},8));return{outlined:g,plain:_,mouth:S,smile:E}}var wf=new F(0,.1,-.02),Tf=(e,t,n,r)=>yf(t*n,r).sub(wf).multiplyScalar(e).add(wf);function Ef(e,t,n,r,i){let a=[];for(let e=1;e<=19;e++){let r=[];for(let i=0;i<80;i++){let a=i/80*Math.PI*2;r.push(Tf(e>18?.97:t,n(a),Math.min(e,18)/18,a))}a.push(r)}return Gd(a,(e,t)=>i&&t>=15?i:r).scale(e.R,e.R,e.R).translate(0,e.headY,0)}function Df(e,t,n,r,i,a,o){let s=[],c=([e,i])=>Tf(t,n(r+e),1-i,r+e),l=e=>s.push(e.x,e.y,e.z),u=i.length,d=(e,t)=>c([a[0]+(i[t%u][0]-a[0])*e/6,a[1]+(i[t%u][1]-a[1])*e/6]);for(let e=0;e<u;e++)for(let t=0;t<6;t++){let n=d(t,e),r=d(t+1,e),i=d(t+1,e+1),a=d(t,e+1),o=new F().subVectors(r,n).cross(new F().subVectors(i,n)).dot(new F().subVectors(n,wf))>=0;for(let e of o?[n,r,i,n,i,a]:[n,i,r,n,a,i])l(e)}let f=new et;f.setAttribute(`position`,new Y(new Float32Array(s),3));let p=new Float32Array(s.length),m=new F;for(let e=0;e<s.length;e+=3)m.set(s[e],s[e+1],s[e+2]).sub(wf).normalize(),p.set([m.x,m.y,m.z],e);return f.setAttribute(`normal`,new Y(p,3)),cl(f,o,{}).scale(e.R,e.R,e.R).translate(0,e.headY,0)}function Of(e,t){let{R:n,headY:r}=t,i=1.075,a=e=>.963+.405*(1-Math.cos(e))/2,o=[Ef(t,i,a,Bd,Vd)],s=[];for(let e=0;e<=28;e++)s.push([.36*Math.cos(Math.PI*e/28),.115+.19*Math.sin(Math.PI*e/28)]);for(let e=1;e<8;e++)s.push([-.36+.72*e/8,.115]);let c=[Df(t,i*1.004,a,Math.PI,s,[0,.19],e.fur)],l=yf(.02,0);o.push(Q.sphere(.075*n,Vd,{at:[0,r+(.1+(l.y-.1)*i+.02)*n,-.02*n],scale:[1,.55,1]},20));let u=[];for(let e=0;e<=48;e++){let t=Math.PI*(e/48-.5),n=.87*Math.sin(t),r=Tf(i,a(n),.98,n),o=[];for(let e=0;e<24;e++){let n=Math.PI*e/12,i=(1+Math.cos(n))/2,a=Math.cos(t)*i;o.push(new F(r.x*(1+.15*a),r.y-(.115+.16*Math.sin(t)**2)*a+.047*Math.sin(n)*Math.cos(t),r.z-.05+.55*a))}u.push(o)}return o.push(Gd(u,()=>`#569BDB`).scale(n,n,n).translate(0,r,0)),{outlined:o,plain:c}}var kf={k:1.085,front:.77,back:1.08,brim:.52,thick:.05,ribbon:.16};function Af(e,t,n,r){let{k:i,front:o,back:s,brim:c,thick:l,ribbon:u}=kf,d=e=>o+(s-o)*(1-Math.cos(e))/2,f=e=>e/96*Math.PI*2,p=[];for(let e=1;e<=22;e++)p.push([e/22,0]);let m=p.length;for(let e=0;e<=6;e++)p.push([1,e/6]);let h=p.map(([e,t])=>{let n=[];for(let r=0;r<96;r++){let a=d(f(r));n.push(Tf(i,a,((a-u)*e+u*t)/a,f(r)))}return n});h.push(h[h.length-1].map(e=>new F(e.x*.9,e.y-.015,e.z*.9)));let g=[Gd(h,(e,r)=>r>=m&&r<p.length?n:t)],_=[];for(let e=0;e<96;e++)_.push(Tf(i,d(f(e)),1,f(e)));let v=_.reduce((e,t)=>e.add(t),new F).multiplyScalar(1/96),y=new F().subVectors(_[0],_[48]),b=new F(0,y.z,-y.y).normalize(),x=_.map(e=>{let t=new F().subVectors(e,v),n=t.dot(b);return t.addScaledVector(b,-n),{out:t.clone().normalize(),r:t.length(),h:n}}),S=e=>-.2*e+.12*e**4,C=[];C.push([-.1,0]);for(let e=0;e<=14;e++)C.push([e/14,0]);for(let e=1;e<8;e++){let t=Math.PI*e/8;C.push([1+Math.sin(t)*l/2/c,-(1-Math.cos(t))*l/2])}for(let e=14;e>=0;e--)C.push([e/14,-l]);C.push([-.25,-l]);let w=C.map(([e,t])=>x.map(n=>new F().copy(v).addScaledVector(n.out,n.r+c*e).addScaledVector(b,n.h*(1-a(0,.45,e))+S(Math.max(0,e))+t)));g.push(Gd(w,()=>t));let T=[],E=.72,D=Tf(i*1.012,d(E),.88,E),O=new F().subVectors(Tf(i,d(E),.87,E),Tf(.6,d(E),.87,E)).normalize(),k=new F().crossVectors(new F(0,1,0),O).normalize(),A=new F().crossVectors(O,k),j=new It().makeBasis(k,A,O).setPosition(D);if(r){for(let e of[-1,1]){let t=$(n,24,t=>{let n=(t.x+1)/2;t.set(e*(.02+.27*n),t.y*.15*(.4+.8*n),t.z*.07*(.6+.5*n)+.035)});g.push(t.rotateZ(e*.28).applyMatrix4(j))}g.push($(n,24,e=>e.set(e.x*.075,e.y*.088,e.z*.07+.045)).applyMatrix4(j))}else{for(let e=0;e<5;e++){let t=e/5*Math.PI*2+Math.PI/2;g.push($(`#FFFFFF`,20,e=>e.set(e.x*.075+Math.cos(t)*.085,e.y*.075+Math.sin(t)*.085,e.z*.03+.012)).applyMatrix4(j))}T.push($(`#FFC83D`,20,e=>e.set(e.x*.058,e.y*.058,e.z*.035+.03)).applyMatrix4(j))}for(let t of[...g,...T])t.scale(e.R,e.R,e.R).translate(0,e.headY,0);return{outlined:g,plain:T}}function jf(e,t,n=new F){return e<=Math.PI/2?yf(e,t,n):bf(Math.PI/2-e,t,[1,1,1],n)}var Mf=Wd([[0,.7],[.14,.76],[.5,.92],[.9,1.05],[1.2,1.14],[1.42,1.11],[1.6,1.07],[1.8,1.13],[2,1.36],[2.3,1.66],[2.7,1.82],[Math.PI,1.86]]),Nf=.52,Pf=new F(0,Math.cos(Nf),-Math.sin(Nf)),Ff=new F(0,Math.sin(Nf),Math.cos(Nf));function If(e,t){let{R:n,headY:r}=e,i=new X(Hd(t,`#B5A3CC`,.32)),o=new X(t),s=new F,c=e=>{s.copy(e).sub(wf).normalize();let t=Math.acos(Math.max(-1,Math.min(1,s.dot(Pf)))),n=Math.atan2(s.x,s.dot(Ff));return(.4*Math.cos(6*n+Math.PI)+.35*Math.cos(11*n+1.3)+.25*Math.cos(17*n+.5)-(s.z>0?1.1*Math.exp(-((n/.07)**2)):0))*a(.3,.75,t)},l=[],u=[];for(let e=1;e<=35;e++){let t=[],n=[],r=Math.min(e,34)/34;for(let i=0;i<150;i++){let o=i/150*Math.PI*2,s=jf(Mf(Math.abs(Math.atan2(Math.sin(o),Math.cos(o))))*r,o),l=c(s),u=e>34?.992:1.014+.034*a(1,.55,r)+.008*l*a(1,.85,r);t.push(s.sub(wf).multiplyScalar(u).add(wf)),n.push(l)}l.push(t),u.push(n)}let d=new X,f=Gd(l,(e,t,n)=>d.copy(i).lerp(o,a(-1,0,u[t][n]))).scale(n,n,n).translate(0,r,0),p=new F(0,.1,-.02).addScaledVector(Pf,.99),m=$(t,36,e=>{let t=Math.atan2(e.x,e.z),n=Math.acos(Math.max(-1,Math.min(1,e.y)));e.multiplyScalar(1+.024*Math.sin(n)*Math.cos(2*t+6*n)),e.y*=.96},{at:[p.x*n,r+p.y*n,p.z*n],rot:[-.52,0,0],scale:[.35*n,.35*n,.35*n]}),h=1.2,g=new F(-Math.sin(h),Math.cos(h),0),_=p.clone().addScaledVector(Pf,.08),v=_.clone().addScaledVector(g,.5);return{outlined:[f,m,Q.capsule(.032*n,.86*n,`#FF6FAE`,{at:[_.x*n,r+_.y*n,_.z*n],rot:[0,0,h]})],plain:[Q.sphere(.085*n,`#FF9CC8`,{at:[v.x*n,r+v.y*n,v.z*n]},20)]}}function Lf(e,t,n,r){let{R:i,headY:a}=e,o=.25,s=.021,c=e=>e.scale(i,i,i).translate(0,a,0),l=[],u=Math.atan((xf(n-.05,r)-xf(n+.05,r))/.1)*.8,d=xf(n,r)+.05;for(let e of[-1,1]){let i=Array.from({length:56},(t,i)=>{let a=i/56*Math.PI*2,c=o*Math.cos(a),l=n+c*Math.cos(u),f=r+o*Math.sin(a);return new F(e*l,f,Math.max(d-c*Math.sin(u),xf(l,f)+s*1.3))});l.push(c(cl(new kt(new nt(i,!0),72,s,10,!0),t,{},!0)));let a=new F(e*(n+o*Math.cos(u)),r+.02,d-o*Math.sin(u)),f=Math.atan2(Math.abs(a.x),a.z),p=[a];for(let t=1;t<=5;t++){let n=t/5,i=yf(Math.acos(r+.02+.05*n),e*(f+(1.5-f)*n));p.push(i.set(i.x*1.02,i.y,(i.z+.02)*1.02-.02))}l.push(c(cl(new kt(new nt(p),20,s*.8,8,!1),t,{},!0)))}let f=n-o*Math.cos(u),p=new nt([-1,0,1].map(e=>new F(e*f,r+.04+(e?0:.035),e?d+o*Math.sin(u):xf(0,r+.07)+.06)));return l.push(c(cl(new kt(p,12,s*.9,8,!1),t,{},!0))),l}function Rf(e,t,n){e.tail&&e.tail.rotation.set(.6*t,Math.sin(n*2.1)*.09*(1-.6*t),0),t<.01||(e.armL.rotation.set(-1.2*t,0,.3*t),e.armR.rotation.z<.3&&e.armR.rotation.set(-1.2*t,0,-.3*t))}var zf=.43;function Bf(e,t){return cl(new Tt(t.map(([e,t])=>new J(e,t)),40),e,{},!0)}var Vf=[[.132,.245],[.157,.24],[.164,.24],[.167,.243],[.169,.257],[.167,.261],[.166,.29],[.165,.35],[.16,.413],[.151,.453],[.135,.493],[.105,.528],[.068,.551],[0,.566]];function Hf(e){let t=Vf.findIndex((t,n)=>n>4&&t[1]>=e),[[n,r],[i,a]]=[Vf[t-1],Vf[t]];return n+(i-n)*(e-r)/(a-r)}function Uf(e,t,n){return Bf(e,Vf).scale(t*n[0],t,t*n[2])}function Wf(e,t,n){return Bf(e,[[.051,-.088],[.068,-.093],[.072,-.092],[.074,-.088],[.074,-.078],[.072,-.075],[.073,-.045],[.073,0],[.071,.017],[.065,.033],[.054,.049],[.035,.063],[.019,.07],[0,.073]]).rotateX(-.09).translate(0,0,.002).rotateZ(n*zf).scale(t,t,t)}function Gf(e){let{height:t,fur:n,light:r,dark:i}=e,a=e.species===`penguin`,o=Array.from({length:33},(e,t)=>{let n=(t+.1)/32.2*Math.PI;return Array.from({length:40},(e,t)=>{let r=t*Math.PI/20,i=Math.sin(n)*Math.cos(r),o=Math.sin(n)*Math.sin(r),s=-Math.cos(n),c=1-.16*i;return a?new F(.308*o*c,.33+.315*i,.294*s*c-.025*i):new F(.17*o*c,.36+.207*i,.18*s*c-.008-.026*i)})}),s=a?23:18;o.splice(s,0,o[s]);let c=[Gd(o,(e,t)=>t<=s?n:r).scale(t,t,t)];for(let e of[-1,1]){let n=vd(e,c),r=e*(a?.102:.07);a||c.push(Bf(i,[[0,.011],[.022,.016],[.018,.072],[.023,.091],[.021,.11],[.029,.18],[0,.208]]).translate(r,0,0).scale(t,t,t)),c.push($(i,36,e=>{let t=1+.38*e.z,n=Math.exp(-(((Math.abs(e.x)-.36)/.13)**2))*Math.max(0,e.z),r=e.z-.13*n;e.set(e.x*t,Math.max(-.58,e.y)+.58,r)},{at:[r*t,0,(a?.115:.027)*t],rot:[0,e*.17,0],scale:a?[.091*t,.047*t,.14*t]:[.052*t,.022*t,.076*t]})),n()}if(a&&e.cap)for(let e of[-1,1])for(let r of[.96,1.32,1.68,2.04,2.4])c.push($(n,16,t=>{let n=(1-t.y)/2,i=.304-.035*n+.036*t.z;t.set(e*i*Math.sin(r)+.054*t.x*Math.cos(r),.288-.12*n,i*Math.cos(r)-e*.054*t.x*Math.sin(r))},{scale:[t,t,t]}));if(a&&e.outfit){let n=Bf(e.outfit.color,[[.296,.272],[.322,.268],[.325,.273],[.325,.286],[.321,.291],[.318,.34],[.307,.39],[.287,.45],[.255,.49],[.211,.54],[.156,.584],[0,.617]]);c.push(n.scale(t,t,t))}return c}function Kf(e,t){let{height:n,fur:r}=e,i=e.species===`penguin`,a=$(r,32,e=>{let n=(1-e.y)/2,r=1.23-.56*n,a=i?.165*n-.052*n*n:.077*n-.024*n*n;e.set(t*a+.04*r*e.x,.043-.314*n,.087*r*e.z-.082*n*n)}).scale(n,n,n);return i?e.outfit?[a,Bf(e.outfit.color,[[.065,-.072],[.095,-.078],[.101,-.074],[.1,-.05],[.092,-.015],[.076,.015],[.049,.04],[0,.053]]).scale(.63,1,1).rotateZ(t*.47).scale(n,n,n)]:[a]:[a,...[-1,0,1].map(e=>$(`#7E88A0`,20,n=>{let r=(1-n.y)/2;n.set(t*(.034+r*.018)+.022*n.x,-.12-(.21-e*.023)*r,-.026+e*.031+.037*n.z-.104*r)}).scale(n,n,n))]}var qf=`
  // In head radii. Both corners are round, even when the lips are pressed shut.
  vec2 point = (vUv - 0.5) * 0.76;
  float x = point.x / uMouth.x;
  float arch = uMouth.y * (min(1.0, x*x) - 0.49);
  float y = point.y - arch + uMouth.w;
  float rim = 0.019;
  float stroke = length(vec2(max(0.0, abs(point.x) - uMouth.x), y));
  vec2 radius = vec2(uMouth.x, uMouth.z) + rim;
  vec2 uvLip = vec2(point.x, y) / radius;
  float ellipse = (length(uvLip) - 1.0) * min(radius.x, radius.y) + rim;
  float d = mix(stroke, ellipse, smoothstep(0.0, 0.021, uMouth.z));
  float aa = clamp(fwidth(d) * 0.67, 0.003, 0.035);
  diffuseColor.a *= 1.0 - smoothstep(rim - aa, rim + aa, d);
  vec3 lip = vec3(0.089, 0.012, 0.029);
  vec3 inside = mix(vec3(0.29, 0.025, 0.065), vec3(0.07, 0.006, 0.022), smoothstep(-0.1, 0.07, y));
  float tongue = -0.1 * uMouth.z - 0.105 * x*x - y;
  inside = mix(inside, mix(vec3(1., 0.33, 0.43), vec3(0.86, 0.14, 0.22), smoothstep(0., 0.14, tongue)),
               smoothstep(-aa, aa, tongue) * smoothstep(0.018, 0.065, uMouth.z));
  diffuseColor.rgb = mix(lip, inside, (1.0 - smoothstep(-aa, aa, d)) * smoothstep(0., 0.025, uMouth.z));
`;function Jf(e,t,n,r,i,a,o,s=n.position){let c=a===`grin`,l=a===`tortoise`;l&&(i*=1.64);let{x:u,y:d}=s,f=rd([t.geometry],{x:u,y:d,b:i,reach:.38,yaw:0},i*(a===`child`?.025:.007),!1,s);if(a===`child`){let e=f.attributes.position;for(let t=0;t<e.count;t++){let n=e.getX(t),r=e.getY(t);e.setZ(t,Math.max(e.getZ(t),.005-3*n*n+.38*r-7*r*r))}f.computeVertexNormals()}let p=o.add(new ct({gradientMap:Lc(),transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4})),m=new Ft;p.defines={USE_UV:``},p.onBeforeCompile=e=>{e.uniforms.uMouth={value:m},e.fragmentShader=`uniform vec4 uMouth;
`+e.fragmentShader.replace(`#include <map_fragment>`,qf)};let h=new Pe(o.add(f),p);return h.position.copy(n.position),h.visible=!1,e.add(h),(e,t,i,o)=>{if(h.visible=t>.003||a===`child`||i>.012,!h.visible){c&&(n.visible=!0);return}n.visible=r.visible=!1;let s=1-t,u=l?.33:a===`child`||a===`model`?.156:c?.215:a===`pony`?.23:.075,d=e.width+s*u,f=e.curl+s*(c?0:l?.09:.075),p=e.jaw+s*(c?1:a===`child`?.49:0),g=i*(l?.68:1)*(1.16-.55*o);m.set((d+(a===`smile`?.09*i:0))*(1+(o-.5)*(l?.22:.65)*i),f,.12*(p+g*(1-p*.55)),(a===`smile`?s*.036:0)+.032*g)}}var{smoothstep:Yf}=Me,Xf=e=>Math.exp(-e*e);function Zf(e,[t,n,r],i,a){let o=new F(1,0,0),s=Math.round(e*.7),c=Math.round(s*t/Math.PI),l=[];for(let u=1;u<s;u++){let d=[];for(let i=0;i<e;i++){let l=2*Math.PI*i/e,f=Math.cos(l),p=Math.sin(l),m=1/Math.hypot(f/t,p/n),h=u<=c?m*u/c:m+(Math.PI-m)*(u-c)/(s-c),g=Math.sin(h),_=new F(g*f,g*p,Math.cos(h)).applyAxisAngle(o,r);a(_),d.push(_)}l.push(d),u===c&&Array.isArray(i)&&l.push(d)}return Gd(l,(e,t)=>Array.isArray(i)?i[t<c?0:1]:i(e,t+1-c))}var Qf=e=>1+.3*e*e+.095*Xf((e+.58)/.41)+.24*Xf((e+1)/.34),$f=e=>.945+.29*e*e+.11*Xf((e+.52)/.45),ep=(e,t)=>.34*Xf(e/.8)*Xf((t+.475)/.422);function tp(e,t){let n=Math.sqrt(Math.max(0,1-(t/.96)**2-(e/Qf(t))**2));return n*$f(t)+ep(e,t)*Yf(n,0,.55)}function np(e,t){let n=e.height,r=.228*n,i=.91*r;return{H:n,R:r,headY:i,shoulder:[.136*n*(e.chub??1),.443*n,0],eyeX:.48*r*t.spacing,eyeY:(t.y+.045)*r,eyeSize:.2*r,lift:0,on:(e,t,n=0)=>[e,i+t,tp(e/r,t/r)*r+n],turnTo:e=>[0,Math.asin(Me.clamp(e/r,-1,1)),0]}}function rp(e,t){let n=new Ne(new F(.62,.47,.1),new F(1.32,.34,.1),new F(1.56,.79,.03),new F(.985,1.215,0)),r=new F,i=new F;return $(e.calfCoat?.horns??`#F3DEC1`,44,e=>{let a=Math.acos(-e.y)/Math.PI;n.getPoint(a,r),n.getTangent(a,i);let o=a>.13&&a<.84?Math.max(0,Math.cos(16*Math.PI*(a-.2)))**3:0,s=(.238*(1-a)**.84+.031)*(1-.057*o)/Math.max(.1,Math.hypot(e.x,e.z));e.set(t*r.x+s*e.x*i.y,r.y-t*s*e.x*i.x,r.z+s*e.z)})}function ip(e,t){let n=e.calfCoat?.patch??e.fur;return Zf(32,[.95,.95,.245],[e.ear??e.light,n],e=>{let n=(1+t*e.x)/2,r=-.05+(.061*Math.sin(Math.PI*n)-.093*n**3)+.275*e.y*(1.18-.54*n)-.07*Xf((n-.55)/.26)*Math.max(0,-e.y),i=.06+.18*n+.153*e.z-.151*Math.max(e.z,0)**3+.06*e.y;e.set(t*(.78+.735*n),r,i)})}function ap(e,t,n,r,i,a){let o=new Ne(new F(...n),new F(...r),new F(...i),new F(...a)),s=new F,c=new F,l=new F,u=new F;return $(e.calfCoat?.tuft??e.dark,22,e=>{let n=(1+e.z)/2;o.getPoint(n,s),o.getTangent(n,c),l.crossVectors(s,c).normalize(),u.crossVectors(c,l);let r=Math.cos(11*Math.atan2(e.y,e.x)),i=t*(1.26-.59*n)*(1+.06*r),{x:a,y:d}=e;e.copy(s).addScaledVector(l,i*a).addScaledVector(u,.76*i*d)})}function op(e){return[$(e.ear??`#FFA6A6`,40,e=>{let t=.375*e.x*(1-.08*e.y+.12*e.y**2),n=-.255+.249*e.y+.049*Xf((Math.abs(t)-.2)/.14)*Math.max(e.y,0),r=(Math.abs(t)-.19-.24*(n+.16))/.048,i=Xf(Math.hypot(r,(n+.16)/.059))*Yf(e.z,0,.4);e.set(t,n,1.235+.27*e.z-.036*i)}),...[-1,1].map(e=>Q.sphere(1,`#442330`,{at:[e*.19,-.16,1.4320000000000002],scale:[.042,.052,.014],rot:[-.3,e*.46,-e*.31]},20))]}var sp=.76;function cp(e,{R:t,headY:n},r=!1){let i=new X(e.fur),a=new X(e.light),o=new X(`#FF8495`),s=e.calfCoat?.patch&&new X(e.calfCoat.patch),c=new X,l=[Zf(80,[.82,.44,.54],({x:t,y:n,z:r},l)=>{if(c.copy(a).lerp(i,Yf(l,-7,3)),s){let e=Math.hypot((t+.69-.14*n)/.47,(n-.29)/.55,(r-.68)/.8);c.lerp(s,1-Yf(e,.84,1.09))}if(e.blush!==!1&&r>0){let e=Xf((Math.abs(t)-.64)/.225)*Xf((n+.31)/.17);c.lerp(o,e*.76)}return c},e=>{e.y*=.96,e.x*=Qf(e.y),e.z=e.z*$f(e.y)+ep(e.x,e.y)*Yf(e.z,0,.55)}),...op(e)];for(let t of[-1,1])l.push(ip(e,t),rp(e,t));!e.hairdo&&!r&&l.push(ap(e,.176,[0,.91,-.06],[-.25,1.08,.2],[-.42,.73,.38],[-.63,.82,.35]),ap(e,.173,[0,.94,0],[.34,1.08,.19],[.63,.81,.35],[.52,.69,.49]),ap(e,.185,[-.07,.96,.09],[-.34,1.04,.43],[-.36,.66,.68],[-.056,.76,.66]),ap(e,.196,[-.13,.96,.12],[.17,1.13,.39],[.23,.64,.67],[.54,.775,.46]),ap(e,.177,[-.11,.97,.21],[-.11,1.05,.64],[.07,.41,.92],[.406,.756,.585]));for(let e of l)e.scale(t,t,t).translate(0,n,0);let u=e.open?-.544:-.523,d=tp(0,u),f=[0,n+t*u,t*d];if(e.smile)return{head:l,mouth:f,smile:[]};if(e.open)return{head:l,mouth:f,smile:[$(`#581C2B`,40,e=>{let t=.327*e.x,n=u+.151*e.y+.134*e.x**2;e.set(t,n-u,tp(t,n)-d+.042*e.z)}),$(`#F7788A`,32,e=>{let t=.17*e.x,n=u-.082+.061*e.y+.026*e.x**2;e.set(t,n-u,tp(t,n)-d+.063*e.z)})].map(e=>e.rotateX(-.76).scale(t,t,t))};let p=Array.from({length:25},(e,t)=>{let n=(t-12)/12,r=.389*n,i=u+.08*n*n+.043*n**6;return new F(r,i-u,tp(r,i)-d+.005)}),m=`#66312D`,h=[cl(new kt(new nt(p),24,.009,8),m,{},!0)];for(let e of[0,24])h.push(Q.sphere(.009,m,{at:p[e].toArray()},8));for(let e of h)e.scale(t,t,t);return{head:l,mouth:f,smile:h}}function lp(e,t){let{height:n,fur:r,dark:i}=e,a=$(r,34,e=>{let t=.153*(1-.16*e.y+.14*e.y*e.y);e.set(t*e.x,.344+.212*e.y,t*e.z)}).scale(...t).scale(n,n,n),o=[0,.244,-.116*t[2]],s=new nt([new F(...o),new F(-.08,.19,-.174*t[2]),new F(-.162,.17,-.23*t[2]),new F(-.223,.193,-.262*t[2]),new F(-.247,.255,-.273*t[2])]),c=[cl(new kt(s,20,.009,10),r,{},!0)],l=s.getPoint(1);for(let t of[-1,0,1])c.push($(e.calfCoat?.patch??e.calfCoat?.tuft??i,16,e=>{let n=(1+e.y)/2,r=(t?.024:.036)*(1.38-n);e.set(r*e.x-.028*n**3+.018*t*n,(t?.072:.094)*n-.014,r*e.z+.013*t).add(l)}));for(let e of c)e.scale(n,n,n);return{body:a,tail:c,tailRoot:[o[0]*n,o[1]*n,o[2]*n]}}function up({height:e,chub:t=1,fur:n,dark:r},i){let a=i*.091*(1+.7*(t-1)),o=1+.5*(t-1),s=[$(n,24,e=>{let t=1-.09*e.y+.45*e.y**2;e.set(a+.073*o*e.x*t,.15+.125*e.y,.079*e.z*t)}),...[-1,1].map(e=>$(r,20,t=>{let n=Math.max(0,.023+.049*t.y),r=1-.21*t.y;t.set(a+o*(e*.028+.041*t.x*r),n,.02+.088*t.z*r-.007*t.y)}))];for(let t of s)t.scale(e,e,e);return{parts:s,pivot:[a*e,.2*e,.04*e]}}function dp({height:e,fur:t,dark:n},r){return[$(t,24,e=>{let t=(1-e.y)/2,n=.062*(1+.44*e.y**2);e.set(n*e.x,.055-.234*t,n*e.z+.039*t*t)}),$(n,24,e=>{e.y+=.13*Xf(e.x/.19)*Math.min(1,Math.max(0,e.z-e.y)),e.set(.059*e.x,-.158+.061*e.y,.039+.066*e.z)})].map(t=>t.rotateZ(r*zf).scale(e,e,e))}var fp={frame:np,body(e,t){let n=lp(e,t);return{outlined:[n.body],tail:n.tail,tailRoot:n.tailRoot}},arm:(e,t)=>({outlined:dp(e,t)}),leg(e,t){let{parts:n,pivot:r}=up(e,t);return{outlined:n,pivot:r}},head(e,t,{hatted:n}){let r=cp(e,t,n);return e.smile?{outlined:r.head,mouth:r.mouth,smile:`rig`}:{outlined:r.head,mouth:r.mouth,rest:r.smile,expressive:!0}},clothes:{fitted:[`tee`,`shirt`,`polo`,`blouse`],tailored:`calf`},highBrow:!0,mouthTilt:e=>({talk:.42,rest:e.open&&!e.smile?sp:void 0}),voice:(e,{mouth:t})=>e.open?e=>void(t.scale.y=1+.45*e):void 0,lips:`pony`,walkStyle:`heavy`},pp=e=>Math.exp(-e*e);function mp(e){return .152*(1-.15*e+.14*e**2)}function hp(e){let t=(e-.344)/.212;return mp(t)*Math.sqrt(Math.max(0,1-t*t))}function gp(e,t,n,r,i,a){let o=new Le(0,1,48,12),{position:s,normal:c}=o.attributes,l=new F;for(let e=0;e<s.count;e++){let t=s.getX(e)*i,n=r+s.getY(e)*a,o=hp(n),u=Math.sqrt(Math.max(0,o*o-t*t)),d=(hp(n+1e-4)-hp(n-1e-4))/2e-4;s.setXYZ(e,t,n,u+.0015),l.set(t,-o*d,u).normalize(),c.setXYZ(e,l.x,l.y,l.z)}return cl(o,n,{},!0).scale(...t).scale(e,e,e)}function _p({species:e}){return e===`buffalo`||e===`moose`}function vp(e,t){switch(e.species){case`fox`:return e.paws??`#6A4234`;case`bear`:return(t?e.feet:e.paws)??e.dark;case`panda`:case`beaver`:case`raccoon`:case`unicorn`:return e.dark;case`elephant`:case`tortoise`:return e.fur;case`gecko`:return t?e.light:e.fur;default:return e.light}}function yp(e,t,n,r){let i=e.species===`panda`?e.dark:e.fur,a=n[r][0],o=n.map(([e,t,r,i])=>Array.from({length:40},(o,s)=>{let c=s*Math.PI/20,l=Math.sin(c),u=Math.cos(c),d=pp((Math.abs(l)-.33)/.1)*Math.max(0,u)**3,f=1-Me.smoothstep(e,n[0][0]+.034,a);return new F(t*l,e,i+r*u-.006*d*f)}));return t!==i&&o.splice(r,0,o[r]),Gd(o,(e,n)=>n<=r?t:i)}function bp(e,t,n,r=e){let i=[[.142,.158],[.193,.147],[.199,.148],[.202,.152],[.201,.159],[.199,.168],[.199,.168,r],[.196,.18,r],[.196,.18],[.189,.202],[.181,.229],[.173,.263],[.163,.277]];return[Gd(i.map(([e,t])=>Array.from({length:80},(n,r)=>{let i=r*Math.PI/40,a=Math.cos(10*i)*(1-Me.smoothstep(t,.14,.275)),o=e+.008*a;return new F(o*Math.sin(i),t-.002*a,o*Math.cos(i))})),(t,n)=>i[n][2]??e),Bf(e,[[.155,.256],[.174,.256],[.176,.26],[.174,.279],[.17,.283],[.15,.283]])].map(e=>e.scale(...n).scale(t,t,t))}var xp={trim(e,t){let n=[-1,1].map(e=>$(`#FFF7E9`,24,t=>{let n=e*.433+.43*t.x,r=.505+.041*t.y+.008*e*t.x,i=Hf(r)+.004+.009*t.z;t.set(Math.sin(n)*i,r,Math.cos(n)*i)})),r=[.409,.347].map(e=>Q.sphere(.01,`#FFF1BE`,{at:[0,e,Hf(e)],scale:[1,1,.72]}));return[...n,...r].map(n=>n.scale(...t).scale(e,e,e))},sleeve(e,t,n){return Bf(e,[[.052,-.073],[.065,-.077],[.069,-.076],[.071,-.072],[.071,-.063],[.069,-.06],[.076,-.049],[.08,-.031],[.08,-.013],[.076,.012],[.068,.034],[.053,.052],[.032,.064],[0,.07]]).rotateX(-.09).translate(0,0,.002).rotateZ(n*zf).scale(t,t,t)}};function Sp(e){return{fitted:[`tee`,`shirt`,`blouse`,`polo`,`dress`],tailored:e,skirt:bp,blouse:xp}}var Cp={body(e,t){let n=e.height;return{outlined:[$(e.fur,32,e=>{let t=mp(e.y);e.set(t*e.x,.344+.212*e.y,t*e.z)}).scale(...t).scale(n,n,n)]}},arm(e,t){if(_p(e))return{outlined:dp(e,t)};let n=e.height;return{outlined:[yp(e,vp(e,!1),[[-.222,.009,.01,.048],[-.217,.028,.032,.047],[-.206,.044,.05,.044],[-.188,.056,.062,.04],[-.166,.06,.066,.034],[-.141,.059,.064,.026],[-.127,.057,.062,.021],[-.1,.056,.06,.014],[-.072,.059,.062,.008],[-.036,.063,.065,.003],[0,.063,.064,0],[.027,.055,.056,0],[.046,.038,.04,0],[.055,.014,.014,0]],6).rotateZ(t*zf).scale(n,n,n)]}},leg(e,t){if(_p(e)){let{parts:n,pivot:r}=up(e,t);return{outlined:n,pivot:r}}let{height:n,chub:r=1}=e,i=t*.085*(1+.7*(r-1)),a=yp(e,vp(e,!0),[[0,.049,.067,.023],[.005,.062,.084,.024],[.018,.071,.096,.025],[.036,.075,.1,.025],[.053,.074,.097,.022],[.07,.071,.089,.015],[.082,.069,.081,.009],[.104,.068,.075,.002],[.13,.071,.078,0],[.164,.077,.083,0],[.197,.078,.085,0],[.224,.069,.076,0],[.247,.05,.056,0],[.26,.021,.024,0]],6),o=wp(e);for(let e of[a,...o])e.scale(1+.5*(r-1),1,1).translate(i,0,0).scale(n,n,n);return{outlined:[a],plain:o,pivot:[i*n,.23*n,.064*n]}}};function wp(e){if(e.species===`elephant`||e.species===`tortoise`)return[-1,0,1].map(t=>Q.sphere(1,e.light,{at:[.036*t,.027,.117-.013*Math.abs(t)],rot:[0,t*.61,0],scale:[.018,.019,.011]},16));let t=`#CE837B`,n=[Q.sphere(1,t,{at:[0,0,.005],scale:[.029,.003,.023]},16)];for(let e of[-1,0,1])n.push(Q.sphere(1,t,{at:[e*.026,0,.058-.008*Math.abs(e)],scale:[.01,.003,.013]},12));return n}var{smoothstep:Tp}=Me,Ep=e=>Math.exp(-e*e),Dp=e=>.987-.132*e+.105*e**2-.056*Math.abs(e)**3,Op=e=>.824-.055*e+.106*e**2-.091*e**3+.136*Math.max(-e,0)**3,kp=.9,Ap=e=>.19*Math.max(-e,0)**2;function jp(e,t){let n=t/kp;return Ap(n)+Op(n)*Math.sqrt(Math.max(0,1-n*n-(e/Dp(n))**2))}function Mp(e,t){let n=Math.sqrt(Math.max(0,1-e*e-t*t));return new F(Dp(t)*e,kp*t,Op(t)*n+Ap(t))}function Np({fur:e,light:t,ear:n=t},r){return Gd([[.05,-.19],[.15,-.17],[.23,-.12],[.277,-.06],[.288,0],[.28,.07],[.25,.125],[.208,.153],[.175,.152],[.151,.126],[.151,.126],[.14,.098],[.112,.081],[.067,.072],[.02,.069]].map(([e,t])=>Array.from({length:48},(n,r)=>{let i=r*Math.PI/24;return new F(e*Math.cos(i),e*Math.sin(i),t)})),(t,r)=>r<10?e:n).rotateY(r*.43).translate(r*.7,.638,-.128)}var Pp=.418,Fp=.317,Ip=-.331;function Lp(e,t){let n=(e/Pp)**2+((t-Ip)/Fp)**2,r=.027*Ep(e/.049)*Ep((t+.328)/.11),i=.018*Ep((Math.abs(e)-.293)/.039)*Ep((t+.344)/.036);return jp(e,t)+(.147-.122*t)*Math.sqrt(Math.max(0,1-n))-r-i}function Rp(e){return Gd(Array.from({length:25},(e,t)=>{let n=Math.sin((t+1)*Math.PI/50);return Array.from({length:64},(e,r)=>{let i=r*Math.PI/32,a=Pp*n*Math.cos(i),o=Ip+Fp*n*Math.sin(i);return new F(a,o,Lp(a,o)-(t===24?.012:0))})}),(t,n)=>new X(e).multiplyScalar(1-.16*Tp(n,19,24)))}function zp(e){let t=(e,t)=>Ep((Math.abs(e)-.46)/.198)*Ep((t+.23-.5*(Math.abs(e)-.46))/.298),n=[];return ll($(e,56,e=>{let r=t(e.x,e.y)*Tp(e.z,0,.5);n.push(1-.97*Tp(r,0,.77)),e.set(.176*e.x*(1+.17*e.y),.125*e.y+.014*e.x**2,.137*(e.z-.36*r)+.03*e.y)}),(t,r,i,a)=>new X(e).multiplyScalar(n[a])).translate(0,-.177,.975)}var Bp=`#8FC9F5`,Vp=`#6FB0E6`,Hp=`#4485CC`;function Up(e,t,n){let r=Math.sin(e),i=Math.cos(e);return new F(Dp(i)*r*Math.sin(t),kp*i,Op(i)*r*Math.cos(t)+Ap(i)).multiplyScalar(n).setY(kp*i*n+(n>1?.1*Tp(i,.4,1):0))}var Wp=e=>.93+.37*(1-Math.cos(e))/2,Gp=(e,{R:t,headY:n})=>{let r=Array.from({length:20},(e,t)=>[.82*(t+1)/20,1.06,Bp]);return r.push([.82,1.063,Vp],[.88,1.06,Vp],[.94,1.05,Vp],[.98,1.035,Vp],[1,1.015,Vp],[1.005,.97,Vp]),{outlined:[Gd(r.map(([e,t])=>Array.from({length:96},(n,r)=>{let i=r/96*Math.PI*2;return Up(e*Wp(i),i,t)})),(e,t)=>r[t][2]),Q.sphere(.08,Vp,{at:[0,Up(0,0,1.06).y,0],scale:[1,.5,1]},24),Gd(Array.from({length:49},(e,t)=>{let n=Math.PI*(t/48-.5),r=.88*Math.sin(n),i=Up(.94*Wp(r),r,1.02);return Array.from({length:24},(e,t)=>{let r=Math.PI*t/12,a=Math.cos(n)*(1+Math.cos(r))/2;return new F(i.x*(1+.12*a),i.y-(.1+.16*Math.sin(n)**2)*a+.045*Math.sin(r)*Math.cos(n),i.z-.05+.54*a)})}),()=>Hp)].map(e=>e.scale(t,t,t).translate(0,n,0))}},Kp=(e,{R:t,headY:n},{hatted:r})=>{let{fur:i,dark:a,light:o}=e,s=$(i,64,e=>e.set(Dp(e.y)*e.x,kp*e.y,Op(e.y)*e.z+Ap(e.y))),c=[s,Rp(o),zp(a),Np(e,-1),Np(e,1)];if(!r)for(let[e,t,n]of[[-.083,.28,.137],[.084,.21,.122]])c.push($(i,36,r=>{let i=(1+r.y)/2,a=n*(1.15-.1*i);r.set(e+.13*i*i+a*r.x,.778+t*i,.155+r.z*a-.16*i*i)}));for(let e of c)e.scale(t,t,t).translate(0,n,0);let l=-.423,u=Lp(0,l),d=[0,n+l*t,u*t],f={outlined:c,eyesOn:[s],mouth:d};if(e.open||e.smile===`teeth`)return{...f,smile:`rig`};let p=$(a,56,e=>{let t=.306*e.x,n=l+.008*e.y+.115*e.x**4-.024*(1-Ep(e.x/.213));e.set(t,n-l,Lp(t,n)-u+.006*e.z+.002)}),m=$(a,24,e=>{let t=-.345+.084*e.y;e.set(.006*e.x,t-l,Lp(0,t)-u+.007*e.z+.002)});return{...f,expressive:!0,rest:[p,m].map(e=>e.scale(t,t,t))}},qp={lift:1.38,flap:.26},Jp={frame({height:e,chub:t=1},n){let r=.2367*e,i=.202*e;return{H:e,R:r,headY:i,shoulder:[.145*e*t,.469*e,0],eyeX:.396*r*n.spacing,eyeY:(.108+n.y)*r,eyeSize:.178*r,lift:0,on:(e,t,n=0)=>[e,i+t,r*jp(e/r,t/r)+n],turnTo:e=>[0,Math.asin(Me.clamp(e/r,-1,1)),0]}},head:Kp,arm:Cp.arm,leg:Cp.leg,body({height:e,fur:t},n){return{outlined:[$(t,48,e=>{let t=.344+.212*e.y,n=hp(t)/(Math.hypot(e.x,e.z)||1),r=1+.29*Tp(t,.445,.522);e.set(n*r*e.x,t,n*e.z)}).scale(...n).scale(e,e,e)]}},tail({height:e,fur:t,chub:n=1}){let r=[0,.2*e,-.146*e*n];return{root:r,parts:[Q.sphere(.053*e,t,{at:r},36)]}},clothes:Sp(`bear`),cap:Gp,lips:`pony`,wave:qp,armLiftScale:.7},{smoothstep:Yp,clamp:Xp}=Me,Zp=e=>Math.exp(-e*e),Qp=`#FFF5DD`;function $p(e,t,n,r,i,a=1){return Gd(Array.from({length:t+1},(i,o)=>{let s=o/t,c=e.getPoint(s),l=e.getTangent(s),u=new F(l.y,-l.x,0).normalize(),d=new F().crossVectors(u,l),f=r(s);return Array.from({length:n},(e,t)=>{let r=t*2*Math.PI/n;return c.clone().addScaledVector(u,f*Math.cos(r)).addScaledVector(d,a*f*Math.sin(r))})}),(e,r,a)=>i(r/t,a*2*Math.PI/n))}var em=(...e)=>new nt(e.map(e=>new F(...e)));function tm(e,t,...n){let r=new X(e),i=r.clone().lerp(new X(`#FFBB85`),.35);return $p(em(...n),14,16,e=>t*(.02+Math.sin(Math.PI*e)**.57*(1.37-.94*e)),(e,t)=>r.clone().lerp(i,e**3+.15*Math.sin(t)**8),.74)}function nm(e,t,n){let r=[],i=e=>.62*(Math.sqrt(1-e*e)-.5);return Gd(Array.from({length:t*4-1},(a,o)=>{let s=(o+1)/4,c=Math.floor(s),l=s-c;return r[o]=[],Array.from({length:e*6},(a,u)=>{let d=(u+3*c)%6/3,f=Me.lerp(i(d-1),i(1-Math.abs(d-1)),l),p=Math.PI*((s+f*Math.min(1,s,t-s))/t-.5),[m,h]=n(u*Math.PI/(3*e),p,+(l===0),s);return r[o][u]=h,m})}),(e,t,n)=>r[t][n])}var rm=e=>1.055+.11*e*e+.18*Zp((e+.51)/.3)+.28*Zp((e+1)/.32),im=e=>.97+.22*e*e;function am(e,t){let n=.14*Zp((Math.abs(e)-.71)/.34)*Zp((t+.4)/.27),r=.22*Zp(e/.345)*Zp((t+.394)/.18),i=.15*Zp(e/.53)*Zp((t+.65)/.26);return n+r+i}function om(e,t){let n=Math.sqrt(Math.max(0,1-t*t-(e/rm(t))**2));return im(t)*n+am(e,t)*Yp(n,0,.55)}function sm({height:e,chub:t=1},n){let r=.222*e,i=.238*e;return{H:e,R:r,headY:i,shoulder:[.139*e*t,.45*e,0],eyeX:.555*r*n.spacing,eyeY:(n.y-.089)*r,eyeSize:.29*r,lift:0,on:(e,t,n=0)=>[e,i+t,om(e/r,t/r)*r+n],turnTo:e=>[0,Math.asin(Xp(e/(1.2*r),-1,1)),0]}}function cm({fur:e,light:t,blush:n}){let r=new X(e),i=new X(t),a=new X(`#FF8C96`);return nm(34,23,(e,t,o)=>{let s=Math.sin(t),c=Math.sin(e)*Math.cos(t)*rm(s),l=Math.cos(e)*Math.cos(t),u=Yp(l,.015,.53),d=Zp((Math.abs(c)-.76)/.27)*Zp((s+.45)/.19),f=u*(1-Yp(s,-.59,-.13)),p=Yp(s+.34*Zp(c/.29),.25,.55),m=o*Me.lerp(1,p,Yp(l,-.1,.36))*Math.cos(t),h=new F(c,s,l*im(s)+am(c,s)*Yp(l,0,.55)),g=r.clone().lerp(i,f).lerp(a,n===!1?0:d*u*.84);return[h.multiplyScalar(1-.011*m),g.multiplyScalar(1-.17*m)]})}function lm(e,t){let n=new X(e.cap??`#E5AD76`),r=n.clone().lerp(new X(Qp),.52);function i(e,i,...a){let o=em(...a.map(([e,n,r])=>[t*e,n,r])),s=e=>Math.max(0,Math.cos(2*i*Math.PI*e))**2*(1-Yp(e,.7,.95));return $p(o,5*i,16,t=>e*(1-.52*t-.045*s(t))*Math.sqrt(1-Math.max(0,1-(1-t)*i)**2),e=>n.clone().lerp(r,e).multiplyScalar(.82+.18*e-.16*s(e)))}return[i(.18,13,[.54,.62,.34],[.65,.95,.32],[.883,1.12,.225],[1.012,1.34,.13],[.934,1.61,.055]),i(.125,6,[.75,1.015,.244],[.663,1.184,.189],[.724,1.372,.153])]}function um(e,t){let n=new X(e.ear??e.dark),r=new X(e.fur);function i(e,n){let r=n*2-1,i=Math.sin(Math.PI*n*2),a=.88+e*(.64+.148*r-.125*Math.abs(i)**.63),o=.03+.098*e+(.22+.26*e)*r+.129*Math.sin(e*Math.PI)*n;return[t*a,o,-.12-.13*e-.09*i**2*e]}let a=Gd(Array.from({length:21},(e,t)=>{let n=t/20;return Array.from({length:48},(e,t)=>{let r=t*Math.PI/24,a=new F(...i(n,.5+Math.sin(r)/2));return a.z+=.07*Math.cos(r)*Math.sqrt(1-n*n),a})}),(e,t,i)=>n.clone().multiplyScalar(.6+.45*t/20).lerp(r,Yp(-Math.cos(i*Math.PI/24),.25,.6)));function o(e,t,n){return $p(em(...[0,.3,.6,.84,1].map(t=>i(t,e))),20,12,e=>t*(1.02-e**1.6),()=>n)}return[a,o(1,.122,r),o(.5,.069,n),o(0,.048,n)]}function dm(e,{R:t,headY:n,on:r}){let{fur:i,dark:a}=e,o=[],s=[cm(e)];for(let t of[-1,1]){s.push(...lm(e,t),...um(e,t));for(let[e,n,r,a,o]of[[.91,.04,1.24,.21,.084],[.94,-.16,1.36,.005,.112],[.94,-.31,1.395,-.4,.116],[.88,-.45,1.23,-.62,.094]])s.push(tm(i,o,[t*e,n,.03],[t*(e+r)/2,n,.02],[t*r,a,-.07]));s.push(tm(a,.105,[.78*t,.48,0],[.95*t,.605,-.06],[1.04*t,.82,-.15]));let n=$(`#633427`,16,e=>{let n=t*.155+.048*e.x,r=-.425+.023*e.y+t*.022*e.x-.008*e.x**2;e.set(n,r,om(n,r)+.012*e.z+.008)}),r=em([t*.24,-.46,om(.24,-.46)-.025],[t*.61,-.533,1.04],[t*1.09,-.409,.85],[t*1.406,-.5,.691],[t*1.49,-.42,.629],[t*1.389,-.223,.575],[t*1.475,-.143,.536]);o.push(n,$p(r,42,10,e=>.024*(1-e**3),()=>`#FFC27D`))}for(let[e,t,n]of[[.85,.51,.155],[.984,.16,.165],[.965,-.209,.15],[.84,-.53,.132],[.65,-.795,.12],[.39,-.929,.11],[.084,-.972,.098],[-.163,-.988,.076]]){let r=tm(a,n,[0,-n,0],[0,.7*n,0],[.88*n,2.43*n,0]);s.push(r.rotateY(Math.PI/2).rotateX(Math.atan2(t,e)).translate(0,e,t))}for(let e of[...s,...o])e.scale(t,t,t).translate(0,n,0);return{head:s,detail:o,mouth:r(0,-.65*t)}}function fm(e,t,n){function r(e){return Gd(Array.from({length:35},(t,n)=>{let r=Math.sin((n-17)*Math.PI/36),a=.302*r,o=Math.sqrt(1-r*r),s=-.644+.098*r**4+.023*Zp(r/.154),c=s-e*o,l=c+(e-i)*Math.max(0,.34-1.48*r*r),u=Array.from({length:10},(e,t)=>Me.lerp(s,l,t/9));u.push(l,(l+c)/2,c);let d=(e,t)=>new F(a,e+.65,om(a,e)-om(0,-.65)+t);return[...u.map(e=>d(e,.015)),...u.reverse().map(e=>d(e,-.025))]}),(e,t,n)=>n>9&&n<=12&&Math.abs(t-17)<=7?`#FF8299`:`#54152D`).scale(t,t,t)}let i=.027,a=r(i),o=r(.213);a.morphAttributes.position=[o.attributes.position],a.morphAttributes.normal=[o.attributes.normal],o.dispose();let s=new Pe(n.add(a),Bc(`#ffffff`,!0));return e.add(s),e=>{s.morphTargetInfluences[0]=e}}function pm({height:e,fur:t,light:n,dark:r},i){let a=new X(t),o=new X(n),s=nm(24,20,(e,t,n,r)=>{let i=Yp(Math.cos(e),.64,.755),s=Math.sin(Me.lerp(t,Math.PI*(r/20-.5),i)),c=Me.lerp(n,+(r%2==0),i),l=.159*(1-.245*s+.23*s*s)*Math.sqrt(1-s*s)*(1-c*.012);return[new F(l*Math.sin(e),.342+.244*s-.047*l/.159*Math.cos(e),l*1.08*Math.cos(e)),a.clone().lerp(o,i).multiplyScalar((1-.18*c)*(1-.23*s**2))]});s.scale(...i).scale(e,e,e);let c=[.48,.412,.346,.28].map((t,n)=>{let a=.027+n*.002,o=[-.14,-.152,-.167,-.176][n];return tm(r,a,[0,-a,0],[0,a*.62,0],[a,a*1.6,0]).rotateY(Math.PI/2).rotateX(-Math.PI/2).translate(0,t,o).scale(...i).scale(e,e,e)}),l=em([0,.225,-.086],[.072,.161,-.22],[.219,.128,-.337],[.339,.187,-.397],[.381,.286,-.388],[.359,.38,-.339]),u=e=>.012+.084*(1-e)**1.32,d=[nm(10,17,(e,t,n)=>{let r=t/Math.PI+.5,i=l.getTangent(r),s=new F(i.y,-i.x,0).normalize(),c=new F().crossVectors(s,i),d=Yp(Math.cos(e),.48,.64),f=n*(1-d)*(1-Yp(r,.4,.87)),p=u(r)*(1-.026*f);return[l.getPoint(r).addScaledVector(s,p*Math.cos(e)).addScaledVector(c,p*Math.sin(e)),a.clone().lerp(o,d).multiplyScalar(1-.21*f)]})];for(let e of[.19,.325,.45,.55,.65,.75,.85]){let t=l.getPoint(e),n=l.getTangent(e),i=new F(-n.y,n.x,0).normalize(),a=.038-e*.032,o=(r,o)=>t.clone().addScaledVector(i,u(e)+r*a).addScaledVector(n,a*o).toArray();d.push(tm(r,a,o(-.98,-.25),o(.26,0),o(1.3,1.18)))}for(let e of[-1,0,1])d.push(tm(r,e===0?.027:.019,[.365,.356,-.35],[.343+e*.03,.398-.01*Math.abs(e),-.331],[.361+e*.051,.455-.045*Math.abs(e),-.3]));for(let t of d)t.scale(e,e,e);return{body:s,spines:c,tail:d,tailRoot:[0,.225*e,-.086*e]}}function mm({height:e,fur:t},n){let r=[nm(10,12,(e,n,r)=>{let i=(1-Math.sin(n))/2,a=(.072+.022*Zp((i-.85)/.21))*Math.cos(n),o=r*(1-Yp(i,.5,.83)),s=a*(1-.016*o);return[new F(Math.sin(e)*s,.062-.265*i,Math.cos(e)*s+.069*i*i),new X(t).multiplyScalar(1-.18*o)]}),Q.sphere(.028,t,{at:[-n*.05,-.133,.088],scale:[.88,1.2,1]},18)];for(let e of[-1,0,1]){let n=e*.033,i=-.186+Math.abs(e)*.01;r.push(Q.sphere(.024,t,{at:[n,i,.084],scale:[1.02,1.27,1.23]},18)),r.push(Q.sphere(.008,Qp,{at:[n,i-.02,.101],scale:[1,1.45,.94]},12))}return r.map(t=>t.rotateZ(n*zf).scale(e,e,e))}function hm({height:e,chub:t=1,fur:n},r){let i=r*(.115+.05*(t-1)),a=[nm(14,12,(e,t,r)=>{let i=.098*Math.cos(t)*(1-.016*r);return[new F(i*Math.sin(e),.14+.131*Math.sin(t),i*Math.cos(e)+.018*Math.sin(t)),new X(n).multiplyScalar(.94-.18*r)]}),$(n,32,e=>e.set(.091*e.x,Math.max(0,.044+.059*e.y),.033+.103*e.z))];for(let e of[-1,0,1]){let t=.111-Math.abs(e)*.013;a.push($(n,20,n=>n.set(.051*e+.039*n.x,Math.max(0,.034+.041*n.y),t+.047*n.z))),a.push(Q.sphere(.011,Qp,{at:[.054*e,.016,t+.042],scale:[1,1.39,1.12]},14))}for(let t of a)t.rotateY(.16*r).translate(i,0,0).scale(e,e,e);return{parts:a,pivot:[i*e,.205*e,0]}}var gm={frame:sm,body(e,t){let n=pm(e,t);return{outlined:[n.body,...n.spines],tail:n.tail,tailRoot:n.tailRoot}},arm:(e,t)=>({outlined:mm(e,t)}),leg(e,t){let{parts:n,pivot:r}=hm(e,t);return{outlined:n,pivot:r}},head(e,t){let n=dm(e,t);return{outlined:n.head,plain:n.detail,mouth:n.mouth,eyesOn:[n.head[0]]}},voice:(e,{mouth:t,R:n,bag:r})=>fm(t,n,r)},_m=`#3A2A33`;function vm(e,t,n,r,i){let a=$(e,t,n),o=a.attributes.position,s=a.attributes.color,c=new F,l=new X;for(let e=0;e<o.count;e++){let t=r(c.fromBufferAttribute(o,e),e);t&&s.setXYZ(e,l.set(t).r,l.g,l.b)}return a.applyMatrix4(ol(i))}var ym=e=>{let t=(e.y+1)/2;e.x*=1.12-.86*t**1.25,e.z=e.z*.3*(1-.45*t)+.3*e.x*e.x},bm=e=>Math.exp(-e*e),xm=.96;function Sm(e){let t=xm*(1.02+.185*bm((e+.405)/.39)+.23*bm((e+.86)/.35));return Me.lerp(1.1,t,.5)}var Cm=(e,t)=>Math.sqrt(Math.max(0,1-(e/Sm(t))**2-t*t));function wm(e,{R:t,headY:n}){let r=(e,r,i)=>[t*e,n+t*r,t*i],i=[],a=e.foxMask!==!1;for(let e=1;e<40;e++){let t=Array.from({length:96},(t,n)=>{let r=n*Math.PI/48,i=Math.min(r,2*Math.PI-r),a=1.94-.212*bm((i-.74)/.41)+.82*Me.smoothstep(i,.84,1.97),o=e<=24?a*e/24:a+(Math.PI-a)*(e-24)/16,s=Math.cos(o),c=Math.sin(o)*Math.sin(r)*Sm(s),l=Math.sin(o)*Math.cos(r);return new F(c,s,l)});i.push(t),a&&e===24&&i.push(t)}let o=[Gd(i,(t,n)=>a&&n>=24?e.light:e.fur).scale(t,t,t).translate(0,n,0)],s=[],c=.79*t,l=e.ears===`short`,u=l?.62:1,d=(e.extras?.includes(`cap`)?.17:0)-.5056*(1-u)*.6;for(let n of[-1,1]){let i=[-.12,n*.3,-n*.38];if(o.push(vm(e.fur,36,ym,t=>!l&&t.y>.61?e.dark:null,{at:r(n*.68*xm,.875+d,-.1),rot:i,scale:[.48*c,.64*c*u,.42*c]})),s.push($(e.ear??e.light,32,ym,{at:r(n*.67*xm,.865+d,-.029),rot:i,scale:[.32*c,.48*c*u,.26*c]})),e.blush===`puff`){let e=n*.605,i=-.409;o.push(Q.sphere(.25*t,`#FFB5C8`,{at:r(e,i,Cm(e,i)-.097),rot:[.52,n*.6,0],scale:[.98,.95,.42]},32))}else e.blush&&s.push($(`#FF96A7`,24,e=>{let t=n*.63+.161*e.x,r=-.346+.109*e.y;e.set(t,r,Cm(t,r)+.06*e.z)},{at:r(0,0,0),scale:[t,t,t]}))}return{main:o,plain:s}}function Tm(e){let t=(e.z+1)/2;e.x*=1.15-.3*t,e.y=e.y*(1.05-.3*t)+.12*t*t}function Em(e,{R:t,headY:n},r,i){let a=(e,r,i)=>[t*e,n+t*r,t*i],o={at:a(0,-.38,.72),scale:[.4*t,.27*t,.44*t]};return r.push($(e.light,32,Tm,o)),r.push($(_m,20,e=>{e.x*=1+.25*e.y},{at:a(0,-.235,1.105),scale:[.115*t,.08*t,.085*t]})),i.push(Q.sphere(.026*t,`#B9A9C0`,{at:a(-.04,-.195,1.175),scale:[1.5,.6,.4]})),{snout:o,mouth:a(0,-.5,1.03)}}function Dm(e,t){return $(`#602733`,32,e=>{let t=.47*e.x,n=-.61+.345*e.x**2+.088*e.y,r=.041*e.z;e.set(t,n,Math.sqrt(1-t*t-n*n)),Tm(e),e.z+=r},e).translate(-t[0],-t[1],-t[2])}function Om(e,{R:t,headY:n}){return e.hairdo?[]:[-.2,.05,.28].map((r,i)=>Q.sphere((.24-i*.03)*t,e.fur,{at:[r*t,n+(.82-i*.06)*t,.48*t]}))}function km(e,t){let n=e.height,r=(e,t=new F)=>t.set(.03+.3*Math.sin(e*1.35),-.04*Math.sin(e*Math.PI)+.34*e**1.7,-.02-.2*Math.sin(e*1.9)),i=new F,a=new F,o=new F,s=new F,c=new F(0,1,0),l=[];return vm(e.fur,40,e=>{let t=(e.y+1)/2;r(t,i),a.copy(r(Math.min(1,t+.02),o)).sub(r(Math.max(0,t-.02),s)).normalize(),o.crossVectors(a,c).normalize(),s.crossVectors(o,a).normalize();let n=Math.max(1e-4,1-e.y*e.y)**-.12,u=(.035+.095*Math.sin(Math.PI*t**.8)**.8)*n,d=e.x*u,f=e.z*u;l.push(t-.045*Math.sin(Math.atan2(e.z,e.x)*5)),e.set(i.x+o.x*d+s.x*f,i.y+o.y*d+s.y*f,i.z+o.z*d+s.z*f)},(t,n)=>l[n]>.7?e.light:null,{at:t,scale:[n,n,n]})}var Am={highBrow:!0,frame({height:e,chub:t=1},n){let r=.23*e,i=.92*r;return{H:e,R:r,headY:i,shoulder:[.155*e*t,.47*e,0],eyeX:.45*r*n.spacing,eyeY:(n.y+.05)*r,eyeSize:.21*r,lift:0,on:(e,t,n=0)=>[e,i+t,Cm(e/r,t/r)*r+n],turnTo:e=>[0,Math.asin(Me.clamp(e/r,-1,1)),0]}},head(e,t){let{main:n,plain:r}=wm(e,t),{mouth:i,snout:a}=Em(e,t,n,r);return n.push(...Om(e,t)),e.open||e.smile?{outlined:n,plain:r,mouth:i,smile:`rig`}:{outlined:n,plain:r,mouth:i,rest:[Dm(a,i)],expressive:!0}},mouthTilt:e=>({rest:e.open?.41:0,talk:.41}),...Cp,body(e,t){let n=Cp.body(e,t);return e.outfit||(n.plain=[gp(e.height,t,e.light,.456,.076,.087)]),n},tail(e){let t=e.height,n=[.02*t,.25*t,-.12*t];return{root:n,parts:[km(e,n)]}},clothes:Sp(`fox`)},jm={R:.165,headY:.3,eyeSize:.29,eyeY:.17,shoulder:[.14,.46,-.005]},Mm=`#C9506B`,Nm=`#FF8FA8`,Pm=`#4A4458`,Fm=`#FFFFFF`,Im=(e,t,n)=>`#`+new X(e).lerp(new X(t),n).getHexString();function Lm(e,t){let n=e[0].length,r=[];for(let t of e)for(let e of t)r.push(e.x,e.y,e.z);let i=e=>e.reduce((e,t)=>e.add(t),new F).multiplyScalar(1/n),a=i(e[0]),o=i(e[e.length-1]),s=e.length*n;r.push(a.x,a.y,a.z,o.x,o.y,o.z);let c=[];for(let t=0;t+1<e.length;t++)for(let e=0;e<n;e++){let r=t*n+e,i=t*n+(e+1)%n,a=(t+1)*n+(e+1)%n,o=(t+1)*n+e;c.push(r,i,a,r,a,o)}let l=(e.length-1)*n;for(let e=0;e<n;e++)c.push(s,(e+1)%n,e),c.push(s+1,l+e,l+(e+1)%n);let u=0,d=new F,f=new F,p=new F;for(let e=0;e<c.length;e+=3)d.fromArray(r,c[e]*3),f.fromArray(r,c[e+1]*3),p.fromArray(r,c[e+2]*3),u+=d.dot(f.cross(p));if(u<0)for(let e=0;e<c.length;e+=3)[c[e+1],c[e+2]]=[c[e+2],c[e+1]];let m=new et;m.setAttribute(`position`,new Y(new Float32Array(r),3)),m.setIndex(c),m.computeVertexNormals();let h=cl(m,`#FFFFFF`,{},!0),g=h.attributes.color,_=new X;for(let r=0;r<e.length;r++)for(let e=0;e<n;e++)_.set(t(r,e)),g.setXYZ(r*n+e,_.r,_.g,_.b);return _.set(t(0,0)),g.setXYZ(s,_.r,_.g,_.b),_.set(t(e.length-1,0)),g.setXYZ(s+1,_.r,_.g,_.b),h}var Rm=new F(1,0,0);function zm(e,t,n,r,i,a=0,o=1){let s=[],c=[];for(let i=0;i<=n;i++){let l=a+(o-a)*i/n;c.push(l);let u=e(l),d=e(Math.min(1,l+.01)).sub(e(Math.max(0,l-.01))).normalize(),f=new F().crossVectors(d,Rm).normalize(),p=[];for(let e=0;e<r;e++){let[n,i]=t(l,e/r*Math.PI*2);p.push(new F(u.x+n,u.y+f.y*i,u.z+f.z*i))}s.push(p)}return Lm(s,(e,t)=>i(c[e],t/r*Math.PI*2))}function Bm(e,t,n,r,i,a=.45){return $(e,28,e=>{let i=(e.y+1)/2,o=1-a*i**1.6;e.set(e.x*r*o,i*t,e.z*n*o)}).applyMatrix4(i)}var Vm=(e,t=0,n=0,r=0)=>new It().makeTranslation(...e).multiply(new It().makeRotationZ(r)).multiply(new It().makeRotationY(n)).multiply(new It().makeRotationX(t)),Hm={y:.345,rx:.196,ry:.212,rz:.2};function Um(e){let t=1-.2*e.y,n=Math.min(1,Math.max(0,-e.z*2));e.x*=t,e.z=e.z*t*(1+.1*n)+.05*(1-e.y*e.y)-.14*n*Math.max(0,-e.y)}function Wm(e,t,n=0,r=1){let i=Math.max(-.999,Math.min(.999,(t-Hm.y)/Hm.ry)),a=Math.sqrt(1-i*i),o=new F(Math.sin(n)*a,i,Math.cos(n)*a);return Um(o),[o.x*Hm.rx*e*r,t*e,o.z*Hm.rz*e*r]}function Gm(e,t,n,r,i){return $(t,48,t=>{let a=t.y>=n&&t.y<=r;Um(t);let o=a?i:.94;t.set(t.x*Hm.rx*e*o,Hm.y*e+t.y*Hm.ry*e*(a?1+(i-1)*.6:.94),t.z*Hm.rz*e*o)})}function Km(e){let t=e.height,n=e.ear??`#FF9A52`,r=[],i=[];r.push($(e.fur,48,e=>{Um(e),e.set(e.x*Hm.rx*t,Hm.y*t+e.y*Hm.ry*t,e.z*Hm.rz*t)}));for(let e of[-1,1]){let i=e*.075*t,a=vd(e,r);r.push(Q.cyl(.024*t,.019*t,.17*t,n,{at:[i,.1*t,.012*t]},24)),r.push(Q.sphere(.026*t,n,{at:[i,.085*t,.012*t],scale:[1,.8,1]},24)),r.push($(n,36,e=>{let n=Math.max(0,e.z),r=.42+.62*(e.z+1)/2,i=1-.16*n*(.5-.5*Math.cos(e.x*Math.PI*2));e.set(e.x*r*.072*t,e.y*.014*t,(e.z*i*.085+.035)*t)},{at:[i,.016*t,.012*t],rot:[0,e*.22,0]}));for(let a of[-.42,0,.42]){let o=a+e*.22;r.push(Q.capsule(.013*t,.085*t,n,{at:[i+Math.sin(o)*.062*t,.024*t,.012*t+Math.cos(o)*.062*t],rot:[Math.PI/2,o,0],order:`YXZ`}))}a()}let a=e.outfit;if(a){if(r.push(Gm(t,a.color,a.shorts?-.3:-.62,1,1.065)),a.shorts){r.push(Gm(t,a.shorts,-1,-.2,1.04));for(let e of[-1,1]){let n=vd(e,r);r.push(Q.cyl(.04*t,.046*t,.05*t,a.shorts,{at:[e*.075*t,.142*t,.012*t]},36)),n()}}if(a.kind===`polo`||a.kind===`shirt`||a.kind===`blouse`){let e=a.kind===`blouse`?`#FFFFFF`:a.color;r.push(Q.torus(.086*t,.017*t,e,{at:[0,.536*t,.014*t],rot:[Math.PI/2-.1,0,0],scale:[1,1,1.2]}));for(let n of[-1,1])r.push(Q.rbox(.07*t,.014*t,.05*t,.007*t,e,{at:[n*.042*t,.522*t,.108*t],rot:[.75,n*-.35,n*-.3]}));for(let e of[.47,.415]){let n=Wm(t,e,0,1.075);i.push(Q.sphere(.01*t,Fm,{at:n,scale:[1,1,.5]},12))}}}return{main:r,plain:i}}function qm(e,t){let n=e.height,r=[],i=new It().makeRotationZ(t*.24),a=e=>r.push(e.applyMatrix4(i)),o=t*.02*n;for(let e=0;e<5;e++){let r=-.42+e*.3;a(Bm(Pm,(.125-Math.abs(e-1.2)*.008)*n,.03*n,.012*n,Vm([o+t*.004*n,-.235*n,(.04-e*.027)*n],Math.PI+r,0,0)))}for(let r=0;r<3;r++)a(Bm(e.light,.11*n,.04*n,.014*n,Vm([o+t*.015*n,-.16*n,(.044-r*.048)*n],Math.PI-.14+r*.2,0,0),.3));a($(e.fur,40,e=>{let t=(1-e.y)/2,r=1-.3*t*t;e.set(e.x*(.054-.014*t)*n+o,(e.y*.14-.118)*n,(e.z*.102*r-.014-.012*t)*n)}));let s=e.outfit;return s&&a(Q.sphere(.058*n,s.color,{at:[t*.006*n,-.012*n,-.004*n],scale:[.86,1,1.12]},36)),r}function Jm(e,t){let n=e.height;return[-1,0,1].map(r=>Bm(r?e.light:e.fur,(r?.14:.16)*n,.015*n,.052*n,new It().makeTranslation(...t).multiply(new It().makeRotationY(r*-.5)).multiply(new It().makeRotationX(-Math.PI/2-.72)),.3))}function Ym(e,t){let{H:n,R:r,headY:i}=t,a=(e,t,n)=>[r*e,i+r*t,r*n],o=e.dark,s=Im(e.ear??`#FF9A52`,`#E8703A`,.35),c=Im(o,`#FFE9C4`,.4),l=Im(o,e.ear??`#FF9A52`,.3),u=!!e.extras?.some(e=>e===`officer-cap`||e===`cap`||e===`sunhat`||e===`spare-hat`||e===`chef-hat`||e===`scrub-cap`),d=[],f=[];d.push($(e.fur,48,e=>{let t=Math.exp(-((e.y+.3)**2)/.16)*Math.max(0,e.z);e.set(e.x*(1+.05*t)*r,i+e.y*r,e.z*(1.03+.04*t)*r)}));let p=new nt([new F(0,-.08*n,.03*n),new F(0,.015*n,.004*n),new F(0,.1*n,-.04*n),new F(0,.185*n,-.045*n),new F(0,i-.25*r,-.02*n)]);d.push(zm(e=>p.getPoint(e),(e,t)=>{let r=(.094-.11*e+.09*e*e)*n;return[Math.cos(t)*r,Math.sin(t)*r*.94]},20,36,()=>e.fur));let m=u?[[-.8,.5,-.42,-.95,1.25,.5],[.8,.5,-.42,-.95,-1.25,.5],[-.84,.3,-.36,-.7,1.75,.4],[.84,.3,-.36,-.7,-1.75,.4]]:[[0,.9,-.1,-.5,0,.52],[-.16,.86,-.22,-.8,.25,.44],[.16,.86,-.22,-.8,-.25,.44],[0,.78,-.42,-1.15,0,.4]];for(let[t,n,i,o,s,c]of m)d.push(Bm(e.fur,c*r,.16*r,.13*r,Vm(a(t,n,i),o,0,s),.8));let h=a(0,-.34,.42),g=.21,_=2.3*r,v=new F(0,-Math.sin(g),Math.cos(g)),y=new F(0,-Math.cos(g),-Math.sin(g)),b=.48*r,x=new F(...h).addScaledVector(v,b).toArray();f.push(Q.sphere(r,Mm,{at:[0,x[1]-.02*r,x[2]-.05*r],rot:[g,0,0],scale:[.43,.15,.2]},24));let S=(e,t)=>e<=t?1:Math.sqrt(Math.max(0,1-((e-t)/(1-t))**2)),C=e=>r*(.58-.29*e**1.15),w=e=>Math.max(0,(e-.74)/.26)**2,T=e=>new F(...h).addScaledVector(v,_*e).addScaledVector(y,w(e)*.17*r),E=[zm(T,(e,t)=>{let n=S(e,.86),i=Math.cos(t),a=Math.sin(t),o=(.25-.14*e)*r*(.82+.18*(1-Math.abs(i))**1.5);return[i*C(e)*n,a>=0?a*o*n:a*(.05+.1*w(e))*r*n]},30,36,(e,t)=>e>.865?s:e>.1&&Math.sin(t)>.55?c:o,0,.995)],D=[zm(T,(e,t)=>{let n=S(e,.6);return[Math.cos(t)*C(e)*.86*n,Math.sin(t)>=0?0:Math.sin(t)*.075*r*n]},16,24,()=>Mm,.1,.8)],O=e=>new F(...h).addScaledVector(v,_*.97*e).addScaledVector(y,.035*r),k=e=>r*(.1+.66*Math.sin(Math.PI*Math.min(1,e/.96)**.95)**1.2)*(1-e**3),A=[zm(O,(e,t)=>{let n=S(e,.88),i=Math.cos(t),a=Math.sin(t);return[i*C(e)*.95*n,a>=0?a*.035*r*n:-(Math.abs(a)**.8)*(.04*r+k(e))*n]},30,36,()=>l,0,.995)],j=[zm(O,(e,t)=>{let n=S(e,.6);return[Math.cos(t)*C(e)*.82*n,Math.sin(t)>=0?Math.sin(t)*.052*r*n:0]},16,24,()=>Mm,.1,.82)],M=O(.42).addScaledVector(y,-.06*r);j.push(Q.sphere(.2*r,Nm,{at:[0,M.y,M.z],rot:[g,0,0],scale:[1,.2,2.2]},24));let N=O(.5);return{main:d,plain:f,top:E,topPlain:D,jaw:A,jawPlain:j,hinge:x,swing:e.open?{rest:[.05,.17],talk:[.2,.36]}:{rest:[0,0],talk:[.24,.48]},mouth:[0,N.y,N.z]}}var{smoothstep:Xm}=Me,Zm=e=>1-.16*e+.09*e*e,Qm=e=>.88-.07*e,$m=e=>.82*e+.07*e*e;function eh(e,t){let n=2*t/(.82+Math.sqrt(Math.max(0,.82**2+.28*t)));return .09+Qm(n)*Math.sqrt(Math.max(0,1-n*n-(e/Zm(n))**2))}function th(e,t){let n=e.height,r=.262*n,i=.194*n;return{H:n,R:r,headY:i,shoulder:[.185*n*(e.chub??1),.46*n,.041*n],eyeX:.45*r*t.spacing,eyeY:(.096+t.y)*r,eyeSize:.19*r,lift:0,on:(e,t,n=0)=>[e,i+t,eh(e/r,t/r)*r+n],turnTo:e=>[0,Math.asin(Me.clamp(e/r,-1,1)),0]}}function nh(e,{R:t,headY:n,on:r}){let{fur:i}=e,a=[t,t,t],o=$(i,64,e=>e.set(e.x*Zm(e.y),$m(e.y),.09+e.z*Qm(e.y))),s=[o],c=[];if(e.blush!==!1){let{position:e,color:n}=o.attributes,a=new X(`#FF8792`),s=new X;for(let t=0;t<e.count;t++){if(e.getZ(t)<.32)continue;let r=((Math.abs(e.getX(t))-.606)/.258)**2+((e.getY(t)+.226)/.172)**2;s.set(i).lerp(a,.89*(1-Xm(r,0,1.12))),n.setXYZ(t,s.r,s.g,s.b)}for(let e of[-1,1])for(let n of[-.052,.052]){let i=(e*.61+n)*t;c.push(Q.sphere(.012*t,`#FFE3D6`,{at:r(i,-.2*t,.002*t),rot:[0,e*.56,-.38],scale:[.75,1.65,.5]},8))}}o.scale(...a).translate(0,n,0);for(let e of[-1,1])for(let t=0;t<3;t++)s.push($(i,14,n=>{let r=(1-n.y)/2,i=1.22-.45*r,a=(1-t/3)*.089*r**3;n.set(e*(.792-t*.04+.217*r)+n.x*.142*i,.084-t*.077-r*(.357+.078*t)+a,.035-.399*r+n.z*.209*i)},{scale:a,at:[0,n,0]}));let l=e.cap??`#ED4644`;for(let[e,t,r,i,o]of[[.082,.855,.47,.237,-.16],[-.006,.973,.208,.334,.13],[-.125,.944,-.064,.274,.2],[-.185,.826,-.315,.187,.27]])s.push($(l,20,n=>{let a=(n.y+1)/2;n.set(e+n.x*(.118+.04*a)-o*.26*a,t+i*n.y,r+.208*n.z-o*i*n.y)},{scale:a,at:[0,n,0]}));return{main:s,plain:c,mouth:[0,n-.085*t,.922*t]}}function rh(e,t,n){let{dark:r,open:i}=e,a=ml([$(r,32,e=>{let t=1-e.y*e.y,n=.025*t**5-.032*t;e.set(.255*e.y,n+e.z*(.034+(e.z>0?.119*t**2:0)),.014+.24*e.x)}).scale(t,t,t)],[],n),o=[[.015,-.08],[.008,.108],[-.08,.104],[-.18,.117],[-.222,.157],[-.231,.184],[-.245,.191],[-.261,.193],[-.274,.177],[-.282,.14],[-.268,.048],[-.194,-.103]],s=Lm(Array.from({length:33},(e,t)=>{let n=(t/32-.5)*Math.PI*.99,r=Math.cos(n);return o.map(([e,t])=>new F(.237*Math.sin(n),e*r,t*r+.01))}),(e,t)=>t<=2?`#471628`:t<=5?`#802536`:r);s.scale(t,t,t);let c=Q.sphere(.137*t,`#FF7183`,{at:[0,-.19*t,.118*t],scale:[1,.52,.35],rot:[.46,0,0]},22),l=ml([s],[c],n);return{top:a,bottom:l,k:0,open(e){this.k=e,a.rotation.x=-.11*e,l.rotation.x=.17*e,l.scale.y=i?1+.26*e:.22+.98*e}}}function ih(e,t){let{height:n,fur:r,light:i}=e,[a,o,s]=e.plumage??[i,r,i],c=[n,n,n],l=[$(r,24,e=>{let n=(1-e.y)/2;e.set(t*(.043*Math.sin(Math.PI*n))+e.x*.057,.05-.253*n-e.z*.057,.021-.136*n+e.z*.087)},{scale:c})],u=(e,n,r,i,a,o,s)=>$(e,12,e=>{let c=(1-e.y)/2,l=n+(r-n)*c,u=e.z*s*(1.24-.55*c),d=o*(.49+.51*Xm(c,0,.46))+.047*Math.sin(10*l)-.62*(i-a*c+.07)**2;e.set(t*d+e.x*.024,-l-.65*u,i-a*c+.78*u)},{scale:c});for(let e=0;e<4;e++){let t=e/3;l.push(u(s,.029+.034*t,.175+.093*t+.024*Math.sin(t*Math.PI),-.076+.158*t,.166,.043,.053)),l.push(u(e%2?a:o,.02,.126+.084*t,-.062+.147*t,.12,.061,.05)),l.push(u(e%2?o:a,-.007,.09+.055*t,-.052+.141*t,.088,.076,.043))}for(let e=0;e<3;e++)l.push(u(r,-.038,.041+e*.022,-.029+.055*e,.061,.094,.046));return l}function ah(e){let{height:t,fur:n,light:r}=e,[i,a,o]=e.plumage??[r,n,r],s=[0,.303*t,-.175*t],c=(e,n,r,i,a)=>$(e,18,e=>{let t=(1-e.y)/2,o=r+a*4*(1-2*t),s=(1.36-.83*t)*e.z*.065/Math.hypot(o,i);e.set(n*t+e.x*.06,t*(r+a*4*(1-t))-s*i,-i*t-s*o)},{scale:[t,t,t],at:s}),l=[c(i,0,.164,.319,.141)];for(let e of[-1,1])l.push(c(a,.137*e,.067,.302,.14)),l.push(c(o,.162*e,-.016,.239,.097));return{root:s,parts:l}}function oh(e,t,n,r=0){let i=(e-.346)/.234,a=Math.sqrt(Math.max(0,1-i*i))*(1-.108*i)*.246*n+r;return new F(a*Math.sin(t),e,a*1.07*Math.cos(t)-.018+.028*i)}function sh(e,t){let n=e.height,r=[[.225,-.004],[.217,.006],[.221,.012],[.235,.013]];for(let e=0;e<=15;e++)r.push([.25+e*.019,.008]);return r.push([.549,-.003]),Lm(r.map(([t,n])=>Array.from({length:40},(r,i)=>oh(t,i/40*Math.PI*2,e.chub??1,n))),()=>t).scale(n,n,n)}function ch(e){let{height:t,fur:n,light:r,chub:i=1}=e,a=[t,t,t],o=e.ear??e.dark,s=[$(n,40,e=>{e.copy(oh(.346+.234*e.y,Math.atan2(e.x,e.z),i))},{scale:a})],{position:c,color:l}=s[0].attributes,u=new X(n),d=new X(r),f=new X;for(let e=0;e<c.count;e++){let n=c.getY(e)/t,r=Xm(c.getZ(e)/t,0,.19);f.copy(u).lerp(d,.21*(1-r)),f.multiplyScalar(1-.19*Xm(n,.4,.52)-.07*(1-r)),l.setXYZ(e,f.r,f.g,f.b)}for(let e=-4;e<=4;e++){let t=e*.292;s.push($(r,12,n=>{let r=(1-n.y)/2,a=.567-(.134-.038*Math.abs(t)+(e%2?0:.012))*r,o=t*(.79+r*.21)+n.x*(.26-.105*r);n.copy(oh(a,o,i,.018*n.z+.015*r))},{scale:a}))}for(let e of[-1,1]){let n=vd(e,s),r=.08*e;s.push($(o,16,t=>{let n=.019+.011*t.y**2;t.set(r+t.x*n-e*t.y*.006,.096+.091*t.y,t.z*n-.01*t.y-.006*(1-t.y**2))},{scale:a})),s.push(Q.sphere(.03*t,o,{at:[(r+.005*e)*t,.023*t,.012*t],scale:[1,.76,1.3]},16));for(let n of[-.74,0,.74,Math.PI]){let i=n===Math.PI?.052:n?.089:.106,c=[Math.PI/2,0,-(n+.1*e)];s.push($(o,12,e=>{let t=(1+e.y)/2,n=.021-.005*t;e.set(e.x*n,t*i,e.z*n-.005*(1-t))},{at:[(r+e*.005)*t,.016*t,.009*t],scale:a,rot:c}))}n()}return s}var lh={frame:th,body:e=>({outlined:ch(e)}),arm:(e,t)=>({outlined:ih(e,t)}),head(e,t){let n=nh(e,t);return{outlined:n.main,plain:n.plain,mouth:n.mouth}},tail:ah,clothes:{top:{name:`hen`,build:sh}},beak:rh,wave:{pitch:1.32,lift:1.97,flap:.22},walkStyle:`bird`,radius:.272},{smoothstep:uh}=Me,dh=e=>Math.exp(-e*e),fh=e=>.982+.16*e*e+.072*dh((e+.42)/.32),ph=e=>.945+.2*e*e;function mh(e,t){let n=dh((e/.8)**2)*dh((t+.565)/.33),r=dh((Math.abs(e)-.073)/.077)*dh((t+.224)/.068);return .29*n+.065*r}function hh(e,t){return ph(t)*Math.sqrt(Math.max(0,1-(e/fh(t))**2-(t/.96)**2))+mh(e,t)}function gh({fur:e,light:t,blush:n}){let r=[[.22,.454],[.41,.48],[.61,.401],[.747,.218],[.782,.018],[.75,-.14],[.701,-.22],[.772,-.34],[.79,-.476],[.702,-.636],[.525,-.746],[.27,-.806]],i=new nt([[0,.358],...r,[0,-.83],...r.slice().reverse().map(([e,t])=>[-e,t])].map(([e,t])=>new F(e/fh(t),t/.96)),!0),a=Array.from({length:96},(e,t)=>{let n=i.getPointAt(t/96);return{angle:Math.asin(n.length()),dir:n.normalize()}}),o=Array.from({length:62},(e,t)=>a.map(({dir:e,angle:n})=>{let r=t<26?n*(t+1)/26:Me.lerp(n+.018,Math.PI-.04,(t-26)/35),i=.96*e.y*Math.sin(r),a=fh(i)*e.x*Math.sin(r),o=Math.cos(r);return new F(a,i,ph(i)*o+mh(a,i)*uh(o,0,.4))})),s=new X(`#FF7885`),c=new X(`#FFE2BB`);return Gd(o,({x:r,y:i,z:a},o)=>{if(o>=26)return new X(e).multiplyScalar(.73+.38*uh(i,-.83,.63)+.12*a);let l=n===!1?0:dh((Math.abs(r)-.541)/.214)*dh((i+.285)/.139),u=dh((i+.238)/.058)*dh(r/.167);return new X(t).lerp(c,.44*dh((i+.5)/.25)).lerp(s,l*.86+u*.54).multiplyScalar(1-.13*uh(o,22,25))})}function _h({light:e,ear:t=e},n){let r=$(e,40,e=>{let t=uh(e.z,.4,.94),r=dh((e.x+n*.31)/.29)*dh((e.y+.13)/.36);e.set(.357*e.x,.373*e.y,.222*e.z-(.197-.112*r)*t)}),i=new X(t);return ll(r,(t,n,r)=>{let a=Math.hypot(t/.357,n/.373),o=uh(r,-.03,.024)*(1-uh(a,.49,.85));return new X(e).lerp(i,o).multiplyScalar(.96-.24*o*uh(n,-.12,.19))}).scale(.84,.84,.84).rotateY(.44*n).translate(n*fh(-.19),-.19,.087)}var vh={frame({height:e,chub:t=1},n){let r=.251*e,i=.952*r;return{H:e,R:r,headY:i,shoulder:[.137*e*t,.448*e,0],eyeX:.45*r*n.spacing,eyeY:(n.y-.022)*r,eyeSize:.212*r,lift:0,on:(e,t,n=0)=>[e,i+t,hh(e/r,t/r)*r+n],turnTo:e=>[0,Math.asin(Me.clamp(e/r,-1,1)),0]}},head:(e,{R:t,headY:n})=>{let r=gh(e),i=[r,_h(e,-1),_h(e,1)];for(let[t,n]of[[-.105,.156],[.085,.103]])i.push($(e.fur,28,e=>{let r=(1+e.y)*.5,i=.197*(1.54-r);e.set(t+.152*r**2+i*e.x,.83+(n+.12)*r-.048*r**3,.14+i*e.z-.19*r**2)}));let a=[-1,1].map(t=>$(e.dark,20,e=>{let n=e.x*.034+t*.071,r=e.y*.025-.244+(t*n-.071)*.42-.009*e.x**2;e.set(n,r,hh(n,r)+.011*e.z)}));for(let e of[...i,...a])e.scale(t,t,t).translate(0,n,0);let o=-.47,s=hh(0,o),c=[0,n+o*t,s*t],l={outlined:i,plain:a,eyesOn:[r],mouth:c};if(e.open||e.smile===`teeth`)return{...l,smile:`rig`};let u=$(e.dark,36,e=>{let t=.266*e.x,n=.011*e.y+.081*e.x**2;e.set(t,n,hh(t,o+n)-s+.014*e.z+.003)});return{...l,expressive:!0,rest:[u.scale(t,t,t)]}},body:(e,t)=>{let{height:n,fur:r,light:i}=e,a=Cp.body(e,t),o=new X(i).lerp(new X(`#FFF1CC`),.57);ll(a.outlined[0],(e,i,a)=>{let s=Math.hypot(e/(n*t[0]*.139),(i/n-.34)/.21);return new X(r).lerp(o,uh(a/(n*t[2]),0,.08)*(1-uh(s,.68,1)))});let s=[0,.224,-.096*t[2]],c=new nt([s,[.05,.194,-.21],[.19,.185,-.303],[.316,.256,-.337],[.333,.373,-.32],[.268,.412,-.291],[.223,.37,-.272]].map(e=>new F(...e))),{normals:l,binormals:u,tangents:d}=c.computeFrenetFrames(40,!1),f=[Gd(Array.from({length:46},(e,t)=>{let n=Math.min(t,40),r=n/40,i=(t-n)*.3,a=c.getPointAt(r).addScaledVector(d[n],.026*Math.sin(i)),o=(.034-.008*r)*Math.cos(i);return Array.from({length:16},(e,t)=>{let r=t*Math.PI/8;return a.clone().addScaledVector(l[n],o*Math.cos(r)).addScaledVector(u[n],o*Math.sin(r))})}),()=>r).scale(n,n,n)];return{...a,tail:f,tailRoot:[0,s[1]*n,s[2]*n]}},arm:Cp.arm,leg:Cp.leg,clothes:Sp(`monkey`),wave:{lift:1.32,flap:.26},armLiftScale:.68},yh=e=>Math.exp(-e*e),{smoothstep:bh}=Me,xh=e=>1+.15*yh((e+.21)/.71)+.48*yh((e+1)/.47),Sh=e=>1+.12*yh((e+.44)/.48)+.37*yh((e+1)/.4),Ch=e=>e<0?e/.93:e,wh=(e,t)=>.15*yh(e/.34)*yh((t+.39)/.285)+.142*yh((Math.abs(e)-.135)/.187)*yh((t+.49)/.132);function Th(e,t){let n=Math.sqrt(Math.max(0,1-Ch(t)**2-(e/xh(t))**2));return n*Sh(t)+wh(e,t)*bh(n,0,.5)}function Eh(e,t){let n=e.height,r=.26*n,i=.92*r;return{H:n,R:r,headY:i,shoulder:[.135*n*(e.chub??1),.45*n,0],eyeX:.425*r*t.spacing,eyeY:(t.y-.054)*r,eyeSize:.21*r,lift:0,on:(e,t,n=0)=>[e,i+t,Th(e/r,t/r)*r+n],turnTo:e=>[0,Math.asin(Me.clamp(e/r,-1,1)),0]}}function Dh(e,t,n,r){let i=t.eyeX/t.R,a=t.eyeY/t.R,o=n.height*n.patch;return ll($(r,32,t=>{let n=a+o*(.354*t.y+e*.112*t.x),r=i+o*(.08+e*.25*t.x*(1-.115*t.y)-.166*t.y),s=xh(n)*Math.sqrt(Math.max(0,1-Ch(n)**2)),c=e*Me.clamp(r,.015,s*.98);t.set(c,n,Th(c,n)+.005+.007*t.z)}),(e,t)=>{let n=yh((Math.abs(e)-i)/.24)*yh((t-a)/.24);return new X(r).multiplyScalar(1.24-.73*n)})}function Oh(e,t,n){let{R:r,headY:i}=t,{fur:a,light:o,dark:s}=e,c=new X(o),l=new X(`#FF9E9B`),u=$(a,72,e=>{e.y<0&&(e.y*=.93),e.x*=xh(e.y),e.z=e.z*Sh(e.y)+wh(e.x,e.y)*bh(e.z,0,.5)});ll(u,(t,n,r)=>{let i=yh((Math.abs(t)-.77)/.22)*yh((n+.42)/.15),o=yh(t/.165)*yh((n+.463)/.062),s=yh((Math.abs(t)-.115)/.155)*yh((n+.608)/.052);return new X(a).lerp(c,bh(r,.7,1.09)).lerp(l,e.blush===!1?0:.27*i*bh(r,0,.4)).multiplyScalar(1-(.21*o+.36*s)*bh(r,.5,.9))});let d=[u],f=[];for(let r of[-1,1]){let i=$(s,36,e=>{e.z-=.74*Math.max(e.z,0)**5}),a=new X(e.ear??s);ll(i,(e,t,n)=>new X(s).lerp(a,bh(n,0,.18)*(1-bh(Math.hypot(e,t),.18,.82)))),d.push(i.scale(.343,.37,.224).rotateZ(-r*.36).rotateY(r*.37).translate(r*.858,.634,-.082)),f.push(Dh(r,t,n,s))}let p=-.38,m=Th(0,p)+.03,h=$(`#241C29`,36,e=>{e.x*=.16*(1+.32*e.y),e.y=p+e.y*.078-.024*e.y**2,e.z=m+.085*e.z-1.45*e.x**2+.35*(e.y-p)}),g=new X(`#918295`);f.push(ll(h,(e,t,n)=>new X(`#241C29`).lerp(g,.62*yh((e+.035)/.082)*yh((t-p-.033)/.013)*bh(n,m,m+.06))));for(let e of[-1,1])f.push(Q.sphere(1,`#100E19`,{at:[e*.081,-.396,m+.053],scale:[.052,.019,.013],rot:[0,e*.5,e*.38]},16));let _=-.568,v=Th(0,_),y=(e,t)=>cl(new kt(new nt(e),e.length-1,t,8),`#42212F`,{},!0);f.push(y(Array.from({length:7},(e,t)=>{let n=_+.023*t;return new F(0,n,Th(0,n)+.003)}),.011));for(let e of[...d,...f])e.scale(r,r,r).translate(0,i,0);let b=Array.from({length:25},(e,t)=>{let n=(t-12)/12,r=.224*n,i=_+.026*n*n-.033*Math.sin(Math.PI*Math.abs(n));return new F(r,i-_,Th(r,i)-v+.005)}),x=[y(b,.013)];for(let e of[0,24])x.push(Q.sphere(.013,`#42212F`,{at:b[e].toArray()}));let S=(e,t,n,r)=>$(e,20,e=>{let i=t*e.x,a=-.034+e.y*n;e.set(i,a,Th(i,_+a)-v+r*e.z)});x.push(S(`#522135`,.139,.035,.009),S(`#E57A89`,.081,.014,.015));for(let e of x)e.scale(r,r,r);return{head:d,detail:f,rest:x,mouth:[0,i+_*r,v*r]}}function kh(e,t){let{height:n,fur:r,dark:i,light:a}=e,o=(e,t)=>.26-.24*yh(e/.73)*bh(t,0,.8),s=$(r,44,e=>{let t=e.y,n=t+o(e.x,e.z)*(1-t*t)-.33*t*yh(t/.14),r=.153*(1-.095*n+.2*n*n)*Math.sqrt(Math.max(0,1-n*n))/Math.max(.001,Math.hypot(e.x,e.z));e.set(r*e.x,.344+.212*n,r*e.z)}),c=new X(i),l=new X(a);ll(s,(e,t,n)=>{let i=.344+.212*o(e/.153,n/.153);return new X(r).lerp(l,bh(n,0,.14)).lerp(c,bh(t,i-.005,i+.005))}),s.scale(...t).scale(n,n,n);let u=Q.sphere(.048,a,{at:[0,.174,-.132*t[2]],scale:[1,.95,.9]},28);return u.scale(n,n,n),{body:s,tail:u,tailRoot:[0,.174*n,-.105*n*t[2]]}}function Ah({height:e,chub:t=1,dark:n},r){let i=r*.085*(1+(t-1)*.7),a=.074*(1+(t-1)*.5),o=Bf(n,[[0,0],[.6,0],[.84,.004],[.96,.015],[1,.032],[.99,.045],[.96,.058],[.94,.074],[.97,.093],[1.045,.12],[1.065,.153],[1,.181],[.86,.21],[.67,.23],[.38,.245],[0,.25]]),s=o.attributes.position;for(let e=0;e<s.count;e++){let t=s.getY(e),n=1-bh(t,.035,.127);s.setXYZ(e,i+s.getX(e)*a,t,.025*n+s.getZ(e)*(.083+.021*n))}let c=jc(o);o.dispose(),c.computeVertexNormals();let l=[];for(let e of[-.69,-.235,.235,.69]){let t=.025+.104*Math.sqrt(1-e*e);l.push(Q.sphere(.005,`#CDB8AF`,{at:[i+e*a,.034,t-.002],scale:[.94,1.8,.8],rot:[0,e,0]},10))}let u=`#655061`;l.push(Q.sphere(1,u,{at:[i,0,.009],scale:[.029,.003,.023]},18));for(let e of[-1,0,1])l.push(Q.sphere(1,u,{at:[i+.025*e,0,.059-.009*Math.abs(e)],scale:[.009,.003,.012]},12));for(let t of[c,...l])t.scale(e,e,e);return{foot:c,detail:l,pivot:[i*e,.2*e,.045*e]}}function jh(e,t){let n=e.height;return $(e.dark,36,e=>{let t=(1-e.y)/2,n=.063+.016*yh((t-.16)/.2)+.022*yh((t-.855)/.19);e.set(n*e.x,.061-.296*t,1.08*n*e.z+.053*t*t)}).rotateZ(t*zf).scale(n,n,n)}var Mh={frame:Eh,body(e,t){let n=kh(e,t);return{outlined:[n.body],tail:[n.tail],tailRoot:n.tailRoot}},arm:(e,t)=>({outlined:[jh(e,t)]}),leg(e,t){let{foot:n,detail:r,pivot:i}=Ah(e,t);return{outlined:[n],plain:r,pivot:i}},head(e,t,{eye:n}){let r=Oh(e,t,n);return{outlined:r.head,plain:r.detail,rest:r.rest,mouth:r.mouth,expressive:!0}},clothes:{fitted:[`tee`,`shirt`]},mouthTilt:()=>({talk:.42})},{smoothstep:Nh}=Me,Ph=e=>Math.exp(-e*e),Fh=e=>new nt(e.map(e=>new F(...e)));function Ih(e,t){let{position:n,color:r}=e.attributes;for(let e=0;e<n.count;e++){let i=t(n.getX(e),n.getY(e),n.getZ(e));r.setXYZ(e,i.r,i.g,i.b)}return e}function Lh(e,t,n,r){let i=Fh(t),a=new F,o=new F,s=new F,c=new F,l=t.every(([e])=>e===0),u=new F(0,0,1);return $(e,24,e=>{let t=(1-e.y)/2;i.getPoint(t,a),i.getTangent(t,o),l?s.set(1,0,0):s.crossVectors(u,o).normalize(),c.crossVectors(o,s);let d=1.25*(1-t)**.34,f=e.x,p=e.z;e.copy(a).addScaledVector(s,n*d*f).addScaledVector(c,r*d*p)})}var Rh=e=>.95+.22*Ph((e+.685)/.47);function zh(e,t){let n=Math.sqrt(Math.max(0,1-(e/Rh(t))**2-t*t)),r=.18*Ph(e/.36)*Ph((t+.19)/.49),i=Nh(Math.abs(e),.12,.63);return n*(1+.8*Nh(-t,-.16+.29*i,.81)*Ph((e/.9)**2)+r)}var Bh=(e,{R:t,headY:n},{hatted:r})=>{let{fur:i,light:a,dark:o}=e,[s,c=s]=e.mane??[o],l=new X(a),u=new X(`#FA8891`),d=new X(e.ear??a),f=$(i,112,e=>{e.x*=Rh(e.y),e.z>0&&(e.z=zh(e.x,e.y))}),p=new X(i),m=new X;Ih(f,(t,n,r)=>{let i=Math.abs(t),a=.16+.12*Nh(n,.05,.68),o=Math.hypot(t/.88,(n+.59)/.425),s=Math.max(Nh(a-i,-.03,.03),1-Nh(o,.91,1.06)),c=e.blush===!1?0:Ph((i-.62)/.3)*Ph((n+.45)/.24),d=Ph(t/.41)*Ph((n+.27)/.2);return m.copy(p).lerp(l,s*Nh(r,.26,.66)).lerp(u,(.78*c+.49*d)*Nh(r,0,.65))});let h=[f],g=[];for(let e of[-1,1]){let t=$(i,44,e=>{let t=1-.31*e.y;e.set(e.x*t,e.y,e.z*t-.81*Math.max(0,e.z)**5)});Ih(t,(e,t,n)=>{let r=Math.hypot(e/(1-.31*t),t);return m.copy(p).lerp(d,Nh(n,0,.16)*(1-Nh(r,.48,.8)))}),h.push(t.scale(.255,.47,.2).rotateZ(-e*.37).rotateY(e*.5).translate(e*.743,.926,.09)),g.push(Q.sphere(.057,`#814039`,{at:[e*.174,-.274,zh(.174,-.274)],rot:[-.34,e*.34,-e*.45],scale:[1,.71,.46]}))}let _=r?[Lh(s,[[0,.51,-.66],[0,.25,-.91],[0,-.73,-.86],[0,-1.46,-.395]],.6,.41),Lh(s,[[-.39,.54,.66],[-.12,.49,.84],[.13,.42,.92],[.28,.29,.97]],.115,.16),Lh(c,[[-.39,.55,.72],[-.11,.52,.89],[.17,.45,.97]],.068,.09)]:[Lh(s,[[0,.84,.48],[0,.995,.08],[0,.85,-.47],[0,.37,-.91]],.38,.18),Lh(s,[[0,.93,-.04],[0,.72,-.54],[0,.25,-.91],[0,-.73,-.86],[0,-1.46,-.395]],.6,.41),Lh(s,[[-.63,.77,.39],[-.15,.92,.49],[.25,.88,.66],[.32,.44,.89]],.245,.26),Lh(c,[[-.6,.72,.46],[-.21,.84,.65],[.1,.728,.84],[.21,.43,.97]],.18,.16),Lh(s,[[-.65,.69,.38],[-.38,.78,.65],[-.19,.69,.83],[-.16,.51,.89]],.136,.13),Lh(c,[[-.65,.67,.38],[-.51,.98,.44],[-.31,1.16,.46],[-.22,1.39,.47]],.145,.14)];for(let e of[-1,1]){_.push(Lh(c,[[0,.69,-.51],[e*.39,.49,-.9],[e*.62,.18,-1.04],[e*.72,-.38,-1.19]],.118,.16));for(let t=0;t<3;t++){let n=.67-t*.424;_.push(Lh(t===1?c:s,[[0,n,-.59],[e*.26,n-.3,-.86],[e*.5,n-.62,-1.055],[e*(.53-.085*t),n-.85-t*.145,-1.404+.294*t]],.224,.231))}}if(r)for(let e of _){let t=e.attributes.position;for(let e=0;e<t.count;e++){let n=t.getY(e);n>.45&&t.setY(e,.45+.15*Math.tanh((n-.45)/.15))}e.computeVertexNormals()}for(let e of[...h,...g,..._])e.scale(t,t,t).translate(0,n,0);let v=-.55,y=zh(0,v),b=Fh(Array.from({length:13},(e,n)=>{let r=n/6-1,i=.26*r,a=v+.112*(r*r-.5);return[i*t,(a-v)*t,(zh(i,a)-y+.005)*t]})),x=`#532725`,S=[cl(new kt(b,24,.016*t,8),x,{},!0)];for(let e of[0,1])S.push(Q.sphere(.02*t,x,{at:b.getPoint(e).toArray()}));if(e.open){let e=(e,n,r,i,a)=>$(e,28,e=>{let t=n*e.x,o=v+.112*((t/.26)**2-.5)-r+e.y*(e.y>0?.01:i);e.set(t,o-v,zh(t,o)-y+a*e.z)}).scale(t,t,t);S.push(e(`#7A2745`,.2,0,.12,.016),e(`#FF8FA8`,.1,.066,.036,.024))}return{outlined:h,plain:g,mane:_,eyesOn:[f],rest:S,mouth:[0,n+v*t,y*t],expressive:!0}};function Vh(e,t,n=1,r=36){let i=Fh(t),a=new F;return $(e,r,e=>{i.getPoint(Math.acos(e.y)/Math.PI,a);let t=a.x/(Math.hypot(e.x,e.z)||1);e.set(e.x*t,a.y,a.z+e.z*t*n)})}var Hh={frame({height:e,chub:t=1,outfit:n},r){let i=.167*e,a=.23*e;return{H:e,R:i,headY:a,shoulder:n?[.102*e*t,.489*e,0]:[.082*e*t,.511*e,0],eyeX:.49*i*r.spacing,eyeY:i*r.y,eyeSize:i*.21,lift:0,on:(e,t,n=0)=>[e,a+t,zh(e/i,t/i)*i+n],turnTo:e=>[0,Math.asin(Me.clamp(e/i,-1,1)),0]}},head:Bh,body:({fur:e,light:t,dark:n,mane:r,height:i},a)=>{let[o,s=o]=r??[n],c=Vh(e,[[0,.7,0],[.061,.644,0],[.064,.574,0],[.094,.494,0],[.13,.391,.004],[.126,.3,0],[.084,.243,-.009],[0,.216,-.012]],1.12,64),l=new X(e),u=new X(t),d=new X,f=[Ih(c,(e,t,n)=>{let r=.044+.046*Ph((t-.355)/.13),i=1-Nh(Math.hypot(e/r,Math.max(0,.35-t)/.098),.87,1.12);return d.copy(l).lerp(u,i*Nh(n,0,.05))})];c.scale(i*a[0],i,i*a[2]);let p=[Lh(o,[[0,.33,-.091],[0,.282,-.205],[-.018,.205,-.236],[-.024,.122,-.216]],.077,.07)];for(let e of[-1,1])p.push(Lh(s,[[0,.32,-.15],[e*.036,.282,-.215],[e*.055,.209,-.26],[e*.06,.145,-.238]],.037,.046)),p.push(Lh(o,[[0,.32,-.16],[e*.021,.254,-.244],[e*.032,.213,-.29],[e*.039,.175,-.294]],.036,.038));for(let e of p)e.scale(i,i,i);return{outlined:f,tail:p,tailRoot:[0,.315*i,-.11*i]}},leg({height:e,fur:t,dark:n,chub:r=1},i){let a=Vh(t,[[0,.345,-.025],[.056,.269,0],[.05,.201,0],[.035,.122,0],[.033,.055,0],[0,.025,0]],1.16),o=Vh(n,[[0,.073,0],[.037,.054,0],[.044,.023,.007],[.035,.003,.008],[0,0,.008]],1.19),s=i*.068*e*r;return{outlined:[a,o].map(t=>t.scale(e,e,e).translate(s,0,0)),pivot:[s,.202*e,.012*e]}},arm({height:e,fur:t,dark:n},r){return{outlined:[Vh(t,[[0,.038,0],[.041,-.006,0],[.039,-.094,.006],[.03,-.154,.02],[0,-.174,.025]]),Q.sphere(.037,n,{at:[0,-.167,.024],scale:[1,.96,1.05]},32)].map(t=>t.rotateZ(r*.584).scale(e,e,e))}},clothes:{tailored:`pony`,scale:{top:[.86,1,.94],sleeve:.78},fitted:[`tee`,`shirt`,`polo`,`blouse`,`dress`],skirt(e,t,n){return[Bf(e,[[.207,.189],[.221,.185],[.224,.19],[.214,.218],[.184,.286],[.169,.333],[.16,.354]]).scale(t*n[0],t,t*n[2])]}},glasses:{out:.125,bridge:.035,tilt:-.42},voice:(e,{mouth:t})=>e.open?e=>void(t.scale.y=1+.45*e):void 0,wave:{lift:1.63,flap:.21},lips:`pony`},{smoothstep:Uh}=Me,Wh=e=>Math.exp(-e*e),Gh=e=>1.01+.2*e*e+.126*Wh((e+.45)/.34)+.29*Wh((e+1)/.32),Kh=e=>.946+.17*e*e+.096*Wh((e+.38)/.45),qh=(e,t)=>.128*Wh(e/.38)*Wh((t+.31)/.29);function Jh(e,t){let n=Math.sqrt(Math.max(0,1-(t/.97)**2-(e/Gh(t))**2));return n*Kh(t)+qh(e,t)*Uh(n,0,.5)}function Yh({height:e,chub:t=1},n){let r=.253*e,i=.92*r;return{H:e,R:r,headY:i,shoulder:[.152*e*t,.448*e,0],eyeX:.425*r*n.spacing,eyeY:(n.y+.012)*r,eyeSize:.202*r,lift:0,on:(e,t,n=0)=>[e,i+t,Jh(e/r,t/r)*r+n],turnTo:e=>[0,Math.asin(Me.clamp(e/r,-1,1)),0]}}function Xh(e,t){return ll($(e,44,e=>{let n=(1-e.y)/2,r=t*(1.02-.31*n),i=e.x*(.337+.131*n),a=e.z*(.184+.071*n)-.04*e.x*e.x,o=.66+.506*Math.sin(1.86*n**.84);e.set(t*o+i*Math.cos(r)+a*Math.sin(r),.764-1.242*n+.095*t*i,.105+.19*n-i*Math.sin(r)+a*Math.cos(r))}),(t,n,r)=>new X(e).multiplyScalar(.77+.33*Uh(r,0,.6)+.14*Uh(-n,0,.46)))}var Zh=.82;function Qh(e){let t=e?-.545:-.492,n=Jh(0,t),r=$(`#461D26`,48,r=>{let i=(e?.264:.234)*r.x,a=e?.121*r.y-.029+(.126-.052*r.y)*r.x**2:.014*r.y+.083*r.x**2;r.set(i,a,Jh(i,t+a)-n+.017*r.z+.003)}),i=[r];if(e){let e=new X(`#330F18`);ll(r,(t,n)=>new X(`#72202E`).lerp(e,Uh(n,-.135,.1)));let a=$(`#EF7881`,32,e=>{let r=.143*e.x,i=-.078+.058*e.y+.017*e.x**2;e.set(r,i,Jh(r,t+i)-n+.014+.015*e.z)});i.push(a)}return{rest:i,lip:t,z:n}}function $h(e,t,n){let r=.13+.14*Uh(t,.12,.95),i=1-Uh(Math.abs(e),r-.05,r+.05),a=1-Uh(t+.08*Wh((Math.abs(e)-.43)/.28),-.22,-.11);return Math.max(i,a)*Uh(n,-.16,.42)}function eg(e,{R:t,headY:n}){let{fur:r,light:i,ear:a=r,dark:o,puppyMarking:s=`patch`}=e,c=new me(Math.PI/2-.163,.496,0,`YXZ`),l=[],u=$(r,96,e=>{s===`patch`&&l.push(Uh(e.y,.893,.931)),e.x=.97*e.x-.156*e.z,e.normalize().applyEuler(c),e.y*=.97,e.x*=Gh(e.y),e.z=e.z*Kh(e.y)+qh(e.x,e.y)*Uh(e.z,0,.5)}),d=new X(i),f=new X(a),p=new X(`#FF818C`);ll(u,(t,n,i,a)=>{let o=Uh(i,.12,.68),c=e.blush===!1?0:Wh((Math.abs(t)-.64)/.192)*Wh((n+.273)/.124),u=Wh((Math.abs(t)-.976)/.156)*Wh((n-.23)/.45),m=new X(r).lerp(d,s===`blaze`?$h(t,n,i):o*.73);return s===`patch`&&m.lerp(f,.9*l[a]),m.lerp(p,o*.72*c).multiplyScalar(1-.32*u)});let m=[u,Xh(a,-1),Xh(a,1)];for(let[e,t,n]of[[-.125,.165,.228],[.068,.097,.164]])m.push($(s===`blaze`?i:r,28,r=>{let i=(r.y+1)/2,a=.182*(1.25-i);r.set(e+n*i*i+a*r.x,.862+(.108+t)*i-.048*i**6,.112+1.34*a*r.z-.169*i)}));let h=$(i,56,e=>{let t=e.x*.336,n=-.325+.165*e.y+.04*Wh(t/.067)*Math.max(0,-e.y);e.set(t,n,1.038+.184*e.z-.68*t*t+.009*Wh((Math.abs(t)-.14)/.088))});m.push(ll(h,(e,t)=>new X(i).multiplyScalar(1-.27*Wh(e/.163)*Wh((t+.262)/.094))));let g=$(o,40,e=>{let t=.143*e.x*(1+.305*e.y);e.set(t,-.222+.089*e.y-.012*e.y**2,1.212+.093*e.z-1.28*t*t)}),_=new X(`#DAB5A9`),v=[ll(g,(e,t,n)=>{let r=Wh((e-.034)/.071)*Wh((t+.175)/.019);return new X(o).lerp(_,Uh(n,1.218,1.266)*(.31*r+.05*Uh(t,-.24,-.143)))})],{rest:y,lip:b,z:x}=Qh(!!e.open);for(let e of[...m,...v])e.scale(t,t,t).translate(0,n,0);for(let e of y)e.rotateX(-.82).scale(t,t,t);return{head:m,detail:v,rest:y,mouth:[0,n+b*t,x*t]}}function tg(e,t){let{height:n,fur:r,light:i}=e,a=new X(i),o=$(r,44,e=>{let t=.19*(1-.175*e.y+.125*e.y**2);e.set(e.x*t,.334+.225*e.y,.943*t*e.z+.01)});ll(o,(e,t,n)=>{let i=Uh(n,0,.11)*(1-Uh(Math.hypot(e/.15,(t-.354)/.222),.75,1));return new X(r).lerp(a,i).multiplyScalar(1-.2*Uh(t,.417,.526))}).scale(...t).scale(n,n,n);let s=.124*t[2],c=[0,.219*n,-s*n];return{body:o,tail:[$(`#FFFFFF`,36,e=>{let t=(1-e.y)/2,n=1.96*t,r=.052*(1.16-.39*t),i=.139+r*e.z;e.set(-.094*t*t+r*e.x,.358-i*Math.cos(n),-s-i*Math.sin(n))}).scale(n,n,n)],tailRoot:c}}function ng({height:e,fur:t,light:n},r){let i=$(t,36,e=>{let t=(1-e.y)/2,n=.063+.017*Wh((t-.16)/.21)+.027*Wh((t-.861)/.195),r=Wh((Math.abs(e.x)-.235)/.092)*Uh(t,.78,.935),i=1.06*n*e.z+.049*t*t-.005*r*Uh(e.z,0,.29);e.set(n*e.x,.06-.262*t+.003*r,i)}),a=new X(n);return ll(i,(e,n)=>new X(t).lerp(a,Uh(-n,.095,.199))).rotateZ(r*zf).scale(e,e,e)}function rg({height:e,fur:t,light:n,ear:r=t,chub:i=1},a){let o=a*.093*(1+(i-1)*.7),s=1+(i-1)*.5,c=[[0,.051,.069],[.004,.062,.081],[.016,.07,.093],[.033,.074,.1],[.049,.075,.1],[.064,.074,.096],[.077,.072,.088],[.089,.071,.082],[.106,.071,.078],[.132,.075,.081],[.168,.08,.088],[.203,.083,.091],[.232,.077,.087],[.256,.063,.072],[.276,.039,.047],[.284,.015,.019]].map(([e,t,n])=>Array.from({length:56},(r,i)=>{let a=i*Math.PI/28,c=Math.sin(a),l=Math.cos(a),u=1-Uh(e,.04,.11),d=Wh((Math.abs(c)-.33)/.088)*Uh(l,.79,.93)*u;return new F(o+s*c*t,e,l*n+.026*u-.009*d)})),l=new X(n),u=Gd(c,e=>new X(t).lerp(l,1-Uh(e.y,.038,.122)).multiplyScalar(1-.16*Uh(e.y,.086,.19))),d=new X(r).lerp(l,.18),f=[u,Q.sphere(1,d,{at:[o,0,.01],scale:[.034,.003,.026]},20)];for(let e of[-1,0,1])f.push(Q.sphere(1,d,{at:[o+e*.029,0,.066-.009*Math.abs(e)],scale:[.012,.003,.016]},16));for(let t of f)t.scale(e,e,e);return{parts:f,pivot:[o*e,.2*e,.04*e]}}var ig={frame:Yh,body(e,t){let n=tg(e,t);return{outlined:[n.body],tail:n.tail,tailRoot:n.tailRoot}},arm:(e,t)=>({outlined:[ng(e,t)]}),clothes:{...Sp(`puppy`),scale:{top:[1.22,1,1.22],sleeve:1.04},scarf(e,t,n){return[Q.torus(.171,.037,e,{at:[0,.496,.007],rot:[1.71,0,0]}),Q.rbox(.072,.17,.035,.016,e,{at:[.066,.396,.179],rot:[-.17,.32,-.19]})].map(e=>e.scale(t*n[0],t,t*n[2]))}},leg(e,t){let{parts:n,pivot:r}=rg(e,t);return{outlined:n,pivot:r}},head(e,t){let n=eg(e,t);return{outlined:n.head,plain:n.detail,rest:n.rest,mouth:n.mouth,expressive:!0}},mouthTilt:()=>({rest:Zh,talk:Zh}),voice:(e,{mouth:t})=>e.open?e=>void(t.scale.y=1+.29*e):void 0,lips:`pony`,wave:{lift:1.37,flap:.28},armLiftScale:.65,radius:.19},{smoothstep:ag,clamp:og}=Me,sg=e=>Math.exp(-e*e),cg=[-1,1],lg=e=>1.09+.16*sg((e+.32)/.47)+.51*sg((e+1)/.4),ug=e=>.95+.11*sg((e+.45)/.43)+.38*sg((e+1)/.37),dg=(e,t)=>.14*sg(e/.32)*sg((t+.245)/.23)+.145*sg((Math.abs(e)-.14)/.17)*sg((t+.342)/.115);function fg(e){return e.y<0&&(e.y*=.94),e.x*=lg(e.y),e.z=e.z*ug(e.y)+dg(e.x,e.y)*ag(e.z,0,.6),e}function pg(e,t){let n=t<0?t/.94:t,r=e/lg(t);return fg(new F(r,n,Math.sqrt(Math.max(0,1-r*r-n*n)))).z}function mg(e,t){let n=e.height,r=.25*n,i=.92*r;return{H:n,R:r,headY:i,shoulder:[.137*n*(e.chub??1),.448*n,0],eyeX:.437*r*t.spacing,eyeY:(t.y-.032)*r,eyeSize:.213*r,lift:0,on:(e,t,n=0)=>[e,i+t,pg(e/r,t/r)*r+n],turnTo:e=>[0,Math.asin(og(e/r,-1,1)),0]}}function hg(e,t,n=fg){let r=new nt(t.map(e=>new F(...e))),i=t.length*7,a=new Ie(1,1,i,4),o=a.attributes.position,s=new F;for(let e=0;e<=i;e++){let{x:t,y:a,z:c}=r.getPoint(e/i),l=r.getTangent(e/i);for(let r=0;r<=4;r++){let u=(1-r/2)*c/Math.hypot(l.x,l.y),d=t-l.y*u,f=a+l.x*u;s.set(Math.sin(d)*Math.cos(f),Math.sin(f),Math.cos(d)*Math.cos(f)),n(s.multiplyScalar(1.005)),o.setXYZ(e+r*(i+1),s.x,s.y,s.z)}}return a.computeVertexNormals(),cl(a,e,{},!0)}function gg(e){let t=[hg(e,[[.335,0,0],[.56,0,.098],[.96,0,.082],[1.45,0,.055],[1.8,0,0]],e=>fg(e.set(-e.y,e.x,e.z))),hg(e,[[-.89,.595,0],[-.48,.72,.052],[0,.75,.055],[.48,.72,.052],[.89,.595,0]]),hg(e,[[-1.08,.86,0],[-.56,1,.045],[0,1.02,.052],[.56,1,.045],[1.08,.86,0]])];for(let n of cg){let r=r=>t.push(hg(e,r.map(([e,t,r])=>[n*e,t,r])));r([[0,.605,.05],[.115,.55,.068],[.21,.39,0]]),r([[.96,.36,0],[.96,.12,.063],[1.07,-.15,.087],[.97,-.37,.072],[.76,-.52,0]]),r([[.795,.09,0],[.822,-.072,.047],[.765,-.207,.044],[.62,-.235,0]]),r([[1.41,.4,0],[1.39,.04,.086],[1.49,-.16,.095],[1.3,-.46,.065],[1.02,-.59,0]]),r([[1.91,.42,0],[1.86,.14,.073],[1.98,-.07,.102],[1.78,-.46,0]])}let n=n=>{let r=n.slice(0,-1).reverse().map(([e,t,n])=>[2*Math.PI-e,t,n]);t.push(hg(e,[...n,...r]))};return n([[2.1,.45,0],[2.61,.63,.081],[Math.PI,.7,.09]]),n([[2.13,-.09,0],[2.52,.2,.078],[2.82,.22,.086],[Math.PI,.285,.089]]),n([[2.2,-.48,0],[2.53,-.25,.083],[Math.PI,-.16,.09]]),t}function _g(e,t){let{fur:n,light:r,dark:i}=e,{R:a,headY:o}=t,s=new X(r),c=new X(i),l=new X(`#FF7878`),u=$(n,96,fg),d=new X(n),f=new X;ll(u,(t,n,r)=>{let i=Math.abs(t),a=Math.hypot((i-.47+n*.085)/.302,(n-.085)/.512),o=-.295+.145*sg(t/.23)+.091*sg((i-.74)/.23)+.27*sg((i-1.22)/.24),c=1-ag(n,o-.052,o+.035),u=sg((i-.622)/.167)*sg((n+.343)/.135),p=sg(t/.25)*sg((n+.46)/.075);return f.copy(d).lerp(s,Math.max(c,1-ag(a,.9,1.07))*ag(r,-.14,.28)).lerp(l,e.blush===!1?0:.95*u*ag(r,.2,.6)).multiplyScalar(1-.35*p*ag(r,.45,.8))});let p=[u],m=gg(i),h=new X(e.ear??`#FF978A`);for(let e of cg){let t=$(n,48,e=>{e.z-=.81*Math.max(0,e.z)**5});ll(t,(t,n,r)=>{let i=Math.hypot(t,n);return r<0?f.copy(c).lerp(s,1-ag(Math.hypot(t,n-.17),.38,.47)):f.copy(d).lerp(c,ag(n+e*t*.2,.13,.58)).lerp(s,(1-ag(i,.72,.92))*.95).lerp(h,1-ag(i,.58,.73)).multiplyScalar(.77+.23*ag(i,0,.66))}),p.push(t.scale(.366,.433,.232).rotateZ(-e*.46).rotateY(e*.37).translate(e*.926,.663,-.07));for(let[t,n]of[[.182,-.302],[.26,-.33],[.198,-.37]])m.push(Q.sphere(.011,`#A56E5B`,{at:[e*t,n,pg(t,n)],scale:[1,.86,.94]},10));for(let t of[-1,1]){let n=-.339+t*.027,r=new nt([new F(e*.24,n,pg(.24,n)),new F(e*.65,n+t*.055,1.045),new F(e*1.15,n-.09+.154*t,.75)]);m.push(cl(new kt(r,16,.0055,6),`#FFF6DE`,{},!0))}}let g=$(`#FF6779`,36,e=>{e.x*=.135*(1+.48*e.y),e.y=-.232+.066*e.y-.017*sg(e.x/.047),e.z=pg(e.x,e.y)+.076*e.z+.018});m.push(g);for(let e of[...p,...m])e.scale(a,a,a).translate(0,o,0);return{head:p,detail:m,...vg(t)}}function vg({R:e,headY:t}){let n=-.391,r=pg(0,n),i=[0,t+n*e,r*e],a=(e,t,i)=>new F(e,t,pg(e,n+t)-r+i),o=[],s=e=>o.push(cl(new kt(new nt(e),e.length*2,.009,8),`#57202A`,{},!0));s([a(0,.105,.005),a(0,.048,.005),a(0,0,.005)]);for(let e of cg)s(Array.from({length:15},(t,n)=>{let r=n/14;return a(e*.32*r,.04*r-.053*Math.sin(Math.PI*r),.005)}));let c=(e,t,n,r,i)=>$(e,36,e=>e.copy(a(t*e.x*(1+.23*e.y),r+n*e.y,i*e.z)));o.push(c(`#50172A`,.222,.151,-.144,.016),c(`#FA627C`,.131,.083,-.206,.025));for(let e of cg)o.push($(`#FFF8DE`,18,t=>t.copy(a(e*.151+t.x*.023*(1+t.y*.58),-.065+.034*t.y,.017+.012*t.z))));for(let t of o)t.scale(e,e,e);return{mouth:i,rest:o}}function yg(e,t){let n=new nt([new F(...t),new F(-.15,.21,-.241),new F(-.276,.278,-.245),new F(-.336,.427,-.188),new F(-.398,.471,-.128)]),r=new X(e.dark),i=new X(e.light),a=cl(new kt(n,80,1,18),e.fur,{},!0),{position:o,normal:s,color:c}=a.attributes,l=new X;for(let t=0;t<=80;t++){let a=t/80,u=n.getPointAt(a),d=(.045+.008*ag(a,.66,.98))*Math.sqrt(1-og((a-.91)/.09,0,1)**2);l.set(e.fur).lerp(r,ag(Math.cos((a-.168)*32),-.02,.55)).lerp(i,ag(a,.79,.82));for(let e=0;e<=18;e++){let n=t*19+e;o.setXYZ(n,u.x+d*s.getX(n),u.y+d*s.getY(n),u.z+d*s.getZ(n)),c.setXYZ(n,l.r,l.g,l.b)}}return a.computeVertexNormals(),a}function bg(e,t){let{height:n,fur:r}=e,i=new X(e.light),a=e=>{let t=.153*(1-.12*e.y+.24*e.y**2);return e.set(t*e.x,.341+.211*e.y,t*e.z)},o=$(r,48,a),s=new X(r),c=new X;ll(o,(e,t,n)=>c.copy(s).lerp(i,ag(n-e*e,.069,.11)));let l=[o];for(let t of[-.68,-.22,.24,.7])l.push(hg(e.dark,[[.86,t,0],[1.57,t+.095,.082],[2.53,t+.06,.089],[Math.PI,t-.04,.113],[3.75,t+.06,.089],[4.71,t+.095,.082],[5.42,t,0]],a));let u=dl(l);u.scale(...t).scale(n,n,n);let d=[0,.218,-.11*t[2]],f=yg(e,d).scale(n,n,n);return d[1]*=n,d[2]*=n,{body:u,tail:f,tailRoot:d}}function xg(e,t){let n=e.height,r=new X(e.light),i=e=>{let t=(1-e.y)/2,n=.063+.019*sg((t-.13)/.21)+.035*sg((t-.86)/.186);return e.set(n*e.x,.058-.276*t,n*e.z+.05*t*t)},a=$(e.fur,48,i),o=new X(e.fur),s=new X;ll(a,(e,t)=>s.copy(o).lerp(r,1-ag(t,-.147,-.134)));let c=[a];for(let n of[-.213,.235,.69])c.push(hg(e.dark,[[-.28*t,n+.108,0],[1.14*t,n-.02,.091],[2*t,n,.108],[3.39*t,n+.155,0]],i));return c.map(e=>e.rotateZ(t*zf).scale(n,n,n))}function Sg(e,t){let{height:n,chub:r=1}=e,i=t*.084*(1+(r-1)*.7),a=.077*(1+(r-1)*.6),o=e=>e.set(a*e.x*(1-e.y*.27),.149+e.y*.122,.09*e.z),s=[$(e.fur,42,o),$(e.light,40,e=>{let t=sg((Math.abs(e.x)-.32)/.1)*ag(e.z,.52,.95);e.set(a*e.x,.034+(e.y<0?.034:.046)*e.y,.025+.101*e.z-.006*t)})];for(let n of[-.47,.063])s.push(hg(e.dark,[[0,n+.16,0],[t,n,.115],[2.3*t,n,.123],[3.21*t,n+.135,0]],o));for(let e of s)e.translate(i,0,0).scale(n,n,n);return{parts:s,pivot:[i*n,.2*n,.045*n]}}function Cg(e,t,n){let r=Bf(e,[[.126,.165],[.211,.15],[.222,.151],[.227,.159],[.217,.187],[.195,.238],[.168,.3],[.156,.33],[.134,.33]]),i=`#FFAC58`,a=Bf(i,[[.15,.299],[.171,.299],[.171,.309],[.167,.332],[.145,.332]]),o=[Q.sphere(.018,`#FFF6D2`,{at:[0,.316,.188]})];for(let e of cg)o.push(Q.sphere(.03,i,{at:[e*.031,.316,.169],scale:[1.16,.85,.55],rot:[0,.12*e,e*.23]},24));return[r,a,...o].map(e=>e.scale(...n).scale(t,t,t))}var wg={frame:mg,body(e,t){let n=bg(e,t);return{outlined:[n.body],tail:[n.tail],tailRoot:n.tailRoot}},arm:(e,t)=>({outlined:xg(e,t)}),leg(e,t){let{parts:n,pivot:r}=Sg(e,t);return{outlined:n,pivot:r}},head(e,t){let n=_g(e,t);return{outlined:n.head,plain:n.detail,rest:n.rest,mouth:n.mouth}},clothes:{fitted:[`tee`,`shirt`],tailored:`tiger`,skirt:Cg},highBrow:!0,voice:(e,{mouth:t})=>e=>void(t.scale.y=1+.35*e)};function Tg(e){switch(e.species){case`bear`:return Jp;case`monkey`:return p(e)?vh:void 0;case`fox`:return Am;case`tiger`:return wg;case`dragon`:return gm;case`pony`:return Hh;case`hen`:return lh;case`panda`:return r(e)?Mh:void 0;case`puppy`:return ig;case`buffalo`:return e.sculpted?fp:void 0}}function Eg(e,t,n){let r=new Ve;r.moveTo(e*.46,.82);let i=(t,n,i,a,o,s)=>r.bezierCurveTo(e*t,n,e*i,a,e*o,s);i(.65,.91,.76,.98,.82,1.12),i(.88,1.32,.98,1.36,1.1,1.37),i(1.24,1.37,1.23,1.6,1.25,1.58),i(1.29,1.58,1.28,1.44,1.36,1.44),i(1.44,1.44,1.47,1.68,1.51,1.68),i(1.54,1.67,1.54,1.45,1.62,1.45),i(1.68,1.45,1.74,1.57,1.77,1.57),i(1.81,1.57,1.79,1.42,1.84,1.35),i(1.94,1.24,1.98,1.11,1.87,1.02),i(1.68,.84,1.29,.76,.96,.94),i(.84,1,.66,.78,.46,.67),r.closePath();let a=new j(r,{depth:.18,bevelSize:.025,bevelThickness:.045,bevelSegments:3,curveSegments:6});return a.translate(-e*.46,0,-.09),cl(a,`#E4C495`,{at:[e*.46*t,n,-.13*t],rot:[0,e*.31,0],scale:[t,t,t]})}function Dg(e,t,n){let r=(n,r,i)=>{let a=(r+1)/2,o=n*(.074+.105*a),s=i*.042;return[t[0]+e*(.8*o-.6*s-.25*a*a),t[1]+e*(.6*o+.8*s-.072*Math.sin(Math.PI*a)+.155*a*a),t[2]-e*a*.38]},i=Q.sphere(1,n,{},48),a=i.attributes.position;for(let e=0;e<a.count;e++)a.setXYZ(e,...r(a.getX(e),a.getY(e),a.getZ(e)));i.computeVertexNormals();let o=[],s=[];for(let e of[-1,1])for(let t of[-1,1])for(let n=-3;n<=3;n++){let i=n*.235,a=Math.sqrt(.9**2-(Math.abs(i)+.02)**2);for(let n=0;n<=20;n++){let c=a*(2*n/20-1),l=o.length/3;for(let n of[-1,1]){let a=i+n*.02,s=(c-t*a)*Math.SQRT1_2,l=(t*c+a)*Math.SQRT1_2,u=e*(Math.sqrt(1-s*s-l*l)+.024);o.push(...r(s,l,u))}n>0&&(e>0?s.push(l-2,l,l-1,l-1,l,l+1):s.push(l-2,l-1,l,l-1,l+1,l))}}let c=new et;return c.setAttribute(`position`,new V(o,3)),c.setIndex(s),c.computeVertexNormals(),[i,cl(c,`#4A3028`,{},!0)]}var Og=[1.18,.95,1],kg=Og,Ag=`#FF9DB8`,jg=`#3A2F40`,Mg=.02,Ng=.3;function Pg({R:e,headY:t},n,r,i,a,o,s){let c=[],l=[],u=[],d=new F,f=(n,i)=>{let a=Math.sqrt(Math.max(0,1-(n/kg[0])**2-(i/kg[1])**2))*kg[2];d.set(n/kg[0]**2,i/kg[1]**2,a/kg[2]**2).normalize(),c.push(r*(n+d.x*s)*e,t+(i+d.y*s)*e,(a+d.z*s)*e),l.push(r*d.x,d.y,d.z)};f(i,a);for(let e=1;e<=10;e++)for(let t=0;t<44;t++){let n=t/44*Math.PI*2,r=o(n)*e/10;f(i+Math.cos(n)*r,a+Math.sin(n)*r)}let p=(e,t)=>1+(e-1)*44+t%44,m=(e,t,n)=>r>0?u.push(e,t,n):u.push(e,n,t);for(let e=0;e<44;e++){m(0,p(1,e),p(1,e+1));for(let t=1;t<10;t++)m(p(t,e),p(t+1,e),p(t+1,e+1)),m(p(t,e),p(t+1,e+1),p(t,e+1))}let h=new et;return h.setAttribute(`position`,new Y(new Float32Array(c),3)),h.setAttribute(`normal`,new Y(new Float32Array(l),3)),h.setIndex(u),cl(h,n,{},!0)}var Fg=(e,t,n,r=0)=>i=>{let a=i-n,o=t*(1+r*Math.cos(a));return 1/Math.hypot(Math.cos(a)/e,Math.sin(a)/o)};function Ig(e,t,n=.62,r=.4){let i=new St(1,20,16),a=i.attributes.position;for(let e=0;e<a.count;e++){let t=(a.getY(e)+1)/2;a.setXYZ(e,a.getX(e)*(1-n*t**1.5),a.getY(e),a.getZ(e)*r*(1-.3*t))}return i.computeVertexNormals(),cl(i,e,t,!0)}function Lg(e,t){let{R:n,headY:r,eyeX:i,eyeY:a}=t,o=(e,t,i)=>[n*e,r+n*t,n*i],s=i/n,c=a/n,l=[Q.sphere(n,e.fur,{at:o(0,0,0),scale:kg},40)],u=[];for(let r of[-1,1]){let i=[-.1,r*.3,-r*.52];l.push(Ig(e.fur,{at:o(r*.83,.78,-.06),rot:i,scale:[.46*n,.5*n,.46*n]},.4)),u.push(Ig(e.ear??e.dark,{at:o(r*.82,.76,.075),rot:i,scale:[.28*n,.32*n,.28*n]},.4,.3));for(let[t,i,a,s]of[[1,-.2,.25,1],[.93,-.46,.75,.9]])l.push(Ig(e.light,{at:o(r*t,i,.16),rot:[0,r*.3,-r*(Math.PI/2+a)],scale:[.27*n*s,.4*n*s,.42*n*s]},.5));u.push(Pg(t,e.light,r,s+.16,c+.08,Fg(.6,.37,-.42,.1),.006)),u.push(Pg(t,e.dark,r,s+.1,c-Mg,Fg(.43,Ng,-.42,.18),.012)),u.push(Pg(t,Ag,r,.6,-.42,Fg(.13,.075,0),.016))}for(let[t,r]of[[-.1,.5],[.08,-.25]])l.push(Q.sphere(.16*n,e.fur,{at:o(t,.9,.3),rot:[.7,0,r],scale:[.5,1.3,.6]}));return u.push(Pg(t,e.light,1,0,-.5,Fg(.62,.34,0),.008)),l.push(Q.sphere(.36*n,e.light,{at:o(0,-.36,.68),scale:[1.25,.72,.85]},28)),u.push(Q.sphere(.1*n,jg,{at:o(0,-.225,.965),scale:[1.35,.9,.8]},20)),u.push(Q.sphere(.026*n,`#B9A9C0`,{at:o(-.04,-.185,1.03),scale:[1.5,.6,.4]})),{main:l,plain:u,mouth:o(0,-.47,.962)}}function Rg(e,t){let n=e.height,r=(e,t=new F)=>t.set(.04+.33*Math.sin(e*1.5),-.03+.37*e**1.6,-.07*(1-(1-e)**4)),i=new St(1,20,42),a=i.attributes.position,o=new F,s=new F,c=new F(0,0,1),l=new F;for(let e=0;e<a.count;e++){let i=a.getY(e),u=(i+1)/2;r(u,o),s.copy(r(Math.min(1,u+.02),l)).sub(r(Math.max(0,u-.02),l)).normalize(),l.crossVectors(s,c).normalize();let d=(.062+.036*u)*Math.max(1e-4,1-i*i)**-.15;a.setXYZ(e,t[0]+n*(o.x+l.x*a.getX(e)*d),t[1]+n*(o.y+l.y*a.getX(e)*d),t[2]+n*(o.z+a.getZ(e)*d))}i.computeVertexNormals();let u=i.toNonIndexed();i.dispose();let d=u.attributes.uv.array.slice(),f=cl(u,e.fur,{}),p=f.attributes.color,m=new X(e.dark);for(let e=0;e<p.count;e+=3){let t=(Math.floor(Math.min(d[e*2+1],d[e*2+3],d[e*2+5])*42+.01)+.5)/42;if(t>.14&&t<.27||t>.41&&t<.54||t>.68&&t<.81||t>.93)for(let t=0;t<3;t++)p.setXYZ(e+t,m.r,m.g,m.b)}return f}var zg=`#7A2745`,Bg=`#FF8FA8`,Vg=`#F291B4`,Hg=(e,t,n)=>`#`+new X(e).lerp(new X(t),n).getHexString(),Ug=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)},Wg=[.138,.455,-.006],Gg=[0,.215,-.125],Kg=.125,qg=.97;function Jg(e){let t=Math.max(0,Math.min(1,(e-Kg)/.475));return .186*Math.max(0,1-(2*t-1)**2)**.4*(1-.36*Ug(.35,.95,t))}function Yg(e){let t=(e-Kg)/.475;return .016*Math.exp(-(((t-.52)/.22)**2))-.014*Math.exp(-(((t-.14)/.16)**2))}function Xg(e,t,n,r){let i=Jg(e)+n;return r.set(i*Math.sin(t),e,i*Math.cos(t)*qg+Yg(e))}function Zg(e,t,n,r,i,a){let o=r?n:n+1,s=new Float32Array((t+1)*o*3),c=new F;for(let e=0;e<=t;e++)for(let t=0;t<o;t++)i(e,t,c),s.set([c.x,c.y,c.z],(e*o+t)*3);let l=[];for(let e=0;e<t;e++)for(let t=0;t<n;t++){let n=e*o+t,r=e*o+(t+1)%o,i=(e+1)*o+(t+1)%o,a=(e+1)*o+t;l.push(n,r,i,n,i,a)}let u=new et;return u.setAttribute(`position`,new Y(s,3)),u.setIndex(l),u.computeVertexNormals(),cl(u,e,a,!0)}function Qg(e,t,n,r,i,a){return $(e,24,e=>{let a=(e.y+1)/2,o=1.15-.95*a**1.3;e.set(e.x*n*o,a*t,e.z*r*o-i*t*a*a)},a)}function $g(e){let t=e.height,n=[t,t,t],r=[],i=[],a=new F;r.push($(e.fur,48,e=>{Xg(Kg+.475*(e.y+1)/2,Math.atan2(e.x,e.z),0,e)},{scale:n}));let o=.4,s=e=>1.02*(e>=o?1:Math.sqrt(Math.max(0,1-((o-e)/.2)**2)));i.push(Zg(e.light,30,28,!1,(e,t,n)=>{let r=.2+e/30*.38499999999999995;Xg(r,(t/28*2-1)*s(r),.004,n)},{scale:n}));let c=e.ear??Hg(e.dark,e.fur,.48);for(let n of[-1,1]){let i=vd(n,r),a=n*.066;r.push(Q.sphere(.052*t,e.fur,{at:[a*t,.162*t,-.004*t],scale:[1,1.15,1.05]},24)),r.push(Q.capsule(.0175*t,.1*t,c,{at:[a*t,.078*t,-.004*t]})),r.push(Q.sphere(.026*t,c,{at:[a*t,.024*t,0],scale:[1,.85,1.1]},16));for(let e of[-.48,0,.48]){let i=e?.062:.074;r.push(Q.capsule(.0165*t,i*t,c,{at:[(a+Math.sin(e+n*.1)*(i/2+.012))*t,.0175*t,Math.cos(e+n*.1)*(i/2+.012)*t],rot:[Math.PI/2,0,-(e+n*.1)]}))}r.push(Q.capsule(.015*t,.03*t,c,{at:[a*t,.017*t,-.035*t],rot:[Math.PI/2,0,0]})),i()}let l=e.outfit;if(l){let e=[[.226,.002],[.218,.02],[.222,.031],[.236,.03],[.258,.02],[.285,.013]];for(let t=1;t<=12;t++)e.push([.285+t/12*(.506-.285),.013-t/12*.003]);e.push([.514,.002]),r.push(Zg(l.color,e.length-1,48,!0,(t,n,r)=>{Xg(e[t][0],n/48*Math.PI*2-Math.PI,e[t][1],r)},{scale:n})),r.push(Q.torus((Jg(.506)+.013)*t,.013*t,Hg(l.color,`#FFFFFF`,.6),{at:[0,.506*t,Yg(.506)*t],rot:[Math.PI/2,0,0],scale:[1,qg,1]}));for(let e of[.43,.36])Xg(e,0,.014,a),i.push(Q.sphere(.0105*t,`#FFE7A8`,{at:[0,a.y*t,a.z*t],scale:[1,1,.6]},12))}return{main:r,plain:i}}var e_=.05;function t_(e){let t=e.height,n=[t,t,t],r=`#C98A55`,i=e.outfit?.014:.004,a=-1.02,o=.292,s=.22000000000000003/(Jg(.512)-Jg(o)*Math.sin(a)),c=e=>{let t=.4;for(let n=0;n<40;n++)t+=.5*(o+s*(Jg(t)*Math.sin(e)-Jg(o)*Math.sin(a))-t);return t},l=Array.from({length:96},(e,t)=>{let n=t/96*Math.PI*2;return Xg(c(n),n,i,new F)}),u=new F,d=new F,f=new F,p=e=>.013999999999999999*(1-e**6)**.5-.005,m=Zg(r,10,96,!0,(e,t,n)=>{let r=l[t];u.subVectors(l[(t+1)%96],l[(t+96-1)%96]).normalize();let a=Math.atan2(r.x,(r.z-Yg(r.y))/qg),o=Xg(r.y+.004,a,i,d).sub(f.copy(Xg(r.y-.004,a,i,n))).clone();d.set(Math.cos(a)*qg,0,-Math.sin(a)).cross(o).normalize(),f.crossVectors(d,u).normalize();let s=e/10*2-1;n.copy(r).addScaledVector(f,s*.0165),Xg(n.y,Math.atan2(n.x,(n.z-Yg(n.y))/qg),i+p(s),n)},{scale:n}),h=Xg(.3,a,i+.03,new F),g=Math.sin(a),_=Math.cos(a),v=(e,n,r)=>[(h.x+e*_+r*g)*t,(.222+n)*t,(h.z-e*g+r*_)*t],y=[0,a,0];return{main:[Q.rbox(.16*t,.13*t,.07*t,.02*t,r,{at:v(0,0,0),rot:y}),Q.rbox(.168*t,.06*t,.078*t,.02*t,`#A86E44`,{at:v(0,.05,.002),rot:y})],plain:[Q.box(.09*t,.05*t,.008*t,`#FFFFFF`,{at:v(.01,.09,.006),rot:[0,a,.12]}),Q.box(.022*t,.022*t,.004*t,`#FF6FAE`,{at:v(.034,.1,.011),rot:[0,a,.12]})],strap:m}}function n_(e,t){let n=e.height,r=Hg(e.fur,`#1D1730`,.32),i=[];for(let[e,a]of[.16,.36,.58].entries())i.push(Qg(r,(.24-e*.026)*n,.04*n,.034*n,0,{at:[t*(.03-e*.003)*n,(-.115+e*.012)*n,(-.02-e*.014)*n],rot:[Math.PI+a,0,0]}));i.push($(e.fur,36,e=>{let n=(e.y+1)/2,r=.5+.62*Math.sin(Math.PI*Math.min(1,n*.95+.05)**1.5);e.set(t*(.012+.034*Math.sin(Math.PI*(1-n)*.85))+e.x*.052*r,.04-.3*(1-n),-.004-.04*(1-n)**1.6+e.z*.076*r)},{scale:[n,n,n]}));for(let e of i)e.rotateY(-t*.32);return e.outfit&&i.push(Q.sphere(.06*n,e.outfit.color,{at:[t*.024*n,-.006*n,-.002*n],scale:[1,.92,1.14]},28)),i}function r_(e,t){let n=e.height,r=Hg(e.fur,`#1D1730`,.32),i=[];for(let[a,o,s]of[[-.34,.2,r],[.34,.2,r],[0,.235,e.fur]])i.push(Qg(s,o*n,.046*n,.022*n,-.08,{at:[t[0]+Math.sin(a)*.012*n,t[1]+.02*n,t[2]+.02*n],rot:[Math.PI+.72,a,0],order:`YXZ`}));return i}function i_({R:e,headY:t},n,r,i,a){let o=new F(...r).normalize(),s=new F(0,1,0).cross(o).normalize(),c=new F().crossVectors(o,s);return Zg(n,8,44,!0,(n,r,l)=>{let u=-(r/44)*Math.PI*2,d=i(u)*n/8;l.copy(o).multiplyScalar(Math.cos(d)).addScaledVector(s,Math.cos(u)*Math.sin(d)).addScaledVector(c,Math.sin(u)*Math.sin(d)),l.multiplyScalar(e*(1+a)),l.y+=t})}var a_={from:.7,long:.92,drop:.66,wide:.295,tall:.415},o_=a_.wide/.4;function s_(e){let t=-a_.drop*2.1*e**1.1,n=a_.long,r=Math.hypot(t,n);return{y:-.04-a_.drop*e**2.1,z:a_.from+n*e,ny:n/r,nz:-t/r,pitch:Math.atan2(-t,n)}}function c_(e,t,n){let{R:r,headY:i}=t,a=(e,t,n)=>[r*e,i+r*t,r*n],o=[Q.sphere(r,e.fur,{at:a(0,0,0)},48)],s=[],c=n?[[0,.5,-.76,.52,-1.1,0]]:[[0,.78,.34,.5,-.3,.06],[-.2,.76,.16,.56,-.56,.34],[.2,.75,.12,.52,-.6,-.36],[0,.82,-.02,.86,-.72,-.05],[-.16,.74,-.28,.66,-1,.24],[.15,.72,-.34,.7,-1.12,-.2],[0,.62,-.58,.64,-1.45,0]];for(let[t,n,i,s,l,u]of c)o.push(Qg(e.fur,s*r,.19*r,.13*r,.24,{at:a(t,n,i),rot:[l,0,u]}));for(let t of[-1,1])o.push(Qg(e.fur,.5*r,.16*r,.1*r,-.14,{at:a(t*.72,-.3,-.5),rot:[Math.PI+.42,0,-t*.22]})),o.push(Qg(e.fur,.46*r,.15*r,.1*r,-.14,{at:a(t*.42,-.36,-.78),rot:[Math.PI+.62,0,-t*.12]}));if(o.push(Qg(e.fur,.5*r,.16*r,.1*r,-.14,{at:a(0,-.34,-.88),rot:[Math.PI+.7,0,0]})),s.push(i_(t,e.light,[0,-.84,.54],e=>1/Math.hypot(Math.cos(e)/.98,Math.sin(e)/.6),.006)),e.blush!==!1)for(let e of[-1,1])s.push(i_(t,Vg,[e*.74,-.33,.6],e=>1/Math.hypot(Math.cos(e)/.2,Math.sin(e)/.115),.012));let l=new X(Hg(e.dark,`#FFD84A`,.7)),u=new X(e.dark),d=new X(Hg(e.dark,`#E8382A`,.62)),f=new X,p=[],m=[],h=(t,n,a)=>(p.length=m.length=0,vm(e.dark,44,e=>{let r=(e.z+1)/2,i=Math.hypot(e.x,e.y),[a,o]=i>1e-5?n(r,e.x/i,e.y/i):[0,0],s=s_(r*t);p.push(r),m.push(i>1e-5?e.y/i:0),e.set(a,s.y+o*s.ny,s.z+o*s.nz)},(e,t)=>`#`+a(p[t],m[t]).getHexString(),{at:[0,i,0],scale:[r,r,r]})),g=e=>(1-e**4)**.5,_=e=>a_.wide*g(e)*(1-.24*e),v=e=>a_.tall*g(e)*(1-.34*e)*(1+.14*Math.sin(Math.PI*Math.min(1,e/.6))),y=h(1,(e,t,n)=>[_(e)*t*(n>0?1-.42*n*n:1),n>0?v(e)*n:(.06+.5*Ug(.72,1,e))*v(e)*n],(e,t)=>f.copy(u).lerp(l,Ug(.1,.8,t)*(1-Ug(.4,.85,e))).lerp(d,.95*Ug(.42,.95,e))),b=h(.9,(e,t,n)=>[.9*_(e)*t*(n<0?1-.2*n*n:1),.3*o_*g(e)*(1-.25*e)*(n<0?n:.05*n)],e=>f.copy(u).lerp(d,.3+.65*Ug(.35,.95,e))),x=$(zg,28,e=>{let t=(e.z+1)/2,n=Math.hypot(e.x,e.y),r=s_(t*.86),i=o_*(n>1e-5?.012+.02*e.y/n:.012);e.set(n>1e-5?.76*_(t)*e.x/n:0,r.y+i*r.ny,r.z+i*r.nz)},{at:[0,i,0],scale:[r,r,r]}),S=s_(.42),C=Q.sphere(r,Bg,{at:a(0,S.y+.035*o_,S.z),rot:[S.pitch,0,0],scale:[.14*o_,.03*o_,.36*o_]},20),w=s_(.36),T=[-1,1].map(t=>Q.sphere(.027*r,Hg(e.dark,`#8A3A22`,.6),{at:a(t*_(.36)*.86,w.y+v(.36)*.5,w.z),rot:[w.pitch,t*.9,0],scale:[.5,.7,1.3]},12)),E=Hg(e.dark,`#6E2420`,.78),D=.1;for(;Math.hypot(_(D)*.99,s_(D).y,s_(D).z)<1.035;)D+=.005;let O=[-1,1].map(e=>{let t=[];for(let n=0;n<=14;n++){let a=D+(.93-D)*(n/14),o=s_(a);t.push(new F(e*_(a)*.99*r,i+o.y*r,o.z*r))}let n=new nt(t),a=new kt(n,40,.017*r,6),o=a.attributes.position,s=new F,c=new F;for(let e=0;e<o.count;e++){let t=Math.floor(e/7)/40;n.getPointAt(t,c),s.fromBufferAttribute(o,e).lerp(c,1-Math.sqrt(Math.min(1,t/.12,(1-t)/.12))),o.setXYZ(e,s.x,s.y,s.z)}return cl(a,E,{},!0)}),k=s_(D-.04);return{main:o,plain:s,beakTop:[y],beakTopPlain:[...T,...O],jaw:[b],jawPlain:[x,C],jawAt:a(0,k.y,k.z),mouth:a(0,s_(.3).y,s_(.3).z)}}var l_=[1.1,.98,1],u_=`#EBD3A8`,d_=`#FFF8EC`,f_=`#3A2E40`;function p_(e,t,n){let r=new F(.62*e*t,n+.4*t,-.06*t),i=.62*t,a=-.22-Math.PI/2,o=(n,o=new F)=>{let s=a+2.15*n;return o.set(e*i*(Math.cos(s)-Math.cos(a)),i*(Math.sin(s)-Math.sin(a)),-.1*t*n*n).add(r)},s=new F,c=new F,l=new F,u=new F,d=new F(0,0,1),f=[],p=new X(d_),m=new X(u_);return vm(u_,40,e=>{let n=(e.y+1)/2;o(n,s),c.copy(o(Math.min(1,n+.02),l)).sub(o(Math.max(0,n-.02),u)).normalize(),l.crossVectors(c,d).normalize(),u.crossVectors(l,c).normalize();let r=Math.max(1e-4,1-e.y*e.y)**-.35,i=(.045+.165*(1-n)**.85)*t*Math.min(1.6,r),a=e.x*i,p=e.z*i;f.push(n),e.set(s.x+l.x*a+u.x*p,s.y+l.y*a+u.y*p,s.z+l.z*a+u.z*p)},(e,t)=>`#`+m.clone().lerp(p,Math.min(1,Math.max(0,(f[t]-.35)/.55))).getHexString(),{})}function m_(e,t){let{R:n,headY:r}=t,i=(e,t,i)=>[n*e,r+n*t,n*i],a=[Q.sphere(n,e.fur,{at:i(0,0,0),scale:l_},44)],o=[];for(let t of[-1,1]){a.push(p_(t,n,r));let s=e=>{let n=(e.x*t+1)/2;e.y*=1.05-.4*n**1.6,e.z*=1-.4*n};a.push($(e.fur,32,s,{at:i(+t,.1,-.06),rot:[0,-t*.35,-t*.38],scale:[.34*n,.19*n,.1*n]})),o.push($(e.ear??e.light,24,s,{at:i(t*1.03,.095,0),rot:[0,-t*.35,-t*.38],scale:[.24*n,.12*n,.05*n]}))}a.push($(e.light,40,e=>{e.x*=1-.12*e.y,e.z*=1-.15*Math.max(0,e.y)},{at:i(0,-.37,.7),scale:[.45*n,.31*n,.37*n]}));for(let e of[-1,1])o.push($(f_,16,e=>{e.x*=1+.2*e.y},{at:i(e*.15,-.29,1.035),rot:[-.3,e*.32,e*.45],scale:[.065*n,.042*n,.03*n]}));return{main:a,plain:o,mouth:i(0,-.53,1)}}var h_=76,g_=30,__=.4,v_=.74,y_=.98,b_=[1.25,1.16,1.14],x_=-.05,S_=.915;function C_(e,{R:t,headY:n}){let r=new X(e),i=r.clone().multiplyScalar(.8),a=r.clone().lerp(new X(`#E2AE84`),.5),o=r.clone().multiplyScalar(.66),s=2387,c=new Float32Array(s*2*3),l=new Float32Array(s*2*3),u=new X;for(let e=0;e<2;e++)for(let d=0;d<=g_;d++)for(let f=0;f<=h_;f++){let p=f/h_,m=d/g_,h=Math.min(1,m/__)*(Math.PI/2),_=Math.max(0,(m-__)/.6),y=v((h-v_)/(Math.PI/2-v_))**.8,b=y_*y+.5*_**1.3,x=b+p*(Math.PI*2-b*2),S=Math.min(x-b,Math.PI*2-b-x),C=Math.sqrt(Math.min(1,S/.42)),w=g(1,C,v(h/.3)),T=Math.max(0,-Math.cos(x)),E=Math.sqrt(1-_**4),D=1+.035*Math.exp(-(((h-1.05)/.3)**2)-((S-.45)/.35)**2),O=g(g(.955,S_,y),1,w)*D;e&&(O*=1-.1*w*E);let k=1-_*(.08+.26*T)-.05*_**4,A=1.3+.22*T+.035*Math.sin(x*9),j=b_[0]*O*k*Math.sin(h)*Math.sin(x),M=x_+b_[2]*O*k*Math.sin(h)*Math.cos(x),N=_>0?-_*A:b_[1]*O*Math.cos(h),P=(e*s+d*77+f)*3;if(c[P]=j*t,c[P+1]=n+N*t,c[P+2]=M*t,e)u.copy(o);else{u.copy(i).lerp(r,v(m/.45));let e=Math.exp(-(((S-.2)/.11)**2));for(let t of[1.55,2.2,2.75,3.6,4.15,4.8])e=Math.max(e,.7*Math.exp(-(((x-t)/.07)**2)));u.lerp(a,e*v((m-.12)/.4)*.85)}l[P]=u.r,l[P+1]=u.g,l[P+2]=u.b}let d=[];for(let e=0;e<2;e++){let t=(t,n)=>e*s+n*77+t;for(let n=0;n<g_;n++)for(let r=0;r<h_;r++){let i=t(r,n),a=t(r,n+1),o=t(r+1,n+1),s=t(r+1,n);e?d.push(i,o,a,i,s,o):d.push(i,a,o,i,o,s)}}let f=new et;return f.setAttribute(`position`,new Y(c,3)),f.setAttribute(`color`,new Y(l,3)),f.setIndex(d),f.computeVertexNormals(),f}function w_({height:e,fur:t},n){let r=Q.sphere(1,t,{},24),i=r.attributes.position;for(let t=0;t<i.count;t++){let r=(1+i.getY(t))/2;i.setXYZ(t,n[0]+e*(i.getX(t)*(.13-.09*r)+.1*r*r),n[1]+e*(i.getZ(t)*(.054-.03*r)-.125*r),n[2]+e*(.045-.45*r))}return r.computeVertexNormals(),r}var T_=`#3E4C8A`,E_=`#4A5A9C`,D_=`#2B3566`,O_=`#FFC83D`,k_=1.12;function A_(e,t){let n=new It().makeTranslation(0,t+.56*e,-.01*e).multiply(new It().makeRotationX(-.12)),r=(t,n,r)=>[t*e,n*e,r*e],i=[Q.cyl(.67*e,.73*e,.44*e,T_,{at:r(0,.22,0)},48),Q.cyl(.81*e,.69*e,.13*e,E_,{at:r(0,.475,-.01)},48),Q.sphere(.8*e,E_,{at:r(0,.53,-.01),scale:[1,.1,1]},48),$(D_,56,t=>{let n=t.x*k_,r=Math.sqrt(Math.max(0,1-t.x*t.x)),i=r>1e-4?(t.z/r+1)/2:0,a=.39*r**1.15,o=.62+(.08+a)*i,s=.032*Math.sign(t.y)*Math.min(1,Math.abs(t.y)*1.5)**.6,c=.205-.66*a*i**1.25+s;t.set(Math.sin(n)*o*e,c*e,Math.cos(n)*o*e)}),Q.sphere(.11*e,O_,{at:r(0,.335,.69),scale:[1,1,.5]},24)];for(let e of i)e.applyMatrix4(n);return i}var j_={R:.235,headY:.24,eyeX:.51,eyeYaw:.36,eyeY:.155,eyeSize:.28,shoulder:[.096,.432,0],tail:[0,.2,-.085]},M_=`#B8475F`,N_=`#FF8FA8`,P_=`#7C2B4C`,F_=`#3A2233`,I_=e=>Math.max(0,Math.min(1,e)),L_=(e,t,n)=>{let r=I_((n-e)/(t-e));return r*r*(3-2*r)};function R_(e){let t=e.length,n=e.map((n,r)=>{let i=e[Math.max(0,r-1)],a=e[Math.min(t-1,r+1)];return(a[1]-i[1])/(a[0]-i[0])});return r=>{if(r<=e[0][0])return e[0][1];if(r>=e[t-1][0])return e[t-1][1];let i=0;for(;r>e[i+1][0];)i++;let a=e[i+1][0]-e[i][0],o=(r-e[i][0])/a,s=o*o,c=s*o;return(2*c-3*s+1)*e[i][1]+(c-2*s+o)*a*n[i]+(-2*c+3*s)*e[i+1][1]+(c-s)*a*n[i+1]}}var z_=(e,t,n)=>Math.sqrt(Math.max(0,1-I_((e-t)/(n-t))**2));function B_(e){let t=e;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}var V_=e=>{let t=new X(e);return(e,n,r,i)=>void i.copy(t)};function H_(e,t,n,r){let i=(t+1)*n,a=new Float32Array((i+2)*3),o=new Float32Array((i+2)*3),s=new F,c=new X,l=[new F,new F];for(let i=0;i<=t;i++)for(let u=0;u<n;u++){e(i/t,u/n,s);let d=(i*n+u)*3;a[d]=s.x,a[d+1]=s.y,a[d+2]=s.z,r(i/t,u/n,s,c),o[d]=c.r,o[d+1]=c.g,o[d+2]=c.b,i===0&&l[0].addScaledVector(s,1/n),i===t&&l[1].addScaledVector(s,1/n)}l.forEach((e,t)=>{a.set([e.x,e.y,e.z],(i+t)*3),r(t,0,e,c),o.set([c.r,c.g,c.b],(i+t)*3)});let u=[];for(let e=0;e<t;e++)for(let t=0;t<n;t++){let r=e*n+t,i=e*n+(t+1)%n,a=(e+1)*n+(t+1)%n,o=(e+1)*n+t;u.push(r,i,a,r,a,o)}let d=t*n;for(let e=0;e<n;e++)u.push(i,(e+1)%n,e),u.push(i+1,d+e,d+(e+1)%n);let f=0,p=new F,m=new F,h=new F;for(let e=0;e<u.length;e+=3)p.fromArray(a,u[e]*3),m.fromArray(a,u[e+1]*3),h.fromArray(a,u[e+2]*3),f+=p.dot(m.cross(h));if(f<0)for(let e=0;e<u.length;e+=3)[u[e+1],u[e+2]]=[u[e+2],u[e+1]];let g=new et;return g.setAttribute(`position`,new Y(a,3)),g.setIndex(u),g.computeVertexNormals(),g.setAttribute(`color`,new Y(o,3)),g}function U_(e,t,n){let r=.002,i=e(t,n,new F),a=e(Math.min(1,t+r),n,new F).sub(e(Math.max(0,t-r),n,new F)).multiplyScalar(1/(Math.min(1,t+r)-Math.max(0,t-r))),o=e(t,n+r,new F).sub(e(t,n-r,new F)).multiplyScalar(.5/r),s=new F().crossVectors(a,o).normalize(),c=e(t,n+.5,new F).add(i).multiplyScalar(.5);return s.dot(c.sub(i))>0&&s.negate(),{p:i,n:s,du:a,dv:o}}function W_(e,t,n,r,i,a,o=1,s=0,c=14,l=1){let{p:u,n:d,du:f,dv:p}=U_(e,t,n),m=f.clone().normalize(),h=new F().crossVectors(d,m).normalize(),g=f.dot(f),_=f.dot(p),v=p.dot(p),y=Math.max(1e-12,g*v-_*_),b=new F,x=[u.x+d.x*a,u.y+d.y*a,u.z+d.z*a],S=new F;for(let i=1;i<=l;i++)for(let u=0;u<c;u++){let C=u/c*Math.PI*2,w=Math.cos(C)*r*o*i/l,T=Math.sin(C)*r*i/l,E=w*Math.cos(s)-T*Math.sin(s),D=w*Math.sin(s)+T*Math.cos(s);b.copy(m).multiplyScalar(E).addScaledVector(h,D);let O=f.dot(b),k=p.dot(b);e(I_(t+(v*O-_*k)/y),n+(g*k-_*O)/y,S),x.push(S.x+d.x*a,S.y+d.y*a,S.z+d.z*a)}let C=[],w=new F().fromArray(x,3).sub(u),T=new F().fromArray(x,6).sub(u),E=w.cross(T).dot(d)>0,D=(e,t,n)=>E?C.push(e,t,n):C.push(e,n,t),O=(e,t)=>1+(e-1)*c+t%c;for(let e=0;e<c;e++){D(0,O(1,e),O(1,e+1));for(let t=1;t<l;t++)D(O(t,e),O(t+1,e),O(t+1,e+1)),D(O(t,e),O(t+1,e+1),O(t,e+1))}let k=new et;k.setAttribute(`position`,new Y(new Float32Array(x),3)),k.setIndex(C),k.computeVertexNormals();let A=x.length/3,j=new Float32Array(A*3),M=new X(i);for(let e=0;e<A;e++)j.set([M.r,M.g,M.b],e*3);return k.setAttribute(`color`,new Y(j,3)),k}var G_=.84;function K_(e,t,n){let r=new F,i=new F;return(a,o,s)=>{if(a<=G_)return e(a/G_,o,s);let c=(a-G_)/.16000000000000003;return e(1,o,r),t(1-n*c,o,i),s.copy(r).lerp(i,c*(2-c))}}var q_=e=>{let t=new X(e),n=new X(Z_(e,F_,.34));return(e,r,i,a)=>void a.copy(t).lerp(n,L_(G_,.9099999999999999,e))},J_=new F(1,0,0);function Y_(e,t){let n=[],r=new F,i=new F,a=(t,n)=>n.copy(e(Math.min(1,t+.01),r).sub(e(Math.max(0,t-.01),i)).normalize()),o=new F;for(let e=0;e<=160;e++){a(e/160,o);let t=e?n[e-1].clone():new F().crossVectors(o,J_);n.push(t.addScaledVector(o,-t.dot(o)).normalize())}let s=new F,c=new F,l=new F;return(r,i,u)=>{let d=I_(r);e(d,s),a(d,o);let f=d*160,p=Math.min(159,Math.floor(f));c.copy(n[p]).lerp(n[p+1],f-p),c.addScaledVector(o,-c.dot(o)).normalize(),l.crossVectors(c,o);let[m,h]=t(d,i*Math.PI*2);return u.copy(s).addScaledVector(l,m).addScaledVector(c,h)}}var X_=(e,t=1)=>{let n=new nt(e.map(e=>new F(e[0]*t,e[1]*t,e[2]*t)));return(e,t)=>n.getPointAt(I_(e),t)},Z_=(e,t,n)=>`#`+new X(e).lerp(new X(t),n).getHexString();function Q_(e,t,n,r,i,a,o){let s=new It().lookAt(new F,r,Math.abs(r.y)>.9?new F(0,0,1):new F(0,1,0)),c=$(e,18,e=>{let t=(1-e.z)/2,n=.82+.3*Math.sin(t*Math.PI*.9);e.set(e.x*a*n,e.y*a*.86*n,-t*i)});o.push(c.applyMatrix4(s).translate(n.x,n.y,n.z));let l=$(t,18,e=>{let t=(1-e.z)/2,n=1-.45*t*t;e.set(e.x*a*.74*n,(e.y*.7-.12*t)*a*n,-(t*.95-.3)*a*1.5)}),u=n.clone().addScaledVector(r,i*.93);o.push(l.applyMatrix4(s).translate(u.x,u.y,u.z))}var $_=.13,e1=.56,t1=R_([[.13,.09],[.17,.104],[.215,.11],[.29,.098],[.35,.1],[.4,.108],[.432,.108],[.47,.098],[.5,.087],[.535,.066],[.56,.05]]),n1=R_([[.105,0],[.22,.004],[.35,.004],[.5,-.004]]),r1=[-1,1].map(e=>new F(e*j_.shoulder[0],j_.shoulder[1],j_.shoulder[2])),i1=R_([[.105,1.2],[.2,.98],[.35,.84],[.5,.86]]),a1=e=>$_+.43000000000000005*(1-Math.cos(e*Math.PI/2)),o1=(e,t=()=>1)=>(n,r,i)=>{let a=a1(n),o=r*Math.PI*2,s=t1(a)*z_(a,.20500000000000002,.12990000000000002)*z_(a,.53,e1)*t(a),c=Math.cos(o);return i.set(Math.sin(o)*s*e,a*e,(c*s*(c>0?1.06:1)+n1(a))*e)},s1=e=>Math.abs((e+.5)%1-.5)*Math.PI*2;function c1(e,t,n=()=>1,r=()=>1){let i=X_([[t*.062,.215,0],[t*.068,.13,.004],[t*.073,.072,.01],[t*.077,.042,.032],[t*.084,.03,.066],[t*.094,.027,.106]],e),a=R_([[0,.06],[.35,.054],[.6,.046],[.8,.049],[1,.047]]),o=R_([[0,.078],[.35,.062],[.6,.046],[.8,.032],[1,.025]]);return Y_(i,(t,i)=>{let s=z_(t,.86,1)*z_(t,.24,0)*n(t)*r(t,i),c=Math.sin(i);return[Math.cos(i)*a(t)*s*e,c*o(t)*s*(c<0&&t>.6?.86:1)*e]})}var l1=.517,u1=R_([[.19,.129],[.226,.1265],[.27,.121],[.33,.117],[.39,.1185],[.432,.1195],[.468,.108],[.5,.092],[.517,.058]]),d1=(e,t,n)=>(r,i,a)=>{let o=i*Math.PI*2,s=Math.cos(o),c=t+(t>.21?.042*L_(-.45,-1,s):0),l=l1+(c-l1)*r**.82,u=L_(.4,c,l),d=1+.024*u*(.6*Math.cos(5*o+.5)+.4*Math.cos(3*o-1.1)),f=u1(l)*d*(1-(1-n)*L_(.46,.38,l));return a.set(Math.sin(o)*f*e,(l+.0045*u*Math.cos(2*o+.4))*e,(s*f*(s>0?1.06:1)+n1(l)+.003*u)*e)},f1=.47;function p1(e,t,n){let r=c1(e,t,()=>1,(e,r)=>.88+(1.2+(.2+.1*(.5+.5*Math.cos(r)*t))*L_(.08,f1,e)+.02*Math.cos(4*r+t)-.88)*n);return(e,t,n)=>r(e*f1,t,n)}function m1(e){let t=e.height,n=[],r=[],i=new X(e.fur),a=new X(e.light),o=Z_(e.dark,F_,.7),s=Z_(e.dark,e.fur,.42),c=o1(t);n.push(H_(c,44,60,(e,t,n,r)=>{r.copy(i).lerp(a,L_(.1,-.06,s1(t)-i1(a1(e))))}));let l=B_(11),u=[],d=new F;for(let n=0;n<400&&u.length<50;n++){let n=.3+l()*.56,i=.5+(l()-.5)*.62,a=c(n,i,new F);r1.some(e=>a.distanceTo(d.copy(e).multiplyScalar(t))<.07*t)||u.some(e=>e.distanceTo(a)<.03*t)||(u.push(a),r.push(W_(c,n,i,(.0045+l()*.0035)*t,e.dark,.0012*t,1+l()*.25,l()*Math.PI)))}for(let i of[-1,1]){let a=vd(i,n,r),c=c1(t,i);n.push(H_(c,30,30,V_(e.fur)));for(let[n,a]of[[.34,.05],[.44,.93],[.52,.12]])r.push(W_(c,n,i>0?a:.5-a,.0058*t,e.dark,.0012*t,1.15,n*9));for(let[e,n]of[[.37,.985],[.47,.035]])r.push(W_(c,e,i>0?n:.5-n,.0115*t,s,.001*t,1.15,e*5,18,2));for(let r of[-1,0,1]){let a=i*.24+r*.5,s=new F(Math.sin(a),-.04,Math.cos(a)).normalize();Q_(e.fur,o,new F((i*.087+r*.018)*t,.027*t,(.082-Math.abs(r)*.008)*t),s,.055*t,.023*t,n)}a()}let f=e.outfit;if(f){let e=f.kind===`dress`;if(n.push(H_(K_(d1(t,e?.2:.226,1),d1(t,e?.2:.226,.85),.14),50,72,q_(f.color))),e&&n.push(Q.cyl(.118*t,.19*t,.15*t,f.color,{at:[0,.2*t,.008*t]},48)),f.shorts){n.push(H_(o1(t,e=>.9+.185*L_(.285,.25,e)),70,60,V_(f.shorts)));for(let e of[-1,1]){let r=vd(e,n);n.push(H_(K_(p1(t,e,1),p1(t,e,0),.2),50,36,q_(f.shorts))),r()}}let r=f.kind===`polo`||f.kind===`shirt`||f.kind===`blouse`;n.push(Q.torus(.0885*t,(r?.016:.0105)*t,f.kind===`blouse`?`#FFFFFF`:r?f.color:Z_(f.color,F_,.13),{at:[0,(r?.497:.499)*t,-.002*t],rot:[Math.PI/2+(r?0:.13),0,0]}))}return{outlined:n,plain:r}}var h1=.35;function g1(e,t){let n=e.height,r=[],i=new It().makeRotationZ(t*h1),a=e=>r.push(e.applyMatrix4(i)),o=X_([[0,.04,0],[0,0,0],[t*.001,-.06,0],[t*.003,-.115,.002],[t*.004,-.16,.005],[t*.004,-.196,.008]],n),s=R_([[0,.044],[.17,.044],[.4,.04],[.64,.034],[.84,.032],[1,.028]]),c=R_([[0,.044],[.17,.044],[.4,.04],[.64,.035],[.84,.041],[1,.036]]),l=((e=()=>1)=>Y_(o,(t,r)=>{let i=z_(t,.86,1)*z_(t,.17,0)*e(t);return[Math.cos(r)*s(t)*i*n,Math.sin(r)*c(t)*i*n]}))();a(H_(l,26,28,V_(e.fur)));let u=[];for(let[r,i]of[[.38,.02],[.52,.94],[.64,.06]])u.push(W_(l,r,t>0?i:.5-i,.0055*n,e.dark,.0012*n,1.15,r*7));let d=Z_(e.dark,F_,.7),f=[];for(let r of[-1,0,1]){let i=.12+r*.5;Q_(e.fur,d,new F(t*.004*n,-.176*n,(.007+r*.017)*n),new F(0,-Math.cos(i),Math.sin(i)),.042*n,.0175*n,f)}f.forEach(a);let p=e.outfit;if(p){let e=.44,t=t=>{let r=Y_(o,(r,i)=>{let a=(.8*s(r)+t*(.0235+.006*L_(.12,e,r)+.0012*Math.cos(3*i)))*z_(r,.17,0)*n;return[Math.cos(i)*a,Math.sin(i)*a]});return(t,n,i)=>r(t*e,n,i)};a(H_(K_(t(1),t(0),.22),50,32,q_(p.color)))}return{outlined:r,plain:u.map(e=>e.applyMatrix4(i))}}function _1(e){let t=e.height,n=X_([[0,.21,-.06],[-.02,.16,-.19],[-.075,.13,-.29],[-.15,.15,-.36],[-.21,.23,-.37],[-.25,.28,-.34],[-.28,.25,-.31]],t),r=R_([[0,.066],[.35,.058],[.65,.045],[.9,.025],[1,.014]]);return H_(Y_(n,(e,n)=>{let i=r(e)*z_(e,.96,1)*t;return[Math.cos(n)*i,Math.sin(n)*i]}),48,24,V_(e.fur))}function v1(e,t){let{H:n,R:r,headY:i}=t,a=t.eyeX/r,o=t.eyeY/r,s=new X(e.fur),c=new X(e.light),l=new X(M_),u=.55,d=R_([[-1,1.01],[-.3,1.06],[.23,1.09],[.55,1.02],[.8,.88],[1.05,.73],[1.3,.61],[1.55,.47],[1.75,.38]]),f=R_([[-1,.94],[-.15,.97],[.25,.94],[.5,.86],[.75,.71],[1,.46],[1.3,.13],[1.55,.07],[1.75,.04]]),p=R_([[-1,-.76],[0,-.85],[.5,-.85],[1,-.75],[1.75,-.55]]),m=R_([[-1,-.1],[.1,-.2],[.48,-.24],[.71,-.21],[.97,-.295],[1.16,-.32],[1.45,-.29],[1.75,-.255]]),h=e=>e>=u?m(e):m(u)-.26*(u-e),g=e=>z_(e,-.030000000000000027,-1)*z_(e,1.41,1.75),_=e=>-1+2.75*(.5-.5*Math.cos(Math.PI*e)),v=e=>Math.acos(1-2*(e- -1)/2.75)/Math.PI,y=Math.sin(j_.eyeYaw),b=Math.cos(j_.eyeYaw);function x(e){if(e.z<=.3)return;let t=Math.abs(e.x)-a,n=e.z-1.005,r=Math.hypot(t*b-n*y,e.y-o),i=.52,s=Math.min(r,.36),c=Math.sqrt(i**2-s**2),l=.019*Math.exp(-((r/.215)**2))+c-i-(r-s)*s/c-(t*y+n*b),u=.12,d=L_(.3,.56,e.z)*L_(.56,.35,r)*L_(0,.24,Math.abs(e.x))*(Math.max(0,l)+Math.max(0,u-Math.abs(l))**2/(4*u));e.x+=Math.sign(e.x)*y*d,e.z+=b*d}let S=e=>.87*e-Math.max(0,e-.84)*.34,C=e=>e.set(e.x*r,i+e.y*r,e.z*r),w=e=>Math.sign(e)*Math.abs(e)**.9,T=e=>Math.min(.17,.36*(f(e)-m(e))),E=.12,D=new X(P_),O=(e,t)=>t.copy(l).lerp(D,L_(1.5,.7,e)),k=new X,A=(e,t,n)=>{let r=_(e),i=t*Math.PI*2,a=Math.cos(i),o=Math.sin(i),s=g(r),c=m(r),l;if(o>=0)l=c+(f(r)-c)*s*o**.9;else{let e=1-L_(.45000000000000007,.53,r);l=c-(c-p(r))*s*e*(-o)**1.04+(1-e)*T(r)*s*-o}return n.set(d(r)*s*w(a),l,S(r)),o>=0&&(n.x*=1-.06*L_(-.2,.62,l),x(n)),C(n)},j=-.2,M=1.009,N=e=>j+1.9*(.5-.5*Math.cos(Math.PI*e)),P=(e,t,n)=>{let r=N(e),i=t*Math.PI*2,a=Math.cos(i),o=Math.sin(i),s=g(r+.05)*z_(r,.35000000000000003,j),c=m(r)+.004,l=o<0?c-(m(r)-p(r))*M*s*(-o)**1.04:c-E*s*o,u=M-.03399999999999992*L_(.5700000000000001,.8500000000000001,r);return C(n.set((u+(M-u)*I_(-o*3))*d(r)*s*w(a),l,S(r)))},I=[],L=[];I.push(H_(A,90,80,(e,t,n,a)=>{let o=_(e),l=Math.sin(t*Math.PI*2),u=(n.y-i)/r;a.copy(s),l<-1e-6&&(a.lerp(c,L_(-.6,-.25,o)*L_(.09,-.09,u-h(o))),a.lerp(O(o,k),L_(.55,.85,L_(.25000000000000006,.5700000000000001,o))*L_(.25,.4,-l)))}));let R=X_([[0,-.085*n,.004*n],[0,-.01*n,.001*n],[0,.06*n,-.018*n],[0,i-.45*r,-.26*r]]),ee=R_([[-.085,.086],[-.03,.081],[0,.074],[.035,.068],[.07,.07],[.13,.09]]),te=new F,ne=Y_(R,(e,t)=>{let r=ee(R(e,te).y/n)*n;return[Math.cos(t)*r,Math.sin(t)*r*.96]});I.push(H_(ne,16,40,(e,t,r,i)=>{R(e,te);let a=Math.atan2(Math.abs(r.x),r.z-te.z);i.copy(s).lerp(c,L_(.1,-.06,a-(.86+.62*L_(0,.075*n,r.y))))}));for(let[t,n,i]of[[1.2,0,.05],[.84,0,.062],[.46,0,.08],[.02,0,.07],[-.5,0,.075],[.5,.082,.058],[.22,.106,.072],[-.12,.17,.085],[-.47,.085,.065],[.3,.045,.05],[.28,.19,.06],[-.3,.225,.07],[.02,.215,.058],[-.72,.18,.06]])for(let a of n?[-1,1]:[0])L.push(W_(A,v(t),.25+a*n,i*r,e.ear??e.light,.005*r,1,0,20,2));let re=Z_(e.fur,F_,.72);for(let e of[-1,1])L.push(W_(A,v(1.68),.25+e*.1,.03*r,re,.007*r,1.4,.3*e));let ie=.34,ae=[];for(let e=0;e<=80;e++){let t=e/80*2-1,n=Math.abs(t),i=n<ie?1.41+.34*Math.cos(Math.max(.04,n/ie*(Math.PI/2))):1.41-.8199999999999998*((n-ie)/.6599999999999999),a=.003+.003*L_(.6900000000000001,.5900000000000001,i);ae.push({p:A(v(i),t<0?.5-a:a,new F),r:.017*r*Math.sqrt(1-n**6)})}let z=new F,B=new F,oe=new F,V=new F(0,1,0),se=H_((e,t,n)=>{let i=Math.round(e*80),a=ae[i];z.copy(ae[Math.min(80,i+1)].p).sub(ae[Math.max(0,i-1)].p).normalize(),oe.crossVectors(z,V).normalize(),oe.x*a.p.x+oe.z*Math.max(0,a.p.z-S(1.41)*r)<0&&oe.negate(),B.crossVectors(z,oe).normalize();let o=t*Math.PI*2;return n.copy(a.p).addScaledVector(oe,(.2+Math.cos(o)*.6)*a.r).addScaledVector(B,Math.sin(o)*a.r)},80,8,V_(Z_(e.fur,F_,.78))),ce=[H_(P,50,64,(e,t,n,a)=>{let o=N(e);a.copy(s).lerp(c,Math.max(L_(.47000000000000003,.5900000000000001,o),L_(.09,-.09,(n.y-i)/r-h(o)))),a.lerp(O(o,k),L_(.12,.3,Math.sin(t*Math.PI*2)))})],le=.78,ue=[0,i+(m(le)-E*.72)*r,S(le)*r],de=[$(N_,28,e=>{let t=(e.z+1)/2,n=.29*(.55+.45*Math.sin(Math.PI*Math.min(1,.18+t*.9))**.7)*(t>.7?Math.sqrt(Math.max(0,1-((t-.7)/.3)**2.4)):1),i=e.y>0?.3*Math.exp(-((e.x/.3)**2))*Math.sin(Math.PI*Math.min(1,t*1.15)):0;e.set(e.x*n*r,(e.y*(1-i)*.062+.03*t*t)*r,(S(le+t*.66)-S(le))*r)},{at:ue})],fe=[0,i+m(.4)*r,S(.4)*r],H=e.open?{rest:[0,.1],talk:[0,.34]}:{rest:[0,0],talk:[0,.44]};return{outlined:I,plain:L,top:[],topPlain:[se],jaw:ce,jawPlain:[],tongue:de,tongueAt:ue,hinge:fe,swing:H,mouth:[0,i+m(1.65)*r,S(1.67)*r]}}function y1(e,t){let n=new ue;e.parent.add(n),n.add(e);let r=new me,i=new F;return{group:n,set(e,a,o){n.rotation.set(e,a,o),n.position.copy(t).sub(i.copy(t).applyEuler(r.set(e,a,o)))}}}var b1=class{speed;bounce;x=0;v=0;constructor(e,t=.35){this.speed=e,this.bounce=t}to(e,t){let n=Math.max(1,Math.ceil(t/.008)),r=t/n,i=this.speed*this.speed,a=2*(1-this.bounce)*this.speed;for(let t=0;t<n;t++)this.v+=(i*(e-this.x)-a*this.v)*r,this.x+=this.v*r;return this.x}kick(e){this.v+=e}},x1=[{arms:[.14,.1,.85,.52],tilt:.07,turn:.06,lean:.05},{arms:[.6,.5,.6,.5],tilt:-.03,turn:0,lean:.07},{arms:[.85,.55,.16,.12],tilt:-.08,turn:-.07,lean:.04},{arms:[.4,.3,.5,.42],tilt:.09,turn:.03,lean:.03}];function S1(e){let t=y1(e.head,e.head.position.clone()),n=y1(e.armL,e.armL.position.clone()),r=y1(e.armR,e.armR.position.clone()),i=e.tail?y1(e.tail,e.tail.position.clone()):null,a=y1(e.body,new F),o=e.jaw.position.z,s=new b1(34,.42),c=new b1(15,.5),l=new b1(22,.4),u=[new b1(11,.38),new b1(11,.38),new b1(11,.38),new b1(11,.38)],d=new b1(7,.3),f=new b1(7,.3),p=new b1(8,.3),m=new b1(17,.55),h=new b1(9,.6),g=0,_=0,v=1,y=1,b=-1,x=1,S=0,C=.5,w=0,T=0,E=!0,D={calm:0,update(O,k,A){let j=k>.06;if(!j&&E){e.open(0);return}T+=O;let M=1-.8*Math.min(1,Math.max(0,D.calm));if(y=j?0:y+O,j&&g<.12&&x>.25&&(b++,x=0,S=0),j?x+=O:y>.3&&(x=Math.max(x,.3)),g+=((j||y<.28?1:0)-g)*(1-Math.exp(-O*(j?9:3.2))),_+=(k-_)*(1-Math.exp(-O*7)),v+=O,w*=Math.exp(-O*5.5),k-_>.1&&v>.15){let e=Math.min(1,(k-_)*2.6);v=0,S++,w=Math.max(w,e),c.kick(1.5*e*M),m.kick(-.55*e*M);for(let t of[u[0],u[2]])t.kick(1.7*e*M);h.kick((S%2?1:-1)*2.4*e),x>1.7&&e>.55&&(b++,x=.3)}C+=j?(A-C)*(1-Math.exp(-O*16)):(.5-C)*(1-Math.exp(-O*6));let N=Math.max(0,C-.5)*2,P=Math.max(0,.5-C)*2,F=s.to(j?Math.min(1.1,k**.62*(1-.3*N)*1.08):0,O);e.open(Math.max(0,F));let I=Math.min(1,Math.max(0,F)*2.5);if(e.jaw.scale.set(1+(.03*N-.07*P)*I,1,1+.05*P*I),e.jaw.position.z=o+.03*e.R*P*I,e.tongue){let t=l.to(j?.1+.5*N*(1-.5*Math.max(0,F))+.12*Math.sin(T*13)*I:0,O);e.tongue.rotation.x=-t,e.tongue.scale.z=1+.1*I*(1-N)}let L=x1[(b%x1.length+x1.length)%x1.length],R=g*M,ee=c.to(-.1*Math.max(0,F)*(.5+.5*M),O);if(t.set(ee,f.to(L.turn*R,O),d.to(L.tilt*R,O)),Al(e.eyes,kl(e.eyes)*(1+.07*w*M)),e.brow){let t=(.018*g+.05*w)*(.4+.6*M)*e.R;e.brow(0,t*(L.tilt<0?1.25:.85)),e.brow(1,t*(L.tilt>0?1.25:.85))}let te=Math.sin(T*2.3)*.05*R,ne=u[0].to(L.arms[0]*R,O),re=u[1].to(L.arms[1]*R,O),ie=u[2].to(L.arms[2]*R,O),ae=u[3].to(L.arms[3]*R,O);n.set(-ne-te,0,-re),r.set(-ie+te,0,ae);let z=m.to(0,O);a.set(p.to(L.lean*R,O),0,Math.sin(T*1.9)*.018*R),a.group.scale.set(1-z*.5,1+z,1-z*.5),i&&i.set(0,h.to(Math.sin(T*5.1)*.16*R,O),0),E=!j&&g<.004&&Math.abs(F)<.002&&Math.abs(z)<.001&&ne+ie<.004,E&&(g=0,e.open(0),e.jaw.scale.set(1,1,1),e.jaw.position.z=o,e.tongue&&(e.tongue.rotation.x=0,e.tongue.scale.z=1),t.set(0,0,0),n.set(0,0,0),r.set(0,0,0),a.set(0,0,0),a.group.scale.set(1,1,1),i?.set(0,0,0),e.brow?.(0,0),e.brow?.(1,0))}};return D}var C1={R:.225,headY:.291,eyeX:.475,eyeY:.06,eyeSize:.27,glasses:1.62},w1=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)},T1=(e,t,n)=>new X(e).lerp(new X(t),n),E1=(e,t)=>new X(e).multiplyScalar(t);function D1(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function O1(e,t,n,r){let i=new et;return i.setAttribute(`position`,new Y(new Float32Array(e),3)),i.setIndex(r),t?i.setAttribute(`normal`,new Y(new Float32Array(t),3)):i.computeVertexNormals(),i.setAttribute(`color`,new Y(new Float32Array(n),3)),i}var k1=new F(0,0,1),A1=new F,j1=new F;function M1(e,t,n,r,i={}){let a=[],o=[],s=[],c=i.loop?e-1:e;for(let l=0;l<=c;l++){s.push(a.length/3);let c=l===0&&i.start||l===e&&i.end?1:t;for(let e=0;e<c;e++){n(l,e,A1),a.push(A1.x,A1.y,A1.z);let t=r(l,e);o.push(t.r,t.g,t.b)}}let l=(n,r)=>{let a=i.loop?n%e:n,o=a===0&&i.start||a===e&&i.end;return s[a]+(o?0:r%t)},u=[];for(let n=0;n<e;n++)for(let e=0;e<t;e++){let t=l(n,e),r=l(n,e+1),i=l(n+1,e+1),a=l(n+1,e);t!==r&&r!==i&&t!==i&&u.push(t,r,i),t!==i&&i!==a&&t!==a&&u.push(t,i,a)}let d=O1(a,null,o,u),f=Math.max(1,Math.floor(e/2)),p=new F;for(let e=0;e<t;e++)p.add(A1.fromArray(a,l(f,e)*3));p.multiplyScalar(1/t);let m=l(f,0);if(A1.fromArray(a,m*3).sub(p),j1.fromBufferAttribute(d.attributes.normal,m),(i.facing??A1).dot(j1)<0){for(let e=0;e<u.length;e+=3)[u[e+1],u[e+2]]=[u[e+2],u[e+1]];d.setIndex(u),d.computeVertexNormals()}return d}var N1=new F,P1=new F,F1=new F;function I1(e,t,n,r){return e.at(t+e.h,n,N1).sub(e.at(t-e.h,n,P1)),e.at(t,n+e.h,P1).sub(e.at(t,n-e.h,F1)),r.crossVectors(N1,P1).normalize(),e.at(t,n,N1),r.dot(P1.copy(N1).sub(e.inside(N1,F1)))<0&&r.negate(),r}function L1(e,t,n,r){let i=[];for(let a=0;a<e.length;a++){let o=e[a],s=e[(a+1)%e.length],c=o[0]*t+o[1]*n-r,l=s[0]*t+s[1]*n-r;if(c<=0&&i.push(o),c<0&&l>0||c>0&&l<0){let e=c/(c-l);i.push([o[0]+(s[0]-o[0])*e,o[1]+(s[1]-o[1])*e])}}return i}function R1(e){let t=[];for(let n=0;n<e.length;n++){let r=e[n],i=e[(n+1)%e.length];t.push([r[0]*.75+i[0]*.25,r[1]*.75+i[1]*.25],[r[0]*.25+i[0]*.75,r[1]*.25+i[1]*.75])}return t}var z1=(e,t)=>Array.from({length:e},(n,r)=>[Math.cos(r/e*Math.PI*2)*t,Math.sin(r/e*Math.PI*2)*t]),B1=class{pos=[];nor=[];col=[];idx=[];add(e,t,n,r,i,a=!1){let o=e[0].length,s=[...e.flat(),t],c=[];for(let t=0;t+1<e.length;t++)for(let e=0;e<o;e++){let n=t*o+e,r=t*o+(e+1)%o,i=(t+1)*o+(e+1)%o,a=(t+1)*o+e;c.push(n,r,i,n,i,a)}let l=(e.length-1)*o;for(let e=0;e<o;e++)c.push(l+e,l+(e+1)%o,s.length-1);if(N1.subVectors(s[c[1]],s[c[0]]),P1.subVectors(s[c[2]],s[c[0]]),N1.cross(P1).dot(i)<0)for(let e=0;e<c.length;e+=3)[c[e+1],c[e+2]]=[c[e+2],c[e+1]];let u;if(n)u=[...n.rings.flat(),n.middle];else{u=s.map(()=>new F);for(let e=0;e<c.length;e+=3){N1.subVectors(s[c[e+1]],s[c[e]]),P1.subVectors(s[c[e+2]],s[c[e]]),N1.cross(P1);for(let t=0;t<3;t++)u[c[e+t]].add(N1)}for(let e of u)e.normalize()}let d=t=>Math.min(e.length,Math.floor(t/o));if(!a){let e=this.pos.length/3;s.forEach((e,t)=>{this.pos.push(e.x,e.y,e.z),this.nor.push(u[t].x,u[t].y,u[t].z);let n=r[d(t)];this.col.push(n.r,n.g,n.b)});for(let t of c)this.idx.push(e+t);return}let f=new Map;for(let e=0;e<c.length;e+=3){let t=Math.min(d(c[e]),d(c[e+1]),d(c[e+2]));for(let n=0;n<3;n++){let i=c[e+n],a=`${t}:${i}`,o=f.get(a);if(o===void 0){o=this.pos.length/3,f.set(a,o),this.pos.push(s[i].x,s[i].y,s[i].z),this.nor.push(u[i].x,u[i].y,u[i].z);let e=r[t];this.col.push(e.r,e.g,e.b)}this.idx.push(o)}}}get empty(){return this.idx.length===0}build(){return O1(this.pos,this.nor,this.col,this.idx)}};function V1(e,t,n,r,i=1.28){let a=[],o=new F;for(let s=0;s<t;s++){let[t,s]=n();e.at(t,s,o);let c=r(o,t,s);c<=0||a.some(e=>e.p.distanceTo(o)<i*(e.r+c))||a.push({u:t,v:s,r:c,p:o.clone()})}return a}function H1(e,t,n,r,i,a){let o=new F,s=new F,c=new F,l=new F,u=new F,d=new F,f=new F;t.forEach((p,m)=>{I1(e,p.u,p.v,o),l.copy(e.at(p.u+e.h,p.v,N1)).sub(e.at(p.u-e.h,p.v,P1)).multiplyScalar(1/(2*e.h)),u.copy(e.at(p.u,p.v+e.h,N1)).sub(e.at(p.u,p.v-e.h,P1)).multiplyScalar(1/(2*e.h)),s.copy(l).addScaledVector(o,-l.dot(o)).normalize(),c.crossVectors(o,s);let h=l.dot(s),g=u.dot(s),_=l.dot(c),v=u.dot(c),y=h*v-g*_;if(Math.abs(y)<1e-12)return;let b=(e,t)=>[(v*e-g*t)/y,(-_*e+h*t)/y],x=z1(11,p.r*1.12);for(let e of t){if(e===p||(d.subVectors(e.p,p.p),d.length()>2.4*(p.r+e.r)))continue;let t=d.dot(s),r=d.dot(c),i=Math.hypot(t,r);if(!(i<1e-9)&&(x=L1(x,t/i,r/i,i*p.r/(p.r+e.r)-n/2),x.length<3))return}let S=0;for(let e=0;e<x.length;e++){let t=x[e],n=x[(e+1)%x.length];S+=t[0]*n[1]-n[0]*t[1]}if(S/2<.5*p.r*p.r)return;let C=[],w=[];for(let[t,n]of x){let[i,a]=b(t,n);for(let r=0;r<2;r++){d.subVectors(e.at(p.u+i,p.v+a,f),p.p);let r=b(t-d.dot(s),n-d.dot(c));i+=r[0],a+=r[1]}let o=I1(e,p.u+i,p.v+a,new F);C.push(e.at(p.u+i,p.v+a,new F).addScaledVector(o,r)),w.push(o)}a.add([C],p.p.clone().addScaledVector(o,r),{rings:[w],middle:o.clone()},[i(m),i(m)],o)})}function U1(e){let{x:t,y:n,z:r}=e,i=n>0?.84*(n+.45*n*(1-n)):.86*(n+.1*n*(1+n)),a=t*(.98+.1*Math.exp(-(((i+.2)/.6)**2))),o=r>0?.97*(r+.12*r*(1-r)):.92*r,s=Math.exp(-(((a/.6)**2+((i+.41)/.5)**2)**1.8))*w1(0,.7,r);return o+=.31*s,o-=.05*w1(-.6,-.8,i)*w1(.2,.7,r),W1(e.set(a,i,o))}function W1(e){if(e.z<=.3)return e;let t=Math.hypot(Math.abs(e.x)-.36,e.y-.09),n=Math.min(t,.32),r=Math.sqrt(.355**2-n**2),i=.036*Math.exp(-((t/.165)**2)),a=.835+r+i-(t-n)*n/r,o=.12,s=Math.max(0,o-Math.abs(a-e.z));return e.setZ(Math.max(e.z,a)+s**2/(4*o))}function G1(e,t,n){let r=e*.9,i=t,a=(e,t,n)=>U1(n.set(e,t,1).normalize()),o=new F,s=new F,c=new F;for(let n=0;n<14;n++){a(r,i,o);let n=e-o.x,l=t-o.y;if(Math.abs(n)+Math.abs(l)<1e-5)break;let u=.001;a(r+u,i,s),a(r,i+u,c);let d=(s.x-o.x)/u,f=(c.x-o.x)/u,p=(s.y-o.y)/u,m=(c.y-o.y)/u,h=d*m-f*p;if(Math.abs(h)<1e-9)break;let g=(m*n-f*l)/h,_=(-p*n+d*l)/h,v=Math.min(1,.6/Math.max(1e-9,Math.hypot(g,_)));r=Math.max(-6,Math.min(6,r+g*v)),i=Math.max(-6,Math.min(6,i+_*v))}return a(r,i,n)}function K1(e,t){let n=e.height,r=C1.R*n,i=C1.headY*n,a=e.chub??1,o=new F;return{H:n,R:r,headY:i,shoulder:[.155*n*a,.47*n,0],eyeX:C1.eyeX*r*t.spacing,eyeY:(C1.eyeY+t.y)*r,eyeSize:C1.eyeSize*r,lift:0,on:(e,t,n=0)=>(G1(e/r,t/r,o),[e,i+t,o.z*r+n]),turnTo:e=>[0,Math.asin(Math.max(-1,Math.min(1,e/(1.35*r)))),0]}}function q1(e,t){return{h:.002,at:(n,r,i)=>{let a=n*n+r*r;return U1(i.set(2*n/(1+a),2*r/(1+a),(a-1)/(1+a))),i.set(i.x*e,t+i.y*e,i.z*e)},inside:(e,n)=>n.set(0,t,0)}}function J1(e,t){let{H:n,R:r,headY:i}=t,a=e.chub??1,o=new X(e.fur),s=[],c=[];s.push($(e.fur,64,e=>{e.z+=.5,U1(e.normalize()),e.set(e.x*r,i+e.y*r,e.z*r)}));let l=-.07*n,u=i-.45*r,d=[.05,.078].map(e=>e*n),f=[l,-.045*n,-.02*n,0];for(let e=.012*n;e<.128*n;e+=.0062*n)f.push(e);f.push(.15*n,.175*n,u);let p=1+(a-1)*.5,m=(e,t)=>{let r=e+.006*n*Math.cos(t);return d.reduce((e,t)=>Math.max(e,Math.exp(-(((r-t)/(.006*n))**2))),0)},h=E1(e.fur,.9);s.push(M1(f.length-1,36,(t,i,a)=>{let o=f[t],s=(o-l)/(u-l),c=i/36*Math.PI*2,d=((.082+(e.outfit?.045:.075)*(1-s)**2)*p-.0028*m(o,c))*n;a.set(Math.sin(c)*d,o,Math.cos(c)*d*.96-(e.outfit?.02:.042)*n*(1-s)**1.5+.012*n*Math.sin(Math.PI*s)-.04*r*s)},(e,t)=>o.clone().lerp(h,m(f[e],t/36*Math.PI*2))));let g=T1(e.fur,`#2F2A22`,.74),_=.55,v=e=>-.47+.15*(Math.abs(e)/_)**2.65-.012*Math.exp(-((e/.17)**2)),y=new F,b=e0(1,44,(e,t,n)=>{let a=(t/44*2-1)*_,o=.012+.008*Math.sqrt(Math.max(0,1-(Math.abs(a)/_)**4));G1(a,v(a)+(e?-o:o),y);let s=1+.012/y.length();n.set(y.x*s*r,i+y.y*s*r,y.z*s*r)},g,k1);for(let e of[-1,1])G1(e*.07,-.12,y),c.push(Q.sphere(.024*r,g,{at:[y.x*r,i+y.y*r,y.z*r-.004*r],rot:[-.5,0,e*.3],scale:[.85,1.25,.5]},12));let x=!!e.hairdo||!!e.extras?.includes(`bun`),S=q1(r,i),C=D1(7),w=E1(e.fur,.81),T=V1(S,1350,()=>{let e=C()*1.75-1,t=C()*Math.PI*2,n=Math.sqrt(1-e*e);return[Math.cos(t)*n/(1-e),Math.sin(t)*n/(1-e)]},e=>{let t=e.x/r,n=(e.y-i)/r,a=e.z/r,o=.18+.39*w1(-.75,.25,a)-.1*Math.exp(-((t/.24)**2))*w1(0,.5,a),s=x?0:w1(0,.16,n-o),c=w1(0,-.26,a)*w1(.74,.94,Math.abs(t))*w1(-.38,-.12,n),l=Math.max(s,c);return l<.2?0:(.05+.034*l)*r*(.86+.28*C())}),E=new B1,D=T.map(()=>w.clone().multiplyScalar(.95+.1*C()));H1(S,T,.02*r,.007*r,e=>D[e],E),E.empty||c.push(E.build()),G1(0,-.41,y);let O=[0,i+y.y*r,y.z*r+.02*r];return b.translate(-O[0],-O[1],-O[2]),{outlined:s,plain:c,mouth:O,smile:b}}var Y1=e=>{let t=e.chub??1;return[t,1,1+(t-1)*.8]},X1={y:.34,half:.205,r:.15};function Z1(e){let t=Math.max(-1,Math.min(1,(e-X1.y)/X1.half));return X1.r*(1-Math.abs(t)**2.5)**.4*(1-.12*w1(-.3,.8,t))}var Q1={a:.242,b:.236,y:.352,z:-.03,saddle:.055,depth:.3,rim:[.031,.025],plates:22};function $1(e){let t=e.height,n=e.chub??1,r=Y1(e),i=new X(e.fur),a=e.light,o=e.ear??e.light,s=[],c=[],l={h:.001,at:(e,n,i)=>i.set(Math.sin(e)*Z1(n/t)*r[0]*t,n,Math.cos(e)*Z1(n/t)*r[2]*t),inside:(e,t)=>t.set(0,e.y,0)};s.push($(e.fur,40,e=>{let n=X1.y+X1.half*e.y,i=Math.hypot(e.x,e.z),a=i>1e-6?Z1(n)/i:0;e.set(e.x*a*r[0]*t,n*t,e.z*a*r[2]*t)}));let u=.508*t,d=.182*t,f=e=>1.02*(1-Math.abs((e-(u+d)/2)/((u-d)/2))**3)**.42,p=T1(o,e.dark,.3),m=T1(a,o,.42),h=T1(a,o,.24),g=(e,t,n,i)=>{let a=d+(u-d)*t,o=e*f(a);return l.at(o,a,i),i.addScaledVector(N1.set(Math.sin(o)/r[0],0,Math.cos(o)/r[2]).normalize(),n)};e.outfit||c.push(e0(12,18,(e,n,r)=>g(e/12*2-1,.004+n/18*.992,.0014*t,r),p,k1));let _=new B1,v=[0,.22,.5,.78,1],y=new F(0,0,1);for(let e=0;e+1<v.length;e++)for(let n of[-1,1]){let r=v[e]+.022,i=v[e+1]-.022,a=.5,o=(r+i)/2,s=Array.from({length:20},(e,t)=>{let n=t/20*Math.PI*2,s=e=>Math.sign(e)*Math.abs(e)**.42;return[a+s(Math.cos(n))*.9299999999999999/2,o+s(Math.sin(n))*(i-r)/2]}),c=[1,.78,.42].map(e=>s.map(([r,i])=>g(n*(a+(r-a)*e),o+(i-o)*e,(.0026+.003*(1-e**3))*t,new F)));_.add(c,g(n*a,o,.0056*t,new F),null,[m,m,h,h],y)}e.outfit||c.push(_.build());let b=.094*t*(1+(n-1)*.7),x=1+(n-1)*.6,S=e=>(.064+.026*Math.max(0,1-e/(.2*t))**1.5)*x*t,C=e=>(.004+.016*Math.max(0,1-e/(.2*t))**2)*t,w=.026*t,T=.004*t,E=[[.232*t,0],[.226*t,.03*t],[.212*t,.05*t]];for(let e of[.195,.165,.135,.105,.078,.054])E.push([e*t,S(e*t)]);for(let e=0;e<=5;e++){let t=e/5*(Math.PI/2);E.push([T+w*(1-Math.sin(t)),S(0)-w+w*Math.cos(t)])}E.push([T,0]);let D=E1(e.fur,.81),O=D1(23);for(let e of[-1,1]){let n=vd(e,s,c);s.push(M1(E.length-1,30,(n,r,i)=>{let[a,o]=E[n],s=r/30*Math.PI*2;i.set(e*b+Math.cos(s)*o,a,C(a)+Math.sin(s)*o*(1+.1*Math.max(0,1-a/(.2*t))**2))},()=>i,{start:!0,end:!0}));for(let n of[-1,0,1]){let r=Math.PI/2-e*.12+n*.62,i=S(0)-.004*t;c.push(Q.sphere(.0215*t*x,a,{at:[e*b+Math.cos(r)*i,T+.019*t,C(0)+Math.sin(r)*i*1.1],rot:[0,Math.PI/2-r,0],scale:[1,.86,.7]},12))}let r={h:.001,at:(n,r,i)=>i.set(e*b+Math.cos(n)*S(r),r,C(r)+Math.sin(n)*S(r)*(1+.1*Math.max(0,1-r/(.2*t))**2)),inside:(t,n)=>n.set(e*b,t.y,C(t.y))},o=e>0?Math.PI:0,l=V1(r,170,()=>[O()*Math.PI*2,(.04+O()*.15)*t],(e,n,r)=>{let i=w1(.7,1.2,Math.abs(Math.atan2(Math.sin(n-o),Math.cos(n-o))))*w1(.04*t,.06*t,r)*w1(.19*t,.165*t,r);return i<.2?0:(.0105+.0075*i)*t*(.85+.3*O())}),u=l.map(()=>D.clone().multiplyScalar(.95+.1*O())),d=new B1;H1(r,l,.0042*t,.0016*t,e=>u[e],d),d.empty||c.push(d.build()),n()}let k=Q1.a*n*t,A=Q1.b*t,j=Q1.depth*r[2]*t,M=e=>(Q1.z-Q1.saddle*e*e)*t,N={h:.001,at:(e,n,r)=>{let i=Math.min(1,e*e+n*n);return r.set(e*k,Q1.y*t+n*A,M(n)-j*Math.sqrt(1-i)*(1-.08*n))},inside:(e,n)=>n.set(0,Q1.y*t,Q1.z*t)},P=E1(e.dark,.66);s.push(M1(13,48,(e,t,n)=>{let r=Math.sin(e/13*(Math.PI/2)),i=t/48*Math.PI*2;N.at(Math.cos(i)*r,Math.sin(i)*r,n)},()=>P,{start:!0}));let I=E1(e.dark,.5);c.push(M1(3,48,(e,n,r)=>{let i=e/3,a=n/48*Math.PI*2;r.set(Math.cos(a)*i*k,Q1.y*t+Math.sin(a)*i*A,M(Math.sin(a)*i)+.012*t*(1-i*i))},()=>I,{start:!0,facing:k1}));let L=[[0,.74],[0,.38],[0,0],[0,-.38],[0,-.74]];for(let e of[-1,1])L.push([e*.56,.55],[e*.64,.19],[e*.64,-.19],[e*.56,-.55]);let R=new B1,ee=[1,.84,.66,.46,.25],te=T1(e.dark,o,.08),ne=T1(e.dark,o,.62),re=new F;for(let e of L){let n=z1(40,.975);for(let t of L){if(t===e)continue;let r=t[0]-e[0],i=t[1]-e[1],a=Math.hypot(r,i);n=L1(n,r/a,i/a,(e[0]*r+e[1]*i)/a+a/2-.028)}n=R1(R1(n));let r=[n.reduce((e,t)=>e+t[0],0)/n.length,n.reduce((e,t)=>e+t[1],0)/n.length],i=(e,n,r)=>N.at(e,n,new F).addScaledVector(I1(N,Math.max(-.97,Math.min(.97,e)),Math.max(-.97,Math.min(.97,n)),j1),(.0015+.0125*(1-r**2.4)*(1-.7*Math.min(1,e*e+n*n)**3))*t),a=ee.map(e=>n.map(([t,n])=>i(r[0]+(t-r[0])*e,r[1]+(n-r[1])*e,e))),o=ee.map((e,t)=>te.clone().lerp(ne,(t/(ee.length-1))**1.2).multiplyScalar(t%2?.93:1.03));I1(N,r[0],r[1],re),R.add(a,i(r[0],r[1],0),null,[...o,o[o.length-1]],re,!0)}c.push(R.build());let ie=Q1.plates,ae=T1(o,e.dark,.1),z=T1(o,a,.3),B=T1(o,e.dark,.75),oe=e=>{let t=e%6;return(Math.floor(e/6)+[0,.13,.32,.5,.68,.87][t])/ie},V=e=>[.66,.93,1,1,1,.93][e%6];return s.push(M1(ie*6,9,(e,n,r)=>{let i=oe(e)*Math.PI*2+Math.PI/2+Math.PI/ie,a=Math.cos(i),o=Math.sin(i),s=A*a,c=k*o,l=Math.hypot(s,c),u=n/9*Math.PI*2,d=V(e),f=Q1.rim[0]*t*d*Math.cos(u);r.set(a*k+s/l*f,Q1.y*t+o*A+c/l*f,M(o)+Q1.rim[1]*t*d*Math.sin(u))},(e,t)=>e%6==0?B:t===0||t===1||t===8?z:ae,{loop:!0})),{outlined:s,plain:c}}function e0(e,t,n,r,i){let a=[],o=[],s=[],c=new F;for(let i=0;i<=t;i++)for(let t=0;t<=e;t++)n(t,i,c),a.push(c.x,c.y,c.z),o.push(r.r,r.g,r.b);for(let n=0;n<t;n++)for(let t=0;t<e;t++){let r=n*(e+1)+t,i=r+1,a=r+e+2,o=r+e+1;s.push(r,i,a,r,a,o)}let l=O1(a,null,o,s);if(A1.fromBufferAttribute(l.attributes.normal,Math.floor(a.length/6)).dot(i)<0){for(let e=0;e<s.length;e+=3)[s[e+1],s[e+2]]=[s[e+2],s[e+1]];l.setIndex(s),l.computeVertexNormals()}return l}function t0(e,t){let n=e.height,r=new X(e.fur),i=.05,a=-.27,o=Math.hypot(i,a),s=t*.27/o,c=i/o,l=(e,r)=>r.set(t*(.092*e-.046*e**3)*n,(.052+a*e)*n,.02*e*e*n),u=e=>{let t=e<.23?Math.sqrt(Math.max(0,1-(1-e/.23)**2)):e>.85?Math.sqrt(Math.max(0,1-((e-.85)/.15)**2)):1;return(.064+.006*Math.sin(Math.PI*Math.min(1,e/.6))-.026*e**1.7)*t*n},d=new F,f=(e,t,n)=>{l(e,d);let r=u(e);return n.set(d.x+s*Math.cos(t)*r*.96,d.y+c*Math.cos(t)*r*.96,d.z+Math.sin(t)*r)},p=e=>(1-Math.cos(e/18*Math.PI))/2,m=[M1(18,26,(e,t,n)=>void f(p(e),t/26*Math.PI*2,n),()=>r,{start:!0,end:!0})],h=[];for(let r of[-1,1])f(.955,Math.PI/2-t*(.35+r*.62),d),h.push(Q.sphere(.0125*n,e.light,{at:[d.x,d.y-.004*n,d.z+.002*n],rot:[.3,0,t*.28],scale:[.9,1.35,.8]},12));let g={h:.001,at:(e,t,n)=>f(t,e,n),inside:(e,t)=>l(Math.max(0,Math.min(1,(e.y/n-.052)/a)),t)},_=D1(t>0?41:59),v=E1(e.fur,.81),y=V1(g,150,()=>[(_()*2-1)*1.9,.3+_()*.62],(e,t,r)=>{let i=w1(1.75,1.2,Math.abs(t))*w1(.3,.4,r)*w1(.93,.84,r);return i<.2?0:(.0105+.0075*i)*n*(.85+.3*_())}),b=y.map(()=>v.clone().multiplyScalar(.95+.1*_())),x=new B1;return H1(g,y,.0042*n,.0016*n,e=>b[e],x),x.empty||h.push(x.build()),{outlined:m,plain:h}}var n0=[0,.118,-.05];function r0(e,t){let n=e.height,r=new X(e.fur);return M1(10,24,(e,r,i)=>{let a=e/10,o=r/24*Math.PI*2,s=.046*n*(1-a**1.5)**.8*(a<.1?Math.sqrt(a/.1):1);i.set(t[0]+Math.cos(o)*s,t[1]-(.045*a+.03*a*a)*n+Math.sin(o)*s,t[2]-.175*a*n)},()=>r,{start:!0,end:!0})}var i0=`#2E2233`,a0=`#FF9DB8`,o0=`#7A2745`,s0=`#FF8FA8`,c0=`#FFF6E6`,l0=`#FFFFFF`,u0=(e,t,n,r,i)=>Q.cyl(e,t,n,r,i,20);function d0(e,t=uu(eu(e),e.species)){let n=Tg(e);if(n?.frame)return n.frame(e,t);if(e.species===`tortoise`&&e.sculpted)return K1(e,t);let r=e.height,i=e.species===`sea-otter`||e.species===`otter`,a=e.species===`penguin`,o=e.species===`pelican`,s=e.species===`hornbill`||e.species===`tern`,c=e.species===`gecko`&&!!e.sculpted,l=(o?jm.R:i?Ld.R:c?j_.R:a?.27:e.species===`panda`||e.species===`elephant`||e.species===`polarbear`||e.species===`beaver`||e.species===`moose`||e.species===`raccoon`?.26:s?.22:e.species===`tortoise`?.25:.24)*r,u=e.chub??1,d=o?jm.headY*r:i?Ld.headY*r:c?j_.headY*r:a?.2*r:l*.92;return{H:r,R:l,headY:d,shoulder:o?[jm.shoulder[0]*r,jm.shoulder[1]*r,jm.shoulder[2]*r]:c?[j_.shoulder[0]*r,j_.shoulder[1]*r,j_.shoulder[2]*r]:i?[Ld.shoulder[0]*r*(1+(u-1)*.8),Ld.shoulder[1]*r,Ld.shoulder[2]*r]:a?[.249*r,.5*r,0]:e.species===`hornbill`?[Wg[0]*r,Wg[1]*r,Wg[2]*r]:e.species===`tern`?[.15*r,.45*r,-.01*r]:[.155*r*u,.47*r,0],eyeX:(c?j_.eyeX:e.species===`hornbill`?.53:i?Ld.eyeX:e.species===`gecko`?.47:e.species===`raccoon`?.46:.45)*l*t.spacing,eyeY:t.y*l+(c?j_.eyeY*l:e.species===`moose`?.18*l:i?Ld.eyeY*l:e.species===`beaver`?.19*l:e.species===`gecko`?.2*l:e.species===`unicorn`?.12*l:a?.02*l:o?jm.eyeY*l:s?.14*l:.05*l),eyeSize:(c?j_.eyeSize:e.species===`gecko`?.3:i?Ld.eyeSize:o?jm.eyeSize:.21)*l,lift:a?.12*l:e.species===`raccoon`?.015*l:e.species===`monkey`?.07*l:0,on:i?(e,t,n=0)=>[e,d+t,xf(e/l,t/l)*l+n]:(e,t,n=0)=>[e,d+t,Math.sqrt(Math.max(0,l*l-e*e-t*t))+n],turnTo:e=>[0,Math.asin(Math.max(-1,Math.min(1,e/l))),0]}}var f0=e=>x.includes(e),p0=`#7FB2F0`,m0=`#5D8FD6`;function h0(e,t,n){let{H:r,R:i,headY:a,eyeX:o,eyeY:s,on:c,turnTo:l}=t,u={head:[],headPlain:[],armL:[],armR:[],body:[],bodyPlain:[]},d=n.species===`buffalo`&&n.sculpted;if((e===`sunhat`||e===`spare-hat`)&&n.species===`otter`){let n=Af(t,e===`sunhat`?`#FBEA9A`:`#FFC2A8`,e===`sunhat`?`#FF4F9A`:`#B9A6F5`,e===`sunhat`);u.head.push(...n.outlined),u.headPlain.push(...n.plain)}else if(e===`sunhat`||e===`spare-hat`){let t=e===`sunhat`,r=t?`#FBEA9A`:`#FFC2A8`,o=t?`#FF4F9A`:`#B9A6F5`,s=d||n.species===`pony`,c=s?0:-.16*i,l=s?1.16:1,f=a+.64*i;u.head.push(Q.cyl(1.24*i,1.28*i,.07*i,r,{at:[0,f,c+.1*i]},32),Q.torus(1.26*i,.07*i,r,{at:[0,f+.04*i,c+.1*i],rot:[Math.PI/2,0,0]}),Q.cyl(.6*i*l,.66*i*l,.26*i,r,{at:[0,f+.15*i,c]},24),Q.sphere(.6*i,r,{at:[0,f+.27*i,c],scale:[l,.42,l]},24),Q.cyl(.675*i*l,.69*i*l,.14*i,o,{at:[0,f+.1*i,c]},24));let p=[.46*i*l,f+.12*i,c+.5*i*l];if(t){for(let e of[-1,1])u.head.push(Q.sphere(.13*i,o,{at:[p[0]+e*.13*i,p[1],p[2]],rot:[0,.75,e*.5],scale:[1.2,.75,.45]}));u.head.push(Q.sphere(.06*i,o,{at:p}))}else{for(let e=0;e<5;e++){let t=e/5*Math.PI*2;u.head.push(Q.sphere(.07*i,`#FFFFFF`,{at:[p[0]+Math.cos(t)*.08*i,p[1]+Math.sin(t)*.08*i,p[2]],rot:[0,.75,0],scale:[1,1,.4]}))}u.headPlain.push(Q.sphere(.055*i,`#FFC83D`,{at:[p[0],p[1],p[2]+.02*i]}))}}if(e===`sunglasses`){let e=t.lift+.13*i,n=(t,n,r,a,o)=>{let u=l(t);for(let l of[-1,1])o.push(Q.sphere(.12*i*n,r,{at:c(t+l*.085*i*n,s+.04*i,e+a),rot:u,scale:[1,1,.3]},14));o.push(Q.cone(.19*i*n,.22*i*n,r,{at:c(t,s-.1*i*n,e+a),rot:[0,u[1],Math.PI],scale:[1,1,.3]},14))};for(let t of[-1,1]){let r=t*o;n(r,1.38,`#FF4F9A`,0,u.head),n(r,1.05,`#5A3F66`,.041*i,u.head),u.headPlain.push(Q.sphere(.05*i,`#FFFFFF`,{at:c(r-t*.07*i,s+.08*i,e+.083*i),rot:l(r),scale:[1,.7,.3]})),u.headPlain.push(Q.sphere(.022*i,`#FFFFFF`,{at:c(r+t*.05*i,s-.04*i,e+.083*i),rot:l(r),scale:[1,1,.3]}))}u.head.push(Q.capsule(.035*i,o*2-.5*i,`#FF4F9A`,{at:c(0,s+.07*i,e+.02*i),rot:[0,0,Math.PI/2]}))}if(e===`scrubs`){u.body.push(Q.capsule(.172*r,.06*r,p0,{at:[0,.37*r,0]})),u.body.push(Q.cyl(.168*r,.248*r,.18*r,p0,{at:[0,.232*r,0]},20));for(let e of[-1,1])u.body.push(Q.capsule(.078*r,.05*r,m0,{at:[e*.085*r,.115*r,0]}));u.body.push(Q.rbox(.07*r,.06*r,.012*r,.008*r,m0,{at:[.075*r,.42*r,.165*r],rot:[0,.4,0]})),u.body.push(Q.cyl(.008*r,.008*r,.06*r,`#FF4F9A`,{at:[.06*r,.46*r,.168*r],rot:[0,0,.15]}));for(let e of[-1,1])u.bodyPlain.push(Q.box(.012*r,.08*r,.01*r,`#FFFFFF`,{at:[e*.022*r,.505*r,.152*r],rot:[-.35,0,e*.5]}));for(let[e,t]of[[`armL`,-1],[`armR`,1]])u[e].push(Q.sphere(.074*r,p0,{at:[t*.006*r,-.02*r,0]}))}if(e===`scrub-cap`){let e=-.12*i;u.head.push(Q.sphere(+i,p0,{at:[0,a+.4*i,e],scale:[1.07,.7,1.05]},24)),u.head.push(Q.torus(.98*i,.07*i,m0,{at:[0,a+.42*i,e],rot:[Math.PI/2+.12,0,0],scale:[1.08,1.05,1]}));for(let[e,t]of[[-.5,.86],[.1,1.02],[.6,.82],[-.15,.7]])u.headPlain.push(Q.sphere(.07*i,`#FF8FB8`,{at:c(e*i,(t-.45)*i+.4*i,.08*i),scale:[1,1,.4]}))}if(e===`apron`){let e=n.chub??1,t=n.species===`pony`,i=d||t?.006+.15*(e-1):0;u.body.push(Q.rbox(.2*r,.15*r,.03*r,.03*r,`#FF8FB8`,{at:[0,.4*r,(.15+i)*r],rot:[-.12,0,0]})),u.body.push(Q.cyl((d?.2+.036*(e-1):.2)*r,.26*r,.2*r,`#FF8FB8`,{at:[0,.22*r,(d?-.006:.012)*r],scale:[1,1,d?1:.9]},20)),u.body.push(Q.torus((d?.198:.19)*r,.016*r,`#FFFFFF`,{at:[0,.32*r,0],rot:[Math.PI/2,0,0]}));for(let e of[-1,1])u.body.push(Q.capsule(.012*r,.1*r,`#FFFFFF`,{at:[e*.075*r,.5*r,(.1+i)*r],rot:[-.6,0,-e*.5]}));if(u.bodyPlain.push(Q.rbox(.09*r,.06*r,.012*r,.012*r,`#FFFFFF`,{at:[0,.2*r,(d?.239:.235)*r],rot:[-.3,0,0]})),t)for(let e of[...u.body,...u.bodyPlain])e.scale(.88,.89,.94).translate(0,.058*r,0)}if(e===`smock`){u.body.push(Q.capsule(.175*r,.06*r,`#C9B5F7`,{at:[0,.37*r,0]})),u.body.push(Q.cyl(.17*r,.25*r,.2*r,`#C9B5F7`,{at:[0,.225*r,0]},20)),u.bodyPlain.push(...[.44,.36,.28].map(e=>Q.sphere(.014*r,`#FFFFFF`,{at:[.07*r,e*r,.17*r]}))),u.body.push(Q.rbox(.07*r,.06*r,.012*r,.008*r,`#B39CEB`,{at:[-.075*r,.42*r,.165*r],rot:[0,-.4,0]})),u.body.push(Q.box(.05*r,.03*r,.008*r,`#FF8FB8`,{at:[-.075*r,.465*r,.168*r],rot:[0,-.4,0]}));for(let[e,t]of[[`armL`,-1],[`armR`,1]])u[e].push(Q.sphere(.074*r,`#C9B5F7`,{at:[t*.006*r,-.02*r,0]}))}if(e===`chef-hat`){let e=-.32*i;u.head.push(Q.cyl(.62*i,.66*i,.4*i,`#FFFFFF`,{at:[0,a+.98*i,e],rot:[-.25,0,0]},24));for(let[t,n]of[[0,0],[-.32,-.1],[.32,-.1],[0,-.3],[-.18,.2],[.18,.2]])u.head.push(Q.sphere(.4*i,`#FFFFFF`,{at:[t*i,a+1.32*i,e+(n-.12)*i]},16));u.head.push(Q.torus(.65*i,.06*i,`#FFD6E6`,{at:[0,a+.8*i,e+.04*i],rot:[Math.PI/2-.25,0,0]}))}if(e===`gloves`){let e=n.species===`unicorn`?`#FF4F9A`:`#E8403F`;for(let[t,i]of[[`armL`,-1],[`armR`,1]])n.species===`monkey`?(u[t].push(Q.sphere(.086*r,e,{at:[i*.07*r,-.154*r,.036*r],scale:[1,1.08,1.12]})),u[t].push(Q.sphere(.034*r,e,{at:[i*.018*r,-.14*r,.091*r],scale:[.9,1.4,.9]})),u[t].push(Q.cyl(.068*r,.071*r,.033*r,l0,{at:[i*.044*r,-.096*r,.015*r],rot:[-.21,0,i*zf],order:`ZYX`}))):(u[t].push(Q.sphere(.082*r,e,{at:[i*.054*r,-.158*r,.012*r],scale:[1,1.08,1.12]})),u[t].push(Q.sphere(.034*r,e,{at:[i*.012*r,-.15*r,.06*r],scale:[.9,1.4,.9]})),u[t].push(Q.cyl(.058*r,.062*r,.04*r,`#FFFFFF`,{at:[i*.036*r,-.098*r,.004*r],rot:[0,0,i*.35]})))}if(e===`mongkhon`&&(u.head.push(Q.torus(.985*i,.085*i,`#E8403F`,{at:[0,a+.3*i,-.02*i],rot:[Math.PI/2-.2,0,0],scale:[1.04,1,1]})),u.head.push(Q.capsule(.07*i,.4*i,`#E8403F`,{at:[.08*i,a+.02*i,-1.08*i],rot:[-.55,0,.25]})),u.headPlain.push(Q.sphere(.07*i,`#FFC83D`,{at:c(0,.48*i,.07*i)}))),e===`floaties`)for(let[e,t,n]of[[`armL`,-1,`#FF7FA8`],[`armR`,1,`#FF9F45`]]){let i=.058*r,a=.038*r,o=[t*Math.sin(.35),-Math.cos(.35),0],s=[t*.026*r,-.072*r,0],c=e=>[s[0]-o[0]*e,s[1]-o[1]*e,s[2]],l=[Math.PI/2,t*.35,0];u[e].push(Q.torus(i,a,n,{at:s,rot:l})),u[e].push(Q.torus(i+a*.5,a*.32,`#FFF7F0`,{at:c(a*.82),rot:l})),u[e].push(Q.cyl(.012*r,.012*r,.03*r,`#FFF7F0`,{at:[s[0]+t*(i+a*.9),s[1],s[2]+.01*r],rot:[0,0,t*(Math.PI/2-.35)]}))}return u}function g0(e,t,n,r=d0(e)){let i=h0(t,r,e),a=(e,t)=>e.length||t.length?ml(e,t,n):null;return{head:a(i.head,i.headPlain),armL:a(i.armL,[]),armR:a(i.armR,[]),body:a(i.body,i.bodyPlain)}}var _0=class{goal=0;k=0;update(e,t,n){this.k+=(this.goal-this.k)*(1-Math.exp(-t*4));let r=this.k;e.mane&&(e.mane.rotation.x=r*(.62+Math.sin(n*13)*.08+Math.sin(n*5.3)*.06),e.mane.rotation.z=r*Math.sin(n*9.1)*.05,e.tail&&(e.tail.rotation.x=r*(.75+Math.sin(n*11+1)*.12),e.tail.rotation.y=r*Math.sin(n*7)*.12))}},v0=e=>.135*e.height;function y0(e,t=.6){let n=v0(e);e.body.rotation.x=-t,e.body.position.set(0,n*(1-Math.cos(t)),n*Math.sin(t)),e.head.rotation.x=t*.8,e.tail&&(e.tail.visible=t===0)}function b0(e,t){let n=uu({lashes:!!e.lashes,...eu(e)},e.species),r=d0(e,n),{H:i,R:a,headY:o,shoulder:s,eyeX:c,eyeY:l,eyeSize:u,lift:d,on:f,turnTo:p}=r,m=e.species===`sea-otter`,h=m||e.species===`otter`,g=e.species===`penguin`,_=e.species===`pelican`,v=e.species===`hornbill`||e.species===`tern`||e.species===`hen`,y=e.species===`tern`,b=e.species===`gecko`&&!!e.sculpted,x=e.species===`polarbear`,S=Tg(e),C=!!e.extras?.some(e=>e===`cap`||e===`officer-cap`||e===`sunhat`||e===`spare-hat`||e===`chef-hat`||e===`scrub-cap`),w=e.species===`tortoise`&&!!e.sculpted,T=[],E=[],D=[],O=[],k=n.style===`round`?n:null,A=[],j=[],M,N=[0,0,0],P=[],I=[],L={rest:[0,0],talk:[.28,.5]},R=[],ee=[],ne=null,re=[],ie=null,ae={L:[],R:[]},z={L:[],R:[]},B=[],oe=[],V=[0,0,0],se=null,ce=[],le=[],de=e.chub??1,H=[de,1,1+(de-1)*.8],pe=.52*i,he=S?.leg,U=S?.clothes;if(S){let t=S.body(e,H);T.push(...t.outlined),E.push(...t.plain??[]),B.push(...t.tail??[]),t.tailRoot&&(V=t.tailRoot)}else if(g||y)T.push(...Gf(e));else if(_){let t=Km(e);T.push(...t.main),E.push(...t.plain)}else if(e.species===`hornbill`){let t=$g(e);T.push(...t.main),E.push(...t.plain)}else if(h){let t=af(e,H);T.push(...t.outlined),E.push(...t.plain)}else if(b){let t=m1(e);T.push(...t.outlined),E.push(...t.plain)}else if(w){let t=$1(e);T.push(...t.outlined),E.push(...t.plain)}else if(he=Cp.leg,U=Sp(e.species),T.push(...Cp.body(e,H).outlined),e.species===`beaver`&&!e.outfit&&E.push(gp(i,H,e.light,.314,.1,.111)),e.species===`raccoon`&&!e.outfit&&E.push(gp(i,H,e.light,.33,.098,.15)),e.species===`buffalo`&&!e.outfit&&E.push(gp(i,H,e.light,.27,.11,.121)),e.species===`tortoise`){let t=.21*i*de,n=[0,.355*i,-.07*i*H[2]],r=[1.04,1.06,.92];T.push(Q.sphere(t,e.dark,{at:n,scale:r},28));let a=e.ear??e.light,o=(o,s,c,l=0)=>{let u=new F(o,s,-Math.sqrt(Math.max(.02,1-o*o-s*s))).normalize(),d=new F(u.x/r[0],u.y/r[1],u.z/r[2]).normalize(),f=new fe().setFromUnitVectors(new F(0,1,0),d).multiply(new fe().setFromAxisAngle(new F(0,1,0),l)),p=new me().setFromQuaternion(f),m=[n[0]+u.x*t*r[0],n[1]+u.y*t*r[1],n[2]+u.z*t*r[2]];E.push(Q.cyl(c*i*de,c*i*de*1.08,.03*i,a,{at:m,rot:[p.x,p.y,p.z]},6)),E.push(Q.cyl(c*i*de*.5,c*i*de*.55,.034*i,e.light,{at:m,rot:[p.x,p.y,p.z]},6))};o(0,.62,.062,Math.PI/6),o(0,.12,.074,Math.PI/6),o(0,-.42,.062,Math.PI/6);for(let e of[-1,1])o(e*.62,.38,.062),o(e*.62,-.2,.062);let s=t*.97;T.push(Q.torus(s,.022*i,e.light,{at:[0,n[1],-.005*i],scale:[r[0],r[1],1]}));for(let e=0;e<18;e++){let t=e/18*Math.PI*2;E.push(Q.sphere(.03*i*de,a,{at:[Math.cos(t)*s*r[0]*1.03,n[1]+Math.sin(t)*s*r[1]*1.03,-.025*i],rot:[0,0,t],scale:[.7,1,.75]},12))}if(!e.outfit){T.push(Q.sphere(.13*i,e.light,{at:[0,.31*i,.1*i*H[2]],scale:[1.05*de,1.25,.55]}));for(let t of[.05,-.05]){let n=Math.sqrt(1-(t/.1625)**2)*.13*i;E.push(Q.torus(n,.005*i,e.ear??e.dark,{at:[0,(.31+t)*i,.1*i*H[2]],rot:[Math.PI/2,0,0],scale:[1.05*de*1.01,.55*1.04,1]}))}}}let W=e.outfit,ge=U?.tailored&&W?{torso:[],torsoPlain:[],arm:{L:[],R:[]}}:{torso:T,torsoPlain:E,arm:ae},_e=!!W&&!!U?.fitted?.includes(W.kind);if(W&&!U?.top&&!g&&!_&&!h&&!b&&e.species!==`hornbill`){let{torso:e,torsoPlain:t}=ge,n=W.kind===`shirt`;if(_e?e.push(Uf(W.color,i,H)):e.push(Q.capsule(.163*i,(n?.1:.06)*i,W.color,{at:[0,(n?.35:.37)*i,0],scale:H})),U?.skirt&&(W.skirt||W.kind===`dress`)?e.push(...U.skirt(W.skirt?.color??W.color,i,H,W.skirt?.band)):W.kind===`dress`&&e.push(u0(.15*i,.235*i,.17*i,W.color,{at:[0,.235*i,0],scale:H})),W.shorts&&e.push(u0(.16*i,.168*i,.09*i,W.shorts,{at:[0,.205*i,0],scale:H})),W.kind===`polo`){for(let t of[-1,1])e.push(Q.box(.08*i,.012*i,.06*i,W.color,{at:[t*.045*i,.535*i,.1*i],rot:[.5,0,t*-.4]}));t.push(...[.47,.42].map(e=>Q.sphere(.009*i,l0,{at:[0,e*i,(_e?Hf(e):.162)*i*H[2]]})))}if(W.kind===`blouse`&&W.lace){for(let n=0;n<11;n++){let r=-1.5+n/10*3,a=[Math.sin(r)*.9,.44,Math.cos(r)*.9],o=[Math.sin(r)*.152*i*H[0],(.476+Math.abs(r)*.024)*i,Math.cos(r)*.152*i*H[2]];e.push(Q.sphere(.031*i,W.lace,{at:o,rot:[-.5,r,0],scale:[1,.9,.38]},14)),t.push(Q.sphere(.012*i,`#FFD9E6`,{at:[o[0]+a[0]*.009*i,o[1]+a[1]*.009*i,o[2]+a[2]*.009*i],rot:[-.5,r,0],scale:[1,.9,.5]},10))}t.push(...[-.09,-.06,-.03,0,.03,.06,.09].map(e=>Q.capsule(.004*i,.11*i,`#EBD3DE`,{at:[e*i,.385*i,Math.sqrt(.1645**2-e*e)*i*H[2]],rot:[0,Math.asin(e/.1645),0]}))),e.push(u0(.16*i,.184*i,.07*i,W.color,{at:[0,.283*i,0],scale:H})),e.push(Q.torus(.183*i,.008*i,W.lace,{at:[0,.25*i,0],rot:[Math.PI/2,0,0],scale:[H[0],H[2],1]}))}else if(W.kind===`blouse`&&U?.blouse)t.push(...U.blouse.trim(i,H));else if(W.kind===`blouse`){e.push(Q.torus((_e?.1:.075)*i,.016*i,`#FFFFFF`,{at:[0,.525*i,(_e?.02:.04)*i*H[2]],rot:[Math.PI/2-(_e?.2:.35),0,0]}));for(let e of[.46,.4]){let n=_e?Hf(e):w?Math.sqrt(.163**2-(e-.4)**2):.163;t.push(Q.sphere(.009*i,`#FFE7A8`,{at:[0,e*i,n*i*H[2]]}))}}if(W.kind===`shirt`&&W.print){for(let t of[-1,1])e.push(Q.box(.085*i,.012*i,.07*i,W.color,{at:[t*.05*i,.53*i,.1*i],rot:[.55,0,t*-.45]}));t.push(...[.44,.37,.3].map(e=>Q.sphere(.009*i,l0,{at:[0,e*i,(_e?Hf(e):.165)*i*H[2]]}))),[[-.6,.47],[.62,.46],[-.2,.38],[.3,.33],[1.05,.38],[-1.1,.36],[-.55,.28],[.75,.26],[1.6,.46],[-1.7,.44],[2.3,.36],[-2.4,.33],[3.1,.42],[2.8,.27],[-2.9,.26]].forEach(([e,n],r)=>{let a=(_e?Hf(n):.165)*i;x0(t,[Math.sin(e)*a*H[0],n*i,Math.cos(e)*a*H[2]],[0,e,0],.032*i,W.print[r%W.print.length],r)})}else if(U?.tailored&&W.kind===`shirt`){for(let[e,n]of[[.453,.151],[.38,.162],[.307,.166]])t.push(Q.sphere(.011*i,`#E8B85C`,{at:[0,e*i,n*i*H[2]]}));e.push(Q.rbox(.054*i,.052*i,.012*i,.006*i,W.color,{at:[.07*i*de,.417*i,.144*i*H[2]],rot:[-.16,.45,0]}))}else W.kind===`shirt`&&(t.push(...[.47,.4,.33,.26].map(e=>Q.sphere(.011*i,`#E8B85C`,{at:[0,e*i,.164*i*H[2]]}))),e.push(Q.box(.06*i,.06*i,.01*i,W.color,{at:[.07*i,.44*i,.15*i],rot:[0,.45,0]})))}for(let[t,n]of[[`L`,-1],[`R`,1]]){let r=ae[t];if(g||y)r.push(...Kf(e,n));else if(_)r.push(...qm(e,n));else if(e.species===`hornbill`)r.push(...n_(e,n));else if(h)r.push(...of(e,n));else if(b){let i=g1(e,n);r.push(...i.outlined),z[t].push(...i.plain)}else if(w){let a=t0(e,n);r.push(...a.outlined),z[t].push(...a.plain),W&&r.push(Q.sphere(.068*i,W.color,{at:[n*.004*i,-.015*i,0]})),W?.lace&&r.push(Q.torus(.054*i,.01*i,W.lace,{at:[n*.021*i,-.062*i,0],rot:[Math.PI/2,n*.35,0]})),W?.print&&x0(r,[n*.035*i,-.01*i,.058*i],[0,n*.55,0],.024*i,W.print[+(t===`L`)],0)}else if(U?.top)r.push(...S.arm(e,n).outlined);else{let a=(S??Cp).arm(e,n);r.push(...a.outlined),z[t].push(...a.plain??[]);let o=ge.arm[t];W?.kind===`blouse`&&U?.blouse&&!W.lace?o.push(U.blouse.sleeve(W.color,i,n)):_e?o.push(Wf(W.color,i,n)):W&&o.push(Q.sphere(.068*i,W.color,{at:[n*.004*i,-.015*i,0]})),W?.lace&&o.push(_e?Q.torus(.071*i,.007*i,W.lace,{at:[n*.035*i,-.076*i,.01*i],rot:[Math.PI/2-.09,0,n*zf],order:`ZYX`}):Q.torus(.054*i,.01*i,W.lace,{at:[n*.021*i,-.062*i,0],rot:[Math.PI/2,n*.35,0]})),W?.print&&x0(o,[n*.035*i,-.01*i,.058*i],[0,n*.55,0],.024*i,W.print[+(t===`L`)],0)}}for(let t of[-1,1]){let n=t*c,r=.27*a;if(e.extras?.includes(`lids`))for(let e of[-1,1])O.push(Q.capsule(.011*a,.08*a,i0,{at:f(n+t*r,l+e*.055*a,d+.005*a),rot:[0,p(n+t*r)[1],t*(Math.PI/2+e*.55)]}));let i=e.species===`unicorn`?-.08*a:-.2*a;S||h||_||e.species===`hornbill`||e.species===`raccoon`||e.sculpted||e.blush===!1||O.push(Q.sphere(.12*a,e.species===`moose`?`#B77865`:a0,{at:f(t*.58*a,i,d*.6-.02*a),rot:p(t*.58*a),scale:[1.25,.65,.3]}))}let ve=(e,t)=>t===void 0?f(0,e,.005*a):[0,o+e,t],ye=!1,be=t=>{ye=e.smile!==`teeth`,N=t,e.smile===`teeth`?(A.push(Q.sphere(.2*a,o0,{at:[0,-.02*a,-.1*a],scale:[1.2,.6,.7]},20)),A.push(Q.sphere(.17*a,l0,{at:[0,.035*a,-.07*a],scale:[1.2,.3,.7]},20)),A.push(Q.sphere(.08*a,s0,{at:[0,-.08*a,-.03*a],scale:[1.6,.5,.8]}))):e.open?(A.push(Q.sphere(.2*a,o0,{scale:[1.15,.72,.35]})),A.push(Q.sphere(.1*a,s0,{at:[0,-.07*a,.03*a],scale:[1.3,.6,.5]}))):A.push(Q.torus(.075*a,.017*a,o0,{rot:[0,0,Math.PI]},Math.PI))};if(S){let t=S.head(e,r,{eye:n,hatted:C});D.push(...t.outlined),O.push(...t.plain??[]),j.push(...t.mane??[]),M=t.eyesOn,t.smile===`rig`?be(t.mouth):(N=t.mouth,A.push(...t.rest??[]),ye=!!t.expressive);let i=S.tail?.(e);i&&(V=i.root,B.push(...i.parts))}else switch(e.species){case`unicorn`:{let t=e.mane??[e.fur],n=e=>t[e%t.length];D.push(Q.sphere(a,e.fur,{at:[0,o,0]},26)),D.push(Q.sphere(.52*a,e.light,{at:[0,o-.36*a,.6*a],scale:[1.05,.66,.6]})),O.push(...[-1,1].map(e=>Q.sphere(.032*a,i0,{at:[e*.16*a,o-.27*a,.91*a],scale:[1,.7,.6]}))),be(ve(-.47*a,.86*a));for(let t of[-1,1])D.push(Q.cone(.24*a,.7*a,e.fur,{at:[t*.62*a,o+.92*a,0*a],rot:[-.1,0,-t*.42]})),O.push(Q.cone(.13*a,.44*a,e.ear??e.light,{at:[t*.6*a,o+.87*a,.1*a],rot:[-.1,0,-t*.42]}));D.push(Q.cone(.15*a,.78*a,`#FFC83D`,{at:[0,o+1.12*a,.25*a],rot:[.28,0,0]})),O.push(...[0,1,2].map(e=>Q.torus(.12*a-e*.03*a,.022*a,`#E8A92A`,{at:[0,o+(.86+e*.17)*a,(.18+e*.05)*a],rot:[Math.PI/2+.28,0,0]}))),D.push(Q.sphere(.88*a,n(0),{at:[0,o+.42*a,-.12*a],scale:[1.05,.62,1]})),D.push(Q.sphere(.32*a,n(0),{at:[-.32*a,o+.62*a,.62*a]}),Q.sphere(.27*a,n(1),{at:[.02*a,o+.72*a,.6*a]}));let r=e.hair===`short`?2:e.hair===`long`?5:3,s=e.hair===`short`?0:e.hair===`long`?5:2;for(let e=0;e<r;e++)j.push(Q.sphere((.42-e*.03)*a,n(e+1),{at:[.05*a*(e%2),o+(.15-e*.36)*a,-.82*a+e*.04*a]}));for(let e of[-1,1])for(let t=0;t<s;t++)j.push(Q.sphere((.34-t*.02)*a,n(t+(e<0?2:3)),{at:[e*(.86+t*.03)*a,o+(.05-t*.34)*a,(-.2-t*.04)*a]}));[[.27,-.16,.07],[.23,-.23,.075],[.17,-.29,.075],[.11,-.31,.068],[.06,-.27,.058]].forEach(([e,t,r],a)=>B.push(Q.sphere(r*i,n(a),{at:[0,e*i,t*i]})));break}case`panda`:D.push(Q.sphere(a,e.fur,{at:[0,o,0]},26));for(let t of[-1,1])D.push(Q.sphere(.27*a,e.dark,{at:[t*.7*a,o+.7*a,-.12*a]})),O.push(Q.sphere(.15*a,e.ear??`#FFB3C7`,{at:[t*.68*a,o+.68*a,.08*a],scale:[1,1,.4]})),k?D.push(Q.sphere(u*Nl.scale*k.height*1.42*k.patch,e.dark,{at:f(t*(c+.02*a),l+.005*a,-.07*a),rot:[0,Math.asin(t*c/a),t*.5],scale:[.92,1.12,.36]})):D.push(Q.sphere(.3*a,`#62566A`,{at:f(t*c,l-.03*a,-.12*a),rot:[0,Math.asin(t*c/a),t*.45],scale:[.85,1.12,.4]}));D.push(Q.sphere(.42*a,e.light,{at:[0,o-.33*a,.62*a],scale:[1.1,.72,.7]})),D.push(Q.sphere(.1*a,e.dark,{at:[0,o-.17*a,.96*a],scale:[1.3,.8,.8]})),be(ve(-.47*a,.86*a)),D.push(Q.sphere(.16*a,e.fur,{at:[.05*a,o+.96*a,.1*a],scale:[1.4,.7,1]}));break;case`elephant`:D.push(Q.sphere(a,e.fur,{at:[0,o,0],scale:[1.08,1,1]},26));for(let t of[-1,1])D.push(Q.sphere(.62*a,e.fur,{at:[t*1.02*a,o+.08*a,-.12*a],rot:[0,t*.45,-t*.15],scale:[1,1.12,.26]})),O.push(Q.sphere(.46*a,e.ear??e.dark,{at:[t*1.07*a,o+.06*a,-.03*a],rot:[0,t*.45,-t*.15],scale:[1,1.1,.2]}));for(let[t,n,r]of[[-.15,.88,.24],[-.32,.98,.21],[-.48,1.05,.19],[-.62,1.14,.17],[-.7,1.27,.155],[-.7,1.4,.145],[-.62,1.5,.14]])D.push(Q.sphere(r*a,e.fur,{at:[0,o+t*a,n*a]}));O.push(Q.torus(.09*a,.035*a,e.dark,{at:[0,o-.55*a,1.56*a],rot:[-.9,0,0]})),N=f(0,-.36*a,.01*a),A.push(Q.torus(.24*a,.022*a,o0,{rot:[0,0,Math.PI]},Math.PI)),D.push(...[-.14,.04,.2].map((t,n)=>Q.sphere((.15-n*.02)*a,e.dark,{at:[t*a,o+(.95-n*.04)*a,.15*a],scale:[.8,1.2,.8]}))),B.push(Q.capsule(.018*i,.12*i,e.fur,{at:[0,.2*i,-.19*i*H[2]],rot:[.5,0,0]})),B.push(Q.sphere(.035*i,e.dark,{at:[0,.13*i,-.24*i*H[2]],scale:[1,1.4,1]})),V=[0,.26*i,-.17*i*H[2]];break;case`monkey`:{D.push(Q.sphere(a,e.fur,{at:[0,o,0]},26));let t=k?.53*a:.46*a;for(let n of[-1,1])D.push(Q.sphere(t,e.light,{at:[n*(k?.31:.3)*a,o+.07*a,.6*a],scale:[1,1.08,.78]}));k&&D.push(Q.sphere(.28*a,e.light,{at:[0,o-.08*a,.9*a],scale:[1.3,1,.5]})),k&&D.push(Q.sphere(.2*a,e.light,{at:[0,o+.2*a,.92*a],scale:[1.5,1,.4]})),D.push(Q.sphere(.52*a,e.light,{at:[0,o-.36*a,.62*a],scale:[1.25,.8,.8]})),O.push(...[-1,1].map(e=>Q.sphere(.04*a,i0,{at:[e*.1*a,o-.2*a,1.03*a],scale:[1,.75,.6]}))),be(ve(-.52*a,+a));for(let t of[-1,1])D.push(Q.sphere(.36*a,e.fur,{at:[t*1.02*a,o-.02*a,-.02*a],scale:[.36,1,1]})),O.push(Q.sphere(.24*a,e.ear??e.light,{at:[t*1.09*a,o-.02*a,.02*a],scale:[.3,1,1]}));D.push(Q.cone(.13*a,.36*a,e.fur,{at:[.05*a,o+1.02*a,.12*a],rot:[.2,0,-.5]})),V=[0,.2*i,-.15*i*H[2]];let n=[[.2,-.13,.034],[.17,-.22,.032],[.16,-.3,.03],[.2,-.37,.029],[.28,-.41,.028],[.37,-.4,.027],[.43,-.35,.026],[.44,-.29,.026],[.4,-.26,.026]];for(let t=0;t<n.length-1;t++){let[r,a,o]=n[t],[s,c]=n[t+1],l=Math.hypot(s-r,c-a)*i;B.push(Q.capsule(o*i,l,e.fur,{at:[0,(r+s)/2*i,(a+c)/2*i],rot:[Math.atan2(c-a,s-r),0,0]}))}break}case`buffalo`:{let t=m_(e,r);if(D.push(...t.main),O.push(...t.plain),be(t.mouth),e.hairdo||D.push(...[-.15,.12].map(e=>Q.sphere(.25*a,`#7A86B0`,{at:[e*a,o+.82*a,.3*a],scale:[1.2,.7,1]}))),e.extras?.includes(`pigtails`))for(let e of[-1,1])D.push(Q.capsule(.16*a,.5*a,`#7A86B0`,{at:[e*1.12*a,o-.52*a,-.02*a],rot:[0,0,e*.45]})),D.push(Q.sphere(.13*a,`#7A86B0`,{at:[e*1.36*a,o-.98*a,.02*a]})),D.push(Q.cone(.13*a,.26*a,`#FF6FAE`,{at:[e*1.12*a,o-.2*a,.04*a],rot:[0,0,e*Math.PI/2]})),D.push(Q.cone(.13*a,.26*a,`#FF6FAE`,{at:[e*.9*a,o-.2*a,.04*a],rot:[0,0,-e*Math.PI/2]}));B.push(Q.capsule(.02*i,.14*i,e.fur,{at:[0,.18*i,-.19*i],rot:[.6,0,0]})),V=[0,.26*i,-.15*i],B.push(Q.sphere(.04*i,e.dark,{at:[0,.1*i,-.25*i],scale:[1,1.3,1]}));break}case`penguin`:{let t=e.cap??e.fur;if(D.push(Q.sphere(a,t,{at:[0,o,0]},26)),e.ear)for(let t of[-1,1])D.push(Q.sphere(.3*a,e.ear,{at:[t*.8*a,o-.3*a,.22*a],rot:[0,t*.6,t*-.3],scale:[.55,1.15,.9]}));let n=e.extras?.includes(`eye-ring`)?t:e.light;for(let e of[-1,1])D.push(Q.sphere(.62*a,n,{at:[e*.28*a,o-.16*a,.48*a],scale:[1,1.02,.95]}));if(e.extras?.includes(`eye-ring`)){let e=(c/a-.28)/.62,t=(l/a+.16)/.6324,n=Math.sqrt(Math.max(0,1-e*e-t*t)),r=(.48+.589*n-.043)*a;for(let i of[-1,1])O.push(Q.sphere(u*1.12,l0,{at:[i*c,o+l,r],rot:[-Math.atan2(t,n),i*Math.atan2(e,n),0],scale:[.95,1.03,.26]},28))}N=[0,o-(e.open?.25:.33)*a,(e.open?1.08:1.04)*a],e.open?(D.push(Q.cone(.2*a,.4*a,e.dark,{at:[0,o-.14*a,1.13*a],rot:[Math.PI/2,0,0],scale:[1.5,1,.65]})),D.push(Q.cone(.14*a,.26*a,e.dark,{at:[0,o-.33*a,1.06*a],rot:[Math.PI/2+.4,0,0],scale:[1.4,1,.6]})),A.push(Q.sphere(.11*a,o0,{scale:[1.5,.6,.5]}))):D.push(Q.cone(.18*a,.36*a,e.dark,{at:[0,o-.2*a,1.12*a],rot:[Math.PI/2,0,0],scale:[1.45,1,.65]})),e.extras?.includes(`tuft`)&&D.push(...[-.15,.05,.24].map((e,n)=>Q.sphere(.17*a,t,{at:[e*a,o+(1+n%2*.1)*a,0],rot:[0,0,-e*2.5],scale:[.7,1.5,.7]}))),e.extras?.includes(`tuft`)||D.push(Q.sphere(.18*a,t,{at:[.05*a,o+.93*a,.1*a],scale:[1.3,.6,1]}));break}case`tortoise`:{if(w){let t=J1(e,r);D.push(...t.outlined),O.push(...t.plain),N=t.mouth,A.push(t.smile),ye=!0,V=[n0[0]*i,n0[1]*i,n0[2]*i*H[2]],B.push(r0(e,V));break}D.push(Q.sphere(a,e.fur,{at:[0,o,0],scale:[1,.96,1.04]},26)),D.push(Q.sphere(.5*a,e.light,{at:[0,o-.36*a,.6*a],scale:[1.2,.68,.72]})),O.push(...[-1,1].map(e=>Q.sphere(.035*a,i0,{at:[e*.13*a,o-.17*a,1.02*a],scale:[1,.8,.6]})));let t=new X(e.fur).multiplyScalar(.82).getStyle();if(!e.hairdo&&!e.extras?.includes(`bun`))for(let[e,n,r,i]of[[0,.8,.6,.2],[-.4,.62,.68,.14],[.4,.62,.68,.14],[0,.5,.86,.11],[0,.72,-.7,.2],[-.5,.4,-.76,.15],[.5,.4,-.76,.15],[-.75,.62,0,.14],[.75,.62,0,.14]]){let s=new F(e,n,r).normalize(),c=new me().setFromQuaternion(new fe().setFromUnitVectors(new F(0,0,1),s));O.push(Q.sphere(i*a,t,{at:[s.x*a*.99,o+s.y*a*.95,s.z*a*1.03],rot:[c.x,c.y,c.z],scale:[1.15,.9,.22]},14))}be(ve(-.44*a,.92*a)),V=[0,.16*i,-.2*i*H[2]],B.push(Q.sphere(.034*i,e.fur,{at:[0,.15*i,-.225*i*H[2]],rot:[-.6,0,0],scale:[.8,.8,1.7]},12));break}case`polarbear`:D.push(Q.sphere(a,e.fur,{at:[0,o,0],scale:[1.08,.98,1]},26));for(let t of[-1,1])D.push(Q.sphere(.25*a,e.fur,{at:[t*.78*a,o+.6*a,-.06*a],scale:[1,1,.7]})),O.push(Q.sphere(.14*a,e.ear??e.light,{at:[t*.79*a,o+.59*a,.07*a],scale:[1,1,.4]})),D.push(Q.sphere(.2*a,e.fur,{at:[t*.86*a,o-.3*a,.2*a],scale:[.7,.9,.9]}));D.push(...[-.18,.04,.22].map((t,n)=>Q.sphere(.15*a,e.fur,{at:[t*a,o+(.94+n%2*.08)*a,.06*a],rot:[0,0,-t*2.2],scale:[.75,1.3,.75]}))),D.push(Q.sphere(.5*a,e.light,{at:[0,o-.3*a,.66*a],scale:[1.15,.78,.9]})),D.push(Q.sphere(.15*a,e.dark,{at:[0,o-.13*a,1.08*a],scale:[1.35,.95,.8]})),be(ve(-.52*a,+a)),V=[0,.2*i,-.15*i*H[2]],B.push(Q.sphere(.05*i,e.fur,{at:[0,.2*i,-.17*i*H[2]]}));break;case`tern`:D.push(Q.sphere(a,e.light,{at:[0,o,0]},26)),D.push(Q.sphere(1.05*a,e.cap??i0,{at:[0,o+.12*a,-.24*a],rot:[-.75,0,0],scale:[1.03,.8,1]},26)),D.push(Q.cone(.2*a,.75*a,e.dark,{at:[0,o-.16*a,1.22*a],rot:[Math.PI/2+.15,0,0],scale:[1,1,.8]})),N=[0,o-.36*a,.92*a],V=[0,.27*i,-.15*i],B.push(Q.sphere(.07*i,e.fur,{at:[0,.25*i,-.18*i],scale:[1,.7,1.2]}));for(let t of[-1,1])B.push(Q.cone(.035*i,.3*i,e.light,{at:[t*.045*i,.17*i,-.3*i],rot:[-(Math.PI/2+.6),t*.3,0]}));break;case`beaver`:{let t=Q.sphere(1,e.fur,{},48),n=t.attributes.position,r=t.attributes.normal,s=new F;for(let e=0;e<n.count;e++){let t=n.getX(e),i=n.getY(e),a=n.getZ(e),o=Math.exp(-((i+.36)**2)/.18),c=1+.17*o-.04*i,l=-.34*(i+.36)*o/.18-.04;n.setXYZ(e,t*c,i,a),s.set(t/c,i-t*t*l/c,a).normalize(),r.setXYZ(e,s.x,s.y,s.z)}D.push(t.scale(a,a,a).translate(0,o,0));for(let t of[-1,1]){let n=[t*.79*a,o+.67*a,-.04*a];D.push(Q.sphere(.21*a,e.fur,{at:n,scale:[1,1.07,.65]},26)),O.push(Q.sphere(.135*a,`#87563E`,{at:[n[0],n[1],.062*a],scale:[1,1.06,.32]},24)),O.push(Q.sphere(.26*a,e.light,{at:[t*.165*a,o-.175*a,.97*a],rot:[0,t*.23,t*.16],scale:[1.03,.85,.69]},32))}O.push(Q.sphere(.175*a,`#4D3329`,{at:[0,o-.036*a,1.115*a],scale:[1.08,.78,.74]},30)),O.push(Q.sphere(.032*a,`#D7B79C`,{at:[-.055*a,o+.018*a,1.224*a],scale:[1.45,.64,.38]})),N=[0,o-.29*a,.986*a];let c=Q.sphere(1,`#512B2A`,{},36),l=c.attributes.position;for(let e=0;e<l.count;e++){let t=l.getX(e),n=l.getY(e);l.setXYZ(e,t*.34,n*.18+t*t*.17-.095,l.getZ(e)*.085)}c.computeVertexNormals(),A.push(c.scale(a,a,a).rotateX(.4)),A.push(Q.sphere(.09*a,`#C67B71`,{at:[0,-.193*a,-.017*a],rot:[.4,0,0],scale:[1.45,.47,.34]}));for(let e of[-1,1])O.push(Q.rbox(.122*a,.176*a,.06*a,.027*a,c0,{at:[e*.064*a,o-.365*a,1.046*a],rot:[.3,e*.08,e*-.035]}));V=[0,.18*i,-.07*i*H[2]];let[u,d]=Dg(i,V,e.dark);B.push(u),oe.push(d);break}case`moose`:D.push(Q.sphere(a,e.fur,{at:[0,o,0],scale:[.94,1.04,1]},26)),D.push(Q.sphere(a,e.fur,{at:[0,o-.2*a,.71*a],rot:[.46,0,0],scale:[.48,.43,.51]},24)),D.push(Q.sphere(a,e.light,{at:[0,o-.34*a,.87*a],rot:[.2,0,0],scale:[.6,.42,.55]},40)),be(ve(-.5*a,1.392*a));for(let t of[-1,1]){O.push(Q.sphere(.085*a,e.dark,{at:[t*.255*a,o-.26*a,1.34*a],rot:[-.15,t*.52,-t*.2],scale:[.78,1.28,.36]}));let n=[0,-t*.18,-t*1.22];D.push(Q.sphere(a,e.fur,{at:[t*.93*a,o+.47*a,-.1*a],rot:n,scale:[.17,.33,.13]})),O.push(Q.sphere(a,e.ear??e.light,{at:[t*.96*a,o+.48*a,.01*a],rot:n,scale:[.1,.22,.055]})),D.push(Eg(t,a,o))}for(let[t,n]of[[-.19,.85],[0,.46],[.15,-.14]])D.push(Q.sphere(.2*a,e.fur,{at:[t*a,o+.98*a,.27*a],rot:[.6,0,n],scale:[.45,1.42,.6]}));V=[0,.24*i,-.15*i*H[2]],B.push(Q.sphere(.04*i,e.fur,{at:[0,.24*i,-.17*i*H[2]]}));break;case`raccoon`:{let t=Lg(e,r);D.push(...t.main),O.push(...t.plain),be(t.mouth),V=[0,.18*i,-.15*i*H[2]],B.push(Rg(e,V));break}case`sea-otter`:case`otter`:{let t=Cf(e,r,H,!m&&!C&&!e.extras?.includes(`bun`));D.push(...t.outlined),O.push(...t.plain),N=t.mouth,A.push(...t.smile),V=[Ld.tail[0]*i,Ld.tail[1]*i,Ld.tail[2]*i*H[2]],B.push(m?w_(e,V):sf(e,H));break}case`pelican`:{let t=Ym(e,r);D.push(...t.main),O.push(...t.plain),P.push(...t.top),I.push(...t.topPlain),R.push(...t.jaw),ee.push(...t.jawPlain),ne=t.hinge,L=t.swing,N=t.mouth,V=[0,.3*i,-.2*i],B.push(...Jm(e,V));break}case`gecko`:{if(e.sculpted){let t=v1(e,r);D.push(...t.outlined),O.push(...t.plain),P.push(...t.top),I.push(...t.topPlain),R.push(...t.jaw),ee.push(...t.jawPlain),ne=t.hinge,L=t.swing,re=t.tongue,ie=t.tongueAt,N=t.mouth,V=[j_.tail[0]*i,j_.tail[1]*i,j_.tail[2]*i],B.push(_1(e));break}D.push(Q.sphere(a,e.fur,{at:[0,o,0],scale:[1.18,.9,1.08]},26)),D.push(Q.sphere(.6*a,e.light,{at:[0,o-.45*a,.5*a],scale:[1.3,.5,.8]}));for(let t of[-1,1])D.push(Q.sphere(.3*a,e.fur,{at:f(t*c,l+.06*a,-.12*a),rot:p(t*c),scale:[1,1,.6]})),O.push(Q.sphere(.03*a,i0,{at:[t*.14*a,o-.05*a,1.06*a]}));let t=e.ear??`#FF9A3C`;for(let[e,n]of[[0,.78],[-.51,.65],[.52,.64],[-.78,.19],[.78,.14],[.1,.45]])O.push(Q.sphere(.09*a,t,{at:[e*a*1.12,o+n*a*.9,Math.sqrt(Math.max(.05,1-e*e-n*n))*a*1.05],scale:[1,1,.4]}));if(!e.outfit)for(let[e,n]of[[.9,.4],[-.9,.42],[2.4,.36],[-2.4,.3],[3.14,.42],[.5,.28],[-.4,.24]])E.push(Q.sphere(.022*i,t,{at:[Math.sin(e)*hp(n)*i*H[0],n*i,Math.cos(e)*hp(n)*i*H[2]],rot:[0,e,0],scale:[1,1,.45]}));N=f(0,-.32*a,.02*a),A.push(Q.torus(.2*a,.02*a,o0,{rot:[0,0,Math.PI]},Math.PI)),V=[0,.16*i,-.15*i*H[2]];for(let n=0;n<8;n++){let r=n/7;B.push(Q.sphere((.065-r*.04)*i,n%2?t:e.fur,{at:[Math.sin(r*2.2)*.12*i,(.1+Math.sin(r*Math.PI)*.08+r*.12)*i,(-.2-r*.32)*i*H[2]],scale:[1,.85,1.2]}))}break}case`hornbill`:{let t=c_(e,r,!!e.extras?.some(e=>e===`officer-cap`||e===`cap`));D.push(...t.main),O.push(...t.plain),P.push(...t.beakTop),I.push(...t.beakTopPlain),R.push(...t.jaw),ee.push(...t.jawPlain),ne=t.jawAt,N=t.mouth,L=e.open?{rest:[.03,.102],talk:[.07,.238]}:{rest:[0,0],talk:[.1,.34]},V=[Gg[0]*i,Gg[1]*i,Gg[2]*i],B.push(...r_(e,V));break}}let xe=M??[...D,...O];e.hairdo&&S0(e.hairdo,r,D);for(let t of e.extras??[]){if(t===`round-glasses`&&h)D.push(...Lf(r,`#5FBFA0`,c/a,l/a));else if(w&&t===`glasses`){let e=`#E8A92A`,t=.34*a,n=o+l,r=1.25*a;for(let i of[-1,1]){D.push(Q.torus(t,.025*a,e,{at:[i*c,n,r]}));let o=1.035*a-c-t;D.push(Q.capsule(.02*a,Math.hypot(o,r),e).rotateX(-Math.PI/2).rotateY(-i*Math.atan2(o,r)).translate(i*(c+t+o/2),n,r/2))}D.push(Q.capsule(.023*a,2*Math.max(0,c-t),e,{at:[0,n,r],rot:[0,0,Math.PI/2]}))}else if(t===`glasses`||t===`round-glasses`){let e=t===`glasses`?`#E8A92A`:`#5FBFA0`,n=(t===`glasses`?.2:.26)*a*(w?C1.glasses:1),r=S?.glasses??{out:.06,bridge:.08,tilt:0};for(let t of[-1,1])D.push(Q.torus(n,.03*a,e,{at:f(t*c,l,r.out*a),rot:[r.tilt,p(t*c)[1],0]}));D.push(Q.capsule(.025*a,c*2-n*2,e,{at:f(0,l+.03*a,r.bridge*a),rot:[0,0,Math.PI/2]}))}if(t===`mailbag`&&e.species===`hornbill`){let t=t_(e);T.push(...t.main),E.push(...t.plain),se=t.strap}else if(t===`mailbag`){let e=`#C98A55`;T.push(Q.torus((v||_?.185:.168*de)*i,.013*i,e,{at:[0,.37*i,0],rot:[Math.PI/2,.75,0],scale:[1,1,H[2]]})),T.push(Q.rbox(.16*i,.13*i,.07*i,.02*i,e,{at:[-.2*i*de,.22*i,.04*i],rot:[0,-.5,0]})),T.push(Q.rbox(.165*i,.06*i,.075*i,.02*i,`#A86E44`,{at:[-.2*i*de,.27*i,.045*i],rot:[0,-.5,0]})),E.push(Q.box(.09*i,.05*i,.008*i,l0,{at:[-.21*i*de,.31*i,.03*i],rot:[0,-.5,.15]})),E.push(Q.box(.022*i,.022*i,.004*i,`#FF6FAE`,{at:[-.185*i*de,.325*i,.04*i],rot:[0,-.5,.15]}))}if(t===`bun`){let e=`#F4F0F6`;if(h){let t=If(r,e);D.push(...t.outlined),O.push(...t.plain)}else w?(D.push(Q.sphere(a,e,{at:[0,o+.38*a,-.16*a],scale:[1.025,.58,.95],rot:[-.32,0,0]},40)),D.push(Q.sphere(.325*a,e,{at:[0,o+1.105*a,-.32*a]},24)),D.push(Q.capsule(.035*a,.74*a,`#FF6FAE`,{at:[0,o+1.12*a,-.32*a],rot:[0,0,-1.25]})),O.push(Q.sphere(.08*a,`#FF9CC8`,{at:[.38*a,o+1.246*a,-.32*a]}))):(D.push(Q.sphere(a,e,{at:[0,o+.4*a,-.12*a],scale:[1.08,.7,1.04]},26)),D.push(Q.sphere(.34*a,e,{at:[0,o+1.08*a,-.3*a]},18)),D.push(Q.capsule(.035*a,.62*a,`#FF6FAE`,{at:[.05*a,o+1.12*a,-.3*a],rot:[0,0,1.25]})),O.push(Q.sphere(.08*a,`#FF9CC8`,{at:[.4*a,o+1.23*a,-.3*a]})))}if(t===`pakama`){let e=.255*i,t=.166*i*de;for(let n=0;n<30;n++)T.push(Q.torus(t,.026*i,n%2?`#B9404A`:`#E0645A`,{at:[0,e,0],rot:[Math.PI/2,0,n/30*Math.PI*2],scale:[1,1,.75]},Math.PI*2/30+.004));E.push(Q.torus(t+.02*i,.005*i,`#FFE3C8`,{at:[0,e,0],rot:[Math.PI/2,0,0]}));let n=-.07*i*de,r=Math.sqrt(Math.max(0,t*t-n*n))*H[2]+.02*i;T.push(Q.sphere(.038*i,`#E0645A`,{at:[n,e,r],scale:[1.2,1,.8]}));for(let[t,a]of[.25,-.2].entries()){let o=[n+(t?.035:-.03)*i,e-.075*i,r-.005*i];T.push(Q.rbox(.05*i,.11*i,.016*i,.008*i,t?`#B9404A`:`#E0645A`,{at:o,rot:[-.12,0,a]})),E.push(Q.box(.052*i,.012*i,.004*i,`#FFE3C8`,{at:[o[0]+Math.sin(-a)*-.02*i,o[1]-.025*i,o[2]+.01*i],rot:[-.12,0,a]}))}}if(t===`moustache`)for(let e of[-1,1])D.push(Q.capsule(.08*a,.24*a,`#F4EFF4`,{at:[e*.18*a,o-.33*a,.95*a],rot:[0,0,e*1.15]}));if(t===`cap`&&h){let t=Of(e,r);D.push(...t.outlined),O.push(...t.plain)}else if(t===`cap`&&S?.cap){let t=S.cap(e,r);D.push(...t.outlined),O.push(...t.plain??[])}else if(t===`cap`){let t=e.species===`beaver`||!!S?.highBrow;D.push(Q.sphere(a,`#8FC9F5`,{at:[0,o+(t?.66:.46)*a,-.06*a],rot:[t?-.53:-.4,0,0],scale:[1.12,.72,1.06]})),D.push(Q.cyl(.5*a,.5*a,.06*a,`#6FB0E6`,{at:[0,o+.42*a,-1*a],rot:[.35,0,0],scale:[1,1,1.3]})),D.push(Q.box(.5*a,.08*a,.06*a,`#6FB0E6`,{at:[0,o+(t?.68:.55)*a,.86*a],rot:[-.55,0,0]}))}if(t===`officer-cap`&&D.push(...A_(a,o)),t===`scarf`&&U?.scarf?T.push(...U.scarf(`#FF8FB8`,i,H)):t===`scarf`&&e.species===`beaver`?(T.push(Q.torus(.15*i,.032*i,`#FF8FB8`,{at:[0,.521*i,0],rot:[1.71,0,0],scale:[1,1.1,1]})),T.push(Q.rbox(.065*i,.14*i,.025*i,.012*i,`#FF8FB8`,{at:[.038*i,.443*i,.157*i],rot:[-.15,.15,-.16]}))):t===`scarf`&&(T.push(Q.torus(.255*i,.05*i,`#FF8FB8`,{at:[0,.54*i,.02*i],rot:[Math.PI/2,0,0]},Math.PI*2)),T.push(Q.rbox(.09*i,.24*i,.04*i,.015*i,`#FF8FB8`,{at:[.12*i,.42*i,.27*i],rot:[.25,0,-.15]}))),t===`bib`&&T.push(Q.sphere(.2*i,`#A8DCFF`,{at:[0,.48*i,.2*i],scale:[1.1,.55,.45]})),t===`phone`){let e=[0,.42*i,.25*i*H[2]],t=-2.3,n=[t,0,0],r=[0,-Math.sin(t),Math.cos(t)];ce.push(Q.rbox(.13*i,.21*i,.022*i,.016*i,`#6B5BA8`,{at:e,rot:n})),le.push(Q.rbox(.11*i,.18*i,.006*i,.012*i,`#BFE9FF`,{at:(t=>[e[0]+r[0]*t,e[1]+r[1]*t,e[2]+r[2]*t])(.012*i),rot:n}))}if(t===`cane`){let e=.017*i,t={x:-.065*i,y:-.125*i,z:.03*i},n=.04*i,r=[new F(t.x-n,-s[1],t.z)];for(let e=0;e<=16;e++){let i=Math.PI-e/16*Math.PI*1.12;r.push(new F(t.x+Math.cos(i)*n,t.y+Math.sin(i)*n,t.z))}let a=new te;for(let e=1;e<r.length;e++)a.add(new Qe(r[e-1],r[e]));ae.L.push(cl(new kt(a,64,e,10,!1),`#B07A4A`,{},!0));let o=r[r.length-1];ae.L.push(Q.sphere(e,`#B07A4A`,{at:[o.x,o.y,o.z]},12)),ae.L.push(Q.cyl(e*1.15,e*1.25,.03*i,`#4A3F4F`,{at:[r[0].x,r[0].y+.012*i,r[0].z]}))}if(f0(t)){let n=h0(t,r,e);if(h)for(let e of[...n.body,...n.bodyPlain])e.scale(1.16,1,1.2);D.push(...n.head),O.push(...n.headPlain),T.push(...n.body),E.push(...n.bodyPlain),ae.L.push(...n.armL),ae.R.push(...n.armR)}}let Se=new ue,Ce=new ue,G=new ue;G.position.y=pe;let we=new ue,Te=new ue;we.position.set(-s[0],s[1],s[2]),Te.position.set(s[0],s[1],s[2]),Se.add(gl((g?.3:.2*de)*i*1.3,t),Ce);let Ee=ml(T,E,t);if(bd(Ee,T,E),Ce.add(Ee,G,we,Te),U?.top&&W){let n=pl(U.top.build(e,W.color),t);n.name=U.top.name+`-top`,Ce.add(n)}let K,De;if(he){let n=he,r=r=>{let{outlined:i,plain:a,pivot:o}=n(e,r);return C0(i,o,t,a)};K=r(-1),De=r(1),Ce.add(K,De)}se&&(Ce.add(pl(se,t)),Xc(se,{bias:-e_*i}));let q=ce.length?ml(ce,le,t):null;q&&Ce.add(q);let Oe=ml(D,O,t);G.add(Oe);let ke=new ue;ke.position.y=o+l;let Ae=od(ke,{...n,lid:e.extras?.includes(`lids`)?e.light:void 0},xe,{x:c,y:o+l,size:u,R:a,lift:b?.009*a:void 0,yaw:b?e=>Math.sign(e)*j_.eyeYaw:e=>p(e)[1]*Nl.turn},t);Ae&&G.add(Ae),ke.userData.eyeBox={size:u*n.height,x:c,z:f(c,l,d)[2]+.07*a};let je=new ue,J=new ue;for(let e of[je,J])e.position.set(...N);A.length&&je.add(ml([],A,t)),J.add(ml([],[Q.sphere(.17*a,o0,{scale:[1.1,.9,.35]}),Q.sphere(.09*a,s0,{at:[0,-.06*a,.03*a],scale:[1.3,.6,.5]})],t)),h&&(J.rotation.x=.42,J.position.z-=.025*a);let Me=S?.mouthTilt?.(e);Me?.talk!==void 0&&(J.rotation.x=Me.talk),Me?.rest!==void 0&&(je.rotation.x=Me.rest),J.scale.setScalar(.001),J.visible=!1,e.species===`moose`&&(je.rotation.x=J.rotation.x=.36),G.add(ke,je,J);let Ne=S?.voice?.(e,{mouth:je,R:a,bag:t});e.species===`beaver`&&(Ne=e=>{let t=Math.sqrt(e);if(je.scale.set(1-.08*e,.86+.38*e,1),Ae){let e=e=>Math.min(1,Math.abs(e.rotation.z)/2.3);cd(Ae,0,(t*.022+e(we)*.04)*a),cd(Ae,1,(t*.016+e(Te)*.04)*a)}});let Pe,Fe=null;if(S?.beak)Pe=S.beak(e,a,t),je.add(Pe.top,Pe.bottom),Pe.open(0);else if(ne){let e=C0(P,ne,t,I),n=new ue;n.position.set(...ne);for(let e of[...R,...ee])e.translate(-ne[0],-ne[1],-ne[2]);n.add(ml(R,ee,t)),ie&&(Fe=C0([],ie,t,re),Fe.position.set(ie[0]-ne[0],ie[1]-ne[1],ie[2]-ne[2]),n.add(Fe)),G.add(e,n),Pe={top:e,bottom:n,k:0,open(t){this.k=t,e.rotation.x=-(L.rest[0]+L.talk[0]*t),n.rotation.x=L.rest[1]+L.talk[1]*t}},Pe.open(0)}let Ie=null;if(j.length&&(Ie=C0(j,e.species===`pony`?[0,o+.6*a,0]:[0,o+.5*a,-.6*a],t),G.add(Ie)),we.add(ml(ae.L,z.L,t)),Te.add(ml(ae.R,z.R,t)),U?.tailored&&W){let e=ml(ge.torso,ge.torsoPlain,t),n=ml(ge.arm.L,[],t),r=ml(ge.arm.R,[],t);e.name=U.tailored+`-top`,n.name=r.name=U.tailored+`-sleeve`,U.scale&&(e.scale.set(...U.scale.top),n.scale.setScalar(U.scale.sleeve),r.scale.copy(n.scale)),Ce.add(e),we.add(n),Te.add(r)}let Le=null;B.length&&(Le=C0(B,e.species===`unicorn`?[0,.29*i,-.15*i]:V,t,oe),Ce.add(Le));let Re=S?.armLiftScale??1,ze=S?S.wave??{}:h||he?{}:void 0,Be=ze?e=>{let{pitch:t=-.35,lift:n=1.72,flap:r=.3}=ze,i=Math.min(1,e/.16),a=(1+.12*Math.sin(i*Math.PI))*(1-(1-i)**3)*(1-Math.max(0,(e-.8)/.2)**2);Te.rotation.set(t*a,0,a*(n+Math.sin(e*Math.PI*7)*r)),we.rotation.z=-.14*a}:void 0,Ve;if(b&&Pe){let e=Pe;Ve=S1({open:t=>e.open(t),jaw:e.bottom,tongue:Fe,body:Ce,head:G,armL:we,armR:Te,tail:Le,eyes:ke,brow:Ae?(e,t)=>cd(Ae,e,t):void 0,R:a})}let He=w?`tortoise`:e.open?`grin`:S?.lips??`smile`,Ue=ye?()=>Jf(G,Oe.children[0],je,J,a,He,t):void 0;return{root:Se,body:Ce,walkStyle:S?.walkStyle??(g?`penguin`:v||_?`bird`:de>1.1||w||x?`heavy`:`light`),head:G,eyes:ke,mouth:je,talk:J,muzzle:Ue,expression:Ne,speech:Ve,wave:Be,open:(!!e.open||e.smile===`teeth`)&&A.length>0&&!h,beak:Pe,armL:we,armR:Te,armLiftScale:Re,legL:K,legR:De,tail:Le,mane:Ie,height:i,radius:g?.3*i:h?Ld.radius*i*de:(S?.radius??.16)*i*de,phone:q,face:{R:a,headY:o,mouth:N}}}function x0(e,t,n,r,i,a){let o=new It().compose(new F(...t),new fe().setFromEuler(new me(...n)),new F(1,1,1)),s=(e,t,n)=>{let r=new F(e,t,n).applyMatrix4(o);return[r.x,r.y,r.z]},c=a*1.3;for(let t of[0,1]){let i=c+2.4+t*1.6;e.push(Q.sphere(r*.75,`#5FBF8A`,{at:s(Math.cos(i)*r*1.2,Math.sin(i)*r*1.2,.001),rot:[n[0],n[1],i],scale:[1.6,.6,.25]}))}for(let t=0;t<5;t++){let a=c+t/5*Math.PI*2;e.push(Q.sphere(r*.62,i,{at:s(Math.cos(a)*r*.62,Math.sin(a)*r*.62,.003),rot:n,scale:[1,1,.3]}))}e.push(Q.sphere(r*.3,`#FFE9A8`,{at:s(0,0,.006),rot:n,scale:[1,1,.3]}))}function S0(e,t,n){let{R:r,headY:i}=t,a=e.color;if(e.style===`long`)n.push(C_(a,t));else{n.push(Q.sphere(.92*r,a,{at:[0,i+.36*r,-.08*r],scale:[1.05,.68,1.06]},48));for(let[e,t,o,s]of[[0,.25,0,.35],[-.3,.3,-.35,.45],[.3,.3,.35,.45],[-.16,-.1,-.15,.05],[.16,-.1,.15,.05],[-.42,-.25,-.55,-.2],[.42,-.25,.55,-.2],[0,-.45,0,-.45],[-.12,.55,-.2,.9],[.14,.56,.25,.95]]){let c=Math.sqrt(Math.max(0,1-e*e-(t+.08)**2))*.68+.36;n.push(Q.cone(.17*r,.42*r,a,{at:[e*r,i+(c+.06)*r,t*r],rot:[s,0,-o]}))}}}function C0(e,t,n,r=[]){let i=new ue;i.position.set(...t);for(let n of[...e,...r])n.translate(-t[0],-t[1],-t[2]);return i.add(ml(e,r,n)),i}var w0=class{rig;blink=new El;held=`neutral`;strength=0;focusX=0;focusY=0;cue=`neutral`;amount=0;attending=!1;x=0;y=0;glance=.9+2.6*Math.random();glanceX=0;glanceY=0;neck;pitch=0;tilt=0;turn=0;stress=0;level=0;byHand=null;squash=null;squashed=!1;acting;voices;constructor(e,t){this.rig=e,this.acting=new gd(e),this.voices=t===void 0?[]:typeof t==`string`?[t]:t}express(e,t=1,n=0,r=0){this.held=t>0?e:`neutral`,this.strength=t,this.focusX=n,this.focusY=r}gesture(e,t=1){this.cue=e,this.amount=t}watch(e,t){this.attending=!0,this.x=_(e,-1,1),this.y=_(t,-1,1)}mouth(e){this.byHand=_(e)}shape(e,t){this.squash=[e,t]}get speaking(){return this.level}update(e){let{eyes:t,mouth:r,talk:i,open:a}=this.rig;Al(t,this.blink.update(e));let s=0,c=.5;if(this.byHand!==null)s=this.byHand;else for(let e of this.voices){let t=n(e);t>s&&(s=t,c=E(e))}this.level+=(s-this.level)*(1-Math.exp(-e*(s>this.level?30:14)));let l=this.level;if(this.rig.speech)this.rig.speech.update(e,l,c);else if(this.rig.beak)this.rig.beak.open(l);else if(this.rig.expression)r.visible=!0,i.visible=!1,this.rig.expression(l);else if(a)r.scale.set(1+.15*l,1+.9*l,1);else{let e=l>.04;i.visible=e,r.visible=!e,e&&i.scale.set(.55+.45*l,Math.min(1,.25+l),1)}this.squash?r.scale.set(this.squash[0],this.squash[1],1):this.squashed&&r.scale.set(1,1,1),this.squashed=!!this.squash,this.squash=null,this.byHand=null,this.glance-=e,this.glance<=0&&(this.glanceX||this.glanceY?(this.glanceX=this.glanceY=0,this.glance=1.65+Math.random()*3.5):(this.glanceX=(Math.random()-.5)*1.23,this.glanceY=(Math.random()-.46)*.86,this.glance=.4+Math.random()*.85));let u=this.held!==`neutral`,d=u?this.held:this.cue,f=u?this.strength:this.amount,p=u||!!this.focusX||!!this.focusY,m=!p&&!this.attending&&d===`neutral`,h=p?this.focusX:this.attending?this.x:m?this.glanceX:0,g=p?this.focusY:this.attending?this.y:m?this.glanceY:0;if(this.acting.set(d,f,h,g),this.stress+=(l-this.stress)*o(e,6),!this.rig.speech){this.acting.accent(l,c,m?h:0);let t=d===`curious`?f:0,n=-.055*this.stress-.075*(l-this.stress)-(m?.085*g:0),r=m?.145*h:0,i=-.11*t+.048*this.stress+(m?.05*h:0);this.pitch+=(n-this.pitch)*o(e,13),this.turn+=(r-this.turn)*o(e,6),this.tilt+=(i-this.tilt)*o(e,7),!this.neck&&this.rig.head.parent&&(n||r||i)&&(this.neck=y1(this.rig.head,this.rig.head.position.clone())),this.neck?.set(this.pitch,this.turn,this.tilt)}this.acting.update(e,l,c),this.cue=`neutral`,this.amount=0,this.attending=!1}},T0=`#2B2330`;function E0(e){let t=e.eyes.userData.eyeBox;if(t)return t;let n=new dt;e.eyes.traverse(e=>{let t=e.geometry;t&&(t.computeBoundingBox(),t.boundingBox&&n.union(t.boundingBox))});let r=(n.max.y-n.min.y)/2;return{size:r,x:Math.max(r*.9,n.max.x-r*.78),z:n.max.z}}function D0(e,t,n,r,i,a=1){let{size:o,x:s,z:c}=e,l=o*Math.max(.02,.47*n-.46);return{white:Q.sphere(o*1.12*n,`#FFFFFF`,{at:[t*s,0,c-o*.42],scale:[.86,1,.42]}),dark:[Q.sphere(o*.46*a,T0,{at:[t*s+r*o,i*o,c+l],scale:[1,1,.35]},12),Q.sphere(o*.14*Math.max(.5,a),`#FFFFFF`,{at:[t*s+(r-.06)*o,(i+.12)*o,c+l+o*.14]},8)]}}function O0(e,t,n){let r=E0(t),{size:i,x:a,z:o}=r,s=new ue,c=[],l=(e,t,r=[],i=[])=>s.add(ml([e.white,t.white,...i],[...e.dark,...t.dark,...r],n)),u=t.face.mouth,d=()=>Q.sphere(i*.5,`#FF7FA5`,{at:[u[0]-t.eyes.position.x,u[1]-t.eyes.position.y-i*.55,u[2]-t.eyes.position.z+i*.25],scale:[.8,1.15,.45]},10);if(e===`crossed`)l(D0(r,-1,1,.44,-.3),D0(r,1,1,-.44,-.3));else if(e===`soaked`){let e=[-1.5,.2,1.6].map((e,t)=>Q.sphere(i*.2,`#8FD3F7`,{at:[e*a*.8,i*(1.5-t*.22),o-i*.3],scale:[.75,1.3,.75]},8));l(D0(r,-1,1.05,-.4,.38,.8),D0(r,1,1.05,-.3,-.42,.8),e,[d()])}else if(e===`dazzled`)l(D0(r,-1,1.38,0,.04,.66),D0(r,1,1.38,0,.04,.66));else if(e===`dizzy`){let e=[-1,1].map(e=>Q.sphere(i*1.2,`#FFFFFF`,{at:[e*a,0,o-i*.42],scale:[.86,1,.42]}));s.add(ml(e,[d()],n));for(let e of[-1,1]){let t=ml([],[Q.torus(i*.62,i*.09,T0,{},Math.PI*1.55),Q.torus(i*.3,i*.09,T0,{rot:[0,0,2.2]},Math.PI*1.6),Q.sphere(i*.1,T0,{scale:[1,1,.4]},8)],n);t.position.set(e*a,0,o+i*.06),t.scale.set(.86,1,1),s.add(t),c.push(t)}}else{let e=D0(r,-1,1.15,.1,.1,.9),t=Q.torus(i*.55,i*.1,T0,{at:[a,-i*.2,o],rot:[0,0,0]},Math.PI),c=[Q.sphere(i*.62,`#FFE3F0`,{at:[a*1.25,i*1.1,o-i*.2]},10),Q.sphere(i*.46,`#FFFFFF`,{at:[a*.7,i*1.3,o-i*.1]},10),Q.sphere(i*.38,`#FFD0E4`,{at:[a*1.7,i*.7,o-i*.3]},10)];s.add(ml([e.white,...c],[...e.dark,t],n))}return s.position.copy(t.eyes.position),s.visible=!1,t.eyes.parent?.add(s),{root:s,spin:c}}function k0(e,t){let n=new Map,r=null;return{show(i){if(i!==r){if(r&&(n.get(r).root.visible=!1),r=i,i){let r=n.get(i);r||n.set(i,r=O0(i,e,t)),r.root.visible=!0}e.eyes.visible=!i}},get face(){return r},update(e){if(r===`dizzy`)for(let t of n.get(`dizzy`).spin)t.rotation.z-=e*7}}}function A0(e,t){let n=k0(e,t);return{on(e){n.show(e?`crossed`:null)},get crossed(){return n.face===`crossed`}}}var j0=Math.PI*2,M0=new It,N0=class{body;head;left;right;tail;legs;phase=0;weight=0;run=0;airborne=!1;length=.3;bank=0;contact=0;lead=0;H;short;webbed;heavy;bird;get beat(){return Math.cos(this.phase*j0)*this.weight}lit(e){return this.weight<.12||(this.phase+(e<0?0:.5))%1<.27}constructor(e){this.short=!!e.closet,this.H=this.short?1:e.height,this.webbed=e.walkStyle===`penguin`,this.bird=this.webbed||e.walkStyle===`bird`,this.heavy=e.walkStyle===`heavy`,this.body=y1(e.body,new F(0,this.H*.19,0)),this.head=y1(e.head,e.head.position.clone());let t=t=>{let n=e.closet?t.parent:t;return y1(n,n.position.clone())};this.left=t(e.armL),this.right=t(e.armR),this.tail=e.tail&&y1(e.tail,e.tail.position.clone()),this.legs=[-1,1].map(t=>Id.forRig(e,t,this.H,this.webbed))}update(e,t,{turn:n=0,arms:r=1,cadence:i=1,clearance:s=1,jump:c=0}){let l=this.H;this.contact=0;let u=t>.01;if(!u&&!this.weight&&!c&&!this.airborne)return;this.airborne=c>0;let d=a(.84,1.94,t);if(u){let n=this.webbed?.179:this.short?.235:this.heavy?.28:.253;this.length=g(n*.56,n,a(0,.8,t))+d*(this.webbed?.054:.1),this.length/=_(i,.84,1.5);let r=this.heavy?4.42:this.webbed?5.65:5.08,s=Math.min(r,t/this.length);this.length=Math.min(.8,t/s);let c=this.phase;this.phase=(this.phase+s*e*.5)%1,this.phase<c?this.contact=-1:c<.5&&this.phase>=.5&&(this.contact=1),this.run+=(d-this.run)*o(e,12)}this.weight+=(+!!u-this.weight)*o(e,u?22:16),this.weight<.003&&(this.weight=0);let f=this.weight,p=this.run,m=this.phase*j0;this.bank+=(_(n,-1,1)-this.bank)*o(e,9);let h=this.webbed?.104:this.short?.127:.145,y=Math.min(g(.535,.325,p),h/this.length),b=Math.cos(m+.12)*f,x=Math.sin(m)*f,S=(.038+.103*p)*f-.048*c,C=(this.webbed?.089:.028)*x-this.bank*.108*f,w=-(this.bird?.048:.093)*b,T=Math.cos(2*m-.75-.6*p),E=(this.webbed?-.005-.009*T:-.012-.013*T+p*(.01-.016*T))*f;this.body.set(S,w,C),this.body.group.position.x-=l*(this.webbed?.025:.012)*x,this.body.group.position.y+=l*E,this.body.group.updateMatrix(),M0.copy(this.body.group.matrix).invert(),this.head.set(-S*.76+.025*f*Math.sin(m*2-.45),-w*.76+.19*this.bank*f,-C*.74);let D=Math.cos(m-.22)*f*(this.bird?.21:.47+p*.24),O=(this.bird?.04:.11+.21*p)*f+c*.27,k=(this.bird?.29:.09)*f+c*(this.bird?.82:.46);this.left.set((D-O)*r,0,-k*r),this.right.set((-D-O)*r,0,k*r),this.tail?.set(.12*f*Math.sin(m*2-1.05)-.38*c,-.24*f*Math.sin(m-.5),-.086*b);for(let e=0;e<2;e++){let t=(this.phase+.5*e)%1,n=_((t-y)/(1-y)),r=v(n),i=this.length*y,o=Math.min(this.length,this.webbed?.19:.305),d=(t<=y?i-2*t*this.length:i*(2*r-1)-2*o*(1-y)*(n-r))-(this.webbed?.019:0);this.contact===2*e-1&&(this.lead=d*f*l);let m=Math.sin(Math.PI*n),h=a(y*.62,y+.045,t)*(1-a(.05,.56,n)),g=1-a(0,y/3,t)+a(.62,.98,n),b=(h*(this.webbed?.26:.36+.12*p)-g*.145)*f,x=this.webbed?.05:this.short?.045+p*.017:.055+p*.022,S=m*m*x*_(s,0,1.38),C=this.webbed?b>0?.21:.032:b>0?this.short?.132:.093:-.037,w=!u&&d<0?(1-f)*Math.min(.078,-d):0,T=c*(this.webbed?.4:1),E=d*f+(e?-.065:.057)*T,D=(S+w)*f+(e?.045:.025)*T;this.legs[e].pose(M0,l*E,l*D,b+(e?.25:-.14)*T,C*l)}f||(this.phase=this.run=this.bank=0)}};function P0(e,t,n,r={}){!e.gait&&n<=.01&&!r.jump||(e.gait??=new N0(e),e.gait.update(t,n/e.height,r))}export{ol as $,iu as A,zo as At,eu as B,Id as C,yc as Ct,gd as D,Ws as Dt,md as E,qs as Et,od as F,ka as Ft,Tl as G,dd as H,lu as I,ga as It,Q as J,Al as K,Ql as L,Z as Lt,ru as M,ko as Mt,Ul as N,Vo as Nt,ou as O,Ps as Ot,zl as P,Ro as Pt,dl as Q,sd as R,Gd as S,vc as St,bd as T,pc as Tt,El as U,Yu as V,kl as W,gl as X,cl as Y,ul as Z,Mp as _,Mc as _t,k0 as a,il as at,zf as b,gc as bt,_0 as c,Xc as ct,v0 as d,Rc as dt,$ as et,y0 as f,Vc as ft,qp as g,Nc as gt,Og as h,kc as ht,E0 as i,al as it,Pl as j,Ho as jt,cu as k,Is as kt,b0 as l,nl as lt,y1 as m,Lc as mt,w0 as n,ml as nt,p0 as o,rl as ot,b1 as p,Bc as pt,wl as q,A0 as r,ll as rt,m0 as s,Uc as st,P0 as t,pl as tt,g0 as u,Fc as ut,hp as v,Tc as vt,vd as w,hc as wt,Rf as x,_c as xt,Jf as y,wc as yt,uu as z};
//# chunkId=a00dffcf-c283-5d28-b745-18ef8c1670dd