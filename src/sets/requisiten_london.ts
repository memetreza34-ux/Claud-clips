// Dinge für London 1971: Funkgerät, Tonband, Notizblock, Walkie-Talkie, Schlüsselbund, Liste, Blümchentasse, Bleistift, Mikrofon.
// Gleiche Regeln wie requisiten.ts (Ursprung = Standpunkt oder Griff, Umriss kommt von der Hülle). `userData.leben` bewegt Zeiger und Spulen.
import * as THREE from "three";
import { lam } from "../videos/pigeon/build";
import { ctex } from "../videos/pigeon/paint";
import { NOINK } from "../videos/pigeon/ink";
import { V3 } from "../lib/room";
import { dazu, stoff, type Bau } from "./requisiten";

const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
/** liegende Scheibe, die nach +z schaut */
const knopf = (r: number, d: number, x: number, y: number, z: number, n = 32) => new THREE.CylinderGeometry(r, r * 1.06, d, n).rotateX(Math.PI / 2).translate(x, y, z);
const bild = (key: string, w: number, h: number, mal: (g: CanvasRenderingContext2D) => void) => lam(`rl${key}`, () => ({ map: ctex(`rl${key}`, w, h, mal) }));
/** leuchtet selbst, unabhängig vom Licht */
const leuchtbild = (key: string, w: number, h: number, hell: number, mal: (g: CanvasRenderingContext2D) => void) => { const m = new THREE.MeshBasicMaterial({ map: ctex(`rl${key}`, w, h, mal) }); m.color.setScalar(hell); return m; };
const flach = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material) => { const o = new THREE.Mesh(geo, m); o.layers.set(NOINK); g.add(o); return o; };
const FONT = '"Arial Rounded MT Bold", Arial, sans-serif', HAND = '"Bradley Hand", "Comic Sans MS", cursive';
const zettel = (key: string, zeilen: [string, boolean][]) => bild(key, 512, 680, (g) => {
  g.fillStyle = "#fff4d2"; g.fillRect(0, 0, 512, 680); g.strokeStyle = "#a9c3d6"; g.lineWidth = 4; for (let y = 150; y < 660; y += 74) { g.beginPath(); g.moveTo(20, y); g.lineTo(492, y); g.stroke(); }
  g.textBaseline = "alphabetic"; zeilen.forEach(([t, dick], i) => { g.fillStyle = "#241726"; g.font = dick ? `900 78px ${FONT}` : `700 66px ${HAND}`; g.fillText(t, 34, 140 + i * 148, 450); });
});
const block = (key: string, zeilen: [string, boolean][]) => (wurzel: THREE.Group) => {
  const g = new THREE.Group(); g.position.set(0.055, 0.085, 0); wurzel.add(g); // gegriffen wird unten links, die Schrift bleibt frei
  dazu(g, box(0.17, 0.225, 0.016), stoff("BlockR", "#a8323c")); dazu(g, box(0.158, 0.212, 0.012, 0, -0.002, 0.012), stoff("BlockP", "#fff4d2"), 0);
  dazu(g, new THREE.PlaneGeometry(0.158, 0.212).translate(0, -0.002, 0.0185), zettel(key, zeilen), 0); for (let i = 0; i < 7; i++) dazu(g, new THREE.TorusGeometry(0.0085, 0.0026, 8, 14).rotateY(Math.PI / 2).translate(-0.066 + i * 0.022, 0.111, 0.008), stoff("BlockD", "#69728f"), 0);
};

