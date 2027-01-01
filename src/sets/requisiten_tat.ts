// Dinge für den Bankraub, die sich selbst verändern: Schrift, die beim Schreiben entsteht, Hände von oben, Telefon, Beweisstücke.
// Der Plan steuert sie über „lauf“ (docs/FIGUREN.md): userData.werte enthält die Stände, `leben` zeichnet danach. Stift und Strich kommen
// aus derselben Rechnung, deshalb kann die Spitze nie neben der Schrift liegen.
import * as THREE from "three";
import { lam } from "../videos/pigeon/build";
import { ctex } from "../videos/pigeon/paint";
import { NOINK } from "../videos/pigeon/ink";
import { twoTone } from "../videos/pigeon/shade";
import { V3 } from "../lib/room";
import { dazu, stoff, type Bau } from "./requisiten";

type P2 = [number, number];
const FONT = '"Arial Rounded MT Bold", Arial, sans-serif', HAND = '"Bradley Hand", "Comic Sans MS", cursive', TINTE = "#241726";
const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const bild = (key: string, w: number, h: number, mal: (g: CanvasRenderingContext2D) => void) => lam(`rt${key}`, () => ({ map: ctex(`rt${key}`, w, h, mal) }));
export const werte = (g: THREE.Object3D) => (g.userData.werte ?? {}) as Record<string, number>;
const k01 = (x: number) => Math.max(0, Math.min(1, x));
/** Blatt, das neu gezeichnet wird, sobald sich ein Stand ändert */
const blatt = (w: number, h: number, mal: (g: CanvasRenderingContext2D, v: number[]) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d")!, map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  let alt = ""; const zeichne = (...v: number[]) => { const k = v.map((x) => x.toFixed(3)).join(); if (k === alt) return; alt = k; g.setTransform(1, 0, 0, 1, 0, 0); mal(g, v); map.needsUpdate = true; };
  return { mat: twoTone(new THREE.MeshLambertMaterial({ map })), zeichne };
};
/** Stück einer Linie bis zum Anteil u, dazu der Endpunkt */
const linieBis = (g: CanvasRenderingContext2D | null, P: P2[], u: number): P2 => {
  const L = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])), ganz = L.reduce((a, b) => a + b, 0); let rest = ganz * k01(u), e = P[0]; g?.beginPath(); g?.moveTo(...P[0]);
  for (let i = 0; i < L.length && rest > 0; i++) { const q = Math.min(1, rest / L[i]); e = [P[i][0] + (P[i + 1][0] - P[i][0]) * q, P[i][1] + (P[i + 1][1] - P[i][1]) * q]; g?.lineTo(...e); rest -= L[i]; } if (u > 0) g?.stroke(); return e;
};

