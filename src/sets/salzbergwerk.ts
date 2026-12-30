// Ort „salzbergwerk“: Stollen aus Salz mit Lampenkette, tiefer liegender Strecke für den Schlammstrom, Schaltkasten und Förderkorb.
// Gebaut für Lake Peigneur, Look „lampen“. Alle Maße sind Bühnenmaße.
import * as THREE from "three";
import { Batch } from "../videos/pigeon/build";
import { ctex, rng } from "../videos/pigeon/paint";
import { twoTone } from "../videos/pigeon/shade";
import { addLamp, leuchtet } from "../lib/lamps";
import { V3 } from "../lib/room";
import { holz, matt } from "../lib/raumbild";
import { kiste, k01, misch, sanft, schild, stab } from "./bauteile";
import { PlaceDef, PlaceWorld } from "./place";

const FPS = 30, HALB = 4.3, HOCH = 5.4, HINTEN = -34, KANTE = -2.6, TIEF = -1.15, KORB = { x: -2.55, z: -1.2 }, KASTEN = { x: 2.55, z: -1.75 };
/** Salz: helle Bänder mit dunkleren Schlieren und Hackspuren */
const salz = (key: string, grund: string, band: string, hell: string) => { const t = ctex("sbSalz" + key, 1024, 1024, (g) => {
  const r = rng(41); g.fillStyle = grund; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 9; i++) { const y = i * 114 + r() * 40, h = 14 + r() * 34; g.fillStyle = band; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 1024; x += 32) g.lineTo(x, y + 13 * Math.sin((x / 1024) * 6.283 * 2 + i)); for (let x = 1024; x >= 0; x -= 32) g.lineTo(x, y + h + 13 * Math.sin((x / 1024) * 6.283 * 2 + i + 0.5)); g.fill(); }
  g.lineCap = "round"; for (let i = 0; i < 90; i++) { const x = r() * 1024, y = r() * 1024, l = 16 + r() * 40; g.strokeStyle = i % 3 ? hell : band; g.lineWidth = 5 + r() * 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * 0.6, y + l); g.stroke(); }
}); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
/** grob gehauene Fläche: Gitter mit Stufen, `ort(u, v, d)` setzt den Punkt, d = Vorsprung */
const fels = (n: number, m: number, ort: (u: number, v: number, d: number) => V3, kachel: [number, number], mat: THREE.Material, saat: number) => {
  const g = new THREE.PlaneGeometry(1, 1, n, m), p = g.attributes.position as THREE.BufferAttribute, uv = g.attributes.uv as THREE.BufferAttribute, r = rng(saat), D = Array.from({ length: (n + 1) * (m + 1) }, () => r());
  for (let i = 0; i < p.count; i++) { const u = uv.getX(i), v = uv.getY(i); p.setXYZ(i, ...ort(u, v, D[i])); uv.setXY(i, u * kachel[0], v * kachel[1]); }
  const flach = g.toNonIndexed(); flach.computeVertexNormals(); const o = new THREE.Mesh(flach, mat); o.receiveShadow = true; o.castShadow = false; return o;
};
const lam2 = (map: THREE.Texture) => twoTone(new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide }));

