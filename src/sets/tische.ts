// Drei Orte, an denen vor allem Hände und Dinge spielen: „wache“ (Tresen der Polizei), „pausenkiste“ (Kiste im Dunkeln, nur Taschenlampe)
// und „ladentisch“ (Theke im gemieteten Laden, dahinter Taschen und Erde). Einrichtung erfunden.
import * as THREE from "three";
import { Batch } from "../videos/pigeon/build";
import { NOINK } from "../videos/pigeon/ink";
import { ctex, rng } from "../videos/pigeon/paint";
import { addLamp, leuchtet } from "../lib/lamps";
import { V3 } from "../lib/room";
import { holz, matt, metall, platten } from "../lib/raumbild";
import { kiste, stab } from "./bauteile";
import { bildmat, flaeche } from "./funkwohnung";
import { erde } from "./unterwelt";
import { PlaceDef, PlaceWorld } from "./place";

const FONT = '"Arial Rounded MT Bold", Arial, sans-serif';
const plakat = (key: string, grund: string, mal: (g: CanvasRenderingContext2D) => void) => bildmat(ctex(`tiP${key}`, 384, 512, (g) => { g.fillStyle = grund; g.fillRect(0, 0, 384, 512); mal(g); }));
export const TRESEN = { y: 1.02, z: [-0.32, 0.34] as [number, number] }, THEKE = 0.9, KISTE = 0.5;

