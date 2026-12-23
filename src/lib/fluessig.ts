// Flüssigkeit als Zeichnung: Tropfen und Stränge verschmelzen zu einer Form mit einem gemeinsamen Umriss (weiche Vereinigung von
// Kapseln im Shader). Was wann wo ist, sagt der Aufrufer je Bild. Dadurch reißt der Strahl, läuft und tropft, statt starr zu sein.
import * as THREE from "three";
import { NOINK } from "../videos/pigeon/ink";
import { untone } from "../videos/pigeon/shade";

/** Strang von (x1, y1) nach (x2, y2) mit den Radien r1 und r2, in Metern auf der Fläche. Ein Tropfen hat beide Enden gleich. */
export type Strang = [x1: number, y1: number, r1: number, x2: number, y2: number, r2: number];
export const tropfen = (x: number, y: number, r: number): Strang => [x, y, r, x, y, r];
const MAX = 72;

export class Fluessigkeit extends THREE.Mesh {
  private A = Array.from({ length: MAX }, () => new THREE.Vector3()); private B = Array.from({ length: MAX }, () => new THREE.Vector3());
  private n = { value: 0 };
  constructor(breite: number, hoehe: number, o: { rand?: number; weich?: number; liegt?: boolean } = {}) {
    const m = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: !o.liegt, side: THREE.DoubleSide, polygonOffset: !!o.liegt, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    const U = { uA: { value: this0(MAX) }, uB: { value: this0(MAX) }, uN: { value: 0 }, uRand: { value: o.rand ?? 0.0055 }, uK: { value: o.weich ?? 0.008 }, uFarbe: { value: untone("#5f3015") }, uHell: { value: untone("#9a5a2c") }, uTusche: { value: untone("#241726") } };
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vOrt;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvOrt = position.xy;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
        varying vec2 vOrt; uniform vec3 uA[${MAX}]; uniform vec3 uB[${MAX}]; uniform int uN; uniform float uRand; uniform float uK; uniform vec3 uFarbe; uniform vec3 uHell; uniform vec3 uTusche;
        float abstand( vec2 p ) { float s = 0.0; for ( int i = 0; i < ${MAX}; i ++ ) { if ( i >= uN ) break; vec2 a = uA[i].xy, ab = uB[i].xy - a; float t = clamp( dot( p - a, ab ) / max( dot( ab, ab ), 1e-8 ), 0.0, 1.0 ); s += exp( - ( length( p - a - ab * t ) - mix( uA[i].z, uB[i].z, t ) ) / uK ); } return s > 0.0 ? - uK * log( s ) : 1.0; }`)
        .replace("#include <color_fragment>", `#include <color_fragment>
        float d0 = abstand( vOrt ), aa = max( fwidth( d0 ), 1e-5 ); float deckung = 1.0 - smoothstep( uRand - aa, uRand + aa, d0 ); if ( deckung < 0.02 ) discard;
        float glanz = smoothstep( - 0.004 - aa, - 0.004 + aa, abstand( vOrt + vec2( - 0.007, 0.009 ) ) ) * ( 1.0 - smoothstep( - 0.005 - aa, - 0.005 + aa, d0 ) );
        diffuseColor = vec4( mix( mix( uFarbe, uHell, glanz ), uTusche, smoothstep( - aa, aa, d0 ) ), deckung );`);
    };
    m.customProgramCacheKey = () => "fluessig1";
    super(new THREE.PlaneGeometry(breite, hoehe), m);
    U.uA.value = this.A; U.uB.value = this.B; U.uN = this.n;
    this.layers.set(NOINK); this.frustumCulled = false; this.renderOrder = o.liegt ? 0 : 2;
  }
  zeige(s: Strang[]) {
    if (s.length > MAX) throw new Error(`Flüssigkeit: ${s.length} Stränge, höchstens ${MAX}`);
    s.forEach(([a, b, c, d, e, f], i) => { this.A[i].set(a, b, c); this.B[i].set(d, e, f); }); this.n.value = s.length; this.visible = s.length > 0;
  }
}
const this0 = (n: number) => Array.from({ length: n }, () => new THREE.Vector3());
