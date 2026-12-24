// Werkzeuge für räumliche, lesbare Orte (Phase 09 + 10b): gemalter Glanz je Material, Zeichentrick-Glas, Kontaktschatten, Sonne durch
// Dachfenster, Hinweisschild. Nur für Clips mit Look (`w.neu`). Jeder Ort wählt eigene Farben und Öffnungen. Erklärung: docs/PHASE_09_10B_PLAN.md
import * as THREE from "three";
import { Batch, V, boxGeo, lam } from "../videos/pigeon/build";
import { NOINK } from "../videos/pigeon/ink";
import { ctex } from "../videos/pigeon/paint";
import { untone } from "../videos/pigeon/shade";
import type { V3 } from "./room";

const ton = (hex: string, k: number) => { const c = new THREE.Color(hex); return `#${(k > 0 ? c.lerp(new THREE.Color("#ffffff"), k) : c.lerp(new THREE.Color("#2a1f4a"), -k)).getHexString()}`; };

// ---------- Material: Unterschied entsteht durch gemalten Glanz, das Licht rechnet weiter der gemeinsame Zwei-Ton-Shader ----------
/** Blech und Platten: zwei schräge Glanzbänder je Fläche */
export const metall = (hex: string) => lam(`rbMetall${hex}`, () => ({ map: ctex(`rbMetall${hex}`, 256, 256, (g) => {
  g.fillStyle = hex; g.fillRect(0, 0, 256, 256);
  for (const [x, b, k] of [[70, 46, 0.42], [134, 14, 0.42], [-60, 30, 0.2]]) { g.fillStyle = ton(hex, k); g.beginPath(); g.moveTo(x, 256); g.lineTo(x + b, 256); g.lineTo(x + b + 110, 0); g.lineTo(x + 110, 0); g.fill(); }
  g.fillStyle = ton(hex, -0.22); g.fillRect(0, 236, 256, 20);
}) }));
/** Rohre, Stangen, Kolben: harter Streifen längs, dunkle Rückseite. Naht (u = 0) zeigt nach +z, der Glanz liegt rechts davon */
export const rundmetall = (hex: string) => lam(`rbRund${hex}`, () => ({ map: ctex(`rbRund${hex}`, 256, 8, (g) => {
  for (const [a, b, k] of [[0, 14, 0.1], [14, 34, 0.75], [34, 60, 0.15], [60, 110, -0.15], [110, 170, -0.4], [170, 226, -0.12], [226, 256, 0.1]]) { g.fillStyle = k ? ton(hex, k) : hex; g.fillRect(a, 0, b - a, 8); }
}) }));
/** Bohlen: Fugen, wenige Maserlinien, kein Glanz */
export const holz = (hex: string, bohlen = 3) => lam(`rbHolz${hex}${bohlen}`, () => ({ map: ctex(`rbHolz${hex}${bohlen}`, 512, 256, (g) => {
  const h = 256 / bohlen;
  for (let i = 0; i < bohlen; i++) {
    g.fillStyle = ton(hex, [0, 0.1, -0.07][i % 3]); g.fillRect(0, i * h, 512, h); g.strokeStyle = ton(hex, -0.28); g.lineWidth = 2;
    for (let k = 0; k < 3; k++) { const y = (i + 0.25 + k * 0.25) * h, x = (i * 137 + k * 90) % 200; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 90, y - 7, x + 170, y + 7, x + 260, y); g.stroke(); }
    g.fillStyle = ton(hex, -0.5); g.fillRect(0, i * h, 512, 3);
  }
}) }));
/** Fliesen oder Platten, eine Kachel je Wiederholung */
export const platten = (hex: string, fuge = -0.25) => lam(`rbPlatten${hex}`, () => ({ map: ctex(`rbPlatten${hex}`, 256, 256, (g) => {
  for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { g.fillStyle = (x + y) % 2 ? ton(hex, 0.09) : hex; g.fillRect(x * 128, y * 128, 128, 128); g.strokeStyle = ton(hex, fuge); g.lineWidth = 3; g.strokeRect(x * 128, y * 128, 128, 128); }
}) }));
export const matt = (hex: string) => lam(`rbMatt${hex}`, () => ({ color: hex }));
/** Schnittfläche: helle Warnfarbe mit Schraffur, wie in einer technischen Zeichnung. Nur dort, wo etwas aufgeschnitten ist */
export const schnittflaeche = (hex = "#f2b134") => lam(`rbSchnitt${hex}`, () => ({ map: ctex(`rbSchnitt${hex}`, 128, 128, (g) => {
  g.fillStyle = hex; g.fillRect(0, 0, 128, 128); g.strokeStyle = ton(hex, -0.45); g.lineWidth = 7; for (let i = -128; i < 256; i += 32) { g.beginPath(); g.moveTo(i, 128); g.lineTo(i + 128, 0); g.stroke(); }
}) }));

