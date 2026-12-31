// Ort „tuerschnitt“: die Tresortür von der Seite aufgeschnitten. Rechts der Gang, links der Tresorraum. Links sitzen nur gestrichelte Umrisse:
// Ob dort wirklich jemand war, weiß niemand. Deshalb sind es Zeichnungen und keine Figuren.
import * as THREE from "three";
import { Batch } from "../videos/pigeon/build";
import { NOINK } from "../videos/pigeon/ink";
import { ctex } from "../videos/pigeon/paint";
import { addLamp, leuchtet } from "../lib/lamps";
import { V3 } from "../lib/room";
import { matt, metall, platten } from "../lib/raumbild";
import { gruppe, kiste, stab } from "./bauteile";
import { bildmat, flaeche } from "./funkwohnung";
import { beton, faecher, kacheln, schach } from "./unterwelt";
import { PlaceDef, PlaceWorld } from "./place";

/** Umriss 512 × 768, Boden unten. art: horcht (Ohr an der Tür rechts), brot (sitzt, Butterbrot im Mund), sitzt */
const umriss = (art: "horcht" | "brot" | "sitzt") => ctex(`tsU${art}`, 512, 768, (g) => {
  g.strokeStyle = "#fff6dc"; g.lineWidth = 11; g.lineCap = g.lineJoin = "round"; g.setLineDash([30, 24]); const kopf = (x: number, y: number) => { g.beginPath(); g.ellipse(x, y, 84, 92, 0, 0, 7); g.stroke(); }, zug = (P: [number, number][]) => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }, bogen = (a: number[]) => { g.beginPath(); g.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 4) g.quadraticCurveTo(a[i], a[i + 1], a[i + 2], a[i + 3]); g.stroke(); };
  if (art === "horcht") { kopf(352, 132); bogen([300, 216, 190, 300, 206, 520]); bogen([398, 220, 402, 330, 340, 520]); bogen([206, 520, 190, 640, 150, 744, 160, 752, 226, 748]); bogen([340, 520, 330, 640, 330, 744, 340, 752, 410, 748]); bogen([372, 300, 440, 300, 482, 236]); zug([[482, 236], [488, 180]]); g.setLineDash([]); g.lineWidth = 9; for (const x of [330, 392]) { g.beginPath(); g.moveTo(x - 16, 126); g.lineTo(x + 16, 126); g.stroke(); } }
  else { kopf(256, 330); bogen([206, 408, 130, 480, 150, 620]); bogen([306, 408, 382, 480, 362, 620]); bogen([150, 620, 60, 640, 96, 744]); bogen([362, 620, 452, 640, 416, 744]); zug([[96, 748], [190, 748]]); zug([[322, 748], [416, 748]]); bogen([150, 620, 256, 660, 362, 620]); g.setLineDash([]); g.lineWidth = 9; for (const x of [226, 290]) { g.beginPath(); g.arc(x, 318, 9, 0, 7); g.stroke(); }
    if (art === "brot") { g.fillStyle = "#e9b978"; g.strokeStyle = "#7a4a2c"; g.lineWidth = 7; g.beginPath(); g.moveTo(236, 356); g.lineTo(336, 372); g.lineTo(256, 424); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = "#6fae4a"; g.lineWidth = 11; g.beginPath(); g.moveTo(250, 420); g.lineTo(328, 380); g.stroke(); } else { g.setLineDash([24, 20]); g.lineWidth = 11; g.strokeStyle = "#fff6dc"; bogen([256, 470, 300, 440, 262, 388]); } }
});
const build = (w: PlaceWorld) => {
  const G = w.root, b = new Batch(), k = (m: THREE.Material, a: V3, c: V3) => kiste(b, a, c, m), Mb = bildmat(beton()), stahl = metall("#8fa0c4"), hell = metall("#b4c2dc"), dunkel = matt("#2f3350"), D = 0.24, H = 2.75, Z = -2.0, V = 0.3;
  // Beton rundum in der Schnittebene
  flaeche(b, Mb, [-5, -2, V], [10, 0, 0], [0, 2, 0], [7, 1.4]); flaeche(b, Mb, [-5, H, V], [10, 0, 0], [0, 3, 0], [7, 2]); k(Mb, [-D - 0.22, 2.42, Z], [D + 0.22, H, V]);
  // links der Tresorraum
  flaeche(b, Mb, [-5, 0.001, V], [5 - D, 0, 0], [0, 0, Z - V], [4, 1.5]); flaeche(b, platten("#93a2bf"), [-5, 0, Z], [5 - D, 0, 0], [0, H, 0], [5, 3]); flaeche(b, matt("#aab4c8"), [-5, H, Z], [5 - D, 0, 0], [0, 0, V - Z]); { const f = gruppe((q, g) => faecher(q, g, 14, 13, 21)); f.position.set(-4.5, 0.12, Z + 0.42); G.add(f); }
  for (const [x, z, r] of [[-0.55, 0.05, 0.3], [-1.75, -0.2, 1.2], [-1.2, 0.12, 2.1], [-0.72, -0.35, 0.8]]) b.add(new THREE.BoxGeometry(0.26, 0.09, 0.36).rotateY(r).translate(x, 0.046, z), matt("#a7b4ce"));
  // rechts der Gang
  flaeche(b, bildmat(schach()), [D, 0.001, V], [5, 0, 0], [0, 0, Z - V], [5, 2.3]); flaeche(b, bildmat(kacheln()), [D, 0, Z], [5, 0, 0], [0, 1.3, 0], [8, 2.2]); flaeche(b, matt("#e2d6ba"), [D, 1.3, Z], [5, 0, 0], [0, H - 1.3, 0]); k(matt("#d8a23c"), [D, 1.28, Z], [5, 1.36, Z + 0.03]); flaeche(b, matt("#e2d9c4"), [D, H, Z], [5, 0, 0], [0, 0, V - Z]);
  // die Tür im Schnitt: Stahlplatten, Riegel nach oben und unten, Uhrwerk, Handrad außen
  k(stahl, [-D, 0.02, Z], [D, 2.42, V - 0.04]); k(hell, [-D - 0.035, 0.05, Z], [-D + 0.05, 2.4, V]); k(hell, [D - 0.05, 0.05, Z], [D + 0.035, 2.4, V]); k(matt("#66749a"), [-D + 0.05, 0.06, V - 0.03], [D - 0.05, 2.38, V - 0.02]); for (const x of [-0.1, 0.1]) { stab(b, [x, 0.12, V + 0.01], [x, 0.95, V + 0.01], 0.03, hell, 14); stab(b, [x, 1.95, V + 0.01], [x, 2.62, V + 0.01], 0.03, hell, 14); }
  for (const [x, y, q, n] of [[-0.03, 1.55, 0.13, "a"], [0.1, 1.38, 0.075, "b"], [-0.1, 1.33, 0.06, "c"]] as [number, number, number, string][]) { const g = new THREE.Group(), z = new Batch(); z.add(new THREE.TorusGeometry(q, 0.018, 8, 30), matt("#e0a83a")); for (let i = 0; i < 12; i++) z.add(new THREE.BoxGeometry(0.02, 0.03, 0.03).translate(0, q + 0.02, 0).rotateZ(i * 0.5236), matt("#e0a83a")); for (let i = 0; i < 2; i++) z.add(new THREE.BoxGeometry(2 * q, 0.018, 0.02).rotateZ(i * 1.571), matt("#e0a83a")); z.build(g); g.position.set(x, y, V + 0.02); G.add((w.parts[`rad_${n}`] = g)); }
  stab(b, [D, 1.15, -0.1], [D + 0.17, 1.15, -0.1], 0.035, matt("#d8a23c")); b.add(new THREE.TorusGeometry(0.26, 0.022, 10, 34).rotateY(Math.PI / 2).translate(D + 0.17, 1.15, -0.1), matt("#d8a23c")); b.add(new THREE.CylinderGeometry(0.15, 0.15, 0.05, 28).rotateZ(Math.PI / 2).translate(D + 0.06, 2.0, -0.1), matt("#d8a23c"));
  for (const [x, c, p, r] of [[-1.1, "#9fb8ff", 1.5, 3.2], [1.15, "#ffe2b0", 3.0, 4.0]] as [number, string, number, number][]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.11, 22, 14), new THREE.MeshBasicMaterial({ color: x > 0 ? new THREE.Color(2, 1.75, 1.25) : new THREE.Color(0.5, 0.62, 1.0) })); l.position.set(x, H - 0.12, -0.7); l.layers.set(NOINK); G.add(leuchtet(l, "#555a70")); addLamp(G, [x, H - 0.6, -0.2], { color: c, power: p, reach: r, bulb: 0, halo: 0 }); }
  k(dunkel, [-5, -0.02, V], [5, 0.0, V + 0.02]); b.build(G);
  const U = (w.parts.umrisse = new THREE.Group()); for (const [art, x, hoch] of [["horcht", -0.72, 1.62], ["brot", -1.42, 1.62], ["sitzt", -2.15, 1.55]] as ["horcht" | "brot" | "sitzt", number, number][]) { const o = new THREE.Mesh(new THREE.PlaneGeometry((hoch * 512) / 768, hoch).translate(0, hoch / 2 + 0.02, 0), new THREE.MeshBasicMaterial({ map: umriss(art), transparent: true, depthWrite: false })); o.position.set(x, 0, 0.16); o.layers.set(NOINK); o.renderOrder = 4; U.add(o); } G.add(U);
};
export const tuerschnitt: PlaceDef = {
  key: "tuerschnitt", about: "Tresortür von der Seite aufgeschnitten: rechts der Gang, links der Tresorraum mit gestrichelten Umrissen, in der Tür Riegel und Uhrwerk. Look „lampen“.",
  build, sun: [30, 55], cam: { box: false, beats: false },
  angles: { mitte: { pos: [0, 1.4, 5.0], look: [0, 1.3, 0], fov: 50, focus: [0, 1.3, 0.1], blur: 0.6, note: "beide Seiten der Tür" }, tresor: { pos: [-1.6, 1.4, 3.4], look: [-1.5, 1.2, 0], fov: 50, focus: [-1.4, 1.2, 0], blur: 0.8, note: "nur die Tresorseite" } },
  marks: { aussen: { x: 0.95, z: 0.05, note: "steht im Gang vor der Tür" }, aussen2: { x: 1.42, z: -0.35, note: "dahinter im Gang" } },
  effects: { umrisse: "gestrichelte Umrisse erscheinen nacheinander" },
  tick: (w, id, f) => { const a = w.effectAt(id, "umrisse"); w.parts.umrisse.children.forEach((o, i) => { const m = (o as THREE.Mesh).material as THREE.MeshBasicMaterial; m.opacity = a === null ? 0 : Math.max(0, Math.min(1, (f - a - i * 9) / 9)); o.visible = m.opacity > 0; }); for (const [n, v] of [["a", 0.02], ["b", -0.035], ["c", 0.045]] as [string, number][]) w.parts[`rad_${n}`].rotation.z = Math.floor(f / 6) * 6 * v + v * 6 * Math.min(1, (f % 6) / 2); },
};
