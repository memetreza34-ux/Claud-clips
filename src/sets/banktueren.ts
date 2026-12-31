// Ort „banktueren“: drei Bankeingänge im gleichen Ausschnitt, 8 m auseinander. Für schnelle Schnitte: gleiche Kamera, andere Bank.
// 1 Säulen und Marmor, 2 Eckhaus aus Backstein, 3 moderne Glasfront. Alles erfunden.
import * as THREE from "three";
import { Batch } from "../videos/pigeon/build";
import { NOINK } from "../videos/pigeon/ink";
import { ctex, rng } from "../videos/pigeon/paint";
import { V3 } from "../lib/room";
import { addLamp } from "../lib/lamps";
import { holz, matt, metall, platten } from "../lib/raumbild";
import { kiste, sanft, stab } from "./bauteile";
import { bildmat, flaeche } from "./funkwohnung";
import { tafel } from "./unterwelt";
import { PlaceDef, PlaceWorld } from "./place";

export const WEITE = 8;
const ziegel = () => ctex("btZiegel", 256, 256, (g) => { g.fillStyle = "#8a4436"; g.fillRect(0, 0, 256, 256); const r = rng(3); for (let y = 0; y < 16; y++) for (let x = -1; x < 5; x++) { g.fillStyle = ["#b5604a", "#a85642", "#c26c52"][Math.floor(r() * 3)]; g.fillRect(x * 64 + (y % 2) * 32 + 2, y * 16 + 2, 60, 12); } });
const innen = (i: number) => ctex(`btInnen${i}`, 256, 512, (g) => { g.fillStyle = ["#f0c878", "#e8b868", "#d8e4e8"][i]; g.fillRect(0, 0, 256, 512); g.fillStyle = "rgba(90,50,40,0.75)"; g.fillRect(0, 330, 256, 90); g.fillStyle = ["#7a3f34", "#4f6a4a", "#3f5f86"][i]; g.fillRect(0, 316, 256, 22); g.fillStyle = "rgba(255,250,230,0.9)"; for (const x of [64, 192]) { g.beginPath(); g.arc(x, 110, 26, 0, 7); g.fill(); } g.fillStyle = "rgba(60,40,60,0.8)"; for (let x = 20; x < 256; x += 36) g.fillRect(x, 240, 5, 78); g.fillStyle = "#c9b48c"; g.fillRect(0, 420, 256, 92); });

