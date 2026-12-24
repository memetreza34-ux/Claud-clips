// Das Labor für Clips mit Look (Phase 09 + 10b). Gleiche Marken wie das alte Labor (labor.ts), das für alte Clips unverändert bleibt.
// Ebenen: vorn Rollwagen und Werkbank, Mitte Prüfstand und Figur, hinten ruhige Wand mit einem Lichtfleck. Farben: helles Salbei, Petrol, Holz, ein Orange.
import * as THREE from "three";
import { Batch, V, boxGeo, lam } from "../videos/pigeon/build";
import { NOINK } from "../videos/pigeon/ink";
import { dress } from "../lib/dress";
import { addLamp, leuchtet } from "../lib/lamps";
import { twoTone, untone } from "../videos/pigeon/shade";
import { type Dachfenster, dachlicht, glas, holz, kontakt, matt, metall, platten, rundmetall, pfeil, platte, scharf, schnittflaeche, teilchen, zeichneHinweis } from "../lib/raumbild";
import { LiveCanvas, V3, roomShell } from "../lib/room";
import type { Board, PlaceWorld } from "./place";

/** Richtung zur Sonne, fest im Raum: von rechts vorn oben durch die Dachfenster */
export const LABOR_SONNE: V3 = [0.5, 0.62, 0.45];
export const LABOR_DACH = 3.24;
export const LABOR_FENSTER: Dachfenster[] = [
  { x: [0.6, 2.6], z: [-2.3, -1.0], felder: [3, 2] }, // Lichtfleck an der Rückwand hinter der Figur
  { x: [2.8, 3.95], z: [-1.0, 0.1], felder: [2, 1] }, // hintere Werkbank
  { x: [0.8, 3.95], z: [1.0, 2.5], felder: [4, 1] }, // Figur, Prüfstand, vordere Werkbank
];
/** Schauzylinder auf der vorderen Werkbank: Mitte, Innenradius, Wand, Boden und Deckel innen, Hub des Kolbens */
export const ZYL = { x: 1.85, z: 0.22, r: 0.15, wand: 0.035, y0: 1.0, y1: 1.5, tief: 1.17, hoch: 1.36 };
/** Teilchen im Gas. `tempo` in Metern je Bild bei Anfangstemperatur */
export const GAS = { n: 16, r: 0.0115, halb: 0.12, tief: 0.055, tempo: 0.0042, saat: 0.405 };
/** Hinweisschild: Drehung zur Kamera, Abstand vor der Zylinderachse, linker und oberer Rand, Punkt in Anteilen */
export const SCHILD = { dreh: 0.36, vor: 0.165, links: -0.345, breit: 0.38, oben: 1.85, hoch: 0.69, karte: 0.6, punkt: [0.86, 0.94] as [number, number] };
/** Kolbenstange, Loch im Deckel, Messingführung dazwischen */
export const STANGE = { r: 0.028, loch: 0.05, spiel: 0.003 };
/** Vergleich auf der hinteren Werkbank: zwei gleiche Gläser, Füllhöhe vorher und nachher */
export const GLAESER = { x: [1.6, 2.0] as [number, number], z: -1.98, r: 0.12, hoch: 0.52, y: 0.95, start: 0.18, ziel: 0.44 };

const weich = (u: number) => { const x = Math.min(1, Math.max(0, u)); return x * x * (3 - 2 * x); };
type Tafeln = Record<"plan" | "schild" | "monitor", Board["draw"]>;

