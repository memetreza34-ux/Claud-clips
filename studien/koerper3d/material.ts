// Zeichentrick-Licht für den räumlichen Körper. Kein Glanz, keine Spiegelung: Fläche in zwei weichen Stufen, farbiger Schatten, Umgebungslicht wie bei den Karten.
// Gleiche Lichtwerte wie Variante E (CHAR und KARTE aus shade.ts, Fülllicht aus figurlicht.ts), damit keine Seite heller oder wärmer beleuchtet wird.
import * as THREE from "three";
import { CARD_K } from "../../src/videos/pigeon/cardshade";
import { CHAR, LFB, satzVon } from "../../src/videos/pigeon/shade";
import { NOINK } from "../../src/videos/pigeon/ink";
import { INK } from "../../src/videos/pigeon/toon";
import type { Figurlicht } from "../../src/lib/figurlicht";
import type { V3 } from "../../src/lib/room";

/** Ton im Licht und im eigenen Schatten, Ton unter einem Schlagschatten, Stufe: [Anfang, Ende, Anteil des breiten Verlaufs] */
export type Ton = { hell: V3; dunkel: V3; wurf: V3; stufe: V3 };
export const TOENE = {
  haut: { hell: [1, 1, 1], dunkel: [0.88, 0.8, 0.84], wurf: [0.64, 0.51, 0.66], stufe: [-0.3, 0.12, 0.35] },
  stoff: { hell: [1.06, 1.04, 1], dunkel: [0.56, 0.47, 0.64], wurf: [0.66, 0.56, 0.74], stufe: [-0.2, 0.3, 0.55] },
  haar: { hell: [1.08, 1.05, 1], dunkel: [0.62, 0.56, 0.72], wurf: [0.74, 0.68, 0.82], stufe: [-0.1, 0.3, 0.4] },
  glied: { hell: [1, 1, 1], dunkel: [1, 1, 1], wurf: [1, 1, 1], stufe: [0, 1, 0] },
} satisfies Record<string, Ton>;
export type Zusatz = { uFuell: { value: THREE.Vector4 }; uSeite: { value: number } };
export const zusatz = (): Zusatz => ({ uFuell: { value: new THREE.Vector4() }, uSeite: { value: 0 } });
export const setzeZusatz = (z: Zusatz, F?: Figurlicht) => { if (F) { z.uFuell.value.set(...F.fuell, 1); z.uSeite.value = F.seite; } else z.uFuell.value.set(0, 0, 0, 0); };

