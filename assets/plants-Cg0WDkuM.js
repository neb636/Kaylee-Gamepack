!function(){try{var e="undefined"!=typeof window?window:"undefined"!=typeof global?global:"undefined"!=typeof globalThis?globalThis:"undefined"!=typeof self?self:{};e._posthogReleaseId=e._posthogReleaseId||"01a27fee-6c37-0000-1cf7-982c25a489f7";var n=(new e.Error).stack;n&&(e._posthogChunkIds=e._posthogChunkIds||{},e._posthogChunkIds[n]="dd3b58a4-dcf6-54ef-8f7b-9df3d408729b")}catch(e){}}();
import{$d as e,Ap as t,Bd as n,Bl as r,Bp as i,Fp as a,Hl as o,Hp as s,Ip as c,Lp as l,Mf as u,Qd as d,Rp as f,Vl as p,Wl as m,Xd as h,Yd as g,Zd as _,jf as v,nf as y}from"./index-BTXMq13b.js";import{$ as b,Ar as x,At as S,Bt as C,C as w,Ct as T,D as E,Dr as D,Dt as O,E as k,Er as A,Et as j,F as M,Fn as N,Fr as P,G as ee,Gn as F,H as I,Ht as L,I as te,In as ne,Ir as re,It as ie,J as ae,Jn as R,Kn as oe,L as z,Ln as se,Lr as B,M as ce,Mn as le,Mr as ue,Mt as V,N as H,Nn as de,Nr as U,Nt as fe,O as pe,Or as me,P as he,Pr as ge,Pt as _e,R as ve,Rn as ye,Rr as be,Rt as xe,S as Se,Sr as Ce,St as W,T as we,Tr as Te,Tt as G,V as Ee,Vt as De,W as Oe,Wn as ke,Xt as Ae,Y as K,_ as je,_r as Me,_t as q,a as Ne,ar as Pe,b as Fe,br as Ie,cr as Le,d as Re,dr as ze,en as Be,er as Ve,f as He,fr as Ue,g as We,gr as Ge,gt as Ke,h as qe,ht as Je,j as Ye,jn as Xe,jr as Ze,jt as Qe,k as $e,kr as et,l as tt,lr as nt,mr as rt,mt as it,n as at,ot,pt as st,q as ct,qn as lt,qt as ut,r as dt,s as ft,sr as pt,st as mt,t as ht,tn as gt,tr as _t,u as vt,ur as yt,ut as bt,v as xt,vr as St,w as Ct,wr as wt,wt as Tt,x as Et,xr as J,xt as Dt,y as Y,yr as Ot,z as kt,zn as At,zr as jt}from"./tune-BZA6U7dQ.js";var Mt=s(i(),1);function Nt(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function Pt(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var X={alphahash_fragment:`#ifdef USE_ALPHAHASH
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
}`},Z={common:{diffuse:{value:new Y(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new W},alphaMap:{value:null},alphaMapTransform:{value:new W},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new W}},envmap:{envMap:{value:null},envMapRotation:{value:new W},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new W}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new W}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new W},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new W},normalScale:{value:new Ie(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new W},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new W}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new W}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new W}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Y(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Y(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new W},alphaTest:{value:0},uvTransform:{value:new W}},sprite:{diffuse:{value:new Y(0xffffff)},opacity:{value:1},center:{value:new Ie(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new W},alphaMap:{value:null},alphaMapTransform:{value:new W},alphaTest:{value:0}}},Ft={basic:{uniforms:P([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.fog]),vertexShader:X.meshbasic_vert,fragmentShader:X.meshbasic_frag},lambert:{uniforms:P([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,Z.lights,{emissive:{value:new Y(0)},envMapIntensity:{value:1}}]),vertexShader:X.meshlambert_vert,fragmentShader:X.meshlambert_frag},phong:{uniforms:P([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,Z.lights,{emissive:{value:new Y(0)},specular:{value:new Y(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:X.meshphong_vert,fragmentShader:X.meshphong_frag},standard:{uniforms:P([Z.common,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.roughnessmap,Z.metalnessmap,Z.fog,Z.lights,{emissive:{value:new Y(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:X.meshphysical_vert,fragmentShader:X.meshphysical_frag},toon:{uniforms:P([Z.common,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.gradientmap,Z.fog,Z.lights,{emissive:{value:new Y(0)}}]),vertexShader:X.meshtoon_vert,fragmentShader:X.meshtoon_frag},matcap:{uniforms:P([Z.common,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,{matcap:{value:null}}]),vertexShader:X.meshmatcap_vert,fragmentShader:X.meshmatcap_frag},points:{uniforms:P([Z.points,Z.fog]),vertexShader:X.points_vert,fragmentShader:X.points_frag},dashed:{uniforms:P([Z.common,Z.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:X.linedashed_vert,fragmentShader:X.linedashed_frag},depth:{uniforms:P([Z.common,Z.displacementmap]),vertexShader:X.depth_vert,fragmentShader:X.depth_frag},normal:{uniforms:P([Z.common,Z.bumpmap,Z.normalmap,Z.displacementmap,{opacity:{value:1}}]),vertexShader:X.meshnormal_vert,fragmentShader:X.meshnormal_frag},sprite:{uniforms:P([Z.sprite,Z.fog]),vertexShader:X.sprite_vert,fragmentShader:X.sprite_frag},background:{uniforms:{uvTransform:{value:new W},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:X.background_vert,fragmentShader:X.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new W}},vertexShader:X.backgroundCube_vert,fragmentShader:X.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:X.cube_vert,fragmentShader:X.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:X.equirect_vert,fragmentShader:X.equirect_frag},distance:{uniforms:P([Z.common,Z.displacementmap,{referencePosition:{value:new J},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:X.distance_vert,fragmentShader:X.distance_frag},shadow:{uniforms:P([Z.lights,Z.fog,{color:{value:new Y(0)},opacity:{value:1}}]),vertexShader:X.shadow_vert,fragmentShader:X.shadow_frag}};Ft.physical={uniforms:P([Ft.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new W},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new W},clearcoatNormalScale:{value:new Ie(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new W},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new W},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new W},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new W},sheen:{value:0},sheenColor:{value:new Y(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new W},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new W},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new W},transmissionSamplerSize:{value:new Ie},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new W},attenuationDistance:{value:0},attenuationColor:{value:new Y(0)},specularColor:{value:new Y(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new W},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new W},anisotropyVector:{value:new Ie},anisotropyMap:{value:null},anisotropyMapTransform:{value:new W}}]),vertexShader:X.meshphysical_vert,fragmentShader:X.meshphysical_frag};var It={r:0,b:0,g:0},Lt=new T,Rt=new W;Rt.set(-1,0,0,0,1,0,0,0,1);function zt(e,t,n,r,i,a){let o=new Y(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t){let r=!1,i=p(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function h(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new Tt(new vt(1,1,1),new lt({name:`BackgroundCubeMaterial`,uniforms:D(Ft.backgroundCube.uniforms),vertexShader:Ft.backgroundCube.vertexShader,fragmentShader:Ft.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(Lt.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(Rt),l.material.toneMapped=Fe.getTransfer(i.colorSpace)!==F,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new Tt(new L(2,2),new lt({name:`BackgroundMaterial`,uniforms:D(Ft.background.uniforms),vertexShader:Ft.background.vertexShader,fragmentShader:Ft.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=Fe.getTransfer(i.colorSpace)!==F,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function g(t,r){t.getRGB(It,U(e)),n.buffers.color.setClear(It.r,It.g,It.b,r,a)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:m,addToRenderList:h,dispose:_}}function Bt(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function Vt(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function Ht(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(B(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),f=n.logarithmicDepthBuffer===!0&&d===!1;n.reversedDepthBuffer===!0&&d===!1&&B(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&d===!0&&B(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function Ut(e){let t=this,n=null,r=0,i=!1,a=!1,o=new De,s=new W,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var Wt=class extends Te{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new Ct(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new vt(5,5,5),i=new lt({name:`CubemapFromEquirect`,uniforms:D(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new Tt(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=st),new Se(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},Gt=256,Kt=3,qt=20,Jt=256,Yt=16,Xt=3,Zt=new J,Qt=new Y,$t=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Se(1,10,null),this._boxMesh=new Tt(new vt(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=Zt}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(Qt));let h=new Se(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=sn(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=on(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Gt,Ze(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?Gt:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=en(e,!1,!1),n=Math.log2(e)-Kt;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=en(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=sn()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=on()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=nn(),this._integrationMaterial=rn());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/Yt);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-Xt)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(Jt*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=an());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function en(e,t,n){return new Wt(e,{minFilter:it,generateMipmaps:t,type:ae,colorSpace:Ke,depthBuffer:n})}function tn(e,t,n){return new lt({name:e,uniforms:t,vertexShader:X.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function nn(){return tn(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Jt}u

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
	`)}function rn(){return tn(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Yt}},`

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
	`)}function an(){return tn(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${qt}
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
	`)}function on(){return tn(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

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
	`)}function sn(){return tn(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function cn(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return s(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new Wt(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new $t(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new $t(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function ln(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&be(`WebGLRenderer: `+e+` extension not supported.`),t}}}function un(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t}function u(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function d(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,s=new(r.count>=65535?yt:nt)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}function f(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&d(e)}else d(e);return a.get(e)}function p(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}return{get:l,update:u,getWireframeAttribute:f,dispose:p}}function dn(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function fn(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:x(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function pn(e,t,n){let r=new WeakMap,i=new Ce;function a(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new pe(h,p,m,u);g.type=I,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new Ie(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:a}}function mn(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var hn={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function gn(e,t,n,r,i,a){let o=new Te(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new He;u.setAttribute(`position`,new Ee([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new Ee([0,2,0,0,2,0],2));let d=new de({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),f=new Tt(u,d),p=new xe(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new Te(t,n,{type:ae,depthBuffer:!1,stencilBuffer:!1}),c=new Te(t,n,{type:ae,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new H(t,n),a===!0&&(l.format=ce,l.type=rt)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e,t){e.toneMapping=_,g=!0;let n=o,r=s;for(let i=0;i<y.length;i++){let a=y[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},Fe.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=hn[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),u.dispose(),d.dispose()}}var _n=new Pe,vn=new H(1,1),yn=new w(1),bn=new pe,xn=new E,Sn=new Ct,Cn=[],wn=[],Tn=new Float32Array(16),En=new Float32Array(9),Dn=new Float32Array(4);function On(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=Cn[i];if(a===void 0&&(a=new Float32Array(i),Cn[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function kn(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function An(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function jn(e,t){let n=wn[t];n===void 0&&(n=new Int32Array(t),wn[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function Mn(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function Nn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(kn(n,t))return;e.uniform2fv(this.addr,t),An(n,t)}}function Pn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(kn(n,t))return;e.uniform3fv(this.addr,t),An(n,t)}}function Fn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(kn(n,t))return;e.uniform4fv(this.addr,t),An(n,t)}}function In(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(kn(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),An(n,t)}else{if(kn(n,r))return;Dn.set(r),e.uniformMatrix2fv(this.addr,!1,Dn),An(n,r)}}function Ln(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(kn(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),An(n,t)}else{if(kn(n,r))return;En.set(r),e.uniformMatrix3fv(this.addr,!1,En),An(n,r)}}function Rn(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(kn(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),An(n,t)}else{if(kn(n,r))return;Tn.set(r),e.uniformMatrix4fv(this.addr,!1,Tn),An(n,r)}}function zn(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function Bn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(kn(n,t))return;e.uniform2iv(this.addr,t),An(n,t)}}function Vn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(kn(n,t))return;e.uniform3iv(this.addr,t),An(n,t)}}function Hn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(kn(n,t))return;e.uniform4iv(this.addr,t),An(n,t)}}function Un(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function Wn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(kn(n,t))return;e.uniform2uiv(this.addr,t),An(n,t)}}function Gn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(kn(n,t))return;e.uniform3uiv(this.addr,t),An(n,t)}}function Kn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(kn(n,t))return;e.uniform4uiv(this.addr,t),An(n,t)}}function qn(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function Jn(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_2D_SHADOW?qn(vn):_n,n.setTexture2D(t||a,i)}function Yn(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||xn,i)}function Xn(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_CUBE_SHADOW?qn(yn):Sn,n.setTextureCube(t||a,i)}function Zn(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||bn,i)}function Qn(e){switch(e){case 5126:return Mn;case 35664:return Nn;case 35665:return Pn;case 35666:return Fn;case 35674:return In;case 35675:return Ln;case 35676:return Rn;case 5124:case 35670:return zn;case 35667:case 35671:return Bn;case 35668:case 35672:return Vn;case 35669:case 35673:return Hn;case 5125:return Un;case 36294:return Wn;case 36295:return Gn;case 36296:return Kn;case 35678:case 36198:case 36298:case 36306:case 35682:return Jn;case 35679:case 36299:case 36307:return Yn;case 35680:case 36300:case 36308:case 36293:return Xn;case 36289:case 36303:case 36311:case 36292:return Zn}}function $n(e,t){e.uniform1fv(this.addr,t)}function er(e,t){let n=On(t,this.size,2);e.uniform2fv(this.addr,n)}function tr(e,t){let n=On(t,this.size,3);e.uniform3fv(this.addr,n)}function nr(e,t){let n=On(t,this.size,4);e.uniform4fv(this.addr,n)}function rr(e,t){let n=On(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function ir(e,t){let n=On(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function ar(e,t){let n=On(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function or(e,t){e.uniform1iv(this.addr,t)}function sr(e,t){e.uniform2iv(this.addr,t)}function cr(e,t){e.uniform3iv(this.addr,t)}function lr(e,t){e.uniform4iv(this.addr,t)}function ur(e,t){e.uniform1uiv(this.addr,t)}function dr(e,t){e.uniform2uiv(this.addr,t)}function fr(e,t){e.uniform3uiv(this.addr,t)}function pr(e,t){e.uniform4uiv(this.addr,t)}function mr(e,t,n){let r=this.cache,i=t.length,a=jn(n,i);kn(r,a)||(e.uniform1iv(this.addr,a),An(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?qn(vn):_n;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function hr(e,t,n){let r=this.cache,i=t.length,a=jn(n,i);kn(r,a)||(e.uniform1iv(this.addr,a),An(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||xn,a[e])}function gr(e,t,n){let r=this.cache,i=t.length,a=jn(n,i);kn(r,a)||(e.uniform1iv(this.addr,a),An(r,a));let o;o=this.type===e.SAMPLER_CUBE_SHADOW?qn(yn):Sn;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function _r(e,t,n){let r=this.cache,i=t.length,a=jn(n,i);kn(r,a)||(e.uniform1iv(this.addr,a),An(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||bn,a[e])}function vr(e){switch(e){case 5126:return $n;case 35664:return er;case 35665:return tr;case 35666:return nr;case 35674:return rr;case 35675:return ir;case 35676:return ar;case 5124:case 35670:return or;case 35667:case 35671:return sr;case 35668:case 35672:return cr;case 35669:case 35673:return lr;case 5125:return ur;case 36294:return dr;case 36295:return fr;case 36296:return pr;case 35678:case 36198:case 36298:case 36306:case 35682:return mr;case 35679:case 36299:case 36307:return hr;case 35680:case 36300:case 36308:case 36293:return gr;case 36289:case 36303:case 36311:case 36292:return _r}}var yr=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Qn(t.type)}},br=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=vr(t.type)}},xr=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},Sr=/(\w+)(\])?(\[|\.)?/g;function Cr(e,t){e.seq.push(t),e.map[t.id]=t}function wr(e,t,n){let r=e.name,i=r.length;for(Sr.lastIndex=0;;){let a=Sr.exec(r),o=Sr.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){Cr(n,l===void 0?new yr(s,e,t):new br(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new xr(s),Cr(n,e)),n=e}}}var Tr=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);wr(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function Er(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var Dr=37297,Or=0;function kr(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var Ar=new W;function jr(e){Fe._getMatrix(Ar,Fe.workingColorSpace,e);let t=`mat3( ${Ar.elements.map(e=>e.toFixed(4))} )`;switch(Fe.getTransfer(e)){case q:return[t,`LinearTransferOETF`];case F:return[t,`sRGBTransferOETF`];default:return B(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function Mr(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+kr(e.getShaderSource(t),r)}return i}function Nr(e,t){let n=jr(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}var Pr={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function Fr(e,t){let n=Pr[t];return n===void 0?(B(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var Ir=new J;function Lr(){return Fe.getLuminanceCoefficients(Ir),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${Ir.x.toFixed(4)}, ${Ir.y.toFixed(4)}, ${Ir.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function Rr(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(Vr).join(`
`)}function zr(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function Br(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function Vr(e){return e!==``}function Hr(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Ur(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Wr=/^[ \t]*#include +<([\w\d./]+)>/gm;function Gr(e){return e.replace(Wr,Kr)}function Kr(e,t){let n=X[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return Gr(n)}var qr=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Jr(e){return e.replace(qr,Yr)}function Yr(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function Xr(e){let t=`precision ${e.precision} float;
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
#define LOW_PRECISION`),t}var Zr={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function Qr(e){return Zr[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var $r={302:`ENVMAP_MODE_REFRACTION`};function ei(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:$r[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var ti={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function ni(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:ti[e.combine]||`ENVMAP_BLENDING_NONE`}function ri(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=Qr(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=ei(n),d=ni(n),f=Rr(n),p=zr(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(Vr).join(`
`),h.length>0&&(h+=`
`),g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(Vr).join(`
`),g.length>0&&(g+=`
`)):(h=[Xr(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(Vr).join(`
`),g=[Xr(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:X.tonemapping_pars_fragment,n.toneMapping===0?``:Fr(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,X.colorspace_pars_fragment,Nr(`linearToOutputTexel`,n.outputColorSpace),Lr(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(Vr).join(`
`)),o=Gr(o),o=Hr(o,n),o=Ur(o,n),s=Gr(s),s=Hr(s,n),s=Ur(s,n),o=Jr(o),s=Jr(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=Er(i,i.VERTEX_SHADER,v),S=Er(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,S),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function C(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(S)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,S);else{let e=Mr(i,b,`vertex`),n=Mr(i,S,`fragment`);x(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):B(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(S),w=new Tr(i,m),T=Br(i,m)}let w;this.getUniforms=function(){return w===void 0&&C(this),w};let T;this.getAttributes=function(){return T===void 0&&C(this),T};let E=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=i.getProgramParameter(m,Dr)),E},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=Or++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=S,this}var ii=0,ai=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new oi(e),t.set(e,n)),n}},oi=class{constructor(e){this.id=ii++,this.code=e,this.usedTimes=0}};function si(e){return e===1030||e===37490||e===36285}function ci(e,t,n,r,i,a){let o=new mt,s=new ai,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(i,o,l,u,m,h){let g=u.fog,_=m.geometry,v=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,b=t.get(i.envMap||v,y),x=f[i.type],S=r.precision;i.precision!==null&&(S=r.getMaxPrecision(i.precision),S!==i.precision&&B(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,S,`instead.`));let C=_.morphAttributes.position||_.morphAttributes.normal||_.morphAttributes.color,w=C===void 0?0:C.length,T=0;_.morphAttributes.position!==void 0&&(T=1),_.morphAttributes.normal!==void 0&&(T=2),_.morphAttributes.color!==void 0&&(T=3);let E,D,O,k;if(x){let e=Ft[x];E=e.vertexShader,D=e.fragmentShader}else{E=i.vertexShader,D=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),O=e.id,k=t.id}let A=e.getRenderTarget(),j=e.state.buffers.depth.getReversed(),M=m.isInstancedMesh===!0,N=m.isBatchedMesh===!0,P=!!i.map,ee=!!i.matcap,F=!!b,I=F&&b.isPMREMTexture===!0,L=!!i.aoMap,te=!!i.lightMap,ne=!!i.bumpMap&&i.wireframe===!1,re=!!i.normalMap,ie=!!i.displacementMap,ae=!!i.emissiveMap,R=!!i.metalnessMap,oe=!!i.roughnessMap,z=i.anisotropy>0,se=i.clearcoat>0,ce=i.diffuseRoughness>0,le=i.dispersion>0,ue=i.retroreflectivity>0,V=i.iridescence>0,H=i.sheen>0,de=i.transmission>0,U=z&&!!i.anisotropyMap,fe=se&&!!i.clearcoatMap,pe=se&&!!i.clearcoatNormalMap,me=se&&!!i.clearcoatRoughnessMap,he=ce&&!!i.diffuseRoughnessMap,ge=V&&!!i.iridescenceMap,_e=V&&!!i.iridescenceThicknessMap,ve=H&&!!i.sheenColorMap,ye=H&&!!i.sheenRoughnessMap,be=!!i.specularMap,xe=!!i.specularColorMap,Se=!!i.specularIntensityMap,Ce=de&&!!i.transmissionMap,W=de&&!!i.thicknessMap,we=!!i.gradientMap,Te=!!i.alphaMap,G=i.alphaTest>0,Ee=!!i.alphaHash,De=!!i.extensions,Oe=0;i.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(Oe=e.toneMapping);let ke=I?b.isCompressedCubeTexture?b.image[0].mipmaps:b.mipmaps:null,Ae={shaderID:x,shaderType:i.type,shaderName:i.name,vertexShader:E,fragmentShader:D,defines:i.defines,customVertexShaderID:O,customFragmentShaderID:k,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:S,batching:N,batchingColor:N&&m._colorsTexture!==null,instancing:M,instancingColor:M&&m.instanceColor!==null,instancingMorph:M&&m.morphTexture!==null,outputColorSpace:A===null?e.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:Fe.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:P,matcap:ee,envMap:F,envMapMode:F&&b.mapping,envMapPMREM:I,envMapMaxLod:I?ke.length-1:null,envMapSize:I?ke[0].width:null,aoMap:L,lightMap:te,bumpMap:ne,normalMap:re,displacementMap:ie,emissiveMap:ae,normalMapObjectSpace:re&&i.normalMapType===1,normalMapTangentSpace:re&&i.normalMapType===0,packedNormalMap:re&&i.normalMapType===0&&si(i.normalMap.format),metalnessMap:R,roughnessMap:oe,anisotropy:z,anisotropyMap:U,clearcoat:se,clearcoatMap:fe,clearcoatNormalMap:pe,clearcoatRoughnessMap:me,diffuseRoughness:ce,diffuseRoughnessMap:he,dispersion:le,retroreflection:ue,iridescence:V,iridescenceMap:ge,iridescenceThicknessMap:_e,sheen:H,sheenColorMap:ve,sheenRoughnessMap:ye,specularMap:be,specularColorMap:xe,specularIntensityMap:Se,transmission:de,transmissionMap:Ce,thicknessMap:W,gradientMap:we,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:Te,alphaTest:G,alphaHash:Ee,combine:i.combine,mapUv:P&&p(i.map.channel),aoMapUv:L&&p(i.aoMap.channel),lightMapUv:te&&p(i.lightMap.channel),bumpMapUv:ne&&p(i.bumpMap.channel),normalMapUv:re&&p(i.normalMap.channel),displacementMapUv:ie&&p(i.displacementMap.channel),emissiveMapUv:ae&&p(i.emissiveMap.channel),metalnessMapUv:R&&p(i.metalnessMap.channel),roughnessMapUv:oe&&p(i.roughnessMap.channel),anisotropyMapUv:U&&p(i.anisotropyMap.channel),clearcoatMapUv:fe&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:pe&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:me&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:he&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:ge&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:_e&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:ve&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:ye&&p(i.sheenRoughnessMap.channel),specularMapUv:be&&p(i.specularMap.channel),specularColorMapUv:xe&&p(i.specularColorMap.channel),specularIntensityMapUv:Se&&p(i.specularIntensityMap.channel),transmissionMapUv:Ce&&p(i.transmissionMap.channel),thicknessMapUv:W&&p(i.thicknessMap.channel),alphaMapUv:Te&&p(i.alphaMap.channel),vertexTangents:!!_.attributes.tangent&&(re||z),vertexNormals:!!_.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!_.attributes.color&&_.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!_.attributes.uv&&(P||Te),fog:!!g,useFog:i.fog===!0,fogExp2:!!g&&g.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||_.attributes.normal===void 0&&re===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:j,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:_.attributes.position!==void 0,morphTargets:_.morphAttributes.position!==void 0,morphNormals:_.morphAttributes.normal!==void 0,morphColors:_.morphAttributes.color!==void 0,morphTargetsCount:w,morphTextureStride:T,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:Oe,decodeVideoTexture:P&&i.map.isVideoTexture===!0&&Fe.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:ae&&i.emissiveMap.isVideoTexture===!0&&Fe.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:De&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(De&&i.extensions.multiDraw===!0||N)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return Ae.vertexUv1s=c.has(1),Ae.vertexUv2s=c.has(2),Ae.vertexUv3s=c.has(3),c.clear(),Ae}function h(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(g(n,t),_(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function g(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function _(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function v(e){let t=f[e.type],n;if(t){let e=Ft[t];n=ze.clone(e.uniforms)}else n=e.uniforms;return n}function y(t,n){let r=u.get(n);return r===void 0?(r=new ri(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function b(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function x(e){s.remove(e)}function S(){s.dispose()}return{getParameters:m,getProgramCacheKey:h,getUniforms:v,acquireProgram:y,releaseProgram:b,releaseShaderCache:x,programs:l,dispose:S}}function li(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function ui(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function di(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function fi(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||ui),r.length>1&&r.sort(t||di),i.length>1&&i.sort(t||di)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function pi(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new fi,e.set(t,[i])):n>=r.length?(i=new fi,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function mi(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new J,color:new Y};break;case`SpotLight`:n={position:new J,direction:new J,color:new Y,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new J,color:new Y,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new J,skyColor:new Y,groundColor:new Y};break;case`RectAreaLight`:n={color:new Y,position:new J,halfWidth:new J,halfHeight:new J}}return e[t.id]=n,n}}}function hi(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ie};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ie,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var gi=0;function _i(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function vi(e){let t=new mi,n=hi(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new J);let i=new J,a=new T,o=new T;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(_i);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=Z.LTC_FLOAT_1,r.rectAreaLTC2=Z.LTC_FLOAT_2):(r.rectAreaLTC1=Z.LTC_HALF_1,r.rectAreaLTC2=Z.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=gi++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function yi(e){let t=new vi(e),n=[],r=[],i=[];function a(e){u.camera=e,n.length=0,r.length=0,i.length=0}function o(e){e.isLightProbeGrid?i.push(e):n.push(e)}function s(e){r.push(e)}function c(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)}function l(e){t.setupView(n,e)}let u={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:u,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:s}}function bi(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new yi(e),t.set(n,[a])):r>=i.length?(a=new yi(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var xi=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Si=`uniform sampler2D shadow_pass;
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
}`,Ci=[new J(1,0,0),new J(-1,0,0),new J(0,1,0),new J(0,-1,0),new J(0,0,1),new J(0,0,-1)],wi=[new J(0,-1,0),new J(0,-1,0),new J(0,0,1),new J(0,0,-1),new J(0,-1,0),new J(0,-1,0)],Ti=new T,Ei=new J,Di=new J;function Oi(e,t,n){let r=new Oe,i=new Ie,a=new Ie,o=new Ce,s=new j,c=new O,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new lt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ie},radius:{value:4}},vertexShader:xi,fragmentShader:Si}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new He;m.setAttribute(`position`,new Re(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new Tt(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(B(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){B(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){B(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new Te(i.x,i.y,{format:Xe,type:ae,minFilter:st,magFilter:st,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new H(i.x,i.y,I),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=Ye,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=V,d.map.depthTexture.magFilter=V}else l.isPointLight?(d.map=new Wt(i.x),d.map.depthTexture=new w(i.x,Ge)):(d.map=new Te(i.x,i.y),d.map.depthTexture=new H(i.x,i.y,Ge)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=Ye,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=st,d.map.depthTexture.magFilter=st):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=V,d.map.depthTexture.magFilter=V);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let _=d.camera.layers.mask&0xfffffffe?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),Ei.setFromMatrixPosition(l.matrixWorld),e.position.copy(Ei),Di.copy(e.position),Di.add(Ci[t]),e.up.copy(wi[t]),e.lookAt(Di),e.updateMatrixWorld(),n.makeTranslation(-Ei.x,-Ei.y,-Ei.z),Ti.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(Ti,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,_,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new Te(i.x,i.y,{format:Xe,type:ae}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=y(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)b(l[e],i,a,o,s,c)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function ki(e,t){function n(){let t=!1,n=new Ce,r=null,i=new Ce(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?oe(e.DEPTH_TEST):z(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=ye[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?oe(e.STENCIL_TEST):z(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c={},l=new WeakMap,u={},d={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,S=null,C=null,w=null,T=new Y(0,0,0),E=0,D=!1,O=null,k=null,A=null,j=null,M=null,N=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),P=!1,ee=0,F=e.getParameter(e.VERSION);F.indexOf(`WebGL`)===-1?F.indexOf(`OpenGL ES`)!==-1&&(ee=parseFloat(/^OpenGL ES (\d)/.exec(F)[1]),P=ee>=2):(ee=parseFloat(/^WebGL (\d)/.exec(F)[1]),P=ee>=1);let I=null,L={},te=e.getParameter(e.SCISSOR_BOX),ne=e.getParameter(e.VIEWPORT),re=new Ce().fromArray(te),ie=new Ce().fromArray(ne);function ae(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let R={};R[e.TEXTURE_2D]=ae(e.TEXTURE_2D,e.TEXTURE_2D,1),R[e.TEXTURE_CUBE_MAP]=ae(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),R[e.TEXTURE_2D_ARRAY]=ae(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),R[e.TEXTURE_3D]=ae(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),oe(e.DEPTH_TEST),o.setFunc(3),de(!1),U(1),oe(e.CULL_FACE),V(0);function oe(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function z(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function se(t,n){return f[t]!==n&&(e.bindFramebuffer(t,n),f[t]=n,t===e.DRAW_FRAMEBUFFER&&(f[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(f[e.DRAW_FRAMEBUFFER]=n),!0)}function B(t,n){let r=m,i=!1;if(t){r=p.get(n),r===void 0&&(r=[],p.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function ce(t){return h!==t&&(e.useProgram(t),h=t,!0)}let le={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};le[103]=e.MIN,le[104]=e.MAX;let ue={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function V(t,n,r,i,a,o,s,c,l,u){if(t===0)g===!0&&(z(e.BLEND),g=!1);else if(g===!1&&(oe(e.BLEND),g=!0),t!==5){if(t!==_||u!==D){if((v!==100||S!==100)&&(e.blendEquation(e.FUNC_ADD),v=100,S=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:x(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:x(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:x(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:x(`WebGLState: Invalid blending: `,t)}y=null,b=null,C=null,w=null,T.set(0,0,0),E=0,_=t,D=u}}else a||=n,o||=r,s||=i,(n!==v||a!==S)&&(e.blendEquationSeparate(le[n],le[a]),v=n,S=a),(r!==y||i!==b||o!==C||s!==w)&&(e.blendFuncSeparate(ue[r],ue[i],ue[o],ue[s]),y=r,b=i,C=o,w=s),(c.equals(T)===!1||l!==E)&&(e.blendColor(c.r,c.g,c.b,l),T.copy(c),E=l),_=t,D=!1}function H(t,n){t.side===2?z(e.CULL_FACE):oe(e.CULL_FACE);let r=t.side===1;n&&(r=!r),de(r),t.blending===1&&t.transparent===!1?V(0):V(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),pe(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?oe(e.SAMPLE_ALPHA_TO_COVERAGE):z(e.SAMPLE_ALPHA_TO_COVERAGE)}function de(t){O!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),O=t)}function U(t){t===0?z(e.CULL_FACE):(oe(e.CULL_FACE),t!==k&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),k=t}function fe(t){t!==A&&(P&&e.lineWidth(t),A=t)}function pe(t,n,r){t?(oe(e.POLYGON_OFFSET_FILL),(j!==n||M!==r)&&(j=n,M=r,o.getReversed()&&(n=-n,r=-r),e.polygonOffset(n,r))):z(e.POLYGON_OFFSET_FILL)}function me(t){t?oe(e.SCISSOR_TEST):z(e.SCISSOR_TEST)}function he(t){t===void 0&&(t=e.TEXTURE0+N-1),I!==t&&(e.activeTexture(t),I=t)}function ge(t,n,r){r===void 0&&(r=I===null?e.TEXTURE0+N-1:I);let i=L[r];i===void 0&&(i={type:void 0,texture:void 0},L[r]=i),(i.type!==t||i.texture!==n)&&(I!==r&&(e.activeTexture(r),I=r),e.bindTexture(t,n||R[t]),i.type=t,i.texture=n)}function _e(){let t=L[I];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function ve(){try{e.compressedTexImage2D(...arguments)}catch(e){x(`WebGLState:`,e)}}function be(){try{e.compressedTexImage3D(...arguments)}catch(e){x(`WebGLState:`,e)}}function xe(){try{e.texSubImage2D(...arguments)}catch(e){x(`WebGLState:`,e)}}function Se(){try{e.texSubImage3D(...arguments)}catch(e){x(`WebGLState:`,e)}}function W(){try{e.compressedTexSubImage2D(...arguments)}catch(e){x(`WebGLState:`,e)}}function we(){try{e.compressedTexSubImage3D(...arguments)}catch(e){x(`WebGLState:`,e)}}function Te(){try{e.texStorage2D(...arguments)}catch(e){x(`WebGLState:`,e)}}function G(){try{e.texStorage3D(...arguments)}catch(e){x(`WebGLState:`,e)}}function Ee(){try{e.texImage2D(...arguments)}catch(e){x(`WebGLState:`,e)}}function De(){try{e.texImage3D(...arguments)}catch(e){x(`WebGLState:`,e)}}function Oe(t){return d[t]===void 0?e.getParameter(t):d[t]}function ke(t,n){d[t]!==n&&(e.pixelStorei(t,n),d[t]=n)}function Ae(t){re.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),re.copy(t))}function K(t){ie.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),ie.copy(t))}function je(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))}function Me(t,n,r){let i=l.get(n).get(t);c[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),c[i]=r)}function q(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},d={},I=null,L={},f={},c={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,S=null,C=null,w=null,T=new Y(0,0,0),E=0,D=!1,O=null,k=null,A=null,j=null,M=null,re.set(0,0,e.canvas.width,e.canvas.height),ie.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:oe,disable:z,bindFramebuffer:se,drawBuffers:B,useProgram:ce,setBlending:V,setMaterial:H,setFlipSided:de,setCullFace:U,setLineWidth:fe,setPolygonOffset:pe,setScissorTest:me,activeTexture:he,bindTexture:ge,unbindTexture:_e,compressedTexImage2D:ve,compressedTexImage3D:be,texImage2D:Ee,texImage3D:De,pixelStorei:ke,getParameter:Oe,updateUBOMapping:je,uniformBlockBinding:Me,texStorage2D:Te,texStorage3D:G,texSubImage2D:xe,texSubImage3D:Se,compressedTexSubImage2D:W,compressedTexSubImage3D:we,scissor:Ae,viewport:K,reset:q}}function Ai(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Ie,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,h=new FinalizationRegistry(e=>m.delete(e)),g=!1;try{g=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function _(e,t){return g?new OffscreenCanvas(e,t):et(`canvas`)}function v(e,t,n){let r=1,i=be(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=_(n,a));let o=t?_(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),B(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&B(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function y(e){return e.generateMipmaps}function b(t){e.generateMipmap(t)}function S(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function C(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];B(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&(c=t.get(`EXT_texture_norm16`),c||B(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?q:Fe.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function w(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,B(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function T(e,t){return y(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function E(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),h.register(e,t,t)}function D(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),h.unregister(t))}function O(e){A(e.target)}function k(e){j(e.target)}function A(e){e.removeEventListener(`dispose`,O),D(e),M(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function j(e){e.removeEventListener(`dispose`,k),D(e),P(e)}function M(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&N(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}function N(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}function P(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&A(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}let ee=0;function F(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function I(t,i){let a=r.get(t);if(t.isVideoTexture&&ve(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)B(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)B(`WebGLRenderer: Texture marked for update but image is incomplete`);else{z(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function L(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?le(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let te={[se]:e.REPEAT,[xt]:e.CLAMP_TO_EDGE,[Qe]:e.MIRRORED_REPEAT},ne={[V]:e.NEAREST,[_e]:e.NEAREST_MIPMAP_NEAREST,[fe]:e.NEAREST_MIPMAP_LINEAR,[st]:e.LINEAR,[Je]:e.LINEAR_MIPMAP_NEAREST,[it]:e.LINEAR_MIPMAP_LINEAR},re={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function ie(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&B(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,te[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,te[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,te[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,ne[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,ne[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,re[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function ae(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,O),E(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=F(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&N(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function R(e,t,n){return Math.floor(Math.floor(e/n)/t)}function oe(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=R(n.start,r.width,4),c=R(t.start,r.width,4);n.start<=i+1&&a===c&&R(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function z(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=ae(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=Fe.getPrimaries(Fe.workingColorSpace),r=o.colorSpace===``?null:Fe.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let t=v(o.image,!1,i.maxTextureSize);t=ye(o,t);let r=a.convert(o.format,o.colorSpace),p=a.convert(o.type),m=C(o.internalFormat,r,p,o.normalized,o.colorSpace,o.isVideoTexture);ie(c,o);let h,g=o.mipmaps,_=o.isVideoTexture!==!0,x=f.__version===void 0||l===!0,S=u.dataReady,E=T(o,t);if(o.isDepthTexture)m=w(o.format===ce,o.type),x&&(_?n.texStorage2D(e.TEXTURE_2D,1,m,t.width,t.height):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,null));else if(o.isDataTexture){if(g.length>0){_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],_?S&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data);o.generateMipmaps=!1}else _?(x&&n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height),S&&oe(o,t,r,p)):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,t.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){_&&x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,g[0].width,g[0].height,t.depth);for(let i=0,a=g.length;i<a;i++)if(h=g[i],o.format!==1023){if(r!==null){if(_){if(S){if(o.layerUpdates.size>0){let t=ue(h.width,h.height,o.format,o.type);for(let a of o.layerUpdates){let o=h.data.subarray(a*t/h.data.BYTES_PER_ELEMENT,(a+1)*t/h.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,a,h.width,h.height,1,r,o)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,h.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,h.data,0,0)}else B(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else _?S&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,p,h.data):n.texImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,r,p,h.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],o.format===1023?_?S&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data):r===null?B(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):_?S&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,h.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,h.data)}}else if(o.isDataArrayTexture){if(_){if(x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,t.width,t.height,t.depth),S){if(o.layerUpdates.size>0){let i=ue(t.width,t.height,o.format,o.type);for(let a of o.layerUpdates){let o=t.data.subarray(a*i/t.data.BYTES_PER_ELEMENT,(a+1)*i/t.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,t.width,t.height,1,r,p,o)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,t.width,t.height,t.depth,0,r,p,t.data)}else if(o.isData3DTexture)_?(x&&n.texStorage3D(e.TEXTURE_3D,E,m,t.width,t.height,t.depth),S&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)):n.texImage3D(e.TEXTURE_3D,0,m,t.width,t.height,t.depth,0,r,p,t.data);else if(o.isFramebufferTexture){if(x){if(_)n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height);else{let i=t.width,a=t.height;for(let t=0;t<E;t++)n.texImage2D(e.TEXTURE_2D,t,m,i,a,0,r,p,null),i>>=1,a>>=1}}}else if(o.isHTMLTexture){if(`texElementImage2D`in e){let n=e.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),t.parentNode!==n){n.appendChild(t),d.add(o),n.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(g.length>0){if(_&&x){let t=be(g[0]);n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height)}for(let t=0,i=g.length;t<i;t++)h=g[t],_?S&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,r,p,h):n.texImage2D(e.TEXTURE_2D,t,m,r,p,h);o.generateMipmaps=!1}else if(_){if(x){let r=be(t);n.texStorage2D(e.TEXTURE_2D,E,m,r.width,r.height)}S&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,r,p,t)}else n.texImage2D(e.TEXTURE_2D,0,m,r,p,t);y(o)&&o.mipmapsAutoUpdate===!0&&b(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function le(t,o,s){if(o.image.length!==6)return;let c=ae(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=Fe.getPrimaries(Fe.workingColorSpace),r=o.colorSpace===``?null:Fe.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=v(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=ye(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),x=C(o.internalFormat,g,_,o.normalized,o.colorSpace),S=o.isVideoTexture!==!0,E=u.__version===void 0||c===!0,D=l.dataReady,O=T(o,h);ie(e.TEXTURE_CUBE_MAP,o);let k;if(o.isDepthTexture){if(x=w(o.format===ce,o.type),E){if(S)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,x,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,h.width,h.height,0,g,_,null)}}else if(f){S&&E&&n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,h.width,h.height);for(let t=0;t<6;t++){k=m[t].mipmaps;for(let r=0;r<k.length;r++){let i=k[r];o.format===1023?S?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,g,_,i.data):g===null?B(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):S?D&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,i.data)}}}else{if(k=o.mipmaps,S&&E){k.length>0&&O++;let t=be(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,t.width,t.height)}for(let t=0;t<6;t++)if(p){S?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<k.length;r++){let i=k[r].image[t].image;S?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,i.width,i.height,0,g,_,i.data)}}else{S?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,g,_,m[t]);for(let r=0;r<k.length;r++){let i=k[r];S?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,g,_,i.image[t])}}}y(o)&&o.mipmapsAutoUpdate===!0&&b(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function H(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=C(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),ge(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,he(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function de(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=w(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;ge(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,he(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,he(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=C(o.internalFormat,c,l,o.normalized,o.colorSpace);ge(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,he(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,he(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function U(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?L(i.depthTexture,0):I(i.depthTexture,0);let u=c.__webglTexture,d=he(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)ge(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)ge(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function pe(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)U(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?U(i.__webglFramebuffer[0],t,0):U(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),de(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),de(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let me=[];function he(e){return Math.min(i.maxSamples,e.samples)}function ge(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function ve(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}function ye(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(Fe.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&B(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):x(`WebGLTextures: Unsupported texture color space:`,n)),t}function be(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=ee;return e>=i.maxTextures&&B(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),ee+=1,e},this.resetTextureUnits=function(){ee=0},this.getTextureUnits=function(){return ee},this.setTextureUnits=function(e){ee=e},this.setTexture2D=I,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?z(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?z(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=L,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&H(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&pe(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,k),E(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&ge(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=C(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=he(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),de(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),ie(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)H(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else H(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);y(i)?b(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),ie(c,a),H(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),y(a)&&b(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),ie(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)H(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else H(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);y(i)?b(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&pe(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(y(a)&&a.mipmapsAutoUpdate===!0){let t=S(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),b(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(ge(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(me.length=0,me.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&me.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,me))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=pe,this.setupFrameBufferTexture=H,this.useMultisampledRTT=ge,this.dispose=function(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?j(t):A(t))}m.clear(),d.clear()}}function ji(e,t){function n(n,r=``){let i,a=Fe.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var Mi=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Ni=`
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

}`,Pi=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new ve(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new lt({vertexShader:Mi,fragmentShader:Ni,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Tt(new L(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Fi=class extends z{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new Pi,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new Ie,w=null,T=null,E=new C;E.viewport=new Ce;let D=new C;D.viewport=new Ce;let O=[E,D],k=new ft,j=null,M=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new A,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new A,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new A,b[e]=t),t.getHandSpace()};function N(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function P(){r.removeEventListener(`select`,N),r.removeEventListener(`selectstart`,N),r.removeEventListener(`selectend`,N),r.removeEventListener(`squeeze`,N),r.removeEventListener(`squeezestart`,N),r.removeEventListener(`squeezeend`,N),r.removeEventListener(`end`,P),r.removeEventListener(`inputsourceschange`,ee);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}j=null,M=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,ne.stop(),n.isPresenting=!1,e.setPixelRatio(w),e.setSize(S.width,S.height,!1),T!==null){let e=T.camera;e.fov=T.fov,e.zoom=T.zoom,e.updateProjectionMatrix(),T=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&B(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&B(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if(r=l,r!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,N),r.addEventListener(`selectstart`,N),r.addEventListener(`selectend`,N),r.addEventListener(`squeeze`,N),r.addEventListener(`squeezestart`,N),r.addEventListener(`squeezeend`,N),r.addEventListener(`end`,P),r.addEventListener(`inputsourceschange`,ee),_.xrCompatible!==!0&&await t.makeXRCompatible(),w=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?ce:Ye,a=_.stencil?rt:Ge);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new Te(d.textureWidth,d.textureHeight,{format:Be,type:Ue,depthTexture:new H(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new Te(f.framebufferWidth,f.framebufferHeight,{format:Be,type:Ue,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),ne.setContext(r),ne.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function ee(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function F(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),k.near=D.near=E.near=t,k.far=D.far=E.far=n,(j!==k.near||M!==k.far)&&(r.updateRenderState({depthNear:k.near,depthFar:k.far}),j=k.near,M=k.far),k.layers.mask=e.layers.mask|6,E.layers.mask=k.layers.mask&-5,D.layers.mask=k.layers.mask&-3;let i=e.parent,a=k.cameras;F(k,i);for(let e=0;e<a.length;e++)F(a[e],i);k.projectionMatrix.copy(E.projectionMatrix),k.projectionMatrixInverse.copy(E.projectionMatrixInverse),T===null&&e.isPerspectiveCamera&&(T={camera:e,fov:e.fov,zoom:e.zoom}),I(e,k,i)};function I(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=Ae*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return k},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(k)},this.getCameraTexture=function(e){return g[e]};let L=null;function te(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==k.cameras.length&&(k.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=O[n];o===void 0&&(o=new C,o.layers.enable(n),o.viewport=new Ce,O[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(k.matrix.copy(o.matrix),k.matrix.decompose(k.position,k.quaternion,k.scale)),i===!0&&k.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new ve,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}L&&L(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}let ne=new Nt;ne.setAnimationLoop(te),this.setAnimationLoop=function(e){L=e},this.dispose=function(){}}},Ii=new T,Li=new W;Li.set(-1,0,0,0,1,0,0,0,1);function Ri(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,U(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(Ii.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(Li),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function zi(e,t,n,r){let i={},a={};function o(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])}function s(e,n){let o=i[e.id];o===void 0&&(m(e),o=c(e),i[e.id]=o,e.addEventListener(`dispose`,g));let s=n.program;r.updateUBOMapping(e,s);let u=t.render.frame;a[e.id]!==u&&(l(e),a[e.id]=u)}function c(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}function l(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)u(t[n],e,n,a);else u(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function u(t,n,r,i){if(f(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=h(i,!0);d(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else d(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function d(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function f(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)p(i[n],e,n)===!0&&(t=!0);return t}return p(i,r,a)}function p(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function m(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=h(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function h(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?B(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):B(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function g(t){let n=t.target;n.removeEventListener(`dispose`,g),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function _(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}return{bind:o,update:s,dispose:_}}var Bi=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Vi=null;function Hi(){return Vi===null&&(Vi=new $e(Bi,16,16,Xe,ae),Vi.name=`DFG_LUT`,Vi.minFilter=st,Vi.magFilter=st,Vi.wrapS=xt,Vi.wrapT=xt,Vi.generateMipmaps=!1,Vi.needsUpdate=!0),Vi}var Ui=class{constructor(e={}){let{canvas:t=me(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=Ue}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([gt,le,ne]),g=new Set([Ue,Ge,Ot,rt,Me,St]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[]},b=null,S=null,C=[],w=[],E=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let D=this,O=!1,k=null,A=null,j=null,M=null;this._outputColorSpace=ke;let N=0,P=0,F=null,I=-1,L=null,te=new Ce,ie=new Ce,R=null,oe=new Y(0),z=0,se=t.width,ce=t.height,ue=1,V=null,H=null,de=new Ce(0,0,se,ce),U=new Ce(0,0,se,ce),fe=!1,pe=new Oe,he=new ee,_e=!1,ve=!1,ye=new T,be=new J,xe=new Ce,Se={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},W=!1;function we(){return F===null?ue:1}let G=n;function Ee(e,n){return t.getContext(e,n)}let De,Ae,K,je,q,Ne,Pe,Ie,Le,Re,ze,Be,Ve,He,We,Ke,qe,Je,Ye,Xe,Ze,Qe,$e;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,nt,!1),t.addEventListener(`webglcontextrestored`,at,!1),t.addEventListener(`webglcontextcreationerror`,ot,!1),G===null){let t=`webgl2`;if(G=Ee(t,e),G===null)throw Ee(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}et()}catch(e){throw t.removeEventListener(`webglcontextlost`,nt,!1),t.removeEventListener(`webglcontextrestored`,at,!1),t.removeEventListener(`webglcontextcreationerror`,ot,!1),x(`WebGLRenderer: `+e.message),e}function et(){De=new ln(G),De.init(),Ze=new ji(G,De),Ae=new Ht(G,De,e,Ze),K=new ki(G,De),Ae.reversedDepthBuffer&&d&&K.buffers.depth.setReversed(!0),A=G.createFramebuffer(),j=G.createFramebuffer(),M=G.createFramebuffer(),je=new fn(G),q=new li,Ne=new Ai(G,De,K,q,Ae,Ze,je),Pe=new cn(D),Ie=new Pt(G),Qe=new Bt(G,Ie),Le=new un(G,Ie,je,Qe),Re=new mn(G,Le,Ie,Qe,je),Je=new pn(G,Ae,Ne),We=new Ut(q),ze=new ci(D,Pe,De,Ae,Qe,We),Be=new Ri(D,q),Ve=new pi,He=new bi(De),qe=new zt(D,Pe,K,Re,p,s),Ke=new Oi(D,Re,Ae),$e=new zi(G,je,Ae,K),Ye=new Vt(G,De,je),Xe=new dn(G,De,je),je.programs=ze.programs,D.capabilities=Ae,D.extensions=De,D.properties=q,D.renderLists=Ve,D.shadowMap=Ke,D.state=K,D.info=je}m!==1009&&(E=new gn(m,t.width,t.height,o,r,i));let tt=new Fi(D,G);this.xr=tt,this.getContext=function(){return G},this.getContextAttributes=function(){return G.getContextAttributes()},this.forceContextLoss=function(){let e=De.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=De.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return ue},this.setPixelRatio=function(e){e!==void 0&&(ue=e,this.setSize(se,ce,!1))},this.getSize=function(e){return e.set(se,ce)},this.setSize=function(e,n,r=!0){tt.isPresenting?B(`WebGLRenderer: Can't change size while VR device is presenting.`):(se=e,ce=n,t.width=Math.floor(e*ue),t.height=Math.floor(n*ue),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),E!==null&&E.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(se*ue,ce*ue).floor()},this.setDrawingBufferSize=function(e,n,r){se=e,ce=n,ue=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)x(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){B(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}E.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(te)},this.getViewport=function(e){return e.copy(de)},this.setViewport=function(e,t,n,r){e.isVector4?de.set(e.x,e.y,e.z,e.w):de.set(e,t,n,r),K.viewport(te.copy(de).multiplyScalar(we()).round())},this.getScissor=function(e){return e.copy(U)},this.setScissor=function(e,t,n,r){e.isVector4?U.set(e.x,e.y,e.z,e.w):U.set(e,t,n,r),K.scissor(ie.copy(U).multiplyScalar(we()).round())},this.getScissorTest=function(){return fe},this.setScissorTest=function(e){K.setScissorTest(fe=e)},this.setOpaqueSort=function(e){V=e},this.setTransparentSort=function(e){H=e},this.getClearColor=function(e){return e.copy(qe.getClearColor())},this.setClearColor=function(){qe.setClearColor(...arguments)},this.getClearAlpha=function(){return qe.getClearAlpha()},this.setClearAlpha=function(){qe.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(F!==null){let t=F.texture.format;e=h.has(t)}if(e){let e=F.texture.type,t=g.has(e),n=qe.getClearColor(),r=qe.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,G.clearBufferuiv(G.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,G.clearBufferiv(G.COLOR,0,v))}else r|=G.COLOR_BUFFER_BIT}t&&(r|=G.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=G.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&G.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),k=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,nt,!1),t.removeEventListener(`webglcontextrestored`,at,!1),t.removeEventListener(`webglcontextcreationerror`,ot,!1),qe.dispose(),Ve.dispose(),He.dispose(),Ne.dispose(),q.dispose(),Pe.dispose(),Re.dispose(),Le.dispose(),Qe.dispose(),$e.dispose(),ze.dispose(),tt.dispose(),tt.removeEventListener(`sessionstart`,pt),tt.removeEventListener(`sessionend`,mt),ht.stop()};function nt(e){e.preventDefault(),ge(`WebGLRenderer: Context Lost.`),O=!0}function at(){ge(`WebGLRenderer: Context Restored.`),O=!1;let e=je.autoReset,t=Ke.enabled,n=Ke.autoUpdate,r=Ke.needsUpdate,i=Ke.type;et(),je.autoReset=e,Ke.enabled=t,Ke.autoUpdate=n,Ke.needsUpdate=r,Ke.type=i}function ot(e){x(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function st(e){let t=e.target;t.removeEventListener(`dispose`,st),ct(t)}function ct(e){lt(e),q.remove(e)}function lt(e){let t=q.get(e).programs;t!==void 0&&(t.forEach(function(e){ze.releaseProgram(e)}),e.isShaderMaterial&&ze.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=Se);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=At(e,t,n,r,i);K.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=Le.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;Qe.setup(i,r,s,n,c);let h,g=Ye;if(c!==null&&(h=Ie.get(c),g=Xe,g.setIndex(h)),i.isMesh)r.wireframe===!0?(K.setLineWidth(r.wireframeLinewidth*we()),g.setMode(G.LINES)):g.setMode(G.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),K.setLineWidth(e*we()),i.isLineSegments?g.setMode(G.LINES):i.isLineLoop?g.setMode(G.LINE_LOOP):g.setMode(G.LINE_STRIP)}else i.isPoints?g.setMode(G.POINTS):i.isSprite&&g.setMode(G.TRIANGLES);if(i.isBatchedMesh){if(De.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?Ie.get(c).bytesPerElement:1,o=q.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(G,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function ut(e,t,n,r){k!==null&&e.isNodeMaterial&&k.setObject(r,e),_e===!0&&We.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,Tt(e,t,r),e.side=0,e.needsUpdate=!0,Tt(e,t,r),e.side=2):Tt(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),k!==null&&k.renderStart(e,t,n),S=He.get(n),S.init(t),w.push(S),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(S.pushLight(e),e.castShadow&&S.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(S.pushLight(e),e.castShadow&&S.pushShadow(e))}),S.setupLights(),k!==null&&k.updateLights(S.state.lightsArray),ve=this.localClippingEnabled,_e=We.init(this.clippingPlanes,ve),_e===!0&&We.setGlobalState(this.clippingPlanes,t),k!==null&&Ke.render(S.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];ut(o,n,t,e),r.add(o)}else ut(i,n,t,e),r.add(i)}}),S=w.pop(),k!==null&&k.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=q.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}De.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let dt=null;function ft(e){dt&&dt(e)}function pt(){ht.stop()}function mt(){ht.start()}let ht=new Nt;ht.setAnimationLoop(ft),typeof self<`u`&&ht.setContext(self),this.setAnimationLoop=function(e){dt=e,tt.setAnimationLoop(e),e===null?ht.stop():ht.start()},tt.addEventListener(`sessionstart`,pt),tt.addEventListener(`sessionend`,mt),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){x(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(O===!0)return;k!==null&&k.renderStart(e,t);let n=tt.enabled===!0&&tt.isPresenting===!0,r=E!==null&&(F===null||n)&&E.begin(D,F);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),tt.enabled===!0&&tt.isPresenting===!0&&(E===null||E.isCompositing()===!1)&&(tt.cameraAutoUpdate===!0&&tt.updateCamera(t),t=tt.getCamera()),e.isScene===!0&&e.onBeforeRender(D,e,t,F),S=He.get(e,w.length),S.init(t),S.state.textureUnits=Ne.getTextureUnits(),w.push(S),ye.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?he.setFromArrayCamera(t):pe.setFromProjectionMatrix(ye,wt,t.reversedDepth),ve=this.localClippingEnabled,_e=We.init(this.clippingPlanes,ve),b=Ve.get(e,C.length),b.init(),C.push(b),this.info.render.frame++,tt.enabled===!0&&tt.isPresenting===!0){let e=D.xr.getDepthSensingMesh();e!==null&&_t(e,t,-1/0,D.sortObjects)}_t(e,t,0,D.sortObjects),b.finish(),k!==null&&k.updateLights(S.state.lightsArray),D.sortObjects===!0&&b.sort(V,H),W=tt.enabled===!1||tt.isPresenting===!1||tt.hasDepthSensing()===!1,W&&qe.addToRenderList(b,e),this.info.autoReset===!0&&this.info.reset(),_e===!0&&We.beginShadows();let i=S.state.shadowsArray;if(Ke.render(i,e,t),_e===!0&&We.endShadows(),(r&&E.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(S.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)yt(n,r,e,i[t]);W&&qe.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];vt(b,e,n,n.viewport)}}else r.length>0&&yt(n,r,e,t),W&&qe.render(e),vt(b,e,t)}F!==null&&P===0&&(Ne.updateMultisampleRenderTarget(F),Ne.updateRenderTargetMipmap(F)),r&&E.end(D),e.isScene===!0&&e.onAfterRender(D,e,t),Qe.resetDefaultState(),I=-1,L=null,w.pop(),w.length>0?(S=w[w.length-1],Ne.setTextureUnits(S.state.textureUnits),_e===!0&&We.setGlobalState(D.clippingPlanes,S.state.camera)):S=null,C.pop(),b=C.length>0?C[C.length-1]:null,k!==null&&k.renderEnd()};function _t(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)S.pushLight(e),e.castShadow&&S.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?he:pe;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&xe.setFromMatrixPosition(e.matrixWorld).applyMatrix4(ye);let i=Re.update(e),a=e.material;a.visible&&b.push(e,i,a,n,xe.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?he:pe;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=Re.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),xe.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),xe.copy(e.boundingSphere.center)),xe.applyMatrix4(e.matrixWorld).applyMatrix4(ye)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,xe.z,s,t)}}else a.visible&&b.push(e,i,a,n,xe.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)_t(i[e],t,n,r)}function vt(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;S.setupLightsView(n),_e===!0&&We.setGlobalState(D.clippingPlanes,n),r&&K.viewport(te.copy(r)),i.length>0&&bt(i,t,n),a.length>0&&bt(a,t,n),o.length>0&&bt(o,t,n),K.buffers.depth.setTest(!0),K.buffers.depth.setMask(!0),K.buffers.color.setMask(!0),K.setPolygonOffset(!1)}function yt(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(S.state.transmissionRenderTarget[r.id]===void 0){let e=De.has(`EXT_color_buffer_half_float`)||De.has(`EXT_color_buffer_float`);S.state.transmissionRenderTarget[r.id]=new Te(1,1,{generateMipmaps:!0,type:e?ae:Ue,minFilter:it,samples:Math.max(4,Ae.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Fe.workingColorSpace})}let a=S.state.transmissionRenderTarget[r.id],o=r.viewport||te;a.setSize(o.z*D.transmissionResolutionScale,o.w*D.transmissionResolutionScale);let s=D.getRenderTarget(),c=D.getActiveCubeFace(),l=D.getActiveMipmapLevel();D.setRenderTarget(a),D.getClearColor(oe),z=D.getClearAlpha(),z<1&&D.setClearColor(0xffffff,.5),D.clear(),W&&qe.render(n);let u=D.toneMapping;D.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),S.setupLightsView(r),_e===!0&&We.setGlobalState(D.clippingPlanes,r),bt(e,n,r),Ne.updateMultisampleRenderTarget(a),Ne.updateRenderTargetMipmap(a),De.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,xt(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(Ne.updateMultisampleRenderTarget(a),Ne.updateRenderTargetMipmap(a))}D.setRenderTarget(s,c,l),D.setClearColor(oe,z),d!==void 0&&(r.viewport=d),D.toneMapping=u}function bt(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&xt(o,t,n,s,l,c)}}function xt(e,t,n,r,i,a){k!==null&&i.isNodeMaterial&&k.setObject(e,i),e.onBeforeRender(D,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(D,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,D.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,D.renderBufferDirect(n,t,r,i,e,a),i.side=2):D.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(D,t,n,r,i,a)}function Ct(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function Tt(e,t,n){t.isScene!==!0&&(t=Se);let r=q.get(e),i=S.state.lights,a=S.state.shadowsArray,o=i.state.version,s=ze.getParameters(e,i.state,a,t,n,S.state.lightProbeGridArray),c=ze.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=Pe.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,st),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return kt(e,s),d}else s.uniforms=ze.getUniforms(e),k!==null&&e.isNodeMaterial&&k.build(e,n,s),e.onBeforeCompile(s,D),d=ze.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=We.uniform),kt(e,s),r.needsLights=Mt(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=Ct(S.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function Et(e,t,n,r,i){let a=q.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=Tt(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function Dt(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=Tr.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function kt(e,t){let n=q.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function At(e,t,n,r,i){t.isScene!==!0&&(t=Se),Ne.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=F===null?D.outputColorSpace:F.isXRRenderTarget===!0?F.texture.colorSpace:Fe.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=Pe.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(F===null||F.isXRRenderTarget===!0)&&(h=D.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=q.get(r),b=S.state.lights;if(_e===!0&&(ve===!0||e!==L)){let t=e===L&&r.id===I;We.setState(r,e,t)}let x=!1,C=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?x=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==We.numPlanes||v.numIntersection!==We.numIntersection)?x=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===Ct(S.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(C=!0):x=!0:x=!0:(x=!0,v.__version=r.version);let w=v.currentProgram;(x===!0||C===!0)&&(w=C===!0?Et(r,t,i,s,h):Tt(r,t,i),k&&r.isNodeMaterial&&k.onUpdateProgram(r,w,v));let T=!1,E=!1,O=!1,A=w.getUniforms(),j=v.uniforms;if(K.useProgram(w.program)&&(T=!0,E=!0,O=!0),r.id!==I&&(I=r.id,E=!0),T||L!==e){K.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),A.setValue(G,`projectionMatrix`,e.projectionMatrix),A.setValue(G,`viewMatrix`,e.matrixWorldInverse);let t=A.map.cameraPosition;t!==void 0&&t.setValue(G,be.setFromMatrixPosition(e.matrixWorld)),Ae.logarithmicDepthBuffer&&A.setValue(G,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&A.setValue(G,`isOrthographic`,e.isOrthographicCamera===!0),L!==e&&(L=e,E=!0,O=!0)}if(v.needsLights&&(b.state.sunShadowMap.length>0&&A.setValue(G,`sunShadowMap`,b.state.sunShadowMap,Ne),b.state.directionalShadowMap.length>0&&A.setValue(G,`directionalShadowMap`,b.state.directionalShadowMap,Ne),b.state.spotShadowMap.length>0&&A.setValue(G,`spotShadowMap`,b.state.spotShadowMap,Ne),b.state.pointShadowMap.length>0&&A.setValue(G,`pointShadowMap`,b.state.pointShadowMap,Ne)),i.isSkinnedMesh){A.setOptional(G,i,`bindMatrix`),A.setOptional(G,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),A.setValue(G,`boneTexture`,e.boneTexture,Ne))}i.isBatchedMesh&&(A.setOptional(G,i,`batchingTexture`),A.setValue(G,`batchingTexture`,i._matricesTexture,Ne),A.setOptional(G,i,`batchingIdTexture`),A.setValue(G,`batchingIdTexture`,i._indirectTexture,Ne),A.setOptional(G,i,`batchingColorTexture`),i._colorsTexture!==null&&A.setValue(G,`batchingColorTexture`,i._colorsTexture,Ne));let M=n.morphAttributes;if((M.position!==void 0||M.normal!==void 0||M.color!==void 0)&&Je.update(i,n,w),(E||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,A.setValue(G,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(j.envMapIntensity.value=t.environmentIntensity),j.dfgLUT!==void 0&&(j.dfgLUT.value=Hi()),E){if(A.setValue(G,`toneMappingExposure`,D.toneMappingExposure),v.needsLights&&jt(j,O),a&&r.fog===!0&&Be.refreshFogUniforms(j,a),Be.refreshMaterialUniforms(j,r,ue,ce,S.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=y,t=0;for(let n of S.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;j.probesSH.value=e.textures,j.probesMin.value=e.min,j.probesMax.value=e.max,j.probesResolution.value=e.resolution}Tr.upload(G,Dt(v),j,Ne)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(Tr.upload(G,Dt(v),j,Ne),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&A.setValue(G,`center`,i.center),A.setValue(G,`modelViewMatrix`,i.modelViewMatrix),A.setValue(G,`normalMatrix`,i.normalMatrix),A.setValue(G,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];$e.update(n,w),$e.bind(n,w)}}return w}function jt(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function Mt(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return N},this.getActiveMipmapLevel=function(){return P},this.getRenderTarget=function(){return F},this.setRenderTargetTextures=function(e,t,n){let r=q.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),q.get(e.texture).__webglTexture=t,q.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=q.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){F=e,N=t,P=n;let r=null,i=!1,a=!1;if(e){let o=q.get(e);if(o.__useDefaultFramebuffer!==void 0){K.bindFramebuffer(G.FRAMEBUFFER,o.__webglFramebuffer),te.copy(e.viewport),ie.copy(e.scissor),R=e.scissorTest,K.viewport(te),K.scissor(ie),K.setScissorTest(R),I=-1;return}if(o.__webglFramebuffer===void 0)Ne.setupRenderTarget(e);else if(o.__hasExternalTextures)Ne.rebindTextures(e,q.get(e.texture).__webglTexture,q.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&q.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);Ne.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=q.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&Ne.useMultisampledRTT(e)===!1?q.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,te.copy(e.viewport),ie.copy(e.scissor),R=e.scissorTest}else te.copy(de).multiplyScalar(ue).floor(),ie.copy(U).multiplyScalar(ue).floor(),R=fe;if(n!==0&&(r=A),K.bindFramebuffer(G.FRAMEBUFFER,r)&&K.drawBuffers(e,r),K.viewport(te),K.scissor(ie),K.setScissorTest(R),i){let r=q.get(e.texture);G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=q.get(e.textures[t]);G.framebufferTextureLayer(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=q.get(e.texture);G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,t.__webglTexture,n)}I=-1};function X(e){let t=q.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Ae.textureFormatReadable(e.format),t.__typeReadable=Ae.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){x(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=q.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){K.bindFramebuffer(G.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&G.readBuffer(G.COLOR_ATTACHMENT0+s);let u=X(o);if(u.__formatReadable===!1){x(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){x(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&G.readPixels(t,n,r,i,Ze.convert(c),Ze.convert(l),a)}finally{let e=F===null?null:q.get(F).__webglFramebuffer;K.bindFramebuffer(G.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=q.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){K.bindFramebuffer(G.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&G.readBuffer(G.COLOR_ATTACHMENT0+s);let d=X(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=G.createBuffer();G.bindBuffer(G.PIXEL_PACK_BUFFER,f),G.bufferData(G.PIXEL_PACK_BUFFER,a.byteLength,G.STREAM_READ),G.readPixels(t,n,r,i,Ze.convert(l),Ze.convert(u),0),G.bindBuffer(G.PIXEL_PACK_BUFFER,null);let p=F===null?null:q.get(F).__webglFramebuffer;K.bindFramebuffer(G.FRAMEBUFFER,p);let m=G.fenceSync(G.SYNC_GPU_COMMANDS_COMPLETE,0);return G.flush(),await re(G,m,4),G.bindBuffer(G.PIXEL_PACK_BUFFER,f),G.getBufferSubData(G.PIXEL_PACK_BUFFER,0,a),G.bindBuffer(G.PIXEL_PACK_BUFFER,null),G.deleteBuffer(f),G.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;Ne.setTexture2D(e,0),G.copyTexSubImage2D(G.TEXTURE_2D,n,0,0,o,s,i,a),K.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=Ze.convert(t.format),_=Ze.convert(t.type),v;t.isData3DTexture?(Ne.setTexture3D(t,0),v=G.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(Ne.setTexture2DArray(t,0),v=G.TEXTURE_2D_ARRAY):(Ne.setTexture2D(t,0),v=G.TEXTURE_2D),K.activeTexture(G.TEXTURE0),K.pixelStorei(G.UNPACK_FLIP_Y_WEBGL,t.flipY),K.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),K.pixelStorei(G.UNPACK_ALIGNMENT,t.unpackAlignment);let y=K.getParameter(G.UNPACK_ROW_LENGTH),b=K.getParameter(G.UNPACK_IMAGE_HEIGHT),x=K.getParameter(G.UNPACK_SKIP_PIXELS),S=K.getParameter(G.UNPACK_SKIP_ROWS),C=K.getParameter(G.UNPACK_SKIP_IMAGES);K.pixelStorei(G.UNPACK_ROW_LENGTH,h.width),K.pixelStorei(G.UNPACK_IMAGE_HEIGHT,h.height),K.pixelStorei(G.UNPACK_SKIP_PIXELS,l),K.pixelStorei(G.UNPACK_SKIP_ROWS,u),K.pixelStorei(G.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=q.get(e),r=q.get(t),h=q.get(n.__renderTarget),g=q.get(r.__renderTarget);K.bindFramebuffer(G.READ_FRAMEBUFFER,h.__webglFramebuffer),K.bindFramebuffer(G.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(G.framebufferTextureLayer(G.READ_FRAMEBUFFER,G.COLOR_ATTACHMENT0,q.get(e).__webglTexture,i,d+n),G.framebufferTextureLayer(G.DRAW_FRAMEBUFFER,G.COLOR_ATTACHMENT0,q.get(t).__webglTexture,a,m+n)),G.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,G.DEPTH_BUFFER_BIT,G.NEAREST);K.bindFramebuffer(G.READ_FRAMEBUFFER,null),K.bindFramebuffer(G.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||q.has(e)){let n=q.get(e),r=q.get(t);K.bindFramebuffer(G.READ_FRAMEBUFFER,j),K.bindFramebuffer(G.DRAW_FRAMEBUFFER,M);for(let e=0;e<c;e++)w?G.framebufferTextureLayer(G.READ_FRAMEBUFFER,G.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):G.framebufferTexture2D(G.READ_FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,n.__webglTexture,i),T?G.framebufferTextureLayer(G.DRAW_FRAMEBUFFER,G.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):G.framebufferTexture2D(G.DRAW_FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,r.__webglTexture,a),i===0?T?G.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):G.copyTexSubImage2D(v,a,f,p,l,u,o,s):G.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,G.COLOR_BUFFER_BIT,G.NEAREST);K.bindFramebuffer(G.READ_FRAMEBUFFER,null),K.bindFramebuffer(G.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?G.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?G.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):G.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?G.texSubImage2D(G.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?G.compressedTexSubImage2D(G.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):G.texSubImage2D(G.TEXTURE_2D,a,f,p,o,s,g,_,h);K.pixelStorei(G.UNPACK_ROW_LENGTH,y),K.pixelStorei(G.UNPACK_IMAGE_HEIGHT,b),K.pixelStorei(G.UNPACK_SKIP_PIXELS,x),K.pixelStorei(G.UNPACK_SKIP_ROWS,S),K.pixelStorei(G.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&G.generateMipmap(v),K.unbindTexture()},this.initRenderTarget=function(e){q.get(e).__webglFramebuffer===void 0&&Ne.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?Ne.setTextureCube(e,0):e.isData3DTexture?Ne.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?Ne.setTexture2DArray(e,0):Ne.setTexture2D(e,0),K.unbindTexture()},this.resetState=function(){N=0,P=0,F=null,K.reset(),Qe.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return wt}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Fe._getDrawingBufferColorSpace(e),t.unpackColorSpace=Fe._getUnpackColorSpace()}},Wi=30,Gi=6,Ki=4,qi=2,Ji=3e3,Yi=500,Xi=class{host;gl;waiting=[];timer=0;since=Wi;touched=NaN;tapped=!1;down=new Set;lifted=-1/0;constructor(e,t){this.host=t,this.gl=e.getContext(),t.addEventListener(`pointerdown`,this.onDown,{capture:!0,passive:!0}),t.addEventListener(`pointermove`,this.onMove,{capture:!0,passive:!0}),addEventListener(`pointerup`,this.onUp,{capture:!0,passive:!0}),addEventListener(`pointercancel`,this.onUp,{capture:!0,passive:!0})}onDown=e=>{this.down.add(e.pointerId),this.tapped=!0,this.mark(e)};onMove=e=>{this.down.has(e.pointerId)&&this.mark(e)};onUp=e=>{this.down.delete(e.pointerId)&&(this.lifted=performance.now(),this.tapped=!0,this.mark(e))};mark(e){let t=performance.now()-e.timeStamp;isNaN(this.touched)&&t>=0&&t<Ji&&(this.touched=e.timeStamp)}touchedSince(e){return this.down.size>0||this.lifted+Yi>e}drawn(e){let{touched:t,tapped:n,gl:r}=this;if(this.forget(),this.since++,!(this.since>=Wi||!isNaN(t)&&(n||this.since>=Gi))||this.waiting.length>=Ki)return;let i=r.fenceSync(r.SYNC_GPU_COMMANDS_COMPLETE,0);i&&(this.since=0,this.waiting.push({sync:i,at:performance.now(),touch:t,sink:e}),this.timer||=window.setTimeout(this.poll,qi))}forget(){this.touched=NaN,this.tapped=!1}poll=()=>{let{gl:e,waiting:t}=this;for(this.timer=0;t.length;){let n=t[0],r=e.clientWaitSync(n.sync,e.SYNC_FLUSH_COMMANDS_BIT,0),i=performance.now(),a=r===e.ALREADY_SIGNALED||r===e.CONDITION_SATISFIED;if(!a&&r!==e.WAIT_FAILED&&i-n.at<Ji)break;a&&n.sink.delay(i-n.at,isNaN(n.touch)?void 0:i-n.touch),e.deleteSync(n.sync),t.shift()}t.length&&(this.timer=window.setTimeout(this.poll,qi))};drop(){clearTimeout(this.timer),this.timer=0;for(let e of this.waiting)this.gl.deleteSync(e.sync);this.waiting.length=0,this.down.clear(),this.forget()}dispose(){this.drop(),this.host.removeEventListener(`pointerdown`,this.onDown,{capture:!0}),this.host.removeEventListener(`pointermove`,this.onMove,{capture:!0}),removeEventListener(`pointerup`,this.onUp,{capture:!0}),removeEventListener(`pointercancel`,this.onUp,{capture:!0})}},Zi={calls:0,tris:0};function Qi(e){let{shadowMap:t,info:n}=e,r=t.render.bind(t);t.render=(...e)=>{let{calls:t,triangles:i}=n.render;r(...e),n.autoReset&&(Zi.calls+=n.render.calls-t,Zi.tris+=n.render.triangles-i)}}function $i(){let e={...Zi};return Zi.calls=Zi.tris=0,e}function ea(e){return e.userData.lightStyle}function ta(e){let t=typeof location>`u`?null:dt(`soft`);if(!t)return;let n=e;for(let e of t.split(`,`)){let[t,r]=e.split(`:`),i=n[t],a=(r??``).split(`/`).map(Number);a.every(Number.isFinite)&&(typeof i==`number`&&a.length===1?n[t]=a[0]:Array.isArray(i)&&i.length===a.length&&(n[t]=a))}}var na=`
varying vec3 vViewPosition;
struct ToonMaterial { vec3 diffuseColor; };
uniform bool uBoard;
uniform vec3 uSoftSun;
vec3 softLight = vec3(0.0);

vec3 dayShade() { return uBoard ? vec3(0.29, 0.29, 0.50) : vec3(0.39, 0.33, 0.45); }
vec3 daySun() { return uBoard ? vec3(1.0, 0.982, 0.944) : vec3(1.0, 1.0, 0.972); }
vec3 dayAmbient() { return uBoard ? vec3(0.956, 1.028, 1.148) : vec3(1.0, 1.028, 1.067); }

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
`,ra=`
#include <colorspace_fragment>
vec3 softPixel = linearToOutputTexel(vec4(softLight + totalEmissiveRadiance, 1.0)).rgb;
gl_FragColor.rgb = mix(saturate(softPixel), saturate(gl_FragColor.rgb), 0.60);
`,ia=`packDepthToRGBA( fragCoordZ )`,aa=X.shadowmap_pars_fragment.replace(`unpackRGBAToDepth( texture2D( depths, uv ) )`,`texture2D( depths, uv ).r`),oa=Ft.depth.fragmentShader.includes(ia)&&aa!==X.shadowmap_pars_fragment,sa=e=>oa&&e.extensions.has(`EXT_color_buffer_float`),ca=(e,t)=>{sa(t)&&(e.fragmentShader=e.fragmentShader.replace(ia,`vec4( fragCoordZ )`))},la=(e,t,n,r,i,a)=>{a.onBeforeCompile=ca;let o=i.userData.steepIndices;o!==void 0&&a.side===1&&r.matrixWorld.elements[9]>Math.SQRT1_2&&i.setDrawRange(0,o)},ua={value:!1},da=new J(5,10,7),fa={value:da.clone()},pa=new WeakMap,ma=0;function ha(e,t=`daylight`,n=ga){let r=pa.get(e);if(r?.style===t)return;r?(ma++,r.style=t):(r={compile:e.onBeforeCompile,key:e.customProgramCacheKey(),style:t},pa.set(e,r));let{compile:i,key:a}=r;e.onBeforeCompile=(t,r)=>{i.call(e,t,r),t.uniforms.uBoard=ua,t.uniforms.uSoftSun=fa,n.call(e,t,r)},e.customProgramCacheKey=()=>a+`|`+t,e.needsUpdate=!0}var ga=(e,t)=>{sa(t)&&(e.fragmentShader=e.fragmentShader.replace(`#include <shadowmap_pars_fragment>`,aa)),e.fragmentShader=e.fragmentShader.replace(`#include <lights_toon_pars_fragment>`,na).replace(`#include <colorspace_fragment>`,ra)},_a=new J(3.6,10,7.8),va=new J(-7.3,10,2.8),ya=new J,ba=new J,xa=new WeakMap;function Sa(e,t){ea(e)||(ua.value=!!e.userData.daylightBoard,fa.value.copy(da),e.traverseVisible(e=>{if(e instanceof he&&e.layers.test(t.layers)){let t=ua.value?va:_a;ya.subVectors(e.position,e.target.position),ya.distanceToSquared(da)<1e-8?e.position.copy(e.target.position).add(t):ya.distanceToSquared(t)>1e-8&&fa.value.copy(ya);return}if(!(e instanceof Tt))return;let n=e.material,r=!1;if(Array.isArray(n)){let e=!1;for(let t of n)t instanceof S&&!t.userData.ownLighting&&(ha(t),e=!0,t.transparent||(r=!0));if(!e)return}else{if(!(n instanceof S)||n.userData.ownLighting)return;ha(n),r=!n.transparent}e.onBeforeShadow=la,e.receiveShadow=!0,ua.value&&!xa.has(e)&&xa.set(e,e.getWorldPosition(ba).y>=1.2),e.castShadow=r&&!(ua.value&&xa.get(e))}))}function Ca(e,t){if(ea(t))return()=>{t.traverse(e=>{e instanceof he&&e.shadow.dispose()})};let n=[],r=t.userData.daylightBoard,i=r??4.8;return t.traverse(t=>{if(!(t instanceof he))return;n.push(t);let a=t.shadow;a.mapSize.set(1536,1536),sa(e)&&(a.map=new Te(a.mapSize.x,a.mapSize.y,{type:I,format:N,minFilter:V,magFilter:V})),Object.assign(a.camera,{left:-i,right:i,top:i,bottom:-i,near:.1,far:30}),a.camera.updateProjectionMatrix(),a.intensity=r?.48:.54,a.radius=r?3.5:6,a.bias=-15e-5,a.normalBias=r?.007:.018,t.castShadow=!0}),()=>{for(let e of n)e.shadow.dispose()}}var wa=dt(`fps`),Ta=wa!==null&&!isNaN(+wa)?+wa:at?30:60,Ea=(e,t=c())=>e>1.2/Math.min(60,Ta>0?Ta:60,Math.max(30,t||60)),Da=performance.now();for(let e of[`pointerdown`,`pointermove`,`keydown`,`wheel`,`touchstart`])addEventListener(e,()=>Da=performance.now(),{capture:!0,passive:!0});function Oa(e,t=()=>!1){let n=0,r=-1/0,i=performance.now(),a=!1,o=s=>{if(a||(n=requestAnimationFrame(o),document.hidden))return;let c=s-Da,l=Ta,u=!1;if(wa===null&&(at&&c>3e4?l=4:!at&&c>8e3&&t()&&(l=30,u=!0)),l>0){let e=1e3/l;if(s-r<e-1.5)return;r=s-r>e*2?s:r+e}let d=Math.min(.1,Math.max(0,(s-i)/1e3));i=s,e(s,d,u)};return n=requestAnimationFrame(o),()=>{a=!0,cancelAnimationFrame(n)}}var ka=25,Aa=300,ja=120,Ma=2.5,Na=.6,Pa=450,Fa=class{static on=dt(`perf`)===`1`;el;chart;ctx;text;copyBtn;times=new Float32Array(ja);n=0;log=[];events=[];moves=0;start=performance.now();lastPrograms=-1;worst=0;slow=0;copiedUntil=0;prev=null;view=null;jerks=0;onMove=()=>this.moves++;constructor(e){let t=this.el=document.createElement(`div`);t.style.cssText=`position:absolute;right:8px;top:calc(var(--top-clear, 104px) + 8px);z-index:60;width:220px;padding:6px;border-radius:10px;background:rgba(20,16,30,.72);color:#fff;font:11px/1.35 ui-monospace,Menlo,monospace;pointer-events:auto;touch-action:none`;for(let e of[`pointerdown`,`click`])t.addEventListener(e,e=>e.stopPropagation());let n=this.chart=document.createElement(`canvas`);n.width=416,n.height=112,n.style.cssText=`display:block;width:208px;height:56px`,this.ctx=n.getContext(`2d`),this.text=document.createElement(`div`),this.text.style.cssText=`margin:4px 0;white-space:pre-wrap`;let r=document.createElement(`div`);r.style.cssText=`display:flex;gap:6px`;let i=(e,t)=>{let n=document.createElement(`button`);return n.textContent=e,n.style.cssText=`flex:1;height:40px;border:none;border-radius:8px;background:#F7B6D2;color:#3A1E3A;font:600 13px system-ui`,n.addEventListener(`click`,t),r.appendChild(n),n};this.copyBtn=i(`Copy`,()=>this.copy()),i(`Clear`,()=>this.clear()),t.append(n,this.text,r),e.appendChild(t),addEventListener(`pointermove`,this.onMove,{capture:!0,passive:!0})}event(e){this.events.push(e)}frame(e,t,n){n&&this.jerk(e,t,n);let r=[...this.events];this.events.length=0,this.lastPrograms>=0&&t.programs>this.lastPrograms&&r.push(`programs +${t.programs-this.lastPrograms}`),this.lastPrograms=t.programs;let i=this.prev;if(this.prev={now:e,f:t,extra:r},!i)return;let a=e-i.now,o=i.f;this.times[this.n++%ja]=a;let s=((performance.now()-this.start)/1e3).toFixed(1);if(a>ka){this.slow++,this.worst=Math.max(this.worst,a);let e=this.times[(this.n-2+ja)%ja];this.log.push(`${s}s ${a.toFixed(0)}ms (prev ${e.toFixed(0)}) upd ${o.update.toFixed(1)} rnd ${o.render.toFixed(1)} calls ${o.calls} tris ${(o.tris/1e3).toFixed(0)}k dpr ${o.dpr} moves ${this.moves} ${o.finger?`finger`:`no-finger`}`+(o.note?` | ${o.note}`:``)+(i.extra.length?` | ${i.extra.join(`, `)}`:``)),this.log.length>Aa&&this.log.shift()}else i.extra.length&&this.log.push(`${s}s event: ${i.extra.join(`, `)}`);this.moves=0,this.n%6==0&&this.draw(o),this.copiedUntil&&performance.now()>this.copiedUntil&&(this.copiedUntil=0,this.copyBtn.textContent=`Copy`)}jerk(e,t,n){let r=n.m,i=[r[12],r[13],r[14]],a=[-r[8],-r[9],-r[10]],o=this.view,s=this.times[(this.n-1+ja)%ja];if(this.view={now:e,p:i,d:a,s:n.focus?{...n.focus}:null},!o)return;let c=(e-o.now)/1e3;if(c<=0)return;let l=i.map((e,t)=>(e-o.p[t])/c),u=a.map((e,t)=>(e-o.d[t])/c),d=n.focus&&o.s?[(n.focus.x-o.s.x)/c,(n.focus.y-o.s.y)/c]:void 0;if(Object.assign(this.view,{v:l,w:u,sv:d}),!o.v||!o.w||c*1e3>ka||s>ka)return;let f=(e,t)=>Math.hypot(...e.map((e,n)=>e-t[n])),p=f(l,o.v),m=f(u,o.w),h=d&&o.sv?f(d,o.sv):0,g=[p>Ma&&`camera speed Δ${p.toFixed(1)}m/s`,m>Na&&`camera turn Δ${m.toFixed(2)}rad/s`,h>Pa&&`on screen Δ${h.toFixed(0)}px/s`].filter(Boolean);if(!g.length)return;this.jerks++;let _=((performance.now()-this.start)/1e3).toFixed(1);this.log.push(`${_}s jerk: ${g.join(`, `)} (${(c*1e3).toFixed(0)}ms) ${t.finger?`finger`:`no-finger`}${t.note?` | ${t.note}`:``}`),this.log.length>Aa&&this.log.shift()}draw(e){let t=this.ctx;if(t){let e=this.chart.width,n=this.chart.height,r=e=>n-Math.min(1,e/66)*n;t.clearRect(0,0,e,n);let i=e/ja,a=Math.min(this.n,ja);for(let e=0;e<a;e++){let o=this.times[(this.n-a+e+240)%ja];t.fillStyle=o>33?`#FF5A6E`:o>ka?`#FFC24B`:`#7EE2A8`,t.fillRect(e*i,r(o),Math.max(1,i-1),n-r(o))}t.fillStyle=`rgba(255,255,255,.5)`,t.fillRect(0,r(16.7),e,2),t.fillRect(0,r(33.3),e,2)}let n=0,r=Math.min(this.n,ja);for(let e=0;e<r;e++)n+=this.times[e];this.text.textContent=`fps ${Math.round(1e3/(n/Math.max(1,r)))}  slow ${this.slow}  worst ${this.worst.toFixed(0)}ms  jerks ${this.jerks}\ncalls ${e.calls}  tris ${(e.tris/1e3).toFixed(0)}k  dpr ${e.dpr}\nupd ${e.update.toFixed(1)}  rnd ${e.render.toFixed(1)} ms`+(e.note?`\n${e.note}`:``)}report(){return[`perf log ${new Date().toISOString()}`,`${navigator.userAgent}`,`screen ${screen.width}x${screen.height} devicePixelRatio ${devicePixelRatio} page ${location.hash}`,`slow frames (> ${ka}ms): ${this.slow}, worst ${this.worst.toFixed(0)}ms, jerks ${this.jerks}, frames ${this.n}`,``].concat(this.log).join(`
`)}copy(){let e=this.report(),t=()=>{this.copyBtn.textContent=`Copied!`,this.copiedUntil=performance.now()+1500},n=()=>{let n=document.createElement(`textarea`);n.value=e,n.style.cssText=`position:fixed;left:0;top:0;opacity:0`,document.body.appendChild(n),n.select();try{document.execCommand(`copy`),t()}finally{n.remove()}};navigator.clipboard?.writeText?navigator.clipboard.writeText(e).then(t,n):n()}clear(){this.log.length=0,this.prev=null,this.view=null,this.jerks=0,this.slow=0,this.worst=0,this.start=performance.now()}dispose(){removeEventListener(`pointermove`,this.onMove,{capture:!0}),this.el.remove()}},Ia=5,La=1e3,Ra=25,za=100,Ba=50,Va=3e3,Ha=1e4,Ua=3,Wa=90,Ga=3001,Ka=50,qa=5,Ja=new Set([`lab`,`characters`,`dialogue`,`puppets`,`sections`]),Ya=(e,t=10)=>Math.round(e*t)/t,Xa=class{hist=new Uint32Array(Ga);n=0;add(e){this.n++,this.hist[Math.max(0,Math.min(3e3,Math.round(e)))]++}within(e){let t=this.n*e;for(let e=0;e<3e3;e++)if((t-=this.hist[e])<=0)return e;return 3e3}},Za=class{frames=0;ms=0;times=new Xa;gpu=new Xa;touch=new Xa;touchWorst=0;low=1/0;secondMs=0;secondFrames=0;slow=0;hitches=0;worst=0;update=0;render=0;calls=0;tris=0;firstFrames=0;firstMs=0;blockFrames=new Float64Array(Ua);blockMs=new Float64Array(Ua);block=0;add(e,t,n,r,i,a=!1){this.frames++,this.ms+=e,this.times.add(e),a&&e>this.touchWorst&&(this.touchWorst=e),e>Ra&&this.slow++,e>za&&this.hitches++,e>this.worst&&(this.worst=e),this.secondMs+=e,this.secondFrames++,this.secondMs>=1e3&&(this.low=Math.min(this.low,this.secondFrames*1e3/this.secondMs),this.secondMs=this.secondFrames=0),this.update+=t,this.render+=n,this.calls+=r,this.tris+=i,this.firstMs<Ha*Ua&&(this.firstFrames++,this.firstMs+=e),this.blockMs[this.block]>=Ha&&(this.block=(this.block+1)%Ua,this.blockMs[this.block]=this.blockFrames[this.block]=0),this.blockMs[this.block]+=e,this.blockFrames[this.block]++}delay(e,t){this.gpu.add(e),t!==void 0&&this.touch.add(t)}summary(){let e=Math.max(1,this.frames),t=this.ms/1e3,n=this.blockMs.reduce((e,t)=>e+t,0),r=this.blockFrames.reduce((e,t)=>e+t,0);return{seconds:Ya(t),fps:Ya(this.frames*1e3/Math.max(1,this.ms)),...this.low<1/0?{fps_low:Ya(this.low)}:{},frame_p95_ms:this.times.within(.95),slow_pct:Ya(this.slow/e*100),hitches:this.hitches,worst_ms:Math.round(this.worst),...t>=Wa?{fps_first:Ya(this.firstFrames*1e3/this.firstMs),fps_last:Ya(r*1e3/n)}:{},...this.gpu.n>=qa?{gpu_ms:this.gpu.within(.5),gpu_p95_ms:this.gpu.within(.95)}:{},...this.touch.n>=qa?{touch_ms:this.touch.within(.5),touch_p95_ms:this.touch.within(.95)}:{},...this.touchWorst?{touch_worst_ms:Math.round(this.touchWorst)}:{},update_ms:Ya(this.update/e,100),render_ms:Ya(this.render/e,100),calls:Math.round(this.calls/e),tris_k:Math.round(this.tris/e/1e3)}}},Qa=()=>[`fps`,`dpr`,`aa`,`look`,`cam`,`cine`,`debug`,`perf`,`feel`].flatMap(e=>dt(e)===null?[]:[`${e}=${dt(e)}`]).join(` `),$a=class{dpr;since;gpu;stats=new Za;scene=p();link=location.href;prev=NaN;idled=NaN;startWorst=0;settleUntil=NaN;drops=0;freezes=0;dprStart;readyMs;switches=Qa();offScene;constructor(e,t=performance.now(),n){this.dpr=e,this.since=t,this.gpu=n,this.dprStart=e,this.offScene=r(()=>{let e=p(),t=this.scene;e.place===t.place&&e.activity===t.activity&&e.section===t.section||(this.end(e.place===t.place&&e.activity===t.activity?`next`:`away`),this.scene=e),this.link=location.href}),document.addEventListener(`visibilitychange`,this.onHide),window.addEventListener(`pagehide`,this.onLeave)}onHide=()=>{document.hidden&&this.end(`hidden`)};onLeave=()=>this.end(`hidden`);frame(e,t,n,r,i,a){this.readyMs===void 0&&(this.readyMs=Math.round(performance.now()-this.since),this.settleUntil=e+La);let{prev:o,idled:s}=this;this.prev=t?e:NaN,this.idled=t?NaN:e;let c=$i();if(!t){this.gpu?.forget();return}let l=e-s>Ka?s:o,u=e-l;u>Ba&&u<Va&&this.freezes++,l<this.settleUntil?u<Va&&(this.startWorst=Math.max(this.startWorst,u)):u<Va&&this.stats.add(u,n,r,i+c.calls,a+c.tris,this.gpu?.touchedSince(l)),e>this.settleUntil?this.gpu?.drawn(this.stats):this.gpu?.forget()}skip(){this.prev=this.idled=NaN,this.gpu?.forget()}quality(e){this.drops++,this.dpr=e}end(e){this.send();let{stats:t,scene:n,drops:r,dprStart:i,freezes:a}=this;if(this.prev=this.idled=NaN,(e===`hidden`||e===`gpu_lost`)&&this.gpu?.drop(),t.frames===0||(this.stats=new Za,this.drops=this.freezes=0,this.dprStart=this.dpr,t.ms<Ia*1e3||Ja.has(n.place)))return;let o=this.readyMs;this.readyMs=null;let s={...n,...t.summary(),run_minute:l(),quality_drops:r,freezes:a,dpr_start:i,dpr_end:this.dpr,...typeof o==`number`?{ready_ms:o,start_worst_ms:Math.round(this.startWorst)}:{},...this.switches?{overrides:this.switches}:{},ended:e,link:this.link};this.waiting=s,e===`next`?this.sendSoon=setTimeout(this.send):this.send()}waiting=null;sendSoon;send=()=>{clearTimeout(this.sendSoon);let{waiting:e}=this;this.waiting=null,e&&a(e)};dispose(){this.end(`away`),this.gpu?.dispose(),this.offScene(),document.removeEventListener(`visibilitychange`,this.onHide),window.removeEventListener(`pagehide`,this.onLeave)}},eo={sun:.66,sunAt:[8,8,2.6],sunTint:[1.12,1.03,.86],edge:[-.25,.62],shade:[.15,.12,.32],rich:.4,blush:[.1,.035,0],sky:[1.02,1.02,1.08],ground:[1.06,.92,.8],upright:.06,rim:.26,rimPower:3,rimTint:[1,.93,.74],sheen:.06,sheenPower:12,shadow:.94,shadowMap:1536,shadowSoft:3.6,shadowEvery:1,ao:.9,aoRadius:.014,aoRange:2,aoTint:[.58,.5,.7],aoRich:.5,bloom:.15,bloomFrom:.66,saturation:1.04,contrast:.16,darks:[1,.97,1.03],brights:[1.01,1,.99],haze:.22,hazeColor:[.93,.95,.96],hazeFrom:1.15,hazeTo:4.5,samples:0,focus:.32,focusFrom:1.7,focusTo:4,glare:.13,glareTint:[1,.86,.6],vignette:.05,vignetteTint:[.7,.5,.7],vignetteRich:.4,debug:0},to={sunny:eo,room:{...eo,sun:.53,sunAt:[5.6,9,4],shade:[.26,.22,.42],shadowSoft:4,haze:.07,glare:0,bloom:.09,focus:.16},monsoon:{...eo,sun:.6,sunAt:[8,9,2.6],sunTint:[1.14,1.09,.98],sky:[.91,1.05,1.24],ground:[.85,.99,.94],shade:[.13,.19,.4],edge:[-.31,.72],rim:.32,rimTint:[1,.96,.82],sheen:.09,sheenPower:17,shadowSoft:4.5,shadowMap:2048,ao:1,aoTint:[.45,.53,.67],haze:.27,hazeColor:[.71,.84,.89],hazeFrom:1.12,hazeTo:3.5,darks:[.9,.99,1.08],brights:[1.02,1.01,.99],contrast:.22,glare:.09,glareTint:[1,.94,.8],vignette:.09,focus:.28},andaman:{...eo,sunAt:[7,10,4],sunTint:[1.12,1.07,.97],sky:[.94,1.09,1.23],ground:[.78,1.12,1.14],shade:[.13,.22,.39],shadowSoft:2.6,haze:.13,hazeColor:[.65,.86,1],hazeFrom:1.6,hazeTo:6.5,focus:.15,glare:.08,bloom:.14,darks:[.9,1,1.07]},gulf:{...eo,sunAt:[6,11,4],sunTint:[1.07,1.03,.95],sky:[.92,1.06,1.29],ground:[1.11,1.03,.92],shade:[.16,.21,.44],shadowSoft:2.8,haze:.1,hazeColor:[.66,.85,1],hazeFrom:1.5,hazeTo:6,focus:.14,glare:.055,bloom:.09,bloomFrom:.78,contrast:.12},evening:{...eo,sun:.42,sunAt:[5,10,7],glare:0,haze:0,bloom:.18,sunTint:[1,1,1],ground:[1,1,1],sky:[1,1,1],contrast:.08}},no=e=>to[e];for(let e of Object.values(to))ta(e);var ro=e=>e.toFixed(4),io=e=>`vec3(${e.map(ro).join(`, `)})`;function ao(e){return`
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
  // A shape's own shaded side and a shadow cast on it are one shade: the darker of the two, never both.
  float form = smoothstep( ${ro(e.edge[0])}, ${ro(e.edge[1])}, dotNL );
  float lit = min( form, mix( 1.0, goldSun, ${ro(e.shadow)} ) );
  vec3 light = mix( ${io(e.shade)} * goldRich( material.diffuseColor, ${ro(e.rich)} ), ${io(e.sunTint)}, lit );
  // Light through soft vinyl: a warm band where the light turns to shade, and along a shadow's edge.
  light += 4.0 * lit * ( 1.0 - lit ) * ${io(e.blush)};
  reflectedLight.directDiffuse += light * directLight.color * BRDF_Lambert( material.diffuseColor );

  // A broad, faint satin sheen (no glossy spot).
  vec3 halfDir = normalize( directLight.direction + geometryViewDir );
  float sheen = pow( saturate( dot( geometryNormal, halfDir ) ), ${ro(e.sheenPower)} ) * lit;
  reflectedLight.directDiffuse += sheen * ${ro(e.sheen)} * directLight.color * RECIPROCAL_PI;

  // A soft light along the edges the sun reaches (never on floors: they'd glow under a low camera).
  float rim = pow( 1.0 - saturate( dot( geometryNormal, geometryViewDir ) ), ${ro(e.rimPower)} );
  rim *= 1.0 - smoothstep( 0.35, 0.85, dot( geometryNormal, goldUp() ) );
  rim *= lit * saturate( dotNL * 0.6 + 0.6 );
  reflectedLight.directDiffuse += rim * ${ro(e.rim)} * ${io(e.rimTint)} * mix( material.diffuseColor, vec3( 1.0 ), 0.35 ) * directLight.color * RECIPROCAL_PI;
}

void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
  float up = dot( geometryNormal, goldUp() );
  vec3 hemi = mix( ${io(e.ground)} * goldRich( material.diffuseColor, ${ro(e.rich*.5)} ), ${io(e.sky)}, up * 0.5 + 0.5 );
  hemi *= mix( 1.0 - ${ro(e.upright)}, 1.0, smoothstep( 0.2, 0.85, up ) );
  reflectedLight.indirectDiffuse += irradiance * hemi * BRDF_Lambert( material.diffuseColor );
}

#define RE_Direct RE_Direct_Toon
#define RE_IndirectDiffuse RE_IndirectDiffuse_Toon
`}var oo=X.lights_fragment_begin.replace(`directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap`,`goldSun = ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap`),so=new Map;function co(e,t){if(!(e instanceof S)||e.userData.ownLighting)return;let n=so.get(t);if(!n){let e=ao(to[t]);n=t=>{t.fragmentShader=t.fragmentShader.replace(`#include <lights_toon_pars_fragment>`,e).replace(`#include <lights_fragment_begin>`,oo)},so.set(t,n)}ha(e,t,n)}var lo=()=>ze.clone(Z.lights),uo={vertexPars:``,vertex:e=>``,fragmentPars:`
vec3 sunShadowed( vec3 color ) {
  return color;
}
`};function fo(e){return{vertexPars:`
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
    vec3 dark = mix( vec3( 1.0 ), color / top, ${ro(e.rich)} ) * ${io(e.shade)} * ${ro(e.sun)} + ${ro(1-e.sun)};
    float lit = mix( 1.0, sun, ${ro(e.shadow)} );
    return color * ( mix( dark, vec3( 1.0 ), lit ) + 4.0 * lit * ( 1.0 - lit ) * ${io(e.blush)} * ${ro(e.sun)} );
  #else
    return color;
  #endif
}
`}}var po=e=>fo(to[e]),mo=po(`sunny`),ho=new WeakMap,go=0,_o=!1;function vo(){if(_o)return;_o=!0;let e=ie.prototype.add;ie.prototype.add=function(...t){return go++,e.apply(this,t)}}var yo=new Ve,bo=new T,xo=new T,So=new J,Co=new J,wo=new J(0,1,0),To=new J,Eo=new J,Do=new J;function Oo(e,t){if(typeof t==`boolean`)return t;let n=Array.isArray(e.material)?e.material[0]:e.material;return!!n&&n.isMeshToonMaterial===!0&&!n.transparent&&n.depthWrite&&n.side!==1&&n.visible&&n.opacity>=1}function ko(e,t,n,r){n.sun=null,n.box.makeEmpty();let i=(e,a,o)=>{let s=a&&e.visible,c=typeof e.userData.castShadow==`boolean`?e.userData.castShadow:o,l=e;l.isDirectionalLight&&s&&!n.sun&&l.layers.test(t.layers)&&(n.sun=l);let u=e;if(u.isMesh){if(Array.isArray(u.material))for(let e of u.material)co(e,r);else co(u.material,r);if(u.userData.blobShadow&&u.layers.disableAll(),u.castShadow=Oo(u,c),u.receiveShadow=u.userData.receiveShadow!==!1,u.castShadow&&s&&u.geometry){let e=u;e.isInstancedMesh?(e.boundingSphere||e.computeBoundingSphere(),e.boundingSphere&&yo.copy(e.boundingSphere)):(u.geometry.boundingSphere||u.geometry.computeBoundingSphere(),yo.copy(u.geometry.boundingSphere)),yo.applyMatrix4(u.matrixWorld),Number.isFinite(yo.radius)&&yo.radius>0&&yo.radius<4e3&&(n.box.expandByPoint(To.copy(yo.center).addScalar(yo.radius)),n.box.expandByPoint(To.copy(yo.center).addScalar(-yo.radius)))}}for(let t of e.children)i(t,s,c)};i(e,!0,void 0)}var Ao={focus:10};function jo(e,t,n){let r=ea(t);if(!r)return;let i=no(r);vo();let a=ho.get(t);a||ho.set(t,a={sun:null,box:new tt,revision:-1,stamp:-1,frame:0,n:0,layers:0});let o=e.info.render.frame;(a.revision!==ma||a.layers!==n.layers.mask||a.stamp!==go&&o-a.frame>=10||o-a.frame>=45)&&(t.updateMatrixWorld(),ko(t,n,a,r),a.layers=n.layers.mask,a.revision=ma,a.stamp=go,a.frame=o);let s=a.sun,c=n;if(!s||!c.isPerspectiveCamera||a.box.isEmpty())return;let l=s.shadow;s.castShadow||(s.castShadow=!0,l.mapSize.set(i.shadowMap,i.shadowMap)),l.radius=i.shadowSoft,l.intensity=1,s.updateMatrixWorld(),s.target.updateMatrixWorld(),So.setFromMatrixPosition(s.matrixWorld),Co.setFromMatrixPosition(s.target.matrixWorld),bo.lookAt(So,Co,wo).setPosition(So),xo.copy(bo).invert(),c.updateMatrixWorld(),So.setFromMatrixPosition(c.matrixWorld);let u=Math.max(2,So.distanceTo(Co));Ao.focus=u;let d=Math.min(c.far,u*2.4),f=Math.tan(c.fov*Math.PI/360),p=f*f*(1+c.aspect*c.aspect),m=Math.min(d,d*(1+p)/2),h=Math.sqrt((d-m)*(d-m)+d*d*p);c.getWorldDirection(Eo),To.copy(So).addScaledVector(Eo,m).applyMatrix4(xo);let g=To.x-h,_=To.x+h,v=To.y-h,y=To.y+h,b=To.z+h,x=To.z-h,S=1/0,C=-1/0,w=1/0,T=-1/0,E=1/0,D=-1/0;for(let e=0;e<8;e++)Do.set(e&1?a.box.max.x:a.box.min.x,e&2?a.box.max.y:a.box.min.y,e&4?a.box.max.z:a.box.min.z).applyMatrix4(xo),S=Math.min(S,Do.x),C=Math.max(C,Do.x),w=Math.min(w,Do.y),T=Math.max(T,Do.y),E=Math.min(E,Do.z),D=Math.max(D,Do.z);g=Math.max(g,S),_=Math.min(_,C),v=Math.max(v,w),y=Math.min(y,T);let O=t.userData.sunReach;if(O&&(To.copy(O.at).applyMatrix4(xo),g=Math.max(g,To.x-O.r),_=Math.min(_,To.x+O.r),v=Math.max(v,To.y-O.r),y=Math.min(y,To.y+O.r),x=Math.max(x,To.z-O.r*1.5)),_<=g||y<=v)return;b=O?Math.min(D,To.z+O.r*1.5):Math.max(b,D),x=Math.max(x,E);let k=Math.max(_-g,y-v)*1.04,A=1.1**Math.ceil(Math.log(k)/Math.log(1.1)),j=A/i.shadowMap,M=Math.round((g+_)/2/j)*j,N=Math.round((v+y)/2/j)*j,P=l.camera;P.left=M-A/2,P.right=M+A/2,P.bottom=N-A/2,P.top=N+A/2,P.near=-b-2,P.far=-x+2,P.updateProjectionMatrix();let ee=P.far-P.near;l.normalBias=j*(1.2+i.shadowSoft*.5),l.bias=-(j*1.5+.01)/ee;let F=Math.max(1,Math.round(i.shadowEvery));l.autoUpdate=F===1,F>1&&a.n++%F===0&&(l.needsUpdate=!0)}var Mo=`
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
`,No=`
void main() {
  gl_Position = vec4( position.xy, 0.0, 1.0 );
}
`,Po=`
${Mo}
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
`,Fo=`
${Mo}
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
`,Io=`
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
`,Lo=`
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
`,Ro=`
${Mo}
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
uniform vec3 uGlare;
uniform float uVignette;
uniform vec3 uVignetteTint;
uniform float uVignetteRich;
uniform int uDebug;

#ifdef SMOOTH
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
#endif

void main() {
  vec2 px = floor( gl_FragCoord.xy ) + 0.5;
  #ifdef SMOOTH
    vec3 c = smoothed( px );
  #else
    vec3 c = texelFetch( tColor, ivec2( px ), 0 ).rgb;
  #endif
  float z = eyeZ( px );
  float k = 0.0;
  vec2 uv = gl_FragCoord.xy / uSize;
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
    // The shade deepens toward the color's own hue (green toward teal, pink toward rose).
    float top = max( max( c.r, c.g ), max( c.b, 1e-3 ) );
    c *= mix( vec3( 1.0 ), uAOTint * mix( vec3( 1.0 ), c / top, uAORich ), k );
    // Air between the camera and far things.
    c = mix( c, uHazeColor, uHaze * smoothstep( uHazeSpan.x, uHazeSpan.y, z ) );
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
  // The sun's haze, from just past the top right corner.
  float sunny = 1.0 - smoothstep( 0.0, 1.05, length( ( uv - vec2( 1.04, 1.08 ) ) * vec2( 1.0, 0.85 ) ) );
  c = 1.0 - ( 1.0 - c ) * ( 1.0 - uGlare * sunny * sunny );
  // Darker corners, deeper in each color's own hue (the edge of a lamp's pool of light).
  vec2 v = ( uv - 0.5 ) * vec2( 1.0, uSize.y / uSize.x * 1.3 );
  float vtop = max( max( c.r, c.g ), max( c.b, 1e-3 ) );
  c *= mix( vec3( 1.0 ), uVignetteTint * mix( vec3( 1.0 ), c / vtop, uVignetteRich ), uVignette * smoothstep( 0.3, 0.8, length( v ) ) );
  gl_FragColor = vec4( c, 1.0 );
}
`;function zo(e,t,n,r){let i=new Te(1,1,{samples:r.samples,depthBuffer:!0});i.depthTexture=new H(1,1,I),i.isXRRenderTarget=!0;let a=()=>new Te(1,1,{depthBuffer:!1,minFilter:st,magFilter:st}),o=new Te(1,1,{depthBuffer:!1}),s=a(),c=a(),l=a(),u=a(),d={tDepth:{value:i.depthTexture},uUnproject:{value:new Ie},uBg:{value:+!t},uBounds:{value:new Ce}},f=(e,t)=>new lt({vertexShader:No,fragmentShader:e,uniforms:t,depthTest:!1,depthWrite:!1}),p=f(Po,{...d,uRadius:{value:r.aoRadius},uScale:{value:.05},uRange:{value:r.aoRange},uHeight:{value:1}}),m={value:new J},h=f(Fo,{...d,tColor:{value:i.texture},uTexel:{value:new Ie},uFocus:m}),g=f(Io,{tSrc:{value:s.texture},uTexel:{value:new Ie},uFrom:{value:0}}),_=f(Lo,{tSrc:{value:l.texture},tAdd:{value:c.texture},uTexel:{value:new Ie},uAddTexel:{value:new Ie}}),v=f(Ro,{...d,tColor:{value:i.texture},tAO:{value:o.texture},tGlow:{value:u.texture},tSoft:{value:s.texture},uSoftTexel:{value:new Ie},uFocus:m,uAOSize:{value:new Ie},uSize:{value:new Ie},uAO:{value:r.ao},uAOTint:{value:r.aoTint},uAORich:{value:r.aoRich},uGlow:{value:r.bloom},uSaturation:{value:r.saturation},uContrast:{value:r.contrast},uDarks:{value:r.darks},uBrights:{value:r.brights},uHaze:{value:r.haze},uHazeColor:{value:r.hazeColor},uHazeSpan:{value:new Ie},uGlare:{value:new J(...r.glareTint).multiplyScalar(r.glare)},uVignette:{value:r.vignette},uVignetteTint:{value:r.vignetteTint},uVignetteRich:{value:r.vignetteRich},uDebug:{value:r.debug}});r.samples===0&&(v.defines={SMOOTH:``},i.texture.minFilter=i.texture.magFilter=st);let y=new Tt(new L(2,2));y.frustumCulled=!1;let b=new oe;b.add(y);let x=new xe,S=new Ie,C=new Ce,w=new Ce;function T(t,n){(i.width!==t||i.height!==n)&&(i.texture.colorSpace=``,i.setSize(t,n),e.initRenderTarget(i),i.texture.colorSpace=ke,o.setSize(Math.ceil(t/2),Math.ceil(n/2)),s.setSize(Math.ceil(t/4),Math.ceil(n/4)),c.setSize(Math.ceil(s.width/2),Math.ceil(s.height/2)),u.setSize(c.width,c.height),l.setSize(Math.ceil(c.width/2),Math.ceil(c.height/2)),v.uniforms.uAOSize.value.set(o.width,o.height),v.uniforms.uSize.value.set(t,n),v.uniforms.uSoftTexel.value.set(1/s.width,1/s.height))}let E=(t,r)=>{y.material=t,e.setRenderTarget(r),n(b,x)};return{drawFrame:(a,f)=>{let y=f;if(e.getRenderTarget()!==null||!y.isPerspectiveCamera||!a.isScene)return n(a,f);jo(e,a,f);let b=e.getPixelRatio();e.getDrawingBufferSize(S),T(S.x,S.y),e.getViewport(C).multiplyScalar(b).floor(),e.getScissor(w).multiplyScalar(b).floor();let x=e.getScissorTest();i.viewport.copy(C),i.scissor.copy(w),i.scissorTest=x,e.info.reset(),e.info.autoReset=!1;try{e.setRenderTarget(i),n(a,f)}catch(t){throw e.info.autoReset=!0,t}let D=y.projectionMatrix.elements,{11:O,15:k}=y.projectionMatrixInverse.elements;t?d.uUnproject.value.set(O,k):d.uUnproject.value.set(2*O,k-O);let A=d.uBounds.value;A.set(C.x,C.y,C.x+C.z-1,C.y+C.w-1),x&&(A.x=Math.max(A.x,w.x),A.y=Math.max(A.y,w.y),A.z=Math.min(A.z,w.x+w.z-1),A.w=Math.min(A.w,w.y+w.w-1)),p.uniforms.uHeight.value=C.w,p.uniforms.uScale.value=2*r.aoRadius/D[5];let j=y.userData.focus??Ao.focus;v.uniforms.uHazeSpan.value.set(j*r.hazeFrom,j*r.hazeTo);let M=A.x<=0&&A.y<=0&&A.z>=S.x-1&&A.w>=S.y-1,N=M&&r.bloom>0,P=M&&r.focus>0;v.uniforms.uGlow.value=N?r.bloom:0,m.value.set(j*r.focusFrom,j*r.focusTo,P?r.focus:0);try{r.ao>0&&E(p,o),(N||P)&&(e.setScissorTest(!1),h.uniforms.uTexel.value.set(1/S.x,1/S.y),E(h,s),N&&(g.uniforms.tSrc.value=s.texture,g.uniforms.uTexel.value.set(1/s.width,1/s.height),g.uniforms.uFrom.value=r.bloomFrom,E(g,c),g.uniforms.tSrc.value=c.texture,g.uniforms.uTexel.value.set(1/c.width,1/c.height),g.uniforms.uFrom.value=0,E(g,l),_.uniforms.uTexel.value.set(1/l.width,1/l.height),_.uniforms.uAddTexel.value.set(1/u.width,1/u.height),E(_,u)),e.setScissorTest(x)),E(v,null)}finally{e.info.autoReset=!0}},multisample:e=>r.samples>0,dispose(){i.depthTexture?.dispose();for(let e of[i,o,s,c,l,u])e.dispose();for(let e of[p,h,g,_,v])e.dispose();y.geometry.dispose()}}}var Bo=.008,Vo=`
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
`,Ho=`
void main() {
  gl_Position = vec4( position.xy, 0.0, 1.0 );
}
`,Uo=`
${Vo}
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
`,Wo=`
${Vo}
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
`;function Go(e,t,n){let r=dt(`aa`),i=r!==`fxaa`,a=new Te(1,1,{samples:i?4:0,depthBuffer:!0});a.depthTexture=new H(1,1,I),a.isXRRenderTarget=!0;let o=new Te(1,1,{depthBuffer:!1,format:Xe,type:ae,minFilter:V,magFilter:V}),s={tDepth:{value:a.depthTexture},uUnproject:{value:new Ie},uBg:{value:+!t},uBounds:{value:new Ce}},c=new lt({vertexShader:Ho,fragmentShader:Uo,uniforms:{...s,uRadius:{value:Bo},uHeight:{value:1},uScale:{value:.05}},depthTest:!1,depthWrite:!1}),l=new lt({vertexShader:Ho,fragmentShader:Wo,uniforms:{...s,tColor:{value:a.texture},tAO:{value:o.texture},uAOBounds:{value:new Ce},uTexel:{value:new Ie},uSmooth:{value:!i}},depthTest:!1,depthWrite:!1}),u=new Tt(new L(2,2),c);u.frustumCulled=!1;let d=new oe;d.add(u);let f=new xe,p=new Ie,m=new Ce,h=new Ce,g=!1;function _(t,n){(a.width!==t||a.height!==n||g)&&(g=!1,a.dispose(),a.samples=i?4:0,a.texture.colorSpace=``,a.setSize(t,n),e.initRenderTarget(a),a.texture.colorSpace=ke,o.setSize(Math.ceil(t/2),Math.ceil(n/2)),l.uniforms.uTexel.value.set(1/t,1/n))}return{drawFrame:(r,i)=>{Sa(r,i);let g=i;if(e.getRenderTarget()!==null||!g.isPerspectiveCamera)return n(r,i);let v=e.getPixelRatio();e.getDrawingBufferSize(p),_(p.x,p.y),e.getViewport(m).multiplyScalar(v).floor(),e.getScissor(h).multiplyScalar(v).floor(),a.viewport.copy(m),a.scissor.copy(h),a.scissorTest=e.getScissorTest();let y=s.uBounds.value;y.set(m.x,m.y,m.x+m.z-1,m.y+m.w-1),a.scissorTest&&(y.x=Math.max(y.x,h.x),y.y=Math.max(y.y,h.y),y.z=Math.min(y.z,h.x+h.z-1),y.w=Math.min(y.w,h.y+h.w-1)),l.uniforms.uAOBounds.value.copy(y).multiplyScalar(.5).floor();let{11:b,15:x}=g.projectionMatrixInverse.elements;t?s.uUnproject.value.set(b,x):s.uUnproject.value.set(2*b,x-b),c.uniforms.uHeight.value=m.w,c.uniforms.uScale.value=2*Bo/g.projectionMatrix.elements[5];let S=e.info.autoReset;try{e.setRenderTarget(a),n(r,i),e.info.autoReset=!1,u.material=c,e.setRenderTarget(o),n(d,f),u.material=l,e.setRenderTarget(null),n(d,f)}finally{e.info.autoReset=S,e.getRenderTarget()&&e.setRenderTarget(null)}},multisample(e){return r===`msaa`||r===`fxaa`||e===i||(i=e,l.uniforms.uSmooth.value=!e,g=!0),i},dispose(){a.depthTexture?.dispose(),a.dispose(),o.dispose(),c.dispose(),l.dispose(),u.geometry.dispose()}}}var Ko=null;function qo(){if(Ko)return clearTimeout(Ko.timer),Ko.users++,Ko.renderer;let e=document.createElement(`canvas`),t=e.getContext(`webgl2`,{antialias:!1,alpha:!1,stencil:!1,depth:!0,powerPreference:`high-performance`,preserveDrawingBuffer:at});if(!t)throw Error(`WebGL2 is not available`);let n=new Ui({canvas:e,context:t,reversedDepthBuffer:!0}),r=n.state.buffers.depth.getReversed(),i=Jo(n,r);return n.shadowMap.enabled=!0,r&&Yo(n),n.outputColorSpace=ke,n.toneMapping=0,Qi(n),n.debug.checkShaderErrors=!1,n.localClippingEnabled=!0,e.style.cssText=`display:block;width:100%;height:100%;touch-action:none;-webkit-tap-highlight-color:transparent;outline:none`,Ko={renderer:n,users:1,pass:i},n}function Jo(e,t){let n=e.render.bind(e),r,i,a=!0;function o(o){return i&&o===r||(i?.dispose(),r=o,i=o?zo(e,t,n,no(o)):Go(e,t,n),i.multisample(a)),i}return e.render=(t,r)=>{let i=ea(t);if(e.getRenderTarget()!==null)return i||Sa(t,r),n(t,r);o(i).drawFrame(t,r)},{multisample(e,t){let n=o(ea(t));return a=e,n.multisample(e)},dispose(){i?.dispose()}}}function Yo(e){let t=e.render.bind(e);e.render=(e,n)=>{let r=n;if(!r.updateProjectionMatrix||r._reversedDepth)return t(e,n);r._reversedDepth=!0,r.updateProjectionMatrix();try{t(e,n)}finally{r._reversedDepth=!1,r.updateProjectionMatrix()}}}function Xo(e,t,n){return Ko?.renderer===e?Ko.pass.multisample(n,t):n}function Zo(e){if(!Ko||Ko.renderer!==e||(Ko.users--,Ko.users>0))return;let t=Ko;t.timer=setTimeout(()=>{Ko!==t||t.users>0||(Ko=null,t.pass.dispose(),t.renderer.dispose(),t.renderer.forceContextLoss())},6e4)}function Qo(e){Ko?.renderer===e&&(Ko=null)}function $o(e){let t=[],n=[],r=(e,i)=>{let a=i||!e.visible;e.isLight?a&&e.visible&&(e.visible=!1,n.push(e)):e.visible||(e.visible=!0,t.push(e));for(let t of e.children)r(t,a)};return r(e,!1),()=>{for(let e of t)e.visible=!1;for(let e of n)e.visible=!0}}function es(e,t,n,r=null){let i=$o(t),a;try{Sa(t,n),ea(t)&&t.isScene&&jo(e,t,n),a=e.compile(t,n,r)}finally{i()}let o=e.properties;return new Promise(t=>{let n=()=>{for(let e of a){let t=o.get(e).currentProgram;(!t||t.isReady())&&a.delete(e)}a.size===0?t():setTimeout(n,10)};e.extensions.has(`KHR_parallel_shader_compile`)?n():setTimeout(n,10)})}var ts=1500;function ns(e,t,n){let r=$o(t),i=[];t.traverse(e=>{e instanceof Tt&&e.frustumCulled&&(e.frustumCulled=!1,i.push(e))});try{e.setScissor(0,0,8,8),e.setScissorTest(!0),e.render(t,n)}finally{e.setScissorTest(!1);for(let e of i)e.frustumCulled=!0;r()}let a=e.getContext(),o=a.fenceSync(a.SYNC_GPU_COMMANDS_COMPLETE,0);if(!o)return Promise.resolve();let s=performance.now();return new Promise(e=>{let t=()=>{if(a.clientWaitSync(o,a.SYNC_FLUSH_COMMANDS_BIT,0)===a.TIMEOUT_EXPIRED&&performance.now()-s<ts)return void setTimeout(t,5);a.deleteSync(o),e()};t()})}var rs=`mapTouch`,is=m(`mapTouch`,`Map gestures`,`src/world/engine3d/roam.ts`,{lag:{value:.045,min:.01,max:.1,step:.005,label:`Touch smoothing`,unit:`s`,note:`how closely the map follows a turn or pinch`,main:!0}},{shared:!0}),as=`roam`,os=m(as,`Roblox controls`,`src/world/engine3d/roam.ts`,{turn:{value:.32,min:.05,max:1,step:.01,label:`Camera turn`,unit:`°/px`,note:`degrees the camera swings per pixel of drag, side to side`,main:!0},tilt:{value:.22,min:.05,max:1,step:.01,label:`Camera tilt`,unit:`°/px`,note:`degrees it tilts per pixel of drag, up and down`},dragStart:{value:10,min:2,max:30,step:1,label:`Drag starts`,unit:`px`,note:`how far a finger moves before it turns the camera instead of tapping`},stickSide:{value:.5,min:.25,max:.7,step:.01,label:`Stick side`,note:`a drag that starts left of this share of the screen is the thumbstick`},stickReach:{value:.38,min:.2,max:.6,step:.01,label:`Stick reach`,note:`how far the knob travels, as a share of the stick`},stickDead:{value:.14,min:0,max:.4,step:.01,label:`Stick dead zone`,note:`a push smaller than this does nothing`,main:!0},speed:{value:1.25,min:.5,max:2.5,step:.05,label:`Walk speed`,unit:`×`,note:`a full push, times her walking speed`,main:!0}},{shared:!0}),ss=Math.PI/180;function cs(e,t,n){let r=Math.min(1,Math.hypot(t,n)),i=os.stickDead;if(r<=i)return{x:0,z:0,k:0};let a=(r-i)/(1-i),o=e*ss,s=-Math.sin(o),c=-Math.cos(o),l=Math.cos(o),u=-Math.sin(o),d=t/r,f=n/r;return{x:l*d+s*f,z:u*d+c*f,k:a}}var ls=t(),us=`clamp(72px, 12vmin, 88px)`,ds=()=>Math.max(112,Math.min(184,Math.min(window.innerWidth,window.innerHeight)*.22))*os.stickReach,fs=20,ps=5e4,ms=()=>{document.documentElement.style.removeProperty(`--roam-left`)},hs=(0,Mt.forwardRef)(function({onStick:e},t){let n=y(),r=(0,Mt.useRef)(null),i=(0,Mt.useRef)(null),a=(0,Mt.useRef)(null),o=(0,Mt.useRef)(null),s=(0,Mt.useRef)({walk:!1}),c=(0,Mt.useRef)(null),l=()=>{c.current!==null&&clearTimeout(c.current),c.current=null,r.current&&(r.current.style.opacity=`0`,r.current.style.pointerEvents=`none`),document.documentElement.style.removeProperty(`--roam-left`)},u=()=>{l(),r.current&&(r.current.style.opacity=`0.8`,r.current.style.pointerEvents=`auto`),document.documentElement.style.setProperty(`--roam-left`,`calc(${us} + ${fs}px)`),c.current=n.later(l,2e3)};(0,Mt.useEffect)(()=>()=>{c.current!==null&&clearTimeout(c.current),ms()},[]);let d=(t,n,a)=>{let o=Math.hypot(t,n);o>a&&(t*=a/o,n*=a/o);let s=(r.current?.offsetWidth??72)*os.stickReach;i.current&&(i.current.style.transform=`translate(calc(-50% + ${(t/a*s).toFixed(1)}px), calc(-50% + ${(n/a*s).toFixed(1)}px))`),e(t/a,-n/a)},f=()=>{a.current=null,i.current&&(i.current.style.transform=`translate(-50%, -50%)`),r.current?.style.setProperty(`--lit`,`0`),e(0,0)};(0,Mt.useImperativeHandle)(t,()=>({show(e){let t=!!e?.walk,n=s.current;t!==n.walk&&(!t&&n.walk&&(a.current||o.current)&&(o.current=null,f()),t||l(),n.walk=t,r.current&&(r.current.style.display=t?``:`none`))},float(e,t,n,i){let c=r.current;if(!c||!s.current.walk||a.current)return;let l=o.current;l||(c.style.setProperty(`--lit`,`1`),l=o.current={cx:e,cy:t,r:ds()},u()),d(n-l.cx,i-l.cy,l.r)},sink(){o.current&&(o.current=null,f())}}));let p=e=>{let t=a.current;t&&t.pointer===e.pointerId&&d(e.clientX-t.cx,e.clientY-t.cy,t.r)};return(0,ls.jsx)(ls.Fragment,{children:(0,ls.jsxs)(`div`,{ref:r,"aria-label":`Walk`,"data-roam":`stick`,onPointerDown:e=>{if(e.stopPropagation(),o.current)return;let t=r.current.getBoundingClientRect();r.current.setPointerCapture(e.pointerId),a.current={pointer:e.pointerId,cx:t.left+t.width/2,cy:t.top+t.height/2,r:ds()},r.current.style.setProperty(`--lit`,`1`),u(),p(e)},onPointerMove:p,onPointerUp:e=>a.current?.pointer===e.pointerId&&f(),onPointerCancel:e=>a.current?.pointer===e.pointerId&&f(),onLostPointerCapture:e=>a.current?.pointer===e.pointerId&&f(),style:{display:`none`,position:`absolute`,left:`calc(var(--safe-left, 0px) + ${fs}px)`,bottom:`calc(var(--safe-bottom, 0px) + ${fs}px)`,width:us,height:us,borderRadius:`50%`,background:`radial-gradient(circle, rgba(255,255,255,.55) 0 30%, rgba(255,182,214,.5) 31% 100%)`,border:`3px solid rgba(255,255,255,.9)`,boxShadow:`0 4px 14px rgba(43,35,48,.22), inset 0 0 0 calc(var(--lit, 0) * 6px) rgba(255,79,154,.45)`,zIndex:ps,touchAction:`none`,opacity:0,pointerEvents:`none`,transition:`opacity .3s ease-out`},children:[(0,ls.jsx)(`svg`,{viewBox:`-50 -50 100 100`,width:`100%`,height:`100%`,style:{position:`absolute`,inset:0,pointerEvents:`none`,opacity:.85},children:[0,90,180,270].map(e=>(0,ls.jsx)(`path`,{d:`M0,-44 L-8,-33 L8,-33 Z`,fill:`#fff`,transform:`rotate(${e})`},e))}),(0,ls.jsx)(`div`,{ref:i,style:{position:`absolute`,left:`50%`,top:`50%`,width:`46%`,height:`46%`,transform:`translate(-50%, -50%)`,borderRadius:`50%`,background:`radial-gradient(circle at 38% 34%, #ff9ccb, var(--hotpink, #ff4f9a) 70%)`,border:`3px solid #fff`,boxShadow:`0 4px 10px rgba(43,35,48,.3)`,pointerEvents:`none`}})]})})});function gs({make:e,name:t,qaKey:n,onMode:r,worldRef:i,anchors:a,paused:s=!1}){let c=y(),l=(0,Mt.useRef)(s);l.current=s;let u=(0,Mt.useRef)(null),d=(0,Mt.useRef)(null),p=(0,Mt.useRef)(new Map),m=(0,Mt.useRef)(r);m.current=r;let h=(0,Mt.useRef)(null),g=(0,Mt.useRef)(null),_=(0,Mt.useRef)(null);return(0,Mt.useEffect)(()=>{let r=u.current,a=performance.now(),s=qo(),v;try{v=e(s)}catch(e){throw Zo(s),Error(`${t} could not be built`,{cause:e})}let y=Ca(s,v.scene);i.current=v,v.setAnchorElements(p.current);let b=s.domElement;r.prepend(b);let x={rig:v.rig,qa:()=>v.qa(),host:r,renderer:s,snapshot:()=>(v.render(),b.toDataURL(`image/png`))};jt.attach(x);let S={scene:v.scene,camera:v.rig.camera,renderer:s,render:()=>v.render(),qa:()=>v.qa(),multisample:e=>Xo(s,v.scene,e)};at&&(window.__kaylee3d=S);let C=Number(dt(`dpr`)),w=C>0?C:0,T=navigator.maxTouchPoints>0?1.75:2,E=w||Math.min(window.devicePixelRatio||1,T),D=Xo(s,v.scene,!0),O=dt(`aa`)===`msaa`,k=Fa.on?new Fa(r):null,A=at?null:new $a(E,a,f?new Xi(s,r):void 0),j=!1,M=!1,N,P=()=>{N=void 0;let e=r.getBoundingClientRect(),t=r.offsetWidth?e.width/r.offsetWidth:1,n=e.width/t,i=e.height/t;s.setPixelRatio(E),s.setSize(n,i,!1),k?.event(`resize ${Math.round(n)}x${Math.round(i)} dpr ${E}`),v.setSize(n,i,d.current?.offsetHeight??104),j&&!M&&v.render()};P();let ee=new ResizeObserver(P);ee.observe(r);let F=0,I=()=>{clearTimeout(F),F=c.later(P,250)};window.addEventListener(`orientationchange`,I),window.visualViewport?.addEventListener(`resize`,I);let L=[],te=[],ne=0,re=0,ie=()=>{},ae,R=null,oe=()=>{j||M||(j=!0,ie=Oa((e,t,n)=>{if(l.current){A?.skip();return}let r=performance.now();jt.frozen?v.rig.update(t):v.update(t);let i=performance.now();v.render();let a=performance.now();b.style.visibility&&(b.style.visibility=``),A?.frame(e,!n&&!jt.frozen,i-r,a-i,v.stats.calls,v.stats.tris),k&&k.frame(e,{update:i-r,render:a-i,calls:v.stats.calls,tris:v.stats.tris,dpr:E,programs:s.info.programs?.length??0,finger:ce.size>0,note:v.perfNote?.()??``},{m:v.rig.camera.matrixWorld.elements,focus:v.perfFocus?.()??null}),v.placeAnchors();let c=v.roam?.()??null;_.current?.show(c);let u=c?.walk?as:c&&v.rig.shot?.objectFit?rs:void 0;if(u!==ae&&(R?.(),ae=u,R=u?o.claim(u):null),L[ne++%120]=t*1e3,ne%30==0){let e=Math.min(ne,120),t=0;for(let t=0;t<e;t++)te[t]=L[t];te.length=e,te.sort((e,t)=>e-t);for(let n=0;n<e;n++)t+=te[n];v.stats.fps=Math.round(1e3/(t/e)),v.stats.p95=Math.round(te[Math.floor(e*.95)]??0)}at||n||v.calm||(re=Ea(t)?re+1:Math.max(0,re-2),re>90&&D&&!O?(k?.event(`edges msaa→fxaa`),D=Xo(s,v.scene,!1),A?.quality(E),re=0):re>90&&E>1&&!w&&(k?.event(`dpr ${E}→${Math.max(1,E-.25)}`),E=Math.max(1,E-.25),A?.quality(E),re=0,P()))},()=>l.current||v.calm))},z=!1,se=es(s,v.scene,v.rig.camera);se.then(()=>z=!0,()=>z=!0),b.style.visibility=`hidden`,se.then(()=>M?void 0:ns(s,v.scene,v.rig.camera)).then(oe,oe);let B=(e,t=!1)=>{if(!t||!N){let e=r.getBoundingClientRect();N={left:e.left,top:e.top,scale:r.offsetWidth?e.width/r.offsetWidth:1}}let{left:n,top:i,scale:a}=N;return{x:(e.clientX-n)/a,y:(e.clientY-i)/a}},ce=new Map,le=null,ue=!1,V=null,H=()=>[...ce.keys()].filter(e=>e!==V?.pointer),de=()=>!!v.roam?.()&&v.rig.turnable,U=(e,t)=>{let n=ce.get(e),r=ce.get(t);return n&&r?Math.max(1,Math.hypot(n.x-r.x,n.y-r.y)):0},fe=e=>{if(V?.pointer===e.pointerId){_.current?.float(V.cx,V.cy,e.clientX,e.clientY);return}let t=le,n=B(e,!!t);ce.has(e.pointerId)&&ce.set(e.pointerId,n);let i=e.pointerType===`touch`;if(t?.kind===`pinch`){if(e.pointerId===t.a||e.pointerId===t.b){let e=U(t.a,t.b),n=ce.get(t.a),r=ce.get(t.b);e&&n&&r&&v.rig.zoomAt(t.z0*t.d0/e,(n.x+r.x)/2,(n.y+r.y)/2,i)}return}let a=h.current,o=!!a&&a.pointer===e.pointerId;if(o&&t?.kind===`turn`){v.rig.turn(-(n.x-t.x)*os.turn,(n.y-t.y)*os.tilt,i),t.x=n.x,t.y=n.y;return}let s=o&&!ue?Math.hypot(n.x-a.x,n.y-a.y):0;if(o&&s>os.dragStart){if(v.roam?.()?.walk&&!V&&a.x<r.offsetWidth*os.stickSide){v.pointerUp(),V={pointer:a.pointer,cx:a.cx,cy:a.cy},h.current=null,_.current?.float(a.cx,a.cy,e.clientX,e.clientY);return}if(de()){if(v.pointerUp(),le={kind:`turn`,x:n.x,y:n.y},i&&v.rig.shot?.objectFit){let e=1-os.dragStart/s;v.rig.turn(-(n.x-a.x)*e*os.turn,(n.y-a.y)*e*os.tilt,!0)}return}}v.pointerMove(n.x,n.y,a?.x??n.x,a?.y??n.y,o)},pe=e=>{let t=ce.delete(e.pointerId);if(V?.pointer===e.pointerId){V=null,_.current?.sink();return}let n=le;if(n?.kind===`pinch`){t&&!H().length&&(le=null);return}let r=h.current;if(!r||r.pointer!==e.pointerId)return;if(h.current=null,ue=!1,n?.kind===`turn`){le=null;return}let i=B(e);v.pointerUp(),Math.hypot(i.x-r.x,i.y-r.y)<14&&performance.now()-r.t<900&&v.tap(i.x,i.y,r.id)},me=(e,t)=>{if(e.button>0)return;let n=B(e);if(ce.set(e.pointerId,n),le?.kind===`pinch`)return;let r=H();if(r.length===2&&de()&&!ue){let[e,t]=r;h.current&&le?.kind!==`turn`&&v.pointerUp(),h.current=null,le={kind:`pinch`,a:e,b:t,d0:U(e,t),z0:v.rig.user.zoom}}else h.current||(h.current={x:n.x,y:n.y,cx:e.clientX,cy:e.clientY,t:performance.now(),pointer:e.pointerId,id:t},v.pointerDown(n.x,n.y,t),ue=v.roamGrabbed?.()??!1)},he=new Set,ge={KeyW:[0,1],ArrowUp:[0,1],KeyS:[0,-1],ArrowDown:[0,-1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]},_e=()=>{let e=0,t=0;for(let n of he)e+=ge[n][0],t+=ge[n][1];let n=Math.hypot(e,t)||1;v.roamStick?.(e/n,t/n)},ve=e=>e.target instanceof HTMLElement&&(e.target.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)),ye=e=>{let t=v.roam?.();!t||ve(e)||e.metaKey||e.ctrlKey||e.altKey||ge[e.code]&&t.walk&&(he.add(e.code),_e(),e.preventDefault())},be=e=>{he.delete(e.code)&&_e()},xe=()=>{he.size&&(he.clear(),_e())};window.addEventListener(`keydown`,ye),window.addEventListener(`keyup`,be),window.addEventListener(`blur`,xe);let Se=e=>me(e);b.addEventListener(`pointerdown`,Se),window.addEventListener(`pointermove`,fe),window.addEventListener(`pointerup`,pe),window.addEventListener(`pointercancel`,pe),g.current=(e,t)=>me(e.nativeEvent,t);let Ce=e=>e.preventDefault(),W=navigator.maxTouchPoints===0,we=null,Te=e=>{e.preventDefault(),W&&de()&&(we=v.rig.user.zoom)},G=e=>{e.preventDefault();let t=e;if(we===null||!t.scale||!de())return;let n=t.clientX!==void 0&&t.clientY!==void 0?B({clientX:t.clientX,clientY:t.clientY}):{x:r.offsetWidth/2,y:r.offsetHeight/2};v.rig.zoomAt(we/t.scale,n.x,n.y)},Ee=e=>{e.preventDefault(),we=null},De=e=>{if(!de()||(e.preventDefault(),we!==null))return;let t=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?400:1),n=e.ctrlKey?.01:.002,r=B(e);v.rig.zoomAt(v.rig.user.zoom*Math.exp(Math.max(-60,Math.min(60,t))*n),r.x,r.y)};r.addEventListener(`gesturestart`,Te),r.addEventListener(`gesturechange`,G),r.addEventListener(`gestureend`,Ee),r.addEventListener(`wheel`,De,{passive:!1}),r.addEventListener(`dblclick`,Ce);let Oe=e=>{e.preventDefault(),ie(),A?.end(`gpu_lost`),Qo(s),m.current(`lost`)};b.addEventListener(`webglcontextlost`,Oe);let ke=()=>{let e=0;return v.scene.traverseVisible(t=>{let n=t.geometry;t.isMesh&&n?.attributes.position&&(e+=n.attributes.position.count*(t.isInstancedMesh?t.count:1))}),e};return window[n]=()=>({mode:`webgl`,...v.qa(),stats:{...v.stats,dpr:E,msaa:D,programs:s.info.programs?.length??0,vertices:ke()},memory:v.memory()}),()=>{ie(),A?.dispose(),k?.dispose(),R?.(),jt.detach(x),window.__kaylee3d===S&&delete window.__kaylee3d,ee.disconnect(),clearTimeout(F),window.removeEventListener(`orientationchange`,I),window.visualViewport?.removeEventListener(`resize`,I),b.removeEventListener(`pointerdown`,Se),window.removeEventListener(`pointermove`,fe),window.removeEventListener(`pointerup`,pe),window.removeEventListener(`pointercancel`,pe),window.removeEventListener(`keydown`,ye),window.removeEventListener(`keyup`,be),window.removeEventListener(`blur`,xe),b.removeEventListener(`webglcontextlost`,Oe),r.removeEventListener(`gesturestart`,Te),r.removeEventListener(`gesturechange`,G),r.removeEventListener(`gestureend`,Ee),r.removeEventListener(`wheel`,De),r.removeEventListener(`dblclick`,Ce),g.current=null,window[n]&&delete window[n],M=!0,v.timers?.dispose();let e=()=>{y(),v.dispose()};z?e():se.then(e,e),i.current=null,b.remove(),Zo(s)}},[]),(0,ls.jsxs)(`div`,{ref:u,style:{position:`absolute`,inset:0,isolation:`isolate`,touchAction:`none`,userSelect:`none`,WebkitUserSelect:`none`},children:[(0,ls.jsx)(`div`,{ref:d,style:{position:`absolute`,left:0,top:0,width:0,height:`var(--top-clear)`,pointerEvents:`none`}}),a({onDown:(e,t)=>g.current?.(e,t),onKey:e=>i.current?.tap(0,0,e),onHover:e=>i.current?.hoverAnchor?.(e)},p.current),(0,ls.jsx)(hs,{ref:_,onStick:(e,t)=>i.current?.roamStick?.(e,t)})]})}var _s=Math.PI/180,vs=1.2,ys=class{camera=new C(ht.fov,1,.3,300);w=1;h=1;top=0;goal=null;cur={center:new J,yaw:0,pitch:30,dist:20};fits=new Map;probe=new C;lag=.35;fov=null;over=null;quick=0;touch=!1;user={yaw:0,pitch:0,zoom:1,panX:0,panZ:0};cine=null;handBack=0;setCine(e){if(e)this.cine=e;else{if(!this.cine)return;let e=this.cine,t=e.eye.clone().sub(e.look),n=Math.max(.5,t.length()),r=Math.atan2(t.x,t.z)/_s,i=this.goal?this.aim(this.goal).yaw:r;r+=Math.round((i-r)/360)*360,this.cur.center.copy(e.look),this.cur.yaw=r,this.cur.pitch=Math.asin(Math.max(-1,Math.min(1,t.y/n)))/_s,this.cur.dist=n,this.cine=null,this.handBack=vs,this.place()}}get cinema(){return!!this.cine}get lens(){return this.over?.fov??this.fov??ht.fov}setSize(e,t,n){this.w=Math.max(1,e),this.h=Math.max(1,t),this.top=Math.max(0,Math.min(n,t*.4)),this.fits.clear();let r=this.camera;r.fov=this.lens,r.aspect=this.w/(this.h+this.top),r.setViewOffset(this.w,this.h+this.top,0,0,this.w,this.h),r.updateProjectionMatrix(),this.place()}setShot(e,t=!1){if(this.goal=e,t){let t=this.aim(e);this.cur.center.copy(t.center),this.cur.yaw=t.yaw,this.cur.pitch=t.pitch,this.cur.dist=t.dist,this.place()}}get shot(){return this.goal}setOverride(e,t=!1){let n=this.lens;this.over=e,this.lens!==n&&this.setSize(this.w,this.h,this.top),this.quick=.4,this.touch=!1,t&&this.goal&&this.setShot(this.goal,!0)}framed(){if(this.cine){let e=this.cine,t=e.eye.clone().sub(e.look),n=t.length();return{center:e.look.clone(),yaw:Math.atan2(t.x,t.z)/_s,pitch:Math.asin(t.y/Math.max(1e-6,n))/_s,dist:n,fov:e.fov}}return this.goal?{...this.aim(this.goal),fov:this.lens}:null}turn(e,t,n=!1){let r=this.goal?.roam;if(!r)return!1;let i=this.user;return i.yaw=Ss(i.yaw+e,r.yaw),i.pitch=Ss(i.pitch+t,r.pitch),this.touch=n,this.quick=Math.max(this.quick,.12),!0}zoomAt(e,t,n,r=!1){let i=t/this.w*2-1,a=1-n/(this.h+this.top)*2,o=this.goal,s=o?.roam;if(!o||!s)return!1;let c=this.user,l=c.zoom,u=Ss(e,s.zoom);if(u!==l&&o.objectFit){let e=this.cur.dist*Math.tan(this.camera.fov*_s/2),t=e*this.camera.aspect,n=this.cur.yaw*_s,r=1-u/l,o=i*t*r,s=a*e*r/Math.max(.35,Math.sin(this.cur.pitch*_s));c.panX+=Math.cos(n)*o-Math.sin(n)*s,c.panZ+=-Math.sin(n)*o-Math.cos(n)*s}return c.zoom=u,this.touch=r,this.clampPan(o),this.quick=Math.max(this.quick,.12),!0}clampPan(e){let t=this.user,n=e.objectFit?Math.max(e.half.x,e.half.z)*Math.max(0,1-t.zoom):0;t.panX=Math.max(-n,Math.min(n,t.panX)),t.panZ=Math.max(-n,Math.min(n,t.panZ))}resetTurn(){this.user.yaw=this.user.pitch=0,this.user.zoom=1,this.user.panX=this.user.panZ=0}get turnable(){return!!this.goal?.roam}refit(){this.fits.clear(),this.camera.fov!==this.lens&&this.setSize(this.w,this.h,this.top)}update(e){let t=this.goal;if(!t){this.cine&&this.place();return}let n=this.touch&&t.objectFit&&t.roam?is.lag:.06,r=this.quick>0?Math.min(this.lag,n):this.handBack>0?Math.max(this.lag,.32+.5*(this.handBack/vs)):this.lag;this.quick=Math.max(0,this.quick-e),this.handBack=Math.max(0,this.handBack-e);let i=1-Math.exp(-e/Math.max(.01,r));!this.cine&&Math.abs(this.camera.fov-this.lens)>.001&&(this.camera.fov=this.handBack>0?this.camera.fov+(this.lens-this.camera.fov)*i:this.lens,this.camera.updateProjectionMatrix());let a=this.aim(t);this.cur.center.lerp(a.center,i),this.cur.yaw+=(a.yaw-this.cur.yaw)*i,this.cur.pitch+=(a.pitch-this.cur.pitch)*i,this.cur.dist+=(a.dist-this.cur.dist)*i,this.place()}get yaw(){return this.cur.yaw}get moving(){if(this.cine)return!0;let e=this.goal;if(!e)return!1;let t=this.aim(e);return this.cur.center.distanceToSquared(t.center)>1e-4||Math.abs(t.yaw-this.cur.yaw)>.05||Math.abs(t.dist-this.cur.dist)>.02}aim(e){let t=this.turned(e),n=this.over;if(!n){let n=this.fit(e);return{center:this.panned(t,this.centered(t,t.yaw,t.pitch,n)),yaw:t.yaw,pitch:t.pitch,dist:n*(t.zoom??1)}}let r=n.mode===`lock`?n.yaw:t.yaw+n.yaw,i=Math.max(-20,Math.min(89,n.mode===`lock`?n.pitch:t.pitch+n.pitch)),a=this.fit({...t,yaw:r,pitch:i})*n.zoom,o=a*(t.zoom??1),s=r*_s,c=this.panned(t,this.centered(t,r,i,a));return c.x+=Math.cos(s)*n.px,c.z-=Math.sin(s)*n.px,c.y+=n.py,{center:c,yaw:r,pitch:i,dist:o}}panned(e,t){return!e.roam||!e.objectFit||(t.x+=this.user.panX,t.z+=this.user.panZ),t}turned(e){let t=e.roam;if(!t)return e;let n=this.user;return n.yaw=Ss(n.yaw,t.yaw),n.pitch=Ss(n.pitch,t.pitch),n.zoom=Ss(n.zoom,t.zoom),this.clampPan(e),!n.yaw&&!n.pitch&&n.zoom===1?e:{...e,yaw:e.yaw+n.yaw,pitch:Math.max(-20,Math.min(85,e.pitch+n.pitch)),zoom:n.zoom}}place(){let e=this.cine;if(e){let t=this.over?.fov??e.fov;Math.abs(this.camera.fov-t)>.001&&(this.camera.fov=t,this.camera.updateProjectionMatrix()),this.camera.position.copy(e.eye),this.camera.lookAt(e.look),this.camera.userData.focus=e.eye.distanceTo(e.look),e.roll&&this.camera.rotateZ(e.roll);return}let{center:t,yaw:n,pitch:r,dist:i}=this.cur;this.camera.position.copy(t).add(bs(n,r,i)),this.camera.lookAt(t),this.camera.userData.focus=i}get room(){return{x:.94,y:(this.h-this.top)/(this.h+this.top)*.94}}lensProbe(){let e=this.probe;return e.fov=this.lens,e.aspect=this.camera.aspect,e.updateProjectionMatrix(),e}spread(e,t,n,r){let i=this.lensProbe();i.position.copy(bs(t,n,r)),i.lookAt(0,0,0);let a=i.position.clone(),o=new J(1,0,0).applyQuaternion(i.quaternion),s=new J(0,1,0).applyQuaternion(i.quaternion),c=Math.tan(i.fov*_s/2),l=c*i.aspect,u=new J,d=0,f=0,p=0,m=0;for(let t=0;t<5;t++){i.position.copy(a).addScaledVector(o,d).addScaledVector(s,f),i.updateMatrixWorld();let t=1/0,n=-1/0,h=1/0,g=-1/0;for(let r of[-1,1])for(let a of[-1,1])for(let o of[-1,1]){if(u.set(r*e.x,a*e.y,o*e.z).project(i),u.z>1)return null;t=Math.min(t,u.x),n=Math.max(n,u.x),h=Math.min(h,u.y),g=Math.max(g,u.y)}p=(n-t)/2,m=(g-h)/2,d+=(t+n)/2*r*l,f+=(h+g)/2*r*c}return{ax:d,ay:f,ex:p,ey:m,right:o,up:s}}centered(e,t,n,r){let i=e.center.clone();if(!e.objectFit||e.follow)return i;let a=this.spread(e.half,t,n,r);return a?i.addScaledVector(a.right,a.ax).addScaledVector(a.up,a.ay):i}fit(e){let t=e.follow?0:e.yaw,n=e.follow?void 0:e.objectFit,r=`${e.half.x.toFixed(2)},${e.half.y.toFixed(2)},${e.half.z.toFixed(2)},${t.toFixed(2)},${e.pitch.toFixed(2)},${e.minDist},${e.maxDist},${n}`,i=this.fits.get(r);if(i!==void 0)return i;let a=this.room;if(n){let i=xs(r=>{let i=this.spread(e.half,t,e.pitch,r);if(!i)return!1;let o=i.ex/a.x,s=i.ey/a.y;return(n===`cover`?Math.min(o,s):Math.max(o,s))<=1},e.minDist??2,e.maxDist??120);return this.fits.set(r,i),i}let o=this.lensProbe(),s=a.y,c=a.x,l=new J,u=n=>{o.position.copy(bs(t,e.pitch,n)),o.lookAt(0,0,0),o.updateMatrixWorld();for(let t of[-1,1])for(let n of[-1,1])for(let r of[-1,1])if(l.set(t*e.half.x,n*e.half.y,r*e.half.z).project(o),l.z>1||Math.abs(l.x)>c||Math.abs(l.y)>s)return!1;return!0},d=e.minDist??2,f=e.maxDist??120;if(u(d))f=d;else for(let e=0;e<28;e++){let e=(d+f)/2;u(e)?f=e:d=e}return this.fits.set(r,f),f}};function bs(e,t,n){let r=e*_s,i=t*_s;return new J(Math.sin(r)*Math.cos(i),Math.sin(i),Math.cos(r)*Math.cos(i)).multiplyScalar(n)}function xs(e,t,n){if(e(t))return t;for(let r=0;r<28;r++){let r=(t+n)/2;e(r)?n=r:t=r}return n}var Ss=(e,[t,n])=>Math.max(t,Math.min(n,e)),Cs=class{items=new Set;add(e){return this.items.add(e),e}dispose(){for(let e of this.items)e.dispose();this.items.clear()}},ws=new J;function Ts(e,t,n,r,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;ws.copy(t),ws[r]=0,ws.normalize();let l=.5*o/(o+s),u=1-ws.angleTo(e)/c;return Math.sign(ws[n])===1?u*l:s/(o+s)+l+l*(1-u)}var Es=class e extends vt{constructor(e=1,t=1,n=1,r=2,i=.1){let a=r*2+1;if(i=Math.min(e/2,t/2,n/2,i),super(1,1,1,a,a,a),this.type=`RoundedBoxGeometry`,this.parameters={width:e,height:t,depth:n,segments:r,radius:i},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let s=new J,c=new J,l=new J(e,t,n).divideScalar(2).subScalar(i),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,p=u.length/6,m=new J,h=.5/a;for(let r=0,a=0;r<u.length;r+=3,a+=2)switch(s.fromArray(u,r),c.copy(s),c.x-=Math.sign(c.x)*h,c.y-=Math.sign(c.y)*h,c.z-=Math.sign(c.z)*h,c.normalize(),u[r+0]=l.x*Math.sign(s.x)+c.x*i,u[r+1]=l.y*Math.sign(s.y)+c.y*i,u[r+2]=l.z*Math.sign(s.z)+c.z*i,d[r+0]=c.x,d[r+1]=c.y,d[r+2]=c.z,Math.floor(r/p)){case 0:m.set(1,0,0),f[a+0]=Ts(m,c,`z`,`y`,i,n),f[a+1]=1-Ts(m,c,`y`,`z`,i,t);break;case 1:m.set(-1,0,0),f[a+0]=1-Ts(m,c,`z`,`y`,i,n),f[a+1]=1-Ts(m,c,`y`,`z`,i,t);break;case 2:m.set(0,1,0),f[a+0]=1-Ts(m,c,`x`,`z`,i,e),f[a+1]=Ts(m,c,`z`,`x`,i,n);break;case 3:m.set(0,-1,0),f[a+0]=1-Ts(m,c,`x`,`z`,i,e),f[a+1]=1-Ts(m,c,`z`,`x`,i,n);break;case 4:m.set(0,0,1),f[a+0]=1-Ts(m,c,`x`,`y`,i,e),f[a+1]=1-Ts(m,c,`y`,`x`,i,t);break;case 5:m.set(0,0,-1),f[a+0]=Ts(m,c,`x`,`y`,i,e),f[a+1]=1-Ts(m,c,`y`,`x`,i,t)}}static fromJSON(t){return new e(t.width,t.height,t.depth,t.segments,t.radius)}};function Ds(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new He;c.morphTargetsRelative=s;let l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0,p=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let t in d.morphAttributes){if(!i.has(t))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;if(d.morphAttributes[t].length!==e[0].morphAttributes[t].length)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have the same number of morph targets for the "`+t+`" morph attribute.`),null;o[t]===void 0&&(o[t]=[]),o[t].push(d.morphAttributes[t]),p++}if(p!==i.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of morph attributes.`),null;if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=Os(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=Os(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function Os(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(i===-1&&(i=s.gpuType),i!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new Re(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}function ks(e,t=1e-4){t=Math.max(t,2**-52);let n={},r=e.getIndex(),i=e.getAttribute(`position`),a=r?r.count:i.count,o=0,s=Object.keys(e.attributes),c=[],l=new Map,u=[],d=[`getX`,`getY`,`getZ`,`getW`],f=t*.5,p=10**Math.log10(1/t),m=f*p;for(let t=0;t<a;t++){let i=r?r.getX(t):t,a=``;for(let t=0,n=s.length;t<n;t++){let n=s[t],r=e.getAttribute(n),o=r.itemSize;for(let e=0;e<o;e++)a+=`${Math.trunc(r[d[e]](i)*p+m)},`}a in n?u.push(n[a]):(c.push(i),n[a]=o,u.push(o),o++)}let h=e.clone();for(let t in e.attributes)h.setAttribute(t,js(e.attributes[t],c,l));for(let t in e.morphAttributes)h.morphAttributes[t]=e.morphAttributes[t].map(e=>js(e,c,l));return h.setIndex(u),h}function As(e,t){if(t===0)return console.warn(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles.`),e;if(t===2||t===1){let n=e.getIndex();if(n===null){let t=[],r=e.getAttribute(`position`);if(r!==void 0){for(let e=0;e<r.count;e++)t.push(e);e.setIndex(t),n=e.getIndex()}else return console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible.`),e}let r=n.count-2,i=[];if(t===2)for(let e=1;e<=r;e++)i.push(n.getX(0)),i.push(n.getX(e)),i.push(n.getX(e+1));else for(let e=0;e<r;e++)e%2==0?(i.push(n.getX(e)),i.push(n.getX(e+1)),i.push(n.getX(e+2))):(i.push(n.getX(e+2)),i.push(n.getX(e+1)),i.push(n.getX(e)));return i.length/3!==r&&console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.`),e.setIndex(i),e.clearGroups(),e}return console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:`,t),e}function js(e,t,n=new Map){let r=e.isInterleavedBufferAttribute,i=r?e.data:e,a=r?i.stride:e.itemSize,o=r?n.get(i):void 0;if(o===void 0){let s=new i.array.constructor(t.length*a);for(let e=0;e<t.length;e++)for(let n=0;n<a;n++)s[e*a+n]=i.array[t[e]*a+n];o=r?new i.constructor(s,a,i.meshPerAttribute):new e.constructor(s,e.itemSize,e.normalized,e.meshPerAttribute),o.setUsage(i.usage),r&&n.set(i,o)}let s=r?new e.constructor(o,e.itemSize,e.offset,e.normalized):o;return s.name=e.name,r||(s.gpuType=e.gpuType),s}var Ms={pink:`#FF8FB8`,hotpink:`#FF4F9A`,lavender:`#D9CCFF`,lavenderDark:`#B9A6F5`,butter:`#FBEA9A`,mint:`#8FE3C8`,sky:`#A8DCFF`,peach:`#FFC2A8`,cream:`#FFF7F0`,gold:`#FFC83D`,ink:`#2B2330`},Ns=null;function Ps(){return Ns||(Ns=new $e(new Uint8Array(ht.bands.length*4),ht.bands.length,1,Be),Ns.minFilter=Ns.magFilter=V,Ns.generateMipmaps=!1,Fs()),Ns}function Fs(){if(!Ns)return;let e=Ns.image.data;ht.bands.forEach((t,n)=>t.forEach((t,r)=>e[n*4+r]=Math.round(t*255))),ht.bands.forEach((t,n)=>e[n*4+3]=255),Ns.needsUpdate=!0}var Is=new Map;function Ls(e=`#ffffff`,t=!1){let n=`${new Y(e).getHexString()}|${t}`,r=Is.get(n);return r||(r=new S({color:e,vertexColors:t,gradientMap:Ps()}),Is.set(n,r)),r}function Rs(e,t,n=1){let r=t?no(t):void 0;r&&(e.userData.lightStyle=t);let i=r?n:1,[a,o,s]=r?.sunAt??[5,10,7],c=new Ne(`#FFF7F0`,(r?1-r.sun:ht.ambient)*Math.PI),l=new he(`#FFF7F0`,(r?.sun??ht.sun)*Math.PI);return l.position.set(a*i,o,s),e.add(c,l,l.target),{ambient:c,sun:l,follow(e,t,n){l.target.position.set(e,t,n),l.position.set(e+a*i,t+o,n+s),c.intensity=(r?1-r.sun:ht.ambient)*Math.PI,l.intensity=(r?.sun??ht.sun)*Math.PI}}}var zs=1.5,Bs=Ms.hotpink,Vs={uRes:{value:new Ie(1,1)},...ze.clone(Z.fog)},Hs=`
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
    float w = ${zs.toFixed(2)} * clamp(14.0 / max(clip.w, 1.0), 0.55, 1.0);
    clip.xy += dir * w * 2.0 / uRes * clip.w;
    gl_Position = clip;
    #include <fog_vertex>
  }
`,Us=`
  #include <fog_pars_fragment>
  uniform vec3 uColor;
  void main() {
    gl_FragColor = vec4(uColor, 1.0);
    #include <fog_fragment>
  }
`,Ws=new Map;function Gs(e,t){let n=`${e}|${t}`,r=Ws.get(n);return r||(r=new lt({uniforms:{...Vs,uColor:{value:new Y(e)},uBias:{value:t}},vertexShader:Hs,fragmentShader:Us,side:1,fog:!0}),Ws.set(n,r)),r}var Ks=new WeakMap;function qs(e,t={}){Ks.set(e,t)}function Js(e,t){let n=e.clone();for(let e of Object.keys(n.attributes))e!==`position`&&n.deleteAttribute(e);t!==void 0&&n.index&&n.setIndex(Array.from(n.index.array.slice(0,t)));let r=ks(n,.001);return n.dispose(),r.computeVertexNormals(),r}var Ys=new WeakMap;function Xs(e,t){let n=Ys.get(e);if(!n){let r=t.hull?.()??Js(e,t.count),i=()=>{e.removeEventListener(`dispose`,i),Ys.delete(e),r.dispose()};e.addEventListener(`dispose`,i),Ys.set(e,n=r)}return n}var Zs=new WeakMap;function Qs(e,t){let n=[];e.traverse(e=>{let t=e instanceof Tt&&Ks.get(e.geometry);t&&n.push([e,t])});for(let[e,r]of n){let n=Zs.get(e);if(!n){if(t===null)continue;n=new Tt(Xs(e.geometry,r)),n.raycast=()=>{},n.onBeforeRender=e=>void e.getSize(Vs.uRes.value),Zs.set(e,n),e.add(n)}n.visible=t!==null,t!==null&&(n.material=Gs(t,r.bias??0))}}function $s(e,t,n,r){let i=new Uint8Array(e*t*4);for(let a=0;a<t;a++)for(let o=0;o<e;o++){let s=((t-1-a)*e+o)*4;i[s]=n[0],i[s+1]=n[1],i[s+2]=n[2],i[s+3]=Math.round(Math.min(1,Math.max(0,r(o+.5,a+.5)))*255)}let a=new $e(i,e,t,Be,Ue);return a.magFilter=st,a.minFilter=it,a.generateMipmaps=!0,a.needsUpdate=!0,a}function ec(e,t,n){let r=e/t;if(r<=n[0][0])return n[0][1];for(let e=1;e<n.length;e++){let[t,i]=n[e];if(r<=t){let[a,o]=n[e-1];return o+(i-o)*(r-a)/(t-a||1)}}return n[n.length-1][1]}var tc=e=>1-e.reduce((e,t)=>e*(1-t),1),nc=(e={})=>new T().compose(new J(...e.at??[0,0,0]),new ut().setFromEuler(new te(...e.rot??[0,0,0],e.order??`XYZ`)),new J(...e.scale??[1,1,1])),rc=new Y;function ic(e,t,n={},r=!1){let i=e.index&&!r?e.toNonIndexed():e;i!==e&&e.dispose();for(let e of Object.keys(i.attributes))e!==`position`&&e!==`normal`&&i.deleteAttribute(e);i.applyMatrix4(nc(n)),rc.set(t);let a=i.attributes.position.count,o=new Float32Array(a*3);for(let e=0;e<a;e++)o.set([rc.r,rc.g,rc.b],e*3);return i.setAttribute(`color`,new Re(o,3)),i}var Q={box:(e,t,n,r,i)=>ic(new vt(e,t,n),r,i,!0),rbox:(e,t,n,r,i,a)=>ic(new Es(e,t,n,2,Math.min(r,e/2,t/2,n/2)*.999),i,a,!0),cyl:(e,t,n,r,i,a=16)=>ic(new k(e,t,n,a),r,i,!0),cone:(e,t,n,r,i=16)=>ic(new Et(e,t,i),n,r,!0),sphere:(e,t,n,r=18)=>ic(new _t(e,r,Math.round(r*.7)),t,n,!0),capsule:(e,t,n,r)=>ic(new qe(e,t,5,14),n,r,!0),torus:(e,t,n,r,i=Math.PI*2)=>ic(new pt(e,t,8,24,i),n,r,!0),prism:(e,t,n,r)=>{let i=new R(e.map(([e,t])=>new Ie(e,t)));return ic(new kt(i,{depth:t,bevelEnabled:!1}).translate(0,0,-t/2),n,r)}};function $(e,t,n,r){let i=Q.sphere(1,e,{},t),a=i.attributes.position,o=new J;for(let e=0;e<a.count;e++)n(o.fromBufferAttribute(a,e)),a.setXYZ(e,o.x,o.y,o.z);i.computeVertexNormals();let s=i.attributes.normal,c=new Map,l=e=>`${Math.round(a.getX(e)*1e4)},${Math.round(a.getY(e)*1e4)},${Math.round(a.getZ(e)*1e4)}`;for(let e=0;e<a.count;e++){let t=l(e),n=c.get(t);n?n.add(o.fromBufferAttribute(s,e)):c.set(t,new J().fromBufferAttribute(s,e))}for(let e=0;e<a.count;e++){let t=o.copy(c.get(l(e))).normalize();s.setXYZ(e,t.x,t.y,t.z)}return i.applyMatrix4(nc(r))}function ac(e,t,n){let r=[...e].sort((e,t)=>e.z-t.z),i=r[0].pts.length,a=[],o=[],s=new Y,c=(e,t,n,r)=>{a.push(...e,...t,...n),s.set(r);for(let e=0;e<3;e++)o.push(s.r,s.g,s.b)},l=e=>Array.isArray(t)?t[e%t.length]:t,u=(e,t)=>[e.pts[t%i][0],e.pts[t%i][1],e.z];for(let e=0;e+1<r.length;e++)for(let t=0;t<i;t++){let n=u(r[e],t),i=u(r[e],t+1),a=u(r[e+1],t+1),o=u(r[e+1],t);c(n,i,a,l(t)),c(n,a,o,l(t))}for(let[e,t]of[[r[0],-1],[r[r.length-1],1]]){let n=[e.pts.reduce((e,t)=>e+t[0],0)/i,e.pts.reduce((e,t)=>e+t[1],0)/i,e.z];for(let r=0;r<i;r++)t>0?c(n,u(e,r),u(e,r+1),l(r)):c(n,u(e,r+1),u(e,r),l(r))}let d=new He;return d.setAttribute(`position`,new Re(new Float32Array(a),3)),d.applyMatrix4(nc(n)),d.computeVertexNormals(),d.setAttribute(`color`,new Re(new Float32Array(o),3)),d}function oc(e){if(e.some(e=>e.index))for(let t of e)t.index||t.setIndex(sc(t.attributes.position.count));let t=Ds(e,!1);for(let t of e)t.dispose();if(!t)throw Error(`merge: parts have different attributes`);return t}var sc=e=>{let t=e>65535?new Uint32Array(e):new Uint16Array(e);for(let n=0;n<e;n++)t[n]=n;return new Re(t,1)};function cc(e,t,n=!0){let r=new ct;return r.add(new Tt(t.add(e),Ls(`#ffffff`,!0))),n&&qs(e),r}function lc(e,t,n){let r=e.reduce((e,t)=>e+(t.index??t.attributes.position).count,0),i=oc([...e,...t]),a=cc(i,n,!1);return r&&qs(i,{count:r}),a}var uc=null;function dc(e,t){uc??=$s(64,64,[43,35,48],(e,t)=>ec(Math.hypot(e-32,t-32),32,[[0,.34],[.62,.2],[1,0]]));let n=new Tt(t.add(new L(e*2,e*2)),pc());return n.rotation.x=-Math.PI/2,n.userData.blobShadow=!0,n.position.y=.012,n.renderOrder=1,n}var fc=null,pc=()=>fc??=new G({map:uc,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4}),mc=new T,hc=new ut,gc=new J,_c=new J,vc=new ut().setFromAxisAngle(new J(1,0,0),-Math.PI/2),yc=class{o;mesh;pool=[];next=0;live=0;palette;constructor(e,t){this.o=e;let n=e.kind===`foam`?new je(.5,16):new K(.5,0),r=new G({color:e.color??`#FFFFFF`,transparent:(e.opacity??1)<1,opacity:e.opacity??1,depthWrite:e.kind!==`foam`});e.kind===`foam`&&(r.polygonOffset=!0,r.polygonOffsetFactor=-2),this.mesh=t.add(new b(t.add(n),t.add(r),e.count)),this.mesh.instanceMatrix.setUsage(M),this.mesh.frustumCulled=!1,this.mesh.renderOrder=+(e.kind===`foam`);for(let t=0;t<e.count;t++)this.pool.push({x:0,y:0,z:0,vx:0,vy:0,vz:0,age:1,life:0,size:0,color:0});if(this.palette=(e.colors??[]).map(e=>new Y(e)),this.palette.length)for(let t=0;t<e.count;t++)this.mesh.setColorAt(t,this.palette[0]);this.mesh.count=0}emit(e,t,n,r,i,a,o,s,c=-1){let l=this.pool[this.next];this.next=(this.next+1)%this.pool.length,l.x=e,l.y=t,l.z=n,l.vx=r,l.vy=i,l.vz=a,l.age=0,l.life=o,l.size=s,l.color=this.palette.length?c>=0?c%this.palette.length:Math.floor(Math.random()*this.palette.length):0}burst(e,t,n,r,i,a,o=.22,s=-1){for(let c=0;c<r;c++){let r=Math.random()*Math.PI*2,c=i*(.4+Math.random()*.6);this.emit(e,t,n,Math.cos(r)*c,a*(.6+Math.random()*.6),Math.sin(r)*c,.5+Math.random()*.4,o*(.6+Math.random()*.8),s)}}get busy(){return this.live>0}update(e){if(this.live===0&&!this.pool.some(e=>e.age<e.life)){this.mesh.visible=!1;return}let t=this.o.kind===`foam`,n=0;for(let r of this.pool){if(r.age>=r.life||(r.age+=e,r.age>=r.life))continue;let i=r.age/r.life;r.x+=r.vx*e,r.z+=r.vz*e;let a;t?(r.vx*=Math.exp(-2*e),r.vz*=Math.exp(-2*e),a=r.size*Math.sqrt(Math.min(1,i*4))*(1-i*i),hc.copy(vc)):(r.vy-=(this.o.gravity??14)*e,r.y+=r.vy*e,r.y<0&&(r.age=r.life),a=r.size*(1-i),hc.identity()),mc.compose(gc.set(r.x,r.y,r.z),hc,_c.set(a,a,a)),this.palette.length&&this.mesh.setColorAt(n,this.palette[r.color]),this.mesh.setMatrixAt(n++,mc)}if(this.live=n,this.mesh.count=n,this.mesh.visible=n>0,n===0)return;let r=this.mesh.instanceMatrix;r.clearUpdateRanges(),r.addUpdateRange(0,n*16),r.needsUpdate=!0;let i=this.mesh.instanceColor;i&&(i.clearUpdateRanges(),i.addUpdateRange(0,n*3),i.needsUpdate=!0)}},bc=`
  // Coordinates in eye half-heights, with +x always towards the nose.
  vec2 q = (vMapUv - 0.5) * uSocket.x;
  q.y /= 1.0 + max(0.0, -uLids.x);
  float x = q.x / uSocket.y;
  float edge = smoothstep(0.38, 0.99, length(vec2(x, q.y)));
  vec2 uv = 0.5 + (q - uLook.xy * (1.0 - edge)) / uSocket.x;
  vec4 eye = texture2D(map, uv);

  // The soft edge of a raised cheek and the ink edge of the upper lid converge on the
  // same line. For a grin it bows up in the middle. A sigh bows down instead.
  float blink = uLook.w * (1.0 - uLids.z);
  float closeK = uLids.z + blink;
  float bow = (uLids.w - 0.29 * blink) * (0.5 - x*x);
  float seam = bow + uLook.z * x;
  float top = mix(1.21 - max(0.0, uLids.x) - 0.48*x*x + uLook.z*x, seam, closeK);
  float bottom = mix(-1.12 + uLids.y - 0.27*x*x, seam, closeK);
  float closing = smoothstep(0.0, 0.18, closeK);
  float lid = max(smoothstep(0.0, 0.22, uLids.x), closing);
  float aa = clamp(fwidth(q.y), 0.02, 0.22);
  float under = smoothstep(-aa, aa, top - q.y);
  float over = smoothstep(-aa, aa, q.y - bottom);
  float baseAlpha = eye.a;
  eye.a *= mix(1.0, under, lid) * mix(1.0, over, max(closing, smoothstep(0.0, 0.14, uLids.y)));
  eye.a *= 1.0 - smoothstep(0.86, 0.99, closeK);
  float lowerEdge = smoothstep(0.1, 0.33, uLids.y) * (1.0 - smoothstep(bottom, bottom + 0.065 + aa, q.y));
  eye.rgb *= 1.0 - 0.59 * lowerEdge;
  eye.rgb *= 1.0 - lid * 0.25 * smoothstep(top - 0.3, top, q.y);
  // A tapered stroke, with a slightly heavier outer corner. When shut it is the entire eye.
  float endK = 1.0 - smoothstep(0.68, 1.03, abs(x));
  float width = (0.095 - 0.024*x + 0.02*closeK) * sqrt(endK);
  float ink = 1.0 - smoothstep(width - aa, width + aa, abs(q.y - top));
  ink *= lid * smoothstep(0.0, 0.18, endK) * mix(baseAlpha, 1.0, smoothstep(0.25, 0.82, closeK));
  eye.rgb = mix(eye.rgb, vec3(0.027, 0.014, 0.033), ink / max(0.001, ink + eye.a * (1.0 - ink)));
  eye.a += ink * (1.0 - eye.a);
  // A fine reflected edge under a closed lid keeps the curve readable against dark fur.
  float glint = closeK * endK * (1.0 - smoothstep(0.02, 0.095 + aa, abs(q.y - top + width + 0.025)));
  glint *= 0.24 * (1.0 - eye.a);
  eye.rgb = mix(eye.rgb, vec3(1., 0.76, 0.62), glint / max(0.001, eye.a + glint));
  eye.a += glint;
  diffuseColor *= eye;
`;function xc(e,t,n,r){let i={value:[2*t,n]},a=new Ce,o=new Ce;return e.onBeforeCompile=e=>{e.uniforms.uSocket=i,e.uniforms.uLook={value:a},e.uniforms.uLids={value:o},e.fragmentShader=`uniform vec2 uSocket; uniform vec4 uLook, uLids;
`+e.fragmentShader.replace(`#include <map_fragment>`,bc)},{pose(e){let t=e.shut+(r?0:e.wink);o.set(e.lid,e.cheek,t,e.arc*t),a.set(r?-e.x:e.x,e.y,e.slant,0)},blink(e){return a.w=Math.min(1,Math.max(0,(1-e)/.9)),Math.max(1,e)}}}var Sc=[`painted`,`round`],Cc=[`soft`,`line`,`bold`,`swoop`,`comma`,`dot`,`straight`,`bushy`],wc=[`gap`,`slide`,`angle`,`length`,`thickness`,`arch`,`peak`,`inner`,`outer`,`soft`,`hairs`];function Tc(e,t){let n=t.brow===null?null:t.brow?{...e?.brow,...t.brow}:e?.brow;return{...e,...t,...n===void 0?{}:{brow:n}}}function Ec(e){let t=e.brow===null?[[`brow`,`none`]]:Object.entries(e.brow??{}).map(([e,t])=>[`brow.${e}`,t]);return[...Object.entries(e).filter(([e])=>e!==`brow`),...t].filter(([,e])=>e!==void 0).map(([e,t])=>`${e}:${e.endsWith(`color`)?String(t).replace(`#`,``):typeof t==`boolean`?+!!t:t}`).join(`,`)}function Dc(e){let t={};for(let n of e.split(`,`)){let[e,r=``]=n.split(`:`);e===`color`&&/^[0-9a-f]{6}$/i.test(r)?t.color=`#${r.toUpperCase()}`:e===`lashes`?t.lashes=r===`1`:e===`style`&&Sc.includes(r)?t.style=r:(e===`width`||e===`height`||e===`iris`||e===`irisX`||e===`irisY`||e===`hood`||e===`cheek`||e===`pupil`||e===`tilt`||e===`spacing`||e===`y`||e===`lashCount`||e===`lashLength`||e===`lidLine`||e===`rim`||e===`shine`||e===`lidShow`||e===`patch`)&&r!==``&&Number.isFinite(Number(r))?t[e]=Number(r):e===`brow`&&r===`none`?t.brow=null:e===`brow.style`&&Cc.includes(r)?t.brow={...t.brow,style:r}:e===`brow.color`&&/^[0-9a-f]{6}$/i.test(r)?t.brow={...t.brow,color:`#${r.toUpperCase()}`}:e.startsWith(`brow.`)&&wc.includes(e.slice(5))&&r!==``&&Number.isFinite(Number(r))&&(t.brow={...t.brow,[e.slice(5)]:Number(r)})}return t}var Oc=[`sunhat`,`spare-hat`,`sunglasses`,`floaties`,`scrubs`,`scrub-cap`,`apron`,`chef-hat`,`smock`,`gloves`,`mongkhon`];function kc(e){return e.species===`panda`&&e.sculpted!==!1}var Ac={width:1.02,iris:[.84,.84],irisAt:[.22,-.07],pupil:[.345,.345],pupilAt:[.02,-.05],shine:[.36,.32,.2],reach:1.5,scale:1.04,turn:.15},jc={style:`painted`,color:`#633219`,width:1,height:1,iris:1,irisX:0,pupil:.62,irisY:0,hood:0,cheek:0,tilt:8,spacing:1,y:0,patch:1,lashes:!1,lashCount:3,lashLength:1,lidLine:0,rim:0,shine:1,lidShow:0},Mc={iris:.8,irisAt:.15,hoodDrop:.5,cheekRise:.62,shine:[.3,.36,.29,.25],glint:[.4,-.44,.1],shineK:.8,line:[.03,.15],shadow:.4,shadowK:.32,socket:[.24,.2]},Nc=[[-25,0],[0,.4],[25,.95],[70,1],[115,.75],[155,.3],[185,0]],Pc={monkey:{width:.95,height:.8,iris:1.06,irisX:.4,spacing:.77},bear:{width:1.05,height:.92,iris:1.06,irisX:.4,spacing:.9,color:`#8A5426`},hornbill:{width:.95,height:.85,iris:1.06,irisX:.4,spacing:1},pelican:{color:`#8A4A1C`,width:.95,height:.95,iris:1,irisX:.5,spacing:.95},hen:{width:.95,height:.85,iris:1.12,irisX:.5,spacing:.85,tilt:2},puppy:{width:1.1,height:1,iris:1.06,irisX:.4,spacing:.95,tilt:4},pony:{width:1.1,height:1,iris:1.06,irisX:.4,spacing:.95,tilt:4},buffalo:{width:1.05,height:.95,iris:1.06,irisX:.4,spacing:.9,tilt:5},beaver:{width:1.1,height:1,iris:1.06,irisX:.45,spacing:.95,tilt:4},panda:{width:1.1,height:1,iris:1.06,irisX:.4,spacing:.92,tilt:4},elephant:{width:1.1,height:1,iris:1.06,irisX:.4,spacing:.945,tilt:4},raccoon:{width:1,height:.92,iris:1.06,irisX:.4,spacing:.935,tilt:4},otter:{width:1,height:.92,iris:1.06,irisX:.4,spacing:.88,tilt:4},tortoise:{width:1,height:.92,iris:1.06,irisX:.4,spacing:.9,tilt:4},gecko:{width:.9,height:.7,iris:1.06,irisX:.4,spacing:.98,tilt:4}},Fc={width:1,height:.95,iris:1,irisX:.75,pupil:.5,irisY:0,hood:.12,cheek:0,tilt:2},Ic={beaver:{color:`#69351B`,width:.94,height:.9,iris:.97,irisX:.35,pupil:.64,irisY:-.2,hood:.09,cheek:.21,tilt:9,spacing:.92,y:.01},moose:{color:`#79411E`,width:.91,height:.91,iris:.94,irisX:.29,pupil:.56,irisY:-.22,hood:.29,cheek:.09,tilt:3,spacing:.83,y:.07},otter:{color:`#7A4424`,width:.92,height:.92,iris:1,irisX:.5,pupil:.6,irisY:-.05,hood:.12,cheek:.1,tilt:4,spacing:.88,y:-.035},"sea-otter":{color:`#49302B`,width:.89,height:.86,iris:1.03,irisX:.36,pupil:.72,irisY:-.21,cheek:.17,tilt:5,spacing:.94},penguin:{color:`#573522`,width:.89,height:.85,iris:1,irisX:.36,pupil:.66,irisY:-.2,hood:.08,cheek:.14,tilt:6,spacing:.9,y:-.025},hornbill:{color:`#633219`,width:.85,height:.785,iris:.81,irisX:.6,pupil:.55,irisY:-.26,hood:.18,cheek:.06,tilt:4,spacing:.85,y:.1},tern:{color:`#394E69`,width:.87,height:.8,iris:.98,irisX:.32,pupil:.65,irisY:-.17,hood:.09,cheek:.15,tilt:9,spacing:.92,y:-.03},fox:{color:`#914711`,width:.93,height:.83,iris:.97,irisX:.36,pupil:.62,irisY:-.18,hood:.16,cheek:.21,tilt:12,spacing:.9,y:-.025},pony:{color:`#4C9A50`,width:1.12,height:1.2,iris:1,irisX:.32,pupil:.73,irisY:-.13,hood:.16,cheek:0,tilt:5,spacing:.98,y:-.095,lashCount:3,lashLength:.85},tortoise:{color:`#D9781E`,width:1.05,height:.885,iris:.945,irisX:.22,pupil:.7,irisY:-.16,hood:.1,cheek:.12,tilt:9,spacing:.91,y:.03,lashCount:3,lashLength:.7,lidLine:.5,rim:.1,shine:.68,lidShow:.15},puppy:{color:`#6B3A1E`,width:.85,height:.785,iris:1.04,irisX:.15,pupil:.52,irisY:-.28,hood:.2,cheek:0,tilt:11,spacing:.83},panda:{color:`#33201A`,width:.8,height:.8,iris:1.2,irisX:1,pupil:.72,irisY:-.15,hood:0,cheek:0,tilt:0,spacing:.94,y:-.02,patch:1.25},bear:{width:.88,height:.88,iris:.8,irisX:.08,pupil:.6,irisY:-.08,hood:.2,cheek:.08,tilt:4,spacing:.84,lidLine:.6,rim:.6,shine:.5},polarbear:{width:.88,height:.88,iris:.8,irisX:.08,pupil:.6,irisY:-.08,hood:.2,cheek:.08,tilt:4,spacing:.84,lidLine:.6,rim:.6,shine:.5},buffalo:{color:`#5E3418`,spacing:.92},hen:{color:`#6A3818`,width:1,height:1,iris:.64,irisX:.15,pupil:.62,irisY:-.3,hood:1,cheek:0,tilt:10,spacing:.8,lidShow:1,lidLine:.35,rim:.3,shine:.5,lashCount:5,lashLength:1.3},pelican:{color:`#8A4A1C`,width:.85,height:.785,iris:.93,irisX:.35,pupil:.67,irisY:-.18,hood:.36,cheek:.1,tilt:5,spacing:.93,y:-.06},raccoon:{color:`#3E2416`,width:1,height:.97,iris:.98,irisX:.5,pupil:.72,irisY:-.18,hood:.05,cheek:0,tilt:2,spacing:.92},gecko:{color:`#C26A1A`,width:1,height:.92,iris:1.04,irisX:.14,pupil:.74,irisY:-.27,hood:.24,cheek:.12,tilt:4,spacing:1.18},elephant:{color:`#3A2418`,width:.95,height:.95,iris:.89,irisX:.2,pupil:.58,irisY:-.3,hood:0,cheek:.14,tilt:8,spacing:.92},monkey:{color:`#4E3714`,width:.9,height:.785,iris:1,irisX:.6,pupil:.66,irisY:-.12,hood:.2,cheek:.1,tilt:0,spacing:.81}},Lc={style:`soft`,angle:-9,gap:1.5,length:.9,thickness:2.1,arch:.36,soft:.45,hairs:.5},Rc={style:`swoop`,angle:-7,gap:1.1},zc={style:`line`,gap:1.35,angle:-5},Bc={style:`soft`,gap:1.2,thickness:1,angle:-1,length:.8,arch:.25,soft:.6},Vc={style:`round`,lashes:!1,brow:null},Hc={style:`round`,brow:null},Uc={style:`painted`,color:`#3A2418`,width:.85,height:.785,iris:.97,irisX:0,tilt:7,spacing:.825,brow:{style:`straight`,color:`#2F2A3A`,thickness:1.4,angle:-6}},Wc={style:`painted`,color:`#3A2418`,width:1,height:.885,iris:1,irisX:.15,tilt:7,spacing:.93,lashes:!0,brow:{style:`comma`,angle:-10,gap:1.4,color:`#53476F`}},Gc={unicorn:()=>({style:`painted`,brow:{style:`soft`,color:`#805178`}}),pony:({mane:e})=>({style:`round`,brow:{style:`bold`,color:Kc(e?.[0]??`#804A35`),angle:-12,gap:1.35,length:.85,thickness:1.1,arch:.28}}),fox:()=>({style:`round`,brow:{style:`comma`,color:`#80412B`,angle:-4,gap:1.15}}),panda:e=>kc(e)?{...Hc,color:`#773F25`,iris:1.045,irisX:.16,pupil:.79,irisY:-.17,lidLine:.8,rim:.75,shine:1.1}:Hc,buffalo:({lashes:e})=>e?Wc:Uc,beaver:({dark:e})=>({style:`round`,brow:{style:`swoop`,color:e,gap:1.3,angle:-5,length:.95,peak:.46,hairs:.43}}),moose:()=>({style:`round`,brow:{style:`bushy`,color:`#4C3027`,angle:-2,gap:1.45,length:1.04,arch:.21,inner:.86,outer:.32,soft:.48}}),otter:({dark:e})=>({style:`round`,brow:{style:`bold`,color:e,angle:-11,gap:1.05,length:1.15,thickness:1.25,arch:.3}}),"sea-otter":()=>({style:`round`,brow:{style:`soft`,color:`#594142`,length:.8,gap:1.18,angle:-4,thickness:1.3,hairs:.4}}),penguin:()=>({style:`round`,brow:{style:`dot`,color:`#615169`,angle:-1,gap:.75,thickness:.84}}),tern:()=>({style:`round`,brow:{style:`comma`,color:`#454054`,angle:4,gap:1.05,slide:.12,thickness:.91}}),hornbill:()=>({style:`round`,brow:{style:`soft`,color:`#302235`,angle:-6,gap:.7,length:.72,thickness:1.12}}),hen:()=>({style:`round`,lashes:!0,brow:{style:`line`,color:`#D9B48C`,gap:.9,angle:-9,arch:.3,thickness:.8}}),pelican:()=>({style:`round`,brow:{style:`soft`,color:`#5C3A2A`,thickness:1.25,gap:1.05,angle:-8,length:.8,arch:.3}}),tortoise:()=>({style:`round`,brow:null}),gecko:e=>Jc(e.fur),bear:e=>Qc(e.fur),polarbear:e=>Qc(e.fur),puppy:e=>Zc(e.fur),elephant:e=>Xc(e.fur),monkey:e=>Yc(e.fur),raccoon:()=>Vc};function Kc(e){let[t,n,r]=el(e);return tl(t,Math.min(.5,n),Math.min(.3,r*.62))}var qc={style:`soft`,gap:.3,angle:-10,length:1.1,thickness:.7,arch:.4,peak:.5,inner:.2,outer:.2,soft:.3};function Jc(e){let[t,n,r]=el(e);return{style:`round`,brow:{...qc,color:tl(t,n*.72,r*.8)}}}function Yc(e){let t=parseInt(e.slice(1),16),n=[t>>16,t>>8&255,t&255],[r,i,a]=el(e),o=(Math.max(...n)-Math.min(...n))/255>.15?tl(r+9,.59,.19):`#4E3714`,s=tl(r-2,Math.min(.45,i*.82),Math.min(.46,a*.79));return{style:`round`,color:o,lashes:!1,brow:{...Bc,color:s}}}function Xc(e){let[t,n]=el(e),r=tl(t+20,Math.min(.2,n*.5),.24);return{style:`round`,color:`#3A2418`,lashes:!1,brow:{...zc,color:r}}}function Zc(e){let t=parseInt(e.slice(1),16),n=[t>>16,t>>8&255,t&255],[r,i,a]=el(e),o=(Math.max(...n)-Math.min(...n))/255>.15?tl(r-13,Math.min(.62,i*.75),.27):`#6B3A1E`,s=tl(r-3,Math.min(.5,i*.42),Math.max(.22,a*.64));return{style:`round`,color:o,lashes:!1,brow:{...Rc,color:s}}}function Qc(e){let t=parseInt(e.slice(1),16),n=[t>>16,t>>8&255,t&255],[r,i,a]=el(e),o=(Math.max(...n)-Math.min(...n))/255>.15?tl(r+10,Math.min(.76,Math.max(.5,i*1.6)),.44):`#8A5220`,s=Math.min(.6,.42/Math.max(a,.01)),c=`#`+n.map(e=>Math.round(e*s).toString(16).padStart(2,`0`)).join(``).toUpperCase();return{style:`round`,color:o,...a>.75?{lidLine:.35,rim:.2}:{},brow:{...Lc,color:c}}}function $c(e){return Tc(Gc[e.species](e),e.eye??{})}function el(e){let t=parseInt(e.slice(1),16),n=(t>>16)/255,r=(t>>8&255)/255,i=(t&255)/255,a=Math.max(n,r,i),o=Math.min(n,r,i),s=(a+o)/2,c=a-o;if(!c)return[0,0,s];let l=c/(1-Math.abs(2*s-1));return[((a===n?(r-i)/c%6:a===r?(i-n)/c+2:(n-r)/c+4)*60+360)%360,l,s]}function tl(e,t,n){let r=r=>{let i=(r+e/30)%12;return Math.round(255*(n-t*Math.min(n,1-n)*Math.max(-1,Math.min(i-3,9-i,1))))};return`#`+[r(0),r(8),r(4)].map(e=>e.toString(16).padStart(2,`0`)).join(``).toUpperCase()}var nl={width:[.75,1.3],height:[.685,1.3],iris:[.6,1.2],irisX:[0,1],pupil:[.4,.85],irisY:[-.3,.3],hood:[0,1.2],cheek:[0,.6],tilt:[-4,16],spacing:[.77,1.3],y:[-.1,.1],lashCount:[2,7],lashLength:[.6,1.8],patch:[.7,1.6],lidLine:[0,1],rim:[0,1],shine:[.3,1.3],lidShow:[0,1]},rl={soft:{thick:.095,span:1,arch:.17,peak:.45,inner:.65,outer:.1,soft:.1,hairs:0},line:{thick:.07,span:1.04,arch:.24,peak:.42,inner:.4,outer:.05,soft:.35,hairs:.45},bold:{thick:.16,span:.96,arch:.2,peak:.52,inner:.3,outer:.08,soft:.3,hairs:.3},swoop:{thick:.16,span:.92,arch:.3,peak:.6,inner:1,outer:.05,soft:.45,hairs:.25},comma:{thick:.12,span:.55,arch:.16,peak:.55,inner:.65,outer:.1,soft:.1,hairs:0},dot:{thick:.115,span:.34,arch:.07,peak:.5,inner:1,outer:.75,soft:.2,hairs:0},straight:{thick:.11,span:1,arch:.06,peak:.5,inner:.65,outer:.1,soft:.1,hairs:0},bushy:{thick:.2,span:1,arch:.12,peak:.45,inner:.7,outer:.2,soft:.3,hairs:.8}},il={color:`#7A4A38`,gap:1,slide:0,angle:0,length:1,thickness:1},al=ol(`soft`);function ol(e){let{arch:t,peak:n,inner:r,outer:i,soft:a,hairs:o}=rl[e];return{style:e,...il,arch:t,peak:n,inner:r,outer:i,soft:a,hairs:o}}var sl={gap:[.3,2.2],slide:[-.5,.5],angle:[-25,25],length:[.5,1.4],thickness:[.4,2.2],arch:[-.15,.5],peak:[.2,.8],inner:[0,1],outer:[0,1],soft:[0,1],hairs:[0,1]};function cl(e){if(!e)return null;let t=ol(e.style&&Cc.includes(e.style)?e.style:`soft`);e.color&&/^#[0-9a-f]{6}$/i.test(e.color)&&(t.color=e.color);for(let n of wc){let[r,i]=sl[n],a=e[n]===void 0?NaN:Number(e[n]);Number.isFinite(a)&&(t[n]=Math.min(i,Math.max(r,a)))}return t}function ll(e,t){let n=e?.style===`round`?{...Fc,...t&&Ic[t]}:t&&Pc[t],r={...jc,...n,...e};for(let e of Object.keys(nl)){let[t,n]=nl[e],i=Number(r[e]);r[e]=Number.isFinite(i)?Math.min(n,Math.max(t,i)):jc[e]}return r.lashCount=Math.round(r.lashCount??3),/^#[0-9a-f]{6}$/i.test(r.color)||(r.color=jc.color),Sc.includes(r.style)||(r.style=jc.style),r}function ul(e){let t=Math.min(1.4,Ac.width*e.width/e.height),n=Math.min(e.iris*Math.sqrt(t/Ac.width),t*.86/Ac.iris[0],.97/Ac.iris[1]),r=Ac.iris[0]*n,i=Ac.iris[1]*n,a=(t-r-.02)*(1-e.irisX),o=Ac.irisAt[1]+e.irisY;return{A:t,ia:r,ib:i,icx:a,icy:o,pupil:[Ac.pupil[0]*(r/Ac.iris[0]),Ac.pupil[1]*(i/Ac.iris[1])],pupilAt:[a+Ac.pupilAt[0],o+Ac.pupilAt[1]],shine:[a+(Ac.shine[0]-Ac.irisAt[0])*n,o+(Ac.shine[1]-Ac.irisAt[1])*n,Ac.shine[2]*n],tilt:e.tilt*Math.PI/180,reach:dl(t,e)}}var dl=(e,t)=>Math.max(Ac.reach,e+.42)+(t.style===`round`&&t.lashes?.45*Math.max(0,(t.lashLength??1)-1):0),fl=e=>[parseInt(e.slice(1,3),16),parseInt(e.slice(3,5),16),parseInt(e.slice(5,7),16)],pl=(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n],ml=e=>e<0?0:e>1?1:e,hl=(e,t)=>Math.sqrt(e*e+t*t),gl=(e,t,n)=>{let r=ml((n-e)/(t-e));return r*r*(3-2*r)};function _l([e,t,n]){e/=255,t/=255,n/=255;let r=Math.max(e,t,n),i=Math.min(e,t,n),a=(r+i)/2,o=r-i;if(o<1e-6)return[0,0,a];let s=a>.5?o/(2-r-i):o/(r+i);return[(r===e?(t-n)/o+(t<n?6:0):r===t?(n-e)/o+2:(e-t)/o+4)/6,s,a]}function vl(e,t,n){if(t<1e-6)return[n*255,n*255,n*255];let r=n<.5?n*(1+t):n+t-n*t,i=2*n-r,a=e=>(e-=Math.floor(e),e<1/6?i+(r-i)*6*e:e<.5?r:e<2/3?i+(r-i)*(2/3-e)*6:i);return[a(e+1/3)*255,a(e)*255,a(e-1/3)*255]}var yl=fl(`#2E1A16`),bl=fl(`#5A3A34`),xl=[255,255,255],Sl=fl(`#D6CEE2`),Cl=fl(`#E4DDEA`),wl=fl(`#FDFBFF`),Tl=fl(`#5B4A78`),El=fl(`#3A2438`),Dl=fl(`#6E4E58`),Ol=fl(`#8A5230`);function kl(e,t){e[t]=yl[0],e[t+1]=yl[1],e[t+2]=yl[2]}function Al(e,t,n,r){let i=(1+(t+r)/Math.min(e,1))**2;return(t,a)=>{if((t/e)**2+a*a<i)return!1;for(let e of n)if(t>=e.box[0]-r&&t<=e.box[2]+r&&a>=e.box[1]-r&&a<=e.box[3]+r)return!1;return!0}}function jl(e,t,n,r,i,a){let o=(e-n)/i,s=(t-r)/a,c=hl(o,s);if(c<1e-6)return-Math.min(i,a);let l=hl(o/i,s/a)/c;return(c-1)/l}function Ml(e,t){if(t<=e[0][0])return e[0][1];for(let n=1;n<e.length;n++)if(t<=e[n][0]){let[r,i]=e[n-1],[a,o]=e[n];return i+(o-i)*(t-r)/(a-r)}return e[e.length-1][1]}var Nl=[[-6,0],[10,.17],[35,.27],[65,.25],[95,.18],[125,.1],[150,.04],[168,0]];function Pl(e,t,n,r){let i=[],a=[];for(let o=0;o<=14;o++){let s=o/14,c=1-s;i.push([c*c*e[0]+2*c*s*t[0]+s*s*n[0],c*c*e[1]+2*c*s*t[1]+s*s*n[1]]),a.push(r*(1-s)**.85+.004)}let o=i.map(e=>e[0]),s=i.map(e=>e[1]);return{pts:i,r:a,box:[Math.min(...o)-r,Math.min(...s)-r,Math.max(...o)+r,Math.max(...s)+r]}}function Fl(e,t,n){if(t<e.box[0]||t>e.box[2]||n<e.box[1]||n>e.box[3])return 1;let r=1;for(let i=1;i<e.pts.length;i++){let[a,o]=e.pts[i-1],[s,c]=e.pts[i],l=s-a,u=c-o,d=ml(((t-a)*l+(n-o)*u)/(l*l+u*u||1)),f=hl(t-a-l*d,n-o-u*d)-(e.r[i-1]+(e.r[i]-e.r[i-1])*d);f<r&&(r=f)}return r}function Il(e,t){let n=t*Math.PI/180,r=[-Math.cos(n)/e,Math.sin(n)],i=hl(r[0],r[1]);return{at:[-e*Math.cos(n),Math.sin(n)],out:[r[0]/i,r[1]/i]}}function Ll(e){let t=(t,n,r,i)=>{let{at:a,out:o}=Il(e,t),s=[o[0]-i,o[1]+.1],c=hl(s[0],s[1]),l=[s[0]/c,s[1]/c],u=[a[0]-o[0]*.04,a[1]-o[1]*.04],d=[u[0]+l[0]*n,u[1]+l[1]*n+.04];return Pl(u,[u[0]+l[0]*n*.55,u[1]+l[1]*n*.55-.015],d,r)},{at:n}=Il(e,12);return[Pl([n[0]+.1,n[1]+.02],[n[0]-.06,n[1]-.01],[n[0]-.2,n[1]-.07],.11),t(34,.19,.075,.6),t(56,.15,.06,.5)]}function Rl(e){let t=Math.min(1.4,Ac.width*e.width/e.height),n=Math.min(Mc.iris*e.iris*Math.sqrt(t/Ac.width),t-.06),r=(t-n-.06)*(1-e.irisX),i=Mc.irisAt+e.irisY,a=1-Mc.hoodDrop*e.hood,o=(n,r)=>r>0&&e.hood>0?jl(n,r,0,0,t,a):-1/0,[s,c]=[t*1.35,.75],l=-1-c+Mc.cheekRise*e.cheek;return{A:t,r:n,cx:r,cy:i,lidTo:o,cheekTo:(t,n)=>e.cheek>0?-jl(t,n,0,l,s,c):-1/0,tilt:e.tilt*Math.PI/180,reach:dl(t,e)}}function zl(e,t,n=!1){let r=new Uint8Array(t*t*4),{A:i,r:a,cx:o,cy:s,lidTo:c,cheekTo:l,tilt:u,reach:d}=Rl(e),f=2*d/t,p=e=>ml(.5-e/f),[m,h,g]=_l(fl(e.color)),_=fl(e.color),v=vl(m,Math.min(1,h*1.1),g*.42),y=vl(m,Math.min(1,h*.9),g*.22),b=vl(m,Math.min(1,h*1.2+.1),Math.min(.8,g+(1-g)*.5)),x=vl(m,h*.35,.05),S=a*e.pupil,C=n?-1:1,w=e.shine??1,T=Mc.shineK+(1-Mc.shineK)*ml((1-w)/.5),E=gl(.5,.85,w),[D,O,k,A]=[o+C*Mc.shine[0]*a,s+Mc.shine[1]*a,Mc.shine[2]*a*w,Mc.shine[3]*a*w],[j,M,N]=[o-C*Mc.glint[0]*a,s+Mc.glint[1]*a,Mc.glint[2]*a],P=e.lidLine??0,ee=e.rim??0,F=pl(bl,yl,P),I=e.hood>0?e.lidShow??0:0,L=e.lashes?Bl(i,1-Mc.hoodDrop*e.hood,e.lashCount??3,e.lashLength??1):[],te=e.lid?fl(e.lid):null,ne=Math.cos(u),re=Math.sin(u),ie=Al(i,Mc.socket[0],L,f);for(let n=0;n<t;n++){let u=(n+.5)/t*2*d-d;for(let m=0;m<t;m++){let h=(m+.5)/t*2*d-d,g=h*ne+u*re,C=u*ne-h*re;if(ie(g,C)){kl(r,(n*t+m)*4);continue}let w=yl,ae=0,R=(e,t)=>{if(t<=0)return;let n=t+ae*(1-t);w=pl(w,e,ae<=0?1:t/n),ae=n},oe=jl(g,C,0,0,i,1),z=c(g,C),se=l(g,C),B=Math.max(oe,z,se),ce=Math.max(ee*.8,Ml(Nc,Math.atan2(C,-g/i)*180/Math.PI)),le=(Mc.line[0]+(Mc.line[1]-Mc.line[0])*ce)*(1+.5*P);if(B>0&&B<Mc.socket[0]&&R(El,Mc.socket[1]*(1-gl(0,Mc.socket[0],B))*(.55+.45*gl(-.6,.9,C))),I>0&&z>0&&oe<.05&&se<=0&&(R(Ol,I*(.2+.14*gl(.3,0,z))*p(oe)),R(F,I*.45*p(Math.abs(oe+.012)-.014)*gl(0,.25,C))),B<le){let t=pl(wl,Cl,gl(-.42,0,oe)*.8);t=pl(t,xl,gl(-.3,-.9,C)*.5),R(t,p(B));let n=hl(g-o,C-s)/a,r=(n-1)*a;if(r<f){let t=(C-s)/a,i=pl(_,v,gl(-.15,.85,t)*.8);i=pl(i,b,gl(-.05,-.85,t)*gl(e.pupil*.8,.9,n)*.85);let c=Math.sin(Math.atan2(C-s,g-o)*26)*.07*gl(e.pupil,.9,n)*(1-gl(.85,1,n));i=pl(i,c>0?b:v,Math.abs(c)),i=pl(i,y,gl(.8,1,n)*.9),R(i,Math.min(p(r),p(B))),R(x,gl(.04,-.04,(n*a-S)/a)*p(B))}R(Tl,gl(-Mc.shadow,0,Math.max(oe,z))*gl(-.2,.55,C)*Mc.shadowK*p(B)),R(xl,p(jl(g,C,D,O,k,A))*p(B)*T),R(xl,p(hl(g-j,C-M)-N)*p(B)*.95*Mc.shineK*E),te&&R(te,p(.2+.08*(1-(g/i)**2)-C)*p(B));let c=Math.min(p(-B-.004),p(B-le));R(pl(Dl,F,gl(.15,.55,ce)),c*(.5+.5*gl(0,.4,ce)))}for(let e of L){let t=Fl(e,g,C);t<f&&R(yl,p(t)*p(-B))}let ue=(n*t+m)*4;r[ue]=Math.round(w[0]),r[ue+1]=Math.round(w[1]),r[ue+2]=Math.round(w[2]),r[ue+3]=Math.round(ae*255)}}return r}function Bl(e,t,n=3,r=1){let i=(n,r,i,a)=>{let o=Il(e,n),s=[o.at[0],o.at[1]*t],c=o.out,l=[-c[1],c[0]],u=[s[0]-c[0]*.09,s[1]-c[1]*.09],d=[u[0]+(c[0]+l[0]*a)*r*.6,u[1]+(c[1]+l[1]*a)*r*.6];return Pl(u,d,[d[0]+(c[0]+l[0]*a*.2)*r*.45,d[1]+(c[1]+l[1]*a*.2)*r*.45+r*.3],i)};if(n===3)return[i(12,.34*r,.12,.55),i(32,.42*r,.13,.6),i(54,.34*r,.11,.65)];let a=.125*Math.sqrt(3/n);return Array.from({length:n},(e,t)=>{let o=t/(n-1);return i(14+56*o,(.32+.1*Math.sin(Math.PI*Math.min(1,o*1.25)))*r,a*(1-.15*o),.5+.2*o)})}function Vl(e,t=512,n=!1){if(e.style===`round`)return zl(e,t,n);let r=new Uint8Array(t*t*4),{A:i,ia:a,ib:o,icx:s,icy:c,pupil:[l,u],pupilAt:[d,f],shine:[p,m,h],tilt:g,reach:_}=ul(e),v=2*_/t,y=e=>ml(.5-e/v),[b,x,S]=_l(fl(e.color)),C=fl(e.color),w=vl(b,Math.min(1,x*1.05),S*.42),T=vl(b,Math.min(1,x*1.08),Math.min(.8,S+(1-S)*.24)),E=vl(b,x*.7,S*.24),D=e.lashes?Ll(i):[],O=e.lashes?1:.8,k=e.lid?fl(e.lid):null,A=Math.cos(g),j=Math.sin(g),M=Al(i,.06,D,v);for(let e=0;e<t;e++){let n=(e+.5)/t*2*_-_;for(let g=0;g<t;g++){let b=(g+.5)/t*2*_-_,x=b*A+n*j,S=n*A-b*j;if(M(x,S)){kl(r,(e*t+g)*4);continue}let N=yl,P=0,ee=(e,t)=>{if(t<=0)return;let n=t+P*(1-t);N=pl(N,e,P<=0?1:t/n),P=n},F=jl(x,S,0,0,i,1),I=Math.atan2(S,-x/i)*180/Math.PI;if(F<.06){let e=pl(xl,Sl,gl(.25,.85,S)*.9);e=pl(e,Cl,gl(-.14,0,F)*.8),ee(e,y(F));let t=jl(x,S,s,c,a,o);if(t<v){let e=(S-c)/o,n=hl((x-s)/a,e),r=pl(C,w,gl(-.2,.85,e)*.9);r=pl(r,T,gl(-.35,-.95,e)*.55*(1-gl(.9,1,n))),r=pl(r,w,gl(.75,1,n)*.55),r=pl(r,E,gl(.07,-.07,jl(x,S,d,f,l,u))*.6),ee(r,Math.min(y(t),y(F)))}if(ee(xl,y(hl(x-p,S-m)-h)*y(F)),k){let e=.16+.1*(1-(x/i)**2);ee(k,y(e-S)*y(F-.02)),ee(yl,y(Math.abs(S-e)-.045*(.5+.5*gl(.6,-.8,x/i)))*y(F))}let n=k?.16+.1*(1-(x/i)**2):1/0;if(ee(yl,y(Math.abs(F+.004)-.016)*.32*y(S-n)),!k&&I>0){let e=Ml(Nl,I)*O;e>0&&ee(yl,Math.min(y(F-Math.min(.035,e*.3)),y(-(F+e))))}}for(let e of D){let t=Fl(e,x,S);t<v&&ee(yl,y(t))}let L=(e*t+g)*4;r[L]=Math.round(N[0]),r[L+1]=Math.round(N[1]),r[L+2]=Math.round(N[2]),r[L+3]=Math.round(P*255)}}return r}function Hl(e,t){let n=ul(e).A,r=rl[t.style],i=r.thick*t.thickness,a=((1-Math.min(1,r.span))*.12+t.slide*.6)*n,o=-n*t.length*1.02*r.span+a,s=n*t.length*.72*r.span+a,c=Math.log(.5)/Math.log(t.peak),l=Math.tan(((e.tilt-8)*.6+t.angle)*Math.PI/180),u=new Float32Array(41),d=new Float32Array(41),f=new Float32Array(41),p=e=>Math.sin(Math.PI/2*ml(e))**.85,m=0;for(let e=0;e<=40;e++){let n=e/40;u[e]=o+(s-o)*n,d[e]=t.arch*(Math.sin(Math.PI*n**c)-.5)-l*u[e];let r=t.outer+(1-t.outer)*p(n/.55),a=t.inner+(1-t.inner)*p((1-n)/.45);f[e]=i*Math.max(.07,r*a),m=Math.max(m,Math.abs(u[e])+f[e],Math.abs(d[e])+f[e])}return{xs:u,ys:d,rs:f,N:40,thick:i,length:s-o,up:.98+.28*t.gap+i,reach:Math.max(.6,m+i*(.5*t.soft+.5*t.hairs)+.12)}}function Ul(e,t,n=Wl,r=Hl(e,t).reach){let i=new Uint8Array(n*n*4),{xs:a,ys:o,rs:s,N:c,thick:l,length:u}=Hl(e,t),d=2*r/n,f=fl(t.color),p=pl(f,yl,.55),m=pl(f,[255,255,255],.35),h=(f[0]*.3+f[1]*.59+f[2]*.11)/255>.8?.8:0,g=d*.75+t.soft*(.6*l+.025),_=t.hairs*l*.75,v=l+g+_+d,y=1/0,b=-1/0;for(let e=0;e<=c;e++)y=Math.min(y,o[e]),b=Math.max(b,o[e]);let x=e=>Math.min(n,Math.max(0,Math.round((e+r)/(2*r)*n))),S=(a[c]-a[0])/c,C=Math.ceil(v/S)+1;for(let e=x(y-v);e<x(b+v);e++){let d=(e+.5)/n*2*r-r;for(let y=x(a[0]-v);y<x(a[c]+v);y++){let v=(y+.5)/n*2*r-r,b=1/0,x=0,w=0,T=Math.floor((v-a[0])/S);for(let e=Math.max(0,T-C);e<Math.min(c,T+C+1);e++){let t=a[e],n=o[e],r=a[e+1]-t,i=o[e+1]-n,l=ml(((v-t)*r+(d-n)*i)/(r*r+i*i)),u=v-t-r*l,f=d-n-i*l,p=Math.sqrt(u*u+f*f),m=p-(s[e]+(s[e+1]-s[e])*l);m<b&&(b=m,x=(e+l)/c,w=r*f-i*u>0?p:-p)}if(b>g+_)continue;let E=x*u-w*1.5,D=.5+.5*Math.sin(E*86+1.9*Math.sin(E*31+1.3)+.8*Math.sin(E*190)),O=b+_*(D-.35)*(w>0?1:.55),k=1-gl(-g,g*.6,O);if(k*=1-.45*t.soft*(1-x)**2,k<=.004)continue;let A=h?pl(f,p,gl(-.04,0,b)*h):f;t.hairs&&(A=pl(A,D>.5?p:m,t.hairs*.22*Math.abs(D-.5)*2*gl(-l*.9,-l*.2,b)));let j=(e*n+y)*4;i[j]=Math.round(A[0]),i[j+1]=Math.round(A[1]),i[j+2]=Math.round(A[2]),i[j+3]=Math.round(k*255)}}return i}var Wl=512,Gl=96,Kl=new Map;function ql(e,t,n){let r=t&&e.style===`round`;return Jl([`eye`,e.style,e.color,+!!e.lashes,e.lid??``,e.width,e.height,e.iris,e.irisX,e.irisY,e.pupil,e.hood,e.cheek,e.tilt,e.lashCount??3,e.lashLength??1,e.lidLine??0,e.rim??0,e.shine??1,e.lidShow??0,+!!r].join(`|`),n,()=>Vl(e,n,r))}function Jl(e,t,n){e=t+`|`+e;let r=Kl.get(e);if(r)Kl.delete(e),Kl.set(e,r);else{let i=new $e(n(),t,t,Be,Ue);if(i.colorSpace=ke,i.magFilter=st,i.minFilter=it,i.generateMipmaps=!0,i.anisotropy=4,i.needsUpdate=!0,r=new S({map:i,gradientMap:Ps(),transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),Kl.set(e,r),Kl.size>Gl){let[e,t]=Kl.entries().next().value;Kl.delete(e),t.map?.dispose(),t.dispose()}}return r}var Yl=26,Xl=10;function Zl(e,t,n,r,i){let a=t.reach*t.b,o=Math.cos(t.yaw),s=Math.sin(t.yaw),c=new J(o,0,-s),l=new J(s,0,o),u=new J(t.x,t.y,Ql(e,t.x,t.y)),d=[],f=Array.from({length:100},()=>[]),p=e=>Math.min(9,Math.max(0,Math.floor((e+a)/(2*a)*Xl))),m=new J,h=new J;for(let t of e){let e=t.attributes.position,n=t.attributes.normal;if(!e||!n)continue;let r=t.index,i=r?r.count:e.count,o=Array(18);for(let t=0;t+2<i;t+=3){let i=1/0,s=-1/0,g=1/0,_=-1/0,v=-1/0;for(let a=0;a<3;a++){let d=r?r.getX(t+a):t+a;m.set(e.getX(d),e.getY(d),e.getZ(d)).sub(u);let f=m.dot(c),p=m.y,y=m.dot(l);h.set(n.getX(d),n.getY(d),n.getZ(d)),o[a*6]=f,o[a*6+1]=p,o[a*6+2]=y,o[a*6+3]=h.x,o[a*6+4]=h.y,o[a*6+5]=h.z,i=Math.min(i,f),s=Math.max(s,f),g=Math.min(g,p),_=Math.max(_,p),v=Math.max(v,y)}if(v<-a||s<-a||i>a||_<-a||g>a)continue;let y=d.length/18;d.push(...o);for(let e=p(i);e<=p(s);e++)for(let t=p(g);t<=p(_);t++)f[t*Xl+e].push(y)}}let g=new Float32Array(2187),_=new Float32Array(2187),v=new Float32Array(1458),y=new Uint8Array(729);for(let e=0;e<27;e++)for(let t=0;t<27;t++){let o=-a+2*a*t/Yl,s=-a+2*a*e/Yl,b=-1/0,x=0,S=0,C=0;for(let e of f[p(s)*Xl+p(o)]){let t=e*18,n=d[t],r=d[t+1],i=d[t+6],a=d[t+7],c=d[t+12],l=d[t+13],u=(a-l)*(n-c)+(c-i)*(r-l);if(Math.abs(u)<1e-14)continue;let f=((a-l)*(o-c)+(c-i)*(s-l))/u,p=((l-r)*(o-c)+(n-c)*(s-l))/u,m=1-f-p;if(f<-1e-7||p<-1e-7||m<-1e-7)continue;let h=f*d[t+2]+p*d[t+8]+m*d[t+14];h<=b||(b=h,x=f*d[t+3]+p*d[t+9]+m*d[t+15],S=f*d[t+4]+p*d[t+10]+m*d[t+16],C=f*d[t+5]+p*d[t+11]+m*d[t+17])}let w=e*27+t;b!==-1/0&&(y[w]=1,m.copy(u).addScaledVector(c,o).addScaledVector(l,b+n),m.y+=s,m.sub(i),g.set([m.x,m.y,m.z],w*3),h.set(x,S,C).normalize(),_.set([h.x,h.y,h.z],w*3),v.set([r?1-t/Yl:t/Yl,e/Yl],w*2))}let b=[];for(let e=0;e<Yl;e++)for(let t=0;t<Yl;t++){let n=e*27+t,r=n+1,i=n+27,a=i+1;y[n]&&y[r]&&y[i]&&y[a]&&b.push(n,r,a,n,a,i)}let x=new He;return x.setAttribute(`position`,new Re(g,3)),x.setAttribute(`normal`,new Re(_,3)),x.setAttribute(`uv`,new Re(v,2)),x.setIndex(b),x.computeBoundingSphere(),x}function Ql(e,t,n){let r=-1/0;for(let i of e){let e=i.attributes.position;if(!e)continue;let a=i.index,o=a?a.count:e.count;for(let i=0;i+2<o;i+=3){let o=a?a.getX(i):i,s=a?a.getX(i+1):i+1,c=a?a.getX(i+2):i+2,l=e.getX(o),u=e.getY(o),d=e.getX(s),f=e.getY(s),p=e.getX(c),m=e.getY(c);if(t<l&&t<d&&t<p||t>l&&t>d&&t>p||n<u&&n<f&&n<m||n>u&&n>f&&n>m)continue;let h=(f-m)*(l-p)+(p-d)*(u-m);if(Math.abs(h)<1e-14)continue;let g=((f-m)*(t-p)+(p-d)*(n-m))/h,_=((m-u)*(t-p)+(l-p)*(n-m))/h,v=1-g-_;g<-1e-7||_<-1e-7||v<-1e-7||(r=Math.max(r,g*e.getZ(o)+_*e.getZ(s)+v*e.getZ(c)))}}return r===-1/0?0:r}var $l=new WeakMap,eu=new T;function tu(e,t,n){let r=new Tt(t,n),i=1,a=t.attributes.uv.array.slice();return r.userData.reset=e=>{a=e.attributes.uv.array.slice(),i=1},r.onBeforeRender=()=>{let t=Math.max(.04,e.scale.y);r.matrixWorld.multiplyMatrices(e.matrixWorld,eu.makeScale(1,1/t,1));let n=r.userData.lids?.blink(t)??t;if(n!==i){i=n;let e=r.geometry.attributes.uv,t=e.array;for(let e=1;e<t.length;e+=2)t[e]=.5+(a[e]-.5)/n;e.needsUpdate=!0}},r}function nu(e,t,n,r,i,a=Wl){let o=r.size*Ac.scale*t.height,s=ul(t).reach,c=r.x,l=[-1,1].map(e=>({x:e*c,y:r.y,yaw:r.yaw(e*c),b:o,reach:s})),u=r.lift??.004*r.R,d=l.map((r,o)=>{let s=tu(e,i.add(Zl(n,r,u,o===1,e.position)),ql(t,o===1,a));return e.add(s),s}),f=cl(t.brow),p=f?new ct:null,m=[];if(f&&p){p.position.copy(e.position);let{up:r,reach:s}=Hl(t,f),c=Jl([`brow`,f.style,f.color,...wc.map(e=>f[e]),t.width,t.height,t.tilt].join(`|`),a,()=>Ul(t,f,a));for(let[e,t]of l.entries()){let a={...t,y:t.y+r*o,reach:s};m.push(a);let l=new Tt(i.add(Zl(n,a,u,e===1,p.position)),c);l.userData.span=2*o*s,p.add(l)}}let h={width:ul(t).A,radius:Math.max(r.R,2*c),places:l,lift:u,meshes:d,bag:i,brows:p,browPlaces:m};return $l.set(e,h),p}function ru(e){let t=$l.get(e);if(!t)return;let n=t.meshes[0].geometry.attributes.position,r=t.radius;return{group:e,R:r,z:n.getZ((n.count-1)/2)-r*.7}}function iu(e,t,n){let r=e.children[t];r.userData.voice=n,au(r,r.userData.lift??0,r.userData.slope??0)}function au(e,t,n){let r=e.userData,i=((r.voice??0)+t)/r.span;if(i===r.offset&&n===r.slope)return;r.lift=t,r.slope=n,r.offset=i;let a=e.geometry.attributes.uv,o=e.userData.base??=a.array.slice();for(let e=0;e<a.count;e++)a.setY(e,o[2*e+1]-i-(o[2*e]-.5)*n);a.needsUpdate=!0}function ou(e){let t=$l.get(e);if(!t)return;let{meshes:n,places:r,width:i,brows:a,bag:o}=t,s=n.map((e,t)=>{let n=o.add(e.material.clone());e.material=n;let a=xc(n,r[t].reach,i,t===1);return e.userData.lids=a,a});return e=>{for(let t=0;t<2;t++)if(s[t].pose(e),a){let n=e.brow+e.ask*(t?1:-.28);au(a.children[t],n*r[t].b,e.slope/i)}}}function su(e,t){let n=$l.get(e);if(!n)return;let r=e.position.y-n.places[0].y;n.brows?.position.copy(e.position);let i=(i,a,o)=>{a.y+=r;let s=n.bag.add(Zl(t,a,n.lift,o===1,e.position));i.geometry.dispose(),i.geometry=s,i.userData.reset?.(s),delete i.userData.base,delete i.userData.offset};n.meshes.forEach((e,t)=>i(e,n.places[t],t)),n.brows?.children.forEach((e,t)=>i(e,n.browPlaces[t],t))}var cu=`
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
`;function lu(e,t,n,r,i,a,o){let s=a===`grin`,{x:c,y:l}=n.position,u=Zl([t.geometry],{x:c,y:l,b:i,reach:.38,yaw:0},i*.007,!1,n.position),d=o.add(new S({gradientMap:Ps(),transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4})),f=new Ce;d.defines={USE_UV:``},d.onBeforeCompile=e=>{e.uniforms.uMouth={value:f},e.fragmentShader=`uniform vec4 uMouth;
`+e.fragmentShader.replace(`#include <map_fragment>`,cu)};let p=new Tt(o.add(u),d);return p.position.copy(n.position),p.visible=!1,e.add(p),(e,t,i,o)=>{if(p.visible=t>.003,!p.visible){s&&(n.visible=!0);return}n.visible=r.visible=!1;let c=1-t,l=e.width+c*(s?.215:a===`pony`?.23:.075),u=e.curl+c*(s?0:.075),d=e.jaw+(s?c:0),m=i*(1.16-.55*o);f.set(l*(1+(o-.5)*.65*i),u,.12*(d+m*(1-d*.55)),(a===`smile`?c*.036:0)+.032*m)}}var uu=e=>Math.exp(-e*e),{smoothstep:du}=Dt,fu=.43;function pu(e,t){let{position:n,color:r}=e.attributes;for(let e=0;e<n.count;e++){let i=t(n.getX(e),n.getY(e),n.getZ(e));r.setXYZ(e,i.r,i.g,i.b)}return e}var mu=e=>1+.15*uu((e+.21)/.71)+.48*uu((e+1)/.47),hu=e=>1+.12*uu((e+.44)/.48)+.37*uu((e+1)/.4),gu=e=>e<0?e/.93:e,_u=(e,t)=>.15*uu(e/.34)*uu((t+.39)/.285)+.142*uu((Math.abs(e)-.135)/.187)*uu((t+.49)/.132);function vu(e,t){let n=Math.sqrt(Math.max(0,1-gu(t)**2-(e/mu(t))**2));return n*hu(t)+_u(e,t)*du(n,0,.5)}function yu(e,t){let n=e.height,r=.26*n,i=.92*r;return{H:n,R:r,headY:i,shoulder:[.135*n*(e.chub??1),.45*n,0],eyeX:.425*r*t.spacing,eyeY:(t.y-.054)*r,eyeSize:.21*r,lift:0,on:(e,t,n=0)=>[e,i+t,vu(e/r,t/r)*r+n],turnTo:e=>[0,Math.asin(Dt.clamp(e/r,-1,1)),0]}}function bu(e,t,n,r){let i=t.eyeX/t.R,a=t.eyeY/t.R,o=n.height*n.patch;return pu($(r,32,t=>{let n=a+o*(.354*t.y+e*.112*t.x),r=i+o*(.08+e*.25*t.x*(1-.115*t.y)-.166*t.y),s=mu(n)*Math.sqrt(Math.max(0,1-gu(n)**2)),c=e*Dt.clamp(r,.015,s*.98);t.set(c,n,vu(c,n)+.005+.007*t.z)}),(e,t)=>{let n=uu((Math.abs(e)-i)/.24)*uu((t-a)/.24);return new Y(r).multiplyScalar(1.24-.73*n)})}function xu(e,t,n){let{R:r,headY:i}=t,{fur:a,light:o,dark:s}=e,c=new Y(o),l=new Y(`#FF9E9B`),u=$(a,72,e=>{e.y<0&&(e.y*=.93),e.x*=mu(e.y),e.z=e.z*hu(e.y)+_u(e.x,e.y)*du(e.z,0,.5)});pu(u,(t,n,r)=>{let i=uu((Math.abs(t)-.77)/.22)*uu((n+.42)/.15),o=uu(t/.165)*uu((n+.463)/.062),s=uu((Math.abs(t)-.115)/.155)*uu((n+.608)/.052);return new Y(a).lerp(c,du(r,.7,1.09)).lerp(l,e.blush===!1?0:.27*i*du(r,0,.4)).multiplyScalar(1-(.21*o+.36*s)*du(r,.5,.9))});let d=[u],f=[];for(let r of[-1,1]){let i=$(s,36,e=>{e.z-=.74*Math.max(e.z,0)**5}),a=new Y(e.ear??s);pu(i,(e,t,n)=>new Y(s).lerp(a,du(n,0,.18)*(1-du(Math.hypot(e,t),.18,.82)))),d.push(i.scale(.343,.37,.224).rotateZ(-r*.36).rotateY(r*.37).translate(r*.858,.634,-.082)),f.push(bu(r,t,n,s))}let p=-.38,m=vu(0,p)+.03,h=$(`#241C29`,36,e=>{e.x*=.16*(1+.32*e.y),e.y=p+e.y*.078-.024*e.y**2,e.z=m+.085*e.z-1.45*e.x**2+.35*(e.y-p)}),g=new Y(`#918295`);f.push(pu(h,(e,t,n)=>new Y(`#241C29`).lerp(g,.62*uu((e+.035)/.082)*uu((t-p-.033)/.013)*du(n,m,m+.06))));for(let e of[-1,1])f.push(Q.sphere(1,`#100E19`,{at:[e*.081,-.396,m+.053],scale:[.052,.019,.013],rot:[0,e*.5,e*.38]},16));let _=-.568,v=vu(0,_),y=(e,t)=>ic(new Le(new We(e),e.length-1,t,8),`#42212F`,{},!0);f.push(y(Array.from({length:7},(e,t)=>{let n=_+.023*t;return new J(0,n,vu(0,n)+.003)}),.011));for(let e of[...d,...f])e.scale(r,r,r).translate(0,i,0);let b=Array.from({length:25},(e,t)=>{let n=(t-12)/12,r=.224*n,i=_+.026*n*n-.033*Math.sin(Math.PI*Math.abs(n));return new J(r,i-_,vu(r,i)-v+.005)}),x=[y(b,.013)];for(let e of[0,24])x.push(Q.sphere(.013,`#42212F`,{at:b[e].toArray()}));let S=(e,t,n,r)=>$(e,20,e=>{let i=t*e.x,a=-.034+e.y*n;e.set(i,a,vu(i,_+a)-v+r*e.z)});x.push(S(`#522135`,.139,.035,.009),S(`#E57A89`,.081,.014,.015));for(let e of x)e.scale(r,r,r);return{head:d,detail:f,rest:x,mouth:[0,i+_*r,v*r]}}function Su(e,t){return ic(new ot(t.map(([e,t])=>new Ie(e,t)),40),e,{},!0)}function Cu(e,t){let{height:n,fur:r,dark:i,light:a}=e,o=(e,t)=>.26-.24*uu(e/.73)*du(t,0,.8),s=$(r,44,e=>{let t=e.y,n=t+o(e.x,e.z)*(1-t*t)-.33*t*uu(t/.14),r=.153*(1-.095*n+.2*n*n)*Math.sqrt(Math.max(0,1-n*n))/Math.max(.001,Math.hypot(e.x,e.z));e.set(r*e.x,.344+.212*n,r*e.z)}),c=new Y(i),l=new Y(a);pu(s,(e,t,n)=>{let i=.344+.212*o(e/.153,n/.153);return new Y(r).lerp(l,du(n,0,.14)).lerp(c,du(t,i-.005,i+.005))}),s.scale(...t).scale(n,n,n);let u=Q.sphere(.048,a,{at:[0,.174,-.132*t[2]],scale:[1,.95,.9]},28);return u.scale(n,n,n),{body:s,tail:u,tailRoot:[0,.174*n,-.105*n*t[2]]}}function wu({height:e,chub:t=1,dark:n},r){let i=r*.085*(1+(t-1)*.7),a=.074*(1+(t-1)*.5),o=Su(n,[[0,0],[.6,0],[.84,.004],[.96,.015],[1,.032],[.99,.045],[.96,.058],[.94,.074],[.97,.093],[1.045,.12],[1.065,.153],[1,.181],[.86,.21],[.67,.23],[.38,.245],[0,.25]]),s=o.attributes.position;for(let e=0;e<s.count;e++){let t=s.getY(e),n=1-du(t,.035,.127);s.setXYZ(e,i+s.getX(e)*a,t,.025*n+s.getZ(e)*(.083+.021*n))}let c=ks(o);o.dispose(),c.computeVertexNormals();let l=[];for(let e of[-.69,-.235,.235,.69]){let t=.025+.104*Math.sqrt(1-e*e);l.push(Q.sphere(.005,`#CDB8AF`,{at:[i+e*a,.034,t-.002],scale:[.94,1.8,.8],rot:[0,e,0]},10))}let u=`#655061`;l.push(Q.sphere(1,u,{at:[i,0,.009],scale:[.029,.003,.023]},18));for(let e of[-1,0,1])l.push(Q.sphere(1,u,{at:[i+.025*e,0,.059-.009*Math.abs(e)],scale:[.009,.003,.012]},12));for(let t of[c,...l])t.scale(e,e,e);return{foot:c,detail:l,pivot:[i*e,.2*e,.045*e]}}function Tu(e,t){let n=e.height;return $(e.dark,36,e=>{let t=(1-e.y)/2,n=.063+.016*uu((t-.16)/.2)+.022*uu((t-.855)/.19);e.set(n*e.x,.061-.296*t,1.08*n*e.z+.053*t*t)}).rotateZ(t*fu).scale(n,n,n)}function Eu(e,t,n){return Su(e,[[.132,.245],[.157,.24],[.164,.24],[.167,.243],[.169,.257],[.167,.261],[.166,.29],[.165,.35],[.16,.413],[.151,.453],[.135,.493],[.105,.528],[.068,.551],[0,.566]]).scale(t*n[0],t,t*n[2])}function Du(e,t,n){return Su(e,[[.051,-.088],[.068,-.093],[.072,-.092],[.074,-.088],[.074,-.078],[.072,-.075],[.073,-.045],[.073,0],[.071,.017],[.065,.033],[.054,.049],[.035,.063],[.019,.07],[0,.073]]).rotateX(-.09).translate(0,0,.002).rotateZ(n*fu).scale(t,t,t)}var{smoothstep:Ou}=Dt,ku=e=>Math.exp(-e*e);function Au(e,t){let{position:n,color:r}=e.attributes;for(let e=0;e<n.count;e++){let i=t(n.getX(e),n.getY(e),n.getZ(e));r.setXYZ(e,i.r,i.g,i.b)}return e}function ju(e,t,n,r){let i=new We(t.map(e=>new J(...e))),a=new J;return $(e,32,e=>{let t=(1-e.y)/2;i.getPoint(t,a);let o=(1-t)**.42*1.3;e.set(e.x*n*o,0,e.z*r*o).add(a)})}var Mu=[`sunhat`,`spare-hat`,`scrub-cap`,`chef-hat`,`cap`,`officer-cap`],Nu=.6;function Pu(e,{R:t,headY:n}){let{fur:r,light:i,dark:a}=e,[o,s=o]=e.mane??[a],c=[],l=[],u=new Y(i),d=new Y(`#F77E81`),f=$(r,96,e=>{let t=ku((e.y+.41)/.32);e.x*=1+.095*t,e.z*=1+.085*t+.25*t*ku(e.x/.39)*Math.max(e.z,0),e.y*=.94});c.push(Au(f,(t,n,i)=>{let a=Math.abs(t),o=.1+.09*ku((n-.28)/.13)+.37*Ou(-n,.05,.38),s=Math.max(Ou(o-a,-.035,.035)*Ou(.47-n,0,.12),Ou(-n-.42-.16*a,-.05,.05)),c=e.blush===!1?0:ku((a-.6)/.24)*ku((n+.28)/.12);return new Y(r).lerp(u,s*Ou(i,.1,.62)).lerp(d,c*Ou(i,0,.6))}));let p=Q.sphere(1,i,{at:[0,-.42,.995],scale:[.46,.325,.335]},48);c.push(Au(p,(e,t,n)=>new Y(i).lerp(d,.48*Ou(n,1.13,1.31)*Ou(t,-.51,-.31))));for(let t of[-1,1]){l.push(Q.sphere(.048,a,{at:[t*.166,-.325,1.29],rot:[-.33,t*.32,-t*.35],scale:[1,.72,.45]}));let n=$(r,40,e=>{let t=1-.55*e.y;e.set(e.x*t,e.y,e.z*t-.65*Math.max(0,e.z)**4)});Au(n,(t,n,a)=>new Y(r).lerp(new Y(e.ear??i),Ou(a,0,.24)*(1-Ou(Math.hypot(t/(1-.55*n),n),.62,.79)))),c.push(n.scale(.21,.39,.16).rotateZ(-t*.32).rotateY(t*.32).translate(t*.57,.923,.01))}let m=e.extras?.some(e=>Mu.includes(e)),h=m?[ju(o,[[0,Nu,-.58],[0,.24,-.86],[0,-.46,-.9],[0,-.95,-1.2]],.39,.41),ju(o,[[-.16,Nu,.7],[-.06,.54,.83],[.08,.42,.94],[.24,.25,1.01]],.22,.16),ju(s,[[-.12,Nu,.76],[.06,.57,.85],[.24,.52,.9],[.44,.46,.89]],.14,.12)]:[ju(o,[[0,1.1,.26],[0,.92,-.4],[0,.24,-.86],[0,-.46,-.9],[0,-.95,-1.2]],.39,.41),ju(o,[[-.19,1.06,.34],[-.12,.84,.59],[.03,.56,.85],[.24,.3,1.01]],.24,.19),ju(s,[[-.18,1.04,.44],[-.08,.85,.68],[.16,.68,.8],[.46,.58,.84]],.17,.15),ju(o,[[.21,1.24,-.08],[-.01,1.08,.03],[-.12,.9,.26],[-.09,.7,.39]],.19,.32)];for(let e of[-1,1])for(let t=0;t<3;t++){let n=.91-t*.42,r=m?Nu:n;h.push(ju(t===1?s:o,[[0,Math.min(r,n),-.45],[e*.24,Math.min(r,n)-(m&&t===0?.1:.32),-.81],[e*.29,n-.68,-1],[e*.41,n-.83,-1.32]],.17,.26))}for(let e of[...c,...l,...h])e.scale(t,t,t).translate(0,n,0);let g=new We(Array.from({length:13},(e,n)=>{let r=n/6-1,i=.23*r,a=-.584+.077*r*r,o=1+.335*Math.sqrt(1-(i/.46)**2-((a+.42)/.325)**2);return new J(i,a+.55,o-1.3).multiplyScalar(t)})),_=[ic(new Le(g,24,.019*t,8),`#652F37`,{},!0)];for(let e of[0,1])_.push(Q.sphere(.023*t,`#652F37`,{at:g.getPoint(e).toArray()}));if(e.open){let e=(e,n,r,i,a)=>$(e,32,e=>{let t=e.x*n,o=i+(e.y>0?.01*e.y:r*e.y)+1.456*t*t,s=1-(t/.46)**2-((o-.55+.42)/.325)**2;e.set(t,o,1+.335*Math.sqrt(Math.max(0,s))-1.3+a*e.z)}).scale(t,t,t);_.push(e(`#7A2745`,.19,.1,-.034,.012),e(`#FF8FA8`,.09,.034,-.086,.02))}return{head:c,detail:l,mane:h,rest:_,mouth:[0,n-.55*t,1.3*t]}}function Fu(e,t){let{fur:n,dark:r,light:i,height:a}=e,[o,s=o]=e.mane??[r],c=[Au($(n,48,e=>{let t=1-.098*e.y;e.set(e.x*.154*t,.35+.196*e.y,e.z*.148*t)}),(e,t,r)=>new Y(n).lerp(new Y(i),Ou(r,0,.08)*(1-Ou(Math.hypot(e/.093,(t-.319)/.136),.85,1.05)))).scale(...t)];for(let e of[-1,1]){let i=e*.085*(1+(t[0]-1)*.7);c.push($(n,28,t=>{t.set(i+.072*t.x-e*.013*t.y,.14+.132*t.y,.078*t.z)})),c.push($(r,32,t=>{t.set(i+e*.01+.075*t.x,.04+.04*Math.sign(t.y)*Math.abs(t.y)**.65,.023+.093*t.z)}))}let l=[ju(o,[[0,.31,-.11],[0,.28,-.225],[0,.12,-.29],[-.055,.055,-.38]],.081,.08),ju(s,[[0,.3,-.17],[.035,.25,-.26],[.045,.14,-.334],[.02,.103,-.4]],.042,.046)];for(let e of[...c,...l])e.scale(a,a,a);return{torso:c,tail:l}}function Iu(e,t){let n=e.height;return[Q.capsule(.05,.112,e.fur,{at:[0,-.063,0]}),Q.sphere(.052,e.dark,{at:[0,-.154,0],scale:[1,.91,1.06]},24)].map(e=>e.rotateZ(t*.56).scale(n,n,n))}function Lu(e,t,n){let r=new R;r.moveTo(e*.46,.82);let i=(t,n,i,a,o,s)=>r.bezierCurveTo(e*t,n,e*i,a,e*o,s);i(.65,.91,.76,.98,.82,1.12),i(.88,1.32,.98,1.36,1.1,1.37),i(1.24,1.37,1.23,1.6,1.25,1.58),i(1.29,1.58,1.28,1.44,1.36,1.44),i(1.44,1.44,1.47,1.68,1.51,1.68),i(1.54,1.67,1.54,1.45,1.62,1.45),i(1.68,1.45,1.74,1.57,1.77,1.57),i(1.81,1.57,1.79,1.42,1.84,1.35),i(1.94,1.24,1.98,1.11,1.87,1.02),i(1.68,.84,1.29,.76,.96,.94),i(.84,1,.66,.78,.46,.67),r.closePath();let a=new kt(r,{depth:.18,bevelSize:.025,bevelThickness:.045,bevelSegments:3,curveSegments:6});return a.translate(-e*.46,0,-.09),ic(a,`#E4C495`,{at:[e*.46*t,n,-.13*t],rot:[0,e*.31,0],scale:[t,t,t]})}function Ru(e,t,n,r){let i=new At(0,1,48,12),a=i.attributes.position,o=i.attributes.normal,s=new J;for(let r=0;r<a.count;r++){let i=a.getX(r)*.1,c=.314+a.getY(r)*.111,l=c-Math.max(.29,Math.min(.39,c)),u=Math.sqrt(.155**2-i*i-l*l);a.setXYZ(r,e*t*i,e*c,e*n*(u+.0015)),s.set(i/t,l,u/n).normalize(),o.setXYZ(r,s.x,s.y,s.z)}return ic(i,r,{},!0)}function zu(e,t,n){let r=(n,r,i)=>{let a=(r+1)/2,o=n*(.074+.105*a),s=i*.042;return[t[0]+e*(.8*o-.6*s-.25*a*a),t[1]+e*(.6*o+.8*s-.072*Math.sin(Math.PI*a)+.155*a*a),t[2]-e*a*.38]},i=Q.sphere(1,n,{},48),a=i.attributes.position;for(let e=0;e<a.count;e++)a.setXYZ(e,...r(a.getX(e),a.getY(e),a.getZ(e)));i.computeVertexNormals();let o=[],s=[];for(let e of[-1,1])for(let t of[-1,1])for(let n=-3;n<=3;n++){let i=n*.235,a=Math.sqrt(.9**2-(Math.abs(i)+.02)**2);for(let n=0;n<=20;n++){let c=a*(2*n/20-1),l=o.length/3;for(let n of[-1,1]){let a=i+n*.02,s=(c-t*a)*Math.SQRT1_2,l=(t*c+a)*Math.SQRT1_2,u=e*(Math.sqrt(1-s*s-l*l)+.024);o.push(...r(s,l,u))}n>0&&(e>0?s.push(l-2,l,l-1,l-1,l,l+1):s.push(l-2,l-1,l,l-1,l+1,l))}}let c=new He;return c.setAttribute(`position`,new Ee(o,3)),c.setIndex(s),c.computeVertexNormals(),[i,ic(c,`#4A3028`,{},!0)]}var Bu=[1.18,.95,1],Vu=Bu,Hu=`#FF9DB8`,Uu=`#3A2F40`,Wu=.02,Gu=.3;function Ku({R:e,headY:t},n,r,i,a,o,s){let c=[],l=[],u=[],d=new J,f=(n,i)=>{let a=Math.sqrt(Math.max(0,1-(n/Vu[0])**2-(i/Vu[1])**2))*Vu[2];d.set(n/Vu[0]**2,i/Vu[1]**2,a/Vu[2]**2).normalize(),c.push(r*(n+d.x*s)*e,t+(i+d.y*s)*e,(a+d.z*s)*e),l.push(r*d.x,d.y,d.z)};f(i,a);for(let e=1;e<=10;e++)for(let t=0;t<44;t++){let n=t/44*Math.PI*2,r=o(n)*e/10;f(i+Math.cos(n)*r,a+Math.sin(n)*r)}let p=(e,t)=>1+(e-1)*44+t%44,m=(e,t,n)=>r>0?u.push(e,t,n):u.push(e,n,t);for(let e=0;e<44;e++){m(0,p(1,e),p(1,e+1));for(let t=1;t<10;t++)m(p(t,e),p(t+1,e),p(t+1,e+1)),m(p(t,e),p(t+1,e+1),p(t,e+1))}let h=new He;return h.setAttribute(`position`,new Re(new Float32Array(c),3)),h.setAttribute(`normal`,new Re(new Float32Array(l),3)),h.setIndex(u),ic(h,n,{},!0)}var qu=(e,t,n,r=0)=>i=>{let a=i-n,o=t*(1+r*Math.cos(a));return 1/Math.hypot(Math.cos(a)/e,Math.sin(a)/o)};function Ju(e,t,n=.62,r=.4){let i=new _t(1,20,16),a=i.attributes.position;for(let e=0;e<a.count;e++){let t=(a.getY(e)+1)/2;a.setXYZ(e,a.getX(e)*(1-n*t**1.5),a.getY(e),a.getZ(e)*r*(1-.3*t))}return i.computeVertexNormals(),ic(i,e,t,!0)}function Yu(e,t){let{R:n,headY:r,eyeX:i,eyeY:a}=t,o=(e,t,i)=>[n*e,r+n*t,n*i],s=i/n,c=a/n,l=[Q.sphere(n,e.fur,{at:o(0,0,0),scale:Vu},40)],u=[];for(let r of[-1,1]){let i=[-.1,r*.3,-r*.52];l.push(Ju(e.fur,{at:o(r*.83,.78,-.06),rot:i,scale:[.46*n,.5*n,.46*n]},.4)),u.push(Ju(e.ear??e.dark,{at:o(r*.82,.76,.075),rot:i,scale:[.28*n,.32*n,.28*n]},.4,.3));for(let[t,i,a,s]of[[1,-.2,.25,1],[.93,-.46,.75,.9]])l.push(Ju(e.light,{at:o(r*t,i,.16),rot:[0,r*.3,-r*(Math.PI/2+a)],scale:[.27*n*s,.4*n*s,.42*n*s]},.5));u.push(Ku(t,e.light,r,s+.16,c+.08,qu(.6,.37,-.42,.1),.006)),u.push(Ku(t,e.dark,r,s+.1,c-Wu,qu(.43,Gu,-.42,.18),.012)),u.push(Ku(t,Hu,r,.6,-.42,qu(.13,.075,0),.016))}for(let[t,r]of[[-.1,.5],[.08,-.25]])l.push(Q.sphere(.16*n,e.fur,{at:o(t,.9,.3),rot:[.7,0,r],scale:[.5,1.3,.6]}));return u.push(Ku(t,e.light,1,0,-.5,qu(.62,.34,0),.008)),l.push(Q.sphere(.36*n,e.light,{at:o(0,-.36,.68),scale:[1.25,.72,.85]},28)),u.push(Q.sphere(.1*n,Uu,{at:o(0,-.225,.965),scale:[1.35,.9,.8]},20)),u.push(Q.sphere(.026*n,`#B9A9C0`,{at:o(-.04,-.185,1.03),scale:[1.5,.6,.4]})),{main:l,plain:u,mouth:o(0,-.47,.962)}}function Xu(e,t,n,r){let i=new _t(1,28,14,0,Math.PI*2,0,Math.PI/2),a=i.attributes.position,o=i.attributes.normal,s=new J;for(let r=0;r<a.count;r++){let i=a.getX(r)*.098,c=.33-a.getZ(r)*.15,l=c-Math.max(.29,Math.min(.39,c)),u=Math.sqrt(Math.max(0,.155**2-i*i-l*l));a.setXYZ(r,e*t*i,e*c,e*n*(u+.0015)),s.set(i/t,l,u/n).normalize(),o.setXYZ(r,s.x,s.y,s.z)}return ic(i,r,{},!0)}function Zu(e,t){let n=e.height,r=(e,t=new J)=>t.set(.04+.33*Math.sin(e*1.5),-.03+.37*e**1.6,-.07*(1-(1-e)**4)),i=new _t(1,20,42),a=i.attributes.position,o=new J,s=new J,c=new J(0,0,1),l=new J;for(let e=0;e<a.count;e++){let i=a.getY(e),u=(i+1)/2;r(u,o),s.copy(r(Math.min(1,u+.02),l)).sub(r(Math.max(0,u-.02),l)).normalize(),l.crossVectors(s,c).normalize();let d=(.062+.036*u)*Math.max(1e-4,1-i*i)**-.15;a.setXYZ(e,t[0]+n*(o.x+l.x*a.getX(e)*d),t[1]+n*(o.y+l.y*a.getX(e)*d),t[2]+n*(o.z+a.getZ(e)*d))}i.computeVertexNormals();let u=i.toNonIndexed();i.dispose();let d=u.attributes.uv.array.slice(),f=ic(u,e.fur,{}),p=f.attributes.color,m=new Y(e.dark);for(let e=0;e<p.count;e+=3){let t=(Math.floor(Math.min(d[e*2+1],d[e*2+3],d[e*2+5])*42+.01)+.5)/42;if(t>.14&&t<.27||t>.41&&t<.54||t>.68&&t<.81||t>.93)for(let t=0;t<3;t++)p.setXYZ(e+t,m.r,m.g,m.b)}return f}var Qu=[1.1,1,1],$u=`#3A2A33`,ed=`#FFB5C8`;function td(e,t,n,r,i){let a=$(e,t,n),o=a.attributes.position,s=a.attributes.color,c=new J,l=new Y;for(let e=0;e<o.count;e++){let t=r(c.fromBufferAttribute(o,e),e);t&&s.setXYZ(e,l.set(t).r,l.g,l.b)}return a.applyMatrix4(nc(i))}var nd=e=>{let t=(e.y+1)/2;e.x*=1.12-.86*t**1.25,e.z=e.z*.3*(1-.45*t)+.3*e.x*e.x};function rd(e,t){let{R:n,headY:r}=t,i=(e,t,i)=>[n*e,r+n*t,n*i],a=[Q.sphere(n,e.fur,{at:i(0,0,0),scale:Qu},44)],o=[],s=e.ears===`short`&&e.ear?e.ear:`#`+new Y(e.fur).lerp(new Y(`#FFFFFF`),.45).getHexString();for(let t of[-1,1]){let r=[-.12,t*.3,-t*.34],c=e.ears===`short`?.62:1;a.push($(e.fur,36,nd,{at:i(t*.64,.9-.54*(1-c)*.6,-.1),rot:r,scale:[.4*n,.54*c*n,.4*n]})),o.push($(s,28,nd,{at:i(t*.628,.83-.54*(1-c)*.6,-.02),rot:r,scale:[.23*n,.36*c*n,.24*n]}));let l=[t*.5,-.43,.75],u=.25;a.push(Q.sphere(u*n,e.cheeks===`white`?e.light:ed,{at:i(t*.63-l[0]*.2*u,-.43-l[1]*.2*u,.665-l[2]*.2*u),rot:[.52,t*.6,0],scale:[.98,.95,.42]},32))}return a.push($(e.light,32,e=>{let t=(e.z+1)/2;e.x*=1.15-.3*t,e.y=e.y*(1.05-.3*t)+.12*t*t},{at:i(0,-.38,.72),scale:[.4*n,.27*n,.44*n]})),a.push($($u,20,e=>{e.x*=1+.25*e.y},{at:i(0,-.235,1.105),scale:[.115*n,.08*n,.085*n]})),o.push(Q.sphere(.026*n,`#B9A9C0`,{at:i(-.04,-.195,1.175),scale:[1.5,.6,.4]})),{main:a,plain:o,mouth:i(0,-.5,1.03)}}function id(e,t){let n=e.height,r=(e,t=new J)=>t.set(.03+.3*Math.sin(e*1.35),-.04*Math.sin(e*Math.PI)+.34*e**1.7,-.02-.2*Math.sin(e*1.9)),i=new J,a=new J,o=new J,s=new J,c=new J(0,1,0),l=[];return td(e.fur,40,e=>{let t=(e.y+1)/2;r(t,i),a.copy(r(Math.min(1,t+.02),o)).sub(r(Math.max(0,t-.02),s)).normalize(),o.crossVectors(a,c).normalize(),s.crossVectors(o,a).normalize();let n=Math.max(1e-4,1-e.y*e.y)**-.12,u=(.035+.095*Math.sin(Math.PI*t**.8)**.8)*n,d=e.x*u,f=e.z*u;l.push(t-.045*Math.sin(Math.atan2(e.z,e.x)*5)),e.set(i.x+o.x*d+s.x*f,i.y+o.y*d+s.y*f,i.z+o.z*d+s.z*f)},(t,n)=>l[n]>.7?e.light:null,{at:t,scale:[n,n,n]})}var ad=`#7A2745`,od=`#FF8FA8`,sd=`#F291B4`,cd=(e,t,n)=>`#`+new Y(e).lerp(new Y(t),n).getHexString(),ld=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)},ud=[.138,.455,-.006],dd=[0,.215,-.125],fd=.125,pd=.97;function md(e){let t=Math.max(0,Math.min(1,(e-fd)/.475));return .186*Math.max(0,1-(2*t-1)**2)**.4*(1-.36*ld(.35,.95,t))}function hd(e){let t=(e-fd)/.475;return .016*Math.exp(-(((t-.52)/.22)**2))-.014*Math.exp(-(((t-.14)/.16)**2))}function gd(e,t,n,r){let i=md(e)+n;return r.set(i*Math.sin(t),e,i*Math.cos(t)*pd+hd(e))}function _d(e,t,n,r,i,a){let o=r?n:n+1,s=new Float32Array((t+1)*o*3),c=new J;for(let e=0;e<=t;e++)for(let t=0;t<o;t++)i(e,t,c),s.set([c.x,c.y,c.z],(e*o+t)*3);let l=[];for(let e=0;e<t;e++)for(let t=0;t<n;t++){let n=e*o+t,r=e*o+(t+1)%o,i=(e+1)*o+(t+1)%o,a=(e+1)*o+t;l.push(n,r,i,n,i,a)}let u=new He;return u.setAttribute(`position`,new Re(s,3)),u.setIndex(l),u.computeVertexNormals(),ic(u,e,a,!0)}function vd(e,t,n,r,i,a){return $(e,24,e=>{let a=(e.y+1)/2,o=1.15-.95*a**1.3;e.set(e.x*n*o,a*t,e.z*r*o-i*t*a*a)},a)}function yd(e){let t=e.height,n=[t,t,t],r=[],i=[],a=new J;r.push($(e.fur,48,e=>{gd(fd+.475*(e.y+1)/2,Math.atan2(e.x,e.z),0,e)},{scale:n}));let o=.4,s=e=>1.02*(e>=o?1:Math.sqrt(Math.max(0,1-((o-e)/.2)**2)));i.push(_d(e.light,30,28,!1,(e,t,n)=>{let r=.2+e/30*.38499999999999995;gd(r,(t/28*2-1)*s(r),.004,n)},{scale:n}));let c=e.ear??cd(e.dark,e.fur,.48);for(let n of[-1,1]){let i=n*.066;r.push(Q.sphere(.052*t,e.fur,{at:[i*t,.162*t,-.004*t],scale:[1,1.15,1.05]},24)),r.push(Q.capsule(.0175*t,.1*t,c,{at:[i*t,.078*t,-.004*t]})),r.push(Q.sphere(.026*t,c,{at:[i*t,.024*t,0],scale:[1,.85,1.1]},16));for(let e of[-.48,0,.48]){let a=e?.062:.074;r.push(Q.capsule(.0165*t,a*t,c,{at:[(i+Math.sin(e+n*.1)*(a/2+.012))*t,.0175*t,Math.cos(e+n*.1)*(a/2+.012)*t],rot:[Math.PI/2,0,-(e+n*.1)]}))}r.push(Q.capsule(.015*t,.03*t,c,{at:[i*t,.017*t,-.035*t],rot:[Math.PI/2,0,0]}))}let l=e.outfit;if(l){let e=[[.226,.002],[.218,.02],[.222,.031],[.236,.03],[.258,.02],[.285,.013]];for(let t=1;t<=12;t++)e.push([.285+t/12*(.506-.285),.013-t/12*.003]);e.push([.514,.002]),r.push(_d(l.color,e.length-1,48,!0,(t,n,r)=>{gd(e[t][0],n/48*Math.PI*2-Math.PI,e[t][1],r)},{scale:n})),r.push(Q.torus((md(.506)+.013)*t,.013*t,cd(l.color,`#FFFFFF`,.6),{at:[0,.506*t,hd(.506)*t],rot:[Math.PI/2,0,0],scale:[1,pd,1]}));for(let e of[.43,.36])gd(e,0,.014,a),i.push(Q.sphere(.0105*t,`#FFE7A8`,{at:[0,a.y*t,a.z*t],scale:[1,1,.6]},12))}return{main:r,plain:i}}var bd=.05;function xd(e){let t=e.height,n=[t,t,t],r=`#C98A55`,i=e.outfit?.014:.004,a=-1.02,o=.292,s=.22000000000000003/(md(.512)-md(o)*Math.sin(a)),c=e=>{let t=.4;for(let n=0;n<40;n++)t+=.5*(o+s*(md(t)*Math.sin(e)-md(o)*Math.sin(a))-t);return t},l=Array.from({length:96},(e,t)=>{let n=t/96*Math.PI*2;return gd(c(n),n,i,new J)}),u=new J,d=new J,f=new J,p=e=>.013999999999999999*(1-e**6)**.5-.005,m=_d(r,10,96,!0,(e,t,n)=>{let r=l[t];u.subVectors(l[(t+1)%96],l[(t+96-1)%96]).normalize();let a=Math.atan2(r.x,(r.z-hd(r.y))/pd),o=gd(r.y+.004,a,i,d).sub(f.copy(gd(r.y-.004,a,i,n))).clone();d.set(Math.cos(a)*pd,0,-Math.sin(a)).cross(o).normalize(),f.crossVectors(d,u).normalize();let s=e/10*2-1;n.copy(r).addScaledVector(f,s*.0165),gd(n.y,Math.atan2(n.x,(n.z-hd(n.y))/pd),i+p(s),n)},{scale:n}),h=gd(.3,a,i+.03,new J),g=Math.sin(a),_=Math.cos(a),v=(e,n,r)=>[(h.x+e*_+r*g)*t,(.222+n)*t,(h.z-e*g+r*_)*t],y=[0,a,0];return{main:[Q.rbox(.16*t,.13*t,.07*t,.02*t,r,{at:v(0,0,0),rot:y}),Q.rbox(.168*t,.06*t,.078*t,.02*t,`#A86E44`,{at:v(0,.05,.002),rot:y})],plain:[Q.box(.09*t,.05*t,.008*t,`#FFFFFF`,{at:v(.01,.09,.006),rot:[0,a,.12]}),Q.box(.022*t,.022*t,.004*t,`#FF6FAE`,{at:v(.034,.1,.011),rot:[0,a,.12]})],strap:m}}function Sd(e,t){let n=e.height,r=cd(e.fur,`#1D1730`,.32),i=[];for(let[e,a]of[.16,.36,.58].entries())i.push(vd(r,(.24-e*.026)*n,.04*n,.034*n,0,{at:[t*(.03-e*.003)*n,(-.115+e*.012)*n,(-.02-e*.014)*n],rot:[Math.PI+a,0,0]}));i.push($(e.fur,36,e=>{let n=(e.y+1)/2,r=.5+.62*Math.sin(Math.PI*Math.min(1,n*.95+.05)**1.5);e.set(t*(.012+.034*Math.sin(Math.PI*(1-n)*.85))+e.x*.052*r,.04-.3*(1-n),-.004-.04*(1-n)**1.6+e.z*.076*r)},{scale:[n,n,n]}));for(let e of i)e.rotateY(-t*.32);return e.outfit&&i.push(Q.sphere(.06*n,e.outfit.color,{at:[t*.024*n,-.006*n,-.002*n],scale:[1,.92,1.14]},28)),i}function Cd(e,t){let n=e.height,r=cd(e.fur,`#1D1730`,.32),i=[];for(let[a,o,s]of[[-.34,.2,r],[.34,.2,r],[0,.235,e.fur]])i.push(vd(s,o*n,.046*n,.022*n,-.08,{at:[t[0]+Math.sin(a)*.012*n,t[1]+.02*n,t[2]+.02*n],rot:[Math.PI+.72,a,0],order:`YXZ`}));return i}function wd({R:e,headY:t},n,r,i,a){let o=new J(...r).normalize(),s=new J(0,1,0).cross(o).normalize(),c=new J().crossVectors(o,s);return _d(n,8,44,!0,(n,r,l)=>{let u=-(r/44)*Math.PI*2,d=i(u)*n/8;l.copy(o).multiplyScalar(Math.cos(d)).addScaledVector(s,Math.cos(u)*Math.sin(d)).addScaledVector(c,Math.sin(u)*Math.sin(d)),l.multiplyScalar(e*(1+a)),l.y+=t})}var Td={from:.7,long:.92,drop:.66,wide:.295,tall:.415},Ed=Td.wide/.4;function Dd(e){let t=-Td.drop*2.1*e**1.1,n=Td.long,r=Math.hypot(t,n);return{y:-.04-Td.drop*e**2.1,z:Td.from+n*e,ny:n/r,nz:-t/r,pitch:Math.atan2(-t,n)}}function Od(e,t,n){let{R:r,headY:i}=t,a=(e,t,n)=>[r*e,i+r*t,r*n],o=[Q.sphere(r,e.fur,{at:a(0,0,0)},48)],s=[],c=n?[[0,.5,-.76,.52,-1.1,0]]:[[0,.78,.34,.5,-.3,.06],[-.2,.76,.16,.56,-.56,.34],[.2,.75,.12,.52,-.6,-.36],[0,.82,-.02,.86,-.72,-.05],[-.16,.74,-.28,.66,-1,.24],[.15,.72,-.34,.7,-1.12,-.2],[0,.62,-.58,.64,-1.45,0]];for(let[t,n,i,s,l,u]of c)o.push(vd(e.fur,s*r,.19*r,.13*r,.24,{at:a(t,n,i),rot:[l,0,u]}));for(let t of[-1,1])o.push(vd(e.fur,.5*r,.16*r,.1*r,-.14,{at:a(t*.72,-.3,-.5),rot:[Math.PI+.42,0,-t*.22]})),o.push(vd(e.fur,.46*r,.15*r,.1*r,-.14,{at:a(t*.42,-.36,-.78),rot:[Math.PI+.62,0,-t*.12]}));if(o.push(vd(e.fur,.5*r,.16*r,.1*r,-.14,{at:a(0,-.34,-.88),rot:[Math.PI+.7,0,0]})),s.push(wd(t,e.light,[0,-.84,.54],e=>1/Math.hypot(Math.cos(e)/.98,Math.sin(e)/.6),.006)),e.blush!==!1)for(let e of[-1,1])s.push(wd(t,sd,[e*.74,-.33,.6],e=>1/Math.hypot(Math.cos(e)/.2,Math.sin(e)/.115),.012));let l=new Y(cd(e.dark,`#FFD84A`,.7)),u=new Y(e.dark),d=new Y(cd(e.dark,`#E8382A`,.62)),f=new Y,p=[],m=[],h=(t,n,a)=>(p.length=m.length=0,td(e.dark,44,e=>{let r=(e.z+1)/2,i=Math.hypot(e.x,e.y),[a,o]=i>1e-5?n(r,e.x/i,e.y/i):[0,0],s=Dd(r*t);p.push(r),m.push(i>1e-5?e.y/i:0),e.set(a,s.y+o*s.ny,s.z+o*s.nz)},(e,t)=>`#`+a(p[t],m[t]).getHexString(),{at:[0,i,0],scale:[r,r,r]})),g=e=>(1-e**4)**.5,_=e=>Td.wide*g(e)*(1-.24*e),v=e=>Td.tall*g(e)*(1-.34*e)*(1+.14*Math.sin(Math.PI*Math.min(1,e/.6))),y=h(1,(e,t,n)=>[_(e)*t*(n>0?1-.42*n*n:1),n>0?v(e)*n:(.06+.5*ld(.72,1,e))*v(e)*n],(e,t)=>f.copy(u).lerp(l,ld(.1,.8,t)*(1-ld(.4,.85,e))).lerp(d,.95*ld(.42,.95,e))),b=h(.9,(e,t,n)=>[.9*_(e)*t*(n<0?1-.2*n*n:1),.3*Ed*g(e)*(1-.25*e)*(n<0?n:.05*n)],e=>f.copy(u).lerp(d,.3+.65*ld(.35,.95,e))),x=$(ad,28,e=>{let t=(e.z+1)/2,n=Math.hypot(e.x,e.y),r=Dd(t*.86),i=Ed*(n>1e-5?.012+.02*e.y/n:.012);e.set(n>1e-5?.76*_(t)*e.x/n:0,r.y+i*r.ny,r.z+i*r.nz)},{at:[0,i,0],scale:[r,r,r]}),S=Dd(.42),C=Q.sphere(r,od,{at:a(0,S.y+.035*Ed,S.z),rot:[S.pitch,0,0],scale:[.14*Ed,.03*Ed,.36*Ed]},20),w=Dd(.36),T=[-1,1].map(t=>Q.sphere(.027*r,cd(e.dark,`#8A3A22`,.6),{at:a(t*_(.36)*.86,w.y+v(.36)*.5,w.z),rot:[w.pitch,t*.9,0],scale:[.5,.7,1.3]},12)),E=cd(e.dark,`#6E2420`,.78),D=.1;for(;Math.hypot(_(D)*.99,Dd(D).y,Dd(D).z)<1.035;)D+=.005;let O=[-1,1].map(e=>{let t=[];for(let n=0;n<=14;n++){let a=D+(.93-D)*(n/14),o=Dd(a);t.push(new J(e*_(a)*.99*r,i+o.y*r,o.z*r))}let n=new We(t),a=new Le(n,40,.017*r,6),o=a.attributes.position,s=new J,c=new J;for(let e=0;e<o.count;e++){let t=Math.floor(e/7)/40;n.getPointAt(t,c),s.fromBufferAttribute(o,e).lerp(c,1-Math.sqrt(Math.min(1,t/.12,(1-t)/.12))),o.setXYZ(e,s.x,s.y,s.z)}return ic(a,E,{},!0)}),k=Dd(D-.04);return{main:o,plain:s,beakTop:[y],beakTopPlain:[...T,...O],jaw:[b],jawPlain:[x,C],jawAt:a(0,k.y,k.z),mouth:a(0,Dd(.3).y,Dd(.3).z)}}var kd={R:.165,headY:.3,eyeSize:.29,eyeY:.17,shoulder:[.14,.46,-.005]},Ad=`#C9506B`,jd=`#FF8FA8`,Md=`#4A4458`,Nd=`#FFFFFF`,Pd=(e,t,n)=>`#`+new Y(e).lerp(new Y(t),n).getHexString();function Fd(e,t){let n=e[0].length,r=[];for(let t of e)for(let e of t)r.push(e.x,e.y,e.z);let i=e=>e.reduce((e,t)=>e.add(t),new J).multiplyScalar(1/n),a=i(e[0]),o=i(e[e.length-1]),s=e.length*n;r.push(a.x,a.y,a.z,o.x,o.y,o.z);let c=[];for(let t=0;t+1<e.length;t++)for(let e=0;e<n;e++){let r=t*n+e,i=t*n+(e+1)%n,a=(t+1)*n+(e+1)%n,o=(t+1)*n+e;c.push(r,i,a,r,a,o)}let l=(e.length-1)*n;for(let e=0;e<n;e++)c.push(s,(e+1)%n,e),c.push(s+1,l+e,l+(e+1)%n);let u=0,d=new J,f=new J,p=new J;for(let e=0;e<c.length;e+=3)d.fromArray(r,c[e]*3),f.fromArray(r,c[e+1]*3),p.fromArray(r,c[e+2]*3),u+=d.dot(f.cross(p));if(u<0)for(let e=0;e<c.length;e+=3)[c[e+1],c[e+2]]=[c[e+2],c[e+1]];let m=new He;m.setAttribute(`position`,new Re(new Float32Array(r),3)),m.setIndex(c),m.computeVertexNormals();let h=ic(m,`#FFFFFF`,{},!0),g=h.attributes.color,_=new Y;for(let r=0;r<e.length;r++)for(let e=0;e<n;e++)_.set(t(r,e)),g.setXYZ(r*n+e,_.r,_.g,_.b);return _.set(t(0,0)),g.setXYZ(s,_.r,_.g,_.b),_.set(t(e.length-1,0)),g.setXYZ(s+1,_.r,_.g,_.b),h}var Id=new J(1,0,0);function Ld(e,t,n,r,i,a=0,o=1){let s=[],c=[];for(let i=0;i<=n;i++){let l=a+(o-a)*i/n;c.push(l);let u=e(l),d=e(Math.min(1,l+.01)).sub(e(Math.max(0,l-.01))).normalize(),f=new J().crossVectors(d,Id).normalize(),p=[];for(let e=0;e<r;e++){let[n,i]=t(l,e/r*Math.PI*2);p.push(new J(u.x+n,u.y+f.y*i,u.z+f.z*i))}s.push(p)}return Fd(s,(e,t)=>i(c[e],t/r*Math.PI*2))}function Rd(e,t,n,r,i,a=.45){return $(e,28,e=>{let i=(e.y+1)/2,o=1-a*i**1.6;e.set(e.x*r*o,i*t,e.z*n*o)}).applyMatrix4(i)}var zd=(e,t=0,n=0,r=0)=>new T().makeTranslation(...e).multiply(new T().makeRotationZ(r)).multiply(new T().makeRotationY(n)).multiply(new T().makeRotationX(t)),Bd={y:.345,rx:.196,ry:.212,rz:.2};function Vd(e){let t=1-.2*e.y,n=Math.min(1,Math.max(0,-e.z*2));e.x*=t,e.z=e.z*t*(1+.1*n)+.05*(1-e.y*e.y)-.14*n*Math.max(0,-e.y)}function Hd(e,t,n=0,r=1){let i=Math.max(-.999,Math.min(.999,(t-Bd.y)/Bd.ry)),a=Math.sqrt(1-i*i),o=new J(Math.sin(n)*a,i,Math.cos(n)*a);return Vd(o),[o.x*Bd.rx*e*r,t*e,o.z*Bd.rz*e*r]}function Ud(e,t,n,r,i){return $(t,48,t=>{let a=t.y>=n&&t.y<=r;Vd(t);let o=a?i:.94;t.set(t.x*Bd.rx*e*o,Bd.y*e+t.y*Bd.ry*e*(a?1+(i-1)*.6:.94),t.z*Bd.rz*e*o)})}function Wd(e){let t=e.height,n=e.ear??`#FF9A52`,r=[],i=[];r.push($(e.fur,48,e=>{Vd(e),e.set(e.x*Bd.rx*t,Bd.y*t+e.y*Bd.ry*t,e.z*Bd.rz*t)}));for(let e of[-1,1]){let i=e*.075*t;r.push(Q.cyl(.024*t,.019*t,.17*t,n,{at:[i,.1*t,.012*t]},24)),r.push(Q.sphere(.026*t,n,{at:[i,.085*t,.012*t],scale:[1,.8,1]},24)),r.push($(n,36,e=>{let n=Math.max(0,e.z),r=.42+.62*(e.z+1)/2,i=1-.16*n*(.5-.5*Math.cos(e.x*Math.PI*2));e.set(e.x*r*.072*t,e.y*.014*t,(e.z*i*.085+.035)*t)},{at:[i,.016*t,.012*t],rot:[0,e*.22,0]}));for(let a of[-.42,0,.42]){let o=a+e*.22;r.push(Q.capsule(.013*t,.085*t,n,{at:[i+Math.sin(o)*.062*t,.024*t,.012*t+Math.cos(o)*.062*t],rot:[Math.PI/2,o,0],order:`YXZ`}))}}let a=e.outfit;if(a){if(r.push(Ud(t,a.color,a.shorts?-.3:-.62,1,1.065)),a.shorts){r.push(Ud(t,a.shorts,-1,-.2,1.04));for(let e of[-1,1])r.push(Q.cyl(.04*t,.046*t,.05*t,a.shorts,{at:[e*.075*t,.142*t,.012*t]},36))}if(a.kind===`polo`||a.kind===`shirt`||a.kind===`blouse`){let e=a.kind===`blouse`?`#FFFFFF`:a.color;r.push(Q.torus(.086*t,.017*t,e,{at:[0,.536*t,.014*t],rot:[Math.PI/2-.1,0,0],scale:[1,1,1.2]}));for(let n of[-1,1])r.push(Q.rbox(.07*t,.014*t,.05*t,.007*t,e,{at:[n*.042*t,.522*t,.108*t],rot:[.75,n*-.35,n*-.3]}));for(let e of[.47,.415]){let n=Hd(t,e,0,1.075);i.push(Q.sphere(.01*t,Nd,{at:n,scale:[1,1,.5]},12))}}}return{main:r,plain:i}}function Gd(e,t){let n=e.height,r=[],i=new T().makeRotationZ(t*.24),a=e=>r.push(e.applyMatrix4(i)),o=t*.02*n;for(let e=0;e<5;e++){let r=-.42+e*.3;a(Rd(Md,(.125-Math.abs(e-1.2)*.008)*n,.03*n,.012*n,zd([o+t*.004*n,-.235*n,(.04-e*.027)*n],Math.PI+r,0,0)))}for(let r=0;r<3;r++)a(Rd(e.light,.11*n,.04*n,.014*n,zd([o+t*.015*n,-.16*n,(.044-r*.048)*n],Math.PI-.14+r*.2,0,0),.3));a($(e.fur,40,e=>{let t=(1-e.y)/2,r=1-.3*t*t;e.set(e.x*(.054-.014*t)*n+o,(e.y*.14-.118)*n,(e.z*.102*r-.014-.012*t)*n)}));let s=e.outfit;return s&&a(Q.sphere(.058*n,s.color,{at:[t*.006*n,-.012*n,-.004*n],scale:[.86,1,1.12]},36)),r}function Kd(e,t){let n=e.height;return[-1,0,1].map(r=>Rd(r?e.light:e.fur,(r?.14:.16)*n,.015*n,.052*n,new T().makeTranslation(...t).multiply(new T().makeRotationY(r*-.5)).multiply(new T().makeRotationX(-Math.PI/2-.72)),.3))}function qd(e,t){let{H:n,R:r,headY:i}=t,a=(e,t,n)=>[r*e,i+r*t,r*n],o=e.dark,s=Pd(e.ear??`#FF9A52`,`#E8703A`,.35),c=Pd(o,`#FFE9C4`,.4),l=Pd(o,e.ear??`#FF9A52`,.3),u=!!e.extras?.some(e=>e===`officer-cap`||e===`cap`||e===`sunhat`||e===`spare-hat`||e===`chef-hat`||e===`scrub-cap`),d=[],f=[];d.push($(e.fur,48,e=>{let t=Math.exp(-((e.y+.3)**2)/.16)*Math.max(0,e.z);e.set(e.x*(1+.05*t)*r,i+e.y*r,e.z*(1.03+.04*t)*r)}));let p=new We([new J(0,-.08*n,.03*n),new J(0,.015*n,.004*n),new J(0,.1*n,-.04*n),new J(0,.185*n,-.045*n),new J(0,i-.25*r,-.02*n)]);d.push(Ld(e=>p.getPoint(e),(e,t)=>{let r=(.094-.11*e+.09*e*e)*n;return[Math.cos(t)*r,Math.sin(t)*r*.94]},20,36,()=>e.fur));let m=u?[[-.8,.5,-.42,-.95,1.25,.5],[.8,.5,-.42,-.95,-1.25,.5],[-.84,.3,-.36,-.7,1.75,.4],[.84,.3,-.36,-.7,-1.75,.4]]:[[0,.9,-.1,-.5,0,.52],[-.16,.86,-.22,-.8,.25,.44],[.16,.86,-.22,-.8,-.25,.44],[0,.78,-.42,-1.15,0,.4]];for(let[t,n,i,o,s,c]of m)d.push(Rd(e.fur,c*r,.16*r,.13*r,zd(a(t,n,i),o,0,s),.8));let h=a(0,-.34,.42),g=.21,_=2.3*r,v=new J(0,-Math.sin(g),Math.cos(g)),y=new J(0,-Math.cos(g),-Math.sin(g)),b=(e,t)=>e<=t?1:Math.sqrt(Math.max(0,1-((e-t)/(1-t))**2)),x=e=>r*(.58-.29*e**1.15),S=e=>Math.max(0,(e-.74)/.26)**2,C=e=>new J(...h).addScaledVector(v,_*e).addScaledVector(y,S(e)*.17*r),w=[Ld(C,(e,t)=>{let n=b(e,.86),i=Math.cos(t),a=Math.sin(t),o=(.25-.14*e)*r*(.82+.18*(1-Math.abs(i))**1.5);return[i*x(e)*n,a>=0?a*o*n:a*(.05+.1*S(e))*r*n]},30,36,(e,t)=>e>.865?s:e>.1&&Math.sin(t)>.55?c:o,0,.995)],T=[Ld(C,(e,t)=>{let n=b(e,.6);return[Math.cos(t)*x(e)*.86*n,Math.sin(t)>=0?0:Math.sin(t)*.075*r*n]},16,24,()=>Ad,.1,.8)],E=e=>new J(...h).addScaledVector(v,_*.97*e).addScaledVector(y,.035*r),D=e=>r*(.1+.66*Math.sin(Math.PI*Math.min(1,e/.96)**.95)**1.2)*(1-e**3),O=[Ld(E,(e,t)=>{let n=b(e,.88),i=Math.cos(t),a=Math.sin(t);return[i*x(e)*.95*n,a>=0?a*.035*r*n:-(Math.abs(a)**.8)*(.04*r+D(e))*n]},30,36,()=>l,0,.995)],k=[Ld(E,(e,t)=>{let n=b(e,.6);return[Math.cos(t)*x(e)*.82*n,Math.sin(t)>=0?Math.sin(t)*.052*r*n:0]},16,24,()=>Ad,.1,.82)],A=E(.42).addScaledVector(y,-.06*r);k.push(Q.sphere(.2*r,jd,{at:[0,A.y,A.z],rot:[g,0,0],scale:[1,.2,2.2]},24));let j=E(.5);return{main:d,plain:f,top:w,topPlain:T,jaw:O,jawPlain:k,hinge:h,swing:e.open?{rest:[.05,.17],talk:[.2,.36]}:{rest:[0,0],talk:[.24,.48]},mouth:[0,j.y,j.z]}}var{smoothstep:Jd}=Dt,Yd=e=>1-.16*e+.09*e*e,Xd=e=>.88-.07*e,Zd=e=>.82*e+.07*e*e;function Qd(e,t){let n=2*t/(.82+Math.sqrt(Math.max(0,.82**2+.28*t)));return .09+Xd(n)*Math.sqrt(Math.max(0,1-n*n-(e/Yd(n))**2))}function $d(e,t){let n=e.height,r=.262*n,i=.194*n;return{H:n,R:r,headY:i,shoulder:[.185*n*(e.chub??1),.46*n,.041*n],eyeX:.45*r*t.spacing,eyeY:(.096+t.y)*r,eyeSize:.19*r,lift:0,on:(e,t,n=0)=>[e,i+t,Qd(e/r,t/r)*r+n],turnTo:e=>[0,Math.asin(Dt.clamp(e/r,-1,1)),0]}}function ef(e,{R:t,headY:n,on:r}){let{fur:i}=e,a=[t,t,t],o=$(i,64,e=>e.set(e.x*Yd(e.y),Zd(e.y),.09+e.z*Xd(e.y))),s=[o],c=[];if(e.blush!==!1){let{position:e,color:n}=o.attributes,a=new Y(`#FF8792`),s=new Y;for(let t=0;t<e.count;t++){if(e.getZ(t)<.32)continue;let r=((Math.abs(e.getX(t))-.606)/.258)**2+((e.getY(t)+.226)/.172)**2;s.set(i).lerp(a,.89*(1-Jd(r,0,1.12))),n.setXYZ(t,s.r,s.g,s.b)}for(let e of[-1,1])for(let n of[-.052,.052]){let i=(e*.61+n)*t;c.push(Q.sphere(.012*t,`#FFE3D6`,{at:r(i,-.2*t,.002*t),rot:[0,e*.56,-.38],scale:[.75,1.65,.5]},8))}}o.scale(...a).translate(0,n,0);for(let e of[-1,1])for(let t=0;t<3;t++)s.push($(i,14,n=>{let r=(1-n.y)/2,i=1.22-.45*r,a=(1-t/3)*.089*r**3;n.set(e*(.792-t*.04+.217*r)+n.x*.142*i,.084-t*.077-r*(.357+.078*t)+a,.035-.399*r+n.z*.209*i)},{scale:a,at:[0,n,0]}));let l=e.cap??`#ED4644`;for(let[e,t,r,i,o]of[[.082,.855,.47,.237,-.16],[-.006,.973,.208,.334,.13],[-.125,.944,-.064,.274,.2],[-.185,.826,-.315,.187,.27]])s.push($(l,20,n=>{let a=(n.y+1)/2;n.set(e+n.x*(.118+.04*a)-o*.26*a,t+i*n.y,r+.208*n.z-o*i*n.y)},{scale:a,at:[0,n,0]}));return{main:s,plain:c,mouth:[0,n-.085*t,.922*t]}}function tf(e,t,n){let{dark:r,open:i}=e,a=lc([$(r,32,e=>{let t=1-e.y*e.y,n=.025*t**5-.032*t;e.set(.255*e.y,n+e.z*(.034+(e.z>0?.119*t**2:0)),.014+.24*e.x)}).scale(t,t,t)],[],n),o=[[.015,-.08],[.008,.108],[-.08,.104],[-.18,.117],[-.222,.157],[-.231,.184],[-.245,.191],[-.261,.193],[-.274,.177],[-.282,.14],[-.268,.048],[-.194,-.103]],s=Fd(Array.from({length:33},(e,t)=>{let n=(t/32-.5)*Math.PI*.99,r=Math.cos(n);return o.map(([e,t])=>new J(.237*Math.sin(n),e*r,t*r+.01))}),(e,t)=>t<=2?`#471628`:t<=5?`#802536`:r);s.scale(t,t,t);let c=Q.sphere(.137*t,`#FF7183`,{at:[0,-.19*t,.118*t],scale:[1,.52,.35],rot:[.46,0,0]},22),l=lc([s],[c],n);return{top:a,bottom:l,k:0,open(e){this.k=e,a.rotation.x=-.11*e,l.rotation.x=.17*e,l.scale.y=i?1+.26*e:.22+.98*e}}}function nf(e,t){let{height:n,fur:r,light:i}=e,[a,o,s]=e.plumage??[i,r,i],c=[n,n,n],l=[$(r,24,e=>{let n=(1-e.y)/2;e.set(t*(.043*Math.sin(Math.PI*n))+e.x*.057,.05-.253*n-e.z*.057,.021-.136*n+e.z*.087)},{scale:c})],u=(e,n,r,i,a,o,s)=>$(e,12,e=>{let c=(1-e.y)/2,l=n+(r-n)*c,u=e.z*s*(1.24-.55*c),d=o*(.49+.51*Jd(c,0,.46))+.047*Math.sin(10*l)-.62*(i-a*c+.07)**2;e.set(t*d+e.x*.024,-l-.65*u,i-a*c+.78*u)},{scale:c});for(let e=0;e<4;e++){let t=e/3;l.push(u(s,.029+.034*t,.175+.093*t+.024*Math.sin(t*Math.PI),-.076+.158*t,.166,.043,.053)),l.push(u(e%2?a:o,.02,.126+.084*t,-.062+.147*t,.12,.061,.05)),l.push(u(e%2?o:a,-.007,.09+.055*t,-.052+.141*t,.088,.076,.043))}for(let e=0;e<3;e++)l.push(u(r,-.038,.041+e*.022,-.029+.055*e,.061,.094,.046));return l}function rf(e){let{height:t,fur:n,light:r}=e,[i,a,o]=e.plumage??[r,n,r],s=[0,.303*t,-.175*t],c=(e,n,r,i,a)=>$(e,18,e=>{let t=(1-e.y)/2,o=r+a*4*(1-2*t),s=(1.36-.83*t)*e.z*.065/Math.hypot(o,i);e.set(n*t+e.x*.06,t*(r+a*4*(1-t))-s*i,-i*t-s*o)},{scale:[t,t,t],at:s}),l=[c(i,0,.164,.319,.141)];for(let e of[-1,1])l.push(c(a,.137*e,.067,.302,.14)),l.push(c(o,.162*e,-.016,.239,.097));return{root:s,parts:l}}function af(e,t,n,r=0){let i=(e-.346)/.234,a=Math.sqrt(Math.max(0,1-i*i))*(1-.108*i)*.246*n+r;return new J(a*Math.sin(t),e,a*1.07*Math.cos(t)-.018+.028*i)}function of(e,t){let n=e.height,r=[[.225,-.004],[.217,.006],[.221,.012],[.235,.013]];for(let e=0;e<=15;e++)r.push([.25+e*.019,.008]);return r.push([.549,-.003]),Fd(r.map(([t,n])=>Array.from({length:40},(r,i)=>af(t,i/40*Math.PI*2,e.chub??1,n))),()=>t).scale(n,n,n)}function sf(e){let{height:t,fur:n,light:r,chub:i=1}=e,a=[t,t,t],o=e.ear??e.dark,s=[$(n,40,e=>{e.copy(af(.346+.234*e.y,Math.atan2(e.x,e.z),i))},{scale:a})],{position:c,color:l}=s[0].attributes,u=new Y(n),d=new Y(r),f=new Y;for(let e=0;e<c.count;e++){let n=c.getY(e)/t,r=Jd(c.getZ(e)/t,0,.19);f.copy(u).lerp(d,.21*(1-r)),f.multiplyScalar(1-.19*Jd(n,.4,.52)-.07*(1-r)),l.setXYZ(e,f.r,f.g,f.b)}for(let e=-4;e<=4;e++){let t=e*.292;s.push($(r,12,n=>{let r=(1-n.y)/2,a=.567-(.134-.038*Math.abs(t)+(e%2?0:.012))*r,o=t*(.79+r*.21)+n.x*(.26-.105*r);n.copy(af(a,o,i,.018*n.z+.015*r))},{scale:a}))}for(let e of[-1,1]){let n=.08*e;s.push($(o,16,t=>{let r=.019+.011*t.y**2;t.set(n+t.x*r-e*t.y*.006,.096+.091*t.y,t.z*r-.01*t.y-.006*(1-t.y**2))},{scale:a})),s.push(Q.sphere(.03*t,o,{at:[(n+.005*e)*t,.023*t,.012*t],scale:[1,.76,1.3]},16));for(let r of[-.74,0,.74,Math.PI]){let i=r===Math.PI?.052:r?.089:.106,c=[Math.PI/2,0,-(r+.1*e)];s.push($(o,12,e=>{let t=(1+e.y)/2,n=.021-.005*t;e.set(e.x*n,t*i,e.z*n-.005*(1-t))},{at:[(n+e*.005)*t,.016*t,.009*t],scale:a,rot:c}))}}return s}var cf=[1.1,.98,1],lf=`#EBD3A8`,uf=`#FFF8EC`,df=`#3A2E40`;function ff(e,t,n){let r=new J(.62*e*t,n+.4*t,-.06*t),i=.62*t,a=-.22-Math.PI/2,o=(n,o=new J)=>{let s=a+2.15*n;return o.set(e*i*(Math.cos(s)-Math.cos(a)),i*(Math.sin(s)-Math.sin(a)),-.1*t*n*n).add(r)},s=new J,c=new J,l=new J,u=new J,d=new J(0,0,1),f=[],p=new Y(uf),m=new Y(lf);return td(lf,40,e=>{let n=(e.y+1)/2;o(n,s),c.copy(o(Math.min(1,n+.02),l)).sub(o(Math.max(0,n-.02),u)).normalize(),l.crossVectors(c,d).normalize(),u.crossVectors(l,c).normalize();let r=Math.max(1e-4,1-e.y*e.y)**-.35,i=(.045+.165*(1-n)**.85)*t*Math.min(1.6,r),a=e.x*i,p=e.z*i;f.push(n),e.set(s.x+l.x*a+u.x*p,s.y+l.y*a+u.y*p,s.z+l.z*a+u.z*p)},(e,t)=>`#`+m.clone().lerp(p,Math.min(1,Math.max(0,(f[t]-.35)/.55))).getHexString(),{})}function pf(e,t){let{R:n,headY:r}=t,i=(e,t,i)=>[n*e,r+n*t,n*i],a=[Q.sphere(n,e.fur,{at:i(0,0,0),scale:cf},44)],o=[];for(let t of[-1,1]){a.push(ff(t,n,r));let s=e=>{let n=(e.x*t+1)/2;e.y*=1.05-.4*n**1.6,e.z*=1-.4*n};a.push($(e.fur,32,s,{at:i(+t,.1,-.06),rot:[0,-t*.35,-t*.38],scale:[.34*n,.19*n,.1*n]})),o.push($(e.ear??e.light,24,s,{at:i(t*1.03,.095,0),rot:[0,-t*.35,-t*.38],scale:[.24*n,.12*n,.05*n]}))}a.push($(e.light,40,e=>{e.x*=1-.12*e.y,e.z*=1-.15*Math.max(0,e.y)},{at:i(0,-.37,.7),scale:[.45*n,.31*n,.37*n]}));for(let e of[-1,1])o.push($(df,16,e=>{e.x*=1+.2*e.y},{at:i(e*.15,-.29,1.035),rot:[-.3,e*.32,e*.45],scale:[.065*n,.042*n,.03*n]}));return{main:a,plain:o,mouth:i(0,-.53,1)}}var mf=76,hf=30,gf=.4,_f=.74,vf=.98,yf=[1.25,1.16,1.14],bf=-.05,xf=.915;function Sf(e,{R:t,headY:n}){let r=new Y(e),i=r.clone().multiplyScalar(.8),a=r.clone().lerp(new Y(`#E2AE84`),.5),o=r.clone().multiplyScalar(.66),s=2387,c=new Float32Array(s*2*3),l=new Float32Array(s*2*3),u=new Y;for(let e=0;e<2;e++)for(let f=0;f<=hf;f++)for(let p=0;p<=mf;p++){let m=p/mf,h=f/hf,g=Math.min(1,h/gf)*(Math.PI/2),v=Math.max(0,(h-gf)/.6),y=d((g-_f)/(Math.PI/2-_f))**.8,b=vf*y+.5*v**1.3,x=b+m*(Math.PI*2-b*2),S=Math.min(x-b,Math.PI*2-b-x),C=Math.sqrt(Math.min(1,S/.42)),w=_(1,C,d(g/.3)),T=Math.max(0,-Math.cos(x)),E=Math.sqrt(1-v**4),D=1+.035*Math.exp(-(((g-1.05)/.3)**2)-((S-.45)/.35)**2),O=_(_(.955,xf,y),1,w)*D;e&&(O*=1-.1*w*E);let k=1-v*(.08+.26*T)-.05*v**4,A=1.3+.22*T+.035*Math.sin(x*9),j=yf[0]*O*k*Math.sin(g)*Math.sin(x),M=bf+yf[2]*O*k*Math.sin(g)*Math.cos(x),N=v>0?-v*A:yf[1]*O*Math.cos(g),P=(e*s+f*77+p)*3;if(c[P]=j*t,c[P+1]=n+N*t,c[P+2]=M*t,e)u.copy(o);else{u.copy(i).lerp(r,d(h/.45));let e=Math.exp(-(((S-.2)/.11)**2));for(let t of[1.55,2.2,2.75,3.6,4.15,4.8])e=Math.max(e,.7*Math.exp(-(((x-t)/.07)**2)));u.lerp(a,e*d((h-.12)/.4)*.85)}l[P]=u.r,l[P+1]=u.g,l[P+2]=u.b}let f=[];for(let e=0;e<2;e++){let t=(t,n)=>e*s+n*77+t;for(let n=0;n<hf;n++)for(let r=0;r<mf;r++){let i=t(r,n),a=t(r,n+1),o=t(r+1,n+1),s=t(r+1,n);e?f.push(i,o,a,i,s,o):f.push(i,a,o,i,o,s)}}let p=new He;return p.setAttribute(`position`,new Re(c,3)),p.setAttribute(`color`,new Re(l,3)),p.setIndex(f),p.computeVertexNormals(),p}function Cf({height:e,fur:t},n){let r=Q.sphere(1,t,{},24),i=r.attributes.position;for(let t=0;t<i.count;t++){let r=(1+i.getY(t))/2;i.setXYZ(t,n[0]+e*(i.getX(t)*(.13-.09*r)+.1*r*r),n[1]+e*(i.getZ(t)*(.054-.03*r)-.125*r),n[2]+e*(.045-.45*r))}return r.computeVertexNormals(),r}var wf={R:.26,headY:.22,shoulder:[.124,.488,0],eyeX:.45,eyeY:.1,eyeSize:.22,radius:.172,tail:[0,.2,-.1]},Tf=`#FF9DB8`,Ef=`#7A2745`,Df=`#8FC9F5`,Of=`#6FB0E6`,kf=(e,t,n)=>`#`+new Y(e).lerp(new Y(t),n).getHexString(),Af=e=>e.paws??kf(e.fur,e.dark,.6);function jf(e){let t=e.length;return n=>{if(n<=e[0][0])return e[0][1];if(n>=e[t-1][0])return e[t-1][1];let r=0;for(;n>e[r+1][0];)r++;let[i,a]=e[r],[o,s]=e[r+1],[c,l]=e[Math.max(0,r-1)],[u,d]=e[Math.min(t-1,r+2)],f=o-i,p=r>0?(s-l)/(o-c):(s-a)/f,m=r+2<t?(d-a)/(u-i):(s-a)/f,h=(n-i)/f,g=h*h,_=g*h;return(2*_-3*g+1)*a+(_-2*g+h)*f*p+(-2*_+3*g)*s+(_-g)*f*m}}function Mf(e,t){let n=e[0].length,r=[];for(let t of e)for(let e of t)r.push(e.x,e.y,e.z);let i=e=>e.reduce((e,t)=>e.add(t),new J).multiplyScalar(1/n),a=i(e[0]),o=i(e[e.length-1]),s=e.length*n;r.push(a.x,a.y,a.z,o.x,o.y,o.z);let c=[];for(let t=0;t+1<e.length;t++)for(let e=0;e<n;e++){let r=t*n+e,i=t*n+(e+1)%n,a=(t+1)*n+(e+1)%n,o=(t+1)*n+e;c.push(r,i,a,r,a,o)}let l=(e.length-1)*n;for(let e=0;e<n;e++)c.push(s,(e+1)%n,e),c.push(s+1,l+e,l+(e+1)%n);let u=0,d=new J,f=new J,p=new J;for(let e=0;e<c.length;e+=3)d.fromArray(r,c[e]*3),f.fromArray(r,c[e+1]*3),p.fromArray(r,c[e+2]*3),u+=d.dot(f.cross(p));if(u<0)for(let e=0;e<c.length;e+=3)[c[e+1],c[e+2]]=[c[e+2],c[e+1]];let m=new He;m.setAttribute(`position`,new Re(new Float32Array(r),3)),m.setIndex(c),m.computeVertexNormals();let h=m.attributes.normal,g=new Map,_=e=>`${Math.round(r[e*3]*2e4)},${Math.round(r[e*3+1]*2e4)},${Math.round(r[e*3+2]*2e4)}`,v=r.length/3;for(let e=0;e<v;e++){let t=_(e),n=g.get(t);n?n.add(d.fromBufferAttribute(h,e)):g.set(t,new J().fromBufferAttribute(h,e))}for(let e=0;e<v;e++)d.copy(g.get(_(e))).normalize(),h.setXYZ(e,d.x,d.y,d.z);let y=ic(m,`#FFFFFF`,{},!0),b=y.attributes.color,x=new Y;for(let r=0;r<e.length;r++)for(let i=0;i<n;i++)x.set(t(e[r][i],r,i)),b.setXYZ(r*n+i,x.r,x.g,x.b);return x.set(t(a,0,0)),b.setXYZ(s,x.r,x.g,x.b),x.set(t(o,e.length-1,0)),b.setXYZ(s+1,x.r,x.g,x.b),y}function Nf(t,n,r,i,a,o,s=1){let c=[];for(let e=0;e<=r;e++)c.push(e/r);let l=-1;a.edge!==void 0&&!a.fade&&(l=Math.round(a.edge*r),c.splice(l,0,c[l])),a.tuck&&c.push(1);let u=a.upright?new J(0,0,1):new J(0,1,0),d=c.map((e,r)=>{let l=t(e),d=t(Math.min(1,e+.01)).sub(t(Math.max(0,e-.01))).normalize(),f=new J().crossVectors(d,u).normalize(),p=new J().crossVectors(f,d).normalize(),m=n(e)-(a.tuck&&r===c.length-1?a.tuck:0),h=[];for(let t=0;t<i;t++){let n=t/i*Math.PI*2,r=m*(o?o(e,n):1);h.push(new J().copy(l).addScaledVector(f,Math.cos(n)*r*s).addScaledVector(p,Math.sin(n)*r/s))}return h});if(a.fade&&a.edge!==void 0&&a.to){let t=new Y(a.from),n=new Y(a.to),r=new Y;return Mf(d,(i,o)=>r.copy(t).lerp(n,e(a.edge-a.fade,a.edge+a.fade,c[o])))}return Mf(d,(e,t)=>l>=0&&t>l?a.to??a.from:a.from)}var Pf=(e,t)=>e>=t?1:Math.sqrt(Math.max(0,1-(1-e/t)**2)),Ff=[.088,.607],If=jf([[.088,.03],[.1,.112],[.13,.153],[.17,.174],[.22,.182],[.28,.178],[.34,.168],[.409,.156],[.478,.144],[.524,.134],[.558,.112],[.587,.08],[.607,.03]]),Lf=jf([[.088,.03],[.1,.098],[.13,.146],[.17,.162],[.22,.172],[.28,.173],[.34,.163],[.409,.15],[.478,.138],[.524,.12],[.558,.1],[.587,.072],[.607,.03]]),Rf=jf([[.088,.03],[.1,.094],[.13,.138],[.17,.162],[.22,.168],[.28,.16],[.34,.148],[.409,.136],[.478,.124],[.524,.112],[.558,.098],[.587,.074],[.607,.03]]);function zf(e,t,n,r,i=0,a=new J){let o=Math.sin(r),s=Math.cos(r);return a.set(o*(If(n)+i)*t[0]*e,n*e,s*((s>0?Lf(n):Rf(n))+i)*t[2]*e)}var Bf=jf([[.135,0],[.142,.04],[.16,.08],[.2,.108],[.27,.12],[.363,.11],[.455,.1],[.524,.1],[.593,.13]]);function Vf(e,t,n,r,i,a,o,s,c){let l=[],u=i===0;for(let e=0;e<=a;e++)l.push(u?n+(r-n)*(1-Math.cos(Math.PI*e/a))/2:n+(r-n)*e/a);let d=u?[]:[0,l.length+1];return u||(l.unshift(n),l.push(r)),Mf(l.map((n,r)=>{let a=[],s=d.includes(r)?-.02:i+(c?c(n):0);for(let r=0;r<o;r++)a.push(zf(e,t,n,r/o*Math.PI*2,s));return a}),(e,t,n)=>s(e,l[t],n/o*Math.PI*2))}function Hf(t,n,r,i){let a=t.height,o=jf([[0,.058],[.004,.078],[.012,.09],[.026,.094],[.04,.09],[.054,.08],[.07,.071],[.12,.07],[.17,.07],[.2,.06]]),s=jf([[0,.082],[.004,.106],[.012,.12],[.026,.126],[.04,.116],[.054,.096],[.07,.077],[.12,.07],[.17,.07],[.2,.06]]),c=jf([[0,.038],[.004,.052],[.012,.06],[.026,.063],[.04,.064],[.054,.066],[.07,.067],[.12,.068],[.17,.068],[.2,.06]]),l=[0,.004,.008,.012,.019,.026,.033,.04,.047,.054,.062,.07,.085,.1,.12,.145,.17,.2],u=n*.22,d=(t,n)=>1+.15*e(.062,.03,t)*e(1.3,.85,Math.abs(Math.atan2(Math.sin(n),Math.cos(n))))*(Math.cos(n*5.4)-.25),f=l.map(e=>{let t=[];for(let n=0;n<60;n++){let l=n/60*Math.PI*2,f=Math.cos(l),p=Math.sin(l)*o(e)*i,m=f*(f>0?s(e)*d(e,l):c(e))*i;t.push(new J((r+p*Math.cos(u)+m*Math.sin(u))*a,e*a,(-p*Math.sin(u)+m*Math.cos(u)+.004)*a))}return t}),p=new Y(Af(t)),m=new Y(t.fur),h=new Y;return Mf(f,t=>h.copy(p).lerp(m,e(.028,.105,t.y/a)))}var Uf=e=>.088*(1+(e-1)*.7);function Wf(e,t,n,r,i){let a=.215,o=.06,s=.008,c=[Math.max(.9*(If(a)+s),(r+.071*i+.014)/t[0]),Math.max(.7*(Lf(a)+s),(.077*i+.03)/t[2]),Math.max(.8*(Rf(a)+s),(.067*i+.02)/t[2])],l=(n,r)=>{let i=Math.sin(r),o=Math.cos(r),l=Math.max(n,a),u=n>=a?0:((a-n)/.155)**1.4,d=If(l)+s+(c[0]-If(a)-s)*u,f=(o>0?Lf(l):Rf(l))+s+(c[o>0?1:2]-(o>0?Lf(a):Rf(a))-s)*u;return new J(i*d*t[0]*e,n*e,o*f*t[2]*e)},u=kf(n.color,`#FFFFFF`,.6),d=[[.3,.196,n.color],[.196,.189,u],[.189,.172,n.color],[.172,.165,u],[.165,.121,n.color],[.121,.114,`#FFE7A8`],[.114,o,n.band]],f=[],p=[],m=(e,t,n=1)=>{let r=[];for(let t=0;t<72;t++){let i=l(e,t/72*Math.PI*2);r.push(i.set(i.x*n,i.y,i.z*n))}f.push(r),p.push(t)};m(d[0][0],n.color,.9);for(let[e,t,n]of d){let r=Math.max(1,Math.round((e-t)/.007));for(let i=0;i<=r;i++)m(e+(t-e)*i/r,n)}return m(o,n.band,.86),Mf(f,(e,t)=>p[t])}function Gf(t,n){let r=t.height,i=t.chub??1,a=new Y(t.fur),o=new Y(t.light),s=new Y,c=[],l=[];c.push(Vf(r,n,Ff[1],Ff[0],0,42,80,(i,c)=>{if(t.outfit?.shorts&&c<.135)return t.outfit.shorts;let l=(Bf(c+.004)-Bf(c-.004))/.008,u=i.z>0?e(-.009,.009,(Bf(c)-Math.abs(i.x)/(r*n[0]))/Math.hypot(1,l)):0;return s.copy(a).lerp(o,u)}));let u=1+(i-1)*.6;for(let e of[-1,1])c.push(Hf(t,e,e*Uf(i),u));let d=t.outfit;if(d){let t=.011,a=d.kind===`dress`?.125:d.kind===`shirt`?.215:d.skirt?.272:.248,o=t=>d.kind===`dress`?.075*e(.34,.125,t):.004*e(a+.06,a,t);c.push(Vf(r,n,.584,a,t,20,64,()=>d.color,o));let s=(e,i=0,a=.004)=>{let s=(Lf(e)+t+o(e))*Math.sqrt(Math.max(0,1-(i/(If(e)+t))**2));return[i*n[0]*r,e*r,(s+a)*n[2]*r]};if(d.shorts){c.push(Vf(r,n,.275,.118,.007,16,64,()=>d.shorts));let e=kf(d.shorts,`#1E1830`,.16);for(let t of[-1,1])c.push(Nf(e=>new J(t*(Uf(i)+.004)*r,(.215-.127*e)*r,.016*r),e=>(.089+.009*e)*u*r,12,40,{from:d.shorts,to:e,edge:.84,tuck:.022*r,upright:!0},void 0,.9))}d.skirt&&c.push(Wf(r,n,d.skirt,Uf(i),u));let f=d.lace??(d.kind===`blouse`?`#FFFFFF`:null);if(d.kind===`polo`||d.kind===`shirt`&&d.print){for(let e of[-1,1])c.push(Q.rbox(.085*r,.014*r,.062*r,.006*r,d.color,{at:[e*.05*r,.566*r,.108*r*n[2]],rot:[.62,0,e*-.42]}));l.push(...(d.kind===`polo`?[.51,.455]:[.48,.4,.32]).map(e=>Q.sphere(.009*r,`#FFFFFF`,{at:s(e),scale:[1,1,.5]},12)))}else d.kind===`shirt`?l.push(...[.51,.435,.36,.285].map(e=>Q.sphere(.011*r,`#E8B85C`,{at:s(e),scale:[1,1,.5]},12))):f&&(c.push(Q.torus(.118*r,.014*r,f,{at:[0,.572*r,.004*r],rot:[Math.PI/2-.12,0,0],scale:[n[0],n[2],1]})),l.push(...[.5,.43].map(e=>Q.sphere(.009*r,d.lace??`#FFE7A8`,{at:s(e),scale:[1,1,.5]},12))),d.lace&&c.push(Q.torus((If(a)+t+.004)*r,.007*r,d.lace,{at:[0,a*r,.011*r*n[2]],rot:[Math.PI/2,0,0],scale:[n[0],n[2]*((Lf(a)+Rf(a))/(2*If(a))),1]})))}return{outlined:c,plain:l}}function Kf(e,t){let n=e.height,r=new We([new J(-t*.006,.016,0),new J(t*.036,-.07,.002),new J(t*.074,-.14,.012),new J(t*.094,-.21,.03)].map(e=>e.multiplyScalar(n))),i=e=>r.getPoint(e),a=jf([[0,.054],[.3,.051],[.62,.046],[.8,.056],[.9,.056],[1,.05]]),o=e=>a(e)*n*Pf(e,.1)*Pf(1-e,.13),s=t>0?Math.PI*.3:Math.PI*.7,c=[Nf(i,o,24,36,{from:e.fur,to:Af(e),edge:.66,fade:.1,upright:!0},(e,t)=>{let n=Math.atan2(Math.sin(t-s),Math.cos(t-s));return 1+.3*Math.exp(-((n/.5)**2)-((e-.8)/.075)**2)})],l=e.outfit;if(l){let e=l.kind===`shirt`?.5:.4,t=.064*n,r=i(.2).normalize(),o=i(e),s=o.length();c.push(Nf(e=>{let n=(s+t)*e-t;return n<=0?r.clone().multiplyScalar(n):r.clone().multiplyScalar(n).lerp(o.clone().multiplyScalar(n/s),n/s)},r=>{let i=(s+t)*r-t;return i<0?Math.sqrt(Math.max(0,t**2-i*i)):t+((a(e)+.012)*n-t)*(i/s)},18,36,{from:l.color,tuck:.018*n,upright:!0})),l.lace&&c.push(Nf(t=>i(e*(.94+.06*t)),()=>(a(e)+.016)*n,2,36,{from:l.lace,upright:!0}))}return c}function qf(e,t){let n=e.height,[r,i,a]=wf.tail,o=new We([[r,i,a],[-.015,.158,-.235],[-.065,.12,-.36],[-.14,.098,-.47],[-.225,.092,-.565],[-.31,.104,-.645],[-.385,.135,-.705]].map(([e,r,i])=>new J(e*n,r*n,i*n*t[2]))),s=jf([[0,.086],[.25,.079],[.5,.063],[.75,.043],[1,.02]]);return Nf(e=>o.getPoint(e),e=>s(e)*n*Pf(1-e,.045)*Pf(e,.05),34,36,{from:e.fur},void 0,1.07)}function Jf(e,t){let n=n=>{let r=((e-n)/.29)**2+((t+.32)/.24)**2;return Math.exp(-(r**1.5))};return .244*(n(.222)+n(-.222))}var Yf=e=>1.07-.07*e,Xf=e=>.956-.036*e,Zf=-1.3,Qf=jf([[-1.3,.6],[-1.08,.6],[-1,.595],[-.92,.6],[-.82,.68],[-.72,.825],[-.6,.93],[-.45,1.01],[-.3,1.056],[-.15,1.074],[0,1.07],[.15,1.053]]),$f=jf([[-1.3,.55],[-1.08,.55],[-1,.545],[-.92,.545],[-.82,.575],[-.7,.71],[-.57,.865],[-.4,.94],[-.2,.972],[0,.956],[.15,.93]]),ep=jf([[-1.3,.43],[-1.08,.45],[-1,.465],[-.92,.49],[-.82,.52],[-.7,.63],[-.57,.78],[-.4,.89],[-.2,.925],[0,.92],[.15,.91]]),tp=.4,np=-wf.headY/wf.R,rp=np-tp;function ip(t,n){let r=Math.sqrt(Math.max(0,tp**2-Math.min(0,n-np)**2)),i=e(-.72,-1,n),a=Math.hypot(t.x,t.z),o=1+(Math.min(1,r/a)-1)*i;return t.x*=o,t.z*=o,t}function ap(e,t,n=new J){let r=Math.cos(e),i=Math.sin(e),a=i*Math.cos(t);return n.set(i*Math.sin(t)*Yf(r),r*(1-.04*r*r),a*(a>0?Xf(r):.92)-.02),a>0&&(n.z+=Jf(n.x,n.y)),n}function op(t,n,r,i=new J){let a=Math.sin(n),o=Math.cos(n),s=e(-.9,-1.2,t);return i.set(a*Qf(t)*(1+(r[0]-1)*s),t,o*(o>0?$f(t):ep(t))*(1+(r[2]-1)*s)-.02),o>0&&(i.z+=Jf(i.x,t)),i}function sp(e,t){if(t<0){let n=Math.max(-1,Math.min(1,e/Qf(t)));return Math.sqrt(1-n*n)*$f(t)-.02+Jf(e,t)}let n=t;for(let e=0;e<3;e++)n=Math.min(.999,t/(1-.04*n*n));let r=Math.sqrt(1-n*n),i=Math.max(-1,Math.min(1,e/(r*Yf(n))));return r*Math.sqrt(1-i*i)*Xf(n)-.02+Jf(e,t)}var cp=jf([[0,-.17],[.1,-.13],[.2,-.075],[.3,-.1],[.42,-.2],[.6,-.16],[.85,.06],[1.1,.035],[1.3,-.18],[1.45,-.5],[1.55,-.9],[1.65,-2.6]]);function lp(t,n,r,i=!0){let{R:a,headY:o}=n,s=(e,t,n)=>[a*e,o+a*t,a*n],c=(e,t,n=0)=>s(e,t,sp(e,t)+n),l=new Y(t.fur),u=new Y(t.light),d=new Y(Tf),f=new Y,p=[],m=e=>{let t=[];for(let n=0;n<120;n++)t.push(e(n/120*Math.PI*2));p.push(t)};for(let e=1;e<=24;e++)m(t=>ap(Math.PI/2*(e/24),t));for(let e=1;e<=46;e++)t.outfit?m(t=>ip(op(rp*e/46,t,r),rp*e/46)):m(t=>op(Zf*e/46,t,r));let h=Mf(p,n=>{let r=Math.atan2(Math.abs(n.x),n.z+.12),i=(cp(r+.02)-cp(r-.02))/.04/.9,a=(1.5-.86*e(-.6,-1.04,n.y)-Math.atan2(Math.abs(n.x),n.z+.02))*.6,o=e(-.115,.115,Math.min((cp(r)-n.y)/Math.hypot(1,i),a));return f.copy(l).lerp(u,o),t.blush!==!1&&n.z>0&&f.lerp(d,.3*o*Math.exp(-(((Math.abs(n.x)-.63)/.15)**2)-((n.y+.34)/.1)**2)),f});h.scale(a,a,a).translate(0,o,0);let g=[h],_=[],v=t.ear??kf(t.fur,t.dark,.45);for(let e of[-1,1]){let n=[0,e*.5,-e*.2];g.push($(t.fur,28,e=>e.set(e.x*.17,e.y*.175,e.z*.085),{at:s(e*1.01,.25,-.04),rot:n,scale:[a,a,a]})),_.push($(v,20,e=>e.set(e.x*.1,e.y*.108,e.z*.04),{at:s(e*1.03,.25,.035),rot:n,scale:[a,a,a]}));for(let t of[0,1]){let n=-.29-t*.085,r=sp(.34,n);_.push(Nf(i=>new J(...s(e*(.34+(.91-t*.08)*i),n+(.09-t*.115)*i-.18*i*i,r-.008-.31*i*i)),e=>a*(.009-.006*e),12,5,{from:`#FFFFFF`}))}for(let[n,r]of[[.21,-.32],[.32,-.345],[.255,-.39]])_.push(Q.sphere(.017*a,kf(t.light,t.fur,.5),{at:c(e*n,r,-.006),scale:[1,1,.5]},10))}if(i)for(let[e,n,r,i]of[[.02,.05,1,-.5],[-.09,-.03,.66,.4]])g.push($(t.fur,24,e=>{let t=(e.y+1)/2,n=1-.7*t**1.3;e.set(e.x*.17*n+.07*t*t,t*.13,e.z*.2*n-.17*t*t)},{at:s(e,.915,n),rot:[0,i,0],scale:[a*r,a*r,a*r]}));let y=-.195,b=sp(0,y);g.push($(t.dark,32,e=>e.set(e.x*.219*(1+.15*e.y-.42*e.y**2),e.y*.176,e.z*.155),{at:s(0,y,b-.014),rot:[.2,0,0],scale:[a,a,a]})),_.push(Q.sphere(.04*a,kf(t.dark,`#FFFFFF`,.32),{at:s(-.05,-.133,b+.13),rot:[.55,0,.2],scale:[1.6,.6,.4]},12));let x=-.45,S=c(0,x,.004),C=kf(t.dark,Ef,.35),w=(e,t)=>new J(...c(e,t,.006)).sub(new J(...S)),T=e=>new We(e.map(([e,t])=>w(e,t))),E=[ic(new Le(T([[0,-.265],[0,-.32],[0,-.36],[0,-.405],[0,x]]),6,.013*a,6,!1),C,{},!0)];for(let e of[-1,1])E.push(ic(new Le(T([[0,x],[e*.07,-.49],[e*.15,-.485],[e*.215,-.438]]),14,.013*a,6,!1),C,{},!0),Q.sphere(.013*a,C,{at:w(e*.215,-.438).toArray()},8));return{outlined:g,plain:_,mouth:S,smile:E}}var up=new J(0,.1,-.02),dp=(e,t,n,r)=>ap(t*n,r).sub(up).multiplyScalar(e).add(up);function fp(e,t,n,r,i){let a=[];for(let e=1;e<=19;e++){let r=[];for(let i=0;i<80;i++){let a=i/80*Math.PI*2;r.push(dp(e>18?.97:t,n(a),Math.min(e,18)/18,a))}a.push(r)}return Mf(a,(e,t)=>i&&t>=15?i:r).scale(e.R,e.R,e.R).translate(0,e.headY,0)}function pp(e,t,n,r,i,a,o){let s=[],c=([e,i])=>dp(t,n(r+e),1-i,r+e),l=e=>s.push(e.x,e.y,e.z),u=i.length,d=(e,t)=>c([a[0]+(i[t%u][0]-a[0])*e/6,a[1]+(i[t%u][1]-a[1])*e/6]);for(let e=0;e<u;e++)for(let t=0;t<6;t++){let n=d(t,e),r=d(t+1,e),i=d(t+1,e+1),a=d(t,e+1),o=new J().subVectors(r,n).cross(new J().subVectors(i,n)).dot(new J().subVectors(n,up))>=0;for(let e of o?[n,r,i,n,i,a]:[n,i,r,n,a,i])l(e)}let f=new He;f.setAttribute(`position`,new Re(new Float32Array(s),3));let p=new Float32Array(s.length),m=new J;for(let e=0;e<s.length;e+=3)m.set(s[e],s[e+1],s[e+2]).sub(up).normalize(),p.set([m.x,m.y,m.z],e);return f.setAttribute(`normal`,new Re(p,3)),ic(f,o,{}).scale(e.R,e.R,e.R).translate(0,e.headY,0)}function mp(e,t){let{R:n,headY:r}=t,i=1.075,a=e=>.963+.405*(1-Math.cos(e))/2,o=[fp(t,i,a,Df,Of)],s=[];for(let e=0;e<=28;e++)s.push([.36*Math.cos(Math.PI*e/28),.115+.19*Math.sin(Math.PI*e/28)]);for(let e=1;e<8;e++)s.push([-.36+.72*e/8,.115]);let c=[pp(t,i*1.004,a,Math.PI,s,[0,.19],e.fur)],l=ap(.02,0);o.push(Q.sphere(.075*n,Of,{at:[0,r+(.1+(l.y-.1)*i+.02)*n,-.02*n],scale:[1,.55,1]},20));let u=[];for(let e=0;e<=48;e++){let t=Math.PI*(e/48-.5),n=.87*Math.sin(t),r=dp(i,a(n),.98,n),o=[];for(let e=0;e<24;e++){let n=Math.PI*e/12,i=(1+Math.cos(n))/2,a=Math.cos(t)*i;o.push(new J(r.x*(1+.15*a),r.y-(.115+.16*Math.sin(t)**2)*a+.047*Math.sin(n)*Math.cos(t),r.z-.05+.55*a))}u.push(o)}return o.push(Mf(u,()=>`#569BDB`).scale(n,n,n).translate(0,r,0)),{outlined:o,plain:c}}var hp={k:1.085,front:.77,back:1.08,brim:.52,thick:.05,ribbon:.16};function gp(t,n,r,i){let{k:a,front:o,back:s,brim:c,thick:l,ribbon:u}=hp,d=e=>o+(s-o)*(1-Math.cos(e))/2,f=e=>e/96*Math.PI*2,p=[];for(let e=1;e<=22;e++)p.push([e/22,0]);let m=p.length;for(let e=0;e<=6;e++)p.push([1,e/6]);let h=p.map(([e,t])=>{let n=[];for(let r=0;r<96;r++){let i=d(f(r));n.push(dp(a,i,((i-u)*e+u*t)/i,f(r)))}return n});h.push(h[h.length-1].map(e=>new J(e.x*.9,e.y-.015,e.z*.9)));let g=[Mf(h,(e,t)=>t>=m&&t<p.length?r:n)],_=[];for(let e=0;e<96;e++)_.push(dp(a,d(f(e)),1,f(e)));let v=_.reduce((e,t)=>e.add(t),new J).multiplyScalar(1/96),y=new J().subVectors(_[0],_[48]),b=new J(0,y.z,-y.y).normalize(),x=_.map(e=>{let t=new J().subVectors(e,v),n=t.dot(b);return t.addScaledVector(b,-n),{out:t.clone().normalize(),r:t.length(),h:n}}),S=e=>-.2*e+.12*e**4,C=[];C.push([-.1,0]);for(let e=0;e<=14;e++)C.push([e/14,0]);for(let e=1;e<8;e++){let t=Math.PI*e/8;C.push([1+Math.sin(t)*l/2/c,-(1-Math.cos(t))*l/2])}for(let e=14;e>=0;e--)C.push([e/14,-l]);C.push([-.25,-l]);let w=C.map(([t,n])=>x.map(r=>new J().copy(v).addScaledVector(r.out,r.r+c*t).addScaledVector(b,r.h*(1-e(0,.45,t))+S(Math.max(0,t))+n)));g.push(Mf(w,()=>n));let E=[],D=.72,O=dp(a*1.012,d(D),.88,D),k=new J().subVectors(dp(a,d(D),.87,D),dp(.6,d(D),.87,D)).normalize(),A=new J().crossVectors(new J(0,1,0),k).normalize(),j=new J().crossVectors(k,A),M=new T().makeBasis(A,j,k).setPosition(O);if(i){for(let e of[-1,1]){let t=$(r,24,t=>{let n=(t.x+1)/2;t.set(e*(.02+.27*n),t.y*.15*(.4+.8*n),t.z*.07*(.6+.5*n)+.035)});g.push(t.rotateZ(e*.28).applyMatrix4(M))}g.push($(r,24,e=>e.set(e.x*.075,e.y*.088,e.z*.07+.045)).applyMatrix4(M))}else{for(let e=0;e<5;e++){let t=e/5*Math.PI*2+Math.PI/2;g.push($(`#FFFFFF`,20,e=>e.set(e.x*.075+Math.cos(t)*.085,e.y*.075+Math.sin(t)*.085,e.z*.03+.012)).applyMatrix4(M))}E.push($(`#FFC83D`,20,e=>e.set(e.x*.058,e.y*.058,e.z*.035+.03)).applyMatrix4(M))}for(let e of[...g,...E])e.scale(t.R,t.R,t.R).translate(0,t.headY,0);return{outlined:g,plain:E}}function _p(e,t,n=new J){return e<=Math.PI/2?ap(e,t,n):op(Math.PI/2-e,t,[1,1,1],n)}var vp=jf([[0,.7],[.14,.76],[.5,.92],[.9,1.05],[1.2,1.14],[1.42,1.11],[1.6,1.07],[1.8,1.13],[2,1.36],[2.3,1.66],[2.7,1.82],[Math.PI,1.86]]),yp=.52,bp=new J(0,Math.cos(yp),-Math.sin(yp)),xp=new J(0,Math.sin(yp),Math.cos(yp));function Sp(t,n){let{R:r,headY:i}=t,a=new Y(kf(n,`#B5A3CC`,.32)),o=new Y(n),s=new J,c=t=>{s.copy(t).sub(up).normalize();let n=Math.acos(Math.max(-1,Math.min(1,s.dot(bp)))),r=Math.atan2(s.x,s.dot(xp));return(.4*Math.cos(6*r+Math.PI)+.35*Math.cos(11*r+1.3)+.25*Math.cos(17*r+.5)-(s.z>0?1.1*Math.exp(-((r/.07)**2)):0))*e(.3,.75,n)},l=[],u=[];for(let t=1;t<=35;t++){let n=[],r=[],i=Math.min(t,34)/34;for(let a=0;a<150;a++){let o=a/150*Math.PI*2,s=_p(vp(Math.abs(Math.atan2(Math.sin(o),Math.cos(o))))*i,o),l=c(s),u=t>34?.992:1.014+.034*e(1,.55,i)+.008*l*e(1,.85,i);n.push(s.sub(up).multiplyScalar(u).add(up)),r.push(l)}l.push(n),u.push(r)}let d=new Y,f=Mf(l,(t,n,r)=>d.copy(a).lerp(o,e(-1,0,u[n][r]))).scale(r,r,r).translate(0,i,0),p=new J(0,.1,-.02).addScaledVector(bp,.99),m=$(n,36,e=>{let t=Math.atan2(e.x,e.z),n=Math.acos(Math.max(-1,Math.min(1,e.y)));e.multiplyScalar(1+.024*Math.sin(n)*Math.cos(2*t+6*n)),e.y*=.96},{at:[p.x*r,i+p.y*r,p.z*r],rot:[-.52,0,0],scale:[.35*r,.35*r,.35*r]}),h=1.2,g=new J(-Math.sin(h),Math.cos(h),0),_=p.clone().addScaledVector(bp,.08),v=_.clone().addScaledVector(g,.5);return{outlined:[f,m,Q.capsule(.032*r,.86*r,`#FF6FAE`,{at:[_.x*r,i+_.y*r,_.z*r],rot:[0,0,h]})],plain:[Q.sphere(.085*r,`#FF9CC8`,{at:[v.x*r,i+v.y*r,v.z*r]},20)]}}function Cp(e,t,n,r){let{R:i,headY:a}=e,o=.25,s=.021,c=e=>e.scale(i,i,i).translate(0,a,0),l=[],u=Math.atan((sp(n-.05,r)-sp(n+.05,r))/.1)*.8,d=sp(n,r)+.05;for(let e of[-1,1]){let i=Array.from({length:56},(t,i)=>{let a=i/56*Math.PI*2,c=o*Math.cos(a),l=n+c*Math.cos(u),f=r+o*Math.sin(a);return new J(e*l,f,Math.max(d-c*Math.sin(u),sp(l,f)+s*1.3))});l.push(c(ic(new Le(new We(i,!0),72,s,10,!0),t,{},!0)));let a=new J(e*(n+o*Math.cos(u)),r+.02,d-o*Math.sin(u)),f=Math.atan2(Math.abs(a.x),a.z),p=[a];for(let t=1;t<=5;t++){let n=t/5,i=ap(Math.acos(r+.02+.05*n),e*(f+(1.5-f)*n));p.push(i.set(i.x*1.02,i.y,(i.z+.02)*1.02-.02))}l.push(c(ic(new Le(new We(p),20,s*.8,8,!1),t,{},!0)))}let f=n-o*Math.cos(u),p=new We([-1,0,1].map(e=>new J(e*f,r+.04+(e?0:.035),e?d+o*Math.sin(u):sp(0,r+.07)+.06)));return l.push(c(ic(new Le(p,12,s*.9,8,!1),t,{},!0))),l}function wp(e,t,n){e.tail&&e.tail.rotation.set(.6*t,Math.sin(n*2.1)*.09*(1-.6*t),0),t<.01||(e.armL.rotation.set(-1.2*t,0,.3*t),e.armR.rotation.z<.3&&e.armR.rotation.set(-1.2*t,0,-.3*t))}var Tp=`#3E4C8A`,Ep=`#4A5A9C`,Dp=`#2B3566`,Op=`#FFC83D`,kp=1.12;function Ap(e,t){let n=new T().makeTranslation(0,t+.56*e,-.01*e).multiply(new T().makeRotationX(-.12)),r=(t,n,r)=>[t*e,n*e,r*e],i=[Q.cyl(.67*e,.73*e,.44*e,Tp,{at:r(0,.22,0)},48),Q.cyl(.81*e,.69*e,.13*e,Ep,{at:r(0,.475,-.01)},48),Q.sphere(.8*e,Ep,{at:r(0,.53,-.01),scale:[1,.1,1]},48),$(Dp,56,t=>{let n=t.x*kp,r=Math.sqrt(Math.max(0,1-t.x*t.x)),i=r>1e-4?(t.z/r+1)/2:0,a=.39*r**1.15,o=.62+(.08+a)*i,s=.032*Math.sign(t.y)*Math.min(1,Math.abs(t.y)*1.5)**.6,c=.205-.66*a*i**1.25+s;t.set(Math.sin(n)*o*e,c*e,Math.cos(n)*o*e)}),Q.sphere(.11*e,Op,{at:r(0,.335,.69),scale:[1,1,.5]},24)];for(let e of i)e.applyMatrix4(n);return i}var jp={R:.235,headY:.24,eyeX:.51,eyeYaw:.36,eyeY:.155,eyeSize:.28,shoulder:[.096,.432,0],tail:[0,.2,-.085]},Mp=`#B8475F`,Np=`#FF8FA8`,Pp=`#7C2B4C`,Fp=`#3A2233`,Ip=e=>Math.max(0,Math.min(1,e)),Lp=(e,t,n)=>{let r=Ip((n-e)/(t-e));return r*r*(3-2*r)};function Rp(e){let t=e.length,n=e.map((n,r)=>{let i=e[Math.max(0,r-1)],a=e[Math.min(t-1,r+1)];return(a[1]-i[1])/(a[0]-i[0])});return r=>{if(r<=e[0][0])return e[0][1];if(r>=e[t-1][0])return e[t-1][1];let i=0;for(;r>e[i+1][0];)i++;let a=e[i+1][0]-e[i][0],o=(r-e[i][0])/a,s=o*o,c=s*o;return(2*c-3*s+1)*e[i][1]+(c-2*s+o)*a*n[i]+(-2*c+3*s)*e[i+1][1]+(c-s)*a*n[i+1]}}var zp=(e,t,n)=>Math.sqrt(Math.max(0,1-Ip((e-t)/(n-t))**2));function Bp(e){let t=e;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}var Vp=e=>{let t=new Y(e);return(e,n,r,i)=>void i.copy(t)};function Hp(e,t,n,r){let i=(t+1)*n,a=new Float32Array((i+2)*3),o=new Float32Array((i+2)*3),s=new J,c=new Y,l=[new J,new J];for(let i=0;i<=t;i++)for(let u=0;u<n;u++){e(i/t,u/n,s);let d=(i*n+u)*3;a[d]=s.x,a[d+1]=s.y,a[d+2]=s.z,r(i/t,u/n,s,c),o[d]=c.r,o[d+1]=c.g,o[d+2]=c.b,i===0&&l[0].addScaledVector(s,1/n),i===t&&l[1].addScaledVector(s,1/n)}l.forEach((e,t)=>{a.set([e.x,e.y,e.z],(i+t)*3),r(t,0,e,c),o.set([c.r,c.g,c.b],(i+t)*3)});let u=[];for(let e=0;e<t;e++)for(let t=0;t<n;t++){let r=e*n+t,i=e*n+(t+1)%n,a=(e+1)*n+(t+1)%n,o=(e+1)*n+t;u.push(r,i,a,r,a,o)}let d=t*n;for(let e=0;e<n;e++)u.push(i,(e+1)%n,e),u.push(i+1,d+e,d+(e+1)%n);let f=0,p=new J,m=new J,h=new J;for(let e=0;e<u.length;e+=3)p.fromArray(a,u[e]*3),m.fromArray(a,u[e+1]*3),h.fromArray(a,u[e+2]*3),f+=p.dot(m.cross(h));if(f<0)for(let e=0;e<u.length;e+=3)[u[e+1],u[e+2]]=[u[e+2],u[e+1]];let g=new He;return g.setAttribute(`position`,new Re(a,3)),g.setIndex(u),g.computeVertexNormals(),g.setAttribute(`color`,new Re(o,3)),g}function Up(e,t,n){let r=.002,i=e(t,n,new J),a=e(Math.min(1,t+r),n,new J).sub(e(Math.max(0,t-r),n,new J)).multiplyScalar(1/(Math.min(1,t+r)-Math.max(0,t-r))),o=e(t,n+r,new J).sub(e(t,n-r,new J)).multiplyScalar(.5/r),s=new J().crossVectors(a,o).normalize(),c=e(t,n+.5,new J).add(i).multiplyScalar(.5);return s.dot(c.sub(i))>0&&s.negate(),{p:i,n:s,du:a,dv:o}}function Wp(e,t,n,r,i,a,o=1,s=0,c=14,l=1){let{p:u,n:d,du:f,dv:p}=Up(e,t,n),m=f.clone().normalize(),h=new J().crossVectors(d,m).normalize(),g=f.dot(f),_=f.dot(p),v=p.dot(p),y=Math.max(1e-12,g*v-_*_),b=new J,x=[u.x+d.x*a,u.y+d.y*a,u.z+d.z*a],S=new J;for(let i=1;i<=l;i++)for(let u=0;u<c;u++){let C=u/c*Math.PI*2,w=Math.cos(C)*r*o*i/l,T=Math.sin(C)*r*i/l,E=w*Math.cos(s)-T*Math.sin(s),D=w*Math.sin(s)+T*Math.cos(s);b.copy(m).multiplyScalar(E).addScaledVector(h,D);let O=f.dot(b),k=p.dot(b);e(Ip(t+(v*O-_*k)/y),n+(g*k-_*O)/y,S),x.push(S.x+d.x*a,S.y+d.y*a,S.z+d.z*a)}let C=[],w=new J().fromArray(x,3).sub(u),T=new J().fromArray(x,6).sub(u),E=w.cross(T).dot(d)>0,D=(e,t,n)=>E?C.push(e,t,n):C.push(e,n,t),O=(e,t)=>1+(e-1)*c+t%c;for(let e=0;e<c;e++){D(0,O(1,e),O(1,e+1));for(let t=1;t<l;t++)D(O(t,e),O(t+1,e),O(t+1,e+1)),D(O(t,e),O(t+1,e+1),O(t,e+1))}let k=new He;k.setAttribute(`position`,new Re(new Float32Array(x),3)),k.setIndex(C),k.computeVertexNormals();let A=x.length/3,j=new Float32Array(A*3),M=new Y(i);for(let e=0;e<A;e++)j.set([M.r,M.g,M.b],e*3);return k.setAttribute(`color`,new Re(j,3)),k}var Gp=.84;function Kp(e,t,n){let r=new J,i=new J;return(a,o,s)=>{if(a<=Gp)return e(a/Gp,o,s);let c=(a-Gp)/.16000000000000003;return e(1,o,r),t(1-n*c,o,i),s.copy(r).lerp(i,c*(2-c))}}var qp=e=>{let t=new Y(e),n=new Y(Zp(e,Fp,.34));return(e,r,i,a)=>void a.copy(t).lerp(n,Lp(Gp,.9099999999999999,e))},Jp=new J(1,0,0);function Yp(e,t){let n=[],r=new J,i=new J,a=(t,n)=>n.copy(e(Math.min(1,t+.01),r).sub(e(Math.max(0,t-.01),i)).normalize()),o=new J;for(let e=0;e<=160;e++){a(e/160,o);let t=e?n[e-1].clone():new J().crossVectors(o,Jp);n.push(t.addScaledVector(o,-t.dot(o)).normalize())}let s=new J,c=new J,l=new J;return(r,i,u)=>{let d=Ip(r);e(d,s),a(d,o);let f=d*160,p=Math.min(159,Math.floor(f));c.copy(n[p]).lerp(n[p+1],f-p),c.addScaledVector(o,-c.dot(o)).normalize(),l.crossVectors(c,o);let[m,h]=t(d,i*Math.PI*2);return u.copy(s).addScaledVector(l,m).addScaledVector(c,h)}}var Xp=(e,t=1)=>{let n=new We(e.map(e=>new J(e[0]*t,e[1]*t,e[2]*t)));return(e,t)=>n.getPointAt(Ip(e),t)},Zp=(e,t,n)=>`#`+new Y(e).lerp(new Y(t),n).getHexString();function Qp(e,t,n,r,i,a,o){let s=new T().lookAt(new J,r,Math.abs(r.y)>.9?new J(0,0,1):new J(0,1,0)),c=$(e,18,e=>{let t=(1-e.z)/2,n=.82+.3*Math.sin(t*Math.PI*.9);e.set(e.x*a*n,e.y*a*.86*n,-t*i)});o.push(c.applyMatrix4(s).translate(n.x,n.y,n.z));let l=$(t,18,e=>{let t=(1-e.z)/2,n=1-.45*t*t;e.set(e.x*a*.74*n,(e.y*.7-.12*t)*a*n,-(t*.95-.3)*a*1.5)}),u=n.clone().addScaledVector(r,i*.93);o.push(l.applyMatrix4(s).translate(u.x,u.y,u.z))}var $p=.13,em=.56,tm=Rp([[.13,.09],[.17,.104],[.215,.11],[.29,.098],[.35,.1],[.4,.108],[.432,.108],[.47,.098],[.5,.087],[.535,.066],[.56,.05]]),nm=Rp([[.105,0],[.22,.004],[.35,.004],[.5,-.004]]),rm=[-1,1].map(e=>new J(e*jp.shoulder[0],jp.shoulder[1],jp.shoulder[2])),im=Rp([[.105,1.2],[.2,.98],[.35,.84],[.5,.86]]),am=e=>$p+.43000000000000005*(1-Math.cos(e*Math.PI/2)),om=(e,t=()=>1)=>(n,r,i)=>{let a=am(n),o=r*Math.PI*2,s=tm(a)*zp(a,.20500000000000002,.12990000000000002)*zp(a,.53,em)*t(a),c=Math.cos(o);return i.set(Math.sin(o)*s*e,a*e,(c*s*(c>0?1.06:1)+nm(a))*e)},sm=e=>Math.abs((e+.5)%1-.5)*Math.PI*2;function cm(e,t,n=()=>1,r=()=>1){let i=Xp([[t*.062,.215,0],[t*.068,.13,.004],[t*.073,.072,.01],[t*.077,.042,.032],[t*.084,.03,.066],[t*.094,.027,.106]],e),a=Rp([[0,.06],[.35,.054],[.6,.046],[.8,.049],[1,.047]]),o=Rp([[0,.078],[.35,.062],[.6,.046],[.8,.032],[1,.025]]);return Yp(i,(t,i)=>{let s=zp(t,.86,1)*zp(t,.24,0)*n(t)*r(t,i),c=Math.sin(i);return[Math.cos(i)*a(t)*s*e,c*o(t)*s*(c<0&&t>.6?.86:1)*e]})}var lm=.517,um=Rp([[.19,.129],[.226,.1265],[.27,.121],[.33,.117],[.39,.1185],[.432,.1195],[.468,.108],[.5,.092],[.517,.058]]),dm=(e,t,n)=>(r,i,a)=>{let o=i*Math.PI*2,s=Math.cos(o),c=t+(t>.21?.042*Lp(-.45,-1,s):0),l=lm+(c-lm)*r**.82,u=Lp(.4,c,l),d=1+.024*u*(.6*Math.cos(5*o+.5)+.4*Math.cos(3*o-1.1)),f=um(l)*d*(1-(1-n)*Lp(.46,.38,l));return a.set(Math.sin(o)*f*e,(l+.0045*u*Math.cos(2*o+.4))*e,(s*f*(s>0?1.06:1)+nm(l)+.003*u)*e)},fm=.47;function pm(e,t,n){let r=cm(e,t,()=>1,(e,r)=>.88+(1.2+(.2+.1*(.5+.5*Math.cos(r)*t))*Lp(.08,fm,e)+.02*Math.cos(4*r+t)-.88)*n);return(e,t,n)=>r(e*fm,t,n)}function mm(e){let t=e.height,n=[],r=[],i=new Y(e.fur),a=new Y(e.light),o=Zp(e.dark,Fp,.7),s=Zp(e.dark,e.fur,.42),c=om(t);n.push(Hp(c,44,60,(e,t,n,r)=>{r.copy(i).lerp(a,Lp(.1,-.06,sm(t)-im(am(e))))}));let l=Bp(11),u=[],d=new J;for(let n=0;n<400&&u.length<50;n++){let n=.3+l()*.56,i=.5+(l()-.5)*.62,a=c(n,i,new J);rm.some(e=>a.distanceTo(d.copy(e).multiplyScalar(t))<.07*t)||u.some(e=>e.distanceTo(a)<.03*t)||(u.push(a),r.push(Wp(c,n,i,(.0045+l()*.0035)*t,e.dark,.0012*t,1+l()*.25,l()*Math.PI)))}for(let i of[-1,1]){let a=cm(t,i);n.push(Hp(a,30,30,Vp(e.fur)));for(let[n,o]of[[.34,.05],[.44,.93],[.52,.12]])r.push(Wp(a,n,i>0?o:.5-o,.0058*t,e.dark,.0012*t,1.15,n*9));for(let[e,n]of[[.37,.985],[.47,.035]])r.push(Wp(a,e,i>0?n:.5-n,.0115*t,s,.001*t,1.15,e*5,18,2));for(let r of[-1,0,1]){let a=i*.24+r*.5,s=new J(Math.sin(a),-.04,Math.cos(a)).normalize();Qp(e.fur,o,new J((i*.087+r*.018)*t,.027*t,(.082-Math.abs(r)*.008)*t),s,.055*t,.023*t,n)}}let f=e.outfit;if(f){let e=f.kind===`dress`;if(n.push(Hp(Kp(dm(t,e?.2:.226,1),dm(t,e?.2:.226,.85),.14),50,72,qp(f.color))),e&&n.push(Q.cyl(.118*t,.19*t,.15*t,f.color,{at:[0,.2*t,.008*t]},48)),f.shorts){n.push(Hp(om(t,e=>.9+.185*Lp(.285,.25,e)),70,60,Vp(f.shorts)));for(let e of[-1,1])n.push(Hp(Kp(pm(t,e,1),pm(t,e,0),.2),50,36,qp(f.shorts)))}let r=f.kind===`polo`||f.kind===`shirt`||f.kind===`blouse`;n.push(Q.torus(.0885*t,(r?.016:.0105)*t,f.kind===`blouse`?`#FFFFFF`:r?f.color:Zp(f.color,Fp,.13),{at:[0,(r?.497:.499)*t,-.002*t],rot:[Math.PI/2+(r?0:.13),0,0]}))}return{outlined:n,plain:r}}var hm=.35;function gm(e,t){let n=e.height,r=[],i=new T().makeRotationZ(t*hm),a=e=>r.push(e.applyMatrix4(i)),o=Xp([[0,.04,0],[0,0,0],[t*.001,-.06,0],[t*.003,-.115,.002],[t*.004,-.16,.005],[t*.004,-.196,.008]],n),s=Rp([[0,.044],[.17,.044],[.4,.04],[.64,.034],[.84,.032],[1,.028]]),c=Rp([[0,.044],[.17,.044],[.4,.04],[.64,.035],[.84,.041],[1,.036]]),l=((e=()=>1)=>Yp(o,(t,r)=>{let i=zp(t,.86,1)*zp(t,.17,0)*e(t);return[Math.cos(r)*s(t)*i*n,Math.sin(r)*c(t)*i*n]}))();a(Hp(l,26,28,Vp(e.fur)));let u=[];for(let[r,i]of[[.38,.02],[.52,.94],[.64,.06]])u.push(Wp(l,r,t>0?i:.5-i,.0055*n,e.dark,.0012*n,1.15,r*7));let d=Zp(e.dark,Fp,.7),f=[];for(let r of[-1,0,1]){let i=.12+r*.5;Qp(e.fur,d,new J(t*.004*n,-.176*n,(.007+r*.017)*n),new J(0,-Math.cos(i),Math.sin(i)),.042*n,.0175*n,f)}f.forEach(a);let p=e.outfit;if(p){let e=.44,t=t=>{let r=Yp(o,(r,i)=>{let a=(.8*s(r)+t*(.0235+.006*Lp(.12,e,r)+.0012*Math.cos(3*i)))*zp(r,.17,0)*n;return[Math.cos(i)*a,Math.sin(i)*a]});return(t,n,i)=>r(t*e,n,i)};a(Hp(Kp(t(1),t(0),.22),50,32,qp(p.color)))}return{outlined:r,plain:u.map(e=>e.applyMatrix4(i))}}function _m(e){let t=e.height,n=Xp([[0,.21,-.06],[-.02,.16,-.19],[-.075,.13,-.29],[-.15,.15,-.36],[-.21,.23,-.37],[-.25,.28,-.34],[-.28,.25,-.31]],t),r=Rp([[0,.066],[.35,.058],[.65,.045],[.9,.025],[1,.014]]);return Hp(Yp(n,(e,n)=>{let i=r(e)*zp(e,.96,1)*t;return[Math.cos(n)*i,Math.sin(n)*i]}),48,24,Vp(e.fur))}function vm(e,t){let{H:n,R:r,headY:i}=t,a=t.eyeX/r,o=t.eyeY/r,s=new Y(e.fur),c=new Y(e.light),l=new Y(Mp),u=.55,d=Rp([[-1,1.01],[-.3,1.06],[.23,1.09],[.55,1.02],[.8,.88],[1.05,.73],[1.3,.61],[1.55,.47],[1.75,.38]]),f=Rp([[-1,.94],[-.15,.97],[.25,.94],[.5,.86],[.75,.71],[1,.46],[1.3,.13],[1.55,.07],[1.75,.04]]),p=Rp([[-1,-.76],[0,-.85],[.5,-.85],[1,-.75],[1.75,-.55]]),m=Rp([[-1,-.1],[.1,-.2],[.48,-.24],[.71,-.21],[.97,-.295],[1.16,-.32],[1.45,-.29],[1.75,-.255]]),h=e=>e>=u?m(e):m(u)-.26*(u-e),g=e=>zp(e,-.030000000000000027,-1)*zp(e,1.41,1.75),_=e=>-1+2.75*(.5-.5*Math.cos(Math.PI*e)),v=e=>Math.acos(1-2*(e- -1)/2.75)/Math.PI,y=Math.sin(jp.eyeYaw),b=Math.cos(jp.eyeYaw);function x(e){if(e.z<=.3)return;let t=Math.abs(e.x)-a,n=e.z-1.005,r=Math.hypot(t*b-n*y,e.y-o),i=.52,s=Math.min(r,.36),c=Math.sqrt(i**2-s**2),l=.019*Math.exp(-((r/.215)**2))+c-i-(r-s)*s/c-(t*y+n*b),u=.12,d=Lp(.3,.56,e.z)*Lp(.56,.35,r)*Lp(0,.24,Math.abs(e.x))*(Math.max(0,l)+Math.max(0,u-Math.abs(l))**2/(4*u));e.x+=Math.sign(e.x)*y*d,e.z+=b*d}let S=e=>.87*e-Math.max(0,e-.84)*.34,C=e=>e.set(e.x*r,i+e.y*r,e.z*r),w=e=>Math.sign(e)*Math.abs(e)**.9,T=e=>Math.min(.17,.36*(f(e)-m(e))),E=.12,D=new Y(Pp),O=(e,t)=>t.copy(l).lerp(D,Lp(1.5,.7,e)),k=new Y,A=(e,t,n)=>{let r=_(e),i=t*Math.PI*2,a=Math.cos(i),o=Math.sin(i),s=g(r),c=m(r),l;if(o>=0)l=c+(f(r)-c)*s*o**.9;else{let e=1-Lp(.45000000000000007,.53,r);l=c-(c-p(r))*s*e*(-o)**1.04+(1-e)*T(r)*s*-o}return n.set(d(r)*s*w(a),l,S(r)),o>=0&&(n.x*=1-.06*Lp(-.2,.62,l),x(n)),C(n)},j=-.2,M=1.009,N=e=>j+1.9*(.5-.5*Math.cos(Math.PI*e)),P=(e,t,n)=>{let r=N(e),i=t*Math.PI*2,a=Math.cos(i),o=Math.sin(i),s=g(r+.05)*zp(r,.35000000000000003,j),c=m(r)+.004,l=o<0?c-(m(r)-p(r))*M*s*(-o)**1.04:c-E*s*o,u=M-.03399999999999992*Lp(.5700000000000001,.8500000000000001,r);return C(n.set((u+(M-u)*Ip(-o*3))*d(r)*s*w(a),l,S(r)))},ee=[],F=[];ee.push(Hp(A,90,80,(e,t,n,a)=>{let o=_(e),l=Math.sin(t*Math.PI*2),u=(n.y-i)/r;a.copy(s),l<-1e-6&&(a.lerp(c,Lp(-.6,-.25,o)*Lp(.09,-.09,u-h(o))),a.lerp(O(o,k),Lp(.55,.85,Lp(.25000000000000006,.5700000000000001,o))*Lp(.25,.4,-l)))}));let I=Xp([[0,-.085*n,.004*n],[0,-.01*n,.001*n],[0,.06*n,-.018*n],[0,i-.45*r,-.26*r]]),L=Rp([[-.085,.086],[-.03,.081],[0,.074],[.035,.068],[.07,.07],[.13,.09]]),te=new J,ne=Yp(I,(e,t)=>{let r=L(I(e,te).y/n)*n;return[Math.cos(t)*r,Math.sin(t)*r*.96]});ee.push(Hp(ne,16,40,(e,t,r,i)=>{I(e,te);let a=Math.atan2(Math.abs(r.x),r.z-te.z);i.copy(s).lerp(c,Lp(.1,-.06,a-(.86+.62*Lp(0,.075*n,r.y))))}));for(let[t,n,i]of[[1.2,0,.05],[.84,0,.062],[.46,0,.08],[.02,0,.07],[-.5,0,.075],[.5,.082,.058],[.22,.106,.072],[-.12,.17,.085],[-.47,.085,.065],[.3,.045,.05],[.28,.19,.06],[-.3,.225,.07],[.02,.215,.058],[-.72,.18,.06]])for(let a of n?[-1,1]:[0])F.push(Wp(A,v(t),.25+a*n,i*r,e.ear??e.light,.005*r,1,0,20,2));let re=Zp(e.fur,Fp,.72);for(let e of[-1,1])F.push(Wp(A,v(1.68),.25+e*.1,.03*r,re,.007*r,1.4,.3*e));let ie=.34,ae=[];for(let e=0;e<=80;e++){let t=e/80*2-1,n=Math.abs(t),i=n<ie?1.41+.34*Math.cos(Math.max(.04,n/ie*(Math.PI/2))):1.41-.8199999999999998*((n-ie)/.6599999999999999),a=.003+.003*Lp(.6900000000000001,.5900000000000001,i);ae.push({p:A(v(i),t<0?.5-a:a,new J),r:.017*r*Math.sqrt(1-n**6)})}let R=new J,oe=new J,z=new J,se=new J(0,1,0),B=Hp((e,t,n)=>{let i=Math.round(e*80),a=ae[i];R.copy(ae[Math.min(80,i+1)].p).sub(ae[Math.max(0,i-1)].p).normalize(),z.crossVectors(R,se).normalize(),z.x*a.p.x+z.z*Math.max(0,a.p.z-S(1.41)*r)<0&&z.negate(),oe.crossVectors(R,z).normalize();let o=t*Math.PI*2;return n.copy(a.p).addScaledVector(z,(.2+Math.cos(o)*.6)*a.r).addScaledVector(oe,Math.sin(o)*a.r)},80,8,Vp(Zp(e.fur,Fp,.78))),ce=[Hp(P,50,64,(e,t,n,a)=>{let o=N(e);a.copy(s).lerp(c,Math.max(Lp(.47000000000000003,.5900000000000001,o),Lp(.09,-.09,(n.y-i)/r-h(o)))),a.lerp(O(o,k),Lp(.12,.3,Math.sin(t*Math.PI*2)))})],le=.78,ue=[0,i+(m(le)-E*.72)*r,S(le)*r],V=[$(Np,28,e=>{let t=(e.z+1)/2,n=.29*(.55+.45*Math.sin(Math.PI*Math.min(1,.18+t*.9))**.7)*(t>.7?Math.sqrt(Math.max(0,1-((t-.7)/.3)**2.4)):1),i=e.y>0?.3*Math.exp(-((e.x/.3)**2))*Math.sin(Math.PI*Math.min(1,t*1.15)):0;e.set(e.x*n*r,(e.y*(1-i)*.062+.03*t*t)*r,(S(le+t*.66)-S(le))*r)},{at:ue})],H=[0,i+m(.4)*r,S(.4)*r],de=e.open?{rest:[0,.1],talk:[0,.34]}:{rest:[0,0],talk:[0,.44]};return{outlined:ee,plain:F,top:[],topPlain:[B],jaw:ce,jawPlain:[],tongue:V,tongueAt:ue,hinge:H,swing:de,mouth:[0,i+m(1.65)*r,S(1.67)*r]}}function ym(e,t){let n=new ct;e.parent.add(n),n.add(e);let r=new te,i=new J;return{group:n,set(e,a,o){n.rotation.set(e,a,o),n.position.copy(t).sub(i.copy(t).applyEuler(r.set(e,a,o)))}}}var bm=class{speed;bounce;x=0;v=0;constructor(e,t=.35){this.speed=e,this.bounce=t}to(e,t){let n=Math.max(1,Math.ceil(t/.008)),r=t/n,i=this.speed*this.speed,a=2*(1-this.bounce)*this.speed;for(let t=0;t<n;t++)this.v+=(i*(e-this.x)-a*this.v)*r,this.x+=this.v*r;return this.x}kick(e){this.v+=e}},xm=[{arms:[.14,.1,.85,.52],tilt:.07,turn:.06,lean:.05},{arms:[.6,.5,.6,.5],tilt:-.03,turn:0,lean:.07},{arms:[.85,.55,.16,.12],tilt:-.08,turn:-.07,lean:.04},{arms:[.4,.3,.5,.42],tilt:.09,turn:.03,lean:.03}];function Sm(e){let t=ym(e.head,e.head.position.clone()),n=ym(e.armL,e.armL.position.clone()),r=ym(e.armR,e.armR.position.clone()),i=e.tail?ym(e.tail,e.tail.position.clone()):null,a=ym(e.body,new J),o=e.jaw.position.z,s=new bm(34,.42),c=new bm(15,.5),l=new bm(22,.4),u=[new bm(11,.38),new bm(11,.38),new bm(11,.38),new bm(11,.38)],d=new bm(7,.3),f=new bm(7,.3),p=new bm(8,.3),m=new bm(17,.55),h=new bm(9,.6),g=0,_=0,v=1,y=1,b=-1,x=1,S=0,C=.5,w=0,T=0,E=!0,D={calm:0,update(O,k,A){let j=k>.06;if(!j&&E){e.open(0);return}T+=O;let M=1-.8*Math.min(1,Math.max(0,D.calm));if(y=j?0:y+O,j&&g<.12&&x>.25&&(b++,x=0,S=0),j?x+=O:y>.3&&(x=Math.max(x,.3)),g+=((j||y<.28?1:0)-g)*(1-Math.exp(-O*(j?9:3.2))),_+=(k-_)*(1-Math.exp(-O*7)),v+=O,w*=Math.exp(-O*5.5),k-_>.1&&v>.15){let e=Math.min(1,(k-_)*2.6);v=0,S++,w=Math.max(w,e),c.kick(1.5*e*M),m.kick(-.55*e*M);for(let t of[u[0],u[2]])t.kick(1.7*e*M);h.kick((S%2?1:-1)*2.4*e),x>1.7&&e>.55&&(b++,x=.3)}C+=j?(A-C)*(1-Math.exp(-O*16)):(.5-C)*(1-Math.exp(-O*6));let N=Math.max(0,C-.5)*2,P=Math.max(0,.5-C)*2,ee=s.to(j?Math.min(1.1,k**.62*(1-.3*N)*1.08):0,O);e.open(Math.max(0,ee));let F=Math.min(1,Math.max(0,ee)*2.5);if(e.jaw.scale.set(1+(.03*N-.07*P)*F,1,1+.05*P*F),e.jaw.position.z=o+.03*e.R*P*F,e.tongue){let t=l.to(j?.1+.5*N*(1-.5*Math.max(0,ee))+.12*Math.sin(T*13)*F:0,O);e.tongue.rotation.x=-t,e.tongue.scale.z=1+.1*F*(1-N)}let I=xm[(b%xm.length+xm.length)%xm.length],L=g*M,te=c.to(-.1*Math.max(0,ee)*(.5+.5*M),O);if(t.set(te,f.to(I.turn*L,O),d.to(I.tilt*L,O)),e.eyes.scale.y*=1+.07*w*M,e.brow){let t=(.018*g+.05*w)*(.4+.6*M)*e.R;e.brow(0,t*(I.tilt<0?1.25:.85)),e.brow(1,t*(I.tilt>0?1.25:.85))}let ne=Math.sin(T*2.3)*.05*L,re=u[0].to(I.arms[0]*L,O),ie=u[1].to(I.arms[1]*L,O),ae=u[2].to(I.arms[2]*L,O),R=u[3].to(I.arms[3]*L,O);n.set(-re-ne,0,-ie),r.set(-ae+ne,0,R);let oe=m.to(0,O);a.set(p.to(I.lean*L,O),0,Math.sin(T*1.9)*.018*L),a.group.scale.set(1-oe*.5,1+oe,1-oe*.5),i&&i.set(0,h.to(Math.sin(T*5.1)*.16*L,O),0),E=!j&&g<.004&&Math.abs(ee)<.002&&Math.abs(oe)<.001&&re+ae<.004,E&&(g=0,e.open(0),e.jaw.scale.set(1,1,1),e.jaw.position.z=o,e.tongue&&(e.tongue.rotation.x=0,e.tongue.scale.z=1),t.set(0,0,0),n.set(0,0,0),r.set(0,0,0),a.set(0,0,0),a.group.scale.set(1,1,1),i?.set(0,0,0),e.brow?.(0,0),e.brow?.(1,0))}};return D}var Cm={R:.225,headY:.291,eyeX:.475,eyeY:.06,eyeSize:.27,glasses:1.62},wm=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)},Tm=(e,t,n)=>new Y(e).lerp(new Y(t),n),Em=(e,t)=>new Y(e).multiplyScalar(t);function Dm(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function Om(e,t,n,r){let i=new He;return i.setAttribute(`position`,new Re(new Float32Array(e),3)),i.setIndex(r),t?i.setAttribute(`normal`,new Re(new Float32Array(t),3)):i.computeVertexNormals(),i.setAttribute(`color`,new Re(new Float32Array(n),3)),i}var km=new J(0,0,1),Am=new J,jm=new J;function Mm(e,t,n,r,i={}){let a=[],o=[],s=[],c=i.loop?e-1:e;for(let l=0;l<=c;l++){s.push(a.length/3);let c=l===0&&i.start||l===e&&i.end?1:t;for(let e=0;e<c;e++){n(l,e,Am),a.push(Am.x,Am.y,Am.z);let t=r(l,e);o.push(t.r,t.g,t.b)}}let l=(n,r)=>{let a=i.loop?n%e:n,o=a===0&&i.start||a===e&&i.end;return s[a]+(o?0:r%t)},u=[];for(let n=0;n<e;n++)for(let e=0;e<t;e++){let t=l(n,e),r=l(n,e+1),i=l(n+1,e+1),a=l(n+1,e);t!==r&&r!==i&&t!==i&&u.push(t,r,i),t!==i&&i!==a&&t!==a&&u.push(t,i,a)}let d=Om(a,null,o,u),f=Math.max(1,Math.floor(e/2)),p=new J;for(let e=0;e<t;e++)p.add(Am.fromArray(a,l(f,e)*3));p.multiplyScalar(1/t);let m=l(f,0);if(Am.fromArray(a,m*3).sub(p),jm.fromBufferAttribute(d.attributes.normal,m),(i.facing??Am).dot(jm)<0){for(let e=0;e<u.length;e+=3)[u[e+1],u[e+2]]=[u[e+2],u[e+1]];d.setIndex(u),d.computeVertexNormals()}return d}var Nm=new J,Pm=new J,Fm=new J;function Im(e,t,n,r){return e.at(t+e.h,n,Nm).sub(e.at(t-e.h,n,Pm)),e.at(t,n+e.h,Pm).sub(e.at(t,n-e.h,Fm)),r.crossVectors(Nm,Pm).normalize(),e.at(t,n,Nm),r.dot(Pm.copy(Nm).sub(e.inside(Nm,Fm)))<0&&r.negate(),r}function Lm(e,t,n,r){let i=[];for(let a=0;a<e.length;a++){let o=e[a],s=e[(a+1)%e.length],c=o[0]*t+o[1]*n-r,l=s[0]*t+s[1]*n-r;if(c<=0&&i.push(o),c<0&&l>0||c>0&&l<0){let e=c/(c-l);i.push([o[0]+(s[0]-o[0])*e,o[1]+(s[1]-o[1])*e])}}return i}function Rm(e){let t=[];for(let n=0;n<e.length;n++){let r=e[n],i=e[(n+1)%e.length];t.push([r[0]*.75+i[0]*.25,r[1]*.75+i[1]*.25],[r[0]*.25+i[0]*.75,r[1]*.25+i[1]*.75])}return t}var zm=(e,t)=>Array.from({length:e},(n,r)=>[Math.cos(r/e*Math.PI*2)*t,Math.sin(r/e*Math.PI*2)*t]),Bm=class{pos=[];nor=[];col=[];idx=[];add(e,t,n,r,i,a=!1){let o=e[0].length,s=[...e.flat(),t],c=[];for(let t=0;t+1<e.length;t++)for(let e=0;e<o;e++){let n=t*o+e,r=t*o+(e+1)%o,i=(t+1)*o+(e+1)%o,a=(t+1)*o+e;c.push(n,r,i,n,i,a)}let l=(e.length-1)*o;for(let e=0;e<o;e++)c.push(l+e,l+(e+1)%o,s.length-1);if(Nm.subVectors(s[c[1]],s[c[0]]),Pm.subVectors(s[c[2]],s[c[0]]),Nm.cross(Pm).dot(i)<0)for(let e=0;e<c.length;e+=3)[c[e+1],c[e+2]]=[c[e+2],c[e+1]];let u;if(n)u=[...n.rings.flat(),n.middle];else{u=s.map(()=>new J);for(let e=0;e<c.length;e+=3){Nm.subVectors(s[c[e+1]],s[c[e]]),Pm.subVectors(s[c[e+2]],s[c[e]]),Nm.cross(Pm);for(let t=0;t<3;t++)u[c[e+t]].add(Nm)}for(let e of u)e.normalize()}let d=t=>Math.min(e.length,Math.floor(t/o));if(!a){let e=this.pos.length/3;s.forEach((e,t)=>{this.pos.push(e.x,e.y,e.z),this.nor.push(u[t].x,u[t].y,u[t].z);let n=r[d(t)];this.col.push(n.r,n.g,n.b)});for(let t of c)this.idx.push(e+t);return}let f=new Map;for(let e=0;e<c.length;e+=3){let t=Math.min(d(c[e]),d(c[e+1]),d(c[e+2]));for(let n=0;n<3;n++){let i=c[e+n],a=`${t}:${i}`,o=f.get(a);if(o===void 0){o=this.pos.length/3,f.set(a,o),this.pos.push(s[i].x,s[i].y,s[i].z),this.nor.push(u[i].x,u[i].y,u[i].z);let e=r[t];this.col.push(e.r,e.g,e.b)}this.idx.push(o)}}}get empty(){return this.idx.length===0}build(){return Om(this.pos,this.nor,this.col,this.idx)}};function Vm(e,t,n,r,i=1.28){let a=[],o=new J;for(let s=0;s<t;s++){let[t,s]=n();e.at(t,s,o);let c=r(o,t,s);c<=0||a.some(e=>e.p.distanceTo(o)<i*(e.r+c))||a.push({u:t,v:s,r:c,p:o.clone()})}return a}function Hm(e,t,n,r,i,a){let o=new J,s=new J,c=new J,l=new J,u=new J,d=new J,f=new J;t.forEach((p,m)=>{Im(e,p.u,p.v,o),l.copy(e.at(p.u+e.h,p.v,Nm)).sub(e.at(p.u-e.h,p.v,Pm)).multiplyScalar(1/(2*e.h)),u.copy(e.at(p.u,p.v+e.h,Nm)).sub(e.at(p.u,p.v-e.h,Pm)).multiplyScalar(1/(2*e.h)),s.copy(l).addScaledVector(o,-l.dot(o)).normalize(),c.crossVectors(o,s);let h=l.dot(s),g=u.dot(s),_=l.dot(c),v=u.dot(c),y=h*v-g*_;if(Math.abs(y)<1e-12)return;let b=(e,t)=>[(v*e-g*t)/y,(-_*e+h*t)/y],x=zm(11,p.r*1.12);for(let e of t){if(e===p||(d.subVectors(e.p,p.p),d.length()>2.4*(p.r+e.r)))continue;let t=d.dot(s),r=d.dot(c),i=Math.hypot(t,r);if(!(i<1e-9)&&(x=Lm(x,t/i,r/i,i*p.r/(p.r+e.r)-n/2),x.length<3))return}let S=0;for(let e=0;e<x.length;e++){let t=x[e],n=x[(e+1)%x.length];S+=t[0]*n[1]-n[0]*t[1]}if(S/2<.5*p.r*p.r)return;let C=[],w=[];for(let[t,n]of x){let[i,a]=b(t,n);for(let r=0;r<2;r++){d.subVectors(e.at(p.u+i,p.v+a,f),p.p);let r=b(t-d.dot(s),n-d.dot(c));i+=r[0],a+=r[1]}let o=Im(e,p.u+i,p.v+a,new J);C.push(e.at(p.u+i,p.v+a,new J).addScaledVector(o,r)),w.push(o)}a.add([C],p.p.clone().addScaledVector(o,r),{rings:[w],middle:o.clone()},[i(m),i(m)],o)})}function Um(e){let{x:t,y:n,z:r}=e,i=n>0?.84*(n+.45*n*(1-n)):.86*(n+.1*n*(1+n)),a=t*(.98+.1*Math.exp(-(((i+.2)/.6)**2))),o=r>0?.97*(r+.12*r*(1-r)):.92*r,s=Math.exp(-(((a/.6)**2+((i+.41)/.5)**2)**1.8))*wm(0,.7,r);return o+=.31*s,o-=.05*wm(-.6,-.8,i)*wm(.2,.7,r),Wm(e.set(a,i,o))}function Wm(e){if(e.z<=.3)return e;let t=Math.hypot(Math.abs(e.x)-.36,e.y-.09),n=Math.min(t,.32),r=Math.sqrt(.355**2-n**2),i=.036*Math.exp(-((t/.165)**2)),a=.835+r+i-(t-n)*n/r,o=.12,s=Math.max(0,o-Math.abs(a-e.z));return e.setZ(Math.max(e.z,a)+s**2/(4*o))}function Gm(e,t,n){let r=e*.9,i=t,a=(e,t,n)=>Um(n.set(e,t,1).normalize()),o=new J,s=new J,c=new J;for(let n=0;n<14;n++){a(r,i,o);let n=e-o.x,l=t-o.y;if(Math.abs(n)+Math.abs(l)<1e-5)break;let u=.001;a(r+u,i,s),a(r,i+u,c);let d=(s.x-o.x)/u,f=(c.x-o.x)/u,p=(s.y-o.y)/u,m=(c.y-o.y)/u,h=d*m-f*p;if(Math.abs(h)<1e-9)break;let g=(m*n-f*l)/h,_=(-p*n+d*l)/h,v=Math.min(1,.6/Math.max(1e-9,Math.hypot(g,_)));r=Math.max(-6,Math.min(6,r+g*v)),i=Math.max(-6,Math.min(6,i+_*v))}return a(r,i,n)}function Km(e,t){let n=e.height,r=Cm.R*n,i=Cm.headY*n,a=e.chub??1,o=new J;return{H:n,R:r,headY:i,shoulder:[.155*n*a,.47*n,0],eyeX:Cm.eyeX*r*t.spacing,eyeY:(Cm.eyeY+t.y)*r,eyeSize:Cm.eyeSize*r,lift:0,on:(e,t,n=0)=>(Gm(e/r,t/r,o),[e,i+t,o.z*r+n]),turnTo:e=>[0,Math.asin(Math.max(-1,Math.min(1,e/(1.35*r)))),0]}}function qm(e,t){return{h:.002,at:(n,r,i)=>{let a=n*n+r*r;return Um(i.set(2*n/(1+a),2*r/(1+a),(a-1)/(1+a))),i.set(i.x*e,t+i.y*e,i.z*e)},inside:(e,n)=>n.set(0,t,0)}}function Jm(e,t){let{H:n,R:r,headY:i}=t,a=e.chub??1,o=new Y(e.fur),s=[],c=[];s.push($(e.fur,64,e=>{e.z+=.5,Um(e.normalize()),e.set(e.x*r,i+e.y*r,e.z*r)}));let l=-.07*n,u=i-.45*r,d=[.05,.078].map(e=>e*n),f=[l,-.045*n,-.02*n,0];for(let e=.012*n;e<.128*n;e+=.0062*n)f.push(e);f.push(.15*n,.175*n,u);let p=1+(a-1)*.5,m=(e,t)=>{let r=e+.006*n*Math.cos(t);return d.reduce((e,t)=>Math.max(e,Math.exp(-(((r-t)/(.006*n))**2))),0)},h=Em(e.fur,.9);s.push(Mm(f.length-1,36,(t,i,a)=>{let o=f[t],s=(o-l)/(u-l),c=i/36*Math.PI*2,d=((.082+(e.outfit?.045:.075)*(1-s)**2)*p-.0028*m(o,c))*n;a.set(Math.sin(c)*d,o,Math.cos(c)*d*.96-(e.outfit?.02:.042)*n*(1-s)**1.5+.012*n*Math.sin(Math.PI*s)-.04*r*s)},(e,t)=>o.clone().lerp(h,m(f[e],t/36*Math.PI*2))));let g=Tm(e.fur,`#2F2A22`,.74),_=.55,v=e=>-.47+.15*(Math.abs(e)/_)**2.65-.012*Math.exp(-((e/.17)**2)),y=new J;c.push(eh(1,44,(e,t,n)=>{let a=(t/44*2-1)*_,o=.012+.008*Math.sqrt(Math.max(0,1-(Math.abs(a)/_)**4));Gm(a,v(a)+(e?-o:o),y);let s=1+.012/y.length();n.set(y.x*s*r,i+y.y*s*r,y.z*s*r)},g,km));for(let e of[-1,1])Gm(e*.07,-.12,y),c.push(Q.sphere(.024*r,g,{at:[y.x*r,i+y.y*r,y.z*r-.004*r],rot:[-.5,0,e*.3],scale:[.85,1.25,.5]},12));let b=!!e.hairdo||!!e.extras?.includes(`bun`),x=qm(r,i),S=Dm(7),C=Em(e.fur,.81),w=Vm(x,1350,()=>{let e=S()*1.75-1,t=S()*Math.PI*2,n=Math.sqrt(1-e*e);return[Math.cos(t)*n/(1-e),Math.sin(t)*n/(1-e)]},e=>{let t=e.x/r,n=(e.y-i)/r,a=e.z/r,o=.18+.39*wm(-.75,.25,a)-.1*Math.exp(-((t/.24)**2))*wm(0,.5,a),s=b?0:wm(0,.16,n-o),c=wm(0,-.26,a)*wm(.74,.94,Math.abs(t))*wm(-.38,-.12,n),l=Math.max(s,c);return l<.2?0:(.05+.034*l)*r*(.86+.28*S())}),T=new Bm,E=w.map(()=>C.clone().multiplyScalar(.95+.1*S()));return Hm(x,w,.02*r,.007*r,e=>E[e],T),T.empty||c.push(T.build()),Gm(0,-.52,y),{outlined:s,plain:c,mouth:[0,i+y.y*r,y.z*r+.02*r]}}var Ym=e=>{let t=e.chub??1;return[t,1,1+(t-1)*.8]},Xm={y:.34,half:.205,r:.15};function Zm(e){let t=Math.max(-1,Math.min(1,(e-Xm.y)/Xm.half));return Xm.r*(1-Math.abs(t)**2.5)**.4*(1-.12*wm(-.3,.8,t))}var Qm={a:.242,b:.236,y:.352,z:-.03,saddle:.055,depth:.3,rim:[.031,.025],plates:22};function $m(e){let t=e.height,n=e.chub??1,r=Ym(e),i=new Y(e.fur),a=e.light,o=e.ear??e.light,s=[],c=[],l={h:.001,at:(e,n,i)=>i.set(Math.sin(e)*Zm(n/t)*r[0]*t,n,Math.cos(e)*Zm(n/t)*r[2]*t),inside:(e,t)=>t.set(0,e.y,0)};s.push($(e.fur,40,e=>{let n=Xm.y+Xm.half*e.y,i=Math.hypot(e.x,e.z),a=i>1e-6?Zm(n)/i:0;e.set(e.x*a*r[0]*t,n*t,e.z*a*r[2]*t)}));let u=.508*t,d=.182*t,f=e=>1.02*(1-Math.abs((e-(u+d)/2)/((u-d)/2))**3)**.42,p=Tm(o,e.dark,.3),m=Tm(a,o,.42),h=Tm(a,o,.24),g=(e,t,n,i)=>{let a=d+(u-d)*t,o=e*f(a);return l.at(o,a,i),i.addScaledVector(Nm.set(Math.sin(o)/r[0],0,Math.cos(o)/r[2]).normalize(),n)};e.outfit||c.push(eh(12,18,(e,n,r)=>g(e/12*2-1,.004+n/18*.992,.0014*t,r),p,km));let _=new Bm,v=[0,.22,.5,.78,1],y=new J(0,0,1);for(let e=0;e+1<v.length;e++)for(let n of[-1,1]){let r=v[e]+.022,i=v[e+1]-.022,a=.5,o=(r+i)/2,s=Array.from({length:20},(e,t)=>{let n=t/20*Math.PI*2,s=e=>Math.sign(e)*Math.abs(e)**.42;return[a+s(Math.cos(n))*.9299999999999999/2,o+s(Math.sin(n))*(i-r)/2]}),c=[1,.78,.42].map(e=>s.map(([r,i])=>g(n*(a+(r-a)*e),o+(i-o)*e,(.0026+.003*(1-e**3))*t,new J)));_.add(c,g(n*a,o,.0056*t,new J),null,[m,m,h,h],y)}e.outfit||c.push(_.build());let b=.094*t*(1+(n-1)*.7),x=1+(n-1)*.6,S=e=>(.064+.026*Math.max(0,1-e/(.2*t))**1.5)*x*t,C=e=>(.004+.016*Math.max(0,1-e/(.2*t))**2)*t,w=.026*t,T=.004*t,E=[[.232*t,0],[.226*t,.03*t],[.212*t,.05*t]];for(let e of[.195,.165,.135,.105,.078,.054])E.push([e*t,S(e*t)]);for(let e=0;e<=5;e++){let t=e/5*(Math.PI/2);E.push([T+w*(1-Math.sin(t)),S(0)-w+w*Math.cos(t)])}E.push([T,0]);let D=Em(e.fur,.81),O=Dm(23);for(let e of[-1,1]){s.push(Mm(E.length-1,30,(n,r,i)=>{let[a,o]=E[n],s=r/30*Math.PI*2;i.set(e*b+Math.cos(s)*o,a,C(a)+Math.sin(s)*o*(1+.1*Math.max(0,1-a/(.2*t))**2))},()=>i,{start:!0,end:!0}));for(let n of[-1,0,1]){let r=Math.PI/2-e*.12+n*.62,i=S(0)-.004*t;c.push(Q.sphere(.0215*t*x,a,{at:[e*b+Math.cos(r)*i,T+.019*t,C(0)+Math.sin(r)*i*1.1],rot:[0,Math.PI/2-r,0],scale:[1,.86,.7]},12))}let n={h:.001,at:(n,r,i)=>i.set(e*b+Math.cos(n)*S(r),r,C(r)+Math.sin(n)*S(r)*(1+.1*Math.max(0,1-r/(.2*t))**2)),inside:(t,n)=>n.set(e*b,t.y,C(t.y))},r=e>0?Math.PI:0,o=Vm(n,170,()=>[O()*Math.PI*2,(.04+O()*.15)*t],(e,n,i)=>{let a=wm(.7,1.2,Math.abs(Math.atan2(Math.sin(n-r),Math.cos(n-r))))*wm(.04*t,.06*t,i)*wm(.19*t,.165*t,i);return a<.2?0:(.0105+.0075*a)*t*(.85+.3*O())}),l=o.map(()=>D.clone().multiplyScalar(.95+.1*O())),u=new Bm;Hm(n,o,.0042*t,.0016*t,e=>l[e],u),u.empty||c.push(u.build())}let k=Qm.a*n*t,A=Qm.b*t,j=Qm.depth*r[2]*t,M=e=>(Qm.z-Qm.saddle*e*e)*t,N={h:.001,at:(e,n,r)=>{let i=Math.min(1,e*e+n*n);return r.set(e*k,Qm.y*t+n*A,M(n)-j*Math.sqrt(1-i)*(1-.08*n))},inside:(e,n)=>n.set(0,Qm.y*t,Qm.z*t)},P=Em(e.dark,.66);s.push(Mm(13,48,(e,t,n)=>{let r=Math.sin(e/13*(Math.PI/2)),i=t/48*Math.PI*2;N.at(Math.cos(i)*r,Math.sin(i)*r,n)},()=>P,{start:!0}));let ee=Em(e.dark,.5);c.push(Mm(3,48,(e,n,r)=>{let i=e/3,a=n/48*Math.PI*2;r.set(Math.cos(a)*i*k,Qm.y*t+Math.sin(a)*i*A,M(Math.sin(a)*i)+.012*t*(1-i*i))},()=>ee,{start:!0,facing:km}));let F=[[0,.74],[0,.38],[0,0],[0,-.38],[0,-.74]];for(let e of[-1,1])F.push([e*.56,.55],[e*.64,.19],[e*.64,-.19],[e*.56,-.55]);let I=new Bm,L=[1,.84,.66,.46,.25],te=Tm(e.dark,o,.08),ne=Tm(e.dark,o,.62),re=new J;for(let e of F){let n=zm(40,.975);for(let t of F){if(t===e)continue;let r=t[0]-e[0],i=t[1]-e[1],a=Math.hypot(r,i);n=Lm(n,r/a,i/a,(e[0]*r+e[1]*i)/a+a/2-.028)}n=Rm(Rm(n));let r=[n.reduce((e,t)=>e+t[0],0)/n.length,n.reduce((e,t)=>e+t[1],0)/n.length],i=(e,n,r)=>N.at(e,n,new J).addScaledVector(Im(N,Math.max(-.97,Math.min(.97,e)),Math.max(-.97,Math.min(.97,n)),jm),(.0015+.0125*(1-r**2.4)*(1-.7*Math.min(1,e*e+n*n)**3))*t),a=L.map(e=>n.map(([t,n])=>i(r[0]+(t-r[0])*e,r[1]+(n-r[1])*e,e))),o=L.map((e,t)=>te.clone().lerp(ne,(t/(L.length-1))**1.2).multiplyScalar(t%2?.93:1.03));Im(N,r[0],r[1],re),I.add(a,i(r[0],r[1],0),null,[...o,o[o.length-1]],re,!0)}c.push(I.build());let ie=Qm.plates,ae=Tm(o,e.dark,.1),R=Tm(o,a,.3),oe=Tm(o,e.dark,.75),z=e=>{let t=e%6;return(Math.floor(e/6)+[0,.13,.32,.5,.68,.87][t])/ie},se=e=>[.66,.93,1,1,1,.93][e%6];return s.push(Mm(ie*6,9,(e,n,r)=>{let i=z(e)*Math.PI*2+Math.PI/2+Math.PI/ie,a=Math.cos(i),o=Math.sin(i),s=A*a,c=k*o,l=Math.hypot(s,c),u=n/9*Math.PI*2,d=se(e),f=Qm.rim[0]*t*d*Math.cos(u);r.set(a*k+s/l*f,Qm.y*t+o*A+c/l*f,M(o)+Qm.rim[1]*t*d*Math.sin(u))},(e,t)=>e%6==0?oe:t===0||t===1||t===8?R:ae,{loop:!0})),{outlined:s,plain:c}}function eh(e,t,n,r,i){let a=[],o=[],s=[],c=new J;for(let i=0;i<=t;i++)for(let t=0;t<=e;t++)n(t,i,c),a.push(c.x,c.y,c.z),o.push(r.r,r.g,r.b);for(let n=0;n<t;n++)for(let t=0;t<e;t++){let r=n*(e+1)+t,i=r+1,a=r+e+2,o=r+e+1;s.push(r,i,a,r,a,o)}let l=Om(a,null,o,s);if(Am.fromBufferAttribute(l.attributes.normal,Math.floor(a.length/6)).dot(i)<0){for(let e=0;e<s.length;e+=3)[s[e+1],s[e+2]]=[s[e+2],s[e+1]];l.setIndex(s),l.computeVertexNormals()}return l}function th(e,t){let n=e.height,r=new Y(e.fur),i=.05,a=-.27,o=Math.hypot(i,a),s=t*.27/o,c=i/o,l=(e,r)=>r.set(t*(.092*e-.046*e**3)*n,(.052+a*e)*n,.02*e*e*n),u=e=>{let t=e<.23?Math.sqrt(Math.max(0,1-(1-e/.23)**2)):e>.85?Math.sqrt(Math.max(0,1-((e-.85)/.15)**2)):1;return(.064+.006*Math.sin(Math.PI*Math.min(1,e/.6))-.026*e**1.7)*t*n},d=new J,f=(e,t,n)=>{l(e,d);let r=u(e);return n.set(d.x+s*Math.cos(t)*r*.96,d.y+c*Math.cos(t)*r*.96,d.z+Math.sin(t)*r)},p=e=>(1-Math.cos(e/18*Math.PI))/2,m=[Mm(18,26,(e,t,n)=>void f(p(e),t/26*Math.PI*2,n),()=>r,{start:!0,end:!0})],h=[];for(let r of[-1,1])f(.955,Math.PI/2-t*(.35+r*.62),d),h.push(Q.sphere(.0125*n,e.light,{at:[d.x,d.y-.004*n,d.z+.002*n],rot:[.3,0,t*.28],scale:[.9,1.35,.8]},12));let g={h:.001,at:(e,t,n)=>f(t,e,n),inside:(e,t)=>l(Math.max(0,Math.min(1,(e.y/n-.052)/a)),t)},_=Dm(t>0?41:59),v=Em(e.fur,.81),y=Vm(g,150,()=>[(_()*2-1)*1.9,.3+_()*.62],(e,t,r)=>{let i=wm(1.75,1.2,Math.abs(t))*wm(.3,.4,r)*wm(.93,.84,r);return i<.2?0:(.0105+.0075*i)*n*(.85+.3*_())}),b=y.map(()=>v.clone().multiplyScalar(.95+.1*_())),x=new Bm;return Hm(g,y,.0042*n,.0016*n,e=>b[e],x),x.empty||h.push(x.build()),{outlined:m,plain:h}}var nh=[0,.118,-.05];function rh(e,t){let n=e.height,r=new Y(e.fur);return Mm(10,24,(e,r,i)=>{let a=e/10,o=r/24*Math.PI*2,s=.046*n*(1-a**1.5)**.8*(a<.1?Math.sqrt(a/.1):1);i.set(t[0]+Math.cos(o)*s,t[1]-(.045*a+.03*a*a)*n+Math.sin(o)*s,t[2]-.175*a*n)},()=>r,{start:!0,end:!0})}var ih=`#2E2233`,ah=`#FF9DB8`,oh=`#7A2745`,sh=`#FF8FA8`,ch=`#FFF6E6`,lh=`#FFFFFF`,uh=`#7E88A0`,dh=(e,t,n,r,i)=>Q.cyl(e,t,n,r,i,20);function fh(e,t=ll($c(e),e.species)){if(e.species===`hen`)return $d(e,t);if(kc(e))return yu(e,t);if(e.species===`tortoise`&&e.sculpted)return Km(e,t);let n=e.height,r=e.species===`sea-otter`||e.species===`otter`,i=e.species===`penguin`,a=e.species===`pelican`,o=e.species===`hornbill`||e.species===`tern`,s=e.species===`gecko`&&!!e.sculpted,c=(a?kd.R:r?wf.R:s?jp.R:i?.27:e.species===`panda`||e.species===`elephant`||e.species===`bear`||e.species===`polarbear`||e.species===`beaver`||e.species===`moose`||e.species===`raccoon`?.26:o?.22:e.species===`puppy`||e.species===`tortoise`?.25:.24)*n,l=e.chub??1,u=a?kd.headY*n:r?wf.headY*n:s?jp.headY*n:i?.2*n:c*.92;return{H:n,R:c,headY:u,shoulder:e.species===`pony`?[.127*n*l,.452*n,0]:a?[kd.shoulder[0]*n,kd.shoulder[1]*n,kd.shoulder[2]*n]:s?[jp.shoulder[0]*n,jp.shoulder[1]*n,jp.shoulder[2]*n]:r?[wf.shoulder[0]*n*(1+(l-1)*.8),wf.shoulder[1]*n,wf.shoulder[2]*n]:i?[.3*n,.5*n,0]:e.species===`hornbill`?[ud[0]*n,ud[1]*n,ud[2]*n]:e.species===`tern`?[.15*n,.45*n,-.01*n]:[.155*n*l,.47*n,0],eyeX:(s?jp.eyeX:e.species===`hornbill`?.53:r?wf.eyeX:e.species===`gecko`?.47:e.species===`raccoon`?.46:.45)*c*t.spacing,eyeY:t.y*c+(s?jp.eyeY*c:e.species===`moose`?.18*c:r?wf.eyeY*c:e.species===`beaver`?.19*c:e.species===`gecko`?.2*c:e.species===`unicorn`||e.species===`pony`?.12*c:i?.02*c:a?kd.eyeY*c:o?.14*c:.05*c),eyeSize:(s?jp.eyeSize:e.species===`gecko`?.3:r?wf.eyeSize:a?kd.eyeSize:.21)*c,lift:i?.12*c:e.species===`raccoon`?.015*c:e.species===`monkey`?.07*c:0,on:r?(e,t,n=0)=>[e,u+t,sp(e/c,t/c)*c+n]:(e,t,n=0)=>[e,u+t,Math.sqrt(Math.max(0,c*c-e*e-t*t))+n],turnTo:e=>[0,Math.asin(Math.max(-1,Math.min(1,e/c))),0]}}var ph=e=>Oc.includes(e),mh=`#7FB2F0`,hh=`#5D8FD6`;function gh(e,t,n){let{H:r,R:i,headY:a,eyeX:o,eyeY:s,on:c,turnTo:l}=t,u={head:[],headPlain:[],armL:[],armR:[],body:[],bodyPlain:[]};if((e===`sunhat`||e===`spare-hat`)&&n.species===`otter`){let n=gp(t,e===`sunhat`?`#FBEA9A`:`#FFC2A8`,e===`sunhat`?`#FF4F9A`:`#B9A6F5`,e===`sunhat`);u.head.push(...n.outlined),u.headPlain.push(...n.plain)}else if(e===`sunhat`||e===`spare-hat`){let t=e===`sunhat`,n=t?`#FBEA9A`:`#FFC2A8`,r=t?`#FF4F9A`:`#B9A6F5`,o=-.16*i,s=a+.64*i;u.head.push(Q.cyl(1.24*i,1.28*i,.07*i,n,{at:[0,s,o+.1*i]},32),Q.torus(1.26*i,.07*i,n,{at:[0,s+.04*i,o+.1*i],rot:[Math.PI/2,0,0]}),Q.cyl(.6*i,.66*i,.26*i,n,{at:[0,s+.15*i,o]},24),Q.sphere(.6*i,n,{at:[0,s+.27*i,o],scale:[1,.42,1]},24),Q.cyl(.675*i,.69*i,.14*i,r,{at:[0,s+.1*i,o]},24));let c=[.46*i,s+.12*i,o+.5*i];if(t){for(let e of[-1,1])u.head.push(Q.sphere(.13*i,r,{at:[c[0]+e*.13*i,c[1],c[2]],rot:[0,.75,e*.5],scale:[1.2,.75,.45]}));u.head.push(Q.sphere(.06*i,r,{at:c}))}else{for(let e=0;e<5;e++){let t=e/5*Math.PI*2;u.head.push(Q.sphere(.07*i,`#FFFFFF`,{at:[c[0]+Math.cos(t)*.08*i,c[1]+Math.sin(t)*.08*i,c[2]],rot:[0,.75,0],scale:[1,1,.4]}))}u.headPlain.push(Q.sphere(.055*i,`#FFC83D`,{at:[c[0],c[1],c[2]+.02*i]}))}}if(e===`sunglasses`){let e=t.lift+.13*i,n=(t,n,r,a,o)=>{let u=l(t);for(let l of[-1,1])o.push(Q.sphere(.12*i*n,r,{at:c(t+l*.085*i*n,s+.04*i,e+a),rot:u,scale:[1,1,.3]},14));o.push(Q.cone(.19*i*n,.22*i*n,r,{at:c(t,s-.1*i*n,e+a),rot:[0,u[1],Math.PI],scale:[1,1,.3]},14))};for(let t of[-1,1]){let r=t*o;n(r,1.38,`#FF4F9A`,0,u.head),n(r,1.05,`#5A3F66`,.041*i,u.head),u.headPlain.push(Q.sphere(.05*i,`#FFFFFF`,{at:c(r-t*.07*i,s+.08*i,e+.083*i),rot:l(r),scale:[1,.7,.3]})),u.headPlain.push(Q.sphere(.022*i,`#FFFFFF`,{at:c(r+t*.05*i,s-.04*i,e+.083*i),rot:l(r),scale:[1,1,.3]}))}u.head.push(Q.capsule(.035*i,o*2-.5*i,`#FF4F9A`,{at:c(0,s+.07*i,e+.02*i),rot:[0,0,Math.PI/2]}))}if(e===`scrubs`){u.body.push(Q.capsule(.172*r,.06*r,mh,{at:[0,.37*r,0]})),u.body.push(Q.cyl(.168*r,.248*r,.18*r,mh,{at:[0,.232*r,0]},20));for(let e of[-1,1])u.body.push(Q.capsule(.078*r,.05*r,hh,{at:[e*.085*r,.115*r,0]}));u.body.push(Q.rbox(.07*r,.06*r,.012*r,.008*r,hh,{at:[.075*r,.42*r,.165*r],rot:[0,.4,0]})),u.body.push(Q.cyl(.008*r,.008*r,.06*r,`#FF4F9A`,{at:[.06*r,.46*r,.168*r],rot:[0,0,.15]}));for(let e of[-1,1])u.bodyPlain.push(Q.box(.012*r,.08*r,.01*r,`#FFFFFF`,{at:[e*.022*r,.505*r,.152*r],rot:[-.35,0,e*.5]}));for(let[e,t]of[[`armL`,-1],[`armR`,1]])u[e].push(Q.sphere(.074*r,mh,{at:[t*.006*r,-.02*r,0]}))}if(e===`scrub-cap`){let e=-.12*i;u.head.push(Q.sphere(+i,mh,{at:[0,a+.4*i,e],scale:[1.07,.7,1.05]},24)),u.head.push(Q.torus(.98*i,.07*i,hh,{at:[0,a+.42*i,e],rot:[Math.PI/2+.12,0,0],scale:[1.08,1.05,1]}));for(let[e,t]of[[-.5,.86],[.1,1.02],[.6,.82],[-.15,.7]])u.headPlain.push(Q.sphere(.07*i,`#FF8FB8`,{at:c(e*i,(t-.45)*i+.4*i,.08*i),scale:[1,1,.4]}))}if(e===`apron`){u.body.push(Q.rbox(.2*r,.15*r,.03*r,.03*r,`#FF8FB8`,{at:[0,.4*r,.15*r],rot:[-.12,0,0]})),u.body.push(Q.cyl(.2*r,.26*r,.2*r,`#FF8FB8`,{at:[0,.22*r,.012*r],scale:[1,1,.9]},20)),u.body.push(Q.torus(.19*r,.016*r,`#FFFFFF`,{at:[0,.32*r,0],rot:[Math.PI/2,0,0]}));for(let e of[-1,1])u.body.push(Q.capsule(.012*r,.1*r,`#FFFFFF`,{at:[e*.075*r,.5*r,.1*r],rot:[-.6,0,-e*.5]}));u.bodyPlain.push(Q.rbox(.09*r,.06*r,.012*r,.012*r,`#FFFFFF`,{at:[0,.2*r,.235*r],rot:[-.3,0,0]}))}if(e===`smock`){u.body.push(Q.capsule(.175*r,.06*r,`#C9B5F7`,{at:[0,.37*r,0]})),u.body.push(Q.cyl(.17*r,.25*r,.2*r,`#C9B5F7`,{at:[0,.225*r,0]},20)),u.bodyPlain.push(...[.44,.36,.28].map(e=>Q.sphere(.014*r,`#FFFFFF`,{at:[.07*r,e*r,.17*r]}))),u.body.push(Q.rbox(.07*r,.06*r,.012*r,.008*r,`#B39CEB`,{at:[-.075*r,.42*r,.165*r],rot:[0,-.4,0]})),u.body.push(Q.box(.05*r,.03*r,.008*r,`#FF8FB8`,{at:[-.075*r,.465*r,.168*r],rot:[0,-.4,0]}));for(let[e,t]of[[`armL`,-1],[`armR`,1]])u[e].push(Q.sphere(.074*r,`#C9B5F7`,{at:[t*.006*r,-.02*r,0]}))}if(e===`chef-hat`){let e=-.32*i;u.head.push(Q.cyl(.62*i,.66*i,.4*i,`#FFFFFF`,{at:[0,a+.98*i,e],rot:[-.25,0,0]},24));for(let[t,n]of[[0,0],[-.32,-.1],[.32,-.1],[0,-.3],[-.18,.2],[.18,.2]])u.head.push(Q.sphere(.4*i,`#FFFFFF`,{at:[t*i,a+1.32*i,e+(n-.12)*i]},16));u.head.push(Q.torus(.65*i,.06*i,`#FFD6E6`,{at:[0,a+.8*i,e+.04*i],rot:[Math.PI/2-.25,0,0]}))}if(e===`gloves`){let e=n.species===`unicorn`?`#FF4F9A`:`#E8403F`;for(let[t,n]of[[`armL`,-1],[`armR`,1]])u[t].push(Q.sphere(.082*r,e,{at:[n*.054*r,-.158*r,.012*r],scale:[1,1.08,1.12]})),u[t].push(Q.sphere(.034*r,e,{at:[n*.012*r,-.15*r,.06*r],scale:[.9,1.4,.9]})),u[t].push(Q.cyl(.058*r,.062*r,.04*r,`#FFFFFF`,{at:[n*.036*r,-.098*r,.004*r],rot:[0,0,n*.35]}))}if(e===`mongkhon`&&(u.head.push(Q.torus(.985*i,.085*i,`#E8403F`,{at:[0,a+.3*i,-.02*i],rot:[Math.PI/2-.2,0,0],scale:[1.04,1,1]})),u.head.push(Q.capsule(.07*i,.4*i,`#E8403F`,{at:[.08*i,a+.02*i,-1.08*i],rot:[-.55,0,.25]})),u.headPlain.push(Q.sphere(.07*i,`#FFC83D`,{at:c(0,.48*i,.07*i)}))),e===`floaties`)for(let[e,t,n]of[[`armL`,-1,`#FF7FA8`],[`armR`,1,`#FF9F45`]]){let i=.058*r,a=.038*r,o=[t*Math.sin(.35),-Math.cos(.35),0],s=[t*.026*r,-.072*r,0],c=e=>[s[0]-o[0]*e,s[1]-o[1]*e,s[2]],l=[Math.PI/2,t*.35,0];u[e].push(Q.torus(i,a,n,{at:s,rot:l})),u[e].push(Q.torus(i+a*.5,a*.32,`#FFF7F0`,{at:c(a*.82),rot:l})),u[e].push(Q.cyl(.012*r,.012*r,.03*r,`#FFF7F0`,{at:[s[0]+t*(i+a*.9),s[1],s[2]+.01*r],rot:[0,0,t*(Math.PI/2-.35)]}))}return u}function _h(e,t,n,r=fh(e)){let i=gh(t,r,e),a=(e,t)=>e.length||t.length?lc(e,t,n):null;return{head:a(i.head,i.headPlain),armL:a(i.armL,[]),armR:a(i.armR,[]),body:a(i.body,i.bodyPlain)}}var vh=class{goal=0;k=0;update(e,t,n){this.k+=(this.goal-this.k)*(1-Math.exp(-t*4));let r=this.k;e.mane&&(e.mane.rotation.x=r*(.62+Math.sin(n*13)*.08+Math.sin(n*5.3)*.06),e.mane.rotation.z=r*Math.sin(n*9.1)*.05,e.tail&&(e.tail.rotation.x=r*(.75+Math.sin(n*11+1)*.12),e.tail.rotation.y=r*Math.sin(n*7)*.12))}},yh=e=>.135*e.height;function bh(e,t=.6){let n=yh(e);e.body.rotation.x=-t,e.body.position.set(0,n*(1-Math.cos(t)),n*Math.sin(t)),e.head.rotation.x=t*.8,e.tail&&(e.tail.visible=t===0)}function xh(e,t){let n=ll({lashes:!!e.lashes,...$c(e)},e.species),r=fh(e,n),{H:i,R:a,headY:o,shoulder:s,eyeX:c,eyeY:l,eyeSize:u,lift:d,on:f,turnTo:p}=r,m=e.species===`sea-otter`,h=m||e.species===`otter`,g=e.species===`penguin`,_=e.species===`pelican`,v=e.species===`hornbill`||e.species===`tern`||e.species===`hen`,y=e.species===`hen`,b=e.species===`tern`,x=e.species===`gecko`&&!!e.sculpted,S=e.species===`polarbear`,C=e.species===`pony`,w=kc(e),T=e.species===`tortoise`&&!!e.sculpted,E=e.species===`unicorn`||e.species===`buffalo`||e.species===`panda`||e.species===`bear`&&!e.cub||e.species===`moose`||e.species===`raccoon`||e.species===`beaver`,D=[],O=[],k=[],A=[],j=n.style===`round`?n:null,M=[],N=[],P=[0,0,0],ee=[],F=[],I={rest:[0,0],talk:[.28,.5]},L=[],ne=[],re=null,ie=[],ae=null,R={L:[],R:[]},oe={L:[],R:[]},z=[],se=[],B=[0,0,0],ce=null,le=[],ue=[],V=e.chub??1,H=[V,1,1+(V-1)*.8],de=.52*i;if(g){if(e.cap)for(let t=0;t<9;t++){let n=t/9*Math.PI*2+.3;D.push(Q.sphere(.07*i,e.fur,{at:[Math.sin(n)*.28*i,(.24+t%2*.05)*i,Math.cos(n)*.26*i],rot:[0,n,.5],scale:[.7,1,.7]}))}D.push(Q.sphere(.31*i,e.fur,{at:[0,.33*i,0],scale:[1,1.02,.95]},24)),D.push(Q.sphere(.25*i,e.light,{at:[0,.3*i,.12*i],scale:[1,1.08,.66]},20));for(let t of[-1,1])D.push(Q.sphere(.09*i,e.dark,{at:[t*.11*i,.025*i,.13*i],scale:[1,.42,1.45]}))}else if(_){let t=Wd(e);D.push(...t.main),O.push(...t.plain)}else if(e.species===`hornbill`){let t=yd(e);D.push(...t.main),O.push(...t.plain)}else if(y)D.push(...sf(e));else if(b){D.push(Q.sphere(.17*i,e.fur,{at:[0,.36*i,-.015*i],scale:[1,1.2,1]},20)),D.push(Q.sphere(.16*i,e.light,{at:[0,.34*i,.035*i],scale:[1,1.15,.9]},20));let t=e.dark;for(let e of[-1,1]){let n=e*.07*i;D.push(Q.capsule(.025*i,.12*i,t,{at:[n,.1*i,0]}));for(let e of[-.5,0,.5])D.push(Q.capsule(.017*i,.06*i,t,{at:[n+Math.sin(e)*.04*i,.015*i,Math.cos(e)*.04*i],rot:[Math.PI/2,e,0]}))}}else if(h){let t=Gf(e,H);D.push(...t.outlined),O.push(...t.plain)}else if(x){let t=mm(e);D.push(...t.outlined),O.push(...t.plain)}else if(w){let t=Cu(e,H);D.push(t.body),z.push(t.tail),B=t.tailRoot}else if(C){let t=Fu(e,H);D.push(...t.torso),z.push(...t.tail),B=[0,.26*i,-.13*i]}else if(T){let t=$m(e);D.push(...t.outlined),O.push(...t.plain)}else{let t=e.species===`panda`?e.dark:e.fur,n=e.sculpted?e.paws??`#6A4234`:E?e.dark:e.species===`tortoise`||e.cub?e.fur:e.light,r=.085*i*(1+(V-1)*.7),a=.07*i*(1+(V-1)*.6);for(let o of[-1,1])if(D.push(Q.capsule(a,.06*i,t,{at:[o*r,.1*i,0]})),D.push(Q.sphere(.075*i*(1+(V-1)*.6),n,{at:[o*r,.035*i,.02*i],scale:[1,.6,1.3]})),e.species===`tortoise`)for(let t of[-1,0,1])O.push(Q.sphere(.018*i*V,e.light,{at:[o*r+t*.036*i*V,.03*i,.02*i+.0975*i*(1+(V-1)*.6)-.008*i-Math.abs(t)*.012*i],scale:[1,.8,.9]},10));if(D.push(Q.capsule(.155*i,.1*i,e.fur,{at:[0,.34*i,0],scale:H})),e.species!==`fox`&&e.species!==`puppy`||e.outfit?.lace||D.push(Q.sphere(.075*i,e.light,{at:[0,.5*i,.11*i*H[2]],scale:[1.1,.8,.7]})),e.species===`beaver`&&O.push(Ru(i,V,H[2],e.light)),e.species===`raccoon`&&!e.outfit&&O.push(Xu(i,V,H[2],e.light)),e.species===`buffalo`&&!e.outfit&&D.push(Q.sphere(.11*i,e.light,{at:[0,.27*i,.1*i],scale:[1,1.1,.55]})),e.species===`tortoise`){let t=.21*i*V,n=[0,.355*i,-.07*i*H[2]],r=[1.04,1.06,.92];D.push(Q.sphere(t,e.dark,{at:n,scale:r},28));let a=e.ear??e.light,o=(o,s,c,l=0)=>{let u=new J(o,s,-Math.sqrt(Math.max(.02,1-o*o-s*s))).normalize(),d=new J(u.x/r[0],u.y/r[1],u.z/r[2]).normalize(),f=new ut().setFromUnitVectors(new J(0,1,0),d).multiply(new ut().setFromAxisAngle(new J(0,1,0),l)),p=new te().setFromQuaternion(f),m=[n[0]+u.x*t*r[0],n[1]+u.y*t*r[1],n[2]+u.z*t*r[2]];O.push(Q.cyl(c*i*V,c*i*V*1.08,.03*i,a,{at:m,rot:[p.x,p.y,p.z]},6)),O.push(Q.cyl(c*i*V*.5,c*i*V*.55,.034*i,e.light,{at:m,rot:[p.x,p.y,p.z]},6))};o(0,.62,.062,Math.PI/6),o(0,.12,.074,Math.PI/6),o(0,-.42,.062,Math.PI/6);for(let e of[-1,1])o(e*.62,.38,.062),o(e*.62,-.2,.062);let s=t*.97;D.push(Q.torus(s,.022*i,e.light,{at:[0,n[1],-.005*i],scale:[r[0],r[1],1]}));for(let e=0;e<18;e++){let t=e/18*Math.PI*2;O.push(Q.sphere(.03*i*V,a,{at:[Math.cos(t)*s*r[0]*1.03,n[1]+Math.sin(t)*s*r[1]*1.03,-.025*i],rot:[0,0,t],scale:[.7,1,.75]},12))}if(!e.outfit){D.push(Q.sphere(.13*i,e.light,{at:[0,.31*i,.1*i*H[2]],scale:[1.05*V,1.25,.55]}));for(let t of[.05,-.05]){let n=Math.sqrt(1-(t/.1625)**2)*.13*i;O.push(Q.torus(n,.005*i,e.ear??e.dark,{at:[0,(.31+t)*i,.1*i*H[2]],rot:[Math.PI/2,0,0],scale:[1.05*V*1.01,.55*1.04,1]}))}}}if(e.species===`bear`&&!e.plainChest){let t=.445*i,n=Math.sqrt(Math.max(0,(.155*i)**2-(t-.39*i)**2))*H[2];D.push(Q.torus(.07*i*V,.026*i,e.light,{at:[0,t+.03*i,n-.008*i],rot:[-.45,0,Math.PI],scale:[1.15,1,1]},Math.PI))}}let U=e.outfit,fe=w&&(U?.kind===`tee`||U?.kind===`shirt`);if(U&&!y&&!_&&!h&&!x&&e.species!==`hornbill`){if(g)D.push(dh(.3*i,.335*i,.18*i,U.color,{at:[0,.43*i,0]}));else{let e=U.kind===`shirt`;if(fe?D.push(Eu(U.color,i,H)):D.push(Q.capsule(.163*i,(e?.1:.06)*i,U.color,{at:[0,(e?.35:.37)*i,0],scale:H})),U.kind===`dress`&&D.push(dh(.15*i,.235*i,.17*i,U.color,{at:[0,.235*i,0],scale:H})),U.shorts&&D.push(dh(.16*i,.168*i,.09*i,U.shorts,{at:[0,.205*i,0],scale:H})),U.kind===`polo`){for(let e of[-1,1])D.push(Q.box(.08*i,.012*i,.06*i,U.color,{at:[e*.045*i,.535*i,.1*i],rot:[.5,0,e*-.4]}));O.push(...[.47,.42].map(e=>Q.sphere(.009*i,lh,{at:[0,e*i,.162*i*H[2]]})))}if(U.kind===`blouse`&&U.lace){for(let e=0;e<11;e++){let t=-1.5+e/10*3,n=[Math.sin(t)*.9,.44,Math.cos(t)*.9],r=[Math.sin(t)*.152*i*H[0],(.476+Math.abs(t)*.024)*i,Math.cos(t)*.152*i*H[2]];D.push(Q.sphere(.031*i,U.lace,{at:r,rot:[-.5,t,0],scale:[1,.9,.38]},14)),O.push(Q.sphere(.012*i,`#FFD9E6`,{at:[r[0]+n[0]*.009*i,r[1]+n[1]*.009*i,r[2]+n[2]*.009*i],rot:[-.5,t,0],scale:[1,.9,.5]},10))}O.push(...[-.09,-.06,-.03,0,.03,.06,.09].map(e=>Q.capsule(.004*i,.11*i,`#EBD3DE`,{at:[e*i,.385*i,Math.sqrt(.1645**2-e*e)*i*H[2]],rot:[0,Math.asin(e/.1645),0]}))),D.push(dh(.16*i,.184*i,.07*i,U.color,{at:[0,.283*i,0],scale:H})),D.push(Q.torus(.183*i,.008*i,U.lace,{at:[0,.25*i,0],rot:[Math.PI/2,0,0],scale:[H[0],H[2],1]}))}else if(U.kind===`blouse`){D.push(Q.torus(.075*i,.016*i,`#FFFFFF`,{at:[0,.525*i,.04*i*H[2]],rot:[Math.PI/2-.35,0,0]}));for(let e of[.46,.4]){let t=T?Math.sqrt(.163**2-(e-.4)**2):.163;O.push(Q.sphere(.009*i,`#FFE7A8`,{at:[0,e*i,t*i*H[2]]}))}}if(U.kind===`shirt`&&U.print){for(let e of[-1,1])D.push(Q.box(.085*i,.012*i,.07*i,U.color,{at:[e*.05*i,.53*i,.1*i],rot:[.55,0,e*-.45]}));O.push(...[.44,.37,.3].map(e=>Q.sphere(.009*i,lh,{at:[0,e*i,.165*i*H[2]]})));let e=.165*i;[[-.6,.47],[.62,.46],[-.2,.38],[.3,.33],[1.05,.38],[-1.1,.36],[-.55,.28],[.75,.26],[1.6,.46],[-1.7,.44],[2.3,.36],[-2.4,.33],[3.1,.42],[2.8,.27],[-2.9,.26]].forEach(([t,n],r)=>{Sh(O,[Math.sin(t)*e*H[0],n*i,Math.cos(t)*e*H[2]],[0,t,0],.032*i,U.print[r%U.print.length],r)})}else U.kind===`shirt`&&(O.push(...[.47,.4,.33,.26].map(e=>Q.sphere(.011*i,`#E8B85C`,{at:[0,e*i,.164*i*H[2]]}))),D.push(Q.box(.06*i,.06*i,.01*i,U.color,{at:[.07*i,.44*i,.15*i],rot:[0,.45,0]})))}}for(let[t,n]of[[`L`,-1],[`R`,1]]){let r=R[t];if(g)r.push(Q.capsule(.07*i,.14*i,e.fur,{at:[n*.015*i,-.12*i,0],rot:[0,0,n*.3],scale:[.45,1,1]})),U&&r.push(Q.sphere(.06*i,U.color,{at:[n*0,-.02*i,0],scale:[.8,1,1]}));else if(b)r.push(Q.sphere(.1*i,e.fur,{at:[n*.025*i,-.12*i,-.03*i],rot:[.35,0,n*.1],scale:[.34,1.6,.85]})),r.push(Q.sphere(.06*i,uh,{at:[n*.035*i,-.25*i,-.08*i],rot:[.45,0,n*.1],scale:[.36,1.7,.7]}));else if(_)r.push(...Gd(e,n));else if(e.species===`hornbill`)r.push(...Sd(e,n));else if(h)r.push(...Kf(e,n));else if(x){let i=gm(e,n);r.push(...i.outlined),oe[t].push(...i.plain)}else if(T){let a=th(e,n);r.push(...a.outlined),oe[t].push(...a.plain),U&&r.push(Q.sphere(.068*i,U.color,{at:[n*.004*i,-.015*i,0]})),U?.lace&&r.push(Q.torus(.054*i,.01*i,U.lace,{at:[n*.021*i,-.062*i,0],rot:[Math.PI/2,n*.35,0]})),U?.print&&Sh(r,[n*.035*i,-.01*i,.058*i],[0,n*.55,0],.024*i,U.print[+(t===`L`)],0)}else if(y)r.push(...nf(e,n));else{if(w)r.push(Tu(e,n));else if(C)r.push(...Iu(e,n));else{let t=e.species===`panda`?e.dark:e.fur,a=e.sculpted?e.paws??`#6A4234`:E?e.dark:e.species===`fox`||e.species===`puppy`||e.species===`monkey`||S?e.light:e.fur;r.push(Q.capsule(.052*i,.09*i,t,{at:[n*.025*i,-.075*i,0],rot:[0,0,n*.35]})),r.push(Q.sphere(.054*i,a,{at:[n*.05*i,-.14*i,.005*i]})),e.cub&&r.push(Q.sphere(.03*i,e.light,{at:[n*.05*i,-.15*i,.046*i],scale:[1,1.1,.4]}))}fe?r.push(Du(U.color,i,n)):U&&r.push(Q.sphere(.068*i,U.color,{at:[n*.004*i,-.015*i,0]})),U?.lace&&r.push(Q.torus(.054*i,.01*i,U.lace,{at:[n*.021*i,-.062*i,0],rot:[Math.PI/2,n*.35,0]})),U?.print&&Sh(r,[n*.035*i,-.01*i,.058*i],[0,n*.55,0],.024*i,U.print[+(t===`L`)],0)}}for(let t of[-1,1]){let n=t*c,r=.27*a;if(e.extras?.includes(`lids`))for(let e of[-1,1])A.push(Q.capsule(.011*a,.08*a,ih,{at:f(n+t*r,l+e*.055*a,d+.005*a),rot:[0,p(n+t*r)[1],t*(Math.PI/2+e*.55)]}));let i=e.species===`unicorn`?-.08*a:-.2*a;h||_||y||C||w||e.species===`hornbill`||e.species===`raccoon`||e.sculpted||e.blush===!1||A.push(Q.sphere(.12*a,e.species===`moose`?`#B77865`:ah,{at:f(t*.58*a,i,d*.6-.02*a),rot:p(t*.58*a),scale:[1.25,.65,.3]}))}let pe=(e,t)=>t===void 0?f(0,e,.005*a):[0,o+e,t],me=!1,he=t=>{me=e.smile!==`teeth`,P=t,e.smile===`teeth`?(M.push(Q.sphere(.2*a,oh,{at:[0,-.02*a,-.1*a],scale:[1.2,.6,.7]},20)),M.push(Q.sphere(.17*a,lh,{at:[0,.035*a,-.07*a],scale:[1.2,.3,.7]},20)),M.push(Q.sphere(.08*a,sh,{at:[0,-.08*a,-.03*a],scale:[1.6,.5,.8]}))):e.open?(M.push(Q.sphere(.2*a,oh,{scale:[1.15,.72,.35]})),M.push(Q.sphere(.1*a,sh,{at:[0,-.07*a,.03*a],scale:[1.3,.6,.5]}))):M.push(Q.torus(.075*a,.017*a,oh,{rot:[0,0,Math.PI]},Math.PI))};switch(e.species){case`unicorn`:{let t=e.mane??[e.fur],n=e=>t[e%t.length];k.push(Q.sphere(a,e.fur,{at:[0,o,0]},26)),k.push(Q.sphere(.52*a,e.light,{at:[0,o-.36*a,.6*a],scale:[1.05,.66,.6]})),A.push(...[-1,1].map(e=>Q.sphere(.032*a,ih,{at:[e*.16*a,o-.27*a,.91*a],scale:[1,.7,.6]}))),he(pe(-.47*a,.86*a));for(let t of[-1,1])k.push(Q.cone(.24*a,.7*a,e.fur,{at:[t*.62*a,o+.92*a,0*a],rot:[-.1,0,-t*.42]})),A.push(Q.cone(.13*a,.44*a,e.ear??e.light,{at:[t*.6*a,o+.87*a,.1*a],rot:[-.1,0,-t*.42]}));k.push(Q.cone(.15*a,.78*a,`#FFC83D`,{at:[0,o+1.12*a,.25*a],rot:[.28,0,0]})),A.push(...[0,1,2].map(e=>Q.torus(.12*a-e*.03*a,.022*a,`#E8A92A`,{at:[0,o+(.86+e*.17)*a,(.18+e*.05)*a],rot:[Math.PI/2+.28,0,0]}))),k.push(Q.sphere(.88*a,n(0),{at:[0,o+.42*a,-.12*a],scale:[1.05,.62,1]})),k.push(Q.sphere(.32*a,n(0),{at:[-.32*a,o+.62*a,.62*a]}),Q.sphere(.27*a,n(1),{at:[.02*a,o+.72*a,.6*a]}));let r=e.hair===`short`?2:e.hair===`long`?5:3,s=e.hair===`short`?0:e.hair===`long`?5:2;for(let e=0;e<r;e++)N.push(Q.sphere((.42-e*.03)*a,n(e+1),{at:[.05*a*(e%2),o+(.15-e*.36)*a,-.82*a+e*.04*a]}));for(let e of[-1,1])for(let t=0;t<s;t++)N.push(Q.sphere((.34-t*.02)*a,n(t+(e<0?2:3)),{at:[e*(.86+t*.03)*a,o+(.05-t*.34)*a,(-.2-t*.04)*a]}));[[.27,-.16,.07],[.23,-.23,.075],[.17,-.29,.075],[.11,-.31,.068],[.06,-.27,.058]].forEach(([e,t,r],a)=>z.push(Q.sphere(r*i,n(a),{at:[0,e*i,t*i]})));break}case`panda`:if(w){let t=xu(e,r,n);k.push(...t.head),A.push(...t.detail),M.push(...t.rest),P=t.mouth,me=!0;break}k.push(Q.sphere(a,e.fur,{at:[0,o,0]},26));for(let t of[-1,1])k.push(Q.sphere(.27*a,e.dark,{at:[t*.7*a,o+.7*a,-.12*a]})),A.push(Q.sphere(.15*a,e.ear??`#FFB3C7`,{at:[t*.68*a,o+.68*a,.08*a],scale:[1,1,.4]})),j?k.push(Q.sphere(u*Ac.scale*j.height*1.42*j.patch,e.dark,{at:f(t*(c+.02*a),l+.005*a,-.07*a),rot:[0,Math.asin(t*c/a),t*.5],scale:[.92,1.12,.36]})):k.push(Q.sphere(.3*a,`#62566A`,{at:f(t*c,l-.03*a,-.12*a),rot:[0,Math.asin(t*c/a),t*.45],scale:[.85,1.12,.4]}));k.push(Q.sphere(.42*a,e.light,{at:[0,o-.33*a,.62*a],scale:[1.1,.72,.7]})),k.push(Q.sphere(.1*a,e.dark,{at:[0,o-.17*a,.96*a],scale:[1.3,.8,.8]})),he(pe(-.47*a,.86*a)),k.push(Q.sphere(.16*a,e.fur,{at:[.05*a,o+.96*a,.1*a],scale:[1.4,.7,1]}));break;case`elephant`:k.push(Q.sphere(a,e.fur,{at:[0,o,0],scale:[1.08,1,1]},26));for(let t of[-1,1])k.push(Q.sphere(.62*a,e.fur,{at:[t*1.02*a,o+.08*a,-.12*a],rot:[0,t*.45,-t*.15],scale:[1,1.12,.26]})),A.push(Q.sphere(.46*a,e.ear??e.dark,{at:[t*1.07*a,o+.06*a,-.03*a],rot:[0,t*.45,-t*.15],scale:[1,1.1,.2]}));for(let[t,n,r]of[[-.15,.88,.24],[-.32,.98,.21],[-.48,1.05,.19],[-.62,1.14,.17],[-.7,1.27,.155],[-.7,1.4,.145],[-.62,1.5,.14]])k.push(Q.sphere(r*a,e.fur,{at:[0,o+t*a,n*a]}));A.push(Q.torus(.09*a,.035*a,e.dark,{at:[0,o-.55*a,1.56*a],rot:[-.9,0,0]})),P=f(0,-.36*a,.01*a),M.push(Q.torus(.24*a,.022*a,oh,{rot:[0,0,Math.PI]},Math.PI)),k.push(...[-.14,.04,.2].map((t,n)=>Q.sphere((.15-n*.02)*a,e.dark,{at:[t*a,o+(.95-n*.04)*a,.15*a],scale:[.8,1.2,.8]}))),z.push(Q.capsule(.018*i,.12*i,e.fur,{at:[0,.2*i,-.19*i*H[2]],rot:[.5,0,0]})),z.push(Q.sphere(.035*i,e.dark,{at:[0,.13*i,-.24*i*H[2]],scale:[1,1.4,1]})),B=[0,.26*i,-.17*i*H[2]];break;case`puppy`:k.push(Q.sphere(a,e.fur,{at:[0,o,0],scale:[1.08,1,1]},26)),k.push(Q.sphere(.44*a,e.light,{at:[0,o-.36*a,.66*a],scale:[1.15,.72,.75]})),k.push(Q.sphere(.14*a,e.dark,{at:[0,o-.18*a,+a],scale:[1.35,.9,.8]})),he(pe(-.52*a,.92*a));for(let t of[-1,1])k.push(Q.sphere(.38*a,e.ear??e.fur,{at:[t*.94*a,o-.02*a,-.04*a],rot:[0,0,t*.22],scale:[.58,1.38,.55]}));k.push(...[-.12,.1].map((t,n)=>Q.sphere((.2-n*.03)*a,e.fur,{at:[t*a,o+(.94-n*.04)*a,.2*a],scale:[.8,1.2,.8]}))),B=[0,.24*i,-.15*i*H[2]],z.push(Q.sphere(.05*i,e.fur,{at:[0,.3*i,-.2*i*H[2]],rot:[-.7,0,0],scale:[.8,1.7,.8]})),z.push(Q.sphere(.04*i,e.light,{at:[0,.38*i,-.24*i*H[2]]}));break;case`pony`:{let t=Pu(e,r);k.push(...t.head),A.push(...t.detail),N.push(...t.mane),M.push(...t.rest),me=!0,P=t.mouth;break}case`monkey`:{k.push(Q.sphere(a,e.fur,{at:[0,o,0]},26));let t=j?.53*a:.46*a;for(let n of[-1,1])k.push(Q.sphere(t,e.light,{at:[n*(j?.31:.3)*a,o+.07*a,.6*a],scale:[1,1.08,.78]}));j&&k.push(Q.sphere(.28*a,e.light,{at:[0,o-.08*a,.9*a],scale:[1.3,1,.5]})),j&&k.push(Q.sphere(.2*a,e.light,{at:[0,o+.2*a,.92*a],scale:[1.5,1,.4]})),k.push(Q.sphere(.52*a,e.light,{at:[0,o-.36*a,.62*a],scale:[1.25,.8,.8]})),A.push(...[-1,1].map(e=>Q.sphere(.04*a,ih,{at:[e*.1*a,o-.2*a,1.03*a],scale:[1,.75,.6]}))),he(pe(-.52*a,+a));for(let t of[-1,1])k.push(Q.sphere(.36*a,e.fur,{at:[t*1.02*a,o-.02*a,-.02*a],scale:[.36,1,1]})),A.push(Q.sphere(.24*a,e.ear??e.light,{at:[t*1.09*a,o-.02*a,.02*a],scale:[.3,1,1]}));k.push(Q.cone(.13*a,.36*a,e.fur,{at:[.05*a,o+1.02*a,.12*a],rot:[.2,0,-.5]})),B=[0,.2*i,-.15*i*H[2]];let n=[[.2,-.13,.034],[.17,-.22,.032],[.16,-.3,.03],[.2,-.37,.029],[.28,-.41,.028],[.37,-.4,.027],[.43,-.35,.026],[.44,-.29,.026],[.4,-.26,.026]];for(let t=0;t<n.length-1;t++){let[r,a,o]=n[t],[s,c]=n[t+1],l=Math.hypot(s-r,c-a)*i;z.push(Q.capsule(o*i,l,e.fur,{at:[0,(r+s)/2*i,(a+c)/2*i],rot:[Math.atan2(c-a,s-r),0,0]}))}break}case`fox`:if(e.sculpted){let t=rd(e,r);k.push(...t.main),A.push(...t.plain),he(t.mouth),e.hairdo||k.push(...[-.2,.05,.28].map((t,n)=>Q.sphere((.24-n*.03)*a,e.fur,{at:[t*a,o+(.82-n*.06)*a,.48*a]}))),B=[.02*i,.25*i,-.12*i],z.push(id(e,B));break}k.push(Q.sphere(a,e.fur,{at:[0,o,0],scale:[1.1,1,1]},26));for(let t of[-1,1])k.push(Q.cone(.36*a,.98*a,e.fur,{at:[t*.58*a,o+.95*a,-.08*a],rot:[-.1,0,-t*.38]})),A.push(Q.cone(.2*a,.6*a,e.ear??e.light,{at:[t*.56*a,o+.88*a,.06*a],rot:[-.1,0,-t*.38]})),k.push(Q.sphere(.34*a,e.light,{at:[t*.52*a,o-.42*a,.55*a]}));k.push(Q.sphere(.3*a,e.light,{at:[0,o-.36*a,.8*a],scale:[1.1,.8,.8]})),k.push(Q.sphere(.08*a,e.dark,{at:[0,o-.22*a,1.03*a],scale:[1.3,.85,.9]})),he(pe(-.48*a,+a)),e.hairdo||k.push(...[-.2,.05,.28].map((t,n)=>Q.sphere((.24-n*.03)*a,e.fur,{at:[t*a,o+(.82-n*.06)*a,.48*a]}))),z.push(Q.sphere(.13*i,e.fur,{at:[.05*i,.27*i,-.2*i],rot:[-.6,0,.25],scale:[.78,1.38,.78]})),z.push(Q.sphere(.085*i,e.light,{at:[.09*i,.42*i,-.29*i]}));break;case`buffalo`:{let t=pf(e,r);if(k.push(...t.main),A.push(...t.plain),he(t.mouth),e.hairdo||k.push(...[-.15,.12].map(e=>Q.sphere(.25*a,`#7A86B0`,{at:[e*a,o+.82*a,.3*a],scale:[1.2,.7,1]}))),e.extras?.includes(`pigtails`))for(let e of[-1,1])k.push(Q.capsule(.16*a,.5*a,`#7A86B0`,{at:[e*1.12*a,o-.52*a,-.02*a],rot:[0,0,e*.45]})),k.push(Q.sphere(.13*a,`#7A86B0`,{at:[e*1.36*a,o-.98*a,.02*a]})),k.push(Q.cone(.13*a,.26*a,`#FF6FAE`,{at:[e*1.12*a,o-.2*a,.04*a],rot:[0,0,e*Math.PI/2]})),k.push(Q.cone(.13*a,.26*a,`#FF6FAE`,{at:[e*.9*a,o-.2*a,.04*a],rot:[0,0,-e*Math.PI/2]}));z.push(Q.capsule(.02*i,.14*i,e.fur,{at:[0,.18*i,-.19*i],rot:[.6,0,0]})),B=[0,.26*i,-.15*i],z.push(Q.sphere(.04*i,e.dark,{at:[0,.1*i,-.25*i],scale:[1,1.3,1]}));break}case`penguin`:{let t=e.cap??e.fur;if(k.push(Q.sphere(a,t,{at:[0,o,0]},26)),e.ear)for(let t of[-1,1])k.push(Q.sphere(.3*a,e.ear,{at:[t*.8*a,o-.3*a,.22*a],rot:[0,t*.6,t*-.3],scale:[.55,1.15,.9]}));let n=e.extras?.includes(`eye-ring`)?t:e.light;for(let e of[-1,1])k.push(Q.sphere(.62*a,n,{at:[e*.28*a,o-.16*a,.48*a],scale:[1,1.02,.95]}));if(e.extras?.includes(`eye-ring`)){let e=(c/a-.28)/.62,t=(l/a+.16)/.6324,n=Math.sqrt(Math.max(0,1-e*e-t*t)),r=(.48+.589*n-.043)*a;for(let i of[-1,1])A.push(Q.sphere(u*1.12,lh,{at:[i*c,o+l,r],rot:[-Math.atan2(t,n),i*Math.atan2(e,n),0],scale:[.95,1.03,.26]},28))}P=[0,o-(e.open?.25:.33)*a,(e.open?1.08:1.04)*a],e.open?(k.push(Q.cone(.2*a,.4*a,e.dark,{at:[0,o-.14*a,1.13*a],rot:[Math.PI/2,0,0],scale:[1.5,1,.65]})),k.push(Q.cone(.14*a,.26*a,e.dark,{at:[0,o-.33*a,1.06*a],rot:[Math.PI/2+.4,0,0],scale:[1.4,1,.6]})),M.push(Q.sphere(.11*a,oh,{scale:[1.5,.6,.5]}))):k.push(Q.cone(.18*a,.36*a,e.dark,{at:[0,o-.2*a,1.12*a],rot:[Math.PI/2,0,0],scale:[1.45,1,.65]})),e.extras?.includes(`tuft`)&&k.push(...[-.15,.05,.24].map((e,n)=>Q.sphere(.17*a,t,{at:[e*a,o+(1+n%2*.1)*a,0],rot:[0,0,-e*2.5],scale:[.7,1.5,.7]}))),e.extras?.includes(`tuft`)||k.push(Q.sphere(.18*a,t,{at:[.05*a,o+.93*a,.1*a],scale:[1.3,.6,1]}));break}case`tortoise`:{if(T){let t=Jm(e,r);k.push(...t.outlined),A.push(...t.plain),P=t.mouth,B=[nh[0]*i,nh[1]*i,nh[2]*i*H[2]],z.push(rh(e,B));break}k.push(Q.sphere(a,e.fur,{at:[0,o,0],scale:[1,.96,1.04]},26)),k.push(Q.sphere(.5*a,e.light,{at:[0,o-.36*a,.6*a],scale:[1.2,.68,.72]})),A.push(...[-1,1].map(e=>Q.sphere(.035*a,ih,{at:[e*.13*a,o-.17*a,1.02*a],scale:[1,.8,.6]})));let t=new Y(e.fur).multiplyScalar(.82).getStyle();if(!e.hairdo&&!e.extras?.includes(`bun`))for(let[e,n,r,i]of[[0,.8,.6,.2],[-.4,.62,.68,.14],[.4,.62,.68,.14],[0,.5,.86,.11],[0,.72,-.7,.2],[-.5,.4,-.76,.15],[.5,.4,-.76,.15],[-.75,.62,0,.14],[.75,.62,0,.14]]){let s=new J(e,n,r).normalize(),c=new te().setFromQuaternion(new ut().setFromUnitVectors(new J(0,0,1),s));A.push(Q.sphere(i*a,t,{at:[s.x*a*.99,o+s.y*a*.95,s.z*a*1.03],rot:[c.x,c.y,c.z],scale:[1.15,.9,.22]},14))}he(pe(-.44*a,.92*a)),B=[0,.16*i,-.2*i*H[2]],z.push(Q.sphere(.034*i,e.fur,{at:[0,.15*i,-.225*i*H[2]],rot:[-.6,0,0],scale:[.8,.8,1.7]},12));break}case`bear`:{k.push(Q.sphere(a,e.fur,{at:[0,o,0],scale:[1.08,1,1]},26));let t=e.cub?1.15:1;for(let n of[-1,1])k.push(Q.sphere(.3*a*t,e.fur,{at:[n*.74*a,o+.7*a,-.08*a],scale:[1,1,.7]})),A.push(Q.sphere(.17*a*t,e.ear??e.light,{at:[n*.74*a,o+.69*a,(.07+(t-1)*.14)*a],scale:[1,1,.4]}));e.cub?(k.push(Q.sphere(.4*a,e.light,{at:[0,o-.34*a,.7*a],scale:[1.12,.82,.9]})),k.push(Q.sphere(.12*a,e.dark,{at:[0,o-.2*a,1.04*a],scale:[1.35,.95,.8]})),he(pe(-.5*a,.95*a))):(k.push(Q.sphere(.5*a,e.light,{at:[0,o-.33*a,.6*a],scale:[1.25,.8,.78]})),k.push(Q.sphere(.14*a,e.dark,{at:[0,o-.16*a,.99*a],scale:[1.4,.9,.8]})),he(pe(-.52*a,.92*a))),B=[0,.2*i,-.15*i*H[2]],z.push(Q.sphere(.05*i,e.fur,{at:[0,.2*i,-.17*i*H[2]]}));break}case`polarbear`:k.push(Q.sphere(a,e.fur,{at:[0,o,0],scale:[1.08,.98,1]},26));for(let t of[-1,1])k.push(Q.sphere(.25*a,e.fur,{at:[t*.78*a,o+.6*a,-.06*a],scale:[1,1,.7]})),A.push(Q.sphere(.14*a,e.ear??e.light,{at:[t*.79*a,o+.59*a,.07*a],scale:[1,1,.4]})),k.push(Q.sphere(.2*a,e.fur,{at:[t*.86*a,o-.3*a,.2*a],scale:[.7,.9,.9]}));k.push(...[-.18,.04,.22].map((t,n)=>Q.sphere(.15*a,e.fur,{at:[t*a,o+(.94+n%2*.08)*a,.06*a],rot:[0,0,-t*2.2],scale:[.75,1.3,.75]}))),k.push(Q.sphere(.5*a,e.light,{at:[0,o-.3*a,.66*a],scale:[1.15,.78,.9]})),k.push(Q.sphere(.15*a,e.dark,{at:[0,o-.13*a,1.08*a],scale:[1.35,.95,.8]})),he(pe(-.52*a,+a)),B=[0,.2*i,-.15*i*H[2]],z.push(Q.sphere(.05*i,e.fur,{at:[0,.2*i,-.17*i*H[2]]}));break;case`tern`:k.push(Q.sphere(a,e.light,{at:[0,o,0]},26)),k.push(Q.sphere(1.05*a,e.cap??ih,{at:[0,o+.12*a,-.24*a],rot:[-.75,0,0],scale:[1.03,.8,1]},26)),k.push(Q.cone(.2*a,.75*a,e.dark,{at:[0,o-.16*a,1.22*a],rot:[Math.PI/2+.15,0,0],scale:[1,1,.8]})),P=[0,o-.36*a,.92*a],B=[0,.27*i,-.15*i],z.push(Q.sphere(.07*i,e.fur,{at:[0,.25*i,-.18*i],scale:[1,.7,1.2]}));for(let t of[-1,1])z.push(Q.cone(.035*i,.3*i,e.light,{at:[t*.045*i,.17*i,-.3*i],rot:[-(Math.PI/2+.6),t*.3,0]}));break;case`beaver`:{let t=Q.sphere(1,e.fur,{},48),n=t.attributes.position,r=t.attributes.normal,s=new J;for(let e=0;e<n.count;e++){let t=n.getX(e),i=n.getY(e),a=n.getZ(e),o=Math.exp(-((i+.36)**2)/.18),c=1+.17*o-.04*i,l=-.34*(i+.36)*o/.18-.04;n.setXYZ(e,t*c,i,a),s.set(t/c,i-t*t*l/c,a).normalize(),r.setXYZ(e,s.x,s.y,s.z)}k.push(t.scale(a,a,a).translate(0,o,0));for(let t of[-1,1]){let n=[t*.79*a,o+.67*a,-.04*a];k.push(Q.sphere(.21*a,e.fur,{at:n,scale:[1,1.07,.65]},26)),A.push(Q.sphere(.135*a,`#87563E`,{at:[n[0],n[1],.062*a],scale:[1,1.06,.32]},24)),A.push(Q.sphere(.26*a,e.light,{at:[t*.165*a,o-.175*a,.97*a],rot:[0,t*.23,t*.16],scale:[1.03,.85,.69]},32))}A.push(Q.sphere(.175*a,`#4D3329`,{at:[0,o-.036*a,1.115*a],scale:[1.08,.78,.74]},30)),A.push(Q.sphere(.032*a,`#D7B79C`,{at:[-.055*a,o+.018*a,1.224*a],scale:[1.45,.64,.38]})),P=[0,o-.29*a,.986*a];let c=Q.sphere(1,`#512B2A`,{},36),l=c.attributes.position;for(let e=0;e<l.count;e++){let t=l.getX(e),n=l.getY(e);l.setXYZ(e,t*.34,n*.18+t*t*.17-.095,l.getZ(e)*.085)}c.computeVertexNormals(),M.push(c.scale(a,a,a).rotateX(.4)),M.push(Q.sphere(.09*a,`#C67B71`,{at:[0,-.193*a,-.017*a],rot:[.4,0,0],scale:[1.45,.47,.34]}));for(let e of[-1,1])A.push(Q.rbox(.122*a,.176*a,.06*a,.027*a,ch,{at:[e*.064*a,o-.365*a,1.046*a],rot:[.3,e*.08,e*-.035]}));B=[0,.18*i,-.07*i*H[2]];let[u,d]=zu(i,B,e.dark);z.push(u),se.push(d);break}case`moose`:k.push(Q.sphere(a,e.fur,{at:[0,o,0],scale:[.94,1.04,1]},26)),k.push(Q.sphere(a,e.fur,{at:[0,o-.2*a,.71*a],rot:[.46,0,0],scale:[.48,.43,.51]},24)),k.push(Q.sphere(a,e.light,{at:[0,o-.34*a,.87*a],rot:[.2,0,0],scale:[.6,.42,.55]},40)),he(pe(-.5*a,1.392*a));for(let t of[-1,1]){A.push(Q.sphere(.085*a,e.dark,{at:[t*.255*a,o-.26*a,1.34*a],rot:[-.15,t*.52,-t*.2],scale:[.78,1.28,.36]}));let n=[0,-t*.18,-t*1.22];k.push(Q.sphere(a,e.fur,{at:[t*.93*a,o+.47*a,-.1*a],rot:n,scale:[.17,.33,.13]})),A.push(Q.sphere(a,e.ear??e.light,{at:[t*.96*a,o+.48*a,.01*a],rot:n,scale:[.1,.22,.055]})),k.push(Lu(t,a,o))}for(let[t,n]of[[-.19,.85],[0,.46],[.15,-.14]])k.push(Q.sphere(.2*a,e.fur,{at:[t*a,o+.98*a,.27*a],rot:[.6,0,n],scale:[.45,1.42,.6]}));B=[0,.24*i,-.15*i*H[2]],z.push(Q.sphere(.04*i,e.fur,{at:[0,.24*i,-.17*i*H[2]]}));break;case`raccoon`:{let t=Yu(e,r);k.push(...t.main),A.push(...t.plain),he(t.mouth),B=[0,.18*i,-.15*i*H[2]],z.push(Zu(e,B));break}case`sea-otter`:case`otter`:{let t=lp(e,r,H,!m&&!e.extras?.some(e=>e===`cap`||e===`officer-cap`||e===`bun`||e===`sunhat`||e===`spare-hat`||e===`chef-hat`||e===`scrub-cap`));k.push(...t.outlined),A.push(...t.plain),P=t.mouth,M.push(...t.smile),B=[wf.tail[0]*i,wf.tail[1]*i,wf.tail[2]*i*H[2]],z.push(m?Cf(e,B):qf(e,H));break}case`pelican`:{let t=qd(e,r);k.push(...t.main),A.push(...t.plain),ee.push(...t.top),F.push(...t.topPlain),L.push(...t.jaw),ne.push(...t.jawPlain),re=t.hinge,I=t.swing,P=t.mouth,B=[0,.3*i,-.2*i],z.push(...Kd(e,B));break}case`gecko`:{if(e.sculpted){let t=vm(e,r);k.push(...t.outlined),A.push(...t.plain),ee.push(...t.top),F.push(...t.topPlain),L.push(...t.jaw),ne.push(...t.jawPlain),re=t.hinge,I=t.swing,ie=t.tongue,ae=t.tongueAt,P=t.mouth,B=[jp.tail[0]*i,jp.tail[1]*i,jp.tail[2]*i],z.push(_m(e));break}k.push(Q.sphere(a,e.fur,{at:[0,o,0],scale:[1.18,.9,1.08]},26)),k.push(Q.sphere(.6*a,e.light,{at:[0,o-.45*a,.5*a],scale:[1.3,.5,.8]}));for(let t of[-1,1])k.push(Q.sphere(.3*a,e.fur,{at:f(t*c,l+.06*a,-.12*a),rot:p(t*c),scale:[1,1,.6]})),A.push(Q.sphere(.03*a,ih,{at:[t*.14*a,o-.05*a,1.06*a]}));let t=e.ear??`#FF9A3C`;for(let[e,n]of[[0,.78],[-.51,.65],[.52,.64],[-.78,.19],[.78,.14],[.1,.45]])A.push(Q.sphere(.09*a,t,{at:[e*a*1.12,o+n*a*.9,Math.sqrt(Math.max(.05,1-e*e-n*n))*a*1.05],scale:[1,1,.4]}));for(let[e,n]of[[.9,.4],[-.9,.42],[2.4,.36],[-2.4,.3],[3.14,.42],[.5,.28],[-.4,.24]])O.push(Q.sphere(.022*i,t,{at:[Math.sin(e)*.158*i*H[0],n*i,Math.cos(e)*.158*i*H[2]],scale:[1,1,.45]}));P=f(0,-.32*a,.02*a),M.push(Q.torus(.2*a,.02*a,oh,{rot:[0,0,Math.PI]},Math.PI)),B=[0,.16*i,-.15*i*H[2]];for(let n=0;n<8;n++){let r=n/7;z.push(Q.sphere((.065-r*.04)*i,n%2?t:e.fur,{at:[Math.sin(r*2.2)*.12*i,(.1+Math.sin(r*Math.PI)*.08+r*.12)*i,(-.2-r*.32)*i*H[2]],scale:[1,.85,1.2]}))}break}case`hen`:{let t=ef(e,r);k.push(...t.main),A.push(...t.plain),P=t.mouth;let n=rf(e);B=n.root,z.push(...n.parts);break}case`hornbill`:{let t=Od(e,r,!!e.extras?.some(e=>e===`officer-cap`||e===`cap`));k.push(...t.main),A.push(...t.plain),ee.push(...t.beakTop),F.push(...t.beakTopPlain),L.push(...t.jaw),ne.push(...t.jawPlain),re=t.jawAt,P=t.mouth,I=e.open?{rest:[.03,.102],talk:[.07,.238]}:{rest:[0,0],talk:[.1,.34]},B=[dd[0]*i,dd[1]*i,dd[2]*i],z.push(...Cd(e,B));break}}let ge=[...k,...A];e.hairdo&&Ch(e.hairdo,r,k);for(let t of e.extras??[]){if(t===`round-glasses`&&h)k.push(...Cp(r,`#5FBFA0`,c/a,l/a));else if(T&&t===`glasses`){let e=`#E8A92A`,t=.34*a,n=o+l,r=1.25*a;for(let i of[-1,1]){k.push(Q.torus(t,.025*a,e,{at:[i*c,n,r]}));let o=1.035*a-c-t;k.push(Q.capsule(.02*a,Math.hypot(o,r),e).rotateX(-Math.PI/2).rotateY(-i*Math.atan2(o,r)).translate(i*(c+t+o/2),n,r/2))}k.push(Q.capsule(.023*a,2*Math.max(0,c-t),e,{at:[0,n,r],rot:[0,0,Math.PI/2]}))}else if(t===`glasses`||t===`round-glasses`){let e=t===`glasses`?`#E8A92A`:`#5FBFA0`,n=(t===`glasses`?.2:.26)*a*(T?Cm.glasses:1),r=C?.12:.06;for(let t of[-1,1])k.push(Q.torus(n,.03*a,e,{at:f(t*c,l,r*a),rot:[C?-.2:0,p(t*c)[1],0]}));k.push(Q.capsule(.025*a,c*2-n*2,e,{at:f(0,l+.03*a,(C?.08:r+.02)*a),rot:[0,0,Math.PI/2]}))}if(t===`mailbag`&&e.species===`hornbill`){let t=xd(e);D.push(...t.main),O.push(...t.plain),ce=t.strap}else if(t===`mailbag`){let e=`#C98A55`;D.push(Q.torus((v||_?.185:.168*V)*i,.013*i,e,{at:[0,.37*i,0],rot:[Math.PI/2,.75,0],scale:[1,1,H[2]]})),D.push(Q.rbox(.16*i,.13*i,.07*i,.02*i,e,{at:[-.2*i*V,.22*i,.04*i],rot:[0,-.5,0]})),D.push(Q.rbox(.165*i,.06*i,.075*i,.02*i,`#A86E44`,{at:[-.2*i*V,.27*i,.045*i],rot:[0,-.5,0]})),O.push(Q.box(.09*i,.05*i,.008*i,lh,{at:[-.21*i*V,.31*i,.03*i],rot:[0,-.5,.15]})),O.push(Q.box(.022*i,.022*i,.004*i,`#FF6FAE`,{at:[-.185*i*V,.325*i,.04*i],rot:[0,-.5,.15]}))}if(t===`bun`){let e=`#F4F0F6`;if(h){let t=Sp(r,e);k.push(...t.outlined),A.push(...t.plain)}else T?(k.push(Q.sphere(a,e,{at:[0,o+.38*a,-.16*a],scale:[1.025,.58,.95],rot:[-.32,0,0]},40)),k.push(Q.sphere(.325*a,e,{at:[0,o+1.105*a,-.32*a]},24)),k.push(Q.capsule(.035*a,.74*a,`#FF6FAE`,{at:[0,o+1.12*a,-.32*a],rot:[0,0,-1.25]})),A.push(Q.sphere(.08*a,`#FF9CC8`,{at:[.38*a,o+1.246*a,-.32*a]}))):(k.push(Q.sphere(a,e,{at:[0,o+.4*a,-.12*a],scale:[1.08,.7,1.04]},26)),k.push(Q.sphere(.34*a,e,{at:[0,o+1.08*a,-.3*a]},18)),k.push(Q.capsule(.035*a,.62*a,`#FF6FAE`,{at:[.05*a,o+1.12*a,-.3*a],rot:[0,0,1.25]})),A.push(Q.sphere(.08*a,`#FF9CC8`,{at:[.4*a,o+1.23*a,-.3*a]})))}if(t===`pakama`){let e=.255*i,t=.166*i*V;for(let n=0;n<30;n++)D.push(Q.torus(t,.026*i,n%2?`#B9404A`:`#E0645A`,{at:[0,e,0],rot:[Math.PI/2,0,n/30*Math.PI*2],scale:[1,1,.75]},Math.PI*2/30+.004));O.push(Q.torus(t+.02*i,.005*i,`#FFE3C8`,{at:[0,e,0],rot:[Math.PI/2,0,0]}));let n=-.07*i*V,r=Math.sqrt(Math.max(0,t*t-n*n))*H[2]+.02*i;D.push(Q.sphere(.038*i,`#E0645A`,{at:[n,e,r],scale:[1.2,1,.8]}));for(let[t,a]of[.25,-.2].entries()){let o=[n+(t?.035:-.03)*i,e-.075*i,r-.005*i];D.push(Q.rbox(.05*i,.11*i,.016*i,.008*i,t?`#B9404A`:`#E0645A`,{at:o,rot:[-.12,0,a]})),O.push(Q.box(.052*i,.012*i,.004*i,`#FFE3C8`,{at:[o[0]+Math.sin(-a)*-.02*i,o[1]-.025*i,o[2]+.01*i],rot:[-.12,0,a]}))}}if(t===`moustache`)for(let e of[-1,1])k.push(Q.capsule(.08*a,.24*a,`#F4EFF4`,{at:[e*.18*a,o-.33*a,.95*a],rot:[0,0,e*1.15]}));if(t===`cap`&&h){let t=mp(e,r);k.push(...t.outlined),A.push(...t.plain)}else if(t===`cap`){let t=e.species===`beaver`;k.push(Q.sphere(a,`#8FC9F5`,{at:[0,o+(t?.66:.46)*a,-.06*a],rot:[t?-.53:-.4,0,0],scale:[1.12,.72,1.06]})),k.push(Q.cyl(.5*a,.5*a,.06*a,`#6FB0E6`,{at:[0,o+.42*a,-1*a],rot:[.35,0,0],scale:[1,1,1.3]})),k.push(Q.box(.5*a,.08*a,.06*a,`#6FB0E6`,{at:[0,o+(t?.68:.55)*a,.86*a],rot:[-.55,0,0]}))}if(t===`officer-cap`&&k.push(...Ap(a,o)),t===`scarf`&&e.species===`beaver`?(D.push(Q.torus(.15*i,.032*i,`#FF8FB8`,{at:[0,.521*i,0],rot:[1.71,0,0],scale:[1,1.1,1]})),D.push(Q.rbox(.065*i,.14*i,.025*i,.012*i,`#FF8FB8`,{at:[.038*i,.443*i,.157*i],rot:[-.15,.15,-.16]}))):t===`scarf`&&(D.push(Q.torus(.255*i,.05*i,`#FF8FB8`,{at:[0,.54*i,.02*i],rot:[Math.PI/2,0,0]},Math.PI*2)),D.push(Q.rbox(.09*i,.24*i,.04*i,.015*i,`#FF8FB8`,{at:[.12*i,.42*i,.27*i],rot:[.25,0,-.15]}))),t===`bib`&&D.push(Q.sphere(.2*i,`#A8DCFF`,{at:[0,.48*i,.2*i],scale:[1.1,.55,.45]})),t===`phone`){let e=[0,.42*i,.25*i*H[2]],t=-2.3,n=[t,0,0],r=[0,-Math.sin(t),Math.cos(t)];le.push(Q.rbox(.13*i,.21*i,.022*i,.016*i,`#6B5BA8`,{at:e,rot:n})),ue.push(Q.rbox(.11*i,.18*i,.006*i,.012*i,`#BFE9FF`,{at:(t=>[e[0]+r[0]*t,e[1]+r[1]*t,e[2]+r[2]*t])(.012*i),rot:n}))}if(t===`cane`){let e=.017*i,t={x:-.065*i,y:-.125*i,z:.03*i},n=.04*i,r=[new J(t.x-n,-s[1],t.z)];for(let e=0;e<=16;e++){let i=Math.PI-e/16*Math.PI*1.12;r.push(new J(t.x+Math.cos(i)*n,t.y+Math.sin(i)*n,t.z))}let a=new we;for(let e=1;e<r.length;e++)a.add(new bt(r[e-1],r[e]));R.L.push(ic(new Le(a,64,e,10,!1),`#B07A4A`,{},!0));let o=r[r.length-1];R.L.push(Q.sphere(e,`#B07A4A`,{at:[o.x,o.y,o.z]},12)),R.L.push(Q.cyl(e*1.15,e*1.25,.03*i,`#4A3F4F`,{at:[r[0].x,r[0].y+.012*i,r[0].z]}))}if(ph(t)){let n=gh(t,r,e);if(h)for(let e of[...n.body,...n.bodyPlain])e.scale(1.16,1,1.2);k.push(...n.head),A.push(...n.headPlain),D.push(...n.body),O.push(...n.bodyPlain),R.L.push(...n.armL),R.R.push(...n.armR)}}let _e=new ct,ve=new ct,ye=new ct;ye.position.y=de;let be=new ct,xe=new ct;if(be.position.set(-s[0],s[1],s[2]),xe.position.set(s[0],s[1],s[2]),_e.add(dc((g?.3:.2*V)*i*1.3,t),ve),ve.add(lc(D,O,t),ye,be,xe),y&&U){let n=cc(of(e,U.color),t);n.name=`hen-top`,ve.add(n)}let Se,Ce;if(w){let n=n=>{let{foot:r,detail:i,pivot:a}=wu(e,n);return wh([r],a,t,i)};Se=n(-1),Ce=n(1),ve.add(Se,Ce)}ce&&(ve.add(cc(ce,t)),qs(ce,{bias:-bd*i}));let W=le.length?lc(le,ue,t):null;W&&ve.add(W);let Te=lc(k,A,t);ye.add(Te);let G=new ct;G.position.y=o+l;let Ee=nu(G,{...n,lid:e.extras?.includes(`lids`)?e.light:void 0},ge,{x:c,y:o+l,size:u,R:a,lift:x?.009*a:void 0,yaw:x?e=>Math.sign(e)*jp.eyeYaw:e=>p(e)[1]*Ac.turn},t);Ee&&ye.add(Ee),G.userData.eyeBox={size:u*n.height,x:c,z:f(c,l,d)[2]+.07*a};let De=new ct,Oe=new ct;for(let e of[De,Oe])e.position.set(...P);M.length&&De.add(lc([],M,t)),Oe.add(lc([],[Q.sphere(.17*a,oh,{scale:[1.1,.9,.35]}),Q.sphere(.09*a,sh,{at:[0,-.06*a,.03*a],scale:[1.3,.6,.5]})],t)),h&&(Oe.rotation.x=.42,Oe.position.z-=.025*a),(C||w)&&(Oe.rotation.x=.42),Oe.scale.setScalar(.001),Oe.visible=!1,e.species===`moose`&&(De.rotation.x=Oe.rotation.x=.36),ye.add(G,De,Oe);let ke;C&&e.open&&(ke=e=>void(De.scale.y=1+.45*e)),e.species===`beaver`&&(ke=e=>{let t=Math.sqrt(e);if(De.scale.set(1-.08*e,.86+.38*e,1),Ee){let e=e=>Math.min(1,Math.abs(e.rotation.z)/2.3);iu(Ee,0,(t*.022+e(be)*.04)*a),iu(Ee,1,(t*.016+e(xe)*.04)*a)}});let Ae,K=null;if(y)Ae=tf(e,a,t),De.add(Ae.top,Ae.bottom),Ae.open(0);else if(re){let e=wh(ee,re,t,F),n=new ct;n.position.set(...re);for(let e of[...L,...ne])e.translate(-re[0],-re[1],-re[2]);n.add(lc(L,ne,t)),ae&&(K=wh([],ae,t,ie),K.position.set(ae[0]-re[0],ae[1]-re[1],ae[2]-re[2]),n.add(K)),ye.add(e,n),Ae={top:e,bottom:n,k:0,open(t){this.k=t,e.rotation.x=-(I.rest[0]+I.talk[0]*t),n.rotation.x=I.rest[1]+I.talk[1]*t}},Ae.open(0)}let je=null;N.length&&(je=wh(N,e.species===`pony`?[0,o+.6*a,0]:[0,o+.5*a,-.6*a],t),ye.add(je)),be.add(lc(R.L,oe.L,t)),xe.add(lc(R.R,oe.R,t));let Me=null;z.length&&(Me=wh(z,e.species===`unicorn`?[0,.29*i,-.15*i]:B,t,se),ve.add(Me));let q=h||C||w||y?e=>{let t=Math.min(1,e/.16),n=(1+.12*Math.sin(t*Math.PI))*(1-(1-t)**3)*(1-Math.max(0,(e-.8)/.2)**2),r=Math.sin(e*Math.PI*7);y?xe.rotation.set(1.32*n,0,n*(1.97+r*.22)):xe.rotation.set(-.35*n,0,n*(1.72+r*.3)),be.rotation.z=-.14*n}:void 0,Ne;if(x&&Ae){let e=Ae;Ne=Sm({open:t=>e.open(t),jaw:e.bottom,tongue:K,body:ve,head:ye,armL:be,armR:xe,tail:Me,eyes:G,brow:Ee?(e,t)=>iu(Ee,e,t):void 0,R:a})}return{root:_e,body:ve,head:ye,eyes:G,mouth:De,talk:Oe,muzzle:me?()=>lu(ye,Te.children[0],De,Oe,a,e.open?`grin`:C?`pony`:`smile`,t):void 0,expression:ke,speech:Ne,wave:q,open:(!!e.open||e.smile===`teeth`)&&M.length>0&&!h,beak:Ae,armL:be,armR:xe,legL:Se,legR:Ce,tail:Me,mane:je,height:i,radius:g?.3*i:y?.272*i*V:h?wf.radius*i*V:.16*i*V,phone:W,face:{R:a,headY:o,mouth:P}}}function Sh(e,t,n,r,i,a){let o=new T().compose(new J(...t),new ut().setFromEuler(new te(...n)),new J(1,1,1)),s=(e,t,n)=>{let r=new J(e,t,n).applyMatrix4(o);return[r.x,r.y,r.z]},c=a*1.3;for(let t of[0,1]){let i=c+2.4+t*1.6;e.push(Q.sphere(r*.75,`#5FBF8A`,{at:s(Math.cos(i)*r*1.2,Math.sin(i)*r*1.2,.001),rot:[n[0],n[1],i],scale:[1.6,.6,.25]}))}for(let t=0;t<5;t++){let a=c+t/5*Math.PI*2;e.push(Q.sphere(r*.62,i,{at:s(Math.cos(a)*r*.62,Math.sin(a)*r*.62,.003),rot:n,scale:[1,1,.3]}))}e.push(Q.sphere(r*.3,`#FFE9A8`,{at:s(0,0,.006),rot:n,scale:[1,1,.3]}))}function Ch(e,t,n){let{R:r,headY:i}=t,a=e.color;if(e.style===`long`)n.push(Sf(a,t));else{n.push(Q.sphere(.92*r,a,{at:[0,i+.36*r,-.08*r],scale:[1.05,.68,1.06]},48));for(let[e,t,o,s]of[[0,.25,0,.35],[-.3,.3,-.35,.45],[.3,.3,.35,.45],[-.16,-.1,-.15,.05],[.16,-.1,.15,.05],[-.42,-.25,-.55,-.2],[.42,-.25,.55,-.2],[0,-.45,0,-.45],[-.12,.55,-.2,.9],[.14,.56,.25,.95]]){let c=Math.sqrt(Math.max(0,1-e*e-(t+.08)**2))*.68+.36;n.push(Q.cone(.17*r,.42*r,a,{at:[e*r,i+(c+.06)*r,t*r],rot:[s,0,-o]}))}}}function wh(e,t,n,r=[]){let i=new ct;i.position.set(...t);for(let n of[...e,...r])n.translate(-t[0],-t[1],-t[2]);return i.add(lc(e,r,n)),i}var Th={brow:0,slope:0,ask:0,lid:0,cheek:0,slant:0,shut:0,arc:0,wink:0,x:0,y:0,width:0,curl:0,jaw:0},Eh={neutral:Th,curious:{ask:.5,lid:-.1,cheek:.15,x:.08,y:.07,width:.105,curl:.03,jaw:.29},focused:{brow:-.16,slope:-.42,lid:.38,slant:-.36,cheek:.24,y:-.1,width:.14,curl:.01},worried:{brow:.07,slope:.51,lid:.56,slant:.48,cheek:.16,y:.04,width:.145,curl:-.078,jaw:.07},wince:{brow:-.22,slope:.42,shut:1,arc:-.22,slant:.32,width:.14,curl:-.095},surprised:{brow:.48,lid:-.23,y:.1,width:.114,jaw:.88},relieved:{brow:.04,slope:.11,shut:1,arc:-.35,width:.21,curl:.11,jaw:.04},delighted:{brow:.24,shut:1,arc:.53,width:.265,curl:.136,jaw:.97},wink:{ask:.41,cheek:.38,wink:1,arc:.39,width:.23,curl:.12,jaw:.49}},Dh=Object.keys(Eh),Oh=Object.keys(Th),kh=class{rig;drawEyes;drawMouth;pose={...Th};goal={...Th};amount=0;strength=0;constructor(e){this.rig=e,this.drawEyes=ou(e.eyes),this.drawMouth=e.muzzle?.()}set(e,t=1,n=0,r=0){let i=Eh[e];this.strength=e===`neutral`?0:g(t);for(let e of Oh)this.goal[e]=(i[e]??0)*this.strength;this.goal.x=g(this.goal.x+n*.23,-.26,.26),this.goal.y=g(this.goal.y+r*.19,-.23,.23)}update(e,t=0,n=.5){let r=this.pose,i=h(e,29),a=h(e,17),o=h(e,12);for(let e of Oh){let t=e===`x`||e===`y`?i:e===`jaw`||e===`width`||e===`curl`?o:a;r[e]=Math.abs(r[e]-this.goal[e])<1e-4?this.goal[e]:_(r[e],this.goal[e],t)}this.amount=_(this.amount,this.strength,o),this.drawEyes?.(r);let{beak:s}=this.rig;s&&s.open(s.k+(1-s.k)*r.jaw*.63*(1-t)),this.drawMouth?.(r,this.amount,t,n)}},Ah=class{rig;nextBlink=.8+Math.random()*3;blink=-1;level=0;acting;voices;constructor(e,t){this.rig=e,this.voices=t===void 0?[]:typeof t==`string`?[t]:t}express(e,t=1,n=0,r=0){(this.acting||e!==`neutral`&&t||n||r)&&(this.acting??=new kh(this.rig),this.acting.set(e,t,n,r))}update(e){let{eyes:t,mouth:r,talk:i,open:a}=this.rig;this.nextBlink-=e,this.nextBlink<=0&&(this.blink=0,this.nextBlink=Math.random()<.2?.25:2.2+Math.random()*3.5);let o=1;this.blink>=0&&(this.blink+=e/.16,o=1-.9*n(Math.min(1,this.blink)),this.blink>=1&&(this.blink=-1)),this.rig.blink?this.rig.blink(o):t.scale.y=o;let s=0,c=.5;for(let e of this.voices){let t=v(e);t>s&&(s=t,(this.rig.speech||this.acting)&&(c=u(e)))}this.level+=(s-this.level)*(1-Math.exp(-e*(s>this.level?30:14)));let l=this.level;if(this.rig.speech)this.rig.speech.update(e,l,c);else if(this.rig.beak)this.rig.beak.open(l);else if(this.rig.expression)r.visible=!0,i.visible=!1,this.rig.expression(l);else if(a)r.scale.set(1+.15*l,1+.9*l,1);else{let e=l>.04;i.visible=e,r.visible=!e,e&&i.scale.set(.55+.45*l,Math.min(1,.25+l),1)}this.acting?.update(e,l,c)}},jh=`#2B2330`;function Mh(e){let t=e.eyes.userData.eyeBox;if(t)return t;let n=new tt;e.eyes.traverse(e=>{let t=e.geometry;t&&(t.computeBoundingBox(),t.boundingBox&&n.union(t.boundingBox))});let r=(n.max.y-n.min.y)/2;return{size:r,x:Math.max(r*.9,n.max.x-r*.78),z:n.max.z}}function Nh(e,t,n,r,i,a=1){let{size:o,x:s,z:c}=e,l=o*Math.max(.02,.47*n-.46);return{white:Q.sphere(o*1.12*n,`#FFFFFF`,{at:[t*s,0,c-o*.42],scale:[.86,1,.42]}),dark:[Q.sphere(o*.46*a,jh,{at:[t*s+r*o,i*o,c+l],scale:[1,1,.35]},12),Q.sphere(o*.14*Math.max(.5,a),`#FFFFFF`,{at:[t*s+(r-.06)*o,(i+.12)*o,c+l+o*.14]},8)]}}function Ph(e,t,n){let r=Mh(t),{size:i,x:a,z:o}=r,s=new ct,c=[],l=(e,t,r=[],i=[])=>s.add(lc([e.white,t.white,...i],[...e.dark,...t.dark,...r],n)),u=t.face.mouth,d=()=>Q.sphere(i*.5,`#FF7FA5`,{at:[u[0]-t.eyes.position.x,u[1]-t.eyes.position.y-i*.55,u[2]-t.eyes.position.z+i*.25],scale:[.8,1.15,.45]},10);if(e===`crossed`)l(Nh(r,-1,1,.44,-.3),Nh(r,1,1,-.44,-.3));else if(e===`soaked`){let e=[-1.5,.2,1.6].map((e,t)=>Q.sphere(i*.2,`#8FD3F7`,{at:[e*a*.8,i*(1.5-t*.22),o-i*.3],scale:[.75,1.3,.75]},8));l(Nh(r,-1,1.05,-.4,.38,.8),Nh(r,1,1.05,-.3,-.42,.8),e,[d()])}else if(e===`dazzled`)l(Nh(r,-1,1.38,0,.04,.66),Nh(r,1,1.38,0,.04,.66));else if(e===`dizzy`){let e=[-1,1].map(e=>Q.sphere(i*1.2,`#FFFFFF`,{at:[e*a,0,o-i*.42],scale:[.86,1,.42]}));s.add(lc(e,[d()],n));for(let e of[-1,1]){let t=lc([],[Q.torus(i*.62,i*.09,jh,{},Math.PI*1.55),Q.torus(i*.3,i*.09,jh,{rot:[0,0,2.2]},Math.PI*1.6),Q.sphere(i*.1,jh,{scale:[1,1,.4]},8)],n);t.position.set(e*a,0,o+i*.06),t.scale.set(.86,1,1),s.add(t),c.push(t)}}else{let e=Nh(r,-1,1.15,.1,.1,.9),t=Q.torus(i*.55,i*.1,jh,{at:[a,-i*.2,o],rot:[0,0,0]},Math.PI),c=[Q.sphere(i*.62,`#FFE3F0`,{at:[a*1.25,i*1.1,o-i*.2]},10),Q.sphere(i*.46,`#FFFFFF`,{at:[a*.7,i*1.3,o-i*.1]},10),Q.sphere(i*.38,`#FFD0E4`,{at:[a*1.7,i*.7,o-i*.3]},10)];s.add(lc([e.white,...c],[...e.dark,t],n))}return s.position.copy(t.eyes.position),s.visible=!1,t.eyes.parent?.add(s),{root:s,spin:c}}function Fh(e,t){let n=new Map,r=null;return{show(i){if(i!==r){if(r&&(n.get(r).root.visible=!1),r=i,i){let r=n.get(i);r||n.set(i,r=Ph(i,e,t)),r.root.visible=!0}e.eyes.visible=!i}},get face(){return r},update(e){if(r===`dizzy`)for(let t of n.get(`dizzy`).spin)t.rotation.z-=e*7}}}function Ih(e,t){let n=Fh(e,t);return{on(e){n.show(e?`crossed`:null)},get crossed(){return n.face===`crossed`}}}function Lh(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function Rh(e,t,n){let r=Math.imul(e,374761393)+Math.imul(t,668265263)+Math.imul(n,0x85ebca77);return r=Math.imul(r^r>>>13,0x4bf19f61),((r^r>>>16)>>>0)/4294967296}function zh(e,t,n){let r=0,i=1,a=0;for(let o=0;o<3;o++){let s=Math.floor(e),c=Math.floor(t),l=e-s,u=t-c,d=l*l*(3-2*l),f=u*u*(3-2*u),p=Rh(s,c,n+o),m=Rh(s+1,c,n+o),h=Rh(s,c+1,n+o),g=Rh(s+1,c+1,n+o);r+=i*(p+(m-p)*d+(h-p)*f+(p-m-h+g)*d*f),a+=i,i*=.5,e*=2.03,t*=2.03}return r/a*2-1}function Bh(e,t,n,r={}){for(let t of Object.keys(e.attributes))t!==`position`&&t!==`normal`&&e.deleteAttribute(t);let[i,a,o]=r.rot??[0,0,0];e.applyMatrix4(new T().compose(new J(...r.at??[0,0,0]),new ut().setFromEuler(new te(i,a,o,`YXZ`)),new J(...r.scale??[1,1,1])));let s=new Y(t),c=e.attributes.position.count,l=new Float32Array(c*3);for(let e=0;e<c;e++)l.set([s.r,s.g,s.b],e*3);return e.setAttribute(`color`,new Re(l,3)),e.setAttribute(`tint`,new Re(new Float32Array(c).fill(n),1)),e}function Vh(e,t,n,r,i,a=[6,4],o){let s=new _t(e,a[0],a[1]),c=s.attributes.position;for(let t=0;t<c.count;t++){let n=c.getX(t),r=c.getY(t),a=c.getZ(t),o=1+.13*Math.sin(n*3.1/e+i)*Math.cos(a*2.7/e+i*1.3)+.07*Math.sin(r*4.3/e+i*.7);c.setXYZ(t,n*o,r*o,a*o)}return Bh(s,t,1,{at:n,scale:r,rot:o})}function Hh(e){let t=Ds(e,!1);for(let t of e)t.dispose();return t}var Uh=null;function Wh(){if(Uh)return Uh;let e=new S({vertexColors:!0,gradientMap:Ps()});return e.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute float tint;`).replace(`#include <color_vertex>`,`vColor = vec4(1.0);
      #if defined( USE_COLOR_ALPHA )
        vColor *= color;
      #elif defined( USE_COLOR )
        vColor.rgb *= color;
      #endif
      #ifdef USE_INSTANCING_COLOR
        vColor.rgb *= mix(vec3(1.0), instanceColor.rgb, tint);
      #endif`)},e.customProgramCacheKey=()=>`tinted-toon`,Uh=e}export{tc as $,cl as A,Ec as B,al as C,Z as Ct,nl as D,jc as E,Ul as F,ic as G,Tc as H,su as I,oc as J,dc as K,Cc as L,ru as M,ll as N,Ic as O,$c as P,lc as Q,Sc as R,Bu as S,lo as St,rl as T,yc as U,Dc as V,Q as W,$ as X,nc as Y,cc as Z,xh as _,cs as _t,zh as a,Js as at,bh as b,no as bt,Ah as c,Rs as ct,Fh as d,Ds as dt,ec as et,Dh as f,As as ft,vh as g,os as gt,hh as h,gs as ht,Wh as i,Qs as it,Xc as j,nu as k,Ih as l,Ls as lt,mh as m,ys as mt,Vh as n,Bs as nt,Rh as o,Ms as ot,kh as p,Cs as pt,ac as q,Bh as r,qs as rt,Lh as s,Fs as st,Hh as t,$s as tt,Mh as u,Ps as ut,_h as v,uo as vt,sl as w,wp as x,po as xt,yh as y,mo as yt,Oc as z};
//# chunkId=dd3b58a4-dcf6-54ef-8f7b-9df3d408729b