const build = (w: PlaceWorld) => {
  const G = w.root, b = new Batch(), k = (m: THREE.Material, a: V3, c: V3) => kiste(b, a, c, m), gold = matt("#e0a83a"), dunkel = matt("#3a3550"), weiss = matt("#f2e6cc"); w.sky({ fogNear: 40, fogFar: 160 });
  flaeche(b, platten("#b9a99a"), [-6, 0, 7], [28, 0, 0], [0, 0, -9], [12, 4]);
  const wand = [platten("#e6d6b4"), bildmat(ziegel()), platten("#a9c0cc")], tuerf = [holz("#7a3f2c", 1), holz("#2f6a50", 1), metall("#8fa8c0")], leit = ["#8a3a44", "#2f6a50", "#2f5f9e"];
  for (let i = 0; i < 3; i++) {
    const X = i * WEITE, T = 0.72, H = 2.45, z = 0, O = 5.4;
    for (const s of [-1, 1]) flaeche(b, wand[i], [s < 0 ? X - 3.6 : X + T, 0, z], [3.6 - T, 0, 0], [0, O, 0], i === 1 ? [3, 5.6] : [2, 4]); flaeche(b, wand[i], [X - T, H, z], [2 * T, 0, 0], [0, O - H, 0], i === 1 ? [1.5, 3] : [1, 2]);
    for (const s of [-1, 1]) k(weiss, [X + s * T - 0.09, 0, z - 0.3], [X + s * T + 0.09, H + 0.09, z + 0.06]); k(weiss, [X - T - 0.09, H, z - 0.3], [X + T + 0.09, H + 0.18, z + 0.08]); k(weiss, [X - 1.15, 0, z], [X + 1.15, 0.09, z + 0.55]); k(weiss, [X - 3.6, O, z - 0.2], [X + 3.6, O + 0.3, z + 0.35]);
    const q = new THREE.Mesh(new THREE.PlaneGeometry(2 * T, H), new THREE.MeshBasicMaterial({ map: innen(i) })); q.position.set(X, H / 2 + 0.05, z - 0.55); q.layers.set(NOINK); G.add(q); addLamp(G, [X, 1.7, z + 0.1], { color: "#ffd48a", power: 1.1, reach: 2.4, bulb: 0, halo: 0 });
    const s = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.46), tafel(`Tuer${i}`, [["STADTBANK", "ECKBANK", "NEUE BANK"][i]], 2.5, 0.46, leit[i], "#fff3d6", 1.1)); s.position.set(X, H + 0.62, z + 0.05); s.layers.set(NOINK); G.add(s);
    // Leitelemente je Bank
    if (i === 0) { for (const x of [-1.5, 1.5]) { b.add(new THREE.CylinderGeometry(0.2, 0.24, 3.1, 28).translate(X + x, 1.65, 0.32), weiss); k(weiss, [X + x - 0.3, 0, 0.02], [X + x + 0.3, 0.16, 0.62]); k(weiss, [X + x - 0.29, 3.16, 0.03], [X + x + 0.29, 3.32, 0.61]); } k(weiss, [X - 1.9, 3.32, 0], [X + 1.9, 3.6, 0.66]); const d = new THREE.Shape(); d.moveTo(-1.95, 0); d.lineTo(1.95, 0); d.lineTo(0, 0.85); b.add(new THREE.ExtrudeGeometry(d, { depth: 0.6, bevelEnabled: true, bevelSize: 0.0006, bevelThickness: 0.0006, bevelSegments: 1 }).translate(X, 3.6, 0), wand[0]); b.add(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 28).rotateX(Math.PI / 2).translate(X, 3.93, 0.62), gold); }
    if (i === 1) { for (const x of [-2.15, 2.15]) { k(weiss, [X + x - 0.62, 0.85, 0], [X + x + 0.62, 2.45, 0.08]); const f = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.4), new THREE.MeshBasicMaterial({ color: "#3a5a78" })); f.position.set(X + x, 1.65, 0.09); f.layers.set(NOINK); G.add(f); k(weiss, [X + x - 0.02, 0.9, 0.08], [X + x + 0.02, 2.4, 0.11]); k(matt("#8a5a3c"), [X + x - 0.6, 0.62, 0.05], [X + x + 0.6, 0.84, 0.34]); for (let n = 0; n < 7; n++) b.add(new THREE.SphereGeometry(0.1, 12, 9).translate(X + x - 0.48 + n * 0.16, 0.92, 0.2), matt(n % 2 ? "#e0485a" : "#4f8a4a")); } stab(b, [X + 1.1, 2.35, 0.05], [X + 1.1, 2.35, 0.5], 0.02, dunkel); b.add(new THREE.SphereGeometry(0.13, 20, 14).translate(X + 1.1, 2.2, 0.5), matt("#fff0c0")); }
    if (i === 2) { for (const x of [-2.2, 2.2]) { k(metall("#8fa8c0"), [X + x - 1.0, 0.3, 0], [X + x + 1.0, 2.6, 0.07]); const f = new THREE.Mesh(new THREE.PlaneGeometry(1.84, 2.12), new THREE.MeshBasicMaterial({ map: ctex("btGlas", 256, 256, (g) => { const v = g.createLinearGradient(0, 0, 256, 256); v.addColorStop(0, "#8fd0e8"); v.addColorStop(1, "#3f7a9c"); g.fillStyle = v; g.fillRect(0, 0, 256, 256); g.fillStyle = "rgba(255,255,255,0.45)"; for (const x of [40, 90]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 26, 0); g.lineTo(x - 90, 256); g.lineTo(x - 116, 256); g.fill(); } }) })); f.position.set(X + x, 1.45, 0.08); f.layers.set(NOINK); G.add(f); } k(matt("#e8843a"), [X - 1.3, H + 0.2, 0], [X + 1.3, H + 0.3, 0.95]); b.add(new THREE.CylinderGeometry(0.2, 0.15, 0.4, 20).translate(X - 1.25, 0.2, 0.5), matt("#e8843a")); b.add(new THREE.SphereGeometry(0.3, 16, 12).translate(X - 1.25, 0.65, 0.5), matt("#4f9a52")); }
    // zwei Flügel, Angel außen, Messinggriffe
    for (const s of [-1, 1]) { const g = new THREE.Group(), t = new Batch(), a = s < 0 ? 0.0 : -T, c = s < 0 ? T : 0; kiste(t, [a + 0.01, 0.1, -0.03], [c - 0.01, H - 0.01, 0.03], tuerf[i]); for (const [y0, y1] of [[0.28, 1.05], [1.22, 2.2]]) kiste(t, [a + 0.13, y0, 0.03], [c - 0.13, y1, 0.05], i === 2 ? matt("#bfe0ec") : matt(["#9a5a3c", "#3f8264", "#fff"][i])); t.add(new THREE.SphereGeometry(0.035, 14, 10).translate(s < 0 ? c - 0.07 : a + 0.07, 1.12, 0.075), gold); t.build(g); g.position.set(X + s * T, 0, z - 0.06); G.add((w.parts[`t${i + 1}${s < 0 ? "l" : "r"}`] = g)); }
  }
  b.build(G);
};
const M = (n: number, x: number, z: number, note: string) => ({ x: n * WEITE + x, z, note });
export const banktueren: PlaceDef = {
  key: "banktueren", about: "Drei Bankeingänge im gleichen Ausschnitt (Säulen, Backstein mit Blumen, Glasfront) für schnelle Schnitte: Tür geht auf, Haken, nächste.",
  build, sun: [50, 34], cam: { box: false, beats: false },
  angles: Object.fromEntries([0, 1, 2].map((i) => [`bank${i + 1}`, { pos: [i * WEITE + 0.1, 1.45, 4.3] as V3, look: [i * WEITE, 1.55, 0] as V3, fov: 52, focus: [i * WEITE, 1.4, 0.7] as V3, blur: 1, note: `Eingang ${i + 1}` }])),
  marks: Object.fromEntries([0, 1, 2].flatMap((i) => [[`leiter${i + 1}`, M(i, -0.44, 0.75, `wer Bank ${i + 1} aufschließt`)], [`polizei${i + 1}`, M(i, 0.45, 1.0, `wer bei Bank ${i + 1} den Haken macht`)]])),
  effects: { auf1: "Tür 1 geht auf", auf2: "Tür 2 geht auf", auf3: "Tür 3 geht auf" },
  tick: (w, id, f) => { for (const i of [1, 2, 3]) { const a = w.effectAt(id, `auf${i}`), t = a === null ? 0 : (f - a) / 11, u = sanft(t) + 0.06 * Math.sin(Math.max(0, t - 1) * 4) * Math.exp(-Math.max(0, t - 1) * 2); w.parts[`t${i}l`].rotation.y = 1.45 * u; w.parts[`t${i}r`].rotation.y = -1.45 * u; } },
};
