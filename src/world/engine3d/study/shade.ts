// Shading in linear colour. Work in world space so the light stays put when a board turns.
// Both looks keep the painted faces, the character recolouring and the scene's own day/night cues.
export const TOY_LIGHT = /* glsl */ `
varying vec3 vViewPosition;
uniform vec3 uKey;
uniform float uMoon;
struct ToonMaterial { vec3 diffuseColor; };

void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition,
  const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal,
  const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
  vec3 N = geometryNormal * mat3(viewMatrix);
  vec3 V = geometryViewDir * mat3(viewMatrix);
  vec3 P = cameraPosition + geometryPosition * mat3(viewMatrix);
  vec3 c = material.diffuseColor;
  float peak = max(max(c.r,c.g),c.b);
  float Y = dot(c,vec3(.24,.66,.10));
  float white = smoothstep(.48,.94,min(c.r,min(c.g,c.b)));
  float facing = saturate(dot(N,V));
  float key = dot(N,uKey);
  float top = N.y*.5+.5;
  float front = max(0.,N.z);
  float green = smoothstep(.01,.23,c.g - max(c.r,c.b));
  float moon = uMoon;

  // Leaf shadows head toward jade. The little sun-facing planes catch yellow light.
  float sun = smoothstep(-.08,.65,key) * (.57+.43*max(0.,key));
  float wrap = smoothstep(-.52,.95,key);
  vec3 shade = mix(vec3(.49,.44,.55),vec3(.53,.69,1.04),top);
  shade += vec3(.14,.14,.14)*front;
  c *= mix(vec3(1.),mix(vec3(.47,.88,1.),vec3(.91,.89,.66),sun),green);
  vec3 day = c * (shade*.78 + vec3(.77,.60,.32)*sun);
  day += vec3(.025,.015,.008) * sun * sqrt(peak);
  // Cool skylight and a peach softbox. Warm through the turn of the cheek, violet at its base.
  vec3 fill = mix(vec3(.31,.21,.57),vec3(.28,.40,1.29),top);
  float bounce = (.34+.66*top)*(.7+.3*facing);
  vec3 clay = c * (fill*bounce + vec3(1.16,.64,.405)*wrap);
  clay += (.012+.092*Y) * vec3(.62,.31,1.) * (1.-wrap);
  clay += c * vec3(.20,.035,.045) * (4.*wrap*(1.-wrap));
  clay += vec3(.018,.022,.052) * smoothstep(.12,.92,N.x) * (.55+.45*top);
  vec3 color = mix(day,clay,moon);

  // A small reflected window in lacquer, a wide diffused one on clay. No white wash over dark eyes.
  float halfLight = saturate(dot(N,normalize(V+uKey)));
  float catchLight = pow(halfLight,34.);
  float satin = pow(halfLight,7.);
  float curve = (1.-facing)*(1.-facing)*(1.-smoothstep(.65,.98,N.y));
  float back = max(0.,dot(N,vec3(.73,.47,-.50)));
  vec3 edge = mix(vec3(1.,.81,.47),vec3(1.,.47,.31),moon)*smoothstep(-.2,.75,key)
             + mix(vec3(.46,.81,1.),vec3(.43,.62,1.),moon)*back;
  float shine = .20+.80*smoothstep(.0,.18,peak);
  color += shine * mix(vec3(1.,.94,.76)*(.085*catchLight+.028*satin),
                       vec3(1.,.72,.66)*(.13*satin+.026*catchLight),moon);
  color += curve*edge*(.078+.31*sqrt(peak))*(1.+moon*.82);
  color += c*vec3(.17,.13,.10)*front*(1.-top);

  #if defined(BOARD)
    // Cool paper around the warm green hills. A splash of blue sky falls across the far end.
    color *= mix(vec3(.96,.98,1.),vec3(.80,.79,1.),moon);
    color *= 1.0 + .06*sin(P.x*1.1-P.z*.69);
    #if defined(USE_MAP)
      // The printed land needs richer ink than the tiny models on top of it.
      float paper = 1.-smoothstep(.25,1.2,P.y);
      color *= mix(vec3(1.),mix(vec3(.84,.82,.75),vec3(.43,.59,.81),moon),paper);
      color += paper*green*vec3(.008,.019,.033);
    #endif
  #elif defined(RICE)
    float grove = smoothstep(2.2,10.,-P.z);
    float cloud = sin(P.x*.86+P.z*.42) + .48*sin(P.z*1.78-P.x*.71);
    color *= 1. - (.11+.14*grove)*smoothstep(.0,1.2,cloud);
    color *= mix(vec3(1.),mix(vec3(.74,.81,.94),vec3(.38,.53,.95),moon),grove);
    color = mix(color,mix(vec3(.61,.80,1.),vec3(.24,.20,.65),moon),.17*grove);
    color *= mix(vec3(1.),vec3(.66,.73,1.),green*moon);
    color += vec3(.072,.048,.005)*green*sun*(1.-moon);
    // The last low light catches the grain before the ground below it.
    float gold = smoothstep(.08,.41,c.r-c.b)*smoothstep(.1,.47,c.g-c.b);
    color += gold*moon*vec3(.34,.14,.02)*smoothstep(.34,1.04,P.y);
  #elif defined(HALL)
    // Pools of ceiling light across the mats and a cool recess under the balcony.
    float pool = .5+.5*cos(.94*P.x+P.z*.52);
    float floorK = 1.-smoothstep(.02,.76,P.y);
    color *= 1.-floorK*(1.-pool)*.22;
    color += floorK*pool*mix(vec3(.12,.09,.035),vec3(.18,.04,.13),moon);
    color *= mix(vec3(1.),mix(vec3(.84,.89,1.),vec3(.66,.60,.92),moon),smoothstep(.35,4.3,-P.z));
    color += smoothstep(4.8,6.1,P.y)*white*vec3(.3,.19,.08);
    float recess = smoothstep(.1,3.7,-P.z);
    color *= mix(vec3(1.),vec3(.38,.47,.86),moon*recess);
    color *= mix(vec3(1.),vec3(.47,.51,.91),moon*floorK);
    color += vec3(.045,.12,.27)*moon*exp(-.23*dot(P.xy-vec2(1.,4.5),P.xy-vec2(1.,4.5)));
    color += vec3(.37,.13,.074)*moon*exp(-.65*abs(P.y-4.95))*smoothstep(4.,7.,-P.x);
    // Warm downlights over the shop signs, with a narrower pool on each door.
    float axis = (P.x+7.4)/3.4;
    float dx = (axis-clamp(floor(axis+.5),-2.,0.))*3.4;
    float shop = exp(-1.58*dx*dx)*smoothstep(2.25,2.85,-P.z)*moon;
    color += shop*(c+.02)*vec3(.70,.46,.29)*exp(-3.4*abs(P.y-3.95))*smoothstep(.25,.83,Y);
    color += shop*color*vec3(.83,1.33,.63)*(1.-smoothstep(1.7,2.55,P.y));
  #elif defined(BARBER)
    // The mirror reflects the window. Its bulbs light the frame and the wall around it.
    float wall = smoothstep(1.27,1.44,-P.z);
    float glass = wall * step(abs(P.x),.853)*step(abs(P.y-1.9),.951);
    float streak = P.x*.87-P.y*.45;
    float shineBand = smoothstep(.32,.37,fract(streak*.88))*(1.-smoothstep(.41,.68,fract(streak*.88)));
    vec3 mirror = mix(vec3(.085,.34,.60),vec3(.57,.76,.87),smoothstep(.7,3.4,P.y));
    mirror = mix(mirror,mix(vec3(.065,.08,.38),vec3(.52,.31,.63),smoothstep(.45,3.1,P.y)),moon);
    color *= mix(vec3(1.),mix(vec3(.81,.92,.98),vec3(.30,.39,.74),moon),wall);
    color = mix(color,mirror+.08*shineBand,glass*.83);
    vec2 bulb = vec2(abs(P.x)-.96, P.y-1.15-.5*clamp(floor((P.y-1.15)*2.+.5),0.,3.));
    vec2 row = vec2(P.x-.375*clamp(floor(P.x/.375+.5),-2.,2.),P.y-2.96);
    float r2 = min(dot(bulb,bulb),dot(row,row));
    float glow = (exp(-r2*99.) + .62*exp(-r2*500.))*smoothstep(1.16,1.38,-P.z);
    color += vec3(1.,.55,.21)*glow*(.52+1.12*moon);
    vec2 corner = max(vec2(0.), vec2(abs(P.x)-.96,abs(P.y-2.05)-.91));
    float rimLight = min(abs(abs(P.x)-.96),abs(P.y-2.96));
    color += vec3(.38,.16,.05)*moon*exp(-7.*(dot(corner,corner)+rimLight*rimLight))*wall;
    color += vec3(.87,.32,.085)*moon*curve*smoothstep(.35,1.3,1.-abs(P.x));
    color *= 1.-.23*wall*smoothstep(1.15,2.55,abs(P.x));
    color += vec3(.085,.069,.05)*smoothstep(.45,.55,fract((P.x+P.y*.47)*.65))*wall*(1.-glass)*(1.-moon);
  #elif defined(FARM)
    vec3 lamp = vec3(-.42,2.48,.30)-P;
    float bulb = 1./(.45+dot(lamp,lamp));
    vec3 door = vec3(2.,1.45,-.48)-P;
    float warm = 1./(.41+dot(door,door));
    float wall = 1.-smoothstep(-.45,.2,P.z);
    color *= 1.-wall*vec3(.43,.39,.18);
    color *= mix(vec3(1.),vec3(.45,.52,.86),moon*max(wall,1.-smoothstep(.01,.54,P.y)));
    color *= 1.-.24*smoothstep(1.45,3.05,abs(P.x));
    color += (c+.06)*vec3(1.,.49,.13)*bulb*(.38+.60*max(0.,dot(N,normalize(lamp))))*(.88+.85*moon);
    color += (c+.07)*vec3(1.,.62,.24)*warm*(.14+1.2*max(0.,dot(N,normalize(door))));
    color += (.28+.29*moon)*curve*warm*vec3(1.,.50,.16);
    // Light spilling in at the doorway and between the boards.
    float beam = P.x+.43*(P.z+.45);
    float strip = 1.-smoothstep(.25,.55,abs(beam-2.));
    color += vec3(.24,.13,.043)*strip*(1.-smoothstep(.0,.65,P.y));
  #elif defined(HOME)
    float floorK = 1.-smoothstep(3.0,3.85,P.y);
    float stripe = sin(P.x*2.7+P.z*.68-P.y*1.5);
    float windowLight = smoothstep(-.15,.54,stripe)*smoothstep(.12,1.9,P.x);
    color *= 1.-.13*(1.-windowLight);
    color += vec3(.13,.094,.065)*windowLight*(1.-moon)*smoothstep(8.,10.,vViewPosition.z);
    color *= mix(vec3(1.),vec3(.43,.48,.87),moon*max(floorK,smoothstep(8.35,10.25,vViewPosition.z)));
  #elif defined(BAY)
    float karst = smoothstep(2.5,11.,P.y)*(1.-smoothstep(65.,95.,P.y));
    color *= mix(vec3(1.),vec3(.50,.63,.75),karst*(1.-green));
    color += green*vec3(.055,.10,.015)*sun;
    color = mix(color,mix(vec3(.27,.63,.81),vec3(.64,.31,.58),moon),smoothstep(41.,225.,vViewPosition.z)*.48);
    color *= 1.-.2*(1.-smoothstep(0.,7.,P.y))*smoothstep(20.,54.,vViewPosition.z);
  #endif

  // Preserve the scene's own changing light (the farm interior, the ride home at sunset).
  vec3 light = directLight.color * (.63662);
  color *= mix(vec3(1.),light,.38);
  // Soft shoulder on pale colours. Keep cream and white detail even in direct sun.
  vec3 bright = max(color-.70,vec3(0.));
  color = min(color,vec3(.70)) + bright/(1.+2.6*bright);
  reflectedLight.directDiffuse += color;
}
#define RE_Direct RE_Direct_Toon
`