const wacheBau = (w: PlaceWorld) => {
  const G = w.root, b = new Batch(), k = (m: THREE.Material, a: V3, c: V3) => kiste(b, a, c, m), oben = matt("#dcd6b4"), unten = matt("#5f8a78"), leiste = matt("#3a4a4a"), stahl = metall("#8aa090"), dunkel = matt("#2f3444"), L = -2.3, R = 2.3, Z = -2.1, H = 2.9, papier = matt("#fff3d6");
  flaeche(b, platten("#9a9484"), [L, 0, 3.6], [R - L, 0, 0], [0, 0, Z - 3.6], [6, 7]); flaeche(b, matt("#e4dfc8"), [L, H, Z], [R - L, 0, 0], [0, 0, 5.7]);
  for (const [o, u] of [[[L, 0, Z], [R - L, 0, 0]], [[L, 0, 3.6], [0, 0, Z - 3.6]], [[R, 0, Z], [0, 0, 3.6 - Z]]] as [V3, V3][]) { flaeche(b, unten, o, u, [0, 1.3, 0]); flaeche(b, oben, [o[0], 1.3, o[2]], u, [0, H - 1.3, 0]); } k(leiste, [L, 1.27, Z], [R, 1.34, Z + 0.03]);
  // Plakat, Fahndungsbrett, Uhr, Schlüsselbrett
  const p = (m: THREE.Material, x: number, y: number, wd: number, h: number, d = 0) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(wd, h).rotateZ(d).translate(x, y, Z + 0.02), m); o.receiveShadow = true; G.add(o); };
  p(plakat("Augen", "#f0c65a", (g) => { g.fillStyle = "#fffaf0"; for (const x of [112, 272]) { g.beginPath(); g.ellipse(x, 150, 62, 44, 0, 0, 7); g.fill(); } g.fillStyle = "#241726"; for (const x of [122, 282]) { g.beginPath(); g.arc(x, 150, 22, 0, 7); g.fill(); } g.fillStyle = "#c8283a"; g.fillRect(0, 262, 384, 250); g.fillStyle = "#fffaf0"; g.font = `900 58px ${FONT}`; g.textAlign = "center"; ["AUGEN UND", "OHREN OFFEN", "HALTEN!"].forEach((t, i) => g.fillText(t, 192, 336 + i * 66, 340)); }), 0.72, 1.98, 0.66, 0.88, 0.02);
  k(matt("#a9743e"), [-1.9, 1.5, Z], [-0.75, 2.35, Z + 0.03]); for (let i = 0; i < 7; i++) p(plakat(`Z${i % 3}`, ["#fff3d6", "#d8e4ea", "#f6d3a8"][i % 3], (g) => { g.fillStyle = "#8a90a4"; for (let y = 60; y < 460; y += 48) g.fillRect(40, y, 300 - (y % 90), 18); }), -1.74 + (i % 4) * 0.27, 2.14 - Math.floor(i / 4) * 0.4, 0.2, 0.28, 0.08 * Math.sin(i * 3)); for (const [x, y] of [[-1.74, 2.27], [-1.2, 2.27]]) b.add(new THREE.SphereGeometry(0.018, 10, 8).translate(x, y, Z + 0.05), matt("#c8283a"));
  b.add(new THREE.CylinderGeometry(0.19, 0.19, 0.05, 32).rotateX(Math.PI / 2).translate(-0.2, 2.36, Z + 0.03), dunkel); { const u = new THREE.Mesh(new THREE.CircleGeometry(0.165, 32), new THREE.MeshBasicMaterial({ map: ctex("tiUhr", 256, 256, (g) => { g.fillStyle = "#fffaf0"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#241726"; g.lineCap = "round"; for (let i = 0; i < 12; i++) { const a = i * 0.5236; g.lineWidth = 7; g.beginPath(); g.moveTo(128 + 112 * Math.sin(a), 128 - 112 * Math.cos(a)); g.lineTo(128 + 94 * Math.sin(a), 128 - 94 * Math.cos(a)); g.stroke(); } g.lineWidth = 13; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 - 22, 128 - 56); g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(212, 128); g.stroke(); }) })); u.position.set(-0.2, 2.36, Z + 0.06); u.layers.set(NOINK); G.add(u); }
  // Aktenschränke mit Stapeln, Hutständer mit Helm
  for (let i = 0; i < 3; i++) { const x = -2.1 + i * 0.52; k(stahl, [x, 0, Z], [x + 0.48, 1.32, Z + 0.5]); for (let y = 0; y < 4; y++) { k(matt("#a3b8a6"), [x + 0.03, 0.05 + y * 0.31, Z + 0.5], [x + 0.45, 0.32 + y * 0.31, Z + 0.52]); k(leiste, [x + 0.18, 0.21 + y * 0.31, Z + 0.52], [x + 0.3, 0.24 + y * 0.31, Z + 0.545]); } } const r = rng(6); for (let i = 0; i < 9; i++) k(matt(["#c9985a", "#e8d6a4", "#a8503c"][i % 3]), [-2.05 + (i % 3) * 0.5, 1.32 + Math.floor(i / 3) * 0.05, Z + 0.08], [-1.75 + (i % 3) * 0.5 + 0.08 * r(), 1.365 + Math.floor(i / 3) * 0.05, Z + 0.42]);
  stab(b, [1.75, 0, -1.75], [1.75, 1.95, -1.75], 0.025, holz("#7a4a30", 1)); for (const s of [-1, 1]) stab(b, [1.75, 1.8, -1.75], [1.75 + s * 0.16, 1.92, -1.75], 0.016, holz("#7a4a30", 1)); b.add(new THREE.SphereGeometry(0.15, 22, 14, 0, 6.283, 0, 1.6).scale(1, 1.35, 1).translate(1.75, 1.95, -1.75), matt("#26325a")); b.add(new THREE.CylinderGeometry(0.17, 0.18, 0.02, 24).translate(1.75, 1.95, -1.75), matt("#26325a"));
  // Tresen, Lampe
  k(holz("#8a5232", 2), [-1.75, 0, TRESEN.z[0] + 0.06], [1.75, TRESEN.y - 0.06, TRESEN.z[1] - 0.05]); k(holz("#b8773f", 3), [-1.85, TRESEN.y - 0.06, TRESEN.z[0]], [1.85, TRESEN.y, TRESEN.z[1]]); for (let i = 0; i < 6; i++) k(matt("#6f3f28"), [-1.62 + i * 0.56, 0.12, TRESEN.z[1] - 0.05], [-1.16 + i * 0.56, TRESEN.y - 0.16, TRESEN.z[1] - 0.03]); k(papier, [-0.75, TRESEN.y, -0.1], [-0.42, TRESEN.y + 0.025, 0.18]); k(matt("#2f5f9e"), [-0.79, TRESEN.y, 0.0], [-0.76, TRESEN.y + 0.03, 0.16]);
  for (const x of [-0.75, 0.75]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.24, 0.07, 28), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 1.9, 1.35) })); l.position.set(x, H - 0.4, -0.35); l.layers.set(NOINK); G.add(leuchtet(l, "#7a8474")); stab(b, [x, H - 0.36, -0.35], [x, H, -0.35], 0.012, dunkel, 6); b.add(new THREE.ConeGeometry(0.3, 0.14, 28, 1, true).translate(x, H - 0.33, -0.35), matt("#3f6f5a")); addLamp(G, [x, H - 0.75, -0.15], { color: "#f4f2c0", power: 2.6, reach: 4.4, bulb: 0, halo: 0 }); }
  b.build(G);
};
export const wache: PlaceDef = {
  key: "wache", about: "Polizeiwache um 1970: Tresen, Aktenschränke, Plakat „Augen und Ohren offen halten“, müdes grünliches Deckenlicht. Der Tresen dient auch als Ablage von oben. Look „lampen“.",
  build: wacheBau, sun: [40, 50], cam: { box: false, beats: false },
  angles: { tresen: { pos: [0.15, 1.5, 2.6], look: [0.05, 1.35, -0.6], fov: 46, focus: [0, 1.5, -0.6], blur: 2, note: "wer hinter dem Tresen sitzt oder steht" }, oben: { pos: [0, 2.15, 0.55], look: [0, 1.02, 0.0], fov: 44, focus: [0, 1.02, 0], blur: 1, note: "Tresen von oben: Akten, Stempel" } },
  marks: { hinter: { x: 0.02, z: -0.72, y: 0.12, note: "steht hinter dem Tresen (auf dem Podest)" } },
};