export const baueLabor = (w: PlaceWorld, T: Tafeln) => {
  const root = w.root, wand = new Batch(), fx = new Batch(), glow = new Batch();
  const M = {
    floor: platten("#d8c3a0"), low: platten("#5f9a9c"), wall: matt("#c3d5c4"), rail: matt("#3f7478"), ceil: matt("#e6e3d2"),
    stahl: metall("#9fb2bd"), dunkel: metall("#46586e"), petrol: metall("#3f8287"), chrom: rundmetall("#b9c9d1"), rohr: rundmetall("#5b6d80"), messing: rundmetall("#d9a441"),
    holz: holz("#cf9358"), holzD: matt("#7a4f38"), gummi: matt("#3a4152"), orange: matt("#e0632f"), papier: matt("#f3ecd8"), weiss: matt("#f1efe6"),
  };
  const kiste = (m: THREE.Material, lo: V3, hi: V3, b = fx) => b.add(boxGeo(V(...lo), V(...hi), 0, true), m);
  const rund = (m: THREE.Material, r: number, h: number, x: number, y: number, z: number, b = fx, r1 = r) => b.add(new THREE.CylinderGeometry(r1, r, h, 28).translate(x, y + h / 2, z), m);
  const stange = (m: THREE.Material, a: V3, c: V3, r: number) => { const p = V(...a), q = V(...c), d = q.clone().sub(p), g = new THREE.CylinderGeometry(r, r, d.length(), 12); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); fx.add(g.translate(...p.add(q).multiplyScalar(0.5).toArray()), m); };
  const scheibe = (b: number, t: number) => new THREE.Mesh(new THREE.PlaneGeometry(b, t), new THREE.MeshBasicMaterial({ color: "#bfe3ff" }));

  // ---------- Hülle, Fenster links hinten, Dachfenster ----------
  roomShell(wand, fx, M, [[-3.45, -1.6, 1.45, 2.75]], [7, 5.25]);
  const f = scheibe(1.95, 1.4); f.position.set(-2.525, 2.1, -3.08); f.userData.fenster = "scheibe"; root.add(f);
  kiste(M.weiss, [-3.55, 1.37, -3.0], [-1.5, 1.45, -2.86]); kiste(M.weiss, [-3.55, 2.75, -3.0], [-1.5, 2.83, -2.92]);
  for (const x of [-3.5, -2.525, -1.55]) kiste(M.petrol, [x - 0.035, 1.45, -3.0], [x + 0.035, 2.75, -2.93]);
  addLamp(root, [-2.5, 2.1, -2.6], { power: 0.7, reach: 3, bulb: 0, halo: 0, color: "#cfe6ff", fenster: true });
  dachlicht(root, LABOR_DACH, LABOR_FENSTER);
  for (const F of LABOR_FENSTER) {
    const p = scheibe(F.x[1] - F.x[0], F.z[1] - F.z[0]); p.rotation.x = Math.PI / 2; p.position.set((F.x[0] + F.x[1]) / 2, 3.19, (F.z[0] + F.z[1]) / 2); p.userData.fenster = "scheibe"; root.add(p);
    for (let i = 0; i <= F.felder[0]; i++) { const x = F.x[0] + ((F.x[1] - F.x[0]) * i) / F.felder[0]; kiste(M.petrol, [x - 0.035, 3.13, F.z[0]], [x + 0.035, 3.19, F.z[1]], wand); }
    for (let i = 0; i <= F.felder[1]; i++) { const z = F.z[0] + ((F.z[1] - F.z[0]) * i) / F.felder[1]; kiste(M.petrol, [F.x[0], 3.13, z - 0.035], [F.x[1], 3.19, z + 0.035], wand); }
  }

  // ---------- Hinten: ruhige Wand, wenige große Formen ----------
  kiste(M.holzD, [1.08, 1.75, -3], [2.8, 2.65, -2.95]); w.board("plan", new LiveCanvas(root, 640, 320, 1.66, 0.83, [1.94, 2.2, -2.94]), "VERSUCH 1", T.plan);
  kiste(M.holz, [-1.45, 1.86, -3], [0, 1.91, -2.74]); for (const x of [-1.32, -0.13]) kiste(M.holzD, [x - 0.02, 1.72, -3], [x + 0.02, 1.86, -2.8]);
  for (const [x, r, h, c] of [[-1.26, 0.07, 0.2, "#e0b04a"], [-1.02, 0.09, 0.15, "#5f9a9c"], [-0.18, 0.08, 0.22, "#e0b04a"]] as [number, number, number, string][]) { rund(matt(c), r, h, x, 1.91, -2.86); rund(M.holzD, r * 0.8, 0.035, x, 1.91 + h, -2.86); }
  [0.2, 0.26, 0.23].forEach((h, i) => kiste(matt(["#b8543c", "#3f7478", "#e6d3a3"][i]), [-0.77 + i * 0.075, 1.91, -2.95], [-0.705 + i * 0.075, 1.91 + h, -2.78]));
  const D = dress(fx, glow, root); D.clock(-0.72, 2.62, -2.95, 0.17);
  stange(M.rohr, [-3.93, 0.2, -2.9], [-1.5, 0.2, -2.9], 0.045); stange(M.messing, [-3.93, 0.36, -2.92], [-1.5, 0.36, -2.92], 0.03);
  D.poster(-3.97, 2.1, -1.4, 0.8, 1.0, "map", 5, "left");

  // ---------- Hängelampen: Schirm in Eigenfarbe, wie in der Küche ----------
  for (const [x, z] of [[-0.85, -0.9], [2.1, -1.5]]) {
    stange(M.gummi, [x, 3.2, z], [x, 2.78, z], 0.012);
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.27, 0.18, 24, 1, true), twoTone(new THREE.MeshLambertMaterial({ color: "#e0632f", emissive: "#6a2008", side: THREE.DoubleSide }), 1, false)); s.position.set(x, 2.7, z); s.castShadow = false; root.add(leuchtet(s));
    const i = new THREE.Mesh(new THREE.CircleGeometry(0.25, 24).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.15, 0.8, 0.42) })); i.position.set(x, 2.63, z); root.add(leuchtet(i, "#b9a58c"));
    addLamp(root, [x, 2.5, z], { color: "#ffd08a", power: 1.6, reach: 3, bulb: 0, halo: 0 });
  }

  // ---------- Messpult ----------
  kiste(M.dunkel, [-2.31, 0.05, -2.11], [-1.4, 0.84, -1.69]); kiste(M.petrol, [-2.39, 0.84, -2.12], [-1.34, 0.96, -1.59]); kiste(M.stahl, [-2.32, 0.96, -2.13], [-1.5, 1.54, -1.94]); kiste(M.gummi, [-2.25, 1.02, -1.939], [-1.56, 1.48, -1.92]);
  for (const x of [-2.27, -1.83]) { kiste(M.stahl, [x, 0.45, -1.69], [x + 0.39, 0.78, -1.675]); kiste(M.messing, [x + 0.12, 0.64, -1.675], [x + 0.27, 0.665, -1.65]); }
  for (let i = 0; i < 4; i++) rund(i === 2 ? M.orange : M.weiss, 0.028, 0.03, -2.24 + i * 0.13, 0.96, -1.72);
  w.board("monitor", new LiveCanvas(root, 360, 232, 0.645, 0.416, [-1.905, 1.251, -1.913]), "MESSUNG  /  ZEIT", T.monitor, true);
  w.board("schild", new LiveCanvas(root, 512, 96, 1.2, 0.2, [-2.53, 1.2, -2.98]), "VERSUCHSRAUM", T.schild);

  // ---------- Prüfstand in der Mitte: flach, damit Figuren davor frei stehen ----------
  kiste(M.dunkel, [-0.55, 0, -1.7], [1.05, 0.14, -0.3]); kiste(M.orange, [-0.53, 0.05, -0.3], [1.03, 0.1, -0.29]);
  for (const z of [-1.49, -0.5]) stange(M.chrom, [-0.5, 0.17, z], [0.92, 0.17, z], 0.028);
  const rig = new THREE.Group(), rb = new Batch(); kiste(M.stahl, [-0.53, 0.18, -1.58], [0.9, 0.3, -0.39], rb); kiste(M.gummi, [-0.51, 0.3, -1.56], [0.88, 0.325, -0.41], rb); rb.build(rig); root.add(rig); w.parts.rig = rig;

  // ---------- Zwei Werkbänke: hinten der Vergleich, vorn der Schauzylinder ----------
  for (const z of [-2.37, -0.14]) {
    kiste(M.holz, [1.14, 0.83, z], [2.98, 0.91, z + 0.75]); kiste(M.holzD, [1.14, 0.77, z + 0.7], [2.98, 0.83, z + 0.75]);
    for (const x of [1.2, 2.84]) for (const q of [z + 0.05, z + 0.6]) kiste(M.petrol, [x, 0, q], [x + 0.08, 0.83, q + 0.08]);
    kiste(M.stahl, [1.24, 0.24, z + 0.1], [2.88, 0.28, z + 0.65]);
  }
  D.boxes(2.45, 0.28, -2.0, 2, 4); D.crate(1.75, 0.28, 0.2, 0.5, 0.3, 0.4, 0);
  D.mug(2.62, 0.91, -1.85, "#e0632f"); D.papers(2.55, 0.912, 0.32, 3, 0.2, 33);
  // Schraubstock-Block und Schlüssel: eine erkennbare Form statt vieler kleiner
  kiste(M.dunkel, [2.3, 0.91, 0.28], [2.5, 0.99, 0.46]);

  // Vergleich: gleiche Gläser, nur die Füllhöhe unterscheidet sich
  const G = GLAESER; kiste(M.dunkel, [G.x[0] - 0.2, 0.91, G.z - 0.16], [G.x[1] + 0.2, G.y, G.z + 0.2]);
  G.x.forEach((x, i) => {
    const fl = new THREE.Mesh(new THREE.CylinderGeometry(G.r - 0.012, G.r - 0.012, 1, 32).translate(0, 0.5, 0), lam("lnFluessig", () => ({ color: "#e0632f" })));
    fl.position.set(x, G.y + 0.012, G.z); fl.castShadow = fl.receiveShadow = true; root.add(fl); w.parts[`fluessig${i}`] = fl;
    fx.add(new THREE.TorusGeometry(G.r, 0.008, 8, 36).rotateX(Math.PI / 2).translate(x, G.y + G.hoch, G.z), M.weiss); rund(M.weiss, G.r + 0.02, 0.012, x, G.y, G.z);
    for (let k = 1; k <= 4; k++) kiste(M.gummi, [x - 0.03, G.y + k * 0.11 - 0.003, G.z + G.r + 0.002], [x + (k % 2 ? 0 : 0.02), G.y + k * 0.11 + 0.003, G.z + G.r + 0.004]);
    glas(root, new THREE.CylinderGeometry(G.r, G.r, G.hoch, 40, 1, true).translate(0, G.hoch / 2, 0), [x, G.y, G.z]);
    w.board(["glas_links", "glas_rechts"][i], new LiveCanvas(root, 256, 88, 0.28, 0.096, [x, 0.93, G.z + 0.215]), ["VORHER", "NACHHER"][i], (g, text) => { g.fillStyle = "#fffaf0"; g.strokeStyle = "#241726"; g.lineWidth = 7; g.beginPath(); g.roundRect(5, 5, 246, 78, 14); g.fill(); g.stroke(); g.fillStyle = "#241726"; g.textAlign = "center"; let s = 46; do g.font = `800 ${s--}px sans-serif`; while (g.measureText(text).width > 226 && s > 16); g.fillText(text, 128, 60); });
  });

  // Schauzylinder: Rückhälfte steht, Vorderhälfte ist die Abdeckung (Effekt "schnitt" nimmt sie weg), Schnittkanten in Warnfarbe
  const Z = ZYL, a = Z.r + Z.wand, h = Z.y1 - Z.y0, halb = (vorn: boolean, r: number, innen: boolean) => { const g = new THREE.CylinderGeometry(r, r, h, 24, 1, true, vorn ? -Math.PI / 2 : Math.PI / 2, Math.PI); if (innen) { g.scale(-1, 1, 1); const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); } /* scale spiegelt die Normalen mit, danach zeigen sie noch nach außen */ return g.translate(Z.x, Z.y0 + h / 2, Z.z); };
  kiste(M.gummi, [Z.x - 0.24, 0.91, Z.z - 0.22], [Z.x + 0.24, 0.94, Z.z + 0.22]); rund(M.petrol, a + 0.025, 0.06, Z.x, 0.94, Z.z);
  fx.add(halb(false, a, false), M.petrol); const innen = new THREE.Mesh(halb(false, Z.r, true), new THREE.MeshBasicMaterial({ color: untone("#eadfc9") })); root.add(innen); // ohne Schattenmuster, sonst liest man es als Flüssigkeit im Gas
  for (const s of [-1, 1]) fx.add(boxGeo(V(Z.x + (s < 0 ? -a : Z.r), Z.y0, Z.z - 0.004), V(Z.x + (s < 0 ? -Z.r : a), Z.y1, Z.z + 0.002), 0.06, true), schnittflaeche()); // Muster in echter Größe, sonst verzerrt
  // Deckel und Führung als halbe Ringe, damit die Stange wirklich hindurchgeht
  const halbring = (vorn: boolean, innen: number, aussen: number, dick: number) => { const s = new THREE.Shape(); s.absarc(0, 0, aussen, 0, Math.PI, false); s.absarc(0, 0, innen, Math.PI, 0, true); s.closePath();
    const g = platte(s, dick, 24).rotateX(-Math.PI / 2); if (vorn) g.rotateY(Math.PI); return g.translate(Z.x, Z.y1, Z.z); };
  const deckel = (b: Batch, vorn: boolean) => { b.add(halbring(vorn, STANGE.loch, a + 0.02, 0.04), M.petrol); b.add(halbring(vorn, STANGE.r + STANGE.spiel, STANGE.loch, 0.05), M.messing); };
  deckel(fx, false);
  const huelle = new THREE.Group(), hb = new Batch(); hb.add(halb(true, a, false), M.petrol); deckel(hb, true);
  hb.add(new THREE.TorusGeometry(a + 0.004, 0.012, 8, 24, Math.PI).rotateX(Math.PI / 2).translate(Z.x, Z.y0 + h * 0.5, Z.z), M.messing); hb.build(huelle); root.add(huelle); w.parts.huelle = huelle;
  // Gas: durchscheinend, dazu wenige Teilchen mit Spur. Die Farbe folgt der Temperatur
  const gas = new THREE.Mesh(new THREE.CylinderGeometry(Z.r - 0.004, Z.r - 0.004, 1, 36, 1, true).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.55, depthWrite: false })); gas.position.set(Z.x, Z.y0, Z.z); gas.layers.set(NOINK); gas.renderOrder = 3; root.add(gas); w.parts.gas = gas;
  const spurMat = new THREE.MeshBasicMaterial({ color: "#fff6dc", transparent: true, opacity: 0.8, depthWrite: false }), kugel = new THREE.SphereGeometry(GAS.r, 16, 12), spur = new THREE.ConeGeometry(GAS.r * 0.8, 1, 12, 1, true).translate(0, 0.5, 0);
  for (let i = 0; i < GAS.n; i++) { const t = new THREE.Mesh(kugel, matt("#d23a1c")), s = new THREE.Mesh(spur, spurMat); s.layers.set(NOINK); s.renderOrder = 4; root.add(t, s); w.parts[`teilchen${i}`] = t; w.parts[`spur${i}`] = s; }
  const auf = new THREE.Mesh(pfeil(0.25, 0.13), matt("#e0502f")); auf.position.set(Z.x + 0.18, Z.y1 + 0.075, Z.z); auf.rotation.y = 0.2; root.add(auf); w.parts.pfeil = auf;
  const kolben = new THREE.Group(), kb = new Batch(); rund(M.chrom, Z.r - 0.003, 0.07, 0, 0, 0, kb); rund(M.gummi, Z.r, 0.014, 0, 0.028, 0, kb); rund(M.chrom, STANGE.r, 0.32, 0, 0.07, 0, kb); rund(M.orange, 0.09, 0.07, 0, 0.39, 0, kb); kb.build(kolben); kolben.children.forEach((m) => { m.receiveShadow = false; }); /* sonst Zacken vom Schatten des Gewichts */ kolben.position.set(Z.x, Z.tief, Z.z); root.add(kolben); w.parts.piston = kolben;
  // Schild links über dem Deckel, der Punkt sitzt mitten im Gas. Die Fläche steht quer zur Kamera von `schnittbild`
  const S = SCHILD, q = Math.sin(S.dreh), c = Math.cos(S.dreh), m = S.links + S.breit / 2;
  w.board("hinweis", new LiveCanvas(root, S.breit * 2500, S.hoch * 2500, S.breit, S.hoch, [Z.x + q * S.vor + c * m, S.oben - S.hoch / 2, Z.z + c * S.vor - q * m]), "", zeichneHinweis(S.punkt, S.karte), true);
  const H = w.boards.hinweis.canvas; H.mesh.rotation.y = S.dreh; H.mesh.renderOrder = 6; scharf(H.mat);

  // ---------- Vorn: Rollwagen mit Kolben am linken Bildrand der Totalen ----------
  const wx = -0.87, wz = 1.45; for (const y of [0.3, 0.92]) kiste(M.stahl, [wx - 0.3, y, wz - 0.22], [wx + 0.3, y + 0.04, wz + 0.22]);
  for (const x of [wx - 0.27, wx + 0.27]) for (const z of [wz - 0.19, wz + 0.19]) { stange(M.chrom, [x, 0.06, z], [x, 0.92, z], 0.016); fx.add(new THREE.SphereGeometry(0.035, 12, 8).translate(x, 0.035, z), M.gummi); }
  fx.add(new THREE.SphereGeometry(0.118, 28, 16, 0, Math.PI * 2, Math.PI * 0.52, Math.PI * 0.48).translate(wx + 0.13, 1.09, wz), matt("#e0b04a"));
  fx.add(new THREE.CircleGeometry(0.117, 28).rotateX(-Math.PI / 2).translate(wx + 0.13, 1.083, wz), matt("#efc766"));
  glas(root, new THREE.LatheGeometry([[0.06, 0], [0.11, 0.05], [0.13, 0.12], [0.115, 0.19], [0.06, 0.25], [0.035, 0.29], [0.035, 0.4], [0.048, 0.41]].map(([x, y]) => new THREE.Vector2(x, y)), 36), [wx + 0.13, 0.965, wz]);
  rund(matt("#3f7478"), 0.05, 0.2, wx - 0.17, 0.96, wz + 0.05); rund(M.papier, 0.02, 0.06, wx - 0.17, 1.16, wz + 0.05); D.boxes(wx, 0.34, wz, 2, 7);

  // ---------- Kontaktschatten ----------
  kontakt(root, [-2.31, -1.4], [-2.11, -1.69]); kontakt(root, [-0.55, 1.05], [-1.7, -0.3]); kontakt(root, [wx - 0.3, wx + 0.3], [wz - 0.22, wz + 0.22]); kontakt(root, [-4, 4], [-3.05, -2.95], 0, 0.22);
  for (const z of [-2.37, -0.14]) { kontakt(root, [1.14, 2.98], [z, z + 0.75], 0, 0.06); for (const x of [1.24, 2.88]) for (const q of [z + 0.09, z + 0.64]) kontakt(root, [x - 0.04, x + 0.04], [q - 0.04, q + 0.04], 0.001, 0.05); }
  kontakt(root, [Z.x - 0.24, Z.x + 0.24], [Z.z - 0.22, Z.z + 0.22], 0.91, 0.05); kontakt(root, [G.x[0] - 0.2, G.x[1] + 0.2], [G.z - 0.16, G.z + 0.2], 0.91, 0.05); kontakt(root, [wx + 0.02, wx + 0.24], [wz - 0.1, wz + 0.1], 0.96, 0.04);

  wand.build(root, false); fx.build(root); glow.build(root, false);
  // Schilder ohne Tusche, aber mit Umriss in der Zeichnung selbst
  for (const n of ["hinweis", "glas_links", "glas_rechts"]) w.boards[n].canvas.mesh.layers.set(NOINK);
};

