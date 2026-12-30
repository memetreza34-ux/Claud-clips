// Ort „schnitt“: aufgeschnittener Boden. Oben der See mit Bohrturm, darunter Erde und Fels, dann ein Salzstock mit erleuchteten Kammern.
// Das Loch kann wachsen und den See in die Kammern ziehen. Ausdrücklich nicht maßstäblich. Gebaut für Lake Peigneur.
import * as THREE from "three";
import { Batch } from "../videos/pigeon/build";
import { NOINK } from "../videos/pigeon/ink";
import { ctex, rng } from "../videos/pigeon/paint";
import { twoTone, untone } from "../videos/pigeon/shade";
import { matt, platte } from "../lib/raumbild";
import { Gischt, Strombahn, gruppe, k01, kiste, misch, sanft, stab } from "./bauteile";
import { PlaceDef, PlaceWorld } from "./place";

const FPS = 30, B = 16, GRUND = -3.2, T = 3.4, LOCH = 1.15;
/** Kammern: x0, x1, y0, y1 */
const KAMMERN: [number, number, number, number][] = [[-3.4, 3.6, -26.6, -23.2], [-10.5, -4.6, -26.6, -23.4], [4.8, 10.6, -26.6, -23.4], [-7.6, -1.0, -32.4, -29.2], [0.4, 7.4, -32.4, -29.2]];
const welle = (y: number, a: number, k: number) => (x: number) => y + a * Math.sin(x * k + y) + a * 0.5 * Math.sin(x * k * 2.3);
const erde = welle(-3.2, 0.12, 0.6), ton = welle(-5.1, 0.25, 0.4), sand = welle(-7.4, 0.3, 0.33), felsO = welle(-10, 0.35, 0.3), dom = (x: number) => -13.2 - 0.035 * x * x + 0.25 * Math.sin(x * 1.1);
const band = (o: (x: number) => number, u: (x: number) => number) => { const p: THREE.Vector2[] = []; for (let x = -B; x <= B; x += 0.5) p.push(new THREE.Vector2(x, o(x))); for (let x = B; x >= -B; x -= 0.5) p.push(new THREE.Vector2(x, u(x))); return new THREE.Shape(p); };
const bild = (key: string, grund: string, a: string, b: string, art: "stein" | "salz") => { const t = ctex("snT" + key, 512, 512, (g) => { const r = rng(key.length * 13 + 5); g.fillStyle = grund; g.fillRect(0, 0, 512, 512); g.lineCap = "round"; for (let i = 0; i < (art === "salz" ? 26 : 30); i++) { const x = 40 + r() * 430, y = 40 + r() * 430, s = 10 + r() * 24; g.fillStyle = g.strokeStyle = i % 2 ? a : b; if (art === "salz") { g.lineWidth = 7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s * 0.7, y + s); g.stroke(); } else { g.beginPath(); g.ellipse(x, y, s, s * 0.62, r() * 3, 0, 7); g.fill(); } } }).clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.2, 0.2); t.needsUpdate = true; return twoTone(new THREE.MeshLambertMaterial({ map: t })); };
const klotz = (s: THREE.Shape, m: THREE.Material, z = 0) => { const o = new THREE.Mesh(platte(s, T).translate(0, 0, z - T), m); o.receiveShadow = true; return o; };

