// Eckenschatten der Welt (nur Clips mit Look): Wo Flächen und Dinge sich berühren, kommt weniger Licht hin.
// Rechnet mit dem, was der Tuschepass ohnehin zeichnet: Tiefe und Richtung der Welt OHNE Figuren. Deshalb kann um eine Figurenkarte
// kein dunkler Rand entstehen, das war das Risiko von N8AO. Das Muster hängt nur am Bildpunkt, nie an der Uhr: jedes Bild gleich.
import * as THREE from "three";
import { Pass } from "postprocessing";
import type { InkPass } from "../videos/pigeon/ink";

const VERT = /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }`;
const TIEFE = /* glsl */ `
#include <packing>
uniform sampler2D tTiefe; uniform sampler2D tRichtung; uniform vec2 texel; uniform float cNah; uniform float cFern;
varying vec2 vUv;
float weg( sampler2D t, vec2 uv ) { return - perspectiveDepthToViewZ( textureLod( t, uv, 0.0 ).x, cNah, cFern ); }`;
/** Zwei Spiralen: weit (Ecken, Möbel) und eng (dünne Beine, Dosen). Je Bildpunkt gedreht in einem 4 x 4 Muster, das der zweite Schritt wieder ausmittelt */
const RECHNE = TIEFE + /* glsl */ `
uniform float p00; uniform float p11; uniform float radius;
#define N 24
vec3 ort( vec2 uv, float d ) { vec2 n = uv * 2.0 - 1.0; return vec3( n.x * d / p00, n.y * d / p11, - d ); }
float verdeckt( vec3 P, vec3 n, float z, float R, float muster ) {
  float h = min( R * p11 * 0.5 / z, 0.14 ), summe = 0.0; // Anteil der Bildhöhe
  for ( int i = 0; i < N; i ++ ) {
    float u = ( float( i ) + muster ) / float( N ), w = 6.2831853 * ( u * 7.0 + muster );
    vec2 q = vUv + vec2( cos( w ) * texel.x, sin( w ) * texel.y ) * ( h * mix( 0.06, 1.0, u ) / texel.y );
    if ( q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0 ) continue;
    vec3 v = ort( q, weg( tTiefe, q ) ) - P; float l2 = dot( v, v );
    summe += max( 0.0, ( dot( v, n ) - 0.02 * R - 0.002 * z ) / sqrt( l2 + 1e-5 ) ) * max( 0.0, 1.0 - l2 / ( R * R ) );
  }
  return clamp( 4.5 * summe / float( N ), 0.0, 1.0 );
}
void main() {
  vec4 r = textureLod( tRichtung, vUv, 0.0 );
  float z = weg( tTiefe, vUv ), fern = 1.0 - smoothstep( 14.0, 28.0, z );
  if ( r.a < 0.5 || fern <= 0.0 ) { gl_FragColor = vec4( 0.0 ); return; }
  vec3 P = ort( vUv, z ), n = normalize( r.xyz );
  vec2 f = mod( floor( gl_FragCoord.xy ), 4.0 ); float muster = ( f.x * 4.0 + mod( f.y + 2.0 * mod( f.x, 2.0 ), 4.0 ) ) / 16.0;
  float weit = verdeckt( P, n, z, radius, muster ), eng = verdeckt( P, n, z, radius * 0.25, muster );
  gl_FragColor = vec4( ( 1.0 - ( 1.0 - weit ) * ( 1.0 - 0.8 * eng ) ) * fern, 0.0, 0.0, 1.0 );
}`;
const MISCHE = TIEFE + /* glsl */ `
uniform sampler2D tBild; uniform sampler2D tEcken; uniform sampler2D tHaupt; uniform float mitHaupt; uniform float staerke; uniform vec3 farbe;
void main() {
  vec4 c = textureLod( tBild, vUv, 0.0 ); gl_FragColor = c;
  if ( textureLod( tRichtung, vUv, 0.0 ).a < 0.5 ) return;
  float z = weg( tTiefe, vUv );
  if ( mitHaupt > 0.5 && weg( tHaupt, vUv ) < z * 0.985 - 0.03 ) return; // Figur oder Karte davor: bleibt, wie sie ist
  float s = 0.0, g = 0.0;
  for ( int y = -3; y < 4; y ++ ) for ( int x = -3; x < 4; x ++ ) { vec2 q = vUv + vec2( float( x ), float( y ) ) * texel; float k = ( 4.0 - abs( float( x ) ) ) * ( 4.0 - abs( float( y ) ) ) * max( 0.0, 1.0 - abs( weg( tTiefe, q ) - z ) / ( 0.03 * z ) ) + 1e-4; s += textureLod( tEcken, q, 0.0 ).r * k; g += k; }
  gl_FragColor = vec4( c.rgb * mix( vec3( 1.0 ), farbe, smoothstep( 0.03, 0.8, s / g ) * staerke ), c.a );
}`;
const KOPIE = /* glsl */ `uniform sampler2D tBild; varying vec2 vUv; void main() { gl_FragColor = texture2D( tBild, vUv ); }`;

export class EckenPass extends Pass {
  private a = new THREE.WebGLRenderTarget(1, 1, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
  private b = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
  private szene2 = new THREE.Scene();
  private kam2 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private flaeche: THREE.Mesh;
  private rechne: THREE.ShaderMaterial; private mische: THREE.ShaderMaterial; private kopie: THREE.ShaderMaterial;
  constructor(private ink: InkPass, private kam: THREE.PerspectiveCamera) {
    super("EckenPass");
    this.needsSwap = false; this.needsDepthTexture = true; // schreibt wie der Tuschepass in denselben Puffer zurück
    const texel = { value: new THREE.Vector2(1, 1) }, nah = { value: 0.2 }, fern = { value: 1500 }, W = ink.welt, welt = { tTiefe: { value: W.tiefe }, tRichtung: { value: W.richtung }, texel, cNah: nah, cFern: fern };
    const m = (fragmentShader: string, uniforms: Record<string, THREE.IUniform>) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false });
    this.rechne = m(RECHNE, { ...welt, p00: { value: 1 }, p11: { value: 1 }, radius: { value: 0.4 } });
    this.mische = m(MISCHE, { ...welt, tBild: { value: null }, tEcken: { value: this.a.texture }, tHaupt: { value: null }, mitHaupt: { value: 0 }, staerke: { value: 0 }, farbe: { value: new THREE.Vector3(1, 1, 1) } });
    this.kopie = m(KOPIE, { tBild: { value: this.b.texture } });
    this.flaeche = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.rechne); this.flaeche.frustumCulled = false; this.szene2.add(this.flaeche);
  }
  /** staerke 0 = aus, der Schritt entfällt dann ganz. farbe = was in der tiefsten Ecke vom Licht bleibt, je Kanal */
  setze(staerke: number, farbe: [number, number, number], radius = 0.4) { this.mische.uniforms.staerke.value = staerke; (this.mische.uniforms.farbe.value as THREE.Vector3).set(...farbe); this.rechne.uniforms.radius.value = radius; this.enabled = staerke > 0; }
  override setDepthTexture(t: THREE.Texture) { this.mische.uniforms.tHaupt.value = t ?? null; this.mische.uniforms.mitHaupt.value = t ? 1 : 0; }
  override setSize(w: number, h: number) { this.a.setSize(w, h); this.b.setSize(w, h); (this.rechne.uniforms.texel.value as THREE.Vector2).set(1 / w, 1 / h); }
  override render(r: THREE.WebGLRenderer, bild: THREE.WebGLRenderTarget) {
    const e = this.kam.projectionMatrix.elements, u = this.rechne.uniforms, auto = r.autoClear;
    u.p00.value = e[0]; u.p11.value = e[5]; u.cNah.value = this.kam.near; u.cFern.value = this.kam.far; this.mische.uniforms.tBild.value = bild.texture; r.autoClear = false;
    for (const [mat, ziel] of [[this.rechne, this.a], [this.mische, this.b], [this.kopie, this.renderToScreen ? null : bild]] as const) { this.flaeche.material = mat; r.setRenderTarget(ziel); r.render(this.szene2, this.kam2); }
    r.autoClear = auto;
  }
  override dispose() { for (const x of [this.a, this.b, this.rechne, this.mische, this.kopie, this.flaeche.geometry]) x.dispose(); }
}
