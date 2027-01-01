// Character card shading (lighting.md 9.2 / 9.5). Replaces the flat emissive "pasted-on" look: the card takes the
// scene light colour as a tint, keeps a bright floor where a cast shadow falls on it (charShade ~.86), and gets a soft
// side gradient toward the real sun (head ~charGrad, torso ~bodyGrad) with a lavender far side.
// Contract with WORLD: LFB (sun shadow visibility inside three's light loop) and CHAR (uniforms world.ts updates from
// LIGHTS every frame) come from shade.ts; the sun direction is three's own directional light 0.
// The drawing already carries a painted crescent (toon.ts shadedFill / gradFill), so the shader adds GRAD_K of the
// preset gradient, and the preset tint (measured on WHITE heads) is applied at TINT_K so peach skin stays clean
// (lighting.md 9.1 note: golden ~[1, .88, .76], day ~[1, .97, .96] for peach skin).
import * as THREE from "three";
import { LFB, CHAR, TONE, SAETZE, GEMEINSAM, satzVon, type LichtSatz } from "./shade";

export const GRAD_K = 5.5;   // head: preset charGrad x5.5, capped at .4 linear: ~14 % on screen after the grade /
                             // tone-map highlight roll-off (faces sit at ~.96 there; review round 2)
export const GRAD_KB = 1.6;  // torso: preset bodyGrad x1.6 -> ~10-15 % form shade on screen (review round 3)
export const TINT_K = 0.55;

// Card zones in UV (v = 1 at the top of the 600 x 1000 design card): adult chin at y ~420 -> v .58, head centre
// y ~309 -> v .69, head half height ~111 -> .11. Head half width ~118 units -> .2 of the card, torso ~89 -> .15.
const CARD = /* glsl */ `
vec3 tintK = mix( vec3( 1.0 ), uCharTint, uTintK );
tintK /= pow( max( dot( tintK, vec3( 0.2126, 0.7152, 0.0722 ) ), 0.2 ), uNorm );             // same face value day and golden
vec3 outgoingLight = diffuseColor.rgb * tintK;
#if NUM_DIR_LIGHTS > 0
{
  vec3 sunV = directionalLights[ 0 ].direction;                                          // view space, towards the sun
  vec3 upV = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
  float side = sign( sunV.x ) * smoothstep( 0.0, 0.35, abs( sunV.x ) );                     // saturates: even a near-frontal sun shades one side                                          // + = sun on screen right
  float head = smoothstep( 0.565, 0.6, vMapUv.y );                                        // head zone vs body
  float hw = mix( 0.15, 0.2, head );
  float uu = clamp( ( vMapUv.x - 0.5 ) / hw, -1.0, 1.0 ) * sign( dFdx( vMapUv.x ) + 1e-7 ); // -1..1 screen left..right
  float t = uu * side;                                                                     // +1 = edge facing the sun
  float g = mix( uBodyGrad * uGradKB, min( uGrad * uGradK, 0.4 ), head );
  float dark = smoothstep( -0.15, 0.9, -t );                                                 // far side
  vec3 sideK = mix( vec3( 1.0 ), uSideTint, dark * clamp( g / max( min( uGrad * uGradK, 0.4 ), 1e-3 ), 0.0, 1.5 ) * 0.5 );
  float top = 1.0 + 0.05 * clamp( ( vMapUv.y - 0.69 ) / 0.11, -1.0, 1.0 ) * clamp( dot( sunV, upV ) * 2.0, 0.0, 1.0 ) * head;
  float lift = 1.0 + 0.04 * smoothstep( 0.0, 0.9, t );
  outgoingLight *= mix( uCharShade, 1.0, sunVis ) * ( 1.0 - g * dark ) * sideK * top * lift * uGain;
  #ifdef USE_MAP
  {
    // INNER warm rim, golden only: the outermost ~2 px (at 1080 wide) of the HEAD skin / TORSO silhouette on the
    // sun-facing edge. No offset copy: we only test whether the next pixels toward the sun are outside the card.
    // Hats, legs, rifles and other thin parts are skipped (inner sample must be skin, or torso at least ~40 units thick).
    float warm = smoothstep( 0.2, 0.4, 1.0 - uCharTint.b );
    float sl = length( sunV.xy );
    vec2 d2 = sunV.xy / max( sl, 1e-4 );
    vec2 duv = 2.0 * uPx * ( d2.x * dFdx( vMapUv ) + d2.y * dFdy( vMapUv ) );
    float edge = step( texture2D( map, vMapUv + duv ).a, 0.5 );
    vec2 dirU = normalize( duv + vec2( 1e-9 ) );
    vec4 c1 = texture2D( map, vMapUv - dirU * vec2( 0.027, 0.016 ) );   // ~16 design units inward (past the ink line)
    vec4 c2 = texture2D( map, vMapUv - dirU * vec2( 0.067, 0.04 ) );    // ~40 units inward: thick parts only
    float skin = step( 0.5, c1.a ) * step( 0.3, c1.r ) * step( c1.b + 0.12, c1.r ) * step( c1.g, c1.r + 0.02 );
    float torso = step( 0.27, vMapUv.y ) * step( vMapUv.y, 0.57 ) * step( 0.5, c1.a ) * step( 0.5, c2.a ) * step( 0.04, max( c1.r, max( c1.g, c1.b ) ) );
    float rim = warm * smoothstep( 0.1, 0.4, sl ) * edge * max( skin * head, torso ) * mix( 0.6, 1.0, sunVis );
    outgoingLight += vec3( 0.95, 0.52, 0.16 ) * rim;
  }
  #endif
}
#endif
`;

