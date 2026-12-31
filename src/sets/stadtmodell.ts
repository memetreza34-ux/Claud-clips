// Ort „stadtmodell“: London als Tischmodell. Themse, Parks, Häuserblöcke, Wahrzeichen und genau 750 Bankfähnchen, die nacheinander aufploppen.
// Lage und Form sind vereinfacht, keine Karte. Ein kleines Haus mit Antenne ist Roberts Wohnung, daneben eine goldene Fahne: die Bank.
import * as THREE from "three";
import { Batch, lam } from "../videos/pigeon/build";
import { NOINK } from "../videos/pigeon/ink";
import { ctex, rng } from "../videos/pigeon/paint";
import { V3 } from "../lib/room";
import { matt } from "../lib/raumbild";
import { kiste, sanft, stab } from "./bauteile";
import { PlaceDef, PlaceWorld } from "./place";

export const BANKEN = 750, ROBERT: V3 = [-2.15, 0, -0.55], BANK: V3 = [-0.75, 0, -1.25];
/** Themse: Mitte des Flusses bei x */
const fluss = (x: number) => 2.6 + 1.15 * Math.sin(x * 0.62 + 0.5) + 0.35 * Math.sin(x * 1.4), BREIT = 0.52;
const PARKS: [number, number, number, number][] = [[-2.9, -3.1, 1.15, 0.95], [-3.6, 0.55, 1.35, 0.6], [3.9, -2.4, 0.8, 0.7], [1.2, 5.6, 0.9, 0.7]];
const imPark = (x: number, z: number, r = 0.12) => PARKS.some(([a, b, c, d]) => ((x - a) / (c + r)) ** 2 + ((z - b) / (d + r)) ** 2 < 1), nahe = (x: number, z: number, p: V3, r: number) => Math.hypot(x - p[0], z - p[2]) < r;