type Teile = { mensch: THREE.Group[]; wasser: THREE.Mesh; kante: Strombahn; strahl: Strombahn; gischt: Gischt; flut: THREE.Mesh[]; brocken: THREE.InstancedMesh; turm: THREE.Group };
const build = (w: PlaceWorld) => {
  const R = w.root, P = w.parts as unknown as Teile; w.sky();
  R.add(klotz(band(erde, ton), bild("Erde", "#a06a42", "#7f5033", "#bb8152", "stein")), klotz(band(ton, sand), bild("Ton1", "#d9964e", "#c17f3e", "#ebb068", "stein")), klotz(band(sand, felsO), bild("Sand12", "#b9563f", "#9d4434", "#cf6d50", "stein")));
  R.add(klotz(band(felsO, dom), bild("Fels123", "#5b5686", "#484370", "#716ca0", "stein")));
  const S = band(dom, () => -46); for (const [a, b, c, d] of KAMMERN) { const h = new THREE.Path(), r = 0.5; h.moveTo(a, c); h.lineTo(b, c); h.lineTo(b, d - r); h.quadraticCurveTo(b, d, b - r, d); h.lineTo(a + r, d); h.quadraticCurveTo(a, d, a, d - r); h.lineTo(a, c); S.holes.push(h); } R.add(klotz(S, bild("Salz", "#ecdce6", "#d3bccd", "#fbf4f7", "salz")));
  const b = new Batch(), hell = ctex("snHell", 64, 256, (g) => { const v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, "#ffd873"); v.addColorStop(0.55, "#f7ab4d"); v.addColorStop(1, "#cf6f45"); g.fillStyle = v; g.fillRect(0, 0, 64, 256); });
  for (const [x0, x1, y0, y1] of KAMMERN) { const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 + 0.6, y1 - y0 + 0.6), new THREE.MeshBasicMaterial({ map: hell })); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, -T + 0.35); R.add(m);
    for (let x = x0 + 1; x < x1 - 0.4; x += 2) { stab(b, [x, y1, -1.4], [x, y1 - 0.45, -1.4], 0.03, matt("#3d3854")); const l = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.9, 1.0) })); l.position.set(x, y1 - 0.55, -1.4); l.layers.set(NOINK); R.add(l); } }
  // Lader und Loren
  for (const [x, y] of [[-8.8, -26.6], [8.6, -26.6], [-5.8, -32.4], [5.8, -32.4]]) { kiste(b, [x - 0.8, y + 0.35, -1.9], [x + 0.8, y + 1.05, -0.9], matt("#f2b632")); kiste(b, [x + 0.1, y + 1.05, -1.8], [x + 0.75, y + 1.7, -1.0], matt("#e2452f")); for (const s of [-0.5, 0.5]) b.add(new THREE.CylinderGeometry(0.32, 0.32, 1.2, 20).rotateX(Math.PI / 2).translate(x + s, y + 0.32, -1.4), matt("#2e2b3d")); }
  b.build(R);
  P.mensch = [[-2.4, 0], [-1.1, 0], [0.4, 0], [2.6, 0], [-7.2, 1], [-5.6, 1], [6, 2], [7.2, 2], [9.7, 2], [-4, 3], [-2.4, 3], [1.6, 4], [3.1, 4], [4.3, 4]].map(([x, k], i) => { const g = gruppe((q) => { const m = matt(["#2f6fc0", "#e2452f", "#2b8a5a"][i % 3]); q.add(new THREE.CapsuleGeometry(0.2, 0.42, 6, 14).translate(0, 0.72, 0), m); for (const s of [-0.1, 0.1]) stab(q, [s, 0, 0], [s, 0.45, 0], 0.075, matt("#39405e")); for (const s of [-1, 1]) stab(q, [s * 0.2, 0.95, 0], [s * 0.33, 0.6, 0.08], 0.06, m); q.add(new THREE.SphereGeometry(0.27, 20, 14).translate(0, 1.36, 0), matt("#f3c9a5")); q.add(new THREE.SphereGeometry(0.3, 20, 10, 0, 6.3, 0, 1.5).translate(0, 1.42, 0), matt("#f7c531")); q.add(new THREE.CylinderGeometry(0.36, 0.36, 0.05, 20).translate(0, 1.44, 0.03), matt("#f7c531")); for (const s of [-0.09, 0.09]) q.add(new THREE.SphereGeometry(0.035, 8, 6).translate(s, 1.34, 0.26), matt("#1b1626")); }); g.position.set(x, KAMMERN[k][2], -0.75 - 0.35 * (i % 3)); R.add(g); return g; });
  // See: Vorderfläche durchsichtig, Oberfläche hell
  const wa = new THREE.Mesh(new THREE.BoxGeometry(2 * B, 1, T).translate(0, -0.5, -T / 2 - 0.05), new THREE.MeshBasicMaterial({ color: untone("#2fa9c4") })); R.add((P.wasser = wa)); const kante = new THREE.Mesh(new THREE.BoxGeometry(2 * B, 0.12, 0.05).translate(0, -0.02, 0.03), new THREE.MeshBasicMaterial({ color: untone("#e6f8f6") })); kante.layers.set(NOINK); wa.add(kante);
  R.add((P.turm = gruppe((q) => { const rot = matt("#e2452f"), we = matt("#f6eee0"), st = matt("#5d6684"); for (const x of [-1.7, 1.7]) stab(q, [x, GRUND - 0.3, 0.3], [x, 1.1, 0.3], 0.13, st); kiste(q, [-2.2, 1, -1.4], [2.2, 1.3, 0.8], st); for (let i = 0; i < 5; i++) { const y = 1.3 + i * 1.5, h = 1.2 - i * 0.19, h2 = 1.2 - (i + 1) * 0.19, m = i % 2 ? we : rot; for (const s of [-1, 1]) { stab(q, [s * h, y, 0], [s * h2, y + 1.5, 0], 0.1, m); stab(q, [s * h, y, 0], [-s * h2, y + 1.5, 0], 0.055, m); } stab(q, [-h2, y + 1.5, 0], [h2, y + 1.5, 0], 0.07, m); } kiste(q, [-0.5, 8.8, -0.4], [0.5, 9.1, 0.4], matt("#f2b632")); })));
  // Gestänge vor der Schnittfläche, unten der Bohrkopf, fest im Salz
  R.add((w.parts.rohr = gruppe((q) => { const st = matt("#8b95ae"); stab(q, [0, 6, 0.16], [0, -21.3, 0.16], 0.13, st, 14); for (let y = -1; y > -21; y -= 2.6) stab(q, [0, y, 0.16], [0, y - 0.3, 0.16], 0.2, matt("#5d6684"), 14); q.add(new THREE.ConeGeometry(0.42, 0.85, 14).rotateX(Math.PI).translate(0, -21.7, 0.16), matt("#f2b632")); })));
  P.kante = new Strombahn(40, "Kante", ["#c9a5bf", "#d9bacf", "#b48dab"], [4, 6]); P.strahl = new Strombahn(40, "Strahl", ["#2fa9c4", "#e2f6f5", "#1787a8"], [2.4, 6]); P.gischt = new Gischt(60); R.add(P.kante, P.strahl, P.gischt);
  P.flut = KAMMERN.map(([x0, x1, y0]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 1, T - 0.5).translate((x0 + x1) / 2, 0.5, -T / 2 + 0.2), new THREE.MeshBasicMaterial({ color: untone("#2796b4") })); m.position.y = y0; R.add(m); return m; });
  w.parts.treibgut = new THREE.Group(); R.add(w.parts.treibgut); KAMMERN.forEach(([x0, x1, , y1], i) => { for (let k = 0; k < 2; k++) { const g = gruppe((q) => { q.add(new THREE.CylinderGeometry(0.34, 0.34, 1.0, 22).rotateZ(Math.PI / 2), matt(["#e2452f", "#f2b632", "#3f86c0"][(i + k) % 3])); for (const s of [-0.48, 0, 0.48]) q.add(new THREE.TorusGeometry(0.35, 0.035, 8, 22).rotateY(Math.PI / 2).translate(s, 0, 0), matt("#2e2b3d")); }); g.position.set(misch(x0 + 1.2, x1 - 1.2, k ? 0.8 : 0.3), y1 - 0.62, 0.05); w.parts.treibgut.add(g); } for (let k = 0; k < 9; k++) { const o = new THREE.Mesh(new THREE.TorusGeometry(0.07 + 0.05 * (k % 3), 0.022, 8, 20), new THREE.MeshBasicMaterial({ color: untone("#c9f2f4") })); o.position.set(misch(x0 + 0.5, x1 - 0.5, (k * 0.37) % 1), 0, 0.06); o.userData.blase = [KAMMERN[i][2], y1 - 0.7, k * 0.31]; o.layers.set(NOINK); w.parts.treibgut.add(o); } });
  P.brocken = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.34), twoTone(new THREE.MeshLambertMaterial({ color: "#fbf0f5" })), 26); P.brocken.frustumCulled = false; R.add(P.brocken);
};
/** halbe Breite des Lochs nach `s` Sekunden Wachstum: ruckweise, weil jedes Mal ein Stück Salz abbricht */
const breite = (s: number) => { const n = 5, D = 3.6, u = k01(s / D) * n, i = Math.floor(u); return 0.2 + 2.9 * ((i + sanft((u - i) * 2.2)) / n) ** 1.5; };