const LICHT = /* glsl */ `
vec3 tintK = mix( vec3( 1.0 ), uCharTint, uTintK );
tintK /= pow( max( dot( tintK, vec3( 0.2126, 0.7152, 0.0722 ) ), 0.2 ), uNorm );
vec3 outgoingLight = diffuseColor.rgb * tintK * uGain;
#if NUM_DIR_LIGHTS > 0
{
  float nl = dot( geometryNormal, directionalLights[ 0 ].direction );
  float nah = mix( smoothstep( uStufe.x, uStufe.y, nl ), smoothstep( -0.85, 0.95, nl ), uStufe.z );
  vec3 obenV = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
  vec3 form = mix( uDunkel, uHell, nah ) * mix( 0.94, 1.03, 0.5 + 0.5 * dot( geometryNormal, obenV ) );
  form *= mix( vec3( 1.0 ), uWurf, ( 1.0 - sunVis ) * smoothstep( 0.02, 0.3, nl ) );
  outgoingLight *= form * vAo;
  float vorher = max( outgoingLight.r, max( outgoingLight.g, outgoingLight.b ) );
  outgoingLight += diffuseColor.rgb * uFuell.rgb * form * vAo * ( 1.0 + 0.2 * uSeite * geometryNormal.x );
  outgoingLight *= min( 1.0, max( vorher, 0.98 ) / max( max( outgoingLight.r, max( outgoingLight.g, outgoingLight.b ) ), 1e-3 ) );
}
#endif
`;
const ersetze = (t: string, a: string, b: string) => { if (!t.includes(a)) throw new Error(`material.ts: Stelle fehlt in three: ${a}`); return t.replace(a, b); };
export const figurMaterial = (farbe: string, T: Ton, z: Zusatz, map: THREE.Texture | null = null) => {
  const m = new THREE.MeshLambertMaterial({ color: map ? "#ffffff" : farbe, map, side: THREE.FrontSide });
  m.userData.ton = T;
  m.onBeforeCompile = (sh, renderer) => {
    const satz = satzVon(renderer);
    Object.assign(sh.uniforms, satz?.CHAR ?? CHAR, satz?.KARTE ?? CARD_K, z, { uHell: { value: new THREE.Vector3(...T.hell) }, uDunkel: { value: new THREE.Vector3(...T.dunkel) }, uWurf: { value: new THREE.Vector3(...T.wurf) }, uStufe: { value: new THREE.Vector3(...T.stufe) } });
    sh.vertexShader = ersetze(ersetze(sh.vertexShader, "#include <common>", "#include <common>\nattribute float aAo; varying float vAo;"), "#include <begin_vertex>", "#include <begin_vertex>\nvAo = aAo;");
    let f = ersetze(sh.fragmentShader, "#include <common>", "#include <common>\nvarying float vAo; uniform vec3 uCharTint; uniform float uTintK; uniform float uNorm; uniform float uGain; uniform vec4 uFuell; uniform float uSeite; uniform vec3 uHell; uniform vec3 uDunkel; uniform vec3 uWurf; uniform vec3 uStufe;");
    f = ersetze(f, "#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB);
    sh.fragmentShader = ersetze(f, "vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;", LICHT);
  };
  m.customProgramCacheKey = () => "koerper3d-1";
  return m;
};

/** Kontur: umgestülpte Hülle, am Bildschirm gleich stark, auf der Schattenseite dicker. Gerechnet in Bildpunkten, deshalb aus jeder Entfernung gleich */
export type Kontur = { uBild: { value: THREE.Vector2 }; uBreit: { value: number }; uDick: { value: THREE.Vector2 }; uTinte: { value: THREE.Color } };
export const kontur = (): Kontur => ({ uBild: { value: new THREE.Vector2(1080, 1920) }, uBreit: { value: 5 }, uDick: { value: new THREE.Vector2(0.7, -0.7) }, uTinte: { value: new THREE.Color(INK) } });
/** So weit liegt die Hülle hinter der Fläche (m): In Falten und zwischen Locken bleibt sie verborgen, nur echte Umrisse zeichnen */
export const HINTEN = 0.011;
export const konturMaterial = (k: Kontur, mal = 1, haar = false) => new THREE.ShaderMaterial({ uniforms: { ...k, uMal: { value: mal }, uRand: { value: haar ? 1 : 0 } }, side: THREE.BackSide, fog: false,
  vertexShader: /* glsl */ `uniform vec2 uBild; uniform float uBreit; uniform vec2 uDick; uniform float uMal; uniform float uRand;
void main() {
  vec3 n = normalize( normalMatrix * normal );
  vec4 mv = modelViewMatrix * vec4( position, 1.0 );
  gl_Position = projectionMatrix * mv;
  vec4 h = projectionMatrix * ( mv + vec4( 0.0, 0.0, -${HINTEN}, 0.0 ) );
  gl_Position.z = h.z / h.w * gl_Position.w;
  vec2 d = n.xy / max( length( n.xy ), 1e-4 );
  float w = uBreit * uMal * ( 1.0 + 0.38 * dot( d, uDick ) ) * smoothstep( 0.0, 0.25, length( n.xy ) ) * ( 1.0 - uRand * smoothstep( 0.8, 0.97, uv.y ) );
  gl_Position.xy += d * w * 2.0 / uBild * gl_Position.w;
}`,
  fragmentShader: "uniform vec3 uTinte; void main() { gl_FragColor = vec4( uTinte, 1.0 ); }" });
/** Breite in Bildpunkten bei 1080 x 1920: wie die gezeichnete Kontur von E in dieser Entfernung, aber nie dünner als 3 und nie dicker als 16 */
export const konturBreite = (pxJeMass: number) => Math.max(3, Math.min(16, 11 * pxJeMass));
export const EBENE = NOINK;