const build = (w: PlaceWorld) => {
  const G = w.root, b = new Batch(), r = rng(41), F = ["#c9785a", "#d9a878", "#b86a58", "#e0c49a", "#a8a0a8", "#c98a5a", "#8f7a8c"], dach = ["#6a5a78", "#8a4a44", "#5a6a8c"].map(matt), weiss = matt("#f4e8cc"), stein = matt("#d8c8a8"), gruen = matt("#6fa858"), dunkel = matt("#3a3f58"), wasser = matt("#4f9ac8");
  w.sky({ fogNear: 16, fogFar: 60 });
  kiste(b, [-9, -0.3, -10], [9, 0, 9], matt("#b9b0a4"));
  { const s = new THREE.Shape(), n = 60; for (let i = 0; i <= n; i++) { const x = -9 + (18 * i) / n; i ? s.lineTo(x, -(fluss(x) - BREIT)) : s.moveTo(x, -(fluss(x) - BREIT)); } for (let i = n; i >= 0; i--) { const x = -9 + (18 * i) / n; s.lineTo(x, -(fluss(x) + BREIT)); } b.add(new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2).translate(0, 0.012, 0), wasser); }
  for (const [x, z, a, c] of PARKS) { b.add(new THREE.CylinderGeometry(1, 1, 0.03, 40).scale(a, 1, c).translate(x, 0.015, z), gruen); for (let i = 0; i < 16; i++) { const q = r() * 6.28, d = Math.sqrt(r()) * 0.86, h = 0.09 + 0.05 * r(); b.add(new THREE.SphereGeometry(h, 9, 7).translate(x + a * d * Math.cos(q), h, z + c * d * Math.sin(q)), matt(i % 2 ? "#4f8a4a" : "#5f9c52")); } }
  // Häuserblöcke in Reihen, dazwischen Straßen
  const frei: [number, number, number][] = [];
  for (let gx = -8.6; gx < 8.7; gx += 0.62) for (let gz = -9.4; gz < 8.6; gz += 0.62) {
    const x = gx + 0.12 * Math.sin(gz * 1.3), z = gz + 0.12 * Math.sin(gx * 1.1); if (Math.abs(z - fluss(x)) < BREIT + 0.3 || imPark(x, z, 0.3) || nahe(x, z, ROBERT, 0.5) || nahe(x, z, BANK, 0.45)) continue;
    const n = 1 + Math.floor(r() * 3), B = 0.46; for (let i = 0; i < n; i++) { const w0 = B / n, h = 0.16 + 0.26 * r() + (Math.hypot(x - 2, z) < 2 ? 0.14 : 0), x0 = x - B / 2 + i * w0; kiste(b, [x0 + 0.006, 0, z - 0.2], [x0 + w0 - 0.006, h, z + 0.2], matt(F[Math.floor(r() * F.length)])); const d = new THREE.CylinderGeometry(0.001, 0.29, 0.11, 4).rotateY(Math.PI / 4).scale(w0 / 0.41, 1, 1).translate(x0 + w0 / 2, h + 0.055, z); b.add(d, dach[Math.floor(r() * 3)]); frei.push([x0 + w0 / 2, h + 0.05, z]); }
  }
  // Wahrzeichen: Uhrturm, Kuppel, Fernmeldeturm, Zugbrücke
  { const x = 0.3, z = fluss(0.3) - 0.85; kiste(b, [x - 0.1, 0, z - 0.1], [x + 0.1, 1.15, z + 0.1], stein); kiste(b, [x - 0.13, 0.85, z - 0.13], [x + 0.13, 1.1, z + 0.13], weiss); b.add(new THREE.ConeGeometry(0.15, 0.32, 4).rotateY(Math.PI / 4).translate(x, 1.3, z), matt("#5a7a68")); b.add(new THREE.CylinderGeometry(0.085, 0.085, 0.02, 20).rotateX(Math.PI / 2).translate(x, 0.98, z + 0.135), matt("#fffaf0")); kiste(b, [x + 0.14, 0, z - 0.14], [x + 1.0, 0.36, z + 0.12], stein); }
  { const x = 2.8, z = 0.6; b.add(new THREE.CylinderGeometry(0.34, 0.36, 0.42, 28).translate(x, 0.21, z), stein); b.add(new THREE.SphereGeometry(0.33, 26, 14, 0, 6.283, 0, 1.571).scale(1, 1.1, 1).translate(x, 0.42, z), matt("#8fa0b8")); b.add(new THREE.CylinderGeometry(0.05, 0.06, 0.16, 12).translate(x, 0.85, z), weiss); }
  { const x = 0.5, z = -2.5, m = matt("#a9b7c8"); b.add(new THREE.CylinderGeometry(0.1, 0.1, 1.5, 18).translate(x, 0.75, z), m); for (let i = 0; i < 6; i++) b.add(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 18).translate(x, 0.9 + i * 0.12, z), dunkel); b.add(new THREE.CylinderGeometry(0.17, 0.17, 0.12, 18).translate(x, 1.62, z), weiss); stab(b, [x, 1.65, z], [x, 2.0, z], 0.014, dunkel, 6); }
  { const x = 5.2, z = fluss(5.2); for (const s of [-1, 1]) { kiste(b, [x - 0.13, 0, z + s * 0.36 - 0.13], [x + 0.13, 0.72, z + s * 0.36 + 0.13], stein); b.add(new THREE.ConeGeometry(0.17, 0.26, 4).rotateY(Math.PI / 4).translate(x, 0.85, z + s * 0.36), matt("#5f7f9c")); } kiste(b, [x - 0.08, 0.2, z - 0.95], [x + 0.08, 0.25, z + 0.95], matt("#6fa0b8")); kiste(b, [x - 0.04, 0.58, z - 0.36], [x + 0.04, 0.63, z + 0.36], matt("#6fa0b8")); }
  for (const x of [-3.4, -1.2, 2.2]) kiste(b, [x - 0.07, 0.06, fluss(x) - 0.68], [x + 0.07, 0.1, fluss(x) + 0.68], weiss);
  // Roberts Haus: größer als die anderen, helles Fenster, Antenne. Gegenüber die Bank
  { const [x, , z] = ROBERT; kiste(b, [x - 0.2, 0, z - 0.18], [x + 0.2, 0.5, z + 0.18], matt("#c9623c")); b.add(new THREE.CylinderGeometry(0.001, 0.32, 0.2, 4).rotateY(Math.PI / 4).translate(x, 0.6, z), matt("#5a4a68")); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.17), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.5, 0.6) })); f.position.set(x, 0.33, z + 0.182); f.layers.set(NOINK); G.add(f); stab(b, [x + 0.1, 0.55, z], [x + 0.1, 1.05, z], 0.012, dunkel, 6); for (const y of [0.86, 0.95, 1.03]) stab(b, [x - 0.03, y, z], [x + 0.23, y, z], 0.009, dunkel, 6); }
  { const [x, , z] = BANK; kiste(b, [x - 0.24, 0, z - 0.18], [x + 0.24, 0.42, z + 0.16], stein); for (let i = 0; i < 4; i++) b.add(new THREE.CylinderGeometry(0.028, 0.032, 0.34, 12).translate(x - 0.18 + i * 0.12, 0.17, z + 0.2), weiss); const s = new THREE.Shape(); s.moveTo(-0.27, 0); s.lineTo(0.27, 0); s.lineTo(0, 0.15); b.add(new THREE.ExtrudeGeometry(s, { depth: 0.4, bevelEnabled: true, bevelSize: 0.0006, bevelThickness: 0.0006, bevelSegments: 1 }).translate(x, 0.4, z - 0.16), weiss); }
  b.build(G);
  // 750 Fähnchen, von der Mitte nach außen
  const P: V3[] = []; let i = 0; while (P.length < BANKEN - 1) { const [x, y, z] = frei[(i * 37) % frei.length]; P.push([x + (r() - 0.5) * 0.2, y - 0.03, z + (r() - 0.5) * 0.24]); i++; } P.sort((a, c) => Math.hypot(a[0], a[2] + 1) - Math.hypot(c[0], c[2] + 1)); P.splice(7, 0, [BANK[0], 0.5, BANK[2]]);
  const wimpel = new THREE.Shape(); wimpel.moveTo(0, 0); wimpel.lineTo(0.27, 0.085); wimpel.lineTo(0, 0.17); const mast = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.009, 0.009, 0.42, 6).translate(0, 0.21, 0), lam("smMast", () => ({ color: "#fff3d6" })), BANKEN), tuch = new THREE.InstancedMesh(new THREE.ExtrudeGeometry(wimpel, { depth: 0.008, bevelEnabled: true, bevelSize: 0.0006, bevelThickness: 0.0006, bevelSegments: 1 }).translate(0.006, 0.245, 0), lam("smTuch", () => ({ color: "#ffffff" })), BANKEN);
  P.forEach((_, n) => tuch.setColorAt(n, new THREE.Color(n === 7 ? "#ffc21a" : ["#d8283a", "#e04a34", "#c81f3f"][n % 3]))); for (const m of [mast, tuch]) { m.layers.set(NOINK); m.frustumCulled = false; G.add(m); } mast.userData.orte = P; w.parts.mast = mast; w.parts.tuch = tuch;
  // gestrichelter Weg zwischen Robert und Bank, Schild daran
  const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(ROBERT[0], 0.85, ROBERT[2]), new THREE.Vector3((ROBERT[0] + BANK[0]) / 2, 1.75, (ROBERT[2] + BANK[2]) / 2), new THREE.Vector3(BANK[0], 0.95, BANK[2])), weg = (w.parts.weg = new THREE.Group()); for (let n = 0; n < 15; n++) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.15, 0.2) })); o.position.copy(c.getPoint((n + 0.5) / 15)); o.layers.set(NOINK); weg.add(o); } G.add(weg);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.31), new THREE.MeshBasicMaterial({ map: ctex("smKm", 512, 184, (g) => { g.fillStyle = "#241726"; g.fillRect(0, 0, 512, 184); g.fillStyle = "#fff3d6"; g.fillRect(10, 10, 492, 164); g.fillStyle = "#c8283a"; g.font = '900 118px "Arial Rounded MT Bold", Arial'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("< 1 km", 256, 98, 460); }) })); s.position.set((ROBERT[0] + BANK[0]) / 2, 1.72, (ROBERT[2] + BANK[2]) / 2); s.layers.set(NOINK); G.add((w.parts.schild = s));
};

