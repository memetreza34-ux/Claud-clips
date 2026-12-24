// Library place "buehne": a festive award stage in a small theatre. Raised stage with red curtains, a lectern with a
// microphone, a big banner board over the stage, spotlights, rows of red seats in front. Built 2026-12-12 for the Ig
// Nobel ceremony of the toast clip; the Blender twin (scripts/blender/sets/buehne.py) draws the final picture.
// Effect "flieger": paper planes fly over the stage (an Ig Nobel tradition). Board: banner.
import * as THREE from "three";
import { Batch, V, boxGeo, lam } from "../videos/pigeon/build";
import { addLamp } from "../lib/lamps";
import { ctex } from "../videos/pigeon/paint";
import { NOINK } from "../videos/pigeon/ink";
import { LiveCanvas, V3 } from "../lib/room";
import { PlaceDef, PlaceWorld } from "./place";

const box = (batch: Batch, material: THREE.Material, lo: V3, hi: V3) => batch.add(boxGeo(V(...lo), V(...hi), 0, true), material);
export const STAGE_Y = 0.6;
/** paper planes of effect "flieger": start, end, frames, delay */
export const PLANES: [V3, V3, number][] = [
  [[3.2, 3.0, 1.5], [-1.5, 0.75, -1.4], 0], [[-3.0, 3.2, 2.0], [0.8, 0.7, -1.9], 6], [[2.0, 3.4, 2.5], [-0.4, 0.68, -2.1], 12],
  [[-2.4, 3.0, 1.0], [1.8, 0.72, -1.2], 17], [[3.4, 2.8, 0.5], [-2.2, 0.7, -2.0], 22],
];

const drawBanner = (g: CanvasRenderingContext2D, text: string) => {
  g.fillStyle = "#1d2f6e"; g.fillRect(0, 0, 768, 160);
  g.strokeStyle = "#ffd23f"; g.lineWidth = 10; g.strokeRect(10, 10, 748, 140);
  g.fillStyle = "#ffd23f"; g.textAlign = "center"; g.font = "bold 72px sans-serif";
  const [a, b] = text.split("\n");
  g.fillText(a, 384, b ? 76 : 104);
  if (b) { g.font = "bold 44px sans-serif"; g.fillStyle = "#ffffff"; g.fillText(b, 384, 132); }
};

