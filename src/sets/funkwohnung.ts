// Ort „funkwohnung“: Wohnzimmer eines Funkamateurs, London 1971, nachts und morgens. Tisch mit Platz für das Funkgerät, Stuhl und Hocker zum Sitzen,
// Schiebefenster zu den Dächern, Regal, Postkarten anderer Funker, Stehlampe, Tischlampe, Gasofen. Gebaut für den Bankraub, Look „lampen“.
// Alles gehört zu Robert: Die Antenne läuft vom Gerät zum Fenster, an der Wand hängen Funkkarten, auf dem Regal steht altes Gerät.
import * as THREE from "three";
import { Batch } from "../videos/pigeon/build";
import { NOINK } from "../videos/pigeon/ink";
import { ctex, rng } from "../videos/pigeon/paint";
import { twoTone } from "../videos/pigeon/shade";
import { addLamp, leuchtet } from "../lib/lamps";
import { V3 } from "../lib/room";
import { holz, matt, metall } from "../lib/raumbild";
import { kiste, stab } from "./bauteile";
import { PlaceDef, PlaceWorld } from "./place";

export const TISCH = { x: [-0.3, 0.98] as [number, number], z: [-0.42, 0.36] as [number, number], y: 0.66 }, ANTENNE: V3 = [-0.36, 2.13, -1.22];
const L = -2.1, R = 2.1, H = 2.72, HINTEN = -2.35, FENSTER = { x0: 0.12, x1: 1.22, y0: 1.0, y1: 2.24 };
/** Viereck: Ecke o, Kanten u und v, Vorderseite u × v. Kachelung in Wiederholungen */
export const flaeche = (b: Batch, m: THREE.Material, o: V3, u: V3, v: V3, rep: [number, number] = [1, 1]) => {
  const g = new THREE.BufferGeometry(), p = (a: number, c: number) => o.map((x, i) => x + u[i] * a + v[i] * c), P = [p(0, 0), p(1, 0), p(1, 1), p(0, 0), p(1, 1), p(0, 1)];
  g.setAttribute("position", new THREE.Float32BufferAttribute(P.flat(), 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1].map((x, i) => x * rep[i % 2]), 2)); g.computeVertexNormals(); b.add(g, m);
};
export const bildmat = (map: THREE.Texture, seiten = false) => twoTone(new THREE.MeshLambertMaterial({ map, ...(seiten && { side: THREE.DoubleSide }) }));
/** große Ornamente der Zeit: ineinander gesetzte Tropfen */
const tapete = () => ctex("fwTapete", 256, 384, (g) => {
  g.fillStyle = "#4d8577"; g.fillRect(0, 0, 256, 384);
  for (const [x, y] of [[128, 96], [0, 288], [256, 288]]) for (const [b, h, c] of [[104, 150, "#5f9c88"], [76, 112, "#3f7268"], [50, 76, "#d9a24a"], [26, 42, "#7a4a34"]] as [number, number, string][]) { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - h * 0.62); g.bezierCurveTo(x + b * 0.75, y - h * 0.2, x + b * 0.6, y + h * 0.5, x, y + h * 0.5); g.bezierCurveTo(x - b * 0.6, y + h * 0.5, x - b * 0.75, y - h * 0.2, x, y - h * 0.62); g.fill(); }
});
const teppich = () => ctex("fwTeppich", 512, 512, (g) => {
  g.fillStyle = "#8a3f38"; g.fillRect(0, 0, 512, 512); g.strokeStyle = "#e0b06a"; g.lineWidth = 14; g.strokeRect(24, 24, 464, 464); g.lineWidth = 5; g.strokeRect(48, 48, 416, 416);
  for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) { const x = 104 + i * 101, y = 104 + k * 101; g.fillStyle = (i + k) % 2 ? "#d98a4a" : "#3f6f6a"; g.beginPath(); g.moveTo(x, y - 40); g.lineTo(x + 40, y); g.lineTo(x, y + 40); g.lineTo(x - 40, y); g.fill(); g.fillStyle = "#f0cf94"; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); }
});
/** Nacht vor dem Fenster: Dächer, Schornsteine, Mond. Auf einem Dach sitzt winzig jemand mit Mütze (man sieht ihn erst beim zweiten Mal) */
const nacht = () => ctex("fwNacht", 1024, 1024, (g) => {
  const v = g.createLinearGradient(0, 0, 0, 760); v.addColorStop(0, "#0e1a4a"); v.addColorStop(1, "#3c5a9c"); g.fillStyle = v; g.fillRect(0, 0, 1024, 1024); const r = rng(5);
  g.fillStyle = "#e9efff"; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(r() * 1024, r() * 480, 1.5 + r() * 3, 0, 7); g.fill(); }
  g.fillStyle = "#fff3cf"; g.beginPath(); g.arc(700, 190, 74, 0, 7); g.fill(); g.fillStyle = "#e8d6a4"; for (const [x, y, q] of [[676, 170, 15], [722, 212, 20], [716, 158, 9]]) { g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); }
  const reihe = (y0: number, farbe: string, dach: string, breit: number, licht: number) => { for (let x = -20; x < 1040;) { const b = breit * (0.8 + r() * 0.5), y = y0 + r() * 50; g.fillStyle = dach; g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x + b * 0.2, y - 66); g.lineTo(x + b * 0.8, y - 66); g.lineTo(x + b + 6, y); g.fill(); g.fillRect(x + b * 0.62, y - 128, b * 0.2, 72); g.fillStyle = "#b8654a"; for (const q of [0.64, 0.74]) g.fillRect(x + b * q, y - 150, b * 0.06, 24); g.fillStyle = farbe; g.fillRect(x, y, b, 1024 - y); for (let k = 0; k < 8; k++) { g.fillStyle = r() < licht ? "#ffd070" : "#16245a"; g.fillRect(x + b * 0.14 + (k % 2) * b * 0.42, y + 34 + Math.floor(k / 2) * 96, b * 0.24, 58); } x += b + 3; } };
  reihe(560, "#27407c", "#1c2f64", 150, 0.25); reihe(700, "#1d2f66", "#131f4c", 210, 0.35);
  g.fillStyle = "#0b1233"; g.beginPath(); g.ellipse(330, 482, 17, 24, 0, 0, 7); g.fill(); g.beginPath(); g.arc(330, 448, 14, 0, 7); g.fill(); g.fillStyle = "#c4502e"; g.beginPath(); g.arc(330, 443, 14, Math.PI, 0); g.fill();
});
/** derselbe Blick am Morgen: Dunst, Sonne tief hinter den Dächern, Rauch */
const morgen = () => ctex("fwMorgen", 1024, 1024, (g) => {
  const v = g.createLinearGradient(0, 0, 0, 700); v.addColorStop(0, "#7fb4e6"); v.addColorStop(0.6, "#f6d9b4"); v.addColorStop(1, "#ffc98a"); g.fillStyle = v; g.fillRect(0, 0, 1024, 1024); const r = rng(5);
  g.fillStyle = "#fff6dc"; g.beginPath(); g.arc(300, 440, 60, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,0.75)"; for (const [x, y, b] of [[650, 170, 130], [760, 200, 110], [240, 250, 100]]) { g.beginPath(); g.ellipse(x, y, b, 24, 0, 0, 7); g.fill(); }
  const reihe = (y0: number, farben: string[], dach: string, breit: number) => { for (let x = -20, i = 0; x < 1040; i++) { const b = breit * (0.8 + r() * 0.5), y = y0 + r() * 50; g.fillStyle = dach; g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x + b * 0.2, y - 66); g.lineTo(x + b * 0.8, y - 66); g.lineTo(x + b + 6, y); g.fill(); g.fillStyle = "#a8604a"; g.fillRect(x + b * 0.62, y - 128, b * 0.2, 72); g.fillStyle = "#d07a50"; for (const q of [0.64, 0.74]) g.fillRect(x + b * q, y - 150, b * 0.06, 24); g.fillStyle = farben[i % farben.length]; g.fillRect(x, y, b, 1024 - y); for (let k = 0; k < 8; k++) { g.fillStyle = "#fff3dc"; g.fillRect(x + b * 0.14 + (k % 2) * b * 0.42 - 5, y + 29 + Math.floor(k / 2) * 96, b * 0.24 + 10, 68); g.fillStyle = "#6f94b8"; g.fillRect(x + b * 0.14 + (k % 2) * b * 0.42, y + 34 + Math.floor(k / 2) * 96, b * 0.24, 58); } x += b + 3; } };
  reihe(560, ["#c69a80", "#b98a78", "#d0ac8c"], "#8c8fa8", 150); reihe(700, ["#a8604c", "#c99a6c", "#8f6a6a"], "#6a6f8c", 210);
});
const karte = (i: number) => ctex(`fwQsl${i}`, 256, 168, (g) => {
  const F = [["#f2e2b8", "#c8483c"], ["#cfe3ea", "#2f5f9e"], ["#f6d3a8", "#2f7a5c"], ["#fff4dc", "#8a3f6a"], ["#d6e8c8", "#b8641e"]][i % 5]; g.fillStyle = F[0]; g.fillRect(0, 0, 256, 168); g.fillStyle = F[1]; g.font = '900 62px "Arial Rounded MT Bold", Arial'; g.fillText(["G3KX", "W2LO", "DL7A", "VK3Z", "OH1N", "F8PQ", "EI5M", "JA1C", "LA2B", "PY4S"][i % 10], 18, 74, 220); g.fillRect(18, 96, 220, 8); g.fillRect(18, 120, 150, 8); g.beginPath(); g.arc(214, 132, 20, 0, 7); g.fill();
});