/** Hand von oben, liegt in der Ebene y = 0, Finger nach -z, Arm nach +z. seite 1 = rechte Hand (Daumen bei -x). beuge(0) flach, beuge(1) zur Faust */
const hand = (haut: string, aermel: string, bund: string, seite: 1 | -1) => {
  const g = new THREE.Group(), h = stoff("H" + haut, haut), kn: { a: THREE.Group; b: THREE.Group }[] = [];
  dazu(g, new THREE.SphereGeometry(1, 28, 20).scale(0.045, 0.02, 0.052), h);
  for (let i = 0; i < 4; i++) { const a = new THREE.Group(), b = new THREE.Group(), l = [0.03, 0.036, 0.034, 0.026][seite > 0 ? i : i]; a.position.set(seite * (-0.031 + i * 0.0205), 0.002, -0.042 + 0.006 * Math.abs(i - 1.3)); a.rotation.y = -seite * (i - 1.5) * 0.09; dazu(a, new THREE.CapsuleGeometry(0.0108, l, 6, 14).rotateX(Math.PI / 2).translate(0, 0, -l / 2), h); b.position.z = -l - 0.004; dazu(b, new THREE.CapsuleGeometry(0.0102, l * 0.75, 6, 14).rotateX(Math.PI / 2).translate(0, 0, -l * 0.4), h); a.add(b); g.add(a); kn.push({ a, b }); }
  const d = new THREE.Group(); d.position.set(-seite * 0.037, -0.004, -0.004); d.rotation.y = seite * 0.72; dazu(d, new THREE.CapsuleGeometry(0.0125, 0.038, 6, 14).rotateX(Math.PI / 2).translate(0, 0, -0.024), h); g.add(d);
  dazu(g, new THREE.CylinderGeometry(0.034, 0.036, 0.03, 26).rotateX(Math.PI / 2).translate(0, 0.004, 0.062), stoff("B" + bund, bund)); dazu(g, new THREE.CylinderGeometry(0.043, 0.06, 0.52, 26).rotateX(Math.PI / 2).translate(0, 0.008, 0.33), stoff("A" + aermel, aermel));
  return { g, beuge: (u: number) => { for (const { a, b } of kn) { a.rotation.x = -0.95 * u; b.rotation.x = -1.25 * u; } d.rotation.x = -0.35 * u; } };
};
/** Hand mit Stift, Ursprung ist die Spitze */
const schreibhand = (haut: string, aermel: string, bund: string, stift: string) => {
  const g = new THREE.Group(), s = new THREE.Group(), { g: h, beuge } = hand(haut, aermel, bund, 1); beuge(0.72); h.scale.setScalar(0.84); h.position.set(0.078, 0.034, 0.082); h.rotation.set(0.1, 0.55, 0); g.add(h);
  dazu(s, new THREE.CylinderGeometry(0.0062, 0.0062, 0.125, 10).translate(0, 0.082, 0), stoff("St" + stift, stift), 0.0045); dazu(s, new THREE.ConeGeometry(0.0064, 0.02, 10).rotateX(Math.PI).translate(0, 0.01, 0), stoff("StiftS", "#f3d3a0"), 0.003); s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0.52, 0.7, 0.5).normalize()); g.add(s); return g;
};

/** Block von oben: 0,2 × 0,27 m. Einheiten auf dem Blatt: 512 × 690 */
const BW = 0.2, BH = 0.27, aufBlock = ([x, y]: P2): V3 => [(x / 512 - 0.5) * BW, 0.0165, (y / 690 - 0.5) * BH];
const ZEILE = { nach: { x: 44, y: 268, b: 400, text: "Nachmittag" }, ort: { x: 44, y: 572, b: 420, text: "Baker Street" } };
const STRICH: P2[] = [[40, 300], [448, 290], [452, 306], [60, 318]];
const mitSchrift = ({ x, y, b }: { x: number; y: number; b: number }, u: number): P2 => [x + b * u, y - 26 + 26 * Math.sin(u * 62)];
const VERTRAG = { w: 0.34, h: 0.46 }, aufVertrag = ([x, y]: P2): V3 => [(x / 720 - 0.5) * VERTRAG.w, 0.004, (y / 974 - 0.5) * VERTRAG.h];
/** Unterschrift: Schwung, Schleifen, langer Auslauf. Kein lesbarer Name, wir erfinden keinen */
const ZUG: P2[] = (() => { const P: P2[] = []; for (let i = 0; i <= 26; i++) { const w = (i / 26) * 5.4 - 2.2; P.push([176 + 52 * Math.cos(w), 770 + 62 * Math.sin(w)]); } for (let i = 0; i <= 90; i++) { const u = i / 90; P.push([190 + 330 * u + 16 * Math.sin(u * 40), 800 - 30 * Math.sin(u * 40) * (1 - u * 0.55) - 8 * u]); } for (let i = 1; i <= 16; i++) { const u = i / 16; P.push([520 + 90 * Math.sin(u * 1.57), 792 + 42 * u]); } for (let i = 1; i <= 14; i++) P.push([610 - 420 * (i / 14), 834 + 8 * Math.sin(i)]); return P; })(), IPUNKT: P2 = [404, 718];