/** Schild mit Look: cremefarben mit Goldrand und Sternen, damit Schrift und Figuren nicht um dieselbe Farbe streiten */
const drawSchild = (g: CanvasRenderingContext2D, text: string) => {
  g.clearRect(0, 0, 768, 160); g.fillStyle = "#5b2436"; g.beginPath(); g.roundRect(4, 4, 760, 152, 40); g.fill();
  g.strokeStyle = "#e2b04a"; g.lineWidth = 9; g.beginPath(); g.roundRect(16, 16, 736, 128, 30); g.stroke();
  g.fillStyle = "#f8e7bd"; g.textAlign = "center"; g.font = "900 66px Georgia, serif"; const [a, b] = text.split("\n"); g.fillText(a, 384, b ? 80 : 102, 590);
  if (b) { g.font = "bold 34px Georgia, serif"; g.fillText(b, 384, 126, 560); }
  g.fillStyle = "#e2b04a"; for (const x of [58, 710]) { stern(g, x, 80, 20); g.fill(); }
};
const stern = (g: CanvasRenderingContext2D, x: number, y: number, r: number) => { g.beginPath(); for (let i = 0; i < 10; i++) { const w = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; g.lineTo(x + q * Math.cos(w), y + q * Math.sin(w)); } g.closePath(); };
const strahlen = () => ctex("bnStrahlen", 1024, 640, (g) => {
  g.fillStyle = "#e6cf9f"; g.fillRect(0, 0, 1024, 640); g.fillStyle = "#d9bb83"; const x = 512, y = 400;
  for (let i = 0; i < 18; i++) { const w = (i * Math.PI) / 9; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 1200 * Math.cos(w), y + 1200 * Math.sin(w)); g.lineTo(x + 1200 * Math.cos(w + Math.PI / 18), y + 1200 * Math.sin(w + Math.PI / 18)); g.fill(); }
});
const pultbild = () => ctex("bnPult", 128, 272, (g) => {
  g.fillStyle = "#f1e2c0"; g.fillRect(0, 0, 128, 272); g.strokeStyle = "#dba545"; g.lineWidth = 5; g.strokeRect(9, 9, 110, 254);
  g.fillStyle = "#a5434e"; g.beginPath(); g.arc(64, 124, 42, 0, 7); g.fill(); stern(g, 64, 126, 31); g.fillStyle = "#e8b850"; g.fill(); g.strokeStyle = "#3b2c40"; g.lineWidth = 2.5; g.stroke();
});
const dielen = () => ctex("bnDielen", 512, 256, (g) => {
  for (let i = 0; i < 12; i++) { g.fillStyle = ["#b98a5e", "#b08257", "#c09366"][(i * 2) % 3]; g.fillRect((i * 512) / 12, 0, 43, 256); g.fillStyle = "rgba(70,40,40,0.55)"; g.fillRect((i * 512) / 12, 0, 1.6, 256); g.fillRect((i * 512) / 12, (i * 97) % 256, 43, 1.6); }
});
/** Stoff mit Falten: eine Bahn, deren Tiefe wellt; `bogen` rundet den Saum zu Girlanden */
const falten = (x0: number, x1: number, y0: number, y1: number, z: number, n: number, tief = 0.05, bogen = 0, girlanden = 1, oben = false) => {
  const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0, n * 8, 1).translate((x0 + x1) / 2, (y0 + y1) / 2, z), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = (p.getX(i) - x0) / (x1 - x0), unten = p.getY(i) < (y0 + y1) / 2; p.setZ(i, z + tief * Math.sin(u * n * 2 * Math.PI) * (unten ? 1.25 : 1)); if (unten || oben) p.setY(i, (unten ? y0 : y1) + bogen * (1 - Math.abs(Math.sin(u * girlanden * Math.PI)) ** 0.7)); }
  g.computeVertexNormals(); return g;
};