const build = (w: PlaceWorld) => {
  const G = w.root, b = new Batch(), wand = bildmat(tapete()), diele = holz("#8a5a3c", 4), dunkelholz = matt("#5f3a2a"), mittel = holz("#a9683c", 2), weiss = matt("#efe2c6"), ruhig = matt("#e6cfa4"), schwarz = matt("#2f2c3c"), messing = matt("#d8a23c"), k = (m: THREE.Material, a: V3, c: V3) => kiste(b, a, c, m);
  // Raum
  flaeche(b, diele, [L, 0, 3.4], [R - L, 0, 0], [0, 0, HINTEN - 3.4], [2.4, 5]); flaeche(b, ruhig, [L, H, HINTEN], [R - L, 0, 0], [0, 0, 6]);
  const W = (x0: number, x1: number, y0: number, y1: number) => flaeche(b, wand, [x0, y0, HINTEN], [x1 - x0, 0, 0], [0, y1 - y0, 0], [(x1 - x0) / 0.44, (y1 - y0) / 0.66]);
  W(L, FENSTER.x0, 0, H); W(FENSTER.x1, R, 0, H); W(FENSTER.x0, FENSTER.x1, 0, FENSTER.y0); W(FENSTER.x0, FENSTER.x1, FENSTER.y1, H);
  flaeche(b, wand, [L, 0, 3.4], [0, 0, HINTEN - 3.4], [0, H, 0], [13, H / 0.66]); flaeche(b, wand, [R, 0, HINTEN], [0, 0, 3.4 - HINTEN], [0, H, 0], [13, H / 0.66]);
  k(weiss, [L, 0, HINTEN], [R, 0.16, HINTEN + 0.03]); k(weiss, [L, H - 0.1, HINTEN], [R, H, HINTEN + 0.06]); k(dunkelholz, [L, 2.3, HINTEN], [FENSTER.x0 - 0.24, 2.34, HINTEN + 0.03]); // Bilderleiste
  const tp = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 2.2).rotateX(-Math.PI / 2).translate(0.15, 0.006, 0.05), bildmat(teppich())); tp.receiveShadow = true; G.add(tp);
  // Schiebefenster mit Nacht dahinter
  const aus = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: nacht() })); aus.position.set(0.7, 1.72, HINTEN - 0.7); aus.layers.set(NOINK); aus.material.transparent = true; aus.renderOrder = -0.2; aus.userData.fenster = "nacht"; G.add(aus);
  const hell = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: morgen() })); hell.position.set(0.7, 1.72, HINTEN - 0.72); hell.layers.set(NOINK); G.add(hell); // der Morgen liegt hinter der Nacht, das Licht blendet sie aus
  const sonne = addLamp(G, [0.66, 1.7, HINTEN + 0.45], { color: "#cfe4ff", power: 2.6, reach: 4.6, bulb: 0, halo: 0, fenster: true }); sonne.castShadow = false;
  // Deckenbalken und Hängelampe: Der obere Bildrand gehört zum Raum
  for (const z of [-1.7, -0.7, 0.3, 1.3]) k(dunkelholz, [L, H - 0.15, z - 0.07], [R, H, z + 0.07]); stab(b, [0.95, 2.3, -0.75], [0.95, H, -0.75], 0.008, schwarz, 6); b.add(new THREE.LatheGeometry([[0.02, 0.2], [0.05, 0.19], [0.2, 0.05], [0.24, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 30).translate(0.95, 2.12, -0.75), bildmat(ctex("fwSchirm", 32, 32, (g) => { g.fillStyle = "#3f7a68"; g.fillRect(0, 0, 32, 32); }), true));
  // Funkerwimpel an einer Schnur über die ganze Wand
  for (let i = 0; i < 13; i++) { const u = i / 12, x = L + 0.25 + u * 2.35, y = 2.52 - 0.13 * Math.sin(Math.PI * u), s = new THREE.Shape(); s.moveTo(-0.075, 0); s.lineTo(0.075, 0); s.lineTo(0, -0.15); b.add(new THREE.ShapeGeometry(s).translate(x, y, HINTEN + 0.08), matt(["#c8483c", "#f0c65a", "#3f6f86", "#f0e2c4"][i % 4])); }
  const { x0, x1, y0, y1 } = FENSTER, ym = (y0 + y1) / 2; for (const [a, c] of [[x0 - 0.07, x0 + 0.02], [x1 - 0.02, x1 + 0.07]]) k(weiss, [a, y0 - 0.05, HINTEN - 0.1], [c, y1 + 0.07, HINTEN + 0.05]); k(weiss, [x0 - 0.07, y1 - 0.02, HINTEN - 0.1], [x1 + 0.07, y1 + 0.07, HINTEN + 0.05]); k(weiss, [x0 - 0.1, y0 - 0.07, HINTEN - 0.1], [x1 + 0.1, y0, HINTEN + 0.17]); k(weiss, [x0, ym - 0.025, HINTEN - 0.08], [x1, ym + 0.025, HINTEN]); for (const q of [1 / 3, 2 / 3]) k(weiss, [x0 + (x1 - x0) * q - 0.011, y0, HINTEN - 0.07], [x0 + (x1 - x0) * q + 0.011, y1, HINTEN - 0.03]);
  // Vorhänge in Falten, Stange mit Kugeln
  const vor = bildmat(ctex("fwVorhang", 128, 128, (g) => { g.fillStyle = "#c9672f"; g.fillRect(0, 0, 128, 128); for (const [x, y] of [[32, 32], [96, 96]]) { g.fillStyle = "#f0b85a"; g.beginPath(); g.arc(x, y, 25, 0, 7); g.fill(); g.fillStyle = "#8f3a26"; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); } }));
  for (const [a, c] of [[x0 - 0.3, x0 + 0.03], [x1 - 0.03, x1 + 0.3]]) for (let i = 0; i < 5; i++) b.add(new THREE.CylinderGeometry(0.036, 0.046, 1.62, 12).translate(a + ((c - a) * (i + 0.5)) / 5, 1.55, HINTEN + 0.12 + 0.016 * (i % 2)), vor); stab(b, [x0 - 0.4, 2.39, HINTEN + 0.12], [x1 + 0.4, 2.39, HINTEN + 0.12], 0.016, messing); for (const x of [x0 - 0.4, x1 + 0.4]) b.add(new THREE.SphereGeometry(0.034, 16, 12).translate(x, 2.39, HINTEN + 0.12), messing);
  // Fensterbank: Farn, Wecker
  b.add(new THREE.CylinderGeometry(0.065, 0.05, 0.1, 18).translate(0.3, y0 + 0.05, HINTEN + 0.09), matt("#d8d0c0")); for (let i = 0; i < 9; i++) { const q = i * 0.7; b.add(new THREE.SphereGeometry(1, 10, 8).scale(0.022, 0.12, 0.02).rotateZ(0.75 * Math.cos(q)).translate(0.3 + 0.075 * Math.cos(q), y0 + 0.17, HINTEN + 0.09 + 0.04 * Math.sin(q)), matt(i % 2 ? "#3f8a4a" : "#5aa85a")); }
  b.add(new THREE.CylinderGeometry(0.062, 0.062, 0.05, 24).rotateX(Math.PI / 2).translate(1.05, y0 + 0.075, HINTEN + 0.09), matt("#d8503c")); { const u = new THREE.Mesh(new THREE.CircleGeometry(0.05, 28), new THREE.MeshBasicMaterial({ map: ctex("fwWecker", 128, 128, (g) => { g.fillStyle = "#e4f2d8"; g.fillRect(0, 0, 128, 128); g.strokeStyle = "#241726"; g.lineCap = "round"; g.lineWidth = 9; g.beginPath(); g.moveTo(64, 64); g.lineTo(92, 50); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(64, 64); g.lineTo(74, 22); g.stroke(); }) })); u.position.set(1.05, y0 + 0.075, HINTEN + 0.117); u.layers.set(NOINK); G.add(u); }
  // Wand links: Funkkarten aus aller Welt, darüber Bord mit altem Gerät und Büchern
  for (let i = 0; i < 12; i++) { const x = -1.42 + (i % 4) * 0.25 + 0.012 * ((i * 7) % 3), y = 1.86 - Math.floor(i / 4) * 0.19, q = new THREE.Mesh(new THREE.PlaneGeometry(0.215, 0.142), bildmat(karte(i))); q.position.set(x, y, HINTEN + 0.012); q.rotation.z = 0.05 * Math.sin(i * 2.3); G.add(q); }
  k(mittel, [-1.62, 2.06, HINTEN], [-0.4, 2.095, HINTEN + 0.26]); for (const x of [-1.5, -0.52]) k(dunkelholz, [x, 1.96, HINTEN], [x + 0.03, 2.06, HINTEN + 0.2]);
  let x = -1.56; const r = rng(12), F = ["#b5432f", "#2f6f86", "#d8a23c", "#6a3f5c", "#3f7a52", "#e0cfa4"]; for (let i = 0; i < 11; i++) { const d = 0.028 + r() * 0.03, h = 0.17 + r() * 0.09; k(matt(F[i % 6]), [x, 2.095, HINTEN + 0.03], [x + d, 2.095 + h, HINTEN + 0.2]); k(matt("#f0dcae"), [x + d * 0.2, 2.095 + h * 0.7, HINTEN + 0.2], [x + d * 0.8, 2.095 + h * 0.8, HINTEN + 0.203]); x += d + 0.003; }
  k(holz("#7a4428", 1), [-0.98, 2.095, HINTEN + 0.03], [-0.66, 2.32, HINTEN + 0.21]); b.add(new THREE.CylinderGeometry(0.07, 0.07, 0.012, 28).rotateX(Math.PI / 2).translate(-0.88, 2.2, HINTEN + 0.215), matt("#e6c98a")); for (const y of [2.15, 2.25]) b.add(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 16).rotateX(Math.PI / 2).translate(-0.72, y, HINTEN + 0.22), schwarz);
  for (const [q, h] of [[-0.57, 0.12], [-0.49, 0.09]]) { b.add(new THREE.CylinderGeometry(0.026, 0.026, h, 16).translate(q, 2.095 + 0.03 + h / 2, HINTEN + 0.12), matt("#d6e6ee")); b.add(new THREE.CylinderGeometry(0.022, 0.024, 0.03, 16).translate(q, 2.11, HINTEN + 0.12), schwarz); } // Röhren
  // Kommode links unten, Werkzeug und Lötkolben darauf
  k(mittel, [-1.75, 0.06, HINTEN], [-0.75, 0.86, HINTEN + 0.42]); k(dunkelholz, [-1.78, 0.86, HINTEN], [-0.72, 0.9, HINTEN + 0.45]); for (const y of [0.14, 0.38, 0.62]) { k(holz("#b87a48", 1), [-1.7, y, HINTEN + 0.42], [-0.8, y + 0.2, HINTEN + 0.435]); for (const q of [-1.48, -1.02]) b.add(new THREE.SphereGeometry(0.02, 12, 10).translate(q, y + 0.1, HINTEN + 0.45), messing); }
  k(matt("#3f6f86"), [-1.6, 0.9, HINTEN + 0.1], [-1.28, 1.06, HINTEN + 0.34]); stab(b, [-1.52, 1.06, HINTEN + 0.22], [-1.36, 1.06, HINTEN + 0.22], 0.014, schwarz); b.add(new THREE.TorusGeometry(0.075, 0.013, 8, 26).rotateX(Math.PI / 2).translate(-1.05, 0.915, HINTEN + 0.24), schwarz); b.add(new THREE.TorusGeometry(0.06, 0.013, 8, 26).rotateX(Math.PI / 2).translate(-1.05, 0.938, HINTEN + 0.24), schwarz);
  // Gasofen im alten Kamin, rechts
  k(weiss, [1.32, 0, HINTEN], [2.05, 0.92, HINTEN + 0.16]); k(mittel, [1.26, 0.92, HINTEN], [2.1, 0.97, HINTEN + 0.28]); k(metall("#7a5a48"), [1.42, 0.03, HINTEN + 0.1], [1.95, 0.62, HINTEN + 0.32]);
  for (let i = 0; i < 4; i++) { const o = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.34), new THREE.MeshBasicMaterial({ map: ctex("fwGlut", 64, 256, (g) => { const v = g.createLinearGradient(0, 256, 0, 0); v.addColorStop(0, "#fff0a0"); v.addColorStop(0.4, "#ff8a2c"); v.addColorStop(1, "#8a2414"); g.fillStyle = v; g.fillRect(0, 0, 64, 256); g.fillStyle = "rgba(110,30,16,0.8)"; for (let y = 8; y < 256; y += 24) for (let q = 0; q < 3; q++) g.fillRect(6 + q * 20, y, 11, 14); }), color: new THREE.Color(1.6, 1.5, 1.4) })); o.position.set(1.505 + i * 0.12, 0.33, HINTEN + 0.325); o.layers.set(NOINK); G.add(leuchtet(o, "#4a2a24")); }
  addLamp(G, [1.6, 0.4, HINTEN + 0.75], { color: "#ff9a58", power: 0.95, reach: 2.6, bulb: 0, halo: 0 });
  for (const [q, br, h, c] of [[1.4, 0.16, 0.2, "#c98a3c"], [1.63, 0.12, 0.16, "#8a4a34"]] as [number, number, number, string][]) { k(matt(c), [q, 0.97, HINTEN + 0.1], [q + br, 0.97 + h, HINTEN + 0.125]); k(matt("#e8dcc0"), [q + 0.02, 0.99, HINTEN + 0.125], [q + br - 0.02, 0.95 + h, HINTEN + 0.128]); }
  // Stehlampe mit Fransenschirm zwischen Stuhl und Fenster, nicht hinter Roberts Kopf
  const lx = -0.42, lz = -2.0; b.add(new THREE.CylinderGeometry(0.15, 0.17, 0.04, 26).translate(lx, 0.02, lz), messing); stab(b, [lx, 0.03, lz], [lx, 1.48, lz], 0.017, messing); for (let i = 0; i < 22; i++) { const q = (i / 22) * 6.283; stab(b, [lx + 0.232 * Math.cos(q), 1.47, lz + 0.232 * Math.sin(q)], [lx + 0.236 * Math.cos(q), 1.405, lz + 0.236 * Math.sin(q)], 0.007, matt("#f0c070"), 5); }
  const sch = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.24, 0.29, 28, 1, true), twoTone(new THREE.MeshLambertMaterial({ color: "#e8883a", emissive: "#a8481a", side: THREE.DoubleSide }), 1, false)); sch.position.set(lx, 1.61, lz); sch.castShadow = false; G.add(leuchtet(sch)); for (const [y, q] of [[1.757, 0.137], [1.468, 0.242]]) b.add(new THREE.TorusGeometry(q, 0.008, 8, 34).rotateX(Math.PI / 2).translate(lx, y, lz), dunkelholz);
  addLamp(G, [lx, 1.4, lz + 0.05], { color: "#ffd09a", power: 1.75, reach: 3.6, bulb: 0, halo: 0.75 }); addLamp(G, [lx, 1.95, lz + 0.1], { color: "#ffc890", power: 0.7, reach: 2.0, bulb: 0, halo: 0 });
  // Tisch
  k(holz("#b9743e", 3), [TISCH.x[0], TISCH.y - 0.045, TISCH.z[0]], [TISCH.x[1], TISCH.y, TISCH.z[1]]); k(dunkelholz, [TISCH.x[0] + 0.05, TISCH.y - 0.13, TISCH.z[0] + 0.05], [TISCH.x[1] - 0.05, TISCH.y - 0.045, TISCH.z[1] - 0.05]); for (const q of [TISCH.x[0] + 0.06, TISCH.x[1] - 0.06]) for (const z of [TISCH.z[0] + 0.06, TISCH.z[1] - 0.06]) b.add(new THREE.CylinderGeometry(0.03, 0.02, TISCH.y - 0.1, 14).translate(q, (TISCH.y - 0.1) / 2, z), dunkelholz);
  // Tischlampe: Gelenkarm von rechts hinten, grüner Schirm über dem Gerät
  const T = TISCH.y; b.add(new THREE.CylinderGeometry(0.075, 0.085, 0.028, 26).translate(-0.2, T + 0.014, -0.33), schwarz); stab(b, [-0.2, T + 0.02, -0.33], [-0.27, T + 0.36, -0.35], 0.011, messing); stab(b, [-0.27, T + 0.36, -0.35], [-0.09, T + 0.53, -0.27], 0.011, messing); b.add(new THREE.SphereGeometry(0.02, 14, 10).translate(-0.27, T + 0.36, -0.35), schwarz);
  const s2 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.115, 0.13, 26, 1, true), twoTone(new THREE.MeshLambertMaterial({ color: "#d8503c", emissive: "#5a160e", side: THREE.DoubleSide }), 1, false)); s2.position.set(-0.05, T + 0.49, -0.24); s2.rotation.set(0.2, 0, 0.35); s2.castShadow = false; G.add(leuchtet(s2)); addLamp(G, [-0.01, T + 0.41, -0.2], { color: "#ffdcaa", power: 1.15, reach: 2.3, bulb: 0.034, halo: 0.42 });
  addLamp(G, [0.0, T + 0.24, 0.22], { color: "#ffc470", power: 0.4, reach: 1.5, bulb: 0, halo: 0 }); // Schein der Skala
  // Kleinkram: Teekanne, Tassen der langen Nacht
  const tasse = (q: number, z: number, m: THREE.Material) => { b.add(new THREE.CylinderGeometry(0.036, 0.028, 0.062, 22).translate(q, T + 0.037, z), m); b.add(new THREE.CylinderGeometry(0.056, 0.036, 0.008, 24).translate(q, T + 0.004, z), m); b.add(new THREE.TorusGeometry(0.018, 0.005, 8, 18).translate(q + 0.042, T + 0.04, z), m); b.add(new THREE.CylinderGeometry(0.031, 0.031, 0.002, 20).translate(q, T + 0.068, z), matt("#8a4a22")); };
  tasse(0.24, 0.26, weiss); tasse(0.86, 0.27, matt("#e8b45a")); tasse(-0.2, 0.27, matt("#6fa0b8")); b.add(new THREE.SphereGeometry(0.085, 24, 18).scale(1, 0.84, 1).translate(0.86, T + 0.075, -0.08), matt("#7a4a34")); b.add(new THREE.SphereGeometry(0.018, 12, 10).translate(0.86, T + 0.155, -0.08), matt("#7a4a34")); stab(b, [0.79, T + 0.06, -0.06], [0.735, T + 0.115, -0.04], 0.013, matt("#7a4a34")); b.add(new THREE.TorusGeometry(0.045, 0.01, 8, 20).translate(0.95, T + 0.08, -0.08), matt("#7a4a34"));
  // Stuhl und Hocker, Antennenlitze vom Gerät über die Hand zum Fensterrahmen
  const stuhl = (q: number, z: number, y: number, d: number) => { const g = new THREE.Group(), s = new Batch(), hz = holz("#8f5230", 1); kiste(s, [-0.21, y - 0.04, -0.2], [0.21, y, 0.2], hz); kiste(s, [-0.19, y, -0.18], [0.19, y + 0.03, 0.18], matt("#3f6f86")); for (const a of [-0.18, 0.18]) { for (const c of [-0.17, 0.17]) stab(s, [a, 0, c * 1.08], [a, y - 0.03, c], 0.019, hz); stab(s, [a, y, -0.19], [a * 1.02, y + 0.5, -0.25], 0.02, hz); } for (const c of [0.24, 0.36, 0.48]) stab(s, [-0.18, y + c, -0.22 - c * 0.06], [0.18, y + c, -0.22 - c * 0.06], 0.021, hz); s.build(g); g.position.set(q, 0, z); g.rotation.y = d; G.add(g); };
  stuhl(-0.6, 0.1, 0.43, 0.9);
  b.add(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 26).translate(0.12, 0.475, -0.8), matt("#b5432f")); for (let i = 0; i < 3; i++) stab(b, [0.12 + 0.11 * Math.cos(i * 2.1), 0.46, -0.8 + 0.11 * Math.sin(i * 2.1)], [0.12 + 0.17 * Math.cos(i * 2.1), 0, -0.8 + 0.17 * Math.sin(i * 2.1)], 0.018, dunkelholz);
  k(mittel, [-0.72, 0.24, -1.62], [-0.16, 0.3, -1.22]); for (const q of [-0.68, -0.24]) for (const z of [-1.58, -1.3]) k(mittel, [q, 0, z], [q + 0.04, 0.24, z + 0.04]); // Fußbank
  const draht = (p: V3[]) => { const c = new THREE.CatmullRomCurve3(p.map((q) => new THREE.Vector3(...q))); b.add(new THREE.TubeGeometry(c, 40, 0.0065, 6), matt("#d88a3c")); }; draht([[0.0, T + 0.24, -0.26], [-0.1, T + 0.5, -0.5], [-0.3, 1.75, -1.0], ANTENNE]); draht([ANTENNE, [-0.15, 2.0, -1.7], [0.05, 2.22, HINTEN + 0.1]]);
  b.build(G);
};