/** Glas: durchsichtig, dunkler Rand in Tuschefarbe, ein Lichtstreifen. Ohne Tuschebild, sonst verschwänden die Linien dahinter */
const glasMat = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, toneMapped: false,
  uniforms: { rand: { value: untone("#241726") }, farbe: { value: untone("#cfeaf0") }, licht: { value: untone("#fbffff") } },
  vertexShader: "varying vec3 vN; varying vec3 vP; void main(){ vN = normalMatrix * normal; vec4 p = modelViewMatrix * vec4(position, 1.0); vP = p.xyz; gl_Position = projectionMatrix * p; }",
  fragmentShader: `uniform vec3 rand; uniform vec3 farbe; uniform vec3 licht; varying vec3 vN; varying vec3 vP;
    void main(){ vec3 n = normalize(vN), v = normalize(-vP); float d = abs(dot(n, v)), k = 1.0 - smoothstep(0.2, 0.3, d);
      vec3 r = normalize(cross(vec3(0.0, 1.0, 0.0), v)); float s = dot(n, r), band = smoothstep(0.50, 0.54, s) * (1.0 - smoothstep(0.70, 0.74, s)) + 0.6 * smoothstep(0.78, 0.80, s) * (1.0 - smoothstep(0.84, 0.86, s));
      gl_FragColor = vec4(mix(mix(farbe, licht, band), rand, k), mix(mix(0.2, 0.8, band), 0.95, k)); }`,
});
let glasEins: THREE.ShaderMaterial | undefined;
export const glas = (root: THREE.Object3D, geo: THREE.BufferGeometry, pos: V3 = [0, 0, 0]) => {
  const m = new THREE.Mesh(geo, (glasEins ??= glasMat())); m.position.set(...pos); m.layers.set(NOINK); m.renderOrder = 4; m.castShadow = false; root.add(m); return m;
};

// ---------- Kontaktschatten: weicher Fleck, wo ein Ding aufliegt. Das Sonnenlicht allein lässt Möbel im Schatten schweben ----------
const fleckTex = () => ctex("rbFleck", 128, 128, (g) => { // voller Kern, zum Rand weich, für jedes Rechteck brauchbar
  for (let i = 0; i < 22; i++) { g.fillStyle = "rgba(255,255,255,0.09)"; g.beginPath(); g.roundRect(3 + i * 1.7, 3 + i * 1.7, 122 - i * 3.4, 122 - i * 3.4, 26); g.fill(); }
});
let fleckMat: THREE.MeshBasicMaterial | undefined;
/** Rechteck x0..x1, z0..z1 auf Höhe y; `weich` = Rand in Metern über die Kante hinaus */
export const kontakt = (root: THREE.Object3D, [x0, x1]: [number, number], [z0, z1]: [number, number], y = 0, weich = 0.12) => {
  fleckMat ??= new THREE.MeshBasicMaterial({ map: fleckTex(), color: untone("#33244f"), transparent: true, opacity: 0.5, depthWrite: false });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 + 2 * weich, z1 - z0 + 2 * weich).rotateX(-Math.PI / 2), fleckMat);
  m.position.set((x0 + x1) / 2, y + 0.005, (z0 + z1) / 2); m.layers.set(NOINK); m.renderOrder = 1; m.userData.kontakt = true; root.add(m); return m;
};