/** Bühne für Clips mit Look: Tiefe in drei Ebenen (Vorhang vorn, Spielfläche, Strahlenwand hinten), Publikum am unteren Bildrand */
const ausbau = (w: PlaceWorld) => {
  const root = w.root, fx = new Batch(), /** Hülle des Raums: wirft keinen Schatten, sonst läge die ganze Bühne im Dunkeln */ huelle = new Batch(), b = (m: THREE.Material, lo: V3, hi: V3) => box(fx, m, lo, hi), F = (n: string, color: string) => lam(`bnN${n}`, () => ({ color }));
  const zyl = (m: THREE.Material, r0: number, r1: number, h: number, x: number, y: number, z: number) => fx.add(new THREE.CylinderGeometry(r1, r0, h, 24).translate(x, y + h / 2, z), m);
  const rot = F("Samt", "#9c4650"), rotD = F("SamtD", "#70394b"), gold = F("Gold", "#dba545"), holz = F("Holz", "#96643f"), holzH = F("HolzH", "#b9824f"), dunkel = F("Dunkel", "#3b2c40"), creme = F("Creme", "#f1e2c0"), gruen = F("Gruen", "#5f8f63"), topf = F("Topf", "#58708f");
  const boden = lam("bnNBoden", () => ({ map: dielen() }));
  b(F("Saal", "#5a3d55"), [-4, -0.05, -3], [4, 0, 3]);
  b(holz, [-3.6, 0, -3], [3.6, STAGE_Y - 0.012, -0.8]);
  fx.add(new THREE.PlaneGeometry(7.2, 2.2).rotateX(-Math.PI / 2).translate(0, STAGE_Y, -1.9), boden);
  // Bühnenkante: Goldleiste, Kassetten, Rampenlichter in Muscheln
  b(gold, [-3.6, STAGE_Y - 0.075, -0.8], [3.6, STAGE_Y, -0.765]); b(gold, [-3.6, 0.04, -0.8], [3.6, 0.08, -0.775]);
  for (let i = 0; i < 12; i++) { const x = -3.5 + i * 0.6; b(rotD, [x, 0.13, -0.8], [x + 0.5, 0.47, -0.78]); }
  // Rückwand mit Strahlen, Sockel und Leisten
  box(huelle, F("Wand", "#8d6f8b"), [-4, 0, -3.05], [4, 4.6, -3]); for (const s of [-1, 1]) box(huelle, F("Wand", "#8d6f8b"), [s * 4, 0, -3], [s * 4.05, 4.6, 3]);
  fx.add(new THREE.PlaneGeometry(5.6, 3.5).translate(0.1, STAGE_Y + 1.95, -2.96), lam("bnNStrahlen", () => ({ map: strahlen() })));
  b(holz, [-2.7, STAGE_Y, -2.97], [2.9, STAGE_Y + 0.2, -2.9]); b(gold, [-2.7, STAGE_Y + 0.2, -2.97], [2.9, STAGE_Y + 0.235, -2.88]);
  // hintere Vorhänge rahmen die Wand, vorn zwei Bahnen und die Schabracke
  huelle.add(falten(-3.6, -1.55, STAGE_Y, 4.4, -2.7, 7, 0.07), rot); huelle.add(falten(1.75, 3.6, STAGE_Y, 4.4, -2.7, 6, 0.07), rot);
  huelle.add(falten(-3.6, -1.2, STAGE_Y, 4.4, -0.93, 9, 0.04), rot); huelle.add(falten(1.24, 3.6, STAGE_Y, 4.4, -0.93, 9, 0.04), rot);
  huelle.add(falten(-3.6, 3.6, 2.98, 4.4, -0.84, 26, 0.03, 0.17, 9), rot); huelle.add(falten(-3.6, 3.6, 2.9, 3.0, -0.825, 26, 0.03, 0.17, 9, true), gold);
  // Rednerpult: Korpus, Sockel, schräge Ablage, Stern, Schwanenhals mit Mikrofon
  const y = STAGE_Y; b(holzH, [0.69, y + 0.07, -1.88], [1.21, y + 1.0, -1.52]); b(holz, [0.62, y, -1.93], [1.28, y + 0.08, -1.46]); b(holz, [0.62, y + 1.0, -1.93], [1.28, y + 1.1, -1.46]); b(gold, [0.62, y + 0.985, -1.465], [1.28, y + 1.005, -1.45]);
  b(holz, [0.75, y + 0.16, -1.522], [1.15, y + 0.92, -1.507]); b(creme, [0.79, y + 0.2, -1.508], [1.11, y + 0.88, -1.5]);
  fx.add(new THREE.PlaneGeometry(0.32, 0.68).translate(0.95, y + 0.54, -1.498), lam("bnNPult", () => ({ map: pultbild() })));
  fx.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(1.17, y + 1.1, -1.7), V(1.18, y + 1.27, -1.7), V(1.12, y + 1.4, -1.68), V(1.05, y + 1.43, -1.66)]), 14, 0.009, 8), dunkel); fx.add(new THREE.SphereGeometry(0.036, 14, 10).scale(1.4, 1, 1).translate(1.02, y + 1.44, -1.655), dunkel);
  // Blumen auf Säulen hinten
  for (const x of [-1.22, 1.62]) {
    zyl(creme, 0.17, 0.17, 0.07, x, y, -2.45); zyl(creme, 0.115, 0.105, 0.62, x, y + 0.07, -2.45); zyl(creme, 0.15, 0.17, 0.06, x, y + 0.69, -2.45); zyl(topf, 0.075, 0.13, 0.2, x, y + 0.75, -2.45);
    for (let i = 0; i < 13; i++) { const a = i * 2.4, r = 0.05 + 0.017 * i, h = 0.36 - 0.012 * i; fx.add(new THREE.SphereGeometry(0.075, 9, 7).translate(x + r * Math.cos(a), y + 0.75 + h, -2.45 + 0.6 * r * Math.sin(a)), i % 3 ? gruen : [rot, gold, creme][(i / 3) % 3 | 0]); }
  }
  // Scheinwerfer unter der Schabracke, Lichtkegel nur als Schimmer
  for (const [x, zu] of [[-0.75, -0.4], [1.0, 0.35]]) {
    fx.add(new THREE.CylinderGeometry(0.085, 0.12, 0.26, 18).rotateZ(-zu * 0.5).translate(x, 3.02, -2.1), dunkel); b(dunkel, [x - 0.012, 3.1, -2.11], [x + 0.012, 4.4, -2.09]);
  }
  // Publikum von hinten, tiefer als die Bühne
  const haar = ["#4a3346", "#7a4a34", "#5a4a6a", "#b08a5a", "#3f3a55"].map((c, i) => F(`Haar${i}`, c)), jacke = ["#4d6f8a", "#8a5068", "#5f7f6a", "#6a5a8a", "#a8784e"].map((c, i) => F(`Jacke${i}`, c)), haut = F("Haut", "#eac3a2");
  const leute = new THREE.Group(); root.add(leute); w.parts.publikum = leute;
  for (const [z, x0] of [[0.18, -2.3], [0.78, -2.02]]) for (let i = 0; i < 9; i++) {
    const x = x0 + i * 0.56 + 0.04 * Math.sin(i * 2.3), k = (i * 3 + (z > 0.5 ? 2 : 0)) % 5, h = (z > 0.5 ? 0.4 : 0.32) + 0.05 * Math.sin(i * 1.9 + z * 5);
    const kopf = new Batch(), K = new THREE.Group(); K.position.set(x, h, z); leute.add(K);
    for (const q of [-1, 1]) kopf.add(new THREE.SphereGeometry(0.042, 10, 8).scale(0.7, 1, 0.6).translate(q * 0.185, 0, 0), haut);
    kopf.add(new THREE.SphereGeometry(0.19, 22, 16).scale(1, 0.98, 0.95).translate(0, 0.01, 0), haar[k]); kopf.build(K); fx.add(new THREE.SphereGeometry(0.24, 18, 10).scale(1.05, 0.7, 0.7).translate(x, h - 0.26, z), jacke[(k + i) % 5]);
  }
  const schild = new LiveCanvas(root, 768, 160, 1.86, 0.3875, [0.1, 2.86, -2.86]); schild.mesh.renderOrder = 3; w.board("banner", schild, "PREISVERLEIHUNG", drawSchild);
  addLamp(root, [0.1, 2.7, -1.2], { power: 1.6, reach: 4.5, bulb: 0, halo: 0, color: "#fff0c8" });
  for (let i = 0; i < 15; i++) { const x = -3.36 + i * 0.48; fx.add(new THREE.SphereGeometry(0.05, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2).translate(x, y, -0.84), gold); }
  fx.build(root);
  const G = new THREE.Group(); huelle.build(G); G.traverse((o) => { o.castShadow = false; }); root.add(G);
  for (const [x, zu] of [[-0.78, 0.35], [1.03, -0.4]]) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.62, 2.35, 28, 1, true), new THREE.MeshBasicMaterial({ color: "#fff2c4", transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide }));
    m.position.set(x + zu * 0.6, 1.78, -2.1); m.rotation.z = zu * 0.5; m.layers.set(NOINK); m.castShadow = false; root.add(m);
  }
};