const GRUEN = "#51705f", CREME = "#efe0bd";
export const LONDON = {
  funkgeraet: { note: "Kurzwellenempfänger mit warm leuchtender Skala, Zeiger zittert; Front zeigt nach +z. lauf: stille 0 bis 1, suchen −1 bis 1", punkte: { knopf: [0.07, 0.085, 0.165], knopf_links: [0.019, 0.088, 0.17], knopf_rechts: [0.121, 0.088, 0.17], skala: [0, 0.2, 0.14], messer: [-0.19, 0.2, 0.14], mitte: [0, 0.15, 0], oben: [0, 0.31, 0] }, bau: (g) => {
    const geh = stoff("Funk", GRUEN), vorn = stoff("FunkV", "#39503f"), hell = stoff("FunkH", CREME), dunkel = stoff("FunkD", "#2c2c3a"), silber = stoff("FunkS", "#c9ccd6");
    dazu(g, box(0.58, 0.3, 0.26, 0, 0.165, 0), geh); dazu(g, box(0.54, 0.262, 0.012, 0, 0.165, 0.133), vorn, 0.004); for (const s of [-1, 1]) { dazu(g, box(0.05, 0.018, 0.22, s * 0.22, 0.008, 0), dunkel, 0.004); dazu(g, new THREE.TorusGeometry(0.05, 0.009, 10, 20, Math.PI).rotateY(Math.PI / 2).rotateZ(s > 0 ? -Math.PI / 2 : Math.PI / 2).translate(s * 0.292, 0.17, 0), dunkel, 0.004); }
    for (let i = 0; i < 6; i++) dazu(g, box(0.34, 0.004, 0.012, 0, 0.3165, -0.08 + i * 0.03), dunkel, 0);
    // Skala: Halbrund mit Frequenzen, von hinten beleuchtet
    dazu(g, box(0.3, 0.128, 0.014, 0.045, 0.218, 0.14), hell, 0.005);
    flach(g, new THREE.PlaneGeometry(0.284, 0.112).translate(0.045, 0.218, 0.1485), leuchtbild("Skala", 1024, 404, 1.05, (c) => {
      const v = c.createRadialGradient(512, 330, 40, 512, 300, 620); v.addColorStop(0, "#fff0a8"); v.addColorStop(0.55, "#ffc24a"); v.addColorStop(1, "#d97a1c"); c.fillStyle = v; c.fillRect(0, 0, 1024, 404); c.strokeStyle = c.fillStyle = "#4a1f12"; c.textAlign = "center";
      for (const [y, h, von, n, s] of [[92, 34, 14, 8, 2], [210, 34, 21, 8, 1], [326, 30, 26, 8, 1]]) { c.lineWidth = 5; c.beginPath(); c.moveTo(60, y); c.lineTo(964, y); c.stroke(); for (let i = 0; i <= n * 4; i++) { const x = 60 + (i * 904) / (n * 4); c.lineWidth = i % 4 ? 3 : 7; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - (i % 4 ? h * 0.5 : h)); c.stroke(); if (i % 4 === 0 && i && i < n * 4) { c.font = `900 38px ${FONT}`; c.fillText(String(von + (i / 4) * s), x, y + 42); } } }
    }));
    const z = new THREE.Group(); flach(z, new THREE.PlaneGeometry(0.0055, 0.108), new THREE.MeshBasicMaterial({ color: "#c8101c" })); z.position.set(0.075, 0.218, 0.15); g.add(z);
    // Messinstrument links: Nadel zittert, solange jemand spricht
    dazu(g, box(0.12, 0.128, 0.014, -0.2, 0.218, 0.14), hell, 0.005);
    flach(g, new THREE.PlaneGeometry(0.104, 0.112).translate(-0.2, 0.218, 0.1485), leuchtbild("Messer", 256, 276, 0.95, (c) => { c.fillStyle = "#ffe3a0"; c.fillRect(0, 0, 256, 276); c.strokeStyle = "#4a1f12"; c.lineWidth = 7; c.beginPath(); c.arc(128, 230, 150, Math.PI * 1.2, Math.PI * 1.8); c.stroke(); c.strokeStyle = "#c8101c"; c.lineWidth = 15; c.beginPath(); c.arc(128, 230, 164, Math.PI * 1.62, Math.PI * 1.8); c.stroke(); }));
    const n = new THREE.Group(); flach(n, new THREE.PlaneGeometry(0.0055, 0.082).translate(0, 0.041, 0), new THREE.MeshBasicMaterial({ color: "#241726" })); n.position.set(-0.2, 0.172, 0.15); g.add(n);
    // Knöpfe
    dazu(g, knopf(0.05, 0.034, 0.07, 0.085, 0.153), dunkel, 0.006); dazu(g, knopf(0.034, 0.012, 0.07, 0.085, 0.175), silber, 0); const dreh = new THREE.Group(); dreh.position.set(0.07, 0.085, 0.182); dazu(dreh, box(0.006, 0.026, 0.004, 0, 0.015, 0), dunkel, 0); g.add(dreh);
    for (const [x, r] of [[-0.02, 0.022], [0.155, 0.022], [0.212, 0.022]]) { dazu(g, knopf(r, 0.026, x, 0.08, 0.15), stoff("FunkK", "#c8483c"), 0.005); dazu(g, box(0.005, 0.02, 0.004, x, 0.088, 0.165), hell, 0); }
    // Lautsprechergitter unten links
    dazu(g, box(0.15, 0.09, 0.01, -0.185, 0.082, 0.14), dunkel, 0.004); for (let i = 0; i < 5; i++) dazu(g, box(0.138, 0.006, 0.008, -0.185, 0.05 + i * 0.016, 0.146), silber, 0);
    // stille 1: niemand spricht, die Nadel liegt links am Anschlag. suchen −1 bis 1: Frequenzzeiger und Knopf
    g.userData.leben = (t: number) => { const w = (g.userData.werte ?? {}) as Record<string, number>, s = w.stille ?? 0, q = w.suchen ?? 0, a = -0.32 + 0.24 * Math.sin(t * 0.71) * Math.sin(t * 0.23 + 1) + 0.12 * Math.sin(t * 1.9); n.rotation.z = a + (0.82 - a) * s; z.position.x = 0.075 + 0.1 * q; dreh.rotation.z = -2.4 * q; };
  } },
  lautsprecher: { note: "kleine Lautsprecherbox mit Stoffbespannung, Front +z", punkte: { mitte: [0, 0.11, 0], vorn: [0, 0.11, 0.1] }, bau: (g) => {
    dazu(g, box(0.22, 0.2, 0.16, 0, 0.1, 0), stoff("LautH", "#9a5f35")); dazu(g, box(0.186, 0.166, 0.008, 0, 0.1, 0.082), bild("Laut", 128, 128, (c) => { c.fillStyle = "#d8b878"; c.fillRect(0, 0, 128, 128); c.strokeStyle = "#a87c44"; c.lineWidth = 3; for (let i = 0; i < 128; i += 10) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 128); c.moveTo(0, i); c.lineTo(128, i); c.stroke(); } }), 0);
    dazu(g, new THREE.TorusGeometry(0.06, 0.005, 8, 32).translate(0, 0.1, 0.087), stoff("FunkD", "#2c2c3a"), 0);
  } },
  tonband: { note: "tragbares Tonbandgerät, flach liegend, zwei Spulen drehen sich, Tasten vorn (+z). lauf: umdrehung (sonst dreht es von selbst)", punkte: { taste: [-0.09, 0.105, 0.14], mitte: [0, 0.09, 0], spule: [-0.1, 0.12, -0.03] }, bau: (g) => {
    const geh = stoff("Band", "#b5432f"), deck = stoff("BandD", CREME), dunkel = stoff("FunkD", "#2c2c3a"), silber = stoff("FunkS", "#c9ccd6");
    dazu(g, box(0.44, 0.085, 0.32, 0, 0.0425, 0), geh); dazu(g, box(0.41, 0.012, 0.29, 0, 0.089, 0), deck, 0.003); const spulen: THREE.Group[] = [];
    for (const [x, voll] of [[-0.105, 0.068], [0.105, 0.046]]) { const s = new THREE.Group(); dazu(s, new THREE.CylinderGeometry(voll, voll, 0.012, 36), stoff("BandB", "#5a3626"), 0); const f = new THREE.Shape(); f.absarc(0, 0, 0.086, 0, Math.PI * 2, false); for (let i = 0; i < 3; i++) { const w = (i * Math.PI * 2) / 3, l = new THREE.Path(); l.absellipse(0.052 * Math.cos(w), 0.052 * Math.sin(w), 0.026, 0.021, 0, Math.PI * 2, true, w); f.holes.push(l); }
      dazu(s, new THREE.ExtrudeGeometry(f, { depth: 0.004, bevelEnabled: true, bevelSize: 0.0006, bevelThickness: 0.0006, bevelSegments: 1, curveSegments: 28 }).rotateX(-Math.PI / 2).translate(0, 0.008, 0), silber, 0.0035); dazu(s, new THREE.CylinderGeometry(0.013, 0.013, 0.026, 16).translate(0, 0.012, 0), dunkel, 0); s.position.set(x, 0.102, -0.045); g.add(s); spulen.push(s); }
    for (let i = 0; i < 5; i++) dazu(g, box(0.036, i === 1 ? 0.012 : 0.022, 0.034, -0.13 + i * 0.044, 0.104, 0.112), i === 1 ? stoff("FunkK", "#c8483c") : dunkel, 0.004); dazu(g, box(0.07, 0.006, 0.04, 0.135, 0.097, 0.112), leuchtbild("Pegel", 64, 32, 1.5, (c) => { c.fillStyle = "#ffe3a0"; c.fillRect(0, 0, 64, 32); c.fillStyle = "#c8101c"; c.fillRect(30, 4, 4, 24); }) as never, 0.004);
    g.userData.leben = (t: number) => { const u = (g.userData.werte as Record<string, number> | undefined)?.umdrehung, w = u === undefined ? t * 0.05 : u * 6.283; spulen[0].rotation.y = w; spulen[1].rotation.y = w * 1.5; };
  } },
  mikrofon: { note: "kleines Mikrofon auf Tischfuß, zeigt nach -z (weg von der Kamera)", punkte: { mitte: [0, 0.12, 0] }, bau: (g) => {
    dazu(g, new THREE.CylinderGeometry(0.045, 0.052, 0.014, 28).translate(0, 0.007, 0), stoff("FunkD", "#2c2c3a"), 0.005); dazu(g, new THREE.CylinderGeometry(0.007, 0.007, 0.1, 10).translate(0, 0.06, 0), stoff("FunkS", "#c9ccd6"), 0.004); dazu(g, new THREE.CapsuleGeometry(0.026, 0.05, 8, 20).rotateX(Math.PI / 2 - 0.25).translate(0, 0.128, -0.01), stoff("FunkS", "#c9ccd6"), 0.007); dazu(g, new THREE.CylinderGeometry(0.0285, 0.0285, 0.014, 24).rotateX(Math.PI / 2 - 0.25).translate(0, 0.127, -0.006), stoff("FunkK", "#c8483c"), 0);
  } },
  block: { schrift: 0.0172, note: "Notizblock, Seite zur Kamera: FERTIG: und ADRESSE:, beides leer. Ursprung unten links am Griff", punkte: { mitte: [0.055, 0.085, 0.02], feld: [0.065, 0.055, 0.022], rand: [0.14, 0.045, 0] }, bau: block("BlockLeer", [["FERTIG:", true], ["", false], ["ADRESSE:", true], ["?", false]]) },
  block_nachmittag: { schrift: 0.0146, note: "Notizblock: FERTIG: NACHMITTAG, ADRESSE: leer", punkte: { mitte: [0.055, 0.085, 0.02], feld: [0.065, 0.055, 0.022], rand: [0.14, 0.045, 0] }, bau: block("BlockNach", [["FERTIG:", true], ["Nachmittag", false], ["ADRESSE:", true], ["", false]]) },
  liste: { schrift: 0.012, note: "Klemmbrett mit Bankenliste und Haken, Seite zur Kamera, Ursprung in der Mitte", punkte: { mitte: [0, 0, 0.02], feld: [0.03, 0.0, 0.02] }, bau: (g) => {
    dazu(g, box(0.21, 0.29, 0.012), stoff("ListeB", "#9a6238")); dazu(g, new THREE.PlaneGeometry(0.182, 0.25).translate(0, -0.01, 0.0075), bild("Liste", 512, 700, (c) => { c.fillStyle = "#fffaf0"; c.fillRect(0, 0, 512, 700); c.fillStyle = "#241726"; c.font = `900 84px ${FONT}`; c.fillText("BANKEN", 40, 100); c.lineCap = "round"; for (let i = 0; i < 7; i++) { const y = 168 + i * 78; c.strokeStyle = "#241726"; c.lineWidth = 7; c.strokeRect(40, y - 26, 44, 44); c.strokeStyle = "#8f96ac"; c.lineWidth = 12; c.beginPath(); c.moveTo(116, y); c.lineTo(300 + ((i * 97) % 160), y); c.stroke(); if (i < 5) { c.strokeStyle = "#1f8a4c"; c.lineWidth = 15; c.beginPath(); c.moveTo(44, y - 6); c.lineTo(62, y + 16); c.lineTo(104, y - 40); c.stroke(); } } }), 0);
    dazu(g, box(0.09, 0.03, 0.022, 0, 0.138, 0.01), stoff("FunkS", "#c9ccd6"), 0.006);
  } },
  bleistift: { note: "gelber Bleistift, Spitze am Ursprung, Schaft nach oben rechts", punkte: { spitze: [0, 0, 0], griff: [0.028, 0.032, 0] }, bau: (g) => {
    const q = new THREE.Group(); dazu(q, new THREE.CylinderGeometry(0.007, 0.007, 0.12, 8).translate(0, 0.082, 0), stoff("Stift", "#f0b428"), 0.0045); dazu(q, new THREE.ConeGeometry(0.0075, 0.024, 8).rotateX(Math.PI).translate(0, 0.012, 0), stoff("StiftS", "#f3d3a0"), 0.003); dazu(q, new THREE.CylinderGeometry(0.0078, 0.0078, 0.016, 8).translate(0, 0.148, 0), stoff("StiftR", "#d8606a"), 0.0035); q.rotation.z = -0.72; g.add(q);
  } },
  walkie: { note: "Handfunkgerät der Zeit, Ziegelform mit Antenne, Front +z, Ursprung am Griff", punkte: { mitte: [0, 0, 0], antenne: [0.03, 0.42, 0], mikro: [0, 0.05, 0.03] }, bau: (g) => {
    dazu(g, box(0.092, 0.215, 0.052, 0, 0.02, 0), stoff("Walk", "#4b5a78")); dazu(g, box(0.07, 0.07, 0.006, 0, 0.078, 0.028), stoff("FunkS", "#c9ccd6"), 0.004); for (let i = 0; i < 4; i++) dazu(g, box(0.056, 0.006, 0.004, 0, 0.055 + i * 0.015, 0.033), stoff("FunkD", "#2c2c3a"), 0);
    dazu(g, knopf(0.012, 0.01, -0.02, 0.022, 0.03, 16), stoff("FunkK", "#c8483c"), 0.003); const l = flach(g, new THREE.SphereGeometry(0.008, 12, 8).translate(0.024, 0.022, 0.03), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 0.5, 0.3) })); dazu(g, new THREE.CylinderGeometry(0.0045, 0.0055, 0.31, 8).translate(0.03, 0.28, 0), stoff("FunkS", "#c9ccd6"), 0.0045); dazu(g, new THREE.SphereGeometry(0.009, 12, 8).translate(0.03, 0.437, 0), stoff("FunkS", "#c9ccd6"), 0.004);
    g.userData.leben = (t: number) => { l.visible = t % 40 < 27; };
  } },
  bluemchentasse: { note: "feine Teetasse mit Blümchen, Henkel nach rechts (+x), Ursprung am Boden", punkte: { henkel: [0.066, 0.04, 0], rand: [0, 0.075, 0], mitte: [0, 0.04, 0] }, bau: (g) => {
    const p: [number, number][] = [[0.026, 0], [0.03, 0.006], [0.028, 0.012], [0.044, 0.03], [0.054, 0.056], [0.058, 0.076], [0.053, 0.076], [0.046, 0.05], [0, 0.03]];
    dazu(g, new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), 40), bild("Bluemchen", 1024, 128, (c) => { c.fillStyle = "#fffaf2"; c.fillRect(0, 0, 1024, 128); for (let i = 0; i < 12; i++) { const x = 42 + i * 86, y = 48 + (i % 2) * 14; c.fillStyle = i % 2 ? "#e0607a" : "#5f8fd8"; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + 17 * Math.cos(k * 1.257), y + 13 * Math.sin(k * 1.257), 11, 0, 7); c.fill(); } c.fillStyle = "#f2c040"; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); } }));
    dazu(g, new THREE.TorusGeometry(0.021, 0.0055, 10, 24, Math.PI * 1.2).rotateZ(-Math.PI * 0.6).translate(0.05, 0.042, 0), stoff("Porz", "#fffaf2"), 0.006); dazu(g, new THREE.TorusGeometry(0.0565, 0.0028, 8, 40).rotateX(Math.PI / 2).translate(0, 0.076, 0), stoff("GoldR", "#e0a83a"), 0); dazu(g, new THREE.CylinderGeometry(0.05, 0.05, 0.003, 36).translate(0, 0.064, 0), stoff("Tee", "#a85a24"), 0);
  } },
  schluesselbund: { note: "großer Schlüsselbund am Ring, Ursprung am Ring, Schlüssel hängen", punkte: { mitte: [0, 0, 0], bart: [0, -0.15, 0] }, bau: (g) => {
    const m = stoff("Schl", "#e0a83a"), s = stoff("FunkS", "#c9ccd6"); dazu(g, new THREE.TorusGeometry(0.032, 0.0055, 10, 28).translate(0, -0.03, 0), s, 0.005);
    for (const [w, l, mat] of [[-0.55, 0.085, s], [-0.2, 0.105, m], [0.16, 0.12, m], [0.52, 0.09, s]] as [number, number, THREE.Material][]) { const q = new THREE.Group(); dazu(q, new THREE.TorusGeometry(0.0155, 0.0052, 8, 20).translate(0, -0.012, 0), mat, 0.0045); dazu(q, box(0.0085, l, 0.007, 0, -0.026 - l / 2, 0), mat, 0.0045); for (const y of [0.012, 0.03]) dazu(q, box(0.022, 0.0085, 0.007, 0.014, -0.026 - l + y, 0), mat, 0.0045); q.position.set(0.032 * Math.sin(w), -0.03 - 0.032 * Math.cos(w), 0.004); q.rotation.z = w * 0.8; g.add(q); }
  } },
  tresorschluessel: { note: "ein großer Schlüssel, am Ring hängen zwei kleine senkrecht nach unten, egal wie die Hand ihn hält. Ursprung am Griff, Bart bei −y. stand/lauf: drehen in Grad um die eigene Achse", punkte: { mitte: [0, 0, 0], bart: [0, -0.165, 0], griff: [0, 0.01, 0] }, bau: (g) => {
    const gold = stoff("Schl", "#e0a83a"), s = stoff("FunkS", "#c9ccd6"), q = new THREE.Group(), r = new THREE.Group(); g.add(q); g.add(r);
    dazu(q, new THREE.TorusGeometry(0.029, 0.0085, 10, 28).translate(0, 0.022, 0), gold, 0.005); dazu(q, new THREE.CylinderGeometry(0.0085, 0.0085, 0.155, 14).translate(0, -0.085, 0), gold, 0.005); dazu(q, new THREE.CylinderGeometry(0.0135, 0.0135, 0.012, 16).translate(0, -0.016, 0), gold, 0.004); for (const y of [-0.158, -0.134]) dazu(q, box(0.034, 0.013, 0.009, 0.02, y, 0), gold, 0.005);
    r.position.set(0, 0.05, 0); dazu(r, new THREE.TorusGeometry(0.023, 0.0042, 8, 24).translate(0, -0.016, 0), s, 0.004); for (const [w, l] of [[-0.2, 0.07], [0.24, 0.085]]) { const k = new THREE.Group(); dazu(k, new THREE.TorusGeometry(0.0125, 0.0045, 8, 18).translate(0, -0.01, 0), s, 0.004); dazu(k, box(0.0085, l, 0.006, 0, -0.022 - l / 2, 0), s, 0.004); dazu(k, box(0.017, 0.009, 0.006, 0.01, -0.016 - l, 0), s, 0.004); k.position.set(0.018 * Math.sin(w), -0.036, 0.006 * Math.sign(w)); k.rotation.z = w * 0.7; r.add(k); }
    g.userData.leben = (t: number) => { const d = ((g.userData.werte as Record<string, number> | undefined)?.drehen ?? 0) * (Math.PI / 180); q.rotation.y = d; r.quaternion.copy(g.quaternion).invert().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), 0.07 * Math.sin(t * 0.19) + 0.35 * Math.sin(d))); };
  } },
  tuerschloss: { note: "aufgesetztes Türschloss in Greifhöhe, Rückseite bei z = 0, schaut nach +z. Passt auf jede Tür. stand/lauf: drehen in Grad", punkte: { mitte: [0, 0, 0.05], loch: [0, 0, 0.066] }, bau: (g) => {
    const m = stoff("SchlossM", "#c98f35"), d = stoff("FunkD", "#2c2c3a"), h = stoff("SchlossH", "#e8bd62"); dazu(g, box(0.17, 0.25, 0.028, 0, 0, 0.014), m, 0.006); for (const x of [-1, 1]) for (const y of [-1, 1]) dazu(g, knopf(0.01, 0.01, x * 0.066, y * 0.105, 0.031), h, 0.003);
    const k = new THREE.Group(); g.add(k); dazu(k, knopf(0.058, 0.034, 0, 0, 0.042), h, 0.006); dazu(k, knopf(0.021, 0.006, 0, 0.006, 0.06), d, 0); dazu(k, box(0.016, 0.046, 0.006, 0, -0.016, 0.06), d, 0); g.userData.leben = () => { k.rotation.z = -((g.userData.werte as Record<string, number> | undefined)?.drehen ?? 0) * (Math.PI / 180); };
  } },
} satisfies Record<string, { note: string; schrift?: number; punkte: Record<string, V3>; bau: Bau["bau"] }>;