type Teile = { korb: THREE.Group; gitter: THREE.Group; schlamm: THREE.Mesh; faesser: THREE.Group[]; hebel: THREE.Group; wand: THREE.PointLight[] };
const build = (w: PlaceWorld) => {
  const R = w.root, P = w.parts, b = new Batch(), wand = lam2(salz("W", "#e6d3dc", "#c9a9bd", "#fbf1f3")), boden = lam2(salz("B", "#cdb6c4", "#b497ab", "#e6d5de"));
  const L = -HINTEN + 7;
  for (const s of [-1, 1]) R.add(fels(34, 6, (u, v, d) => [s * (HALB + 0.55 * d - 0.5 * Math.sin(v * 3) + 0.35), TIEF - 0.2 + v * (HOCH - TIEF + 0.4), 7 - u * L], [9, 1.4], wand, 7 + s));
  R.add(fels(34, 7, (u, v, d) => [(v - 0.5) * 2 * (HALB + 0.6), HOCH - 0.5 * d - 0.7 * Math.abs(v - 0.5) ** 2, 7 - u * L], [9, 2], wand, 21));
  R.add(fels(10, 6, (u, v, d) => [(u - 0.5) * 2 * (HALB + 0.6), TIEF + v * (HOCH - TIEF), HINTEN + 0.6 * d], [2, 1.4], wand, 5));
  R.add(fels(8, 10, (u, v, d) => [(u - 0.5) * 2 * (HALB + 0.5), -0.03 * d, 7 - v * (7 - KANTE)], [2, 2], boden, 9)); // Absatz vorn
  R.add(fels(8, 2, (u, v, d) => [(u - 0.5) * 2 * (HALB + 0.5), -v * -TIEF, KANTE - 0.25 * v - 0.12 * d], [2, 0.4], boden, 12));
  R.add(fels(8, 26, (u, v, d) => [(u - 0.5) * 2 * (HALB + 0.5), TIEF - 0.04 * d, KANTE - 0.2 - v * (KANTE - HINTEN)], [2, 7], boden, 15));
  R.add(fels(10, 6, (u, v, d) => [(0.5 - u) * 2 * (HALB + 0.6), v * HOCH, 7 - 0.4 * d], [2, 1.4], wand, 6)); // Wand hinter der Kamera, für den Blick von den Fässern her
  // Holzausbau, Lampenkette, Rohre
  const balken = holz("#a9713f", 3), dunkel = matt("#3d3854"), gelb = matt("#f2b632"), rot = matt("#e2452f"), stahl = matt("#69728f");
  for (let i = 0; i < 6; i++) { const z = -4.6 - i * 5; for (const s of [-1, 1]) kiste(b, [s * 3.75 - 0.17, TIEF, z - 0.17], [s * 3.75 + 0.17, 4.7, z + 0.17], balken); kiste(b, [-4.1, 4.55, z - 0.2], [4.1, 4.95, z + 0.2], balken); }
  for (const y of [3.5, 3.85]) stab(b, [4.05, y, 6], [4.05, y, HINTEN + 1], 0.09, y > 3.6 ? rot : stahl);
  let vor: V3 | null = null; for (let i = 0; i < 8; i++) { const p: V3 = [i % 2 ? 0.7 : -0.7, 4.35, 1.6 - i * 4.1]; if (vor) for (let k = 0; k < 6; k++) { const q = (u: number): V3 => [misch(vor![0], p[0], u), 4.52 - 0.5 * Math.sin(Math.PI * u), misch(vor![2], p[2], u)]; stab(b, q(k / 6), q((k + 1) / 6), 0.022, dunkel, 6); } vor = p;
    const schirm = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.26, 20, 1, true), twoTone(new THREE.MeshLambertMaterial({ color: "#2f8f86", emissive: "#0d3b36", side: THREE.DoubleSide }), 1, false)); schirm.position.set(p[0], p[1] + 0.12, p[2]); schirm.castShadow = false; R.add(leuchtet(schirm)); addLamp(R, [p[0], p[1] - 0.06, p[2]], { color: "#ffc46e", power: i < 2 ? 15 : 11, reach: i < 2 ? 9.5 : 8, bulb: 0.11, halo: 1.3 }); }
  // Förderkorb mit Schacht
  for (const x of [-1.05, 1.05]) for (const z of [-0.85, 0.85]) stab(b, [KORB.x + x * 1.12, 0, KORB.z + z * 1.12], [KORB.x + x * 1.12, HOCH, KORB.z + z * 1.12], 0.07, dunkel);
  const korb = new THREE.Group(), k = new Batch(); kiste(k, [-1.05, 0.02, -0.85], [1.05, 0.12, 0.85], stahl); kiste(k, [-1.1, 2.75, -0.9], [1.1, 2.95, 0.9], gelb); for (const x of [-1, 1]) for (const z of [-0.8, 0.8]) stab(k, [x, 0.1, z], [x, 2.8, z], 0.055, gelb); for (let i = 0; i < 9; i++) stab(k, [-1 + i * 0.25, 0.1, -0.82], [-1 + i * 0.25, 2.8, -0.82], 0.024, stahl, 6); for (const y of [0.55, 1.05]) { stab(k, [-1, y, -0.8], [-1, y, 0.8], 0.04, gelb); stab(k, [1, y, -0.8], [1, y, 0.8], 0.04, gelb); } stab(k, [0, 2.9, 0], [0, 12, 0], 0.05, dunkel); k.build(korb); korb.position.set(KORB.x, 0, KORB.z); R.add((P.korb = korb));
  // Schaltkasten auf Ständer, Hebel getrennt
  const X = KASTEN.x, Z = KASTEN.z; for (const s of [-0.38, 0.38]) stab(b, [X + s, 0, Z - 0.05], [X + s, 1.1, Z - 0.05], 0.05, stahl); kiste(b, [X - 0.56, 0.92, Z - 0.22], [X + 0.56, 2.42, Z], matt("#3f86c0")); kiste(b, [X - 0.48, 1.0, Z], [X + 0.48, 2.34, Z + 0.03], matt("#2f6596")); kiste(b, [X - 0.2, 1.3, Z + 0.03], [X + 0.02, 2.0, Z + 0.06], dunkel); stab(b, [X, 2.4, Z - 0.1], [X, HOCH, Z - 0.1], 0.04, dunkel);
  for (let i = 0; i < 3; i++) b.add(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 16).rotateX(Math.PI / 2).translate(X + 0.27, 2.12 - i * 0.2, Z + 0.045), [rot, gelb, matt("#49a35a")][i]);
  schild(b, "Strom", ["STROM"], X, 2.68, Z - 0.1, 0.95, 0.34, "#e2452f");
  const hebel = new THREE.Group(), h = new Batch(); stab(h, [0, 0, 0.05], [0, 0.42, 0.1], 0.035, stahl); h.add(new THREE.SphereGeometry(0.075, 16, 12).translate(0, 0.45, 0.1), rot); h.build(hebel); hebel.position.set(X - 0.09, 1.62, Z + 0.05); R.add((P.hebel = hebel));
  // Werkzeug und Salzhaufen
  for (const [x, z, s] of [[3.4, 1.7, 0.7], [-3.5, 1.9, 0.8], [3.7, -9, 1.1], [-3.4, -14, 1.2]]) for (let i = 0; i < 7; i++) b.add(new THREE.DodecahedronGeometry(s * (0.22 + 0.12 * (i % 3))).translate(x + s * 0.45 * Math.cos(i * 1.9), (z < KANTE ? TIEF : 0) + s * (i < 5 ? 0.14 : 0.42), z + s * 0.4 * Math.sin(i * 1.9)), matt(i % 2 ? "#f0e2e8" : "#d9c1cf"));
  b.build(R);
  // Schlamm mit Fässern
  const sch = new THREE.Mesh(new THREE.PlaneGeometry(2 * HALB + 0.6, KANTE - HINTEN, 24, 80).rotateX(-Math.PI / 2).translate(0, 0, (KANTE + HINTEN) / 2 - 0.1), twoTone(new THREE.MeshLambertMaterial({ map: ctex("sbSchlamm", 512, 1024, (g) => { const r = rng(3); g.fillStyle = "#8a5a3a"; g.fillRect(0, 0, 512, 1024); for (let i = 0; i < 60; i++) { g.fillStyle = i % 2 ? "#a87048" : "#6c4430"; const x = r() * 512, y = r() * 1024; for (const o of [-1024, 0, 1024]) { g.beginPath(); g.ellipse(x, y + o, 8 + r() * 22, 40 + r() * 80, 0, 0, 7); g.fill(); } } }).clone() }))); { const m = (sch.material as THREE.MeshLambertMaterial).map!; m.wrapS = m.wrapT = THREE.RepeatWrapping; m.repeat.set(1.5, 4); m.needsUpdate = true; } sch.receiveShadow = true; R.add((P.schlamm = sch));
  const F: THREE.Group[] = []; for (let i = 0; i < 9; i++) { const g = new THREE.Group(), q = new Batch(), m = [rot, matt("#3f86c0"), gelb][i % 3]; q.add(new THREE.CylinderGeometry(0.34, 0.34, 1.02, 24).rotateZ(Math.PI / 2), m); for (const x of [-0.5, -0.17, 0.17, 0.5]) q.add(new THREE.TorusGeometry(0.345, 0.03, 8, 24).rotateY(Math.PI / 2).translate(x, 0, 0), dunkel); q.build(g); R.add(g); F.push(g); } (P as unknown as Teile).faesser = F;
};