export const funkwohnung: PlaceDef = {
  key: "funkwohnung", about: "Wohnzimmer eines Funkamateurs, London 1971, nachts oder am Morgen (light day): Tisch für das Funkgerät, Sitzplätze, Schiebefenster zu den Dächern, Funkkarten, Stehlampe, Tischlampe, Gasofen. Look „lampen“.",
  build, sun: [60, 45], cam: { box: false, beats: false },
  angles: {
    runde: { pos: [0.3, 1.38, 3.05], look: [0.08, 1.02, -0.5], fov: 43, focus: [0.05, 1.1, -0.2], blur: 1.5, note: "alle um das Funkgerät, Fenster dahinter" },
    skala: { pos: [-0.22, 0.98, 0.72], look: [0.03, 0.84, -0.1], fov: 32, focus: [0.03, 0.86, 0], blur: 8, note: "nah auf Skala und Knopf" },
    schulter: { pos: [1.5, 1.6, 2.35], look: [-0.06, 0.98, -0.2], fov: 53, focus: [-0.5, 1.15, 0], blur: 2, neu: true, note: "über die Schulter von vorn_rechts auf Stuhl, Funkgerät und hinter_tisch" },
    fenster: { pos: [0.5, 1.5, 0.4], look: [0.68, 1.66, -2.6], fov: 40, focus: [0.68, 1.66, -2.35], blur: 3, note: "Fenster mit den Dächern, Anfang der Fahrt nach draußen" },
  },
  marks: {
    stuhl: { x: -0.6, z: 0.1, sitz: 0.46, note: "Roberts Stuhl links am Tisch, sitzen" }, hocker: { x: 0.12, z: -0.8, sitz: 0.5, note: "Hocker hinter dem Tisch, sitzen" },
    rechts: { x: 0.86, z: -0.6, note: "steht rechts hinter dem Tisch" }, fussbank: { x: -0.42, z: -1.4, y: 0.3, note: "steht auf der Fußbank, reicht bis zur Antenne" }, tuer: { x: -1.5, z: 1.2, note: "links vorn, kommt herein" },
    vorn_rechts: { x: 1.2, z: 0.95, note: "vor dem Tisch rechts, für den Blick über die Schulter" }, hinter_tisch: { x: -0.43, z: -0.8, note: "steht hinter dem Tisch neben dem Hocker" }, hinter_stuhl: { x: -0.76, z: -0.85, note: "steht hinter Roberts Stuhl, von rechts vorn frei von der Antenne" },
  },
  punkte: { fenster: [0.67, 1.6, -2.35], antenne: ANTENNE, tuer: [-2.0, 1.2, 1.2] },
};