const kisteBau = (w: PlaceWorld) => {
  const G = w.root, b = new Batch(), r = rng(3), brett = holz("#a9743e", 2), M = matt("#4a3a44"); flaeche(b, matt("#3a2f40"), [-3, 0, 3], [6, 0, 0], [0, 0, -6]); flaeche(b, matt("#2f2838"), [-3, 0, -1.5], [6, 0, 0], [0, 3, 0]);
  for (let i = 0; i < 5; i++) kiste(b, [-0.55, KISTE - 0.035, -0.42 + i * 0.17], [0.55, KISTE, -0.42 + i * 0.17 + 0.16], brett); for (const z of [-0.4, 0.38]) kiste(b, [-0.52, 0, z], [0.52, KISTE - 0.035, z + 0.03], holz("#8a5a32", 3)); for (let i = 0; i < 22; i++) b.add(new THREE.DodecahedronGeometry(0.012 + 0.012 * r()).translate((r() - 0.5) * 1.0, KISTE + 0.008, (r() - 0.5) * 0.8), M);
  addLamp(G, [0.18, KISTE + 0.42, -0.34], { color: "#ffe2a0", power: 1.35, reach: 1.7, bulb: 0, halo: 0 }); addLamp(G, [-0.1, KISTE + 0.75, 0.2], { color: "#ffd9a0", power: 0.55, reach: 1.7, bulb: 0, halo: 0 }); b.build(G);
};
export const pausenkiste: PlaceDef = {
  key: "pausenkiste", about: "Eine Holzkiste irgendwo im Dunkeln, nur im Schein einer Taschenlampe, von oben. Verrät bewusst nicht, wo sie steht. Look „lampen“, night.",
  build: kisteBau, sun: [30, 60], cam: { box: false, beats: false },
  angles: { oben: { pos: [0, KISTE + 1.0, 0.5], look: [0, KISTE, -0.02], fov: 42, focus: [0, KISTE, 0], blur: 1, note: "Hände und Dinge auf der Kiste" }, schraeg: { pos: [0.35, KISTE + 0.6, 0.75], look: [0, KISTE, -0.02], fov: 40, focus: [0, KISTE, 0], blur: 1.5, note: "flach über die Kiste" } }, marks: { hinter: { x: 0, z: -0.7, note: "dahinter, im Dunkeln" } },
};