const alt = (w: PlaceWorld, M: Record<"floor" | "stage" | "wall" | "curtain" | "gold" | "seat" | "wood" | "ink" | "white", THREE.Material>) => {
  const root = w.root, fx = new Batch(), b = (m: THREE.Material, lo: V3, hi: V3) => box(fx, m, lo, hi);
  b(M.floor, [-4, -0.05, -3], [4, 0, 3]);
  b(M.stage, [-3.6, 0, -3], [3.6, STAGE_Y, -0.8]);
  b(M.wall, [-4, 0, -3.05], [4, 4.0, -3]);
  for (const s of [-1, 1]) b(M.wall, [s * 4, 0, -3], [s * 4.05, 4.0, 3]);
  b(M.curtain, [-3.6, STAGE_Y, -2.9], [3.6, 3.6, -2.85]);
  for (const s of [-1, 1]) b(M.curtain, [s * 3.6 - (s > 0 ? 1.0 : 0), STAGE_Y, -1.0], [s * 3.6 + (s < 0 ? 1.0 : 0), 3.8, -0.9]);
  b(M.curtain, [-3.6, 3.3, -1.0], [3.6, 3.8, -0.9]);
  // lectern with microphone, right of centre
  b(M.wood, [0.65, STAGE_Y, -1.9], [1.25, STAGE_Y + 1.1, -1.5]);
  b(M.gold, [0.7, STAGE_Y + 0.6, -1.49], [1.2, STAGE_Y + 0.8, -1.48]);
  b(M.ink, [0.94, STAGE_Y + 1.1, -1.62], [0.96, STAGE_Y + 1.45, -1.6]);
  // rows of seats
  for (const z of [0.4, 1.3, 2.2]) for (let x = -3.2; x < 3.2; x += 0.62) {
    if (Math.abs(x + 0.1) < 0.4) continue;
    b(M.seat, [x, 0.4, z], [x + 0.5, 0.48, z + 0.45]);
    b(M.seat, [x, 0.48, z + 0.38], [x + 0.5, 1.0, z + 0.48]);
  }
  w.board("banner", new LiveCanvas(root, 768, 160, 2.0, 0.42, [0.1, 2.75, -2.55]), "IG-NOBELPREIS\nPHYSIK 1996", drawBanner);
  addLamp(root, [0.3, 2.6, -1.0], { power: 2.6, reach: 5, bulb: 0, halo: 0, color: "#fff0c8" });
  fx.build(root);
};