export const stadtmodell: PlaceDef = {
  key: "stadtmodell", about: "London als Tischmodell mit Themse, Parks, Wahrzeichen und genau 750 Bankfähnchen, die aufploppen. Kleines Haus mit Antenne und die eine goldene Fahne, dazwischen ein gestrichelter Weg.",
  build, sonne: [-0.55, 0.6, 0.7], cam: { box: false, beats: false },
  angles: { ganz: { pos: [0.4, 7.2, 9.2], look: [0, 0, -0.9], fov: 50, focus: [0, 0, 0], blur: 0, note: "die ganze Stadt" }, nah: { pos: [-1.2, 1.9, 2.6], look: [-1.45, 0.75, -1.0], fov: 46, focus: [-1.45, 0.5, -0.9], blur: 2, note: "Roberts Haus und die Bank" } },
  marks: { mitte: { x: 0, z: 0, note: "Mitte des Modells, nur für Dinge" } }, effects: { faehnchen: "750 Fähnchen ploppen von der Mitte nach außen auf (45 Bilder)", banken: "alle Fähnchen stehen schon", weg: "gestrichelter Weg von Roberts Haus zur Bank, danach das Schild unter 1 km" },
  tick: (w, id, f) => {
    const a = w.effectAt(id, "faehnchen"), da = w.effectAt(id, "banken") !== null, P = w.parts.mast.userData.orte as V3[], M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    P.forEach((p, n) => { const t = da ? 99 : a === null ? -1 : f - a - (n / P.length) ** 0.8 * 38, u = Math.max(0, Math.min(1, t / 7)), k = u <= 0 ? 0 : u >= 1 ? 1 : 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2, gross = n === 7 ? 1.9 : 1; q.setFromEuler(e.set(0, 0.35 + 0.22 * Math.sin(f * 0.09 + p[0] * 1.6 + p[2]), 0.05 * Math.sin(n))); M.compose(new THREE.Vector3(...p), q, new THREE.Vector3(1, 1, 1).multiplyScalar(Math.max(0.0001, k * gross))); for (const m of ["mast", "tuch"]) (w.parts[m] as THREE.InstancedMesh).setMatrixAt(n, M); });
    for (const m of ["mast", "tuch"]) (w.parts[m] as THREE.InstancedMesh).instanceMatrix.needsUpdate = true;
    const c = w.effectAt(id, "weg"), z = c === null ? -1 : f - c; w.parts.weg.children.forEach((o, n) => { const k = sanft((z - n * 1.3) / 5); o.visible = k > 0; o.scale.setScalar(k || 0.001); }); const k = sanft((z - 21) / 7); w.parts.schild.visible = k > 0; w.parts.schild.scale.setScalar(k || 0.001);
  },
};