export const salzbergwerk: PlaceDef = {
  key: "salzbergwerk", about: "Stollen aus Salz mit Lampenkette, Schaltkasten, Förderkorb und tiefer Strecke, durch die Schlamm mit Fässern strömen kann. Gebaut für Lake Peigneur, Look „lampen“.",
  build, sun: [60, 50], cam: { box: false, beats: false },
  angles: {
    stollen: { pos: [0.3, 2.0, 6.4], look: [0, 1.75, -4], fov: 50, focus: [0, 1.4, -1], blur: 0, note: "ganzer Stollen mit Absatz, Korb links, Kasten rechts" },
    kasten: { pos: [1.55, 1.6, 2.5], look: [2.12, 1.45, -1.6], fov: 42, focus: [2, 1.5, -1.4], blur: 2, note: "Schaltkasten halbnah" },
    strom: { pos: [0.4, 1.05, -0.4], look: [-0.2, -0.75, -8], fov: 52, focus: [0, -0.7, -6], blur: 0, note: "über die Kante auf den Schlammstrom" },
    korb: { pos: [-0.5, 1.6, 4.2], look: [-2.1, 1.4, -1.2], fov: 46, focus: [-2.3, 1.4, -1.1], blur: 1, note: "Förderkorb" },
  },
  marks: {
    ...Object.fromEntries([[-1.9, -5.2], [1.3, -6.4], [-0.6, -8.2], [2.3, -9.2], [-2.4, -11], [0.7, -12.5], [-1, -15.5]].map(([x, z], i) => [`strecke_${i + 1}`, { x, z, y: TIEF, note: "unten in der Strecke" }])),
    absatz_l: { x: -0.75, z: -0.5, y: 0, note: "auf dem Absatz links" }, absatz_m: { x: 0.35, z: -1.0, y: 0, note: "auf dem Absatz Mitte" }, kasten: { x: KASTEN.x - 0.62, z: KASTEN.z + 0.5, y: 0, note: "links vor dem Schaltkasten" },
    korb_vor: { x: KORB.x + 1.35, z: KORB.z + 1.5, y: 0, note: "vor dem Korb" }, korb_1: { x: KORB.x - 0.55, z: KORB.z - 0.2, y: 0.12, note: "im Korb" }, korb_2: { x: KORB.x + 0.1, z: KORB.z - 0.3, y: 0.12, note: "im Korb" }, korb_3: { x: KORB.x + 0.6, z: KORB.z + 0.1, y: 0.12, note: "im Korb" }, rechts: { x: 3.4, z: 0.2, y: 0, note: "rechts am Rand" },
  },
  effects: { schlamm: "Schlamm mit Fässern strömt durch die Strecke", schlamm_kommt: "Schlamm steigt", schaltet: "Hebel wird dreimal umgelegt", korb_faehrt: "Förderkorb fährt hoch" },
  floor: (w, x, z) => (Math.abs(x - KORB.x) < 1.05 && Math.abs(z - KORB.z) < 0.85 ? w.parts.korb.position.y : 0),
  tick: (w, id, f) => {
    const t = f / FPS, P = w.parts as unknown as Teile, seit = (n: string) => { const a = w.effectAt(id, n); return a === null ? null : t - a / FPS; }, s = seit("schlamm"), kommt = seit("schlamm_kommt"), da = s !== null ? 1 : kommt !== null ? sanft(kommt / 1.6) : 0, y = misch(TIEF - 0.3, -0.42, da);
    P.schlamm.visible = da > 0; const g = P.schlamm.geometry.attributes.position as THREE.BufferAttribute; if (da > 0) { for (let i = 0; i < g.count; i++) { const x = g.getX(i), z = g.getZ(i); g.setY(i, y + 0.07 * Math.sin(z * 1.3 - t * 6 + Math.sin(x)) + 0.04 * Math.sin(x * 2.1 + t * 3.3)); } g.needsUpdate = true; P.schlamm.geometry.computeVertexNormals(); (P.schlamm.material as THREE.MeshLambertMaterial).map!.offset.y = (t * 0.28) % 1; }
    P.faesser.forEach((o, i) => { o.visible = da > 0.4; const l = 26, u = (t * 2.7 + i * 2.9) % l, z = KANTE - 1.0 - l + u, stau = k01((u - l + 5) / 5); o.position.set(-2.7 + ((i * 2.17) % 5.4) + 0.25 * Math.sin(t * 1.6 + i), y + 0.12 + 0.09 * Math.sin(t * 4.1 + i * 2), z - stau * 1.2); o.rotation.set(0.35 * Math.sin(t * 3 + i), i * 1.1 + 0.5 * Math.sin(t * 1.1 + i), 0.22 * Math.sin(t * 3.7 + i * 1.7)); });
    const h = seit("schaltet"), q = h === null || h < 0 || h > 1.5 ? 0 : (h % 0.42) / 0.42; P.hebel.rotation.x = 1.9 * (h !== null && h >= 0 && h < 1.26 ? sanft(q / 0.25) * (1 - sanft((q - 0.55) / 0.25)) : 0);
    const kf = seit("korb_faehrt"); P.korb.position.y = kf === null || kf < 0 ? 0 : 0.03 * Math.sin(kf * 40) * Math.exp(-kf * 5) + 2.9 * kf * kf;
  },
};