const build = (w: PlaceWorld) => {
  const root = w.root;
  const M = {
    floor: lam("bnFloor", () => ({ color: "#7a3a4a" })),
    stage: lam("bnStage", () => ({ color: "#c08850" })),
    wall: lam("bnWall", () => ({ color: "#3a3f7a" })),
    curtain: lam("bnCurtain", () => ({ color: "#d8303a" })),
    gold: lam("bnGold", () => ({ color: "#ffc83a" })),
    seat: lam("bnSeat", () => ({ color: "#c8283a" })),
    wood: lam("bnWood", () => ({ color: "#8a5a36" })),
    ink: lam("bnInk", () => ({ color: "#2a2a34" })),
    white: lam("bnWhite", () => ({ color: "#ffffff" })),
  };
  if (w.neu) ausbau(w); else alt(w, M);
  // paper planes for effect "flieger"
  const planes = new THREE.Group();
  PLANES.forEach(() => {
    const pb = new Batch(), p = new THREE.Group(), g = new THREE.ConeGeometry(0.055, 0.19, 3);
    g.rotateX(Math.PI / 2); g.scale(1, 0.25, 1);
    pb.add(g, M.white);
    pb.build(p);
    planes.add(p);
  });
  root.add(planes);
  w.parts.planes = planes;
};

