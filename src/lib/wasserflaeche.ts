// Zeichnet das Wasser aus wasser.ts: Höhen auf dem Prozessor ins Netz, Farben im Shader. Gezeichnet statt fotorealistisch: Verlauf von
// flach nach tief, Himmel und Uferlinie als weiche Spiegelung, Glanzstriche, Schaumlinien mit klarem Rand. Keine Fremdbibliothek.
// Die bekannten Bausteine (Farbe nach Tiefe, Fresnel, Schaum an der Tiefenlinie) sind selbst geschrieben, kein Code übernommen.
import * as THREE from "three";
import { NOINK } from "../videos/pigeon/ink";
import { LFB, untone } from "../videos/pigeon/shade";
import { Lage, Stand, Wasser, Spritzer, spritzer, stand } from "./wasser";

export type WasserFarben = { flach: string; mitte: string; tief: string; hell: string; dunkel: string; schaum: string; schaumSchatten: string; glanz: string; /** Himmel in der Spiegelung: am Horizont, darüber */ himmel: [string, string]; /** Wasser im Schatten, Faktor */ schatten: [number, number, number] };
export const WASSER_FARBEN: Record<"day" | "warm" | "golden" | "night", WasserFarben> = {
  day: { flach: "#7fe3cd", mitte: "#22b3c4", tief: "#0b6f9e", hell: "#62d6dc", dunkel: "#07568a", schaum: "#e6f4f1", schaumSchatten: "#0d7ea6", glanz: "#f4fbff", himmel: ["#bfe0f4", "#5fa6e6"], schatten: [0.5, 0.58, 0.74] },
  warm: { flach: "#8fe0c0", mitte: "#2fb0b8", tief: "#14688f", hell: "#7fdcd2", dunkel: "#0d4f7c", schaum: "#f3efe4", schaumSchatten: "#1b7a96", glanz: "#fff3d6", himmel: ["#d6e4ea", "#74abdc"], schatten: [0.5, 0.55, 0.74] },
  golden: { flach: "#e0b08c", mitte: "#4f7ea6", tief: "#243f78", hell: "#e8a888", dunkel: "#1a2c5c", schaum: "#fff0dc", schaumSchatten: "#35508a", glanz: "#ffe2b0", himmel: ["#ffc78a", "#c08496"], schatten: [0.45, 0.46, 0.7] },
  night: { flach: "#2f7f9c", mitte: "#1b4f80", tief: "#0c2650", hell: "#3f8fb8", dunkel: "#081a3c", schaum: "#c4dcf2", schaumSchatten: "#123a68", glanz: "#eaf2ff", himmel: ["#3a5c98", "#16264f"], schatten: [0.45, 0.5, 0.7] },
};
/** alles, was nur das Aussehen betrifft. Jeder Wert für sich, 0 schaltet aus, 1 = normal */
export type Zeichnung = { farben: Partial<WasserFarben>; /** Meter Tiefe, ab denen mitte und tief voll sind */ stufen: [number, number]; spiegelung: number; /** Lichter auf den Wellen */ licht: number;
  glanz: number; /** woher der Glanz kommt; ohne Angabe die Sonne. Darf als Zeichnung abweichen */ glanzRichtung?: [number, number, number];
  schaumUfer: number; schaumKamm: number; schaumWirbel: number; schaumRand: number; /** dunkle und helle Strömungsbänder */ straehnen: number; /** kleine Kräusel */ kraeusel: number };
const NORMAL: Zeichnung = { farben: {}, stufen: [1.1, 3], spiegelung: 1, licht: 1, glanz: 1, schaumUfer: 1, schaumKamm: 0, schaumWirbel: 1, schaumRand: 1, straehnen: 1, kraeusel: 1 };
/** Uferlinie für die Spiegelung: Ellipse, auf der das Ufer steht, und je Winkel Höhe und Farbe dessen, was dort wächst (0..2π, atan2(z, x) in Ellipsenmaß) */
export type Uferbild = { x: number; z: number; rx: number; rz: number; linie: { h: number; farbe: string }[] };
/** Rumpf, Pfahl oder Steg im Wasser, bekommt einen Schaumrand */
export type Koerper = { x: number; z: number; laenge: number; breite: number; dreh: number; /** Meter */ schaum?: number };
const MAXW = 3, MAXK = 12;