const ladenBau = (w: PlaceWorld) => {
  const G = w.root, b = new Batch(), k = (m: THREE.Material, a: V3, c: V3) => kiste(b, a, c, m), Me = bildmat(erde()), r = rng(12), dunkel = matt("#3a2c3a"), gold = matt("#e0a83a"), Z = -2.6, H = 2.8; flaeche(b, holz("#8a5a3c", 4), [-3, 0, 3], [6, 0, 0], [0, 0, Z - 3], [3, 4]); flaeche(b, matt("#6f9080"), [-3, 0, Z], [6, 0, 0], [0, H, 0]); flaeche(b, matt("#5f8070"), [-3, 0, 3], [0, 0, Z - 3], [0, H, 0]); flaeche(b, matt("#5f8070"), [3, 0, Z], [0, 0, 3 - Z], [0, H, 0]); flaeche(b, matt("#d8cba8"), [-3, H, Z], [6, 0, 0], [0, 0, 5.6]);
  k(holz("#a5663a", 2), [-1.3, 0, -0.42], [1.3, THEKE - 0.05, 0.44]); k(holz("#c9864a", 3), [-1.4, THEKE - 0.05, -0.5], [1.4, THEKE, 0.52]); k(matt("#2f6a55"), [-0.5, THEKE, -0.4], [0.5, THEKE + 0.004, 0.44]); for (const [a, c] of [[[-0.5, -0.4], [0.5, -0.385]], [[-0.5, 0.425], [0.5, 0.44]], [[-0.5, -0.4], [-0.485, 0.44]], [[0.485, -0.4], [0.5, 0.44]]]) k(gold, [a[0], THEKE + 0.004, a[1]], [c[0], THEKE + 0.006, c[1]]);
  for (const [x, h, br] of [[-1.9, 1.7, 1.2], [0.2, 1.35, 1.15], [2.0, 1.9, 1.3]]) { b.add(new THREE.ConeGeometry(br, h, 24, 6).translate(x, h / 2, -1.75), Me); for (let i = 0; i < 12; i++) b.add(new THREE.DodecahedronGeometry(0.04 + 0.06 * r()).translate(x + (r() - 0.5) * br * 1.9, 0.05, -0.95 - r() * 0.4), Me); }
  for (const y of [1.55, 2.15]) { k(holz("#7a4a30", 1), [-2.7, y - 0.04, Z], [2.7, y, Z + 0.34]); for (let i = 0; i < 9; i++) { const x = -2.4 + i * 0.6, g = 0.8 + 0.35 * r(); k(matt(["#c8483c", "#e0a83a", "#3f6f86", "#8a4a6a", "#b8773f", "#d8c8a0"][(i + (y > 2 ? 2 : 0)) % 6]), [x - 0.17 * g, y, Z + 0.08], [x + 0.17 * g, y + 0.27 * g, Z + 0.26]); b.add(new THREE.TorusGeometry(0.075 * g, 0.013, 8, 18, Math.PI).translate(x, y + 0.27 * g, Z + 0.17), dunkel); } }
  addLamp(G, [0, THEKE + 0.95, -0.1], { color: "#ffdca0", power: 2.3, reach: 3.2, bulb: 0, halo: 0 }); addLamp(G, [-0.55, THEKE + 0.6, 0.5], { color: "#ffc890", power: 0.6, reach: 2, bulb: 0, halo: 0 }); addLamp(G, [0.4, 2.3, -1.2], { color: "#ffd9a0", power: 1.8, reach: 3.8, bulb: 0.05, halo: 0.5 }); b.build(G);
};
export const ladentisch: PlaceDef = {
  key: "ladentisch", about: "Theke im gemieteten Taschenladen mit grüner Unterlage, dahinter Regale voller Taschen und Berge von Erde. Für Dinge von oben und den Mietvertrag. Look „lampen“.",
  build: ladenBau, sun: [30, 60], cam: { box: false, beats: false },
  angles: { oben: { pos: [0, THEKE + 1.15, 0.42], look: [0, THEKE, 0.0], fov: 46, focus: [0, THEKE, 0], blur: 0.6, note: "Theke von oben" }, laden: { pos: [0.2, 1.75, 2.3], look: [0, 1.05, -0.8], fov: 50, focus: [0, 0.95, 0], blur: 2, note: "Theke, dahinter Taschen und Erde" } }, marks: { hinter: { x: 0, z: -0.75, note: "steht hinter der Theke" } },
};