const silhouette = (g: CanvasRenderingContext2D, w: number, h: number) => { g.beginPath(); g.arc(w / 2, h * 0.36, w * 0.17, 0, 7); g.stroke(); g.beginPath(); g.moveTo(w * 0.18, h * 0.86); g.bezierCurveTo(w * 0.18, h * 0.55, w * 0.82, h * 0.55, w * 0.82, h * 0.86); g.stroke(); };
const SCHWARZ = "#2c2c3a", STAHL = "#c9ccd6", HOLZ = "#b8773f";

export const TAT = {
  block_liegt: { schrift: 0.02, note: "Notizblock flach auf dem Tisch mit schreibender Hand. lauf: schrift (Nachmittag, doppelt unterstrichen), ort (Baker Street), hand (0 weg, 1 am Blatt), zu (klappt zu), tippt", punkte: { mitte: [0, 0.02, 0], feld: [-0.02, 0.02, 0.085], oben: [0, 0.02, -0.1] }, bau: (g) => {
    dazu(g, box(BW + 0.014, 0.016, BH + 0.014, 0, 0.004, 0), stoff("BlockR", "#a8323c")); dazu(g, box(BW, 0.008, BH, 0, 0.0115, 0), stoff("BlockP", "#fff4d2"), 0);
    const B = blatt(512, 690, (c, [s, o]) => {
      c.fillStyle = "#fff4d2"; c.fillRect(0, 0, 512, 690); c.strokeStyle = "#a9c3d6"; c.lineWidth = 4; for (let y = 120; y < 680; y += 76) { c.beginPath(); c.moveTo(18, y); c.lineTo(494, y); c.stroke(); }
      c.fillStyle = TINTE; c.textBaseline = "alphabetic"; c.font = `900 82px ${FONT}`; c.fillText("FERTIG:", 34, 150, 440); c.fillText("ADRESSE:", 34, 460, 440); c.font = `700 92px ${HAND}`; c.lineCap = "round";
      const zeile = (z: typeof ZEILE.nach, u: number) => { if (u <= 0) return; c.save(); c.beginPath(); c.rect(z.x - 10, z.y - 110, 10 + (z.b + 14) * Math.min(1, u), 160); c.clip(); c.fillStyle = "#2a3f9a"; c.fillText(z.text, z.x, z.y, z.b); c.restore(); };
      zeile(ZEILE.nach, s / 0.72); c.strokeStyle = "#2a3f9a"; c.lineWidth = 9; if (s > 0.74) linieBis(c, STRICH, (s - 0.74) / 0.26); zeile(ZEILE.ort, o);
    });
    dazu(g, new THREE.PlaneGeometry(BW - 0.004, BH - 0.004).rotateX(-Math.PI / 2).translate(0, 0.0158, 0), B.mat, 0); for (let i = 0; i < 8; i++) dazu(g, new THREE.TorusGeometry(0.01, 0.0028, 8, 14).rotateY(Math.PI / 2).translate(-0.077 + i * 0.022, 0.013, -BH / 2 - 0.004), stoff("BlockD", "#69728f"), 0);
    const deckel = new THREE.Group(); deckel.position.set(0, 0.018, -BH / 2 - 0.006); dazu(deckel, box(BW + 0.014, 0.006, BH + 0.014, 0, 0, BH / 2 + 0.006), stoff("BlockR", "#a8323c")); dazu(deckel, box(0.09, 0.001, 0.05, 0, 0.0038, BH * 0.42), stoff("BlockP", "#fff4d2"), 0); g.add(deckel);
    const H = schreibhand("#f1c7a4", "#b07d47", "#f4eedf", "#f0b428"); g.add(H);
    g.userData.leben = () => {
      const w = werte(g), s = w.schrift ?? 0, o = w.ort ?? 0, da = w.hand ?? 1, zu = w.zu ?? 0; B.zeichne(s, o); deckel.rotation.x = -Math.PI * 1.02 * (1 - zu); deckel.position.y = 0.018 + 0.004 * zu;
      const warten = aufBlock([70, 556]), schreibt = o > 0 ? aufBlock(mitSchrift(ZEILE.ort, o)) : s < 0.72 ? aufBlock(mitSchrift(ZEILE.nach, s / 0.72)) : aufBlock(linieBis(null, STRICH, (s - 0.74) / 0.26));
      const q = w.zeigt ?? (s > 0 ? 0 : 1), a = o > 0 ? schreibt : (schreibt.map((x, i) => x + (warten[i] - x) * q) as V3), hoch = o > 0 || (s > 0 && q <= 0) ? 0 : 0.014 * Math.min(1, 4 * q) + 0.012 * (w.tippt ?? 0);
      H.position.set(a[0] + 0.32 * (1 - da), a[1] + hoch + 0.05 * (1 - da), a[2] + 0.36 * (1 - da)); H.visible = da > 0.01;
    };
  } },
  vertrag: { schrift: 0.02, note: "Mietvertrag flach auf dem Tisch, Hand im Handschuh unterschreibt. lauf: zug (Unterschrift), punkt (i-Punkt), hand (0 weg, 1 am Blatt)", punkte: { mitte: [0, 0.004, 0], feld: [0.02, 0.004, 0.14] }, bau: (g) => {
    const B = blatt(720, 974, (c, [z, p]) => {
      c.fillStyle = "#fffaf0"; c.fillRect(0, 0, 720, 974); c.strokeStyle = "#c8a45a"; c.lineWidth = 8; c.strokeRect(24, 24, 672, 926); c.fillStyle = TINTE; c.textAlign = "center"; c.font = `900 86px ${FONT}`; c.fillText("MIETVERTRAG", 360, 150, 610); c.font = `900 44px ${FONT}`; c.fillText("LADEN, BAKER STREET", 360, 218, 560); c.textAlign = "left";
      c.fillStyle = "#a9adbd"; for (let i = 0; i < 8; i++) c.fillRect(74, 276 + i * 44, i % 4 === 3 ? 330 : 572 - ((i * 53) % 60), 15); c.fillStyle = "#c8283a"; c.beginPath(); c.arc(592, 700, 44, 0, 7); c.fill(); c.fillStyle = "#e8606a"; c.beginPath(); c.arc(592, 700, 28, 0, 7); c.fill();
      c.fillStyle = TINTE; c.fillRect(74, 866, 572, 5); c.font = `900 34px ${FONT}`; c.fillText("Unterschrift", 74, 914, 300); c.strokeStyle = "#2a3f9a"; c.lineWidth = 11; c.lineCap = c.lineJoin = "round"; if (z > 0) linieBis(c, ZUG, z); if (p > 0.5) { c.fillStyle = "#2a3f9a"; c.beginPath(); c.arc(...IPUNKT, 11, 0, 7); c.fill(); }
    });
    dazu(g, box(VERTRAG.w, 0.003, VERTRAG.h, 0, 0.0015, 0), stoff("VertragP", "#fffaf0"), 0.004); dazu(g, new THREE.PlaneGeometry(VERTRAG.w, VERTRAG.h).rotateX(-Math.PI / 2).translate(0, 0.0036, 0), B.mat, 0); const H = schreibhand("#7a4a5a", "#38405e", "#5a3444", "#2f5f9e"); g.add(H);
    g.userData.leben = () => { const w = werte(g), z = w.zug ?? 0, p = w.punkt ?? 0, da = w.hand ?? 1; B.zeichne(z, p); const a = aufVertrag(linieBis(null, ZUG, z)), i = aufVertrag(IPUNKT), q = k01(p * 2), t = a.map((x, n) => x + (i[n] - x) * q) as V3, hoch = z <= 0 ? 0.02 : 0.05 * Math.sin(Math.PI * k01(p * 2)) + (p > 0.55 ? 0.02 * k01((p - 0.55) / 0.3) : 0); H.position.set(t[0] + 0.3 * (1 - da), t[1] + hoch + 0.08 * (1 - da), t[2] + 0.34 * (1 - da)); H.visible = da > 0.01; };
  } },
  handschuh_r: { note: "rechte Hand im Handschuh von oben, Finger nach -z, Arm nach +z. lauf: greift 0 bis 1", punkte: { mitte: [0, 0, 0], finger: [0, 0, -0.09] }, bau: (g) => { const h = hand("#7a4a5a", "#38405e", "#5a3444", 1); g.add(h.g); g.userData.leben = () => h.beuge(werte(g).greift ?? 0.3); } },
  handschuh_l: { note: "linke Hand im Handschuh von oben, Finger nach -z, Arm nach +z. lauf: greift 0 bis 1", punkte: { mitte: [0, 0, 0], finger: [0, 0, -0.09] }, bau: (g) => { const h = hand("#4f7a86", "#5a4a3c", "#3a5a66", -1); g.add(h.g); g.userData.leben = () => h.beuge(werte(g).greift ?? 0.3); } },
  butterbrot: { note: "belegtes Brot, diagonal geschnitten, liegt. lauf: biss 0 bis 1 (ab 0,5 fehlt eine Ecke)", punkte: { mitte: [0, 0.02, 0] }, bau: (g) => {
    const form = (biss: boolean) => { const s = new THREE.Shape(); s.moveTo(-0.075, 0.05); if (biss) { s.lineTo(0.028, 0.05); s.absarc(0.05, 0.036, 0.026, 2.6, 5.4, false); s.lineTo(0.048, -0.002); } else s.lineTo(0.075, 0.05); s.lineTo(-0.075, -0.075); s.closePath(); return s; }, lage = (biss: boolean) => { const q = new THREE.Group(); for (const [y, h, f, gr] of [[0, 0.017, "#e9b978", 1], [0.017, 0.006, "#f2c832", 1.05], [0.023, 0.006, "#e8707a", 1.03], [0.029, 0.005, "#6fae4a", 1.08], [0.034, 0.017, "#e9b978", 1]] as [number, number, string, number][]) dazu(q, new THREE.ExtrudeGeometry(form(biss), { depth: h, bevelEnabled: true, bevelSize: 0.0006, bevelThickness: 0.0006, bevelSegments: 1 }).rotateX(-Math.PI / 2).scale(gr, 1, gr).translate(0, y, 0), stoff("Brot" + f, f), y ? (y > 0.03 ? 0.006 : 0.003) : 0.006); return q; };
    const a = lage(false), b = lage(true); g.add(a, b); g.userData.leben = () => { const u = (werte(g).biss ?? 0) >= 0.5; a.visible = !u; b.visible = u; };
  } },
  brotpapier: { note: "aufgefaltetes Butterbrotpapier, liegt", punkte: { mitte: [0, 0.003, 0] }, bau: (g) => { const s = new THREE.PlaneGeometry(0.34, 0.3, 6, 6).rotateX(-Math.PI / 2), p = s.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, 0.003 + 0.01 * Math.abs(Math.sin(i * 2.7))); s.computeVertexNormals(); dazu(g, s, stoff("BrotP", "#f4ead2", true), 0); } },
  taschenlampe: { note: "Metalltaschenlampe, liegt, leuchtet nach -z", punkte: { mitte: [0, 0.025, 0] }, bau: (g) => { dazu(g, new THREE.CylinderGeometry(0.02, 0.02, 0.15, 24).rotateX(Math.PI / 2).translate(0, 0.026, 0.03), stoff("Lampe", "#c8483c")); dazu(g, new THREE.CylinderGeometry(0.034, 0.021, 0.045, 24).rotateX(-Math.PI / 2).translate(0, 0.034, -0.065), stoff("FunkS", STAHL)); const l = new THREE.Mesh(new THREE.CircleGeometry(0.03, 24).rotateY(Math.PI).translate(0, 0.034, -0.0885), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.6, 1.7) })); l.layers.set(NOINK); g.add(l); } },
  telefon: { note: "Tischtelefon der Zeit mit Wählscheibe, ohne Hörer. lauf: waehlt (Drehung in Umdrehungen), klingelt 0 bis 1", punkte: { mitte: [0, 0.07, 0], scheibe: [0, 0.085, 0.075], gabel: [0, 0.14, -0.03] }, bau: (g) => {
    const s = new THREE.Shape(); s.moveTo(-0.09, 0); s.lineTo(0.1, 0); s.lineTo(0.092, 0.03); s.lineTo(-0.005, 0.105); s.lineTo(-0.065, 0.11); s.lineTo(-0.09, 0.05); const rot = stoff("Tel", "#c23a34"); dazu(g, new THREE.ExtrudeGeometry(s, { depth: 0.18, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 3 }).translate(0, 0.006, -0.09).rotateY(-Math.PI / 2), rot);
    const d = new THREE.Group(); d.position.set(0, 0.081, 0.055); d.rotation.x = -0.9; const sch = new THREE.Group(); d.add(sch); dazu(d, new THREE.CylinderGeometry(0.058, 0.058, 0.006, 36).rotateX(Math.PI / 2), stoff("TelW", "#fff3d6"), 0.004); dazu(sch, new THREE.RingGeometry(0.022, 0.056, 36).translate(0, 0, 0.007), stoff("TelS", SCHWARZ, true), 0); for (let i = 0; i < 10; i++) { const w = 0.7 + i * 0.5; dazu(sch, new THREE.CircleGeometry(0.0072, 14).translate(0.043 * Math.cos(w), 0.043 * Math.sin(w), 0.008), stoff("TelW", "#fff3d6"), 0); } g.add(d); for (const x of [-0.05, 0.05]) dazu(g, box(0.02, 0.026, 0.05, x, 0.124, -0.03), rot, 0.006);
    g.userData.leben = (t: number) => { const w = werte(g); sch.rotation.z = -(w.waehlt ?? 0) * 6.283; g.children[0].position.x = 0.002 * (w.klingelt ?? 0) * Math.sin(t * 2.6); };
  } },
  hoerer: { note: "Telefonhörer, quer (+x zu +y gedreht = senkrecht), Muscheln nach -y, Ursprung am Griff", punkte: { mitte: [0, 0, 0], ohr: [0.09, -0.03, 0], mund: [-0.09, -0.03, 0] }, bau: (g) => { const r = stoff("Tel", "#c23a34"); dazu(g, new THREE.CapsuleGeometry(0.0165, 0.15, 8, 20).rotateZ(Math.PI / 2), r); for (const x of [-0.088, 0.088]) { dazu(g, new THREE.CylinderGeometry(0.03, 0.034, 0.034, 26).translate(x, -0.022, 0), r); dazu(g, new THREE.CylinderGeometry(0.028, 0.028, 0.004, 26).translate(x, -0.041, 0), stoff("TelS", SCHWARZ), 0); } } },
  keks: { note: "runder Butterkeks. lauf: weich 0 bis 1 (ab 0,5 fehlt die untere Hälfte)", punkte: { mitte: [0, 0, 0] }, bau: (g) => { const f = bild("Keks", 128, 128, (c) => { c.fillStyle = "#e3a552"; c.fillRect(0, 0, 128, 128); c.fillStyle = "#b87430"; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(30 + (i % 3) * 34, 30 + Math.floor(i / 3) * 34, 6, 0, 7); c.fill(); } }), st = stoff("KeksR", "#e3a552"), a = new THREE.Group(), b = new THREE.Group(); dazu(a, new THREE.CylinderGeometry(0.036, 0.036, 0.011, 30).rotateX(Math.PI / 2), st); dazu(a, new THREE.CircleGeometry(0.034, 30).translate(0, 0, 0.0062), f, 0); dazu(b, new THREE.CylinderGeometry(0.036, 0.036, 0.011, 24, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2), st); g.add(a, b); g.userData.leben = () => { const u = (werte(g).weich ?? 0) >= 0.5; a.visible = !u; b.visible = u; }; } },
  keksdose: { note: "runde Blechdose mit Keksen, offen", punkte: { mitte: [0, 0.05, 0], rand: [0, 0.085, 0] }, bau: (g) => { dazu(g, new THREE.CylinderGeometry(0.088, 0.085, 0.075, 36).translate(0, 0.0375, 0), bild("Dose", 512, 64, (c) => { c.fillStyle = "#2f6f86"; c.fillRect(0, 0, 512, 64); for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? "#f0c65a" : "#fff3d6"; c.beginPath(); c.arc(22 + i * 43, 32, 13, 0, 7); c.fill(); } })); dazu(g, new THREE.CylinderGeometry(0.08, 0.08, 0.004, 32).translate(0, 0.066, 0), stoff("DoseI", "#5a3a2c"), 0); for (let i = 0; i < 6; i++) dazu(g, new THREE.CylinderGeometry(0.03, 0.03, 0.009, 22).rotateX(0.5 + i * 0.3).translate(0.036 * Math.cos(i), 0.083, 0.036 * Math.sin(i)), stoff("KeksR", "#e3a552"), 0.005); } },
  schaufel: { note: "kurze Schaufel, liegt, Blatt nach -z, Erde daran", punkte: { blatt: [0, 0.02, -0.3], mitte: [0, 0.02, 0], griff: [0, 0.03, 0.28] }, bau: (g) => {
    const s = new THREE.Shape(); s.moveTo(-0.075, 0.09); s.lineTo(0.075, 0.09); s.lineTo(0.08, -0.04); s.quadraticCurveTo(0.06, -0.12, 0, -0.145); s.quadraticCurveTo(-0.06, -0.12, -0.08, -0.04); s.closePath(); dazu(g, new THREE.ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: true, bevelSize: 0.0006, bevelThickness: 0.0006, bevelSegments: 1, curveSegments: 14 }).rotateX(Math.PI / 2).translate(0, 0.014, -0.14), stoff("Blatt", "#8f9dba")); dazu(g, new THREE.SphereGeometry(1, 18, 12).scale(0.052, 0.013, 0.055).translate(0.008, 0.017, -0.19), stoff("Erde", "#6a4436"), 0.006); for (const [x, z] of [[-0.05, -0.12], [0.055, -0.13], [0.03, -0.09]]) dazu(g, new THREE.DodecahedronGeometry(0.012).translate(x, 0.018, z), stoff("Erde", "#6a4436"), 0.005);
    dazu(g, new THREE.CylinderGeometry(0.0135, 0.0135, 0.36, 18).rotateX(Math.PI / 2).translate(0, 0.024, 0.11), stoff("Stiel", HOLZ)); dazu(g, new THREE.CylinderGeometry(0.0125, 0.0125, 0.1, 16).rotateZ(Math.PI / 2).translate(0, 0.024, 0.335), stoff("Stiel", HOLZ)); for (const x of [-0.043, 0.043]) dazu(g, new THREE.CapsuleGeometry(0.009, 0.045, 5, 12).rotateX(Math.PI / 2).translate(x * 0.85, 0.024, 0.31), stoff("FunkS", STAHL));
  } },
  kalenderblatt: { schrift: 0.02, note: "Kalenderblatt, liegt: Samstag und Sonntag angekreuzt. lauf: kreuz 0 bis 1", punkte: { mitte: [0, 0.004, 0] }, bau: (g) => {
    const B = blatt(512, 512, (c, [k]) => { c.fillStyle = "#fffaf0"; c.fillRect(0, 0, 512, 512); c.fillStyle = "#c8283a"; c.fillRect(0, 0, 512, 118); c.fillStyle = "#fffaf0"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `900 78px ${FONT}`; c.fillText("SEPTEMBER", 256, 64, 460); c.fillStyle = TINTE; c.font = `900 92px ${FONT}`; ["SA", "SO"].forEach((t, i) => c.fillText(t, 140 + i * 232, 196)); c.font = `900 168px ${FONT}`; ["11", "12"].forEach((t, i) => c.fillText(t, 140 + i * 232, 346)); c.fillStyle = "#c9c2b4"; c.fillRect(253, 140, 6, 340); c.strokeStyle = "#2f7a4a"; c.lineWidth = 24; c.lineCap = "round"; [140, 372].forEach((x, i) => { const u = k01(k * 2 - i); if (u > 0) linieBis(c, [[x - 84, 270], [x + 84, 440]], u * 2); if (u > 0.5) linieBis(c, [[x + 84, 270], [x - 84, 440]], u * 2 - 1); }); });
    dazu(g, box(0.27, 0.004, 0.27, 0, 0.002, 0), stoff("VertragP", "#fffaf0"), 0.005); dazu(g, new THREE.PlaneGeometry(0.268, 0.268).rotateX(-Math.PI / 2).translate(0, 0.0046, 0), B.mat, 0); g.userData.leben = () => B.zeichne(werte(g).kreuz ?? 1);
  } },
  akte: { note: "Karteikarte, liegt: nur ein gestrichelter Umriss. lauf: stempel 0 bis 1 (GEFASST)", punkte: { mitte: [0, 0.004, 0] }, bau: (g) => {
    const B = blatt(320, 420, (c, [s]) => { c.fillStyle = "#f3dfb4"; c.fillRect(0, 0, 320, 420); c.fillStyle = "#e2c890"; c.fillRect(0, 0, 320, 44); c.strokeStyle = "#5a4a5e"; c.lineWidth = 9; c.lineCap = "round"; c.setLineDash([20, 18]); silhouette(c, 320, 420); c.setLineDash([]); if (s > 0.5) { c.save(); c.translate(160, 256); c.rotate(-0.3); c.strokeStyle = c.fillStyle = "#c8283a"; c.lineWidth = 11; c.strokeRect(-140, -44, 280, 88); c.font = `900 62px ${FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("GEFASST", 0, 4, 254); c.restore(); } });
    dazu(g, box(0.17, 0.004, 0.223, 0, 0.002, 0), stoff("Akte", "#f3dfb4"), 0.006); dazu(g, new THREE.PlaneGeometry(0.168, 0.221).rotateX(-Math.PI / 2).translate(0, 0.0046, 0), B.mat, 0); g.userData.leben = () => B.zeichne(werte(g).stempel ?? 0);
  } },
  gartenschere: { note: "Gartenschere, Ursprung am Griff, Klingen nach oben", punkte: { mitte: [0, 0, 0] }, bau: (g) => { for (const s of [-1, 1]) { dazu(g, new THREE.CapsuleGeometry(0.011, 0.11, 6, 14).rotateZ(s * 0.22).translate(s * 0.026, -0.03, 0), stoff("Schere", "#d8503c")); const k = new THREE.Shape(); k.moveTo(0, 0); k.lineTo(s * 0.03, 0.03); k.lineTo(s * 0.012, 0.13); k.lineTo(-s * 0.004, 0.05); dazu(g, new THREE.ExtrudeGeometry(k, { depth: 0.006, bevelEnabled: true, bevelSize: 0.0006, bevelThickness: 0.0006, bevelSegments: 1 }).translate(0, 0.03, s * 0.003), stoff("FunkS", STAHL)); } } },
  angel: { note: "Angelrute, Ursprung am Griff, Rute nach oben", punkte: { mitte: [0, 0, 0] }, bau: (g) => { dazu(g, new THREE.CylinderGeometry(0.004, 0.011, 1.5, 10).translate(0, 0.62, 0), stoff("Stiel", HOLZ), 0.006); dazu(g, new THREE.CylinderGeometry(0.028, 0.028, 0.03, 20).rotateX(Math.PI / 2).translate(0.03, 0.09, 0), stoff("FunkS", STAHL)); dazu(g, new THREE.SphereGeometry(0.022, 16, 12).translate(0.05, 1.0, 0.01), stoff("Schwimmer", "#d8303c"), 0.006); } },
} satisfies Record<string, { note: string; schrift?: number; punkte: Record<string, V3>; bau: Bau["bau"] }>;