/** Gitterlinien: fein um `mitte`, nach außen gröber */
export const linien = (von: number, bis: number, mitte: number, fein: number, wachs: number): number[] => {
  const m = Math.min(bis, Math.max(von, mitte)), l = [m];
  for (let x = m; x < bis;) { x = Math.min(bis, x + fein * (1 + Math.abs(x - m) * wachs)); l.push(x); }
  for (let x = m; x > von;) { x = Math.max(von, x - fein * (1 + Math.abs(x - m) * wachs)); l.unshift(x); }
  return l;
};
/** Netz über diesen Linien, y = 0, Flächen nach oben */
export const netz = (X: number[], Z: number[]) => {
  const g = new THREE.BufferGeometry(), n = X.length, p = new Float32Array(n * Z.length * 3), nn = new Float32Array(p.length), idx: number[] = [];
  Z.forEach((z, j) => X.forEach((x, i) => { const k = (j * n + i) * 3; p[k] = x; p[k + 2] = z; nn[k + 1] = 1; if (i && j) { const d = j * n + i; idx.push(d - n - 1, d - 1, d, d - n - 1, d, d - n); } }));
  g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nn, 3)); g.setIndex(idx);
  return g;
};

const DECL = /* glsl */ `#include <common>
varying vec3 vWP; varying vec3 vWN; varying float vTiefe; varying float vKamm;
uniform vec3 wFlach, wMitte, wTief, wHell, wDunkel, wSchaum, wSchaumS, wGlanz, wHim0, wHim1, wSchatten, wSonne, wGlanzR;
uniform vec2 wStufen, wVersatz, wWind; uniform vec4 wK1, wK2; uniform float wZeit, wKraeusel, wPx;
uniform vec4 wW[${MAXW}]; uniform vec4 wWp[${MAXW}]; uniform int wWn;
uniform vec4 wKoe[${MAXK}]; uniform vec3 wKoeD[${MAXK}]; uniform int wKn;
uniform vec4 wUfer; uniform float wUferAn; uniform sampler2D wUferT;
float wz( ivec3 p ) { uvec3 q = uvec3( p ) * uvec3( 1597334673u, 3812015801u, 2798796415u ); uint n = ( q.x ^ q.y ^ q.z ) * 1597334673u; n ^= n >> 15; n *= 2246822519u; return float( n >> 8 ) / 16777216.0; }
int wm( int a, int per ) { return per > 0 ? ( ( a % per ) + per ) % per : a; }
// glattes Rauschen 0..1; per > 0: in x wiederholt es sich nach per Zellen (für Winkel)
float wr( vec3 p, int per ) {
  ivec3 i = ivec3( floor( p ) ); vec3 f = fract( p ); f = f * f * f * ( f * ( f * 6.0 - 15.0 ) + 10.0 ); int a = wm( i.x, per ), b = wm( i.x + 1, per );
  vec4 u = vec4( wz( ivec3( a, i.y, i.z ) ), wz( ivec3( b, i.y, i.z ) ), wz( ivec3( a, i.y + 1, i.z ) ), wz( ivec3( b, i.y + 1, i.z ) ) );
  vec4 o = vec4( wz( ivec3( a, i.y, i.z + 1 ) ), wz( ivec3( b, i.y, i.z + 1 ) ), wz( ivec3( a, i.y + 1, i.z + 1 ) ), wz( ivec3( b, i.y + 1, i.z + 1 ) ) );
  vec4 m = mix( u, o, f.z ); return mix( mix( m.x, m.y, f.x ), mix( m.z, m.w, f.x ), f.y );
}
float kante( float w, float x ) { float a = max( fwidth( x ), 1e-4 ); return 1.0 - smoothstep( w - a, w + a, x ); } // 1, wo x kleiner als w
// Linie dort, wo x durch 0 geht, in Bildpunkten bei 1920 Höhe. Überall gleich dick wie mit dem Stift, auch wo x flach verläuft
float stift( float px, float x, float steig ) { float d = abs( x ) / max( steig, 1e-5 ), h = 0.5 * px * wPx; return 1.0 - smoothstep( h - 0.5, h + 0.7, d ); }
float strich( float px, float x ) { return stift( px, x, fwidth( x ) ); }
// viele Linien, eine je ganze Zahl. Steigung vor dem Falten messen, sonst zeichnet der Sprung von fract() gepunktete Fehllinien
float linien( float px, float x, float steig ) { return stift( px, fract( x + 0.5 ) - 0.5, steig ); }
float kr( vec2 p ) { return wr( vec3( p, wZeit * 0.55 ), 0 ) + 0.45 * wr( vec3( p * 2.3 + 7.1, wZeit * 0.9 ), 0 ); }`;