// ---------- Sonne durch Dachfenster ----------
export type Dachfenster = { x: [number, number]; z: [number, number]; /** Felder in x und z */ felder: [number, number] };
/** Unsichtbares Dach, das Schatten wirft, mit Öffnungen. Daraus entstehen Lichtflecken an Wand, Boden und Figuren, alle aus einer Richtung.
 *  `hoehe` knapp über der Decke. Gibt die Kisten zurück, damit Tests dieselbe Form prüfen. */
export const dachlicht = (root: THREE.Object3D, hoehe: number, fenster: Dachfenster[], sprosse = 0.07) => {
  const b = new Batch(), kisten: [V3, V3][] = [], K = (x0: number, x1: number, z0: number, z1: number) => { if (x1 - x0 > 1e-4 && z1 - z0 > 1e-4) kisten.push([[x0, hoehe, z0], [x1, hoehe + 0.05, z1]]); };
  // größer als der Raum: Schräges Licht darf nicht seitlich am Dach vorbei
  const A = 12, sortiert = [...fenster].sort((l, r) => l.z[0] - r.z[0]); let z = -A;
  for (const F of sortiert) {
    if (F.z[0] < z) throw new Error("dachlicht: Fenster überlappen sich in z");
    K(-A, A, z, F.z[0]); K(-A, F.x[0], ...F.z); K(F.x[1], A, ...F.z);
    for (let i = 1; i < F.felder[0]; i++) { const x = F.x[0] + ((F.x[1] - F.x[0]) * i) / F.felder[0]; K(x - sprosse / 2, x + sprosse / 2, ...F.z); }
    for (let i = 1; i < F.felder[1]; i++) { const q = F.z[0] + ((F.z[1] - F.z[0]) * i) / F.felder[1]; K(...F.x, q - sprosse / 2, q + sprosse / 2); }
    z = F.z[1];
  }
  K(-A, A, z, A);
  const nurSchatten = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); kisten.forEach(([l, h]) => b.add(boxGeo(V(...l), V(...h), 0, true), nurSchatten));
  const g = new THREE.Group(); g.name = "dachlicht"; b.build(g); g.children.forEach((m) => { m.layers.set(NOINK); m.receiveShadow = false; }); root.add(g); return kisten;
};

// ---------- Hinweisschild: ein Begriff, eine Linie, ein Punkt ----------
/** Karte oben links, Linie nach unten und hinüber zum Punkt. `punkt` in Anteilen der Fläche, `karte` = Anteil der Breite.
 *  Leerer Text zeichnet nichts. `t` = Bilder seit Beginn */
export const zeichneHinweis = (punkt: [number, number], karte = 1) => (g: CanvasRenderingContext2D, text: string, t: number) => {
  if (!text || t < 0) return;
  const W = g.canvas.width, H = g.canvas.height, B = W * karte, e = B / 340, zeilen = text.split("\n"), kh = (34 + zeilen.length * 66) * e, u = Math.min(1, t / 8), px = punkt[0] * W, py = punkt[1] * H, x = B * 0.2, ey = kh + (py - kh) * Math.min(1, u * 1.6);
  g.lineCap = "round"; g.lineJoin = "round";
  for (const [farbe, b] of [["#fffaf0", 16], ["#241726", 7]] as const) { g.strokeStyle = farbe; g.lineWidth = b * e; g.beginPath(); g.moveTo(x, kh); g.lineTo(x, ey); if (u > 0.62) g.lineTo(x + (px - x) * ((u - 0.62) / 0.38), py); g.stroke(); }
  if (u === 1) for (const [farbe, r] of [["#fffaf0", 21], ["#241726", 16], ["#fffaf0", 9]] as const) { g.fillStyle = farbe; g.beginPath(); g.arc(px, py, r * e, 0, 7); g.fill(); }
  g.fillStyle = "#fffaf0"; g.strokeStyle = "#241726"; g.lineWidth = 9 * e; g.beginPath(); g.roundRect(5 * e, 5 * e, B - 10 * e, kh - 10 * e, 18 * e); g.fill(); g.stroke();
  g.fillStyle = "#241726"; g.textAlign = "center"; zeilen.forEach((z, k) => { let s = 60; do g.font = `800 ${s-- * e}px sans-serif`; while (g.measureText(z).width > B - 40 * e && s > 20); g.fillText(z, B / 2, (72 + k * 64) * e); });
};
/** Beschriftung steht scharf im Bild: Sie schreibt ihre eigene Tiefe, sonst nimmt die Unschärfe den Hintergrund dahinter */
export const scharf = (m: THREE.MeshBasicMaterial) => { m.depthWrite = true; m.alphaTest = 0.5; m.needsUpdate = true; };

