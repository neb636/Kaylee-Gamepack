import{Co as e,Gd as t,Ml as n,Op as r,So as i,To as a,Ud as o,Vd as s,Wd as c,_o as l,bo as u,go as d,vo as f,yo as p,zd as m}from"./index-BBX2oCHE.js";import{A as h,Ar as g,B as _,Bn as v,Br as y,C as b,Cr as x,Ct as S,D as C,Dr as w,Dt as T,E,Er as D,Et as O,F as k,Fn as A,Fr as j,Ft as M,G as ee,H as N,Ht as P,Ir as te,J as F,Jn as ne,Jt as I,K as re,Kn as ie,L as ae,Ln as oe,Lr as L,Lt as R,M as se,Mn as ce,Mr as le,Mt as z,N as ue,Nn as B,Nr as de,Nt as fe,O as pe,Or as me,Ot as V,P as he,Pn as ge,Pr as _e,Pt as H,R as ve,Rn as ye,Rr as be,S as xe,Sr as U,St as Se,T as Ce,Tt as we,U as Te,Ut as Ee,Vn as W,Vt as De,Xn as Oe,Y as ke,Yn as Ae,Zt as G,_t as je,a as K,b as Me,br as Ne,ct as q,d as Pe,dr as Fe,dt as Ie,f as Le,fr as Re,g as ze,gr as Be,gt as Ve,h as He,ht as Ue,jr as We,jt as Ge,k as Ke,kr as qe,l as Je,lr as Ye,mr as Xe,mt as Ze,n as Qe,nn as $e,nr as et,pr as tt,qn as nt,r as rt,rr as it,s as at,sr as ot,st,t as ct,tn as lt,u as ut,ur as dt,v as ft,vr as pt,vt as mt,w as ht,wr as gt,wt as _t,x as vt,xr as yt,y as J,yr as bt,z as xt,zn as St,zr as Ct,zt as wt}from"./tune-B9OprA7p.js";function Tt(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function Et(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var Y={alphahash_fragment:`#ifdef USE_ALPHAHASH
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
}`},X={common:{diffuse:{value:new J(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new S},alphaMap:{value:null},alphaMapTransform:{value:new S},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new S}},envmap:{envMap:{value:null},envMapRotation:{value:new S},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new S}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new S}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new S},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new S},normalScale:{value:new U(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new S},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new S}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new S}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new S}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new J(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new J(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new S},alphaTest:{value:0},uvTransform:{value:new S}},sprite:{diffuse:{value:new J(0xffffff)},opacity:{value:1},center:{value:new U(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new S},alphaMap:{value:null},alphaMapTransform:{value:new S},alphaTest:{value:0}}},Dt={basic:{uniforms:L([X.common,X.specularmap,X.envmap,X.aomap,X.lightmap,X.fog]),vertexShader:Y.meshbasic_vert,fragmentShader:Y.meshbasic_frag},lambert:{uniforms:L([X.common,X.specularmap,X.envmap,X.aomap,X.lightmap,X.emissivemap,X.bumpmap,X.normalmap,X.displacementmap,X.fog,X.lights,{emissive:{value:new J(0)},envMapIntensity:{value:1}}]),vertexShader:Y.meshlambert_vert,fragmentShader:Y.meshlambert_frag},phong:{uniforms:L([X.common,X.specularmap,X.envmap,X.aomap,X.lightmap,X.emissivemap,X.bumpmap,X.normalmap,X.displacementmap,X.fog,X.lights,{emissive:{value:new J(0)},specular:{value:new J(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Y.meshphong_vert,fragmentShader:Y.meshphong_frag},standard:{uniforms:L([X.common,X.envmap,X.aomap,X.lightmap,X.emissivemap,X.bumpmap,X.normalmap,X.displacementmap,X.roughnessmap,X.metalnessmap,X.fog,X.lights,{emissive:{value:new J(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Y.meshphysical_vert,fragmentShader:Y.meshphysical_frag},toon:{uniforms:L([X.common,X.aomap,X.lightmap,X.emissivemap,X.bumpmap,X.normalmap,X.displacementmap,X.gradientmap,X.fog,X.lights,{emissive:{value:new J(0)}}]),vertexShader:Y.meshtoon_vert,fragmentShader:Y.meshtoon_frag},matcap:{uniforms:L([X.common,X.bumpmap,X.normalmap,X.displacementmap,X.fog,{matcap:{value:null}}]),vertexShader:Y.meshmatcap_vert,fragmentShader:Y.meshmatcap_frag},points:{uniforms:L([X.points,X.fog]),vertexShader:Y.points_vert,fragmentShader:Y.points_frag},dashed:{uniforms:L([X.common,X.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Y.linedashed_vert,fragmentShader:Y.linedashed_frag},depth:{uniforms:L([X.common,X.displacementmap]),vertexShader:Y.depth_vert,fragmentShader:Y.depth_frag},normal:{uniforms:L([X.common,X.bumpmap,X.normalmap,X.displacementmap,{opacity:{value:1}}]),vertexShader:Y.meshnormal_vert,fragmentShader:Y.meshnormal_frag},sprite:{uniforms:L([X.sprite,X.fog]),vertexShader:Y.sprite_vert,fragmentShader:Y.sprite_frag},background:{uniforms:{uvTransform:{value:new S},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Y.background_vert,fragmentShader:Y.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new S}},vertexShader:Y.backgroundCube_vert,fragmentShader:Y.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Y.cube_vert,fragmentShader:Y.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Y.equirect_vert,fragmentShader:Y.equirect_frag},distance:{uniforms:L([X.common,X.displacementmap,{referencePosition:{value:new x},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Y.distance_vert,fragmentShader:Y.distance_frag},shadow:{uniforms:L([X.lights,X.fog,{color:{value:new J(0)},opacity:{value:1}}]),vertexShader:Y.shadow_vert,fragmentShader:Y.shadow_frag}};Dt.physical={uniforms:L([Dt.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new S},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new S},clearcoatNormalScale:{value:new U(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new S},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new S},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new S},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new S},sheen:{value:0},sheenColor:{value:new J(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new S},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new S},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new S},transmissionSamplerSize:{value:new U},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new S},attenuationDistance:{value:0},attenuationColor:{value:new J(0)},specularColor:{value:new J(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new S},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new S},anisotropyVector:{value:new U},anisotropyMap:{value:null},anisotropyMapTransform:{value:new S}}]),vertexShader:Y.meshphysical_vert,fragmentShader:Y.meshphysical_frag};var Ot={r:0,b:0,g:0},kt=new _t,At=new S;At.set(-1,0,0,0,1,0,0,0,1);function jt(e,t,n,r,i,a){let o=new J(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t){let r=!1,i=p(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function h(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new we(new ut(1,1,1),new Ae({name:`BackgroundCubeMaterial`,uniforms:qe(Dt.backgroundCube.uniforms),vertexShader:Dt.backgroundCube.vertexShader,fragmentShader:Dt.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(kt.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(At),l.material.toneMapped=Me.getTransfer(i.colorSpace)!==nt,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new we(new Ee(2,2),new Ae({name:`BackgroundMaterial`,uniforms:qe(Dt.background.uniforms),vertexShader:Dt.background.vertexShader,fragmentShader:Dt.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=Me.getTransfer(i.colorSpace)!==nt,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function g(t,r){t.getRGB(Ot,j(e)),n.buffers.color.setClear(Ot.r,Ot.g,Ot.b,r,a)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:m,addToRenderList:h,dispose:_}}function Mt(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function Nt(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function Pt(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(Ct(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),f=n.logarithmicDepthBuffer===!0&&d===!1;n.reversedDepthBuffer===!0&&d===!1&&Ct(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&d===!0&&Ct(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function Ft(e){let t=this,n=null,r=0,i=!1,a=!1,o=new P,s=new S,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var It=class extends w{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new ht(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new ut(5,5,5),i=new Ae({name:`CubemapFromEquirect`,uniforms:qe(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new we(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=Ze),new xe(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},Lt=256,Rt=3,zt=20,Bt=256,Vt=16,Ht=3,Ut=new x,Wt=new J,Gt=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new xe(1,10,null),this._boxMesh=new we(new ut(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=Ut}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(Wt));let h=new xe(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Qt(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Zt(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Lt,de(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?Lt:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=Kt(e,!1,!1),n=Math.log2(e)-Rt;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Kt(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=Qt()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Zt()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Jt(),this._integrationMaterial=Yt());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/Vt);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-Ht)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(Bt*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Xt());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function Kt(e,t,n){return new It(e,{minFilter:Ue,generateMipmaps:t,type:ke,colorSpace:je,depthBuffer:n})}function qt(e,t,n){return new Ae({name:e,uniforms:t,vertexShader:Y.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function Jt(){return qt(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Bt}u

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
	`)}function Yt(){return qt(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Vt}},`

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
	`)}function Xt(){return qt(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${zt}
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
	`)}function Zt(){return qt(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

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
	`)}function Qt(){return qt(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function $t(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return s(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new It(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new Gt(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new Gt(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function en(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&y(`WebGLRenderer: `+e+` extension not supported.`),t}}}function tn(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t}function u(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function d(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,s=new(r.count>=65535?Re:Fe)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}function f(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&d(e)}else d(e);return a.get(e)}function p(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}return{get:l,update:u,getWireframeAttribute:f,dispose:p}}function nn(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function rn(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:le(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function an(e,t,n){let r=new WeakMap,i=new gt;function a(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new Ke(h,p,m,u);g.type=Te,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new U(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:a}}function on(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var sn={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function cn(e,t,n,r,i,a){let o=new w(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new Le;u.setAttribute(`position`,new N([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new N([0,2,0,0,2,0],2));let d=new ge({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),f=new we(u,d),p=new wt(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new w(t,n,{type:ke,depthBuffer:!1,stencilBuffer:!1}),c=new w(t,n,{type:ke,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new he(t,n),a===!0&&(l.format=ue,l.type=Be)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e,t){e.toneMapping=_,g=!0;let n=o,r=s;for(let i=0;i<y.length;i++){let a=y[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},Me.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=sn[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),u.dispose(),d.dispose()}}var ln=new ot,un=new he(1,1),dn=new b(1),fn=new Ke,pn=new pe,mn=new ht,hn=[],gn=[],_n=new Float32Array(16),vn=new Float32Array(9),yn=new Float32Array(4);function bn(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=hn[i];if(a===void 0&&(a=new Float32Array(i),hn[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function xn(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function Sn(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function Cn(e,t){let n=gn[t];n===void 0&&(n=new Int32Array(t),gn[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function wn(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function Tn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(xn(n,t))return;e.uniform2fv(this.addr,t),Sn(n,t)}}function En(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(xn(n,t))return;e.uniform3fv(this.addr,t),Sn(n,t)}}function Dn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(xn(n,t))return;e.uniform4fv(this.addr,t),Sn(n,t)}}function On(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(xn(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),Sn(n,t)}else{if(xn(n,r))return;yn.set(r),e.uniformMatrix2fv(this.addr,!1,yn),Sn(n,r)}}function kn(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(xn(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),Sn(n,t)}else{if(xn(n,r))return;vn.set(r),e.uniformMatrix3fv(this.addr,!1,vn),Sn(n,r)}}function An(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(xn(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),Sn(n,t)}else{if(xn(n,r))return;_n.set(r),e.uniformMatrix4fv(this.addr,!1,_n),Sn(n,r)}}function jn(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function Mn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(xn(n,t))return;e.uniform2iv(this.addr,t),Sn(n,t)}}function Nn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(xn(n,t))return;e.uniform3iv(this.addr,t),Sn(n,t)}}function Pn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(xn(n,t))return;e.uniform4iv(this.addr,t),Sn(n,t)}}function Fn(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function In(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(xn(n,t))return;e.uniform2uiv(this.addr,t),Sn(n,t)}}function Ln(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(xn(n,t))return;e.uniform3uiv(this.addr,t),Sn(n,t)}}function Rn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(xn(n,t))return;e.uniform4uiv(this.addr,t),Sn(n,t)}}function zn(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function Bn(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_2D_SHADOW?zn(un):ln,n.setTexture2D(t||a,i)}function Vn(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||pn,i)}function Hn(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_CUBE_SHADOW?zn(dn):mn,n.setTextureCube(t||a,i)}function Un(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||fn,i)}function Wn(e){switch(e){case 5126:return wn;case 35664:return Tn;case 35665:return En;case 35666:return Dn;case 35674:return On;case 35675:return kn;case 35676:return An;case 5124:case 35670:return jn;case 35667:case 35671:return Mn;case 35668:case 35672:return Nn;case 35669:case 35673:return Pn;case 5125:return Fn;case 36294:return In;case 36295:return Ln;case 36296:return Rn;case 35678:case 36198:case 36298:case 36306:case 35682:return Bn;case 35679:case 36299:case 36307:return Vn;case 35680:case 36300:case 36308:case 36293:return Hn;case 36289:case 36303:case 36311:case 36292:return Un}}function Gn(e,t){e.uniform1fv(this.addr,t)}function Kn(e,t){let n=bn(t,this.size,2);e.uniform2fv(this.addr,n)}function qn(e,t){let n=bn(t,this.size,3);e.uniform3fv(this.addr,n)}function Jn(e,t){let n=bn(t,this.size,4);e.uniform4fv(this.addr,n)}function Yn(e,t){let n=bn(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function Xn(e,t){let n=bn(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function Zn(e,t){let n=bn(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function Qn(e,t){e.uniform1iv(this.addr,t)}function $n(e,t){e.uniform2iv(this.addr,t)}function er(e,t){e.uniform3iv(this.addr,t)}function tr(e,t){e.uniform4iv(this.addr,t)}function nr(e,t){e.uniform1uiv(this.addr,t)}function rr(e,t){e.uniform2uiv(this.addr,t)}function ir(e,t){e.uniform3uiv(this.addr,t)}function ar(e,t){e.uniform4uiv(this.addr,t)}function or(e,t,n){let r=this.cache,i=t.length,a=Cn(n,i);xn(r,a)||(e.uniform1iv(this.addr,a),Sn(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?zn(un):ln;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function sr(e,t,n){let r=this.cache,i=t.length,a=Cn(n,i);xn(r,a)||(e.uniform1iv(this.addr,a),Sn(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||pn,a[e])}function cr(e,t,n){let r=this.cache,i=t.length,a=Cn(n,i);xn(r,a)||(e.uniform1iv(this.addr,a),Sn(r,a));let o;o=this.type===e.SAMPLER_CUBE_SHADOW?zn(dn):mn;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function lr(e,t,n){let r=this.cache,i=t.length,a=Cn(n,i);xn(r,a)||(e.uniform1iv(this.addr,a),Sn(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||fn,a[e])}function ur(e){switch(e){case 5126:return Gn;case 35664:return Kn;case 35665:return qn;case 35666:return Jn;case 35674:return Yn;case 35675:return Xn;case 35676:return Zn;case 5124:case 35670:return Qn;case 35667:case 35671:return $n;case 35668:case 35672:return er;case 35669:case 35673:return tr;case 5125:return nr;case 36294:return rr;case 36295:return ir;case 36296:return ar;case 35678:case 36198:case 36298:case 36306:case 35682:return or;case 35679:case 36299:case 36307:return sr;case 35680:case 36300:case 36308:case 36293:return cr;case 36289:case 36303:case 36311:case 36292:return lr}}var dr=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Wn(t.type)}},fr=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=ur(t.type)}},pr=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},mr=/(\w+)(\])?(\[|\.)?/g;function hr(e,t){e.seq.push(t),e.map[t.id]=t}function gr(e,t,n){let r=e.name,i=r.length;for(mr.lastIndex=0;;){let a=mr.exec(r),o=mr.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){hr(n,l===void 0?new dr(s,e,t):new fr(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new pr(s),hr(n,e)),n=e}}}var _r=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);gr(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function vr(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var yr=37297,br=0;function xr(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var Sr=new S;function Cr(e){Me._getMatrix(Sr,Me.workingColorSpace,e);let t=`mat3( ${Sr.elements.map(e=>e.toFixed(4))} )`;switch(Me.getTransfer(e)){case mt:return[t,`LinearTransferOETF`];case nt:return[t,`sRGBTransferOETF`];default:return Ct(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function wr(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+xr(e.getShaderSource(t),r)}return i}function Tr(e,t){let n=Cr(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}var Er={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function Dr(e,t){let n=Er[t];return n===void 0?(Ct(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var Or=new x;function kr(){return Me.getLuminanceCoefficients(Or),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${Or.x.toFixed(4)}, ${Or.y.toFixed(4)}, ${Or.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function Ar(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(Nr).join(`
`)}function jr(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function Mr(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function Nr(e){return e!==``}function Pr(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Fr(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Ir=/^[ \t]*#include +<([\w\d./]+)>/gm;function Lr(e){return e.replace(Ir,Rr)}function Rr(e,t){let n=Y[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return Lr(n)}var zr=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Br(e){return e.replace(zr,Vr)}function Vr(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function Hr(e){let t=`precision ${e.precision} float;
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
#define LOW_PRECISION`),t}var Ur={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function Wr(e){return Ur[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var Gr={302:`ENVMAP_MODE_REFRACTION`};function Kr(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:Gr[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var qr={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function Jr(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:qr[e.combine]||`ENVMAP_BLENDING_NONE`}function Yr(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=Wr(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=Kr(n),d=Jr(n),f=Ar(n),p=jr(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(Nr).join(`
`),h.length>0&&(h+=`
`),g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(Nr).join(`
`),g.length>0&&(g+=`
`)):(h=[Hr(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(Nr).join(`
`),g=[Hr(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:Y.tonemapping_pars_fragment,n.toneMapping===0?``:Dr(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,Y.colorspace_pars_fragment,Tr(`linearToOutputTexel`,n.outputColorSpace),kr(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(Nr).join(`
`)),o=Lr(o),o=Pr(o,n),o=Fr(o,n),s=Lr(s),s=Pr(s,n),s=Fr(s,n),o=Br(o),s=Br(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=vr(i,i.VERTEX_SHADER,v),x=vr(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=wr(i,b,`vertex`),n=wr(i,x,`fragment`);le(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):Ct(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new _r(i,m),w=Mr(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,yr)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=br++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var Xr=0,Zr=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Qr(e),t.set(e,n)),n}},Qr=class{constructor(e){this.id=Xr++,this.code=e,this.usedTimes=0}};function $r(e){return e===1030||e===37490||e===36285}function ei(e,t,n,r,i,a){let o=new q,s=new Zr,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(i,o,l,u,m,h){let g=u.fog,_=m.geometry,v=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,b=t.get(i.envMap||v,y),x=f[i.type],S=r.precision;i.precision!==null&&(S=r.getMaxPrecision(i.precision),S!==i.precision&&Ct(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,S,`instead.`));let C=_.morphAttributes.position||_.morphAttributes.normal||_.morphAttributes.color,w=C===void 0?0:C.length,T=0;_.morphAttributes.position!==void 0&&(T=1),_.morphAttributes.normal!==void 0&&(T=2),_.morphAttributes.color!==void 0&&(T=3);let E,D,O,k;if(x){let e=Dt[x];E=e.vertexShader,D=e.fragmentShader}else{E=i.vertexShader,D=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),O=e.id,k=t.id}let A=e.getRenderTarget(),j=e.state.buffers.depth.getReversed(),M=m.isInstancedMesh===!0,ee=m.isBatchedMesh===!0,N=!!i.map,P=!!i.matcap,te=!!b,F=te&&b.isPMREMTexture===!0,ne=!!i.aoMap,I=!!i.lightMap,re=!!i.bumpMap&&i.wireframe===!1,ie=!!i.normalMap,ae=!!i.displacementMap,oe=!!i.emissiveMap,L=!!i.metalnessMap,R=!!i.roughnessMap,se=i.anisotropy>0,ce=i.clearcoat>0,le=i.diffuseRoughness>0,z=i.dispersion>0,ue=i.retroreflectivity>0,B=i.iridescence>0,de=i.sheen>0,fe=i.transmission>0,pe=se&&!!i.anisotropyMap,me=ce&&!!i.clearcoatMap,V=ce&&!!i.clearcoatNormalMap,he=ce&&!!i.clearcoatRoughnessMap,ge=le&&!!i.diffuseRoughnessMap,_e=B&&!!i.iridescenceMap,H=B&&!!i.iridescenceThicknessMap,ve=de&&!!i.sheenColorMap,ye=de&&!!i.sheenRoughnessMap,be=!!i.specularMap,xe=!!i.specularColorMap,U=!!i.specularIntensityMap,Se=fe&&!!i.transmissionMap,Ce=fe&&!!i.thicknessMap,we=!!i.gradientMap,Te=!!i.alphaMap,Ee=i.alphaTest>0,W=!!i.alphaHash,De=!!i.extensions,Oe=0;i.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(Oe=e.toneMapping);let ke=F?b.isCompressedCubeTexture?b.image[0].mipmaps:b.mipmaps:null,Ae={shaderID:x,shaderType:i.type,shaderName:i.name,vertexShader:E,fragmentShader:D,defines:i.defines,customVertexShaderID:O,customFragmentShaderID:k,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:S,batching:ee,batchingColor:ee&&m._colorsTexture!==null,instancing:M,instancingColor:M&&m.instanceColor!==null,instancingMorph:M&&m.morphTexture!==null,outputColorSpace:A===null?e.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:Me.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:N,matcap:P,envMap:te,envMapMode:te&&b.mapping,envMapPMREM:F,envMapMaxLod:F?ke.length-1:null,envMapSize:F?ke[0].width:null,aoMap:ne,lightMap:I,bumpMap:re,normalMap:ie,displacementMap:ae,emissiveMap:oe,normalMapObjectSpace:ie&&i.normalMapType===1,normalMapTangentSpace:ie&&i.normalMapType===0,packedNormalMap:ie&&i.normalMapType===0&&$r(i.normalMap.format),metalnessMap:L,roughnessMap:R,anisotropy:se,anisotropyMap:pe,clearcoat:ce,clearcoatMap:me,clearcoatNormalMap:V,clearcoatRoughnessMap:he,diffuseRoughness:le,diffuseRoughnessMap:ge,dispersion:z,retroreflection:ue,iridescence:B,iridescenceMap:_e,iridescenceThicknessMap:H,sheen:de,sheenColorMap:ve,sheenRoughnessMap:ye,specularMap:be,specularColorMap:xe,specularIntensityMap:U,transmission:fe,transmissionMap:Se,thicknessMap:Ce,gradientMap:we,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:Te,alphaTest:Ee,alphaHash:W,combine:i.combine,mapUv:N&&p(i.map.channel),aoMapUv:ne&&p(i.aoMap.channel),lightMapUv:I&&p(i.lightMap.channel),bumpMapUv:re&&p(i.bumpMap.channel),normalMapUv:ie&&p(i.normalMap.channel),displacementMapUv:ae&&p(i.displacementMap.channel),emissiveMapUv:oe&&p(i.emissiveMap.channel),metalnessMapUv:L&&p(i.metalnessMap.channel),roughnessMapUv:R&&p(i.roughnessMap.channel),anisotropyMapUv:pe&&p(i.anisotropyMap.channel),clearcoatMapUv:me&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:V&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:he&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ge&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:_e&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:H&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:ve&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:ye&&p(i.sheenRoughnessMap.channel),specularMapUv:be&&p(i.specularMap.channel),specularColorMapUv:xe&&p(i.specularColorMap.channel),specularIntensityMapUv:U&&p(i.specularIntensityMap.channel),transmissionMapUv:Se&&p(i.transmissionMap.channel),thicknessMapUv:Ce&&p(i.thicknessMap.channel),alphaMapUv:Te&&p(i.alphaMap.channel),vertexTangents:!!_.attributes.tangent&&(ie||se),vertexNormals:!!_.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!_.attributes.color&&_.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!_.attributes.uv&&(N||Te),fog:!!g,useFog:i.fog===!0,fogExp2:!!g&&g.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||_.attributes.normal===void 0&&ie===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:j,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:_.attributes.position!==void 0,morphTargets:_.morphAttributes.position!==void 0,morphNormals:_.morphAttributes.normal!==void 0,morphColors:_.morphAttributes.color!==void 0,morphTargetsCount:w,morphTextureStride:T,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:Oe,decodeVideoTexture:N&&i.map.isVideoTexture===!0&&Me.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:oe&&i.emissiveMap.isVideoTexture===!0&&Me.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:De&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(De&&i.extensions.multiDraw===!0||ee)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return Ae.vertexUv1s=c.has(1),Ae.vertexUv2s=c.has(2),Ae.vertexUv3s=c.has(3),c.clear(),Ae}function h(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(g(n,t),_(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function g(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function _(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function v(e){let t=f[e.type],n;if(t){let e=Dt[t];n=tt.clone(e.uniforms)}else n=e.uniforms;return n}function y(t,n){let r=u.get(n);return r===void 0?(r=new Yr(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function b(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function x(e){s.remove(e)}function S(){s.dispose()}return{getParameters:m,getProgramCacheKey:h,getUniforms:v,acquireProgram:y,releaseProgram:b,releaseShaderCache:x,programs:l,dispose:S}}function ti(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function ni(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function ri(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function ii(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||ni),r.length>1&&r.sort(t||ri),i.length>1&&i.sort(t||ri)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function ai(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new ii,e.set(t,[i])):n>=r.length?(i=new ii,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function oi(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new x,color:new J};break;case`SpotLight`:n={position:new x,direction:new x,color:new J,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new x,color:new J,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new x,skyColor:new J,groundColor:new J};break;case`RectAreaLight`:n={color:new J,position:new x,halfWidth:new x,halfHeight:new x}}return e[t.id]=n,n}}}function si(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new U};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new U,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var ci=0;function li(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function ui(e){let t=new oi,n=si(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new x);let i=new x,a=new _t,o=new _t;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(li);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=X.LTC_FLOAT_1,r.rectAreaLTC2=X.LTC_FLOAT_2):(r.rectAreaLTC1=X.LTC_HALF_1,r.rectAreaLTC2=X.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=ci++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function di(e){let t=new ui(e),n=[],r=[],i=[];function a(e){u.camera=e,n.length=0,r.length=0,i.length=0}function o(e){e.isLightProbeGrid?i.push(e):n.push(e)}function s(e){r.push(e)}function c(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)}function l(e){t.setupView(n,e)}let u={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:u,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:s}}function fi(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new di(e),t.set(n,[a])):r>=i.length?(a=new di(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var pi=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,mi=`uniform sampler2D shadow_pass;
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
}`,hi=[new x(1,0,0),new x(-1,0,0),new x(0,1,0),new x(0,-1,0),new x(0,0,1),new x(0,0,-1)],gi=[new x(0,-1,0),new x(0,-1,0),new x(0,0,1),new x(0,0,-1),new x(0,-1,0),new x(0,-1,0)],_i=new _t,vi=new x,yi=new x;function bi(e,t,n){let r=new ee,i=new U,a=new U,o=new gt,s=new T,c=new V,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new Ae({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new U},radius:{value:4}},vertexShader:pi,fragmentShader:mi}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new Le;m.setAttribute(`position`,new Pe(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new we(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(Ct(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){Ct(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){Ct(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new w(i.x,i.y,{format:ce,type:ke,minFilter:Ze,magFilter:Ze,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new he(i.x,i.y,Te),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=se,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=fe,d.map.depthTexture.magFilter=fe}else l.isPointLight?(d.map=new It(i.x),d.map.depthTexture=new b(i.x,pt)):(d.map=new w(i.x,i.y),d.map.depthTexture=new he(i.x,i.y,pt)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=se,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=Ze,d.map.depthTexture.magFilter=Ze):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=fe,d.map.depthTexture.magFilter=fe);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let _=d.camera.layers.mask&0xfffffffe?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),vi.setFromMatrixPosition(l.matrixWorld),e.position.copy(vi),yi.copy(e.position),yi.add(hi[t]),e.up.copy(gi[t]),e.lookAt(yi),e.updateMatrixWorld(),n.makeTranslation(-vi.x,-vi.y,-vi.z),_i.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(_i,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),x(n,s,i,l,_,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new w(i.x,i.y,{format:ce,type:ke}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,S)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function x(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=y(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)x(l[e],i,a,o,s,c)}function S(e){e.target.removeEventListener(`dispose`,S);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function xi(e,t){function n(){let t=!1,n=new gt,r=null,i=new gt(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?R(e.DEPTH_TEST):se(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=v[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?R(e.STENCIL_TEST):se(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c={},l=new WeakMap,u={},d={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,y=null,b=null,x=null,S=null,C=null,w=null,T=new J(0,0,0),E=0,D=!1,O=null,k=null,A=null,j=null,M=null,ee=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),N=!1,P=0,te=e.getParameter(e.VERSION);te.indexOf(`WebGL`)===-1?te.indexOf(`OpenGL ES`)!==-1&&(P=parseFloat(/^OpenGL ES (\d)/.exec(te)[1]),N=P>=2):(P=parseFloat(/^WebGL (\d)/.exec(te)[1]),N=P>=1);let F=null,ne={},I=e.getParameter(e.SCISSOR_BOX),re=e.getParameter(e.VIEWPORT),ie=new gt().fromArray(I),ae=new gt().fromArray(re);function oe(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let L={};L[e.TEXTURE_2D]=oe(e.TEXTURE_2D,e.TEXTURE_2D,1),L[e.TEXTURE_CUBE_MAP]=oe(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),L[e.TEXTURE_2D_ARRAY]=oe(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),L[e.TEXTURE_3D]=oe(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),R(e.DEPTH_TEST),o.setFunc(3),me(!1),V(1),R(e.CULL_FACE),fe(0);function R(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function se(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function ce(t,n){return f[t]!==n&&(e.bindFramebuffer(t,n),f[t]=n,t===e.DRAW_FRAMEBUFFER&&(f[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(f[e.DRAW_FRAMEBUFFER]=n),!0)}function z(t,n){let r=m,i=!1;if(t){r=p.get(n),r===void 0&&(r=[],p.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function ue(t){return h!==t&&(e.useProgram(t),h=t,!0)}let B={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};B[103]=e.MIN,B[104]=e.MAX;let de={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function fe(t,n,r,i,a,o,s,c,l,u){if(t===0)g===!0&&(se(e.BLEND),g=!1);else if(g===!1&&(R(e.BLEND),g=!0),t!==5){if(t!==_||u!==D){if((y!==100||S!==100)&&(e.blendEquation(e.FUNC_ADD),y=100,S=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:le(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:le(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:le(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:le(`WebGLState: Invalid blending: `,t)}b=null,x=null,C=null,w=null,T.set(0,0,0),E=0,_=t,D=u}}else a||=n,o||=r,s||=i,(n!==y||a!==S)&&(e.blendEquationSeparate(B[n],B[a]),y=n,S=a),(r!==b||i!==x||o!==C||s!==w)&&(e.blendFuncSeparate(de[r],de[i],de[o],de[s]),b=r,x=i,C=o,w=s),(c.equals(T)===!1||l!==E)&&(e.blendColor(c.r,c.g,c.b,l),T.copy(c),E=l),_=t,D=!1}function pe(t,n){t.side===2?se(e.CULL_FACE):R(e.CULL_FACE);let r=t.side===1;n&&(r=!r),me(r),t.blending===1&&t.transparent===!1?fe(0):fe(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),ge(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?R(e.SAMPLE_ALPHA_TO_COVERAGE):se(e.SAMPLE_ALPHA_TO_COVERAGE)}function me(t){O!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),O=t)}function V(t){t===0?se(e.CULL_FACE):(R(e.CULL_FACE),t!==k&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),k=t}function he(t){t!==A&&(N&&e.lineWidth(t),A=t)}function ge(t,n,r){t?(R(e.POLYGON_OFFSET_FILL),(j!==n||M!==r)&&(j=n,M=r,o.getReversed()&&(n=-n,r=-r),e.polygonOffset(n,r))):se(e.POLYGON_OFFSET_FILL)}function _e(t){t?R(e.SCISSOR_TEST):se(e.SCISSOR_TEST)}function H(t){t===void 0&&(t=e.TEXTURE0+ee-1),F!==t&&(e.activeTexture(t),F=t)}function ve(t,n,r){r===void 0&&(r=F===null?e.TEXTURE0+ee-1:F);let i=ne[r];i===void 0&&(i={type:void 0,texture:void 0},ne[r]=i),(i.type!==t||i.texture!==n)&&(F!==r&&(e.activeTexture(r),F=r),e.bindTexture(t,n||L[t]),i.type=t,i.texture=n)}function ye(){let t=ne[F];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function be(){try{e.compressedTexImage2D(...arguments)}catch(e){le(`WebGLState:`,e)}}function xe(){try{e.compressedTexImage3D(...arguments)}catch(e){le(`WebGLState:`,e)}}function U(){try{e.texSubImage2D(...arguments)}catch(e){le(`WebGLState:`,e)}}function Se(){try{e.texSubImage3D(...arguments)}catch(e){le(`WebGLState:`,e)}}function Ce(){try{e.compressedTexSubImage2D(...arguments)}catch(e){le(`WebGLState:`,e)}}function we(){try{e.compressedTexSubImage3D(...arguments)}catch(e){le(`WebGLState:`,e)}}function Te(){try{e.texStorage2D(...arguments)}catch(e){le(`WebGLState:`,e)}}function Ee(){try{e.texStorage3D(...arguments)}catch(e){le(`WebGLState:`,e)}}function W(){try{e.texImage2D(...arguments)}catch(e){le(`WebGLState:`,e)}}function De(){try{e.texImage3D(...arguments)}catch(e){le(`WebGLState:`,e)}}function Oe(t){return d[t]===void 0?e.getParameter(t):d[t]}function ke(t,n){d[t]!==n&&(e.pixelStorei(t,n),d[t]=n)}function Ae(t){ie.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ie.copy(t))}function G(t){ae.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),ae.copy(t))}function je(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))}function K(t,n,r){let i=l.get(n).get(t);c[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),c[i]=r)}function Me(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},d={},F=null,ne={},f={},c={},p=new WeakMap,m=[],h=null,g=!1,_=null,y=null,b=null,x=null,S=null,C=null,w=null,T=new J(0,0,0),E=0,D=!1,O=null,k=null,A=null,j=null,M=null,ie.set(0,0,e.canvas.width,e.canvas.height),ae.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:R,disable:se,bindFramebuffer:ce,drawBuffers:z,useProgram:ue,setBlending:fe,setMaterial:pe,setFlipSided:me,setCullFace:V,setLineWidth:he,setPolygonOffset:ge,setScissorTest:_e,activeTexture:H,bindTexture:ve,unbindTexture:ye,compressedTexImage2D:be,compressedTexImage3D:xe,texImage2D:W,texImage3D:De,pixelStorei:ke,getParameter:Oe,updateUBOMapping:je,uniformBlockBinding:K,texStorage2D:Te,texStorage3D:Ee,texSubImage2D:U,texSubImage3D:Se,compressedTexSubImage2D:Ce,compressedTexSubImage3D:we,scissor:Ae,viewport:G,reset:Me}}function Si(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new U,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,h=new FinalizationRegistry(e=>m.delete(e)),g=!1;try{g=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function _(e,t){return g?new OffscreenCanvas(e,t):We(`canvas`)}function v(e,t,n){let r=1,i=be(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=_(n,a));let o=t?_(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),Ct(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&Ct(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function y(e){return e.generateMipmaps}function b(t){e.generateMipmap(t)}function x(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function S(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];Ct(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&(c=t.get(`EXT_texture_norm16`),c||Ct(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?mt:Me.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function C(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,Ct(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function w(e,t){return y(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function T(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),h.register(e,t,t)}function E(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),h.unregister(t))}function D(e){k(e.target)}function O(e){A(e.target)}function k(e){e.removeEventListener(`dispose`,D),E(e),j(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function A(e){e.removeEventListener(`dispose`,O),E(e),N(e)}function j(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&ee(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}function ee(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}function N(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&k(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}let P=0;function te(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function F(t,i){let a=r.get(t);if(t.isVideoTexture&&ve(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)Ct(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)Ct(`WebGLRenderer: Texture marked for update but image is incomplete`);else{se(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function ne(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?ce(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let I={[St]:e.REPEAT,[ft]:e.CLAMP_TO_EDGE,[z]:e.MIRRORED_REPEAT},re={[fe]:e.NEAREST,[M]:e.NEAREST_MIPMAP_NEAREST,[H]:e.NEAREST_MIPMAP_LINEAR,[Ze]:e.LINEAR,[Ve]:e.LINEAR_MIPMAP_NEAREST,[Ue]:e.LINEAR_MIPMAP_LINEAR},ie={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function ae(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&Ct(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,I[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,I[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,I[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,re[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,re[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,ie[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function oe(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,D),T(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=te(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&ee(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function L(e,t,n){return Math.floor(Math.floor(e/n)/t)}function R(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=L(n.start,r.width,4),c=L(t.start,r.width,4);n.start<=i+1&&a===c&&L(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function se(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=oe(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=Me.getPrimaries(Me.workingColorSpace),r=o.colorSpace===``?null:Me.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let t=v(o.image,!1,i.maxTextureSize);t=ye(o,t);let r=a.convert(o.format,o.colorSpace),p=a.convert(o.type),m=S(o.internalFormat,r,p,o.normalized,o.colorSpace,o.isVideoTexture);ae(c,o);let h,g=o.mipmaps,_=o.isVideoTexture!==!0,x=f.__version===void 0||l===!0,T=u.dataReady,E=w(o,t);if(o.isDepthTexture)m=C(o.format===ue,o.type),x&&(_?n.texStorage2D(e.TEXTURE_2D,1,m,t.width,t.height):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,null));else if(o.isDataTexture){if(g.length>0){_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data);o.generateMipmaps=!1}else _?(x&&n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height),T&&R(o,t,r,p)):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,t.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){_&&x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,g[0].width,g[0].height,t.depth);for(let i=0,a=g.length;i<a;i++)if(h=g[i],o.format!==1023){if(r!==null){if(_){if(T){if(o.layerUpdates.size>0){let t=_e(h.width,h.height,o.format,o.type);for(let a of o.layerUpdates){let o=h.data.subarray(a*t/h.data.BYTES_PER_ELEMENT,(a+1)*t/h.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,a,h.width,h.height,1,r,o)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,h.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,h.data,0,0)}else Ct(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else _?T&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,p,h.data):n.texImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,r,p,h.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],o.format===1023?_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data):r===null?Ct(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):_?T&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,h.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,h.data)}}else if(o.isDataArrayTexture){if(_){if(x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,t.width,t.height,t.depth),T){if(o.layerUpdates.size>0){let i=_e(t.width,t.height,o.format,o.type);for(let a of o.layerUpdates){let o=t.data.subarray(a*i/t.data.BYTES_PER_ELEMENT,(a+1)*i/t.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,t.width,t.height,1,r,p,o)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,t.width,t.height,t.depth,0,r,p,t.data)}else if(o.isData3DTexture)_?(x&&n.texStorage3D(e.TEXTURE_3D,E,m,t.width,t.height,t.depth),T&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)):n.texImage3D(e.TEXTURE_3D,0,m,t.width,t.height,t.depth,0,r,p,t.data);else if(o.isFramebufferTexture){if(x){if(_)n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height);else{let i=t.width,a=t.height;for(let t=0;t<E;t++)n.texImage2D(e.TEXTURE_2D,t,m,i,a,0,r,p,null),i>>=1,a>>=1}}}else if(o.isHTMLTexture){if(`texElementImage2D`in e){let n=e.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),t.parentNode!==n){n.appendChild(t),d.add(o),n.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(g.length>0){if(_&&x){let t=be(g[0]);n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height)}for(let t=0,i=g.length;t<i;t++)h=g[t],_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,r,p,h):n.texImage2D(e.TEXTURE_2D,t,m,r,p,h);o.generateMipmaps=!1}else if(_){if(x){let r=be(t);n.texStorage2D(e.TEXTURE_2D,E,m,r.width,r.height)}T&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,r,p,t)}else n.texImage2D(e.TEXTURE_2D,0,m,r,p,t);y(o)&&o.mipmapsAutoUpdate===!0&&b(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function ce(t,o,s){if(o.image.length!==6)return;let c=oe(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=Me.getPrimaries(Me.workingColorSpace),r=o.colorSpace===``?null:Me.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=v(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=ye(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),x=S(o.internalFormat,g,_,o.normalized,o.colorSpace),T=o.isVideoTexture!==!0,E=u.__version===void 0||c===!0,D=l.dataReady,O=w(o,h);ae(e.TEXTURE_CUBE_MAP,o);let k;if(o.isDepthTexture){if(x=C(o.format===ue,o.type),E){if(T)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,x,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,h.width,h.height,0,g,_,null)}}else if(f){T&&E&&n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,h.width,h.height);for(let t=0;t<6;t++){k=m[t].mipmaps;for(let r=0;r<k.length;r++){let i=k[r];o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,g,_,i.data):g===null?Ct(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,i.data)}}}else{if(k=o.mipmaps,T&&E){k.length>0&&O++;let t=be(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,t.width,t.height)}for(let t=0;t<6;t++)if(p){T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<k.length;r++){let i=k[r].image[t].image;T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,i.width,i.height,0,g,_,i.data)}}else{T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,g,_,m[t]);for(let r=0;r<k.length;r++){let i=k[r];T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,g,_,i.image[t])}}}y(o)&&o.mipmapsAutoUpdate===!0&&b(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function B(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=S(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),ge(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,he(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function de(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=C(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;ge(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,he(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,he(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=S(o.internalFormat,c,l,o.normalized,o.colorSpace);ge(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,he(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,he(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function pe(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?ne(i.depthTexture,0):F(i.depthTexture,0);let u=c.__webglTexture,d=he(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)ge(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)ge(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function me(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)pe(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?pe(i.__webglFramebuffer[0],t,0):pe(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),de(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),de(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let V=[];function he(e){return Math.min(i.maxSamples,e.samples)}function ge(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function ve(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}function ye(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(Me.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&Ct(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):le(`WebGLTextures: Unsupported texture color space:`,n)),t}function be(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=P;return e>=i.maxTextures&&Ct(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),P+=1,e},this.resetTextureUnits=function(){P=0},this.getTextureUnits=function(){return P},this.setTextureUnits=function(e){P=e},this.setTexture2D=F,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?se(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?se(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=ne,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&B(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&me(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,O),T(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&ge(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=S(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=he(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),de(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),ae(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)B(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else B(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);y(i)?b(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),ae(c,a),B(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),y(a)&&b(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),ae(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)B(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else B(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);y(i)?b(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&me(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(y(a)&&a.mipmapsAutoUpdate===!0){let t=x(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),b(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(ge(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(V.length=0,V.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&V.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,V))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=me,this.setupFrameBufferTexture=B,this.useMultisampledRTT=ge,this.dispose=function(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?A(t):k(t))}m.clear(),d.clear()}}function Ci(e,t){function n(n,r=``){let i,a=Me.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var wi=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Ti=`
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

}`,Ei=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new xt(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Ae({vertexShader:wi,fragmentShader:Ti,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new we(new Ee(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Di=class extends ve{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new Ei,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new U,C=null,T=null,E=new De;E.viewport=new gt;let D=new De;D.viewport=new gt;let O=[E,D],k=new at,A=null,j=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new me,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new me,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new me,b[e]=t),t.getHandSpace()};function M(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function ee(){r.removeEventListener(`select`,M),r.removeEventListener(`selectstart`,M),r.removeEventListener(`selectend`,M),r.removeEventListener(`squeeze`,M),r.removeEventListener(`squeezestart`,M),r.removeEventListener(`squeezeend`,M),r.removeEventListener(`end`,ee),r.removeEventListener(`inputsourceschange`,N);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}A=null,j=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,I.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(S.width,S.height,!1),T!==null){let e=T.camera;e.fov=T.fov,e.zoom=T.zoom,e.updateProjectionMatrix(),T=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&Ct(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&Ct(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if(r=l,r!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,M),r.addEventListener(`selectstart`,M),r.addEventListener(`selectend`,M),r.addEventListener(`squeeze`,M),r.addEventListener(`squeezestart`,M),r.addEventListener(`squeezeend`,M),r.addEventListener(`end`,ee),r.addEventListener(`inputsourceschange`,N),_.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?ue:se,a=_.stencil?Be:pt);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new w(d.textureWidth,d.textureHeight,{format:lt,type:Xe,depthTexture:new he(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new w(f.framebufferWidth,f.framebufferHeight,{format:lt,type:Xe,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),I.setContext(r),I.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function N(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function P(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),k.near=D.near=E.near=t,k.far=D.far=E.far=n,(A!==k.near||j!==k.far)&&(r.updateRenderState({depthNear:k.near,depthFar:k.far}),A=k.near,j=k.far),k.layers.mask=e.layers.mask|6,E.layers.mask=k.layers.mask&-5,D.layers.mask=k.layers.mask&-3;let i=e.parent,a=k.cameras;P(k,i);for(let e=0;e<a.length;e++)P(a[e],i);k.projectionMatrix.copy(E.projectionMatrix),k.projectionMatrixInverse.copy(E.projectionMatrixInverse),T===null&&e.isPerspectiveCamera&&(T={camera:e,fov:e.fov,zoom:e.zoom}),te(e,k,i)};function te(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=G*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return k},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(k)},this.getCameraTexture=function(e){return g[e]};let F=null;function ne(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==k.cameras.length&&(k.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=O[n];o===void 0&&(o=new De,o.layers.enable(n),o.viewport=new gt,O[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(k.matrix.copy(o.matrix),k.matrix.decompose(k.position,k.quaternion,k.scale)),i===!0&&k.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new xt,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}F&&F(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}let I=new Tt;I.setAnimationLoop(ne),this.setAnimationLoop=function(e){F=e},this.dispose=function(){}}},Oi=new _t,ki=new S;ki.set(-1,0,0,0,1,0,0,0,1);function Ai(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,j(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(Oi.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(ki),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function ji(e,t,n,r){let i={},a={};function o(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])}function s(e,n){let o=i[e.id];o===void 0&&(m(e),o=c(e),i[e.id]=o,e.addEventListener(`dispose`,g));let s=n.program;r.updateUBOMapping(e,s);let u=t.render.frame;a[e.id]!==u&&(l(e),a[e.id]=u)}function c(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}function l(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)u(t[n],e,n,a);else u(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function u(t,n,r,i){if(f(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=h(i,!0);d(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else d(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function d(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function f(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)p(i[n],e,n)===!0&&(t=!0);return t}return p(i,r,a)}function p(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function m(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=h(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function h(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?Ct(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):Ct(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function g(t){let n=t.target;n.removeEventListener(`dispose`,g),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function _(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}return{bind:o,update:s,dispose:_}}var Mi=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Ni=null;function Pi(){return Ni===null&&(Ni=new h(Mi,16,16,ce,ke),Ni.name=`DFG_LUT`,Ni.minFilter=Ze,Ni.magFilter=Ze,Ni.wrapS=ft,Ni.wrapT=ft,Ni.generateMipmaps=!1,Ni.needsUpdate=!0),Ni}var Fi=class{constructor(e={}){let{canvas:t=g(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=Xe}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([$e,B,ye]),_=new Set([Xe,pt,yt,Be,bt,Ne]),v=new Uint32Array(4),y=new Int32Array(4),b={textures:[],min:[],max:[],resolution:[]},S=null,C=null,T=[],E=[],O=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let k=this,A=!1,j=null,M=null,N=null,P=null;this._outputColorSpace=ie;let F=0,ne=0,I=null,ae=-1,oe=null,L=new gt,R=new gt,se=null,ce=new J(0),z=0,ue=t.width,de=t.height,fe=1,pe=null,me=null,V=new gt(0,0,ue,de),he=new gt(0,0,ue,de),ge=!1,_e=new ee,H=new re,ve=!1,xe=!1,U=new _t,Se=new x,Ce=new gt,we={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Te=!1;function Ee(){return I===null?fe:1}let W=n;function De(e,n){return t.getContext(e,n)}let Oe,Ae,G,je,K,q,Pe,Fe,Ie,Le,Re,ze,Ve,He,We,Ge,Ke,qe,Je,Ye,Ze,Qe,et;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,rt,!1),t.addEventListener(`webglcontextrestored`,it,!1),t.addEventListener(`webglcontextcreationerror`,at,!1),W===null){let t=`webgl2`;if(W=De(t,e),W===null)throw De(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}tt()}catch(e){throw t.removeEventListener(`webglcontextlost`,rt,!1),t.removeEventListener(`webglcontextrestored`,it,!1),t.removeEventListener(`webglcontextcreationerror`,at,!1),le(`WebGLRenderer: `+e.message),e}function tt(){Oe=new en(W),Oe.init(),Ze=new Ci(W,Oe),Ae=new Pt(W,Oe,e,Ze),G=new xi(W,Oe),Ae.reversedDepthBuffer&&d&&G.buffers.depth.setReversed(!0),M=W.createFramebuffer(),N=W.createFramebuffer(),P=W.createFramebuffer(),je=new rn(W),K=new ti,q=new Si(W,Oe,G,K,Ae,Ze,je),Pe=new $t(k),Fe=new Et(W),Qe=new Mt(W,Fe),Ie=new tn(W,Fe,je,Qe),Le=new on(W,Ie,Fe,Qe,je),qe=new an(W,Ae,q),We=new Ft(K),Re=new ei(k,Pe,Oe,Ae,Qe,We),ze=new Ai(k,K),Ve=new ai,He=new fi(Oe),Ke=new jt(k,Pe,G,Le,p,s),Ge=new bi(k,Le,Ae),et=new ji(W,je,Ae,G),Je=new Nt(W,Oe,je),Ye=new nn(W,Oe,je),je.programs=Re.programs,k.capabilities=Ae,k.extensions=Oe,k.properties=K,k.renderLists=Ve,k.shadowMap=Ge,k.state=G,k.info=je}m!==1009&&(O=new cn(m,t.width,t.height,o,r,i));let nt=new Di(k,W);this.xr=nt,this.getContext=function(){return W},this.getContextAttributes=function(){return W.getContextAttributes()},this.forceContextLoss=function(){let e=Oe.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=Oe.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return fe},this.setPixelRatio=function(e){e!==void 0&&(fe=e,this.setSize(ue,de,!1))},this.getSize=function(e){return e.set(ue,de)},this.setSize=function(e,n,r=!0){nt.isPresenting?Ct(`WebGLRenderer: Can't change size while VR device is presenting.`):(ue=e,de=n,t.width=Math.floor(e*fe),t.height=Math.floor(n*fe),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),O!==null&&O.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(ue*fe,de*fe).floor()},this.setDrawingBufferSize=function(e,n,r){ue=e,de=n,fe=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)le(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){Ct(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}O.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(L)},this.getViewport=function(e){return e.copy(V)},this.setViewport=function(e,t,n,r){e.isVector4?V.set(e.x,e.y,e.z,e.w):V.set(e,t,n,r),G.viewport(L.copy(V).multiplyScalar(Ee()).round())},this.getScissor=function(e){return e.copy(he)},this.setScissor=function(e,t,n,r){e.isVector4?he.set(e.x,e.y,e.z,e.w):he.set(e,t,n,r),G.scissor(R.copy(he).multiplyScalar(Ee()).round())},this.getScissorTest=function(){return ge},this.setScissorTest=function(e){G.setScissorTest(ge=e)},this.setOpaqueSort=function(e){pe=e},this.setTransparentSort=function(e){me=e},this.getClearColor=function(e){return e.copy(Ke.getClearColor())},this.setClearColor=function(){Ke.setClearColor(...arguments)},this.getClearAlpha=function(){return Ke.getClearAlpha()},this.setClearAlpha=function(){Ke.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(I!==null){let t=I.texture.format;e=h.has(t)}if(e){let e=I.texture.type,t=_.has(e),n=Ke.getClearColor(),r=Ke.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(v[0]=i,v[1]=a,v[2]=o,v[3]=r,W.clearBufferuiv(W.COLOR,0,v)):(y[0]=i,y[1]=a,y[2]=o,y[3]=r,W.clearBufferiv(W.COLOR,0,y))}else r|=W.COLOR_BUFFER_BIT}t&&(r|=W.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=W.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&W.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),j=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,rt,!1),t.removeEventListener(`webglcontextrestored`,it,!1),t.removeEventListener(`webglcontextcreationerror`,at,!1),Ke.dispose(),Ve.dispose(),He.dispose(),q.dispose(),K.dispose(),Pe.dispose(),Le.dispose(),Ie.dispose(),Qe.dispose(),et.dispose(),Re.dispose(),nt.dispose(),nt.removeEventListener(`sessionstart`,ft),nt.removeEventListener(`sessionend`,mt),ht.stop()};function rt(e){e.preventDefault(),te(`WebGLRenderer: Context Lost.`),A=!0}function it(){te(`WebGLRenderer: Context Restored.`),A=!1;let e=je.autoReset,t=Ge.enabled,n=Ge.autoUpdate,r=Ge.needsUpdate,i=Ge.type;tt(),je.autoReset=e,Ge.enabled=t,Ge.autoUpdate=n,Ge.needsUpdate=r,Ge.type=i}function at(e){le(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function ot(e){let t=e.target;t.removeEventListener(`dispose`,ot),st(t)}function st(e){ct(e),K.remove(e)}function ct(e){let t=K.get(e).programs;t!==void 0&&(t.forEach(function(e){Re.releaseProgram(e)}),e.isShaderMaterial&&Re.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=we);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=It(e,t,n,r,i);G.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=Ie.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;Qe.setup(i,r,s,n,c);let h,g=Je;if(c!==null&&(h=Fe.get(c),g=Ye,g.setIndex(h)),i.isMesh)r.wireframe===!0?(G.setLineWidth(r.wireframeLinewidth*Ee()),g.setMode(W.LINES)):g.setMode(W.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),G.setLineWidth(e*Ee()),i.isLineSegments?g.setMode(W.LINES):i.isLineLoop?g.setMode(W.LINE_LOOP):g.setMode(W.LINE_STRIP)}else i.isPoints?g.setMode(W.POINTS):i.isSprite&&g.setMode(W.TRIANGLES);if(i.isBatchedMesh){if(Oe.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?Fe.get(c).bytesPerElement:1,o=K.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(W,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function lt(e,t,n,r){j!==null&&e.isNodeMaterial&&j.setObject(r,e),ve===!0&&We.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,Dt(e,t,r),e.side=0,e.needsUpdate=!0,Dt(e,t,r),e.side=2):Dt(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),j!==null&&j.renderStart(e,t,n),C=He.get(n),C.init(t),E.push(C),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(C.pushLight(e),e.castShadow&&C.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(C.pushLight(e),e.castShadow&&C.pushShadow(e))}),C.setupLights(),j!==null&&j.updateLights(C.state.lightsArray),xe=this.localClippingEnabled,ve=We.init(this.clippingPlanes,xe),ve===!0&&We.setGlobalState(this.clippingPlanes,t),j!==null&&Ge.render(C.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];lt(o,n,t,e),r.add(o)}else lt(i,n,t,e),r.add(i)}}),C=E.pop(),j!==null&&j.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=K.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}Oe.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let ut=null;function dt(e){ut&&ut(e)}function ft(){ht.stop()}function mt(){ht.start()}let ht=new Tt;ht.setAnimationLoop(dt),typeof self<`u`&&ht.setContext(self),this.setAnimationLoop=function(e){ut=e,nt.setAnimationLoop(e),e===null?ht.stop():ht.start()},nt.addEventListener(`sessionstart`,ft),nt.addEventListener(`sessionend`,mt),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){le(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(A===!0)return;j!==null&&j.renderStart(e,t);let n=nt.enabled===!0&&nt.isPresenting===!0,r=O!==null&&(I===null||n)&&O.begin(k,I);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),nt.enabled===!0&&nt.isPresenting===!0&&(O===null||O.isCompositing()===!1)&&(nt.cameraAutoUpdate===!0&&nt.updateCamera(t),t=nt.getCamera()),e.isScene===!0&&e.onBeforeRender(k,e,t,I),C=He.get(e,E.length),C.init(t),C.state.textureUnits=q.getTextureUnits(),E.push(C),U.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?H.setFromArrayCamera(t):_e.setFromProjectionMatrix(U,D,t.reversedDepth),xe=this.localClippingEnabled,ve=We.init(this.clippingPlanes,xe),S=Ve.get(e,T.length),S.init(),T.push(S),this.info.render.frame++,nt.enabled===!0&&nt.isPresenting===!0){let e=k.xr.getDepthSensingMesh();e!==null&&vt(e,t,-1/0,k.sortObjects)}vt(e,t,0,k.sortObjects),S.finish(),j!==null&&j.updateLights(C.state.lightsArray),k.sortObjects===!0&&S.sort(pe,me),Te=nt.enabled===!1||nt.isPresenting===!1||nt.hasDepthSensing()===!1,Te&&Ke.addToRenderList(S,e),this.info.autoReset===!0&&this.info.reset(),ve===!0&&We.beginShadows();let i=C.state.shadowsArray;if(Ge.render(i,e,t),ve===!0&&We.endShadows(),(r&&O.hasRenderPass())===!1){let n=S.opaque,r=S.transmissive;if(C.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)St(n,r,e,i[t]);Te&&Ke.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];xt(S,e,n,n.viewport)}}else r.length>0&&St(n,r,e,t),Te&&Ke.render(e),xt(S,e,t)}I!==null&&ne===0&&(q.updateMultisampleRenderTarget(I),q.updateRenderTargetMipmap(I)),r&&O.end(k),e.isScene===!0&&e.onAfterRender(k,e,t),Qe.resetDefaultState(),ae=-1,oe=null,E.pop(),E.length>0?(C=E[E.length-1],q.setTextureUnits(C.state.textureUnits),ve===!0&&We.setGlobalState(k.clippingPlanes,C.state.camera)):C=null,T.pop(),S=T.length>0?T[T.length-1]:null,j!==null&&j.renderEnd()};function vt(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)C.pushLight(e),e.castShadow&&C.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?H:_e;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&Ce.setFromMatrixPosition(e.matrixWorld).applyMatrix4(U);let i=Le.update(e),a=e.material;a.visible&&S.push(e,i,a,n,Ce.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?H:_e;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=Le.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),Ce.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),Ce.copy(e.boundingSphere.center)),Ce.applyMatrix4(e.matrixWorld).applyMatrix4(U)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&S.push(e,i,c,n,Ce.z,s,t)}}else a.visible&&S.push(e,i,a,n,Ce.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)vt(i[e],t,n,r)}function xt(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;C.setupLightsView(n),ve===!0&&We.setGlobalState(k.clippingPlanes,n),r&&G.viewport(L.copy(r)),i.length>0&&wt(i,t,n),a.length>0&&wt(a,t,n),o.length>0&&wt(o,t,n),G.buffers.depth.setTest(!0),G.buffers.depth.setMask(!0),G.buffers.color.setMask(!0),G.setPolygonOffset(!1)}function St(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(C.state.transmissionRenderTarget[r.id]===void 0){let e=Oe.has(`EXT_color_buffer_half_float`)||Oe.has(`EXT_color_buffer_float`);C.state.transmissionRenderTarget[r.id]=new w(1,1,{generateMipmaps:!0,type:e?ke:Xe,minFilter:Ue,samples:Math.max(4,Ae.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Me.workingColorSpace})}let a=C.state.transmissionRenderTarget[r.id],o=r.viewport||L;a.setSize(o.z*k.transmissionResolutionScale,o.w*k.transmissionResolutionScale);let s=k.getRenderTarget(),c=k.getActiveCubeFace(),l=k.getActiveMipmapLevel();k.setRenderTarget(a),k.getClearColor(ce),z=k.getClearAlpha(),z<1&&k.setClearColor(0xffffff,.5),k.clear(),Te&&Ke.render(n);let u=k.toneMapping;k.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),C.setupLightsView(r),ve===!0&&We.setGlobalState(k.clippingPlanes,r),wt(e,n,r),q.updateMultisampleRenderTarget(a),q.updateRenderTargetMipmap(a),Oe.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,Y(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(q.updateMultisampleRenderTarget(a),q.updateRenderTargetMipmap(a))}k.setRenderTarget(s,c,l),k.setClearColor(ce,z),d!==void 0&&(r.viewport=d),k.toneMapping=u}function wt(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&Y(o,t,n,s,l,c)}}function Y(e,t,n,r,i,a){j!==null&&i.isNodeMaterial&&j.setObject(e,i),e.onBeforeRender(k,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(k,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,k.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,k.renderBufferDirect(n,t,r,i,e,a),i.side=2):k.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(k,t,n,r,i,a)}function X(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function Dt(e,t,n){t.isScene!==!0&&(t=we);let r=K.get(e),i=C.state.lights,a=C.state.shadowsArray,o=i.state.version,s=Re.getParameters(e,i.state,a,t,n,C.state.lightProbeGridArray),c=Re.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=Pe.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,ot),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return At(e,s),d}else s.uniforms=Re.getUniforms(e),j!==null&&e.isNodeMaterial&&j.build(e,n,s),e.onBeforeCompile(s,k),d=Re.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=We.uniform),At(e,s),r.needsLights=Rt(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=X(C.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function Ot(e,t,n,r,i){let a=K.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=Dt(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function kt(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=_r.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function At(e,t){let n=K.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function It(e,t,n,r,i){t.isScene!==!0&&(t=we),q.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=I===null?k.outputColorSpace:I.isXRRenderTarget===!0?I.texture.colorSpace:Me.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=Pe.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(I===null||I.isXRRenderTarget===!0)&&(h=k.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=K.get(r),y=C.state.lights;if(ve===!0&&(xe===!0||e!==oe)){let t=e===oe&&r.id===ae;We.setState(r,e,t)}let x=!1,S=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?x=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==We.numPlanes||v.numIntersection!==We.numIntersection)?x=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===X(C.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(S=!0):x=!0:x=!0:(x=!0,v.__version=r.version);let w=v.currentProgram;(x===!0||S===!0)&&(w=S===!0?Ot(r,t,i,s,h):Dt(r,t,i),j&&r.isNodeMaterial&&j.onUpdateProgram(r,w,v));let T=!1,E=!1,D=!1,O=w.getUniforms(),A=v.uniforms;if(G.useProgram(w.program)&&(T=!0,E=!0,D=!0),r.id!==ae&&(ae=r.id,E=!0),T||oe!==e){G.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),O.setValue(W,`projectionMatrix`,e.projectionMatrix),O.setValue(W,`viewMatrix`,e.matrixWorldInverse);let t=O.map.cameraPosition;t!==void 0&&t.setValue(W,Se.setFromMatrixPosition(e.matrixWorld)),Ae.logarithmicDepthBuffer&&O.setValue(W,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&O.setValue(W,`isOrthographic`,e.isOrthographicCamera===!0),oe!==e&&(oe=e,E=!0,D=!0)}if(v.needsLights&&(y.state.sunShadowMap.length>0&&O.setValue(W,`sunShadowMap`,y.state.sunShadowMap,q),y.state.directionalShadowMap.length>0&&O.setValue(W,`directionalShadowMap`,y.state.directionalShadowMap,q),y.state.spotShadowMap.length>0&&O.setValue(W,`spotShadowMap`,y.state.spotShadowMap,q),y.state.pointShadowMap.length>0&&O.setValue(W,`pointShadowMap`,y.state.pointShadowMap,q)),i.isSkinnedMesh){O.setOptional(W,i,`bindMatrix`),O.setOptional(W,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),O.setValue(W,`boneTexture`,e.boneTexture,q))}i.isBatchedMesh&&(O.setOptional(W,i,`batchingTexture`),O.setValue(W,`batchingTexture`,i._matricesTexture,q),O.setOptional(W,i,`batchingIdTexture`),O.setValue(W,`batchingIdTexture`,i._indirectTexture,q),O.setOptional(W,i,`batchingColorTexture`),i._colorsTexture!==null&&O.setValue(W,`batchingColorTexture`,i._colorsTexture,q));let M=n.morphAttributes;if((M.position!==void 0||M.normal!==void 0||M.color!==void 0)&&qe.update(i,n,w),(E||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,O.setValue(W,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(A.envMapIntensity.value=t.environmentIntensity),A.dfgLUT!==void 0&&(A.dfgLUT.value=Pi()),E){if(O.setValue(W,`toneMappingExposure`,k.toneMappingExposure),v.needsLights&&Lt(A,D),a&&r.fog===!0&&ze.refreshFogUniforms(A,a),ze.refreshMaterialUniforms(A,r,fe,de,C.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=b,t=0;for(let n of C.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;A.probesSH.value=e.textures,A.probesMin.value=e.min,A.probesMax.value=e.max,A.probesResolution.value=e.resolution}_r.upload(W,kt(v),A,q)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(_r.upload(W,kt(v),A,q),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&O.setValue(W,`center`,i.center),O.setValue(W,`modelViewMatrix`,i.modelViewMatrix),O.setValue(W,`normalMatrix`,i.normalMatrix),O.setValue(W,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];et.update(n,w),et.bind(n,w)}}return w}function Lt(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function Rt(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return F},this.getActiveMipmapLevel=function(){return ne},this.getRenderTarget=function(){return I},this.setRenderTargetTextures=function(e,t,n){let r=K.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),K.get(e.texture).__webglTexture=t,K.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=K.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){I=e,F=t,ne=n;let r=null,i=!1,a=!1;if(e){let o=K.get(e);if(o.__useDefaultFramebuffer!==void 0){G.bindFramebuffer(W.FRAMEBUFFER,o.__webglFramebuffer),L.copy(e.viewport),R.copy(e.scissor),se=e.scissorTest,G.viewport(L),G.scissor(R),G.setScissorTest(se),ae=-1;return}if(o.__webglFramebuffer===void 0)q.setupRenderTarget(e);else if(o.__hasExternalTextures)q.rebindTextures(e,K.get(e.texture).__webglTexture,K.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&K.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);q.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=K.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&q.useMultisampledRTT(e)===!1?K.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,L.copy(e.viewport),R.copy(e.scissor),se=e.scissorTest}else L.copy(V).multiplyScalar(fe).floor(),R.copy(he).multiplyScalar(fe).floor(),se=ge;if(n!==0&&(r=M),G.bindFramebuffer(W.FRAMEBUFFER,r)&&G.drawBuffers(e,r),G.viewport(L),G.scissor(R),G.setScissorTest(se),i){let r=K.get(e.texture);W.framebufferTexture2D(W.FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=K.get(e.textures[t]);W.framebufferTextureLayer(W.FRAMEBUFFER,W.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=K.get(e.texture);W.framebufferTexture2D(W.FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_2D,t.__webglTexture,n)}ae=-1};function zt(e){let t=K.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Ae.textureFormatReadable(e.format),t.__typeReadable=Ae.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){le(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=K.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){G.bindFramebuffer(W.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&W.readBuffer(W.COLOR_ATTACHMENT0+s);let u=zt(o);if(u.__formatReadable===!1){le(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){le(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&W.readPixels(t,n,r,i,Ze.convert(c),Ze.convert(l),a)}finally{let e=I===null?null:K.get(I).__webglFramebuffer;G.bindFramebuffer(W.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=K.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){G.bindFramebuffer(W.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&W.readBuffer(W.COLOR_ATTACHMENT0+s);let d=zt(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=W.createBuffer();W.bindBuffer(W.PIXEL_PACK_BUFFER,f),W.bufferData(W.PIXEL_PACK_BUFFER,a.byteLength,W.STREAM_READ),W.readPixels(t,n,r,i,Ze.convert(l),Ze.convert(u),0),W.bindBuffer(W.PIXEL_PACK_BUFFER,null);let p=I===null?null:K.get(I).__webglFramebuffer;G.bindFramebuffer(W.FRAMEBUFFER,p);let m=W.fenceSync(W.SYNC_GPU_COMMANDS_COMPLETE,0);return W.flush(),await be(W,m,4),W.bindBuffer(W.PIXEL_PACK_BUFFER,f),W.getBufferSubData(W.PIXEL_PACK_BUFFER,0,a),W.bindBuffer(W.PIXEL_PACK_BUFFER,null),W.deleteBuffer(f),W.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;q.setTexture2D(e,0),W.copyTexSubImage2D(W.TEXTURE_2D,n,0,0,o,s,i,a),G.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=Ze.convert(t.format),_=Ze.convert(t.type),v;t.isData3DTexture?(q.setTexture3D(t,0),v=W.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(q.setTexture2DArray(t,0),v=W.TEXTURE_2D_ARRAY):(q.setTexture2D(t,0),v=W.TEXTURE_2D),G.activeTexture(W.TEXTURE0),G.pixelStorei(W.UNPACK_FLIP_Y_WEBGL,t.flipY),G.pixelStorei(W.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),G.pixelStorei(W.UNPACK_ALIGNMENT,t.unpackAlignment);let y=G.getParameter(W.UNPACK_ROW_LENGTH),b=G.getParameter(W.UNPACK_IMAGE_HEIGHT),x=G.getParameter(W.UNPACK_SKIP_PIXELS),S=G.getParameter(W.UNPACK_SKIP_ROWS),C=G.getParameter(W.UNPACK_SKIP_IMAGES);G.pixelStorei(W.UNPACK_ROW_LENGTH,h.width),G.pixelStorei(W.UNPACK_IMAGE_HEIGHT,h.height),G.pixelStorei(W.UNPACK_SKIP_PIXELS,l),G.pixelStorei(W.UNPACK_SKIP_ROWS,u),G.pixelStorei(W.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=K.get(e),r=K.get(t),h=K.get(n.__renderTarget),g=K.get(r.__renderTarget);G.bindFramebuffer(W.READ_FRAMEBUFFER,h.__webglFramebuffer),G.bindFramebuffer(W.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(W.framebufferTextureLayer(W.READ_FRAMEBUFFER,W.COLOR_ATTACHMENT0,K.get(e).__webglTexture,i,d+n),W.framebufferTextureLayer(W.DRAW_FRAMEBUFFER,W.COLOR_ATTACHMENT0,K.get(t).__webglTexture,a,m+n)),W.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,W.DEPTH_BUFFER_BIT,W.NEAREST);G.bindFramebuffer(W.READ_FRAMEBUFFER,null),G.bindFramebuffer(W.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||K.has(e)){let n=K.get(e),r=K.get(t);G.bindFramebuffer(W.READ_FRAMEBUFFER,N),G.bindFramebuffer(W.DRAW_FRAMEBUFFER,P);for(let e=0;e<c;e++)w?W.framebufferTextureLayer(W.READ_FRAMEBUFFER,W.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):W.framebufferTexture2D(W.READ_FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_2D,n.__webglTexture,i),T?W.framebufferTextureLayer(W.DRAW_FRAMEBUFFER,W.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):W.framebufferTexture2D(W.DRAW_FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_2D,r.__webglTexture,a),i===0?T?W.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):W.copyTexSubImage2D(v,a,f,p,l,u,o,s):W.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,W.COLOR_BUFFER_BIT,W.NEAREST);G.bindFramebuffer(W.READ_FRAMEBUFFER,null),G.bindFramebuffer(W.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?W.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?W.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):W.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?W.texSubImage2D(W.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?W.compressedTexSubImage2D(W.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):W.texSubImage2D(W.TEXTURE_2D,a,f,p,o,s,g,_,h);G.pixelStorei(W.UNPACK_ROW_LENGTH,y),G.pixelStorei(W.UNPACK_IMAGE_HEIGHT,b),G.pixelStorei(W.UNPACK_SKIP_PIXELS,x),G.pixelStorei(W.UNPACK_SKIP_ROWS,S),G.pixelStorei(W.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&W.generateMipmap(v),G.unbindTexture()},this.initRenderTarget=function(e){K.get(e).__webglFramebuffer===void 0&&q.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?q.setTextureCube(e,0):e.isData3DTexture?q.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?q.setTexture2DArray(e,0):q.setTexture2D(e,0),G.unbindTexture()},this.resetState=function(){F=0,ne=0,I=null,G.reset(),Qe.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return D}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Me._getDrawingBufferColorSpace(e),t.unpackColorSpace=Me._getUnpackColorSpace()}};function Ii(e){return e.userData.lightStyle}function Li(e){let t=typeof location>`u`?null:rt(`soft`);if(!t)return;let n=e;for(let e of t.split(`,`)){let[t,r]=e.split(`:`),i=n[t],a=(r??``).split(`/`).map(Number);a.every(Number.isFinite)&&(typeof i==`number`&&a.length===1?n[t]=a[0]:Array.isArray(i)&&i.length===a.length&&(n[t]=a))}}var Ri=`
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
`,zi=`
#include <colorspace_fragment>
vec3 softPixel = linearToOutputTexel(vec4(softLight + totalEmissiveRadiance, 1.0)).rgb;
gl_FragColor.rgb = mix(saturate(softPixel), saturate(gl_FragColor.rgb), 0.60);
`,Bi=`packDepthToRGBA( fragCoordZ )`,Vi=Y.shadowmap_pars_fragment.replace(`unpackRGBAToDepth( texture2D( depths, uv ) )`,`texture2D( depths, uv ).r`),Hi=Dt.depth.fragmentShader.includes(Bi)&&Vi!==Y.shadowmap_pars_fragment,Ui=e=>Hi&&e.extensions.has(`EXT_color_buffer_float`),Wi=(e,t)=>{Ui(t)&&(e.fragmentShader=e.fragmentShader.replace(Bi,`vec4( fragCoordZ )`))},Gi=(e,t,n,r,i,a)=>{a.onBeforeCompile=Wi;let o=i.userData.steepIndices;o!==void 0&&a.side===1&&r.matrixWorld.elements[9]>Math.SQRT1_2&&i.setDrawRange(0,o)},Ki={value:!1},qi=new x(5,10,7),Ji={value:qi.clone()},Yi=new WeakMap;function Xi(e){return Yi.get(e)??{compile:e.onBeforeCompile,key:e.customProgramCacheKey()}}var Zi=0;function Qi(e,t=`daylight`,n=$i){let r=Yi.get(e);if(r?.style===t)return;r?(Zi++,r.style=t):(r={compile:e.onBeforeCompile,key:e.customProgramCacheKey(),style:t},Yi.set(e,r));let{compile:i,key:a}=r;e.onBeforeCompile=(t,r)=>{i.call(e,t,r),t.uniforms.uBoard=Ki,t.uniforms.uSoftSun=Ji,n.call(e,t,r)},e.customProgramCacheKey=()=>a+`|`+t,e.needsUpdate=!0}var $i=(e,t)=>{Ui(t)&&(e.fragmentShader=e.fragmentShader.replace(`#include <shadowmap_pars_fragment>`,Vi)),e.fragmentShader=e.fragmentShader.replace(`#include <lights_toon_pars_fragment>`,Ri).replace(`#include <colorspace_fragment>`,zi)},ea=new x(3.6,10,7.8),ta=new x(-7.3,10,2.8),na=new x,ra=new x,ia=new WeakMap;function aa(e,t){Ii(e)||(Ki.value=!!e.userData.daylightBoard,Ji.value.copy(qi),e.traverseVisible(e=>{if(e instanceof k&&e.layers.test(t.layers)){let t=Ki.value?ta:ea;na.subVectors(e.position,e.target.position),na.distanceToSquared(qi)<1e-8?e.position.copy(e.target.position).add(t):na.distanceToSquared(t)>1e-8&&Ji.value.copy(na);return}if(!(e instanceof we))return;let n=e.material,r=!1;if(Array.isArray(n)){let e=!1;for(let t of n)t instanceof Ge&&!t.userData.ownLighting&&(Qi(t),e=!0,t.transparent||(r=!0));if(!e)return}else{if(!(n instanceof Ge)||n.userData.ownLighting)return;Qi(n),r=!n.transparent}e.onBeforeShadow=Gi,e.receiveShadow=!0,Ki.value&&!ia.has(e)&&ia.set(e,e.getWorldPosition(ra).y>=1.2),e.castShadow=r&&!(Ki.value&&ia.get(e))}))}function oa(e,t){if(Ii(t))return()=>{t.traverse(e=>{e instanceof k&&e.shadow.dispose()})};let n=[],r=t.userData.daylightBoard,i=r??4.8;return t.traverse(t=>{if(!(t instanceof k))return;n.push(t);let a=t.shadow;a.mapSize.set(1536,1536),Ui(e)&&(a.map=new w(a.mapSize.x,a.mapSize.y,{type:Te,format:oe,minFilter:fe,magFilter:fe})),Object.assign(a.camera,{left:-i,right:i,top:i,bottom:-i,near:.1,far:30}),a.camera.updateProjectionMatrix(),a.intensity=r?.48:.54,a.radius=r?3.5:6,a.bias=-15e-5,a.normalBias=r?.007:.018,t.castShadow=!0}),()=>{for(let e of n)e.shadow.dispose()}}var sa=rt(`fps`),ca=sa!==null&&!isNaN(+sa)?+sa:Qe?30:60,la=(e,t=r())=>e>1.2/Math.min(60,ca>0?ca:60,Math.max(30,t||60)),ua=performance.now();for(let e of[`pointerdown`,`pointermove`,`keydown`,`wheel`,`touchstart`])addEventListener(e,()=>ua=performance.now(),{capture:!0,passive:!0});function da(e,t=()=>!1){let n=0,r=-1/0,i=performance.now(),a=!1,o=s=>{if(a||(n=requestAnimationFrame(o),document.hidden))return;let c=s-ua,l=ca,u=!1;if(sa===null&&(Qe&&c>3e4?l=4:!Qe&&c>8e3&&t()&&(l=30,u=!0)),l>0){let e=1e3/l;if(s-r<e-1.5)return;r=s-r>e*2?s:r+e}let d=Math.min(.1,Math.max(0,(s-i)/1e3));i=s,e(s,d,u)};return n=requestAnimationFrame(o),()=>{a=!0,cancelAnimationFrame(n)}}var fa=30,pa=6,ma=4,ha=2,ga=3e3,_a=500,va=class{host;gl;waiting=[];timer=0;since=fa;touched=NaN;tapped=!1;down=new Set;lifted=-1/0;constructor(e,t){this.host=t,this.gl=e.getContext(),t.addEventListener(`pointerdown`,this.onDown,{capture:!0,passive:!0}),t.addEventListener(`pointermove`,this.onMove,{capture:!0,passive:!0}),addEventListener(`pointerup`,this.onUp,{capture:!0,passive:!0}),addEventListener(`pointercancel`,this.onUp,{capture:!0,passive:!0})}onDown=e=>{this.down.add(e.pointerId),this.tapped=!0,this.mark(e)};onMove=e=>{this.down.has(e.pointerId)&&this.mark(e)};onUp=e=>{this.down.delete(e.pointerId)&&(this.lifted=performance.now(),this.tapped=!0,this.mark(e))};mark(e){let t=performance.now()-e.timeStamp;isNaN(this.touched)&&t>=0&&t<ga&&(this.touched=e.timeStamp)}touchedSince(e){return this.down.size>0||this.lifted+_a>e}drawn(e){let{touched:t,tapped:n,gl:r}=this;if(this.forget(),this.since++,!(this.since>=fa||!isNaN(t)&&(n||this.since>=pa))||this.waiting.length>=ma)return;let i=r.fenceSync(r.SYNC_GPU_COMMANDS_COMPLETE,0);i&&(this.since=0,this.waiting.push({sync:i,at:performance.now(),touch:t,sink:e}),this.timer||=window.setTimeout(this.poll,ha))}forget(){this.touched=NaN,this.tapped=!1}poll=()=>{let{gl:e,waiting:t}=this;for(this.timer=0;t.length;){let n=t[0],r=e.clientWaitSync(n.sync,e.SYNC_FLUSH_COMMANDS_BIT,0),i=performance.now(),a=r===e.ALREADY_SIGNALED||r===e.CONDITION_SATISFIED;if(!a&&r!==e.WAIT_FAILED&&i-n.at<ga)break;a&&n.sink.delay(i-n.at,isNaN(n.touch)?void 0:i-n.touch),e.deleteSync(n.sync),t.shift()}t.length&&(this.timer=window.setTimeout(this.poll,ha))};drop(){clearTimeout(this.timer),this.timer=0;for(let e of this.waiting)this.gl.deleteSync(e.sync);this.waiting.length=0,this.down.clear(),this.forget()}dispose(){this.drop(),this.host.removeEventListener(`pointerdown`,this.onDown,{capture:!0}),this.host.removeEventListener(`pointermove`,this.onMove,{capture:!0}),removeEventListener(`pointerup`,this.onUp,{capture:!0}),removeEventListener(`pointercancel`,this.onUp,{capture:!0})}},ya={calls:0,tris:0};function ba(e){let{shadowMap:t,info:n}=e,r=t.render.bind(t);t.render=(...e)=>{let{calls:t,triangles:i}=n.render;r(...e),n.autoReset&&(ya.calls+=n.render.calls-t,ya.tris+=n.render.triangles-i)}}function xa(){let e={...ya};return ya.calls=ya.tris=0,e}var Sa={sun:.66,sunAt:[8,8,2.6],sunTint:[1.12,1.03,.86],edge:[-.25,.62],shade:[.15,.12,.32],rich:.4,blush:[.1,.035,0],sky:[1.02,1.02,1.08],ground:[1.06,.92,.8],upright:.06,rim:.26,rimPower:3,rimTint:[1,.93,.74],sheen:.06,sheenPower:12,shadow:.94,shadowMap:1536,shadowSoft:3.6,shadowEvery:1,ao:.9,aoRadius:.014,aoRange:2,aoTint:[.58,.5,.7],aoRich:.5,bloom:.15,bloomFrom:.66,saturation:1.04,contrast:.16,darks:[1,.97,1.03],brights:[1.01,1,.99],haze:.22,hazeColor:[.93,.95,.96],hazeFrom:1.15,hazeTo:4.5,samples:4,focus:.32,focusFrom:1.7,focusTo:4,glare:.13,glareTint:[1,.86,.6],vignette:.05,vignetteTint:[.7,.5,.7],vignetteRich:.4,debug:0},Ca={sunny:Sa,room:{...Sa,sun:.53,sunAt:[5.6,9,4],shade:[.26,.22,.42],shadowSoft:4,haze:.07,glare:0,bloom:.09,focus:.16},monsoon:{...Sa,sun:.6,sunAt:[8,9,2.6],sunTint:[1.14,1.09,.98],sky:[.91,1.05,1.24],ground:[.85,.99,.94],shade:[.13,.19,.4],edge:[-.31,.72],rim:.32,rimTint:[1,.96,.82],sheen:.09,sheenPower:17,shadowSoft:4.5,shadowMap:2048,ao:1,aoTint:[.45,.53,.67],haze:.27,hazeColor:[.71,.84,.89],hazeFrom:1.12,hazeTo:3.5,darks:[.9,.99,1.08],brights:[1.02,1.01,.99],contrast:.22,glare:.09,glareTint:[1,.94,.8],vignette:.09,focus:.28},andaman:{...Sa,sunAt:[7,10,4],sunTint:[1.12,1.07,.97],sky:[.94,1.09,1.23],ground:[.78,1.12,1.14],shade:[.13,.22,.39],shadowSoft:2.6,haze:.13,hazeColor:[.65,.86,1],hazeFrom:1.6,hazeTo:6.5,focus:.15,glare:.08,bloom:.14,darks:[.9,1,1.07]},gulf:{...Sa,sunAt:[6,11,4],sunTint:[1.07,1.03,.95],sky:[.92,1.06,1.29],ground:[1.11,1.03,.92],shade:[.16,.21,.44],shadowSoft:2.8,haze:.1,hazeColor:[.66,.85,1],hazeFrom:1.5,hazeTo:6,focus:.14,glare:.055,bloom:.09,bloomFrom:.78,contrast:.12},evening:{...Sa,sun:.42,sunAt:[5,10,7],glare:0,haze:0,bloom:.18,sunTint:[1,1,1],ground:[1,1,1],sky:[1,1,1],contrast:.08},snownight:{...Sa,sun:.5,sunAt:[-6,10,6.5],glare:0,haze:0,focus:.1,sunTint:[.94,.98,1.16],sky:[.66,.72,1.06],ground:[.74,.62,.92],shade:[.2,.2,.5],blush:[.03,.01,.05],rim:.34,rimTint:[.86,.92,1.25],sheen:.08,bloom:.5,bloomFrom:.8,contrast:.14,saturation:1.1,darks:[.95,.95,1.08],brights:[1.02,1,1],vignette:.1,vignetteTint:[.42,.4,.75],shadowMap:2048}},wa=e=>Ca[e];for(let e of Object.values(Ca))Li(e);var Ta=e=>e.toFixed(4),Ea=e=>`vec3(${e.map(Ta).join(`, `)})`;function Da(e){return`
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
  float form = smoothstep( ${Ta(e.edge[0])}, ${Ta(e.edge[1])}, dotNL );
  float lit = min( form, mix( 1.0, goldSun, ${Ta(e.shadow)} ) );
  vec3 light = mix( ${Ea(e.shade)} * goldRich( material.diffuseColor, ${Ta(e.rich)} ), ${Ea(e.sunTint)}, lit );
  // Light through soft vinyl: a warm band where the light turns to shade, and along a shadow's edge.
  light += 4.0 * lit * ( 1.0 - lit ) * ${Ea(e.blush)};
  reflectedLight.directDiffuse += light * directLight.color * BRDF_Lambert( material.diffuseColor );

  // A broad, faint satin sheen (no glossy spot).
  vec3 halfDir = normalize( directLight.direction + geometryViewDir );
  float sheen = pow( saturate( dot( geometryNormal, halfDir ) ), ${Ta(e.sheenPower)} ) * lit;
  reflectedLight.directDiffuse += sheen * ${Ta(e.sheen)} * directLight.color * RECIPROCAL_PI;

  // A soft light along the edges the sun reaches (never on floors: they'd glow under a low camera).
  float rim = pow( 1.0 - saturate( dot( geometryNormal, geometryViewDir ) ), ${Ta(e.rimPower)} );
  rim *= 1.0 - smoothstep( 0.35, 0.85, dot( geometryNormal, goldUp() ) );
  rim *= lit * saturate( dotNL * 0.6 + 0.6 );
  reflectedLight.directDiffuse += rim * ${Ta(e.rim)} * ${Ea(e.rimTint)} * mix( material.diffuseColor, vec3( 1.0 ), 0.35 ) * directLight.color * RECIPROCAL_PI;
}

void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
  float up = dot( geometryNormal, goldUp() );
  vec3 hemi = mix( ${Ea(e.ground)} * goldRich( material.diffuseColor, ${Ta(e.rich*.5)} ), ${Ea(e.sky)}, up * 0.5 + 0.5 );
  hemi *= mix( 1.0 - ${Ta(e.upright)}, 1.0, smoothstep( 0.2, 0.85, up ) );
  reflectedLight.indirectDiffuse += irradiance * hemi * BRDF_Lambert( material.diffuseColor );
}

#define RE_Direct RE_Direct_Toon
#define RE_IndirectDiffuse RE_IndirectDiffuse_Toon
`}var Oa=Y.lights_fragment_begin.replace(`directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap`,`goldSun = ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap`),ka=new Map;function Aa(e,t){if(!(e instanceof Ge)||e.userData.ownLighting)return;let n=ka.get(t);if(!n){let e=Da(Ca[t]);n=t=>{t.fragmentShader=t.fragmentShader.replace(`#include <lights_toon_pars_fragment>`,e).replace(`#include <lights_fragment_begin>`,Oa)},ka.set(t,n)}Qi(e,t,n)}var ja=()=>tt.clone(X.lights),Ma={vertexPars:``,vertex:e=>``,fragmentPars:`
vec3 sunShadowed( vec3 color ) {
  return color;
}
`};function Na(e){return{vertexPars:`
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
    vec3 dark = mix( vec3( 1.0 ), color / top, ${Ta(e.rich)} ) * ${Ea(e.shade)} * ${Ta(e.sun)} + ${Ta(1-e.sun)};
    float lit = mix( 1.0, sun, ${Ta(e.shadow)} );
    return color * ( mix( dark, vec3( 1.0 ), lit ) + 4.0 * lit * ( 1.0 - lit ) * ${Ea(e.blush)} * ${Ta(e.sun)} );
  #else
    return color;
  #endif
}
`}}var Pa=e=>Na(Ca[e]),Fa=Pa(`sunny`),Ia=new WeakMap,La=0,Ra=!1;function za(){if(Ra)return;Ra=!0;let e=R.prototype.add;R.prototype.add=function(...t){return La++,e.apply(this,t)}}var Ba=new et,Va=new _t,Ha=new _t,Ua=new x,Wa=new x,Ga=new x(0,1,0),Ka=new x,qa=new x,Ja=new x;function Ya(e,t){if(typeof t==`boolean`)return t;let n=Array.isArray(e.material)?e.material[0]:e.material;return!!n&&n.isMeshToonMaterial===!0&&!n.transparent&&n.depthWrite&&n.side!==1&&n.visible&&n.opacity>=1}function Xa(e,t,n,r){n.sun=null,n.box.makeEmpty();let i=(e,a,o)=>{let s=a&&e.visible,c=typeof e.userData.castShadow==`boolean`?e.userData.castShadow:o,l=e;l.isDirectionalLight&&s&&!n.sun&&l.layers.test(t.layers)&&(n.sun=l);let u=e;if(u.isMesh){if(Array.isArray(u.material))for(let e of u.material)Aa(e,r);else Aa(u.material,r);if(u.userData.blobShadow&&u.layers.disableAll(),u.castShadow=Ya(u,c),u.receiveShadow=u.userData.receiveShadow!==!1,u.castShadow&&s&&u.geometry){let e=u;e.isInstancedMesh?(e.boundingSphere||e.computeBoundingSphere(),e.boundingSphere&&Ba.copy(e.boundingSphere)):(u.geometry.boundingSphere||u.geometry.computeBoundingSphere(),Ba.copy(u.geometry.boundingSphere)),Ba.applyMatrix4(u.matrixWorld),Number.isFinite(Ba.radius)&&Ba.radius>0&&Ba.radius<4e3&&(n.box.expandByPoint(Ka.copy(Ba.center).addScalar(Ba.radius)),n.box.expandByPoint(Ka.copy(Ba.center).addScalar(-Ba.radius)))}}for(let t of e.children)i(t,s,c)};i(e,!0,void 0)}var Za={focus:10};function Qa(e,t,n){let r=Ii(t);if(!r)return;let i=wa(r);za();let a=Ia.get(t);a||Ia.set(t,a={sun:null,box:new Je,revision:-1,stamp:-1,frame:0,n:0,layers:0});let o=e.info.render.frame;(a.revision!==Zi||a.layers!==n.layers.mask||a.stamp!==La&&o-a.frame>=10||o-a.frame>=45)&&(t.updateMatrixWorld(),Xa(t,n,a,r),a.layers=n.layers.mask,a.revision=Zi,a.stamp=La,a.frame=o);let s=a.sun,c=n;if(!s||!c.isPerspectiveCamera||a.box.isEmpty())return;let l=s.shadow;s.castShadow||(s.castShadow=!0,l.mapSize.set(i.shadowMap,i.shadowMap)),l.radius=i.shadowSoft,l.intensity=1,s.updateMatrixWorld(),s.target.updateMatrixWorld(),Ua.setFromMatrixPosition(s.matrixWorld),Wa.setFromMatrixPosition(s.target.matrixWorld),Va.lookAt(Ua,Wa,Ga).setPosition(Ua),Ha.copy(Va).invert(),c.updateMatrixWorld(),Ua.setFromMatrixPosition(c.matrixWorld);let u=Math.max(2,Ua.distanceTo(Wa));Za.focus=u;let d=Math.min(c.far,u*2.4),f=Math.tan(c.fov*Math.PI/360),p=f*f*(1+c.aspect*c.aspect),m=Math.min(d,d*(1+p)/2),h=Math.sqrt((d-m)*(d-m)+d*d*p);c.getWorldDirection(qa),Ka.copy(Ua).addScaledVector(qa,m).applyMatrix4(Ha);let g=Ka.x-h,_=Ka.x+h,v=Ka.y-h,y=Ka.y+h,b=Ka.z+h,x=Ka.z-h,S=1/0,C=-1/0,w=1/0,T=-1/0,E=1/0,D=-1/0;for(let e=0;e<8;e++)Ja.set(e&1?a.box.max.x:a.box.min.x,e&2?a.box.max.y:a.box.min.y,e&4?a.box.max.z:a.box.min.z).applyMatrix4(Ha),S=Math.min(S,Ja.x),C=Math.max(C,Ja.x),w=Math.min(w,Ja.y),T=Math.max(T,Ja.y),E=Math.min(E,Ja.z),D=Math.max(D,Ja.z);g=Math.max(g,S),_=Math.min(_,C),v=Math.max(v,w),y=Math.min(y,T);let O=t.userData.sunReach;if(O&&(Ka.copy(O.at).applyMatrix4(Ha),g=Math.max(g,Ka.x-O.r),_=Math.min(_,Ka.x+O.r),v=Math.max(v,Ka.y-O.r),y=Math.min(y,Ka.y+O.r),x=Math.max(x,Ka.z-O.r*1.5)),_<=g||y<=v)return;b=O?Math.min(D,Ka.z+O.r*1.5):Math.max(b,D),x=Math.max(x,E);let k=Math.max(_-g,y-v)*1.04,A=1.1**Math.ceil(Math.log(k)/Math.log(1.1)),j=A/i.shadowMap,M=Math.round((g+_)/2/j)*j,ee=Math.round((v+y)/2/j)*j,N=l.camera;N.left=M-A/2,N.right=M+A/2,N.bottom=ee-A/2,N.top=ee+A/2,N.near=-b-2,N.far=-x+2,N.updateProjectionMatrix();let P=N.far-N.near;l.normalBias=j*(1.2+i.shadowSoft*.5),l.bias=-(j*1.5+.01)/P;let te=Math.max(1,Math.round(i.shadowEvery));l.autoUpdate=te===1,te>1&&a.n++%te===0&&(l.needsUpdate=!0)}var $a=`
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
`,eo=`
void main() {
  gl_Position = vec4( position.xy, 0.0, 1.0 );
}
`,to=`
${$a}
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
`,no=`
${$a}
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
`,ro=`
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
`,io=`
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
`,ao=`
${$a}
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
`;function oo(e,t,n,r){let i=rt(`aa`)??(r.samples>0?null:`fxaa`),a=r.samples>0?r.samples:4,o=i!==`fxaa`,s=new w(1,1,{samples:o?a:0,depthBuffer:!0});s.depthTexture=new he(1,1,Te),s.isXRRenderTarget=!0;let c=()=>new w(1,1,{depthBuffer:!1,minFilter:Ze,magFilter:Ze}),l=new w(1,1,{depthBuffer:!1}),u=c(),d=c(),f=c(),p=c(),m={tDepth:{value:s.depthTexture},uUnproject:{value:new U},uBg:{value:+!t},uBounds:{value:new gt}},h=(e,t)=>new Ae({vertexShader:eo,fragmentShader:e,uniforms:t,depthTest:!1,depthWrite:!1}),g=h(to,{...m,uRadius:{value:r.aoRadius},uScale:{value:.05},uRange:{value:r.aoRange},uHeight:{value:1}}),_={value:new x},v=h(no,{...m,tColor:{value:s.texture},uTexel:{value:new U},uFocus:_}),y=h(ro,{tSrc:{value:u.texture},uTexel:{value:new U},uFrom:{value:0}}),b=h(io,{tSrc:{value:f.texture},tAdd:{value:d.texture},uTexel:{value:new U},uAddTexel:{value:new U}}),S=h(ao,{...m,tColor:{value:s.texture},tAO:{value:l.texture},tGlow:{value:p.texture},tSoft:{value:u.texture},uSoftTexel:{value:new U},uFocus:_,uAOSize:{value:new U},uSize:{value:new U},uAO:{value:r.ao},uAOTint:{value:r.aoTint},uAORich:{value:r.aoRich},uGlow:{value:r.bloom},uSaturation:{value:r.saturation},uContrast:{value:r.contrast},uDarks:{value:r.darks},uBrights:{value:r.brights},uHaze:{value:r.haze},uHazeColor:{value:r.hazeColor},uHazeSpan:{value:new U},uFogSpan:{value:new U},uGlare:{value:new x(...r.glareTint).multiplyScalar(r.glare)},uVignette:{value:r.vignette},uVignetteTint:{value:r.vignetteTint},uVignetteRich:{value:r.vignetteRich},uDebug:{value:r.debug},uSmooth:{value:!o}});s.texture.minFilter=s.texture.magFilter=Ze;let C=new we(new Ee(2,2));C.frustumCulled=!1;let T=new ne;T.add(C);let E=new wt,D=new U,O=new gt,k=new gt,A=!1;function j(t,n){(s.width!==t||s.height!==n||A)&&(A=!1,s.dispose(),s.samples=o?a:0,s.texture.colorSpace=``,s.setSize(t,n),e.initRenderTarget(s),s.texture.colorSpace=ie,l.setSize(Math.ceil(t/2),Math.ceil(n/2)),u.setSize(Math.ceil(t/4),Math.ceil(n/4)),d.setSize(Math.ceil(u.width/2),Math.ceil(u.height/2)),p.setSize(d.width,d.height),f.setSize(Math.ceil(d.width/2),Math.ceil(d.height/2)),S.uniforms.uAOSize.value.set(l.width,l.height),S.uniforms.uSize.value.set(t,n),S.uniforms.uSoftTexel.value.set(1/u.width,1/u.height))}let M=(t,r)=>{C.material=t,e.setRenderTarget(r),n(T,E)};return{drawFrame:(i,a)=>{let o=a;if(e.getRenderTarget()!==null||!o.isPerspectiveCamera||!i.isScene)return n(i,a);Qa(e,i,a);let c=e.getPixelRatio();e.getDrawingBufferSize(D),j(D.x,D.y),e.getViewport(O).multiplyScalar(c).floor(),e.getScissor(k).multiplyScalar(c).floor();let h=e.getScissorTest();s.viewport.copy(O),s.scissor.copy(k),s.scissorTest=h,e.info.reset(),e.info.autoReset=!1;try{e.setRenderTarget(s),n(i,a)}catch(t){throw e.info.autoReset=!0,t}let x=o.projectionMatrix.elements,{11:C,15:w}=o.projectionMatrixInverse.elements;t?m.uUnproject.value.set(C,w):m.uUnproject.value.set(2*C,w-C);let T=m.uBounds.value;T.set(O.x,O.y,O.x+O.z-1,O.y+O.w-1),h&&(T.x=Math.max(T.x,k.x),T.y=Math.max(T.y,k.y),T.z=Math.min(T.z,k.x+k.z-1),T.w=Math.min(T.w,k.y+k.w-1)),g.uniforms.uHeight.value=O.w,g.uniforms.uScale.value=2*r.aoRadius/x[5];let E=o.userData.focus??Za.focus;S.uniforms.uHazeSpan.value.set(E*r.hazeFrom,E*r.hazeTo);let A=i.fog;A&&`far`in A&&i.userData.fogHidesShade?S.uniforms.uFogSpan.value.set(A.near,A.far):S.uniforms.uFogSpan.value.set(0,0);let ee=T.x<=0&&T.y<=0&&T.z>=D.x-1&&T.w>=D.y-1,N=ee&&r.bloom>0,P=ee&&r.focus>0;S.uniforms.uGlow.value=N?r.bloom:0,_.value.set(E*r.focusFrom,E*r.focusTo,P?r.focus:0);try{r.ao>0&&M(g,l),(N||P)&&(e.setScissorTest(!1),v.uniforms.uTexel.value.set(1/D.x,1/D.y),M(v,u),N&&(y.uniforms.tSrc.value=u.texture,y.uniforms.uTexel.value.set(1/u.width,1/u.height),y.uniforms.uFrom.value=r.bloomFrom,M(y,d),y.uniforms.tSrc.value=d.texture,y.uniforms.uTexel.value.set(1/d.width,1/d.height),y.uniforms.uFrom.value=0,M(y,f),b.uniforms.uTexel.value.set(1/f.width,1/f.height),b.uniforms.uAddTexel.value.set(1/p.width,1/p.height),M(b,p)),e.setScissorTest(h)),M(S,null)}finally{e.info.autoReset=!0}},multisample(e){return i===`msaa`||i===`fxaa`||e===o||(o=e,S.uniforms.uSmooth.value=!e,A=!0),o},dispose(){s.depthTexture?.dispose();for(let e of[s,l,u,d,f,p])e.dispose();for(let e of[g,v,y,b,S])e.dispose();C.geometry.dispose()}}}var so=.008,co=`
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
`,lo=`
void main() {
  gl_Position = vec4( position.xy, 0.0, 1.0 );
}
`,uo=`
${co}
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
`,fo=`
${co}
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
`;function po(e,t,n){let r=rt(`aa`),i=r!==`fxaa`,a=new w(1,1,{samples:i?4:0,depthBuffer:!0});a.depthTexture=new he(1,1,Te),a.isXRRenderTarget=!0;let o=new w(1,1,{depthBuffer:!1,format:ce,type:ke,minFilter:fe,magFilter:fe}),s={tDepth:{value:a.depthTexture},uUnproject:{value:new U},uBg:{value:+!t},uBounds:{value:new gt}},c=new Ae({vertexShader:lo,fragmentShader:uo,uniforms:{...s,uRadius:{value:so},uHeight:{value:1},uScale:{value:.05}},depthTest:!1,depthWrite:!1}),l=new Ae({vertexShader:lo,fragmentShader:fo,uniforms:{...s,tColor:{value:a.texture},tAO:{value:o.texture},uAOBounds:{value:new gt},uTexel:{value:new U},uSmooth:{value:!i}},depthTest:!1,depthWrite:!1}),u=new we(new Ee(2,2),c);u.frustumCulled=!1;let d=new ne;d.add(u);let f=new wt,p=new U,m=new gt,h=new gt,g=!1;function _(t,n){(a.width!==t||a.height!==n||g)&&(g=!1,a.dispose(),a.samples=i?4:0,a.texture.colorSpace=``,a.setSize(t,n),e.initRenderTarget(a),a.texture.colorSpace=ie,o.setSize(Math.ceil(t/2),Math.ceil(n/2)),l.uniforms.uTexel.value.set(1/t,1/n))}return{drawFrame:(r,i)=>{aa(r,i);let g=i;if(e.getRenderTarget()!==null||!g.isPerspectiveCamera)return n(r,i);let v=e.getPixelRatio();e.getDrawingBufferSize(p),_(p.x,p.y),e.getViewport(m).multiplyScalar(v).floor(),e.getScissor(h).multiplyScalar(v).floor(),a.viewport.copy(m),a.scissor.copy(h),a.scissorTest=e.getScissorTest();let y=s.uBounds.value;y.set(m.x,m.y,m.x+m.z-1,m.y+m.w-1),a.scissorTest&&(y.x=Math.max(y.x,h.x),y.y=Math.max(y.y,h.y),y.z=Math.min(y.z,h.x+h.z-1),y.w=Math.min(y.w,h.y+h.w-1)),l.uniforms.uAOBounds.value.copy(y).multiplyScalar(.5).floor();let{11:b,15:x}=g.projectionMatrixInverse.elements;t?s.uUnproject.value.set(b,x):s.uUnproject.value.set(2*b,x-b),c.uniforms.uHeight.value=m.w,c.uniforms.uScale.value=2*so/g.projectionMatrix.elements[5];let S=e.info.autoReset;try{e.setRenderTarget(a),n(r,i),e.info.autoReset=!1,u.material=c,e.setRenderTarget(o),n(d,f),u.material=l,e.setRenderTarget(null),n(d,f)}finally{e.info.autoReset=S,e.getRenderTarget()&&e.setRenderTarget(null)}},multisample(e){return r===`msaa`||r===`fxaa`||e===i||(i=e,l.uniforms.uSmooth.value=!e,g=!0),i},dispose(){a.depthTexture?.dispose(),a.dispose(),o.dispose(),c.dispose(),l.dispose(),u.geometry.dispose()}}}var mo=null;function ho(){if(mo)return clearTimeout(mo.timer),mo.users++,mo.renderer;let e=document.createElement(`canvas`),t=e.getContext(`webgl2`,{antialias:!1,alpha:!1,stencil:!1,depth:!0,powerPreference:`high-performance`,preserveDrawingBuffer:Qe});if(!t)throw Error(`WebGL2 is not available`);let n=new Fi({canvas:e,context:t,reversedDepthBuffer:!0}),r=n.state.buffers.depth.getReversed(),i=go(n,r);return n.shadowMap.enabled=!0,r&&_o(n),n.outputColorSpace=ie,n.toneMapping=0,ba(n),n.debug.checkShaderErrors=!1,n.localClippingEnabled=!0,e.style.cssText=`display:block;width:100%;height:100%;touch-action:none;-webkit-tap-highlight-color:transparent;outline:none`,mo={renderer:n,users:1,pass:i},n}function go(e,t){let n=e.render.bind(e),r,i,a=!0,o=!1,s=new Map;function c(c){if(!i||c!==r){i&&o?s.set(r,i):i?.dispose(),r=c;let l=s.get(c);s.delete(c),i=l??(c?oo(e,t,n,wa(c)):po(e,t,n)),i.multisample(a)}return i}return e.render=(t,r)=>{let i=Ii(t);if(e.getRenderTarget()!==null)return i||aa(t,r),n(t,r);c(i).drawFrame(t,r)},{multisample(e,t){let n=c(Ii(t));return a=e,n.multisample(e)},keep(e){if(o=e,!e){for(let e of s.values())e.dispose();s.clear()}},dispose(){this.keep(!1),i?.dispose()}}}function _o(e){let t=e.render.bind(e);e.render=(e,n)=>{let r=n;if(!r.updateProjectionMatrix||r._reversedDepth)return t(e,n);r._reversedDepth=!0,r.updateProjectionMatrix();try{t(e,n)}finally{r._reversedDepth=!1,r.updateProjectionMatrix()}}}function vo(e,t,n){return mo?.renderer===e?mo.pass.multisample(n,t):n}function yo(e,t){mo?.renderer===e&&mo.pass.keep(t)}function bo(e){if(!mo||mo.renderer!==e||(mo.users--,mo.users>0))return;let t=mo;t.timer=setTimeout(()=>{mo!==t||t.users>0||(mo=null,t.pass.dispose(),t.renderer.dispose(),t.renderer.forceContextLoss())},6e4)}function xo(e){mo?.renderer===e&&(mo=null)}function So(e){let t=[],n=[],r=(e,i)=>{let a=i||!e.visible;e.isLight?a&&e.visible&&(e.visible=!1,n.push(e)):e.visible||(e.visible=!0,t.push(e));for(let t of e.children)r(t,a)};return r(e,!1),()=>{for(let e of t)e.visible=!1;for(let e of n)e.visible=!0}}function Co(e,t,n,r=null){let i=So(t),a;try{aa(t,n),Ii(t)&&t.isScene&&Qa(e,t,n),a=e.compile(t,n,r)}finally{i()}let o=e.properties;return new Promise(t=>{let n=()=>{for(let e of a){let t=o.get(e).currentProgram;(!t||t.isReady())&&a.delete(e)}a.size===0?t():setTimeout(n,10)};e.extensions.has(`KHR_parallel_shader_compile`)?n():setTimeout(n,10)})}var wo=1500;function To(e,t,n){let r=So(t),i=[];t.traverse(e=>{e instanceof we&&e.frustumCulled&&(e.frustumCulled=!1,i.push(e))});try{e.setScissor(0,0,8,8),e.setScissorTest(!0),e.render(t,n)}finally{e.setScissorTest(!1);for(let e of i)e.frustumCulled=!0;r()}let a=e.getContext(),o=a.fenceSync(a.SYNC_GPU_COMMANDS_COMPLETE,0);if(!o)return Promise.resolve();let s=performance.now();return new Promise(e=>{let t=()=>{if(a.clientWaitSync(o,a.SYNC_FLUSH_COMMANDS_BIT,0)===a.TIMEOUT_EXPIRED&&performance.now()-s<wo)return void setTimeout(t,5);a.deleteSync(o),e()};t()})}var Eo=new x;function Do(e,t,n,r,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;Eo.copy(t),Eo[r]=0,Eo.normalize();let l=.5*o/(o+s),u=1-Eo.angleTo(e)/c;return Math.sign(Eo[n])===1?u*l:s/(o+s)+l+l*(1-u)}var Oo=class e extends ut{constructor(e=1,t=1,n=1,r=2,i=.1){let a=r*2+1;if(i=Math.min(e/2,t/2,n/2,i),super(1,1,1,a,a,a),this.type=`RoundedBoxGeometry`,this.parameters={width:e,height:t,depth:n,segments:r,radius:i},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let s=new x,c=new x,l=new x(e,t,n).divideScalar(2).subScalar(i),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,p=u.length/6,m=new x,h=.5/a;for(let r=0,a=0;r<u.length;r+=3,a+=2)switch(s.fromArray(u,r),c.copy(s),c.x-=Math.sign(c.x)*h,c.y-=Math.sign(c.y)*h,c.z-=Math.sign(c.z)*h,c.normalize(),u[r+0]=l.x*Math.sign(s.x)+c.x*i,u[r+1]=l.y*Math.sign(s.y)+c.y*i,u[r+2]=l.z*Math.sign(s.z)+c.z*i,d[r+0]=c.x,d[r+1]=c.y,d[r+2]=c.z,Math.floor(r/p)){case 0:m.set(1,0,0),f[a+0]=Do(m,c,`z`,`y`,i,n),f[a+1]=1-Do(m,c,`y`,`z`,i,t);break;case 1:m.set(-1,0,0),f[a+0]=1-Do(m,c,`z`,`y`,i,n),f[a+1]=1-Do(m,c,`y`,`z`,i,t);break;case 2:m.set(0,1,0),f[a+0]=1-Do(m,c,`x`,`z`,i,e),f[a+1]=Do(m,c,`z`,`x`,i,n);break;case 3:m.set(0,-1,0),f[a+0]=1-Do(m,c,`x`,`z`,i,e),f[a+1]=1-Do(m,c,`z`,`x`,i,n);break;case 4:m.set(0,0,1),f[a+0]=1-Do(m,c,`x`,`y`,i,e),f[a+1]=1-Do(m,c,`y`,`x`,i,t);break;case 5:m.set(0,0,-1),f[a+0]=Do(m,c,`x`,`y`,i,e),f[a+1]=1-Do(m,c,`y`,`x`,i,t)}}static fromJSON(t){return new e(t.width,t.height,t.depth,t.segments,t.radius)}};function ko(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new Le;c.morphTargetsRelative=s;let l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0,p=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let t in d.morphAttributes){if(!i.has(t))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;if(d.morphAttributes[t].length!==e[0].morphAttributes[t].length)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have the same number of morph targets for the "`+t+`" morph attribute.`),null;o[t]===void 0&&(o[t]=[]),o[t].push(d.morphAttributes[t]),p++}if(p!==i.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of morph attributes.`),null;if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=Ao(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=Ao(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function Ao(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(i===-1&&(i=s.gpuType),i!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new Pe(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}function jo(e,t=1e-4){t=Math.max(t,2**-52);let n={},r=e.getIndex(),i=e.getAttribute(`position`),a=r?r.count:i.count,o=0,s=Object.keys(e.attributes),c=[],l=new Map,u=[],d=[`getX`,`getY`,`getZ`,`getW`],f=t*.5,p=10**Math.log10(1/t),m=f*p;for(let t=0;t<a;t++){let i=r?r.getX(t):t,a=``;for(let t=0,n=s.length;t<n;t++){let n=s[t],r=e.getAttribute(n),o=r.itemSize;for(let e=0;e<o;e++)a+=`${Math.trunc(r[d[e]](i)*p+m)},`}a in n?u.push(n[a]):(c.push(i),n[a]=o,u.push(o),o++)}let h=e.clone();for(let t in e.attributes)h.setAttribute(t,Po(e.attributes[t],c,l));for(let t in e.morphAttributes)h.morphAttributes[t]=e.morphAttributes[t].map(e=>Po(e,c,l));return h.setIndex(u),h}function Mo(e,t){if(t===0)return console.warn(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles.`),e;if(t===2||t===1){let n=e.getIndex();if(n===null){let t=[],r=e.getAttribute(`position`);if(r!==void 0){for(let e=0;e<r.count;e++)t.push(e);e.setIndex(t),n=e.getIndex()}else return console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible.`),e}let r=n.count-2,i=[];if(t===2)for(let e=1;e<=r;e++)i.push(n.getX(0)),i.push(n.getX(e)),i.push(n.getX(e+1));else for(let e=0;e<r;e++)e%2==0?(i.push(n.getX(e)),i.push(n.getX(e+1)),i.push(n.getX(e+2))):(i.push(n.getX(e+2)),i.push(n.getX(e+1)),i.push(n.getX(e)));return i.length/3!==r&&console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.`),e.setIndex(i),e.clearGroups(),e}return console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:`,t),e}function No(e,t=Math.PI/3){let n=e.index?e.toNonIndexed():e,r=n.attributes.position,i=r.count,a;if(r.isBufferAttribute===!0&&r.itemSize===3&&r.normalized===!1)a=r.array;else{a=new Float64Array(i*3);for(let e=0;e<i;e++)a[3*e+0]=r.getX(e),a[3*e+1]=r.getY(e),a[3*e+2]=r.getZ(e)}let o=Math.cos(t),s=(1+1e-10)*100,c=i/3,l=new Float64Array(c*3);for(let e=0;e<c;e++){let t=9*e,n=a[t+0],r=a[t+1],i=a[t+2],o=a[t+3],s=a[t+4],c=a[t+5],u=a[t+6],d=a[t+7],f=a[t+8],p=u-o,m=d-s,h=f-c,g=n-o,_=r-s,v=i-c,y=m*v-h*_,b=h*g-p*v,x=p*_-m*g,S=1/(Math.sqrt(y*y+b*b+x*x)||1);l[3*e+0]=y*S,l[3*e+1]=b*S,l[3*e+2]=x*S}let u=new Int32Array(i),d=new Float64Array(i*3),f=1;for(;f<i*2;)f<<=1;let p=f-1,m=new Int32Array(f),h=0;for(let e=0;e<i;e++){let t=3*e,n=Math.trunc(a[t+0]*s),r=Math.trunc(a[t+1]*s),i=Math.trunc(a[t+2]*s),o=(Math.imul(n,73856093)^Math.imul(r,19349663)^Math.imul(i,83492791))&p;for(;;){let t=m[o];if(t===0){let t=3*h;d[t+0]=n,d[t+1]=r,d[t+2]=i,m[o]=h+1,u[e]=h++;break}let a=3*(t-1);if(d[a+0]===n&&d[a+1]===r&&d[a+2]===i){u[e]=t-1;break}o=o+1&p}}let g=new Int32Array(h+1);for(let e=0;e<i;e++)g[u[e]+1]++;for(let e=0;e<h;e++)g[e+1]+=g[e];let _=new Int32Array(i),v=g.slice(0,h);for(let e=0;e<c;e++){let t=3*e;_[v[u[t+0]]++]=e,_[v[u[t+1]]++]=e,_[v[u[t+2]]++]=e}let y=new Float32Array(i*3);for(let e=0;e<c;e++){let t=3*e,n=l[t+0],r=l[t+1],i=l[t+2];for(let e=0;e<3;e++){let a=t+e,s=u[a],c=0,d=0,f=0;for(let e=g[s],t=g[s+1];e<t;e++){let t=3*_[e],a=l[t+0],s=l[t+1],u=l[t+2];n*a+r*s+i*u>o&&(c+=a,d+=s,f+=u)}let p=1/(Math.sqrt(c*c+d*d+f*f)||1);y[3*a+0]=c*p,y[3*a+1]=d*p,y[3*a+2]=f*p}}return n.setAttribute(`normal`,new Pe(y,3,!1)),n}function Po(e,t,n=new Map){let r=e.isInterleavedBufferAttribute,i=r?e.data:e,a=r?i.stride:e.itemSize,o=r?n.get(i):void 0;if(o===void 0){let s=new i.array.constructor(t.length*a);for(let e=0;e<t.length;e++)for(let n=0;n<a;n++)s[e*a+n]=i.array[t[e]*a+n];o=r?new i.constructor(s,a,i.meshPerAttribute):new e.constructor(s,e.itemSize,e.normalized,e.meshPerAttribute),o.setUsage(i.usage),r&&n.set(i,o)}let s=r?new e.constructor(o,e.itemSize,e.offset,e.normalized):o;return s.name=e.name,r||(s.gpuType=e.gpuType),s}var Fo={pink:`#FF8FB8`,hotpink:`#FF4F9A`,lavender:`#D9CCFF`,lavenderDark:`#B9A6F5`,butter:`#FBEA9A`,mint:`#8FE3C8`,sky:`#A8DCFF`,peach:`#FFC2A8`,cream:`#FFF7F0`,gold:`#FFC83D`,ink:`#2B2330`},Io=null;function Lo(){return Io||(Io=new h(new Uint8Array(ct.bands.length*4),ct.bands.length,1,lt),Io.minFilter=Io.magFilter=fe,Io.generateMipmaps=!1,Ro()),Io}function Ro(){if(!Io)return;let e=Io.image.data;ct.bands.forEach((t,n)=>t.forEach((t,r)=>e[n*4+r]=Math.round(t*255))),ct.bands.forEach((t,n)=>e[n*4+3]=255),Io.needsUpdate=!0}var zo=new Map;function Bo(e=`#ffffff`,t=!1){let n=`${new J(e).getHexString()}|${t}`,r=zo.get(n);return r||(r=new Ge({color:e,vertexColors:t,gradientMap:Lo()}),zo.set(n,r)),r}function Vo(e,t,n=1){let r=t?wa(t):void 0;r&&(e.userData.lightStyle=t);let i=r?n:1,[a,o,s]=r?.sunAt??[5,10,7],c=new K(`#FFF7F0`,(r?1-r.sun:ct.ambient)*Math.PI),l=new k(`#FFF7F0`,(r?.sun??ct.sun)*Math.PI);return l.position.set(a*i,o,s),e.add(c,l,l.target),{ambient:c,sun:l,follow(e,t,n){l.target.position.set(e,t,n),l.position.set(e+a*i,t+o,n+s),c.intensity=(r?1-r.sun:ct.ambient)*Math.PI,l.intensity=(r?.sun??ct.sun)*Math.PI}}}var Ho=1.5,Uo=Fo.hotpink,Wo={uRes:{value:new U(1,1)},...tt.clone(X.fog)},Go=`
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
    float w = ${Ho.toFixed(2)} * clamp(14.0 / max(clip.w, 1.0), 0.55, 1.0);
    clip.xy += dir * w * 2.0 / uRes * clip.w;
    gl_Position = clip;
    #include <fog_vertex>
  }
`,Ko=`
  #include <fog_pars_fragment>
  uniform vec3 uColor;
  void main() {
    gl_FragColor = vec4(uColor, 1.0);
    #include <fog_fragment>
  }
`,qo=new Map;function Jo(e,t){let n=`${e}|${t}`,r=qo.get(n);return r||(r=new Ae({uniforms:{...Wo,uColor:{value:new J(e)},uBias:{value:t}},vertexShader:Go,fragmentShader:Ko,side:1,fog:!0}),qo.set(n,r)),r}var Yo=new WeakMap;function Xo(e,t={}){Yo.set(e,t)}function Zo(e){let t=Yo.get(e);if(!t)return;let n=n=>{for(let t of[`position`,`normal`])n.setAttribute(t,e.attributes[t]);return n.index=e.index,n.setDrawRange(0,t.count??1/0),n},r=$o.get(e);r&&(r.dispose(),n(r)),t.hull=()=>n(new Le)}function Qo(e,t){let n=e.clone();for(let e of Object.keys(n.attributes))e!==`position`&&n.deleteAttribute(e);t!==void 0&&n.index&&n.setIndex(Array.from(n.index.array.slice(0,t)));let r=jo(n,.001);return n.dispose(),r.computeVertexNormals(),r}var $o=new WeakMap;function es(e,t){let n=$o.get(e);if(!n){let r=t.hull?.()??Qo(e,t.count),i=()=>{e.removeEventListener(`dispose`,i),$o.delete(e),r.dispose()};e.addEventListener(`dispose`,i),$o.set(e,n=r)}return n}var ts=new WeakMap;function ns(e,t){let n=[];e.traverse(e=>{let t=e instanceof we&&Yo.get(e.geometry);t&&n.push([e,t])});for(let[e,r]of n){let n=ts.get(e);if(!n){if(t===null)continue;n=new we(es(e.geometry,r)),n.raycast=()=>{},n.onBeforeRender=e=>void e.getSize(Wo.uRes.value),ts.set(e,n),e.add(n)}n.visible=t!==null,t!==null&&(n.material=Jo(t,r.bias??0))}}function rs(e,t,n,r){let i=new Uint8Array(e*t*4);for(let a=0;a<t;a++)for(let o=0;o<e;o++){let s=((t-1-a)*e+o)*4;i[s]=n[0],i[s+1]=n[1],i[s+2]=n[2],i[s+3]=Math.round(Math.min(1,Math.max(0,r(o+.5,a+.5)))*255)}let a=new h(i,e,t,lt,Xe);return a.magFilter=Ze,a.minFilter=Ue,a.generateMipmaps=!0,a.needsUpdate=!0,a}function is(e,t,n){let r=e/t;if(r<=n[0][0])return n[0][1];for(let e=1;e<n.length;e++){let[t,i]=n[e];if(r<=t){let[a,o]=n[e-1];return o+(i-o)*(r-a)/(t-a||1)}}return n[n.length-1][1]}var as=e=>1-e.reduce((e,t)=>e*(1-t),1),os=(e={})=>new _t().compose(new x(...e.at??[0,0,0]),new I().setFromEuler(new ae(...e.rot??[0,0,0],e.order??`XYZ`)),new x(...e.scale??[1,1,1])),ss=new J;function cs(e,t,n={},r=!1){let i=e.index&&!r?e.toNonIndexed():e;i!==e&&e.dispose();for(let e of Object.keys(i.attributes))e!==`position`&&e!==`normal`&&i.deleteAttribute(e);i.applyMatrix4(os(n)),ss.set(t);let a=i.attributes.position.count,o=new Float32Array(a*3);for(let e=0;e<a;e++)o.set([ss.r,ss.g,ss.b],e*3);return i.setAttribute(`color`,new Pe(o,3)),i}var Z={box:(e,t,n,r,i)=>cs(new ut(e,t,n),r,i,!0),rbox:(e,t,n,r,i,a)=>cs(new Oo(e,t,n,2,Math.min(r,e/2,t/2,n/2)*.999),i,a,!0),cyl:(e,t,n,r,i,a=16,o=1)=>cs(new C(e,t,n,a,o),r,i,!0),cone:(e,t,n,r,i=16)=>cs(new vt(e,t,i),n,r,!0),sphere:(e,t,n,r=18)=>cs(new it(e,r,Math.round(r*.7)),t,n,!0),capsule:(e,t,n,r)=>cs(new He(e,t,5,14),n,r,!0),torus:(e,t,n,r,i=Math.PI*2,a=24,o=8)=>cs(new Ye(e,t,o,a,i),n,r,!0),prism:(e,t,n,r)=>{let i=new Oe(e.map(([e,t])=>new U(e,t)));return cs(new _(i,{depth:t,bevelEnabled:!1}).translate(0,0,-t/2),n,r)}};function ls(e,t){let{position:n,color:r}=e.attributes;for(let e=0;e<n.count;e++){let i=t(n.getX(e),n.getY(e),n.getZ(e),e);r.setXYZ(e,i.r,i.g,i.b)}return e}function Q(e,t,n,r){let i=Z.sphere(1,e,{},t),a=i.attributes.position,o=new x;for(let e=0;e<a.count;e++)n(o.fromBufferAttribute(a,e)),a.setXYZ(e,o.x,o.y,o.z);i.computeVertexNormals();let s=i.attributes.normal,c=new Map,l=e=>`${Math.round(a.getX(e)*1e4)},${Math.round(a.getY(e)*1e4)},${Math.round(a.getZ(e)*1e4)}`;for(let e=0;e<a.count;e++){let t=l(e),n=c.get(t);n?n.add(o.fromBufferAttribute(s,e)):c.set(t,new x().fromBufferAttribute(s,e))}for(let e=0;e<a.count;e++){let t=o.copy(c.get(l(e))).normalize();s.setXYZ(e,t.x,t.y,t.z)}return i.applyMatrix4(os(r))}function us(e,t,n){let r=[...e].sort((e,t)=>e.z-t.z),i=r[0].pts.length,a=[],o=[],s=new J,c=(e,t,n,r)=>{a.push(...e,...t,...n),s.set(r);for(let e=0;e<3;e++)o.push(s.r,s.g,s.b)},l=e=>Array.isArray(t)?t[e%t.length]:t,u=(e,t)=>[e.pts[t%i][0],e.pts[t%i][1],e.z];for(let e=0;e+1<r.length;e++)for(let t=0;t<i;t++){let n=u(r[e],t),i=u(r[e],t+1),a=u(r[e+1],t+1),o=u(r[e+1],t);c(n,i,a,l(t)),c(n,a,o,l(t))}for(let[e,t]of[[r[0],-1],[r[r.length-1],1]]){let n=[e.pts.reduce((e,t)=>e+t[0],0)/i,e.pts.reduce((e,t)=>e+t[1],0)/i,e.z];for(let r=0;r<i;r++)t>0?c(n,u(e,r),u(e,r+1),l(r)):c(n,u(e,r+1),u(e,r),l(r))}let d=new Le;return d.setAttribute(`position`,new Pe(new Float32Array(a),3)),d.applyMatrix4(os(n)),d.computeVertexNormals(),d.setAttribute(`color`,new Pe(new Float32Array(o),3)),d}function ds(e){if(e.some(e=>e.index))for(let t of e)t.index||t.setIndex(fs(t.attributes.position.count));let t=ko(e,!1);for(let t of e)t.dispose();if(!t)throw Error(`merge: parts have different attributes`);return t}var fs=e=>{let t=e>65535?new Uint32Array(e):new Uint16Array(e);for(let n=0;n<e;n++)t[n]=n;return new Pe(t,1)};function ps(e,t,n=!0){let r=new F;return r.add(new we(t.add(e),Bo(`#ffffff`,!0))),n&&Xo(e),r}function ms(e,t,n){let r=e.reduce((e,t)=>e+(t.index??t.attributes.position).count,0),i=ds([...e,...t]),a=ps(i,n,!1);return r&&Xo(i,{count:r}),a}var hs=null;function gs(e,t){hs??=rs(64,64,[43,35,48],(e,t)=>is(Math.hypot(e-32,t-32),32,[[0,.34],[.62,.2],[1,0]]));let n=new we(t.add(new Ee(e*2,e*2)),vs());return n.rotation.x=-Math.PI/2,n.userData.blobShadow=!0,n.position.y=.012,n.renderOrder=1,n}var _s=null,vs=()=>_s??=new O({map:hs,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4}),ys=`mapTouch`,bs=n(`mapTouch`,`Map gestures`,`src/world/engine3d/roam.ts`,{lag:{value:.045,min:.01,max:.1,step:.005,label:`Touch smoothing`,unit:`s`,note:`how closely the map follows a turn or pinch`,main:!0}},{shared:!0}),xs=`roam`,Ss=n(xs,`Roblox controls`,`src/world/engine3d/roam.ts`,{turn:{value:.32,min:.05,max:1,step:.01,label:`Camera turn`,unit:`°/px`,note:`degrees the camera swings per pixel of drag, side to side`,main:!0},tilt:{value:.22,min:.05,max:1,step:.01,label:`Camera tilt`,unit:`°/px`,note:`degrees it tilts per pixel of drag, up and down`},dragStart:{value:10,min:2,max:30,step:1,label:`Drag starts`,unit:`px`,note:`how far a finger moves before it turns the camera instead of tapping`},stickSide:{value:.5,min:.25,max:.7,step:.01,label:`Stick side`,note:`a drag that starts left of this share of the screen is the thumbstick`},stickReach:{value:.38,min:.2,max:.6,step:.01,label:`Stick reach`,note:`how far the knob travels, as a share of the stick`},stickDead:{value:.14,min:0,max:.4,step:.01,label:`Stick dead zone`,note:`a push smaller than this does nothing`,main:!0},speed:{value:1.25,min:.5,max:2.5,step:.05,label:`Walk speed`,unit:`×`,note:`a full push, times her walking speed`,main:!0}},{shared:!0}),Cs=Math.PI/180;function ws(e,t,n){let r=Math.min(1,Math.hypot(t,n)),i=Ss.stickDead;if(r<=i)return{x:0,z:0,k:0};let a=(r-i)/(1-i),o=e*Cs,s=-Math.sin(o),c=-Math.cos(o),l=Math.cos(o),u=-Math.sin(o),d=t/r,f=n/r;return{x:l*d+s*f,z:u*d+c*f,k:a}}var Ts=Math.PI/180,Es=1.2,Ds=class{camera=new De(ct.fov,1,.3,300);w=1;h=1;top=0;goal=null;cur={center:new x,yaw:0,pitch:30,dist:20};fits=new Map;probe=new De;lag=.35;fov=null;over=null;quick=0;touch=!1;user={yaw:0,pitch:0,zoom:1,panX:0,panZ:0};cine=null;handBack=0;setCine(e){if(e)this.cine=e;else{if(!this.cine)return;let e=this.cine,t=e.eye.clone().sub(e.look),n=Math.max(.5,t.length()),r=Math.atan2(t.x,t.z)/Ts,i=this.goal?this.aim(this.goal).yaw:r;r+=Math.round((i-r)/360)*360,this.cur.center.copy(e.look),this.cur.yaw=r,this.cur.pitch=Math.asin(Math.max(-1,Math.min(1,t.y/n)))/Ts,this.cur.dist=n,this.cine=null,this.handBack=Es,this.place()}}get cinema(){return!!this.cine}get lens(){return this.over?.fov??this.fov??ct.fov}setSize(e,t,n){this.w=Math.max(1,e),this.h=Math.max(1,t),this.top=Math.max(0,Math.min(n,t*.4)),this.fits.clear();let r=this.camera;r.fov=this.lens,r.aspect=this.w/(this.h+this.top),r.setViewOffset(this.w,this.h+this.top,0,0,this.w,this.h),r.updateProjectionMatrix(),this.place()}setShot(e,t=!1){if(this.goal=e,t){let t=this.aim(e);this.cur.center.copy(t.center),this.cur.yaw=t.yaw,this.cur.pitch=t.pitch,this.cur.dist=t.dist,this.place()}}get shot(){return this.goal}setOverride(e,t=!1){let n=this.lens;this.over=e,this.lens!==n&&this.setSize(this.w,this.h,this.top),this.quick=.4,this.touch=!1,t&&this.goal&&this.setShot(this.goal,!0)}framed(){if(this.cine){let e=this.cine,t=e.eye.clone().sub(e.look),n=t.length();return{center:e.look.clone(),yaw:Math.atan2(t.x,t.z)/Ts,pitch:Math.asin(t.y/Math.max(1e-6,n))/Ts,dist:n,fov:e.fov}}return this.goal?{...this.aim(this.goal),fov:this.lens}:null}turn(e,t,n=!1){let r=this.goal?.roam;if(!r)return!1;let i=this.user;return i.yaw=As(i.yaw+e,r.yaw),i.pitch=As(i.pitch+t,r.pitch),this.touch=n,this.quick=Math.max(this.quick,.12),!0}zoomAt(e,t,n,r=!1){let i=t/this.w*2-1,a=1-n/(this.h+this.top)*2,o=this.goal,s=o?.roam;if(!o||!s)return!1;let c=this.user,l=c.zoom,u=As(e,s.zoom);if(u!==l&&o.objectFit){let e=this.cur.dist*Math.tan(this.camera.fov*Ts/2),t=e*this.camera.aspect,n=this.cur.yaw*Ts,r=1-u/l,o=i*t*r,s=a*e*r/Math.max(.35,Math.sin(this.cur.pitch*Ts));c.panX+=Math.cos(n)*o-Math.sin(n)*s,c.panZ+=-Math.sin(n)*o-Math.cos(n)*s}return c.zoom=u,this.touch=r,this.clampPan(o),this.quick=Math.max(this.quick,.12),!0}clampPan(e){let t=this.user,n=e.objectFit?Math.max(e.half.x,e.half.z)*Math.max(0,1-t.zoom):0;t.panX=Math.max(-n,Math.min(n,t.panX)),t.panZ=Math.max(-n,Math.min(n,t.panZ))}resetTurn(){this.user.yaw=this.user.pitch=0,this.user.zoom=1,this.user.panX=this.user.panZ=0}get turnable(){return!!this.goal?.roam}refit(){this.fits.clear(),this.camera.fov!==this.lens&&this.setSize(this.w,this.h,this.top)}update(e){let t=this.goal;if(!t){this.cine&&this.place();return}let n=this.touch&&t.objectFit&&t.roam?bs.lag:.06,r=this.quick>0?Math.min(this.lag,n):this.handBack>0?Math.max(this.lag,.32+.5*(this.handBack/Es)):this.lag;this.quick=Math.max(0,this.quick-e),this.handBack=Math.max(0,this.handBack-e);let i=1-Math.exp(-e/Math.max(.01,r));!this.cine&&Math.abs(this.camera.fov-this.lens)>.001&&(this.camera.fov=this.handBack>0?this.camera.fov+(this.lens-this.camera.fov)*i:this.lens,this.camera.updateProjectionMatrix());let a=this.aim(t);this.cur.center.lerp(a.center,i),this.cur.yaw+=(a.yaw-this.cur.yaw)*i,this.cur.pitch+=(a.pitch-this.cur.pitch)*i,this.cur.dist+=(a.dist-this.cur.dist)*i,this.place()}get yaw(){return this.cur.yaw}get moving(){if(this.cine)return!0;let e=this.goal;if(!e)return!1;let t=this.aim(e);return this.cur.center.distanceToSquared(t.center)>1e-4||Math.abs(t.yaw-this.cur.yaw)>.05||Math.abs(t.dist-this.cur.dist)>.02}aim(e){let t=this.turned(e),n=this.over;if(!n){let n=this.fit(e);return{center:this.panned(t,this.centered(t,t.yaw,t.pitch,n)),yaw:t.yaw,pitch:t.pitch,dist:n*(t.zoom??1)}}let r=n.mode===`lock`?n.yaw:t.yaw+n.yaw,i=Math.max(-20,Math.min(89,n.mode===`lock`?n.pitch:t.pitch+n.pitch)),a=this.fit({...t,yaw:r,pitch:i})*n.zoom,o=a*(t.zoom??1),s=r*Ts,c=this.panned(t,this.centered(t,r,i,a));return c.x+=Math.cos(s)*n.px,c.z-=Math.sin(s)*n.px,c.y+=n.py,{center:c,yaw:r,pitch:i,dist:o}}panned(e,t){return!e.roam||!e.objectFit||(t.x+=this.user.panX,t.z+=this.user.panZ),t}turned(e){let t=e.roam;if(!t)return e;let n=this.user;return n.yaw=As(n.yaw,t.yaw),n.pitch=As(n.pitch,t.pitch),n.zoom=As(n.zoom,t.zoom),this.clampPan(e),!n.yaw&&!n.pitch&&n.zoom===1?e:{...e,yaw:e.yaw+n.yaw,pitch:Math.max(-20,Math.min(85,e.pitch+n.pitch)),zoom:n.zoom}}place(){let e=this.cine;if(e){let t=this.over?.fov??e.fov;Math.abs(this.camera.fov-t)>.001&&(this.camera.fov=t,this.camera.updateProjectionMatrix()),this.camera.position.copy(e.eye),this.camera.lookAt(e.look),this.camera.userData.focus=e.eye.distanceTo(e.look),e.roll&&this.camera.rotateZ(e.roll);return}let{center:t,yaw:n,pitch:r,dist:i}=this.cur;this.camera.position.copy(t).add(Os(n,r,i)),this.camera.lookAt(t),this.camera.userData.focus=i}get room(){return{x:.94,y:(this.h-this.top)/(this.h+this.top)*.94}}lensProbe(){let e=this.probe;return e.fov=this.lens,e.aspect=this.camera.aspect,e.updateProjectionMatrix(),e}spread(e,t,n,r){let i=this.lensProbe();i.position.copy(Os(t,n,r)),i.lookAt(0,0,0);let a=i.position.clone(),o=new x(1,0,0).applyQuaternion(i.quaternion),s=new x(0,1,0).applyQuaternion(i.quaternion),c=Math.tan(i.fov*Ts/2),l=c*i.aspect,u=new x,d=0,f=0,p=0,m=0;for(let t=0;t<5;t++){i.position.copy(a).addScaledVector(o,d).addScaledVector(s,f),i.updateMatrixWorld();let t=1/0,n=-1/0,h=1/0,g=-1/0;for(let r of[-1,1])for(let a of[-1,1])for(let o of[-1,1]){if(u.set(r*e.x,a*e.y,o*e.z).project(i),u.z>1)return null;t=Math.min(t,u.x),n=Math.max(n,u.x),h=Math.min(h,u.y),g=Math.max(g,u.y)}p=(n-t)/2,m=(g-h)/2,d+=(t+n)/2*r*l,f+=(h+g)/2*r*c}return{ax:d,ay:f,ex:p,ey:m,right:o,up:s}}centered(e,t,n,r){let i=e.center.clone();if(!e.objectFit||e.follow)return i;let a=this.spread(e.half,t,n,r);return a?i.addScaledVector(a.right,a.ax).addScaledVector(a.up,a.ay):i}fit(e){let t=e.follow?0:e.yaw,n=e.follow?void 0:e.objectFit,r=`${e.half.x.toFixed(2)},${e.half.y.toFixed(2)},${e.half.z.toFixed(2)},${t.toFixed(2)},${e.pitch.toFixed(2)},${e.minDist},${e.maxDist},${n}`,i=this.fits.get(r);if(i!==void 0)return i;let a=this.room;if(n){let i=ks(r=>{let i=this.spread(e.half,t,e.pitch,r);if(!i)return!1;let o=i.ex/a.x,s=i.ey/a.y;return(n===`cover`?Math.min(o,s):Math.max(o,s))<=1},e.minDist??2,e.maxDist??120);return this.fits.set(r,i),i}let o=this.lensProbe(),s=a.y,c=a.x,l=new x,u=n=>{o.position.copy(Os(t,e.pitch,n)),o.lookAt(0,0,0),o.updateMatrixWorld();for(let t of[-1,1])for(let n of[-1,1])for(let r of[-1,1])if(l.set(t*e.half.x,n*e.half.y,r*e.half.z).project(o),l.z>1||Math.abs(l.x)>c||Math.abs(l.y)>s)return!1;return!0},d=e.minDist??2,f=e.maxDist??120;if(u(d))f=d;else for(let e=0;e<28;e++){let e=(d+f)/2;u(e)?f=e:d=e}return this.fits.set(r,f),f}};function Os(e,t,n){let r=e*Ts,i=t*Ts;return new x(Math.sin(r)*Math.cos(i),Math.sin(i),Math.cos(r)*Math.cos(i)).multiplyScalar(n)}function ks(e,t,n){if(e(t))return t;for(let r=0;r<28;r++){let r=(t+n)/2;e(r)?n=r:t=r}return n}var As=(e,[t,n])=>Math.max(t,Math.min(n,e)),js={c:null,u:[new x,new x,new x],e:[]},Ms={c:null,u:[new x,new x,new x],e:[]},Ns=[[],[],[]],$=[[],[],[]],Ps=[],Fs=new x,Is=new x,Ls=new x,Rs=new x,zs=new x,Bs=new x,Vs=new S,Hs=new Je,Us=new _t,Ws=new _t,Gs=new A,Ks=class{constructor(e=new x,t=new x,n=new S){this.center=e,this.halfSize=t,this.rotation=n}set(e,t,n){return this.center=e,this.halfSize=t,this.rotation=n,this}copy(e){return this.center.copy(e.center),this.halfSize.copy(e.halfSize),this.rotation.copy(e.rotation),this}clone(){return new this.constructor().copy(this)}getSize(e){return e.copy(this.halfSize).multiplyScalar(2)}clampPoint(e,t){let n=this.halfSize;Rs.subVectors(e,this.center),this.rotation.extractBasis(Fs,Is,Ls),t.copy(this.center);let r=Se.clamp(Rs.dot(Fs),-n.x,n.x);t.add(Fs.multiplyScalar(r));let i=Se.clamp(Rs.dot(Is),-n.y,n.y);t.add(Is.multiplyScalar(i));let a=Se.clamp(Rs.dot(Ls),-n.z,n.z);return t.add(Ls.multiplyScalar(a)),t}containsPoint(e){return Rs.subVectors(e,this.center),this.rotation.extractBasis(Fs,Is,Ls),Math.abs(Rs.dot(Fs))<=this.halfSize.x&&Math.abs(Rs.dot(Is))<=this.halfSize.y&&Math.abs(Rs.dot(Ls))<=this.halfSize.z}intersectsBox3(e){return this.intersectsOBB(qs.fromBox3(e))}intersectsSphere(e){return this.clampPoint(e.center,Bs),Bs.distanceToSquared(e.center)<=e.radius*e.radius}intersectsOBB(e,t=2**-52){js.c=this.center,js.e[0]=this.halfSize.x,js.e[1]=this.halfSize.y,js.e[2]=this.halfSize.z,this.rotation.extractBasis(js.u[0],js.u[1],js.u[2]),Ms.c=e.center,Ms.e[0]=e.halfSize.x,Ms.e[1]=e.halfSize.y,Ms.e[2]=e.halfSize.z,e.rotation.extractBasis(Ms.u[0],Ms.u[1],Ms.u[2]);for(let e=0;e<3;e++)for(let t=0;t<3;t++)Ns[e][t]=js.u[e].dot(Ms.u[t]);Rs.subVectors(Ms.c,js.c),Ps[0]=Rs.dot(js.u[0]),Ps[1]=Rs.dot(js.u[1]),Ps[2]=Rs.dot(js.u[2]);for(let e=0;e<3;e++)for(let n=0;n<3;n++)$[e][n]=Math.abs(Ns[e][n])+t;let n,r;for(let e=0;e<3;e++)if(n=js.e[e],r=Ms.e[0]*$[e][0]+Ms.e[1]*$[e][1]+Ms.e[2]*$[e][2],Math.abs(Ps[e])>n+r)return!1;for(let e=0;e<3;e++)if(n=js.e[0]*$[0][e]+js.e[1]*$[1][e]+js.e[2]*$[2][e],r=Ms.e[e],Math.abs(Ps[0]*Ns[0][e]+Ps[1]*Ns[1][e]+Ps[2]*Ns[2][e])>n+r)return!1;return n=js.e[1]*$[2][0]+js.e[2]*$[1][0],r=Ms.e[1]*$[0][2]+Ms.e[2]*$[0][1],!(Math.abs(Ps[2]*Ns[1][0]-Ps[1]*Ns[2][0])>n+r||(n=js.e[1]*$[2][1]+js.e[2]*$[1][1],r=Ms.e[0]*$[0][2]+Ms.e[2]*$[0][0],Math.abs(Ps[2]*Ns[1][1]-Ps[1]*Ns[2][1])>n+r)||(n=js.e[1]*$[2][2]+js.e[2]*$[1][2],r=Ms.e[0]*$[0][1]+Ms.e[1]*$[0][0],Math.abs(Ps[2]*Ns[1][2]-Ps[1]*Ns[2][2])>n+r)||(n=js.e[0]*$[2][0]+js.e[2]*$[0][0],r=Ms.e[1]*$[1][2]+Ms.e[2]*$[1][1],Math.abs(Ps[0]*Ns[2][0]-Ps[2]*Ns[0][0])>n+r)||(n=js.e[0]*$[2][1]+js.e[2]*$[0][1],r=Ms.e[0]*$[1][2]+Ms.e[2]*$[1][0],Math.abs(Ps[0]*Ns[2][1]-Ps[2]*Ns[0][1])>n+r)||(n=js.e[0]*$[2][2]+js.e[2]*$[0][2],r=Ms.e[0]*$[1][1]+Ms.e[1]*$[1][0],Math.abs(Ps[0]*Ns[2][2]-Ps[2]*Ns[0][2])>n+r)||(n=js.e[0]*$[1][0]+js.e[1]*$[0][0],r=Ms.e[1]*$[2][2]+Ms.e[2]*$[2][1],Math.abs(Ps[1]*Ns[0][0]-Ps[0]*Ns[1][0])>n+r)||(n=js.e[0]*$[1][1]+js.e[1]*$[0][1],r=Ms.e[0]*$[2][2]+Ms.e[2]*$[2][0],Math.abs(Ps[1]*Ns[0][1]-Ps[0]*Ns[1][1])>n+r)||(n=js.e[0]*$[1][2]+js.e[1]*$[0][2],r=Ms.e[0]*$[2][1]+Ms.e[1]*$[2][0],Math.abs(Ps[1]*Ns[0][2]-Ps[0]*Ns[1][2])>n+r))}intersectsPlane(e){this.rotation.extractBasis(Fs,Is,Ls);let t=this.halfSize.x*Math.abs(e.normal.dot(Fs))+this.halfSize.y*Math.abs(e.normal.dot(Is))+this.halfSize.z*Math.abs(e.normal.dot(Ls)),n=e.distanceToPoint(this.center);return Math.abs(n)<=t}intersectRay(e,t){return this.getSize(zs),Hs.setFromCenterAndSize(Rs.set(0,0,0),zs),Us.setFromMatrix3(this.rotation),Us.setPosition(this.center),Ws.copy(Us).invert(),Gs.copy(e).applyMatrix4(Ws),Gs.intersectBox(Hs,t)?t.applyMatrix4(Us):null}intersectsRay(e){return this.intersectRay(e,Rs)!==null}fromBox3(e){return e.getCenter(this.center),e.getSize(this.halfSize).multiplyScalar(.5),this.rotation.identity(),this}equals(e){return e.center.equals(this.center)&&e.halfSize.equals(this.halfSize)&&e.rotation.equals(this.rotation)}applyMatrix4(e){let t=e.elements,n=Rs.set(t[0],t[1],t[2]).length(),r=Rs.set(t[4],t[5],t[6]).length(),i=Rs.set(t[8],t[9],t[10]).length();e.determinant()<0&&(n=-n),Vs.setFromMatrix4(e);let a=1/n,o=1/r,s=1/i;return Vs.elements[0]*=a,Vs.elements[1]*=a,Vs.elements[2]*=a,Vs.elements[3]*=o,Vs.elements[4]*=o,Vs.elements[5]*=o,Vs.elements[6]*=s,Vs.elements[7]*=s,Vs.elements[8]*=s,this.rotation.premultiply(Vs),this.halfSize.x*=Math.abs(n),this.halfSize.y*=r,this.halfSize.z*=i,Rs.setFromMatrixPosition(e),this.center.add(Rs),this}},qs=new Ks;function Js(e,t,n,r,i=0,a=2,o=15){return{kind:`disc`,id:e,x:t,z:n,r,reach:r,bottom:i,top:a,layers:o}}function Ys(e,t,n=15){let{x:r,y:i,z:a}=t.center,o=t.radius;return{kind:`sphere`,id:e,x:r,z:a,sphere:t,reach:o,bottom:i-o,top:i+o,layers:n}}function Xs(e,t,n,r,i,a,o,s=0,c=15){let l=new S().setFromMatrix4(new _t().makeRotationY(s));return{kind:`box`,id:e,x:t,z:n,box:new Ks(new x(t,(a+o)/2,n),new x(r,(o-a)/2,i),l),yaw:s,reach:Math.hypot(r,i),bottom:a,top:o,layers:c}}function Zs(e,t,n,r,i,a){if(e.top<=i||e.bottom>=a)return null;let o=t-e.x,s=n-e.z;if(e.kind!==`box`){let t=e.kind===`sphere`?e.sphere.center.y:0,n=e.kind===`sphere`?Math.max(0,i-t,t-a):0,c=n?Math.sqrt(Math.max(0,e.reach**2-n**2)):e.reach,l=Math.hypot(o,s);return l<r+c?{nx:l?o/l:1,nz:l?s/l:0,depth:r+c-l}:null}let c=Math.cos(e.yaw),l=Math.sin(e.yaw),u=o*c-s*l,d=o*l+s*c,f=Math.abs(u)-e.box.halfSize.x,p=Math.abs(d)-e.box.halfSize.z,m=Math.hypot(Math.max(f,0),Math.max(p,0)),h=r-(m||Math.max(f,p));if(h<=0)return null;let g=(Math.sign(u)||1)*(m?Math.max(f,0)/m:+(f>=p)),_=(Math.sign(d)||1)*(m?Math.max(p,0)/m:+(p>f));return{nx:c*g+l*_,nz:-l*g+c*_,depth:h}}function Qs(e,t,n,r,i,a){let o=n-e,s=r-t;if(!o&&Math.abs(e)>=i||!s&&Math.abs(t)>=a)return!1;let c=o?(-i-e)/o:-1/0,l=o?(i-e)/o:1/0,u=s?(-a-t)/s:-1/0,d=s?(a-t)/s:1/0;return Math.max(0,Math.min(c,l),Math.min(u,d))<Math.min(1,Math.max(c,l),Math.max(u,d))}function $s(e,t,n,r,i,a){if(e.top<=i||e.bottom>=a)return!1;let o=n.x-t.x,s=n.z-t.z,c=o*o+s*s,l=(e,n)=>Math.max(0,Math.min(1,((e-t.x)*o+(n-t.z)*s)/(c||1)));if(e.kind!==`box`){let n=l(e.x,e.z);return!!Zs(e,t.x+n*o,t.z+n*s,r,i,a)}let u=Math.cos(e.yaw),d=Math.sin(e.yaw),f=u*(t.x-e.x)-d*(t.z-e.z),p=d*(t.x-e.x)+u*(t.z-e.z),m=f+o*u-s*d,h=p+o*d+s*u,{x:g,z:_}=e.box.halfSize;if(Qs(f,p,m,h,g+r,_)||Qs(f,p,m,h,g,_+r))return!0;for(let n of[-g,g])for(let i of[-_,_]){let a=e.x+u*n+d*i,c=e.z-d*n+u*i,f=l(a,c);if((t.x+f*o-a)**2+(t.z+f*s-c)**2<r*r)return!0}return!1}var ec=e=>Math.floor(e/6),tc=class{cells=new Map;keys(e,t,n,r){for(let i=ec(e-n);i<=ec(e+n);i++)for(let e=ec(t-n);e<=ec(t+n);e++)r(i*1e6+e)}add(e,t,n,r){this.keys(t,n,r,t=>{let n=this.cells.get(t);n?n.push(e):this.cells.set(t,[e])})}near(e,t,n){if(ec(e-n)===ec(e+n)&&ec(t-n)===ec(t+n))return this.cells.get(ec(e)*1e6+ec(t))??[];let r=new Set;return this.keys(e,t,n,e=>this.cells.get(e)?.forEach(e=>r.add(e))),r}clear(){this.cells.clear()}};function nc(e,t,n){let r=n?e.clone():e;if(n&&r.halfSize.addScalar(n),t.kind===`box`)return r.intersectsOBB(t.box);if(t.kind===`sphere`)return r.intersectsSphere(t.sphere);if(Math.abs(r.rotation.elements[4])===1)return t.bottom>=r.center.y+r.halfSize.y||t.top<=r.center.y-r.halfSize.y?!1:r.intersectsSphere(new et(new x(t.x,r.center.y,t.z),t.r));let i=Math.max(1,Math.ceil((t.top-t.bottom)/t.r)),a=(t.top-t.bottom)/i,o=new et(new x(t.x,0,t.z),Math.hypot(t.r,a/2));for(let e=0;e<i;e++)if(o.center.y=t.bottom+(e+.5)*a,r.intersectsSphere(o))return!0;return!1}var rc=class{solids=[];routes=[];warnings=new Map;hits=new Map;grid=new tc;reserved=new tc;version=0;debug=!1;floorY=0;corridor(e,t,n,r,i,a=2){let o=n.x-t.x,s=n.z-t.z,c=Math.hypot(o,s),l=new x((t.x+n.x)/2,(t.y+n.y+i)/2,(t.z+n.z)/2),u=new S().setFromMatrix4(new _t().makeRotationY(Math.atan2(o,s)));this.protect(e,new Ks(l,new x(r,(i+Math.abs(n.y-t.y))/2,c/2+.35),u),.25,a)}protect(e,t,n=.25,r=2){let i={name:e,body:t,margin:n,layer:r};this.routes.push(i);let{x:a,z:o}=t.center,s=t.halfSize.length()+2*n;this.reserved.add(i,a,o,s);for(let e of this.grid.near(a,o,s))this.check(i,e);this.version++}check(e,t){e.layer&t.layers&&(nc(e.body,t,0)?this.hits.set(t,e.name):e.margin&&nc(e.body,t,e.margin)&&this.warnings.set(t,e.name))}fits(e){for(let t of this.reserved.near(e.x,e.z,e.reach))if(t.layer&e.layers&&nc(t.body,e,t.margin))return!1;return!0}add(e){if(!Number.isFinite(e.x+e.z+e.bottom+e.top+e.reach)||e.top<=e.bottom||e.reach<=0)throw Error(`Invalid collider `+e.id);this.solids.push(e),this.grid.add(e,e.x,e.z,e.reach);for(let t of this.reserved.near(e.x,e.z,e.reach))this.check(t,e);this.version++}clearSolids(){this.grid.clear(),this.solids.length=0,this.hits.clear(),this.warnings.clear(),this.version++}near(e,t,n){return this.grid.near(e,t,n)}blocked(e,t,n,r=0,i=1,a=1){for(let o of this.near(e,t,n))if(o.layers&a&&Zs(o,e,t,n,r,i))return!0;return!1}sweep(e,t,n,r,i,a,o=!1){for(let s of this.near((e.x+t.x)/2,(e.z+t.z)/2,n+Math.max(Math.abs(e.x-t.x),Math.abs(e.z-t.z))/2)){if(!(s.layers&a)||!$s(s,e,t,n,r,i))continue;let c=o&&Zs(s,e.x,e.z,n,r,i);if(!(c&&c.nx*(t.x-e.x)+c.nz*(t.z-e.z)>0))return s}return null}filmSteps=0;filmStep(e,t,n,r){if(this.filmSteps++,!this.solids.length)return;let i=this.sweep(t,n,r*.2,Math.min(t.y,n.y),Math.max(t.y,n.y)+r,8);i&&!this.hits.has(i)&&(this.hits.set(i,e),this.debug&&console.warn(e,`intersects`,i.id,i.x,i.z),this.version++)}assertClear(){if(this.hits.size)throw Error([...this.hits].map(([e,t])=>t+` hits `+e.id+` at `+e.x.toFixed(2)+`, `+e.z.toFixed(2)).join(`
`))}},ic=class{collisions=new rc;items=new Set;add(e){return this.items.add(e),e}dispose(){for(let e of this.items)e.dispose();this.items.clear()}},ac=new WeakMap;function oc(e,...t){let n=t.map(e=>e.length);return()=>t.forEach((t,r)=>{for(let i=n[r];i<t.length;i++)ac.set(t[i],e)})}var sc=new WeakMap;function cc(e,t,n){let r=[],i=0;for(let e of[...t,...n]){let t=ac.get(e),n=e.attributes.position.count;if(t){let e=r.at(-1);e?.side===t&&e.start+e.count===i?e.count+=n:r.push({side:t,start:i,count:n})}i+=n}r.length&&(sc.set(e,r),Zo(e.children[0].geometry))}var lc=new x,uc=new x,dc=new x,fc=new x,pc=new _t,mc=new _t,hc=new _t,gc=new _t,_c=new _t,vc=new _t,yc=new _t,bc=new _t;function xc(e,t,n,r,i,a,o){let s=(n.y-t.y)/r,c=(n.z-t.z)/r,l=1/Math.max(.001,Math.hypot(s,c));e.set(1,(t.x-n.x)/r,0,t.x,0,-s,c*l*.24,t.y,0,-c,.76-s*l*.24,t.z,0,0,0,1).multiply(pc.makeTranslation(-a,-i,-o))}var Sc=class{start;local;pos;nor;vertices;normals;weights;inverse;constructor(e,n,r,i,a,o){this.start=n,this.local=i,this.inverse=i.clone().invert(),this.pos=e.attributes.position,this.nor=e.attributes.normal,this.vertices=this.pos.array.slice(n*3,(n+r)*3),this.normals=this.nor.array.slice(n*3,(n+r)*3),this.weights=new Float32Array(r);for(let e=0;e<r;e++){let n=(lc.fromArray(this.vertices,e*3).applyMatrix4(i).y-o)/(a-o);this.weights[e]=t(.105,.38,n)+t(.34,.7,n)+t(.71,1,n)}}pose(e,t,n){let r=yc.multiplyMatrices(this.inverse,n).multiply(this.local).elements,i=vc.multiplyMatrices(this.inverse,t).multiply(this.local).elements,a=_c.multiplyMatrices(this.inverse,e).multiply(this.local).elements,o=this.vertices,s=this.normals,c=this.start*3,l=this.pos.array,u=this.nor.array;for(let e=0,t=0;e<this.weights.length;e++,t+=3){let n=this.weights[e],d=n<1?r:n<2?i:a,f=n<1?i:n<2?a:bc.elements,p=n<1?n:n<2?n-1:n-2;for(let e=0;e<3;e++){let n=d[e]+p*(f[e]-d[e]),r=d[e+4]+p*(f[e+4]-d[e+4]),i=d[e+8]+p*(f[e+8]-d[e+8]);l[c+t+e]=o[t]*n+o[t+1]*r+o[t+2]*i+d[e+12]+p*(f[e+12]-d[e+12]),u[c+t+e]=s[t]*n+s[t+1]*r+s[t+2]*i}}Cc(this.pos,c,o.length),Cc(this.nor,c,s.length),this.pos.needsUpdate=this.nor.needsUpdate=!0}};function Cc(e,t,n){let r=e.updateRanges[0];if(!r)e.addUpdateRange(t,n);else{let e=Math.max(r.start+r.count,t+n);r.start=Math.min(r.start,t),r.count=e-r.start}}var wc=class e{hip;ankleY;webbed;bend;patches=[];dressed;clothes=new WeakMap;constructor(e,t,n=!1,r=1){this.hip=e,this.ankleY=t,this.webbed=n,this.bend=r}static forRig(t,n,r,i){let a=n<0?t.legL:t.legR,o=a?.position.clone()??new x(n*.085*r,.19*r,0),s=new e(o,o.y*(t.closet?.39:.26),i);if(a){let e=a.children[0],n=e instanceof we?e:e.children[0];Zo(n.geometry),n.updateMatrix();let r=new _t().makeTranslation(o.x,o.y,o.z).multiply(n.matrix);s.patches.push(new Sc(n.geometry,0,n.geometry.attributes.position.count,r,o.y,s.ankleY)),t.closet&&(s.dressed=a)}else s.bind(t.body.children[0],n);return s}bind(e,t){for(let n of sc.get(e)??[]){if(n.side!==t)continue;let r=e.children[0];this.patches.push(new Sc(r.geometry,n.start,n.count,bc,this.hip.y,this.ankleY))}}pose(e,t,n,r,i){let a=this.hip,o=(a.y-this.ankleY)*.5;gc.makeRotationX(r),gc.setPosition(0,n+i*Math.sin(r),t+i*(1-Math.cos(r))),gc.premultiply(e),fc.set(a.x,this.ankleY,a.z).applyMatrix4(gc),dc.lerpVectors(a,fc,.5);let s=a.distanceTo(fc)*.5,c=Math.min(o*.65,Math.sqrt(Math.max(0,o*o-s*s)));uc.set(0,fc.z-a.z,a.y-fc.y).normalize(),dc.addScaledVector(uc,this.bend*c),xc(mc,a,dc,o,a.y,a.x,a.z),xc(hc,dc,fc,o,a.y-o,a.x,a.z);for(let e of this.patches)e.pose(this.webbed?gc:mc,this.webbed?gc:hc,gc);if(this.dressed)for(let e of this.dressed.children){if(!(e instanceof F))continue;let r=this.clothes.get(e);if(!r&&e.visible){let t=new _t().makeTranslation(a.x,a.y,a.z),n=[],i=e=>{for(let r of e.children)r instanceof F?i(r):r instanceof we&&r.geometry.attributes.normal&&(Zo(r.geometry),n.push(new Sc(r.geometry,0,r.geometry.attributes.position.count,t,a.y,this.ankleY)))};i(e),this.clothes.set(e,r=n)}if(r&&(e.visible||!t&&!n))for(let e of r)e.pose(mc,hc,gc)}}};function Tc(e){return 1-.9*t(0,.072,e)*(1-t(.111,.245,e))}var Ec=class{left=.85+3*Math.random();age=1;pair=!1;update(e){return this.left-=e,this.left<=0&&(this.pair=!this.pair&&Math.random()<.14,this.left=this.pair?.34:2.3+Math.random()*3.6,this.age=0),this.age+=e,this.age<.245?Tc(this.age):1}},Dc=new WeakMap;function Oc(e,t){Dc.set(e,{open:1,move:t})}function kc(e){return Dc.get(e)?.open??1}function Ac(e,t){let n=Dc.get(e);n&&n.open!==t&&(n.open=t,n.move(t))}var jc=`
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
`;function Mc(e,t,n,r,i,a){let o=i.tilt*m,c=i.shine??1,l=i.style===`round`,u=l?i.plain??0:0,d=a.toy,f=new J(i.color),p=new gt(a.cx,a.cy,a.r,i.pupil),h=new U(+!!d,a.squash??1),g=new gt(...d?.shade??[1,1,0,1]),_=d?new gt(d.shine[0],d.shine[1],d.shine[2]*c,0):new gt((r&&u<.5?-1:1)*.31,.39,(l?.29:.243)*c,s((c-.46)*2.7)*(1-u)),v=new gt(2*t,n,Math.cos(o),Math.sin(o)),y=new gt(i.lid?.21:1-.5*i.hood,.62*i.cheek,+!!i.lashes,u),b=new gt(0,0,0,0),x=new gt(0,0,0,0),S=new gt;return e.onBeforeCompile=e=>{e.uniforms.uIris={value:p},e.uniforms.uToy={value:h},e.uniforms.uToyShade={value:g},e.uniforms.uSpark={value:_},e.uniforms.uPigment={value:f},e.uniforms.uSocket={value:v},e.uniforms.uRim={value:y},e.uniforms.uLook={value:b},e.uniforms.uLids={value:x},e.uniforms.uLife={value:S},e.fragmentShader=`uniform vec2 uToy; uniform vec4 uSocket, uLook, uLids, uRim, uLife, uIris, uSpark, uToyShade; uniform vec3 uPigment;
`+e.fragmentShader.replace(`#include <map_fragment>`,jc)},{pose(e){let t=e.shut+(r?0:e.wink);x.set(e.lid,e.cheek,t,e.arc*t),b.set(r?-e.x:e.x,e.y,e.slant,b.w),S.y=e.pupil},blink(e){b.w=s((1-e)/.9),S.x=Math.max(0,e-1)}}}var Nc={width:1.02,iris:[.84,.84],irisAt:[.22,-.07],pupil:[.345,.345],pupilAt:[.02,-.05],shine:[.36,.32,.2],reach:1.5,scale:1.04,turn:.15},Pc={style:`painted`,color:`#633219`,width:1,height:1,iris:1,irisX:0,pupil:.62,irisY:0,hood:0,cheek:0,tilt:8,spacing:1,y:0,patch:1,lashes:!1,lashCount:3,lashLength:1,lidLine:0,rim:0,shine:1,lidShow:0,plain:0},Fc={iris:.8,irisAt:.15,hoodDrop:.5,cheekRise:.62,shine:[.3,.36,.29,.25],glint:[.4,-.44,.1],shineK:.8,line:[.03,.15],shadow:.4,shadowK:.32,socket:[.24,.2]},Ic=[[-25,0],[0,.4],[25,.95],[70,1],[115,.75],[155,.3],[185,0]],Lc={monkey:{width:.95,height:.8,iris:1.06,irisX:.4,spacing:.77},bear:{width:1.05,height:.92,iris:1.06,irisX:.4,spacing:.9,color:`#8A5426`},hornbill:{width:.95,height:.85,iris:1.06,irisX:.4,spacing:1},pelican:{color:`#8A4A1C`,width:.95,height:.95,iris:1,irisX:.5,spacing:.95},hen:{width:.95,height:.85,iris:1.12,irisX:.5,spacing:.85,tilt:2},puppy:{width:1.1,height:1,iris:1.06,irisX:.4,spacing:.95,tilt:4},pony:{width:1.1,height:1,iris:1.06,irisX:.4,spacing:.95,tilt:4},buffalo:{width:1.05,height:.95,iris:1.06,irisX:.4,spacing:.9,tilt:5},beaver:{width:1.1,height:1,iris:1.06,irisX:.45,spacing:.95,tilt:4},panda:{width:1.1,height:1,iris:1.06,irisX:.4,spacing:.92,tilt:4},elephant:{width:1.1,height:1,iris:1.06,irisX:.4,spacing:.945,tilt:4},raccoon:{width:1,height:.92,iris:1.06,irisX:.4,spacing:.935,tilt:4},otter:{width:1,height:.92,iris:1.06,irisX:.4,spacing:.88,tilt:4},tortoise:{width:1,height:.92,iris:1.06,irisX:.4,spacing:.9,tilt:4},gecko:{width:.9,height:.7,iris:1.06,irisX:.4,spacing:.98,tilt:4}},Rc={width:1,height:.95,iris:1,irisX:.75,pupil:.5,irisY:0,hood:.12,cheek:0,tilt:2},zc={beaver:{color:`#69351B`,width:.94,height:.9,iris:.97,irisX:.35,pupil:.64,irisY:-.2,hood:.09,cheek:.21,tilt:9,spacing:.92,y:.01},moose:{color:`#79411E`,width:.91,height:.91,iris:.94,irisX:.29,pupil:.56,irisY:-.22,hood:.29,cheek:.09,tilt:3,spacing:.83,y:.07},otter:{color:`#7A4424`,width:.92,height:.92,iris:1,irisX:.5,pupil:.6,irisY:-.05,hood:.12,cheek:.1,tilt:4,spacing:.88,y:-.035},"sea-otter":{color:`#49302B`,width:.89,height:.86,iris:1.03,irisX:.36,pupil:.72,irisY:-.21,cheek:.17,tilt:5,spacing:.94},penguin:{color:`#573522`,width:.89,height:.85,iris:1,irisX:.36,pupil:.66,irisY:-.2,hood:.08,cheek:.14,tilt:6,spacing:.9,y:-.025},hornbill:{color:`#633219`,width:.85,height:.785,iris:.81,irisX:.6,pupil:.55,irisY:-.26,hood:.18,cheek:.06,tilt:4,spacing:.85,y:.1},tern:{color:`#394E69`,width:.87,height:.8,iris:.98,irisX:.32,pupil:.65,irisY:-.17,hood:.09,cheek:.15,tilt:9,spacing:.92,y:-.03},tiger:{color:`#984716`,width:.96,height:1.075,iris:1.045,irisX:.5,pupil:.73,irisY:-.235,hood:.08,cheek:.28,tilt:5,lidLine:.72,rim:.08,shine:.92,lashLength:.68},fox:{color:`#914711`,width:.93,height:.83,iris:.97,irisX:.36,pupil:.62,irisY:-.18,hood:.16,cheek:.21,tilt:12,spacing:.9,y:-.025},pony:{color:`#4C9A50`,width:.87,height:1.01,iris:.93,irisX:.03,pupil:.8,irisY:-.112,hood:.12,cheek:.16,tilt:5,spacing:.96,y:-.012,shine:.55,lashCount:3,lashLength:.85},tortoise:{color:`#D9781E`,width:1.05,height:.885,iris:.945,irisX:.22,pupil:.7,irisY:-.16,hood:.1,cheek:.12,tilt:9,spacing:.91,y:.03,lashCount:3,lashLength:.7,lidLine:.5,rim:.1,shine:.68,lidShow:.15},dragon:{color:`#914715`,width:.964,height:1.076,iris:.862,irisX:.06,pupil:.75,irisY:-.3,hood:.12,cheek:.28,tilt:4,lidLine:.48,shine:.45},puppy:{color:`#572816`,width:1.025,height:1,spacing:1,iris:.95,pupil:.69,irisX:.17,irisY:-.23,hood:.07,cheek:.18,tilt:4,shine:.52,lidLine:.31},panda:{color:`#33201A`,width:.8,height:.8,iris:1.2,irisX:1,pupil:.72,irisY:-.15,hood:0,cheek:0,tilt:0,spacing:.94,y:-.02,patch:1.25},bear:{width:.88,height:.88,iris:.8,irisX:.08,pupil:.6,irisY:-.08,hood:.2,cheek:.08,tilt:4,spacing:.84,lidLine:.6,rim:.6,shine:.5},polarbear:{width:.88,height:.88,iris:.8,irisX:.08,pupil:.6,irisY:-.08,hood:.2,cheek:.08,tilt:4,spacing:.84,lidLine:.6,rim:.6,shine:.5},buffalo:{color:`#5E3418`,spacing:.92},hen:{color:`#6A3818`,width:1,height:1,iris:.64,irisX:.15,pupil:.62,irisY:-.3,hood:1,cheek:0,tilt:10,spacing:.8,lidShow:1,lidLine:.35,rim:.3,shine:.5,lashCount:5,lashLength:1.3},pelican:{color:`#8A4A1C`,width:.85,height:.785,iris:.93,irisX:.35,pupil:.67,irisY:-.18,hood:.36,cheek:.1,tilt:5,spacing:.93,y:-.06},raccoon:{color:`#3E2416`,width:1,height:.97,iris:.98,irisX:.5,pupil:.72,irisY:-.18,hood:.05,cheek:0,tilt:2,spacing:.92},gecko:{color:`#C26A1A`,width:1,height:.92,iris:1.04,irisX:.14,pupil:.74,irisY:-.27,hood:.24,cheek:.12,tilt:4,spacing:1.18},elephant:{color:`#3A2418`,width:.95,height:.95,iris:.89,irisX:.2,pupil:.58,irisY:-.3,hood:0,cheek:.14,tilt:8,spacing:.92},monkey:{color:`#82491B`,height:.835,width:.85,tilt:3,spacing:.77,iris:.87,irisX:.2,irisY:-.22,pupil:.58,cheek:.16,hood:.06,rim:0,lidLine:0,shine:.65,y:.03}},Bc={style:`soft`,angle:-9,gap:1.5,length:.9,thickness:2.1,arch:.36,soft:.45,hairs:.5},Vc={style:`comma`,color:`#623520`,angle:-10,length:.86,gap:2.2,arch:.12,inner:.9,outer:.46},Hc={style:`line`,gap:1.35,angle:-5},Uc={style:`round`,...zc.monkey,lashes:!1,brow:null},Wc={style:`round`,lashes:!1,brow:null},Gc={style:`round`,brow:null},Kc={style:`painted`,color:`#3A2418`,width:.85,height:.785,iris:.97,irisX:0,tilt:7,spacing:.825,brow:{style:`straight`,color:`#2F2A3A`,thickness:1.4,angle:-6}},qc={style:`painted`,color:`#3A2418`,width:1,height:.885,iris:1,irisX:.15,tilt:7,spacing:.93,lashes:!0,brow:{style:`comma`,angle:-10,gap:1.4,color:`#53476F`}},Jc={unicorn:()=>({style:`painted`,brow:{style:`soft`,color:`#805178`}}),pony:({mane:e})=>({style:`round`,brow:{style:`bold`,color:Yc(e?.[0]??`#804A35`),angle:-20,gap:1.76,length:.86,thickness:.68,arch:.32}}),tiger:({dark:e})=>({style:`round`,brow:{style:`bold`,color:e,angle:-12,gap:1.4,length:.86,thickness:1.32,arch:.24,hairs:.44}}),fox:()=>p,panda:t=>e(t)?{...Gc,color:`#773F25`,iris:1.045,irisX:.16,pupil:.79,irisY:-.17,lidLine:.8,rim:.75,shine:1.1}:Gc,buffalo:({lashes:e})=>e?qc:Kc,beaver:({dark:e})=>({style:`round`,brow:{style:`swoop`,color:e,gap:1.3,angle:-5,length:.95,peak:.46,hairs:.43}}),moose:()=>({style:`round`,brow:{style:`bushy`,color:`#4C3027`,angle:-2,gap:1.45,length:1.04,arch:.21,inner:.86,outer:.32,soft:.48}}),otter:({dark:e})=>({style:`round`,brow:{style:`bold`,color:e,angle:-11,gap:1.05,length:1.15,thickness:1.25,arch:.3}}),"sea-otter":()=>({style:`round`,brow:{style:`soft`,color:`#594142`,length:.8,gap:1.18,angle:-4,thickness:1.3,hairs:.4}}),penguin:()=>({style:`round`,brow:{style:`dot`,color:`#615169`,angle:-1,gap:.75,thickness:.84}}),tern:()=>({style:`round`,brow:{style:`comma`,color:`#454054`,angle:4,gap:1.05,slide:.12,thickness:.91}}),hornbill:()=>({style:`round`,brow:{style:`soft`,color:`#302235`,angle:-6,gap:.7,length:.72,thickness:1.12}}),hen:()=>({style:`round`,lashes:!0,brow:{style:`line`,color:`#D9B48C`,gap:.9,angle:-9,arch:.3,thickness:.8}}),pelican:()=>({style:`round`,brow:{style:`soft`,color:`#5C3A2A`,thickness:1.25,gap:1.05,angle:-8,length:.8,arch:.3}}),tortoise:()=>({style:`round`,brow:null}),gecko:e=>Zc(e.fur),bear:({fur:e})=>a($c(e),{irisX:0,irisY:-.16,cheek:0,rim:.32,brow:{gap:2.2,length:1.01,inner:.9,soft:.12,hairs:0}}),polarbear:e=>$c(e.fur),dragon:({fur:e})=>({style:`round`,brow:{style:`bold`,color:Yc(e),gap:1.42,angle:5,length:.94,thickness:1.18,arch:.32,inner:.36,outer:.24}}),puppy:()=>({style:`round`,brow:Vc}),elephant:e=>Qc(e.fur),monkey:()=>Uc,raccoon:()=>Wc};function Yc(e){let[t,n,r]=tl(e);return nl(t,Math.min(.5,n),Math.min(.3,r*.62))}var Xc={style:`soft`,gap:.3,angle:-10,length:1.1,thickness:.7,arch:.4,peak:.5,inner:.2,outer:.2,soft:.3};function Zc(e){let[t,n,r]=tl(e);return{style:`round`,brow:{...Xc,color:nl(t,n*.72,r*.8)}}}function Qc(e){let[t,n]=tl(e),r=nl(t+20,Math.min(.2,n*.5),.24);return{style:`round`,color:`#3A2418`,lashes:!1,brow:{...Hc,color:r}}}function $c(e){let t=parseInt(e.slice(1),16),n=[t>>16,t>>8&255,t&255],[r,i,a]=tl(e),o=(Math.max(...n)-Math.min(...n))/255>.15?nl(r+10,Math.min(.76,Math.max(.5,i*1.6)),.44):`#8A5220`,s=Math.min(.6,.42/Math.max(a,.01)),c=`#`+n.map(e=>Math.round(e*s).toString(16).padStart(2,`0`)).join(``).toUpperCase();return{style:`round`,color:o,...a>.75?{lidLine:.35,rim:.2}:{},brow:{...Bc,color:c}}}function el(e){return a(Jc[e.species](e),e.eye??{})}function tl(e){let t=parseInt(e.slice(1),16),n=(t>>16)/255,r=(t>>8&255)/255,i=(t&255)/255,a=Math.max(n,r,i),o=Math.min(n,r,i),s=(a+o)/2,c=a-o;if(!c)return[0,0,s];let l=c/(1-Math.abs(2*s-1));return[((a===n?(r-i)/c%6:a===r?(i-n)/c+2:(n-r)/c+4)*60+360)%360,l,s]}function nl(e,t,n){let r=r=>{let i=(r+e/30)%12;return Math.round(255*(n-t*Math.min(n,1-n)*Math.max(-1,Math.min(i-3,9-i,1))))};return`#`+[r(0),r(8),r(4)].map(e=>e.toString(16).padStart(2,`0`)).join(``).toUpperCase()}var rl={width:[.75,1.3],height:[.685,1.3],iris:[.6,1.2],irisX:[0,1],pupil:[.4,.85],irisY:[-.3,.3],hood:[0,1.2],cheek:[0,.6],tilt:[-4,16],spacing:[.77,1.3],y:[-.1,.1],lashCount:[2,7],lashLength:[.6,1.8],patch:[.7,1.6],lidLine:[0,1],rim:[0,1],shine:[.3,1.3],lidShow:[0,1],plain:[0,1]},il={soft:{thick:.095,span:1,arch:.17,peak:.45,inner:.65,outer:.1,soft:.1,hairs:0},line:{thick:.07,span:1.04,arch:.24,peak:.42,inner:.4,outer:.05,soft:.35,hairs:.45},bold:{thick:.16,span:.96,arch:.2,peak:.52,inner:.3,outer:.08,soft:.3,hairs:.3},swoop:{thick:.16,span:.92,arch:.3,peak:.6,inner:1,outer:.05,soft:.45,hairs:.25},comma:{thick:.12,span:.55,arch:.16,peak:.55,inner:.65,outer:.1,soft:.1,hairs:0},dot:{thick:.115,span:.34,arch:.07,peak:.5,inner:1,outer:.75,soft:.2,hairs:0},straight:{thick:.11,span:1,arch:.06,peak:.5,inner:.65,outer:.1,soft:.1,hairs:0},bushy:{thick:.2,span:1,arch:.12,peak:.45,inner:.7,outer:.2,soft:.3,hairs:.8}},al={color:`#7A4A38`,gap:1,slide:0,angle:0,length:1,thickness:1},ol=sl(`soft`);function sl(e){let{arch:t,peak:n,inner:r,outer:i,soft:a,hairs:o}=il[e];return{style:e,...al,arch:t,peak:n,inner:r,outer:i,soft:a,hairs:o}}var cl={gap:[.3,2.2],slide:[-.5,.5],angle:[-25,25],length:[.5,1.4],thickness:[.4,2.2],arch:[-.15,.5],peak:[.2,.8],inner:[0,1],outer:[0,1],soft:[0,1],hairs:[0,1]};function ll(e){if(!e)return null;let t=sl(e.style&&l.includes(e.style)?e.style:`soft`);e.color&&/^#[0-9a-f]{6}$/i.test(e.color)&&(t.color=e.color);for(let n of d){let[r,i]=cl[n],a=e[n]===void 0?NaN:Number(e[n]);Number.isFinite(a)&&(t[n]=Math.min(i,Math.max(r,a)))}return t}function ul(e,t){let n=e?.style===`round`?{...Rc,...t&&zc[t]}:t&&Lc[t],r={...Pc,...n,...e};for(let e of Object.keys(rl)){let[t,n]=rl[e],i=Number(r[e]);r[e]=Number.isFinite(i)?Math.min(n,Math.max(t,i)):Pc[e]}return r.lashCount=Math.round(r.lashCount??3),/^#[0-9a-f]{6}$/i.test(r.color)||(r.color=Pc.color),f.includes(r.style)||(r.style=Pc.style),r}function dl(e){let t=Math.min(1.4,Nc.width*e.width/e.height),n=Math.min(e.iris*Math.sqrt(t/Nc.width),t*.86/Nc.iris[0],.97/Nc.iris[1]),r=Nc.iris[0]*n,i=Nc.iris[1]*n,a=(t-r-.02)*(1-e.irisX),o=Nc.irisAt[1]+e.irisY;return{A:t,ia:r,ib:i,icx:a,icy:o,pupil:[Nc.pupil[0]*(r/Nc.iris[0]),Nc.pupil[1]*(i/Nc.iris[1])],pupilAt:[a+Nc.pupilAt[0],o+Nc.pupilAt[1]],shine:[a+(Nc.shine[0]-Nc.irisAt[0])*n,o+(Nc.shine[1]-Nc.irisAt[1])*n,Nc.shine[2]*n],tilt:e.tilt*Math.PI/180,reach:fl(t,e)}}var fl=(e,t)=>Math.max(Nc.reach,e+.42)+(t.style===`round`&&t.lashes?.45*Math.max(0,(t.lashLength??1)-1):0),pl=e=>[parseInt(e.slice(1,3),16),parseInt(e.slice(3,5),16),parseInt(e.slice(5,7),16)],ml=(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n],hl=e=>e<0?0:e>1?1:e,gl=(e,t)=>Math.sqrt(e*e+t*t),_l=(e,t,n)=>{let r=hl((n-e)/(t-e));return r*r*(3-2*r)};function vl([e,t,n]){e/=255,t/=255,n/=255;let r=Math.max(e,t,n),i=Math.min(e,t,n),a=(r+i)/2,o=r-i;if(o<1e-6)return[0,0,a];let s=a>.5?o/(2-r-i):o/(r+i);return[(r===e?(t-n)/o+(t<n?6:0):r===t?(n-e)/o+2:(e-t)/o+4)/6,s,a]}function yl(e,t,n){if(t<1e-6)return[n*255,n*255,n*255];let r=n<.5?n*(1+t):n+t-n*t,i=2*n-r,a=e=>(e-=Math.floor(e),e<1/6?i+(r-i)*6*e:e<.5?r:e<2/3?i+(r-i)*(2/3-e)*6:i);return[a(e+1/3)*255,a(e)*255,a(e-1/3)*255]}var bl=pl(`#2E1A16`),xl=pl(`#5A3A34`),Sl=[255,255,255],Cl=pl(`#D6CEE2`),wl=pl(`#E4DDEA`),Tl=pl(`#FDFBFF`),El=pl(`#5B4A78`),Dl=pl(`#3A2438`),Ol=pl(`#6E4E58`),kl=pl(`#8A5230`);function Al(e,t){e[t]=bl[0],e[t+1]=bl[1],e[t+2]=bl[2]}function jl(e,t,n,r){let i=(1+(t+r)/Math.min(e,1))**2;return(t,a)=>{if((t/e)**2+a*a<i)return!1;for(let e of n)if(t>=e.box[0]-r&&t<=e.box[2]+r&&a>=e.box[1]-r&&a<=e.box[3]+r)return!1;return!0}}function Ml(e,t,n,r,i,a){let o=(e-n)/i,s=(t-r)/a,c=gl(o,s);if(c<1e-6)return-Math.min(i,a);let l=gl(o/i,s/a)/c;return(c-1)/l}function Nl(e,t){if(t<=e[0][0])return e[0][1];for(let n=1;n<e.length;n++)if(t<=e[n][0]){let[r,i]=e[n-1],[a,o]=e[n];return i+(o-i)*(t-r)/(a-r)}return e[e.length-1][1]}var Pl=[[-6,0],[10,.17],[35,.27],[65,.25],[95,.18],[125,.1],[150,.04],[168,0]];function Fl(e,t,n,r){let i=[],a=[];for(let o=0;o<=14;o++){let s=o/14,c=1-s;i.push([c*c*e[0]+2*c*s*t[0]+s*s*n[0],c*c*e[1]+2*c*s*t[1]+s*s*n[1]]),a.push(r*(1-s)**.85+.004)}let o=i.map(e=>e[0]),s=i.map(e=>e[1]);return{pts:i,r:a,box:[Math.min(...o)-r,Math.min(...s)-r,Math.max(...o)+r,Math.max(...s)+r]}}function Il(e,t,n){if(t<e.box[0]||t>e.box[2]||n<e.box[1]||n>e.box[3])return 1;let r=1;for(let i=1;i<e.pts.length;i++){let[a,o]=e.pts[i-1],[s,c]=e.pts[i],l=s-a,u=c-o,d=hl(((t-a)*l+(n-o)*u)/(l*l+u*u||1)),f=gl(t-a-l*d,n-o-u*d)-(e.r[i-1]+(e.r[i]-e.r[i-1])*d);f<r&&(r=f)}return r}function Ll(e,t){let n=t*Math.PI/180,r=[-Math.cos(n)/e,Math.sin(n)],i=gl(r[0],r[1]);return{at:[-e*Math.cos(n),Math.sin(n)],out:[r[0]/i,r[1]/i]}}function Rl(e){let t=(t,n,r,i)=>{let{at:a,out:o}=Ll(e,t),s=[o[0]-i,o[1]+.1],c=gl(s[0],s[1]),l=[s[0]/c,s[1]/c],u=[a[0]-o[0]*.04,a[1]-o[1]*.04],d=[u[0]+l[0]*n,u[1]+l[1]*n+.04];return Fl(u,[u[0]+l[0]*n*.55,u[1]+l[1]*n*.55-.015],d,r)},{at:n}=Ll(e,12);return[Fl([n[0]+.1,n[1]+.02],[n[0]-.06,n[1]-.01],[n[0]-.2,n[1]-.07],.11),t(34,.19,.075,.6),t(56,.15,.06,.5)]}var zl=e=>(t,n,r,i)=>{let{at:a,out:o}=Ll(e,t),s=[a[0]-o[0]*.03,a[1]-o[1]*.03];return Fl(s,[s[0]+n*.6,s[1]+r*.35],[s[0]+n,s[1]+r],i)},Bl={vinyl:{width:1.01,iris:.93,squash:.9,irisAt:.02,lid:.13,round:[[-22,0],[5,.55],[40,.95],[75,1],[105,.8],[140,.3],[175,0]],line:pl(`#54280F`),lash:pl(`#74401C`),lashes:e=>[zl(e)(27,-.42,.1,.15),zl(e)(42,-.48,.3,.17),zl(e)(58,-.4,.3,.15)],shine:[.33,.36,.265],shade:[1.25,.58,-.75,.85]},doll:{width:.967,iris:.985,squash:.78,irisAt:.01,lid:.27,round:[[-4,0],[8,.4],[25,.8],[50,1],[90,1],[115,.8],[140,.42],[165,.14],[185,0]],line:pl(`#33170B`),lash:pl(`#33170B`),lashes:e=>[zl(e)(8,-.3,.1,.17),zl(e)(22,-.36,.2,.17),zl(e)(36,-.38,.29,.16)],shine:[.37,.48,.21],shade:[1.2,.42,-.9,-.1]}},Vl=e=>e.style===`vinyl`||e.style===`doll`?Bl[e.style]:null;function Hl(e,t){let n=Math.min(1.4,e.width*t.width/t.height),r=Math.min(e.iris*t.iris,Math.max(.97,e.iris),n/e.squash);return{A:n,r,toy:e,squash:e.squash,cx:(n-r*e.squash)*(1-t.irisX),cy:e.irisAt+t.irisY,tilt:t.tilt*Math.PI/180,reach:Math.max(fl(n,t),1.26*(1+e.lid))}}function Ul(e,t,n){let r=new Uint8Array(n*n*4),{A:i,r:a,squash:o,cx:s,cy:c,tilt:l,reach:u}=Hl(e,t),d=2*u/n,f=e=>hl(.5-e/d),p=t.lashes?e.lashes(i):[],m=Math.cos(l),h=Math.sin(l),g=jl(i,e.lid,p,d);for(let t=0;t<n;t++){let l=(t+.5)/n*2*u-u;for(let _=0;_<n;_++){let v=(_+.5)/n*2*u-u,y=v*m+l*h,b=l*m-v*h,x=(t*n+_)*4;if(g(y,b)){Al(r,x);continue}let S=e.line,C=0,w=(e,t)=>{if(t<=0)return;let n=t+C*(1-t);S=ml(S,e,C<=0?1:t/n),C=n};for(let t of p){let n=Il(t,y,b);n<d&&w(ml(e.line,e.lash,_l(-.01,-.07,n)),f(n))}let T=Ml(y,b,0,0,i,1),E=Math.atan2(b,-y/i)*180/Math.PI,D=e.lid*Nl(e.round,E);D>0&&w(e.line,f(T-D)*_l(0,.03,D));let O=Ml(y,b,s,c,a*o,a),k=_l(-.06,-.02,O),A=ml(Sl,Cl,_l(.12,0,O)*.6*_l(-.15,-.5,y)*k);A=ml(A,Cl,_l(.35,.95,b)*.75*k),w(ml(A,wl,_l(-.12,0,T)*.6*k),f(T)),w(e.line,f(Math.abs(T+.012)-.02)*_l(.05,0,O)*_l(-.2,.25,y)*.7),r[x]=Math.round(S[0]),r[x+1]=Math.round(S[1]),r[x+2]=Math.round(S[2]),r[x+3]=Math.round(C*255)}}return r}function Wl(e){let t=Math.min(1.4,Nc.width*e.width/e.height),n=Math.min(Fc.iris*e.iris*Math.sqrt(t/Nc.width),t-.06),r=(t-n-.06+.09*(e.plain??0))*(1-e.irisX),i=Fc.irisAt+e.irisY,a=1-Fc.hoodDrop*e.hood,o=(n,r)=>r>0&&e.hood>0?Ml(n,r,0,0,t,a):-1/0,[s,c]=[t*1.35,.75],l=-1-c+Fc.cheekRise*e.cheek;return{A:t,r:n,cx:r,cy:i,lidTo:o,cheekTo:(t,n)=>e.cheek>0?-Ml(t,n,0,l,s,c):-1/0,tilt:e.tilt*Math.PI/180,reach:fl(t,e)}}function Gl(e,t,n=!1,r=!1){let i=new Uint8Array(t*t*4),{A:a,r:o,cx:s,cy:c,lidTo:l,cheekTo:u,tilt:d,reach:f}=Wl(e),p=2*f/t,m=e=>hl(.5-e/p),[h,g,_]=vl(pl(e.color)),v=pl(e.color),y=yl(h,Math.min(1,g*1.1),_*.42),b=yl(h,Math.min(1,g*.9),_*.22),x=yl(h,Math.min(1,g*1.2+.1),Math.min(.8,_+(1-_)*.5)),S=yl(h,g*.35,.05),C=o*e.pupil,w=n?-1:1,T=e.shine??1,E=Fc.shineK+(1-Fc.shineK)*hl((1-T)/.5),D=_l(.5,.85,T),[O,k,A,j]=[s+w*Fc.shine[0]*o,c+Fc.shine[1]*o,Fc.shine[2]*o*T,Fc.shine[3]*o*T],[M,ee,N]=[s-w*Fc.glint[0]*o,c+Fc.glint[1]*o,Fc.glint[2]*o],P=e.lidLine??0,te=e.rim??0,F=ml(xl,bl,P),ne=e.hood>0?e.lidShow??0:0,I=e.lashes?Kl(a,1-Fc.hoodDrop*e.hood,e.lashCount??3,e.lashLength??1):[],re=e.lid?pl(e.lid):null,ie=Math.cos(d),ae=Math.sin(d),oe=jl(a,Fc.socket[0],I,p);for(let n=0;n<t;n++){let d=(n+.5)/t*2*f-f;for(let h=0;h<t;h++){let g=(h+.5)/t*2*f-f,_=g*ie+d*ae,w=d*ie-g*ae;if(oe(_,w)){Al(i,(n*t+h)*4);continue}let T=bl,L=0,R=(e,t)=>{if(t<=0)return;let n=t+L*(1-t);T=ml(T,e,L<=0?1:t/n),L=n},se=Ml(_,w,0,0,a,1),ce=l(_,w),le=u(_,w),z=Math.max(se,ce,le),ue=Math.max(te*.8,Nl(Ic,Math.atan2(w,-_/a)*180/Math.PI)),B=(Fc.line[0]+(Fc.line[1]-Fc.line[0])*ue)*(1+.5*P);if(z>0&&z<Fc.socket[0]&&R(Dl,Fc.socket[1]*(1-_l(0,Fc.socket[0],z))*(.55+.45*_l(-.6,.9,w))),ne>0&&ce>0&&se<.05&&le<=0&&(R(kl,ne*(.2+.14*_l(.3,0,ce))*m(se)),R(F,ne*.45*m(Math.abs(se+.012)-.014)*_l(0,.25,w))),z<B){let t=ml(Tl,wl,_l(-.42,0,se)*.8);t=ml(t,Sl,_l(-.3,-.9,w)*.5),R(t,m(z));let n=gl(_-s,w-c)/o,i=(n-1)*o;if(!r&&i<p){let t=(w-c)/o,r=ml(v,y,_l(-.15,.85,t)*.8);r=ml(r,x,_l(-.05,-.85,t)*_l(e.pupil*.8,.9,n)*.85);let a=Math.sin(Math.atan2(w-c,_-s)*26)*.07*_l(e.pupil,.9,n)*(1-_l(.85,1,n));r=ml(r,a>0?x:y,Math.abs(a)),r=ml(r,b,_l(.8,1,n)*.9),R(r,Math.min(m(i),m(z))),R(S,_l(.04,-.04,(n*o-C)/o)*m(z))}R(El,_l(-Fc.shadow,0,Math.max(se,ce))*_l(-.2,.55,w)*Fc.shadowK*m(z)),r||R(Sl,m(Ml(_,w,O,k,A,j))*m(z)*E),r||R(Sl,m(gl(_-M,w-ee)-N)*m(z)*.95*Fc.shineK*D),re&&R(re,m(.2+.08*(1-(_/a)**2)-w)*m(z));let l=Math.min(m(-z-.004),m(z-B));R(ml(Ol,F,_l(.15,.55,ue)),l*(.5+.5*_l(0,.4,ue)))}for(let e of I){let t=Il(e,_,w);t<p&&R(bl,m(t)*m(-z))}let de=(n*t+h)*4;i[de]=Math.round(T[0]),i[de+1]=Math.round(T[1]),i[de+2]=Math.round(T[2]),i[de+3]=Math.round(L*255)}}return i}function Kl(e,t,n=3,r=1){let i=(n,r,i,a)=>{let o=Ll(e,n),s=[o.at[0],o.at[1]*t],c=o.out,l=[-c[1],c[0]],u=[s[0]-c[0]*.09,s[1]-c[1]*.09],d=[u[0]+(c[0]+l[0]*a)*r*.6,u[1]+(c[1]+l[1]*a)*r*.6];return Fl(u,d,[d[0]+(c[0]+l[0]*a*.2)*r*.45,d[1]+(c[1]+l[1]*a*.2)*r*.45+r*.3],i)};if(n===3)return[i(12,.34*r,.12,.55),i(32,.42*r,.13,.6),i(54,.34*r,.11,.65)];let a=.125*Math.sqrt(3/n);return Array.from({length:n},(e,t)=>{let o=t/(n-1);return i(14+56*o,(.32+.1*Math.sin(Math.PI*Math.min(1,o*1.25)))*r,a*(1-.15*o),.5+.2*o)})}function ql(e,t=512,n=!1,r=!1){if(e.style===`round`)return Gl(e,t,n,r);let i=Vl(e);if(i)return Ul(i,e,t);let a=new Uint8Array(t*t*4),{A:o,ia:s,ib:c,icx:l,icy:u,pupil:[d,f],pupilAt:[p,m],shine:[h,g,_],tilt:v,reach:y}=dl(e),b=2*y/t,x=e=>hl(.5-e/b),[S,C,w]=vl(pl(e.color)),T=pl(e.color),E=yl(S,Math.min(1,C*1.05),w*.42),D=yl(S,Math.min(1,C*1.08),Math.min(.8,w+(1-w)*.24)),O=yl(S,C*.7,w*.24),k=e.lashes?Rl(o):[],A=e.lashes?1:.8,j=e.lid?pl(e.lid):null,M=Math.cos(v),ee=Math.sin(v),N=jl(o,.06,k,b);for(let e=0;e<t;e++){let n=(e+.5)/t*2*y-y;for(let i=0;i<t;i++){let v=(i+.5)/t*2*y-y,S=v*M+n*ee,C=n*M-v*ee;if(N(S,C)){Al(a,(e*t+i)*4);continue}let w=bl,P=0,te=(e,t)=>{if(t<=0)return;let n=t+P*(1-t);w=ml(w,e,P<=0?1:t/n),P=n},F=Ml(S,C,0,0,o,1),ne=Math.atan2(C,-S/o)*180/Math.PI;if(F<.06){let e=ml(Sl,Cl,_l(.25,.85,C)*.9);e=ml(e,wl,_l(-.14,0,F)*.8),te(e,x(F));let t=Ml(S,C,l,u,s,c);if(!r&&t<b){let e=(C-u)/c,n=gl((S-l)/s,e),r=ml(T,E,_l(-.2,.85,e)*.9);r=ml(r,D,_l(-.35,-.95,e)*.55*(1-_l(.9,1,n))),r=ml(r,E,_l(.75,1,n)*.55),r=ml(r,O,_l(.07,-.07,Ml(S,C,p,m,d,f))*.6),te(r,Math.min(x(t),x(F)))}if(r||te(Sl,x(gl(S-h,C-g)-_)*x(F)),j){let e=.16+.1*(1-(S/o)**2);te(j,x(e-C)*x(F-.02)),te(bl,x(Math.abs(C-e)-.045*(.5+.5*_l(.6,-.8,S/o)))*x(F))}let n=j?.16+.1*(1-(S/o)**2):1/0;if(te(bl,x(Math.abs(F+.004)-.016)*.32*x(C-n)),!j&&ne>0){let e=Nl(Pl,ne)*A;e>0&&te(bl,Math.min(x(F-Math.min(.035,e*.3)),x(-(F+e))))}}for(let e of k){let t=Il(e,S,C);t<b&&te(bl,x(t))}let I=(e*t+i)*4;a[I]=Math.round(w[0]),a[I+1]=Math.round(w[1]),a[I+2]=Math.round(w[2]),a[I+3]=Math.round(P*255)}}return a}function Jl(e,t){let n=dl(e).A,r=il[t.style],i=r.thick*t.thickness,a=((1-Math.min(1,r.span))*.12+t.slide*.6)*n,o=-n*t.length*1.02*r.span+a,s=n*t.length*.72*r.span+a,c=Math.log(.5)/Math.log(t.peak),l=Math.tan(((e.tilt-8)*.6+t.angle)*Math.PI/180),u=new Float32Array(41),d=new Float32Array(41),f=new Float32Array(41),p=e=>Math.sin(Math.PI/2*hl(e))**.85,m=0;for(let e=0;e<=40;e++){let n=e/40;u[e]=o+(s-o)*n,d[e]=t.arch*(Math.sin(Math.PI*n**c)-.5)-l*u[e];let r=t.outer+(1-t.outer)*p(n/.55),a=t.inner+(1-t.inner)*p((1-n)/.45);f[e]=i*Math.max(.07,r*a),m=Math.max(m,Math.abs(u[e])+f[e],Math.abs(d[e])+f[e])}return{xs:u,ys:d,rs:f,N:40,thick:i,length:s-o,up:.98+.28*t.gap+i,reach:Math.max(.6,m+i*(.5*t.soft+.5*t.hairs)+.12)}}function Yl(e,t,n=Xl,r=Jl(e,t).reach){let i=new Uint8Array(n*n*4),{xs:a,ys:o,rs:s,N:c,thick:l,length:u}=Jl(e,t),d=2*r/n,f=pl(t.color),p=ml(f,bl,.55),m=ml(f,[255,255,255],.35),h=(f[0]*.3+f[1]*.59+f[2]*.11)/255>.8?.8:0,g=d*.75+t.soft*(.6*l+.025),_=t.hairs*l*.75,v=l+g+_+d,y=1/0,b=-1/0;for(let e=0;e<=c;e++)y=Math.min(y,o[e]),b=Math.max(b,o[e]);let x=e=>Math.min(n,Math.max(0,Math.round((e+r)/(2*r)*n))),S=(a[c]-a[0])/c,C=Math.ceil(v/S)+1;for(let e=x(y-v);e<x(b+v);e++){let d=(e+.5)/n*2*r-r;for(let y=x(a[0]-v);y<x(a[c]+v);y++){let v=(y+.5)/n*2*r-r,b=1/0,x=0,w=0,T=Math.floor((v-a[0])/S);for(let e=Math.max(0,T-C);e<Math.min(c,T+C+1);e++){let t=a[e],n=o[e],r=a[e+1]-t,i=o[e+1]-n,l=hl(((v-t)*r+(d-n)*i)/(r*r+i*i)),u=v-t-r*l,f=d-n-i*l,p=Math.sqrt(u*u+f*f),m=p-(s[e]+(s[e+1]-s[e])*l);m<b&&(b=m,x=(e+l)/c,w=r*f-i*u>0?p:-p)}if(b>g+_)continue;let E=x*u-w*1.5,D=.5+.5*Math.sin(E*86+1.9*Math.sin(E*31+1.3)+.8*Math.sin(E*190)),O=b+_*(D-.35)*(w>0?1:.55),k=1-_l(-g,g*.6,O);if(k*=1-.45*t.soft*(1-x)**2,k<=.004)continue;let A=h?ml(f,p,_l(-.04,0,b)*h):f;t.hairs&&(A=ml(A,D>.5?p:m,t.hairs*.22*Math.abs(D-.5)*2*_l(-l*.9,-l*.2,b)));let j=(e*n+y)*4;i[j]=Math.round(A[0]),i[j+1]=Math.round(A[1]),i[j+2]=Math.round(A[2]),i[j+3]=Math.round(k*255)}}return i}var Xl=512,Zl=96,Ql=new Map;function $l(e,t){return eu([`socket`,e.style,+!!e.lashes,e.lid??``,e.width,e.height,e.hood,e.cheek,e.tilt,e.lashCount??3,e.lashLength??1,e.lidLine??0,e.rim??0,e.lidShow??0,...Vl(e)?[e.iris,e.irisX,e.irisY]:[]].join(`|`),t,()=>ql(e,t,!1,!0))}function eu(e,t,n){e=t+`|`+e;let r=Ql.get(e);if(r)Ql.delete(e),Ql.set(e,r);else{let i=new h(n(),t,t,lt,Xe);if(i.colorSpace=ie,i.magFilter=Ze,i.minFilter=Ue,i.generateMipmaps=!0,i.anisotropy=4,i.needsUpdate=!0,r=new Ge({map:i,gradientMap:Lo(),transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),Ql.set(e,r),Ql.size>Zl){let[e,t]=Ql.entries().next().value;Ql.delete(e),t.map?.dispose(),t.dispose()}}return r}var tu=26,nu=10;function ru(e,t,n,r,i){let a=t.reach*t.b,o=Math.cos(t.yaw),s=Math.sin(t.yaw),c=new x(o,0,-s),l=new x(s,0,o),u=new x(t.x,t.y,iu(e,t.x,t.y)),d=[],f=Array.from({length:100},()=>[]),p=e=>Math.min(9,Math.max(0,Math.floor((e+a)/(2*a)*nu))),m=new x,h=new x;for(let t of e){let e=t.attributes.position,n=t.attributes.normal;if(!e||!n)continue;let r=t.index,i=r?r.count:e.count,o=Array(18);for(let t=0;t+2<i;t+=3){let i=1/0,s=-1/0,g=1/0,_=-1/0,v=-1/0;for(let a=0;a<3;a++){let d=r?r.getX(t+a):t+a;m.set(e.getX(d),e.getY(d),e.getZ(d)).sub(u);let f=m.dot(c),p=m.y,y=m.dot(l);h.set(n.getX(d),n.getY(d),n.getZ(d)),o[a*6]=f,o[a*6+1]=p,o[a*6+2]=y,o[a*6+3]=h.x,o[a*6+4]=h.y,o[a*6+5]=h.z,i=Math.min(i,f),s=Math.max(s,f),g=Math.min(g,p),_=Math.max(_,p),v=Math.max(v,y)}if(v<-a||s<-a||i>a||_<-a||g>a)continue;let y=d.length/18;d.push(...o);for(let e=p(i);e<=p(s);e++)for(let t=p(g);t<=p(_);t++)f[t*nu+e].push(y)}}let g=new Float32Array(2187),_=new Float32Array(2187),v=new Float32Array(1458),y=new Uint8Array(729);for(let e=0;e<27;e++)for(let t=0;t<27;t++){let o=-a+2*a*t/tu,s=-a+2*a*e/tu,b=-1/0,x=0,S=0,C=0;for(let e of f[p(s)*nu+p(o)]){let t=e*18,n=d[t],r=d[t+1],i=d[t+6],a=d[t+7],c=d[t+12],l=d[t+13],u=(a-l)*(n-c)+(c-i)*(r-l);if(Math.abs(u)<1e-14)continue;let f=((a-l)*(o-c)+(c-i)*(s-l))/u,p=((l-r)*(o-c)+(n-c)*(s-l))/u,m=1-f-p;if(f<-1e-7||p<-1e-7||m<-1e-7)continue;let h=f*d[t+2]+p*d[t+8]+m*d[t+14];h<=b||(b=h,x=f*d[t+3]+p*d[t+9]+m*d[t+15],S=f*d[t+4]+p*d[t+10]+m*d[t+16],C=f*d[t+5]+p*d[t+11]+m*d[t+17])}let w=e*27+t;b!==-1/0&&(y[w]=1,m.copy(u).addScaledVector(c,o).addScaledVector(l,b+n),m.y+=s,m.sub(i),g.set([m.x,m.y,m.z],w*3),h.set(x,S,C).normalize(),_.set([h.x,h.y,h.z],w*3),v.set([r?1-t/tu:t/tu,e/tu],w*2))}let b=[];for(let e=0;e<tu;e++)for(let t=0;t<tu;t++){let n=e*27+t,r=n+1,i=n+27,a=i+1;y[n]&&y[r]&&y[i]&&y[a]&&b.push(n,r,a,n,a,i)}let S=new Le;return S.setAttribute(`position`,new Pe(g,3)),S.setAttribute(`normal`,new Pe(_,3)),S.setAttribute(`uv`,new Pe(v,2)),S.setIndex(b),S.computeBoundingSphere(),S}function iu(e,t,n){let r=-1/0;for(let i of e){let e=i.attributes.position;if(!e)continue;let a=i.index,o=a?a.count:e.count;for(let i=0;i+2<o;i+=3){let o=a?a.getX(i):i,s=a?a.getX(i+1):i+1,c=a?a.getX(i+2):i+2,l=e.getX(o),u=e.getY(o),d=e.getX(s),f=e.getY(s),p=e.getX(c),m=e.getY(c);if(t<l&&t<d&&t<p||t>l&&t>d&&t>p||n<u&&n<f&&n<m||n>u&&n>f&&n>m)continue;let h=(f-m)*(l-p)+(p-d)*(u-m);if(Math.abs(h)<1e-14)continue;let g=((f-m)*(t-p)+(p-d)*(n-m))/h,_=((m-u)*(t-p)+(l-p)*(n-m))/h,v=1-g-_;g<-1e-7||_<-1e-7||v<-1e-7||(r=Math.max(r,g*e.getZ(o)+_*e.getZ(s)+v*e.getZ(c)))}}return r===-1/0?0:r}var au=new WeakMap;function ou(e,t,n,r,i,a=Xl){let o=r.size*Nc.scale*t.height,{icx:s,icy:c,ia:l,...u}=dl(t),f=Vl(t),p=f&&Hl(f,t),{reach:m,A:h}=p??u,g=p??(t.style===`round`?Wl(t):{cx:s,cy:c,r:l}),_=r.x,v=[-1,1].map(e=>({x:e*_,y:r.y,yaw:r.yaw(e*_),b:o,reach:m})),y=r.lift??.004*r.R,b=[],x=v.map((r,o)=>{let s=i.add($l(t,a).clone()),c=Mc(s,m,h,o===1,t,g);b.push(c);let l=new we(i.add(ru(n,r,y,o===1,e.position)),s);return e.add(l),l}),S=ll(t.brow),C=S?new F:null,w=[];if(S&&C){C.position.copy(e.position);let{up:r,reach:s}=Jl(t,S),c=eu([`brow`,S.style,S.color,...d.map(e=>S[e]),t.width,t.height,t.tilt].join(`|`),a,()=>Yl(t,S,a));for(let[e,t]of v.entries()){let a={...t,y:t.y+r*o,reach:s};w.push(a);let l=new we(i.add(ru(n,a,y,e===1,C.position)),c);l.userData.span=2*o*s,C.add(l)}}let T={width:h,lids:b,radius:Math.max(r.R,2*_),places:v,lift:y,meshes:x,bag:i,brows:C,browPlaces:w};return au.set(e,T),Oc(e,e=>{for(let t of b)t.blink(e)}),C}function su(e){let t=au.get(e);if(!t)return;let n=t.meshes[0].geometry.attributes.position,r=t.radius;return{group:e,R:r,z:n.getZ((n.count-1)/2)-r*.7}}function cu(e,t,n){let r=e.children[t];r.userData.voice=n,lu(r,r.userData.lift??0,r.userData.slope??0)}function lu(e,t,n){let r=e.userData,i=((r.voice??0)+t)/r.span;if(i===r.offset&&n===r.slope)return;r.lift=t,r.slope=n,r.offset=i;let a=e.geometry.attributes.uv,o=e.userData.base??=a.array.slice();for(let e=0;e<a.count;e++)a.setY(e,o[2*e+1]-i-(o[2*e]-.5)*n);a.needsUpdate=!0}function uu(e){let t=au.get(e);if(!t)return;let{places:n,width:r,brows:i,lids:a}=t;return e=>{for(let t=0;t<2;t++)if(a[t].pose(e),i){let a=e.brow+e.ask*(t?1:-.28);lu(i.children[t],a*n[t].b,e.slope/r)}}}function du(e,t){let n=au.get(e);if(!n)return;let r=e.position.y-n.places[0].y;n.brows?.position.copy(e.position);let i=(i,a,o)=>{a.y+=r;let s=n.bag.add(ru(t,a,n.lift,o===1,e.position));i.geometry.dispose(),i.geometry=s,delete i.userData.base,delete i.userData.offset};n.meshes.forEach((e,t)=>i(e,n.places[t],t)),n.brows?.children.forEach((e,t)=>i(e,n.browPlaces[t],t))}var fu=[1.18,.95,1],pu=fu,mu=`#FF9DB8`,hu=`#3A2F40`,gu=.02,_u=.3;function vu({R:e,headY:t},n,r,i,a,o,s){let c=[],l=[],u=[],d=new x,f=(n,i)=>{let a=Math.sqrt(Math.max(0,1-(n/pu[0])**2-(i/pu[1])**2))*pu[2];d.set(n/pu[0]**2,i/pu[1]**2,a/pu[2]**2).normalize(),c.push(r*(n+d.x*s)*e,t+(i+d.y*s)*e,(a+d.z*s)*e),l.push(r*d.x,d.y,d.z)};f(i,a);for(let e=1;e<=10;e++)for(let t=0;t<44;t++){let n=t/44*Math.PI*2,r=o(n)*e/10;f(i+Math.cos(n)*r,a+Math.sin(n)*r)}let p=(e,t)=>1+(e-1)*44+t%44,m=(e,t,n)=>r>0?u.push(e,t,n):u.push(e,n,t);for(let e=0;e<44;e++){m(0,p(1,e),p(1,e+1));for(let t=1;t<10;t++)m(p(t,e),p(t+1,e),p(t+1,e+1)),m(p(t,e),p(t+1,e+1),p(t,e+1))}let h=new Le;return h.setAttribute(`position`,new Pe(new Float32Array(c),3)),h.setAttribute(`normal`,new Pe(new Float32Array(l),3)),h.setIndex(u),cs(h,n,{},!0)}var yu=(e,t,n,r=0)=>i=>{let a=i-n,o=t*(1+r*Math.cos(a));return 1/Math.hypot(Math.cos(a)/e,Math.sin(a)/o)};function bu(e,t,n=.62,r=.4){let i=new it(1,20,16),a=i.attributes.position;for(let e=0;e<a.count;e++){let t=(a.getY(e)+1)/2;a.setXYZ(e,a.getX(e)*(1-n*t**1.5),a.getY(e),a.getZ(e)*r*(1-.3*t))}return i.computeVertexNormals(),cs(i,e,t,!0)}function xu(e,t){let{R:n,headY:r,eyeX:i,eyeY:a}=t,o=(e,t,i)=>[n*e,r+n*t,n*i],s=i/n,c=a/n,l=[Z.sphere(n,e.fur,{at:o(0,0,0),scale:pu},40)],u=[];for(let r of[-1,1]){let i=[-.1,r*.3,-r*.52];l.push(bu(e.fur,{at:o(r*.83,.78,-.06),rot:i,scale:[.46*n,.5*n,.46*n]},.4)),u.push(bu(e.ear??e.dark,{at:o(r*.82,.76,.075),rot:i,scale:[.28*n,.32*n,.28*n]},.4,.3));for(let[t,i,a,s]of[[1,-.2,.25,1],[.93,-.46,.75,.9]])l.push(bu(e.light,{at:o(r*t,i,.16),rot:[0,r*.3,-r*(Math.PI/2+a)],scale:[.27*n*s,.4*n*s,.42*n*s]},.5));u.push(vu(t,e.light,r,s+.16,c+.08,yu(.6,.37,-.42,.1),.006)),u.push(vu(t,e.dark,r,s+.1,c-gu,yu(.43,_u,-.42,.18),.012)),u.push(vu(t,mu,r,.6,-.42,yu(.13,.075,0),.016))}for(let[t,r]of[[-.1,.5],[.08,-.25]])l.push(Z.sphere(.16*n,e.fur,{at:o(t,.9,.3),rot:[.7,0,r],scale:[.5,1.3,.6]}));return u.push(vu(t,e.light,1,0,-.5,yu(.62,.34,0),.008)),l.push(Z.sphere(.36*n,e.light,{at:o(0,-.36,.68),scale:[1.25,.72,.85]},28)),u.push(Z.sphere(.1*n,hu,{at:o(0,-.225,.965),scale:[1.35,.9,.8]},20)),u.push(Z.sphere(.026*n,`#B9A9C0`,{at:o(-.04,-.185,1.03),scale:[1.5,.6,.4]})),{main:l,plain:u,mouth:o(0,-.47,.962)}}function Su(e,t){let n=e.height,r=(e,t=new x)=>t.set(.04+.33*Math.sin(e*1.5),-.03+.37*e**1.6,-.07*(1-(1-e)**4)),i=new it(1,20,42),a=i.attributes.position,o=new x,s=new x,c=new x(0,0,1),l=new x;for(let e=0;e<a.count;e++){let i=a.getY(e),u=(i+1)/2;r(u,o),s.copy(r(Math.min(1,u+.02),l)).sub(r(Math.max(0,u-.02),l)).normalize(),l.crossVectors(s,c).normalize();let d=(.062+.036*u)*Math.max(1e-4,1-i*i)**-.15;a.setXYZ(e,t[0]+n*(o.x+l.x*a.getX(e)*d),t[1]+n*(o.y+l.y*a.getX(e)*d),t[2]+n*(o.z+a.getZ(e)*d))}i.computeVertexNormals();let u=i.toNonIndexed();i.dispose();let d=u.attributes.uv.array.slice(),f=cs(u,e.fur,{}),p=f.attributes.color,m=new J(e.dark);for(let e=0;e<p.count;e+=3){let t=(Math.floor(Math.min(d[e*2+1],d[e*2+3],d[e*2+5])*42+.01)+.5)/42;if(t>.14&&t<.27||t>.41&&t<.54||t>.68&&t<.81||t>.93)for(let t=0;t<3;t++)p.setXYZ(e+t,m.r,m.g,m.b)}return f}var Cu={R:.26,headY:.22,shoulder:[.124,.488,0],eyeX:.45,eyeY:.1,eyeSize:.22,radius:.172,tail:[0,.2,-.1]},wu=`#FF9DB8`,Tu=`#7A2745`,Eu=`#8FC9F5`,Du=`#6FB0E6`,Ou=(e,t,n)=>`#`+new J(e).lerp(new J(t),n).getHexString(),ku=e=>e.paws??Ou(e.fur,e.dark,.6);function Au(e){let t=e.length;return n=>{if(n<=e[0][0])return e[0][1];if(n>=e[t-1][0])return e[t-1][1];let r=0;for(;n>e[r+1][0];)r++;let[i,a]=e[r],[o,s]=e[r+1],[c,l]=e[Math.max(0,r-1)],[u,d]=e[Math.min(t-1,r+2)],f=o-i,p=r>0?(s-l)/(o-c):(s-a)/f,m=r+2<t?(d-a)/(u-i):(s-a)/f,h=(n-i)/f,g=h*h,_=g*h;return(2*_-3*g+1)*a+(_-2*g+h)*f*p+(-2*_+3*g)*s+(_-g)*f*m}}function ju(e,t){let n=e[0].length,r=[];for(let t of e)for(let e of t)r.push(e.x,e.y,e.z);let i=e=>e.reduce((e,t)=>e.add(t),new x).multiplyScalar(1/n),a=i(e[0]),o=i(e[e.length-1]),s=e.length*n;r.push(a.x,a.y,a.z,o.x,o.y,o.z);let c=[];for(let t=0;t+1<e.length;t++)for(let e=0;e<n;e++){let r=t*n+e,i=t*n+(e+1)%n,a=(t+1)*n+(e+1)%n,o=(t+1)*n+e;c.push(r,i,a,r,a,o)}let l=(e.length-1)*n;for(let e=0;e<n;e++)c.push(s,(e+1)%n,e),c.push(s+1,l+e,l+(e+1)%n);let u=0,d=new x,f=new x,p=new x;for(let e=0;e<c.length;e+=3)d.fromArray(r,c[e]*3),f.fromArray(r,c[e+1]*3),p.fromArray(r,c[e+2]*3),u+=d.dot(f.cross(p));if(u<0)for(let e=0;e<c.length;e+=3)[c[e+1],c[e+2]]=[c[e+2],c[e+1]];let m=new Le;m.setAttribute(`position`,new Pe(new Float32Array(r),3)),m.setIndex(c),m.computeVertexNormals();let h=m.attributes.normal,g=new Map,_=e=>`${Math.round(r[e*3]*2e4)},${Math.round(r[e*3+1]*2e4)},${Math.round(r[e*3+2]*2e4)}`,v=r.length/3;for(let e=0;e<v;e++){let t=_(e),n=g.get(t);n?n.add(d.fromBufferAttribute(h,e)):g.set(t,new x().fromBufferAttribute(h,e))}for(let e=0;e<v;e++)d.copy(g.get(_(e))).normalize(),h.setXYZ(e,d.x,d.y,d.z);let y=cs(m,`#FFFFFF`,{},!0),b=y.attributes.color,S=new J;for(let r=0;r<e.length;r++)for(let i=0;i<n;i++)S.set(t(e[r][i],r,i)),b.setXYZ(r*n+i,S.r,S.g,S.b);return S.set(t(a,0,0)),b.setXYZ(s,S.r,S.g,S.b),S.set(t(o,e.length-1,0)),b.setXYZ(s+1,S.r,S.g,S.b),y}function Mu(e,n,r,i,a,o,s=1){let c=[];for(let e=0;e<=r;e++)c.push(e/r);let l=-1;a.edge!==void 0&&!a.fade&&(l=Math.round(a.edge*r),c.splice(l,0,c[l])),a.tuck&&c.push(1);let u=a.upright?new x(0,0,1):new x(0,1,0),d=c.map((t,r)=>{let l=e(t),d=e(Math.min(1,t+.01)).sub(e(Math.max(0,t-.01))).normalize(),f=new x().crossVectors(d,u).normalize(),p=new x().crossVectors(f,d).normalize(),m=n(t)-(a.tuck&&r===c.length-1?a.tuck:0),h=[];for(let e=0;e<i;e++){let n=e/i*Math.PI*2,r=m*(o?o(t,n):1);h.push(new x().copy(l).addScaledVector(f,Math.cos(n)*r*s).addScaledVector(p,Math.sin(n)*r/s))}return h});if(a.fade&&a.edge!==void 0&&a.to){let e=new J(a.from),n=new J(a.to),r=new J;return ju(d,(i,o)=>r.copy(e).lerp(n,t(a.edge-a.fade,a.edge+a.fade,c[o])))}return ju(d,(e,t)=>l>=0&&t>l?a.to??a.from:a.from)}var Nu=(e,t)=>e>=t?1:Math.sqrt(Math.max(0,1-(1-e/t)**2)),Pu=[.088,.607],Fu=Au([[.088,.03],[.1,.112],[.13,.153],[.17,.174],[.22,.182],[.28,.178],[.34,.168],[.409,.156],[.478,.144],[.524,.134],[.558,.112],[.587,.08],[.607,.03]]),Iu=Au([[.088,.03],[.1,.098],[.13,.146],[.17,.162],[.22,.172],[.28,.173],[.34,.163],[.409,.15],[.478,.138],[.524,.12],[.558,.1],[.587,.072],[.607,.03]]),Lu=Au([[.088,.03],[.1,.094],[.13,.138],[.17,.162],[.22,.168],[.28,.16],[.34,.148],[.409,.136],[.478,.124],[.524,.112],[.558,.098],[.587,.074],[.607,.03]]);function Ru(e,t,n,r,i=0,a=new x){let o=Math.sin(r),s=Math.cos(r);return a.set(o*(Fu(n)+i)*t[0]*e,n*e,s*((s>0?Iu(n):Lu(n))+i)*t[2]*e)}var zu=Au([[.135,0],[.142,.04],[.16,.08],[.2,.108],[.27,.12],[.363,.11],[.455,.1],[.524,.1],[.593,.13]]);function Bu(e,t,n,r,i,a,o,s,c){let l=[],u=i===0;for(let e=0;e<=a;e++)l.push(u?n+(r-n)*(1-Math.cos(Math.PI*e/a))/2:n+(r-n)*e/a);let d=u?[]:[0,l.length+1];return u||(l.unshift(n),l.push(r)),ju(l.map((n,r)=>{let a=[],s=d.includes(r)?-.02:i+(c?c(n):0);for(let r=0;r<o;r++)a.push(Ru(e,t,n,r/o*Math.PI*2,s));return a}),(e,t,n)=>s(e,l[t],n/o*Math.PI*2))}function Vu(e,n,r,i){let a=e.height,o=Au([[0,.058],[.004,.078],[.012,.09],[.026,.094],[.04,.09],[.054,.08],[.07,.071],[.12,.07],[.17,.07],[.2,.06]]),s=Au([[0,.082],[.004,.106],[.012,.12],[.026,.126],[.04,.116],[.054,.096],[.07,.077],[.12,.07],[.17,.07],[.2,.06]]),c=Au([[0,.038],[.004,.052],[.012,.06],[.026,.063],[.04,.064],[.054,.066],[.07,.067],[.12,.068],[.17,.068],[.2,.06]]),l=[0,.004,.008,.012,.019,.026,.033,.04,.047,.054,.062,.07,.085,.1,.12,.145,.17,.2],u=n*.22,d=(e,n)=>1+.15*t(.062,.03,e)*t(1.3,.85,Math.abs(Math.atan2(Math.sin(n),Math.cos(n))))*(Math.cos(n*5.4)-.25),f=l.map(e=>{let t=[];for(let n=0;n<60;n++){let l=n/60*Math.PI*2,f=Math.cos(l),p=Math.sin(l)*o(e)*i,m=f*(f>0?s(e)*d(e,l):c(e))*i;t.push(new x((r+p*Math.cos(u)+m*Math.sin(u))*a,e*a,(-p*Math.sin(u)+m*Math.cos(u)+.004)*a))}return t}),p=new J(ku(e)),m=new J(e.fur),h=new J;return ju(f,e=>h.copy(p).lerp(m,t(.028,.105,e.y/a)))}var Hu=e=>.088*(1+(e-1)*.7);function Uu(e,t,n,r,i){let a=.215,o=.06,s=.008,c=[Math.max(.9*(Fu(a)+s),(r+.071*i+.014)/t[0]),Math.max(.7*(Iu(a)+s),(.077*i+.03)/t[2]),Math.max(.8*(Lu(a)+s),(.067*i+.02)/t[2])],l=(n,r)=>{let i=Math.sin(r),o=Math.cos(r),l=Math.max(n,a),u=n>=a?0:((a-n)/.155)**1.4,d=Fu(l)+s+(c[0]-Fu(a)-s)*u,f=(o>0?Iu(l):Lu(l))+s+(c[o>0?1:2]-(o>0?Iu(a):Lu(a))-s)*u;return new x(i*d*t[0]*e,n*e,o*f*t[2]*e)},u=Ou(n.color,`#FFFFFF`,.6),d=[[.3,.196,n.color],[.196,.189,u],[.189,.172,n.color],[.172,.165,u],[.165,.121,n.color],[.121,.114,`#FFE7A8`],[.114,o,n.band]],f=[],p=[],m=(e,t,n=1)=>{let r=[];for(let t=0;t<72;t++){let i=l(e,t/72*Math.PI*2);r.push(i.set(i.x*n,i.y,i.z*n))}f.push(r),p.push(t)};m(d[0][0],n.color,.9);for(let[e,t,n]of d){let r=Math.max(1,Math.round((e-t)/.007));for(let i=0;i<=r;i++)m(e+(t-e)*i/r,n)}return m(o,n.band,.86),ju(f,(e,t)=>p[t])}function Wu(e,n){let r=e.height,i=e.chub??1,a=new J(e.fur),o=new J(e.light),s=new J,c=[],l=[];c.push(Bu(r,n,Pu[1],Pu[0],0,42,80,(i,c)=>{if(e.outfit?.shorts&&c<.135)return e.outfit.shorts;let l=(zu(c+.004)-zu(c-.004))/.008,u=i.z>0?t(-.009,.009,(zu(c)-Math.abs(i.x)/(r*n[0]))/Math.hypot(1,l)):0;return s.copy(a).lerp(o,u)}));let u=1+(i-1)*.6;for(let t of[-1,1]){let n=oc(t,c);c.push(Vu(e,t,t*Hu(i),u)),n()}let d=e.outfit;if(d){let e=.011,a=d.kind===`dress`?.125:d.kind===`shirt`?.215:d.skirt?.272:.248,o=e=>d.kind===`dress`?.075*t(.34,.125,e):.004*t(a+.06,a,e);c.push(Bu(r,n,.584,a,e,20,64,()=>d.color,o));let s=(t,i=0,a=.004)=>{let s=(Iu(t)+e+o(t))*Math.sqrt(Math.max(0,1-(i/(Fu(t)+e))**2));return[i*n[0]*r,t*r,(s+a)*n[2]*r]};if(d.shorts){c.push(Bu(r,n,.275,.118,.007,16,64,()=>d.shorts));let e=Ou(d.shorts,`#1E1830`,.16);for(let t of[-1,1]){let n=oc(t,c);c.push(Mu(e=>new x(t*(Hu(i)+.004)*r,(.215-.127*e)*r,.016*r),e=>(.089+.009*e)*u*r,12,40,{from:d.shorts,to:e,edge:.84,tuck:.022*r,upright:!0},void 0,.9)),n()}}d.skirt&&c.push(Uu(r,n,d.skirt,Hu(i),u));let f=d.lace??(d.kind===`blouse`?`#FFFFFF`:null);if(d.kind===`polo`||d.kind===`shirt`&&d.print){for(let e of[-1,1])c.push(Z.rbox(.085*r,.014*r,.062*r,.006*r,d.color,{at:[e*.05*r,.566*r,.108*r*n[2]],rot:[.62,0,e*-.42]}));l.push(...(d.kind===`polo`?[.51,.455]:[.48,.4,.32]).map(e=>Z.sphere(.009*r,`#FFFFFF`,{at:s(e),scale:[1,1,.5]},12)))}else d.kind===`shirt`?l.push(...[.51,.435,.36,.285].map(e=>Z.sphere(.011*r,`#E8B85C`,{at:s(e),scale:[1,1,.5]},12))):f&&(c.push(Z.torus(.118*r,.014*r,f,{at:[0,.572*r,.004*r],rot:[Math.PI/2-.12,0,0],scale:[n[0],n[2],1]})),l.push(...[.5,.43].map(e=>Z.sphere(.009*r,d.lace??`#FFE7A8`,{at:s(e),scale:[1,1,.5]},12))),d.lace&&c.push(Z.torus((Fu(a)+e+.004)*r,.007*r,d.lace,{at:[0,a*r,.011*r*n[2]],rot:[Math.PI/2,0,0],scale:[n[0],n[2]*((Iu(a)+Lu(a))/(2*Fu(a))),1]})))}return{outlined:c,plain:l}}function Gu(e,t){let n=e.height,r=new ze([new x(-t*.006,.016,0),new x(t*.036,-.07,.002),new x(t*.074,-.14,.012),new x(t*.094,-.21,.03)].map(e=>e.multiplyScalar(n))),i=e=>r.getPoint(e),a=Au([[0,.054],[.3,.051],[.62,.046],[.8,.056],[.9,.056],[1,.05]]),o=e=>a(e)*n*Nu(e,.1)*Nu(1-e,.13),s=t>0?Math.PI*.3:Math.PI*.7,c=[Mu(i,o,24,36,{from:e.fur,to:ku(e),edge:.66,fade:.1,upright:!0},(e,t)=>{let n=Math.atan2(Math.sin(t-s),Math.cos(t-s));return 1+.3*Math.exp(-((n/.5)**2)-((e-.8)/.075)**2)})],l=e.outfit;if(l){let e=l.kind===`shirt`?.5:.4,t=.064*n,r=i(.2).normalize(),o=i(e),s=o.length();c.push(Mu(e=>{let n=(s+t)*e-t;return n<=0?r.clone().multiplyScalar(n):r.clone().multiplyScalar(n).lerp(o.clone().multiplyScalar(n/s),n/s)},r=>{let i=(s+t)*r-t;return i<0?Math.sqrt(Math.max(0,t**2-i*i)):t+((a(e)+.012)*n-t)*(i/s)},18,36,{from:l.color,tuck:.018*n,upright:!0})),l.lace&&c.push(Mu(t=>i(e*(.94+.06*t)),()=>(a(e)+.016)*n,2,36,{from:l.lace,upright:!0}))}return c}function Ku(e,t){let n=e.height,[r,i,a]=Cu.tail,o=new ze([[r,i,a],[-.015,.158,-.235],[-.065,.12,-.36],[-.14,.098,-.47],[-.225,.092,-.565],[-.31,.104,-.645],[-.385,.135,-.705]].map(([e,r,i])=>new x(e*n,r*n,i*n*t[2]))),s=Au([[0,.086],[.25,.079],[.5,.063],[.75,.043],[1,.02]]);return Mu(e=>o.getPoint(e),e=>s(e)*n*Nu(1-e,.045)*Nu(e,.05),34,36,{from:e.fur},void 0,1.07)}function qu(e,t){let n=n=>{let r=((e-n)/.29)**2+((t+.32)/.24)**2;return Math.exp(-(r**1.5))};return .244*(n(.222)+n(-.222))}var Ju=e=>1.07-.07*e,Yu=e=>.956-.036*e,Xu=-1.3,Zu=Au([[-1.3,.6],[-1.08,.6],[-1,.595],[-.92,.6],[-.82,.68],[-.72,.825],[-.6,.93],[-.45,1.01],[-.3,1.056],[-.15,1.074],[0,1.07],[.15,1.053]]),Qu=Au([[-1.3,.55],[-1.08,.55],[-1,.545],[-.92,.545],[-.82,.575],[-.7,.71],[-.57,.865],[-.4,.94],[-.2,.972],[0,.956],[.15,.93]]),$u=Au([[-1.3,.43],[-1.08,.45],[-1,.465],[-.92,.49],[-.82,.52],[-.7,.63],[-.57,.78],[-.4,.89],[-.2,.925],[0,.92],[.15,.91]]),ed=.4,td=-Cu.headY/Cu.R,nd=td-ed;function rd(e,n){let r=Math.sqrt(Math.max(0,ed**2-Math.min(0,n-td)**2)),i=t(-.72,-1,n),a=Math.hypot(e.x,e.z),o=1+(Math.min(1,r/a)-1)*i;return e.x*=o,e.z*=o,e}function id(e,t,n=new x){let r=Math.cos(e),i=Math.sin(e),a=i*Math.cos(t);return n.set(i*Math.sin(t)*Ju(r),r*(1-.04*r*r),a*(a>0?Yu(r):.92)-.02),a>0&&(n.z+=qu(n.x,n.y)),n}function ad(e,n,r,i=new x){let a=Math.sin(n),o=Math.cos(n),s=t(-.9,-1.2,e);return i.set(a*Zu(e)*(1+(r[0]-1)*s),e,o*(o>0?Qu(e):$u(e))*(1+(r[2]-1)*s)-.02),o>0&&(i.z+=qu(i.x,e)),i}function od(e,t){if(t<0){let n=Math.max(-1,Math.min(1,e/Zu(t)));return Math.sqrt(1-n*n)*Qu(t)-.02+qu(e,t)}let n=t;for(let e=0;e<3;e++)n=Math.min(.999,t/(1-.04*n*n));let r=Math.sqrt(1-n*n),i=Math.max(-1,Math.min(1,e/(r*Ju(n))));return r*Math.sqrt(1-i*i)*Yu(n)-.02+qu(e,t)}var sd=Au([[0,-.17],[.1,-.13],[.2,-.075],[.3,-.1],[.42,-.2],[.6,-.16],[.85,.06],[1.1,.035],[1.3,-.18],[1.45,-.5],[1.55,-.9],[1.65,-2.6]]);function cd(e,n,r,i=!0){let{R:a,headY:o}=n,s=(e,t,n)=>[a*e,o+a*t,a*n],c=(e,t,n=0)=>s(e,t,od(e,t)+n),l=new J(e.fur),u=new J(e.light),d=new J(wu),f=new J,p=[],m=e=>{let t=[];for(let n=0;n<120;n++)t.push(e(n/120*Math.PI*2));p.push(t)};for(let e=1;e<=24;e++)m(t=>id(Math.PI/2*(e/24),t));for(let t=1;t<=46;t++)e.outfit?m(e=>rd(ad(nd*t/46,e,r),nd*t/46)):m(e=>ad(Xu*t/46,e,r));let h=ju(p,n=>{let r=Math.atan2(Math.abs(n.x),n.z+.12),i=(sd(r+.02)-sd(r-.02))/.04/.9,a=(1.5-.86*t(-.6,-1.04,n.y)-Math.atan2(Math.abs(n.x),n.z+.02))*.6,o=t(-.115,.115,Math.min((sd(r)-n.y)/Math.hypot(1,i),a));return f.copy(l).lerp(u,o),e.blush!==!1&&n.z>0&&f.lerp(d,.3*o*Math.exp(-(((Math.abs(n.x)-.63)/.15)**2)-((n.y+.34)/.1)**2)),f});h.scale(a,a,a).translate(0,o,0);let g=[h],_=[],v=e.ear??Ou(e.fur,e.dark,.45);for(let t of[-1,1]){let n=[0,t*.5,-t*.2];g.push(Q(e.fur,28,e=>e.set(e.x*.17,e.y*.175,e.z*.085),{at:s(t*1.01,.25,-.04),rot:n,scale:[a,a,a]})),_.push(Q(v,20,e=>e.set(e.x*.1,e.y*.108,e.z*.04),{at:s(t*1.03,.25,.035),rot:n,scale:[a,a,a]}));for(let e of[0,1]){let n=-.29-e*.085,r=od(.34,n);_.push(Mu(i=>new x(...s(t*(.34+(.91-e*.08)*i),n+(.09-e*.115)*i-.18*i*i,r-.008-.31*i*i)),e=>a*(.009-.006*e),12,5,{from:`#FFFFFF`}))}for(let[n,r]of[[.21,-.32],[.32,-.345],[.255,-.39]])_.push(Z.sphere(.017*a,Ou(e.light,e.fur,.5),{at:c(t*n,r,-.006),scale:[1,1,.5]},10))}if(i)for(let[t,n,r,i]of[[.02,.05,1,-.5],[-.09,-.03,.66,.4]])g.push(Q(e.fur,24,e=>{let t=(e.y+1)/2,n=1-.7*t**1.3;e.set(e.x*.17*n+.07*t*t,t*.13,e.z*.2*n-.17*t*t)},{at:s(t,.915,n),rot:[0,i,0],scale:[a*r,a*r,a*r]}));let y=-.195,b=od(0,y);g.push(Q(e.dark,32,e=>e.set(e.x*.219*(1+.15*e.y-.42*e.y**2),e.y*.176,e.z*.155),{at:s(0,y,b-.014),rot:[.2,0,0],scale:[a,a,a]})),_.push(Z.sphere(.04*a,Ou(e.dark,`#FFFFFF`,.32),{at:s(-.05,-.133,b+.13),rot:[.55,0,.2],scale:[1.6,.6,.4]},12));let S=-.45,C=c(0,S,.004),w=Ou(e.dark,Tu,.35),T=(e,t)=>new x(...c(e,t,.006)).sub(new x(...C)),E=e=>new ze(e.map(([e,t])=>T(e,t))),D=[cs(new dt(E([[0,-.265],[0,-.32],[0,-.36],[0,-.405],[0,S]]),6,.013*a,6,!1),w,{},!0)];for(let e of[-1,1])D.push(cs(new dt(E([[0,S],[e*.07,-.49],[e*.15,-.485],[e*.215,-.438]]),14,.013*a,6,!1),w,{},!0),Z.sphere(.013*a,w,{at:T(e*.215,-.438).toArray()},8));return{outlined:g,plain:_,mouth:C,smile:D}}var ld=new x(0,.1,-.02),ud=(e,t,n,r)=>id(t*n,r).sub(ld).multiplyScalar(e).add(ld);function dd(e,t,n,r,i){let a=[];for(let e=1;e<=19;e++){let r=[];for(let i=0;i<80;i++){let a=i/80*Math.PI*2;r.push(ud(e>18?.97:t,n(a),Math.min(e,18)/18,a))}a.push(r)}return ju(a,(e,t)=>i&&t>=15?i:r).scale(e.R,e.R,e.R).translate(0,e.headY,0)}function fd(e,t,n,r,i,a,o){let s=[],c=([e,i])=>ud(t,n(r+e),1-i,r+e),l=e=>s.push(e.x,e.y,e.z),u=i.length,d=(e,t)=>c([a[0]+(i[t%u][0]-a[0])*e/6,a[1]+(i[t%u][1]-a[1])*e/6]);for(let e=0;e<u;e++)for(let t=0;t<6;t++){let n=d(t,e),r=d(t+1,e),i=d(t+1,e+1),a=d(t,e+1),o=new x().subVectors(r,n).cross(new x().subVectors(i,n)).dot(new x().subVectors(n,ld))>=0;for(let e of o?[n,r,i,n,i,a]:[n,i,r,n,a,i])l(e)}let f=new Le;f.setAttribute(`position`,new Pe(new Float32Array(s),3));let p=new Float32Array(s.length),m=new x;for(let e=0;e<s.length;e+=3)m.set(s[e],s[e+1],s[e+2]).sub(ld).normalize(),p.set([m.x,m.y,m.z],e);return f.setAttribute(`normal`,new Pe(p,3)),cs(f,o,{}).scale(e.R,e.R,e.R).translate(0,e.headY,0)}function pd(e,t){let{R:n,headY:r}=t,i=1.075,a=e=>.963+.405*(1-Math.cos(e))/2,o=[dd(t,i,a,Eu,Du)],s=[];for(let e=0;e<=28;e++)s.push([.36*Math.cos(Math.PI*e/28),.115+.19*Math.sin(Math.PI*e/28)]);for(let e=1;e<8;e++)s.push([-.36+.72*e/8,.115]);let c=[fd(t,i*1.004,a,Math.PI,s,[0,.19],e.fur)],l=id(.02,0);o.push(Z.sphere(.075*n,Du,{at:[0,r+(.1+(l.y-.1)*i+.02)*n,-.02*n],scale:[1,.55,1]},20));let u=[];for(let e=0;e<=48;e++){let t=Math.PI*(e/48-.5),n=.87*Math.sin(t),r=ud(i,a(n),.98,n),o=[];for(let e=0;e<24;e++){let n=Math.PI*e/12,i=(1+Math.cos(n))/2,a=Math.cos(t)*i;o.push(new x(r.x*(1+.15*a),r.y-(.115+.16*Math.sin(t)**2)*a+.047*Math.sin(n)*Math.cos(t),r.z-.05+.55*a))}u.push(o)}return o.push(ju(u,()=>`#569BDB`).scale(n,n,n).translate(0,r,0)),{outlined:o,plain:c}}var md={k:1.085,front:.77,back:1.08,brim:.52,thick:.05,ribbon:.16};function hd(e,n,r,i){let{k:a,front:o,back:s,brim:c,thick:l,ribbon:u}=md,d=e=>o+(s-o)*(1-Math.cos(e))/2,f=e=>e/96*Math.PI*2,p=[];for(let e=1;e<=22;e++)p.push([e/22,0]);let m=p.length;for(let e=0;e<=6;e++)p.push([1,e/6]);let h=p.map(([e,t])=>{let n=[];for(let r=0;r<96;r++){let i=d(f(r));n.push(ud(a,i,((i-u)*e+u*t)/i,f(r)))}return n});h.push(h[h.length-1].map(e=>new x(e.x*.9,e.y-.015,e.z*.9)));let g=[ju(h,(e,t)=>t>=m&&t<p.length?r:n)],_=[];for(let e=0;e<96;e++)_.push(ud(a,d(f(e)),1,f(e)));let v=_.reduce((e,t)=>e.add(t),new x).multiplyScalar(1/96),y=new x().subVectors(_[0],_[48]),b=new x(0,y.z,-y.y).normalize(),S=_.map(e=>{let t=new x().subVectors(e,v),n=t.dot(b);return t.addScaledVector(b,-n),{out:t.clone().normalize(),r:t.length(),h:n}}),C=e=>-.2*e+.12*e**4,w=[];w.push([-.1,0]);for(let e=0;e<=14;e++)w.push([e/14,0]);for(let e=1;e<8;e++){let t=Math.PI*e/8;w.push([1+Math.sin(t)*l/2/c,-(1-Math.cos(t))*l/2])}for(let e=14;e>=0;e--)w.push([e/14,-l]);w.push([-.25,-l]);let T=w.map(([e,n])=>S.map(r=>new x().copy(v).addScaledVector(r.out,r.r+c*e).addScaledVector(b,r.h*(1-t(0,.45,e))+C(Math.max(0,e))+n)));g.push(ju(T,()=>n));let E=[],D=.72,O=ud(a*1.012,d(D),.88,D),k=new x().subVectors(ud(a,d(D),.87,D),ud(.6,d(D),.87,D)).normalize(),A=new x().crossVectors(new x(0,1,0),k).normalize(),j=new x().crossVectors(k,A),M=new _t().makeBasis(A,j,k).setPosition(O);if(i){for(let e of[-1,1]){let t=Q(r,24,t=>{let n=(t.x+1)/2;t.set(e*(.02+.27*n),t.y*.15*(.4+.8*n),t.z*.07*(.6+.5*n)+.035)});g.push(t.rotateZ(e*.28).applyMatrix4(M))}g.push(Q(r,24,e=>e.set(e.x*.075,e.y*.088,e.z*.07+.045)).applyMatrix4(M))}else{for(let e=0;e<5;e++){let t=e/5*Math.PI*2+Math.PI/2;g.push(Q(`#FFFFFF`,20,e=>e.set(e.x*.075+Math.cos(t)*.085,e.y*.075+Math.sin(t)*.085,e.z*.03+.012)).applyMatrix4(M))}E.push(Q(`#FFC83D`,20,e=>e.set(e.x*.058,e.y*.058,e.z*.035+.03)).applyMatrix4(M))}for(let t of[...g,...E])t.scale(e.R,e.R,e.R).translate(0,e.headY,0);return{outlined:g,plain:E}}function gd(e,t,n=new x){return e<=Math.PI/2?id(e,t,n):ad(Math.PI/2-e,t,[1,1,1],n)}var _d=Au([[0,.7],[.14,.76],[.5,.92],[.9,1.05],[1.2,1.14],[1.42,1.11],[1.6,1.07],[1.8,1.13],[2,1.36],[2.3,1.66],[2.7,1.82],[Math.PI,1.86]]),vd=.52,yd=new x(0,Math.cos(vd),-Math.sin(vd)),bd=new x(0,Math.sin(vd),Math.cos(vd));function xd(e,n){let{R:r,headY:i}=e,a=new J(Ou(n,`#B5A3CC`,.32)),o=new J(n),s=new x,c=e=>{s.copy(e).sub(ld).normalize();let n=Math.acos(Math.max(-1,Math.min(1,s.dot(yd)))),r=Math.atan2(s.x,s.dot(bd));return(.4*Math.cos(6*r+Math.PI)+.35*Math.cos(11*r+1.3)+.25*Math.cos(17*r+.5)-(s.z>0?1.1*Math.exp(-((r/.07)**2)):0))*t(.3,.75,n)},l=[],u=[];for(let e=1;e<=35;e++){let n=[],r=[],i=Math.min(e,34)/34;for(let a=0;a<150;a++){let o=a/150*Math.PI*2,s=gd(_d(Math.abs(Math.atan2(Math.sin(o),Math.cos(o))))*i,o),l=c(s),u=e>34?.992:1.014+.034*t(1,.55,i)+.008*l*t(1,.85,i);n.push(s.sub(ld).multiplyScalar(u).add(ld)),r.push(l)}l.push(n),u.push(r)}let d=new J,f=ju(l,(e,n,r)=>d.copy(a).lerp(o,t(-1,0,u[n][r]))).scale(r,r,r).translate(0,i,0),p=new x(0,.1,-.02).addScaledVector(yd,.99),m=Q(n,36,e=>{let t=Math.atan2(e.x,e.z),n=Math.acos(Math.max(-1,Math.min(1,e.y)));e.multiplyScalar(1+.024*Math.sin(n)*Math.cos(2*t+6*n)),e.y*=.96},{at:[p.x*r,i+p.y*r,p.z*r],rot:[-.52,0,0],scale:[.35*r,.35*r,.35*r]}),h=1.2,g=new x(-Math.sin(h),Math.cos(h),0),_=p.clone().addScaledVector(yd,.08),v=_.clone().addScaledVector(g,.5);return{outlined:[f,m,Z.capsule(.032*r,.86*r,`#FF6FAE`,{at:[_.x*r,i+_.y*r,_.z*r],rot:[0,0,h]})],plain:[Z.sphere(.085*r,`#FF9CC8`,{at:[v.x*r,i+v.y*r,v.z*r]},20)]}}function Sd(e,t,n,r){let{R:i,headY:a}=e,o=.25,s=.021,c=e=>e.scale(i,i,i).translate(0,a,0),l=[],u=Math.atan((od(n-.05,r)-od(n+.05,r))/.1)*.8,d=od(n,r)+.05;for(let e of[-1,1]){let i=Array.from({length:56},(t,i)=>{let a=i/56*Math.PI*2,c=o*Math.cos(a),l=n+c*Math.cos(u),f=r+o*Math.sin(a);return new x(e*l,f,Math.max(d-c*Math.sin(u),od(l,f)+s*1.3))});l.push(c(cs(new dt(new ze(i,!0),72,s,10,!0),t,{},!0)));let a=new x(e*(n+o*Math.cos(u)),r+.02,d-o*Math.sin(u)),f=Math.atan2(Math.abs(a.x),a.z),p=[a];for(let t=1;t<=5;t++){let n=t/5,i=id(Math.acos(r+.02+.05*n),e*(f+(1.5-f)*n));p.push(i.set(i.x*1.02,i.y,(i.z+.02)*1.02-.02))}l.push(c(cs(new dt(new ze(p),20,s*.8,8,!1),t,{},!0)))}let f=n-o*Math.cos(u),p=new ze([-1,0,1].map(e=>new x(e*f,r+.04+(e?0:.035),e?d+o*Math.sin(u):od(0,r+.07)+.06)));return l.push(c(cs(new dt(p,12,s*.9,8,!1),t,{},!0))),l}function Cd(e,t,n){e.tail&&e.tail.rotation.set(.6*t,Math.sin(n*2.1)*.09*(1-.6*t),0),t<.01||(e.armL.rotation.set(-1.2*t,0,.3*t),e.armR.rotation.z<.3&&e.armR.rotation.set(-1.2*t,0,-.3*t))}var wd=.43;function Td(e,t){return cs(new st(t.map(([e,t])=>new U(e,t)),40),e,{},!0)}var Ed=[[.132,.245],[.157,.24],[.164,.24],[.167,.243],[.169,.257],[.167,.261],[.166,.29],[.165,.35],[.16,.413],[.151,.453],[.135,.493],[.105,.528],[.068,.551],[0,.566]];function Dd(e){let t=Ed.findIndex((t,n)=>n>4&&t[1]>=e),[[n,r],[i,a]]=[Ed[t-1],Ed[t]];return n+(i-n)*(e-r)/(a-r)}function Od(e,t,n){return Td(e,Ed).scale(t*n[0],t,t*n[2])}function kd(e,t,n){return Td(e,[[.051,-.088],[.068,-.093],[.072,-.092],[.074,-.088],[.074,-.078],[.072,-.075],[.073,-.045],[.073,0],[.071,.017],[.065,.033],[.054,.049],[.035,.063],[.019,.07],[0,.073]]).rotateX(-.09).translate(0,0,.002).rotateZ(n*wd).scale(t,t,t)}var{smoothstep:Ad}=Se,jd=e=>Math.exp(-e*e);function Md(e,[t,n,r],i,a){let o=new x(1,0,0),s=Math.round(e*.7),c=Math.round(s*t/Math.PI),l=[];for(let u=1;u<s;u++){let d=[];for(let i=0;i<e;i++){let l=2*Math.PI*i/e,f=Math.cos(l),p=Math.sin(l),m=1/Math.hypot(f/t,p/n),h=u<=c?m*u/c:m+(Math.PI-m)*(u-c)/(s-c),g=Math.sin(h),_=new x(g*f,g*p,Math.cos(h)).applyAxisAngle(o,r);a(_),d.push(_)}l.push(d),u===c&&Array.isArray(i)&&l.push(d)}return ju(l,(e,t)=>Array.isArray(i)?i[t<c?0:1]:i(e,t+1-c))}var Nd=e=>1+.3*e*e+.095*jd((e+.58)/.41)+.24*jd((e+1)/.34),Pd=e=>.945+.29*e*e+.11*jd((e+.52)/.45),Fd=(e,t)=>.34*jd(e/.8)*jd((t+.475)/.422);function Id(e,t){let n=Math.sqrt(Math.max(0,1-(t/.96)**2-(e/Nd(t))**2));return n*Pd(t)+Fd(e,t)*Ad(n,0,.55)}function Ld(e,t){let n=e.height,r=.228*n,i=.91*r;return{H:n,R:r,headY:i,shoulder:[.136*n*(e.chub??1),.443*n,0],eyeX:.48*r*t.spacing,eyeY:(t.y+.045)*r,eyeSize:.2*r,lift:0,on:(e,t,n=0)=>[e,i+t,Id(e/r,t/r)*r+n],turnTo:e=>[0,Math.asin(Se.clamp(e/r,-1,1)),0]}}function Rd(e,t){let n=new Ce(new x(.62,.47,.1),new x(1.32,.34,.1),new x(1.56,.79,.03),new x(.985,1.215,0)),r=new x,i=new x;return Q(e.calfCoat?.horns??`#F3DEC1`,44,e=>{let a=Math.acos(-e.y)/Math.PI;n.getPoint(a,r),n.getTangent(a,i);let o=a>.13&&a<.84?Math.max(0,Math.cos(16*Math.PI*(a-.2)))**3:0,s=(.238*(1-a)**.84+.031)*(1-.057*o)/Math.max(.1,Math.hypot(e.x,e.z));e.set(t*r.x+s*e.x*i.y,r.y-t*s*e.x*i.x,r.z+s*e.z)})}function zd(e,t){let n=e.calfCoat?.patch??e.fur;return Md(32,[.95,.95,.245],[e.ear??e.light,n],e=>{let n=(1+t*e.x)/2,r=-.05+(.061*Math.sin(Math.PI*n)-.093*n**3)+.275*e.y*(1.18-.54*n)-.07*jd((n-.55)/.26)*Math.max(0,-e.y),i=.06+.18*n+.153*e.z-.151*Math.max(e.z,0)**3+.06*e.y;e.set(t*(.78+.735*n),r,i)})}function Bd(e,t,n,r,i,a){let o=new Ce(new x(...n),new x(...r),new x(...i),new x(...a)),s=new x,c=new x,l=new x,u=new x;return Q(e.calfCoat?.tuft??e.dark,22,e=>{let n=(1+e.z)/2;o.getPoint(n,s),o.getTangent(n,c),l.crossVectors(s,c).normalize(),u.crossVectors(c,l);let r=Math.cos(11*Math.atan2(e.y,e.x)),i=t*(1.26-.59*n)*(1+.06*r),{x:a,y:d}=e;e.copy(s).addScaledVector(l,i*a).addScaledVector(u,.76*i*d)})}function Vd(e){return[Q(e.ear??`#FFA6A6`,40,e=>{let t=.375*e.x*(1-.08*e.y+.12*e.y**2),n=-.255+.249*e.y+.049*jd((Math.abs(t)-.2)/.14)*Math.max(e.y,0),r=(Math.abs(t)-.19-.24*(n+.16))/.048,i=jd(Math.hypot(r,(n+.16)/.059))*Ad(e.z,0,.4);e.set(t,n,1.235+.27*e.z-.036*i)}),...[-1,1].map(e=>Z.sphere(1,`#442330`,{at:[e*.19,-.16,1.4320000000000002],scale:[.042,.052,.014],rot:[-.3,e*.46,-e*.31]},20))]}var Hd=.76;function Ud(e,{R:t,headY:n},r=!1){let i=new J(e.fur),a=new J(e.light),o=new J(`#FF8495`),s=e.calfCoat?.patch&&new J(e.calfCoat.patch),c=new J,l=[Md(80,[.82,.44,.54],({x:t,y:n,z:r},l)=>{if(c.copy(a).lerp(i,Ad(l,-7,3)),s){let e=Math.hypot((t+.69-.14*n)/.47,(n-.29)/.55,(r-.68)/.8);c.lerp(s,1-Ad(e,.84,1.09))}if(e.blush!==!1&&r>0){let e=jd((Math.abs(t)-.64)/.225)*jd((n+.31)/.17);c.lerp(o,e*.76)}return c},e=>{e.y*=.96,e.x*=Nd(e.y),e.z=e.z*Pd(e.y)+Fd(e.x,e.y)*Ad(e.z,0,.55)}),...Vd(e)];for(let t of[-1,1])l.push(zd(e,t),Rd(e,t));!e.hairdo&&!r&&l.push(Bd(e,.176,[0,.91,-.06],[-.25,1.08,.2],[-.42,.73,.38],[-.63,.82,.35]),Bd(e,.173,[0,.94,0],[.34,1.08,.19],[.63,.81,.35],[.52,.69,.49]),Bd(e,.185,[-.07,.96,.09],[-.34,1.04,.43],[-.36,.66,.68],[-.056,.76,.66]),Bd(e,.196,[-.13,.96,.12],[.17,1.13,.39],[.23,.64,.67],[.54,.775,.46]),Bd(e,.177,[-.11,.97,.21],[-.11,1.05,.64],[.07,.41,.92],[.406,.756,.585]));for(let e of l)e.scale(t,t,t).translate(0,n,0);let u=e.open?-.544:-.523,d=Id(0,u),f=[0,n+t*u,t*d];if(e.smile)return{head:l,mouth:f,smile:[]};if(e.open)return{head:l,mouth:f,smile:[Q(`#581C2B`,40,e=>{let t=.327*e.x,n=u+.151*e.y+.134*e.x**2;e.set(t,n-u,Id(t,n)-d+.042*e.z)}),Q(`#F7788A`,32,e=>{let t=.17*e.x,n=u-.082+.061*e.y+.026*e.x**2;e.set(t,n-u,Id(t,n)-d+.063*e.z)})].map(e=>e.rotateX(-.76).scale(t,t,t))};let p=Array.from({length:25},(e,t)=>{let n=(t-12)/12,r=.389*n,i=u+.08*n*n+.043*n**6;return new x(r,i-u,Id(r,i)-d+.005)}),m=`#66312D`,h=[cs(new dt(new ze(p),24,.009,8),m,{},!0)];for(let e of[0,24])h.push(Z.sphere(.009,m,{at:p[e].toArray()},8));for(let e of h)e.scale(t,t,t);return{head:l,mouth:f,smile:h}}function Wd(e,t){let{height:n,fur:r,dark:i}=e,a=Q(r,34,e=>{let t=.153*(1-.16*e.y+.14*e.y*e.y);e.set(t*e.x,.344+.212*e.y,t*e.z)}).scale(...t).scale(n,n,n),o=[0,.244,-.116*t[2]],s=new ze([new x(...o),new x(-.08,.19,-.174*t[2]),new x(-.162,.17,-.23*t[2]),new x(-.223,.193,-.262*t[2]),new x(-.247,.255,-.273*t[2])]),c=[cs(new dt(s,20,.009,10),r,{},!0)],l=s.getPoint(1);for(let t of[-1,0,1])c.push(Q(e.calfCoat?.patch??e.calfCoat?.tuft??i,16,e=>{let n=(1+e.y)/2,r=(t?.024:.036)*(1.38-n);e.set(r*e.x-.028*n**3+.018*t*n,(t?.072:.094)*n-.014,r*e.z+.013*t).add(l)}));for(let e of c)e.scale(n,n,n);return{body:a,tail:c,tailRoot:[o[0]*n,o[1]*n,o[2]*n]}}function Gd({height:e,chub:t=1,fur:n,dark:r},i){let a=i*.091*(1+.7*(t-1)),o=1+.5*(t-1),s=[Q(n,24,e=>{let t=1-.09*e.y+.45*e.y**2;e.set(a+.073*o*e.x*t,.15+.125*e.y,.079*e.z*t)}),...[-1,1].map(e=>Q(r,20,t=>{let n=Math.max(0,.023+.049*t.y),r=1-.21*t.y;t.set(a+o*(e*.028+.041*t.x*r),n,.02+.088*t.z*r-.007*t.y)}))];for(let t of s)t.scale(e,e,e);return{parts:s,pivot:[a*e,.2*e,.04*e]}}function Kd({height:e,fur:t,dark:n},r){return[Q(t,24,e=>{let t=(1-e.y)/2,n=.062*(1+.44*e.y**2);e.set(n*e.x,.055-.234*t,n*e.z+.039*t*t)}),Q(n,24,e=>{e.y+=.13*jd(e.x/.19)*Math.min(1,Math.max(0,e.z-e.y)),e.set(.059*e.x,-.158+.061*e.y,.039+.066*e.z)})].map(t=>t.rotateZ(r*wd).scale(e,e,e))}var qd={frame:Ld,body(e,t){let n=Wd(e,t);return{outlined:[n.body],tail:n.tail,tailRoot:n.tailRoot}},arm:(e,t)=>({outlined:Kd(e,t)}),leg(e,t){let{parts:n,pivot:r}=Gd(e,t);return{outlined:n,pivot:r}},head(e,t,{hatted:n}){let r=Ud(e,t,n);return e.smile?{outlined:r.head,mouth:r.mouth,smile:`rig`}:{outlined:r.head,mouth:r.mouth,rest:r.smile,expressive:!0}},clothes:{fitted:[`tee`,`shirt`,`polo`,`blouse`],tailored:`calf`},highBrow:!0,mouthTilt:e=>({talk:.42,rest:e.open&&!e.smile?Hd:void 0}),voice:(e,{mouth:t})=>e.open?e=>void(t.scale.y=1+.45*e):void 0,lips:`pony`,walkStyle:`heavy`},Jd=e=>Math.exp(-e*e);function Yd(e){return .152*(1-.15*e+.14*e**2)}function Xd(e){let t=(e-.344)/.212;return Yd(t)*Math.sqrt(Math.max(0,1-t*t))}function Zd(e,t,n,r,i,a){let o=new W(0,1,48,12),{position:s,normal:c}=o.attributes,l=new x;for(let e=0;e<s.count;e++){let t=s.getX(e)*i,n=r+s.getY(e)*a,o=Xd(n),u=Math.sqrt(Math.max(0,o*o-t*t)),d=(Xd(n+1e-4)-Xd(n-1e-4))/2e-4;s.setXYZ(e,t,n,u+.0015),l.set(t,-o*d,u).normalize(),c.setXYZ(e,l.x,l.y,l.z)}return cs(o,n,{},!0).scale(...t).scale(e,e,e)}function Qd({species:e}){return e===`buffalo`||e===`moose`}function $d(e,t){switch(e.species){case`fox`:return e.paws??`#6A4234`;case`bear`:return(t?e.feet:e.paws)??e.dark;case`panda`:case`beaver`:case`raccoon`:case`unicorn`:return e.dark;case`elephant`:case`tortoise`:return e.fur;case`gecko`:return t?e.light:e.fur;default:return e.light}}function ef(e,t,n,r){let i=e.species===`panda`?e.dark:e.fur,a=n[r][0],o=n.map(([e,t,r,i])=>Array.from({length:40},(o,s)=>{let c=s*Math.PI/20,l=Math.sin(c),u=Math.cos(c),d=Jd((Math.abs(l)-.33)/.1)*Math.max(0,u)**3,f=1-Se.smoothstep(e,n[0][0]+.034,a);return new x(t*l,e,i+r*u-.006*d*f)}));return t!==i&&o.splice(r,0,o[r]),ju(o,(e,n)=>n<=r?t:i)}function tf(e,t,n,r=e){let i=[[.142,.158],[.193,.147],[.199,.148],[.202,.152],[.201,.159],[.199,.168],[.199,.168,r],[.196,.18,r],[.196,.18],[.189,.202],[.181,.229],[.173,.263],[.163,.277]];return[ju(i.map(([e,t])=>Array.from({length:80},(n,r)=>{let i=r*Math.PI/40,a=Math.cos(10*i)*(1-Se.smoothstep(t,.14,.275)),o=e+.008*a;return new x(o*Math.sin(i),t-.002*a,o*Math.cos(i))})),(t,n)=>i[n][2]??e),Td(e,[[.155,.256],[.174,.256],[.176,.26],[.174,.279],[.17,.283],[.15,.283]])].map(e=>e.scale(...n).scale(t,t,t))}var nf={trim(e,t){let n=[-1,1].map(e=>Q(`#FFF7E9`,24,t=>{let n=e*.433+.43*t.x,r=.505+.041*t.y+.008*e*t.x,i=Dd(r)+.004+.009*t.z;t.set(Math.sin(n)*i,r,Math.cos(n)*i)})),r=[.409,.347].map(e=>Z.sphere(.01,`#FFF1BE`,{at:[0,e,Dd(e)],scale:[1,1,.72]}));return[...n,...r].map(n=>n.scale(...t).scale(e,e,e))},sleeve(e,t,n){return Td(e,[[.052,-.073],[.065,-.077],[.069,-.076],[.071,-.072],[.071,-.063],[.069,-.06],[.076,-.049],[.08,-.031],[.08,-.013],[.076,.012],[.068,.034],[.053,.052],[.032,.064],[0,.07]]).rotateX(-.09).translate(0,0,.002).rotateZ(n*wd).scale(t,t,t)}};function rf(e){return{fitted:[`tee`,`shirt`,`blouse`,`polo`,`dress`],tailored:e,skirt:tf,blouse:nf}}var af={body(e,t){let n=e.height;return{outlined:[Q(e.fur,32,e=>{let t=Yd(e.y);e.set(t*e.x,.344+.212*e.y,t*e.z)}).scale(...t).scale(n,n,n)]}},arm(e,t){if(Qd(e))return{outlined:Kd(e,t)};let n=e.height;return{outlined:[ef(e,$d(e,!1),[[-.222,.009,.01,.048],[-.217,.028,.032,.047],[-.206,.044,.05,.044],[-.188,.056,.062,.04],[-.166,.06,.066,.034],[-.141,.059,.064,.026],[-.127,.057,.062,.021],[-.1,.056,.06,.014],[-.072,.059,.062,.008],[-.036,.063,.065,.003],[0,.063,.064,0],[.027,.055,.056,0],[.046,.038,.04,0],[.055,.014,.014,0]],6).rotateZ(t*wd).scale(n,n,n)]}},leg(e,t){if(Qd(e)){let{parts:n,pivot:r}=Gd(e,t);return{outlined:n,pivot:r}}let{height:n,chub:r=1}=e,i=t*.085*(1+.7*(r-1)),a=ef(e,$d(e,!0),[[0,.049,.067,.023],[.005,.062,.084,.024],[.018,.071,.096,.025],[.036,.075,.1,.025],[.053,.074,.097,.022],[.07,.071,.089,.015],[.082,.069,.081,.009],[.104,.068,.075,.002],[.13,.071,.078,0],[.164,.077,.083,0],[.197,.078,.085,0],[.224,.069,.076,0],[.247,.05,.056,0],[.26,.021,.024,0]],6),o=of(e);for(let e of[a,...o])e.scale(1+.5*(r-1),1,1).translate(i,0,0).scale(n,n,n);return{outlined:[a],plain:o,pivot:[i*n,.23*n,.064*n]}}};function of(e){if(e.species===`elephant`||e.species===`tortoise`)return[-1,0,1].map(t=>Z.sphere(1,e.light,{at:[.036*t,.027,.117-.013*Math.abs(t)],rot:[0,t*.61,0],scale:[.018,.019,.011]},16));let t=`#CE837B`,n=[Z.sphere(1,t,{at:[0,0,.005],scale:[.029,.003,.023]},16)];for(let e of[-1,0,1])n.push(Z.sphere(1,t,{at:[e*.026,0,.058-.008*Math.abs(e)],scale:[.01,.003,.013]},12));return n}var{smoothstep:sf}=Se,cf=e=>Math.exp(-e*e),lf=e=>.987-.132*e+.105*e**2-.056*Math.abs(e)**3,uf=e=>.824-.055*e+.106*e**2-.091*e**3+.136*Math.max(-e,0)**3,df=.9,ff=e=>.19*Math.max(-e,0)**2;function pf(e,t){let n=t/df;return ff(n)+uf(n)*Math.sqrt(Math.max(0,1-n*n-(e/lf(n))**2))}function mf(e,t){let n=Math.sqrt(Math.max(0,1-e*e-t*t));return new x(lf(t)*e,df*t,uf(t)*n+ff(t))}function hf({fur:e,light:t,ear:n=t},r){return ju([[.05,-.19],[.15,-.17],[.23,-.12],[.277,-.06],[.288,0],[.28,.07],[.25,.125],[.208,.153],[.175,.152],[.151,.126],[.151,.126],[.14,.098],[.112,.081],[.067,.072],[.02,.069]].map(([e,t])=>Array.from({length:48},(n,r)=>{let i=r*Math.PI/24;return new x(e*Math.cos(i),e*Math.sin(i),t)})),(t,r)=>r<10?e:n).rotateY(r*.43).translate(r*.7,.638,-.128)}var gf=.418,_f=.317,vf=-.331;function yf(e,t){let n=(e/gf)**2+((t-vf)/_f)**2,r=.027*cf(e/.049)*cf((t+.328)/.11),i=.018*cf((Math.abs(e)-.293)/.039)*cf((t+.344)/.036);return pf(e,t)+(.147-.122*t)*Math.sqrt(Math.max(0,1-n))-r-i}function bf(e){return ju(Array.from({length:25},(e,t)=>{let n=Math.sin((t+1)*Math.PI/50);return Array.from({length:64},(e,r)=>{let i=r*Math.PI/32,a=gf*n*Math.cos(i),o=vf+_f*n*Math.sin(i);return new x(a,o,yf(a,o)-(t===24?.012:0))})}),(t,n)=>new J(e).multiplyScalar(1-.16*sf(n,19,24)))}function xf(e){let t=(e,t)=>cf((Math.abs(e)-.46)/.198)*cf((t+.23-.5*(Math.abs(e)-.46))/.298),n=[];return ls(Q(e,56,e=>{let r=t(e.x,e.y)*sf(e.z,0,.5);n.push(1-.97*sf(r,0,.77)),e.set(.176*e.x*(1+.17*e.y),.125*e.y+.014*e.x**2,.137*(e.z-.36*r)+.03*e.y)}),(t,r,i,a)=>new J(e).multiplyScalar(n[a])).translate(0,-.177,.975)}var Sf=`#8FC9F5`,Cf=`#6FB0E6`,wf=`#4485CC`;function Tf(e,t,n){let r=Math.sin(e),i=Math.cos(e);return new x(lf(i)*r*Math.sin(t),df*i,uf(i)*r*Math.cos(t)+ff(i)).multiplyScalar(n).setY(df*i*n+(n>1?.1*sf(i,.4,1):0))}var Ef=e=>.93+.37*(1-Math.cos(e))/2,Df=(e,{R:t,headY:n})=>{let r=Array.from({length:20},(e,t)=>[.82*(t+1)/20,1.06,Sf]);return r.push([.82,1.063,Cf],[.88,1.06,Cf],[.94,1.05,Cf],[.98,1.035,Cf],[1,1.015,Cf],[1.005,.97,Cf]),{outlined:[ju(r.map(([e,t])=>Array.from({length:96},(n,r)=>{let i=r/96*Math.PI*2;return Tf(e*Ef(i),i,t)})),(e,t)=>r[t][2]),Z.sphere(.08,Cf,{at:[0,Tf(0,0,1.06).y,0],scale:[1,.5,1]},24),ju(Array.from({length:49},(e,t)=>{let n=Math.PI*(t/48-.5),r=.88*Math.sin(n),i=Tf(.94*Ef(r),r,1.02);return Array.from({length:24},(e,t)=>{let r=Math.PI*t/12,a=Math.cos(n)*(1+Math.cos(r))/2;return new x(i.x*(1+.12*a),i.y-(.1+.16*Math.sin(n)**2)*a+.045*Math.sin(r)*Math.cos(n),i.z-.05+.54*a)})}),()=>wf)].map(e=>e.scale(t,t,t).translate(0,n,0))}},Of=(e,{R:t,headY:n},{hatted:r})=>{let{fur:i,dark:a,light:o}=e,s=Q(i,64,e=>e.set(lf(e.y)*e.x,df*e.y,uf(e.y)*e.z+ff(e.y))),c=[s,bf(o),xf(a),hf(e,-1),hf(e,1)];if(!r)for(let[e,t,n]of[[-.083,.28,.137],[.084,.21,.122]])c.push(Q(i,36,r=>{let i=(1+r.y)/2,a=n*(1.15-.1*i);r.set(e+.13*i*i+a*r.x,.778+t*i,.155+r.z*a-.16*i*i)}));for(let e of c)e.scale(t,t,t).translate(0,n,0);let l=-.423,u=yf(0,l),d=[0,n+l*t,u*t],f={outlined:c,eyesOn:[s],mouth:d};if(e.open||e.smile===`teeth`)return{...f,smile:`rig`};let p=Q(a,56,e=>{let t=.306*e.x,n=l+.008*e.y+.115*e.x**4-.024*(1-cf(e.x/.213));e.set(t,n-l,yf(t,n)-u+.006*e.z+.002)}),m=Q(a,24,e=>{let t=-.345+.084*e.y;e.set(.006*e.x,t-l,yf(0,t)-u+.007*e.z+.002)});return{...f,expressive:!0,rest:[p,m].map(e=>e.scale(t,t,t))}},kf={lift:1.38,flap:.26},Af={frame({height:e,chub:t=1},n){let r=.2367*e,i=.202*e;return{H:e,R:r,headY:i,shoulder:[.145*e*t,.469*e,0],eyeX:.396*r*n.spacing,eyeY:(.108+n.y)*r,eyeSize:.178*r,lift:0,on:(e,t,n=0)=>[e,i+t,r*pf(e/r,t/r)+n],turnTo:e=>[0,Math.asin(Se.clamp(e/r,-1,1)),0]}},head:Of,arm:af.arm,leg:af.leg,body({height:e,fur:t},n){return{outlined:[Q(t,48,e=>{let t=.344+.212*e.y,n=Xd(t)/(Math.hypot(e.x,e.z)||1),r=1+.29*sf(t,.445,.522);e.set(n*r*e.x,t,n*e.z)}).scale(...n).scale(e,e,e)]}},tail({height:e,fur:t,chub:n=1}){let r=[0,.2*e,-.146*e*n];return{root:r,parts:[Z.sphere(.053*e,t,{at:r},36)]}},clothes:rf(`bear`),cap:Df,lips:`pony`,wave:kf,armLiftScale:.7};function jf(e,t){let n=new F;e.parent.add(n),n.add(e);let r=new ae,i=new x;return{group:n,set(e,a,o){n.rotation.set(e,a,o),n.position.copy(t).sub(i.copy(t).applyEuler(r.set(e,a,o)))}}}var Mf=class{speed;bounce;x=0;v=0;constructor(e,t=.35){this.speed=e,this.bounce=t}to(e,t){let n=Math.max(1,Math.ceil(t/.008)),r=t/n,i=this.speed*this.speed,a=2*(1-this.bounce)*this.speed;for(let t=0;t<n;t++)this.v+=(i*(e-this.x)-a*this.v)*r,this.x+=this.v*r;return this.x}kick(e){this.v+=e}},Nf=[{arms:[.14,.1,.85,.52],tilt:.07,turn:.06,lean:.05},{arms:[.6,.5,.6,.5],tilt:-.03,turn:0,lean:.07},{arms:[.85,.55,.16,.12],tilt:-.08,turn:-.07,lean:.04},{arms:[.4,.3,.5,.42],tilt:.09,turn:.03,lean:.03}];function Pf(e){let t=jf(e.head,e.head.position.clone()),n=jf(e.armL,e.armL.position.clone()),r=jf(e.armR,e.armR.position.clone()),i=e.tail?jf(e.tail,e.tail.position.clone()):null,a=jf(e.body,new x),o=e.jaw.position.z,s=new Mf(34,.42),c=new Mf(15,.5),l=new Mf(22,.4),u=[new Mf(11,.38),new Mf(11,.38),new Mf(11,.38),new Mf(11,.38)],d=new Mf(7,.3),f=new Mf(7,.3),p=new Mf(8,.3),m=new Mf(17,.55),h=new Mf(9,.6),g=0,_=0,v=1,y=1,b=-1,S=1,C=0,w=.5,T=0,E=0,D=!0,O={calm:0,update(x,k,A){let j=k>.06;if(!j&&D){e.open(0);return}E+=x;let M=1-.8*Math.min(1,Math.max(0,O.calm));if(y=j?0:y+x,j&&g<.12&&S>.25&&(b++,S=0,C=0),j?S+=x:y>.3&&(S=Math.max(S,.3)),g+=((j||y<.28?1:0)-g)*(1-Math.exp(-x*(j?9:3.2))),_+=(k-_)*(1-Math.exp(-x*7)),v+=x,T*=Math.exp(-x*5.5),k-_>.1&&v>.15){let e=Math.min(1,(k-_)*2.6);v=0,C++,T=Math.max(T,e),c.kick(1.5*e*M),m.kick(-.55*e*M);for(let t of[u[0],u[2]])t.kick(1.7*e*M);h.kick((C%2?1:-1)*2.4*e),S>1.7&&e>.55&&(b++,S=.3)}w+=j?(A-w)*(1-Math.exp(-x*16)):(.5-w)*(1-Math.exp(-x*6));let ee=Math.max(0,w-.5)*2,N=Math.max(0,.5-w)*2,P=s.to(j?Math.min(1.1,k**.62*(1-.3*ee)*1.08):0,x);e.open(Math.max(0,P));let te=Math.min(1,Math.max(0,P)*2.5);if(e.jaw.scale.set(1+(.03*ee-.07*N)*te,1,1+.05*N*te),e.jaw.position.z=o+.03*e.R*N*te,e.tongue){let t=l.to(j?.1+.5*ee*(1-.5*Math.max(0,P))+.12*Math.sin(E*13)*te:0,x);e.tongue.rotation.x=-t,e.tongue.scale.z=1+.1*te*(1-ee)}let F=Nf[(b%Nf.length+Nf.length)%Nf.length],ne=g*M,I=c.to(-.1*Math.max(0,P)*(.5+.5*M),x);if(t.set(I,f.to(F.turn*ne,x),d.to(F.tilt*ne,x)),Ac(e.eyes,kc(e.eyes)*(1+.07*T*M)),e.brow){let t=(.018*g+.05*T)*(.4+.6*M)*e.R;e.brow(0,t*(F.tilt<0?1.25:.85)),e.brow(1,t*(F.tilt>0?1.25:.85))}let re=Math.sin(E*2.3)*.05*ne,ie=u[0].to(F.arms[0]*ne,x),ae=u[1].to(F.arms[1]*ne,x),oe=u[2].to(F.arms[2]*ne,x),L=u[3].to(F.arms[3]*ne,x);n.set(-ie-re,0,-ae),r.set(-oe+re,0,L);let R=m.to(0,x);a.set(p.to(F.lean*ne,x),0,Math.sin(E*1.9)*.018*ne),a.group.scale.set(1-R*.5,1+R,1-R*.5),i&&i.set(0,h.to(Math.sin(E*5.1)*.16*ne,x),0),D=!j&&g<.004&&Math.abs(P)<.002&&Math.abs(R)<.001&&ie+oe<.004,D&&(g=0,e.open(0),e.jaw.scale.set(1,1,1),e.jaw.position.z=o,e.tongue&&(e.tongue.rotation.x=0,e.tongue.scale.z=1),t.set(0,0,0),n.set(0,0,0),r.set(0,0,0),a.set(0,0,0),a.group.scale.set(1,1,1),i?.set(0,0,0),e.brow?.(0,0),e.brow?.(1,0))}};return O}function Ff(e){let{height:t,fur:n,light:r,dark:i}=e,a=e.species===`penguin`,o=Array.from({length:33},(e,t)=>{let n=(t+.1)/32.2*Math.PI;return Array.from({length:40},(e,t)=>{let r=t*Math.PI/20,i=Math.sin(n)*Math.cos(r),o=Math.sin(n)*Math.sin(r),s=-Math.cos(n),c=1-.16*i;return a?new x(.308*o*c,.33+.315*i,.294*s*c-.025*i):new x(.17*o*c,.36+.207*i,.18*s*c-.008-.026*i)})}),s=a?23:18;o.splice(s,0,o[s]);let c=[ju(o,(e,t)=>t<=s?n:r).scale(t,t,t)];for(let e of[-1,1]){let n=oc(e,c),r=e*(a?.102:.07);a||c.push(Td(i,[[0,.011],[.022,.016],[.018,.072],[.023,.091],[.021,.11],[.029,.18],[0,.208]]).translate(r,0,0).scale(t,t,t)),c.push(Q(i,36,e=>{let t=1+.38*e.z,n=Math.exp(-(((Math.abs(e.x)-.36)/.13)**2))*Math.max(0,e.z),r=e.z-.13*n;e.set(e.x*t,Math.max(-.58,e.y)+.58,r)},{at:[r*t,0,(a?.115:.027)*t],rot:[0,e*.17,0],scale:a?[.091*t,.047*t,.14*t]:[.052*t,.022*t,.076*t]})),n()}if(a&&e.cap)for(let e of[-1,1])for(let r of[.96,1.32,1.68,2.04,2.4])c.push(Q(n,16,t=>{let n=(1-t.y)/2,i=.304-.035*n+.036*t.z;t.set(e*i*Math.sin(r)+.054*t.x*Math.cos(r),.288-.12*n,i*Math.cos(r)-e*.054*t.x*Math.sin(r))},{scale:[t,t,t]}));if(a&&e.outfit){let n=Td(e.outfit.color,[[.296,.272],[.322,.268],[.325,.273],[.325,.286],[.321,.291],[.318,.34],[.307,.39],[.287,.45],[.255,.49],[.211,.54],[.156,.584],[0,.617]]);c.push(n.scale(t,t,t))}return c}function If(e,t){let{height:n,fur:r}=e,i=e.species===`penguin`,a=Q(r,32,e=>{let n=(1-e.y)/2,r=1.23-.56*n,a=i?.165*n-.052*n*n:.077*n-.024*n*n;e.set(t*a+.04*r*e.x,.043-.314*n,.087*r*e.z-.082*n*n)}).scale(n,n,n);return i?e.outfit?[a,Td(e.outfit.color,[[.065,-.072],[.095,-.078],[.101,-.074],[.1,-.05],[.092,-.015],[.076,.015],[.049,.04],[0,.053]]).scale(.63,1,1).rotateZ(t*.47).scale(n,n,n)]:[a]:[a,...[-1,0,1].map(e=>Q(`#7E88A0`,20,n=>{let r=(1-n.y)/2;n.set(t*(.034+r*.018)+.022*n.x,-.12-(.21-e*.023)*r,-.026+e*.031+.037*n.z-.104*r)}).scale(n,n,n))]}var Lf=`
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
`;function Rf(e,t,n,r,i,a,o,s=n.position){let c=a===`grin`,l=a===`tortoise`;l&&(i*=1.64);let{x:u,y:d}=s,f=ru([t.geometry],{x:u,y:d,b:i,reach:.38,yaw:0},i*(a===`child`?.025:.007),!1,s);if(a===`child`){let e=f.attributes.position;for(let t=0;t<e.count;t++){let n=e.getX(t),r=e.getY(t);e.setZ(t,Math.max(e.getZ(t),.005-3*n*n+.38*r-7*r*r))}f.computeVertexNormals()}let p=o.add(new Ge({gradientMap:Lo(),transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4})),m=new gt;p.defines={USE_UV:``},p.onBeforeCompile=e=>{e.uniforms.uMouth={value:m},e.fragmentShader=`uniform vec4 uMouth;
`+e.fragmentShader.replace(`#include <map_fragment>`,Lf)};let h=new we(o.add(f),p);return h.position.copy(n.position),h.visible=!1,e.add(h),(e,t,i,o)=>{if(h.visible=t>.003||a===`child`||i>.012,!h.visible){c&&(n.visible=!0);return}n.visible=r.visible=!1;let s=1-t,u=l?.33:a===`child`||a===`model`?.156:c?.215:a===`pony`?.23:.075,d=e.width+s*u,f=e.curl+s*(c?0:l?.09:.075),p=e.jaw+s*(c?1:a===`child`?.49:0),g=i*(l?.68:1)*(1.16-.55*o);m.set((d+(a===`smile`?.09*i:0))*(1+(o-.5)*(l?.22:.65)*i),f,.12*(p+g*(1-p*.55)),(a===`smile`?s*.036:0)+.032*g)}}var{smoothstep:zf,clamp:Bf}=Se,Vf=e=>Math.exp(-e*e),Hf=`#FFF5DD`;function Uf(e,t,n,r,i,a=1){return ju(Array.from({length:t+1},(i,o)=>{let s=o/t,c=e.getPoint(s),l=e.getTangent(s),u=new x(l.y,-l.x,0).normalize(),d=new x().crossVectors(u,l),f=r(s);return Array.from({length:n},(e,t)=>{let r=t*2*Math.PI/n;return c.clone().addScaledVector(u,f*Math.cos(r)).addScaledVector(d,a*f*Math.sin(r))})}),(e,r,a)=>i(r/t,a*2*Math.PI/n))}var Wf=(...e)=>new ze(e.map(e=>new x(...e)));function Gf(e,t,...n){let r=new J(e),i=r.clone().lerp(new J(`#FFBB85`),.35);return Uf(Wf(...n),14,16,e=>t*(.02+Math.sin(Math.PI*e)**.57*(1.37-.94*e)),(e,t)=>r.clone().lerp(i,e**3+.15*Math.sin(t)**8),.74)}function Kf(e,t,n){let r=[],i=e=>.62*(Math.sqrt(1-e*e)-.5);return ju(Array.from({length:t*4-1},(a,o)=>{let s=(o+1)/4,c=Math.floor(s),l=s-c;return r[o]=[],Array.from({length:e*6},(a,u)=>{let d=(u+3*c)%6/3,f=Se.lerp(i(d-1),i(1-Math.abs(d-1)),l),p=Math.PI*((s+f*Math.min(1,s,t-s))/t-.5),[m,h]=n(u*Math.PI/(3*e),p,+(l===0),s);return r[o][u]=h,m})}),(e,t,n)=>r[t][n])}var qf=e=>1.055+.11*e*e+.18*Vf((e+.51)/.3)+.28*Vf((e+1)/.32),Jf=e=>.97+.22*e*e;function Yf(e,t){let n=.14*Vf((Math.abs(e)-.71)/.34)*Vf((t+.4)/.27),r=.22*Vf(e/.345)*Vf((t+.394)/.18),i=.15*Vf(e/.53)*Vf((t+.65)/.26);return n+r+i}function Xf(e,t){let n=Math.sqrt(Math.max(0,1-t*t-(e/qf(t))**2));return Jf(t)*n+Yf(e,t)*zf(n,0,.55)}function Zf({height:e,chub:t=1},n){let r=.222*e,i=.238*e;return{H:e,R:r,headY:i,shoulder:[.139*e*t,.45*e,0],eyeX:.555*r*n.spacing,eyeY:(n.y-.089)*r,eyeSize:.29*r,lift:0,on:(e,t,n=0)=>[e,i+t,Xf(e/r,t/r)*r+n],turnTo:e=>[0,Math.asin(Bf(e/(1.2*r),-1,1)),0]}}function Qf({fur:e,light:t,blush:n}){let r=new J(e),i=new J(t),a=new J(`#FF8C96`);return Kf(34,23,(e,t,o)=>{let s=Math.sin(t),c=Math.sin(e)*Math.cos(t)*qf(s),l=Math.cos(e)*Math.cos(t),u=zf(l,.015,.53),d=Vf((Math.abs(c)-.76)/.27)*Vf((s+.45)/.19),f=u*(1-zf(s,-.59,-.13)),p=zf(s+.34*Vf(c/.29),.25,.55),m=o*Se.lerp(1,p,zf(l,-.1,.36))*Math.cos(t),h=new x(c,s,l*Jf(s)+Yf(c,s)*zf(l,0,.55)),g=r.clone().lerp(i,f).lerp(a,n===!1?0:d*u*.84);return[h.multiplyScalar(1-.011*m),g.multiplyScalar(1-.17*m)]})}function $f(e,t){let n=new J(e.cap??`#E5AD76`),r=n.clone().lerp(new J(Hf),.52);function i(e,i,...a){let o=Wf(...a.map(([e,n,r])=>[t*e,n,r])),s=e=>Math.max(0,Math.cos(2*i*Math.PI*e))**2*(1-zf(e,.7,.95));return Uf(o,5*i,16,t=>e*(1-.52*t-.045*s(t))*Math.sqrt(1-Math.max(0,1-(1-t)*i)**2),e=>n.clone().lerp(r,e).multiplyScalar(.82+.18*e-.16*s(e)))}return[i(.18,13,[.54,.62,.34],[.65,.95,.32],[.883,1.12,.225],[1.012,1.34,.13],[.934,1.61,.055]),i(.125,6,[.75,1.015,.244],[.663,1.184,.189],[.724,1.372,.153])]}function ep(e,t){let n=new J(e.ear??e.dark),r=new J(e.fur);function i(e,n){let r=n*2-1,i=Math.sin(Math.PI*n*2),a=.88+e*(.64+.148*r-.125*Math.abs(i)**.63),o=.03+.098*e+(.22+.26*e)*r+.129*Math.sin(e*Math.PI)*n;return[t*a,o,-.12-.13*e-.09*i**2*e]}let a=ju(Array.from({length:21},(e,t)=>{let n=t/20;return Array.from({length:48},(e,t)=>{let r=t*Math.PI/24,a=new x(...i(n,.5+Math.sin(r)/2));return a.z+=.07*Math.cos(r)*Math.sqrt(1-n*n),a})}),(e,t,i)=>n.clone().multiplyScalar(.6+.45*t/20).lerp(r,zf(-Math.cos(i*Math.PI/24),.25,.6)));function o(e,t,n){return Uf(Wf(...[0,.3,.6,.84,1].map(t=>i(t,e))),20,12,e=>t*(1.02-e**1.6),()=>n)}return[a,o(1,.122,r),o(.5,.069,n),o(0,.048,n)]}function tp(e,{R:t,headY:n,on:r}){let{fur:i,dark:a}=e,o=[],s=[Qf(e)];for(let t of[-1,1]){s.push(...$f(e,t),...ep(e,t));for(let[e,n,r,a,o]of[[.91,.04,1.24,.21,.084],[.94,-.16,1.36,.005,.112],[.94,-.31,1.395,-.4,.116],[.88,-.45,1.23,-.62,.094]])s.push(Gf(i,o,[t*e,n,.03],[t*(e+r)/2,n,.02],[t*r,a,-.07]));s.push(Gf(a,.105,[.78*t,.48,0],[.95*t,.605,-.06],[1.04*t,.82,-.15]));let n=Q(`#633427`,16,e=>{let n=t*.155+.048*e.x,r=-.425+.023*e.y+t*.022*e.x-.008*e.x**2;e.set(n,r,Xf(n,r)+.012*e.z+.008)}),r=Wf([t*.24,-.46,Xf(.24,-.46)-.025],[t*.61,-.533,1.04],[t*1.09,-.409,.85],[t*1.406,-.5,.691],[t*1.49,-.42,.629],[t*1.389,-.223,.575],[t*1.475,-.143,.536]);o.push(n,Uf(r,42,10,e=>.024*(1-e**3),()=>`#FFC27D`))}for(let[e,t,n]of[[.85,.51,.155],[.984,.16,.165],[.965,-.209,.15],[.84,-.53,.132],[.65,-.795,.12],[.39,-.929,.11],[.084,-.972,.098],[-.163,-.988,.076]]){let r=Gf(a,n,[0,-n,0],[0,.7*n,0],[.88*n,2.43*n,0]);s.push(r.rotateY(Math.PI/2).rotateX(Math.atan2(t,e)).translate(0,e,t))}for(let e of[...s,...o])e.scale(t,t,t).translate(0,n,0);return{head:s,detail:o,mouth:r(0,-.65*t)}}function np(e,t,n){function r(e){return ju(Array.from({length:35},(t,n)=>{let r=Math.sin((n-17)*Math.PI/36),a=.302*r,o=Math.sqrt(1-r*r),s=-.644+.098*r**4+.023*Vf(r/.154),c=s-e*o,l=c+(e-i)*Math.max(0,.34-1.48*r*r),u=Array.from({length:10},(e,t)=>Se.lerp(s,l,t/9));u.push(l,(l+c)/2,c);let d=(e,t)=>new x(a,e+.65,Xf(a,e)-Xf(0,-.65)+t);return[...u.map(e=>d(e,.015)),...u.reverse().map(e=>d(e,-.025))]}),(e,t,n)=>n>9&&n<=12&&Math.abs(t-17)<=7?`#FF8299`:`#54152D`).scale(t,t,t)}let i=.027,a=r(i),o=r(.213);a.morphAttributes.position=[o.attributes.position],a.morphAttributes.normal=[o.attributes.normal],o.dispose();let s=new we(n.add(a),Bo(`#ffffff`,!0));return e.add(s),e=>{s.morphTargetInfluences[0]=e}}function rp({height:e,fur:t,light:n,dark:r},i){let a=new J(t),o=new J(n),s=Kf(24,20,(e,t,n,r)=>{let i=zf(Math.cos(e),.64,.755),s=Math.sin(Se.lerp(t,Math.PI*(r/20-.5),i)),c=Se.lerp(n,+(r%2==0),i),l=.159*(1-.245*s+.23*s*s)*Math.sqrt(1-s*s)*(1-c*.012);return[new x(l*Math.sin(e),.342+.244*s-.047*l/.159*Math.cos(e),l*1.08*Math.cos(e)),a.clone().lerp(o,i).multiplyScalar((1-.18*c)*(1-.23*s**2))]});s.scale(...i).scale(e,e,e);let c=[.48,.412,.346,.28].map((t,n)=>{let a=.027+n*.002,o=[-.14,-.152,-.167,-.176][n];return Gf(r,a,[0,-a,0],[0,a*.62,0],[a,a*1.6,0]).rotateY(Math.PI/2).rotateX(-Math.PI/2).translate(0,t,o).scale(...i).scale(e,e,e)}),l=Wf([0,.225,-.086],[.072,.161,-.22],[.219,.128,-.337],[.339,.187,-.397],[.381,.286,-.388],[.359,.38,-.339]),u=e=>.012+.084*(1-e)**1.32,d=[Kf(10,17,(e,t,n)=>{let r=t/Math.PI+.5,i=l.getTangent(r),s=new x(i.y,-i.x,0).normalize(),c=new x().crossVectors(s,i),d=zf(Math.cos(e),.48,.64),f=n*(1-d)*(1-zf(r,.4,.87)),p=u(r)*(1-.026*f);return[l.getPoint(r).addScaledVector(s,p*Math.cos(e)).addScaledVector(c,p*Math.sin(e)),a.clone().lerp(o,d).multiplyScalar(1-.21*f)]})];for(let e of[.19,.325,.45,.55,.65,.75,.85]){let t=l.getPoint(e),n=l.getTangent(e),i=new x(-n.y,n.x,0).normalize(),a=.038-e*.032,o=(r,o)=>t.clone().addScaledVector(i,u(e)+r*a).addScaledVector(n,a*o).toArray();d.push(Gf(r,a,o(-.98,-.25),o(.26,0),o(1.3,1.18)))}for(let e of[-1,0,1])d.push(Gf(r,e===0?.027:.019,[.365,.356,-.35],[.343+e*.03,.398-.01*Math.abs(e),-.331],[.361+e*.051,.455-.045*Math.abs(e),-.3]));for(let t of d)t.scale(e,e,e);return{body:s,spines:c,tail:d,tailRoot:[0,.225*e,-.086*e]}}function ip({height:e,fur:t},n){let r=[Kf(10,12,(e,n,r)=>{let i=(1-Math.sin(n))/2,a=(.072+.022*Vf((i-.85)/.21))*Math.cos(n),o=r*(1-zf(i,.5,.83)),s=a*(1-.016*o);return[new x(Math.sin(e)*s,.062-.265*i,Math.cos(e)*s+.069*i*i),new J(t).multiplyScalar(1-.18*o)]}),Z.sphere(.028,t,{at:[-n*.05,-.133,.088],scale:[.88,1.2,1]},18)];for(let e of[-1,0,1]){let n=e*.033,i=-.186+Math.abs(e)*.01;r.push(Z.sphere(.024,t,{at:[n,i,.084],scale:[1.02,1.27,1.23]},18)),r.push(Z.sphere(.008,Hf,{at:[n,i-.02,.101],scale:[1,1.45,.94]},12))}return r.map(t=>t.rotateZ(n*wd).scale(e,e,e))}function ap({height:e,chub:t=1,fur:n},r){let i=r*(.115+.05*(t-1)),a=[Kf(14,12,(e,t,r)=>{let i=.098*Math.cos(t)*(1-.016*r);return[new x(i*Math.sin(e),.14+.131*Math.sin(t),i*Math.cos(e)+.018*Math.sin(t)),new J(n).multiplyScalar(.94-.18*r)]}),Q(n,32,e=>e.set(.091*e.x,Math.max(0,.044+.059*e.y),.033+.103*e.z))];for(let e of[-1,0,1]){let t=.111-Math.abs(e)*.013;a.push(Q(n,20,n=>n.set(.051*e+.039*n.x,Math.max(0,.034+.041*n.y),t+.047*n.z))),a.push(Z.sphere(.011,Hf,{at:[.054*e,.016,t+.042],scale:[1,1.39,1.12]},14))}for(let t of a)t.rotateY(.16*r).translate(i,0,0).scale(e,e,e);return{parts:a,pivot:[i*e,.205*e,0]}}var op={frame:Zf,body(e,t){let n=rp(e,t);return{outlined:[n.body,...n.spines],tail:n.tail,tailRoot:n.tailRoot}},arm:(e,t)=>({outlined:ip(e,t)}),leg(e,t){let{parts:n,pivot:r}=ap(e,t);return{outlined:n,pivot:r}},head(e,t){let n=tp(e,t);return{outlined:n.head,plain:n.detail,mouth:n.mouth,eyesOn:[n.head[0]]}},voice:(e,{mouth:t,R:n,bag:r})=>np(t,n,r)},sp=`#3A2A33`;function cp(e,t,n,r,i){let a=Q(e,t,n),o=a.attributes.position,s=a.attributes.color,c=new x,l=new J;for(let e=0;e<o.count;e++){let t=r(c.fromBufferAttribute(o,e),e);t&&s.setXYZ(e,l.set(t).r,l.g,l.b)}return a.applyMatrix4(os(i))}var lp=e=>{let t=(e.y+1)/2;e.x*=1.12-.86*t**1.25,e.z=e.z*.3*(1-.45*t)+.3*e.x*e.x},up=e=>Math.exp(-e*e),dp=.96;function fp(e){let t=dp*(1.02+.185*up((e+.405)/.39)+.23*up((e+.86)/.35));return Se.lerp(1.1,t,.5)}var pp=(e,t)=>Math.sqrt(Math.max(0,1-(e/fp(t))**2-t*t));function mp(e,{R:t,headY:n}){let r=(e,r,i)=>[t*e,n+t*r,t*i],i=[],a=e.foxMask!==!1;for(let e=1;e<40;e++){let t=Array.from({length:96},(t,n)=>{let r=n*Math.PI/48,i=Math.min(r,2*Math.PI-r),a=1.94-.212*up((i-.74)/.41)+.82*Se.smoothstep(i,.84,1.97),o=e<=24?a*e/24:a+(Math.PI-a)*(e-24)/16,s=Math.cos(o),c=Math.sin(o)*Math.sin(r)*fp(s),l=Math.sin(o)*Math.cos(r);return new x(c,s,l)});i.push(t),a&&e===24&&i.push(t)}let o=[ju(i,(t,n)=>a&&n>=24?e.light:e.fur).scale(t,t,t).translate(0,n,0)],s=[],c=.79*t,l=e.ears===`short`,u=l?.62:1,d=(e.extras?.includes(`cap`)?.17:0)-.5056*(1-u)*.6;for(let n of[-1,1]){let i=[-.12,n*.3,-n*.38];if(o.push(cp(e.fur,36,lp,t=>!l&&t.y>.61?e.dark:null,{at:r(n*.68*dp,.875+d,-.1),rot:i,scale:[.48*c,.64*c*u,.42*c]})),s.push(Q(e.ear??e.light,32,lp,{at:r(n*.67*dp,.865+d,-.029),rot:i,scale:[.32*c,.48*c*u,.26*c]})),e.blush===`puff`){let e=n*.605,i=-.409;o.push(Z.sphere(.25*t,`#FFB5C8`,{at:r(e,i,pp(e,i)-.097),rot:[.52,n*.6,0],scale:[.98,.95,.42]},32))}else e.blush&&s.push(Q(`#FF96A7`,24,e=>{let t=n*.63+.161*e.x,r=-.346+.109*e.y;e.set(t,r,pp(t,r)+.06*e.z)},{at:r(0,0,0),scale:[t,t,t]}))}return{main:o,plain:s}}function hp(e){let t=(e.z+1)/2;e.x*=1.15-.3*t,e.y=e.y*(1.05-.3*t)+.12*t*t}function gp(e,{R:t,headY:n},r,i){let a=(e,r,i)=>[t*e,n+t*r,t*i],o={at:a(0,-.38,.72),scale:[.4*t,.27*t,.44*t]};return r.push(Q(e.light,32,hp,o)),r.push(Q(sp,20,e=>{e.x*=1+.25*e.y},{at:a(0,-.235,1.105),scale:[.115*t,.08*t,.085*t]})),i.push(Z.sphere(.026*t,`#B9A9C0`,{at:a(-.04,-.195,1.175),scale:[1.5,.6,.4]})),{snout:o,mouth:a(0,-.5,1.03)}}function _p(e,t){return Q(`#602733`,32,e=>{let t=.47*e.x,n=-.61+.345*e.x**2+.088*e.y,r=.041*e.z;e.set(t,n,Math.sqrt(1-t*t-n*n)),hp(e),e.z+=r},e).translate(-t[0],-t[1],-t[2])}function vp(e,{R:t,headY:n}){return e.hairdo?[]:[-.2,.05,.28].map((r,i)=>Z.sphere((.24-i*.03)*t,e.fur,{at:[r*t,n+(.82-i*.06)*t,.48*t]}))}function yp(e,t){let n=e.height,r=(e,t=new x)=>t.set(.03+.3*Math.sin(e*1.35),-.04*Math.sin(e*Math.PI)+.34*e**1.7,-.02-.2*Math.sin(e*1.9)),i=new x,a=new x,o=new x,s=new x,c=new x(0,1,0),l=[];return cp(e.fur,40,e=>{let t=(e.y+1)/2;r(t,i),a.copy(r(Math.min(1,t+.02),o)).sub(r(Math.max(0,t-.02),s)).normalize(),o.crossVectors(a,c).normalize(),s.crossVectors(o,a).normalize();let n=Math.max(1e-4,1-e.y*e.y)**-.12,u=(.035+.095*Math.sin(Math.PI*t**.8)**.8)*n,d=e.x*u,f=e.z*u;l.push(t-.045*Math.sin(Math.atan2(e.z,e.x)*5)),e.set(i.x+o.x*d+s.x*f,i.y+o.y*d+s.y*f,i.z+o.z*d+s.z*f)},(t,n)=>l[n]>.7?e.light:null,{at:t,scale:[n,n,n]})}var bp={highBrow:!0,frame({height:e,chub:t=1},n){let r=.23*e,i=.92*r;return{H:e,R:r,headY:i,shoulder:[.155*e*t,.47*e,0],eyeX:.45*r*n.spacing,eyeY:(n.y+.05)*r,eyeSize:.21*r,lift:0,on:(e,t,n=0)=>[e,i+t,pp(e/r,t/r)*r+n],turnTo:e=>[0,Math.asin(Se.clamp(e/r,-1,1)),0]}},head(e,t){let{main:n,plain:r}=mp(e,t),{mouth:i,snout:a}=gp(e,t,n,r);return n.push(...vp(e,t)),e.open||e.smile?{outlined:n,plain:r,mouth:i,smile:`rig`}:{outlined:n,plain:r,mouth:i,rest:[_p(a,i)],expressive:!0}},mouthTilt:e=>({rest:e.open?.41:0,talk:.41}),...af,body(e,t){let n=af.body(e,t);return e.outfit||(n.plain=[Zd(e.height,t,e.light,.456,.076,.087)]),n},tail(e){let t=e.height,n=[.02*t,.25*t,-.12*t];return{root:n,parts:[yp(e,n)]}},clothes:rf(`fox`)},xp={R:.165,headY:.3,eyeSize:.29,eyeY:.17,shoulder:[.14,.46,-.005]},Sp=`#C9506B`,Cp=`#FF8FA8`,wp=`#4A4458`,Tp=`#FFFFFF`,Ep=(e,t,n)=>`#`+new J(e).lerp(new J(t),n).getHexString();function Dp(e,t){let n=e[0].length,r=[];for(let t of e)for(let e of t)r.push(e.x,e.y,e.z);let i=e=>e.reduce((e,t)=>e.add(t),new x).multiplyScalar(1/n),a=i(e[0]),o=i(e[e.length-1]),s=e.length*n;r.push(a.x,a.y,a.z,o.x,o.y,o.z);let c=[];for(let t=0;t+1<e.length;t++)for(let e=0;e<n;e++){let r=t*n+e,i=t*n+(e+1)%n,a=(t+1)*n+(e+1)%n,o=(t+1)*n+e;c.push(r,i,a,r,a,o)}let l=(e.length-1)*n;for(let e=0;e<n;e++)c.push(s,(e+1)%n,e),c.push(s+1,l+e,l+(e+1)%n);let u=0,d=new x,f=new x,p=new x;for(let e=0;e<c.length;e+=3)d.fromArray(r,c[e]*3),f.fromArray(r,c[e+1]*3),p.fromArray(r,c[e+2]*3),u+=d.dot(f.cross(p));if(u<0)for(let e=0;e<c.length;e+=3)[c[e+1],c[e+2]]=[c[e+2],c[e+1]];let m=new Le;m.setAttribute(`position`,new Pe(new Float32Array(r),3)),m.setIndex(c),m.computeVertexNormals();let h=cs(m,`#FFFFFF`,{},!0),g=h.attributes.color,_=new J;for(let r=0;r<e.length;r++)for(let e=0;e<n;e++)_.set(t(r,e)),g.setXYZ(r*n+e,_.r,_.g,_.b);return _.set(t(0,0)),g.setXYZ(s,_.r,_.g,_.b),_.set(t(e.length-1,0)),g.setXYZ(s+1,_.r,_.g,_.b),h}var Op=new x(1,0,0);function kp(e,t,n,r,i,a=0,o=1){let s=[],c=[];for(let i=0;i<=n;i++){let l=a+(o-a)*i/n;c.push(l);let u=e(l),d=e(Math.min(1,l+.01)).sub(e(Math.max(0,l-.01))).normalize(),f=new x().crossVectors(d,Op).normalize(),p=[];for(let e=0;e<r;e++){let[n,i]=t(l,e/r*Math.PI*2);p.push(new x(u.x+n,u.y+f.y*i,u.z+f.z*i))}s.push(p)}return Dp(s,(e,t)=>i(c[e],t/r*Math.PI*2))}function Ap(e,t,n,r,i,a=.45){return Q(e,28,e=>{let i=(e.y+1)/2,o=1-a*i**1.6;e.set(e.x*r*o,i*t,e.z*n*o)}).applyMatrix4(i)}var jp=(e,t=0,n=0,r=0)=>new _t().makeTranslation(...e).multiply(new _t().makeRotationZ(r)).multiply(new _t().makeRotationY(n)).multiply(new _t().makeRotationX(t)),Mp={y:.345,rx:.196,ry:.212,rz:.2};function Np(e){let t=1-.2*e.y,n=Math.min(1,Math.max(0,-e.z*2));e.x*=t,e.z=e.z*t*(1+.1*n)+.05*(1-e.y*e.y)-.14*n*Math.max(0,-e.y)}function Pp(e,t,n=0,r=1){let i=Math.max(-.999,Math.min(.999,(t-Mp.y)/Mp.ry)),a=Math.sqrt(1-i*i),o=new x(Math.sin(n)*a,i,Math.cos(n)*a);return Np(o),[o.x*Mp.rx*e*r,t*e,o.z*Mp.rz*e*r]}function Fp(e,t,n,r,i){return Q(t,48,t=>{let a=t.y>=n&&t.y<=r;Np(t);let o=a?i:.94;t.set(t.x*Mp.rx*e*o,Mp.y*e+t.y*Mp.ry*e*(a?1+(i-1)*.6:.94),t.z*Mp.rz*e*o)})}function Ip(e){let t=e.height,n=e.ear??`#FF9A52`,r=[],i=[];r.push(Q(e.fur,48,e=>{Np(e),e.set(e.x*Mp.rx*t,Mp.y*t+e.y*Mp.ry*t,e.z*Mp.rz*t)}));for(let e of[-1,1]){let i=e*.075*t,a=oc(e,r);r.push(Z.cyl(.024*t,.019*t,.17*t,n,{at:[i,.1*t,.012*t]},24)),r.push(Z.sphere(.026*t,n,{at:[i,.085*t,.012*t],scale:[1,.8,1]},24)),r.push(Q(n,36,e=>{let n=Math.max(0,e.z),r=.42+.62*(e.z+1)/2,i=1-.16*n*(.5-.5*Math.cos(e.x*Math.PI*2));e.set(e.x*r*.072*t,e.y*.014*t,(e.z*i*.085+.035)*t)},{at:[i,.016*t,.012*t],rot:[0,e*.22,0]}));for(let a of[-.42,0,.42]){let o=a+e*.22;r.push(Z.capsule(.013*t,.085*t,n,{at:[i+Math.sin(o)*.062*t,.024*t,.012*t+Math.cos(o)*.062*t],rot:[Math.PI/2,o,0],order:`YXZ`}))}a()}let a=e.outfit;if(a){if(r.push(Fp(t,a.color,a.shorts?-.3:-.62,1,1.065)),a.shorts){r.push(Fp(t,a.shorts,-1,-.2,1.04));for(let e of[-1,1]){let n=oc(e,r);r.push(Z.cyl(.04*t,.046*t,.05*t,a.shorts,{at:[e*.075*t,.142*t,.012*t]},36)),n()}}if(a.kind===`polo`||a.kind===`shirt`||a.kind===`blouse`){let e=a.kind===`blouse`?`#FFFFFF`:a.color;r.push(Z.torus(.086*t,.017*t,e,{at:[0,.536*t,.014*t],rot:[Math.PI/2-.1,0,0],scale:[1,1,1.2]}));for(let n of[-1,1])r.push(Z.rbox(.07*t,.014*t,.05*t,.007*t,e,{at:[n*.042*t,.522*t,.108*t],rot:[.75,n*-.35,n*-.3]}));for(let e of[.47,.415]){let n=Pp(t,e,0,1.075);i.push(Z.sphere(.01*t,Tp,{at:n,scale:[1,1,.5]},12))}}}return{main:r,plain:i}}function Lp(e,t){let n=e.height,r=[],i=new _t().makeRotationZ(t*.24),a=e=>r.push(e.applyMatrix4(i)),o=t*.02*n;for(let e=0;e<5;e++){let r=-.42+e*.3;a(Ap(wp,(.125-Math.abs(e-1.2)*.008)*n,.03*n,.012*n,jp([o+t*.004*n,-.235*n,(.04-e*.027)*n],Math.PI+r,0,0)))}for(let r=0;r<3;r++)a(Ap(e.light,.11*n,.04*n,.014*n,jp([o+t*.015*n,-.16*n,(.044-r*.048)*n],Math.PI-.14+r*.2,0,0),.3));a(Q(e.fur,40,e=>{let t=(1-e.y)/2,r=1-.3*t*t;e.set(e.x*(.054-.014*t)*n+o,(e.y*.14-.118)*n,(e.z*.102*r-.014-.012*t)*n)}));let s=e.outfit;return s&&a(Z.sphere(.058*n,s.color,{at:[t*.006*n,-.012*n,-.004*n],scale:[.86,1,1.12]},36)),r}function Rp(e,t){let n=e.height;return[-1,0,1].map(r=>Ap(r?e.light:e.fur,(r?.14:.16)*n,.015*n,.052*n,new _t().makeTranslation(...t).multiply(new _t().makeRotationY(r*-.5)).multiply(new _t().makeRotationX(-Math.PI/2-.72)),.3))}function zp(e,t){let{H:n,R:r,headY:i}=t,a=(e,t,n)=>[r*e,i+r*t,r*n],o=e.dark,s=Ep(e.ear??`#FF9A52`,`#E8703A`,.35),c=Ep(o,`#FFE9C4`,.4),l=Ep(o,e.ear??`#FF9A52`,.3),u=!!e.extras?.some(e=>e===`officer-cap`||e===`cap`||e===`sunhat`||e===`spare-hat`||e===`chef-hat`||e===`scrub-cap`),d=[],f=[];d.push(Q(e.fur,48,e=>{let t=Math.exp(-((e.y+.3)**2)/.16)*Math.max(0,e.z);e.set(e.x*(1+.05*t)*r,i+e.y*r,e.z*(1.03+.04*t)*r)}));let p=new ze([new x(0,-.08*n,.03*n),new x(0,.015*n,.004*n),new x(0,.1*n,-.04*n),new x(0,.185*n,-.045*n),new x(0,i-.25*r,-.02*n)]);d.push(kp(e=>p.getPoint(e),(e,t)=>{let r=(.094-.11*e+.09*e*e)*n;return[Math.cos(t)*r,Math.sin(t)*r*.94]},20,36,()=>e.fur));let m=u?[[-.8,.5,-.42,-.95,1.25,.5],[.8,.5,-.42,-.95,-1.25,.5],[-.84,.3,-.36,-.7,1.75,.4],[.84,.3,-.36,-.7,-1.75,.4]]:[[0,.9,-.1,-.5,0,.52],[-.16,.86,-.22,-.8,.25,.44],[.16,.86,-.22,-.8,-.25,.44],[0,.78,-.42,-1.15,0,.4]];for(let[t,n,i,o,s,c]of m)d.push(Ap(e.fur,c*r,.16*r,.13*r,jp(a(t,n,i),o,0,s),.8));let h=a(0,-.34,.42),g=.21,_=2.3*r,v=new x(0,-Math.sin(g),Math.cos(g)),y=new x(0,-Math.cos(g),-Math.sin(g)),b=.48*r,S=new x(...h).addScaledVector(v,b).toArray();f.push(Z.sphere(r,Sp,{at:[0,S[1]-.02*r,S[2]-.05*r],rot:[g,0,0],scale:[.43,.15,.2]},24));let C=(e,t)=>e<=t?1:Math.sqrt(Math.max(0,1-((e-t)/(1-t))**2)),w=e=>r*(.58-.29*e**1.15),T=e=>Math.max(0,(e-.74)/.26)**2,E=e=>new x(...h).addScaledVector(v,_*e).addScaledVector(y,T(e)*.17*r),D=[kp(E,(e,t)=>{let n=C(e,.86),i=Math.cos(t),a=Math.sin(t),o=(.25-.14*e)*r*(.82+.18*(1-Math.abs(i))**1.5);return[i*w(e)*n,a>=0?a*o*n:a*(.05+.1*T(e))*r*n]},30,36,(e,t)=>e>.865?s:e>.1&&Math.sin(t)>.55?c:o,0,.995)],O=[kp(E,(e,t)=>{let n=C(e,.6);return[Math.cos(t)*w(e)*.86*n,Math.sin(t)>=0?0:Math.sin(t)*.075*r*n]},16,24,()=>Sp,.1,.8)],k=e=>new x(...h).addScaledVector(v,_*.97*e).addScaledVector(y,.035*r),A=e=>r*(.1+.66*Math.sin(Math.PI*Math.min(1,e/.96)**.95)**1.2)*(1-e**3),j=[kp(k,(e,t)=>{let n=C(e,.88),i=Math.cos(t),a=Math.sin(t);return[i*w(e)*.95*n,a>=0?a*.035*r*n:-(Math.abs(a)**.8)*(.04*r+A(e))*n]},30,36,()=>l,0,.995)],M=[kp(k,(e,t)=>{let n=C(e,.6);return[Math.cos(t)*w(e)*.82*n,Math.sin(t)>=0?Math.sin(t)*.052*r*n:0]},16,24,()=>Sp,.1,.82)],ee=k(.42).addScaledVector(y,-.06*r);M.push(Z.sphere(.2*r,Cp,{at:[0,ee.y,ee.z],rot:[g,0,0],scale:[1,.2,2.2]},24));let N=k(.5);return{main:d,plain:f,top:D,topPlain:O,jaw:j,jawPlain:M,hinge:S,swing:e.open?{rest:[.05,.17],talk:[.2,.36]}:{rest:[0,0],talk:[.24,.48]},mouth:[0,N.y,N.z]}}var{smoothstep:Bp}=Se,Vp=e=>1-.16*e+.09*e*e,Hp=e=>.88-.07*e,Up=e=>.82*e+.07*e*e;function Wp(e,t){let n=2*t/(.82+Math.sqrt(Math.max(0,.82**2+.28*t)));return .09+Hp(n)*Math.sqrt(Math.max(0,1-n*n-(e/Vp(n))**2))}function Gp(e,t){let n=e.height,r=.262*n,i=.194*n;return{H:n,R:r,headY:i,shoulder:[.185*n*(e.chub??1),.46*n,.041*n],eyeX:.45*r*t.spacing,eyeY:(.096+t.y)*r,eyeSize:.19*r,lift:0,on:(e,t,n=0)=>[e,i+t,Wp(e/r,t/r)*r+n],turnTo:e=>[0,Math.asin(Se.clamp(e/r,-1,1)),0]}}function Kp(e,{R:t,headY:n,on:r}){let{fur:i}=e,a=[t,t,t],o=Q(i,64,e=>e.set(e.x*Vp(e.y),Up(e.y),.09+e.z*Hp(e.y))),s=[o],c=[];if(e.blush!==!1){let{position:e,color:n}=o.attributes,a=new J(`#FF8792`),s=new J;for(let t=0;t<e.count;t++){if(e.getZ(t)<.32)continue;let r=((Math.abs(e.getX(t))-.606)/.258)**2+((e.getY(t)+.226)/.172)**2;s.set(i).lerp(a,.89*(1-Bp(r,0,1.12))),n.setXYZ(t,s.r,s.g,s.b)}for(let e of[-1,1])for(let n of[-.052,.052]){let i=(e*.61+n)*t;c.push(Z.sphere(.012*t,`#FFE3D6`,{at:r(i,-.2*t,.002*t),rot:[0,e*.56,-.38],scale:[.75,1.65,.5]},8))}}o.scale(...a).translate(0,n,0);for(let e of[-1,1])for(let t=0;t<3;t++)s.push(Q(i,14,n=>{let r=(1-n.y)/2,i=1.22-.45*r,a=(1-t/3)*.089*r**3;n.set(e*(.792-t*.04+.217*r)+n.x*.142*i,.084-t*.077-r*(.357+.078*t)+a,.035-.399*r+n.z*.209*i)},{scale:a,at:[0,n,0]}));let l=e.cap??`#ED4644`;for(let[e,t,r,i,o]of[[.082,.855,.47,.237,-.16],[-.006,.973,.208,.334,.13],[-.125,.944,-.064,.274,.2],[-.185,.826,-.315,.187,.27]])s.push(Q(l,20,n=>{let a=(n.y+1)/2;n.set(e+n.x*(.118+.04*a)-o*.26*a,t+i*n.y,r+.208*n.z-o*i*n.y)},{scale:a,at:[0,n,0]}));return{main:s,plain:c,mouth:[0,n-.085*t,.922*t]}}function qp(e,t,n){let{dark:r,open:i}=e,a=ms([Q(r,32,e=>{let t=1-e.y*e.y,n=.025*t**5-.032*t;e.set(.255*e.y,n+e.z*(.034+(e.z>0?.119*t**2:0)),.014+.24*e.x)}).scale(t,t,t)],[],n),o=[[.015,-.08],[.008,.108],[-.08,.104],[-.18,.117],[-.222,.157],[-.231,.184],[-.245,.191],[-.261,.193],[-.274,.177],[-.282,.14],[-.268,.048],[-.194,-.103]],s=Dp(Array.from({length:33},(e,t)=>{let n=(t/32-.5)*Math.PI*.99,r=Math.cos(n);return o.map(([e,t])=>new x(.237*Math.sin(n),e*r,t*r+.01))}),(e,t)=>t<=2?`#471628`:t<=5?`#802536`:r);s.scale(t,t,t);let c=Z.sphere(.137*t,`#FF7183`,{at:[0,-.19*t,.118*t],scale:[1,.52,.35],rot:[.46,0,0]},22),l=ms([s],[c],n);return{top:a,bottom:l,k:0,open(e){this.k=e,a.rotation.x=-.11*e,l.rotation.x=.17*e,l.scale.y=i?1+.26*e:.22+.98*e}}}function Jp(e,t){let{height:n,fur:r,light:i}=e,[a,o,s]=e.plumage??[i,r,i],c=[n,n,n],l=[Q(r,24,e=>{let n=(1-e.y)/2;e.set(t*(.043*Math.sin(Math.PI*n))+e.x*.057,.05-.253*n-e.z*.057,.021-.136*n+e.z*.087)},{scale:c})],u=(e,n,r,i,a,o,s)=>Q(e,12,e=>{let c=(1-e.y)/2,l=n+(r-n)*c,u=e.z*s*(1.24-.55*c),d=o*(.49+.51*Bp(c,0,.46))+.047*Math.sin(10*l)-.62*(i-a*c+.07)**2;e.set(t*d+e.x*.024,-l-.65*u,i-a*c+.78*u)},{scale:c});for(let e=0;e<4;e++){let t=e/3;l.push(u(s,.029+.034*t,.175+.093*t+.024*Math.sin(t*Math.PI),-.076+.158*t,.166,.043,.053)),l.push(u(e%2?a:o,.02,.126+.084*t,-.062+.147*t,.12,.061,.05)),l.push(u(e%2?o:a,-.007,.09+.055*t,-.052+.141*t,.088,.076,.043))}for(let e=0;e<3;e++)l.push(u(r,-.038,.041+e*.022,-.029+.055*e,.061,.094,.046));return l}function Yp(e){let{height:t,fur:n,light:r}=e,[i,a,o]=e.plumage??[r,n,r],s=[0,.303*t,-.175*t],c=(e,n,r,i,a)=>Q(e,18,e=>{let t=(1-e.y)/2,o=r+a*4*(1-2*t),s=(1.36-.83*t)*e.z*.065/Math.hypot(o,i);e.set(n*t+e.x*.06,t*(r+a*4*(1-t))-s*i,-i*t-s*o)},{scale:[t,t,t],at:s}),l=[c(i,0,.164,.319,.141)];for(let e of[-1,1])l.push(c(a,.137*e,.067,.302,.14)),l.push(c(o,.162*e,-.016,.239,.097));return{root:s,parts:l}}function Xp(e,t,n,r=0){let i=(e-.346)/.234,a=Math.sqrt(Math.max(0,1-i*i))*(1-.108*i)*.246*n+r;return new x(a*Math.sin(t),e,a*1.07*Math.cos(t)-.018+.028*i)}function Zp(e,t){let n=e.height,r=[[.225,-.004],[.217,.006],[.221,.012],[.235,.013]];for(let e=0;e<=15;e++)r.push([.25+e*.019,.008]);return r.push([.549,-.003]),Dp(r.map(([t,n])=>Array.from({length:40},(r,i)=>Xp(t,i/40*Math.PI*2,e.chub??1,n))),()=>t).scale(n,n,n)}function Qp(e){let{height:t,fur:n,light:r,chub:i=1}=e,a=[t,t,t],o=e.ear??e.dark,s=[Q(n,40,e=>{e.copy(Xp(.346+.234*e.y,Math.atan2(e.x,e.z),i))},{scale:a})],{position:c,color:l}=s[0].attributes,u=new J(n),d=new J(r),f=new J;for(let e=0;e<c.count;e++){let n=c.getY(e)/t,r=Bp(c.getZ(e)/t,0,.19);f.copy(u).lerp(d,.21*(1-r)),f.multiplyScalar(1-.19*Bp(n,.4,.52)-.07*(1-r)),l.setXYZ(e,f.r,f.g,f.b)}for(let e=-4;e<=4;e++){let t=e*.292;s.push(Q(r,12,n=>{let r=(1-n.y)/2,a=.567-(.134-.038*Math.abs(t)+(e%2?0:.012))*r,o=t*(.79+r*.21)+n.x*(.26-.105*r);n.copy(Xp(a,o,i,.018*n.z+.015*r))},{scale:a}))}for(let e of[-1,1]){let n=oc(e,s),r=.08*e;s.push(Q(o,16,t=>{let n=.019+.011*t.y**2;t.set(r+t.x*n-e*t.y*.006,.096+.091*t.y,t.z*n-.01*t.y-.006*(1-t.y**2))},{scale:a})),s.push(Z.sphere(.03*t,o,{at:[(r+.005*e)*t,.023*t,.012*t],scale:[1,.76,1.3]},16));for(let n of[-.74,0,.74,Math.PI]){let i=n===Math.PI?.052:n?.089:.106,c=[Math.PI/2,0,-(n+.1*e)];s.push(Q(o,12,e=>{let t=(1+e.y)/2,n=.021-.005*t;e.set(e.x*n,t*i,e.z*n-.005*(1-t))},{at:[(r+e*.005)*t,.016*t,.009*t],scale:a,rot:c}))}n()}return s}var $p={frame:Gp,body:e=>({outlined:Qp(e)}),arm:(e,t)=>({outlined:Jp(e,t)}),head(e,t){let n=Kp(e,t);return{outlined:n.main,plain:n.plain,mouth:n.mouth}},tail:Yp,clothes:{top:{name:`hen`,build:Zp}},beak:qp,wave:{pitch:1.32,lift:1.97,flap:.22},walkStyle:`bird`,radius:.272},{smoothstep:em}=Se,tm=e=>Math.exp(-e*e),nm=e=>.982+.16*e*e+.072*tm((e+.42)/.32),rm=e=>.945+.2*e*e;function im(e,t){let n=tm((e/.8)**2)*tm((t+.565)/.33),r=tm((Math.abs(e)-.073)/.077)*tm((t+.224)/.068);return .29*n+.065*r}function am(e,t){return rm(t)*Math.sqrt(Math.max(0,1-(e/nm(t))**2-(t/.96)**2))+im(e,t)}function om({fur:e,light:t,blush:n}){let r=[[.22,.454],[.41,.48],[.61,.401],[.747,.218],[.782,.018],[.75,-.14],[.701,-.22],[.772,-.34],[.79,-.476],[.702,-.636],[.525,-.746],[.27,-.806]],i=new ze([[0,.358],...r,[0,-.83],...r.slice().reverse().map(([e,t])=>[-e,t])].map(([e,t])=>new x(e/nm(t),t/.96)),!0),a=Array.from({length:96},(e,t)=>{let n=i.getPointAt(t/96);return{angle:Math.asin(n.length()),dir:n.normalize()}}),o=Array.from({length:62},(e,t)=>a.map(({dir:e,angle:n})=>{let r=t<26?n*(t+1)/26:Se.lerp(n+.018,Math.PI-.04,(t-26)/35),i=.96*e.y*Math.sin(r),a=nm(i)*e.x*Math.sin(r),o=Math.cos(r);return new x(a,i,rm(i)*o+im(a,i)*em(o,0,.4))})),s=new J(`#FF7885`),c=new J(`#FFE2BB`);return ju(o,({x:r,y:i,z:a},o)=>{if(o>=26)return new J(e).multiplyScalar(.73+.38*em(i,-.83,.63)+.12*a);let l=n===!1?0:tm((Math.abs(r)-.541)/.214)*tm((i+.285)/.139),u=tm((i+.238)/.058)*tm(r/.167);return new J(t).lerp(c,.44*tm((i+.5)/.25)).lerp(s,l*.86+u*.54).multiplyScalar(1-.13*em(o,22,25))})}function sm({light:e,ear:t=e},n){let r=Q(e,40,e=>{let t=em(e.z,.4,.94),r=tm((e.x+n*.31)/.29)*tm((e.y+.13)/.36);e.set(.357*e.x,.373*e.y,.222*e.z-(.197-.112*r)*t)}),i=new J(t);return ls(r,(t,n,r)=>{let a=Math.hypot(t/.357,n/.373),o=em(r,-.03,.024)*(1-em(a,.49,.85));return new J(e).lerp(i,o).multiplyScalar(.96-.24*o*em(n,-.12,.19))}).scale(.84,.84,.84).rotateY(.44*n).translate(n*nm(-.19),-.19,.087)}var cm={frame({height:e,chub:t=1},n){let r=.251*e,i=.952*r;return{H:e,R:r,headY:i,shoulder:[.137*e*t,.448*e,0],eyeX:.45*r*n.spacing,eyeY:(n.y-.022)*r,eyeSize:.212*r,lift:0,on:(e,t,n=0)=>[e,i+t,am(e/r,t/r)*r+n],turnTo:e=>[0,Math.asin(Se.clamp(e/r,-1,1)),0]}},head:(e,{R:t,headY:n})=>{let r=om(e),i=[r,sm(e,-1),sm(e,1)];for(let[t,n]of[[-.105,.156],[.085,.103]])i.push(Q(e.fur,28,e=>{let r=(1+e.y)*.5,i=.197*(1.54-r);e.set(t+.152*r**2+i*e.x,.83+(n+.12)*r-.048*r**3,.14+i*e.z-.19*r**2)}));let a=[-1,1].map(t=>Q(e.dark,20,e=>{let n=e.x*.034+t*.071,r=e.y*.025-.244+(t*n-.071)*.42-.009*e.x**2;e.set(n,r,am(n,r)+.011*e.z)}));for(let e of[...i,...a])e.scale(t,t,t).translate(0,n,0);let o=-.47,s=am(0,o),c=[0,n+o*t,s*t],l={outlined:i,plain:a,eyesOn:[r],mouth:c};if(e.open||e.smile===`teeth`)return{...l,smile:`rig`};let u=Q(e.dark,36,e=>{let t=.266*e.x,n=.011*e.y+.081*e.x**2;e.set(t,n,am(t,o+n)-s+.014*e.z+.003)});return{...l,expressive:!0,rest:[u.scale(t,t,t)]}},body:(e,t)=>{let{height:n,fur:r,light:i}=e,a=af.body(e,t),o=new J(i).lerp(new J(`#FFF1CC`),.57);ls(a.outlined[0],(e,i,a)=>{let s=Math.hypot(e/(n*t[0]*.139),(i/n-.34)/.21);return new J(r).lerp(o,em(a/(n*t[2]),0,.08)*(1-em(s,.68,1)))});let s=[0,.224,-.096*t[2]],c=new ze([s,[.05,.194,-.21],[.19,.185,-.303],[.316,.256,-.337],[.333,.373,-.32],[.268,.412,-.291],[.223,.37,-.272]].map(e=>new x(...e))),{normals:l,binormals:u,tangents:d}=c.computeFrenetFrames(40,!1),f=[ju(Array.from({length:46},(e,t)=>{let n=Math.min(t,40),r=n/40,i=(t-n)*.3,a=c.getPointAt(r).addScaledVector(d[n],.026*Math.sin(i)),o=(.034-.008*r)*Math.cos(i);return Array.from({length:16},(e,t)=>{let r=t*Math.PI/8;return a.clone().addScaledVector(l[n],o*Math.cos(r)).addScaledVector(u[n],o*Math.sin(r))})}),()=>r).scale(n,n,n)];return{...a,tail:f,tailRoot:[0,s[1]*n,s[2]*n]}},arm:af.arm,leg:af.leg,clothes:rf(`monkey`),wave:{lift:1.32,flap:.26},armLiftScale:.68},lm=e=>Math.exp(-e*e),{smoothstep:um}=Se,dm=e=>1+.15*lm((e+.21)/.71)+.48*lm((e+1)/.47),fm=e=>1+.12*lm((e+.44)/.48)+.37*lm((e+1)/.4),pm=e=>e<0?e/.93:e,mm=(e,t)=>.15*lm(e/.34)*lm((t+.39)/.285)+.142*lm((Math.abs(e)-.135)/.187)*lm((t+.49)/.132);function hm(e,t){let n=Math.sqrt(Math.max(0,1-pm(t)**2-(e/dm(t))**2));return n*fm(t)+mm(e,t)*um(n,0,.5)}function gm(e,t){let n=e.height,r=.26*n,i=.92*r;return{H:n,R:r,headY:i,shoulder:[.135*n*(e.chub??1),.45*n,0],eyeX:.425*r*t.spacing,eyeY:(t.y-.054)*r,eyeSize:.21*r,lift:0,on:(e,t,n=0)=>[e,i+t,hm(e/r,t/r)*r+n],turnTo:e=>[0,Math.asin(Se.clamp(e/r,-1,1)),0]}}function _m(e,t,n,r){let i=t.eyeX/t.R,a=t.eyeY/t.R,o=n.height*n.patch;return ls(Q(r,32,t=>{let n=a+o*(.354*t.y+e*.112*t.x),r=i+o*(.08+e*.25*t.x*(1-.115*t.y)-.166*t.y),s=dm(n)*Math.sqrt(Math.max(0,1-pm(n)**2)),c=e*Se.clamp(r,.015,s*.98);t.set(c,n,hm(c,n)+.005+.007*t.z)}),(e,t)=>{let n=lm((Math.abs(e)-i)/.24)*lm((t-a)/.24);return new J(r).multiplyScalar(1.24-.73*n)})}function vm(e,t,n){let{R:r,headY:i}=t,{fur:a,light:o,dark:s}=e,c=new J(o),l=new J(`#FF9E9B`),u=Q(a,72,e=>{e.y<0&&(e.y*=.93),e.x*=dm(e.y),e.z=e.z*fm(e.y)+mm(e.x,e.y)*um(e.z,0,.5)});ls(u,(t,n,r)=>{let i=lm((Math.abs(t)-.77)/.22)*lm((n+.42)/.15),o=lm(t/.165)*lm((n+.463)/.062),s=lm((Math.abs(t)-.115)/.155)*lm((n+.608)/.052);return new J(a).lerp(c,um(r,.7,1.09)).lerp(l,e.blush===!1?0:.27*i*um(r,0,.4)).multiplyScalar(1-(.21*o+.36*s)*um(r,.5,.9))});let d=[u],f=[];for(let r of[-1,1]){let i=Q(s,36,e=>{e.z-=.74*Math.max(e.z,0)**5}),a=new J(e.ear??s);ls(i,(e,t,n)=>new J(s).lerp(a,um(n,0,.18)*(1-um(Math.hypot(e,t),.18,.82)))),d.push(i.scale(.343,.37,.224).rotateZ(-r*.36).rotateY(r*.37).translate(r*.858,.634,-.082)),f.push(_m(r,t,n,s))}let p=-.38,m=hm(0,p)+.03,h=Q(`#241C29`,36,e=>{e.x*=.16*(1+.32*e.y),e.y=p+e.y*.078-.024*e.y**2,e.z=m+.085*e.z-1.45*e.x**2+.35*(e.y-p)}),g=new J(`#918295`);f.push(ls(h,(e,t,n)=>new J(`#241C29`).lerp(g,.62*lm((e+.035)/.082)*lm((t-p-.033)/.013)*um(n,m,m+.06))));for(let e of[-1,1])f.push(Z.sphere(1,`#100E19`,{at:[e*.081,-.396,m+.053],scale:[.052,.019,.013],rot:[0,e*.5,e*.38]},16));let _=-.568,v=hm(0,_),y=(e,t)=>cs(new dt(new ze(e),e.length-1,t,8),`#42212F`,{},!0);f.push(y(Array.from({length:7},(e,t)=>{let n=_+.023*t;return new x(0,n,hm(0,n)+.003)}),.011));for(let e of[...d,...f])e.scale(r,r,r).translate(0,i,0);let b=Array.from({length:25},(e,t)=>{let n=(t-12)/12,r=.224*n,i=_+.026*n*n-.033*Math.sin(Math.PI*Math.abs(n));return new x(r,i-_,hm(r,i)-v+.005)}),S=[y(b,.013)];for(let e of[0,24])S.push(Z.sphere(.013,`#42212F`,{at:b[e].toArray()}));let C=(e,t,n,r)=>Q(e,20,e=>{let i=t*e.x,a=-.034+e.y*n;e.set(i,a,hm(i,_+a)-v+r*e.z)});S.push(C(`#522135`,.139,.035,.009),C(`#E57A89`,.081,.014,.015));for(let e of S)e.scale(r,r,r);return{head:d,detail:f,rest:S,mouth:[0,i+_*r,v*r]}}function ym(e,t){let{height:n,fur:r,dark:i,light:a}=e,o=(e,t)=>.26-.24*lm(e/.73)*um(t,0,.8),s=Q(r,44,e=>{let t=e.y,n=t+o(e.x,e.z)*(1-t*t)-.33*t*lm(t/.14),r=.153*(1-.095*n+.2*n*n)*Math.sqrt(Math.max(0,1-n*n))/Math.max(.001,Math.hypot(e.x,e.z));e.set(r*e.x,.344+.212*n,r*e.z)}),c=new J(i),l=new J(a);ls(s,(e,t,n)=>{let i=.344+.212*o(e/.153,n/.153);return new J(r).lerp(l,um(n,0,.14)).lerp(c,um(t,i-.005,i+.005))}),s.scale(...t).scale(n,n,n);let u=Z.sphere(.048,a,{at:[0,.174,-.132*t[2]],scale:[1,.95,.9]},28);return u.scale(n,n,n),{body:s,tail:u,tailRoot:[0,.174*n,-.105*n*t[2]]}}function bm({height:e,chub:t=1,dark:n},r){let i=r*.085*(1+(t-1)*.7),a=.074*(1+(t-1)*.5),o=Td(n,[[0,0],[.6,0],[.84,.004],[.96,.015],[1,.032],[.99,.045],[.96,.058],[.94,.074],[.97,.093],[1.045,.12],[1.065,.153],[1,.181],[.86,.21],[.67,.23],[.38,.245],[0,.25]]),s=o.attributes.position;for(let e=0;e<s.count;e++){let t=s.getY(e),n=1-um(t,.035,.127);s.setXYZ(e,i+s.getX(e)*a,t,.025*n+s.getZ(e)*(.083+.021*n))}let c=jo(o);o.dispose(),c.computeVertexNormals();let l=[];for(let e of[-.69,-.235,.235,.69]){let t=.025+.104*Math.sqrt(1-e*e);l.push(Z.sphere(.005,`#CDB8AF`,{at:[i+e*a,.034,t-.002],scale:[.94,1.8,.8],rot:[0,e,0]},10))}let u=`#655061`;l.push(Z.sphere(1,u,{at:[i,0,.009],scale:[.029,.003,.023]},18));for(let e of[-1,0,1])l.push(Z.sphere(1,u,{at:[i+.025*e,0,.059-.009*Math.abs(e)],scale:[.009,.003,.012]},12));for(let t of[c,...l])t.scale(e,e,e);return{foot:c,detail:l,pivot:[i*e,.2*e,.045*e]}}function xm(e,t){let n=e.height;return Q(e.dark,36,e=>{let t=(1-e.y)/2,n=.063+.016*lm((t-.16)/.2)+.022*lm((t-.855)/.19);e.set(n*e.x,.061-.296*t,1.08*n*e.z+.053*t*t)}).rotateZ(t*wd).scale(n,n,n)}var Sm={frame:gm,body(e,t){let n=ym(e,t);return{outlined:[n.body],tail:[n.tail],tailRoot:n.tailRoot}},arm:(e,t)=>({outlined:[xm(e,t)]}),leg(e,t){let{foot:n,detail:r,pivot:i}=bm(e,t);return{outlined:[n],plain:r,pivot:i}},head(e,t,{eye:n}){let r=vm(e,t,n);return{outlined:r.head,plain:r.detail,rest:r.rest,mouth:r.mouth,expressive:!0}},clothes:{fitted:[`tee`,`shirt`]},mouthTilt:()=>({talk:.42})},{smoothstep:Cm}=Se,wm=e=>Math.exp(-e*e),Tm=e=>new ze(e.map(e=>new x(...e)));function Em(e,t){let{position:n,color:r}=e.attributes;for(let e=0;e<n.count;e++){let i=t(n.getX(e),n.getY(e),n.getZ(e));r.setXYZ(e,i.r,i.g,i.b)}return e}function Dm(e,t,n,r){let i=Tm(t),a=new x,o=new x,s=new x,c=new x,l=t.every(([e])=>e===0),u=new x(0,0,1);return Q(e,24,e=>{let t=(1-e.y)/2;i.getPoint(t,a),i.getTangent(t,o),l?s.set(1,0,0):s.crossVectors(u,o).normalize(),c.crossVectors(o,s);let d=1.25*(1-t)**.34,f=e.x,p=e.z;e.copy(a).addScaledVector(s,n*d*f).addScaledVector(c,r*d*p)})}var Om=e=>.95+.22*wm((e+.685)/.47);function km(e,t){let n=Math.sqrt(Math.max(0,1-(e/Om(t))**2-t*t)),r=.18*wm(e/.36)*wm((t+.19)/.49),i=Cm(Math.abs(e),.12,.63);return n*(1+.8*Cm(-t,-.16+.29*i,.81)*wm((e/.9)**2)+r)}var Am=(e,{R:t,headY:n},{hatted:r})=>{let{fur:i,light:a,dark:o}=e,[s,c=s]=e.mane??[o],l=new J(a),u=new J(`#FA8891`),d=new J(e.ear??a),f=Q(i,112,e=>{e.x*=Om(e.y),e.z>0&&(e.z=km(e.x,e.y))}),p=new J(i),m=new J;Em(f,(t,n,r)=>{let i=Math.abs(t),a=.16+.12*Cm(n,.05,.68),o=Math.hypot(t/.88,(n+.59)/.425),s=Math.max(Cm(a-i,-.03,.03),1-Cm(o,.91,1.06)),c=e.blush===!1?0:wm((i-.62)/.3)*wm((n+.45)/.24),d=wm(t/.41)*wm((n+.27)/.2);return m.copy(p).lerp(l,s*Cm(r,.26,.66)).lerp(u,(.78*c+.49*d)*Cm(r,0,.65))});let h=[f],g=[];for(let e of[-1,1]){let t=Q(i,44,e=>{let t=1-.31*e.y;e.set(e.x*t,e.y,e.z*t-.81*Math.max(0,e.z)**5)});Em(t,(e,t,n)=>{let r=Math.hypot(e/(1-.31*t),t);return m.copy(p).lerp(d,Cm(n,0,.16)*(1-Cm(r,.48,.8)))}),h.push(t.scale(.255,.47,.2).rotateZ(-e*.37).rotateY(e*.5).translate(e*.743,.926,.09)),g.push(Z.sphere(.057,`#814039`,{at:[e*.174,-.274,km(.174,-.274)],rot:[-.34,e*.34,-e*.45],scale:[1,.71,.46]}))}let _=r?[Dm(s,[[0,.51,-.66],[0,.25,-.91],[0,-.73,-.86],[0,-1.46,-.395]],.6,.41),Dm(s,[[-.39,.54,.66],[-.12,.49,.84],[.13,.42,.92],[.28,.29,.97]],.115,.16),Dm(c,[[-.39,.55,.72],[-.11,.52,.89],[.17,.45,.97]],.068,.09)]:[Dm(s,[[0,.84,.48],[0,.995,.08],[0,.85,-.47],[0,.37,-.91]],.38,.18),Dm(s,[[0,.93,-.04],[0,.72,-.54],[0,.25,-.91],[0,-.73,-.86],[0,-1.46,-.395]],.6,.41),Dm(s,[[-.63,.77,.39],[-.15,.92,.49],[.25,.88,.66],[.32,.44,.89]],.245,.26),Dm(c,[[-.6,.72,.46],[-.21,.84,.65],[.1,.728,.84],[.21,.43,.97]],.18,.16),Dm(s,[[-.65,.69,.38],[-.38,.78,.65],[-.19,.69,.83],[-.16,.51,.89]],.136,.13),Dm(c,[[-.65,.67,.38],[-.51,.98,.44],[-.31,1.16,.46],[-.22,1.39,.47]],.145,.14)];for(let e of[-1,1]){_.push(Dm(c,[[0,.69,-.51],[e*.39,.49,-.9],[e*.62,.18,-1.04],[e*.72,-.38,-1.19]],.118,.16));for(let t=0;t<3;t++){let n=.67-t*.424;_.push(Dm(t===1?c:s,[[0,n,-.59],[e*.26,n-.3,-.86],[e*.5,n-.62,-1.055],[e*(.53-.085*t),n-.85-t*.145,-1.404+.294*t]],.224,.231))}}if(r)for(let e of _){let t=e.attributes.position;for(let e=0;e<t.count;e++){let n=t.getY(e);n>.45&&t.setY(e,.45+.15*Math.tanh((n-.45)/.15))}e.computeVertexNormals()}for(let e of[...h,...g,..._])e.scale(t,t,t).translate(0,n,0);let v=-.55,y=km(0,v),b=Tm(Array.from({length:13},(e,n)=>{let r=n/6-1,i=.26*r,a=v+.112*(r*r-.5);return[i*t,(a-v)*t,(km(i,a)-y+.005)*t]})),x=`#532725`,S=[cs(new dt(b,24,.016*t,8),x,{},!0)];for(let e of[0,1])S.push(Z.sphere(.02*t,x,{at:b.getPoint(e).toArray()}));if(e.open){let e=(e,n,r,i,a)=>Q(e,28,e=>{let t=n*e.x,o=v+.112*((t/.26)**2-.5)-r+e.y*(e.y>0?.01:i);e.set(t,o-v,km(t,o)-y+a*e.z)}).scale(t,t,t);S.push(e(`#7A2745`,.2,0,.12,.016),e(`#FF8FA8`,.1,.066,.036,.024))}return{outlined:h,plain:g,mane:_,eyesOn:[f],rest:S,mouth:[0,n+v*t,y*t],expressive:!0}};function jm(e,t,n=1,r=36){let i=Tm(t),a=new x;return Q(e,r,e=>{i.getPoint(Math.acos(e.y)/Math.PI,a);let t=a.x/(Math.hypot(e.x,e.z)||1);e.set(e.x*t,a.y,a.z+e.z*t*n)})}var Mm={frame({height:e,chub:t=1,outfit:n},r){let i=.167*e,a=.23*e;return{H:e,R:i,headY:a,shoulder:n?[.102*e*t,.489*e,0]:[.082*e*t,.511*e,0],eyeX:.49*i*r.spacing,eyeY:i*r.y,eyeSize:i*.21,lift:0,on:(e,t,n=0)=>[e,a+t,km(e/i,t/i)*i+n],turnTo:e=>[0,Math.asin(Se.clamp(e/i,-1,1)),0]}},head:Am,body:({fur:e,light:t,dark:n,mane:r,height:i},a)=>{let[o,s=o]=r??[n],c=jm(e,[[0,.7,0],[.061,.644,0],[.064,.574,0],[.094,.494,0],[.13,.391,.004],[.126,.3,0],[.084,.243,-.009],[0,.216,-.012]],1.12,64),l=new J(e),u=new J(t),d=new J,f=[Em(c,(e,t,n)=>{let r=.044+.046*wm((t-.355)/.13),i=1-Cm(Math.hypot(e/r,Math.max(0,.35-t)/.098),.87,1.12);return d.copy(l).lerp(u,i*Cm(n,0,.05))})];c.scale(i*a[0],i,i*a[2]);let p=[Dm(o,[[0,.33,-.091],[0,.282,-.205],[-.018,.205,-.236],[-.024,.122,-.216]],.077,.07)];for(let e of[-1,1])p.push(Dm(s,[[0,.32,-.15],[e*.036,.282,-.215],[e*.055,.209,-.26],[e*.06,.145,-.238]],.037,.046)),p.push(Dm(o,[[0,.32,-.16],[e*.021,.254,-.244],[e*.032,.213,-.29],[e*.039,.175,-.294]],.036,.038));for(let e of p)e.scale(i,i,i);return{outlined:f,tail:p,tailRoot:[0,.315*i,-.11*i]}},leg({height:e,fur:t,dark:n,chub:r=1},i){let a=jm(t,[[0,.345,-.025],[.056,.269,0],[.05,.201,0],[.035,.122,0],[.033,.055,0],[0,.025,0]],1.16),o=jm(n,[[0,.073,0],[.037,.054,0],[.044,.023,.007],[.035,.003,.008],[0,0,.008]],1.19),s=i*.068*e*r;return{outlined:[a,o].map(t=>t.scale(e,e,e).translate(s,0,0)),pivot:[s,.202*e,.012*e]}},arm({height:e,fur:t,dark:n},r){return{outlined:[jm(t,[[0,.038,0],[.041,-.006,0],[.039,-.094,.006],[.03,-.154,.02],[0,-.174,.025]]),Z.sphere(.037,n,{at:[0,-.167,.024],scale:[1,.96,1.05]},32)].map(t=>t.rotateZ(r*.584).scale(e,e,e))}},clothes:{tailored:`pony`,scale:{top:[.86,1,.94],sleeve:.78},fitted:[`tee`,`shirt`,`polo`,`blouse`,`dress`],skirt(e,t,n){return[Td(e,[[.207,.189],[.221,.185],[.224,.19],[.214,.218],[.184,.286],[.169,.333],[.16,.354]]).scale(t*n[0],t,t*n[2])]}},glasses:{out:.125,bridge:.035,tilt:-.42},voice:(e,{mouth:t})=>e.open?e=>void(t.scale.y=1+.45*e):void 0,wave:{lift:1.63,flap:.21},lips:`pony`},{smoothstep:Nm}=Se,Pm=e=>Math.exp(-e*e),Fm=e=>1.01+.2*e*e+.126*Pm((e+.45)/.34)+.29*Pm((e+1)/.32),Im=e=>.946+.17*e*e+.096*Pm((e+.38)/.45),Lm=(e,t)=>.128*Pm(e/.38)*Pm((t+.31)/.29);function Rm(e,t){let n=Math.sqrt(Math.max(0,1-(t/.97)**2-(e/Fm(t))**2));return n*Im(t)+Lm(e,t)*Nm(n,0,.5)}function zm({height:e,chub:t=1},n){let r=.253*e,i=.92*r;return{H:e,R:r,headY:i,shoulder:[.152*e*t,.448*e,0],eyeX:.425*r*n.spacing,eyeY:(n.y+.012)*r,eyeSize:.202*r,lift:0,on:(e,t,n=0)=>[e,i+t,Rm(e/r,t/r)*r+n],turnTo:e=>[0,Math.asin(Se.clamp(e/r,-1,1)),0]}}function Bm(e,t){return ls(Q(e,44,e=>{let n=(1-e.y)/2,r=t*(1.02-.31*n),i=e.x*(.337+.131*n),a=e.z*(.184+.071*n)-.04*e.x*e.x,o=.66+.506*Math.sin(1.86*n**.84);e.set(t*o+i*Math.cos(r)+a*Math.sin(r),.764-1.242*n+.095*t*i,.105+.19*n-i*Math.sin(r)+a*Math.cos(r))}),(t,n,r)=>new J(e).multiplyScalar(.77+.33*Nm(r,0,.6)+.14*Nm(-n,0,.46)))}var Vm=.82;function Hm(e){let t=e?-.545:-.492,n=Rm(0,t),r=Q(`#461D26`,48,r=>{let i=(e?.264:.234)*r.x,a=e?.121*r.y-.029+(.126-.052*r.y)*r.x**2:.014*r.y+.083*r.x**2;r.set(i,a,Rm(i,t+a)-n+.017*r.z+.003)}),i=[r];if(e){let e=new J(`#330F18`);ls(r,(t,n)=>new J(`#72202E`).lerp(e,Nm(n,-.135,.1)));let a=Q(`#EF7881`,32,e=>{let r=.143*e.x,i=-.078+.058*e.y+.017*e.x**2;e.set(r,i,Rm(r,t+i)-n+.014+.015*e.z)});i.push(a)}return{rest:i,lip:t,z:n}}function Um(e,t,n){let r=.13+.14*Nm(t,.12,.95),i=1-Nm(Math.abs(e),r-.05,r+.05),a=1-Nm(t+.08*Pm((Math.abs(e)-.43)/.28),-.22,-.11);return Math.max(i,a)*Nm(n,-.16,.42)}function Wm(e,{R:t,headY:n}){let{fur:r,light:i,ear:a=r,dark:o,puppyMarking:s=`patch`}=e,c=new ae(Math.PI/2-.163,.496,0,`YXZ`),l=[],u=Q(r,96,e=>{s===`patch`&&l.push(Nm(e.y,.893,.931)),e.x=.97*e.x-.156*e.z,e.normalize().applyEuler(c),e.y*=.97,e.x*=Fm(e.y),e.z=e.z*Im(e.y)+Lm(e.x,e.y)*Nm(e.z,0,.5)}),d=new J(i),f=new J(a),p=new J(`#FF818C`);ls(u,(t,n,i,a)=>{let o=Nm(i,.12,.68),c=e.blush===!1?0:Pm((Math.abs(t)-.64)/.192)*Pm((n+.273)/.124),u=Pm((Math.abs(t)-.976)/.156)*Pm((n-.23)/.45),m=new J(r).lerp(d,s===`blaze`?Um(t,n,i):o*.73);return s===`patch`&&m.lerp(f,.9*l[a]),m.lerp(p,o*.72*c).multiplyScalar(1-.32*u)});let m=[u,Bm(a,-1),Bm(a,1)];for(let[e,t,n]of[[-.125,.165,.228],[.068,.097,.164]])m.push(Q(s===`blaze`?i:r,28,r=>{let i=(r.y+1)/2,a=.182*(1.25-i);r.set(e+n*i*i+a*r.x,.862+(.108+t)*i-.048*i**6,.112+1.34*a*r.z-.169*i)}));let h=Q(i,56,e=>{let t=e.x*.336,n=-.325+.165*e.y+.04*Pm(t/.067)*Math.max(0,-e.y);e.set(t,n,1.038+.184*e.z-.68*t*t+.009*Pm((Math.abs(t)-.14)/.088))});m.push(ls(h,(e,t)=>new J(i).multiplyScalar(1-.27*Pm(e/.163)*Pm((t+.262)/.094))));let g=Q(o,40,e=>{let t=.143*e.x*(1+.305*e.y);e.set(t,-.222+.089*e.y-.012*e.y**2,1.212+.093*e.z-1.28*t*t)}),_=new J(`#DAB5A9`),v=[ls(g,(e,t,n)=>{let r=Pm((e-.034)/.071)*Pm((t+.175)/.019);return new J(o).lerp(_,Nm(n,1.218,1.266)*(.31*r+.05*Nm(t,-.24,-.143)))})],{rest:y,lip:b,z:x}=Hm(!!e.open);for(let e of[...m,...v])e.scale(t,t,t).translate(0,n,0);for(let e of y)e.rotateX(-.82).scale(t,t,t);return{head:m,detail:v,rest:y,mouth:[0,n+b*t,x*t]}}function Gm(e,t){let{height:n,fur:r,light:i}=e,a=new J(i),o=Q(r,44,e=>{let t=.19*(1-.175*e.y+.125*e.y**2);e.set(e.x*t,.334+.225*e.y,.943*t*e.z+.01)});ls(o,(e,t,n)=>{let i=Nm(n,0,.11)*(1-Nm(Math.hypot(e/.15,(t-.354)/.222),.75,1));return new J(r).lerp(a,i).multiplyScalar(1-.2*Nm(t,.417,.526))}).scale(...t).scale(n,n,n);let s=.124*t[2],c=[0,.219*n,-s*n];return{body:o,tail:[Q(`#FFFFFF`,36,e=>{let t=(1-e.y)/2,n=1.96*t,r=.052*(1.16-.39*t),i=.139+r*e.z;e.set(-.094*t*t+r*e.x,.358-i*Math.cos(n),-s-i*Math.sin(n))}).scale(n,n,n)],tailRoot:c}}function Km({height:e,fur:t,light:n},r){let i=Q(t,36,e=>{let t=(1-e.y)/2,n=.063+.017*Pm((t-.16)/.21)+.027*Pm((t-.861)/.195),r=Pm((Math.abs(e.x)-.235)/.092)*Nm(t,.78,.935),i=1.06*n*e.z+.049*t*t-.005*r*Nm(e.z,0,.29);e.set(n*e.x,.06-.262*t+.003*r,i)}),a=new J(n);return ls(i,(e,n)=>new J(t).lerp(a,Nm(-n,.095,.199))).rotateZ(r*wd).scale(e,e,e)}function qm({height:e,fur:t,light:n,ear:r=t,chub:i=1},a){let o=a*.093*(1+(i-1)*.7),s=1+(i-1)*.5,c=[[0,.051,.069],[.004,.062,.081],[.016,.07,.093],[.033,.074,.1],[.049,.075,.1],[.064,.074,.096],[.077,.072,.088],[.089,.071,.082],[.106,.071,.078],[.132,.075,.081],[.168,.08,.088],[.203,.083,.091],[.232,.077,.087],[.256,.063,.072],[.276,.039,.047],[.284,.015,.019]].map(([e,t,n])=>Array.from({length:56},(r,i)=>{let a=i*Math.PI/28,c=Math.sin(a),l=Math.cos(a),u=1-Nm(e,.04,.11),d=Pm((Math.abs(c)-.33)/.088)*Nm(l,.79,.93)*u;return new x(o+s*c*t,e,l*n+.026*u-.009*d)})),l=new J(n),u=ju(c,e=>new J(t).lerp(l,1-Nm(e.y,.038,.122)).multiplyScalar(1-.16*Nm(e.y,.086,.19))),d=new J(r).lerp(l,.18),f=[u,Z.sphere(1,d,{at:[o,0,.01],scale:[.034,.003,.026]},20)];for(let e of[-1,0,1])f.push(Z.sphere(1,d,{at:[o+e*.029,0,.066-.009*Math.abs(e)],scale:[.012,.003,.016]},16));for(let t of f)t.scale(e,e,e);return{parts:f,pivot:[o*e,.2*e,.04*e]}}var Jm={frame:zm,body(e,t){let n=Gm(e,t);return{outlined:[n.body],tail:n.tail,tailRoot:n.tailRoot}},arm:(e,t)=>({outlined:[Km(e,t)]}),clothes:{...rf(`puppy`),scale:{top:[1.22,1,1.22],sleeve:1.04},scarf(e,t,n){return[Z.torus(.171,.037,e,{at:[0,.496,.007],rot:[1.71,0,0]}),Z.rbox(.072,.17,.035,.016,e,{at:[.066,.396,.179],rot:[-.17,.32,-.19]})].map(e=>e.scale(t*n[0],t,t*n[2]))}},leg(e,t){let{parts:n,pivot:r}=qm(e,t);return{outlined:n,pivot:r}},head(e,t){let n=Wm(e,t);return{outlined:n.head,plain:n.detail,rest:n.rest,mouth:n.mouth,expressive:!0}},mouthTilt:()=>({rest:Vm,talk:Vm}),voice:(e,{mouth:t})=>e.open?e=>void(t.scale.y=1+.29*e):void 0,lips:`pony`,wave:{lift:1.37,flap:.28},armLiftScale:.65,radius:.19},{smoothstep:Ym,clamp:Xm}=Se,Zm=e=>Math.exp(-e*e),Qm=[-1,1],$m=e=>1.09+.16*Zm((e+.32)/.47)+.51*Zm((e+1)/.4),eh=e=>.95+.11*Zm((e+.45)/.43)+.38*Zm((e+1)/.37),th=(e,t)=>.14*Zm(e/.32)*Zm((t+.245)/.23)+.145*Zm((Math.abs(e)-.14)/.17)*Zm((t+.342)/.115);function nh(e){return e.y<0&&(e.y*=.94),e.x*=$m(e.y),e.z=e.z*eh(e.y)+th(e.x,e.y)*Ym(e.z,0,.6),e}function rh(e,t){let n=t<0?t/.94:t,r=e/$m(t);return nh(new x(r,n,Math.sqrt(Math.max(0,1-r*r-n*n)))).z}function ih(e,t){let n=e.height,r=.25*n,i=.92*r;return{H:n,R:r,headY:i,shoulder:[.137*n*(e.chub??1),.448*n,0],eyeX:.437*r*t.spacing,eyeY:(t.y-.032)*r,eyeSize:.213*r,lift:0,on:(e,t,n=0)=>[e,i+t,rh(e/r,t/r)*r+n],turnTo:e=>[0,Math.asin(Xm(e/r,-1,1)),0]}}function ah(e,t,n=nh){let r=new ze(t.map(e=>new x(...e))),i=t.length*7,a=new Ee(1,1,i,4),o=a.attributes.position,s=new x;for(let e=0;e<=i;e++){let{x:t,y:a,z:c}=r.getPoint(e/i),l=r.getTangent(e/i);for(let r=0;r<=4;r++){let u=(1-r/2)*c/Math.hypot(l.x,l.y),d=t-l.y*u,f=a+l.x*u;s.set(Math.sin(d)*Math.cos(f),Math.sin(f),Math.cos(d)*Math.cos(f)),n(s.multiplyScalar(1.005)),o.setXYZ(e+r*(i+1),s.x,s.y,s.z)}}return a.computeVertexNormals(),cs(a,e,{},!0)}function oh(e){let t=[ah(e,[[.335,0,0],[.56,0,.098],[.96,0,.082],[1.45,0,.055],[1.8,0,0]],e=>nh(e.set(-e.y,e.x,e.z))),ah(e,[[-.89,.595,0],[-.48,.72,.052],[0,.75,.055],[.48,.72,.052],[.89,.595,0]]),ah(e,[[-1.08,.86,0],[-.56,1,.045],[0,1.02,.052],[.56,1,.045],[1.08,.86,0]])];for(let n of Qm){let r=r=>t.push(ah(e,r.map(([e,t,r])=>[n*e,t,r])));r([[0,.605,.05],[.115,.55,.068],[.21,.39,0]]),r([[.96,.36,0],[.96,.12,.063],[1.07,-.15,.087],[.97,-.37,.072],[.76,-.52,0]]),r([[.795,.09,0],[.822,-.072,.047],[.765,-.207,.044],[.62,-.235,0]]),r([[1.41,.4,0],[1.39,.04,.086],[1.49,-.16,.095],[1.3,-.46,.065],[1.02,-.59,0]]),r([[1.91,.42,0],[1.86,.14,.073],[1.98,-.07,.102],[1.78,-.46,0]])}let n=n=>{let r=n.slice(0,-1).reverse().map(([e,t,n])=>[2*Math.PI-e,t,n]);t.push(ah(e,[...n,...r]))};return n([[2.1,.45,0],[2.61,.63,.081],[Math.PI,.7,.09]]),n([[2.13,-.09,0],[2.52,.2,.078],[2.82,.22,.086],[Math.PI,.285,.089]]),n([[2.2,-.48,0],[2.53,-.25,.083],[Math.PI,-.16,.09]]),t}function sh(e,t){let{fur:n,light:r,dark:i}=e,{R:a,headY:o}=t,s=new J(r),c=new J(i),l=new J(`#FF7878`),u=Q(n,96,nh),d=new J(n),f=new J;ls(u,(t,n,r)=>{let i=Math.abs(t),a=Math.hypot((i-.47+n*.085)/.302,(n-.085)/.512),o=-.295+.145*Zm(t/.23)+.091*Zm((i-.74)/.23)+.27*Zm((i-1.22)/.24),c=1-Ym(n,o-.052,o+.035),u=Zm((i-.622)/.167)*Zm((n+.343)/.135),p=Zm(t/.25)*Zm((n+.46)/.075);return f.copy(d).lerp(s,Math.max(c,1-Ym(a,.9,1.07))*Ym(r,-.14,.28)).lerp(l,e.blush===!1?0:.95*u*Ym(r,.2,.6)).multiplyScalar(1-.35*p*Ym(r,.45,.8))});let p=[u],m=oh(i),h=new J(e.ear??`#FF978A`);for(let e of Qm){let t=Q(n,48,e=>{e.z-=.81*Math.max(0,e.z)**5});ls(t,(t,n,r)=>{let i=Math.hypot(t,n);return r<0?f.copy(c).lerp(s,1-Ym(Math.hypot(t,n-.17),.38,.47)):f.copy(d).lerp(c,Ym(n+e*t*.2,.13,.58)).lerp(s,(1-Ym(i,.72,.92))*.95).lerp(h,1-Ym(i,.58,.73)).multiplyScalar(.77+.23*Ym(i,0,.66))}),p.push(t.scale(.366,.433,.232).rotateZ(-e*.46).rotateY(e*.37).translate(e*.926,.663,-.07));for(let[t,n]of[[.182,-.302],[.26,-.33],[.198,-.37]])m.push(Z.sphere(.011,`#A56E5B`,{at:[e*t,n,rh(t,n)],scale:[1,.86,.94]},10));for(let t of[-1,1]){let n=-.339+t*.027,r=new ze([new x(e*.24,n,rh(.24,n)),new x(e*.65,n+t*.055,1.045),new x(e*1.15,n-.09+.154*t,.75)]);m.push(cs(new dt(r,16,.0055,6),`#FFF6DE`,{},!0))}}let g=Q(`#FF6779`,36,e=>{e.x*=.135*(1+.48*e.y),e.y=-.232+.066*e.y-.017*Zm(e.x/.047),e.z=rh(e.x,e.y)+.076*e.z+.018});m.push(g);for(let e of[...p,...m])e.scale(a,a,a).translate(0,o,0);return{head:p,detail:m,...ch(t)}}function ch({R:e,headY:t}){let n=-.391,r=rh(0,n),i=[0,t+n*e,r*e],a=(e,t,i)=>new x(e,t,rh(e,n+t)-r+i),o=[],s=e=>o.push(cs(new dt(new ze(e),e.length*2,.009,8),`#57202A`,{},!0));s([a(0,.105,.005),a(0,.048,.005),a(0,0,.005)]);for(let e of Qm)s(Array.from({length:15},(t,n)=>{let r=n/14;return a(e*.32*r,.04*r-.053*Math.sin(Math.PI*r),.005)}));let c=(e,t,n,r,i)=>Q(e,36,e=>e.copy(a(t*e.x*(1+.23*e.y),r+n*e.y,i*e.z)));o.push(c(`#50172A`,.222,.151,-.144,.016),c(`#FA627C`,.131,.083,-.206,.025));for(let e of Qm)o.push(Q(`#FFF8DE`,18,t=>t.copy(a(e*.151+t.x*.023*(1+t.y*.58),-.065+.034*t.y,.017+.012*t.z))));for(let t of o)t.scale(e,e,e);return{mouth:i,rest:o}}function lh(e,t){let n=new ze([new x(...t),new x(-.15,.21,-.241),new x(-.276,.278,-.245),new x(-.336,.427,-.188),new x(-.398,.471,-.128)]),r=new J(e.dark),i=new J(e.light),a=cs(new dt(n,80,1,18),e.fur,{},!0),{position:o,normal:s,color:c}=a.attributes,l=new J;for(let t=0;t<=80;t++){let a=t/80,u=n.getPointAt(a),d=(.045+.008*Ym(a,.66,.98))*Math.sqrt(1-Xm((a-.91)/.09,0,1)**2);l.set(e.fur).lerp(r,Ym(Math.cos((a-.168)*32),-.02,.55)).lerp(i,Ym(a,.79,.82));for(let e=0;e<=18;e++){let n=t*19+e;o.setXYZ(n,u.x+d*s.getX(n),u.y+d*s.getY(n),u.z+d*s.getZ(n)),c.setXYZ(n,l.r,l.g,l.b)}}return a.computeVertexNormals(),a}function uh(e,t){let{height:n,fur:r}=e,i=new J(e.light),a=e=>{let t=.153*(1-.12*e.y+.24*e.y**2);return e.set(t*e.x,.341+.211*e.y,t*e.z)},o=Q(r,48,a),s=new J(r),c=new J;ls(o,(e,t,n)=>c.copy(s).lerp(i,Ym(n-e*e,.069,.11)));let l=[o];for(let t of[-.68,-.22,.24,.7])l.push(ah(e.dark,[[.86,t,0],[1.57,t+.095,.082],[2.53,t+.06,.089],[Math.PI,t-.04,.113],[3.75,t+.06,.089],[4.71,t+.095,.082],[5.42,t,0]],a));let u=ds(l);u.scale(...t).scale(n,n,n);let d=[0,.218,-.11*t[2]],f=lh(e,d).scale(n,n,n);return d[1]*=n,d[2]*=n,{body:u,tail:f,tailRoot:d}}function dh(e,t){let n=e.height,r=new J(e.light),i=e=>{let t=(1-e.y)/2,n=.063+.019*Zm((t-.13)/.21)+.035*Zm((t-.86)/.186);return e.set(n*e.x,.058-.276*t,n*e.z+.05*t*t)},a=Q(e.fur,48,i),o=new J(e.fur),s=new J;ls(a,(e,t)=>s.copy(o).lerp(r,1-Ym(t,-.147,-.134)));let c=[a];for(let n of[-.213,.235,.69])c.push(ah(e.dark,[[-.28*t,n+.108,0],[1.14*t,n-.02,.091],[2*t,n,.108],[3.39*t,n+.155,0]],i));return c.map(e=>e.rotateZ(t*wd).scale(n,n,n))}function fh(e,t){let{height:n,chub:r=1}=e,i=t*.084*(1+(r-1)*.7),a=.077*(1+(r-1)*.6),o=e=>e.set(a*e.x*(1-e.y*.27),.149+e.y*.122,.09*e.z),s=[Q(e.fur,42,o),Q(e.light,40,e=>{let t=Zm((Math.abs(e.x)-.32)/.1)*Ym(e.z,.52,.95);e.set(a*e.x,.034+(e.y<0?.034:.046)*e.y,.025+.101*e.z-.006*t)})];for(let n of[-.47,.063])s.push(ah(e.dark,[[0,n+.16,0],[t,n,.115],[2.3*t,n,.123],[3.21*t,n+.135,0]],o));for(let e of s)e.translate(i,0,0).scale(n,n,n);return{parts:s,pivot:[i*n,.2*n,.045*n]}}function ph(e,t,n){let r=Td(e,[[.126,.165],[.211,.15],[.222,.151],[.227,.159],[.217,.187],[.195,.238],[.168,.3],[.156,.33],[.134,.33]]),i=`#FFAC58`,a=Td(i,[[.15,.299],[.171,.299],[.171,.309],[.167,.332],[.145,.332]]),o=[Z.sphere(.018,`#FFF6D2`,{at:[0,.316,.188]})];for(let e of Qm)o.push(Z.sphere(.03,i,{at:[e*.031,.316,.169],scale:[1.16,.85,.55],rot:[0,.12*e,e*.23]},24));return[r,a,...o].map(e=>e.scale(...n).scale(t,t,t))}var mh={frame:ih,body(e,t){let n=uh(e,t);return{outlined:[n.body],tail:[n.tail],tailRoot:n.tailRoot}},arm:(e,t)=>({outlined:dh(e,t)}),leg(e,t){let{parts:n,pivot:r}=fh(e,t);return{outlined:n,pivot:r}},head(e,t){let n=sh(e,t);return{outlined:n.head,plain:n.detail,rest:n.rest,mouth:n.mouth}},clothes:{fitted:[`tee`,`shirt`],tailored:`tiger`,skirt:ph},highBrow:!0,voice:(e,{mouth:t})=>e=>void(t.scale.y=1+.35*e)};function hh(t){switch(t.species){case`bear`:return Af;case`monkey`:return i(t)?cm:void 0;case`fox`:return bp;case`tiger`:return mh;case`dragon`:return op;case`pony`:return Mm;case`hen`:return $p;case`panda`:return e(t)?Sm:void 0;case`puppy`:return Jm;case`buffalo`:return t.sculpted?qd:void 0}}function gh(e,t,n){let r=new Oe;r.moveTo(e*.46,.82);let i=(t,n,i,a,o,s)=>r.bezierCurveTo(e*t,n,e*i,a,e*o,s);i(.65,.91,.76,.98,.82,1.12),i(.88,1.32,.98,1.36,1.1,1.37),i(1.24,1.37,1.23,1.6,1.25,1.58),i(1.29,1.58,1.28,1.44,1.36,1.44),i(1.44,1.44,1.47,1.68,1.51,1.68),i(1.54,1.67,1.54,1.45,1.62,1.45),i(1.68,1.45,1.74,1.57,1.77,1.57),i(1.81,1.57,1.79,1.42,1.84,1.35),i(1.94,1.24,1.98,1.11,1.87,1.02),i(1.68,.84,1.29,.76,.96,.94),i(.84,1,.66,.78,.46,.67),r.closePath();let a=new _(r,{depth:.18,bevelSize:.025,bevelThickness:.045,bevelSegments:3,curveSegments:6});return a.translate(-e*.46,0,-.09),cs(a,`#E4C495`,{at:[e*.46*t,n,-.13*t],rot:[0,e*.31,0],scale:[t,t,t]})}function _h(e,t,n){let r=(n,r,i)=>{let a=(r+1)/2,o=n*(.074+.105*a),s=i*.042;return[t[0]+e*(.8*o-.6*s-.25*a*a),t[1]+e*(.6*o+.8*s-.072*Math.sin(Math.PI*a)+.155*a*a),t[2]-e*a*.38]},i=Z.sphere(1,n,{},48),a=i.attributes.position;for(let e=0;e<a.count;e++)a.setXYZ(e,...r(a.getX(e),a.getY(e),a.getZ(e)));i.computeVertexNormals();let o=[],s=[];for(let e of[-1,1])for(let t of[-1,1])for(let n=-3;n<=3;n++){let i=n*.235,a=Math.sqrt(.9**2-(Math.abs(i)+.02)**2);for(let n=0;n<=20;n++){let c=a*(2*n/20-1),l=o.length/3;for(let n of[-1,1]){let a=i+n*.02,s=(c-t*a)*Math.SQRT1_2,l=(t*c+a)*Math.SQRT1_2,u=e*(Math.sqrt(1-s*s-l*l)+.024);o.push(...r(s,l,u))}n>0&&(e>0?s.push(l-2,l,l-1,l-1,l,l+1):s.push(l-2,l-1,l,l-1,l+1,l))}}let c=new Le;return c.setAttribute(`position`,new N(o,3)),c.setIndex(s),c.computeVertexNormals(),[i,cs(c,`#4A3028`,{},!0)]}var vh=`#7A2745`,yh=`#FF8FA8`,bh=`#F291B4`,xh=(e,t,n)=>`#`+new J(e).lerp(new J(t),n).getHexString(),Sh=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)},Ch=[.138,.455,-.006],wh=[0,.215,-.125],Th=.125,Eh=.97;function Dh(e){let t=Math.max(0,Math.min(1,(e-Th)/.475));return .186*Math.max(0,1-(2*t-1)**2)**.4*(1-.36*Sh(.35,.95,t))}function Oh(e){let t=(e-Th)/.475;return .016*Math.exp(-(((t-.52)/.22)**2))-.014*Math.exp(-(((t-.14)/.16)**2))}function kh(e,t,n,r){let i=Dh(e)+n;return r.set(i*Math.sin(t),e,i*Math.cos(t)*Eh+Oh(e))}function Ah(e,t,n,r,i,a){let o=r?n:n+1,s=new Float32Array((t+1)*o*3),c=new x;for(let e=0;e<=t;e++)for(let t=0;t<o;t++)i(e,t,c),s.set([c.x,c.y,c.z],(e*o+t)*3);let l=[];for(let e=0;e<t;e++)for(let t=0;t<n;t++){let n=e*o+t,r=e*o+(t+1)%o,i=(e+1)*o+(t+1)%o,a=(e+1)*o+t;l.push(n,r,i,n,i,a)}let u=new Le;return u.setAttribute(`position`,new Pe(s,3)),u.setIndex(l),u.computeVertexNormals(),cs(u,e,a,!0)}function jh(e,t,n,r,i,a){return Q(e,24,e=>{let a=(e.y+1)/2,o=1.15-.95*a**1.3;e.set(e.x*n*o,a*t,e.z*r*o-i*t*a*a)},a)}function Mh(e){let t=e.height,n=[t,t,t],r=[],i=[],a=new x;r.push(Q(e.fur,48,e=>{kh(Th+.475*(e.y+1)/2,Math.atan2(e.x,e.z),0,e)},{scale:n}));let o=.4,s=e=>1.02*(e>=o?1:Math.sqrt(Math.max(0,1-((o-e)/.2)**2)));i.push(Ah(e.light,30,28,!1,(e,t,n)=>{let r=.2+e/30*.38499999999999995;kh(r,(t/28*2-1)*s(r),.004,n)},{scale:n}));let c=e.ear??xh(e.dark,e.fur,.48);for(let n of[-1,1]){let i=oc(n,r),a=n*.066;r.push(Z.sphere(.052*t,e.fur,{at:[a*t,.162*t,-.004*t],scale:[1,1.15,1.05]},24)),r.push(Z.capsule(.0175*t,.1*t,c,{at:[a*t,.078*t,-.004*t]})),r.push(Z.sphere(.026*t,c,{at:[a*t,.024*t,0],scale:[1,.85,1.1]},16));for(let e of[-.48,0,.48]){let i=e?.062:.074;r.push(Z.capsule(.0165*t,i*t,c,{at:[(a+Math.sin(e+n*.1)*(i/2+.012))*t,.0175*t,Math.cos(e+n*.1)*(i/2+.012)*t],rot:[Math.PI/2,0,-(e+n*.1)]}))}r.push(Z.capsule(.015*t,.03*t,c,{at:[a*t,.017*t,-.035*t],rot:[Math.PI/2,0,0]})),i()}let l=e.outfit;if(l){let e=[[.226,.002],[.218,.02],[.222,.031],[.236,.03],[.258,.02],[.285,.013]];for(let t=1;t<=12;t++)e.push([.285+t/12*(.506-.285),.013-t/12*.003]);e.push([.514,.002]),r.push(Ah(l.color,e.length-1,48,!0,(t,n,r)=>{kh(e[t][0],n/48*Math.PI*2-Math.PI,e[t][1],r)},{scale:n})),r.push(Z.torus((Dh(.506)+.013)*t,.013*t,xh(l.color,`#FFFFFF`,.6),{at:[0,.506*t,Oh(.506)*t],rot:[Math.PI/2,0,0],scale:[1,Eh,1]}));for(let e of[.43,.36])kh(e,0,.014,a),i.push(Z.sphere(.0105*t,`#FFE7A8`,{at:[0,a.y*t,a.z*t],scale:[1,1,.6]},12))}return{main:r,plain:i}}var Nh=.05;function Ph(e){let t=e.height,n=[t,t,t],r=`#C98A55`,i=e.outfit?.014:.004,a=-1.02,o=.292,s=.22000000000000003/(Dh(.512)-Dh(o)*Math.sin(a)),c=e=>{let t=.4;for(let n=0;n<40;n++)t+=.5*(o+s*(Dh(t)*Math.sin(e)-Dh(o)*Math.sin(a))-t);return t},l=Array.from({length:96},(e,t)=>{let n=t/96*Math.PI*2;return kh(c(n),n,i,new x)}),u=new x,d=new x,f=new x,p=e=>.013999999999999999*(1-e**6)**.5-.005,m=Ah(r,10,96,!0,(e,t,n)=>{let r=l[t];u.subVectors(l[(t+1)%96],l[(t+96-1)%96]).normalize();let a=Math.atan2(r.x,(r.z-Oh(r.y))/Eh),o=kh(r.y+.004,a,i,d).sub(f.copy(kh(r.y-.004,a,i,n))).clone();d.set(Math.cos(a)*Eh,0,-Math.sin(a)).cross(o).normalize(),f.crossVectors(d,u).normalize();let s=e/10*2-1;n.copy(r).addScaledVector(f,s*.0165),kh(n.y,Math.atan2(n.x,(n.z-Oh(n.y))/Eh),i+p(s),n)},{scale:n}),h=kh(.3,a,i+.03,new x),g=Math.sin(a),_=Math.cos(a),v=(e,n,r)=>[(h.x+e*_+r*g)*t,(.222+n)*t,(h.z-e*g+r*_)*t],y=[0,a,0];return{main:[Z.rbox(.16*t,.13*t,.07*t,.02*t,r,{at:v(0,0,0),rot:y}),Z.rbox(.168*t,.06*t,.078*t,.02*t,`#A86E44`,{at:v(0,.05,.002),rot:y})],plain:[Z.box(.09*t,.05*t,.008*t,`#FFFFFF`,{at:v(.01,.09,.006),rot:[0,a,.12]}),Z.box(.022*t,.022*t,.004*t,`#FF6FAE`,{at:v(.034,.1,.011),rot:[0,a,.12]})],strap:m}}function Fh(e,t){let n=e.height,r=xh(e.fur,`#1D1730`,.32),i=[];for(let[e,a]of[.16,.36,.58].entries())i.push(jh(r,(.24-e*.026)*n,.04*n,.034*n,0,{at:[t*(.03-e*.003)*n,(-.115+e*.012)*n,(-.02-e*.014)*n],rot:[Math.PI+a,0,0]}));i.push(Q(e.fur,36,e=>{let n=(e.y+1)/2,r=.5+.62*Math.sin(Math.PI*Math.min(1,n*.95+.05)**1.5);e.set(t*(.012+.034*Math.sin(Math.PI*(1-n)*.85))+e.x*.052*r,.04-.3*(1-n),-.004-.04*(1-n)**1.6+e.z*.076*r)},{scale:[n,n,n]}));for(let e of i)e.rotateY(-t*.32);return e.outfit&&i.push(Z.sphere(.06*n,e.outfit.color,{at:[t*.024*n,-.006*n,-.002*n],scale:[1,.92,1.14]},28)),i}function Ih(e,t){let n=e.height,r=xh(e.fur,`#1D1730`,.32),i=[];for(let[a,o,s]of[[-.34,.2,r],[.34,.2,r],[0,.235,e.fur]])i.push(jh(s,o*n,.046*n,.022*n,-.08,{at:[t[0]+Math.sin(a)*.012*n,t[1]+.02*n,t[2]+.02*n],rot:[Math.PI+.72,a,0],order:`YXZ`}));return i}function Lh({R:e,headY:t},n,r,i,a){let o=new x(...r).normalize(),s=new x(0,1,0).cross(o).normalize(),c=new x().crossVectors(o,s);return Ah(n,8,44,!0,(n,r,l)=>{let u=-(r/44)*Math.PI*2,d=i(u)*n/8;l.copy(o).multiplyScalar(Math.cos(d)).addScaledVector(s,Math.cos(u)*Math.sin(d)).addScaledVector(c,Math.sin(u)*Math.sin(d)),l.multiplyScalar(e*(1+a)),l.y+=t})}var Rh={from:.7,long:.92,drop:.66,wide:.295,tall:.415},zh=Rh.wide/.4;function Bh(e){let t=-Rh.drop*2.1*e**1.1,n=Rh.long,r=Math.hypot(t,n);return{y:-.04-Rh.drop*e**2.1,z:Rh.from+n*e,ny:n/r,nz:-t/r,pitch:Math.atan2(-t,n)}}function Vh(e,t,n){let{R:r,headY:i}=t,a=(e,t,n)=>[r*e,i+r*t,r*n],o=[Z.sphere(r,e.fur,{at:a(0,0,0)},48)],s=[],c=n?[[0,.5,-.76,.52,-1.1,0]]:[[0,.78,.34,.5,-.3,.06],[-.2,.76,.16,.56,-.56,.34],[.2,.75,.12,.52,-.6,-.36],[0,.82,-.02,.86,-.72,-.05],[-.16,.74,-.28,.66,-1,.24],[.15,.72,-.34,.7,-1.12,-.2],[0,.62,-.58,.64,-1.45,0]];for(let[t,n,i,s,l,u]of c)o.push(jh(e.fur,s*r,.19*r,.13*r,.24,{at:a(t,n,i),rot:[l,0,u]}));for(let t of[-1,1])o.push(jh(e.fur,.5*r,.16*r,.1*r,-.14,{at:a(t*.72,-.3,-.5),rot:[Math.PI+.42,0,-t*.22]})),o.push(jh(e.fur,.46*r,.15*r,.1*r,-.14,{at:a(t*.42,-.36,-.78),rot:[Math.PI+.62,0,-t*.12]}));if(o.push(jh(e.fur,.5*r,.16*r,.1*r,-.14,{at:a(0,-.34,-.88),rot:[Math.PI+.7,0,0]})),s.push(Lh(t,e.light,[0,-.84,.54],e=>1/Math.hypot(Math.cos(e)/.98,Math.sin(e)/.6),.006)),e.blush!==!1)for(let e of[-1,1])s.push(Lh(t,bh,[e*.74,-.33,.6],e=>1/Math.hypot(Math.cos(e)/.2,Math.sin(e)/.115),.012));let l=new J(xh(e.dark,`#FFD84A`,.7)),u=new J(e.dark),d=new J(xh(e.dark,`#E8382A`,.62)),f=new J,p=[],m=[],h=(t,n,a)=>(p.length=m.length=0,cp(e.dark,44,e=>{let r=(e.z+1)/2,i=Math.hypot(e.x,e.y),[a,o]=i>1e-5?n(r,e.x/i,e.y/i):[0,0],s=Bh(r*t);p.push(r),m.push(i>1e-5?e.y/i:0),e.set(a,s.y+o*s.ny,s.z+o*s.nz)},(e,t)=>`#`+a(p[t],m[t]).getHexString(),{at:[0,i,0],scale:[r,r,r]})),g=e=>(1-e**4)**.5,_=e=>Rh.wide*g(e)*(1-.24*e),v=e=>Rh.tall*g(e)*(1-.34*e)*(1+.14*Math.sin(Math.PI*Math.min(1,e/.6))),y=h(1,(e,t,n)=>[_(e)*t*(n>0?1-.42*n*n:1),n>0?v(e)*n:(.06+.5*Sh(.72,1,e))*v(e)*n],(e,t)=>f.copy(u).lerp(l,Sh(.1,.8,t)*(1-Sh(.4,.85,e))).lerp(d,.95*Sh(.42,.95,e))),b=h(.9,(e,t,n)=>[.9*_(e)*t*(n<0?1-.2*n*n:1),.3*zh*g(e)*(1-.25*e)*(n<0?n:.05*n)],e=>f.copy(u).lerp(d,.3+.65*Sh(.35,.95,e))),S=Q(vh,28,e=>{let t=(e.z+1)/2,n=Math.hypot(e.x,e.y),r=Bh(t*.86),i=zh*(n>1e-5?.012+.02*e.y/n:.012);e.set(n>1e-5?.76*_(t)*e.x/n:0,r.y+i*r.ny,r.z+i*r.nz)},{at:[0,i,0],scale:[r,r,r]}),C=Bh(.42),w=Z.sphere(r,yh,{at:a(0,C.y+.035*zh,C.z),rot:[C.pitch,0,0],scale:[.14*zh,.03*zh,.36*zh]},20),T=Bh(.36),E=[-1,1].map(t=>Z.sphere(.027*r,xh(e.dark,`#8A3A22`,.6),{at:a(t*_(.36)*.86,T.y+v(.36)*.5,T.z),rot:[T.pitch,t*.9,0],scale:[.5,.7,1.3]},12)),D=xh(e.dark,`#6E2420`,.78),O=.1;for(;Math.hypot(_(O)*.99,Bh(O).y,Bh(O).z)<1.035;)O+=.005;let k=[-1,1].map(e=>{let t=[];for(let n=0;n<=14;n++){let a=O+(.93-O)*(n/14),o=Bh(a);t.push(new x(e*_(a)*.99*r,i+o.y*r,o.z*r))}let n=new ze(t),a=new dt(n,40,.017*r,6),o=a.attributes.position,s=new x,c=new x;for(let e=0;e<o.count;e++){let t=Math.floor(e/7)/40;n.getPointAt(t,c),s.fromBufferAttribute(o,e).lerp(c,1-Math.sqrt(Math.min(1,t/.12,(1-t)/.12))),o.setXYZ(e,s.x,s.y,s.z)}return cs(a,D,{},!0)}),A=Bh(O-.04);return{main:o,plain:s,beakTop:[y],beakTopPlain:[...E,...k],jaw:[b],jawPlain:[S,w],jawAt:a(0,A.y,A.z),mouth:a(0,Bh(.3).y,Bh(.3).z)}}var Hh=[1.1,.98,1],Uh=`#EBD3A8`,Wh=`#FFF8EC`,Gh=`#3A2E40`;function Kh(e,t,n){let r=new x(.62*e*t,n+.4*t,-.06*t),i=.62*t,a=-.22-Math.PI/2,o=(n,o=new x)=>{let s=a+2.15*n;return o.set(e*i*(Math.cos(s)-Math.cos(a)),i*(Math.sin(s)-Math.sin(a)),-.1*t*n*n).add(r)},s=new x,c=new x,l=new x,u=new x,d=new x(0,0,1),f=[],p=new J(Wh),m=new J(Uh);return cp(Uh,40,e=>{let n=(e.y+1)/2;o(n,s),c.copy(o(Math.min(1,n+.02),l)).sub(o(Math.max(0,n-.02),u)).normalize(),l.crossVectors(c,d).normalize(),u.crossVectors(l,c).normalize();let r=Math.max(1e-4,1-e.y*e.y)**-.35,i=(.045+.165*(1-n)**.85)*t*Math.min(1.6,r),a=e.x*i,p=e.z*i;f.push(n),e.set(s.x+l.x*a+u.x*p,s.y+l.y*a+u.y*p,s.z+l.z*a+u.z*p)},(e,t)=>`#`+m.clone().lerp(p,Math.min(1,Math.max(0,(f[t]-.35)/.55))).getHexString(),{})}function qh(e,t){let{R:n,headY:r}=t,i=(e,t,i)=>[n*e,r+n*t,n*i],a=[Z.sphere(n,e.fur,{at:i(0,0,0),scale:Hh},44)],o=[];for(let t of[-1,1]){a.push(Kh(t,n,r));let s=e=>{let n=(e.x*t+1)/2;e.y*=1.05-.4*n**1.6,e.z*=1-.4*n};a.push(Q(e.fur,32,s,{at:i(+t,.1,-.06),rot:[0,-t*.35,-t*.38],scale:[.34*n,.19*n,.1*n]})),o.push(Q(e.ear??e.light,24,s,{at:i(t*1.03,.095,0),rot:[0,-t*.35,-t*.38],scale:[.24*n,.12*n,.05*n]}))}a.push(Q(e.light,40,e=>{e.x*=1-.12*e.y,e.z*=1-.15*Math.max(0,e.y)},{at:i(0,-.37,.7),scale:[.45*n,.31*n,.37*n]}));for(let e of[-1,1])o.push(Q(Gh,16,e=>{e.x*=1+.2*e.y},{at:i(e*.15,-.29,1.035),rot:[-.3,e*.32,e*.45],scale:[.065*n,.042*n,.03*n]}));return{main:a,plain:o,mouth:i(0,-.53,1)}}var Jh=76,Yh=30,Xh=.4,Zh=.74,Qh=.98,$h=[1.25,1.16,1.14],eg=-.05,tg=.915;function ng(e,{R:t,headY:n}){let r=new J(e),i=r.clone().multiplyScalar(.8),a=r.clone().lerp(new J(`#E2AE84`),.5),s=r.clone().multiplyScalar(.66),l=2387,u=new Float32Array(l*2*3),d=new Float32Array(l*2*3),f=new J;for(let e=0;e<2;e++)for(let p=0;p<=Yh;p++)for(let m=0;m<=Jh;m++){let h=m/Jh,g=p/Yh,_=Math.min(1,g/Xh)*(Math.PI/2),v=Math.max(0,(g-Xh)/.6),y=c((_-Zh)/(Math.PI/2-Zh))**.8,b=Qh*y+.5*v**1.3,x=b+h*(Math.PI*2-b*2),S=Math.min(x-b,Math.PI*2-b-x),C=Math.sqrt(Math.min(1,S/.42)),w=o(1,C,c(_/.3)),T=Math.max(0,-Math.cos(x)),E=Math.sqrt(1-v**4),D=1+.035*Math.exp(-(((_-1.05)/.3)**2)-((S-.45)/.35)**2),O=o(o(.955,tg,y),1,w)*D;e&&(O*=1-.1*w*E);let k=1-v*(.08+.26*T)-.05*v**4,A=1.3+.22*T+.035*Math.sin(x*9),j=$h[0]*O*k*Math.sin(_)*Math.sin(x),M=eg+$h[2]*O*k*Math.sin(_)*Math.cos(x),ee=v>0?-v*A:$h[1]*O*Math.cos(_),N=(e*l+p*77+m)*3;if(u[N]=j*t,u[N+1]=n+ee*t,u[N+2]=M*t,e)f.copy(s);else{f.copy(i).lerp(r,c(g/.45));let e=Math.exp(-(((S-.2)/.11)**2));for(let t of[1.55,2.2,2.75,3.6,4.15,4.8])e=Math.max(e,.7*Math.exp(-(((x-t)/.07)**2)));f.lerp(a,e*c((g-.12)/.4)*.85)}d[N]=f.r,d[N+1]=f.g,d[N+2]=f.b}let p=[];for(let e=0;e<2;e++){let t=(t,n)=>e*l+n*77+t;for(let n=0;n<Yh;n++)for(let r=0;r<Jh;r++){let i=t(r,n),a=t(r,n+1),o=t(r+1,n+1),s=t(r+1,n);e?p.push(i,o,a,i,s,o):p.push(i,a,o,i,o,s)}}let m=new Le;return m.setAttribute(`position`,new Pe(u,3)),m.setAttribute(`color`,new Pe(d,3)),m.setIndex(p),m.computeVertexNormals(),m}function rg({height:e,fur:t},n){let r=Z.sphere(1,t,{},24),i=r.attributes.position;for(let t=0;t<i.count;t++){let r=(1+i.getY(t))/2;i.setXYZ(t,n[0]+e*(i.getX(t)*(.13-.09*r)+.1*r*r),n[1]+e*(i.getZ(t)*(.054-.03*r)-.125*r),n[2]+e*(.045-.45*r))}return r.computeVertexNormals(),r}var ig=`#3E4C8A`,ag=`#4A5A9C`,og=`#2B3566`,sg=`#FFC83D`,cg=1.12;function lg(e,t){let n=new _t().makeTranslation(0,t+.56*e,-.01*e).multiply(new _t().makeRotationX(-.12)),r=(t,n,r)=>[t*e,n*e,r*e],i=[Z.cyl(.67*e,.73*e,.44*e,ig,{at:r(0,.22,0)},48),Z.cyl(.81*e,.69*e,.13*e,ag,{at:r(0,.475,-.01)},48),Z.sphere(.8*e,ag,{at:r(0,.53,-.01),scale:[1,.1,1]},48),Q(og,56,t=>{let n=t.x*cg,r=Math.sqrt(Math.max(0,1-t.x*t.x)),i=r>1e-4?(t.z/r+1)/2:0,a=.39*r**1.15,o=.62+(.08+a)*i,s=.032*Math.sign(t.y)*Math.min(1,Math.abs(t.y)*1.5)**.6,c=.205-.66*a*i**1.25+s;t.set(Math.sin(n)*o*e,c*e,Math.cos(n)*o*e)}),Z.sphere(.11*e,sg,{at:r(0,.335,.69),scale:[1,1,.5]},24)];for(let e of i)e.applyMatrix4(n);return i}var ug={R:.235,headY:.24,eyeX:.51,eyeYaw:.36,eyeY:.155,eyeSize:.28,shoulder:[.096,.432,0],tail:[0,.2,-.085]},dg=`#B8475F`,fg=`#FF8FA8`,pg=`#7C2B4C`,mg=`#3A2233`,hg=e=>Math.max(0,Math.min(1,e)),gg=(e,t,n)=>{let r=hg((n-e)/(t-e));return r*r*(3-2*r)};function _g(e){let t=e.length,n=e.map((n,r)=>{let i=e[Math.max(0,r-1)],a=e[Math.min(t-1,r+1)];return(a[1]-i[1])/(a[0]-i[0])});return r=>{if(r<=e[0][0])return e[0][1];if(r>=e[t-1][0])return e[t-1][1];let i=0;for(;r>e[i+1][0];)i++;let a=e[i+1][0]-e[i][0],o=(r-e[i][0])/a,s=o*o,c=s*o;return(2*c-3*s+1)*e[i][1]+(c-2*s+o)*a*n[i]+(-2*c+3*s)*e[i+1][1]+(c-s)*a*n[i+1]}}var vg=(e,t,n)=>Math.sqrt(Math.max(0,1-hg((e-t)/(n-t))**2));function yg(e){let t=e;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}var bg=e=>{let t=new J(e);return(e,n,r,i)=>void i.copy(t)};function xg(e,t,n,r){let i=(t+1)*n,a=new Float32Array((i+2)*3),o=new Float32Array((i+2)*3),s=new x,c=new J,l=[new x,new x];for(let i=0;i<=t;i++)for(let u=0;u<n;u++){e(i/t,u/n,s);let d=(i*n+u)*3;a[d]=s.x,a[d+1]=s.y,a[d+2]=s.z,r(i/t,u/n,s,c),o[d]=c.r,o[d+1]=c.g,o[d+2]=c.b,i===0&&l[0].addScaledVector(s,1/n),i===t&&l[1].addScaledVector(s,1/n)}l.forEach((e,t)=>{a.set([e.x,e.y,e.z],(i+t)*3),r(t,0,e,c),o.set([c.r,c.g,c.b],(i+t)*3)});let u=[];for(let e=0;e<t;e++)for(let t=0;t<n;t++){let r=e*n+t,i=e*n+(t+1)%n,a=(e+1)*n+(t+1)%n,o=(e+1)*n+t;u.push(r,i,a,r,a,o)}let d=t*n;for(let e=0;e<n;e++)u.push(i,(e+1)%n,e),u.push(i+1,d+e,d+(e+1)%n);let f=0,p=new x,m=new x,h=new x;for(let e=0;e<u.length;e+=3)p.fromArray(a,u[e]*3),m.fromArray(a,u[e+1]*3),h.fromArray(a,u[e+2]*3),f+=p.dot(m.cross(h));if(f<0)for(let e=0;e<u.length;e+=3)[u[e+1],u[e+2]]=[u[e+2],u[e+1]];let g=new Le;return g.setAttribute(`position`,new Pe(a,3)),g.setIndex(u),g.computeVertexNormals(),g.setAttribute(`color`,new Pe(o,3)),g}function Sg(e,t,n){let r=.002,i=e(t,n,new x),a=e(Math.min(1,t+r),n,new x).sub(e(Math.max(0,t-r),n,new x)).multiplyScalar(1/(Math.min(1,t+r)-Math.max(0,t-r))),o=e(t,n+r,new x).sub(e(t,n-r,new x)).multiplyScalar(.5/r),s=new x().crossVectors(a,o).normalize(),c=e(t,n+.5,new x).add(i).multiplyScalar(.5);return s.dot(c.sub(i))>0&&s.negate(),{p:i,n:s,du:a,dv:o}}function Cg(e,t,n,r,i,a,o=1,s=0,c=14,l=1){let{p:u,n:d,du:f,dv:p}=Sg(e,t,n),m=f.clone().normalize(),h=new x().crossVectors(d,m).normalize(),g=f.dot(f),_=f.dot(p),v=p.dot(p),y=Math.max(1e-12,g*v-_*_),b=new x,S=[u.x+d.x*a,u.y+d.y*a,u.z+d.z*a],C=new x;for(let i=1;i<=l;i++)for(let u=0;u<c;u++){let x=u/c*Math.PI*2,w=Math.cos(x)*r*o*i/l,T=Math.sin(x)*r*i/l,E=w*Math.cos(s)-T*Math.sin(s),D=w*Math.sin(s)+T*Math.cos(s);b.copy(m).multiplyScalar(E).addScaledVector(h,D);let O=f.dot(b),k=p.dot(b);e(hg(t+(v*O-_*k)/y),n+(g*k-_*O)/y,C),S.push(C.x+d.x*a,C.y+d.y*a,C.z+d.z*a)}let w=[],T=new x().fromArray(S,3).sub(u),E=new x().fromArray(S,6).sub(u),D=T.cross(E).dot(d)>0,O=(e,t,n)=>D?w.push(e,t,n):w.push(e,n,t),k=(e,t)=>1+(e-1)*c+t%c;for(let e=0;e<c;e++){O(0,k(1,e),k(1,e+1));for(let t=1;t<l;t++)O(k(t,e),k(t+1,e),k(t+1,e+1)),O(k(t,e),k(t+1,e+1),k(t,e+1))}let A=new Le;A.setAttribute(`position`,new Pe(new Float32Array(S),3)),A.setIndex(w),A.computeVertexNormals();let j=S.length/3,M=new Float32Array(j*3),ee=new J(i);for(let e=0;e<j;e++)M.set([ee.r,ee.g,ee.b],e*3);return A.setAttribute(`color`,new Pe(M,3)),A}var wg=.84;function Tg(e,t,n){let r=new x,i=new x;return(a,o,s)=>{if(a<=wg)return e(a/wg,o,s);let c=(a-wg)/.16000000000000003;return e(1,o,r),t(1-n*c,o,i),s.copy(r).lerp(i,c*(2-c))}}var Eg=e=>{let t=new J(e),n=new J(Ag(e,mg,.34));return(e,r,i,a)=>void a.copy(t).lerp(n,gg(wg,.9099999999999999,e))},Dg=new x(1,0,0);function Og(e,t){let n=[],r=new x,i=new x,a=(t,n)=>n.copy(e(Math.min(1,t+.01),r).sub(e(Math.max(0,t-.01),i)).normalize()),o=new x;for(let e=0;e<=160;e++){a(e/160,o);let t=e?n[e-1].clone():new x().crossVectors(o,Dg);n.push(t.addScaledVector(o,-t.dot(o)).normalize())}let s=new x,c=new x,l=new x;return(r,i,u)=>{let d=hg(r);e(d,s),a(d,o);let f=d*160,p=Math.min(159,Math.floor(f));c.copy(n[p]).lerp(n[p+1],f-p),c.addScaledVector(o,-c.dot(o)).normalize(),l.crossVectors(c,o);let[m,h]=t(d,i*Math.PI*2);return u.copy(s).addScaledVector(l,m).addScaledVector(c,h)}}var kg=(e,t=1)=>{let n=new ze(e.map(e=>new x(e[0]*t,e[1]*t,e[2]*t)));return(e,t)=>n.getPointAt(hg(e),t)},Ag=(e,t,n)=>`#`+new J(e).lerp(new J(t),n).getHexString();function jg(e,t,n,r,i,a,o){let s=new _t().lookAt(new x,r,Math.abs(r.y)>.9?new x(0,0,1):new x(0,1,0)),c=Q(e,18,e=>{let t=(1-e.z)/2,n=.82+.3*Math.sin(t*Math.PI*.9);e.set(e.x*a*n,e.y*a*.86*n,-t*i)});o.push(c.applyMatrix4(s).translate(n.x,n.y,n.z));let l=Q(t,18,e=>{let t=(1-e.z)/2,n=1-.45*t*t;e.set(e.x*a*.74*n,(e.y*.7-.12*t)*a*n,-(t*.95-.3)*a*1.5)}),u=n.clone().addScaledVector(r,i*.93);o.push(l.applyMatrix4(s).translate(u.x,u.y,u.z))}var Mg=.13,Ng=.56,Pg=_g([[.13,.09],[.17,.104],[.215,.11],[.29,.098],[.35,.1],[.4,.108],[.432,.108],[.47,.098],[.5,.087],[.535,.066],[.56,.05]]),Fg=_g([[.105,0],[.22,.004],[.35,.004],[.5,-.004]]),Ig=[-1,1].map(e=>new x(e*ug.shoulder[0],ug.shoulder[1],ug.shoulder[2])),Lg=_g([[.105,1.2],[.2,.98],[.35,.84],[.5,.86]]),Rg=e=>Mg+.43000000000000005*(1-Math.cos(e*Math.PI/2)),zg=(e,t=()=>1)=>(n,r,i)=>{let a=Rg(n),o=r*Math.PI*2,s=Pg(a)*vg(a,.20500000000000002,.12990000000000002)*vg(a,.53,Ng)*t(a),c=Math.cos(o);return i.set(Math.sin(o)*s*e,a*e,(c*s*(c>0?1.06:1)+Fg(a))*e)},Bg=e=>Math.abs((e+.5)%1-.5)*Math.PI*2;function Vg(e,t,n=()=>1,r=()=>1){let i=kg([[t*.062,.215,0],[t*.068,.13,.004],[t*.073,.072,.01],[t*.077,.042,.032],[t*.084,.03,.066],[t*.094,.027,.106]],e),a=_g([[0,.06],[.35,.054],[.6,.046],[.8,.049],[1,.047]]),o=_g([[0,.078],[.35,.062],[.6,.046],[.8,.032],[1,.025]]);return Og(i,(t,i)=>{let s=vg(t,.86,1)*vg(t,.24,0)*n(t)*r(t,i),c=Math.sin(i);return[Math.cos(i)*a(t)*s*e,c*o(t)*s*(c<0&&t>.6?.86:1)*e]})}var Hg=.517,Ug=_g([[.19,.129],[.226,.1265],[.27,.121],[.33,.117],[.39,.1185],[.432,.1195],[.468,.108],[.5,.092],[.517,.058]]),Wg=(e,t,n)=>(r,i,a)=>{let o=i*Math.PI*2,s=Math.cos(o),c=t+(t>.21?.042*gg(-.45,-1,s):0),l=Hg+(c-Hg)*r**.82,u=gg(.4,c,l),d=1+.024*u*(.6*Math.cos(5*o+.5)+.4*Math.cos(3*o-1.1)),f=Ug(l)*d*(1-(1-n)*gg(.46,.38,l));return a.set(Math.sin(o)*f*e,(l+.0045*u*Math.cos(2*o+.4))*e,(s*f*(s>0?1.06:1)+Fg(l)+.003*u)*e)},Gg=.47;function Kg(e,t,n){let r=Vg(e,t,()=>1,(e,r)=>.88+(1.2+(.2+.1*(.5+.5*Math.cos(r)*t))*gg(.08,Gg,e)+.02*Math.cos(4*r+t)-.88)*n);return(e,t,n)=>r(e*Gg,t,n)}function qg(e){let t=e.height,n=[],r=[],i=new J(e.fur),a=new J(e.light),o=Ag(e.dark,mg,.7),s=Ag(e.dark,e.fur,.42),c=zg(t);n.push(xg(c,44,60,(e,t,n,r)=>{r.copy(i).lerp(a,gg(.1,-.06,Bg(t)-Lg(Rg(e))))}));let l=yg(11),u=[],d=new x;for(let n=0;n<400&&u.length<50;n++){let n=.3+l()*.56,i=.5+(l()-.5)*.62,a=c(n,i,new x);Ig.some(e=>a.distanceTo(d.copy(e).multiplyScalar(t))<.07*t)||u.some(e=>e.distanceTo(a)<.03*t)||(u.push(a),r.push(Cg(c,n,i,(.0045+l()*.0035)*t,e.dark,.0012*t,1+l()*.25,l()*Math.PI)))}for(let i of[-1,1]){let a=oc(i,n,r),c=Vg(t,i);n.push(xg(c,30,30,bg(e.fur)));for(let[n,a]of[[.34,.05],[.44,.93],[.52,.12]])r.push(Cg(c,n,i>0?a:.5-a,.0058*t,e.dark,.0012*t,1.15,n*9));for(let[e,n]of[[.37,.985],[.47,.035]])r.push(Cg(c,e,i>0?n:.5-n,.0115*t,s,.001*t,1.15,e*5,18,2));for(let r of[-1,0,1]){let a=i*.24+r*.5,s=new x(Math.sin(a),-.04,Math.cos(a)).normalize();jg(e.fur,o,new x((i*.087+r*.018)*t,.027*t,(.082-Math.abs(r)*.008)*t),s,.055*t,.023*t,n)}a()}let f=e.outfit;if(f){let e=f.kind===`dress`;if(n.push(xg(Tg(Wg(t,e?.2:.226,1),Wg(t,e?.2:.226,.85),.14),50,72,Eg(f.color))),e&&n.push(Z.cyl(.118*t,.19*t,.15*t,f.color,{at:[0,.2*t,.008*t]},48)),f.shorts){n.push(xg(zg(t,e=>.9+.185*gg(.285,.25,e)),70,60,bg(f.shorts)));for(let e of[-1,1]){let r=oc(e,n);n.push(xg(Tg(Kg(t,e,1),Kg(t,e,0),.2),50,36,Eg(f.shorts))),r()}}let r=f.kind===`polo`||f.kind===`shirt`||f.kind===`blouse`;n.push(Z.torus(.0885*t,(r?.016:.0105)*t,f.kind===`blouse`?`#FFFFFF`:r?f.color:Ag(f.color,mg,.13),{at:[0,(r?.497:.499)*t,-.002*t],rot:[Math.PI/2+(r?0:.13),0,0]}))}return{outlined:n,plain:r}}var Jg=.35;function Yg(e,t){let n=e.height,r=[],i=new _t().makeRotationZ(t*Jg),a=e=>r.push(e.applyMatrix4(i)),o=kg([[0,.04,0],[0,0,0],[t*.001,-.06,0],[t*.003,-.115,.002],[t*.004,-.16,.005],[t*.004,-.196,.008]],n),s=_g([[0,.044],[.17,.044],[.4,.04],[.64,.034],[.84,.032],[1,.028]]),c=_g([[0,.044],[.17,.044],[.4,.04],[.64,.035],[.84,.041],[1,.036]]),l=((e=()=>1)=>Og(o,(t,r)=>{let i=vg(t,.86,1)*vg(t,.17,0)*e(t);return[Math.cos(r)*s(t)*i*n,Math.sin(r)*c(t)*i*n]}))();a(xg(l,26,28,bg(e.fur)));let u=[];for(let[r,i]of[[.38,.02],[.52,.94],[.64,.06]])u.push(Cg(l,r,t>0?i:.5-i,.0055*n,e.dark,.0012*n,1.15,r*7));let d=Ag(e.dark,mg,.7),f=[];for(let r of[-1,0,1]){let i=.12+r*.5;jg(e.fur,d,new x(t*.004*n,-.176*n,(.007+r*.017)*n),new x(0,-Math.cos(i),Math.sin(i)),.042*n,.0175*n,f)}f.forEach(a);let p=e.outfit;if(p){let e=.44,t=t=>{let r=Og(o,(r,i)=>{let a=(.8*s(r)+t*(.0235+.006*gg(.12,e,r)+.0012*Math.cos(3*i)))*vg(r,.17,0)*n;return[Math.cos(i)*a,Math.sin(i)*a]});return(t,n,i)=>r(t*e,n,i)};a(xg(Tg(t(1),t(0),.22),50,32,Eg(p.color)))}return{outlined:r,plain:u.map(e=>e.applyMatrix4(i))}}function Xg(e){let t=e.height,n=kg([[0,.21,-.06],[-.02,.16,-.19],[-.075,.13,-.29],[-.15,.15,-.36],[-.21,.23,-.37],[-.25,.28,-.34],[-.28,.25,-.31]],t),r=_g([[0,.066],[.35,.058],[.65,.045],[.9,.025],[1,.014]]);return xg(Og(n,(e,n)=>{let i=r(e)*vg(e,.96,1)*t;return[Math.cos(n)*i,Math.sin(n)*i]}),48,24,bg(e.fur))}function Zg(e,t){let{H:n,R:r,headY:i}=t,a=t.eyeX/r,o=t.eyeY/r,s=new J(e.fur),c=new J(e.light),l=new J(dg),u=.55,d=_g([[-1,1.01],[-.3,1.06],[.23,1.09],[.55,1.02],[.8,.88],[1.05,.73],[1.3,.61],[1.55,.47],[1.75,.38]]),f=_g([[-1,.94],[-.15,.97],[.25,.94],[.5,.86],[.75,.71],[1,.46],[1.3,.13],[1.55,.07],[1.75,.04]]),p=_g([[-1,-.76],[0,-.85],[.5,-.85],[1,-.75],[1.75,-.55]]),m=_g([[-1,-.1],[.1,-.2],[.48,-.24],[.71,-.21],[.97,-.295],[1.16,-.32],[1.45,-.29],[1.75,-.255]]),h=e=>e>=u?m(e):m(u)-.26*(u-e),g=e=>vg(e,-.030000000000000027,-1)*vg(e,1.41,1.75),_=e=>-1+2.75*(.5-.5*Math.cos(Math.PI*e)),v=e=>Math.acos(1-2*(e- -1)/2.75)/Math.PI,y=Math.sin(ug.eyeYaw),b=Math.cos(ug.eyeYaw);function S(e){if(e.z<=.3)return;let t=Math.abs(e.x)-a,n=e.z-1.005,r=Math.hypot(t*b-n*y,e.y-o),i=.52,s=Math.min(r,.36),c=Math.sqrt(i**2-s**2),l=.019*Math.exp(-((r/.215)**2))+c-i-(r-s)*s/c-(t*y+n*b),u=.12,d=gg(.3,.56,e.z)*gg(.56,.35,r)*gg(0,.24,Math.abs(e.x))*(Math.max(0,l)+Math.max(0,u-Math.abs(l))**2/(4*u));e.x+=Math.sign(e.x)*y*d,e.z+=b*d}let C=e=>.87*e-Math.max(0,e-.84)*.34,w=e=>e.set(e.x*r,i+e.y*r,e.z*r),T=e=>Math.sign(e)*Math.abs(e)**.9,E=e=>Math.min(.17,.36*(f(e)-m(e))),D=.12,O=new J(pg),k=(e,t)=>t.copy(l).lerp(O,gg(1.5,.7,e)),A=new J,j=(e,t,n)=>{let r=_(e),i=t*Math.PI*2,a=Math.cos(i),o=Math.sin(i),s=g(r),c=m(r),l;if(o>=0)l=c+(f(r)-c)*s*o**.9;else{let e=1-gg(.45000000000000007,.53,r);l=c-(c-p(r))*s*e*(-o)**1.04+(1-e)*E(r)*s*-o}return n.set(d(r)*s*T(a),l,C(r)),o>=0&&(n.x*=1-.06*gg(-.2,.62,l),S(n)),w(n)},M=-.2,ee=1.009,N=e=>M+1.9*(.5-.5*Math.cos(Math.PI*e)),P=(e,t,n)=>{let r=N(e),i=t*Math.PI*2,a=Math.cos(i),o=Math.sin(i),s=g(r+.05)*vg(r,.35000000000000003,M),c=m(r)+.004,l=o<0?c-(m(r)-p(r))*ee*s*(-o)**1.04:c-D*s*o,u=ee-.03399999999999992*gg(.5700000000000001,.8500000000000001,r);return w(n.set((u+(ee-u)*hg(-o*3))*d(r)*s*T(a),l,C(r)))},te=[],F=[];te.push(xg(j,90,80,(e,t,n,a)=>{let o=_(e),l=Math.sin(t*Math.PI*2),u=(n.y-i)/r;a.copy(s),l<-1e-6&&(a.lerp(c,gg(-.6,-.25,o)*gg(.09,-.09,u-h(o))),a.lerp(k(o,A),gg(.55,.85,gg(.25000000000000006,.5700000000000001,o))*gg(.25,.4,-l)))}));let ne=kg([[0,-.085*n,.004*n],[0,-.01*n,.001*n],[0,.06*n,-.018*n],[0,i-.45*r,-.26*r]]),I=_g([[-.085,.086],[-.03,.081],[0,.074],[.035,.068],[.07,.07],[.13,.09]]),re=new x,ie=Og(ne,(e,t)=>{let r=I(ne(e,re).y/n)*n;return[Math.cos(t)*r,Math.sin(t)*r*.96]});te.push(xg(ie,16,40,(e,t,r,i)=>{ne(e,re);let a=Math.atan2(Math.abs(r.x),r.z-re.z);i.copy(s).lerp(c,gg(.1,-.06,a-(.86+.62*gg(0,.075*n,r.y))))}));for(let[t,n,i]of[[1.2,0,.05],[.84,0,.062],[.46,0,.08],[.02,0,.07],[-.5,0,.075],[.5,.082,.058],[.22,.106,.072],[-.12,.17,.085],[-.47,.085,.065],[.3,.045,.05],[.28,.19,.06],[-.3,.225,.07],[.02,.215,.058],[-.72,.18,.06]])for(let a of n?[-1,1]:[0])F.push(Cg(j,v(t),.25+a*n,i*r,e.ear??e.light,.005*r,1,0,20,2));let ae=Ag(e.fur,mg,.72);for(let e of[-1,1])F.push(Cg(j,v(1.68),.25+e*.1,.03*r,ae,.007*r,1.4,.3*e));let oe=.34,L=[];for(let e=0;e<=80;e++){let t=e/80*2-1,n=Math.abs(t),i=n<oe?1.41+.34*Math.cos(Math.max(.04,n/oe*(Math.PI/2))):1.41-.8199999999999998*((n-oe)/.6599999999999999),a=.003+.003*gg(.6900000000000001,.5900000000000001,i);L.push({p:j(v(i),t<0?.5-a:a,new x),r:.017*r*Math.sqrt(1-n**6)})}let R=new x,se=new x,ce=new x,le=new x(0,1,0),z=xg((e,t,n)=>{let i=Math.round(e*80),a=L[i];R.copy(L[Math.min(80,i+1)].p).sub(L[Math.max(0,i-1)].p).normalize(),ce.crossVectors(R,le).normalize(),ce.x*a.p.x+ce.z*Math.max(0,a.p.z-C(1.41)*r)<0&&ce.negate(),se.crossVectors(R,ce).normalize();let o=t*Math.PI*2;return n.copy(a.p).addScaledVector(ce,(.2+Math.cos(o)*.6)*a.r).addScaledVector(se,Math.sin(o)*a.r)},80,8,bg(Ag(e.fur,mg,.78))),ue=[xg(P,50,64,(e,t,n,a)=>{let o=N(e);a.copy(s).lerp(c,Math.max(gg(.47000000000000003,.5900000000000001,o),gg(.09,-.09,(n.y-i)/r-h(o)))),a.lerp(k(o,A),gg(.12,.3,Math.sin(t*Math.PI*2)))})],B=.78,de=[0,i+(m(B)-D*.72)*r,C(B)*r],fe=[Q(fg,28,e=>{let t=(e.z+1)/2,n=.29*(.55+.45*Math.sin(Math.PI*Math.min(1,.18+t*.9))**.7)*(t>.7?Math.sqrt(Math.max(0,1-((t-.7)/.3)**2.4)):1),i=e.y>0?.3*Math.exp(-((e.x/.3)**2))*Math.sin(Math.PI*Math.min(1,t*1.15)):0;e.set(e.x*n*r,(e.y*(1-i)*.062+.03*t*t)*r,(C(B+t*.66)-C(B))*r)},{at:de})],pe=[0,i+m(.4)*r,C(.4)*r],me=e.open?{rest:[0,.1],talk:[0,.34]}:{rest:[0,0],talk:[0,.44]};return{outlined:te,plain:F,top:[],topPlain:[z],jaw:ue,jawPlain:[],tongue:fe,tongueAt:de,hinge:pe,swing:me,mouth:[0,i+m(1.65)*r,C(1.67)*r]}}var Qg={R:.225,headY:.291,eyeX:.475,eyeY:.06,eyeSize:.27,glasses:1.62},$g=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)},e_=(e,t,n)=>new J(e).lerp(new J(t),n),t_=(e,t)=>new J(e).multiplyScalar(t);function n_(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function r_(e,t,n,r){let i=new Le;return i.setAttribute(`position`,new Pe(new Float32Array(e),3)),i.setIndex(r),t?i.setAttribute(`normal`,new Pe(new Float32Array(t),3)):i.computeVertexNormals(),i.setAttribute(`color`,new Pe(new Float32Array(n),3)),i}var i_=new x(0,0,1),a_=new x,o_=new x;function s_(e,t,n,r,i={}){let a=[],o=[],s=[],c=i.loop?e-1:e;for(let l=0;l<=c;l++){s.push(a.length/3);let c=l===0&&i.start||l===e&&i.end?1:t;for(let e=0;e<c;e++){n(l,e,a_),a.push(a_.x,a_.y,a_.z);let t=r(l,e);o.push(t.r,t.g,t.b)}}let l=(n,r)=>{let a=i.loop?n%e:n,o=a===0&&i.start||a===e&&i.end;return s[a]+(o?0:r%t)},u=[];for(let n=0;n<e;n++)for(let e=0;e<t;e++){let t=l(n,e),r=l(n,e+1),i=l(n+1,e+1),a=l(n+1,e);t!==r&&r!==i&&t!==i&&u.push(t,r,i),t!==i&&i!==a&&t!==a&&u.push(t,i,a)}let d=r_(a,null,o,u),f=Math.max(1,Math.floor(e/2)),p=new x;for(let e=0;e<t;e++)p.add(a_.fromArray(a,l(f,e)*3));p.multiplyScalar(1/t);let m=l(f,0);if(a_.fromArray(a,m*3).sub(p),o_.fromBufferAttribute(d.attributes.normal,m),(i.facing??a_).dot(o_)<0){for(let e=0;e<u.length;e+=3)[u[e+1],u[e+2]]=[u[e+2],u[e+1]];d.setIndex(u),d.computeVertexNormals()}return d}var c_=new x,l_=new x,u_=new x;function d_(e,t,n,r){return e.at(t+e.h,n,c_).sub(e.at(t-e.h,n,l_)),e.at(t,n+e.h,l_).sub(e.at(t,n-e.h,u_)),r.crossVectors(c_,l_).normalize(),e.at(t,n,c_),r.dot(l_.copy(c_).sub(e.inside(c_,u_)))<0&&r.negate(),r}function f_(e,t,n,r){let i=[];for(let a=0;a<e.length;a++){let o=e[a],s=e[(a+1)%e.length],c=o[0]*t+o[1]*n-r,l=s[0]*t+s[1]*n-r;if(c<=0&&i.push(o),c<0&&l>0||c>0&&l<0){let e=c/(c-l);i.push([o[0]+(s[0]-o[0])*e,o[1]+(s[1]-o[1])*e])}}return i}function p_(e){let t=[];for(let n=0;n<e.length;n++){let r=e[n],i=e[(n+1)%e.length];t.push([r[0]*.75+i[0]*.25,r[1]*.75+i[1]*.25],[r[0]*.25+i[0]*.75,r[1]*.25+i[1]*.75])}return t}var m_=(e,t)=>Array.from({length:e},(n,r)=>[Math.cos(r/e*Math.PI*2)*t,Math.sin(r/e*Math.PI*2)*t]),h_=class{pos=[];nor=[];col=[];idx=[];add(e,t,n,r,i,a=!1){let o=e[0].length,s=[...e.flat(),t],c=[];for(let t=0;t+1<e.length;t++)for(let e=0;e<o;e++){let n=t*o+e,r=t*o+(e+1)%o,i=(t+1)*o+(e+1)%o,a=(t+1)*o+e;c.push(n,r,i,n,i,a)}let l=(e.length-1)*o;for(let e=0;e<o;e++)c.push(l+e,l+(e+1)%o,s.length-1);if(c_.subVectors(s[c[1]],s[c[0]]),l_.subVectors(s[c[2]],s[c[0]]),c_.cross(l_).dot(i)<0)for(let e=0;e<c.length;e+=3)[c[e+1],c[e+2]]=[c[e+2],c[e+1]];let u;if(n)u=[...n.rings.flat(),n.middle];else{u=s.map(()=>new x);for(let e=0;e<c.length;e+=3){c_.subVectors(s[c[e+1]],s[c[e]]),l_.subVectors(s[c[e+2]],s[c[e]]),c_.cross(l_);for(let t=0;t<3;t++)u[c[e+t]].add(c_)}for(let e of u)e.normalize()}let d=t=>Math.min(e.length,Math.floor(t/o));if(!a){let e=this.pos.length/3;s.forEach((e,t)=>{this.pos.push(e.x,e.y,e.z),this.nor.push(u[t].x,u[t].y,u[t].z);let n=r[d(t)];this.col.push(n.r,n.g,n.b)});for(let t of c)this.idx.push(e+t);return}let f=new Map;for(let e=0;e<c.length;e+=3){let t=Math.min(d(c[e]),d(c[e+1]),d(c[e+2]));for(let n=0;n<3;n++){let i=c[e+n],a=`${t}:${i}`,o=f.get(a);if(o===void 0){o=this.pos.length/3,f.set(a,o),this.pos.push(s[i].x,s[i].y,s[i].z),this.nor.push(u[i].x,u[i].y,u[i].z);let e=r[t];this.col.push(e.r,e.g,e.b)}this.idx.push(o)}}}get empty(){return this.idx.length===0}build(){return r_(this.pos,this.nor,this.col,this.idx)}};function g_(e,t,n,r,i=1.28){let a=[],o=new x;for(let s=0;s<t;s++){let[t,s]=n();e.at(t,s,o);let c=r(o,t,s);c<=0||a.some(e=>e.p.distanceTo(o)<i*(e.r+c))||a.push({u:t,v:s,r:c,p:o.clone()})}return a}function __(e,t,n,r,i,a){let o=new x,s=new x,c=new x,l=new x,u=new x,d=new x,f=new x;t.forEach((p,m)=>{d_(e,p.u,p.v,o),l.copy(e.at(p.u+e.h,p.v,c_)).sub(e.at(p.u-e.h,p.v,l_)).multiplyScalar(1/(2*e.h)),u.copy(e.at(p.u,p.v+e.h,c_)).sub(e.at(p.u,p.v-e.h,l_)).multiplyScalar(1/(2*e.h)),s.copy(l).addScaledVector(o,-l.dot(o)).normalize(),c.crossVectors(o,s);let h=l.dot(s),g=u.dot(s),_=l.dot(c),v=u.dot(c),y=h*v-g*_;if(Math.abs(y)<1e-12)return;let b=(e,t)=>[(v*e-g*t)/y,(-_*e+h*t)/y],S=m_(11,p.r*1.12);for(let e of t){if(e===p||(d.subVectors(e.p,p.p),d.length()>2.4*(p.r+e.r)))continue;let t=d.dot(s),r=d.dot(c),i=Math.hypot(t,r);if(!(i<1e-9)&&(S=f_(S,t/i,r/i,i*p.r/(p.r+e.r)-n/2),S.length<3))return}let C=0;for(let e=0;e<S.length;e++){let t=S[e],n=S[(e+1)%S.length];C+=t[0]*n[1]-n[0]*t[1]}if(C/2<.5*p.r*p.r)return;let w=[],T=[];for(let[t,n]of S){let[i,a]=b(t,n);for(let r=0;r<2;r++){d.subVectors(e.at(p.u+i,p.v+a,f),p.p);let r=b(t-d.dot(s),n-d.dot(c));i+=r[0],a+=r[1]}let o=d_(e,p.u+i,p.v+a,new x);w.push(e.at(p.u+i,p.v+a,new x).addScaledVector(o,r)),T.push(o)}a.add([w],p.p.clone().addScaledVector(o,r),{rings:[T],middle:o.clone()},[i(m),i(m)],o)})}function v_(e){let{x:t,y:n,z:r}=e,i=n>0?.84*(n+.45*n*(1-n)):.86*(n+.1*n*(1+n)),a=t*(.98+.1*Math.exp(-(((i+.2)/.6)**2))),o=r>0?.97*(r+.12*r*(1-r)):.92*r,s=Math.exp(-(((a/.6)**2+((i+.41)/.5)**2)**1.8))*$g(0,.7,r);return o+=.31*s,o-=.05*$g(-.6,-.8,i)*$g(.2,.7,r),y_(e.set(a,i,o))}function y_(e){if(e.z<=.3)return e;let t=Math.hypot(Math.abs(e.x)-.36,e.y-.09),n=Math.min(t,.32),r=Math.sqrt(.355**2-n**2),i=.036*Math.exp(-((t/.165)**2)),a=.835+r+i-(t-n)*n/r,o=.12,s=Math.max(0,o-Math.abs(a-e.z));return e.setZ(Math.max(e.z,a)+s**2/(4*o))}function b_(e,t,n){let r=e*.9,i=t,a=(e,t,n)=>v_(n.set(e,t,1).normalize()),o=new x,s=new x,c=new x;for(let n=0;n<14;n++){a(r,i,o);let n=e-o.x,l=t-o.y;if(Math.abs(n)+Math.abs(l)<1e-5)break;let u=.001;a(r+u,i,s),a(r,i+u,c);let d=(s.x-o.x)/u,f=(c.x-o.x)/u,p=(s.y-o.y)/u,m=(c.y-o.y)/u,h=d*m-f*p;if(Math.abs(h)<1e-9)break;let g=(m*n-f*l)/h,_=(-p*n+d*l)/h,v=Math.min(1,.6/Math.max(1e-9,Math.hypot(g,_)));r=Math.max(-6,Math.min(6,r+g*v)),i=Math.max(-6,Math.min(6,i+_*v))}return a(r,i,n)}function x_(e,t){let n=e.height,r=Qg.R*n,i=Qg.headY*n,a=e.chub??1,o=new x;return{H:n,R:r,headY:i,shoulder:[.155*n*a,.47*n,0],eyeX:Qg.eyeX*r*t.spacing,eyeY:(Qg.eyeY+t.y)*r,eyeSize:Qg.eyeSize*r,lift:0,on:(e,t,n=0)=>(b_(e/r,t/r,o),[e,i+t,o.z*r+n]),turnTo:e=>[0,Math.asin(Math.max(-1,Math.min(1,e/(1.35*r)))),0]}}function S_(e,t){return{h:.002,at:(n,r,i)=>{let a=n*n+r*r;return v_(i.set(2*n/(1+a),2*r/(1+a),(a-1)/(1+a))),i.set(i.x*e,t+i.y*e,i.z*e)},inside:(e,n)=>n.set(0,t,0)}}function C_(e,t){let{H:n,R:r,headY:i}=t,a=e.chub??1,o=new J(e.fur),s=[],c=[];s.push(Q(e.fur,64,e=>{e.z+=.5,v_(e.normalize()),e.set(e.x*r,i+e.y*r,e.z*r)}));let l=-.07*n,u=i-.45*r,d=[.05,.078].map(e=>e*n),f=[l,-.045*n,-.02*n,0];for(let e=.012*n;e<.128*n;e+=.0062*n)f.push(e);f.push(.15*n,.175*n,u);let p=1+(a-1)*.5,m=(e,t)=>{let r=e+.006*n*Math.cos(t);return d.reduce((e,t)=>Math.max(e,Math.exp(-(((r-t)/(.006*n))**2))),0)},h=t_(e.fur,.9);s.push(s_(f.length-1,36,(t,i,a)=>{let o=f[t],s=(o-l)/(u-l),c=i/36*Math.PI*2,d=((.082+(e.outfit?.045:.075)*(1-s)**2)*p-.0028*m(o,c))*n;a.set(Math.sin(c)*d,o,Math.cos(c)*d*.96-(e.outfit?.02:.042)*n*(1-s)**1.5+.012*n*Math.sin(Math.PI*s)-.04*r*s)},(e,t)=>o.clone().lerp(h,m(f[e],t/36*Math.PI*2))));let g=e_(e.fur,`#2F2A22`,.74),_=.55,v=e=>-.47+.15*(Math.abs(e)/_)**2.65-.012*Math.exp(-((e/.17)**2)),y=new x,b=k_(1,44,(e,t,n)=>{let a=(t/44*2-1)*_,o=.012+.008*Math.sqrt(Math.max(0,1-(Math.abs(a)/_)**4));b_(a,v(a)+(e?-o:o),y);let s=1+.012/y.length();n.set(y.x*s*r,i+y.y*s*r,y.z*s*r)},g,i_);for(let e of[-1,1])b_(e*.07,-.12,y),c.push(Z.sphere(.024*r,g,{at:[y.x*r,i+y.y*r,y.z*r-.004*r],rot:[-.5,0,e*.3],scale:[.85,1.25,.5]},12));let S=!!e.hairdo||!!e.extras?.includes(`bun`),C=S_(r,i),w=n_(7),T=t_(e.fur,.81),E=g_(C,1350,()=>{let e=w()*1.75-1,t=w()*Math.PI*2,n=Math.sqrt(1-e*e);return[Math.cos(t)*n/(1-e),Math.sin(t)*n/(1-e)]},e=>{let t=e.x/r,n=(e.y-i)/r,a=e.z/r,o=.18+.39*$g(-.75,.25,a)-.1*Math.exp(-((t/.24)**2))*$g(0,.5,a),s=S?0:$g(0,.16,n-o),c=$g(0,-.26,a)*$g(.74,.94,Math.abs(t))*$g(-.38,-.12,n),l=Math.max(s,c);return l<.2?0:(.05+.034*l)*r*(.86+.28*w())}),D=new h_,O=E.map(()=>T.clone().multiplyScalar(.95+.1*w()));__(C,E,.02*r,.007*r,e=>O[e],D),D.empty||c.push(D.build()),b_(0,-.41,y);let k=[0,i+y.y*r,y.z*r+.02*r];return b.translate(-k[0],-k[1],-k[2]),{outlined:s,plain:c,mouth:k,smile:b}}var w_=e=>{let t=e.chub??1;return[t,1,1+(t-1)*.8]},T_={y:.34,half:.205,r:.15};function E_(e){let t=Math.max(-1,Math.min(1,(e-T_.y)/T_.half));return T_.r*(1-Math.abs(t)**2.5)**.4*(1-.12*$g(-.3,.8,t))}var D_={a:.242,b:.236,y:.352,z:-.03,saddle:.055,depth:.3,rim:[.031,.025],plates:22};function O_(e){let t=e.height,n=e.chub??1,r=w_(e),i=new J(e.fur),a=e.light,o=e.ear??e.light,s=[],c=[],l={h:.001,at:(e,n,i)=>i.set(Math.sin(e)*E_(n/t)*r[0]*t,n,Math.cos(e)*E_(n/t)*r[2]*t),inside:(e,t)=>t.set(0,e.y,0)};s.push(Q(e.fur,40,e=>{let n=T_.y+T_.half*e.y,i=Math.hypot(e.x,e.z),a=i>1e-6?E_(n)/i:0;e.set(e.x*a*r[0]*t,n*t,e.z*a*r[2]*t)}));let u=.508*t,d=.182*t,f=e=>1.02*(1-Math.abs((e-(u+d)/2)/((u-d)/2))**3)**.42,p=e_(o,e.dark,.3),m=e_(a,o,.42),h=e_(a,o,.24),g=(e,t,n,i)=>{let a=d+(u-d)*t,o=e*f(a);return l.at(o,a,i),i.addScaledVector(c_.set(Math.sin(o)/r[0],0,Math.cos(o)/r[2]).normalize(),n)};e.outfit||c.push(k_(12,18,(e,n,r)=>g(e/12*2-1,.004+n/18*.992,.0014*t,r),p,i_));let _=new h_,v=[0,.22,.5,.78,1],y=new x(0,0,1);for(let e=0;e+1<v.length;e++)for(let n of[-1,1]){let r=v[e]+.022,i=v[e+1]-.022,a=.5,o=(r+i)/2,s=Array.from({length:20},(e,t)=>{let n=t/20*Math.PI*2,s=e=>Math.sign(e)*Math.abs(e)**.42;return[a+s(Math.cos(n))*.9299999999999999/2,o+s(Math.sin(n))*(i-r)/2]}),c=[1,.78,.42].map(e=>s.map(([r,i])=>g(n*(a+(r-a)*e),o+(i-o)*e,(.0026+.003*(1-e**3))*t,new x)));_.add(c,g(n*a,o,.0056*t,new x),null,[m,m,h,h],y)}e.outfit||c.push(_.build());let b=.094*t*(1+(n-1)*.7),S=1+(n-1)*.6,C=e=>(.064+.026*Math.max(0,1-e/(.2*t))**1.5)*S*t,w=e=>(.004+.016*Math.max(0,1-e/(.2*t))**2)*t,T=.026*t,E=.004*t,D=[[.232*t,0],[.226*t,.03*t],[.212*t,.05*t]];for(let e of[.195,.165,.135,.105,.078,.054])D.push([e*t,C(e*t)]);for(let e=0;e<=5;e++){let t=e/5*(Math.PI/2);D.push([E+T*(1-Math.sin(t)),C(0)-T+T*Math.cos(t)])}D.push([E,0]);let O=t_(e.fur,.81),k=n_(23);for(let e of[-1,1]){let n=oc(e,s,c);s.push(s_(D.length-1,30,(n,r,i)=>{let[a,o]=D[n],s=r/30*Math.PI*2;i.set(e*b+Math.cos(s)*o,a,w(a)+Math.sin(s)*o*(1+.1*Math.max(0,1-a/(.2*t))**2))},()=>i,{start:!0,end:!0}));for(let n of[-1,0,1]){let r=Math.PI/2-e*.12+n*.62,i=C(0)-.004*t;c.push(Z.sphere(.0215*t*S,a,{at:[e*b+Math.cos(r)*i,E+.019*t,w(0)+Math.sin(r)*i*1.1],rot:[0,Math.PI/2-r,0],scale:[1,.86,.7]},12))}let r={h:.001,at:(n,r,i)=>i.set(e*b+Math.cos(n)*C(r),r,w(r)+Math.sin(n)*C(r)*(1+.1*Math.max(0,1-r/(.2*t))**2)),inside:(t,n)=>n.set(e*b,t.y,w(t.y))},o=e>0?Math.PI:0,l=g_(r,170,()=>[k()*Math.PI*2,(.04+k()*.15)*t],(e,n,r)=>{let i=$g(.7,1.2,Math.abs(Math.atan2(Math.sin(n-o),Math.cos(n-o))))*$g(.04*t,.06*t,r)*$g(.19*t,.165*t,r);return i<.2?0:(.0105+.0075*i)*t*(.85+.3*k())}),u=l.map(()=>O.clone().multiplyScalar(.95+.1*k())),d=new h_;__(r,l,.0042*t,.0016*t,e=>u[e],d),d.empty||c.push(d.build()),n()}let A=D_.a*n*t,j=D_.b*t,M=D_.depth*r[2]*t,ee=e=>(D_.z-D_.saddle*e*e)*t,N={h:.001,at:(e,n,r)=>{let i=Math.min(1,e*e+n*n);return r.set(e*A,D_.y*t+n*j,ee(n)-M*Math.sqrt(1-i)*(1-.08*n))},inside:(e,n)=>n.set(0,D_.y*t,D_.z*t)},P=t_(e.dark,.66);s.push(s_(13,48,(e,t,n)=>{let r=Math.sin(e/13*(Math.PI/2)),i=t/48*Math.PI*2;N.at(Math.cos(i)*r,Math.sin(i)*r,n)},()=>P,{start:!0}));let te=t_(e.dark,.5);c.push(s_(3,48,(e,n,r)=>{let i=e/3,a=n/48*Math.PI*2;r.set(Math.cos(a)*i*A,D_.y*t+Math.sin(a)*i*j,ee(Math.sin(a)*i)+.012*t*(1-i*i))},()=>te,{start:!0,facing:i_}));let F=[[0,.74],[0,.38],[0,0],[0,-.38],[0,-.74]];for(let e of[-1,1])F.push([e*.56,.55],[e*.64,.19],[e*.64,-.19],[e*.56,-.55]);let ne=new h_,I=[1,.84,.66,.46,.25],re=e_(e.dark,o,.08),ie=e_(e.dark,o,.62),ae=new x;for(let e of F){let n=m_(40,.975);for(let t of F){if(t===e)continue;let r=t[0]-e[0],i=t[1]-e[1],a=Math.hypot(r,i);n=f_(n,r/a,i/a,(e[0]*r+e[1]*i)/a+a/2-.028)}n=p_(p_(n));let r=[n.reduce((e,t)=>e+t[0],0)/n.length,n.reduce((e,t)=>e+t[1],0)/n.length],i=(e,n,r)=>N.at(e,n,new x).addScaledVector(d_(N,Math.max(-.97,Math.min(.97,e)),Math.max(-.97,Math.min(.97,n)),o_),(.0015+.0125*(1-r**2.4)*(1-.7*Math.min(1,e*e+n*n)**3))*t),a=I.map(e=>n.map(([t,n])=>i(r[0]+(t-r[0])*e,r[1]+(n-r[1])*e,e))),o=I.map((e,t)=>re.clone().lerp(ie,(t/(I.length-1))**1.2).multiplyScalar(t%2?.93:1.03));d_(N,r[0],r[1],ae),ne.add(a,i(r[0],r[1],0),null,[...o,o[o.length-1]],ae,!0)}c.push(ne.build());let oe=D_.plates,L=e_(o,e.dark,.1),R=e_(o,a,.3),se=e_(o,e.dark,.75),ce=e=>{let t=e%6;return(Math.floor(e/6)+[0,.13,.32,.5,.68,.87][t])/oe},le=e=>[.66,.93,1,1,1,.93][e%6];return s.push(s_(oe*6,9,(e,n,r)=>{let i=ce(e)*Math.PI*2+Math.PI/2+Math.PI/oe,a=Math.cos(i),o=Math.sin(i),s=j*a,c=A*o,l=Math.hypot(s,c),u=n/9*Math.PI*2,d=le(e),f=D_.rim[0]*t*d*Math.cos(u);r.set(a*A+s/l*f,D_.y*t+o*j+c/l*f,ee(o)+D_.rim[1]*t*d*Math.sin(u))},(e,t)=>e%6==0?se:t===0||t===1||t===8?R:L,{loop:!0})),{outlined:s,plain:c}}function k_(e,t,n,r,i){let a=[],o=[],s=[],c=new x;for(let i=0;i<=t;i++)for(let t=0;t<=e;t++)n(t,i,c),a.push(c.x,c.y,c.z),o.push(r.r,r.g,r.b);for(let n=0;n<t;n++)for(let t=0;t<e;t++){let r=n*(e+1)+t,i=r+1,a=r+e+2,o=r+e+1;s.push(r,i,a,r,a,o)}let l=r_(a,null,o,s);if(a_.fromBufferAttribute(l.attributes.normal,Math.floor(a.length/6)).dot(i)<0){for(let e=0;e<s.length;e+=3)[s[e+1],s[e+2]]=[s[e+2],s[e+1]];l.setIndex(s),l.computeVertexNormals()}return l}function A_(e,t){let n=e.height,r=new J(e.fur),i=.05,a=-.27,o=Math.hypot(i,a),s=t*.27/o,c=i/o,l=(e,r)=>r.set(t*(.092*e-.046*e**3)*n,(.052+a*e)*n,.02*e*e*n),u=e=>{let t=e<.23?Math.sqrt(Math.max(0,1-(1-e/.23)**2)):e>.85?Math.sqrt(Math.max(0,1-((e-.85)/.15)**2)):1;return(.064+.006*Math.sin(Math.PI*Math.min(1,e/.6))-.026*e**1.7)*t*n},d=new x,f=(e,t,n)=>{l(e,d);let r=u(e);return n.set(d.x+s*Math.cos(t)*r*.96,d.y+c*Math.cos(t)*r*.96,d.z+Math.sin(t)*r)},p=e=>(1-Math.cos(e/18*Math.PI))/2,m=[s_(18,26,(e,t,n)=>void f(p(e),t/26*Math.PI*2,n),()=>r,{start:!0,end:!0})],h=[];for(let r of[-1,1])f(.955,Math.PI/2-t*(.35+r*.62),d),h.push(Z.sphere(.0125*n,e.light,{at:[d.x,d.y-.004*n,d.z+.002*n],rot:[.3,0,t*.28],scale:[.9,1.35,.8]},12));let g={h:.001,at:(e,t,n)=>f(t,e,n),inside:(e,t)=>l(Math.max(0,Math.min(1,(e.y/n-.052)/a)),t)},_=n_(t>0?41:59),v=t_(e.fur,.81),y=g_(g,150,()=>[(_()*2-1)*1.9,.3+_()*.62],(e,t,r)=>{let i=$g(1.75,1.2,Math.abs(t))*$g(.3,.4,r)*$g(.93,.84,r);return i<.2?0:(.0105+.0075*i)*n*(.85+.3*_())}),b=y.map(()=>v.clone().multiplyScalar(.95+.1*_())),S=new h_;return __(g,y,.0042*n,.0016*n,e=>b[e],S),S.empty||h.push(S.build()),{outlined:m,plain:h}}var j_=[0,.118,-.05];function M_(e,t){let n=e.height,r=new J(e.fur);return s_(10,24,(e,r,i)=>{let a=e/10,o=r/24*Math.PI*2,s=.046*n*(1-a**1.5)**.8*(a<.1?Math.sqrt(a/.1):1);i.set(t[0]+Math.cos(o)*s,t[1]-(.045*a+.03*a*a)*n+Math.sin(o)*s,t[2]-.175*a*n)},()=>r,{start:!0,end:!0})}var N_=`#2E2233`,P_=`#FF9DB8`,F_=`#7A2745`,I_=`#FF8FA8`,L_=`#FFF6E6`,R_=`#FFFFFF`,z_=(e,t,n,r,i)=>Z.cyl(e,t,n,r,i,20);function B_(e,t=ul(el(e),e.species)){let n=hh(e);if(n?.frame)return n.frame(e,t);if(e.species===`tortoise`&&e.sculpted)return x_(e,t);let r=e.height,i=e.species===`sea-otter`||e.species===`otter`,a=e.species===`penguin`,o=e.species===`pelican`,s=e.species===`hornbill`||e.species===`tern`,c=e.species===`gecko`&&!!e.sculpted,l=(o?xp.R:i?Cu.R:c?ug.R:a?.27:e.species===`panda`||e.species===`elephant`||e.species===`polarbear`||e.species===`beaver`||e.species===`moose`||e.species===`raccoon`?.26:s?.22:e.species===`tortoise`?.25:.24)*r,u=e.chub??1,d=o?xp.headY*r:i?Cu.headY*r:c?ug.headY*r:a?.2*r:l*.92;return{H:r,R:l,headY:d,shoulder:o?[xp.shoulder[0]*r,xp.shoulder[1]*r,xp.shoulder[2]*r]:c?[ug.shoulder[0]*r,ug.shoulder[1]*r,ug.shoulder[2]*r]:i?[Cu.shoulder[0]*r*(1+(u-1)*.8),Cu.shoulder[1]*r,Cu.shoulder[2]*r]:a?[.249*r,.5*r,0]:e.species===`hornbill`?[Ch[0]*r,Ch[1]*r,Ch[2]*r]:e.species===`tern`?[.15*r,.45*r,-.01*r]:[.155*r*u,.47*r,0],eyeX:(c?ug.eyeX:e.species===`hornbill`?.53:i?Cu.eyeX:e.species===`gecko`?.47:e.species===`raccoon`?.46:.45)*l*t.spacing,eyeY:t.y*l+(c?ug.eyeY*l:e.species===`moose`?.18*l:i?Cu.eyeY*l:e.species===`beaver`?.19*l:e.species===`gecko`?.2*l:e.species===`unicorn`?.12*l:a?.02*l:o?xp.eyeY*l:s?.14*l:.05*l),eyeSize:(c?ug.eyeSize:e.species===`gecko`?.3:i?Cu.eyeSize:o?xp.eyeSize:.21)*l,lift:a?.12*l:e.species===`raccoon`?.015*l:e.species===`monkey`?.07*l:0,on:i?(e,t,n=0)=>[e,d+t,od(e/l,t/l)*l+n]:(e,t,n=0)=>[e,d+t,Math.sqrt(Math.max(0,l*l-e*e-t*t))+n],turnTo:e=>[0,Math.asin(Math.max(-1,Math.min(1,e/l))),0]}}var V_=e=>u.includes(e),H_=`#7FB2F0`,U_=`#5D8FD6`;function W_(e,t,n){let{H:r,R:i,headY:a,eyeX:o,eyeY:s,on:c,turnTo:l}=t,u={head:[],headPlain:[],armL:[],armR:[],body:[],bodyPlain:[]},d=n.species===`buffalo`&&n.sculpted;if((e===`sunhat`||e===`spare-hat`)&&n.species===`otter`){let n=hd(t,e===`sunhat`?`#FBEA9A`:`#FFC2A8`,e===`sunhat`?`#FF4F9A`:`#B9A6F5`,e===`sunhat`);u.head.push(...n.outlined),u.headPlain.push(...n.plain)}else if(e===`sunhat`||e===`spare-hat`){let t=e===`sunhat`,r=t?`#FBEA9A`:`#FFC2A8`,o=t?`#FF4F9A`:`#B9A6F5`,s=d||n.species===`pony`,c=s?0:-.16*i,l=s?1.16:1,f=a+.64*i;u.head.push(Z.cyl(1.24*i,1.28*i,.07*i,r,{at:[0,f,c+.1*i]},32),Z.torus(1.26*i,.07*i,r,{at:[0,f+.04*i,c+.1*i],rot:[Math.PI/2,0,0]}),Z.cyl(.6*i*l,.66*i*l,.26*i,r,{at:[0,f+.15*i,c]},24),Z.sphere(.6*i,r,{at:[0,f+.27*i,c],scale:[l,.42,l]},24),Z.cyl(.675*i*l,.69*i*l,.14*i,o,{at:[0,f+.1*i,c]},24));let p=[.46*i*l,f+.12*i,c+.5*i*l];if(t){for(let e of[-1,1])u.head.push(Z.sphere(.13*i,o,{at:[p[0]+e*.13*i,p[1],p[2]],rot:[0,.75,e*.5],scale:[1.2,.75,.45]}));u.head.push(Z.sphere(.06*i,o,{at:p}))}else{for(let e=0;e<5;e++){let t=e/5*Math.PI*2;u.head.push(Z.sphere(.07*i,`#FFFFFF`,{at:[p[0]+Math.cos(t)*.08*i,p[1]+Math.sin(t)*.08*i,p[2]],rot:[0,.75,0],scale:[1,1,.4]}))}u.headPlain.push(Z.sphere(.055*i,`#FFC83D`,{at:[p[0],p[1],p[2]+.02*i]}))}}if(e===`sunglasses`){let e=t.lift+.13*i,n=(t,n,r,a,o)=>{let u=l(t);for(let l of[-1,1])o.push(Z.sphere(.12*i*n,r,{at:c(t+l*.085*i*n,s+.04*i,e+a),rot:u,scale:[1,1,.3]},14));o.push(Z.cone(.19*i*n,.22*i*n,r,{at:c(t,s-.1*i*n,e+a),rot:[0,u[1],Math.PI],scale:[1,1,.3]},14))};for(let t of[-1,1]){let r=t*o;n(r,1.38,`#FF4F9A`,0,u.head),n(r,1.05,`#5A3F66`,.041*i,u.head),u.headPlain.push(Z.sphere(.05*i,`#FFFFFF`,{at:c(r-t*.07*i,s+.08*i,e+.083*i),rot:l(r),scale:[1,.7,.3]})),u.headPlain.push(Z.sphere(.022*i,`#FFFFFF`,{at:c(r+t*.05*i,s-.04*i,e+.083*i),rot:l(r),scale:[1,1,.3]}))}u.head.push(Z.capsule(.035*i,o*2-.5*i,`#FF4F9A`,{at:c(0,s+.07*i,e+.02*i),rot:[0,0,Math.PI/2]}))}if(e===`scrubs`){u.body.push(Z.capsule(.172*r,.06*r,H_,{at:[0,.37*r,0]})),u.body.push(Z.cyl(.168*r,.248*r,.18*r,H_,{at:[0,.232*r,0]},20));for(let e of[-1,1])u.body.push(Z.capsule(.078*r,.05*r,U_,{at:[e*.085*r,.115*r,0]}));u.body.push(Z.rbox(.07*r,.06*r,.012*r,.008*r,U_,{at:[.075*r,.42*r,.165*r],rot:[0,.4,0]})),u.body.push(Z.cyl(.008*r,.008*r,.06*r,`#FF4F9A`,{at:[.06*r,.46*r,.168*r],rot:[0,0,.15]}));for(let e of[-1,1])u.bodyPlain.push(Z.box(.012*r,.08*r,.01*r,`#FFFFFF`,{at:[e*.022*r,.505*r,.152*r],rot:[-.35,0,e*.5]}));for(let[e,t]of[[`armL`,-1],[`armR`,1]])u[e].push(Z.sphere(.074*r,H_,{at:[t*.006*r,-.02*r,0]}))}if(e===`scrub-cap`){let e=-.12*i;u.head.push(Z.sphere(+i,H_,{at:[0,a+.4*i,e],scale:[1.07,.7,1.05]},24)),u.head.push(Z.torus(.98*i,.07*i,U_,{at:[0,a+.42*i,e],rot:[Math.PI/2+.12,0,0],scale:[1.08,1.05,1]}));for(let[e,t]of[[-.5,.86],[.1,1.02],[.6,.82],[-.15,.7]])u.headPlain.push(Z.sphere(.07*i,`#FF8FB8`,{at:c(e*i,(t-.45)*i+.4*i,.08*i),scale:[1,1,.4]}))}if(e===`apron`){let e=n.chub??1,t=n.species===`pony`,i=d||t?.006+.15*(e-1):0;u.body.push(Z.rbox(.2*r,.15*r,.03*r,.03*r,`#FF8FB8`,{at:[0,.4*r,(.15+i)*r],rot:[-.12,0,0]})),u.body.push(Z.cyl((d?.2+.036*(e-1):.2)*r,.26*r,.2*r,`#FF8FB8`,{at:[0,.22*r,(d?-.006:.012)*r],scale:[1,1,d?1:.9]},20)),u.body.push(Z.torus((d?.198:.19)*r,.016*r,`#FFFFFF`,{at:[0,.32*r,0],rot:[Math.PI/2,0,0]}));for(let e of[-1,1])u.body.push(Z.capsule(.012*r,.1*r,`#FFFFFF`,{at:[e*.075*r,.5*r,(.1+i)*r],rot:[-.6,0,-e*.5]}));if(u.bodyPlain.push(Z.rbox(.09*r,.06*r,.012*r,.012*r,`#FFFFFF`,{at:[0,.2*r,(d?.239:.235)*r],rot:[-.3,0,0]})),t)for(let e of[...u.body,...u.bodyPlain])e.scale(.88,.89,.94).translate(0,.058*r,0)}if(e===`smock`){u.body.push(Z.capsule(.175*r,.06*r,`#C9B5F7`,{at:[0,.37*r,0]})),u.body.push(Z.cyl(.17*r,.25*r,.2*r,`#C9B5F7`,{at:[0,.225*r,0]},20)),u.bodyPlain.push(...[.44,.36,.28].map(e=>Z.sphere(.014*r,`#FFFFFF`,{at:[.07*r,e*r,.17*r]}))),u.body.push(Z.rbox(.07*r,.06*r,.012*r,.008*r,`#B39CEB`,{at:[-.075*r,.42*r,.165*r],rot:[0,-.4,0]})),u.body.push(Z.box(.05*r,.03*r,.008*r,`#FF8FB8`,{at:[-.075*r,.465*r,.168*r],rot:[0,-.4,0]}));for(let[e,t]of[[`armL`,-1],[`armR`,1]])u[e].push(Z.sphere(.074*r,`#C9B5F7`,{at:[t*.006*r,-.02*r,0]}))}if(e===`chef-hat`){let e=-.32*i;u.head.push(Z.cyl(.62*i,.66*i,.4*i,`#FFFFFF`,{at:[0,a+.98*i,e],rot:[-.25,0,0]},24));for(let[t,n]of[[0,0],[-.32,-.1],[.32,-.1],[0,-.3],[-.18,.2],[.18,.2]])u.head.push(Z.sphere(.4*i,`#FFFFFF`,{at:[t*i,a+1.32*i,e+(n-.12)*i]},16));u.head.push(Z.torus(.65*i,.06*i,`#FFD6E6`,{at:[0,a+.8*i,e+.04*i],rot:[Math.PI/2-.25,0,0]}))}if(e===`gloves`){let e=n.species===`unicorn`?`#FF4F9A`:`#E8403F`;for(let[t,i]of[[`armL`,-1],[`armR`,1]])n.species===`monkey`?(u[t].push(Z.sphere(.086*r,e,{at:[i*.07*r,-.154*r,.036*r],scale:[1,1.08,1.12]})),u[t].push(Z.sphere(.034*r,e,{at:[i*.018*r,-.14*r,.091*r],scale:[.9,1.4,.9]})),u[t].push(Z.cyl(.068*r,.071*r,.033*r,R_,{at:[i*.044*r,-.096*r,.015*r],rot:[-.21,0,i*wd],order:`ZYX`}))):(u[t].push(Z.sphere(.082*r,e,{at:[i*.054*r,-.158*r,.012*r],scale:[1,1.08,1.12]})),u[t].push(Z.sphere(.034*r,e,{at:[i*.012*r,-.15*r,.06*r],scale:[.9,1.4,.9]})),u[t].push(Z.cyl(.058*r,.062*r,.04*r,`#FFFFFF`,{at:[i*.036*r,-.098*r,.004*r],rot:[0,0,i*.35]})))}if(e===`mongkhon`&&(u.head.push(Z.torus(.985*i,.085*i,`#E8403F`,{at:[0,a+.3*i,-.02*i],rot:[Math.PI/2-.2,0,0],scale:[1.04,1,1]})),u.head.push(Z.capsule(.07*i,.4*i,`#E8403F`,{at:[.08*i,a+.02*i,-1.08*i],rot:[-.55,0,.25]})),u.headPlain.push(Z.sphere(.07*i,`#FFC83D`,{at:c(0,.48*i,.07*i)}))),e===`floaties`)for(let[e,t,n]of[[`armL`,-1,`#FF7FA8`],[`armR`,1,`#FF9F45`]]){let i=.058*r,a=.038*r,o=[t*Math.sin(.35),-Math.cos(.35),0],s=[t*.026*r,-.072*r,0],c=e=>[s[0]-o[0]*e,s[1]-o[1]*e,s[2]],l=[Math.PI/2,t*.35,0];u[e].push(Z.torus(i,a,n,{at:s,rot:l})),u[e].push(Z.torus(i+a*.5,a*.32,`#FFF7F0`,{at:c(a*.82),rot:l})),u[e].push(Z.cyl(.012*r,.012*r,.03*r,`#FFF7F0`,{at:[s[0]+t*(i+a*.9),s[1],s[2]+.01*r],rot:[0,0,t*(Math.PI/2-.35)]}))}return u}function G_(e,t,n,r=B_(e)){let i=W_(t,r,e),a=(e,t)=>e.length||t.length?ms(e,t,n):null;return{head:a(i.head,i.headPlain),armL:a(i.armL,[]),armR:a(i.armR,[]),body:a(i.body,i.bodyPlain)}}var K_=class{goal=0;k=0;update(e,t,n){this.k+=(this.goal-this.k)*(1-Math.exp(-t*4));let r=this.k;e.mane&&(e.mane.rotation.x=r*(.62+Math.sin(n*13)*.08+Math.sin(n*5.3)*.06),e.mane.rotation.z=r*Math.sin(n*9.1)*.05,e.tail&&(e.tail.rotation.x=r*(.75+Math.sin(n*11+1)*.12),e.tail.rotation.y=r*Math.sin(n*7)*.12))}},q_=e=>.135*e.height;function J_(e,t=.6){let n=q_(e);e.body.rotation.x=-t,e.body.position.set(0,n*(1-Math.cos(t)),n*Math.sin(t)),e.head.rotation.x=t*.8,e.tail&&(e.tail.visible=t===0)}function Y_(e,t){let n=ul({lashes:!!e.lashes,...el(e)},e.species),r=B_(e,n),{H:i,R:a,headY:o,shoulder:s,eyeX:c,eyeY:l,eyeSize:u,lift:d,on:f,turnTo:p}=r,m=e.species===`sea-otter`,h=m||e.species===`otter`,g=e.species===`penguin`,_=e.species===`pelican`,v=e.species===`hornbill`||e.species===`tern`||e.species===`hen`,y=e.species===`tern`,b=e.species===`gecko`&&!!e.sculpted,S=e.species===`polarbear`,C=hh(e),w=!!e.extras?.some(e=>e===`cap`||e===`officer-cap`||e===`sunhat`||e===`spare-hat`||e===`chef-hat`||e===`scrub-cap`),T=e.species===`tortoise`&&!!e.sculpted,D=[],O=[],k=[],A=[],j=n.style===`round`?n:null,M=[],ee=[],N,P=[0,0,0],te=[],ne=[],re={rest:[0,0],talk:[.28,.5]},ie=[],oe=[],L=null,R=[],se=null,ce={L:[],R:[]},le={L:[],R:[]},z=[],ue=[],B=[0,0,0],de=null,fe=[],pe=[],me=e.chub??1,V=[me,1,1+(me-1)*.8],he=.52*i,ge=C?.leg,_e=C?.clothes;if(C){let t=C.body(e,V);D.push(...t.outlined),O.push(...t.plain??[]),z.push(...t.tail??[]),t.tailRoot&&(B=t.tailRoot)}else if(g||y)D.push(...Ff(e));else if(_){let t=Ip(e);D.push(...t.main),O.push(...t.plain)}else if(e.species===`hornbill`){let t=Mh(e);D.push(...t.main),O.push(...t.plain)}else if(h){let t=Wu(e,V);D.push(...t.outlined),O.push(...t.plain)}else if(b){let t=qg(e);D.push(...t.outlined),O.push(...t.plain)}else if(T){let t=O_(e);D.push(...t.outlined),O.push(...t.plain)}else if(ge=af.leg,_e=rf(e.species),D.push(...af.body(e,V).outlined),e.species===`beaver`&&!e.outfit&&O.push(Zd(i,V,e.light,.314,.1,.111)),e.species===`raccoon`&&!e.outfit&&O.push(Zd(i,V,e.light,.33,.098,.15)),e.species===`buffalo`&&!e.outfit&&O.push(Zd(i,V,e.light,.27,.11,.121)),e.species===`tortoise`){let t=.21*i*me,n=[0,.355*i,-.07*i*V[2]],r=[1.04,1.06,.92];D.push(Z.sphere(t,e.dark,{at:n,scale:r},28));let a=e.ear??e.light,o=(o,s,c,l=0)=>{let u=new x(o,s,-Math.sqrt(Math.max(.02,1-o*o-s*s))).normalize(),d=new x(u.x/r[0],u.y/r[1],u.z/r[2]).normalize(),f=new I().setFromUnitVectors(new x(0,1,0),d).multiply(new I().setFromAxisAngle(new x(0,1,0),l)),p=new ae().setFromQuaternion(f),m=[n[0]+u.x*t*r[0],n[1]+u.y*t*r[1],n[2]+u.z*t*r[2]];O.push(Z.cyl(c*i*me,c*i*me*1.08,.03*i,a,{at:m,rot:[p.x,p.y,p.z]},6)),O.push(Z.cyl(c*i*me*.5,c*i*me*.55,.034*i,e.light,{at:m,rot:[p.x,p.y,p.z]},6))};o(0,.62,.062,Math.PI/6),o(0,.12,.074,Math.PI/6),o(0,-.42,.062,Math.PI/6);for(let e of[-1,1])o(e*.62,.38,.062),o(e*.62,-.2,.062);let s=t*.97;D.push(Z.torus(s,.022*i,e.light,{at:[0,n[1],-.005*i],scale:[r[0],r[1],1]}));for(let e=0;e<18;e++){let t=e/18*Math.PI*2;O.push(Z.sphere(.03*i*me,a,{at:[Math.cos(t)*s*r[0]*1.03,n[1]+Math.sin(t)*s*r[1]*1.03,-.025*i],rot:[0,0,t],scale:[.7,1,.75]},12))}if(!e.outfit){D.push(Z.sphere(.13*i,e.light,{at:[0,.31*i,.1*i*V[2]],scale:[1.05*me,1.25,.55]}));for(let t of[.05,-.05]){let n=Math.sqrt(1-(t/.1625)**2)*.13*i;O.push(Z.torus(n,.005*i,e.ear??e.dark,{at:[0,(.31+t)*i,.1*i*V[2]],rot:[Math.PI/2,0,0],scale:[1.05*me*1.01,.55*1.04,1]}))}}}let H=e.outfit,ve=_e?.tailored&&H?{torso:[],torsoPlain:[],arm:{L:[],R:[]}}:{torso:D,torsoPlain:O,arm:ce},ye=!!H&&!!_e?.fitted?.includes(H.kind);if(H&&!_e?.top&&!g&&!_&&!h&&!b&&e.species!==`hornbill`){let{torso:e,torsoPlain:t}=ve,n=H.kind===`shirt`;if(ye?e.push(Od(H.color,i,V)):e.push(Z.capsule(.163*i,(n?.1:.06)*i,H.color,{at:[0,(n?.35:.37)*i,0],scale:V})),_e?.skirt&&(H.skirt||H.kind===`dress`)?e.push(..._e.skirt(H.skirt?.color??H.color,i,V,H.skirt?.band)):H.kind===`dress`&&e.push(z_(.15*i,.235*i,.17*i,H.color,{at:[0,.235*i,0],scale:V})),H.shorts&&e.push(z_(.16*i,.168*i,.09*i,H.shorts,{at:[0,.205*i,0],scale:V})),H.kind===`polo`){for(let t of[-1,1])e.push(Z.box(.08*i,.012*i,.06*i,H.color,{at:[t*.045*i,.535*i,.1*i],rot:[.5,0,t*-.4]}));t.push(...[.47,.42].map(e=>Z.sphere(.009*i,R_,{at:[0,e*i,(ye?Dd(e):.162)*i*V[2]]})))}if(H.kind===`blouse`&&H.lace){for(let n=0;n<11;n++){let r=-1.5+n/10*3,a=[Math.sin(r)*.9,.44,Math.cos(r)*.9],o=[Math.sin(r)*.152*i*V[0],(.476+Math.abs(r)*.024)*i,Math.cos(r)*.152*i*V[2]];e.push(Z.sphere(.031*i,H.lace,{at:o,rot:[-.5,r,0],scale:[1,.9,.38]},14)),t.push(Z.sphere(.012*i,`#FFD9E6`,{at:[o[0]+a[0]*.009*i,o[1]+a[1]*.009*i,o[2]+a[2]*.009*i],rot:[-.5,r,0],scale:[1,.9,.5]},10))}t.push(...[-.09,-.06,-.03,0,.03,.06,.09].map(e=>Z.capsule(.004*i,.11*i,`#EBD3DE`,{at:[e*i,.385*i,Math.sqrt(.1645**2-e*e)*i*V[2]],rot:[0,Math.asin(e/.1645),0]}))),e.push(z_(.16*i,.184*i,.07*i,H.color,{at:[0,.283*i,0],scale:V})),e.push(Z.torus(.183*i,.008*i,H.lace,{at:[0,.25*i,0],rot:[Math.PI/2,0,0],scale:[V[0],V[2],1]}))}else if(H.kind===`blouse`&&_e?.blouse)t.push(..._e.blouse.trim(i,V));else if(H.kind===`blouse`){e.push(Z.torus((ye?.1:.075)*i,.016*i,`#FFFFFF`,{at:[0,.525*i,(ye?.02:.04)*i*V[2]],rot:[Math.PI/2-(ye?.2:.35),0,0]}));for(let e of[.46,.4]){let n=ye?Dd(e):T?Math.sqrt(.163**2-(e-.4)**2):.163;t.push(Z.sphere(.009*i,`#FFE7A8`,{at:[0,e*i,n*i*V[2]]}))}}if(H.kind===`shirt`&&H.print){for(let t of[-1,1])e.push(Z.box(.085*i,.012*i,.07*i,H.color,{at:[t*.05*i,.53*i,.1*i],rot:[.55,0,t*-.45]}));t.push(...[.44,.37,.3].map(e=>Z.sphere(.009*i,R_,{at:[0,e*i,(ye?Dd(e):.165)*i*V[2]]}))),[[-.6,.47],[.62,.46],[-.2,.38],[.3,.33],[1.05,.38],[-1.1,.36],[-.55,.28],[.75,.26],[1.6,.46],[-1.7,.44],[2.3,.36],[-2.4,.33],[3.1,.42],[2.8,.27],[-2.9,.26]].forEach(([e,n],r)=>{let a=(ye?Dd(n):.165)*i;X_(t,[Math.sin(e)*a*V[0],n*i,Math.cos(e)*a*V[2]],[0,e,0],.032*i,H.print[r%H.print.length],r)})}else if(_e?.tailored&&H.kind===`shirt`){for(let[e,n]of[[.453,.151],[.38,.162],[.307,.166]])t.push(Z.sphere(.011*i,`#E8B85C`,{at:[0,e*i,n*i*V[2]]}));e.push(Z.rbox(.054*i,.052*i,.012*i,.006*i,H.color,{at:[.07*i*me,.417*i,.144*i*V[2]],rot:[-.16,.45,0]}))}else H.kind===`shirt`&&(t.push(...[.47,.4,.33,.26].map(e=>Z.sphere(.011*i,`#E8B85C`,{at:[0,e*i,.164*i*V[2]]}))),e.push(Z.box(.06*i,.06*i,.01*i,H.color,{at:[.07*i,.44*i,.15*i],rot:[0,.45,0]})))}for(let[t,n]of[[`L`,-1],[`R`,1]]){let r=ce[t];if(g||y)r.push(...If(e,n));else if(_)r.push(...Lp(e,n));else if(e.species===`hornbill`)r.push(...Fh(e,n));else if(h)r.push(...Gu(e,n));else if(b){let i=Yg(e,n);r.push(...i.outlined),le[t].push(...i.plain)}else if(T){let a=A_(e,n);r.push(...a.outlined),le[t].push(...a.plain),H&&r.push(Z.sphere(.068*i,H.color,{at:[n*.004*i,-.015*i,0]})),H?.lace&&r.push(Z.torus(.054*i,.01*i,H.lace,{at:[n*.021*i,-.062*i,0],rot:[Math.PI/2,n*.35,0]})),H?.print&&X_(r,[n*.035*i,-.01*i,.058*i],[0,n*.55,0],.024*i,H.print[+(t===`L`)],0)}else if(_e?.top)r.push(...C.arm(e,n).outlined);else{let a=(C??af).arm(e,n);r.push(...a.outlined),le[t].push(...a.plain??[]);let o=ve.arm[t];H?.kind===`blouse`&&_e?.blouse&&!H.lace?o.push(_e.blouse.sleeve(H.color,i,n)):ye?o.push(kd(H.color,i,n)):H&&o.push(Z.sphere(.068*i,H.color,{at:[n*.004*i,-.015*i,0]})),H?.lace&&o.push(ye?Z.torus(.071*i,.007*i,H.lace,{at:[n*.035*i,-.076*i,.01*i],rot:[Math.PI/2-.09,0,n*wd],order:`ZYX`}):Z.torus(.054*i,.01*i,H.lace,{at:[n*.021*i,-.062*i,0],rot:[Math.PI/2,n*.35,0]})),H?.print&&X_(o,[n*.035*i,-.01*i,.058*i],[0,n*.55,0],.024*i,H.print[+(t===`L`)],0)}}for(let t of[-1,1]){let n=t*c,r=.27*a;if(e.extras?.includes(`lids`))for(let e of[-1,1])A.push(Z.capsule(.011*a,.08*a,N_,{at:f(n+t*r,l+e*.055*a,d+.005*a),rot:[0,p(n+t*r)[1],t*(Math.PI/2+e*.55)]}));let i=e.species===`unicorn`?-.08*a:-.2*a;C||h||_||e.species===`hornbill`||e.species===`raccoon`||e.sculpted||e.blush===!1||A.push(Z.sphere(.12*a,e.species===`moose`?`#B77865`:P_,{at:f(t*.58*a,i,d*.6-.02*a),rot:p(t*.58*a),scale:[1.25,.65,.3]}))}let be=(e,t)=>t===void 0?f(0,e,.005*a):[0,o+e,t],xe=!1,U=t=>{xe=e.smile!==`teeth`,P=t,e.smile===`teeth`?(M.push(Z.sphere(.2*a,F_,{at:[0,-.02*a,-.1*a],scale:[1.2,.6,.7]},20)),M.push(Z.sphere(.17*a,R_,{at:[0,.035*a,-.07*a],scale:[1.2,.3,.7]},20)),M.push(Z.sphere(.08*a,I_,{at:[0,-.08*a,-.03*a],scale:[1.6,.5,.8]}))):e.open?(M.push(Z.sphere(.2*a,F_,{scale:[1.15,.72,.35]})),M.push(Z.sphere(.1*a,I_,{at:[0,-.07*a,.03*a],scale:[1.3,.6,.5]}))):M.push(Z.torus(.075*a,.017*a,F_,{rot:[0,0,Math.PI]},Math.PI))};if(C){let t=C.head(e,r,{eye:n,hatted:w});k.push(...t.outlined),A.push(...t.plain??[]),ee.push(...t.mane??[]),N=t.eyesOn,t.smile===`rig`?U(t.mouth):(P=t.mouth,M.push(...t.rest??[]),xe=!!t.expressive);let i=C.tail?.(e);i&&(B=i.root,z.push(...i.parts))}else switch(e.species){case`unicorn`:{let t=e.mane??[e.fur],n=e=>t[e%t.length];k.push(Z.sphere(a,e.fur,{at:[0,o,0]},26)),k.push(Z.sphere(.52*a,e.light,{at:[0,o-.36*a,.6*a],scale:[1.05,.66,.6]})),A.push(...[-1,1].map(e=>Z.sphere(.032*a,N_,{at:[e*.16*a,o-.27*a,.91*a],scale:[1,.7,.6]}))),U(be(-.47*a,.86*a));for(let t of[-1,1])k.push(Z.cone(.24*a,.7*a,e.fur,{at:[t*.62*a,o+.92*a,0*a],rot:[-.1,0,-t*.42]})),A.push(Z.cone(.13*a,.44*a,e.ear??e.light,{at:[t*.6*a,o+.87*a,.1*a],rot:[-.1,0,-t*.42]}));k.push(Z.cone(.15*a,.78*a,`#FFC83D`,{at:[0,o+1.12*a,.25*a],rot:[.28,0,0]})),A.push(...[0,1,2].map(e=>Z.torus(.12*a-e*.03*a,.022*a,`#E8A92A`,{at:[0,o+(.86+e*.17)*a,(.18+e*.05)*a],rot:[Math.PI/2+.28,0,0]}))),k.push(Z.sphere(.88*a,n(0),{at:[0,o+.42*a,-.12*a],scale:[1.05,.62,1]})),k.push(Z.sphere(.32*a,n(0),{at:[-.32*a,o+.62*a,.62*a]}),Z.sphere(.27*a,n(1),{at:[.02*a,o+.72*a,.6*a]}));let r=e.hair===`short`?2:e.hair===`long`?5:3,s=e.hair===`short`?0:e.hair===`long`?5:2;for(let e=0;e<r;e++)ee.push(Z.sphere((.42-e*.03)*a,n(e+1),{at:[.05*a*(e%2),o+(.15-e*.36)*a,-.82*a+e*.04*a]}));for(let e of[-1,1])for(let t=0;t<s;t++)ee.push(Z.sphere((.34-t*.02)*a,n(t+(e<0?2:3)),{at:[e*(.86+t*.03)*a,o+(.05-t*.34)*a,(-.2-t*.04)*a]}));[[.27,-.16,.07],[.23,-.23,.075],[.17,-.29,.075],[.11,-.31,.068],[.06,-.27,.058]].forEach(([e,t,r],a)=>z.push(Z.sphere(r*i,n(a),{at:[0,e*i,t*i]})));break}case`panda`:k.push(Z.sphere(a,e.fur,{at:[0,o,0]},26));for(let t of[-1,1])k.push(Z.sphere(.27*a,e.dark,{at:[t*.7*a,o+.7*a,-.12*a]})),A.push(Z.sphere(.15*a,e.ear??`#FFB3C7`,{at:[t*.68*a,o+.68*a,.08*a],scale:[1,1,.4]})),j?k.push(Z.sphere(u*Nc.scale*j.height*1.42*j.patch,e.dark,{at:f(t*(c+.02*a),l+.005*a,-.07*a),rot:[0,Math.asin(t*c/a),t*.5],scale:[.92,1.12,.36]})):k.push(Z.sphere(.3*a,`#62566A`,{at:f(t*c,l-.03*a,-.12*a),rot:[0,Math.asin(t*c/a),t*.45],scale:[.85,1.12,.4]}));k.push(Z.sphere(.42*a,e.light,{at:[0,o-.33*a,.62*a],scale:[1.1,.72,.7]})),k.push(Z.sphere(.1*a,e.dark,{at:[0,o-.17*a,.96*a],scale:[1.3,.8,.8]})),U(be(-.47*a,.86*a)),k.push(Z.sphere(.16*a,e.fur,{at:[.05*a,o+.96*a,.1*a],scale:[1.4,.7,1]}));break;case`elephant`:k.push(Z.sphere(a,e.fur,{at:[0,o,0],scale:[1.08,1,1]},26));for(let t of[-1,1])k.push(Z.sphere(.62*a,e.fur,{at:[t*1.02*a,o+.08*a,-.12*a],rot:[0,t*.45,-t*.15],scale:[1,1.12,.26]})),A.push(Z.sphere(.46*a,e.ear??e.dark,{at:[t*1.07*a,o+.06*a,-.03*a],rot:[0,t*.45,-t*.15],scale:[1,1.1,.2]}));for(let[t,n,r]of[[-.15,.88,.24],[-.32,.98,.21],[-.48,1.05,.19],[-.62,1.14,.17],[-.7,1.27,.155],[-.7,1.4,.145],[-.62,1.5,.14]])k.push(Z.sphere(r*a,e.fur,{at:[0,o+t*a,n*a]}));A.push(Z.torus(.09*a,.035*a,e.dark,{at:[0,o-.55*a,1.56*a],rot:[-.9,0,0]})),P=f(0,-.36*a,.01*a),M.push(Z.torus(.24*a,.022*a,F_,{rot:[0,0,Math.PI]},Math.PI)),k.push(...[-.14,.04,.2].map((t,n)=>Z.sphere((.15-n*.02)*a,e.dark,{at:[t*a,o+(.95-n*.04)*a,.15*a],scale:[.8,1.2,.8]}))),z.push(Z.capsule(.018*i,.12*i,e.fur,{at:[0,.2*i,-.19*i*V[2]],rot:[.5,0,0]})),z.push(Z.sphere(.035*i,e.dark,{at:[0,.13*i,-.24*i*V[2]],scale:[1,1.4,1]})),B=[0,.26*i,-.17*i*V[2]];break;case`monkey`:{k.push(Z.sphere(a,e.fur,{at:[0,o,0]},26));let t=j?.53*a:.46*a;for(let n of[-1,1])k.push(Z.sphere(t,e.light,{at:[n*(j?.31:.3)*a,o+.07*a,.6*a],scale:[1,1.08,.78]}));j&&k.push(Z.sphere(.28*a,e.light,{at:[0,o-.08*a,.9*a],scale:[1.3,1,.5]})),j&&k.push(Z.sphere(.2*a,e.light,{at:[0,o+.2*a,.92*a],scale:[1.5,1,.4]})),k.push(Z.sphere(.52*a,e.light,{at:[0,o-.36*a,.62*a],scale:[1.25,.8,.8]})),A.push(...[-1,1].map(e=>Z.sphere(.04*a,N_,{at:[e*.1*a,o-.2*a,1.03*a],scale:[1,.75,.6]}))),U(be(-.52*a,+a));for(let t of[-1,1])k.push(Z.sphere(.36*a,e.fur,{at:[t*1.02*a,o-.02*a,-.02*a],scale:[.36,1,1]})),A.push(Z.sphere(.24*a,e.ear??e.light,{at:[t*1.09*a,o-.02*a,.02*a],scale:[.3,1,1]}));k.push(Z.cone(.13*a,.36*a,e.fur,{at:[.05*a,o+1.02*a,.12*a],rot:[.2,0,-.5]})),B=[0,.2*i,-.15*i*V[2]];let n=[[.2,-.13,.034],[.17,-.22,.032],[.16,-.3,.03],[.2,-.37,.029],[.28,-.41,.028],[.37,-.4,.027],[.43,-.35,.026],[.44,-.29,.026],[.4,-.26,.026]];for(let t=0;t<n.length-1;t++){let[r,a,o]=n[t],[s,c]=n[t+1],l=Math.hypot(s-r,c-a)*i;z.push(Z.capsule(o*i,l,e.fur,{at:[0,(r+s)/2*i,(a+c)/2*i],rot:[Math.atan2(c-a,s-r),0,0]}))}break}case`buffalo`:{let t=qh(e,r);if(k.push(...t.main),A.push(...t.plain),U(t.mouth),e.hairdo||k.push(...[-.15,.12].map(e=>Z.sphere(.25*a,`#7A86B0`,{at:[e*a,o+.82*a,.3*a],scale:[1.2,.7,1]}))),e.extras?.includes(`pigtails`))for(let e of[-1,1])k.push(Z.capsule(.16*a,.5*a,`#7A86B0`,{at:[e*1.12*a,o-.52*a,-.02*a],rot:[0,0,e*.45]})),k.push(Z.sphere(.13*a,`#7A86B0`,{at:[e*1.36*a,o-.98*a,.02*a]})),k.push(Z.cone(.13*a,.26*a,`#FF6FAE`,{at:[e*1.12*a,o-.2*a,.04*a],rot:[0,0,e*Math.PI/2]})),k.push(Z.cone(.13*a,.26*a,`#FF6FAE`,{at:[e*.9*a,o-.2*a,.04*a],rot:[0,0,-e*Math.PI/2]}));z.push(Z.capsule(.02*i,.14*i,e.fur,{at:[0,.18*i,-.19*i],rot:[.6,0,0]})),B=[0,.26*i,-.15*i],z.push(Z.sphere(.04*i,e.dark,{at:[0,.1*i,-.25*i],scale:[1,1.3,1]}));break}case`penguin`:{let t=e.cap??e.fur;if(k.push(Z.sphere(a,t,{at:[0,o,0]},26)),e.ear)for(let t of[-1,1])k.push(Z.sphere(.3*a,e.ear,{at:[t*.8*a,o-.3*a,.22*a],rot:[0,t*.6,t*-.3],scale:[.55,1.15,.9]}));let n=e.extras?.includes(`eye-ring`)?t:e.light;for(let e of[-1,1])k.push(Z.sphere(.62*a,n,{at:[e*.28*a,o-.16*a,.48*a],scale:[1,1.02,.95]}));if(e.extras?.includes(`eye-ring`)){let e=(c/a-.28)/.62,t=(l/a+.16)/.6324,n=Math.sqrt(Math.max(0,1-e*e-t*t)),r=(.48+.589*n-.043)*a;for(let i of[-1,1])A.push(Z.sphere(u*1.12,R_,{at:[i*c,o+l,r],rot:[-Math.atan2(t,n),i*Math.atan2(e,n),0],scale:[.95,1.03,.26]},28))}P=[0,o-(e.open?.25:.33)*a,(e.open?1.08:1.04)*a],e.open?(k.push(Z.cone(.2*a,.4*a,e.dark,{at:[0,o-.14*a,1.13*a],rot:[Math.PI/2,0,0],scale:[1.5,1,.65]})),k.push(Z.cone(.14*a,.26*a,e.dark,{at:[0,o-.33*a,1.06*a],rot:[Math.PI/2+.4,0,0],scale:[1.4,1,.6]})),M.push(Z.sphere(.11*a,F_,{scale:[1.5,.6,.5]}))):k.push(Z.cone(.18*a,.36*a,e.dark,{at:[0,o-.2*a,1.12*a],rot:[Math.PI/2,0,0],scale:[1.45,1,.65]})),e.extras?.includes(`tuft`)&&k.push(...[-.15,.05,.24].map((e,n)=>Z.sphere(.17*a,t,{at:[e*a,o+(1+n%2*.1)*a,0],rot:[0,0,-e*2.5],scale:[.7,1.5,.7]}))),e.extras?.includes(`tuft`)||k.push(Z.sphere(.18*a,t,{at:[.05*a,o+.93*a,.1*a],scale:[1.3,.6,1]}));break}case`tortoise`:{if(T){let t=C_(e,r);k.push(...t.outlined),A.push(...t.plain),P=t.mouth,M.push(t.smile),xe=!0,B=[j_[0]*i,j_[1]*i,j_[2]*i*V[2]],z.push(M_(e,B));break}k.push(Z.sphere(a,e.fur,{at:[0,o,0],scale:[1,.96,1.04]},26)),k.push(Z.sphere(.5*a,e.light,{at:[0,o-.36*a,.6*a],scale:[1.2,.68,.72]})),A.push(...[-1,1].map(e=>Z.sphere(.035*a,N_,{at:[e*.13*a,o-.17*a,1.02*a],scale:[1,.8,.6]})));let t=new J(e.fur).multiplyScalar(.82).getStyle();if(!e.hairdo&&!e.extras?.includes(`bun`))for(let[e,n,r,i]of[[0,.8,.6,.2],[-.4,.62,.68,.14],[.4,.62,.68,.14],[0,.5,.86,.11],[0,.72,-.7,.2],[-.5,.4,-.76,.15],[.5,.4,-.76,.15],[-.75,.62,0,.14],[.75,.62,0,.14]]){let s=new x(e,n,r).normalize(),c=new ae().setFromQuaternion(new I().setFromUnitVectors(new x(0,0,1),s));A.push(Z.sphere(i*a,t,{at:[s.x*a*.99,o+s.y*a*.95,s.z*a*1.03],rot:[c.x,c.y,c.z],scale:[1.15,.9,.22]},14))}U(be(-.44*a,.92*a)),B=[0,.16*i,-.2*i*V[2]],z.push(Z.sphere(.034*i,e.fur,{at:[0,.15*i,-.225*i*V[2]],rot:[-.6,0,0],scale:[.8,.8,1.7]},12));break}case`polarbear`:k.push(Z.sphere(a,e.fur,{at:[0,o,0],scale:[1.08,.98,1]},26));for(let t of[-1,1])k.push(Z.sphere(.25*a,e.fur,{at:[t*.78*a,o+.6*a,-.06*a],scale:[1,1,.7]})),A.push(Z.sphere(.14*a,e.ear??e.light,{at:[t*.79*a,o+.59*a,.07*a],scale:[1,1,.4]})),k.push(Z.sphere(.2*a,e.fur,{at:[t*.86*a,o-.3*a,.2*a],scale:[.7,.9,.9]}));k.push(...[-.18,.04,.22].map((t,n)=>Z.sphere(.15*a,e.fur,{at:[t*a,o+(.94+n%2*.08)*a,.06*a],rot:[0,0,-t*2.2],scale:[.75,1.3,.75]}))),k.push(Z.sphere(.5*a,e.light,{at:[0,o-.3*a,.66*a],scale:[1.15,.78,.9]})),k.push(Z.sphere(.15*a,e.dark,{at:[0,o-.13*a,1.08*a],scale:[1.35,.95,.8]})),U(be(-.52*a,+a)),B=[0,.2*i,-.15*i*V[2]],z.push(Z.sphere(.05*i,e.fur,{at:[0,.2*i,-.17*i*V[2]]}));break;case`tern`:k.push(Z.sphere(a,e.light,{at:[0,o,0]},26)),k.push(Z.sphere(1.05*a,e.cap??N_,{at:[0,o+.12*a,-.24*a],rot:[-.75,0,0],scale:[1.03,.8,1]},26)),k.push(Z.cone(.2*a,.75*a,e.dark,{at:[0,o-.16*a,1.22*a],rot:[Math.PI/2+.15,0,0],scale:[1,1,.8]})),P=[0,o-.36*a,.92*a],B=[0,.27*i,-.15*i],z.push(Z.sphere(.07*i,e.fur,{at:[0,.25*i,-.18*i],scale:[1,.7,1.2]}));for(let t of[-1,1])z.push(Z.cone(.035*i,.3*i,e.light,{at:[t*.045*i,.17*i,-.3*i],rot:[-(Math.PI/2+.6),t*.3,0]}));break;case`beaver`:{let t=Z.sphere(1,e.fur,{},48),n=t.attributes.position,r=t.attributes.normal,s=new x;for(let e=0;e<n.count;e++){let t=n.getX(e),i=n.getY(e),a=n.getZ(e),o=Math.exp(-((i+.36)**2)/.18),c=1+.17*o-.04*i,l=-.34*(i+.36)*o/.18-.04;n.setXYZ(e,t*c,i,a),s.set(t/c,i-t*t*l/c,a).normalize(),r.setXYZ(e,s.x,s.y,s.z)}k.push(t.scale(a,a,a).translate(0,o,0));for(let t of[-1,1]){let n=[t*.79*a,o+.67*a,-.04*a];k.push(Z.sphere(.21*a,e.fur,{at:n,scale:[1,1.07,.65]},26)),A.push(Z.sphere(.135*a,`#87563E`,{at:[n[0],n[1],.062*a],scale:[1,1.06,.32]},24)),A.push(Z.sphere(.26*a,e.light,{at:[t*.165*a,o-.175*a,.97*a],rot:[0,t*.23,t*.16],scale:[1.03,.85,.69]},32))}A.push(Z.sphere(.175*a,`#4D3329`,{at:[0,o-.036*a,1.115*a],scale:[1.08,.78,.74]},30)),A.push(Z.sphere(.032*a,`#D7B79C`,{at:[-.055*a,o+.018*a,1.224*a],scale:[1.45,.64,.38]})),P=[0,o-.29*a,.986*a];let c=Z.sphere(1,`#512B2A`,{},36),l=c.attributes.position;for(let e=0;e<l.count;e++){let t=l.getX(e),n=l.getY(e);l.setXYZ(e,t*.34,n*.18+t*t*.17-.095,l.getZ(e)*.085)}c.computeVertexNormals(),M.push(c.scale(a,a,a).rotateX(.4)),M.push(Z.sphere(.09*a,`#C67B71`,{at:[0,-.193*a,-.017*a],rot:[.4,0,0],scale:[1.45,.47,.34]}));for(let e of[-1,1])A.push(Z.rbox(.122*a,.176*a,.06*a,.027*a,L_,{at:[e*.064*a,o-.365*a,1.046*a],rot:[.3,e*.08,e*-.035]}));B=[0,.18*i,-.07*i*V[2]];let[u,d]=_h(i,B,e.dark);z.push(u),ue.push(d);break}case`moose`:k.push(Z.sphere(a,e.fur,{at:[0,o,0],scale:[.94,1.04,1]},26)),k.push(Z.sphere(a,e.fur,{at:[0,o-.2*a,.71*a],rot:[.46,0,0],scale:[.48,.43,.51]},24)),k.push(Z.sphere(a,e.light,{at:[0,o-.34*a,.87*a],rot:[.2,0,0],scale:[.6,.42,.55]},40)),U(be(-.5*a,1.392*a));for(let t of[-1,1]){A.push(Z.sphere(.085*a,e.dark,{at:[t*.255*a,o-.26*a,1.34*a],rot:[-.15,t*.52,-t*.2],scale:[.78,1.28,.36]}));let n=[0,-t*.18,-t*1.22];k.push(Z.sphere(a,e.fur,{at:[t*.93*a,o+.47*a,-.1*a],rot:n,scale:[.17,.33,.13]})),A.push(Z.sphere(a,e.ear??e.light,{at:[t*.96*a,o+.48*a,.01*a],rot:n,scale:[.1,.22,.055]})),k.push(gh(t,a,o))}for(let[t,n]of[[-.19,.85],[0,.46],[.15,-.14]])k.push(Z.sphere(.2*a,e.fur,{at:[t*a,o+.98*a,.27*a],rot:[.6,0,n],scale:[.45,1.42,.6]}));B=[0,.24*i,-.15*i*V[2]],z.push(Z.sphere(.04*i,e.fur,{at:[0,.24*i,-.17*i*V[2]]}));break;case`raccoon`:{let t=xu(e,r);k.push(...t.main),A.push(...t.plain),U(t.mouth),B=[0,.18*i,-.15*i*V[2]],z.push(Su(e,B));break}case`sea-otter`:case`otter`:{let t=cd(e,r,V,!m&&!w&&!e.extras?.includes(`bun`));k.push(...t.outlined),A.push(...t.plain),P=t.mouth,M.push(...t.smile),B=[Cu.tail[0]*i,Cu.tail[1]*i,Cu.tail[2]*i*V[2]],z.push(m?rg(e,B):Ku(e,V));break}case`pelican`:{let t=zp(e,r);k.push(...t.main),A.push(...t.plain),te.push(...t.top),ne.push(...t.topPlain),ie.push(...t.jaw),oe.push(...t.jawPlain),L=t.hinge,re=t.swing,P=t.mouth,B=[0,.3*i,-.2*i],z.push(...Rp(e,B));break}case`gecko`:{if(e.sculpted){let t=Zg(e,r);k.push(...t.outlined),A.push(...t.plain),te.push(...t.top),ne.push(...t.topPlain),ie.push(...t.jaw),oe.push(...t.jawPlain),L=t.hinge,re=t.swing,R=t.tongue,se=t.tongueAt,P=t.mouth,B=[ug.tail[0]*i,ug.tail[1]*i,ug.tail[2]*i],z.push(Xg(e));break}k.push(Z.sphere(a,e.fur,{at:[0,o,0],scale:[1.18,.9,1.08]},26)),k.push(Z.sphere(.6*a,e.light,{at:[0,o-.45*a,.5*a],scale:[1.3,.5,.8]}));for(let t of[-1,1])k.push(Z.sphere(.3*a,e.fur,{at:f(t*c,l+.06*a,-.12*a),rot:p(t*c),scale:[1,1,.6]})),A.push(Z.sphere(.03*a,N_,{at:[t*.14*a,o-.05*a,1.06*a]}));let t=e.ear??`#FF9A3C`;for(let[e,n]of[[0,.78],[-.51,.65],[.52,.64],[-.78,.19],[.78,.14],[.1,.45]])A.push(Z.sphere(.09*a,t,{at:[e*a*1.12,o+n*a*.9,Math.sqrt(Math.max(.05,1-e*e-n*n))*a*1.05],scale:[1,1,.4]}));if(!e.outfit)for(let[e,n]of[[.9,.4],[-.9,.42],[2.4,.36],[-2.4,.3],[3.14,.42],[.5,.28],[-.4,.24]])O.push(Z.sphere(.022*i,t,{at:[Math.sin(e)*Xd(n)*i*V[0],n*i,Math.cos(e)*Xd(n)*i*V[2]],rot:[0,e,0],scale:[1,1,.45]}));P=f(0,-.32*a,.02*a),M.push(Z.torus(.2*a,.02*a,F_,{rot:[0,0,Math.PI]},Math.PI)),B=[0,.16*i,-.15*i*V[2]];for(let n=0;n<8;n++){let r=n/7;z.push(Z.sphere((.065-r*.04)*i,n%2?t:e.fur,{at:[Math.sin(r*2.2)*.12*i,(.1+Math.sin(r*Math.PI)*.08+r*.12)*i,(-.2-r*.32)*i*V[2]],scale:[1,.85,1.2]}))}break}case`hornbill`:{let t=Vh(e,r,!!e.extras?.some(e=>e===`officer-cap`||e===`cap`));k.push(...t.main),A.push(...t.plain),te.push(...t.beakTop),ne.push(...t.beakTopPlain),ie.push(...t.jaw),oe.push(...t.jawPlain),L=t.jawAt,P=t.mouth,re=e.open?{rest:[.03,.102],talk:[.07,.238]}:{rest:[0,0],talk:[.1,.34]},B=[wh[0]*i,wh[1]*i,wh[2]*i],z.push(...Ih(e,B));break}}let Se=N??[...k,...A];e.hairdo&&Z_(e.hairdo,r,k);for(let t of e.extras??[]){if(t===`round-glasses`&&h)k.push(...Sd(r,`#5FBFA0`,c/a,l/a));else if(T&&t===`glasses`){let e=`#E8A92A`,t=.34*a,n=o+l,r=1.25*a;for(let i of[-1,1]){k.push(Z.torus(t,.025*a,e,{at:[i*c,n,r]}));let o=1.035*a-c-t;k.push(Z.capsule(.02*a,Math.hypot(o,r),e).rotateX(-Math.PI/2).rotateY(-i*Math.atan2(o,r)).translate(i*(c+t+o/2),n,r/2))}k.push(Z.capsule(.023*a,2*Math.max(0,c-t),e,{at:[0,n,r],rot:[0,0,Math.PI/2]}))}else if(t===`glasses`||t===`round-glasses`){let e=t===`glasses`?`#E8A92A`:`#5FBFA0`,n=(t===`glasses`?.2:.26)*a*(T?Qg.glasses:1),r=C?.glasses??{out:.06,bridge:.08,tilt:0};for(let t of[-1,1])k.push(Z.torus(n,.03*a,e,{at:f(t*c,l,r.out*a),rot:[r.tilt,p(t*c)[1],0]}));k.push(Z.capsule(.025*a,c*2-n*2,e,{at:f(0,l+.03*a,r.bridge*a),rot:[0,0,Math.PI/2]}))}if(t===`mailbag`&&e.species===`hornbill`){let t=Ph(e);D.push(...t.main),O.push(...t.plain),de=t.strap}else if(t===`mailbag`){let e=`#C98A55`;D.push(Z.torus((v||_?.185:.168*me)*i,.013*i,e,{at:[0,.37*i,0],rot:[Math.PI/2,.75,0],scale:[1,1,V[2]]})),D.push(Z.rbox(.16*i,.13*i,.07*i,.02*i,e,{at:[-.2*i*me,.22*i,.04*i],rot:[0,-.5,0]})),D.push(Z.rbox(.165*i,.06*i,.075*i,.02*i,`#A86E44`,{at:[-.2*i*me,.27*i,.045*i],rot:[0,-.5,0]})),O.push(Z.box(.09*i,.05*i,.008*i,R_,{at:[-.21*i*me,.31*i,.03*i],rot:[0,-.5,.15]})),O.push(Z.box(.022*i,.022*i,.004*i,`#FF6FAE`,{at:[-.185*i*me,.325*i,.04*i],rot:[0,-.5,.15]}))}if(t===`bun`){let e=`#F4F0F6`;if(h){let t=xd(r,e);k.push(...t.outlined),A.push(...t.plain)}else T?(k.push(Z.sphere(a,e,{at:[0,o+.38*a,-.16*a],scale:[1.025,.58,.95],rot:[-.32,0,0]},40)),k.push(Z.sphere(.325*a,e,{at:[0,o+1.105*a,-.32*a]},24)),k.push(Z.capsule(.035*a,.74*a,`#FF6FAE`,{at:[0,o+1.12*a,-.32*a],rot:[0,0,-1.25]})),A.push(Z.sphere(.08*a,`#FF9CC8`,{at:[.38*a,o+1.246*a,-.32*a]}))):(k.push(Z.sphere(a,e,{at:[0,o+.4*a,-.12*a],scale:[1.08,.7,1.04]},26)),k.push(Z.sphere(.34*a,e,{at:[0,o+1.08*a,-.3*a]},18)),k.push(Z.capsule(.035*a,.62*a,`#FF6FAE`,{at:[.05*a,o+1.12*a,-.3*a],rot:[0,0,1.25]})),A.push(Z.sphere(.08*a,`#FF9CC8`,{at:[.4*a,o+1.23*a,-.3*a]})))}if(t===`pakama`){let e=.255*i,t=.166*i*me;for(let n=0;n<30;n++)D.push(Z.torus(t,.026*i,n%2?`#B9404A`:`#E0645A`,{at:[0,e,0],rot:[Math.PI/2,0,n/30*Math.PI*2],scale:[1,1,.75]},Math.PI*2/30+.004));O.push(Z.torus(t+.02*i,.005*i,`#FFE3C8`,{at:[0,e,0],rot:[Math.PI/2,0,0]}));let n=-.07*i*me,r=Math.sqrt(Math.max(0,t*t-n*n))*V[2]+.02*i;D.push(Z.sphere(.038*i,`#E0645A`,{at:[n,e,r],scale:[1.2,1,.8]}));for(let[t,a]of[.25,-.2].entries()){let o=[n+(t?.035:-.03)*i,e-.075*i,r-.005*i];D.push(Z.rbox(.05*i,.11*i,.016*i,.008*i,t?`#B9404A`:`#E0645A`,{at:o,rot:[-.12,0,a]})),O.push(Z.box(.052*i,.012*i,.004*i,`#FFE3C8`,{at:[o[0]+Math.sin(-a)*-.02*i,o[1]-.025*i,o[2]+.01*i],rot:[-.12,0,a]}))}}if(t===`moustache`)for(let e of[-1,1])k.push(Z.capsule(.08*a,.24*a,`#F4EFF4`,{at:[e*.18*a,o-.33*a,.95*a],rot:[0,0,e*1.15]}));if(t===`cap`&&h){let t=pd(e,r);k.push(...t.outlined),A.push(...t.plain)}else if(t===`cap`&&C?.cap){let t=C.cap(e,r);k.push(...t.outlined),A.push(...t.plain??[])}else if(t===`cap`){let t=e.species===`beaver`||!!C?.highBrow;k.push(Z.sphere(a,`#8FC9F5`,{at:[0,o+(t?.66:.46)*a,-.06*a],rot:[t?-.53:-.4,0,0],scale:[1.12,.72,1.06]})),k.push(Z.cyl(.5*a,.5*a,.06*a,`#6FB0E6`,{at:[0,o+.42*a,-1*a],rot:[.35,0,0],scale:[1,1,1.3]})),k.push(Z.box(.5*a,.08*a,.06*a,`#6FB0E6`,{at:[0,o+(t?.68:.55)*a,.86*a],rot:[-.55,0,0]}))}if(t===`officer-cap`&&k.push(...lg(a,o)),t===`scarf`&&_e?.scarf?D.push(..._e.scarf(`#FF8FB8`,i,V)):t===`scarf`&&e.species===`beaver`?(D.push(Z.torus(.15*i,.032*i,`#FF8FB8`,{at:[0,.521*i,0],rot:[1.71,0,0],scale:[1,1.1,1]})),D.push(Z.rbox(.065*i,.14*i,.025*i,.012*i,`#FF8FB8`,{at:[.038*i,.443*i,.157*i],rot:[-.15,.15,-.16]}))):t===`scarf`&&(D.push(Z.torus(.255*i,.05*i,`#FF8FB8`,{at:[0,.54*i,.02*i],rot:[Math.PI/2,0,0]},Math.PI*2)),D.push(Z.rbox(.09*i,.24*i,.04*i,.015*i,`#FF8FB8`,{at:[.12*i,.42*i,.27*i],rot:[.25,0,-.15]}))),t===`bib`&&D.push(Z.sphere(.2*i,`#A8DCFF`,{at:[0,.48*i,.2*i],scale:[1.1,.55,.45]})),t===`phone`){let e=[0,.42*i,.25*i*V[2]],t=-2.3,n=[t,0,0],r=[0,-Math.sin(t),Math.cos(t)];fe.push(Z.rbox(.13*i,.21*i,.022*i,.016*i,`#6B5BA8`,{at:e,rot:n})),pe.push(Z.rbox(.11*i,.18*i,.006*i,.012*i,`#BFE9FF`,{at:(t=>[e[0]+r[0]*t,e[1]+r[1]*t,e[2]+r[2]*t])(.012*i),rot:n}))}if(t===`cane`){let e=.017*i,t={x:-.065*i,y:-.125*i,z:.03*i},n=.04*i,r=[new x(t.x-n,-s[1],t.z)];for(let e=0;e<=16;e++){let i=Math.PI-e/16*Math.PI*1.12;r.push(new x(t.x+Math.cos(i)*n,t.y+Math.sin(i)*n,t.z))}let a=new E;for(let e=1;e<r.length;e++)a.add(new Ie(r[e-1],r[e]));ce.L.push(cs(new dt(a,64,e,10,!1),`#B07A4A`,{},!0));let o=r[r.length-1];ce.L.push(Z.sphere(e,`#B07A4A`,{at:[o.x,o.y,o.z]},12)),ce.L.push(Z.cyl(e*1.15,e*1.25,.03*i,`#4A3F4F`,{at:[r[0].x,r[0].y+.012*i,r[0].z]}))}if(V_(t)){let n=W_(t,r,e);if(h)for(let e of[...n.body,...n.bodyPlain])e.scale(1.16,1,1.2);k.push(...n.head),A.push(...n.headPlain),D.push(...n.body),O.push(...n.bodyPlain),ce.L.push(...n.armL),ce.R.push(...n.armR)}}let Ce=new F,we=new F,Te=new F;Te.position.y=he;let Ee=new F,W=new F;Ee.position.set(-s[0],s[1],s[2]),W.position.set(s[0],s[1],s[2]),Ce.add(gs((g?.3:.2*me)*i*1.3,t),we);let De=ms(D,O,t);if(cc(De,D,O),we.add(De,Te,Ee,W),_e?.top&&H){let n=ps(_e.top.build(e,H.color),t);n.name=_e.top.name+`-top`,we.add(n)}let Oe,ke;if(ge){let n=ge,r=r=>{let{outlined:i,plain:a,pivot:o}=n(e,r);return Q_(i,o,t,a)};Oe=r(-1),ke=r(1),we.add(Oe,ke)}de&&(we.add(ps(de,t)),Xo(de,{bias:-Nh*i}));let Ae=fe.length?ms(fe,pe,t):null;Ae&&we.add(Ae);let G=ms(k,A,t);Te.add(G);let je=new F;je.position.y=o+l;let K=ou(je,{...n,lid:e.extras?.includes(`lids`)?e.light:void 0},Se,{x:c,y:o+l,size:u,R:a,lift:b?.009*a:void 0,yaw:b?e=>Math.sign(e)*ug.eyeYaw:e=>p(e)[1]*Nc.turn},t);K&&Te.add(K),je.userData.eyeBox={size:u*n.height,x:c,z:f(c,l,d)[2]+.07*a};let Me=new F,Ne=new F;for(let e of[Me,Ne])e.position.set(...P);M.length&&Me.add(ms([],M,t)),Ne.add(ms([],[Z.sphere(.17*a,F_,{scale:[1.1,.9,.35]}),Z.sphere(.09*a,I_,{at:[0,-.06*a,.03*a],scale:[1.3,.6,.5]})],t)),h&&(Ne.rotation.x=.42,Ne.position.z-=.025*a);let q=C?.mouthTilt?.(e);q?.talk!==void 0&&(Ne.rotation.x=q.talk),q?.rest!==void 0&&(Me.rotation.x=q.rest),Ne.scale.setScalar(.001),Ne.visible=!1,e.species===`moose`&&(Me.rotation.x=Ne.rotation.x=.36),Te.add(je,Me,Ne);let Pe=C?.voice?.(e,{mouth:Me,R:a,bag:t});e.species===`beaver`&&(Pe=e=>{let t=Math.sqrt(e);if(Me.scale.set(1-.08*e,.86+.38*e,1),K){let e=e=>Math.min(1,Math.abs(e.rotation.z)/2.3);cu(K,0,(t*.022+e(Ee)*.04)*a),cu(K,1,(t*.016+e(W)*.04)*a)}});let Fe,Le=null;if(C?.beak)Fe=C.beak(e,a,t),Me.add(Fe.top,Fe.bottom),Fe.open(0);else if(L){let e=Q_(te,L,t,ne),n=new F;n.position.set(...L);for(let e of[...ie,...oe])e.translate(-L[0],-L[1],-L[2]);n.add(ms(ie,oe,t)),se&&(Le=Q_([],se,t,R),Le.position.set(se[0]-L[0],se[1]-L[1],se[2]-L[2]),n.add(Le)),Te.add(e,n),Fe={top:e,bottom:n,k:0,open(t){this.k=t,e.rotation.x=-(re.rest[0]+re.talk[0]*t),n.rotation.x=re.rest[1]+re.talk[1]*t}},Fe.open(0)}let Re=null;if(ee.length&&(Re=Q_(ee,e.species===`pony`?[0,o+.6*a,0]:[0,o+.5*a,-.6*a],t),Te.add(Re)),Ee.add(ms(ce.L,le.L,t)),W.add(ms(ce.R,le.R,t)),_e?.tailored&&H){let e=ms(ve.torso,ve.torsoPlain,t),n=ms(ve.arm.L,[],t),r=ms(ve.arm.R,[],t);e.name=_e.tailored+`-top`,n.name=r.name=_e.tailored+`-sleeve`,_e.scale&&(e.scale.set(..._e.scale.top),n.scale.setScalar(_e.scale.sleeve),r.scale.copy(n.scale)),we.add(e),Ee.add(n),W.add(r)}let ze=null;z.length&&(ze=Q_(z,e.species===`unicorn`?[0,.29*i,-.15*i]:B,t,ue),we.add(ze));let Be=C?.armLiftScale??1,Ve=C?C.wave??{}:h||ge?{}:void 0,He=Ve?e=>{let{pitch:t=-.35,lift:n=1.72,flap:r=.3}=Ve,i=Math.min(1,e/.16),a=(1+.12*Math.sin(i*Math.PI))*(1-(1-i)**3)*(1-Math.max(0,(e-.8)/.2)**2);W.rotation.set(t*a,0,a*(n+Math.sin(e*Math.PI*7)*r)),Ee.rotation.z=-.14*a}:void 0,Ue;if(b&&Fe){let e=Fe;Ue=Pf({open:t=>e.open(t),jaw:e.bottom,tongue:Le,body:we,head:Te,armL:Ee,armR:W,tail:ze,eyes:je,brow:K?(e,t)=>cu(K,e,t):void 0,R:a})}let We=T?`tortoise`:e.open?`grin`:C?.lips??`smile`,Ge=xe?()=>Rf(Te,G.children[0],Me,Ne,a,We,t):void 0;return{root:Ce,body:we,walkStyle:C?.walkStyle??(g?`penguin`:v||_?`bird`:me>1.1||T||S?`heavy`:`light`),head:Te,eyes:je,mouth:Me,talk:Ne,muzzle:Ge,expression:Pe,speech:Ue,wave:He,open:(!!e.open||e.smile===`teeth`)&&M.length>0&&!h,beak:Fe,armL:Ee,armR:W,armLiftScale:Be,legL:Oe,legR:ke,tail:ze,mane:Re,height:i,radius:g?.3*i:h?Cu.radius*i*me:(C?.radius??.16)*i*me,phone:Ae,face:{R:a,headY:o,mouth:P}}}function X_(e,t,n,r,i,a){let o=new _t().compose(new x(...t),new I().setFromEuler(new ae(...n)),new x(1,1,1)),s=(e,t,n)=>{let r=new x(e,t,n).applyMatrix4(o);return[r.x,r.y,r.z]},c=a*1.3;for(let t of[0,1]){let i=c+2.4+t*1.6;e.push(Z.sphere(r*.75,`#5FBF8A`,{at:s(Math.cos(i)*r*1.2,Math.sin(i)*r*1.2,.001),rot:[n[0],n[1],i],scale:[1.6,.6,.25]}))}for(let t=0;t<5;t++){let a=c+t/5*Math.PI*2;e.push(Z.sphere(r*.62,i,{at:s(Math.cos(a)*r*.62,Math.sin(a)*r*.62,.003),rot:n,scale:[1,1,.3]}))}e.push(Z.sphere(r*.3,`#FFE9A8`,{at:s(0,0,.006),rot:n,scale:[1,1,.3]}))}function Z_(e,t,n){let{R:r,headY:i}=t,a=e.color;if(e.style===`long`)n.push(ng(a,t));else{n.push(Z.sphere(.92*r,a,{at:[0,i+.36*r,-.08*r],scale:[1.05,.68,1.06]},48));for(let[e,t,o,s]of[[0,.25,0,.35],[-.3,.3,-.35,.45],[.3,.3,.35,.45],[-.16,-.1,-.15,.05],[.16,-.1,.15,.05],[-.42,-.25,-.55,-.2],[.42,-.25,.55,-.2],[0,-.45,0,-.45],[-.12,.55,-.2,.9],[.14,.56,.25,.95]]){let c=Math.sqrt(Math.max(0,1-e*e-(t+.08)**2))*.68+.36;n.push(Z.cone(.17*r,.42*r,a,{at:[e*r,i+(c+.06)*r,t*r],rot:[s,0,-o]}))}}}function Q_(e,t,n,r=[]){let i=new F;i.position.set(...t);for(let n of[...e,...r])n.translate(-t[0],-t[1],-t[2]);return i.add(ms(e,r,n)),i}export{ws as $,ul as A,Co as At,cc as B,Xi as Bt,Uc as C,Mo as Ct,ll as D,vo as Dt,uu as E,yo as Et,kc as F,ja as Ft,Zs as G,rc as H,X as Ht,Tc as I,va as It,Ks as J,Qs as K,Ac as L,xa as Lt,Yl as M,Fa as Mt,du as N,wa as Nt,Qc as O,To as Ot,Ec as P,Pa as Pt,xs as Q,wc as R,da as Rt,rl as S,No as St,ou as T,xo as Tt,Ys as U,ic as V,oa as Vt,Xs as W,ys as X,Ds as Y,Ss as Z,fu as _,Ro as _t,G_ as a,os as at,il as b,Lo as bt,Rf as c,ms as ct,kf as d,is as dt,Z as et,mf as f,rs as ft,ju as g,Fo as gt,Cd as h,ns as ht,Y_ as i,ds as it,el as j,Ma as jt,su as k,bo as kt,Mf as l,ls as lt,wd as m,Xo as mt,U_ as n,gs as nt,q_ as o,Q as ot,Xd as p,Uo as pt,Js as q,K_ as r,us as rt,J_ as s,ps as st,H_ as t,cs as tt,jf as u,as as ut,ol as v,Vo as vt,zc as w,ho as wt,Pc as x,ko as xt,cl as y,Bo as yt,oc as z,la as zt};