const FARBE = /* glsl */ `
  vec3 wv = vWP - cameraPosition; float wd = length( wv ); wv /= wd;
  vec3 N = normalize( vWN ); vec2 wp = vWP.xz - wVersatz; float t = wZeit;
  // ---- Wirbel: Koordinaten, in denen das Wasser stillsteht. a bleibt auf jeder Stromlinie gleich, b läuft mit der Strömung nach innen
  float wAnteil = 0.0, wLinie = 0.0, wBand = 0.0, wMitteF = 0.0;
  for ( int i = 0; i < ${MAXW}; i ++ ) { if ( i >= wWn ) break;
    vec2 e = vWP.xz - wW[i].xy; float r = max( length( e ), 0.05 ), u = r / wW[i].z, k = r / wW[i].w, s = wWp[i].x; if ( u >= 1.0 || s <= 0.0 ) continue;
    float a = atan( e.y, e.x ) + wWp[i].z * log( r ) / wWp[i].w, b = log( r ) + wWp[i].w * wWp[i].y, an = s * ( 1.0 - smoothstep( 0.55, 1.0, u ) ); a = a / 6.2831853;
    wAnteil = max( wAnteil, an );
    float n1 = wr( vec3( a * 9.0, b * 1.1, t * 0.05 ), 9 ), n2 = wr( vec3( a * 23.0 + 3.0, b * 2.6, t * 0.08 ), 23 ), n3 = wr( vec3( a * 14.0 + 5.0, b * 3.4 + 9.0, t * 0.1 ), 14 );
    // lange dünne Linien genau entlang der Strömung, in Stücke gerissen; außen wenige, zur Mitte mehr
    float w1 = a * 7.0 + 0.5 * ( n1 - 0.5 ), w2 = a * 16.0 + 0.7 * ( n2 - 0.5 );
    // auch atan springt einmal je Umlauf um 1: die kleinere der beiden Steigungen ist die echte
    float g1 = min( fwidth( w1 ), fwidth( fract( a + 0.5 ) * 7.0 + 0.5 * ( n1 - 0.5 ) ) ), g2 = min( fwidth( w2 ), fwidth( fract( a + 0.5 ) * 16.0 + 0.7 * ( n2 - 0.5 ) ) );
    float l1 = linien( 4.4, w1, g1 ) * smoothstep( 0.40, 0.50, n3 ), l2 = linien( 2.6, w2, g2 ) * smoothstep( 0.50, 0.60, n3 ) * ( 1.0 - smoothstep( 1.3, 2.6, k ) );
    wLinie = max( wLinie, an * max( l1, l2 ) );
    wBand += an * ( 0.62 * cos( 6.2831853 * ( 3.0 * a + 0.35 * ( n1 - 0.5 ) ) ) + 0.9 * ( n1 - 0.5 ) );
    // Schaumteppich in der Mitte, ausgefranst und von der Drehung gezogen
    // Der Rand schwankt nur wenig, und mitgezogene Wasserlücken brechen ihn auf: sonst wird er zeitweise ein weißer Klecks
    wMitteF = max( wMitteF, s * kante( 0.5, k * 1.15 + 0.45 * ( n2 - 0.5 ) + 0.3 * ( n1 - 0.5 ) ) * ( 1.0 - 0.75 * smoothstep( 0.5, 0.58, n3 ) * smoothstep( 0.1, 0.25, k ) ) );
  }
  // ---- Kräusel
  vec2 wq = vec2( dot( wp, wWind ), dot( wp, vec2( - wWind.y, wWind.x ) ) ) * vec2( 1.25, 0.5 );
  float fern = 1.0 - smoothstep( 25.0, 95.0, wd ), k0 = kr( wq ), ku = kr( wq + vec2( 0.12, 0.0 ) ) - k0, kv = kr( wq + vec2( 0.0, 0.12 ) ) - k0;
  vec2 kg = ( ku * wWind * 1.25 + kv * vec2( - wWind.y, wWind.x ) * 0.5 ) / 0.12 * wKraeusel * ( 1.0 - 0.8 * wAnteil );
  vec3 Nk = normalize( N + vec3( - kg.x, 0.0, - kg.y ) * 0.075 * mix( 0.35, 1.0, fern ) );
  // ---- Grundfarbe nach Tiefe
  float tf = max( vTiefe, 0.0 ) + 0.18 * ( k0 - 0.7 );
  vec3 wc = mix( wFlach, wMitte, smoothstep( 0.0, wStufen.x, tf ) ); wc = mix( wc, wTief, smoothstep( wStufen.x * 0.7, wStufen.y, tf ) );
  float netzl = strich( 2.4, wr( vec3( wp * 0.9 + 0.35 * k0, t * 0.35 ), 0 ) - 0.5 ) * ( 1.0 - smoothstep( 0.15, wStufen.x, vTiefe ) ) * fern; wc = mix( wc, wHell, 0.45 * netzl * wK1.y ); // Lichtnetz am Grund
  // ---- Licht auf den Wellen: zur Sonne hell, abgewandt dunkel, mit weichen Stufen
  float hang = dot( Nk.xz, normalize( wSonne.xz ) ), an2 = wK1.y * mix( 0.45, 1.0, fern );
  wc = mix( wc, wHell, 0.42 * an2 * smoothstep( 0.035, 0.085, hang ) ); wc = mix( wc, wDunkel, 0.36 * an2 * smoothstep( 0.03, 0.09, - hang ) );
  wc = mix( wc, wDunkel, wK2.z * clamp( - wBand, 0.0, 1.0 ) * 0.62 ); wc = mix( wc, wHell, wK2.z * clamp( wBand, 0.0, 1.0 ) * 0.42 );
  // ---- Spiegelung: Uferlinie, darüber Himmel
  vec3 R = reflect( wv, normalize( mix( N, Nk, 0.55 ) ) ); R.y = max( R.y, 0.015 ); float wag = max( length( R.xz ), 1e-3 );
  vec3 sp = mix( wHim0, wHim1, smoothstep( 0.05, 0.62, R.y ) );
  if ( wUferAn > 0.5 ) {
    vec2 o = ( vWP.xz - wUfer.xy ) / wUfer.zw, d2 = R.xz / wag / wUfer.zw; float A = dot( d2, d2 ), B = dot( o, d2 ), C = dot( o, o ) - 1.0, L = ( - B + sqrt( max( B * B - A * C, 0.0 ) ) ) / A;
    vec2 tr = o + d2 * L; vec4 uf = texture2D( wUferT, vec2( atan( tr.y, tr.x ) / 6.2831853 + 0.5, 0.5 ) ); float hoch = max( L, 0.0 ) * R.y / wag;
    sp = mix( sp, uf.rgb * mix( 0.62, 0.95, clamp( hoch / max( uf.a, 0.5 ), 0.0, 1.0 ) ), 1.0 - smoothstep( uf.a * 0.9 - 0.25, uf.a * 1.06 + 0.25, hoch ) );
  }
  float fres = 0.04 + 0.96 * pow( 1.0 - clamp( dot( - wv, normalize( mix( N, Nk, 0.35 ) ) ), 0.0, 1.0 ), 4.0 );
  wc = mix( wc, sp, clamp( fres * wK1.x, 0.0, 0.88 ) );
  // ---- Glanzstriche
  float gl = dot( normalize( N + vec3( - kg.x, 0.0, - kg.y ) * 0.13 ), normalize( wGlanzR - wv ) ), gm = wr( vec3( wq * vec2( 0.9, 0.55 ) + 31.0, t * 0.7 ), 0 ), gn = wr( vec3( wq * vec2( 0.7, 1.1 ) + 57.0, t * 0.5 ), 0 );
  // im Wirbel fast kein Glanz, er läuft sonst als greller Strich quer zur Strömung
  wc = mix( wc, wGlanz, clamp( wK1.z, 0.0, 1.0 ) * ( 1.0 - 0.9 * wAnteil ) * max( smoothstep( 0.989, 0.9965, gl + 0.004 * ( wK1.z - 1.0 ) ) * strich( 3.4, gm - 0.5 ) * smoothstep( 0.45, 0.56, gn ), smoothstep( 0.9992, 0.9997, gl ) * smoothstep( 0.55, 0.62, gn ) ) );
  // ---- Schaum
  float s0 = wr( vec3( wp * 1.15, t * 0.45 ), 0 ), s1 = wr( vec3( wp * 0.42 + 13.0, t * 0.12 ), 0 ), sch = 0.0;
  if ( wK1.w > 0.0 ) {
    sch = kante( wK1.w * ( 0.05 + 0.09 * s0 + 0.03 * sin( t * 1.4 + s1 * 9.0 ) ), vTiefe );
    for ( int i = 0; i < 2; i ++ ) { float q = fract( t * 0.09 + 0.5 * float( i ) ), ort = mix( 0.95, 0.12, q ); // Linien wandern zum Ufer
      sch = max( sch, strich( 4.0, vTiefe - ort - 0.42 * ( s0 - 0.5 ) ) * smoothstep( 0.42, 0.52, s1 + 0.12 * float( i ) ) * smoothstep( 0.0, 0.25, q ) * wK1.w ); }
  }
  for ( int i = 0; i < ${MAXK}; i ++ ) { if ( i >= wKn ) break; // um Rumpf und Pfähle
    vec2 e = vWP.xz - wKoe[i].xy; e = vec2( dot( e, vec2( wKoeD[i].x, - wKoeD[i].y ) ), dot( e, wKoeD[i].yx ) ); vec2 h = abs( e ) - wKoe[i].zw; float dk = length( max( h, 0.0 ) ) + min( max( h.x, h.y ), 0.0 ), br = wKoeD[i].z * wK2.w;
    wc = mix( wc, wDunkel, 0.45 * ( 1.0 - smoothstep( 0.0, 1.1 * max( h.y > h.x ? wKoe[i].w : 0.5, 0.3 ), dk ) ) );
    if ( br > 0.0 ) sch = max( sch, max( kante( br * ( 0.35 + 0.9 * s0 ), dk ), strich( 3.2, dk - br * 2.6 - 0.5 * ( s0 - 0.5 ) ) * smoothstep( 0.46, 0.56, s1 ) ) );
  }
  sch = max( sch, wK2.x * kante( 0.0, 1.0 - 0.62 * wK2.x - vKamm + 0.55 * ( s0 - 0.5 ) ) );
  sch = max( sch, clamp( wK2.y, 0.0, 1.0 ) * max( wLinie, wMitteF ) );
  // Kante zum Wasser hin eine Spur dunkler: der Schaum liegt obenauf wie gezeichnet
  wc = mix( wc, wSchaumS, 0.5 * smoothstep( 0.02, 0.3, sch ) ); wc = mix( wc, wSchaum, smoothstep( 0.3, 0.75, sch ) * 0.96 );
  diffuseColor.rgb = wc;`;