/** Flache Platte aus einer Form, Vorder- und Rückseite bei z = 0 und z = dick. three.js 0.175 lässt beide weg, wenn `bevelEnabled` aus ist
 *  (im Bild bleibt nur der Umriss), deshalb eine Kante ohne Breite */
export const platte = (s: THREE.Shape, dick: number, rund = 12) => new THREE.ExtrudeGeometry(s, { depth: dick - 2e-4, bevelEnabled: true, bevelSegments: 1, bevelSize: 0, bevelThickness: 1e-4, curveSegments: rund }).translate(0, 0, 1e-4);
/** Pfeil nach oben, flach und dick, Fuß bei (0,0,0) */
export const pfeil = (hoch: number, breit: number, dick = 0.02) => { const s = new THREE.Shape(), k = breit * 0.95, b = breit * 0.24; ([[-b, 0], [b, 0], [b, hoch - k], [breit / 2, hoch - k], [0, hoch], [-breit / 2, hoch - k], [-b, hoch - k]] as const).forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return platte(s, dick).translate(0, 0, -dick / 2); };

// ---------- Gas als Schaubild ----------
/** Zustand über die Zeit: `hoch` Höhe des Gasraums, `tempo` Geschwindigkeit in Metern je Bild. Beides Funktionen des Bilds */
export type GasLauf = { hoch: (f: number) => number; tempo: (f: number) => number; /** halbe Breite und halbe Tiefe */ halb: number; tief: number; r: number; /** andere Startverteilung, 0 bis 1 */ saat?: number };
const zacke = (u: number) => { const x = (((u + 1) % 4) + 4) % 4; return x < 2 ? x - 1 : 3 - x; }, richtung = (u: number) => ((((u + 1) % 4) + 4) % 4 < 2 ? 1 : -1);
/** Teilchen fliegen gerade und prallen ab. Keine Simulation: Ort folgt aus dem aufsummierten Weg, jedes Bild einzeln berechenbar.
 *  Rückgabe je Teilchen: Ort relativ zur Mitte des Bodens und Geschwindigkeit */
export const teilchen = (n: number, L: GasLauf, f: number) => {
  let quer = 0, hoch = 0, tief = 0; for (let k = 1; k <= f; k++) { const v = L.tempo(k); quer += v / L.halb; tief += v / L.tief; hoch += v / ((L.hoch(k) - 2 * L.r) / 2); }
  const v = L.tempo(f), h = (L.hoch(f) - 2 * L.r) / 2;
  return Array.from({ length: n }, (_, i) => {
    const c = 1 - (2 * (((i * 5) % n) + 0.5)) / n, a = i * 2.39996 + 0.6, d = [Math.sqrt(1 - c * c) * Math.cos(a), c, Math.sqrt(1 - c * c) * Math.sin(a)];
    const start = [0.7549, 0.5698, 0.3247].map((q, k) => 2 * ((0.5 + (L.saat ?? 0) * (k + 1) + (i + 1) * q + k * 0.17) % 1) - 1), u = [start[0] + d[0] * quer, start[1] + d[1] * hoch, start[2] + d[2] * tief];
    return { ort: [zacke(u[0]) * L.halb, L.r + h * (1 + zacke(u[1])), zacke(u[2]) * L.tief] as V3, v: d.map((x, k) => x * richtung(u[k]) * v) as V3 };
  });
};