export const schnitt: PlaceDef = {
  key: "schnitt", about: "Aufgeschnittener Boden: See mit Bohrturm, Erde, Fels, Salzstock mit erleuchteten Kammern und kleinen Menschen. Das Loch wächst, das Wasser stürzt hinein. Nicht maßstäblich.",
  build, sonne: [-0.45, 0.55, 0.7], sun: [-60, 40], cam: { box: false, beats: false },
  angles: {
    oben: { pos: [0.6, 1.6, 17], look: [0, 0.4, 0], fov: 44, focus: [0, 0, 0], blur: 0, note: "See, Turm und dünner Boden" },
    kopf: { pos: [0.5, -20.6, 7], look: [0, -21.2, 0], fov: 42, focus: [0, -21.4, 0], blur: 0, note: "Bohrkopf im Salz" },
    kammern: { pos: [0.4, -25.2, 15.5], look: [0, -26.2, 0], fov: 46, focus: [0, -25, 0], blur: 0, note: "Kammern mit Menschen" },
    loch: { pos: [1.4, -13.4, 14], look: [LOCH, -14.2, 0], fov: 44, focus: [LOCH, -14, 0], blur: 0, note: "Loch im Salz" },
    ganz: { pos: [1.2, -13.5, 39], look: [0.6, -14.2, 0], fov: 46, focus: [0, -13, 0], blur: 0, note: "alles: See oben, Kammern unten" },
  },
  marks: { mitte: { x: 0, z: 2, y: 0, note: "nur der Vollständigkeit halber" } },
  effects: { turm: "Turm steht oben", klemmt: "Bohrgestänge ruckt fest", leer: "keine Menschen mehr unten", geflutet: "alle Kammern stehen voll Wasser", laeuft: "dünner Strahl fließt in die Kammer", waechst: "Loch wächst ruckweise, Salz bricht ab" },
  tick: (w, id, f) => {
    const t = f / FPS, P = w.parts as unknown as Teile, seit = (n: string) => { const a = w.effectAt(id, n); return a === null ? null : t - a / FPS; }, kl = seit("klemmt"), la = seit("laeuft"), wa = seit("waechst"), leer = seit("leer") !== null;
    P.turm.visible = w.parts.rohr.visible = seit("turm") !== null; w.parts.rohr.position.x = kl !== null && kl > 0 ? 0.1 * Math.sin(kl * 55) * Math.exp(-(kl % 0.7) * 5) : 0; P.turm.position.x = w.parts.rohr.position.x * 0.6;
    P.mensch.forEach((g, i) => { g.visible = !leer; const s = Math.sin(t * 0.9 + i * 1.9); g.rotation.y = 0.7 * s; g.position.y += (KAMMERN[[0, 0, 0, 0, 1, 1, 2, 2, 2, 3, 3, 4, 4, 4][i]][2] + 0.05 * Math.abs(Math.sin(t * 5 + i)) - g.position.y); g.rotation.z = 0.05 * Math.sin(t * 5 + i); });
    const an = la !== null && la > -0.01, h = !an ? 0 : wa !== null && wa > 0 ? breite(wa) : 0.2, fort = an ? sanft(la! / 0.5) : 0, pegel = -(wa !== null && wa > 0 ? 1.5 * sanft(wa / 4) : 0), boden = KAMMERN[0][2], fuell = an ? 0.15 + 1.5 * k01((la! - 0.4) / 9) + (wa !== null && wa > 0 ? 0.9 * k01(wa / 4) : 0) : 0;
    P.wasser.position.y = pegel; P.wasser.scale.y = -GRUND + pegel + 0.5;
    const rauh = (y: number, s: number) => 0.16 * Math.sin(y * 2.1 + s) + 0.1 * Math.sin(y * 5.3 + s * 2), ende = misch(GRUND, boden + fuell, fort), o = GRUND + 0.35;
    P.kante.visible = P.strahl.visible = an; if (an) { const kw = 0.12 + 0.16 * h; P.kante.setze((u) => { const y = misch(o, KAMMERN[0][3] + 0.02, u), q = (h + kw) * (0.9 + 0.25 * (1 - u)) * Math.min(1, fort * 1.5); return [[LOCH - q - rauh(y, 1) * Math.min(1, h), y, 0.05], [LOCH + q + rauh(y, 4) * Math.min(1, h), y, 0.05]]; }, 0); P.kante.scale.y = 1;
      P.strahl.setze((u) => { const y = misch(o + 0.15, ende, u), q = h * (0.92 + 0.3 * (1 - u) ** 3); return [[LOCH - q - 0.05 * Math.sin(y * 3 + t * 9), y, 0.09], [LOCH + q + 0.05 * Math.sin(y * 3.3 - t * 8), y, 0.09]]; }, t * 11); }
    P.gischt.zeige([LOCH, boden + fuell, 0], [h + 0.5, 0.6], 0.22 + 0.16 * h, t, fort > 0.95 ? 1 : 0);
    P.flut.forEach((m, i) => { const s = seit("geflutet") !== null ? KAMMERN[i][3] - KAMMERN[i][2] - 0.28 : i === 0 ? fuell : i < 3 ? fuell - 0.5 : 0; m.visible = s > 0.02; m.scale.y = Math.max(0.02, s) + 0.03 * Math.sin(t * 5 + i); });
    w.parts.treibgut.visible = seit("geflutet") !== null; w.parts.treibgut.children.forEach((o, i) => { const b = o.userData.blase as number[] | undefined; if (b) o.position.y = misch(b[0] + 0.2, b[1], (t * 0.35 + b[2]) % 1); else o.rotation.z = 0.16 * Math.sin(t * 1.7 + i); });
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(); P.brocken.visible = wa !== null && wa > 0; for (let i = 0; i < 26; i++) { const ab = 0.72 * Math.floor(i / 5.2) + 0.03 * (i % 5), s = (wa ?? 0) - ab, y0 = -14.5 - 1.6 * (i % 5) + 0.7 * Math.sin(i * 7), seite = i % 2 ? 1 : -1, weg = s < 0 || y0 - 5 * s * s < boden, gr = s < 0 ? 0 : weg ? 0 : 0.7 + 0.5 * ((i * 0.37) % 1); P.brocken.setMatrixAt(i, M.compose(new THREE.Vector3(LOCH + seite * (breite(ab) - 0.25 * s), y0 - 5 * Math.max(0, s) ** 2, 0.5), Q.setFromEuler(E.set(s * 5 + i, s * 3, i)), new THREE.Vector3(gr, gr, gr))); } P.brocken.instanceMatrix.needsUpdate = true;
  },
};