export class Wasserflaeche extends THREE.Mesh<THREE.BufferGeometry, THREE.MeshLambertMaterial> {
  private grund: Float32Array; private tiefe: THREE.BufferAttribute; private kamm: THREE.BufferAttribute; private U; private z: Zeichnung; private ohneSonne: boolean;
  /** `boden`: Höhe des Grunds in Metern an jeder Stelle (für Farbe und Uferschaum). `X`, `Z`: Gitterlinien, siehe linien() */
  constructor(o: { X: number[]; Z: number[]; boden: (x: number, z: number) => number; ufer?: Uferbild; zeichnung?: Partial<Zeichnung> }) {
    const g = netz(o.X, o.Z), n = g.attributes.position.count, v3 = () => ({ value: new THREE.Vector3() }), c = () => ({ value: new THREE.Color() }), v4 = (k: number) => ({ value: Array.from({ length: k }, () => new THREE.Vector4()) });
    const U = { wFlach: c(), wMitte: c(), wTief: c(), wHell: c(), wDunkel: c(), wSchaum: c(), wSchaumS: c(), wGlanz: c(), wHim0: c(), wHim1: c(), wSchatten: v3(), wSonne: { value: new THREE.Vector3(0.3, 0.8, 0.5) }, wGlanzR: v3(),
      wStufen: { value: new THREE.Vector2() }, wVersatz: { value: new THREE.Vector2() }, wWind: { value: new THREE.Vector2(1, 0) }, wK1: { value: new THREE.Vector4() }, wK2: { value: new THREE.Vector4() }, wZeit: { value: 0 }, wKraeusel: { value: 1 }, wPx: { value: 1 },
      wW: v4(MAXW), wWp: v4(MAXW), wWn: { value: 0 }, wKoe: v4(MAXK), wKoeD: { value: Array.from({ length: MAXK }, () => new THREE.Vector3()) }, wKn: { value: 0 },
      wUfer: { value: new THREE.Vector4(0, 0, 1, 1) }, wUferAn: { value: 0 }, wUferT: { value: null as THREE.Texture | null } };
    const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute float tiefe; attribute float kamm; varying vec3 vWP; varying vec3 vWN; varying float vTiefe; varying float vKamm;")
        .replace("#include <project_vertex>", "#include <project_vertex>\nvWP = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz; vWN = normal; vTiefe = tiefe; vKamm = kamm;");
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", DECL).replace("#include <map_fragment>", FARBE).replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB)
        .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n  reflectedLight.directDiffuse = diffuseColor.rgb * mix( wSchatten, vec3( 1.0 ), sunVis ); reflectedLight.indirectDiffuse = vec3( 0.0 );");
    };
    m.customProgramCacheKey = () => "wasser3";
    super(g, m);
    const px = new THREE.Vector2(); this.onBeforeRender = (R) => { const T = R.getRenderTarget(); U.wPx.value = (T ? T.height : R.getDrawingBufferSize(px).y) / 1920; };
    this.U = U; this.z = { ...NORMAL, ...o.zeichnung }; this.ohneSonne = !this.z.glanzRichtung; this.grund = new Float32Array(n);
    const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < n; i++) this.grund[i] = o.boden(p.getX(i), p.getZ(i));
    this.tiefe = new THREE.BufferAttribute(new Float32Array(n), 1); this.kamm = new THREE.BufferAttribute(new Float32Array(n), 1); g.setAttribute("tiefe", this.tiefe); g.setAttribute("kamm", this.kamm);
    if (o.ufer) {
      const l = o.ufer.linie, n = l.length, d = new Float32Array(n * 4), f = l.map((e) => untone(e.farbe)), B = Math.round(n / 80);
      // Farben über Nachbarn mitteln, sonst steht jeder Baumwechsel als senkrechte Kante im Wasser
      l.forEach((e, i) => { let r = 0, g = 0, b = 0; for (let k = -B; k <= B; k++) { const c = f[(i + k + n) % n]; r += c.r; g += c.g; b += c.b; } d.set([r, g, b].map((v) => v / (2 * B + 1)), i * 4); d[i * 4 + 3] = e.h; });
      const T = new THREE.DataTexture(d, l.length, 1, THREE.RGBAFormat, THREE.FloatType); T.wrapS = THREE.RepeatWrapping; T.needsUpdate = true; // ungefiltert: Float-Filterung fehlt auf manchen Karten
      U.wUferT.value = T; U.wUferAn.value = 1; U.wUfer.value.set(o.ufer.x, o.ufer.z, o.ufer.rx, o.ufer.rz);
    }
    this.layers.set(NOINK); this.receiveShadow = true; this.frustumCulled = false; this.stimmung("day");
  }
  /** Farbsatz der Tageszeit, darüber die eigenen Farben */
  stimmung(s: keyof typeof WASSER_FARBEN, eigen: Partial<WasserFarben> = this.z.farben) {
    const f = { ...WASSER_FARBEN[s], ...eigen }, U = this.U;
    for (const [u, k] of [["wFlach", "flach"], ["wMitte", "mitte"], ["wTief", "tief"], ["wHell", "hell"], ["wDunkel", "dunkel"], ["wSchaum", "schaum"], ["wSchaumS", "schaumSchatten"], ["wGlanz", "glanz"]] as const) untone(f[k], U[u].value);
    untone(f.himmel[0], U.wHim0.value); untone(f.himmel[1], U.wHim1.value); U.wSchatten.value.set(...f.schatten);
  }
  /** Aussehen ändern, auch mitten in der Einstellung */
  zeichne(z: Partial<Zeichnung>) { this.z = { ...this.z, ...z }; this.ohneSonne = !this.z.glanzRichtung; }
  /** Wasser zur Zeit t (Sekunden). Gibt den Stand zurück, auf dem Dinge schwimmen können */
  zeige(w: Wasser, t: number, o: { sonne?: THREE.Vector3; koerper?: Koerper[] } = {}): Stand {
    const S = stand(w, t), U = this.U, z = this.z, p = this.geometry.attributes.position as THREE.BufferAttribute, n = this.geometry.attributes.normal as THREE.BufferAttribute, P = p.array as Float32Array, N = n.array as Float32Array, T = this.tiefe.array as Float32Array, K = this.kamm.array as Float32Array;
    if (S.wirbel.length > MAXW || (o.koerper?.length ?? 0) > MAXK) throw new Error(`Wasser: höchstens ${MAXW} Wirbel und ${MAXK} Körper`);
    for (let i = 0; i < this.grund.length; i++) { const k = i * 3, h = S.flaeche(P[k], P[k + 2]), l = 1 / Math.hypot(h.dx, 1, h.dz); P[k + 1] = h.y; N[k] = -h.dx * l; N[k + 1] = l; N[k + 2] = -h.dz * l; T[i] = h.y - this.grund[i]; K[i] = h.kamm; }
    p.needsUpdate = n.needsUpdate = this.tiefe.needsUpdate = this.kamm.needsUpdate = true;
    if (o.sonne) U.wSonne.value.copy(o.sonne).normalize();
    if (this.ohneSonne) U.wGlanzR.value.copy(U.wSonne.value); else U.wGlanzR.value.set(...z.glanzRichtung!).normalize();
    const r = (w.wellen.richtung * Math.PI) / 180; U.wWind.value.set(Math.cos(r), Math.sin(r)); U.wVersatz.value.set(...S.versatz); U.wZeit.value = S.lauf; U.wStufen.value.set(...z.stufen); U.wKraeusel.value = z.kraeusel;
    U.wK1.value.set(z.spiegelung, z.licht, z.glanz, z.schaumUfer); U.wK2.value.set(z.schaumKamm, z.schaumWirbel, z.straehnen, z.schaumRand);
    U.wWn.value = S.wirbel.length; S.wirbel.forEach((v, i) => { U.wW.value[i].set(v.x, v.z, v.radius, v.kern); U.wWp.value[i].set(v.s, v.winkel, v.sinn, v.sog); });
    U.wKn.value = o.koerper?.length ?? 0; o.koerper?.forEach((k, i) => { U.wKoe.value[i].set(k.x, k.z, k.laenge / 2, k.breite / 2); U.wKoeD.value[i].set(Math.cos(k.dreh), Math.sin(k.dreh), k.schaum ?? 0.16); });
    return S;
  }
}

/** Tropfen in der Luft, eine Kugel je Tropfen */
export class Tropfen extends THREE.InstancedMesh {
  private farbe = "";
  constructor(private platz = 160) { super(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial(), platz); this.layers.set(NOINK); this.frustumCulled = false; this.count = 0; }
  zeige(quellen: Spritzer[], t: number, farbe = "#f4fdff") {
    if (farbe !== this.farbe) { untone(farbe, (this.material as THREE.MeshBasicMaterial).color); this.farbe = farbe; }
    const l = quellen.flatMap((q) => spritzer(q, t)); if (l.length > this.platz) throw new Error(`Spritzer: ${l.length} Tropfen, Platz für ${this.platz}`);
    const m = new THREE.Matrix4(); l.forEach(([x, y, z, r], i) => this.setMatrixAt(i, m.makeScale(r, r, r).setPosition(x, y, z))); this.count = l.length; this.visible = l.length > 0; this.instanceMatrix.needsUpdate = true;
  }
}
/** Ding auf seine Lage setzen (Bug = +x) */
export const setze = (o: THREE.Object3D, l: Lage) => { o.position.set(...l.pos); o.rotation.set(-l.roll, l.dreh, l.nick, "YZX"); };