export const buehne: PlaceDef = {
  key: "buehne",
  about: "Festliche Bühne einer Preisverleihung: rote Vorhänge, Rednerpult mit Mikrofon, großes Banner über der Bühne, Scheinwerfer, rote Sitzreihen. Für Preis, Auszeichnung, Vortrag, Ehrung.",
  build,
  sun: [180, 60],
  cam: { box: [-3.8, 3.8, 2.9, 3.8] },
  angles: {
    saal: { pos: [0.2, 1.35, 2.7], look: [0.1, 1.5, -1.8], fov: 64, blur: 0, note: "aus dem Publikum auf die ganze Bühne, Banner oben, Sitzreihen vorn" },
    pult: { pos: [-0.1, 1.55, 0.3], look: [0.3, 1.75, -1.8], fov: 56, blur: 10, note: "nah auf die Person neben dem Pult, Banner dahinter" },
    buehne_total: { pos: [0.15, 1.95, 2.9], look: [0.15, 1.85, -1.9], fov: 44, blur: 0, note: "ganze Figur am Pult mittig, Banner darüber (Rick-Totale)" },
    banner: { pos: [0.0, 1.5, 0.6], look: [0.0, 2.7, -2.8], fov: 54, blur: 0, note: "hoch auf das Banner über der Bühne, Insert" },
  },
  marks: {
    pult: { x: 0.2, z: -1.7, y: STAGE_Y, note: "auf der Bühne links neben dem Pult, ganze Figur (Winkel saal, pult)" },
    buehne_links: { x: -1.6, z: -1.9, y: STAGE_Y, facing: 1, note: "links auf der Bühne (Winkel saal)" },
    auftritt_rechts: { x: 1.65, z: -1.2, y: STAGE_Y, facing: -1, note: "am rechten Bühnenrand, vor dem Pult vorbei zur Mitte gehen" },
    vor_pult: { x: 0.24, z: -1.2, y: STAGE_Y, facing: -1, note: "vor dem Pult, links daneben: Pult bleibt hinter der Person sichtbar und in Zeigeweite" },
    mitte_links: { x: -0.65, z: -1.2, y: STAGE_Y, facing: 1, note: "gegenüber der Marke vor_pult, Abstand für eine Übergabe" },
    saal_links: { x: -1.4, z: 0.75, scale: 0.95, note: "in der ersten Reihe links, sitzend (mode sit, Winkel saal)" },
    saal_rechts: { x: 1.3, z: 0.75, scale: 0.95, note: "in der ersten Reihe rechts, sitzend (mode sit, Winkel saal)" },
  },
  effects: { flieger: "Papierflieger segeln auf die Bühne (Winkel saal, pult)", publikum: "das Publikum zuckt einmal zusammen und steckt dann kurz die Köpfe zusammen (nur Clips mit Look)" },
  tick: (w, id, f) => {
    const ab = w.effectAt(id, "publikum");
    w.parts.publikum?.children.forEach((k, i) => { // jeder etwas später als der Nachbar, zu zweit zueinander
      const t = ab === null ? -1 : f - ab - ((i * 5) % 4), y0 = (k.userData.y ??= k.position.y) as number, sprung = t > 0 && t < 9 ? Math.sin((t / 9) * Math.PI) : 0, u = Math.min(1, Math.max(0, (t - 12) / 10)) * Math.min(1, Math.max(0, (52 - t) / 14)), neig = u * u * (3 - 2 * u);
      k.position.y = y0 + 0.045 * sprung; k.rotation.set(0, 0, (i % 2 ? 1 : -1) * 0.2 * neig);
    });
    const g = w.parts.planes, at = w.effectAt(id, "flieger");
    g.visible = at !== null && f >= at;
    if (!g.visible || at === null) return;
    g.children.forEach((p, i) => {
      const [a, b, d] = PLANES[i], u = Math.min(1, Math.max(0, (f - at - d) / 40)), e = 1 - (1 - u) * (1 - u);
      p.visible = f - at >= d;
      p.position.set(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e + Math.sin(u * Math.PI) * 0.3, a[2] + (b[2] - a[2]) * e);
      p.rotation.set(u < 1 ? -0.2 : 0, Math.atan2(b[0] - a[0], b[2] - a[2]), u < 1 ? 0.2 * Math.sin(f * 0.3 + i) : 0.1);
    });
  },
};