const DECL = "#include <common>\nuniform vec3 uCharTint; uniform float uCharShade; uniform float uGrad; uniform float uBodyGrad; uniform vec3 uSideTint;"
  + " uniform float uGradK; uniform float uGradKB; uniform float uTintK; uniform float uNorm; uniform float uGain; uniform float uPx;";
/** card-only constants (not per light): gradient share, tint share, overall gain (calibrated: faces ~.93 V) */
export const CARD_K = { uGradK: { value: GRAD_K }, uGradKB: { value: GRAD_KB }, uTintK: { value: TINT_K }, uNorm: { value: 0.7 }, uGain: { value: 1.03 }, uPx: { value: 0.5 } }; // uPx = render height / 1920 (set per draw in cast.ts)

// Lampen auf Figuren, nur auf Zeichenflächen mit eigenem Licht. Bisher trafen Punktlichter Wände und Dinge, aber keine Karte. Die Seite zur
// Lampe wird hell und nimmt ihre Farbe an. Der hellste Kanal bleibt unter .98, sonst würden weiße Köpfe im Bloom ausfransen.
const LAMPEN = /* glsl */ `
#if NUM_POINT_LIGHTS > 0
{
  float lampHw = mix( 0.15, 0.2, smoothstep( 0.565, 0.6, vMapUv.y ) );
  float lampU = clamp( ( vMapUv.x - 0.5 ) / lampHw, -1.0, 1.0 ) * sign( dFdx( vMapUv.x ) + 1e-7 );
  vec3 lampSum = vec3( 0.0 );
  PointLight lampL;
  #pragma unroll_loop_start
  for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
    {
      lampL = pointLights[ i ];
      vec3 lampV = lampL.position - geometryPosition;
      float lampD = max( length( lampV ), 1e-3 );
      float lampS = 0.5 + 0.5 * lampU * lampV.x / lampD;
      lampSum += lampL.color * getDistanceAttenuation( lampD, lampL.distance, lampL.decay ) * ( 0.25 + 0.75 * lampS ) * ( 0.7 + 0.3 * lampV.z / lampD );
    }
  }
  #pragma unroll_loop_end
  float lampVor = max( outgoingLight.r, max( outgoingLight.g, outgoingLight.b ) );
  outgoingLight *= 1.0 + lampSum * uFigLampe;
  outgoingLight *= min( 1.0, max( lampVor, 0.98 ) / max( max( outgoingLight.r, max( outgoingLight.g, outgoingLight.b ) ), 1e-3 ) );
}
#endif
`;

/** eigener Lichtsatz für diesen Renderer; vor dem ersten Bild anmelden. Mehrmals aufrufen gibt denselben Satz. */
export const eigenesLicht = (renderer: object): LichtSatz => {
  const da = SAETZE.get(renderer);
  if (da) return da;
  if (GEMEINSAM.has(renderer)) throw new Error("eigenesLicht: Dieser Renderer hat schon mit dem gemeinsamen Licht gezeichnet, bitte vor dem ersten Bild anmelden");
  const kopie = <T extends Record<string, { value: number | THREE.Vector3 }>>(o: T) =>
    Object.fromEntries(Object.entries(o).map(([k, u]) => [k, { value: typeof u.value === "number" ? u.value : u.value.clone() }])) as T;
  const s: LichtSatz = { TONE: kopie(TONE), CHAR: kopie(CHAR), KARTE: { ...kopie(CARD_K), uFigLampe: { value: 0 } } };
  SAETZE.set(renderer, s);
  return s;
};

/** MeshLambertMaterial -> lit card: no emissive, scene tint, bright floor, side gradient toward the sun. */
export function cardShade(m: THREE.MeshLambertMaterial) {
  m.emissive.set(0x000000); m.emissiveIntensity = 0; m.emissiveMap = null;
  m.onBeforeCompile = (sh, renderer) => {
    const satz = satzVon(renderer);
    Object.assign(sh.uniforms, satz?.CHAR ?? CHAR, satz?.KARTE ?? CARD_K);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", satz ? DECL + " uniform float uFigLampe;" : DECL)
      .replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB)
      .replace("vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;", satz ? CARD + LAMPEN : CARD);
  };
  m.customProgramCacheKey = () => "card9";
  return m;
}