/** Erwärmen bei gleichem Gewicht auf dem Kolben: Der Druck bleibt gleich, das Volumen wächst wie die absolute Temperatur (T/T0 = V/V0).
 *  Die Teilchen werden schneller wie die Wurzel aus der Temperatur, nicht wie der Druck. Zeitraffer, Zahlen nur fürs Schaubild. */
export const gasLauf = (ab: number | null) => {
  const h0 = ZYL.tief - ZYL.y0, h1 = ZYL.hoch - ZYL.y0, hoch = (f: number) => h0 + (h1 - h0) * (ab === null ? 0 : weich((f - ab) / 36)), temperatur = (f: number) => hoch(f) / h0;
  return { hoch, temperatur, tempo: (f: number) => GAS.tempo * Math.sqrt(temperatur(f)), halb: GAS.halb, tief: GAS.tief, r: GAS.r, saat: GAS.saat };
};
/** Bewegtes: Abdeckung geht nach rechts weg, das erwärmte Gas hebt den Kolben, rechtes Glas füllt sich. Ohne Effekt steht alles still. */
export const tickLabor = (w: PlaceWorld, id: number, f: number) => {
  const P = w.parts, seit = (n: string) => { const ab = w.effectAt(id, n); return ab === null ? -1 : f - ab; }, s = seit("schnitt"), v = seit("vergleich");
  const weg = s < 0 ? 0 : weich(s / 16); P.huelle.position.set(1.1 * weg, 0.12 * Math.sin(Math.PI * weg), 0.25 * weg); P.huelle.visible = weg < 1;
  const L = gasLauf(w.effectAt(id, "waerme")), h = L.hoch(f), warm = (L.temperatur(f) - 1) / (L.hoch(1e9) / L.hoch(-1e9) - 1);
  P.piston.position.y = ZYL.y0 + h; P.gas.scale.y = h; ((P.gas as THREE.Mesh).material as THREE.MeshBasicMaterial).color.set("#ffe08a").lerp(new THREE.Color("#ff7a1c"), warm); P.pfeil.visible = warm > 0;
  teilchen(GAS.n, L, f).forEach(({ ort, v: t }, i) => {
    const o = P[`teilchen${i}`].position.set(ZYL.x + ort[0], ZYL.y0 + ort[1], ZYL.z + ort[2]), r = V(t[0], t[1], 0), l = r.length(), k = P[`spur${i}`]; // Spur nach hinten, Länge = Weg in acht Bildern; flach hinter der Kugel, sonst deckt sie sie zu
    k.position.copy(o).setZ(o.z - 2 * GAS.r); k.quaternion.setFromUnitVectors(V(0, 1, 0), l > 1e-9 ? r.multiplyScalar(-1 / l) : V(0, 1, 0)); k.scale.set(1, Math.max(1e-4, 8 * l), 1);
  });
  P.fluessig0.scale.y = GLAESER.start; P.fluessig1.scale.y = GLAESER.start + (GLAESER.ziel - GLAESER.start) * (v < 0 ? 0 : weich(v / 30));
};