// Spielende Figuren (src/lib/spiel.ts) neigen sich: Kopf und Rumpf liegen nicht mehr fest in der Kartenmitte. Ihre Lage kommt je Karte mit.
const KOPFZONE = "( 1.0 - smoothstep( 0.92, 1.12, length( ( vMapUv - uKopf.xy ) / uKopf.zw ) ) )";
const zonen = (t: string, paare: [string, string][]) => paare.reduce((s, [a, b]) => { if (!s.includes(a)) throw new Error(`cardshade.ts: Stelle fehlt: ${a}`); return s.split(a).join(b); }, t);
const CARD_FIGUR = zonen(CARD, [["smoothstep( 0.565, 0.6, vMapUv.y )", KOPFZONE], ["( vMapUv.x - 0.5 ) / hw", "mix( ( vMapUv.x - uRumpf.x ) / uRumpf.z, ( vMapUv.x - uKopf.x ) / uKopf.z, head )"], ["( vMapUv.y - 0.69 ) / 0.11", "( vMapUv.y - uKopf.y ) / uKopf.w"]]);
const LAMPEN_FIGUR = zonen(LAMPEN, [["float lampHw = mix( 0.15, 0.2, smoothstep( 0.565, 0.6, vMapUv.y ) );", `float lampKopf = ${KOPFZONE};`], ["( vMapUv.x - 0.5 ) / lampHw", "mix( ( vMapUv.x - uRumpf.x ) / uRumpf.z, ( vMapUv.x - uKopf.x ) / uKopf.z, lampKopf )"]]);
// Fülllicht, Schleier und Lichtkante je Figur (src/lib/figurlicht.ts). Ohne "figuren": "C" sind alle Werte 0 und ändern nichts.
const FUELL = /* glsl */ `
if ( uFuell.w > 0.0 ) {
  float fuellU = mix( ( vMapUv.x - uRumpf.x ) / uRumpf.z, ( vMapUv.x - uKopf.x ) / uKopf.z, ${KOPFZONE} );
  float fuellHell = dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) );
  float fuellVor = max( outgoingLight.r, max( outgoingLight.g, outgoingLight.b ) );
  outgoingLight += diffuseColor.rgb * uFuell.rgb * ( 1.0 + 0.2 * uSchleier.w * clamp( fuellU, -1.0, 1.0 ) );
  outgoingLight += uSchleier.rgb * smoothstep( 0.01, 0.04, fuellHell ) * ( 1.0 - fuellHell );
  #ifdef USE_MAP
  {
    vec2 kd = uKante.xy * uKanteMass.xy;
    float innen = step( 0.5, texture2D( map, vMapUv + kd * uKanteMass.z ).a ), aussen = 1.0 - step( 0.5, texture2D( map, vMapUv + kd * uKanteMass.w ).a );
    outgoingLight += uKanteFarbe * innen * aussen * smoothstep( 0.008, 0.02, fuellHell ) * ( 0.35 + 0.65 * ( 1.0 - fuellHell ) );
  }
  #endif
  outgoingLight *= min( 1.0, max( fuellVor, 0.98 ) / max( max( outgoingLight.r, max( outgoingLight.g, outgoingLight.b ) ), 1e-3 ) );
}
`;
export type FigurZone = { uKopf: { value: THREE.Vector4 }; uRumpf: { value: THREE.Vector4 }; /** w = an */ uFuell: { value: THREE.Vector4 }; /** w = Lichtseite */ uSchleier: { value: THREE.Vector4 }; uKante: { value: THREE.Vector2 }; uKanteFarbe: { value: THREE.Vector3 }; /** Zeichenmaß in UV, innerer und äußerer Abstand vom Rand */ uKanteMass: { value: THREE.Vector4 } };
export function figurShade(m: THREE.MeshLambertMaterial, zone: FigurZone) {
  const vorher = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => { vorher(sh, r); if (!sh.fragmentShader.includes(CARD + LAMPEN)) throw new Error("Spielende Figuren brauchen einen Clip mit Look"); Object.assign(sh.uniforms, zone); // Lage und Zusatzlicht dieser Figur, das Grundlicht kommt weiter aus satzVon
    sh.fragmentShader = sh.fragmentShader.replace("uniform vec3 uCharTint;", "uniform vec3 uCharTint; uniform vec4 uKopf; uniform vec4 uRumpf; uniform vec4 uFuell; uniform vec4 uSchleier; uniform vec2 uKante; uniform vec3 uKanteFarbe; uniform vec4 uKanteMass;").split(CARD + LAMPEN).join(CARD_FIGUR + LAMPEN_FIGUR + FUELL); };
  m.customProgramCacheKey = () => "figur2";
  return m;
}

/** ground contact blob: multiplies what is already drawn (the ground); drawn after the ground and before the cards */
export const blobMaterial = (map: THREE.Texture) => new THREE.MeshBasicMaterial({
  map, transparent: false, depthWrite: false, fog: false, toneMapped: false,
  blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor,
  polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide,
});
